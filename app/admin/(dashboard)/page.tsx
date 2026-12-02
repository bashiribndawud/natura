import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatKobo } from "@/lib/format";
import { getDashboardStats } from "@/lib/db/dashboard";

export const metadata: Metadata = {
  title: "Overview",
};

function OverviewFallback() {
  return (
    <div className="space-y-8">
      <div className="h-10 w-40 animate-pulse rounded bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}

async function OverviewContent() {
  const stats = await getDashboardStats();

  const cards = [
    { label: "Total orders", value: String(stats.totalOrders) },
    { label: "Pending payments", value: String(stats.pendingPayments) },
    { label: "Paid orders", value: String(stats.paidOrders) },
    { label: "Total sales", value: formatKobo(stats.totalSalesKobo) },
    { label: "Total products", value: String(stats.totalProducts) },
    {
      label: "Low-stock products",
      value: String(stats.lowStockProducts.length),
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl text-brand-forest">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Store activity at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-brand-sand/70 bg-white/70 p-5"
          >
            <p className="text-xs tracking-wide text-muted-foreground uppercase">
              {card.label}
            </p>
            <p className="mt-2 font-heading text-3xl text-brand-forest">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-brand-sand/70 bg-white/70 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-heading text-xl text-brand-forest">Low stock</h2>
          <Link
            href="/admin/products"
            className="text-sm text-brand-forest underline-offset-4 hover:underline"
          >
            Manage products
          </Link>
        </div>
        {stats.lowStockProducts.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active products are at or below their low-stock threshold.
          </p>
        ) : (
          <ul className="divide-y divide-brand-sand/50">
            {stats.lowStockProducts.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="font-medium text-brand-charcoal hover:text-brand-forest"
                  >
                    {product.name}
                    {product.size ? ` · ${product.size}` : ""}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    Threshold {product.lowStockAt}
                  </p>
                </div>
                <span className="rounded-full bg-brand-terracotta/15 px-2.5 py-1 text-xs font-medium text-brand-terracotta">
                  {product.stock} left
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<OverviewFallback />}>
      <OverviewContent />
    </Suspense>
  );
}
