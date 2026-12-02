-- AlterTable
ALTER TABLE "orders" ADD COLUMN "checkoutToken" TEXT,
ADD COLUMN "city" TEXT,
ADD COLUMN "customerWhatsapp" TEXT,
ADD COLUMN "deliveryFeeKobo" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "state" TEXT,
ADD COLUMN "subtotalKobo" INTEGER NOT NULL DEFAULT 0;

-- Backfill any existing rows with unique checkout tokens, then enforce NOT NULL + unique
UPDATE "orders"
SET "checkoutToken" = 'legacy-' || "id"
WHERE "checkoutToken" IS NULL;

ALTER TABLE "orders"
ALTER COLUMN "checkoutToken" SET NOT NULL;

ALTER TABLE "orders"
ALTER COLUMN "subtotalKobo" DROP DEFAULT;

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN "accountName" TEXT,
ADD COLUMN "accountNumber" TEXT,
ADD COLUMN "bankName" TEXT,
ADD COLUMN "deliveryFeeKobo" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "paymentInstructions" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "orders_checkoutToken_key" ON "orders"("checkoutToken");
