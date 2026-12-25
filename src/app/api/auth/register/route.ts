import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppMode } from "@/lib/config";

const registerSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().min(8).max(20),
  collegeName: z.string().min(2).max(200).optional(),
  collegeCode: z.string().max(32).optional(),
  university: z.string().max(160).optional(),
  degree: z.string().min(1).max(80),
  department: z.string().min(1).max(80),
  academicYear: z.string().min(1).max(40),
  semester: z.string().min(1).max(40),
  graduationYear: z.coerce.number().int().min(2020).max(2035),
  programSlug: z.string().min(1).max(120),
  consent: z.literal(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (getAppMode() !== "production") {
      return NextResponse.json({
        mode: "demo",
        message: "Demo mode registration handled locally.",
      });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Supabase server configuration is missing." },
        { status: 500 }
      );
    }

    const data = parsed.data;
    let collegeId: string | null = null;
    let matchedCollegeCode: string | null = null;

    // Validate college code server-side if provided
    if (data.collegeCode?.trim()) {
      const codeUpper = data.collegeCode.trim().toUpperCase();
      const { data: col } = await admin
        .from("colleges")
        .select("id, code, registration_link_active, status")
        .eq("code", codeUpper)
        .is("deleted_at", null)
        .maybeSingle();

      if (!col) {
        return NextResponse.json({ error: "Invalid college enrollment code." }, { status: 400 });
      }
      if (col.registration_link_active === false) {
        return NextResponse.json(
          { error: "This college registration link is currently deactivated." },
          { status: 400 }
        );
      }
      collegeId = col.id;
      matchedCollegeCode = col.code;
    }

    // Lookup program (optional if DB not yet seeded)
    const { data: program } = await admin
      .from("programs")
      .select("id, fee_paise, company_allocation_paise, institution_allocation_paise, title")
      .eq("slug", data.programSlug)
      .maybeSingle();

    // ALWAYS enforce role_code = 'student' — ignore any client attempt to escalate!
    const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
      email: data.email.toLowerCase(),
      password: data.password,
      email_confirm: false,
      user_metadata: {
        full_name: data.fullName,
      },
    });

    if (authErr || !createdAuth.user) {
      return NextResponse.json(
        { error: authErr?.message || "Could not create user account." },
        { status: 400 }
      );
    }

    const userId = createdAuth.user.id;
    const { data: studentRole } = await admin
      .from("roles")
      .select("id")
      .eq("code", "student")
      .maybeSingle();

    // Create profile with separate account_status = 'Active' (role locked to 'student')
    const { error: profErr } = await admin.from("profiles").insert({
      id: userId,
      role_id: studentRole?.id ?? null,
      role_code: "student",
      full_name: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      university: data.university ?? null,
      degree: data.degree,
      department: data.department,
      academic_year: data.academicYear,
      semester: data.semester,
      graduation_year: data.graduationYear,
      college_code_entered: matchedCollegeCode,
      account_status: "Active",
      consent_accepted_at: new Date().toISOString(),
    });

    if (profErr) {
      return NextResponse.json({ error: `Profile setup failed: ${profErr.message}` }, { status: 500 });
    }

    if (collegeId) {
      await admin.from("college_memberships").insert({
        college_id: collegeId,
        profile_id: userId,
        role_code: "student",
        department: data.department,
        semester: data.semester,
        is_active: true,
      });
    }

    const appRef = `APP-${new Date().getFullYear()}-${userId.slice(0, 8).toUpperCase()}`;
    const { data: appRow } = await admin
      .from("student_applications")
      .insert({
        application_ref: appRef,
        student_id: userId,
        college_id: collegeId,
        college_code_entered: matchedCollegeCode,
        program_id: program?.id ?? null,
        preferred_domain: program?.title ?? data.programSlug,
        university: data.university ?? null,
        degree: data.degree,
        department: data.department,
        academic_year: data.academicYear,
        semester: data.semester,
        graduation_year: data.graduationYear,
        application_status: "Submitted",
        consent_accepted: true,
      })
      .select("id")
      .maybeSingle();

    const enrRef = `ENR-${new Date().getFullYear()}-${userId.slice(0, 8).toUpperCase()}`;
    if (program) {
      await admin.from("enrollments").insert({
        enrollment_ref: enrRef,
        student_id: userId,
        college_id: collegeId,
        program_id: program.id,
        application_id: appRow?.id ?? null,
        fee_paise: program.fee_paise,
        company_allocation_snapshot_paise: program.company_allocation_paise,
        institution_allocation_snapshot_paise: program.institution_allocation_paise,
        status: "Onboarding",
        enrollment_status: "Pending Activation",
        payment_status: "Pending",
        academic_progress_status: "Not Started",
      });
    }

    // Notify super admins & record audit log
    const { data: admins } = await admin
      .from("profiles")
      .select("id")
      .eq("role_code", "super_admin");
    if (admins?.length) {
      await admin.from("notifications").insert(
        admins.map((a) => ({
          profile_id: a.id,
          title: "New Student Registration",
          message: `${data.fullName} applied for ${program?.title ?? data.programSlug}${matchedCollegeCode ? ` (${matchedCollegeCode})` : ""}.`,
          href: "/admin/students",
        }))
      );
    }

    await admin.from("audit_logs").insert({
      actor_id: userId,
      actor_role: "student",
      action: "STUDENT_REGISTERED",
      entity_type: "student_application",
      entity_id: appRef,
      details: { programSlug: data.programSlug, collegeCode: matchedCollegeCode },
    });

    return NextResponse.json({
      ok: true,
      applicationRef: appRef,
      enrollmentRef: enrRef,
      accountStatus: "Active",
      applicationStatus: "Submitted",
      paymentStatus: "Pending",
      enrollmentStatus: "Pending Activation",
      message:
        "Your internship application has been received. Your learning workspace will be activated after enrollment and payment verification.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed" },
      { status: 500 }
    );
  }
}
