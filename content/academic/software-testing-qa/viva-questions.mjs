export const vivaQuestions = [
  {
    prompt: "Explain the difference between Severity and Priority in defect reporting, with a real example of High Severity / Low Priority AND Low Severity / High Priority.",
    modelAnswer: "Severity measures technical/functional impact on the system. Priority measures business urgency to fix. High Sev / Low Pri: rare crash on an archived admin report used once a year. Low Sev / High Pri: glaring typo or wrong price label on the public homepage/pricing page right before launch.",
    followUpModification: "Re-classify 2 sample bugs from your Capstone defect register explaining business vs technical reasoning.",
  },
  {
    prompt: "Distinguish Verification vs Validation with one concrete example of each from a real sprint.",
    modelAnswer: "Verification ('building the product right'): static reviews, requirement checks, PR code review before execution. Validation ('building the right product'): running tests/exploratory sessions against working software to confirm user needs are met.",
    followUpModification: "Point to one requirement ambiguity you caught early during Verification before coding finished.",
  },
  {
    prompt: "Apply Boundary Value Analysis (BVA) and Equivalence Partitioning (EP) to a coupon field accepting integer order amounts from ₹500 to ₹5,000 inclusive.",
    modelAnswer: "EP partitions: <500 (invalid), 500–5000 (valid), >5000 (invalid), non-integer/blank (invalid). BVA points: 499, 500, 501, 4999, 5000, 5001 (plus negative, 0, null/text).",
    followUpModification: "Write the exact parameter array for a data-driven Playwright/Postman test covering those boundaries.",
  },
  {
    prompt: "What is a Decision Table test technique and when does it outperform simple single-input test cases?",
    modelAnswer: "Decision Tables map combinations of conditions (e.g., User Role × Coupon Active × Cart >= ₹500 × Stock Available) to expected actions, catching combinatorial logic bugs that isolated one-field checks completely miss.",
    followUpModification: "Sketch a 4-row minimized decision table for a refund eligibility rule.",
  },
  {
    prompt: "What distinguishes Smoke Testing, Sanity Testing, and Regression Testing?",
    modelAnswer: "Smoke: fast shallow health check proving a new build isn't dead (run right after deploy). Sanity: targeted narrow verification of a specific bugfix/change area. Regression: broader suite ensuring recent edits didn't break previously working features.",
    followUpModification: "Pick 3 specs from your Playwright suite that belong in a fast Smoke gate vs full Regression.",
  },
  {
    prompt: "Explain Exploratory Testing and how you keep it disciplined instead of random clicking.",
    modelAnswer: "Use time-boxed Session-Based Test Management (SBTM) charters defining Target Area, Risk Hypothesis, Duration (e.g., 45 min), and concurrent notes capturing bugs, questions, and unexpected behavior.",
    followUpModification: "Draft a 1-sentence exploratory charter for testing a multi-step checkout form.",
  },
  {
    prompt: "Walk through every element required inside a bug report so a developer reproduces it immediately without messaging you back.",
    modelAnswer: "Concise title, environment (URL/build/browser/viewport), preconditions & synthetic test account, minimal numbered steps, Expected vs Actual result, Severity/Priority, DevTools Console/Network evidence (status + sanitized payload), screenshot/trace.",
    followUpModification: "Critique and tighten a vague 2-line bug report live.",
  },
  {
    prompt: "Why is UI-only testing insufficient for validating a REST API?",
    modelAnswer: "UI hides direct payload tampering, wrong HTTP status codes (`200` on errors), missing `401/403` guards, pagination limits, mass assignment, and internal stack traces leaked in JSON.",
    followUpModification: "Name 3 API negative cases you tested directly in Postman/Playwright APIRequestContext.",
  },
  {
    prompt: "Explain HTTP 401 vs 403 vs 404 vs 409 with real QA test cases for each.",
    modelAnswer: "401: missing/expired auth token. 403: authenticated valid user lacking role/tenant permission. 404: nonexistent resource (or masked cross-tenant ID). 409: state conflict such as duplicate email or concurrent double-booking.",
    followUpModification: "Write a Playwright `request.get()` check expecting `401` when unauthenticated.",
  },
  {
    prompt: "Why do QA engineers run SQL checks directly after mutating API calls?",
    modelAnswer: "To verify real persisted state matches the HTTP response: exact minor-unit money math, zero duplicate rows, soft-delete flags, accurate timestamps/audit logs, and no orphaned child records.",
    followUpModification: "Write a quick SQL check detecting duplicate active records on a unique business key.",
  },
  {
    prompt: "What is an IDOR (Broken Object Level Authorization) test and how do you execute it safely in an authorized sandbox?",
    modelAnswer: "Authenticate as Synthetic User A and User B in staging; attempt to read/update/delete User A's resource ID using User B's session cookie/token. Pass = `403`/`404` and zero state change; Fail = User A's data exposed or mutated.",
    followUpModification: "Trace the exact assertion in your cross-role Playwright/Postman test.",
  },
  {
    prompt: "Why is the Testing Pyramid important, and what breaks when teams invert it into an 'ice-cream cone' of E2E tests?",
    modelAnswer: "Base of fast unit tests, middle of API/integration tests, lean top of high-value E2E journeys. Too many E2E UI tests slow CI to an hour, flake on visual churn, and mask root causes compared to focused unit/API tests.",
    followUpModification: "Identify one assertion in your E2E suite that could move down to a faster API test.",
  },
  {
    prompt: "Why are Playwright accessible locators (`getByRole`, `getByLabel`) far better than CSS/XPath selectors like `.btn > div:nth-child(3)`?",
    modelAnswer: "User-facing locators mirror how real people and screen readers interact, survive Tailwind/CSS refactors cleanly, AND double as free accessibility checks!",
    followUpModification: "Rewrite a brittle CSS selector into a strict `getByRole` locator live.",
  },
  {
    prompt: "Why is `page.waitForTimeout(3000)` considered a severe Playwright anti-pattern, and what replaces it?",
    modelAnswer: "Fixed sleeps waste CI time when fast AND still flake under slow runners! Replace with web-first auto-waiting assertions (`await expect(locator).toBeVisible()`) or waiting for a deterministic response/state.",
    followUpModification: "Remove a `waitForTimeout` from a sample spec and replace with a web-first assertion.",
  },
  {
    prompt: "Explain the Page Object Model (POM) and one mistake people make that bloats POM classes.",
    modelAnswer: "POM encapsulates page locators and reusable user flows cleanly in classes so selector changes update in one place. Common mistake: stuffing test assertions or unrelated pages inside one giant 800-line POM class.",
    followUpModification: "Walk through one Page Object class in your Capstone repo.",
  },
  {
    prompt: "How do Playwright custom fixtures beat `beforeEach` copy-pasting?",
    modelAnswer: "Fixtures provide composable, lazy, scoped setup + guaranteed teardown (e.g., seeded user, API client, authenticated context) keeping parallel tests cleanly isolated without repeating boilerplate.",
    followUpModification: "Sketch a fixture that creates a unique synthetic item and deletes it in teardown.",
  },
  {
    prompt: "Why must Playwright `storageState` auth JSON files NEVER be committed to Git?",
    modelAnswer: "They contain live session cookies/tokens giving anyone with repo access authenticated impersonation until expiry. Add them to `.gitignore` and generate fresh inside CI.",
    followUpModification: "Check `.gitignore` in your repo to confirm auth states and reports stay excluded.",
  },
  {
    prompt: "If a Playwright test fails ONLY in GitHub Actions CI (passes locally), walk through your diagnosis steps.",
    modelAnswer: "Open CI Trace Viewer / screenshot artifact -> inspect timing, viewport, console errors, network status -> check missing env vars, timezone/locale differences, Linux case sensitivity, or parallel shared-data collision -> reproduce with `--workers=4 --repeat-each=5`.",
    followUpModification: "Name one root cause that commonly makes CI differ from a Windows laptop.",
  },
  {
    prompt: "Explain Flaky Tests and why blindly setting `retries: 5` damages engineering teams.",
    modelAnswer: "Retrying flaky tests hides real race conditions, burns CI minutes, and erodes trust in red builds. Keep retries low (e.g., 1 in CI for transient infra) and quarantine/fix root causes deterministically.",
    followUpModification: "Explain how `--repeat-each=5` exposes intermittent timing bugs locally.",
  },
  {
    prompt: "Why should QA suites avoid real external payment gateways and instead use sandbox/manual verification paths?",
    modelAnswer: "Charging real money or hitting third-party prod limits causes financial errors, compliance risk, and non-deterministic CI failures. Use isolated sandboxes, stubs, or mocked responses.",
    followUpModification: "Describe how Playwright `page.route()` helps test deterministic HTTP 500 error UI states.",
  },
  {
    prompt: "What is WCAG 2.1 AA contrast ratio for normal body text, and give 3 quick accessibility checks every QA performs?",
    modelAnswer: "4.5:1 for normal text (3:1 for large text). Quick checks: keyboard-only Tab/Enter/Escape flow with visible focus ring, explicit form `<label>` bindings + error alerts, semantic `<button>` vs clickable `<div>`, meaningful `alt` text.",
    followUpModification: "Inspect one page live via keyboard-only navigation and point out any focus gap.",
  },
  {
    prompt: "What does cross-browser AND mobile-viewport testing catch that Chromium desktop `1440x900` misses?",
    modelAnswer: "Horizontal overflow at `360px`, tiny <44px tap targets, sticky footer overlap, Safari/WebKit date/flex quirks, and font-zoom wrapping bugs.",
    followUpModification: "Configure a `mobile-360` viewport check inside `playwright.config.ts`.",
  },
  {
    prompt: "Explain P50, P95, and P99 latency in baseline k6 load testing — why is 'average latency' misleading?",
    modelAnswer: "Average hides painful tail outliers! P95 = 95% of requests finished faster than this threshold (only slowest 5% exceed it). An average of 120ms can conceal 10% of users waiting 4 seconds!",
    followUpModification: "Write a k6 `thresholds` check enforcing `p(95)<500` and error rate `<1%`.",
  },
  {
    prompt: "Why must performance and security tests ONLY run against explicitly authorized sandbox/staging environments?",
    modelAnswer: "Unauthorized load testing resembles a DoS attack and unauthorized security probing violates legal/service agreements and can corrupt real customer records.",
    followUpModification: "State the safety precondition required before launching any k6 script.",
  },
  {
    prompt: "What is Requirement Traceability Matrix (RTM) and how does it help during release sign-off?",
    modelAnswer: "RTM maps every business requirement ID -> Test Case IDs -> Automation status -> Execution result -> Open Defect IDs, proving immediately which requirements have zero coverage or open blockers.",
    followUpModification: "Show one high-risk row from your Capstone RTM.",
  },
  {
    prompt: "Explain Defect Leakage and Defect Escape Rate honestly — why shouldn't QA chase 'zero bugs filed'?",
    modelAnswer: "Finding zero bugs in staging often signals weak testing, not perfect code! Tracking escaped production defects vs staging catches measures test effectiveness honestly.",
    followUpModification: "Name two genuinely meaningful QA metrics vs one vanity metric.",
  },
  {
    prompt: "Explain the difference between Go, Conditional-Go, and No-Go release recommendations.",
    modelAnswer: "Go: all exit criteria pass with zero critical/high unresolved blockers. Conditional-Go: minor/medium known issues accepted explicitly by product owner with documented workaround & fix target. No-Go: unresolved blocker (security leak, data loss, core checkout crash) requires holding release.",
    followUpModification: "Given an open cross-tenant read leak in staging, state your call and reasoning.",
  },
  {
    prompt: "What is **shift-left testing** and give one concrete action you practiced early in a sprint?",
    modelAnswer: "Catching ambiguity, risk, and testability gaps during requirement refinement & PR design rather than waiting for post-code QA handoff (e.g., asking boundary questions before dev starts, authoring API contract checks early).",
    followUpModification: "Share one question you asked early that prevented a rework bug.",
  },
  {
    prompt: "When automating a REST endpoint check in Postman, why validate **JSON schema & negative error text** instead of only `expect(status).toBe(200)`?",
    modelAnswer: "An API can return `200 OK` with an empty array, wrong field types (`\"price\": \"100\"` string), or accidentally leaked internal fields (`password_hash`). Assert exact types, required keys, and absence of sensitive properties.",
    followUpModification: "Write a quick `pm.test` check ensuring a response object omits forbidden internal keys.",
  },
  {
    prompt: "Pick one testing gap still remaining in your Capstone suite and explain how you would close it next if given one more sprint.",
    modelAnswer: "Strong candidates name a concrete gap (e.g., visual regression snapshots, contract testing with OpenAPI schema, real device Android/iOS checks, deeper soak testing) and articulate exact ROI and tooling.",
    followUpModification: "Add that risk honestly under 'Known Testing Limitations' in your Release Report.",
  },
];
