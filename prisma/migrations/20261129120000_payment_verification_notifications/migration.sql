-- AlterTable
ALTER TABLE "payments" ADD COLUMN "evidenceUrl" TEXT,
ADD COLUMN "verifiedAt" TIMESTAMP(3),
ADD COLUMN "verifiedByAdminId" TEXT;

-- AlterTable
ALTER TABLE "notification_logs" ADD COLUMN "eventType" TEXT,
ADD COLUMN "attemptCount" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX "payments_verifiedByAdminId_idx" ON "payments"("verifiedByAdminId");

-- CreateIndex
CREATE INDEX "notification_logs_orderId_eventType_status_idx" ON "notification_logs"("orderId", "eventType", "status");

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_verifiedByAdminId_fkey" FOREIGN KEY ("verifiedByAdminId") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;
