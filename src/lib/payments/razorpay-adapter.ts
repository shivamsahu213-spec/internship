import { isPaymentsEnabled } from "@/lib/config";

export interface PaymentOrderInput {
  enrollmentRef: string;
  studentEmail: string;
  programFeePaise: number;
  companyAllocationPaise: number;
  institutionAllocationPaise: number;
  collegeAgreementRef?: string;
  idempotencyKey: string;
}

export interface PaymentOrderResult {
  provider: "razorpay" | "demo";
  orderId: string;
  amountPaise: number;
  currency: "INR";
  status: "created" | "disabled_in_demo";
  message: string;
}

/**
 * Payment adapter prepared for future Razorpay integration.
 * Real fee collection remains disabled until NEXT_PUBLIC_PAYMENTS_ENABLED=true
 * in production mode with verified legal & operational approval.
 */
export async function createPaymentOrder(
  input: PaymentOrderInput
): Promise<PaymentOrderResult> {
  if (!isPaymentsEnabled()) {
    return {
      provider: "demo",
      orderId: `DEMO-ORD-${input.enrollmentRef}`,
      amountPaise: input.programFeePaise,
      currency: "INR",
      status: "disabled_in_demo",
      message:
        "Live Razorpay payment collection is disabled in Demo Mode. This preview generates simulated ledger records only.",
    };
  }

  // Production hook: Call Razorpay Orders API server-side with key_id/key_secret
  // and persist idempotencyKey + integer paise amounts in `payments` table.
  throw new Error(
    "Razorpay production credentials are not yet configured. Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_WEBHOOK_SECRET."
  );
}

export function verifyRazorpaySignatureStub(
  _payload: string,
  _signature: string
): boolean {
  // Production implementation must use crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
  // and crypto.timingSafeEqual for constant-time comparison.
  return false;
}
