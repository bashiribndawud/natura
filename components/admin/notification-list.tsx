"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { retryOrderNotification } from "@/app/actions/admin/orders";
import { Button } from "@/components/ui/button";

type NotificationItem = {
  id: string;
  eventType: string | null;
  status: string;
  recipient: string;
  attemptCount: number;
  sentAt: Date | string | null;
  createdAt: Date | string;
};

type NotificationListProps = {
  notifications: NotificationItem[];
};

export function NotificationList({ notifications }: NotificationListProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  async function onRetry(logId: string) {
    setPendingId(logId);
    setMessage(null);
    const result = await retryOrderNotification(logId);
    setPendingId(null);
    setMessage(result.ok ? "Retry sent." : result.error);
    router.refresh();
  }

  if (notifications.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No notifications yet.</p>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-brand-sand/50">
        {notifications.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium">
                {item.eventType?.replaceAll("_", " ") ?? "Notification"} ·{" "}
                {item.status}
              </p>
              <p className="text-xs text-muted-foreground">
                To {item.recipient} · attempts {item.attemptCount}
              </p>
            </div>
            {item.status === "FAILED" ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pendingId === item.id}
                onClick={() => onRetry(item.id)}
              >
                {pendingId === item.id ? "Retrying…" : "Retry"}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
      {message ? (
        <p className="text-sm text-muted-foreground">{message}</p>
      ) : null}
    </div>
  );
}
