import { prisma } from "@/lib/db/prisma";

export async function getAdminByEmail(email: string) {
  return prisma.admin.findUnique({
    where: { email: email.toLowerCase() },
  });
}

export async function getAdminById(id: string) {
  return prisma.admin.findUnique({
    where: { id },
  });
}

export async function listActiveAdmins() {
  return prisma.admin.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}
