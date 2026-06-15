import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod/v4";
import { db, vehicleLookupsTable } from "@workspace/db";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { getVahanProvider } from "../providers/vahan";
import { logger } from "../lib/logger";

const router = new Hono<{ Variables: AuthVariables }>();

// Cache TTL — RC data rarely changes, e-challan does. Tuned conservatively
// so we don't burn vendor credits on the same plate twice in a day.
const RC_TTL_HOURS = 24 * 7;
const ECHALLAN_TTL_HOURS = 6;

const RegSchema = z.object({
  registrationNumber: z
    .string()
    .min(6)
    .max(15)
    .transform((v) => v.replace(/\s/g, "").toUpperCase()),
});

async function readCache(reg: string, type: "rc" | "echallan", ttlHours: number) {
  const [row] = await db
    .select()
    .from(vehicleLookupsTable)
    .where(
      and(eq(vehicleLookupsTable.registrationNumber, reg), eq(vehicleLookupsTable.lookupType, type)),
    )
    .orderBy(desc(vehicleLookupsTable.fetchedAt))
    .limit(1);
  if (!row) return null;
  const ageMs = Date.now() - new Date(row.fetchedAt).getTime();
  if (ageMs > ttlHours * 3600 * 1000) return null;
  return row;
}

async function writeCache(
  reg: string,
  type: "rc" | "echallan",
  provider: string,
  data: unknown,
  userId: number,
) {
  await db.insert(vehicleLookupsTable).values({
    registrationNumber: reg,
    lookupType: type,
    provider,
    data: data as any,
    requestedBy: userId,
  });
}

router.post("/vahan/rc-lookup", requireAuth, async (c) => {
  const userId = c.get("userId");
  const parsed = RegSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);
  const reg = parsed.data.registrationNumber;

  const cached = await readCache(reg, "rc", RC_TTL_HOURS);
  if (cached) {
    return c.json({ cached: true, data: cached.data, fetchedAt: cached.fetchedAt });
  }

  const provider = getVahanProvider();
  try {
    const result = await provider.lookupRc(reg);
    await writeCache(reg, "rc", provider.name, result, userId);
    return c.json({ cached: false, data: result, fetchedAt: new Date().toISOString() });
  } catch (err) {
    logger.error({ err, reg }, "RC lookup failed");
    return c.json({ error: (err as Error).message }, 502);
  }
});

router.post("/vahan/echallan", requireAuth, async (c) => {
  const userId = c.get("userId");
  const parsed = RegSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);
  const reg = parsed.data.registrationNumber;

  const cached = await readCache(reg, "echallan", ECHALLAN_TTL_HOURS);
  if (cached) {
    return c.json({ cached: true, data: cached.data, fetchedAt: cached.fetchedAt });
  }

  const provider = getVahanProvider();
  try {
    const result = await provider.lookupEChallan(reg);
    await writeCache(reg, "echallan", provider.name, result, userId);
    return c.json({ cached: false, data: result, fetchedAt: new Date().toISOString() });
  } catch (err) {
    logger.error({ err, reg }, "e-Challan lookup failed");
    return c.json({ error: (err as Error).message }, 502);
  }
});

export default router;
