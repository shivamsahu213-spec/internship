# SynoStack Campus — Administrator Operations Guide

## Access & Security
- Login route: `/admin/login` (not linked from public navigation).
- Requires real Supabase Auth account with `profiles.role_code = 'super_admin'` and `account_status = 'Active'`.
- All administrative APIs call `requireRoles(["super_admin"])` server-side; client-side tampering cannot grant access.

## Core Operational Sequence

### 1. Configure Organization Settings (`/admin/settings`)
- Set official legal name, business support email, fee defaults (paise/INR), and platform settings.

### 2. Onboard Colleges (`/admin/colleges`)
- Create verified partner college records (no personal referral payouts to individuals).
- Generate/toggle the college-specific registration link (`/apply?college=CODE`) and QR code.
- Manage institutional MOU agreements in `/admin/partnerships`.

### 3. Invite Mentors & Configure Programs (`/admin/mentors`, `/admin/programs`, `/admin/curriculum`)
- Invite/create authorized mentors (never expose privileged signup publicly).
- Review curriculum versions inside **`/admin/curriculum`** (`Draft` → `Under Review` → `Changes Requested` → `Approved` → `Published` transactionally).
- Monitor **`/admin/programs`** live readiness pills (**Published**, **Lessons**, **Mentor Batch**, **Capacity**). Visibility (`Active`) does **not** bypass readiness checks on registration or activation.

### 4. Create Batches (`/admin/batches`)
- Create a batch linked to a program (and optional college), assign an approved mentor, set dates and `capacity > 0`.

### 5. Manage Students & Enrollments (`/admin/students`, `/admin/students/bulk`, `/admin/enrollments`)
- Students register publicly via `/apply` (or admins add/bulk-CSV import).
- Verify account status, email confirmation status, application status, payment status, and enrollment status separately.

### 6. Record & Verify Manual Offline Payments (`/admin/payments`)
- **No payment gateways** are used; never collect card details, banking passwords, or UPI PINs.
- Record offline payments (`UPI`, `Bank Transfer`, `Cash`, `Cheque`, `Demand Draft`, `Waiver`, `Other`) using exact integer paise.
- Duplicate UTRs (`23505`) and double-verifying an already `Verified` payment (`409`) are blocked server-side.
- Refunds cannot exceed `amount_received_paise` (`400`).

### 7. Activate Enrollments (`/admin/enrollments`)
- Click **Activate** only after: (a) student email is verified (`409` if unverified), (b) payment is `Verified` (`Paid` or `Waived`), (c) program passes `checkProgramReadiness` (`409`), and (d) target batch has remaining capacity (`409`).
- Activation executes `activate_enrollment_idempotent` atomically and audits the change.

### 8. Certificates, Reports & Audit Logs
- Manage projects (`/admin/projects`), tasks (`/admin/tasks`), assessments (`/admin/assessments`), lectures (`/admin/lectures`), certificates (`/admin/certificates`), reports (`/admin/reports`), notifications (`/admin/notifications`), and audit logs (`/admin/audit-logs`).
