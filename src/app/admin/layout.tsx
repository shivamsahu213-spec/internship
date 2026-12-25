"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  GraduationCap,
  Users,
  BookOpen,
  GitBranch,
  Layers,
  FolderKanban,
  ListTodo,
  ClipboardCheck,
  UserPlus,
  CreditCard,
  Handshake,
  Video,
  Award,
  BarChart3,
  Bell,
  ScrollText,
  Settings,
} from "lucide-react";
import { WorkspaceShell, type NavItem } from "@/components/layout/workspace-shell";

const ADMIN_NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/colleges", label: "Colleges & Inquiries", icon: Building2 },
  { href: "/admin/students", label: "Students", icon: GraduationCap },
  { href: "/admin/mentors", label: "Mentors", icon: Users },
  { href: "/admin/programs", label: "Programs (20)", icon: BookOpen },
  { href: "/admin/curriculum", label: "Curriculum Engine", icon: GitBranch },
  { href: "/admin/batches", label: "Batches", icon: Layers },
  { href: "/admin/projects", label: "Live Projects", icon: FolderKanban },
  { href: "/admin/tasks", label: "Project Tasks", icon: ListTodo },
  { href: "/admin/assessments", label: "Assessments", icon: ClipboardCheck },
  { href: "/admin/enrollments", label: "Enrollments", icon: UserPlus },
  { href: "/admin/payments", label: "Payments & Refunds", icon: CreditCard },
  { href: "/admin/partnerships", label: "Partnership Ledger", icon: Handshake },
  { href: "/admin/lectures", label: "Lectures", icon: Video },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  { href: "/admin/settings", label: "Platform Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin/login") return <>{children}</>;

  return (
    <WorkspaceShell
      roleLabel="Super Admin Console"
      roleKey="admin"
      userName="Platform Admin (Demo)"
      userSubtitle="Super Administrator"
      navItems={ADMIN_NAV}
      accentClass="bg-rose-400"
    >
      {children}
    </WorkspaceShell>
  );
}
