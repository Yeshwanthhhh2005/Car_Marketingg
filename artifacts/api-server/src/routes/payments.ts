import { Hono } from "hono";
import { eq, desc, and } from "drizzle-orm";
import { z } from "zod/v4";
import { db, paymentsTable, usersTable, carsTable } from "@workspace/db";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { getPaymentProvider, type PaymentPurpose } from "../providers/payments";
import { logger } from "../lib/logger";

const router = new Hono<{ Variables: AuthVariables }>();

const CreateOrderBody = z.object({
  amount: z.number().positive(),
  purpose: z.enum(["token_booking", "full_payment", "inspection_fee", "financing_processing"]),
  carId: z.number().int().optional(),
  testDriveId: z.number().int().optional(),
  sellListingId: z.number().int().optional(),
  returnUrl: z.string().url(),
});

router.post("/payments/create-order", requireAuth, async (c) => {
  const userId = c.get("userId");
  const parsed = CreateOrderBody.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) return c.json({ error: "User not found" }, 404);
  if (!user.phone) return c.json({ error: "Phone number required to make payment" }, 400);

  // Optional: validate the car exists if carId given
  if (parsed.data.carId) {
    const [car] = await db.select().from(carsTable).where(eq(carsTable.id, parsed.data.carId)).limit(1);
    if (!car) return c.json({ error: "Car not found" }, 404);
  }

  const [paymentRow] = await db
    .insert(paymentsTable)
    .values({
      userId,
      purpose: parsed.data.purpose,
      carId: parsed.data.carId ?? null,
      testDriveId: parsed.data.testDriveId ?? null,
      sellListingId: parsed.data.sellListingId ?? null,
      amount: parsed.data.amount,
      currency: "INR",
      status: "created",
      provider: getPaymentProvider().name,
    })
    .returning();

  const provider = getPaymentProvider();
  const orderId = `ap_${paymentRow.id}_${Date.now().toString(36)}`;
  try {
    const result = await provider.createOrder({
      orderId,
      amount: parsed.data.amount,
      currency: "INR",
      customer: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      purpose: parsed.data.purpose as PaymentPurpose,
      returnUrl: parsed.data.returnUrl,
      notifyUrl: `${process.env.PUBLIC_API_URL ?? ""}/api/payments/webhook`,
    });

    await db
      .update(paymentsTable)
      .set({
        providerOrderId: result.providerOrderId,
        paymentSessionId: result.paymentSessionId,
        status: "pending",
        metadata: result.rawResponse as any,
      })
      .where(eq(paymentsTable.id, paymentRow.id));

    return c.json({
      paymentId: paymentRow.id,
      providerOrderId: result.providerOrderId,
      paymentSessionId: result.paymentSessionId,
      provider: provider.name,
      amount: parsed.data.amount,
    });
  } catch (err) {
    logger.error({ err }, "Payment order creation failed");
    await db
      .update(paymentsTable)
      .set({ status: "failed", failureReason: (err as Error).message })
      .where(eq(paymentsTable.id, paymentRow.id));
    return c.json({ error: "Payment provider error", details: (err as Error).message }, 502);
  }
});

router.get("/payments/:id", requireAuth, async (c) => {
  const userId = c.get("userId");
  const id = Number(c.req.param("id"));
  if (Number.isNaN(id)) return c.json({ error: "Invalid id" }, 400);

  const [row] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, id)).limit(1);
  if (!row) return c.json({ error: "Not found" }, 404);
  if (row.userId !== userId) return c.json({ error: "Forbidden" }, 403);
  return c.json(row);
});

router.get("/payments", requireAuth, async (c) => {
  const userId = c.get("userId");
  const rows = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.userId, userId))
    .orderBy(desc(paymentsTable.createdAt));
  return c.json(rows);
});

// Webhook — public, signature-verified. Never requires auth middleware.
router.post("/payments/webhook", async (c) => {
  const provider = getPaymentProvider();
  const rawBody = await c.req.text();
  const headers: Record<string, string> = {};
  c.req.raw.headers.forEach((v, k) => {
    headers[k.toLowerCase()] = v;
  });

  const event = provider.parseWebhook(rawBody, headers);
  if (!event) {
    logger.warn({ provider: provider.name }, "Webhook rejected (signature/parse failure)");
    return c.json({ error: "Invalid signature" }, 400);
  }

  const [existing] = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.providerOrderId, event.providerOrderId))
    .limit(1);

  if (!existing) {
    logger.warn({ providerOrderId: event.providerOrderId }, "Webhook for unknown order");
    return c.json({ ok: true }); // ack so the provider stops retrying
  }

  // Idempotency: if already terminal, don't downgrade
  if (["success", "refunded"].includes(existing.status) && event.status === "pending") {
    return c.json({ ok: true });
  }

  await db
    .update(paymentsTable)
    .set({
      status: event.status,
      providerPaymentId: event.providerPaymentId,
      providerSignature: event.signature,
      failureReason: event.failureReason,
      metadata: event.rawPayload as any,
    })
    .where(eq(paymentsTable.id, existing.id));

  logger.info(
    { paymentId: existing.id, providerOrderId: event.providerOrderId, status: event.status },
    "Payment status updated via webhook",
  );

  return c.json({ ok: true });
});

export default router;
