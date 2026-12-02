import type { StorefrontProduct } from "@/types/catalog";
import { ProductCard } from "@/components/storefront/product-card";
import { cn } from "cn";

type ProductGridProps = {
  products: StorefrontProduct[];
  className?: string;
  priorityCount?: number;
};

export function ProductGrid({
  products,
  className,
  priorityCount = 2,
}: ProductGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}
