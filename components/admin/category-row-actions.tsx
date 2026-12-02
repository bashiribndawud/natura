"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  deleteCategory,
  setCategoryActive,
} from "@/app/actions/admin/categories";
import { Button } from "@/components/ui/button";

type CategoryRowActionsProps = {
  categoryId: string;
  isActive: boolean;
  productCount: number;
};

export function CategoryRowActions({
  categoryId,
  isActive,
  productCount,
}: CategoryRowActionsProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  async function toggleActive() {
    setPending(true);
    setMessage(null);
    const result = await setCategoryActive(categoryId, !isActive);
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    router.refresh();
  }

  async function onDelete() {
    if (productCount > 0) {
      setMessage(
        `Reassign ${productCount} product(s) before deleting this category.`
      );
      return;
    }
    if (!window.confirm("Delete this category permanently?")) {
      return;
    }
    setPending(true);
    setMessage(null);
    const result = await deleteCategory(categoryId);
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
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
        <p className="max-w-[16rem] text-right text-xs text-muted-foreground">
          {message}
        </p>
      ) : null}
    </div>
  );
}
