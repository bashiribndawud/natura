import { Suspense } from "react";
import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { getStorefrontProducts } from "@/lib/catalog";
import { Container } from "@/components/ui/container";
import {
  ProductGrid,
  SectionHeading,
  ShopSearch,
} from "@/components/storefront";

export const metadata: Metadata = {
  title: "Shop",
  description: `Browse ${brand.name} coconut oil, tapioca, and other natural products.`,
};

type ShopPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

function ShopFallback() {
  return (
    <Container>
      <div className="mb-8 h-8 w-32 bg-muted" />
      <div className="mb-8 h-11 w-full bg-muted" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
      </div>
    </Container>
  );
}

async function ShopCatalogue({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawQuery = params.q;
  const query = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;
  const products = await getStorefrontProducts(query);

  return (
    <Container>
      <SectionHeading
        title="Shop"
        description="Natural essentials in carefully chosen sizes. Select a product to view details."
      />
      <ShopSearch initialQuery={query?.trim() ?? ""} />
      {products.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          {query?.trim()
            ? `No products found for “${query.trim()}”.`
            : "No products available right now."}
        </p>
      ) : (
        <ProductGrid products={products} />
      )}
    </Container>
  );
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <section className="py-10 sm:py-14">
      <Suspense fallback={<ShopFallback />}>
        <ShopCatalogue searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
