import { Suspense } from "react";
import Link from "next/link";
import { brand } from "@/config/brand";
import { getStorefrontFeaturedProducts } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  HomeHero,
  ProductGrid,
  SectionHeading,
  WhatsAppLink,
} from "@/components/storefront";

function FeaturedFallback() {
  return (
    <Container>
      <div className="mb-8 h-8 w-40 bg-muted" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
        <div className="aspect-[3/4] bg-muted" />
      </div>
    </Container>
  );
}

async function FeaturedSection() {
  const featured = await getStorefrontFeaturedProducts();

  return (
    <Container>
      <SectionHeading
        title="Featured"
        description="A small selection of our most-loved sizes, ready for everyday use."
      />
      <ProductGrid products={featured} />
      <div className="mt-10 flex justify-center sm:mt-12">
        <Button asChild size="lg" className="h-11 rounded-none px-8">
          <Link href="/shop">Shop Now</Link>
        </Button>
      </div>
    </Container>
  );
}

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <section className="border-b border-border/60">
        <Container className="max-w-2xl py-14 text-center sm:py-20">
          <p className="mb-4 text-xs tracking-[0.22em] text-brand-sage uppercase">
            Introduction
          </p>
          <h2 className="font-heading text-3xl tracking-tight text-foreground sm:text-4xl">
            Essentials, quietly refined
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {brand.name} brings coconut oil, tapioca, and other natural staples
            into a calm, considered shopping experience — pure ingredients,
            honest presentation, nothing more than you need.
          </p>
        </Container>
      </section>

      <section className="border-b border-border/60 py-14 sm:py-20">
        <Suspense fallback={<FeaturedFallback />}>
          <FeaturedSection />
        </Suspense>
      </section>

      <section className="py-14 sm:py-16">
        <Container className="flex flex-col items-center gap-3 text-center">
          <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
            Questions?
          </p>
          <WhatsAppLink className="font-heading text-lg tracking-wide sm:text-xl" />
        </Container>
      </section>
    </>
  );
}
