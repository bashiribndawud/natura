import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import {
  buildNextOrderNumber,
  generatePaymentReference,
} from "../lib/order-number";

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
  });

  const product = await prisma.product.findFirst({
    where: { slug: "pure-coconut-oil-250ml", isActive: true },
  });
  const settings = await prisma.storeSettings.findUnique({
    where: { key: "default" },
  });

  if (!product || !settings) {
    throw new Error("Seed data missing.");
  }

  const token = `test-${Date.now()}`;
  const quantity = 2;
  const subtotalKobo = product.priceKobo * quantity;
  const deliveryFeeKobo = settings.deliveryFeeKobo;
  const totalKobo = subtotalKobo + deliveryFeeKobo;
  const orderNumber = buildNextOrderNumber(null);

  const order = await prisma.$transaction(async (tx) => {
    let customer = await tx.customer.findFirst({
      where: { phone: "08099998888" },
    });

    if (customer) {
      customer = await tx.customer.update({
        where: { id: customer.id },
        data: {
          name: "Ada Okeke",
          whatsapp: "08099998888",
        },
      });
    } else {
      customer = await tx.customer.create({
        data: {
          name: "Ada Okeke",
          phone: "08099998888",
          whatsapp: "08099998888",
        },
      });
    }

    const created = await tx.order.create({
      data: {
        orderNumber,
        checkoutToken: token,
        status: "PENDING",
        subtotalKobo,
        deliveryFeeKobo,
        totalKobo,
        customerId: customer.id,
        customerName: "Ada Okeke",
        customerPhone: "08099998888",
        customerWhatsapp: "08099998888",
        shippingAddress: "12 Palm Avenue",
        city: "Lagos",
        state: "Lagos",
        items: {
          create: [
            {
              productId: product.id,
              productName: `${product.name} (${product.size})`,
              unitPriceKobo: product.priceKobo,
              quantity,
              size: product.size,
            },
          ],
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
      include: { items: true, payments: true },
    });

    const stockUpdate = await tx.product.updateMany({
      where: {
        id: product.id,
        stock: { gte: quantity },
      },
      data: { stock: { decrement: quantity } },
    });

    if (stockUpdate.count !== 1) {
      throw new Error("Stock update failed.");
    }

    return created;
  });

  const duplicate = await prisma.order.findUnique({
    where: { checkoutToken: token },
  });

  const overstockAttempt = await prisma.product.updateMany({
    where: { id: product.id, stock: { gte: 9999 } },
    data: { stock: { decrement: 9999 } },
  });

  console.log(
    JSON.stringify(
      {
        orderNumber: order.orderNumber,
        subtotalKobo: order.subtotalKobo,
        deliveryFeeKobo: order.deliveryFeeKobo,
        totalKobo: order.totalKobo,
        expectedTotal: product.priceKobo * quantity + settings.deliveryFeeKobo,
        paymentStatus: order.payments[0]?.status,
        orderStatus: order.status,
        itemSnapshot: order.items[0],
        duplicateTokenResolvesSameOrder:
          duplicate?.orderNumber === order.orderNumber,
        overstockBlocked: overstockAttempt.count === 0,
      },
      null,
      2
    )
  );

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  process.exitCode = 1;
});
