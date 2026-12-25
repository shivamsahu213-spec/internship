"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Layers, BarChart3, CalendarCheck,
  FileDown, FileSignature, Wallet, Megaphone, Settings,
} from "lucide-react";
import { WorkspaceShell, type NavItem } from "@/components/layout/workspace-shell";

const PARTNER_NAV: NavItem[] = [
  { href: "/partner/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/partner/students", label: "Students", icon: Users },
  { href: "/partner/batches", label: "Batches", icon: Layers },
  { href: "/partner/performance", label: "Performance", icon: BarChart3 },
  { href: "/partner/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/partner/reports", label: "Reports", icon: FileDown },
  { href: "/partner/partnership", label: "Agreement & QR", icon: FileSignature },
  { href: "/partner/ledger", label: "Ledger", icon: Wallet },
  { href: "/partner/announcements", label: "Announcements", icon: Megaphone },
  { href: "/partner/settings", label: "Settings", icon: Settings },
];

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [name, setName] = useState("Institution Account");

  useEffect(() => {
    if (pathname === "/partner/login") return;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j?.actor?.fullName) setName(j.actor.fullName); })
      .catch(() => null);
  }, [pathname]);

  if (pathname === "/partner/login") return <>{children}</>;

  return (
    <WorkspaceShell
      roleLabel="Institutional Portal"
      roleKey="partner"
      userName={name}
      userSubtitle="Authorized Scope"
      navItems={PARTNER_NAV}
    >
      {children}
    </WorkspaceShell>
  );
}
