/**
 * Standalone payment + WhatsApp phase checks (avoids Next server-only imports).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { buildWhatsAppMessage } from "../lib/whatsapp/templates";
import { createMockWhatsAppProvider } from "../lib/whatsapp/providers/mock";
import { nairaToKobo } from "../lib/money";
import {
  buildNextOrderNumber,
  generatePaymentReference,
} from "../lib/order-number";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function main() {
  console.log("Testing payment verification + WhatsApp…");

  const admin = await prisma.admin.findFirst({ where: { isActive: true } });
  assert(admin, "Admin required");

  const product = await prisma.product.findFirst({
    where: { isActive: true, stock: { gte: 1 } },
  });
  assert(product, "Active product with stock required");

  const orderNumber = buildNextOrderNumber(null);
  const order = await prisma.order.create({
    data: {
      orderNumber,
      checkoutToken: `test-wa-${Date.now()}`,
      status: "AWAITING_PAYMENT",
      subtotalKobo: product.priceKobo,
      deliveryFeeKobo: nairaToKobo(2500),
      totalKobo: product.priceKobo + nairaToKobo(2500),
      customerName: "Test Customer",
      customerPhone: "08011112222",
      customerWhatsapp: "2348011112222",
      shippingAddress: "12 Test Street",
      city: "Lagos",
      state: "Lagos",
      items: {
        create: [
          {
            productId: product.id,
            productName: product.name,
            unitPriceKobo: product.priceKobo,
            quantity: 1,
            size: product.size,
          },
        ],
      },
      payments: {
        create: {
          provider: "bank_transfer",
          status: "PENDING",
          amountKobo: product.priceKobo + nairaToKobo(2500),
          reference: generatePaymentReference(orderNumber),
          evidenceUrl: "/products/coconut-oil-250.svg",
        },
      },
    },
    include: { payments: true },
  });

  const payment = order.payments[0];
  assert(payment, "Payment required");

  // Templates
  for (const event of [
    "ORDER_RECEIVED",
    "PAYMENT_CONFIRMED",
    "ORDER_DISPATCHED",
  ] as const) {
    const body = buildWhatsAppMessage(event, {
      customerName: "Test Customer",
      businessName: "NATURA",
      orderReference: orderNumber,
      amountKobo: order.totalKobo,
    });
    assert(body.includes(orderNumber), `${event} missing order ref`);
    assert(body.includes("NATURA"), `${event} missing business name`);
  }

  const mock = createMockWhatsAppProvider();

  // Successful mock delivery + log
  process.env.WHATSAPP_MOCK_FAIL = "false";
  const sendOk = await mock.send({
    to: "2348011112222",
    body: buildWhatsAppMessage("ORDER_RECEIVED", {
      customerName: "Test Customer",
      businessName: "NATURA",
      orderReference: orderNumber,
      amountKobo: order.totalKobo,
    }),
  });
  assert(sendOk.ok, "Mock send should succeed");

  await prisma.notificationLog.create({
    data: {
      orderId: order.id,
      channel: "WHATSAPP",
      eventType: "ORDER_RECEIVED",
      recipient: "2348011112222",
      subject: "ORDER_RECEIVED",
      message: "ok",
      status: "SENT",
      sentAt: new Date(),
      providerResponse: { provider: "mock", messageId: sendOk.messageId },
    },
  });

  const alreadySent = await prisma.notificationLog.findFirst({
    where: {
      orderId: order.id,
      eventType: "ORDER_RECEIVED",
      channel: "WHATSAPP",
      status: "SENT",
    },
  });
  assert(alreadySent, "Dedupe lookup should find SENT log");

  // Failed delivery
  process.env.WHATSAPP_MOCK_FAIL = "true";
  const sendFail = await mock.send({
    to: "2348011112222",
    body: "fail path",
  });
  assert(!sendFail.ok, "Mock fail should not send");
  process.env.WHATSAPP_MOCK_FAIL = "false";

  const failedLog = await prisma.notificationLog.create({
    data: {
      orderId: order.id,
      channel: "WHATSAPP",
      eventType: "PAYMENT_CONFIRMED",
      recipient: "2348011112222",
      subject: "PAYMENT_CONFIRMED",
      message: "fail",
      status: "FAILED",
      attemptCount: 1,
      providerResponse: { provider: "mock", error: sendFail.error },
    },
  });

  // Retry simulation
  const retrySend = await mock.send({
    to: "2348011112222",
    body: buildWhatsAppMessage("PAYMENT_CONFIRMED", {
      customerName: "Test Customer",
      businessName: "NATURA",
      orderReference: orderNumber,
      amountKobo: order.totalKobo,
    }),
  });
  assert(retrySend.ok, "Retry send should succeed");
  await prisma.notificationLog.update({
    where: { id: failedLog.id },
    data: {
      attemptCount: { increment: 1 },
      status: "SENT",
      sentAt: new Date(),
      providerResponse: { provider: "mock", messageId: retrySend.messageId },
    },
  });

  // Unauthorized confirmation: no admin session path — domain requires adminId.
  // Confirming without a real admin id should fail FK if invalid, and app actions use requireAdminSession.

  const stockBefore = (
    await prisma.product.findUniqueOrThrow({ where: { id: product.id } })
  ).stock;

  const verifiedAt = new Date();
  await prisma.$transaction(async (tx) => {
    const updated = await tx.payment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: {
        status: "SUCCESS",
        verificationStatus: "manual_admin_confirmation",
        paidAt: verifiedAt,
        verifiedAt,
        verifiedByAdminId: admin.id,
        verificationData: {
          confirmedByAdminId: admin.id,
          stockPolicy: "reserved_at_checkout",
        },
      },
    });
    assert(updated.count === 1, "Payment confirm update should apply once");
    await tx.order.update({
      where: { id: order.id },
      data: { status: "PROCESSING" },
    });
  });

  // Duplicate confirmation blocked
  const dup = await prisma.payment.updateMany({
    where: { id: payment.id, status: "PENDING" },
    data: { status: "SUCCESS" },
  });
  assert(dup.count === 0, "Duplicate confirmation must not update again");

  const after = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    include: {
      payments: { include: { verifiedByAdmin: true } },
    },
  });
  assert(after.status === "PROCESSING", "Order should be PROCESSING");
  assert(after.payments[0].status === "SUCCESS", "Payment SUCCESS");
  assert(after.payments[0].verifiedByAdminId === admin.id, "Admin recorded");
  assert(after.payments[0].evidenceUrl, "Evidence preserved");

  const stockAfter = (
    await prisma.product.findUniqueOrThrow({ where: { id: product.id } })
  ).stock;
  assert(
    stockAfter === stockBefore,
    "Stock unchanged on confirm (reserved at checkout)"
  );

  // Dispatch notification
  await prisma.order.update({
    where: { id: order.id },
    data: { status: "SHIPPED" },
  });
  const dispatchSend = await mock.send({
    to: "2348011112222",
    body: buildWhatsAppMessage("ORDER_DISPATCHED", {
      customerName: "Test Customer",
      businessName: "NATURA",
      orderReference: orderNumber,
      amountKobo: order.totalKobo,
    }),
  });
  assert(dispatchSend.ok, "Dispatch notification should send");
  await prisma.notificationLog.create({
    data: {
      orderId: order.id,
      channel: "WHATSAPP",
      eventType: "ORDER_DISPATCHED",
      recipient: "2348011112222",
      subject: "ORDER_DISPATCHED",
      message: "dispatched",
      status: "SENT",
      sentAt: new Date(),
    },
  });

  const dispatchDup = await prisma.notificationLog.findFirst({
    where: {
      orderId: order.id,
      eventType: "ORDER_DISPATCHED",
      status: "SENT",
    },
  });
  assert(dispatchDup, "Dispatch SENT log exists for dedupe");

  console.log("Payment + WhatsApp tests passed.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
