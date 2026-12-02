import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { nairaToKobo } from "../lib/money";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to run the seed script.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "NATURA Admin";

  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment before seeding."
    );
  }

  const passwordHash = await hash(password, 12);

  return prisma.admin.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      isActive: true,
    },
    create: {
      email,
      name,
      passwordHash,
      isActive: true,
    },
  });
}

async function seedSettings() {
  return prisma.storeSettings.upsert({
    where: { key: "default" },
    update: {
      storeName: "NATURA",
      tagline: "Pure. Natural. Simple.",
      description:
        "Premium coconut oil, tapioca, and other natural products for everyday living.",
      contactEmail: "hello@natura.example",
      contactPhone: process.env.STORE_CONTACT_PHONE || "+234 800 000 0000",
      whatsappNumber: process.env.STORE_WHATSAPP || "2348024326361",
      currencyCode: "NGN",
      currencySymbol: "₦",
      deliveryFeeKobo: nairaToKobo(2500),
      bankName: process.env.STORE_BANK_NAME || "Demo Bank Nigeria",
      accountName: process.env.STORE_ACCOUNT_NAME || "NATURA Natural Products",
      accountNumber: process.env.STORE_ACCOUNT_NUMBER || "0123456789",
      paymentInstructions:
        process.env.STORE_PAYMENT_INSTRUCTIONS ||
        "Transfer the exact order total to the account below. Use your order reference as the transfer narration. We will confirm payment shortly.",
      instagramUrl: process.env.STORE_INSTAGRAM_URL || null,
      facebookUrl: process.env.STORE_FACEBOOK_URL || null,
      twitterUrl: process.env.STORE_TWITTER_URL || null,
      tiktokUrl: process.env.STORE_TIKTOK_URL || null,
    },
    create: {
      key: "default",
      storeName: "NATURA",
      tagline: "Pure. Natural. Simple.",
      description:
        "Premium coconut oil, tapioca, and other natural products for everyday living.",
      contactEmail: "hello@natura.example",
      contactPhone: process.env.STORE_CONTACT_PHONE || "+234 800 000 0000",
      whatsappNumber: process.env.STORE_WHATSAPP || "2348024326361",
      currencyCode: "NGN",
      currencySymbol: "₦",
      deliveryFeeKobo: nairaToKobo(2500),
      bankName: process.env.STORE_BANK_NAME || "Demo Bank Nigeria",
      accountName: process.env.STORE_ACCOUNT_NAME || "NATURA Natural Products",
      accountNumber: process.env.STORE_ACCOUNT_NUMBER || "0123456789",
      paymentInstructions:
        process.env.STORE_PAYMENT_INSTRUCTIONS ||
        "Transfer the exact order total to the account below. Use your order reference as the transfer narration. We will confirm payment shortly.",
      instagramUrl: process.env.STORE_INSTAGRAM_URL || null,
      facebookUrl: process.env.STORE_FACEBOOK_URL || null,
      twitterUrl: process.env.STORE_TWITTER_URL || null,
      tiktokUrl: process.env.STORE_TIKTOK_URL || null,
    },
  });
}

async function seedCatalogue() {
  const coconutOil = await prisma.category.upsert({
    where: { slug: "coconut-oil" },
    update: {
      name: "Coconut Oil",
      description: "Cold-pressed coconut oil in practical bottle sizes.",
      isActive: true,
    },
    create: {
      name: "Coconut Oil",
      slug: "coconut-oil",
      description: "Cold-pressed coconut oil in practical bottle sizes.",
      isActive: true,
    },
  });

  const tapioca = await prisma.category.upsert({
    where: { slug: "tapioca" },
    update: {
      name: "Tapioca",
      description: "Clean, finely milled tapioca for everyday cooking.",
      isActive: true,
    },
    create: {
      name: "Tapioca",
      slug: "tapioca",
      description: "Clean, finely milled tapioca for everyday cooking.",
      isActive: true,
    },
  });

  const products = [
    {
      slug: "pure-coconut-oil-250ml",
      name: "Pure Coconut Oil",
      description:
        "Cold-pressed virgin coconut oil with a clean, delicate aroma. Ideal for cooking, skincare rituals, and everyday nourishment.",
      priceKobo: nairaToKobo(5000),
      size: "250ml",
      stock: 40,
      isFeatured: true,
      categoryId: coconutOil.id,
      image: {
        url: "/products/coconut-oil-250.svg",
        alt: "Glass bottle of pure coconut oil on a natural surface",
      },
    },
    {
      slug: "pure-coconut-oil-500ml",
      name: "Pure Coconut Oil",
      description:
        "Our signature cold-pressed coconut oil in a generous 500ml bottle. Smooth texture and naturally fragrant.",
      priceKobo: nairaToKobo(9000),
      size: "500ml",
      stock: 25,
      isFeatured: true,
      categoryId: coconutOil.id,
      image: {
        url: "/products/coconut-oil-500.svg",
        alt: "Larger bottle of pure coconut oil with warm natural light",
      },
    },
    {
      slug: "tapioca-500g",
      name: "Tapioca",
      description:
        "Finely milled tapioca with a soft, clean finish. Perfect for traditional recipes, puddings, and everyday cooking.",
      priceKobo: nairaToKobo(3000),
      size: "500g",
      stock: 50,
      isFeatured: true,
      categoryId: tapioca.id,
      image: {
        url: "/products/tapioca-500.svg",
        alt: "Bowl of tapioca pearls and powder on a linen cloth",
      },
    },
    {
      slug: "tapioca-1kg",
      name: "Tapioca",
      description:
        "Premium tapioca in a family-size 1kg pack. Consistent quality for regular kitchen use.",
      priceKobo: nairaToKobo(5500),
      size: "1kg",
      stock: 8,
      lowStockAt: 10,
      isFeatured: true,
      categoryId: tapioca.id,
      image: {
        url: "/products/tapioca-1kg.svg",
        alt: "Bulk tapioca packed for everyday cooking",
      },
    },
  ] as const;

  for (const product of products) {
    const saved = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        priceKobo: product.priceKobo,
        size: product.size,
        stock: product.stock,
        lowStockAt: "lowStockAt" in product ? product.lowStockAt : 5,
        isFeatured: product.isFeatured,
        isActive: true,
        categoryId: product.categoryId,
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        priceKobo: product.priceKobo,
        size: product.size,
        stock: product.stock,
        lowStockAt: "lowStockAt" in product ? product.lowStockAt : 5,
        isFeatured: product.isFeatured,
        isActive: true,
        categoryId: product.categoryId,
      },
    });

    const existingImage = await prisma.productImage.findFirst({
      where: { productId: saved.id, url: product.image.url },
    });

    if (!existingImage) {
      await prisma.productImage.create({
        data: {
          productId: saved.id,
          url: product.image.url,
          alt: product.image.alt,
          sortOrder: 0,
        },
      });
    }
  }

  return { coconutOil, tapioca, productCount: products.length };
}

async function main() {
  const admin = await seedAdmin();
  const settings = await seedSettings();
  const catalogue = await seedCatalogue();

  console.log("Seed completed:");
  console.log(`- Admin: ${admin.email}`);
  console.log(`- Store: ${settings.storeName}`);
  console.log(
    `- Categories: ${catalogue.coconutOil.name}, ${catalogue.tapioca.name}`
  );
  console.log(`- Products: ${catalogue.productCount}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
