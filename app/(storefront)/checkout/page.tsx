import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutForm } from "@/components/storefront/checkout-form";
import { Container } from "@/components/ui/container";
import { getPublicStoreSettings } from "@/lib/db/settings";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your NATURA guest checkout.",
};

function CheckoutFallback() {
  return (
    <Container className="py-14">
      <div className="h-8 w-40 bg-muted" />
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="h-96 bg-muted" />
        <div className="h-64 bg-muted" />
      </div>
    </Container>
  );
}

async function CheckoutContent() {
  const settings = await getPublicStoreSettings();
  return <CheckoutForm deliveryFeeKobo={settings?.deliveryFeeKobo ?? 0} />;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutContent />
    </Suspense>
  );
}
