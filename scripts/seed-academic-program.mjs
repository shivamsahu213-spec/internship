import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Deterministic UUID from a stable logical key (RFC-4122 v5-like layout).
 * Guarantees idempotent re-seeding with zero duplicate rows.
 */
export function stableId(key) {
  const hash = crypto.createHash("sha256").update(`synostack-campus:${key}`).digest("hex");
  const p1 = hash.slice(0, 8);
  const p2 = hash.slice(8, 12);
  const p3 = "5" + hash.slice(13, 16);
  const variant = ((parseInt(hash.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, "0");
  const p4 = variant + hash.slice(18, 20);
  const p5 = hash.slice(20, 32);
  return `${p1}-${p2}-${p3}-${p4}-${p5}`;
}

function loadEnv() {
  const env = {};
  for (const line of fs.readFileSync(path.resolve(".env.local"), "utf8").split(/\r?\n/)) {
    const idx = line.indexOf("=");
    if (idx > 0 && !line.trim().startsWith("#")) {
      env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

const env = loadEnv();
const BASE_URL = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
if (!BASE_URL || !SERVICE_KEY) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
}

async function sb(endpoint, opts = {}) {
  const res = await fetch(`${BASE_URL}/rest/v1/${endpoint}`, {
    ...opts,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Supabase ${opts.method || "GET"} ${endpoint} failed (${res.status}): ${text}`);
  }
  return text ? JSON.parse(text) : null;
}

async function upsert(table, rows, onConflict = "id") {
  if (!rows.length) return;
  const CHUNK = 50;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const batch = rows.slice(i, i + CHUNK);
    await sb(`${table}?on_conflict=${onConflict}`, {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(batch),
    });
  }
}

async function seedProgram(programDir) {
  const absDir = path.resolve(programDir);
  const { programMeta } = await import(`file://${path.join(absDir, "meta.mjs").replace(/\\/g, "/")}`);
  const { months } = await import(`file://${path.join(absDir, "curriculum-months-1-3.mjs").replace(/\\/g, "/")}`);
  const { months: months46 } = await import(`file://${path.join(absDir, "curriculum-months-4-6.mjs").replace(/\\/g, "/")}`);
  const { assessments } = await import(`file://${path.join(absDir, "assessments.mjs").replace(/\\/g, "/")}`);
  const { round1Questions } = await import(`file://${path.join(absDir, "questions-bank.mjs").replace(/\\/g, "/")}`);
  const { vivaQuestions } = await import(`file://${path.join(absDir, "viva-questions.mjs").replace(/\\/g, "/")}`);
  const { projectTemplates } = await import(`file://${path.join(absDir, "projects.mjs").replace(/\\/g, "/")}`);

  const allMonths = [...months, ...months46].sort((a, b) => a.monthNumber - b.monthNumber);
  if (allMonths.length !== 6) throw new Error(`Expected 6 months, got ${allMonths.length}`);

  const totalWeeks = allMonths.reduce((acc, m) => acc + m.weeks.length, 0);
  const totalLessons = allMonths.reduce((acc, m) => acc + m.weeks.reduce((a, w) => a + w.lessons.length, 0), 0);
  console.log(`Loaded ${programMeta.slug}: ${allMonths.length} months, ${totalWeeks} weeks, ${totalLessons} lessons, ${assessments.length} rounds, ${round1Questions.length} R1 Qs, ${vivaQuestions.length} viva Qs, ${projectTemplates.length} project templates`);

  // 1. Resolve program ID
  const progs = await sb(`programs?slug=eq.${encodeURIComponent(programMeta.slug)}&select=id,slug,title,status`);
  if (!progs || !progs[0]) throw new Error(`Program not found: ${programMeta.slug}`);
  const programId = progs[0].id;
  console.log(`Program ID: ${programId} (status=${progs[0].status})`);

  // 2. Upsert program_versions v2 (DRAFT — is_current=false, published_at=null)
  const versionId = stableId(`${programMeta.slug}:v${programMeta.versionNumber}`);
  await upsert("program_versions", [
    {
      id: versionId,
      program_id: programId,
      version_number: programMeta.versionNumber,
      changelog: programMeta.changelog,
      is_current: false,
      published_at: null,
    },
  ], "program_id,version_number");

  // Re-fetch version id in case a row already existed with another id
  const vRow = (await sb(`program_versions?program_id=eq.${programId}&version_number=eq.${programMeta.versionNumber}&select=id`))[0];
  const resolvedVersionId = vRow.id;

  // 3. Upsert curriculum_months (1..6)
  const monthRows = allMonths.map((m) => ({
    id: stableId(`${programMeta.slug}:v${programMeta.versionNumber}:month:${m.monthNumber}`),
    program_version_id: resolvedVersionId,
    month_number: m.monthNumber,
    title: m.title,
    theme: m.theme,
    outcomes: m.outcomes,
    is_active: false, // Draft until academic review
  }));
  await upsert("curriculum_months", monthRows, "program_version_id,month_number");
  const dbMonths = await sb(`curriculum_months?program_version_id=eq.${resolvedVersionId}&select=id,month_number`);
  const monthIdByNum = Object.fromEntries(dbMonths.map((m) => [m.month_number, m.id]));

  // 4. Upsert 24 weekly modules, 72 lessons, 24 assignments, and prerequisite chain
  const moduleRows = [];
  const lessonRows = [];
  const assignmentRows = [];
  const prereqRows = [];
  let prevModuleId = null;

  for (const m of allMonths) {
    const monthId = monthIdByNum[m.monthNumber];
    for (const w of m.weeks) {
      const modId = stableId(`${programMeta.slug}:v${programMeta.versionNumber}:week:${String(w.weekNumber).padStart(2, "0")}`);
      moduleRows.push({
        id: modId,
        curriculum_month_id: monthId,
        order_index: w.weekNumber,
        title: `Week ${w.weekNumber}: ${w.title}`,
        description: w.description,
        estimated_hours: w.estimatedHours ?? 12,
        is_active: false, // Draft until academic review
      });

      if (prevModuleId) {
        prereqRows.push({
          id: stableId(`${programMeta.slug}:v${programMeta.versionNumber}:prereq:week:${String(w.weekNumber).padStart(2, "0")}`),
          module_id: modId,
          previous_module_id: prevModuleId,
          min_assessment_score: w.weekNumber === 5 ? 60 : w.weekNumber === 9 ? 65 : w.weekNumber === 13 ? 70 : w.weekNumber === 17 ? 70 : w.weekNumber === 21 ? 75 : null,
          requires_assignment_submission: true,
          requires_mentor_approval: w.weekNumber % 4 === 1, // Gate each new month with mentor check
          min_attendance_pct: w.weekNumber >= 13 ? 75 : null,
          release_date: null,
        });
      }
      prevModuleId = modId;

      w.lessons.forEach((l, idx) => {
        lessonRows.push({
          id: stableId(`${programMeta.slug}:v${programMeta.versionNumber}:week:${String(w.weekNumber).padStart(2, "0")}:lesson:${idx + 1}`),
          module_id: modId,
          order_index: idx + 1,
          title: l.title,
          lesson_type: l.lessonType || "markdown",
          duration_minutes: l.durationMinutes,
          summary: l.summary,
          content: l.content,
          resource_url: l.resourceUrl || null,
          is_active: false, // Draft until academic review
        });
      });

      assignmentRows.push({
        id: stableId(`${programMeta.slug}:v${programMeta.versionNumber}:week:${String(w.weekNumber).padStart(2, "0")}:assignment`),
        module_id: modId,
        title: w.assignment.title,
        instructions: w.assignment.instructions,
        submission_type: w.assignment.submissionType || "github",
        due_days_offset: 7,
        max_score: 100,
      });
    }
  }

  await upsert("modules", moduleRows, "id");
  await upsert("prerequisites", prereqRows, "id");
  await upsert("lessons", lessonRows, "id");
  await upsert("assignments", assignmentRows, "id");

  // 5. Upsert / enrich 6 formal assessment rounds (reuse existing IDs for program_id + round_number to avoid duplicates)
  const existingAssessments = await sb(`assessments?program_id=eq.${programId}&select=id,round_number`);
  const existingAssessByRound = Object.fromEntries(existingAssessments.map((a) => [a.round_number, a.id]));
  const assessmentIdByRound = {};

  const assessmentRows = assessments.map((a) => {
    const id = existingAssessByRound[a.roundNumber] || stableId(`${programMeta.slug}:assessment:round:${a.roundNumber}`);
    assessmentIdByRound[a.roundNumber] = id;
    return {
      id,
      program_id: programId,
      module_id: null,
      round_number: a.roundNumber,
      round_name: a.roundName,
      title: a.title,
      description: a.description,
      assessment_type: a.assessmentType,
      pass_score_pct: a.passScorePct,
      time_limit_minutes: a.timeLimitMinutes,
      max_attempts: a.maxAttempts,
      is_technical: a.isTechnical,
      rubric: a.rubric,
      is_practice: false,
      ai_disclosure_required: a.aiDisclosureRequired ?? true,
      dataset_version: a.datasetVersion || `${programMeta.slug}-v2`,
    };
  });
  await upsert("assessments", assessmentRows, "id");

  // 6. Seed 100+ Round 1 questions + 30+ Round 6 viva questions (keeping existing v1 questions untouched only if no overlap; better: use deterministic IDs and preserve v1 rows safely? Let's remove ONLY duplicate legacy R1 rows? NO — never delete blindly; instead check existing count and append at order_index >= 100 or match deterministic IDs!)
  const existingR1 = await sb(`questions?assessment_id=eq.${assessmentIdByRound[1]}&select=id,prompt`);
  const existingPromptsR1 = new Set(existingR1.map((q) => q.prompt.trim().toLowerCase()));

  const qRows = [];
  const keyRows = [];
  let r1Order = 10; // Reserve 1..9 for existing v1 questions

  for (let i = 0; i < round1Questions.length; i++) {
    const q = round1Questions[i];
    const qid = stableId(`${programMeta.slug}:v2:r1:q:${String(i + 1).padStart(3, "0")}`);
    // Skip if exact same prompt already exists under a DIFFERENT (legacy v1) ID
    const alreadyExistsLegacy = existingR1.some((eq) => eq.prompt.trim().toLowerCase() === q.prompt.trim().toLowerCase() && eq.id !== qid);
    if (alreadyExistsLegacy) continue;

    qRows.push({
      id: qid,
      assessment_id: assessmentIdByRound[1],
      prompt: q.prompt,
      question_type: q.questionType || "mcq",
      options: q.options || [],
      correct_indices: [], // Strictly server-only in assessment_answer_keys!
      sample_answer: null, // Strictly server-only in assessment_answer_keys!
      explanation: null, // Revealed only after grading
      points: q.points || 1,
      order_index: r1Order++,
    });
    keyRows.push({
      question_id: qid,
      correct_indices: q.correctIndices || [],
      hidden_test_cases: q.hiddenTestCases || [],
      model_answer: q.modelAnswer,
    });
  }

  let r6Order = 1;
  for (let i = 0; i < vivaQuestions.length; i++) {
    const v = vivaQuestions[i];
    const qid = stableId(`${programMeta.slug}:v2:r6:viva:${String(i + 1).padStart(3, "0")}`);
    qRows.push({
      id: qid,
      assessment_id: assessmentIdByRound[6],
      prompt: v.prompt,
      question_type: "short_answer",
      options: [],
      correct_indices: [],
      sample_answer: null,
      explanation: null,
      points: v.points || 10,
      order_index: r6Order++,
    });
    keyRows.push({
      question_id: qid,
      correct_indices: [],
      hidden_test_cases: v.followUpModification ? [{ type: "live_modification", prompt: v.followUpModification }] : [],
      model_answer: v.modelAnswer,
    });
  }

  await upsert("questions", qRows, "id");
  await upsert("assessment_answer_keys", keyRows, "question_id");

  // 7. Upsert 3 mini project templates + 1 capstone template + their milestone tasks
  const projRows = projectTemplates.map((p) => ({
    id: stableId(`${programMeta.slug}:project:${p.slug}`),
    slug: p.slug,
    name: p.name,
    category: p.category,
    client_context: p.clientContext || "Generic Synthetic Sandbox — Educational Use Only",
    description: p.description,
    tech_stack: p.techStack,
    project_manager_id: null,
    sandbox_notice: p.sandboxNotice || "Synthetic dataset only. Never connect production credentials or live customer systems.",
    repo_url: null,
    status: "Upcoming", // Template — never presented as active commercial project
    is_template: true,
  }));
  await upsert("projects", projRows, "slug");

  const dbProjs = await sb(`projects?slug=in.(${projectTemplates.map((p) => p.slug).join(",")})&select=id,slug`);
  const projIdBySlug = Object.fromEntries(dbProjs.map((p) => [p.slug, p.id]));

  const taskRows = [];
  for (const p of projectTemplates) {
    const pid = projIdBySlug[p.slug];
    p.tasks.forEach((t, idx) => {
      taskRows.push({
        id: stableId(`${programMeta.slug}:project:${p.slug}:task:${idx + 1}`),
        task_key: t.taskKey,
        project_id: pid,
        sprint_id: null,
        epic_title: t.epicTitle,
        title: t.title,
        description: t.description,
        task_type: t.taskType,
        priority: t.priority,
        status: "Backlog",
        assignee_id: null,
        reviewer_id: null,
        story_points: t.storyPoints || 3,
        due_date: null,
      });
    });
  }
  await upsert("tasks", taskRows, "task_key");

  // 8. Verify live database counts
  const vMonths = await sb(`curriculum_months?program_version_id=eq.${resolvedVersionId}&select=id`);
  const vMods = await sb(`modules?curriculum_month_id=in.(${vMonths.map((x) => x.id).join(",")})&select=id`);
  const vModIds = vMods.map((x) => x.id).join(",");
  const vLessons = await sb(`lessons?module_id=in.(${vModIds})&select=id,is_active`);
  const vAssign = await sb(`assignments?module_id=in.(${vModIds})&select=id`);
  const vPrereq = await sb(`prerequisites?module_id=in.(${vModIds})&select=id`);
  const vR1Q = await sb(`questions?assessment_id=eq.${assessmentIdByRound[1]}&select=id`);
  const vR6Q = await sb(`questions?assessment_id=eq.${assessmentIdByRound[6]}&select=id`);
  const allAssessIds = Object.values(assessmentIdByRound).join(",");
  const allProgQs = await sb(`questions?assessment_id=in.(${allAssessIds})&select=id`);
  const vKeys = await sb(`assessment_answer_keys?question_id=in.(${allProgQs.map((q) => q.id).join(",")})&select=question_id`);

  console.log("\n=== LIVE SUPABASE VERIFICATION ===");
  console.log(`Program:          ${programMeta.slug} (status=${progs[0].status})`);
  console.log(`Version:          v${programMeta.versionNumber} (is_current=false, published_at=null -> DRAFT)`);
  console.log(`Months:           ${vMonths.length}`);
  console.log(`Weekly modules:   ${vMods.length}`);
  console.log(`Prerequisites:    ${vPrereq.length}`);
  console.log(`Lessons:          ${vLessons.length} (active=${vLessons.filter((x) => x.is_active).length}, draft=${vLessons.filter((x) => !x.is_active).length})`);
  console.log(`Assignments:      ${vAssign.length}`);
  console.log(`Assessments:      ${Object.keys(assessmentIdByRound).length} rounds (R1..R6)`);
  console.log(`R1 Questions:     ${vR1Q.length} (includes ${existingPromptsR1.size} pre-existing v1 prompts if distinct)`);
  console.log(`R6 Viva Qs:       ${vR6Q.length}`);
  console.log(`Answer Keys:      ${vKeys.length} (server-only)`);
  console.log(`Project Tpls:     ${dbProjs.length}`);
  console.log(`Template Tasks:   ${taskRows.length}`);
}

const argDir = process.argv[2];
if (!argDir) {
  console.error("Usage: node scripts/seed-academic-program.mjs content/academic/<program-slug>");
  process.exit(1);
}
seedProgram(argDir).catch((err) => {
  console.error("SEED FAILED:", err);
  process.exit(1);
});
