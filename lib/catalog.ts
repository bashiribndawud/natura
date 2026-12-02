import type { Product, ProductImage, Category } from "@/lib/generated/prisma/client";
import type { ProductAvailability, StorefrontProduct } from "@/types/catalog";
import {
  getProductBySlug as getDbProductBySlug,
  listActiveProducts,
  listFeaturedProducts,
} from "@/lib/db/products";

type DbProduct = Product & {
  category: Category;
  images: ProductImage[];
};

export function getAvailability(
  stock: number,
  lowStockAt: number
): ProductAvailability {
  if (stock <= 0) return "out_of_stock";
  if (stock <= lowStockAt) return "low_stock";
  return "in_stock";
}

export function getAvailabilityLabel(availability: ProductAvailability): string {
  switch (availability) {
    case "in_stock":
      return "In stock";
    case "low_stock":
      return "Low stock";
    case "out_of_stock":
      return "Out of stock";
  }
}

export function mapDbProduct(product: DbProduct): StorefrontProduct {
  const primaryImage = product.images[0];

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    priceKobo: product.priceKobo,
    size: product.size,
    stock: product.stock,
    lowStockAt: product.lowStockAt,
    image: primaryImage?.url ?? "/products/coconut-oil-250.svg",
    imageAlt: primaryImage?.alt ?? product.name,
    availability: getAvailability(product.stock, product.lowStockAt),
    categorySlug: product.category.slug,
    categoryName: product.category.name,
    featured: product.isFeatured,
  };
}

export async function getStorefrontProducts(
  searchQuery?: string
): Promise<StorefrontProduct[]> {
  const products = await listActiveProducts(searchQuery);
  return products.map(mapDbProduct);
}

export async function getStorefrontFeaturedProducts(): Promise<
  StorefrontProduct[]
> {
  const products = await listFeaturedProducts();
  return products.map(mapDbProduct);
}

export async function getStorefrontProductBySlug(
  slug: string
): Promise<StorefrontProduct | null> {
  const product = await getDbProductBySlug(slug);
  if (!product || !product.isActive) return null;
  return mapDbProduct(product);
}

export async function getRelatedStorefrontProducts(
  product: StorefrontProduct,
  limit = 2
): Promise<StorefrontProduct[]> {
  const products = await getStorefrontProducts();
  return products
    .filter((item) => item.id !== product.id)
    .sort((a, b) => {
      const aSame = a.categorySlug === product.categorySlug ? 0 : 1;
      const bSame = b.categorySlug === product.categorySlug ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, limit);
}
