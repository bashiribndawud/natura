import { koboToNaira } from "@/lib/money";

/** Deterministic NGN formatting to avoid server/client hydration mismatches */
export function formatNgn(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return `₦${formatted}`;
}

/** Format a kobo integer as a Naira display string. */
export function formatKobo(kobo: number): string {
  return formatNgn(koboToNaira(kobo));
}

