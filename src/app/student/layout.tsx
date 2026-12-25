"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Home, BookOpen, Map, ClipboardCheck, ListTodo, FolderKanban,
  CalendarCheck, Video, MessageSquare, Award, Briefcase, User, LifeBuoy,
} from "lucide-react";
import { WorkspaceShell, type NavItem } from "@/components/layout/workspace-shell";

const STUDENT_NAV: NavItem[] = [
  { href: "/student/dashboard", label: "Overview", icon: Home },
  { href: "/student/roadmap", label: "Learning Roadmap", icon: Map },
  { href: "/student/learning", label: "Lessons", icon: BookOpen },
  { href: "/student/assessments", label: "Assessments", icon: ClipboardCheck },
  { href: "/student/tasks", label: "Assignments", icon: ListTodo },
  { href: "/student/projects", label: "Projects", icon: FolderKanban },
  { href: "/student/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/student/lectures", label: "Guest Lectures", icon: Video },
  { href: "/student/feedback", label: "Mentor Feedback", icon: MessageSquare },
  { href: "/student/certificates", label: "Certificates", icon: Award },
  { href: "/student/career", label: "Career Resources", icon: Briefcase },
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
  const [name, setName] = useState("Student Account");
  const [subtitle, setSubtitle] = useState("Authenticated");

  useEffect(() => {
    if (pathname === "/student/login" || pathname === "/student/register") return;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.actor) {
          setName(j.actor.fullName || j.actor.email);
          setSubtitle(j.enrollment?.enrollment_status ?? j.application?.application_status ?? "Applicant");
        }
      })
      .catch(() => null);
  }, [pathname]);

  if (pathname === "/student/login" || pathname === "/student/register") {
    return <>{children}</>;
  }

  return (
    <WorkspaceShell
      roleLabel="Student Workspace"
      roleKey="student"
      userName={name}
      userSubtitle={subtitle}
      navItems={STUDENT_NAV}
      mobileBottomItems={MOBILE_BOTTOM}
    >
      {children}
    </WorkspaceShell>
  );
}
