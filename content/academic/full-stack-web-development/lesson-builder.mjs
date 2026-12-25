/**
 * Formats a substantive lesson using all 14 required SynoStack Campus sections.
 * Throws if any required section is missing or empty to enforce content integrity.
 */
export function buildLesson(spec) {
  const required = [
    "title",
    "durationMinutes",
    "prerequisites",
    "objectives",
    "concept",
    "practicalExample",
    "codeExample",
    "codeLang",
    "businessApplication",
    "commonMistakes",
    "troubleshooting",
    "exercise",
    "summary",
    "knowledgeCheck",
    "references",
  ];
  for (const field of required) {
    const val = spec[field];
    if (
      val === undefined ||
      val === null ||
      (typeof val === "string" && !val.trim()) ||
      (Array.isArray(val) && val.length === 0)
    ) {
      throw new Error(`Lesson "${spec.title || "UNKNOWN"}" missing required field: ${field}`);
    }
  }

  const content = [
    `# ${spec.title}`,
    `**Estimated Learning Duration:** ${spec.durationMinutes} minutes`,
    "",
    `## Learning Objectives`,
    ...spec.objectives.map((o) => `- ${o}`),
    "",
    `## Prerequisites`,
    spec.prerequisites,
    "",
    `## Detailed Conceptual Explanation`,
    spec.concept,
    "",
    `## Practical Example`,
    spec.practicalExample,
    "",
    `## Code Example`,
    `\`\`\`${spec.codeLang}`,
    spec.codeExample.trim(),
    `\`\`\``,
    "",
    `## Realistic Business Application`,
    spec.businessApplication,
    "",
    `## Common Mistakes`,
    ...spec.commonMistakes.map((m) => `- ${m}`),
    "",
    `## Troubleshooting Guidance`,
    ...spec.troubleshooting.map((t) => `- ${t}`),
    "",
    `## Hands-On Exercise`,
    spec.exercise,
    "",
    `## Summary`,
    spec.summary,
    "",
    `## Knowledge-Check Questions`,
    ...spec.knowledgeCheck.map((q, i) => `${i + 1}. ${q}`),
    "",
    `## Verified Official Documentation References`,
    ...spec.references.map((r) => `- [${r.label}](${r.url})`),
  ].join("\n");

  return {
    title: spec.title,
    lessonType: "markdown",
    durationMinutes: spec.durationMinutes,
    summary: spec.objectives.join(" · ").slice(0, 260),
    content,
    resourceUrl: spec.references[0]?.url || null,
  };
}
