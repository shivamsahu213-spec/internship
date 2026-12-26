# SynoStack Campus — Student Onboarding Guide

## 1. Registration (`/apply`)
- Open the public registration page or your college's specific enrollment link (`/apply?college=CODE`).
- Complete required academic fields and consent to Terms & Privacy Policy.
- Note: Programs not yet operationally ready for paid enrollment capture an **Expression of Interest** instead of creating a paid enrollment commitment.

## 2. Email Verification & Login (`/student/login`)
- Verify your email via the confirmation link sent to your inbox before accessing protected academic APIs (unverified accounts receive HTTP `403` on learning/assessment endpoints).
- Sign in using your registered email and password. Forms are never prefilled in production.

## 3. Pending Enrollment State
- While payment verification and activation are pending, your dashboard clearly displays:
  - Application status, selected program, fee, payment status, and enrollment status.
  - Program overview and roadmap preview.
- Paid lessons, assessments, tasks, and private project resources remain **locked** until verified payment/waiver and official enrollment activation.
- There is **no online payment gateway** on the site. Follow official offline payment instructions and retain your transaction reference/UTR for administrative verification.

## 4. Active Learning Journey (`/student/*`)
- Your enrollment is permanently pinned to its assigned **curriculum version**. Future curriculum releases do not silently disrupt your progress.
- Progress sequentially through orientation → weekly lessons (`/student/learning`, `/student/roadmap`) → practical assignments → formal assessment rounds (`/student/assessments`) → supervised sandbox projects (`/student/projects`, `/student/tasks`).
- Future locked modules cannot be opened via direct URL; exact prerequisites are displayed clearly.
- Track attendance (`/student/attendance`), guest lectures (`/student/lectures`), mentor feedback (`/student/feedback`), leaderboard (`/student/leaderboard` — respects privacy settings), certificates (`/student/certificates`), and support (`/student/support`).
- **Academic Integrity:** Disclose AI tool usage on practical submissions as instructed. Live Round 6 viva and code/strategy modification verify genuine personal understanding.
