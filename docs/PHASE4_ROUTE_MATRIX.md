# SynoStack Campus — Phase 4 Route Implementation Matrix

Complete audit of the **39 routes** converted from `LiveEmptyState` stubs into live, Supabase-backed operational workflows.

| # | Route | Role / Permissions | Primary DB Tables | API Endpoints | CRUD Operations | Phase 4 Status |
|---|---|---|---|---|---|---|
| 1 | `/admin/settings` | `super_admin` | `platform_settings` | `GET/PATCH /api/admin/settings` | Read, Update | **Implemented** |
| 2 | `/admin/mentors` | `super_admin` | `profiles`, `batches` | `GET/POST/PATCH /api/admin/mentors` | Invite, Read, Suspend | **Implemented** |
| 3 | `/admin/batches` | `super_admin` | `batches`, `programs`, `colleges`, `profiles` | `GET/POST/PATCH /api/admin/batches` | Create, Read, Edit status | **Implemented** |
| 4 | `/admin/enrollments` | `super_admin` | `enrollments`, `profiles`, `programs`, `batches` | `GET/PATCH /api/admin/enrollments`, `POST /api/admin/enrollments/activate` | Read, Assign, Activate, Hold/Suspend | **Implemented** |
| 5 | `/admin/curriculum` | `super_admin` | `program_versions`, `curriculum_months`, `modules`, `lessons` | `GET/POST /api/admin/curriculum` | Read, Create Module/Lesson | **Implemented** |
| 6 | `/admin/assessments` | `super_admin` | `assessments`, `questions`, `assessment_answer_keys` | `GET/POST /api/admin/assessments` | Create Round, Add Question+Key | **Implemented** |
| 7 | `/admin/projects` | `super_admin` | `projects`, `project_members` | `GET/POST/PATCH /api/admin/projects` | Create Template/Active, Read | **Implemented** |
| 8 | `/admin/tasks` | `super_admin` | `tasks`, `projects`, `profiles` | `GET/POST/PATCH /api/admin/tasks` | Create, Assign, Update | **Implemented** |
| 9 | `/admin/lectures` | `super_admin` | `lectures` | `GET/POST/PATCH /api/admin/lectures` | Schedule, Read, Cancel | **Implemented** |
| 10 | `/admin/certificates` | `super_admin` | `certificates`, `enrollments` | `GET/POST/PATCH /api/admin/certificates` | Issue Eligible, Revoke | **Implemented** |
| 11 | `/admin/notifications` | `super_admin` | `announcements`, `notifications` | `GET/POST /api/admin/announcements` | Create Broadcast, Read | **Implemented** |
| 12 | `/admin/partnerships` | `super_admin` | `college_partnerships`, `partnership_ledger`, `institutional_settlements` | `GET/POST/PATCH /api/admin/partnerships` | Create MOU, Update Ledger, Record Settlement | **Implemented** |
| 13 | `/admin/reports` | `super_admin` | `enrollments`, `manual_payments`, `partnership_ledger` | `GET /api/admin/financials`, `GET /api/portal/admin` | View + Export CSV | **Implemented** |
| 14 | `/student/learning` | `student` | `enrollments`, `program_versions`, `modules`, `lessons`, `lesson_progress` | `GET/POST /api/student/learning` | Read (gated), Toggle Complete/Note | **Implemented** |
| 15 | `/student/roadmap` | `student` | `enrollments`, `curriculum_months`, `modules`, `prerequisites` | `GET /api/student/learning` | Read (server lock reasons) | **Implemented** |
| 16 | `/student/assessments` | `student` | `assessments`, `questions`, `assessment_attempts`, `assessment_answers` | `GET/POST /api/student/assessments` | List, Attempt, Server-Side Grade | **Implemented** |
| 17 | `/student/tasks` | `student` | `tasks` | `GET/POST /api/student/tasks` | Read Assigned, Submit PR | **Implemented** |
| 18 | `/student/projects` | `student` | `projects`, `tasks`, `project_members` | `GET/POST /api/student/tasks` | View Sandbox, Submit Deliverable | **Implemented** |
| 19 | `/student/attendance` | `student` | `attendance`, `lectures` | `GET /api/portal/student` | Read Own History | **Implemented** |
| 20 | `/student/lectures` | `student` | `lectures` | `GET /api/portal/student` | View Scheduled Sessions | **Implemented** |
| 21 | `/student/leaderboard` | `student` | `enrollments` | `GET /api/portal/student` | Read Cohort Progress Policy | **Implemented (empty until cohort active)** |
| 22 | `/student/feedback` | `student` | `mentor_reviews`, `tasks` | `GET /api/student/tasks` | Read Review Notes | **Implemented** |
| 23 | `/student/certificates` | `student` | `certificates`, `enrollments` | `GET /api/portal/student` | View Eligibility & Issued | **Implemented** |
| 24 | `/student/profile` | `student` | `profiles` | `GET/PATCH /api/student/profile` | Read, Update Safe Fields | **Implemented** |
| 25 | `/student/support` | `student` | `support_tickets` | `GET/POST /api/student/support` | Create Ticket, Read Own | **Implemented** |
| 26 | `/mentor/batches` | `mentor`, `project_manager`, `super_admin` | `batches` | `GET /api/portal/mentor` | Read Assigned Batches | **Implemented** |
| 27 | `/mentor/students` | `mentor`, `project_manager`, `super_admin` | `enrollments`, `profiles` | `GET /api/portal/mentor` | Read Assigned Roster | **Implemented** |
| 28 | `/mentor/tasks` | `mentor`, `project_manager`, `super_admin` | `tasks` | `GET /api/portal/mentor` | Read Assigned Tasks | **Implemented** |
| 29 | `/mentor/reviews` | `mentor`, `project_manager`, `super_admin` | `tasks`, `mentor_reviews`, `audit_logs` | `GET /api/portal/mentor`, `POST /api/mentor/review` | Approve, Request Revision, Score | **Implemented** |
| 30 | `/mentor/assessments` | `mentor`, `project_manager`, `super_admin` | `assessments`, `assessment_attempts` | `GET /api/admin/assessments` (read scoped) | View Rounds | **Implemented** |
| 31 | `/mentor/lectures` | `mentor`, `project_manager`, `super_admin` | `lectures` | `GET/POST /api/admin/lectures` | Schedule, View | **Implemented** |
| 32 | `/mentor/attendance` | `mentor`, `project_manager`, `super_admin` | `attendance`, `lectures`, `enrollments` | `GET/POST /api/mentor/attendance` | Record Present/Absent/Excused | **Implemented** |
| 33 | `/mentor/feedback` | `mentor`, `project_manager`, `super_admin` | `tasks` | `GET /api/portal/mentor` | View Posted Feedback | **Implemented** |
| 34 | `/partner/batches` | `college_principal`, `college_coordinator`, `super_admin` | `batches` | `GET /api/portal/partner` | Read Scoped Batches | **Implemented** |
| 35 | `/partner/performance` | `college_principal`, `college_coordinator`, `super_admin` | `enrollments` | `GET /api/portal/partner` | Live Metrics & Charts | **Implemented** |
| 36 | `/partner/attendance` | `college_principal`, `college_coordinator`, `super_admin` | `enrollments` | `GET /api/portal/partner` | Read Scoped Attendance | **Implemented** |
| 37 | `/partner/reports` | `college_principal`, `college_coordinator`, `super_admin` | `enrollments`, `partnership_ledger` | `GET /api/portal/partner` | Export Scoped CSV | **Implemented** |
| 38 | `/partner/announcements` | `college_principal`, `college_coordinator`, `super_admin` | `announcements` | `GET/POST /api/partner/announcements` | Read & Post Scoped | **Implemented** |
| 39 | `/partner/settings` | `college_principal`, `college_coordinator`, `super_admin` | `colleges` | `GET /api/portal/partner` | Read Scoped Config | **Implemented** |
