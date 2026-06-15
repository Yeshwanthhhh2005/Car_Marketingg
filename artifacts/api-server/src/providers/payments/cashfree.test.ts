import { describe, it, expect, beforeAll } from "vitest";
import { createHmac } from "node:crypto";
import { cashfreeProvider } from "./cashfree";

const SECRET = "test-webhook-secret";

beforeAll(() => {
  process.env.CASHFREE_WEBHOOK_SECRET = SECRET;
});

describe("cashfree.parseWebhook", () => {
  function signed(body: string, ts = "1700000000") {
    return createHmac("sha256", SECRET).update(ts + body).digest("base64");
  }

  it("rejects when signature header missing", () => {
    expect(cashfreeProvider.parseWebhook("{}", {})).toBeNull();
  });

  it("rejects when signature is wrong", () => {
    const body = JSON.stringify({ data: { order: { order_id: "abc" }, payment: {} } });
    const headers = {
      "x-webhook-timestamp": "1700000000",
      "x-webhook-signature": "deadbeef",
    };
    expect(cashfreeProvider.parseWebhook(body, headers)).toBeNull();
  });

  it("accepts a correctly signed success webhook", () => {
    const body = JSON.stringify({
      data: {
        order: { order_id: "ap_42_xyz", order_amount: 1000 },
        payment: { cf_payment_id: 9999, payment_status: "SUCCESS" },
      },
    });
    const headers = {
      "x-webhook-timestamp": "1700000000",
      "x-webhook-signature": signed(body),
    };
    const ev = cashfreeProvider.parseWebhook(body, headers);
    expect(ev).not.toBeNull();
    expect(ev!.providerOrderId).toBe("ap_42_xyz");
    expect(ev!.status).toBe("success");
    expect(ev!.amount).toBe(1000);
    expect(ev!.providerPaymentId).toBe("9999");
  });

  it("maps FAILED to failed", () => {
    const body = JSON.stringify({
      data: {
        order: { order_id: "ap_43", order_amount: 500 },
        payment: { cf_payment_id: 1000, payment_status: "FAILED", payment_message: "Insufficient funds" },
      },
    });
    const ev = cashfreeProvider.parseWebhook(body, {
      "x-webhook-timestamp": "1700000000",
      "x-webhook-signature": signed(body),
    });
    expect(ev!.status).toBe("failed");
    expect(ev!.failureReason).toBe("Insufficient funds");
  });
});
