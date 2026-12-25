"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  Map,
  ClipboardCheck,
  ListTodo,
  FolderKanban,
  CalendarCheck,
  Video,
  Trophy,
  MessageSquare,
  Award,
  Briefcase,
  User,
  LifeBuoy,
} from "lucide-react";
import { WorkspaceShell, type NavItem } from "@/components/layout/workspace-shell";
import { useDemoStore } from "@/lib/demo-store";

const STUDENT_NAV: NavItem[] = [
  { href: "/student/dashboard", label: "Dashboard", icon: Home },
  { href: "/student/learning", label: "Learning (LMS)", icon: BookOpen },
  { href: "/student/roadmap", label: "6-Month Roadmap", icon: Map },
  { href: "/student/assessments", label: "Assessments", icon: ClipboardCheck },
  { href: "/student/tasks", label: "My Tasks", icon: ListTodo },
  { href: "/student/projects", label: "Live Projects", icon: FolderKanban },
  { href: "/student/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/student/lectures", label: "Guest Lectures", icon: Video },
  { href: "/student/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/student/feedback", label: "Mentor Feedback", icon: MessageSquare },
  { href: "/student/certificates", label: "Certificates", icon: Award },
  { href: "/student/career", label: "Career Readiness", icon: Briefcase },
  { href: "/student/profile", label: "Profile", icon: User },
  { href: "/student/support", label: "Support", icon: LifeBuoy },
];

const MOBILE_BOTTOM: NavItem[] = [
  { href: "/student/dashboard", label: "Home", icon: Home },
  { href: "/student/learning", label: "Learn", icon: BookOpen },
  { href: "/student/tasks", label: "Tasks", icon: ListTodo },
  { href: "/student/projects", label: "Projects", icon: FolderKanban },
  { href: "/student/profile", label: "Profile", icon: User },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { activeStudent } = useDemoStore();

  if (pathname === "/student/login" || pathname === "/student/register") {
    return <>{children}</>;
  }

  return (
    <WorkspaceShell
      roleLabel="Student Workspace"
      roleKey="student"
      userName={activeStudent.name}
      userSubtitle={`${activeStudent.batchCode} · ${activeStudent.department}`}
      navItems={STUDENT_NAV}
      mobileBottomItems={MOBILE_BOTTOM}
      accentClass="bg-teal-400"
    >
      {children}
    </WorkspaceShell>
  );
}
