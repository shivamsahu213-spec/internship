"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FlaskConical, ArrowRight, RotateCcw, X } from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { useDemoStore } from "@/lib/demo-store";
import { toast } from "sonner";

export function DemoBanner() {
  const { resetDemoData } = useDemoStore();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isDemoMode()) return null;

  const handleReset = () => {
    resetDemoData();
    setConfirmReset(false);
    toast.success("Demonstration data reset to default snapshot.");
  };

  return (
    <>
      <div className="no-print sticky top-0 z-50 border-b border-indigo-900/40 bg-navy-950 text-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/20 px-2 py-0.5 text-[11px] font-semibold text-teal-300 ring-1 ring-teal-400/30 shrink-0">
              <FlaskConical className="h-3 w-3" />
              DEMO MODE
            </span>
            <span className="truncate text-slate-300 hidden sm:inline">
              Fictional demonstration records only. No live payments or real student data.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/demo"
              className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-indigo-500 transition-colors"
            >
              Demo Launcher <ArrowRight className="h-3 w-3" />
            </Link>
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              title="Reset demo state"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden md:inline">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">Reset Demonstration Data?</h3>
              <button onClick={() => setConfirmReset(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              All local edits, quiz attempts, task submissions, and added records will be restored to the original presentation seed snapshot.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700 cursor-pointer"
              >
                Reset Snapshot
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
