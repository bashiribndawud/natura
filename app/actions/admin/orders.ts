"use server";

import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@/lib/generated/prisma/client";
import { requireAdminSession } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { confirmPaymentManually } from "@/lib/payments/confirm";
import {
  notifyOrderEvent,
  retryWhatsAppNotification,
} from "@/lib/whatsapp/notifications";

export type OrderActionResult =
  | { ok: true; alreadyConfirmed?: boolean }
  | { ok: false; error: string };

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "AWAITING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<OrderActionResult> {
  await requireAdminSession();

  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return { ok: false, error: "Invalid order status." };
  }

  const existing = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, status: true },
  });

  if (!existing) {
    return { ok: false, error: "Order not found." };
  }

  const nextStatus = status as OrderStatus;

  await prisma.order.update({
    where: { id: orderId },
    data: { status: nextStatus },
  });

  // SHIPPED maps to the "Order Dispatched" customer notification
  if (nextStatus === "SHIPPED" && existing.status !== "SHIPPED") {
    void notifyOrderEvent({
      orderId,
      eventType: "ORDER_DISPATCHED",
    });
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

export async function confirmOrderPayment(
  orderId: string
): Promise<OrderActionResult> {
  const session = await requireAdminSession();

  try {
    const result = await confirmPaymentManually({
      orderId,
      adminId: session.adminId,
    });

    if (!result.ok) {
      return { ok: false, error: result.error };
    }

    if (result.alreadyConfirmed) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${orderId}`);
      return {
        ok: false,
        error: "Payment has already been confirmed for this order.",
      };
    }

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_CONFIRMED") {
      return {
        ok: false,
        error: "Payment has already been confirmed for this order.",
      };
    }
    return { ok: false, error: "Unable to confirm payment." };
  }
}

export async function retryOrderNotification(
  logId: string
): Promise<OrderActionResult> {
  await requireAdminSession();

  const result = await retryWhatsAppNotification(logId);
  if (!result.ok) {
    return { ok: false, error: result.error ?? "Retry failed." };
  }

  const log = await prisma.notificationLog.findUnique({
    where: { id: result.logId ?? logId },
    select: { orderId: true },
  });

  if (log?.orderId) {
    revalidatePath(`/admin/orders/${log.orderId}`);
  }

  return { ok: true };
}
