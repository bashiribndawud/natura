import Link from "next/link";
import { brand } from "@/config/brand";
import { footerLegal, footerNav } from "@/config/navigation";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/storefront/logo";
import { WhatsAppLink } from "@/components/storefront/whatsapp-link";

export function StorefrontFooter() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-secondary/30">
      <Container className="grid gap-10 py-12 sm:py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="font-heading text-lg text-foreground/90 italic">
            {brand.tagline}
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {brand.description}
          </p>
        </div>

        <div>
          <h2 className="mb-4 text-xs tracking-[0.16em] text-foreground uppercase">
            Explore
          </h2>
          <ul className="space-y-3">
            {footerNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div id="contact">
          <h2 className="mb-4 text-xs tracking-[0.16em] text-foreground uppercase">
            Contact
          </h2>
          <ul className="space-y-3">
            <li>
              <WhatsAppLink />
            </li>
            <li>
              <a
                href={`mailto:${brand.contact.email}`}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {brand.contact.email}
              </a>
            </li>
            {footerLegal.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-border/60">
        <Container className="flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {brand.name}. All rights reserved.
          </p>
          <p className="tracking-wide">{brand.tagline}</p>
        </Container>
      </div>
    </footer>
  );
}
