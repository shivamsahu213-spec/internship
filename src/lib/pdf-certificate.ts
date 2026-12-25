import { jsPDF } from "jspdf";
import type { CertificateRecord } from "@/types";

export function downloadCertificatePDF(cert: CertificateRecord) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Outer navy border
  doc.setDrawColor(10, 22, 40);
  doc.setLineWidth(3);
  doc.rect(10, 10, w - 20, h - 20);
  doc.setDrawColor(13, 148, 136);
  doc.setLineWidth(0.8);
  doc.rect(14, 14, w - 28, h - 28);

  // Header
  doc.setTextColor(10, 22, 40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("SYNOSTACK CAMPUS", w / 2, 32, { align: "center" });

  doc.setTextColor(79, 70, 229);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("LEARN. BUILD. EXPERIENCE.", w / 2, 38, { align: "center" });

  // Title
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  doc.text("Certificate of Internship Completion", w / 2, 60, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105);
  doc.text("This certifies that", w / 2, 74, { align: "center" });

  // Student Name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(10, 22, 40);
  doc.text(cert.studentName, w / 2, 88, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text(cert.collegeName, w / 2, 96, { align: "center" });

  doc.setFontSize(12);
  doc.text(
    `has successfully completed the supervised industrial training and live-project internship in`,
    w / 2,
    110,
    { align: "center" }
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(79, 70, 229);
  doc.text(cert.programTitle, w / 2, 121, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Duration: ${cert.durationText}   |   Project: ${cert.projectTitle}`,
    w / 2,
    133,
    { align: "center" }
  );
  doc.text(
    `Skills Covered: ${cert.skillsCovered.slice(0, 6).join(", ")}`,
    w / 2,
    141,
    { align: "center" }
  );

  // Footer signatures & verification
  doc.setDrawColor(203, 213, 225);
  doc.line(30, 170, 95, 170);
  doc.line(w - 95, 170, w - 30, 170);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(cert.signatoryName, 62.5, 176, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(cert.signatoryTitle, 62.5, 181, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`ID: ${cert.certificateCode}`, w - 62.5, 176, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Completed: ${cert.completionDate} · Status: ${cert.status}`, w - 62.5, 181, { align: "center" });

  doc.setFontSize(8);
  doc.text(
    `Verify online at /verify-certificate?id=${cert.certificateCode} · No AICTE/government affiliation implied.`,
    w / 2,
    191,
    { align: "center" }
  );

  // Mandatory SAMPLE / DEMO watermark
  if (cert.isDemo) {
    doc.setTextColor(225, 29, 72);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(52);
    doc.saveGraphicsState();
    doc.text("SAMPLE · DEMO", w / 2, h / 2 + 12, {
      align: "center",
      angle: 28,
    });
    doc.restoreGraphicsState();
  }

  doc.save(`${cert.certificateCode}.pdf`);
}
