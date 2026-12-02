import "server-only";

import { prisma } from "@/lib/db/prisma";

/** Full settings row — admin only. Prefer getPublicStoreSettings for storefront. */
export async function getStoreSettings() {
  return prisma.storeSettings.findUnique({
    where: { key: "default" },
  });
}

/** Storefront-safe settings without bank account secrets. */
export async function getPublicStoreSettings() {
  return prisma.storeSettings.findUnique({
    where: { key: "default" },
    select: {
      storeName: true,
      tagline: true,
      description: true,
      logoUrl: true,
      contactEmail: true,
      contactPhone: true,
      whatsappNumber: true,
      currencyCode: true,
      currencySymbol: true,
      deliveryFeeKobo: true,
      instagramUrl: true,
      facebookUrl: true,
      twitterUrl: true,
      tiktokUrl: true,
    },
  });
}

/** Payment page needs bank details after an order is placed. */
export async function getPaymentInstructionsSettings() {
  return prisma.storeSettings.findUnique({
    where: { key: "default" },
    select: {
      storeName: true,
      whatsappNumber: true,
      bankName: true,
      accountName: true,
      accountNumber: true,
      paymentInstructions: true,
      currencyCode: true,
      currencySymbol: true,
    },
  });
}
