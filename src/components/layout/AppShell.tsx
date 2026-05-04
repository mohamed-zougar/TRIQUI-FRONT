"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ListChecks,
  LogOut,
  Package,
  Plus,
  Truck,
  UserRound,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { logout } from "@/lib/auth";
import type { AuthSummary } from "@/lib/api";
import { cn } from "@/lib/cn";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  matches?: (path: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/client",
    label: "Requests",
    icon: Package,
    matches: (p) => p.startsWith("/client"),
  },
  {
    href: "/shipper",
    label: "Trips",
    icon: Truck,
    matches: (p) => p.startsWith("/shipper"),
  },
  {
    href: "/my-posts",
    label: "My posts",
    icon: ListChecks,
    matches: (p) => p.startsWith("/my-posts") || p.startsWith("/post"),
  },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export interface AppShellProps {
  user: AuthSummary | null;
  children: React.ReactNode;
  showNav?: boolean;
}

export function AppShell({ user, children, showNav = true }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname() || "/";

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface-muted)] pb-20 lg:pb-0">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-white/95 backdrop-blur">
        <div className="container-app flex h-16 items-center justify-between gap-4">
          <Link href="/client" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight text-[var(--color-fg-primary)]">
              <span className="text-[var(--color-brand-500)]">Tri</span>QI+
            </span>
          </Link>

          {showNav ? (
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map((item) => {
                const isActive = item.matches ? item.matches(pathname) : pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[var(--color-brand-50)] text-[var(--color-brand-700)]"
                        : "text-[var(--color-fg-secondary)] hover:bg-[var(--color-surface-subtle)]"
                    )}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/post"
                className="ml-2 inline-flex h-9 items-center gap-2 rounded-xl bg-[var(--color-brand-500)] px-3 text-sm font-semibold text-white hover:bg-[var(--color-brand-600)]"
              >
                <Plus size={16} />
                New post
              </Link>
            </nav>
          ) : null}

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white pl-1 pr-3 py-1 text-sm font-medium text-[var(--color-fg-primary)] hover:bg-[var(--color-surface-subtle)]"
              >
                <Avatar
                  src={user.profilePictureUrl}
                  name={`${user.firstName} ${user.lastName ?? ""}`}
                  size={28}
                />
                <span className="hidden sm:inline">{user.firstName}</span>
              </Link>
            ) : null}
            {showNav ? (
              <button
                type="button"
                onClick={handleLogout}
                className="hidden h-9 items-center gap-1 rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-fg-secondary)] hover:bg-[var(--color-surface-subtle)] sm:inline-flex"
              >
                <LogOut size={16} />
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main>{children}</main>

      {showNav ? <BottomNav pathname={pathname} /> : null}
    </div>
  );
}

function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-white pb-[max(env(safe-area-inset-bottom),0.25rem)] lg:hidden">
      <div className="grid h-16 grid-cols-4 items-stretch">
        {NAV_ITEMS.map((item) => {
          const isActive = item.matches ? item.matches(pathname) : pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium",
                isActive ? "text-[var(--color-brand-500)]" : "text-[var(--color-fg-muted)]"
              )}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function PageHeader({
  title,
  description,
  trailing,
  back,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  back?: { href?: string; onClick?: () => void };
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-3">
        {back ? <BackButton href={back.href} onClick={back.onClick} /> : null}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg-primary)] sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-[var(--color-fg-muted)]">{description}</p>
          ) : null}
        </div>
      </div>
      {trailing ? <div className="flex items-center gap-2">{trailing}</div> : null}
    </div>
  );
}

export function BackButton({ href, onClick }: { href?: string; onClick?: () => void }) {
  const router = useRouter();
  const handle = () => {
    if (onClick) return onClick();
    if (href) return router.push(href);
    router.back();
  };
  return (
    <button
      type="button"
      onClick={handle}
      className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-fg-secondary)] hover:bg-[var(--color-surface-subtle)]"
      aria-label="Go back"
    >
      <ArrowLeft size={16} />
    </button>
  );
}
