/** Nigerian business-day date for order references (Africa/Lagos). */
export function getOrderDatePrefix(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value ?? "0000";
  const month = parts.find((part) => part.type === "month")?.value ?? "00";
  const day = parts.find((part) => part.type === "day")?.value ?? "00";

  return `${year}${month}${day}`;
}

/**
 * Build the next order reference for a day, e.g. 20261202-00001.
 * Pass the latest same-day order number (if any) so the sequence increments safely.
 */
export function buildNextOrderNumber(
  latestOrderNumber: string | null | undefined,
  date = new Date()
): string {
  const prefix = getOrderDatePrefix(date);
  let next = 1;

  if (latestOrderNumber?.startsWith(`${prefix}-`)) {
    const sequencePart = latestOrderNumber.slice(prefix.length + 1);
    const parsed = Number.parseInt(sequencePart, 10);
    if (Number.isFinite(parsed) && parsed >= next) {
      next = parsed + 1;
    }
  }

  return `${prefix}-${String(next).padStart(5, "0")}`;
}

/** @deprecated Prefer buildNextOrderNumber with a DB lookup for sequential refs. */
export function generateOrderNumber(date = new Date()): string {
  return buildNextOrderNumber(null, date);
}

export function generatePaymentReference(orderNumber: string): string {
  return `PAY-${orderNumber}`;
}
