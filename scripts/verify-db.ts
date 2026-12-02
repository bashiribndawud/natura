import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
  });

  const products = await prisma.product.findMany({
    select: {
      name: true,
      slug: true,
      priceKobo: true,
      size: true,
      stock: true,
    },
    orderBy: [{ name: "asc" }, { size: "asc" }],
  });

  console.log(
    JSON.stringify(
      {
        admins: await prisma.admin.count(),
        categories: await prisma.category.count(),
        products: products.length,
        images: await prisma.productImage.count(),
        settings: await prisma.storeSettings.count(),
        catalogue: products,
      },
      null,
      2
    )
  );

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  process.exitCode = 1;
});
