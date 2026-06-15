import { createHmac, timingSafeEqual } from "node:crypto";
import { logger } from "../../lib/logger";
import type {
  CreateOrderInput,
  CreateOrderResult,
  PaymentProvider,
  VerifiedWebhook,
} from "./types";

// Cashfree Orders API v3 — https://docs.cashfree.com/reference/pgcreateorder
// Sandbox: https://sandbox.cashfree.com/pg/orders
// Live:    https://api.cashfree.com/pg/orders

const API_VERSION = "2023-08-01";

function baseUrl(): string {
  return process.env.CASHFREE_ENV === "production"
    ? "https://api.cashfree.com"
    : "https://sandbox.cashfree.com";
}

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} must be set to use the Cashfree provider`);
  return v;
}

export const cashfreeProvider: PaymentProvider = {
  name: "cashfree",

  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    const appId = requireEnv("CASHFREE_APP_ID");
    const secret = requireEnv("CASHFREE_SECRET_KEY");

    const body = {
      order_id: input.orderId,
      order_amount: input.amount,
      order_currency: input.currency,
      customer_details: {
        customer_id: String(input.customer.id),
        customer_name: input.customer.name,
        customer_email: input.customer.email ?? `user${input.customer.id}@autoprime.in`,
        customer_phone: input.customer.phone,
      },
      order_meta: {
        return_url: `${input.returnUrl}?order_id={order_id}`,
        notify_url: input.notifyUrl,
      },
      order_note: input.purpose,
      order_tags: input.notes,
    };

    const res = await fetch(`${baseUrl()}/pg/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": API_VERSION,
        "x-client-id": appId,
        "x-client-secret": secret,
      },
      body: JSON.stringify(body),
    });

    const json: any = await res.json();
    if (!res.ok) {
      logger.error({ status: res.status, json }, "Cashfree createOrder failed");
      throw new Error(`Cashfree error: ${json?.message ?? res.statusText}`);
    }

    return {
      providerOrderId: json.order_id ?? json.cf_order_id,
      paymentSessionId: json.payment_session_id,
      rawResponse: json,
    };
  },

  parseWebhook(rawBody, headers): VerifiedWebhook | null {
    const secret = process.env.CASHFREE_WEBHOOK_SECRET;
    if (!secret) {
      logger.error("CASHFREE_WEBHOOK_SECRET not set — refusing to process webhook");
      return null;
    }
    const timestamp = headers["x-webhook-timestamp"];
    const signature = headers["x-webhook-signature"];
    if (!timestamp || !signature) return null;

    // Cashfree signature: base64(HMAC_SHA256(timestamp + rawBody, secret))
    const computed = createHmac("sha256", secret)
      .update(timestamp + rawBody)
      .digest("base64");

    const a = Buffer.from(computed);
    const b = Buffer.from(signature);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      logger.warn("Cashfree webhook signature mismatch");
      return null;
    }

    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return null;
    }

    const data = payload?.data;
    const order = data?.order ?? {};
    const payment = data?.payment ?? {};

    const statusMap: Record<string, VerifiedWebhook["status"]> = {
      SUCCESS: "success",
      FAILED: "failed",
      PENDING: "pending",
      USER_DROPPED: "failed",
      VOID: "failed",
      REFUNDED: "refunded",
    };

    return {
      providerOrderId: order.order_id ?? "",
      providerPaymentId: payment.cf_payment_id ? String(payment.cf_payment_id) : null,
      status: statusMap[payment.payment_status] ?? "pending",
      amount: Number(order.order_amount ?? payment.payment_amount ?? 0),
      signature,
      failureReason: payment.payment_message ?? null,
      rawPayload: payload,
    };
  },
};
