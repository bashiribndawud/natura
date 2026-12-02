import { Suspense } from "react";
import type { Metadata } from "next";
import { CartPageClient } from "@/components/storefront/cart-page-client";
import { Container } from "@/components/ui/container";
import { getPublicStoreSettings } from "@/lib/db/settings";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the items in your NATURA shopping bag.",
};

function CartFallback() {
  return (
    <Container className="py-14">
      <div className="h-8 w-40 bg-muted" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <div className="h-28 bg-muted" />
          <div className="h-28 bg-muted" />
        </div>
        <div className="h-48 bg-muted" />
      </div>
    </Container>
  );
}

async function CartContent() {
  const settings = await getPublicStoreSettings();
  return <CartPageClient deliveryFeeKobo={settings?.deliveryFeeKobo ?? 0} />;
}

export default function CartPage() {
  return (
    <Suspense fallback={<CartFallback />}>
      <CartContent />
    </Suspense>
  );
}
