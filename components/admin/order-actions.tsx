"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  confirmOrderPayment,
  updateOrderStatus,
} from "@/app/actions/admin/orders";
import { Button } from "@/components/ui/button";

const STATUSES = [
  "PENDING",
  "AWAITING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

function statusLabel(value: string) {
  if (value === "SHIPPED") return "SHIPPED (Dispatched)";
  return value.replaceAll("_", " ");
}

type OrderActionsProps = {
  orderId: string;
  currentStatus: string;
  canConfirmPayment: boolean;
};

export function OrderActions({
  orderId,
  currentStatus,
  canConfirmPayment,
}: OrderActionsProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState(currentStatus);
  const [message, setMessage] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  async function onUpdateStatus() {
    setPending(true);
    setMessage(null);
    const result = await updateOrderStatus(orderId, status);
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setMessage(
      status === "SHIPPED"
        ? "Order marked as shipped/dispatched. Dispatch WhatsApp queued."
        : "Order status updated."
    );
    router.refresh();
  }

  async function onConfirmPayment() {
    setPending(true);
    setMessage(null);
    const result = await confirmOrderPayment(orderId);
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setStatus("PROCESSING");
    setMessage("Payment confirmed. Order is now processing.");
    router.refresh();
  }

  return (
    <div className="space-y-4 rounded-xl border border-brand-sand/70 bg-white/70 p-5">
      <div>
        <label htmlFor="status" className="mb-1.5 block text-sm font-medium">
          Order status
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            id="status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full rounded-lg border border-brand-sand bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/20 sm:max-w-xs"
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {statusLabel(value)}
              </option>
            ))}
          </select>
          <Button type="button" onClick={onUpdateStatus} disabled={pending}>
            Update status
          </Button>
        </div>
      </div>

      {canConfirmPayment ? (
        <Button
          type="button"
          variant="secondary"
          onClick={onConfirmPayment}
          disabled={pending}
        >
          Confirm payment received
        </Button>
      ) : null}

      {message ? (
        <p className="text-sm text-muted-foreground">{message}</p>
      ) : null}
    </div>
  );
}
