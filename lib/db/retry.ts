/**
 * Retry helpers for free-tier Postgres cold starts (Neon/Supabase pause/wake).
 */

export type RetryOptions = {
  attempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
};

function readPositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export function getDbRetryDefaults(): Required<
  Omit<RetryOptions, "onRetry">
> {
  return {
    attempts: readPositiveInt(process.env.DB_RETRY_ATTEMPTS, 5),
    baseDelayMs: readPositiveInt(process.env.DB_RETRY_BASE_DELAY_MS, 500),
    maxDelayMs: readPositiveInt(process.env.DB_RETRY_MAX_DELAY_MS, 5000),
  };
}

function collectErrorText(error: unknown): string {
  if (!error) return "";
  if (typeof error === "string") return error;
  if (error instanceof Error) {
    const cause =
      "cause" in error && error.cause != null
        ? ` ${collectErrorText(error.cause)}`
        : "";
    return `${error.name} ${error.message}${cause}`;
  }
  if (typeof error === "object") {
    const record = error as Record<string, unknown>;
    return [record.code, record.message, record.severity]
      .filter(Boolean)
      .join(" ");
  }
  return String(error);
}

/** Transient connection / wake-up failures worth retrying. */
export function isTransientDbError(error: unknown): boolean {
  const text = collectErrorText(error).toLowerCase();
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
      ? (error as { code: string }).code.toUpperCase()
      : "";

  const transientCodes = new Set([
    "ECONNREFUSED",
    "ECONNRESET",
    "ETIMEDOUT",
    "ENOTFOUND",
    "EAI_AGAIN",
    "EPIPE",
    "EHOSTUNREACH",
    "ECONNABORTED",
    "57P01", // admin_shutdown
    "57P03", // cannot_connect_now
    "08000",
    "08001",
    "08003",
    "08006",
    "08004",
    "40001", // serialization_failure (occasional on free tiers)
    "40P01", // deadlock
    "P1001", // Prisma: can't reach database server
    "P1017", // Prisma: server closed connection
    "P2024", // timed out fetching connection from pool
  ]);

  if (code && transientCodes.has(code)) {
    return true;
  }

  const transientPatterns = [
    "can't reach database server",
    "cannot reach database server",
    "connection terminated",
    "connection closed",
    "connection reset",
    "connection refused",
    "server closed the connection",
    "the database system is starting up",
    "the database system is in recovery mode",
    "too many clients",
    "remaining connection slots",
    "timeout exceeded when trying to connect",
    "connect etimedout",
    "connect econnrefused",
    "connect econnreset",
    "socket hang up",
    "neon",
    "cold start",
    "pausing",
    "waking",
    "temporarily unavailable",
    "could not connect",
    "failed to connect",
    "connection timed out",
  ];

  return transientPatterns.some((pattern) => text.includes(pattern));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function computeDelay(attempt: number, baseDelayMs: number, maxDelayMs: number) {
  const exponential = baseDelayMs * 2 ** (attempt - 1);
  const jitter = Math.floor(Math.random() * Math.min(250, baseDelayMs));
  return Math.min(maxDelayMs, exponential + jitter);
}

/**
 * Run an async DB operation with exponential backoff on transient failures.
 */
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const defaults = getDbRetryDefaults();
  const attempts = options.attempts ?? defaults.attempts;
  const baseDelayMs = options.baseDelayMs ?? defaults.baseDelayMs;
  const maxDelayMs = options.maxDelayMs ?? defaults.maxDelayMs;

  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      const shouldRetry =
        attempt < attempts && isTransientDbError(error);

      if (!shouldRetry) {
        throw error;
      }

      const delayMs = computeDelay(attempt, baseDelayMs, maxDelayMs);
      if (options.onRetry) {
        options.onRetry(error, attempt, delayMs);
      } else if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[db-retry] Attempt ${attempt}/${attempts} failed; retrying in ${delayMs}ms`,
          error instanceof Error ? error.message : error
        );
      } else {
        console.warn(
          `[db-retry] Attempt ${attempt}/${attempts} failed; retrying in ${delayMs}ms`
        );
      }

      await sleep(delayMs);
    }
  }

  throw lastError;
}
