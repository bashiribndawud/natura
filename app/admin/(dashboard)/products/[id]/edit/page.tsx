import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { listAdminCategories } from "@/lib/db/categories";
import { getProductById } from "@/lib/db/products";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: EditProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  return {
    title: product ? `Edit · ${product.name}` : "Edit product",
  };
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    listAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  const image = product.images[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-forest">
          Edit product
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{product.name}</p>
      </div>
      <div className="rounded-xl border border-brand-sand/70 bg-white/70 p-5 sm:p-6">
        <ProductForm
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))}
          initial={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            priceKobo: product.priceKobo,
            categoryId: product.categoryId,
            stock: product.stock,
            lowStockAt: product.lowStockAt,
            size: product.size ?? "",
            isFeatured: product.isFeatured,
            isActive: product.isActive,
            imageUrl: image?.url ?? "",
            imageAlt: image?.alt ?? "",
          }}
        />
      </div>
    </div>
  );
}
