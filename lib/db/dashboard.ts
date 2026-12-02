import "server-only";

import { prisma } from "@/lib/db/prisma";

export async function getDashboardStats() {
  const [
    totalOrders,
    pendingPayments,
    paidOrders,
    salesAggregate,
    totalProducts,
    activeProducts,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.payment.count({ where: { status: "SUCCESS" } }),
    prisma.order.aggregate({
      where: {
        status: { in: ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] },
      },
      _sum: { totalKobo: true },
    }),
    prisma.product.count(),
    prisma.product.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        size: true,
        stock: true,
        lowStockAt: true,
      },
      orderBy: { stock: "asc" },
    }),
  ]);

  const lowStockProducts = activeProducts
    .filter((product) => product.stock <= product.lowStockAt)
    .slice(0, 8);

  return {
    totalOrders,
    pendingPayments,
    paidOrders,
    totalSalesKobo: salesAggregate._sum.totalKobo ?? 0,
    totalProducts,
    lowStockProducts,
  };
}
