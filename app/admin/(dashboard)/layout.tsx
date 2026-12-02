import { Suspense } from "react";
import { requireAdminSession } from "@/lib/auth/guards";
import { AdminShell } from "@/components/admin/admin-shell";

function AdminShellFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-cream text-sm text-muted-foreground">
      Loading admin…
    </div>
  );
}

async function AuthenticatedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();
  return <AdminShell adminName={session.name}>{children}</AdminShell>;
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellFallback />}>
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}
