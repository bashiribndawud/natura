import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { formatKobo } from "@/lib/format";
import {
  getAvailabilityLabel,
  getRelatedStorefrontProducts,
  getStorefrontProductBySlug,
  getStorefrontProducts,
} from "@/lib/catalog";
import { Container } from "@/components/ui/container";
import {
  AddToCart,
  ProductGrid,
  SectionHeading,
} from "@/components/storefront";
import { cn } from "cn";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const products = await getStorefrontProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);

  if (!product) {
    return { title: "Product not found" };
  }

  return {
    title: `${product.name}${product.size ? ` · ${product.size}` : ""}`,
    description: product.description,
  };
}

function ProductDetailFallback() {
  return (
    <section className="border-b border-border/60">
      <Container className="py-6 sm:py-10 lg:py-14">
        <div className="mb-6 h-4 w-40 bg-muted sm:mb-8" />
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="aspect-[3/4] bg-muted" />
          <div className="space-y-4 lg:py-4">
            <div className="h-3 w-20 bg-muted" />
            <div className="h-9 w-56 bg-muted" />
            <div className="h-4 w-16 bg-muted" />
            <div className="h-7 w-24 bg-muted" />
            <div className="h-24 w-full max-w-md bg-muted" />
            <div className="h-11 w-64 bg-muted" />
          </div>
        </div>
      </Container>
    </section>
  );
}

async function ProductDetail({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedStorefrontProducts(product);
  const unavailable =
    product.availability === "out_of_stock" || product.stock <= 0;

  return (
    <>
      <section className="border-b border-border/60">
        <Container className="py-6 sm:py-10 lg:py-14">
          <nav className="mb-6 text-xs tracking-wide text-muted-foreground sm:mb-8">
            <Link href="/shop" className="transition-colors hover:text-foreground">
              Shop
            </Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">
              {product.name}
              {product.size ? ` · ${product.size}` : ""}
            </span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-14 xl:gap-16">
            <div className="relative aspect-[3/4] overflow-hidden bg-secondary/40">
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-col lg:py-4">
              <p className="text-xs tracking-[0.2em] text-brand-sage uppercase">
                {brand.name}
              </p>

              <h1 className="mt-3 font-heading text-3xl tracking-tight text-foreground sm:text-4xl">
                {product.name}
              </h1>

              {product.size ? (
                <p className="mt-2 text-sm text-muted-foreground">{product.size}</p>
              ) : null}

              <p className="mt-5 font-heading text-2xl text-foreground">
                {formatKobo(product.priceKobo)}
              </p>

              <p
                className={cn(
                  "mt-3 text-sm",
                  unavailable ? "text-destructive" : "text-muted-foreground"
                )}
              >
                {getAvailabilityLabel(product.availability)}
              </p>

              <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                {product.description}
              </p>

              <div className="mt-8">
                <AddToCart product={product} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 ? (
        <section className="py-12 sm:py-16">
          <Container>
            <SectionHeading title="You may also like" />
            <ProductGrid products={related} priorityCount={0} />
          </Container>
        </section>
      ) : null}
    </>
  );
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailFallback />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
