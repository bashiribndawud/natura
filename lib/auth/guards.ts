import "server-only";

import { redirect } from "next/navigation";
import { getAdminById } from "@/lib/db/admins";
import { getAdminSession, type AdminSessionPayload } from "@/lib/auth/session";

export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const admin = await getAdminById(session.adminId);
  if (!admin || !admin.isActive) {
    redirect("/admin/login");
  }

  return {
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
  };
}

export async function requireAdminApi(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  const admin = await getAdminById(session.adminId);
  if (!admin || !admin.isActive) {
    throw new Error("UNAUTHORIZED");
  }

  return {
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
  };
}
