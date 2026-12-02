import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotificationList } from "@/components/admin/notification-list";
import { OrderActions } from "@/components/admin/order-actions";
import { formatKobo } from "@/lib/format";
import { getOrderById } from "@/lib/db/orders";

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = await getOrderById(id);
  return {
    title: order ? `Order · ${order.orderNumber}` : "Order",
  };
}

export default async function AdminOrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const payment = order.payments[0];
  const canConfirmPayment =
    Boolean(payment) &&
    payment?.status === "PENDING" &&
    (order.status === "AWAITING_PAYMENT" || order.status === "PENDING");

  const evidenceIsImage =
    payment?.evidenceUrl &&
    /\.(png|jpe?g|webp|gif)(\?|$)/i.test(payment.evidenceUrl);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/orders"
          className="text-sm text-brand-forest underline-offset-4 hover:underline"
        >
          ← Orders
        </Link>
        <h1 className="mt-2 font-heading text-3xl text-brand-forest">
          {order.orderNumber}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Placed {order.createdAt.toISOString().slice(0, 16).replace("T", " ")}{" "}
          UTC · {order.status.replaceAll("_", " ")}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-xl border border-brand-sand/70 bg-white/70 p-5">
            <h2 className="font-heading text-xl text-brand-forest">
              Customer
            </h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Name</dt>
                <dd className="font-medium">
                  {order.customerName ?? order.customer?.name ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{order.customerPhone ?? order.customer?.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">WhatsApp</dt>
                <dd>
                  {order.customerWhatsapp ?? order.customer?.whatsapp ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd>{order.customerEmail ?? order.customer?.email ?? "—"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Shipping address</dt>
                <dd>
                  {[order.shippingAddress, order.city, order.state]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </dd>
              </div>
              {order.notes ? (
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Notes</dt>
                  <dd>{order.notes}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className="rounded-xl border border-brand-sand/70 bg-white/70 p-5">
            <h2 className="font-heading text-xl text-brand-forest">Items</h2>
            <ul className="mt-4 divide-y divide-brand-sand/50">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty {item.quantity}
                      {item.size ? ` · ${item.size}` : ""}
                    </p>
                  </div>
                  <p>{formatKobo(item.unitPriceKobo * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1 border-t border-brand-sand/50 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatKobo(order.subtotalKobo)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>{formatKobo(order.deliveryFeeKobo)}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Total</span>
                <span>{formatKobo(order.totalKobo)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-brand-sand/70 bg-white/70 p-5">
            <h2 className="font-heading text-xl text-brand-forest">
              WhatsApp notifications
            </h2>
            <div className="mt-4">
              <NotificationList notifications={order.notifications} />
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-brand-sand/70 bg-white/70 p-5">
            <h2 className="font-heading text-xl text-brand-forest">Payment</h2>
            {payment ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>{payment.status}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Expected amount</dt>
                  <dd>{formatKobo(payment.amountKobo)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Reference</dt>
                  <dd className="break-all">{payment.reference}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Provider</dt>
                  <dd>{payment.provider}</dd>
                </div>
                {payment.verifiedAt ? (
                  <div>
                    <dt className="text-muted-foreground">Verified at</dt>
                    <dd>{payment.verifiedAt.toISOString()}</dd>
                  </div>
                ) : null}
                {payment.verifiedByAdmin ? (
                  <div>
                    <dt className="text-muted-foreground">Verified by</dt>
                    <dd>
                      {payment.verifiedByAdmin.name} (
                      {payment.verifiedByAdmin.email})
                    </dd>
                  </div>
                ) : null}
                {payment.paidAt ? (
                  <div>
                    <dt className="text-muted-foreground">Paid at</dt>
                    <dd>{payment.paidAt.toISOString()}</dd>
                  </div>
                ) : null}
                {payment.verificationStatus ? (
                  <div>
                    <dt className="text-muted-foreground">Verification</dt>
                    <dd>{payment.verificationStatus}</dd>
                  </div>
                ) : null}
                {payment.evidenceUrl ? (
                  <div>
                    <dt className="mb-2 text-muted-foreground">
                      Payment evidence
                    </dt>
                    <dd>
                      {evidenceIsImage ? (
                        <a
                          href={payment.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="relative block aspect-[4/3] max-w-xs overflow-hidden rounded-lg border border-brand-sand"
                        >
                          <Image
                            src={payment.evidenceUrl}
                            alt="Payment evidence"
                            fill
                            className="object-cover"
                            unoptimized={payment.evidenceUrl.startsWith("/")}
                          />
                        </a>
                      ) : (
                        <a
                          href={payment.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all text-brand-forest underline-offset-2 hover:underline"
                        >
                          {payment.evidenceUrl}
                        </a>
                      )}
                    </dd>
                  </div>
                ) : (
                  <div>
                    <dt className="text-muted-foreground">Payment evidence</dt>
                    <dd>None uploaded</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No payment record.
              </p>
            )}
          </section>

          <OrderActions
            key={`${order.id}-${order.status}-${payment?.status ?? "none"}`}
            orderId={order.id}
            currentStatus={order.status}
            canConfirmPayment={canConfirmPayment}
          />
        </div>
      </div>
    </div>
  );
}
