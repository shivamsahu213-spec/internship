# SynoStack Campus — Mentor Operations Guide

## Access
- Login route: `/mentor/login` (not linked publicly).
- Accounts are provisioned/invited by Super Admin (`role_code = 'mentor'` or `'project_manager'`).
- Mentors access **only** their assigned batches, students, submissions, and projects.

## Daily Workflow

1. **Dashboard (`/mentor/dashboard`)** — Overview of assigned batches, pending submissions, and upcoming sessions.
2. **Batches & Students (`/mentor/batches`, `/mentor/students`)** — Track progress, attendance, and at-risk learners strictly within assigned batches.
3. **Assignment & Code Reviews (`/mentor/reviews`)** — Inspect submitted deliverables, GitHub links, and explanations. Leave constructive feedback, request revisions, or approve to unlock prerequisite-gated modules.
4. **Assessments (`/mentor/assessments`)** — Grade practical rounds (R2–R6) manually against structured rubrics (`100%` weight). **Never fabricate automated execution results.** Review AI usage disclosures on practical builds and probe understanding during Round 6 live viva / modifications.
5. **Project Supervision (`/mentor/tasks`)** — Assign backlog tasks from approved sandbox project templates, track Kanban status, and review deliverables. Never assign confidential internal products or unapproved client data.
6. **Attendance & Guest Lectures (`/mentor/attendance`, `/mentor/lectures`)** — Record real session attendance and manage scheduled lectures.
7. **Feedback (`/mentor/feedback`)** — Provide actionable academic guidance persisted in Supabase.

## Answer-Key Integrity
- Assessment answer keys and viva model answers live strictly in server-only `assessment_answer_keys`. Never share complete answer banks inside public chats or student-facing feedback.
