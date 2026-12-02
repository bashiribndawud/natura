"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { mainNav } from "@/config/navigation";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/storefront/logo";

export function StorefrontHeader() {
  const { itemCount, isHydrated } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-sm">
      <Container className="grid h-14 grid-cols-3 items-center sm:h-16">
        <nav className="flex items-center justify-start" aria-label="Primary">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs tracking-[0.18em] text-foreground uppercase transition-opacity hover:opacity-70 sm:text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex justify-center">
          <Logo priority className="text-lg tracking-[0.2em] sm:text-xl" />
        </div>

        <div className="flex items-center justify-end">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-foreground"
            aria-label={
              isHydrated && itemCount > 0
                ? `Shopping bag, ${itemCount} items`
                : "Shopping bag"
            }
            asChild
          >
            <Link href="/cart">
              <ShoppingCart className="size-5" strokeWidth={1.5} />
              {isHydrated && itemCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              ) : null}
            </Link>
          </Button>
        </div>
      </Container>
    </header>
  );
}
