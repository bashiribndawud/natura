import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import { Button } from "@/components/ui/button";
import { formatKobo } from "@/lib/format";
import { listAdminProducts } from "@/lib/db/products";

export const metadata: Metadata = {
  title: "Products",
};

function ProductsFallback() {
  return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
}

async function ProductsContent() {
  const products = await listAdminProducts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl text-brand-forest">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and manage catalogue items.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-brand-sand/70 bg-white/70">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-brand-sand/60 bg-brand-sand/20 text-xs tracking-wide uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  No products yet.
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const image = product.images[0];
                return (
                  <tr
                    key={product.id}
                    className="border-b border-brand-sand/40 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                          {image ? (
                            <Image
                              src={image.url}
                              alt={image.alt ?? product.name}
                              fill
                              className="object-cover"
                              unoptimized={image.url.startsWith("/")}
                            />
                          ) : null}
                        </div>
                        <div>
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="font-medium hover:text-brand-forest"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {product.size ?? "—"} · {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{product.category.name}</td>
                    <td className="px-4 py-3">{formatKobo(product.priceKobo)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          product.stock <= product.lowStockAt
                            ? "text-brand-terracotta"
                            : undefined
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className={
                            product.isActive
                              ? "text-brand-forest"
                              : "text-muted-foreground"
                          }
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                        {product.isFeatured ? (
                          <span className="text-xs text-brand-terracotta">
                            Featured
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-end gap-2">
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/admin/products/${product.id}/edit`}>
                            Edit
                          </Link>
                        </Button>
                        <ProductRowActions
                          productId={product.id}
                          isActive={product.isActive}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <ProductsContent />
    </Suspense>
  );
}
