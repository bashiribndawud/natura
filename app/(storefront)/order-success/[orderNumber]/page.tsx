import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatKobo } from "@/lib/format";
import { getOrderByNumber } from "@/lib/db/orders";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

type OrderSuccessPageProps = {
  params: Promise<{ orderNumber: string }>;
};

export async function generateMetadata({
  params,
}: OrderSuccessPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `Order received · ${orderNumber}`,
    description: "Your NATURA order has been received.",
  };
}

function SuccessFallback() {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-xl space-y-4">
        <div className="h-8 w-64 bg-muted" />
        <div className="h-40 bg-muted" />
      </div>
    </Container>
  );
}

async function OrderSuccessContent({ params }: OrderSuccessPageProps) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);

  if (!order) {
    notFound();
  }

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs tracking-[0.18em] text-brand-sage uppercase">
          Thank you
        </p>
        <h1 className="mt-3 font-heading text-3xl tracking-tight text-foreground sm:text-4xl">
          Order received
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          We have reserved your items. Use the payment instructions to complete
          your bank transfer with order reference{" "}
          <span className="text-foreground">{order.orderNumber}</span>.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-xl border border-border/70 bg-secondary/20 p-5 text-left sm:p-6">
        <h2 className="font-heading text-xl text-foreground">Order summary</h2>
        <p className="mt-1 text-sm text-muted-foreground">{order.orderNumber}</p>

        <ul className="mt-5 space-y-3 border-t border-border/60 pt-4 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4">
              <span>
                {item.productName}
                <span className="text-muted-foreground"> × {item.quantity}</span>
              </span>
              <span>{formatKobo(item.unitPriceKobo * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-border/60 pt-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{formatKobo(order.subtotalKobo)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd>{formatKobo(order.deliveryFeeKobo)}</dd>
          </div>
          <div className="flex justify-between gap-3 font-heading text-lg">
            <dt>Total</dt>
            <dd>{formatKobo(order.totalKobo)}</dd>
          </div>
        </dl>
      </div>

      <div className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="h-11 rounded-none px-6">
          <Link href={`/checkout/payment/${order.orderNumber}`}>
            View payment instructions
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 rounded-none px-6">
          <Link href="/shop">Back to shop</Link>
        </Button>
      </div>
    </Container>
  );
}

export default function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  return (
    <Suspense fallback={<SuccessFallback />}>
      <OrderSuccessContent params={params} />
    </Suspense>
  );
}
