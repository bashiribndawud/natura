import { Suspense } from "react";
import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { getStorefrontProducts } from "@/lib/catalog";
import { Container } from "@/components/ui/container";
import { ProductGrid, SectionHeading } from "@/components/storefront";

export const metadata: Metadata = {
  title: "Shop",
  description: `Browse ${brand.name} coconut oil, tapioca, and other natural products.`,
};

function ShopFallback() {
  return (
    <Container>
      <div className="mb-8 h-8 w-32 bg-muted" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
      </div>
    </Container>
  );
}

async function ShopCatalogue() {
  const products = await getStorefrontProducts();

  return (
    <Container>
      <SectionHeading
        title="Shop"
        description="Natural essentials in carefully chosen sizes. Select a product to view details."
      />
      <ProductGrid products={products} />
    </Container>
  );
}

export default function ShopPage() {
  return (
    <section className="py-10 sm:py-14">
      <Suspense fallback={<ShopFallback />}>
        <ShopCatalogue />
      </Suspense>
    </section>
  );
}
