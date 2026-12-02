import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { listAdminCategories } from "@/lib/db/categories";

export const metadata: Metadata = {
  title: "Add product",
};

export default async function NewProductPage() {
  const categories = await listAdminCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-forest">Add product</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a new catalogue item.
        </p>
      </div>
      <div className="rounded-xl border border-brand-sand/70 bg-white/70 p-5 sm:p-6">
        <ProductForm
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))}
        />
      </div>
    </div>
  );
}
