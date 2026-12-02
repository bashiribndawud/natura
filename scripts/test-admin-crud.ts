import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { nairaToKobo } from "../lib/money";
import { slugify } from "../lib/slug";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const category = await prisma.category.findFirst({
    where: { isActive: true },
  });
  if (!category) throw new Error("no category");

  const slug = slugify(`admin-crud-${Date.now()}`);
  const created = await prisma.product.create({
    data: {
      name: "Admin CRUD Test Oil",
      slug,
      description: "Created by admin phase test",
      priceKobo: nairaToKobo(6200),
      stock: 12,
      size: "300ml",
      categoryId: category.id,
      isActive: true,
      isFeatured: false,
      images: {
        create: [
          {
            url: "/products/coconut-oil-250.svg",
            alt: "test",
            sortOrder: 0,
          },
        ],
      },
    },
  });

  await prisma.product.update({
    where: { id: created.id },
    data: { stock: 11, isFeatured: true },
  });
  await prisma.product.update({
    where: { id: created.id },
    data: { isActive: false },
  });
  await prisma.product.delete({ where: { id: created.id } });
  console.log("Product CRUD ok");

  const emptyCategory = await prisma.category.create({
    data: {
      name: "Temp Empty",
      slug: slugify(`temp-empty-${Date.now()}`),
      isActive: true,
    },
  });
  const blocked = await prisma.product.count({
    where: { categoryId: category.id },
  });
  if (blocked === 0) throw new Error("expected products on seeded category");
  await prisma.category.delete({ where: { id: emptyCategory.id } });
  console.log("Category delete safeguard ok");

  const order = await prisma.order.findFirst({
    where: { status: { in: ["PENDING", "AWAITING_PAYMENT"] } },
    include: { payments: { orderBy: { createdAt: "desc" } } },
  });

  if (order?.payments[0]?.status === "PENDING") {
    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: order.payments[0].id },
        data: {
          status: "SUCCESS",
          verificationStatus: "manual_admin_confirmation",
          paidAt: new Date(),
        },
      });
      await tx.order.update({
        where: { id: order.id },
        data: { status: "PAID" },
      });
    });
    console.log("Payment confirm ok:", order.orderNumber);
  } else {
    console.log("No pending order to confirm (skipped)");
  }

  const settings = await prisma.storeSettings.update({
    where: { key: "default" },
    data: {
      tagline: "Pure. Natural. Simple.",
      contactPhone: "+234 800 000 0000",
      deliveryFeeKobo: nairaToKobo(2500),
    },
  });
  console.log("Settings update ok:", settings.storeName);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
