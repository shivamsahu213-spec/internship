"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { DemoBanner } from "./demo-banner";
import { isDemoMode } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PUBLIC_NAV = [
  { href: "/programs", label: "Programs" },
  { href: "/internship", label: "Internship" },
  { href: "/live-projects", label: "Live Projects" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/college-partnership", label: "Colleges" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const demo = isDemoMode();

  return (
    <>
      <DemoBanner />
      <header
        className={cn(
          "sticky z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md",
          demo ? "top-[33px]" : "top-0"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {PUBLIC_NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* College, Mentor & Admin login links are intentionally NOT exposed in public navigation */}
          <div className="hidden lg:flex items-center gap-2.5">
            <Link href="/student/login">
              <Button variant="ghost" size="sm">Student Login</Button>
            </Link>
            <Link href="/apply">
              <Button variant="primary" size="sm">Apply for Internship</Button>
            </Link>
          </div>

          <button
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pb-4 pt-3 space-y-1">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2 border-t border-slate-100 mt-2">
              <Link href="/student/login" onClick={() => setOpen(false)}>
                <Button variant="outline" className="w-full">Student Login</Button>
              </Link>
              <Link href="/apply" onClick={() => setOpen(false)}>
                <Button variant="primary" className="w-full">Apply for Internship</Button>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
