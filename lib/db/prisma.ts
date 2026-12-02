import "server-only";

import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { withDbRetry } from "@/lib/db/retry";

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
  pgPool: Pool | undefined;
};

function createPool(connectionString: string) {
  return new Pool({
    connectionString,
    // Keep the pool small on serverless / free-tier hosts
    max: Number(process.env.DB_POOL_MAX ?? 5),
    // Allow enough time for a paused Neon/Supabase instance to wake
    connectionTimeoutMillis: Number(
      process.env.DB_CONNECTION_TIMEOUT_MS ?? 20_000
    ),
    idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT_MS ?? 30_000),
    keepAlive: true,
    allowExitOnIdle: true,
  });
}

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL."
    );
  }

  const pool = globalForPrisma.pgPool ?? createPool(connectionString);
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pgPool = pool;
  }

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({ adapter });

  /**
   * Retry all Prisma queries on transient connection errors so free-tier
   * database wake-ups do not surface as hard failures to shoppers/admins.
   */
  return client.$extends({
    query: {
      async $allOperations({ args, query }) {
        return withDbRetry(() => query(args));
      },
    },
  });
}

/**
 * Shared Prisma client for server-side use only.
 * Do not import this module from Client Components.
 */
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export type DbClient = typeof prisma;
