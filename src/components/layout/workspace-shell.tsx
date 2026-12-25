"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, ChevronRight, type LucideIcon } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { cn, getInitials } from "@/lib/utils";
import { toast } from "sonner";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

export function WorkspaceShell({
  roleLabel,
  roleKey,
  userName,
  userSubtitle,
  navItems,
  mobileBottomItems,
  accentClass = "bg-[#137F78]",
  headerRight,
  children,
}: {
  roleLabel: string;
  roleKey: "student" | "partner" | "mentor" | "admin";
  userName: string;
  userSubtitle: string;
  navItems: NavItem[];
  mobileBottomItems?: NavItem[];
  accentClass?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    toast.success("Signed out.");
    router.push(roleKey === "student" ? "/student/login" : "/");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#F4F6F8]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[#DCE2E8] bg-[#10243A] text-slate-300 sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10">
          <BrandLogo dark />
          <div className="mt-3 flex items-center gap-2">
            <span className={cn("h-2 w-2 rounded-full", accentClass)} />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              {roleLabel}
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== `/${roleKey}/dashboard` && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#137F78] text-white"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-2.5 rounded-md bg-white/5 p-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#137F78] text-xs font-semibold text-white">
              {getInitials(userName || "SC")}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{userName || "Account"}</p>
              <p className="truncate text-[11px] text-slate-400">{userSubtitle}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-md border border-white/15 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#10243A]/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex w-72 max-w-[82vw] flex-col bg-[#10243A] text-slate-300 shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <BrandLogo dark />
              <button onClick={() => setSidebarOpen(false)} className="rounded-md p-1.5 text-slate-300 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center justify-between gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium",
                      active ? "bg-[#137F78] text-white" : "text-slate-300 hover:bg-white/10"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button onClick={handleLogout} className="w-full flex items-center justify-center gap-1.5 rounded-md border border-white/15 py-2 text-xs font-medium text-slate-200">
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#DCE2E8] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCE2E8] text-[#10243A]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="truncate text-sm font-semibold text-[#10243A]">{roleLabel}</span>
          </div>
          <div className="flex items-center gap-2">{headerRight}</div>
        </header>

        <main className={cn("flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1400px] w-full mx-auto", mobileBottomItems && "pb-24 lg:pb-8")}>
          {children}
        </main>
      </div>

      {mobileBottomItems && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCE2E8] bg-white lg:hidden">
          <div className="grid grid-cols-5 h-16">
            {mobileBottomItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
                    active ? "text-[#137F78]" : "text-[#556577]"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
