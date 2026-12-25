"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Layers,
  BarChart3,
  CalendarCheck,
  FileDown,
  FileSignature,
  Wallet,
  Megaphone,
  Settings,
} from "lucide-react";
import { WorkspaceShell, type NavItem } from "@/components/layout/workspace-shell";
import { useDemoStore } from "@/lib/demo-store";

const PARTNER_NAV: NavItem[] = [
  { href: "/partner/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/partner/students", label: "Students", icon: Users },
  { href: "/partner/batches", label: "Batches", icon: Layers },
  { href: "/partner/performance", label: "Performance", icon: BarChart3 },
  { href: "/partner/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/partner/reports", label: "Reports & Exports", icon: FileDown },
  { href: "/partner/partnership", label: "Partnership & QR", icon: FileSignature },
  { href: "/partner/ledger", label: "Institutional Ledger", icon: Wallet },
  { href: "/partner/announcements", label: "Announcements", icon: Megaphone },
  { href: "/partner/settings", label: "Settings", icon: Settings },
];

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { activeCollege } = useDemoStore();

  if (pathname === "/partner/login") return <>{children}</>;

  return (
    <WorkspaceShell
      roleLabel={`College Portal · ${activeCollege.shortName}`}
      roleKey="partner"
      userName={activeCollege.principalName}
      userSubtitle={activeCollege.shortName + " · Authorized Scope"}
      navItems={PARTNER_NAV}
      accentClass="bg-indigo-400"
    >
      {children}
    </WorkspaceShell>
  );
}
