"use client";

import * as React from "react";
import { Check } from "lucide-react";
import type { StorefrontProduct } from "@/types/catalog";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { QuantitySelector } from "@/components/storefront/quantity-selector";

type AddToCartProps = {
  product: StorefrontProduct;
};

export function AddToCart({ product }: AddToCartProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = React.useState(1);
  const [added, setAdded] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const unavailable = product.availability === "out_of_stock" || product.stock <= 0;
  const maxQuantity = Math.max(1, product.stock);

  React.useEffect(() => {
    if (!added) return;
    const timeout = window.setTimeout(() => setAdded(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [added]);

  const handleAdd = () => {
    if (unavailable) return;
    const result = addItem(product, quantity);
    if (!result.ok) {
      setError(result.message ?? "Unable to add to cart.");
      setAdded(false);
      return;
    }
    setError(null);
    setAdded(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <QuantitySelector
          value={quantity}
          onChange={setQuantity}
          min={1}
          max={maxQuantity}
          disabled={unavailable}
        />

        <Button
          type="button"
          size="lg"
          className="h-11 min-w-[10.5rem] flex-1 rounded-none px-6 sm:flex-none"
          disabled={unavailable}
          onClick={handleAdd}
        >
          {added ? (
            <span className="inline-flex items-center gap-2">
              <Check className="size-4" strokeWidth={1.75} />
              Added
            </span>
          ) : (
            "Add to Cart"
          )}
        </Button>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {added ? (
        <p className="text-sm text-muted-foreground">
          {quantity} × {product.name}
          {product.size ? ` (${product.size})` : ""} added to your bag.
        </p>
      ) : null}
    </div>
  );
}
