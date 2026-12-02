import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatKobo } from "@/lib/format";
import { listAdminOrders } from "@/lib/db/orders";

export const metadata: Metadata = {
  title: "Orders",
};

function statusTone(status: string) {
  switch (status) {
    case "PAID":
    case "DELIVERED":
      return "bg-brand-sage/20 text-brand-forest";
    case "AWAITING_PAYMENT":
    case "PENDING":
      return "bg-brand-terracotta/15 text-brand-terracotta";
    case "CANCELLED":
    case "REFUNDED":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-brand-sand/40 text-brand-charcoal";
  }
}

function OrdersFallback() {
  return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
}

async function OrdersContent() {
  const orders = await listAdminOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-forest">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review customer orders and payments.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-brand-sand/70 bg-white/70">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-brand-sand/60 bg-brand-sand/20 text-xs tracking-wide uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const payment = order.payments[0];
                return (
                  <tr
                    key={order.id}
                    className="border-b border-brand-sand/40 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-medium hover:text-brand-forest"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {order.items.length} item
                        {order.items.length === 1 ? "" : "s"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{order.customerName ?? order.customer?.name ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.customerPhone ?? order.customer?.phone ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">{formatKobo(order.totalKobo)}</td>
                    <td className="px-4 py-3">{payment?.status ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(order.status)}`}
                      >
                        {order.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {order.createdAt.toISOString().slice(0, 10)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<OrdersFallback />}>
      <OrdersContent />
    </Suspense>
  );
}
