"use client";

import * as React from "react";
import { updateStoreSettings } from "@/app/actions/admin/settings";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { koboToNaira } from "@/lib/money";

type SettingsFormProps = {
  initial: {
    storeName: string;
    tagline: string | null;
    description: string | null;
    logoUrl: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    whatsappNumber: string | null;
    bankName: string | null;
    accountName: string | null;
    accountNumber: string | null;
    paymentInstructions: string | null;
    deliveryFeeKobo: number;
    lowStockThreshold: number;
    instagramUrl: string | null;
    facebookUrl: string | null;
    twitterUrl: string | null;
    tiktokUrl: string | null;
  };
};

const fieldClass =
  "w-full rounded-lg border border-brand-sand bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/20";

export function SettingsForm({ initial }: SettingsFormProps) {
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const result = await updateStoreSettings(formData);

    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setMessage("Settings saved.");
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-6">
      <section className="space-y-4">
        <h2 className="font-heading text-xl text-brand-forest">Business</h2>
        <div>
          <label htmlFor="storeName" className="mb-1.5 block text-sm font-medium">
            Business name
          </label>
          <input
            id="storeName"
            name="storeName"
            required
            defaultValue={initial.storeName}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="tagline" className="mb-1.5 block text-sm font-medium">
            Tagline
          </label>
          <input
            id="tagline"
            name="tagline"
            defaultValue={initial.tagline ?? ""}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={initial.description ?? ""}
            className={fieldClass}
          />
        </div>
        <ImageUploadField
          name="logoUrl"
          altName="logoAlt"
          folder="natura/brand"
          defaultUrl={initial.logoUrl ?? ""}
          label="Logo"
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl text-brand-forest">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contactEmail" className="mb-1.5 block text-sm font-medium">
              Contact email
            </label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              defaultValue={initial.contactEmail ?? ""}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="contactPhone" className="mb-1.5 block text-sm font-medium">
              Contact number
            </label>
            <input
              id="contactPhone"
              name="contactPhone"
              defaultValue={initial.contactPhone ?? ""}
              className={fieldClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="whatsappNumber" className="mb-1.5 block text-sm font-medium">
              WhatsApp number
            </label>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              defaultValue={initial.whatsappNumber ?? ""}
              placeholder="2348…"
              className={fieldClass}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl text-brand-forest">Bank details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bankName" className="mb-1.5 block text-sm font-medium">
              Bank name
            </label>
            <input
              id="bankName"
              name="bankName"
              defaultValue={initial.bankName ?? ""}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="accountName" className="mb-1.5 block text-sm font-medium">
              Account name
            </label>
            <input
              id="accountName"
              name="accountName"
              defaultValue={initial.accountName ?? ""}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="accountNumber" className="mb-1.5 block text-sm font-medium">
              Account number
            </label>
            <input
              id="accountNumber"
              name="accountNumber"
              defaultValue={initial.accountNumber ?? ""}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="deliveryFeeNgn" className="mb-1.5 block text-sm font-medium">
              Delivery fee (₦)
            </label>
            <input
              id="deliveryFeeNgn"
              name="deliveryFeeNgn"
              inputMode="decimal"
              defaultValue={String(koboToNaira(initial.deliveryFeeKobo))}
              className={fieldClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="paymentInstructions"
              className="mb-1.5 block text-sm font-medium"
            >
              Payment instructions
            </label>
            <textarea
              id="paymentInstructions"
              name="paymentInstructions"
              rows={3}
              defaultValue={initial.paymentInstructions ?? ""}
              className={fieldClass}
            />
          </div>
          <div>
            <label
              htmlFor="lowStockThreshold"
              className="mb-1.5 block text-sm font-medium"
            >
              Default low-stock threshold
            </label>
            <input
              id="lowStockThreshold"
              name="lowStockThreshold"
              type="number"
              min={0}
              defaultValue={initial.lowStockThreshold}
              className={fieldClass}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl text-brand-forest">Social links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["instagramUrl", "Instagram", initial.instagramUrl],
              ["facebookUrl", "Facebook", initial.facebookUrl],
              ["twitterUrl", "Twitter / X", initial.twitterUrl],
              ["tiktokUrl", "TikTok", initial.tiktokUrl],
            ] as const
          ).map(([id, label, value]) => (
            <div key={id}>
              <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
                {label}
              </label>
              <input
                id={id}
                name={id}
                type="url"
                defaultValue={value ?? ""}
                className={fieldClass}
              />
            </div>
          ))}
        </div>
      </section>

      {error ? (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-lg bg-brand-sage/15 px-3 py-2 text-sm text-brand-forest">
          {message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
