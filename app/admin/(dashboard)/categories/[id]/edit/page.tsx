import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/admin/category-form";
import { getCategoryById } from "@/lib/db/categories";

type EditCategoryPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: EditCategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategoryById(id);
  return {
    title: category ? `Edit · ${category.name}` : "Edit category",
  };
}

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-forest">
          Edit category
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {category.name}
          {category._count.products > 0
            ? ` · ${category._count.products} product(s)`
            : ""}
        </p>
      </div>
      <div className="rounded-xl border border-brand-sand/70 bg-white/70 p-5 sm:p-6">
        <CategoryForm
          initial={{
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            isActive: category.isActive,
          }}
        />
      </div>
    </div>
  );
}
