import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db, testDrivesTable, carsTable } from "@workspace/db";
import { BookTestDriveBody } from "@workspace/api-zod";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { buildCarCard } from "../lib/helpers";

const router = new Hono<{ Variables: AuthVariables }>();

router.use("/testdrives", requireAuth);
router.use("/testdrives/*", requireAuth);

router.post("/testdrives", async (c) => {
  const userId = c.get("userId");
  const body = await c.req.json().catch(() => null);
  const parsed = BookTestDriveBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const [td] = await db
    .insert(testDrivesTable)
    .values({
      userId,
      carId: parsed.data.carId,
      scheduledDate: parsed.data.scheduledDate,
      scheduledTime: parsed.data.scheduledTime,
      address: parsed.data.address,
      notes: parsed.data.notes ?? null,
      status: "pending",
    })
    .returning();

  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, td.carId));

  return c.json(
    {
      id: td.id,
      carId: td.carId,
      car: car ? buildCarCard(car) : undefined,
      scheduledDate: td.scheduledDate,
      scheduledTime: td.scheduledTime,
      status: td.status,
      address: td.address,
      notes: td.notes,
      createdAt: td.createdAt?.toISOString(),
    },
    201,
  );
});

router.get("/testdrives", async (c) => {
  const userId = c.get("userId");

  const tds = await db
    .select({ td: testDrivesTable, car: carsTable })
    .from(testDrivesTable)
    .leftJoin(carsTable, eq(testDrivesTable.carId, carsTable.id))
    .where(eq(testDrivesTable.userId, userId))
    .orderBy(testDrivesTable.createdAt);

  return c.json(
    tds.map((r) => ({
      id: r.td.id,
      carId: r.td.carId,
      car: r.car ? buildCarCard(r.car) : undefined,
      scheduledDate: r.td.scheduledDate,
      scheduledTime: r.td.scheduledTime,
      status: r.td.status,
      address: r.td.address,
      notes: r.td.notes,
      createdAt: r.td.createdAt?.toISOString(),
    })),
  );
});

export default router;
