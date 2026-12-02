import "server-only";

import { prisma } from "@/lib/db/prisma";
import { notifyOrderEvent } from "@/lib/whatsapp/notifications";

export type ConfirmPaymentResult =
  | {
      ok: true;
      alreadyConfirmed?: boolean;
      orderId: string;
      paymentId: string;
    }
  | { ok: false; error: string };

/**
 * Stock policy: inventory is reserved (decremented) at checkout.
 * Payment confirmation must not decrement stock again.
 */
export async function confirmPaymentManually(input: {
  orderId: string;
  adminId: string;
}): Promise<ConfirmPaymentResult> {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: {
      payments: { orderBy: { createdAt: "desc" } },
      items: true,
    },
  });

  if (!order) {
    return { ok: false, error: "Order not found." };
  }

  const payment = order.payments[0];
  if (!payment) {
    return { ok: false, error: "No payment record found for this order." };
  }

  if (payment.status === "SUCCESS") {
    return {
      ok: true,
      alreadyConfirmed: true,
      orderId: order.id,
      paymentId: payment.id,
    };
  }

  if (payment.status !== "PENDING") {
    return {
      ok: false,
      error: `Cannot confirm a payment with status ${payment.status}.`,
    };
  }

  const verifiedAt = new Date();

  await prisma.$transaction(async (tx) => {
    const updated = await tx.payment.updateMany({
      where: {
        id: payment.id,
        status: "PENDING",
      },
      data: {
        status: "SUCCESS",
        verificationStatus: "manual_admin_confirmation",
        paidAt: verifiedAt,
        verifiedAt,
        verifiedByAdminId: input.adminId,
        verificationData: {
          confirmedByAdminId: input.adminId,
          confirmedAt: verifiedAt.toISOString(),
          stockPolicy: "reserved_at_checkout",
          evidenceUrl: payment.evidenceUrl,
        },
      },
    });

    if (updated.count !== 1) {
      throw new Error("ALREADY_CONFIRMED");
    }

    await tx.order.update({
      where: { id: order.id },
      data: { status: "PROCESSING" },
    });
  });

  // Non-blocking WhatsApp — never fail confirmation on notification errors
  void notifyOrderEvent({
    orderId: order.id,
    eventType: "PAYMENT_CONFIRMED",
  });

  return {
    ok: true,
    orderId: order.id,
    paymentId: payment.id,
  };
}
