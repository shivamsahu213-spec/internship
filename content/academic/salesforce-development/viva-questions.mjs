export const vivaQuestions = [
  {
    prompt: "Walk through Salesforce's multi-tenant architecture and explain why governor limits exist.",
    modelAnswer: "Shared infrastructure serves thousands of customer orgs concurrently; governor limits enforce fair resource allocation (SOQL queries, DML rows, CPU time, heap size) per transaction so one runaway trigger cannot degrade neighboring orgs.",
    followUpModification: "Name three per-transaction synchronous governor limits you checked in your capstone.",
  },
  {
    prompt: "What happens if you place a SOQL query inside a `for` loop on `Trigger.new`, and how do you fix it?",
    modelAnswer: "Processing 200 records fires 200 SOQL queries, throwing `System.LimitException: Too many SOQL queries: 101`. Fix by collecting related IDs into a `Set<Id>`, running ONE SOQL query outside the loop into a `Map<Id, SObject>`, and looking up values in O(1).",
    followUpModification: "Refactor a SOQL-in-loop snippet live using a Set and Map.",
  },
  {
    prompt: "Explain the difference between a Lookup relationship and a Master-Detail relationship in Salesforce.",
    modelAnswer: "Master-Detail enforces tight parent ownership, cascading deletes, inherited sharing/security, and native Roll-Up Summary fields. Lookup is looser, allows optional parent, independent security/ownership, and no standard Roll-Up Summary fields (use Flow/Apex instead).",
    followUpModification: "Justify why your capstone chose Lookup vs Master-Detail on one custom relationship.",
  },
  {
    prompt: "In what order do Salesforce's key record-save steps run (Order of Execution)?",
    modelAnswer: "Roughly: system validation -> before-save Flows -> before triggers -> custom validation rules -> duplicate rules -> save (no commit yet) -> after triggers -> assignment/auto-response/workflow/escalation -> after-save Flows -> roll-up summaries -> commit -> post-commit email/async.",
    followUpModification: "Identify whether a field update belongs in a Before-Save Flow or After Trigger and why.",
  },
  {
    prompt: "Explain the difference between `with sharing`, `without sharing`, and `inherited sharing` on Apex classes.",
    modelAnswer: "`with sharing` enforces the running user's record-level sharing rules; `without sharing` ignores record sharing (risky unless strictly scoped for system tasks); `inherited sharing` adopts caller context and defaults safely to `with sharing` when invoked as an entry point.",
    followUpModification: "Explain why `with sharing` alone still does NOT enforce CRUD or Field-Level Security!",
  },
  {
    prompt: "How do you enforce CRUD and Field-Level Security (FLS) in modern Apex?",
    modelAnswer: "Apex runs in system context by default for CRUD/FLS. Enforce them using `WITH USER_MODE` on SOQL/DML (`Database.insert(recs, AccessLevel.USER_MODE)`) or `Security.stripInaccessible(...)`, plus Permission Set testing via `System.runAs`.",
    followUpModification: "Rewrite an unsecured SOQL query in your capstone to use `WITH USER_MODE`.",
  },
  {
    prompt: "Why should you prefer Permission Sets and Permission Set Groups over cloning Profiles for every new persona?",
    modelAnswer: "Salesforce recommends minimal baseline Profiles plus composable Permission Sets / Groups so access bundles stay modular, auditable, easier to deploy in Git, and free of sprawling duplicate Profiles.",
    followUpModification: "Design the Permission Set structure for Tier-1 Agent vs Manager in your project.",
  },
  {
    prompt: "Explain how Organization-Wide Defaults (OWD), Role Hierarchy, and Sharing Rules interact to grant record access.",
    modelAnswer: "OWD sets the most restrictive baseline (e.g., Private). Sharing ONLY opens access up — never restricts below OWD. Role Hierarchy grants managers vertical visibility; Sharing Rules widen horizontal/criteria-based access; Manual Sharing/Apex Sharing handle ad-hoc grants.",
    followUpModification: "Given Private OWD, explain how Sales Rep B in Region East can see Sales Rep A's record in Region East.",
  },
  {
    prompt: "Why is a naive `public static Boolean hasRun = false;` recursion guard broken when Salesforce processes 400 records in one DML batch?",
    modelAnswer: "Salesforce chunks DML into batches of 200. Chunk 1 sets `hasRun = true` and finishes; Chunk 2 (records 201–400) enters the same transaction, sees `hasRun == true`, and SKIPS ALL trigger logic silently! Fix with `Set<Id>` of processed record IDs or comparing `Trigger.oldMap` vs `Trigger.new` field changes.",
    followUpModification: "Replace a boolean recursion guard with a meaningful field-change check live.",
  },
  {
    prompt: "Why should you keep strictly ONE trigger per SObject delegating to a Trigger Handler class?",
    modelAnswer: "Execution order between multiple triggers on the same object is NOT guaranteed. A single trigger delegating to a structured handler guarantees deterministic ordering, simplifies bulkification, enables bypass switches for migrations, and improves testability.",
    followUpModification: "Walk through your Trigger Handler dispatch method (`beforeInsert`, `afterUpdate`, etc.).",
  },
  {
    prompt: "When do you choose a Record-Triggered Flow over an Apex Trigger?",
    modelAnswer: "Prefer Before-Save Record-Triggered Flow for fast same-record field defaults, and After-Save Flow for straightforward cross-object updates/emails/tasks admins should maintain. Move to Apex for complex collection algorithms, intricate callout orchestration, large dynamic queries, or fine-grained partial-DML handling.",
    followUpModification: "Pick one Flow in your capstone and explain why you didn't write it in Apex (or vice versa).",
  },
  {
    prompt: "Compare `Database.insert(list, true)` vs `Database.insert(list, false)` (SaveResult).",
    modelAnswer: "`allOrNone = true` (default / `insert list`) rolls back every record if even one row fails. `allOrNone = false` commits valid rows and returns `Database.SaveResult[]` so failed rows can be logged or surfaced individually without losing valid data.",
    followUpModification: "Inspect a `SaveResult` loop and show how you record failed error messages cleanly.",
  },
  {
    prompt: "Compare SOQL vs SOSL and when you choose each.",
    modelAnswer: "SOQL queries a specific object (and related parents/children) using structured filters, joins, and aggregates. SOSL performs full-text search across multiple objects simultaneously returning a `List<List<SObject>>`.",
    followUpModification: "Write a parent-to-child SOQL subquery returning Accounts with their open Cases.",
  },
  {
    prompt: "What makes a SOQL query 'selective' on Large Data Volume (LDV) objects, and why does it matter?",
    modelAnswer: "Selective queries filter on indexed fields (`Id`, `Name`, `OwnerId`, External IDs, Lookups, `SystemModstamp`) matching below platform selectivity thresholds. Non-selective queries trigger full table scans that time out or throw `Non-selective query against large object type`.",
    followUpModification: "Identify one filter pattern (like leading wildcard `LIKE '%foo%'` or `!= null`) that breaks index selectivity.",
  },
  {
    prompt: "Compare `@future`, `Queueable`, `Batch Apex`, and `Scheduled Apex`.",
    modelAnswer: "`@future`: simple async primitives (no chaining/complex SObject params). `Queueable`: modern replacement accepting SObjects, returns job ID, supports chaining + `Finalizer`. `Batch`: processes millions of records in manageable chunks (default 200). `Schedulable`: triggers jobs on cron schedule.",
    followUpModification: "Explain when you would use `Transaction Finalizers` with Queueable Apex.",
  },
  {
    prompt: "What happens if a DML operation occurs right before an HTTP callout in the same synchronous transaction?",
    modelAnswer: "Throws `System.CalloutException: You have uncommitted work pending`. Fix by making the callout BEFORE DML, or moving the callout into an asynchronous `Queueable` (`Database.AllowsCallouts`).",
    followUpModification: "Rearrange a snippet containing DML + callout so it executes without uncommitted-work error.",
  },
  {
    prompt: "Why are Named Credentials + External Credentials preferred over storing API keys inside Apex strings or Custom Settings?",
    modelAnswer: "Named Credentials decouple endpoint URLs and auth protocols (OAuth, API keys) outside code, encrypt secrets securely, simplify sandbox-vs-production endpoint swaps, and prevent credential leaks in Git history.",
    followUpModification: "Show the callout endpoint syntax referencing a Named Credential (`callout:My_Cred/path`).",
  },
  {
    prompt: "Why must Apex unit tests NEVER rely on `SeeAllData=true`?",
    modelAnswer: "Tests become brittle and org-dependent — passing in sandbox while failing in production or fresh scratch orgs where matching records don't exist. Always synthesize isolated test data inside `@TestSetup`.",
    followUpModification: "Refactor a snippet using hardcoded Account ID into a self-contained `@TestSetup` factory.",
  },
  {
    prompt: "Why is 75% code coverage NOT sufficient proof of a good Apex test class?",
    modelAnswer: "A test can touch lines with zero assertions and still pass deployment while hiding broken math or missing security checks! Strong tests assert exact outcomes (`Assert.areEqual`), test negative errors, run 200-record bulk DML, and verify restricted access with `System.runAs`.",
    followUpModification: "Add one meaningful negative assertion to an existing test method in your capstone.",
  },
  {
    prompt: "What does `Test.startTest()` / `Test.stopTest()` accomplish inside Apex tests?",
    modelAnswer: "Gives the tested block a fresh set of governor limits (distinct from setup DML) AND forces asynchronous operations (Queueable, Batch, Schedulable, `@future`) to execute synchronously before `Test.stopTest()` finishes so assertions can verify results.",
    followUpModification: "Explain what fails if you assert a Queueable DB update before calling `Test.stopTest()`.",
  },
  {
    prompt: "How do you test outbound REST callouts safely in Apex without hitting live external servers?",
    modelAnswer: "Implement `HttpCalloutMock` (or `MultiStaticResourceCalloutMock`), register it via `Test.setMock(HttpCalloutMock.class, new MyMock())`, and test 200 success, 429 rate-limit, 500 error, and malformed JSON bodies.",
    followUpModification: "Walk through your mock class returning HTTP 500 and show how your service handles it.",
  },
  {
    prompt: "Compare Lightning Data Service (LDS), `@wire` Apex, and imperative Apex calls in LWC.",
    modelAnswer: "LDS manages single-record caching/CRUD without writing Apex. `@wire` reactively reads `@AuraEnabled(cacheable=true)` Apex with shared client cache. Imperative Apex handles DML mutations, user-triggered actions, and non-cacheable queries.",
    followUpModification: "State which annotation parameter is required for an Apex method to work with `@wire`.",
  },
  {
    prompt: "Why can't you mutate an object returned by `@wire` directly inside JavaScript, and how do you refresh stale cached data?",
    modelAnswer: "`@wire` results are wrapped in read-only reactive proxies to preserve shared LDS cache integrity. Clone (`{ ...data }`) for local edits, and call `refreshApex(wiredResult)` (or `notifyRecordUpdateAvailable` for LDS) after imperative mutations.",
    followUpModification: "Fix an LWC snippet attempting `this.cases.push(newCase)` directly on wired data.",
  },
  {
    prompt: "Explain parent-to-child, child-to-parent, and sibling component communication in LWC.",
    modelAnswer: "Parent -> Child: `@api` properties/methods. Child -> Parent: `CustomEvent` dispatched upward. Unrelated/Sibling components on the same page: Lightning Message Service (LMS) with proper `unsubscribe` in `disconnectedCallback`.",
    followUpModification: "Dispatch a `CustomEvent` carrying a selected record ID from a child LWC snippet.",
  },
  {
    prompt: "What is a common mistake with `@track` and reactivity in modern LWC?",
    modelAnswer: "Primitives are already reactive automatically without `@track`. `@track` is needed only when observing deep mutations inside an object or array property (though immutable reassignment `this.items = [...this.items, x]` is often cleaner).",
    followUpModification: "Explain when `this.filter = { ...this.filter, status: 'Open' }` beats mutating `this.filter.status`.",
  },
  {
    prompt: "Why is `AuraHandledException` used instead of returning raw `null` when an Apex method called by LWC fails?",
    modelAnswer: "Returning `null` hides failure from the client and silently renders empty states. Throwing `AuraHandledException` surfaces a clean HTTP/error payload to LWC `.catch()` / `error` branch so users see accurate failure feedback.",
    followUpModification: "Replace an empty catch block inside an `@AuraEnabled` method with clean logging + `AuraHandledException`.",
  },
  {
    prompt: "Why does `SELECT Id FROM Account WHERE Name = :acctName` risk failure if `acctName` is unindexed on 5M rows, and how do you mitigate SOQL injection in dynamic queries?",
    modelAnswer: "Dynamic SOQL built via string concatenation risks SOQL injection; always use bind variables (`:var`) or `String.escapeSingleQuotes(...)` plus explicit field allow-lists. For selectivity on large objects, filter indexed fields or External IDs.",
    followUpModification: "Fix a concatenated dynamic SOQL `WHERE` clause using bind variables safely.",
  },
  {
    prompt: "Explain Custom Metadata Types vs Custom Settings vs Hardcoded Constants in Salesforce.",
    modelAnswer: "Custom Metadata Types are deployable via SFDX/Git across sandboxes and production (no SOQL limit cost with `getAll()`), ideal for business rules/thresholds. Custom Settings hold org/hierarchy data not auto-deployed as metadata. Hardcoded constants force code edits + full test redeploys.",
    followUpModification: "Show one threshold/flag in your capstone that should live in Custom Metadata.",
  },
  {
    prompt: "Explain the modern Salesforce DX source-tracked development & deployment workflow.",
    modelAnswer: "Store all metadata in Git (`force-app/`), develop/test inside Scratch Orgs or Dev Sandboxes, open PRs running automated Apex validation (`sf project deploy start --dry-run`), deploy cleanly to UAT then Production, and keep a tested rollback/destructive-changes plan.",
    followUpModification: "Name the CLI flag to validate a deployment without actually committing metadata changes.",
  },
  {
    prompt: "What is one architectural shortcut you took in your capstone, and what breaks first if record volume jumps 100x?",
    modelAnswer: "Credible candidates cite a specific limit (e.g., synchronous trigger aggregation hitting CPU/SOQL limits, unindexed text filter becoming non-selective on LDV, offset pagination > 2,000 rows, or sync Queueable burst hitting daily async cap) and propose concrete mitigation (Batch/skinny table/Platform Events/cursor keyset).",
    followUpModification: "Document that exact 100x bottleneck and mitigation inside your repo's `DEPLOYMENT_GUIDE.md`.",
  },
];
