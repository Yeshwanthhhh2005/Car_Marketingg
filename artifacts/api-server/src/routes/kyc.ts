import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";
import { db, kycProfilesTable } from "@workspace/db";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { getKycProvider } from "../providers/kyc";
import { logger } from "../lib/logger";

const router = new Hono<{ Variables: AuthVariables }>();

async function ensureProfile(userId: number) {
  const [existing] = await db
    .select()
    .from(kycProfilesTable)
    .where(eq(kycProfilesTable.userId, userId))
    .limit(1);
  if (existing) return existing;
  const [created] = await db
    .insert(kycProfilesTable)
    .values({ userId, provider: getKycProvider().name })
    .returning();
  return created;
}

router.get("/kyc/me", requireAuth, async (c) => {
  const userId = c.get("userId");
  const profile = await ensureProfile(userId);
  return c.json({
    panStatus: profile.panStatus,
    panNumber: profile.panNumber ? `XXXXX${profile.panNumber.slice(-4)}` : null,
    panName: profile.panName,
    aadhaarStatus: profile.aadhaarStatus,
    aadhaarLast4: profile.aadhaarLast4,
    aadhaarName: profile.aadhaarName,
    dlStatus: profile.dlStatus,
    dlNumber: profile.dlNumber ? `XXXX${profile.dlNumber.slice(-4)}` : null,
    verifiedAt: profile.verifiedAt?.toISOString() ?? null,
    provider: profile.provider,
  });
});

router.post("/kyc/pan/verify", requireAuth, async (c) => {
  const userId = c.get("userId");
  const parsed = z.object({ pan: z.string().min(10).max(10) }).safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);

  const provider = getKycProvider();
  try {
    const result = await provider.verifyPan(parsed.data.pan);
    await ensureProfile(userId);
    await db
      .update(kycProfilesTable)
      .set({
        panStatus: result.verified ? "verified" : "rejected",
        panNumber: result.pan,
        panName: result.name,
        provider: provider.name,
        providerData: result.raw as any,
        verifiedAt: result.verified ? new Date() : null,
      })
      .where(eq(kycProfilesTable.userId, userId));
    return c.json({ verified: result.verified, name: result.name, panType: result.panType });
  } catch (err) {
    logger.error({ err }, "PAN verify failed");
    return c.json({ error: (err as Error).message }, 502);
  }
});

router.post("/kyc/aadhaar/init", requireAuth, async (c) => {
  const parsed = z.object({ aadhaar: z.string().min(12).max(14) }).safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);
  try {
    const result = await getKycProvider().initAadhaarOtp(parsed.data.aadhaar.replace(/\s/g, ""));
    return c.json({ referenceId: result.referenceId });
  } catch (err) {
    return c.json({ error: (err as Error).message }, 502);
  }
});

router.post("/kyc/aadhaar/verify", requireAuth, async (c) => {
  const userId = c.get("userId");
  const parsed = z
    .object({ referenceId: z.string().min(1), otp: z.string().min(4).max(8) })
    .safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);

  const provider = getKycProvider();
  try {
    const result = await provider.verifyAadhaarOtp(parsed.data.referenceId, parsed.data.otp);
    await ensureProfile(userId);
    await db
      .update(kycProfilesTable)
      .set({
        aadhaarStatus: result.verified ? "verified" : "rejected",
        aadhaarLast4: result.aadhaarLast4,
        aadhaarName: result.name,
        provider: provider.name,
        providerData: result.raw as any,
        verifiedAt: result.verified ? new Date() : null,
      })
      .where(eq(kycProfilesTable.userId, userId));
    return c.json({ verified: result.verified, name: result.name });
  } catch (err) {
    return c.json({ error: (err as Error).message }, 502);
  }
});

router.post("/kyc/dl/verify", requireAuth, async (c) => {
  const userId = c.get("userId");
  const parsed = z
    .object({ dlNumber: z.string().min(8), dob: z.string().min(8) })
    .safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);

  const provider = getKycProvider();
  try {
    const result = await provider.verifyDl(parsed.data.dlNumber, parsed.data.dob);
    await ensureProfile(userId);
    await db
      .update(kycProfilesTable)
      .set({
        dlStatus: result.verified ? "verified" : "rejected",
        dlNumber: result.dlNumber,
        provider: provider.name,
        providerData: result.raw as any,
      })
      .where(eq(kycProfilesTable.userId, userId));
    return c.json({ verified: result.verified, name: result.name, expiry: result.expiry });
  } catch (err) {
    return c.json({ error: (err as Error).message }, 502);
  }
});

export default router;
