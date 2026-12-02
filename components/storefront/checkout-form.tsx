"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { nigeriaStates } from "@/config/nigeria-states";
import { formatKobo } from "@/lib/format";
import { getLineSubtotalKobo } from "@/lib/cart-storage";
import { useCart } from "@/hooks/use-cart";
import { submitGuestCheckout } from "@/app/actions/checkout";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

type CheckoutFormProps = {
  deliveryFeeKobo: number;
};

type FormState = {
  fullName: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  state: string;
};

const initialForm: FormState = {
  fullName: "",
  phone: "",
  whatsapp: "",
  address: "",
  city: "",
  state: "",
};

function createCheckoutToken() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `tok_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export function CheckoutForm({ deliveryFeeKobo }: CheckoutFormProps) {
  const router = useRouter();
  const { items, itemCount, subtotalKobo, isHydrated, clearCart } = useCart();
  const [form, setForm] = React.useState<FormState>(initialForm);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const checkoutTokenRef = React.useRef<string>(createCheckoutToken());
  const totalKobo = subtotalKobo + deliveryFeeKobo;

  const updateField = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || itemCount === 0) return;

    setIsSubmitting(true);
    setError(null);
    setFieldErrors({});

    const result = await submitGuestCheckout({
      checkoutToken: checkoutTokenRef.current,
      customer: form,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    });

    if (!result.ok) {
      setError(result.error);
      setFieldErrors(result.fieldErrors ?? {});
      setIsSubmitting(false);
      return;
    }

    clearCart();
    router.push(`/checkout/payment/${result.orderNumber}`);
  };

  if (!isHydrated) {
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

  if (itemCount === 0) {
    return (
      <Container className="py-16 text-center">
        <h1 className="font-heading text-3xl text-foreground">Checkout</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your bag is empty. Add products before checking out.
        </p>
        <Button asChild size="lg" className="mt-8 h-11 rounded-none px-8">
          <Link href="/shop">Browse the shop</Link>
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-heading text-3xl tracking-tight text-foreground">
        Checkout
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Guest checkout — no account required.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"
      >
        <div className="space-y-6">
          <fieldset className="space-y-4">
            <legend className="font-heading text-xl text-foreground">
              Delivery details
            </legend>

            <Field
              label="Full name"
              error={fieldErrors.fullName}
              htmlFor="fullName"
            >
              <input
                id="fullName"
                name="fullName"
                required
                value={form.fullName}
                onChange={(event) => updateField("fullName", event.target.value)}
                className={fieldClassName}
                autoComplete="name"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone number" error={fieldErrors.phone} htmlFor="phone">
                <input
                  id="phone"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  className={fieldClassName}
                  autoComplete="tel"
                  inputMode="tel"
                />
              </Field>

              <Field
                label="WhatsApp number"
                error={fieldErrors.whatsapp}
                htmlFor="whatsapp"
              >
                <input
                  id="whatsapp"
                  name="whatsapp"
                  required
                  value={form.whatsapp}
                  onChange={(event) =>
                    updateField("whatsapp", event.target.value)
                  }
                  className={fieldClassName}
                  inputMode="tel"
                />
              </Field>
            </div>

            <Field
              label="Delivery address"
              error={fieldErrors.address}
              htmlFor="address"
            >
              <textarea
                id="address"
                name="address"
                required
                rows={3}
                value={form.address}
                onChange={(event) => updateField("address", event.target.value)}
                className={fieldClassName}
                autoComplete="street-address"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City" error={fieldErrors.city} htmlFor="city">
                <input
                  id="city"
                  name="city"
                  required
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  className={fieldClassName}
                  autoComplete="address-level2"
                />
              </Field>

              <Field label="State" error={fieldErrors.state} htmlFor="state">
                <select
                  id="state"
                  name="state"
                  required
                  value={form.state}
                  onChange={(event) => updateField("state", event.target.value)}
                  className={fieldClassName}
                >
                  <option value="">Select state</option>
                  {nigeriaStates.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </fieldset>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full rounded-none sm:w-auto sm:px-10"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Placing order…" : "Place order"}
          </Button>
        </div>

        <aside className="border border-border/70 bg-secondary/20 p-5 sm:p-6">
          <h2 className="font-heading text-xl text-foreground">Your order</h2>
          <ul className="mt-5 space-y-4">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-3">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-secondary/40">
                  <Image
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-muted-foreground">
                    {item.size ? `${item.size} · ` : ""}
                    Qty {item.quantity}
                  </p>
                  <p className="mt-1">{formatKobo(getLineSubtotalKobo(item))}</p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-2 border-t border-border/60 pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatKobo(subtotalKobo)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd>{formatKobo(deliveryFeeKobo)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-border/60 pt-3 font-heading text-lg">
              <dt>Total</dt>
              <dd>{formatKobo(totalKobo)}</dd>
            </div>
          </dl>
        </aside>
      </form>
    </Container>
  );
}

const fieldClassName =
  "w-full border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-primary";

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm text-foreground">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
