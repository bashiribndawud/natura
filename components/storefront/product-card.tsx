import Image from "next/image";
import Link from "next/link";
import type { StorefrontProduct } from "@/types/catalog";
import { formatKobo } from "@/lib/format";
import { getAvailabilityLabel } from "@/lib/catalog";
import { cn } from "cn";

type ProductCardProps = {
  product: StorefrontProduct;
  priority?: boolean;
  className?: string;
};

export function ProductCard({
  product,
  priority = false,
  className,
}: ProductCardProps) {
  const unavailable = product.availability === "out_of_stock";

  return (
    <article className={cn("group", className)}>
      <Link
        href={`/shop/${product.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary/40">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>

        <div className="space-y-1.5 pt-3 sm:pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-heading text-base leading-snug text-foreground transition-colors group-hover:text-primary sm:text-lg">
              {product.name}
            </h3>
            {product.size ? (
              <span className="shrink-0 text-xs tracking-wide text-muted-foreground">
                {product.size}
              </span>
            ) : null}
          </div>

          <p className="text-sm text-foreground/90">
            {formatKobo(product.priceKobo)}
          </p>

          <p
            className={cn(
              "text-xs tracking-wide",
              unavailable ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {getAvailabilityLabel(product.availability)}
          </p>
        </div>
      </Link>
    </article>
  );
}
