import type { Product } from "@/types/product";

/**
 * Centralized mock catalogue for UI development.
 * Replace with Prisma-backed data in a later phase.
 */
export const products: Product[] = [
  {
    id: "prod_coconut_250",
    slug: "pure-coconut-oil-250ml",
    name: "Pure Coconut Oil",
    description:
      "Cold-pressed virgin coconut oil with a clean, delicate aroma. Ideal for cooking, skincare rituals, and everyday nourishment. Bottled in a convenient 250ml size for first-time buyers and travel.",
    priceNgn: 5000,
    size: "250ml",
    category: "coconut-oil",
    image: "/products/coconut-oil-250.svg",
    imageAlt: "Glass bottle of pure coconut oil on a natural surface",
    availability: "in_stock",
    featured: true,
    relatedSlugs: ["pure-coconut-oil-500ml", "tapioca-500g"],
  },
  {
    id: "prod_coconut_500",
    slug: "pure-coconut-oil-500ml",
    name: "Pure Coconut Oil",
    description:
      "Our signature cold-pressed coconut oil in a generous 500ml bottle. Smooth texture, naturally fragrant, and made for households that cook and care with intention.",
    priceNgn: 9000,
    size: "500ml",
    category: "coconut-oil",
    image: "/products/coconut-oil-500.svg",
    imageAlt: "Larger bottle of pure coconut oil with warm natural light",
    availability: "in_stock",
    featured: true,
    relatedSlugs: ["pure-coconut-oil-250ml", "tapioca-1kg"],
  },
  {
    id: "prod_tapioca_500",
    slug: "tapioca-500g",
    name: "Tapioca",
    description:
      "Finely milled tapioca with a soft, clean finish. Perfect for traditional recipes, puddings, and everyday cooking. Packed in a practical 500g size.",
    priceNgn: 3000,
    size: "500g",
    category: "tapioca",
    image: "/products/tapioca-500.svg",
    imageAlt: "Bowl of tapioca pearls and powder on a linen cloth",
    availability: "in_stock",
    featured: true,
    relatedSlugs: ["tapioca-1kg", "pure-coconut-oil-250ml"],
  },
  {
    id: "prod_tapioca_1kg",
    slug: "tapioca-1kg",
    name: "Tapioca",
    description:
      "Premium tapioca in a family-size 1kg pack. Consistent quality for regular kitchen use, with a naturally mild flavour that lets your recipes shine.",
    priceNgn: 5500,
    size: "1kg",
    category: "tapioca",
    image: "/products/tapioca-1kg.svg",
    imageAlt: "Bulk tapioca packed for everyday cooking",
    availability: "low_stock",
    featured: true,
    relatedSlugs: ["tapioca-500g", "pure-coconut-oil-500ml"],
  },
];
