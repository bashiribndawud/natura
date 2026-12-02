/** Convert a Naira amount to kobo for database storage. */
export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100);
}

/** Convert kobo to a whole Naira amount for display helpers. */
export function koboToNaira(kobo: number): number {
  return kobo / 100;
}
