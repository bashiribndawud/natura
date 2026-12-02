"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { slugify } from "@/lib/slug";

export type CategoryActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

export async function createCategory(
  formData: FormData
): Promise<CategoryActionResult> {
  await requireAdminSession();

  const name = String(formData.get("name") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const description = String(formData.get("description") ?? "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  if (!name || !slug) {
    return { ok: false, error: "Name is required." };
  }

  try {
    const category = await prisma.category.create({
      data: { name, slug, description, isActive },
    });
    revalidatePath("/admin/categories");
    revalidatePath("/shop");
    return { ok: true, id: category.id };
  } catch {
    return { ok: false, error: "Unable to create category. Slug may already exist." };
  }
}

export async function updateCategory(
  categoryId: string,
  formData: FormData
): Promise<CategoryActionResult> {
  await requireAdminSession();

  const name = String(formData.get("name") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const description = String(formData.get("description") ?? "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  if (!name || !slug) {
    return { ok: false, error: "Name is required." };
  }

  try {
    await prisma.category.update({
      where: { id: categoryId },
      data: { name, slug, description, isActive },
    });
    revalidatePath("/admin/categories");
    revalidatePath("/shop");
    return { ok: true, id: categoryId };
  } catch {
    return { ok: false, error: "Unable to update category." };
  }
}

export async function setCategoryActive(
  categoryId: string,
  isActive: boolean
): Promise<CategoryActionResult> {
  await requireAdminSession();
  await prisma.category.update({
    where: { id: categoryId },
    data: { isActive },
  });
  revalidatePath("/admin/categories");
  return { ok: true, id: categoryId };
}

export async function deleteCategory(
  categoryId: string
): Promise<CategoryActionResult> {
  await requireAdminSession();

  const productCount = await prisma.product.count({
    where: { categoryId },
  });

  if (productCount > 0) {
    return {
      ok: false,
      error: `Cannot delete category while ${productCount} product(s) are assigned. Reassign or deactivate products first.`,
    };
  }

  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categories");
  return { ok: true };
}
