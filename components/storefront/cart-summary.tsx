"use client";

import Link from "next/link";
import { formatKobo } from "@/lib/format";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";

type CartSummaryProps = {
  deliveryFeeKobo?: number;
  showCheckoutButton?: boolean;
};

export function CartSummary({
  deliveryFeeKobo = 0,
  showCheckoutButton = true,
}: CartSummaryProps) {
  const { itemCount, subtotalKobo, isHydrated } = useCart();
  const totalKobo = subtotalKobo + deliveryFeeKobo;

  if (!isHydrated) {
    return (
      <div className="border border-border/70 bg-secondary/20 p-5">
        <div className="h-5 w-28 bg-muted" />
        <div className="mt-4 h-4 w-full bg-muted" />
      </div>
    );
  }

  return (
    <div className="border border-border/70 bg-secondary/20 p-5 sm:p-6">
      <h2 className="font-heading text-xl text-foreground">Order summary</h2>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Items</dt>
          <dd>{itemCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd>{formatKobo(subtotalKobo)}</dd>
        </div>
        {deliveryFeeKobo > 0 ? (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd>{formatKobo(deliveryFeeKobo)}</dd>
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-3 font-heading text-lg">
          <dt>Total</dt>
          <dd>{formatKobo(totalKobo)}</dd>
        </div>
      </dl>

      {showCheckoutButton ? (
        <Button
          asChild
          size="lg"
          className="mt-6 h-11 w-full rounded-none"
          disabled={itemCount === 0}
        >
          <Link href="/checkout">Checkout</Link>
        </Button>
      ) : null}
    </div>
  );
}
