import Link from "next/link";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type ShopSearchProps = {
  initialQuery?: string;
};

export function ShopSearch({ initialQuery = "" }: ShopSearchProps) {
  return (
    <form action="/shop" method="get" className="mb-8 sm:mb-10" role="search">
      <label htmlFor="shop-search" className="sr-only">
        Search products
      </label>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.5}
          />
          <input
            id="shop-search"
            type="search"
            name="q"
            defaultValue={initialQuery}
            placeholder="Search products…"
            autoComplete="off"
            className="h-11 w-full border border-border/70 bg-background pr-10 pl-10 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-brand-forest"
          />
          {initialQuery ? (
            <Link
              href="/shop"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-4" strokeWidth={1.5} />
            </Link>
          ) : null}
        </div>
        <Button type="submit" size="lg" className="h-11 rounded-none px-5">
          Search
        </Button>
      </div>
    </form>
  );
}
