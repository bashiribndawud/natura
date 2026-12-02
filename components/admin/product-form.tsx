"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  createProduct,
  updateProduct,
} from "@/app/actions/admin/products";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { koboToNaira } from "@/lib/money";

type CategoryOption = {
  id: string;
  name: string;
};

type ProductFormValues = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  priceKobo: number;
  categoryId: string;
  stock: number;
  lowStockAt: number;
  size: string;
  isFeatured: boolean;
  isActive: boolean;
  imageUrl: string;
  imageAlt: string;
};

type ProductFormProps = {
  categories: CategoryOption[];
  initial?: ProductFormValues;
};

const fieldClass =
  "w-full rounded-lg border border-brand-sand bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/20";

export function ProductForm({ categories, initial }: ProductFormProps) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const isEdit = Boolean(initial?.id);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const result = isEdit && initial?.id
      ? await updateProduct(initial.id, formData)
      : await createProduct(formData);

    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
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
          <label htmlFor="categoryId" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={initial?.categoryId ?? ""}
            className={fieldClass}
          >
            <option value="" disabled>
              Select category
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            defaultValue={initial?.description ?? ""}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="priceNgn" className="mb-1.5 block text-sm font-medium">
            Price (₦)
          </label>
          <input
            id="priceNgn"
            name="priceNgn"
            required
            inputMode="decimal"
            defaultValue={
              initial ? String(koboToNaira(initial.priceKobo)) : ""
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="size" className="mb-1.5 block text-sm font-medium">
            Size
          </label>
          <input
            id="size"
            name="size"
            defaultValue={initial?.size ?? ""}
            placeholder="e.g. 500ml"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="stock" className="mb-1.5 block text-sm font-medium">
            Stock quantity
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            min={0}
            required
            defaultValue={initial?.stock ?? 0}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="lowStockAt" className="mb-1.5 block text-sm font-medium">
            Low-stock threshold
          </label>
          <input
            id="lowStockAt"
            name="lowStockAt"
            type="number"
            min={0}
            defaultValue={initial?.lowStockAt ?? 5}
            className={fieldClass}
          />
        </div>
      </div>

      <ImageUploadField
        defaultUrl={initial?.imageUrl ?? ""}
        defaultAlt={initial?.imageAlt ?? ""}
      />

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={initial?.isFeatured ?? false}
            className="size-4 rounded border-brand-sand"
          />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={initial?.isActive ?? true}
            className="size-4 rounded border-brand-sand"
          />
          Active
        </label>
      </div>

      {error ? (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : isEdit ? "Update product" : "Create product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
