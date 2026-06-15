import { randomUUID } from "node:crypto";
import { logger } from "../../lib/logger";
import type { PaymentProvider } from "./types";

// Stub provider — no real money moves. Used in dev / tests / when
// CASHFREE_APP_ID is not configured. Generates fake session IDs so the
// frontend flow is exercisable end-to-end. The webhook helper accepts
// any body shape.
export const stubPaymentProvider: PaymentProvider = {
  name: "stub",

  async createOrder(input) {
    const providerOrderId = `stub_${input.orderId}`;
    const paymentSessionId = `session_${randomUUID()}`;
    logger.warn(
      { input },
      "[STUB PAYMENTS] Order created — no real charge will occur. Configure CASHFREE_* env vars for real payments.",
    );
    return {
      providerOrderId,
      paymentSessionId,
      rawResponse: { stub: true, providerOrderId, paymentSessionId, amount: input.amount },
    };
  },

  parseWebhook(rawBody) {
    try {
      const payload = JSON.parse(rawBody);
      return {
        providerOrderId: payload.providerOrderId ?? payload.order_id ?? "",
        providerPaymentId: payload.providerPaymentId ?? null,
        status: payload.status ?? "success",
        amount: Number(payload.amount ?? 0),
        signature: null,
        failureReason: payload.failureReason ?? null,
        rawPayload: payload,
      };
    } catch {
      return null;
    }
  },
};
