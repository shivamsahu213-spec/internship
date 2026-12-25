"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { cn } from "@/lib/utils";

const PUBLIC_NAV = [
  { href: "/programs", label: "Programs" },
  { href: "/internship", label: "Internship Experience" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/college-partnership", label: "College Partnerships" },
  { href: "/about", label: "About" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE2E8] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          {PUBLIC_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  active
                    ? "text-[#137F78]"
                    : "text-[#25364A] hover:text-[#10243A]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/student/login"
            className="text-sm font-medium text-[#25364A] hover:text-[#10243A] px-2 py-1.5"
          >
            Student Login
          </Link>
          <Link
            href="/apply"
            className="inline-flex h-9 items-center justify-center rounded-md bg-[#10243A] px-4 text-sm font-medium text-white hover:bg-[#16304C] transition-colors"
          >
            Apply Now
          </Link>
        </div>

        <button
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCE2E8] text-[#10243A] hover:bg-[#F4F6F8]"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#DCE2E8] bg-white px-4 pb-5 pt-3 space-y-1">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#25364A] hover:bg-[#F4F6F8]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-[#DCE2E8] flex flex-col gap-2">
            <Link
              href="/student/login"
              onClick={() => setOpen(false)}
              className="flex h-10 items-center justify-center rounded-md border border-[#DCE2E8] text-sm font-medium text-[#10243A]"
            >
              Student Login
            </Link>
            <Link
              href="/apply"
              onClick={() => setOpen(false)}
              className="flex h-10 items-center justify-center rounded-md bg-[#10243A] text-sm font-medium text-white"
            >
              Apply Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
