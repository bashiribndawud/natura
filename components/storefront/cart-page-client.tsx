"use client";

import Link from "next/link";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CartLineItem } from "@/components/storefront/cart-line-item";
import { CartSummary } from "@/components/storefront/cart-summary";

type CartPageClientProps = {
  deliveryFeeKobo: number;
};

export function CartPageClient({ deliveryFeeKobo }: CartPageClientProps) {
  const { items, isHydrated, itemCount } = useCart();

  return (
    <section className="py-10 sm:py-14">
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-heading text-3xl tracking-tight text-foreground">
              Your bag
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {isHydrated
                ? itemCount === 0
                  ? "Your bag is empty."
                  : `${itemCount} item${itemCount === 1 ? "" : "s"} ready for checkout.`
                : "Loading your bag…"}
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-none">
            <Link href="/shop">Continue shopping</Link>
          </Button>
        </div>

        {!isHydrated ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-4">
              <div className="h-28 bg-muted" />
              <div className="h-28 bg-muted" />
            </div>
            <div className="h-48 bg-muted" />
          </div>
        ) : itemCount === 0 ? (
          <div className="border border-border/70 bg-secondary/20 px-6 py-16 text-center">
            <p className="font-heading text-2xl text-foreground">
              Nothing here yet
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Browse the shop and add coconut oil, tapioca, or other essentials.
            </p>
            <Button asChild size="lg" className="mt-8 h-11 rounded-none px-8">
              <Link href="/shop">Shop now</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
            <div>
              {items.map((item) => (
                <CartLineItem key={item.productId} item={item} />
              ))}
            </div>
            <CartSummary deliveryFeeKobo={deliveryFeeKobo} />
          </div>
        )}
      </Container>
    </section>
  );
}
