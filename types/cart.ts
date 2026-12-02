export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  size: string | null;
  imageUrl: string;
  imageAlt: string;
  /** Display-only unit price in kobo — never trusted for checkout totals */
  unitPriceKobo: number;
  quantity: number;
  /** Latest known stock ceiling for client-side quantity limits */
  stock: number;
};

export type CartState = {
  items: CartItem[];
};
