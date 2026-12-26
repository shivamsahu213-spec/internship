# SynoStack Campus — Academic Quality Review (Phase 6B)

**Status:** Automated & Structural Technical Audit Complete — **Human Academic Review Pending**  
**Checkpoint Audited:** `eeec0f0` → updated with MCQ option-balance fix  
**Scope:** 6 `v2` Draft academic packages (`432` lessons, `144` weeks, `144` assignments, `36` rounds, `600` R1 MCQs, `180` R6 viva questions, `24` project templates, `108` project tasks).  
**Important Disclaimer:** Automated checks and HTTP 200 reference checks **do not constitute human academic approval**. No `v2` package has been approved or published.

---

## 1. Summary Audit Matrix

| Program | Months | Weeks (`1–24`) | Weekly Load | Lessons (Dup / Short) | Assignments | Rounds (`Σ=100`) | R1 MCQs (Dup / Issues) | Viva Qs (Dup / Issues) | Projects / Tasks | Unique Doc URLs |
| --- | ---: | ---: | --- | --- | ---: | ---: | --- | --- | ---: | ---: |
| **Full Stack Web Development** | 6 | 24 (`OK`) | 10–15h (`326h`) | 72 (`0` / `0`) | 24 | 6 (`OK`) | 100 (`0` / `0`) | 30 (`0` / `0`) | 4 / 18 | 31 |
| **Salesforce Dev & Admin** | 6 | 24 (`OK`) | 10–15h (`326h`) | 72 (`0` / `0`) | 24 | 6 (`OK`) | 100 (`0` / `0`) | 30 (`0` / `0`) | 4 / 18 | 22 |
| **Software Testing & QA** | 6 | 24 (`OK`) | 10–15h (`320h`) | 72 (`0` / `0`) | 24 | 6 (`OK`) | 100 (`0` / `0`) | 30 (`0` / `0`) | 4 / 18 | 22 |
| **Artificial Intelligence** | 6 | 24 (`OK`) | 10–15h (`322h`) | 72 (`0` / `0`) | 24 | 6 (`OK`) | 100 (`0` / `0`) | 30 (`0` / `0`) | 4 / 18 | 18 |
| **Data Analytics** | 6 | 24 (`OK`) | 10–15h (`314h`) | 72 (`0` / `0`) | 24 | 6 (`OK`) | 100 (`0` / `0`) | 30 (`0` / `0`) | 4 / 18 | 8 |
| **Digital Marketing** | 6 | 24 (`OK`) | 10–12h (`286h`) | 72 (`0` / `0`) | 24 | 6 (`OK`) | 100 (`0` / `0`) | 30 (`0` / `0`) | 4 / 18 | 21 |

All **432/432** lessons passed `buildLesson` validation containing all 14 required sections (`Estimated Learning Duration`, `Learning Objectives`, `Prerequisites`, `Detailed Conceptual Explanation`, `Practical Example`, `Code Example`, `Realistic Business Application`, `Common Mistakes`, `Troubleshooting Guidance`, `Hands-On Exercise`, `Summary`, `Knowledge-Check Questions`, `Verified Official Documentation References`).

---

## 2. Critical Defect Found & Fixed in Phase 6B

### MCQ Answer-Position Bias (HIGH — Academic Integrity)
- **Finding:** Automated distribution analysis across the 600 Round 1 MCQs revealed severe position bias toward Option `B` (index `1`) and **zero** questions using Option `D` (index `3`):
  - Full Stack Web Development: `[4, 83, 13, 0]` (`83%` Option B)
  - Salesforce Dev & Admin: `[6, 84, 10, 0]` (`84%` Option B)
  - Software Testing & QA: `[4, 89, 7, 0]` (`89%` Option B)
  - Artificial Intelligence: `[0, 99, 1, 0]` (`99%` Option B)
  - Data Analytics: `[1, 98, 1, 0]` (`98%` Option B)
  - Digital Marketing: `[0, 96, 4, 0]` (`96%` Option B)
- **Pre-fix Risk:** A student guessing Option `B` blindly could pass Round 1 (`65%` threshold) with zero domain mastery.
- **Safety Check:** Scanned all 600 MCQs for positional references (`all of the above`, `none of the above`, `both A and B`, etc.) → **0 matches**.
- **Correction Applied:** Deterministically rebalanced option ordering and distractors across all 6 `content/academic/*/questions-bank.mjs` files and re-seeded all 6 programs into live Supabase.
- **Live Verification (`assessment_answer_keys`):**
  - Full Stack Web Development: `[25, 25, 25, 25]`
  - Salesforce Dev & Admin: `[25, 25, 25, 25]`
  - Software Testing & QA: `[25, 25, 25, 25]`
  - Artificial Intelligence: `[25, 25, 25, 25]`
  - Data Analytics: `[25, 25, 25, 25]`
  - Digital Marketing: `[25, 25, 25, 25]`

---

## 3. Additional Observations & Unresolved Items

1. **Assignment rubric schema inconsistency (Minor):** Digital Marketing stores assignment rubrics as `{ criterion, weight }` summing to `100`; the first 5 packages use a descriptive rubric format that scored `0` in weight-sum checks. Normalize to structured `{ criterion, weight }` arrays during human academic QA so automated grading UI renders consistent percentage weights.
2. **Data Analytics reference breadth:** Only `8` unique official documentation URLs are cited across 72 lessons (Microsoft Excel/Power Query/Power BI/DAX, PostgreSQL CTE/Windows, Pandas, Matplotlib). Human reviewer should consider adding targeted official sub-pages (e.g., DAX functions, SQL `GROUP BY`/joins, statistics references) for richer deep links.
3. **Code example execution verification:** Embedded code snippets (JavaScript/TypeScript, Apex, SQL, Playwright, Python, DAX) were reviewed structurally and for modern conventions, **not executed end-to-end in isolated sandboxes**. Domain specialists must execute representative week-by-week labs before publishing.
4. **Confidentiality & ethics scan:** `0` references to `CafeQR`, `CynoStack`, `Razorpay`, `Stripe`, `PayPal`, `Cashfree`, or `PayU` across all 6 packages. Digital Marketing explicitly prohibits unauthorized real ad spend, fake campaign stats, and guaranteed-income claims. AI curriculum provides free/local alternatives so paid API keys are not mandatory.

---

## 4. Human Academic Reviewer Sign-Off Requirements

Before flipping any `v2` program from `Draft` → `Approved` → `Published` via `/admin/curriculum`:
- Subject-matter expert (SME) verifies technical accuracy of every week's concepts, code examples, and SQL/Apex/Python/DAX outputs.
- SME validates distractor plausibility and difficulty calibration across a full 100-MCQ sample.
- SME runs at least one starter walkthrough per mini project and capstone rubric.
- Reviewer records formal approval and notes inside `/admin/curriculum` (requires migration `008_academic_review_workflow.sql`).
