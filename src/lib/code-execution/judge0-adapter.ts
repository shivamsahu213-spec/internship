export interface CodeExecutionRequest {
  language: string;
  sourceCode: string;
  stdin?: string;
  assessmentId: string;
  studentId: string;
}

export interface CodeExecutionResponse {
  mode: "mentor_review_required" | "judge0";
  executed: false;
  message: string;
}

/**
 * Safe code execution adapter.
 * Untrusted student code MUST NEVER execute on the Next.js/Vercel server.
 * Configure JUDGE0_API_URL + JUDGE0_API_KEY to connect an isolated sandbox.
 */
export async function submitCodeForEvaluation(
  _req: CodeExecutionRequest
): Promise<CodeExecutionResponse> {
  const configured = Boolean(process.env.JUDGE0_API_URL);

  if (!configured) {
    return {
      mode: "mentor_review_required",
      executed: false,
      message:
        "Isolated Judge0 execution is not configured in Demo Mode. Your code submission is saved securely for manual mentor review — no execution result has been fabricated.",
    };
  }

  throw new Error("Judge0 sandbox endpoint integration is pending credential configuration.");
}
