import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { formatKobo } from "@/lib/format";
import { getOrderByNumber } from "@/lib/db/orders";
import { getPaymentInstructionsSettings } from "@/lib/db/settings";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CopyButton } from "@/components/storefront/copy-button";

type PaymentPageProps = {
  params: Promise<{ orderNumber: string }>;
};

export async function generateMetadata({
  params,
}: PaymentPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `Payment · ${orderNumber}`,
    description: "Bank transfer instructions for your NATURA order.",
  };
}

function PaymentFallback() {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-xl space-y-4">
        <div className="h-8 w-56 bg-muted" />
        <div className="h-48 bg-muted" />
      </div>
    </Container>
  );
}

function normalizeWhatsAppNumber(value: string | null | undefined): string {
  const digits = (value ?? "").replace(/[^\d]/g, "");
  if (digits.length >= 10) return digits;
  return brand.contact.whatsapp;
}

function buildPaymentConfirmationMessage(order: {
  orderNumber: string;
  totalKobo: number;
  customerName: string | null;
  items: Array<{ productName: string; quantity: number; size: string | null }>;
}) {
  const customer = order.customerName?.trim() || "a customer";
  const products = order.items
    .map((item) => {
      const size = item.size ? ` (${item.size})` : "";
      return `- ${item.productName}${size} x${item.quantity}`;
    })
    .join("\n");

  return [
    `Hello NATURA,`,
    "",
    `I have made the bank transfer for my order.`,
    "",
    `Customer: ${customer}`,
    `Order: #${order.orderNumber}`,
    `Amount paid: ${formatKobo(order.totalKobo)}`,
    "",
    "Products:",
    products || "- (see order details)",
    "",
    "Please confirm my payment. Thank you!",
  ].join("\n");
}

async function PaymentInstructions({ params }: PaymentPageProps) {
  const { orderNumber } = await params;
  const [order, settings] = await Promise.all([
    getOrderByNumber(orderNumber),
    getPaymentInstructionsSettings(),
  ]);

  if (!order) {
    notFound();
  }

  const bankName = settings?.bankName ?? "Bank details unavailable";
  const accountName = settings?.accountName ?? "—";
  const accountNumber = settings?.accountNumber ?? "—";
  const instructions =
    settings?.paymentInstructions ??
    "Transfer the exact order total and use your order reference as the narration.";

  const sellerWhatsApp = normalizeWhatsAppNumber(settings?.whatsappNumber);
  const whatsappHref = `https://wa.me/${sellerWhatsApp}?text=${encodeURIComponent(
    buildPaymentConfirmationMessage(order)
  )}`;

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto max-w-xl">
        <p className="text-xs tracking-[0.18em] text-brand-sage uppercase">
          Payment
        </p>
        <h1 className="mt-3 font-heading text-3xl tracking-tight text-foreground">
          Complete your transfer
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Order <span className="text-foreground">{order.orderNumber}</span> is
          reserved. Transfer the exact total below, then tap the button to
          message us on WhatsApp so we can confirm your payment.
        </p>

        <div className="mt-8 space-y-4 border border-border/70 bg-secondary/20 p-5 sm:p-6">
          <div>
            <p className="text-xs tracking-wide text-muted-foreground uppercase">
              Amount to pay
            </p>
            <p className="mt-1 font-heading text-3xl text-foreground">
              {formatKobo(order.totalKobo)}
            </p>
          </div>

          <dl className="space-y-3 border-t border-border/60 pt-4 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Bank</dt>
              <dd className="text-right text-foreground">{bankName}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Account name</dt>
              <dd className="text-right text-foreground">{accountName}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Account number</dt>
              <dd className="flex items-center gap-2 text-right text-foreground">
                <span className="font-medium tracking-wide">{accountNumber}</span>
                {settings?.accountNumber ? (
                  <CopyButton value={settings.accountNumber} label="Copy" />
                ) : null}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Order reference</dt>
              <dd className="flex items-center gap-2 text-right">
                <span className="font-medium">{order.orderNumber}</span>
                <CopyButton value={order.orderNumber} label="Copy" />
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 border border-border/60 p-5 text-sm leading-relaxed text-muted-foreground">
          <h2 className="font-heading text-lg text-foreground">Instructions</h2>
          <p className="mt-2">{instructions}</p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-11 rounded-none px-6">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              I have made the transfer
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-11 rounded-none px-6"
          >
            <Link href={`/order-success/${order.orderNumber}`}>
              View order confirmation
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="lg"
            className="h-11 rounded-none px-6"
          >
            <Link href="/shop">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}

export default function PaymentPage({ params }: PaymentPageProps) {
  return (
    <Suspense fallback={<PaymentFallback />}>
      <PaymentInstructions params={params} />
    </Suspense>
  );
}
