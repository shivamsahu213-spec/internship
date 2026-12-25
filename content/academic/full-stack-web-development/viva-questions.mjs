export const vivaQuestions = [
  {
    prompt: "Walk me through the complete lifecycle of an HTTP POST request in your capstone from button click to PostgreSQL commit and UI refresh.",
    modelAnswer: "Should trace: browser form validation -> HTTPS request + cookies -> Next.js middleware/session refresh -> route handler/server action -> server auth & role check -> Zod schema parsing -> parameterized SQL/transaction -> commit/constraint check -> structured JSON response + status code -> client state/cache revalidation.",
    followUpModification: "Add a correlation ID header to the API response and log it on error.",
  },
  {
    prompt: "Why is hiding a button or filtering by organization_id on the client completely insufficient for multi-tenant security?",
    modelAnswer: "Anyone can inspect network traffic, curl the endpoint directly, or modify query parameters/JSON bodies. True tenant isolation requires deriving user/tenant identity from a verified server session and enforcing PostgreSQL Row Level Security or scoped WHERE clauses on every query.",
    followUpModification: "Show one mutating route in your repo and prove what happens if the caller sends a foreign org_id.",
  },
  {
    prompt: "Explain the difference between authentication and authorization with a concrete example from your project.",
    modelAnswer: "Authentication verifies who the caller is (session JWT/cookie). Authorization decides whether that verified identity may perform an action on a specific resource (e.g., dispatcher can assign tickets inside their own org, requester cannot close tickets belonging to another user).",
    followUpModification: "Tighten one route to return 401 when unauthenticated and 403 when authenticated with the wrong role.",
  },
  {
    prompt: "What race condition occurs if two users simultaneously try to reserve the last available item using check-then-update, and how do you fix it?",
    modelAnswer: "Both read stock=1 before either writes, resulting in stock=-1 (lost update/TOCTOU). Fix via atomic conditional UPDATE (`SET stock = stock - 1 WHERE id = $1 AND stock > 0`), `SELECT ... FOR UPDATE` inside a transaction, or UNIQUE/EXCLUDE constraint + handling SQLSTATE 23505.",
    followUpModification: "Convert a read-then-write snippet in your repo into an atomic SQL operation.",
  },
  {
    prompt: "Why should monetary values be stored as integer minor units (e.g., paise) or NUMERIC instead of IEEE-754 float/double?",
    modelAnswer: "Binary floating-point cannot represent many base-10 decimals exactly (0.1 + 0.2 !== 0.3), causing rounding drift in ledgers, sums, and refunds. Integer minor units or exact NUMERIC preserve exact decimal arithmetic.",
    followUpModification: "Write a helper converting an INR string like '1234.50' safely to integer paise without floating point multiplication bugs.",
  },
  {
    prompt: "Explain the JavaScript event loop ordering between synchronous code, Promise microtasks, and setTimeout macrotasks.",
    modelAnswer: "Call stack runs synchronous code first; before picking the next macrotask (like setTimeout), the runtime drains the entire microtask queue (Promise.then, queueMicrotask).",
    followUpModification: "Predict the exact console output of a snippet mixing sync logs, Promise.resolve().then, and setTimeout(0).",
  },
  {
    prompt: "In React, when should state be derived during render instead of synchronized with useEffect?",
    modelAnswer: "Whenever a value can be computed from existing props/state (e.g., filtered list, total count, validity flag). Storing derived values in state + useEffect creates stale intermediate renders, extra work, and feedback loops.",
    followUpModification: "Refactor one unnecessary useEffect inside a component to inline derived state or useMemo if expensive.",
  },
  {
    prompt: "What causes stale closures in React hooks or event listeners, and how do you prevent them?",
    modelAnswer: "A callback captures variable values from the render in which it was created; missing dependencies in useEffect/useCallback or async timers then read outdated state. Fix by listing correct dependencies, using functional state updaters (`setCount(c => c + 1)`), or refs for latest mutable values.",
    followUpModification: "Fix an intentionally stale interval counter live without tearing down the interval every tick.",
  },
  {
    prompt: "How do Server Components differ from Client Components in Next.js App Router, and what must never cross the boundary?",
    modelAnswer: "Server Components execute only on the server, ship zero component JS to the browser, and may access secrets/DB safely. Client Components add interactivity/state/effects (`'use client'`). Never pass secrets, raw DB clients, or non-serializable functions from server to client props.",
    followUpModification: "Identify one component in your repo that could be a Server Component to shrink client bundle JS.",
  },
  {
    prompt: "What is an N+1 query problem and how did you diagnose or avoid it?",
    modelAnswer: "Executing 1 query for parent rows plus N separate queries in a loop for each child record. Diagnosed via query logging or EXPLAIN/timing. Fixed with SQL JOINs, `WHERE id = ANY($1)` batching, or structured relational selects.",
    followUpModification: "Rewrite a loop-based fetch into a single batched SQL or Supabase select query.",
  },
  {
    prompt: "Explain how a B-tree composite index on `(org_id, status, created_at DESC)` works and when PostgreSQL might skip it.",
    modelAnswer: "Sorted first by org_id, then status, then created_at descending (leftmost prefix rule). Fast for filtering org_id + status and ordering by created_at. Skipped if query only filters created_at without leading columns, table is tiny, or low selectivity makes Seq Scan cheaper.",
    followUpModification: "Run or explain EXPLAIN ANALYZE output to verify whether an Index Scan or Seq Scan is chosen.",
  },
  {
    prompt: "What is the difference between SQL `INNER JOIN`, `LEFT JOIN`, and filtering inside `ON` versus `WHERE` on a `LEFT JOIN`?",
    modelAnswer: "INNER returns only matching pairs; LEFT keeps all left rows with NULLs for unmatched right rows. Putting a right-table filter in WHERE drops NULL-extended rows (turning LEFT into INNER); putting it in ON filters right rows before preserving unmatched left rows.",
    followUpModification: "Write a query returning all users including those with zero tickets in the past 30 days.",
  },
  {
    prompt: "Why does `DELETE` or `UPDATE` without `WHERE` happen in production, and how do you architect safety around destructive operations?",
    modelAnswer: "Use soft deletes (`deleted_at`), explicit confirmation checks, database transactions during manual repair, least-privilege DB roles, backup/PITR verification, and triggers forbidding deletes on immutable ledger/audit tables.",
    followUpModification: "Show how your schema enforces immutability on audit or event history records.",
  },
  {
    prompt: "Explain HTTP status codes 400, 401, 403, 404, 409, 422, 429, and 500 with real examples.",
    modelAnswer: "400 malformed syntax/schema, 401 unauthenticated, 403 authenticated but forbidden, 404 resource absent (or intentionally masked for privacy), 409 state/uniqueness conflict, 422 semantically invalid entity, 429 rate limited, 500 unexpected server defect.",
    followUpModification: "Fix an endpoint that currently returns 500 on a PostgreSQL unique-constraint violation (23505) to return 409.",
  },
  {
    prompt: "What makes an API endpoint idempotent, and why is that essential for retries over unreliable mobile networks?",
    modelAnswer: "Repeating the same request produces the same resulting state as executing it once. GET/PUT/DELETE are naturally idempotent; POST becomes idempotent using client-generated `Idempotency-Key` stored with a unique constraint so retries return the original result instead of duplicating side effects.",
    followUpModification: "Sketch the SQL table and guard clause for idempotent ticket creation.",
  },
  {
    prompt: "How does TypeScript `unknown` differ from `any`, and why do you pair `unknown` with Zod at API boundaries?",
    modelAnswer: "`any` disables type checking entirely, allowing runtime crashes to slip silently. `unknown` forces narrowing before property access. TypeScript types disappear at runtime, so Zod validates untrusted JSON/form data and produces a safely typed value.",
    followUpModification: "Replace an `any` or unchecked `req.json()` cast with a strict Zod schema.",
  },
  {
    prompt: "Describe SQL injection, XSS, and CSRF — and the specific defense you used for each.",
    modelAnswer: "SQLi: untrusted data parsed as SQL -> parameterized queries/prepared statements. XSS: untrusted script rendered in DOM -> React escaping, avoid dangerouslySetInnerHTML, CSP. CSRF: forged cross-site authenticated request -> SameSite cookies, Origin/CSRF token checks.",
    followUpModification: "Identify one place in a form or markdown renderer where XSS could occur and harden it.",
  },
  {
    prompt: "Why shouldn't private user uploads (receipts, resumes, IDs) be served from a public bucket URL with a hard-to-guess UUID?",
    modelAnswer: "URLs leak in browser history, Referer headers, logs, and chat forwards (security through obscurity). Store private files in a private bucket and issue short-lived signed URLs only after server-side authorization checks.",
    followUpModification: "Explain how your code checks ownership before calling signed-URL generation.",
  },
  {
    prompt: "Explain PostgreSQL isolation levels — specifically Read Committed vs Repeatable Read vs Serializable — and what anomaly each prevents.",
    modelAnswer: "Read Committed prevents dirty reads (non-repeatable reads & phantoms remain). Repeatable Read prevents non-repeatable reads via snapshot. Serializable prevents all serialization anomalies including write skew, requiring retry logic on SQLSTATE 40001.",
    followUpModification: "Give an example of write skew (e.g., two on-call doctors both removing themselves simultaneously).",
  },
  {
    prompt: "What is the purpose of `AbortController` when fetching data inside React search-as-you-type UIs?",
    modelAnswer: "Out-of-order network responses can overwrite newer search results with stale ones. Aborting the previous fetch on query change or unmount prevents race conditions and wasted work.",
    followUpModification: "Add an AbortController signal cleanup to a search effect live.",
  },
  {
    prompt: "How do you distinguish a semantic accessibility issue from a visual styling issue? Give 3 concrete checks.",
    modelAnswer: "Semantic a11y affects assistive tech and keyboard users even when visuals look fine: proper button vs clickable div, explicit `<label>` bound to `<input>`, visible `:focus-visible` ring, color contrast >= 4.5:1, aria-live error announcements, modal focus trap.",
    followUpModification: "Make an icon-only clickable div keyboard accessible with proper semantics and label.",
  },
  {
    prompt: "What are Core Web Vitals (LCP, INP, CLS) and one concrete full-stack fix for each?",
    modelAnswer: "LCP (loading largest visible element): optimize/preload hero image, SSR critical HTML, compress responses. INP (interaction latency): trim heavy JS/re-renders, debounce/transition non-urgent work. CLS (layout shift): reserve explicit width/height/aspect-ratio on images and skeletons.",
    followUpModification: "Add aspect ratio and priority hints to prevent CLS on a card thumbnail.",
  },
  {
    prompt: "Why do `SELECT *` queries and unbounded list endpoints hurt production systems as data grows?",
    modelAnswer: "Over-fetching wastes bandwidth/memory, prevents covering-index scans, and risks leaking newly added sensitive columns (like tokens or internal notes). Unbounded lists cause timeouts/OOM; always select explicit columns and enforce capped pagination.",
    followUpModification: "Add `limit` clamping (default 20, max 100) and explicit column projection to a list route.",
  },
  {
    prompt: "What is the difference between unit tests, integration tests, and Playwright E2E tests — and how should you balance them?",
    modelAnswer: "Unit tests isolate pure logic (fast, cheap, many). Integration tests verify modules with real DB/API boundaries (moderate). E2E tests exercise critical user journeys in a real browser (slowest, highest confidence, focused on auth, core workflow, isolation).",
    followUpModification: "Write a focused Vitest edge-case test for a validation or SLA calculation function.",
  },
  {
    prompt: "Explain how environment variables differ between build-time public variables (`NEXT_PUBLIC_*`) and server-only secrets.",
    modelAnswer: "`NEXT_PUBLIC_*` variables are statically inlined into the browser JS bundle during build and visible to anyone. Server-only secrets (DB service keys, SMTP creds, signing secrets) must never carry `NEXT_PUBLIC_` and must only be read in server runtimes.",
    followUpModification: "Check one config file in your repo to confirm no secret can be imported by a `'use client'` module.",
  },
  {
    prompt: "If a production route suddenly returns 500 for 10% of requests after a deploy, what is your step-by-step debugging workflow?",
    modelAnswer: "Check deploy diff & error rate/time correlation -> filter structured logs by correlation ID/status 500 -> inspect exact stack trace & DB errors (timeouts, constraint violations, env mismatch) -> reproduce minimally in staging -> roll back first if user impact is severe -> add regression test before re-deploy.",
    followUpModification: "Write a quick SQL or log query concept to isolate failing request paths.",
  },
  {
    prompt: "Explain Git rebase vs merge and how you keep pull requests easy for teammates to review.",
    modelAnswer: "Merge preserves full branch topology with a merge commit; rebase replays branch commits cleanly atop the target base (never rebase shared public branches). Small atomic PRs scoped to one task with clear descriptions and linked tests keep reviews accurate.",
    followUpModification: "Inspect `git log --oneline -n 10` in your repo and describe what one commit changed and why.",
  },
  {
    prompt: "What is CSV formula injection and how do you neutralize it when exporting user-supplied text?",
    modelAnswer: "Values beginning with `=`, `+`, `-`, `@`, tab, or CR can be executed as formulas when opened in spreadsheet tools. Prefix such cells with a single quote (`'`) or neutralize safely in addition to standard RFC 4180 quote escaping.",
    followUpModification: "Patch a naive `join(',')` CSV serializer to escape quotes and formula prefixes.",
  },
  {
    prompt: "Explain CORS — what problem it solves, why it is enforced by browsers (not servers), and why `Access-Control-Allow-Origin: *` with credentials fails.",
    modelAnswer: "CORS prevents malicious sites from reading cross-origin responses using a victim's browser session. Browsers enforce it (curl ignores it). Spec forbids wildcard `*` when `Access-Control-Allow-Credentials: true` to stop arbitrary sites reading authenticated responses.",
    followUpModification: "Explain why CORS is not a substitute for server-side authentication.",
  },
  {
    prompt: "Pick one shortcut or trade-off you intentionally took in your capstone. Why was it acceptable now, and what breaks first at 10x traffic?",
    modelAnswer: "Strong candidates name a concrete choice (e.g., offset pagination, polling instead of websockets, single DB region, sync email send), explain current benefit (simplicity/speed), specify failure threshold (deep offset scans, connection pool saturation, request latency spikes), and outline concrete upgrade path (cursor pagination, queue worker, pooling/caching).",
    followUpModification: "Add a brief TODO/ADR note in README or code documenting that exact scaling limit.",
  },
];
