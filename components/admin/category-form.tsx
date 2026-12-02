"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  createCategory,
  updateCategory,
} from "@/app/actions/admin/categories";
import { Button } from "@/components/ui/button";

type CategoryFormProps = {
  initial?: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    isActive: boolean;
  };
};

const fieldClass =
  "w-full rounded-lg border border-brand-sand bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/20";

export function CategoryForm({ initial }: CategoryFormProps) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const isEdit = Boolean(initial?.id);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const result = isEdit && initial
      ? await updateCategory(initial.id, formData)
      : await createCategory(formData);

    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/admin/categories");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-4">
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={initial?.name ?? ""}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="slug" className="mb-1.5 block text-sm font-medium">
          Slug
        </label>
        <input
          id="slug"
          name="slug"
          defaultValue={initial?.slug ?? ""}
          placeholder="auto-generated from name"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={initial?.description ?? ""}
          className={fieldClass}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={initial?.isActive ?? true}
          className="size-4 rounded border-brand-sand"
        />
        Active
      </label>

      {error ? (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : isEdit ? "Update category" : "Create category"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/categories")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
