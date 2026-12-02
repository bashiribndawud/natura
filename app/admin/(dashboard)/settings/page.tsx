import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { getStoreSettings } from "@/lib/db/settings";

export const metadata: Metadata = {
  title: "Settings",
};

function SettingsFallback() {
  return <div className="h-96 animate-pulse rounded-xl bg-muted" />;
}

async function SettingsContent() {
  const settings = await getStoreSettings();

  const initial = {
    storeName: settings?.storeName ?? "NATURA",
    tagline: settings?.tagline ?? null,
    description: settings?.description ?? null,
    logoUrl: settings?.logoUrl ?? null,
    contactEmail: settings?.contactEmail ?? null,
    contactPhone: settings?.contactPhone ?? null,
    whatsappNumber: settings?.whatsappNumber ?? null,
    bankName: settings?.bankName ?? null,
    accountName: settings?.accountName ?? null,
    accountNumber: settings?.accountNumber ?? null,
    paymentInstructions: settings?.paymentInstructions ?? null,
    deliveryFeeKobo: settings?.deliveryFeeKobo ?? 0,
    lowStockThreshold: settings?.lowStockThreshold ?? 5,
    instagramUrl: settings?.instagramUrl ?? null,
    facebookUrl: settings?.facebookUrl ?? null,
    twitterUrl: settings?.twitterUrl ?? null,
    tiktokUrl: settings?.tiktokUrl ?? null,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-forest">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure store identity, contact details, and payment information.
        </p>
      </div>
      <div className="rounded-xl border border-brand-sand/70 bg-white/70 p-5 sm:p-6">
        <SettingsForm initial={initial} />
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<SettingsFallback />}>
      <SettingsContent />
    </Suspense>
  );
}
