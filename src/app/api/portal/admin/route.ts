import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable." }, { status: 500 });

  const [
    { count: collegesCount },
    { count: studentsCount },
    { count: mentorsCount },
    { count: programsCount },
    { count: batchesCount },
    { count: projectsCount },
    { count: applicationsCount },
    { data: enrollments },
    { data: payments },
    { data: ledger },
    { data: auditLogs },
    { data: colleges },
    { data: settings },
  ] = await Promise.all([
    admin.from("colleges").select("id", { count: "exact", head: true }).is("deleted_at", null),
    admin.from("profiles").select("id", { count: "exact", head: true }).eq("role_code", "student").is("deleted_at", null),
    admin.from("profiles").select("id", { count: "exact", head: true }).in("role_code", ["mentor", "project_manager"]).is("deleted_at", null),
    admin.from("programs").select("id", { count: "exact", head: true }).is("deleted_at", null),
    admin.from("batches").select("id", { count: "exact", head: true }),
    admin.from("projects").select("id", { count: "exact", head: true }),
    admin.from("student_applications").select("id", { count: "exact", head: true }),
    admin.from("enrollments").select("id, enrollment_status, payment_status"),
    admin.from("manual_payments").select("amount_received_paise, approved_discount_paise, waiver_amount_paise, refunded_amount_paise, outstanding_paise, verification_status"),
    admin.from("partnership_ledger").select("institution_allocation_paise, settlement_status"),
    admin.from("audit_logs").select("id, action, entity_type, entity_id, actor_role, created_at").order("created_at", { ascending: false }).limit(12),
    admin.from("colleges").select("id, name, short_name, code, city, state, status, registration_link_active").is("deleted_at", null).order("created_at", { ascending: false }),
    admin.from("platform_settings").select("*").eq("id", "default").maybeSingle(),
  ]);

  const enrList = enrollments ?? [];
  const payList = payments ?? [];
  const ledList = ledger ?? [];

  const verifiedCollectionsPaise = payList.filter((p) => p.verification_status === "Verified").reduce((a, p) => a + (p.amount_received_paise ?? 0), 0);
  const outstandingFeesPaise = payList.reduce((a, p) => a + (p.outstanding_paise ?? 0), 0);
  const discountsPaise = payList.reduce((a, p) => a + (p.approved_discount_paise ?? 0), 0);
  const waiversPaise = payList.reduce((a, p) => a + (p.waiver_amount_paise ?? 0), 0);
  const refundsPaise = payList.reduce((a, p) => a + (p.refunded_amount_paise ?? 0), 0);
  const eligibleInstAllocPaise = ledList.filter((l) => ["Eligible", "Approved"].includes(l.settlement_status)).reduce((a, l) => a + (l.institution_allocation_paise ?? 0), 0);
  const settledInstAllocPaise = ledList.filter((l) => l.settlement_status === "Settled").reduce((a, l) => a + (l.institution_allocation_paise ?? 0), 0);
  const pendingInstAllocPaise = ledList.filter((l) => l.settlement_status === "Pending").reduce((a, l) => a + (l.institution_allocation_paise ?? 0), 0);

  return NextResponse.json({
    counts: {
      colleges: collegesCount ?? 0,
      students: studentsCount ?? 0,
      mentors: mentorsCount ?? 0,
      programs: programsCount ?? 0,
      batches: batchesCount ?? 0,
      projects: projectsCount ?? 0,
      applications: applicationsCount ?? 0,
      paidStudents: enrList.filter((e) => e.payment_status === "Paid").length,
      unpaidStudents: enrList.filter((e) => e.payment_status === "Pending").length,
      partiallyPaidStudents: enrList.filter((e) => e.payment_status === "Partially Paid").length,
      activeEnrollments: enrList.filter((e) => e.enrollment_status === "Active").length,
      pendingEnrollments: enrList.filter((e) => e.enrollment_status === "Pending Activation").length,
    },
    financialsPaise: {
      verifiedCollectionsPaise,
      outstandingFeesPaise,
      discountsPaise,
      waiversPaise,
      refundsPaise,
      eligibleInstAllocPaise,
      settledInstAllocPaise,
      pendingInstAllocPaise,
      companyRevenueAfterInstAllocPaise: Math.max(0, verifiedCollectionsPaise - refundsPaise - eligibleInstAllocPaise - settledInstAllocPaise),
    },
    auditLogs: auditLogs ?? [],
    colleges: colleges ?? [],
    settings,
  });
}
