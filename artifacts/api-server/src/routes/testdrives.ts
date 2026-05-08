import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, testDrivesTable, carsTable } from "@workspace/db";
import { BookTestDriveBody } from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_USER_ID = 1;

function buildCarCard(car: typeof carsTable.$inferSelect) {
  return {
    id: car.id,
    title: car.title,
    brand: car.brand,
    model: car.model,
    year: car.year,
    price: car.price,
    kmDriven: car.kmDriven,
    fuelType: car.fuelType,
    transmission: car.transmission,
    bodyType: car.bodyType,
    city: car.city,
    images: car.images ?? [],
    inspectionScore: car.inspectionScore ?? 0,
    isCertified: car.isCertified,
    emiStartsAt: car.emiStartsAt ?? 0,
    ownership: car.ownership,
    status: car.status,
    isFavorited: false,
    createdAt: car.createdAt?.toISOString(),
  };
}

router.post("/testdrives", async (req, res): Promise<void> => {
  const parsed = BookTestDriveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [td] = await db.insert(testDrivesTable).values({
    userId: MOCK_USER_ID,
    carId: parsed.data.carId,
    scheduledDate: parsed.data.scheduledDate,
    scheduledTime: parsed.data.scheduledTime,
    address: parsed.data.address,
    notes: parsed.data.notes ?? null,
    status: "pending",
  }).returning();

  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, td.carId));

  res.status(201).json({
    id: td.id,
    carId: td.carId,
    car: car ? buildCarCard(car) : undefined,
    scheduledDate: td.scheduledDate,
    scheduledTime: td.scheduledTime,
    status: td.status,
    address: td.address,
    notes: td.notes,
    createdAt: td.createdAt?.toISOString(),
  });
});

router.get("/testdrives", async (_req, res): Promise<void> => {
  const tds = await db.select({ td: testDrivesTable, car: carsTable })
    .from(testDrivesTable)
    .leftJoin(carsTable, eq(testDrivesTable.carId, carsTable.id))
    .where(eq(testDrivesTable.userId, MOCK_USER_ID))
    .orderBy(testDrivesTable.createdAt);

  res.json(tds.map(r => ({
    id: r.td.id,
    carId: r.td.carId,
    car: r.car ? buildCarCard(r.car) : undefined,
    scheduledDate: r.td.scheduledDate,
    scheduledTime: r.td.scheduledTime,
    status: r.td.status,
    address: r.td.address,
    notes: r.td.notes,
    createdAt: r.td.createdAt?.toISOString(),
  })));
});

export default router;
