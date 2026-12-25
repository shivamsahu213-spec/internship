"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Upload, Download, ArrowLeft, CheckCircle2, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { downloadCSV } from "@/lib/utils";
import { toast } from "sonner";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let curr = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === "," && !inQuotes) { result.push(curr.trim()); curr = ""; }
    else curr += ch;
  }
  result.push(curr.trim());
  return result;
}

export default function BulkStudentImportPage() {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [results, setResults] = useState<{ row: number; email: string; status: string; reason?: string }[] | null>(null);
  const [importing, setImporting] = useState(false);

  const handleDownloadTemplate = () => {
    downloadCSV("synostack_bulk_enrollment_template.csv", [{
      name: "",
      email: "",
      mobile: "",
      college_code: "",
      degree: "B.Tech",
      department: "CSE",
      academic_year: "3rd Year",
      semester: "Sem 6",
      program_code: "full-stack-web-development",
      batch_code: "",
      payment_amount: "0",
      payment_method: "UPI",
      transaction_ref: "",
      payment_date: "",
      enrollment_start_date: "",
    }]);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) { toast.error("CSV needs header and at least one data row."); return; }
    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    setRows(lines.slice(1).map((line) => {
      const cols = parseCsvLine(line);
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => { obj[h] = cols[i] ?? ""; });
      return obj;
    }));
    setResults(null);
  };

  const handleImport = async () => {
    if (!rows.length) return;
    setImporting(true);
    try {
      const res = await fetch("/api/admin/students/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const json = await res.json();
      if (!res.ok) toast.error(json.error || "Import failed.");
      else {
        setResults(json.results);
        toast.success(`Imported ${json.importedCount} students (${json.errorCount} errors).`);
      }
    } catch {
      toast.error("Network error during CSV import.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/admin/students" className="inline-flex items-center gap-1.5 text-sm text-[#556577] hover:text-[#10243A]">
        <ArrowLeft className="h-4 w-4" /> Back to Students
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#DCE2E8] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Bulk Enrollment</p>
          <h1 className="text-2xl font-semibold text-[#10243A] mt-1">CSV Student Import</h1>
          <p className="text-xs text-[#556577]">Imports rows into Supabase as Pending Activation; offline payments always require manual admin verification.</p>
        </div>
        <button onClick={handleDownloadTemplate} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#10243A] px-3.5 text-xs font-medium text-[#10243A] cursor-pointer">
          <Download className="h-3.5 w-3.5" /> Download Template
        </button>
      </div>

      <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#DCE2E8] bg-white p-10 cursor-pointer hover:border-[#137F78]">
        <Upload className="h-7 w-7 text-[#137F78] mb-2" />
        <span className="text-sm font-medium text-[#10243A]">Upload CSV file (up to 250 rows)</span>
        <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
      </label>

      {rows.length > 0 && (
        <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-hidden">
          <div className="p-4 border-b border-[#DCE2E8] flex items-center justify-between">
            <span className="text-sm font-semibold text-[#10243A]">Preview ({rows.length} rows)</span>
            <button onClick={handleImport} disabled={importing} className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer disabled:opacity-60">
              {importing ? "Importing..." : `Import ${rows.length} Rows`}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F4F6F8] text-left font-semibold text-[#556577]"><tr><th className="p-2.5">Name</th><th className="p-2.5">Email</th><th className="p-2.5">College</th><th className="p-2.5">Program</th></tr></thead>
              <tbody className="divide-y divide-[#DCE2E8]">
                {rows.slice(0, 20).map((r, i) => <tr key={i}><td className="p-2.5">{r.name}</td><td className="p-2.5 font-mono">{r.email}</td><td className="p-2.5 font-mono">{r.college_code}</td><td className="p-2.5">{r.program_code}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {results && (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3 text-xs">
          <div className="flex gap-2">
            <Badge variant="success"><CheckCircle2 className="h-3 w-3 mr-1" /> Imported: {results.filter((r) => r.status === "imported").length}</Badge>
            <Badge variant="danger"><AlertTriangle className="h-3 w-3 mr-1" /> Errors: {results.filter((r) => r.status === "error").length}</Badge>
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-[#DCE2E8]">
            {results.map((r) => (
              <div key={r.row} className="py-1.5 flex justify-between">
                <span>Row {r.row}: {r.email}</span>
                <span className={r.status === "imported" ? "text-[#137F78]" : "text-rose-700"}>{r.status === "imported" ? "Pending Activation" : r.reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
