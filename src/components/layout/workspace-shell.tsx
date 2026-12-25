"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Menu,
  X,
  LogOut,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { DemoBanner } from "./demo-banner";
import { isDemoMode } from "@/lib/config";
import { cn, getInitials } from "@/lib/utils";
import { useDemoStore } from "@/lib/demo-store";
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
  accentClass = "bg-indigo-600",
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
  const [notifOpen, setNotifOpen] = useState(false);
  const { state, markNotificationsRead } = useDemoStore();
  const demo = isDemoMode();

  const roleNotifs = state.notifications.filter((n) => n.role === roleKey);
  const unreadCount = roleNotifs.filter((n) => !n.read).length;

  const handleLogout = async () => {
    if (!demo) {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
      toast.success("Signed out.");
      router.push(roleKey === "student" ? "/student/login" : "/");
      router.refresh();
      return;
    }
    router.push("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DemoBanner />
      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            "hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 bg-navy-950 text-slate-300 sticky",
            demo ? "top-[33px] h-[calc(100vh-33px)]" : "top-0 h-screen"
          )}
        >
          <div className="p-4 border-b border-slate-800/80">
            <BrandLogo dark />
            <div className="mt-3 flex items-center gap-2">
              <span className={cn("h-2 w-2 rounded-full", accentClass)} />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {roleLabel}
              </span>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label={`${roleLabel} navigation`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== `/${roleKey}/dashboard` && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-indigo-600/20 text-white ring-1 ring-indigo-500/40"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-teal-300" : "text-slate-400")} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-800/80 p-3">
            <div className="flex items-center gap-2.5 rounded-lg bg-slate-900/80 p-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                {getInitials(userName)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{userName}</p>
                <p className="truncate text-[11px] text-slate-400">{userSubtitle}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> {demo ? "Exit to Website" : "Sign Out"}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative flex w-72 max-w-[82vw] flex-col bg-navy-950 text-slate-300 shadow-2xl">
              <div className="flex items-center justify-between p-4 border-b border-slate-800">
                <BrandLogo dark />
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  aria-label="Close navigation"
                >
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
                        "flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium",
                        active
                          ? "bg-indigo-600/20 text-white"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <header
            className={cn(
              "sticky z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6",
              demo ? "top-[33px]" : "top-0"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <span className="truncate text-sm font-semibold text-slate-900">{roleLabel}</span>
            </div>

            <div className="flex items-center gap-2">
              {headerRight}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    if (!notifOpen && unreadCount > 0) markNotificationsRead(roleKey);
                  }}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-xl z-50">
                    <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
                      <span className="text-xs font-semibold text-slate-900">Notifications</span>
                      <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {roleNotifs.length === 0 ? (
                        <p className="p-4 text-xs text-slate-500">All caught up.</p>
                      ) : (
                        roleNotifs.slice(0, 6).map((n) => (
                          <Link
                            key={n.id}
                            href={n.href ?? "#"}
                            onClick={() => setNotifOpen(false)}
                            className="block p-3 hover:bg-slate-50"
                          >
                            <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className={cn("flex-1 px-4 py-5 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto", mobileBottomItems && "pb-24 lg:pb-8")}>
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      {mobileBottomItems && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden">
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
                    active ? "text-indigo-600" : "text-slate-500"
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
