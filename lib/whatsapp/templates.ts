import { formatKobo } from "@/lib/format";
import type { WhatsAppEventType } from "@/lib/whatsapp/types";

export type OrderMessageContext = {
  customerName: string;
  businessName: string;
  orderReference: string;
  amountKobo: number;
};

export function buildWhatsAppMessage(
  eventType: WhatsAppEventType,
  context: OrderMessageContext
): string {
  const name = context.customerName.trim() || "Customer";
  const business = context.businessName.trim() || "NATURA";
  const orderRef = context.orderReference;
  const amount = formatKobo(context.amountKobo);

  switch (eventType) {
    case "ORDER_RECEIVED":
      return [
        `Hello ${name},`,
        "",
        `Thank you for shopping with ${business}.`,
        "",
        `We have received your order #${orderRef}.`,
        "",
        `Total Amount: ${amount}`,
        "",
        "Please complete your payment using the bank details provided during checkout.",
        "",
        "Thank you for choosing us!",
      ].join("\n");

    case "PAYMENT_CONFIRMED":
      return [
        `Hello ${name},`,
        "",
        `Your payment for order #${orderRef} has been confirmed successfully.`,
        "",
        "Your order is now being processed.",
        "",
        `Thank you for shopping with ${business}!`,
      ].join("\n");

    case "ORDER_DISPATCHED":
      return [
        `Hello ${name},`,
        "",
        `Your order #${orderRef} has been dispatched.`,
        "",
        `Thank you for shopping with ${business}!`,
      ].join("\n");
  }
}

export function getTemplateName(eventType: WhatsAppEventType): string | undefined {
  const map: Record<WhatsAppEventType, string | undefined> = {
    ORDER_RECEIVED: process.env.WHATSAPP_TEMPLATE_ORDER_RECEIVED,
    PAYMENT_CONFIRMED: process.env.WHATSAPP_TEMPLATE_PAYMENT_CONFIRMED,
    ORDER_DISPATCHED: process.env.WHATSAPP_TEMPLATE_ORDER_DISPATCHED,
  };
  return map[eventType]?.trim() || undefined;
}
