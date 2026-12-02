import { randomInt } from "crypto";

/** Generate a human-readable unique order reference, e.g. NAT-20261129-4F2A */
export function generateOrderNumber(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const suffix = randomInt(0x1000, 0xffff).toString(16).toUpperCase();
  return `NAT-${year}${month}${day}-${suffix}`;
}

export function generatePaymentReference(orderNumber: string): string {
  return `PAY-${orderNumber}`;
}
