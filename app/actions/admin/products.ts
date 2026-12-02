"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { nairaToKobo } from "@/lib/money";
import { slugify } from "@/lib/slug";

export type AdminActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

function parseNairaToKobo(value: string): number | null {
  const cleaned = value.replace(/,/g, "").trim();
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return nairaToKobo(amount);
}

export async function createProduct(formData: FormData): Promise<AdminActionResult> {
  await requireAdminSession();

  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const size = String(formData.get("size") ?? "").trim() || null;
  const priceKobo = parseNairaToKobo(String(formData.get("priceNgn") ?? ""));
  const stock = Number(formData.get("stock") ?? 0);
  const lowStockAt = Number(formData.get("lowStockAt") ?? 5);
  const isFeatured = formData.get("isFeatured") === "on";
  const isActive = formData.get("isActive") === "on";
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const imageAlt = String(formData.get("imageAlt") ?? "").trim() || name;
  const slug = slugify(slugInput || name);

  if (!name || !description || !categoryId || priceKobo === null || !slug) {
    return { ok: false, error: "Please complete all required product fields." };
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return { ok: false, error: "Stock must be a non-negative whole number." };
  }

  try {
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        categoryId,
        size,
        priceKobo,
        stock,
        lowStockAt: Number.isFinite(lowStockAt) ? lowStockAt : 5,
        isFeatured,
        isActive,
        images: imageUrl
          ? {
              create: [{ url: imageUrl, alt: imageAlt, sortOrder: 0 }],
            }
          : undefined,
      },
    });

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");
    return { ok: true, id: product.id };
  } catch {
    return {
      ok: false,
      error: "Unable to create product. Check that the slug is unique.",
    };
  }
}

export async function updateProduct(
  productId: string,
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdminSession();

  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const size = String(formData.get("size") ?? "").trim() || null;
  const priceKobo = parseNairaToKobo(String(formData.get("priceNgn") ?? ""));
  const stock = Number(formData.get("stock") ?? 0);
  const lowStockAt = Number(formData.get("lowStockAt") ?? 5);
  const isFeatured = formData.get("isFeatured") === "on";
  const isActive = formData.get("isActive") === "on";
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const imageAlt = String(formData.get("imageAlt") ?? "").trim() || name;
  const slug = slugify(slugInput || name);

  if (!name || !description || !categoryId || priceKobo === null || !slug) {
    return { ok: false, error: "Please complete all required product fields." };
  }

  try {
    await prisma.product.update({
      where: { id: productId },
      data: {
        name,
        slug,
        description,
        categoryId,
        size,
        priceKobo,
        stock,
        lowStockAt: Number.isFinite(lowStockAt) ? lowStockAt : 5,
        isFeatured,
        isActive,
      },
    });

    if (imageUrl) {
      const existing = await prisma.productImage.findFirst({
        where: { productId },
        orderBy: { sortOrder: "asc" },
      });

      if (existing) {
        await prisma.productImage.update({
          where: { id: existing.id },
          data: { url: imageUrl, alt: imageAlt },
        });
      } else {
        await prisma.productImage.create({
          data: {
            productId,
            url: imageUrl,
            alt: imageAlt,
            sortOrder: 0,
          },
        });
      }
    }

    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}/edit`);
    revalidatePath("/shop");
    revalidatePath(`/shop/${slug}`);
    revalidatePath("/");
    return { ok: true, id: productId };
  } catch {
    return {
      ok: false,
      error: "Unable to update product. Check that the slug is unique.",
    };
  }
}

export async function setProductActive(
  productId: string,
  isActive: boolean
): Promise<AdminActionResult> {
  await requireAdminSession();
  await prisma.product.update({
    where: { id: productId },
    data: { isActive },
  });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true, id: productId };
}

export async function deleteProduct(productId: string): Promise<AdminActionResult> {
  await requireAdminSession();

  const orderItemCount = await prisma.orderItem.count({
    where: { productId },
  });

  if (orderItemCount > 0) {
    await prisma.product.update({
      where: { id: productId },
      data: { isActive: false },
    });
    revalidatePath("/admin/products");
    return {
      ok: false,
      error:
        "Product has order history, so it was deactivated instead of deleted.",
    };
  }

  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true };
}
