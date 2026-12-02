import type { CartItem, CartState } from "@/types/cart";
import {
  createEmptyCart,
  readCartFromStorage,
  writeCartToStorage,
} from "@/lib/cart-storage";

type Listener = () => void;

let memoryCart: CartState = createEmptyCart();
let hasLoadedFromStorage = false;
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeCart(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCartSnapshot(): CartState {
  if (typeof window !== "undefined" && !hasLoadedFromStorage) {
    memoryCart = readCartFromStorage();
    hasLoadedFromStorage = true;
  }
  return memoryCart;
}

export function getServerCartSnapshot(): CartState {
  return createEmptyCart();
}

export function replaceCart(next: CartState) {
  memoryCart = next;
  writeCartToStorage(next);
  emit();
}

export function updateCartItems(
  updater: (items: CartItem[]) => CartItem[]
): CartState {
  const next = { items: updater(memoryCart.items) };
  replaceCart(next);
  return next;
}
