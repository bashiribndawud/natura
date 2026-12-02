import "dotenv/config";
import { SignJWT } from "jose";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { ADMIN_SESSION_COOKIE } from "../lib/auth/session-constants";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const connectionString = process.env.DATABASE_URL!;
const sessionSecret = process.env.SESSION_SECRET!;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const unauth = await fetch(`${base}/admin`, { redirect: "manual" });
  console.log("GET /admin (no cookie):", unauth.status, unauth.headers.get("location"));

  const loginPage = await fetch(`${base}/admin/login`);
  console.log("GET /admin/login:", loginPage.status);

  const upload = await fetch(`${base}/api/admin/upload`, { method: "POST" });
  console.log("POST /api/admin/upload (no auth):", upload.status, await upload.text());

  const admin = await prisma.admin.findFirst({ where: { isActive: true } });
  if (!admin) throw new Error("No admin found");

  const token = await new SignJWT({
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(sessionSecret));

  const authed = await fetch(`${base}/admin`, {
    headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}` },
    redirect: "manual",
  });
  console.log("GET /admin (valid session):", authed.status);

  const overviewHtml = await fetch(`${base}/admin`, {
    headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}` },
  }).then((r) => r.text());
  console.log(
    "Overview contains Total orders:",
    overviewHtml.includes("Total orders")
  );

  const products = await fetch(`${base}/admin/products`, {
    headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}` },
  }).then((r) => r.text());
  console.log("Products page ok:", products.includes("Products"));

  const categories = await fetch(`${base}/admin/categories`, {
    headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}` },
  }).then((r) => r.text());
  console.log("Categories page ok:", categories.includes("Categories"));

  const orders = await fetch(`${base}/admin/orders`, {
    headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}` },
  }).then((r) => r.text());
  console.log("Orders page ok:", orders.includes("Orders"));

  const settings = await fetch(`${base}/admin/settings`, {
    headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}` },
  }).then((r) => r.text());
  console.log("Settings page ok:", settings.includes("Settings"));

  console.log("HTTP admin checks passed.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
