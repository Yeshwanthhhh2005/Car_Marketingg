import { Router, type IRouter } from "express";
import { eq, and, gte, lte, like, sql, desc, asc } from "drizzle-orm";
import { db, carsTable, favoritesTable } from "@workspace/db";
import {
  ListCarsQueryParams,
  GetCarParams,
  GetSimilarCarsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function buildCarCard(car: typeof carsTable.$inferSelect, isFavorited = false) {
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
    isFavorited,
    createdAt: car.createdAt?.toISOString(),
  };
}

router.get("/cars", async (req, res): Promise<void> => {
  const parsed = ListCarsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const q = parsed.data;
  const page = q.page ?? 1;
  const limit = q.limit ?? 12;
  const offset = (page - 1) * limit;

  const conditions = [eq(carsTable.status, "available")];

  if (q.brand) conditions.push(eq(carsTable.brand, q.brand));
  if (q.model) conditions.push(like(carsTable.model, `%${q.model}%`));
  if (q.minPrice !== undefined) conditions.push(gte(carsTable.price, q.minPrice));
  if (q.maxPrice !== undefined) conditions.push(lte(carsTable.price, q.maxPrice));
  if (q.fuelType) conditions.push(eq(carsTable.fuelType, q.fuelType));
  if (q.transmission) conditions.push(eq(carsTable.transmission, q.transmission));
  if (q.bodyType) conditions.push(eq(carsTable.bodyType, q.bodyType));
  if (q.minYear !== undefined) conditions.push(gte(carsTable.year, q.minYear));
  if (q.maxYear !== undefined) conditions.push(lte(carsTable.year, q.maxYear));
  if (q.maxKmDriven !== undefined) conditions.push(lte(carsTable.kmDriven, q.maxKmDriven));
  if (q.city) conditions.push(eq(carsTable.city, q.city));
  if (q.ownership !== undefined) conditions.push(eq(carsTable.ownership, q.ownership));

  let orderBy;
  switch (q.sortBy) {
    case "price_asc": orderBy = asc(carsTable.price); break;
    case "price_desc": orderBy = desc(carsTable.price); break;
    case "year_desc": orderBy = desc(carsTable.year); break;
    case "km_asc": orderBy = asc(carsTable.kmDriven); break;
    default: orderBy = desc(carsTable.createdAt);
  }

  const [cars, countResult] = await Promise.all([
    db.select().from(carsTable).where(and(...conditions)).orderBy(orderBy).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(and(...conditions)),
  ]);

  const total = countResult[0]?.count ?? 0;

  res.json({
    cars: cars.map(c => buildCarCard(c)),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/cars/featured", async (_req, res): Promise<void> => {
  const cars = await db.select().from(carsTable)
    .where(and(eq(carsTable.isFeatured, true), eq(carsTable.status, "available")))
    .orderBy(desc(carsTable.createdAt))
    .limit(8);
  res.json(cars.map(c => buildCarCard(c)));
});

router.get("/cars/brands", async (_req, res): Promise<void> => {
  const result = await db
    .select({ brand: carsTable.brand, count: sql<number>`count(*)::int` })
    .from(carsTable)
    .where(eq(carsTable.status, "available"))
    .groupBy(carsTable.brand)
    .orderBy(desc(sql`count(*)`));

  res.json(result.map(r => ({ brand: r.brand, count: r.count })));
});

router.get("/cars/stats", async (_req, res): Promise<void> => {
  const [totalCars, totalBrands, totalCities, certified] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.status, "available")),
    db.select({ count: sql<number>`count(distinct brand)::int` }).from(carsTable),
    db.select({ count: sql<number>`count(distinct city)::int` }).from(carsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.isCertified, true)),
  ]);

  res.json({
    totalCars: totalCars[0]?.count ?? 0,
    totalBrands: totalBrands[0]?.count ?? 0,
    totalCities: totalCities[0]?.count ?? 0,
    totalCustomers: 18500,
    carsInspectedToday: 23,
    avgInspectionScore: 87.4,
    carsWithWarranty: certified[0]?.count ?? 0,
  });
});

router.get("/cars/trending", async (_req, res): Promise<void> => {
  const cars = await db.select().from(carsTable)
    .where(eq(carsTable.status, "available"))
    .orderBy(desc(carsTable.inspectionScore))
    .limit(6);
  res.json(cars.map(c => buildCarCard(c)));
});

router.get("/cars/:id/similar", async (req, res): Promise<void> => {
  const params = GetSimilarCarsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const car = await db.select().from(carsTable).where(eq(carsTable.id, params.data.id)).limit(1);
  if (!car[0]) {
    res.status(404).json({ error: "Car not found" });
    return;
  }

  const similar = await db.select().from(carsTable)
    .where(and(
      eq(carsTable.brand, car[0].brand),
      eq(carsTable.status, "available"),
      sql`id != ${params.data.id}`
    ))
    .limit(6);

  res.json(similar.map(c => buildCarCard(c)));
});

router.get("/cars/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid car ID" });
    return;
  }

  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, id));
  if (!car) {
    res.status(404).json({ error: "Car not found" });
    return;
  }

  res.json({
    ...buildCarCard(car),
    description: car.description,
    color: car.color,
    engineCC: car.engineCC,
    maxPower: car.maxPower,
    maxTorque: car.maxTorque,
    mileage: car.mileage,
    seatingCapacity: car.seatingCapacity,
    registrationYear: car.registrationYear,
    insuranceValid: car.insuranceValid,
    insuranceExpiry: car.insuranceExpiry,
    previousOwners: car.previousOwners,
    features: car.features ?? [],
    inspectionReport: car.inspectionReport ?? null,
    ownershipHistory: car.ownershipHistory ?? [],
  });
});

export default router;
