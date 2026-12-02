"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { CartItem } from "@/types/cart";
import { formatKobo } from "@/lib/format";
import { getLineSubtotalKobo } from "@/lib/cart-storage";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { QuantitySelector } from "@/components/storefront/quantity-selector";

type CartLineItemProps = {
  item: CartItem;
};

export function CartLineItem({ item }: CartLineItemProps) {
  const { setQuantity, removeItem } = useCart();

  return (
    <article className="grid grid-cols-[5rem_1fr] gap-4 border-b border-border/60 py-5 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
      <Link
        href={`/shop/${item.slug}`}
        className="relative aspect-[3/4] overflow-hidden bg-secondary/40"
      >
        <Image
          src={item.imageUrl}
          alt={item.imageAlt}
          fill
          sizes="112px"
          className="object-cover"
        />
      </Link>

      <div className="min-w-0 space-y-2">
        <div>
          <Link
            href={`/shop/${item.slug}`}
            className="font-heading text-lg text-foreground transition-opacity hover:opacity-80"
          >
            {item.name}
          </Link>
          {item.size ? (
            <p className="text-sm text-muted-foreground">{item.size}</p>
          ) : null}
          <p className="mt-1 text-sm text-foreground">
            {formatKobo(item.unitPriceKobo)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <QuantitySelector
            value={item.quantity}
            min={1}
            max={Math.max(1, item.stock)}
            onChange={(value) => setQuantity(item.productId, value)}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-muted-foreground"
            onClick={() => removeItem(item.productId)}
          >
            <Trash2 className="size-4" strokeWidth={1.5} />
            Remove
          </Button>
        </div>
      </div>

      <p className="col-span-2 text-right font-heading text-base sm:col-span-1 sm:text-lg">
        {formatKobo(getLineSubtotalKobo(item))}
      </p>
    </article>
  );
}
