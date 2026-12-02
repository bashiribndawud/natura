import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const settings = await prisma.storeSettings.update({
    where: { key: "default" },
    data: {
      bankName: "Opay",
      accountName: "Amirah Dolapo Bashir",
      accountNumber: "8024326361",
    },
  });

  console.log("Bank details updated:");
  console.log(`- Bank: ${settings.bankName}`);
  console.log(`- Account name: ${settings.accountName}`);
  console.log(`- Account number: ${settings.accountNumber}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
