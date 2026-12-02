import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin login",
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-cream px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-brand-sand/70 bg-white/80 p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="font-heading text-3xl tracking-wide text-brand-forest">
            NATURA
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Administrator sign in
          </p>
        </div>
        <Suspense
          fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" />}
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
