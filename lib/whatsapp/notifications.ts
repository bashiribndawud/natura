import "server-only";

import { prisma } from "@/lib/db/prisma";
import { formatKobo } from "@/lib/format";
import { getWhatsAppProvider } from "@/lib/whatsapp/client";
import {
  buildWhatsAppMessage,
  getTemplateName,
} from "@/lib/whatsapp/templates";
import type { WhatsAppEventType } from "@/lib/whatsapp/types";

export type NotifyOrderInput = {
  orderId: string;
  eventType: WhatsAppEventType;
  /** Force a retry even if a SENT log already exists for this event */
  force?: boolean;
};

function normalizeWhatsAppNumber(value: string | null | undefined): string | null {
  if (!value) return null;
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 10 ? digits : null;
}

/**
 * Sends a WhatsApp notification for an order event.
 * Never throws for delivery failures — always logs the attempt.
 * Skips duplicate SENT notifications unless `force` is true.
 */
export async function notifyOrderEvent(
  input: NotifyOrderInput
): Promise<{ sent: boolean; skipped?: boolean; logId?: string; error?: string }> {
  try {
    const order = await prisma.order.findUnique({
      where: { id: input.orderId },
      include: {
        customer: true,
      },
    });

    if (!order) {
      return { sent: false, error: "Order not found." };
    }

    if (!input.force) {
      const alreadySent = await prisma.notificationLog.findFirst({
        where: {
          orderId: order.id,
          eventType: input.eventType,
          channel: "WHATSAPP",
          status: "SENT",
        },
        select: { id: true },
      });

      if (alreadySent) {
        return { sent: false, skipped: true, logId: alreadySent.id };
      }
    }

    const settings = await prisma.storeSettings.findUnique({
      where: { key: "default" },
      select: { storeName: true },
    });

    const recipient = normalizeWhatsAppNumber(
      order.customerWhatsapp ?? order.customer?.whatsapp ?? order.customerPhone
    );

    const customerName =
      order.customerName ?? order.customer?.name ?? "Customer";
    const businessName = settings?.storeName ?? "NATURA";
    const message = buildWhatsAppMessage(input.eventType, {
      customerName,
      businessName,
      orderReference: order.orderNumber,
      amountKobo: order.totalKobo,
    });

    if (!recipient) {
      const log = await prisma.notificationLog.create({
        data: {
          orderId: order.id,
          channel: "WHATSAPP",
          eventType: input.eventType,
          recipient: "unknown",
          subject: input.eventType,
          message,
          status: "FAILED",
          attemptCount: 1,
          providerResponse: {
            error: "No valid WhatsApp recipient on order.",
          },
        },
      });
      return {
        sent: false,
        logId: log.id,
        error: "No valid WhatsApp recipient on order.",
      };
    }

    const pendingLog = await prisma.notificationLog.create({
      data: {
        orderId: order.id,
        channel: "WHATSAPP",
        eventType: input.eventType,
        recipient,
        subject: input.eventType,
        message,
        status: "PENDING",
        attemptCount: 1,
      },
    });

    const provider = getWhatsAppProvider();
    const templateName = getTemplateName(input.eventType);
    const result = await provider.send({
      to: recipient,
      body: message,
      templateName,
      templateParams: [
        customerName,
        businessName,
        order.orderNumber,
        formatKobo(order.totalKobo),
      ],
    });

    const updated = await prisma.notificationLog.update({
      where: { id: pendingLog.id },
      data: {
        status: result.ok ? "SENT" : "FAILED",
        sentAt: result.ok ? new Date() : null,
        providerResponse: {
          provider: result.provider,
          messageId: result.messageId ?? null,
          error: result.error ?? null,
          raw: result.raw ?? null,
        },
      },
    });

    return {
      sent: result.ok,
      logId: updated.id,
      error: result.ok ? undefined : result.error,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Notification failed.";
    console.error("[whatsapp:notify]", message, error);
    return { sent: false, error: message };
  }
}

export async function retryWhatsAppNotification(logId: string) {
  const existing = await prisma.notificationLog.findUnique({
    where: { id: logId },
  });

  if (!existing) {
    return { ok: false as const, error: "Notification log not found." };
  }

  if (existing.channel !== "WHATSAPP") {
    return { ok: false as const, error: "Only WhatsApp notifications can be retried." };
  }

  if (!existing.orderId || !existing.eventType) {
    return {
      ok: false as const,
      error: "Notification is missing order or event type.",
    };
  }

  const eventType = existing.eventType as WhatsAppEventType;
  if (
    eventType !== "ORDER_RECEIVED" &&
    eventType !== "PAYMENT_CONFIRMED" &&
    eventType !== "ORDER_DISPATCHED"
  ) {
    return { ok: false as const, error: "Unsupported notification event type." };
  }

  await prisma.notificationLog.update({
    where: { id: logId },
    data: { attemptCount: { increment: 1 } },
  });

  const result = await notifyOrderEvent({
    orderId: existing.orderId,
    eventType,
    force: true,
  });

  return {
    ok: result.sent,
    error: result.error,
    logId: result.logId,
  };
}
