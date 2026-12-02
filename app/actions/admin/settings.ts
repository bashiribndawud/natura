"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { nairaToKobo } from "@/lib/money";

export type SettingsActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateStoreSettings(
  formData: FormData
): Promise<SettingsActionResult> {
  await requireAdminSession();

  const storeName = String(formData.get("storeName") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim() || null;
  const logoUrl = String(formData.get("logoUrl") ?? "").trim() || null;
  const contactEmail = String(formData.get("contactEmail") ?? "").trim() || null;
  const contactPhone = String(formData.get("contactPhone") ?? "").trim() || null;
  const whatsappNumber =
    String(formData.get("whatsappNumber") ?? "").trim() || null;
  const bankName = String(formData.get("bankName") ?? "").trim() || null;
  const accountName = String(formData.get("accountName") ?? "").trim() || null;
  const accountNumber =
    String(formData.get("accountNumber") ?? "").trim() || null;
  const paymentInstructions =
    String(formData.get("paymentInstructions") ?? "").trim() || null;
  const instagramUrl = String(formData.get("instagramUrl") ?? "").trim() || null;
  const facebookUrl = String(formData.get("facebookUrl") ?? "").trim() || null;
  const twitterUrl = String(formData.get("twitterUrl") ?? "").trim() || null;
  const tiktokUrl = String(formData.get("tiktokUrl") ?? "").trim() || null;
  const deliveryNgn = Number(
    String(formData.get("deliveryFeeNgn") ?? "0").replace(/,/g, "")
  );
  const lowStockThreshold = Number(formData.get("lowStockThreshold") ?? 5);

  if (!storeName) {
    return { ok: false, error: "Business name is required." };
  }

  if (!Number.isFinite(deliveryNgn) || deliveryNgn < 0) {
    return { ok: false, error: "Delivery fee must be a valid amount." };
  }

  await prisma.storeSettings.upsert({
    where: { key: "default" },
    update: {
      storeName,
      tagline,
      description,
      logoUrl,
      contactEmail,
      contactPhone,
      whatsappNumber,
      bankName,
      accountName,
      accountNumber,
      paymentInstructions,
      instagramUrl,
      facebookUrl,
      twitterUrl,
      tiktokUrl,
      deliveryFeeKobo: nairaToKobo(deliveryNgn),
      lowStockThreshold: Number.isFinite(lowStockThreshold)
        ? lowStockThreshold
        : 5,
    },
    create: {
      key: "default",
      storeName,
      tagline,
      description,
      logoUrl,
      contactEmail,
      contactPhone,
      whatsappNumber,
      bankName,
      accountName,
      accountNumber,
      paymentInstructions,
      instagramUrl,
      facebookUrl,
      twitterUrl,
      tiktokUrl,
      deliveryFeeKobo: nairaToKobo(deliveryNgn),
      lowStockThreshold: Number.isFinite(lowStockThreshold)
        ? lowStockThreshold
        : 5,
    },
  });

  revalidatePath("/admin/settings");
  revalidatePath("/checkout");
  revalidatePath("/cart");
  return { ok: true };
}
