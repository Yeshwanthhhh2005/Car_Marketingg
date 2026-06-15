// Provider-agnostic payment interface. All adapters must conform to this so
// switching providers (Cashfree → Razorpay → PayU) is an env-var change.

export type PaymentPurpose =
  | "token_booking"
  | "full_payment"
  | "inspection_fee"
  | "financing_processing";

export interface CreateOrderInput {
  orderId: string; // our internal payment row id, prefixed
  amount: number; // INR rupees
  currency: "INR";
  customer: {
    id: number;
    name: string;
    email: string | null;
    phone: string;
  };
  purpose: PaymentPurpose;
  returnUrl: string;
  notifyUrl: string;
  notes?: Record<string, string>;
}

export interface CreateOrderResult {
  providerOrderId: string;
  paymentSessionId: string;
  rawResponse: unknown;
}

export interface VerifiedWebhook {
  providerOrderId: string;
  providerPaymentId: string | null;
  status: "success" | "failed" | "pending" | "refunded";
  amount: number;
  signature: string | null;
  failureReason: string | null;
  rawPayload: unknown;
}

export interface PaymentProvider {
  name: string;
  createOrder(input: CreateOrderInput): Promise<CreateOrderResult>;
  // Returns null if signature is invalid. Returns parsed webhook otherwise.
  parseWebhook(rawBody: string, headers: Record<string, string>): VerifiedWebhook | null;
}
