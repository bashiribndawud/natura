import type { OrderStatus, Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";

export async function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      notifications: { orderBy: { createdAt: "desc" } },
      customer: true,
    },
  });
}

export async function listOrdersByStatus(status: OrderStatus) {
  return prisma.order.findMany({
    where: { status },
    include: {
      items: true,
      customer: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function listAdminOrders() {
  return prisma.order.findMany({
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      customer: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: {
        orderBy: { createdAt: "desc" },
        include: {
          verifiedByAdmin: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      notifications: { orderBy: { createdAt: "desc" } },
      customer: true,
    },
  });
}

export async function createOrderWithItems(
  data: Prisma.OrderCreateInput
) {
  return prisma.order.create({
    data,
    include: {
      items: true,
      payments: true,
    },
  });
}
