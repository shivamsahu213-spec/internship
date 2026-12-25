"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Layers, Users, ListTodo, ClipboardCheck,
  FileCheck2, Video, CalendarCheck, MessageSquare,
} from "lucide-react";
import { WorkspaceShell, type NavItem } from "@/components/layout/workspace-shell";

const MENTOR_NAV: NavItem[] = [
  { href: "/mentor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/mentor/batches", label: "Assigned Batches", icon: Layers },
  { href: "/mentor/students", label: "Students", icon: Users },
  { href: "/mentor/tasks", label: "Tasks", icon: ListTodo },
  { href: "/mentor/reviews", label: "Reviews", icon: ClipboardCheck },
  { href: "/mentor/assessments", label: "Assessments", icon: FileCheck2 },
  { href: "/mentor/lectures", label: "Lectures", icon: Video },
  { href: "/mentor/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/mentor/feedback", label: "Feedback", icon: MessageSquare },
];

export default function MentorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [name, setName] = useState("Mentor Account");

  useEffect(() => {
    if (pathname === "/mentor/login") return;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j?.actor?.fullName) setName(j.actor.fullName); })
      .catch(() => null);
  }, [pathname]);

  if (pathname === "/mentor/login") return <>{children}</>;

  return (
    <WorkspaceShell roleLabel="Mentor Workspace" roleKey="mentor" userName={name} userSubtitle="Practitioner" navItems={MENTOR_NAV}>
      {children}
    </WorkspaceShell>
  );
}
