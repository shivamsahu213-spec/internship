"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Users,
  ListTodo,
  ClipboardCheck,
  FileCheck2,
  Video,
  CalendarCheck,
  MessageSquare,
} from "lucide-react";
import { WorkspaceShell, type NavItem } from "@/components/layout/workspace-shell";
import { useDemoStore } from "@/lib/demo-store";

export default function MentorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state } = useDemoStore();
  if (pathname === "/mentor/login") return <>{children}</>;

  const pendingReviews = state.tasks.filter((t) => ["Submitted", "Under Review"].includes(t.status)).length;
  const activeMentor = state.mentors.find((m) => m.id === state.activeMentorId) ?? state.mentors[0];

  const NAV: NavItem[] = [
    { href: "/mentor/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/mentor/batches", label: "Assigned Batches", icon: Layers },
    { href: "/mentor/students", label: "Students & Overrides", icon: Users },
    { href: "/mentor/tasks", label: "Project Tasks", icon: ListTodo },
    { href: "/mentor/reviews", label: "Pending Reviews", icon: ClipboardCheck, badge: pendingReviews },
    { href: "/mentor/assessments", label: "Evaluations", icon: FileCheck2 },
    { href: "/mentor/lectures", label: "Guest Lectures", icon: Video },
    { href: "/mentor/attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/mentor/feedback", label: "Feedback", icon: MessageSquare },
  ];

  return (
    <WorkspaceShell
      roleLabel="Mentor Workspace"
      roleKey="mentor"
      userName={activeMentor.name}
      userSubtitle={activeMentor.title}
      navItems={NAV}
      accentClass="bg-amber-400"
    >
      {children}
    </WorkspaceShell>
  );
}
