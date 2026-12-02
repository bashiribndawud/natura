export type ProductAvailability = "in_stock" | "low_stock" | "out_of_stock";

export type StorefrontProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceKobo: number;
  size: string | null;
  stock: number;
  lowStockAt: number;
  image: string;
  imageAlt: string;
  availability: ProductAvailability;
  categorySlug: string;
  categoryName: string;
  featured: boolean;
};
