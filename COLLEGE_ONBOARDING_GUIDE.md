# SynoStack Campus — College Onboarding Guide

## Institutional Partnership Principles
- Institutional allocations (configurable per program agreement, default ₹1,000 / ₹6,000 program fee) are recorded transparently against an **approved institutional agreement** (`college_partnerships`).
- **No personal referral payouts** to individual faculty, HODs, or officials.
- Do not advertise guaranteed placements, stipends, AICTE approval, or university recognition unless independently verified and explicitly authorized.

## Onboarding Steps
1. **Inquiry (`/college-partnership`)** — Principal / Placement Officer submits institutional inquiry (stored in `partnership_inquiries`, rate-limited).
2. **Agreement & Setup** — Super Admin creates the college record in `/admin/colleges`, records approved MOU agreement in `/admin/partnerships`, and invites authorized Principal / Faculty Coordinator accounts.
3. **Registration Link & QR** — Share the college-specific registration link (`/apply?college=CODE`) with eligible students. Links can be deactivated anytime.

## College Portal (`/partner/login`)
- **Dashboard (`/partner/dashboard`)** — Live enrollment counts, academic completion trends, and readiness updates scoped strictly to your institution.
- **Students & Batches (`/partner/students`, `/partner/batches`)** — View enrolled students' separate lifecycle statuses (`Account`, `Application`, `Payment`, `Enrollment`, `Academic Progress`).
- **Performance & Attendance (`/partner/performance`, `/partner/attendance`)** — Identify students needing academic intervention early.
- **Reports (`/partner/reports`)** — Export authorized CSV reports for institutional review.
- **Partnership & Ledger (`/partner/partnership`, `/partner/ledger`)** — View transparent agreement terms and verified allocation records.
- **Announcements & Settings (`/partner/announcements`, `/partner/settings`)** — Communicate updates to your institution's cohort and manage contact preferences.
