import type { CartItem, CartState } from "@/types/cart";

export const CART_STORAGE_KEY = "natura-cart-v1";

export function createEmptyCart(): CartState {
  return { items: [] };
}

export function readCartFromStorage(): CartState {
  if (typeof window === "undefined") {
    return createEmptyCart();
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return createEmptyCart();

    const parsed = JSON.parse(raw) as CartState;
    if (!parsed || !Array.isArray(parsed.items)) {
      return createEmptyCart();
    }

    const items = parsed.items
      .map(normalizeCartItem)
      .filter((item): item is CartItem => Boolean(item));

    return { items };
  } catch {
    return createEmptyCart();
  }
}

export function writeCartToStorage(cart: CartState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

export function getCartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotalKobo(items: CartItem[]): number {
  return items.reduce(
    (sum, item) => sum + item.unitPriceKobo * item.quantity,
    0
  );
}

export function getLineSubtotalKobo(item: CartItem): number {
  return item.unitPriceKobo * item.quantity;
}

function normalizeCartItem(value: unknown): CartItem | null {
  if (!value || typeof value !== "object") return null;

  const item = value as Partial<CartItem>;
  if (
    typeof item.productId !== "string" ||
    typeof item.slug !== "string" ||
    typeof item.name !== "string" ||
    typeof item.imageUrl !== "string" ||
    typeof item.unitPriceKobo !== "number" ||
    typeof item.quantity !== "number" ||
    typeof item.stock !== "number"
  ) {
    return null;
  }

  return {
    productId: item.productId,
    slug: item.slug,
    name: item.name,
    size: item.size ?? null,
    imageUrl: item.imageUrl,
    imageAlt: item.imageAlt ?? item.name,
    unitPriceKobo: item.unitPriceKobo,
    quantity: Math.max(1, Math.floor(item.quantity)),
    stock: Math.max(0, Math.floor(item.stock)),
  };
}
