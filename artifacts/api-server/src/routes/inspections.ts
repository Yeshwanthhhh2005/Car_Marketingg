import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db, inspectionsTable, carsTable } from "@workspace/db";
import {
  ListInspectionsQueryParams,
  SubmitInspectionReportBody,
  SubmitInspectionReportParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { buildCarCard } from "../lib/helpers";

const router = new Hono<{ Variables: AuthVariables }>();

router.use("/inspections", requireAuth);
router.use("/inspections/*", requireAuth);

router.get("/inspections", async (c) => {
  const parsed = ListInspectionsQueryParams.safeParse(c.req.query());
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const userId = c.get("userId");
  const userRole = c.get("userRole");

  // Inspectors see only their assigned inspections; admins see all
  const rows = await db
    .select({ inspection: inspectionsTable, car: carsTable })
    .from(inspectionsTable)
    .leftJoin(carsTable, eq(inspectionsTable.carId, carsTable.id))
    .where(userRole === "admin" ? undefined : eq(inspectionsTable.inspectorId, userId))
    .limit(50);

  return c.json(
    rows.map((r) => ({
      id: r.inspection.id,
      carId: r.inspection.carId,
      car: r.car ? buildCarCard(r.car) : undefined,
      scheduledDate: r.inspection.scheduledDate,
      scheduledTime: null,
      status: r.inspection.status,
      address: r.inspection.address,
      inspectorId: r.inspection.inspectorId,
      overallScore: r.inspection.overallScore,
      report: r.inspection.report,
    })),
  );
});

// Start or update an inspection status (inspector marks as in_progress)
router.patch("/inspections/:id", async (c) => {
  const params = SubmitInspectionReportParams.safeParse({ id: c.req.param("id") });
  if (!params.success) {
    return c.json({ error: params.error.message }, 400);
  }

  const body = await c.req.json().catch(() => ({}));
  const allowed = ["status"];
  const updates: Record<string, unknown> = {};

  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }

  const [inspection] = await db
    .update(inspectionsTable)
    .set(updates)
    .where(eq(inspectionsTable.id, params.data.id))
    .returning();

  if (!inspection) return c.json({ error: "Inspection not found" }, 404);

  return c.json({ id: inspection.id, status: inspection.status });
});

// Submit final inspection report
router.post("/inspections/:id/report", async (c) => {
  const params = SubmitInspectionReportParams.safeParse({ id: c.req.param("id") });
  if (!params.success) {
    return c.json({ error: params.error.message }, 400);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = SubmitInspectionReportBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const [inspection] = await db
    .update(inspectionsTable)
    .set({
      status: "completed",
      overallScore: parsed.data.overallScore,
      report: { ...parsed.data, inspectedAt: new Date().toISOString() } as any,
    })
    .where(eq(inspectionsTable.id, params.data.id))
    .returning();

  if (!inspection) return c.json({ error: "Inspection not found" }, 404);

  // Auto-certify the car if score >= threshold
  if (inspection.carId && parsed.data.overallScore >= 80) {
    await db
      .update(carsTable)
      .set({
        inspectionScore: parsed.data.overallScore,
        isCertified: true,
        inspectionReport: { ...parsed.data, inspectedAt: new Date().toISOString() } as any,
      })
      .where(eq(carsTable.id, inspection.carId));
  } else if (inspection.carId) {
    await db
      .update(carsTable)
      .set({ inspectionScore: parsed.data.overallScore, inspectionReport: parsed.data as any })
      .where(eq(carsTable.id, inspection.carId));
  }

  return c.json({ message: "Report submitted successfully", score: parsed.data.overallScore });
});

export default router;
