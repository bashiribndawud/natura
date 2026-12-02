"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { logoutAdmin } from "@/app/actions/admin/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

type AdminShellProps = {
  adminName: string;
  children: React.ReactNode;
};

export function AdminShell({ adminName, children }: AdminShellProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-brand-cream text-brand-charcoal">
      <div className="flex min-h-screen">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 w-64 border-r border-brand-sand/70 bg-brand-forest text-brand-cream transition-transform lg:static lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex h-16 items-center justify-between px-5">
            <Link href="/admin" className="font-heading text-xl tracking-wide">
              NATURA
            </Link>
            <button
              type="button"
              className="rounded-md p-1 lg:hidden"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="space-y-1 px-3 pb-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(
                item.href,
                "exact" in item ? item.exact : false
              );
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                    active
                      ? "bg-brand-cream/15 text-white"
                      : "text-brand-cream/80 hover:bg-brand-cream/10 hover:text-white"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="absolute inset-x-0 bottom-0 border-t border-brand-cream/15 p-4">
            <p className="mb-3 truncate px-1 text-xs text-brand-cream/70">
              Signed in as {adminName}
            </p>
            <form action={logoutAdmin}>
              <Button
                type="submit"
                variant="outline"
                className="w-full border-brand-cream/30 bg-transparent text-brand-cream hover:bg-brand-cream/10 hover:text-white"
              >
                <LogOut data-icon="inline-start" />
                Logout
              </Button>
            </form>
          </div>
        </aside>

        {open ? (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-brand-charcoal/40 lg:hidden"
            aria-label="Close overlay"
            onClick={() => setOpen(false)}
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-brand-sand/60 bg-brand-cream/95 px-4 backdrop-blur sm:px-6">
            <button
              type="button"
              className="rounded-md p-1.5 text-brand-forest lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <p className="font-heading text-lg text-brand-forest lg:hidden">
              Admin
            </p>
          </header>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
