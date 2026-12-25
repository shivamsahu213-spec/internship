import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireRoles } from "@/lib/supabase/auth-helpers";

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const [{ data: enrollments }, { data: payments }, { data: ledger }] = await Promise.all([
    admin.from("enrollments").select("id, payment_status, enrollment_status, fee_paise, college_id, program_id"),
    admin.from("manual_payments").select("amount_received_paise, approved_discount_paise, waiver_amount_paise, refunded_amount_paise, outstanding_paise, verification_status"),
    admin.from("partnership_ledger").select("institution_allocation_paise, settlement_status"),
  ]);

  const enrList = enrollments ?? [];
  const payList = payments ?? [];
  const ledList = ledger ?? [];

  const totalVerifiedCollectionsPaise = payList
    .filter((p) => p.verification_status === "Verified")
    .reduce((a, p) => a + (p.amount_received_paise ?? 0), 0);
  const outstandingFeesPaise = payList.reduce((a, p) => a + (p.outstanding_paise ?? 0), 0);
  const discountsPaise = payList.reduce((a, p) => a + (p.approved_discount_paise ?? 0), 0);
  const scholarshipsWaiversPaise = payList.reduce((a, p) => a + (p.waiver_amount_paise ?? 0), 0);
  const refundsPaise = payList.reduce((a, p) => a + (p.refunded_amount_paise ?? 0), 0);

  const eligibleInstitutionalAllocPaise = ledList
    .filter((l) => ["Eligible", "Approved"].includes(l.settlement_status))
    .reduce((a, l) => a + (l.institution_allocation_paise ?? 0), 0);
  const settledInstitutionalAllocPaise = ledList
    .filter((l) => l.settlement_status === "Settled")
    .reduce((a, l) => a + (l.institution_allocation_paise ?? 0), 0);
  const pendingInstitutionalAllocPaise = ledList
    .filter((l) => l.settlement_status === "Pending")
    .reduce((a, l) => a + (l.institution_allocation_paise ?? 0), 0);

  return NextResponse.json({
    counts: {
      totalRegistered: enrList.length,
      paid: enrList.filter((e) => e.payment_status === "Paid").length,
      partiallyPaid: enrList.filter((e) => e.payment_status === "Partially Paid").length,
      unpaid: enrList.filter((e) => e.payment_status === "Pending").length,
      waived: enrList.filter((e) => e.payment_status === "Waived").length,
    },
    financialsPaise: {
      totalVerifiedCollectionsPaise,
      outstandingFeesPaise,
      discountsPaise,
      scholarshipsWaiversPaise,
      refundsPaise,
      eligibleInstitutionalAllocPaise,
      settledInstitutionalAllocPaise,
      pendingInstitutionalAllocPaise,
      companyRevenueAfterInstitutionalAllocationPaise: Math.max(
        0,
        totalVerifiedCollectionsPaise - refundsPaise - eligibleInstitutionalAllocPaise - settledInstitutionalAllocPaise
      ),
    },
  });
}
