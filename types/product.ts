export type ProductAvailability = "in_stock" | "low_stock" | "out_of_stock";

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceNgn: number;
  size: string;
  category: "coconut-oil" | "tapioca";
  image: string;
  imageAlt: string;
  availability: ProductAvailability;
  featured?: boolean;
  relatedSlugs: string[];
};
