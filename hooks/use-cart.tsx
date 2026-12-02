"use client";

import * as React from "react";
import type { CartItem } from "@/types/cart";
import type { StorefrontProduct } from "@/types/catalog";
import {
  getCartItemCount,
  getCartSubtotalKobo,
} from "@/lib/cart-storage";
import {
  getCartSnapshot,
  getServerCartSnapshot,
  replaceCart,
  subscribeCart,
  updateCartItems,
} from "@/lib/cart-store";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotalKobo: number;
  isHydrated: boolean;
  addItem: (product: StorefrontProduct, quantity?: number) => {
    ok: boolean;
    message?: string;
  };
  removeItem: (productId: string) => void;
  setQuantity: (
    productId: string,
    quantity: number
  ) => { ok: boolean; message?: string };
  clearCart: () => void;
};

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const cart = React.useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );
  const isHydrated = React.useSyncExternalStore(
    subscribeCart,
    () => true,
    () => false
  );

  const addItem = React.useCallback(
    (product: StorefrontProduct, quantity = 1) => {
      if (product.stock <= 0) {
        return { ok: false, message: "This product is out of stock." };
      }

      const requested = Math.max(1, Math.floor(quantity));
      let result: { ok: boolean; message?: string } = { ok: true };

      updateCartItems((current) => {
        const existing = current.find((item) => item.productId === product.id);
        const nextQuantity = (existing?.quantity ?? 0) + requested;

        if (nextQuantity > product.stock) {
          result = {
            ok: false,
            message: `Only ${product.stock} available in stock.`,
          };

          if (!existing) {
            return current;
          }

          return current.map((item) =>
            item.productId === product.id
              ? {
                  ...item,
                  quantity: product.stock,
                  stock: product.stock,
                  unitPriceKobo: product.priceKobo,
                }
              : item
          );
        }

        const nextItem: CartItem = {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          size: product.size,
          imageUrl: product.image,
          imageAlt: product.imageAlt,
          unitPriceKobo: product.priceKobo,
          quantity: nextQuantity,
          stock: product.stock,
        };

        if (existing) {
          return current.map((item) =>
            item.productId === product.id ? nextItem : item
          );
        }

        return [...current, nextItem];
      });

      return result;
    },
    []
  );

  const removeItem = React.useCallback((productId: string) => {
    updateCartItems((current) =>
      current.filter((item) => item.productId !== productId)
    );
  }, []);

  const setQuantity = React.useCallback(
    (productId: string, quantity: number) => {
      const nextQuantity = Math.floor(quantity);

      if (nextQuantity <= 0) {
        updateCartItems((current) =>
          current.filter((item) => item.productId !== productId)
        );
        return { ok: true };
      }

      let result: { ok: boolean; message?: string } = { ok: true };

      updateCartItems((current) =>
        current.map((item) => {
          if (item.productId !== productId) return item;

          if (nextQuantity > item.stock) {
            result = {
              ok: false,
              message: `Only ${item.stock} available in stock.`,
            };
            return { ...item, quantity: item.stock };
          }

          return { ...item, quantity: nextQuantity };
        })
      );

      return result;
    },
    []
  );

  const clearCart = React.useCallback(() => {
    replaceCart({ items: [] });
  }, []);

  const value: CartContextValue = {
    items: cart.items,
    itemCount: getCartItemCount(cart.items),
    subtotalKobo: getCartSubtotalKobo(cart.items),
    isHydrated,
    addItem,
    removeItem,
    setQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = React.useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
