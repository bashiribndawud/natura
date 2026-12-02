"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  deleteProduct,
  setProductActive,
} from "@/app/actions/admin/products";
import { Button } from "@/components/ui/button";

type ProductRowActionsProps = {
  productId: string;
  isActive: boolean;
};

export function ProductRowActions({
  productId,
  isActive,
}: ProductRowActionsProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  async function toggleActive() {
    setPending(true);
    setMessage(null);
    const result = await setProductActive(productId, !isActive);
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    router.refresh();
  }

  async function onDelete() {
    if (
      !window.confirm(
        "Delete this product? Products with order history will be deactivated instead."
      )
    ) {
      return;
    }
    setPending(true);
    setMessage(null);
    const result = await deleteProduct(productId);
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={toggleActive}
        >
          {isActive ? "Deactivate" : "Activate"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={pending}
          onClick={onDelete}
        >
          Delete
        </Button>
      </div>
      {message ? (
        <p className="max-w-[14rem] text-right text-xs text-muted-foreground">
          {message}
        </p>
      ) : null}
    </div>
  );
}
