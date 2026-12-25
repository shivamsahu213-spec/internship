export type AIFeatureKey =
  | "learning_recommendations"
  | "interview_prep"
  | "code_explanation"
  | "assignment_feedback_suggestions"
  | "skill_gap_analysis"
  | "resume_feedback"
  | "mentor_report_summaries"
  | "project_docs_assist";

export interface AIRequestStatus {
  feature: AIFeatureKey;
  available: boolean;
  requiresHumanReview: true;
  note: string;
}

/**
 * Future-ready AI adapter interface.
 * No paid AI APIs are required in Demo Mode.
 * AI never issues certificates or final grades without human mentor review.
 */
export function getAIFeatureStatus(feature: AIFeatureKey): AIRequestStatus {
  const configured = Boolean(process.env.AI_PROVIDER_API_KEY);
  return {
    feature,
    available: configured,
    requiresHumanReview: true,
    note: configured
      ? "Provider key detected. All outputs require human mentor sign-off."
      : "Planned optional integration — disabled in Demo Mode to keep infrastructure cost-free.",
  };
}
