import assert from "node:assert/strict";
import {
  isTransientDbError,
  withDbRetry,
} from "../lib/db/retry";

async function main() {
  assert.equal(
    isTransientDbError(new Error("Can't reach database server")),
    true
  );
  assert.equal(
    isTransientDbError({ code: "ECONNREFUSED", message: "connect" }),
    true
  );
  assert.equal(
    isTransientDbError({ code: "P1001", message: "unreachable" }),
    true
  );
  assert.equal(
    isTransientDbError(new Error("Unique constraint failed")),
    false
  );

  let attempts = 0;
  const value = await withDbRetry(
    async () => {
      attempts += 1;
      if (attempts < 3) {
        const error = new Error("Connection terminated unexpectedly");
        (error as Error & { code?: string }).code = "ECONNRESET";
        throw error;
      }
      return "ok";
    },
    { attempts: 5, baseDelayMs: 10, maxDelayMs: 20 }
  );

  assert.equal(value, "ok");
  assert.equal(attempts, 3);

  let failedAttempts = 0;
  await assert.rejects(
    () =>
      withDbRetry(
        async () => {
          failedAttempts += 1;
          throw new Error("Unique constraint failed on email");
        },
        { attempts: 5, baseDelayMs: 5, maxDelayMs: 10 }
      ),
    /Unique constraint failed/
  );
  assert.equal(failedAttempts, 1, "Non-transient errors must not retry");

  console.log("DB retry tests passed.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
