import "server-only";

import { prisma } from "@/lib/db/prisma";
import {
  buildNextOrderNumber,
  generatePaymentReference,
  getOrderDatePrefix,
} from "@/lib/order-number";
import { notifyOrderEvent } from "@/lib/whatsapp/notifications";

export type CheckoutItemInput = {
  productId: string;
  quantity: number;
};

export type CheckoutCustomerInput = {
  fullName: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  state: string;
};

export type PlaceOrderInput = {
  customer: CheckoutCustomerInput;
  items: CheckoutItemInput[];
  checkoutToken: string;
};

export type PlaceOrderResult =
  | { ok: true; orderNumber: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, "").trim();
}

function validateCustomer(customer: CheckoutCustomerInput) {
  const fieldErrors: Record<string, string> = {};

  if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
    fieldErrors.fullName = "Please enter your full name.";
  }

  const phone = normalizePhone(customer.phone);
  if (phone.length < 10) {
    fieldErrors.phone = "Enter a valid phone number.";
  }

  const whatsapp = normalizePhone(customer.whatsapp);
  if (whatsapp.length < 10) {
    fieldErrors.whatsapp = "Enter a valid WhatsApp number.";
  }

  if (!customer.address.trim() || customer.address.trim().length < 5) {
    fieldErrors.address = "Enter a delivery address.";
  }

  if (!customer.city.trim()) {
    fieldErrors.city = "Enter your city.";
  }

  if (!customer.state.trim()) {
    fieldErrors.state = "Select your state.";
  }

  return {
    fieldErrors,
    values: {
      fullName: customer.fullName.trim(),
      phone,
      whatsapp,
      address: customer.address.trim(),
      city: customer.city.trim(),
      state: customer.state.trim(),
    },
  };
}

export async function placeGuestOrder(
  input: PlaceOrderInput
): Promise<PlaceOrderResult> {
  if (!input.checkoutToken?.trim()) {
    return { ok: false, error: "Missing checkout token. Please try again." };
  }

  const existing = await prisma.order.findUnique({
    where: { checkoutToken: input.checkoutToken },
    select: { id: true, orderNumber: true },
  });

  if (existing) {
    // Idempotent replay — do not re-send WhatsApp
    return { ok: true, orderNumber: existing.orderNumber };
  }

  if (!input.items.length) {
    return { ok: false, error: "Your cart is empty." };
  }

  const { fieldErrors, values } = validateCustomer(input.customer);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors,
    };
  }

  const quantities = new Map<string, number>();
  for (const item of input.items) {
    if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return { ok: false, error: "Invalid cart item quantity." };
    }
    quantities.set(
      item.productId,
      (quantities.get(item.productId) ?? 0) + item.quantity
    );
  }

  const productIds = [...quantities.keys()];

  try {
    const created = await prisma.$transaction(async (tx) => {
      const duplicate = await tx.order.findUnique({
        where: { checkoutToken: input.checkoutToken },
        select: { id: true, orderNumber: true },
      });
      if (duplicate) {
        return { orderId: duplicate.id, orderNumber: duplicate.orderNumber, isNew: false };
      }

      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          isActive: true,
        },
      });

      if (products.length !== productIds.length) {
        throw new Error("One or more products are unavailable.");
      }

      const settings = await tx.storeSettings.findUnique({
        where: { key: "default" },
      });

      const deliveryFeeKobo = settings?.deliveryFeeKobo ?? 0;
      let subtotalKobo = 0;

      const lineItems = products.map((product) => {
        const quantity = quantities.get(product.id) ?? 0;
        if (quantity > product.stock) {
          throw new Error(
            `${product.name} only has ${product.stock} left in stock.`
          );
        }

        subtotalKobo += product.priceKobo * quantity;

        return {
          productId: product.id,
          productName: product.size
            ? `${product.name} (${product.size})`
            : product.name,
          unitPriceKobo: product.priceKobo,
          quantity,
          size: product.size,
        };
      });

      const totalKobo = subtotalKobo + deliveryFeeKobo;
      const datePrefix = getOrderDatePrefix();
      const latestSameDay = await tx.order.findFirst({
        where: { orderNumber: { startsWith: `${datePrefix}-` } },
        orderBy: { orderNumber: "desc" },
        select: { orderNumber: true },
      });
      const orderNumber = buildNextOrderNumber(latestSameDay?.orderNumber);

      let customer = await tx.customer.findFirst({
        where: { phone: values.phone },
      });

      if (customer) {
        customer = await tx.customer.update({
          where: { id: customer.id },
          data: {
            name: values.fullName,
            phone: values.phone,
            whatsapp: values.whatsapp,
          },
        });
      } else {
        customer = await tx.customer.create({
          data: {
            name: values.fullName,
            phone: values.phone,
            whatsapp: values.whatsapp,
          },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          checkoutToken: input.checkoutToken,
          status: "AWAITING_PAYMENT",
          subtotalKobo,
          deliveryFeeKobo,
          totalKobo,
          customerId: customer.id,
          customerName: values.fullName,
          customerPhone: values.phone,
          customerWhatsapp: values.whatsapp,
          shippingAddress: values.address,
          city: values.city,
          state: values.state,
          items: {
            create: lineItems,
          },
          payments: {
            create: {
              provider: "bank_transfer",
              status: "PENDING",
              amountKobo: totalKobo,
              reference: generatePaymentReference(orderNumber),
            },
          },
        },
      });

      for (const line of lineItems) {
        const updated = await tx.product.updateMany({
          where: {
            id: line.productId,
            stock: { gte: line.quantity },
          },
          data: {
            stock: { decrement: line.quantity },
          },
        });

        if (updated.count !== 1) {
          throw new Error("Stock changed while placing your order. Please review your cart.");
        }
      }

      return { orderId: order.id, orderNumber: order.orderNumber, isNew: true };
    });

    if (created.isNew) {
      // Non-blocking — order success must not depend on WhatsApp
      void notifyOrderEvent({
        orderId: created.orderId,
        eventType: "ORDER_RECEIVED",
      });
    }

    return { ok: true, orderNumber: created.orderNumber };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to place order.";
    return { ok: false, error: message };
  }
}
