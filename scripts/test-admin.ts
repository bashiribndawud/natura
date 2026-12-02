import "dotenv/config";
import { hash, compare } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { SignJWT, jwtVerify } from "jose";
import { PrismaClient } from "../lib/generated/prisma/client";
import { nairaToKobo } from "../lib/money";
import { slugify } from "../lib/slug";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required");
}

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error("SESSION_SECRET is required (>= 32 chars)");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

async function main() {
  console.log("Testing admin auth + CRUD…");

  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  assert(email && password, "ADMIN_EMAIL and ADMIN_PASSWORD required");

  const admin = await prisma.admin.findUnique({ where: { email: email! } });
  assert(admin, "Admin user missing — run seed first");
  assert(admin!.isActive, "Admin should be active");

  const passwordOk = await compare(password!, admin!.passwordHash);
  assert(passwordOk, "Admin password hash verification failed");

  const token = await new SignJWT({
    adminId: admin!.id,
    email: admin!.email,
    name: admin!.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(sessionSecret));

  const verified = await jwtVerify(
    token,
    new TextEncoder().encode(sessionSecret)
  );
  assert(verified.payload.adminId === admin!.id, "JWT adminId mismatch");

  const categorySlug = `test-cat-${Date.now()}`;
  const category = await prisma.category.create({
    data: {
      name: "Test Category",
      slug: categorySlug,
      description: "Temporary category for admin tests",
      isActive: true,
    },
  });

  const productSlug = slugify(`test-product-${Date.now()}`);
  const product = await prisma.product.create({
    data: {
      name: "Test Product",
      slug: productSlug,
      description: "Temporary product",
      priceKobo: nairaToKobo(4500),
      stock: 3,
      lowStockAt: 5,
      size: "250ml",
      isFeatured: false,
      isActive: true,
      categoryId: category.id,
      images: {
        create: [
          {
            url: "/products/coconut-oil-250.svg",
            alt: "Test product image",
            sortOrder: 0,
          },
        ],
      },
    },
  });

  const blockedDelete = await prisma.product.count({
    where: { id: product.id, orderItems: { some: {} } },
  });
  assert(blockedDelete === 0, "Fresh product should have no order items");

  await prisma.product.update({
    where: { id: product.id },
    data: { isActive: false, stock: 2 },
  });

  const productCountWithCategory = await prisma.product.count({
    where: { categoryId: category.id },
  });
  assert(
    productCountWithCategory === 1,
    "Category delete should be blocked while products remain"
  );

  await prisma.product.delete({ where: { id: product.id } });
  await prisma.category.delete({ where: { id: category.id } });

  const settings = await prisma.storeSettings.upsert({
    where: { key: "default" },
    update: {
      contactPhone: "+234 800 111 2222",
      logoUrl: "/brand/logo.svg",
    },
    create: {
      key: "default",
      storeName: "NATURA",
      contactPhone: "+234 800 111 2222",
      logoUrl: "/brand/logo.svg",
      deliveryFeeKobo: nairaToKobo(2500),
    },
  });
  assert(settings.contactPhone, "Settings contactPhone should persist");
  assert(settings.logoUrl, "Settings logoUrl should persist");

  const stats = {
    totalOrders: await prisma.order.count(),
    pendingPayments: await prisma.payment.count({
      where: { status: "PENDING" },
    }),
    paidOrders: await prisma.order.count({ where: { status: "PAID" } }),
    totalProducts: await prisma.product.count(),
  };
  console.log("Dashboard stats sample:", stats);

  const rehash = await hash(password!, 12);
  assert(await compare(password!, rehash), "bcrypt round-trip failed");

  console.log("Admin tests passed.");
}

main()
  .catch((error) => {
    console.error("Admin tests failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
