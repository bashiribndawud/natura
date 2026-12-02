import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CategoryRowActions } from "@/components/admin/category-row-actions";
import { Button } from "@/components/ui/button";
import { listAdminCategories } from "@/lib/db/categories";

export const metadata: Metadata = {
  title: "Categories",
};

function CategoriesFallback() {
  return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
}

async function CategoriesContent() {
  const categories = await listAdminCategories();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl text-brand-forest">
            Categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organise products into shop categories.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/categories/new">Add category</Link>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-brand-sand/70 bg-white/70">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-brand-sand/60 bg-brand-sand/20 text-xs tracking-wide uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">Products</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  No categories yet.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr
                  key={category.id}
                  className="border-b border-brand-sand/40 last:border-0"
                >
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/admin/categories/${category.id}/edit`}
                      className="hover:text-brand-forest"
                    >
                      {category.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {category.slug}
                  </td>
                  <td className="px-4 py-3">{category._count.products}</td>
                  <td className="px-4 py-3">
                    {category.isActive ? "Active" : "Inactive"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-end gap-2">
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/admin/categories/${category.id}/edit`}>
                          Edit
                        </Link>
                      </Button>
                      <CategoryRowActions
                        categoryId={category.id}
                        isActive={category.isActive}
                        productCount={category._count.products}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<CategoriesFallback />}>
      <CategoriesContent />
    </Suspense>
  );
}
