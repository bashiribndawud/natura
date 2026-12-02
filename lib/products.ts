import { products } from "@/data/products";
import type { Product } from "@/types/product";

export function getProducts(): Product[] {
  return products;
}

export function getFeaturedProducts(): Product[] {
  return products.filter((product) => product.featured);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getRelatedProducts(product: Product): Product[] {
  const related = product.relatedSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((item): item is Product => Boolean(item));

  if (related.length > 0) {
    return related;
  }

  return products.filter((item) => item.id !== product.id).slice(0, 2);
}

export function getProductSlugs(): string[] {
  return products.map((product) => product.slug);
}

export function getAvailabilityLabel(
  availability: Product["availability"]
): string {
  switch (availability) {
    case "in_stock":
      return "In stock";
    case "low_stock":
      return "Low stock";
    case "out_of_stock":
      return "Out of stock";
  }
}
