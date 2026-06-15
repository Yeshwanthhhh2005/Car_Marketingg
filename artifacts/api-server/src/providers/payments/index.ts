import { logger } from "../../lib/logger";
import { cashfreeProvider } from "./cashfree";
import { stubPaymentProvider } from "./stub";
import type { PaymentProvider } from "./types";

export type { PaymentProvider, CreateOrderInput, CreateOrderResult, VerifiedWebhook, PaymentPurpose } from "./types";

let cached: PaymentProvider | null = null;

export function getPaymentProvider(): PaymentProvider {
  if (cached) return cached;
  // Auto-select based on env. If Cashfree creds exist, use it. Otherwise stub.
  if (process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY) {
    cached = cashfreeProvider;
    logger.info({ provider: "cashfree", env: process.env.CASHFREE_ENV ?? "sandbox" }, "Payment provider selected");
  } else {
    cached = stubPaymentProvider;
    logger.warn("CASHFREE_APP_ID not set — using stub payment provider. No real charges will occur.");
  }
  return cached;
}
