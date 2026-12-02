import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function HomeHero() {
  return (
    <section className="relative">
      <div className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-[16/10] lg:aspect-[21/9]">
        <Image
          src={brand.hero.image}
          alt={brand.hero.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-brand-charcoal/25" />

        <Container className="absolute inset-0 flex flex-col items-center justify-end pb-10 text-center sm:justify-center sm:pb-0">
          <p className="mb-3 text-xs tracking-[0.28em] text-brand-cream/90 uppercase">
            {brand.tagline}
          </p>
          <h1 className="font-heading text-4xl tracking-[0.18em] text-brand-cream sm:text-5xl md:text-6xl">
            {brand.name}
          </h1>
          <Button
            asChild
            size="lg"
            className="mt-8 h-11 rounded-none bg-brand-cream px-8 text-brand-charcoal hover:bg-brand-cream/90"
          >
            <Link href="/shop">Shop Now</Link>
          </Button>
        </Container>
      </div>
    </section>
  );
}
