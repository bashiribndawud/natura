import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/category-form";

export const metadata: Metadata = {
  title: "Add category",
};

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-forest">
          Add category
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a new product category.
        </p>
      </div>
      <div className="rounded-xl border border-brand-sand/70 bg-white/70 p-5 sm:p-6">
        <CategoryForm />
      </div>
    </div>
  );
}
