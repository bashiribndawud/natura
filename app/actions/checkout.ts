"use server";

import {
  placeGuestOrder,
  type PlaceOrderInput,
  type PlaceOrderResult,
} from "@/lib/checkout";

export async function submitGuestCheckout(
  input: PlaceOrderInput
): Promise<PlaceOrderResult> {
  return placeGuestOrder(input);
}
