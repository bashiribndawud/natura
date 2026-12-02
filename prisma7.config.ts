import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Prefer DIRECT_URL (session pooler) for Prisma CLI migrate/studio.
 * Fall back to DATABASE_URL, then a local placeholder so `prisma generate`
 * (used in postinstall on Vercel) does not fail when env is not loaded yet.
 * Runtime queries still use DATABASE_URL via lib/db/prisma.ts.
 */
const datasourceUrl =
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@127.0.0.1:5432/postgres";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: datasourceUrl,
  },
});
