import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, inspectionsTable, carsTable } from "@workspace/db";
import { ListInspectionsQueryParams, SubmitInspectionReportBody, SubmitInspectionReportParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/inspections", async (req, res): Promise<void> => {
  const parsed = ListInspectionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const inspections = await db.select({ inspection: inspectionsTable, car: carsTable })
    .from(inspectionsTable)
    .leftJoin(carsTable, eq(inspectionsTable.carId, carsTable.id))
    .limit(20);

  res.json(inspections.map(r => ({
    id: r.inspection.id,
    carId: r.inspection.carId,
    car: r.car ? { id: r.car.id, title: r.car.title, brand: r.car.brand, model: r.car.model, year: r.car.year, price: r.car.price, kmDriven: r.car.kmDriven, fuelType: r.car.fuelType, transmission: r.car.transmission, bodyType: r.car.bodyType, city: r.car.city, images: r.car.images ?? [], inspectionScore: r.car.inspectionScore ?? 0, isCertified: r.car.isCertified, emiStartsAt: r.car.emiStartsAt ?? 0, ownership: r.car.ownership, status: r.car.status, isFavorited: false } : undefined,
    scheduledDate: r.inspection.scheduledDate,
    status: r.inspection.status,
    address: r.inspection.address,
    inspectorId: r.inspection.inspectorId,
    report: r.inspection.report,
  })));
});

router.post("/inspections/:id/report", async (req, res): Promise<void> => {
  const params = SubmitInspectionReportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SubmitInspectionReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db.update(inspectionsTable)
    .set({ status: "completed", overallScore: parsed.data.overallScore, report: parsed.data as any })
    .where(eq(inspectionsTable.id, params.data.id));

  res.json({ message: "Report submitted successfully" });
});

export default router;
