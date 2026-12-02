"use server";

import { redirect } from "next/navigation";
import { getAdminByEmail } from "@/lib/db/admins";
import { verifyPassword } from "@/lib/auth/password";
import {
  clearAdminSessionCookie,
  createAdminSessionToken,
  setAdminSessionCookie,
} from "@/lib/auth/session";

export type AuthActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function loginAdmin(input: {
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  const admin = await getAdminByEmail(email);
  if (!admin || !admin.isActive) {
    return { ok: false, error: "Invalid email or password." };
  }

  const valid = await verifyPassword(password, admin.passwordHash);
  if (!valid) {
    return { ok: false, error: "Invalid email or password." };
  }

  const token = await createAdminSessionToken({
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
  });
  await setAdminSessionCookie(token);

  return { ok: true };
}

export async function logoutAdmin() {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}
