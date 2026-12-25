"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Upload, Download, ArrowLeft, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { downloadCSV } from "@/lib/utils";
import { isDemoMode } from "@/lib/config";
import { useDemoStore } from "@/lib/demo-store";
import { toast } from "sonner";

const TEMPLATE_HEADERS = [
  "name",
  "email",
  "mobile",
  "college_code",
  "degree",
  "department",
  "academic_year",
  "semester",
  "program_code",
  "batch_code",
  "payment_amount",
  "payment_method",
  "transaction_ref",
  "payment_date",
  "enrollment_start_date",
];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let curr = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(curr.trim());
      curr = "";
    } else {
      curr += ch;
    }
  }
  result.push(curr.trim());
  return result;
}

export default function BulkStudentImportPage() {
  const { activeCollege, bulkImportStudents } = useDemoStore();
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [results, setResults] = useState<{ row: number; email: string; status: string; reason?: string }[] | null>(null);
  const [importing, setImporting] = useState(false);

  const handleDownloadTemplate = () => {
    downloadCSV("synostack_bulk_enrollment_template.csv", [
      {
        name: "Sample Student",
        email: "student.sample@example.edu",
        mobile: "9000000001",
        college_code: "SIET2026",
        degree: "B.Tech",
        department: "CSE",
        academic_year: "3rd Year",
        semester: "Sem 6",
        program_code: "full-stack-web-development",
        batch_code: "FS-2026-B1",
        payment_amount: "6000",
        payment_method: "UPI",
        transaction_ref: "UTR1234567890",
        payment_date: "2026-12-25",
        enrollment_start_date: "2027-01-05",
      },
    ]);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      toast.error("CSV must contain a header row and at least one data row.");
      return;
    }
    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const parsed = lines.slice(1).map((line) => {
      const cols = parseCsvLine(line);
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => { obj[h] = cols[i] ?? ""; });
      return obj;
    });
    setRows(parsed);
    setResults(null);
    toast.success(`Loaded ${parsed.length} rows for preview & validation.`);
  };

  const handleImport = async () => {
    if (!rows.length) return;
    setImporting(true);

    if (isDemoMode()) {
      const added = bulkImportStudents(
        activeCollege.id,
        rows.map((r, i) => ({
          name: r.name || `Imported Student ${i + 1}`,
          email: r.email || `imported${i + 1}@example.edu`,
          department: r.department || "CSE",
          rollNumber: r.college_code || `IMP${i + 1}`,
          programSlug: r.program_code || "full-stack-web-development",
        }))
      );
      setResults(rows.map((r, i) => ({ row: i + 1, email: r.email, status: "imported" })));
      toast.success(`Imported ${added} students as Pending Enrollment (Demo Mode).`);
      setImporting(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/students/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Bulk import failed.");
      } else {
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
      <Link href="/admin/students" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back to Student Management
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Bulk CSV Student Enrollment</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Import 50–200 college-submitted students safely as <strong>Pending Activation</strong>. Imported payments always require manual admin verification.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
          <Download className="h-4 w-4" /> Download CSV Template
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Step 1: Upload CSV File</CardTitle>
          <CardDescription>Required headers: {TEMPLATE_HEADERS.slice(0, 9).join(", ")} (+ optional offline payment columns).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 cursor-pointer hover:border-indigo-400 transition-colors">
            <Upload className="h-8 w-8 text-indigo-600 mb-2" />
            <span className="text-sm font-semibold text-navy-900">Click to select CSV file</span>
            <span className="text-xs text-slate-500 mt-0.5">Up to 250 rows per batch</span>
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          </label>
        </CardContent>
      </Card>

      {rows.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Step 2: Preview ({rows.length} rows)</CardTitle>
              <CardDescription>Duplicates, invalid college codes, and invalid program codes are validated server-side.</CardDescription>
            </div>
            <Button variant="primary" onClick={handleImport} disabled={importing}>
              {importing ? "Importing Safely..." : `Import ${rows.length} Students`}
            </Button>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-y border-slate-200 text-left font-semibold text-slate-600">
                <tr><th className="p-2.5">#</th><th className="p-2.5">Name</th><th className="p-2.5">Email</th><th className="p-2.5">College</th><th className="p-2.5">Dept</th><th className="p-2.5">Program</th><th className="p-2.5">Offline Amt</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.slice(0, 25).map((r, i) => (
                  <tr key={i}>
                    <td className="p-2.5 text-slate-400">{i + 1}</td>
                    <td className="p-2.5 font-medium">{r.name}</td>
                    <td className="p-2.5 font-mono">{r.email}</td>
                    <td className="p-2.5 font-mono">{r.college_code || "—"}</td>
                    <td className="p-2.5">{r.department}</td>
                    <td className="p-2.5">{r.program_code}</td>
                    <td className="p-2.5">{r.payment_amount || "0"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {results && (
        <Card className="border-indigo-200">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Import Summary</CardTitle>
            {results.some((r) => r.status === "error") && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadCSV("bulk_import_errors.csv", results.filter((r) => r.status === "error"))}
              >
                <Download className="h-3.5 w-3.5" /> Download Error Report
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex gap-3">
              <Badge variant="success"><CheckCircle2 className="h-3 w-3 mr-1" /> Imported: {results.filter((r) => r.status === "imported").length}</Badge>
              <Badge variant="danger"><AlertTriangle className="h-3 w-3 mr-1" /> Errors: {results.filter((r) => r.status === "error").length}</Badge>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
              {results.map((res) => (
                <div key={res.row} className="py-1.5 flex justify-between gap-2">
                  <span>Row {res.row}: <span className="font-mono">{res.email}</span></span>
                  <span className={res.status === "imported" ? "text-emerald-700 font-semibold" : "text-rose-700"}>
                    {res.status === "imported" ? "Pending Activation" : res.reason}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
