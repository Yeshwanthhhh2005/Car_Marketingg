import { Hono } from "hono";
import { eq, and, gte, lte, like, sql, desc, asc } from "drizzle-orm";
import { db, carsTable, usersTable, inspectionsTable } from "@workspace/db";
import { ListCarsQueryParams, GetCarParams, GetSimilarCarsParams } from "@workspace/api-zod";
import { buildCarCard } from "../lib/helpers";

const router = new Hono();

router.get("/cars", async (c) => {
  const parsed = ListCarsQueryParams.safeParse(c.req.query());
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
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
    case "price_asc":  orderBy = asc(carsTable.price); break;
    case "price_desc": orderBy = desc(carsTable.price); break;
    case "year_desc":  orderBy = desc(carsTable.year); break;
    case "km_asc":     orderBy = asc(carsTable.kmDriven); break;
    default:           orderBy = desc(carsTable.createdAt);
  }

  const [cars, countResult] = await Promise.all([
    db.select().from(carsTable).where(and(...conditions)).orderBy(orderBy).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(and(...conditions)),
  ]);

  const total = countResult[0]?.count ?? 0;

  return c.json({
    cars: cars.map((car) => buildCarCard(car)),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

// Static sub-paths must be registered BEFORE /:id to avoid route shadowing
router.get("/cars/featured", async (c) => {
  const cars = await db
    .select()
    .from(carsTable)
    .where(and(eq(carsTable.isFeatured, true), eq(carsTable.status, "available")))
    .orderBy(desc(carsTable.createdAt))
    .limit(8);
  return c.json(cars.map((car) => buildCarCard(car)));
});

router.get("/cars/brands", async (c) => {
  const result = await db
    .select({ brand: carsTable.brand, count: sql<number>`count(*)::int` })
    .from(carsTable)
    .where(eq(carsTable.status, "available"))
    .groupBy(carsTable.brand)
    .orderBy(desc(sql`count(*)`));

  return c.json(result.map((r) => ({ brand: r.brand, count: r.count })));
});

router.get("/cars/stats", async (c) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [totalCars, totalBrands, totalCities, certified, totalCustomers, inspectedToday, avgScore] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.status, "available")),
    db.select({ count: sql<number>`count(distinct brand)::int` }).from(carsTable),
    db.select({ count: sql<number>`count(distinct city)::int` }).from(carsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.isCertified, true)),
    db.select({ count: sql<number>`count(*)::int` }).from(usersTable),
    db.select({ count: sql<number>`count(*)::int` }).from(inspectionsTable).where(sql`created_at >= ${startOfToday.toISOString()}`),
    db.select({ avg: sql<number>`round(avg(overall_score)::numeric, 1)` }).from(inspectionsTable).where(sql`overall_score is not null`),
  ]);

  return c.json({
    totalCars: totalCars[0]?.count ?? 0,
    totalBrands: totalBrands[0]?.count ?? 0,
    totalCities: totalCities[0]?.count ?? 0,
    totalCustomers: totalCustomers[0]?.count ?? 0,
    carsInspectedToday: inspectedToday[0]?.count ?? 0,
    avgInspectionScore: avgScore[0]?.avg ?? 0,
    carsWithWarranty: certified[0]?.count ?? 0,
  });
});

router.get("/cars/trending", async (c) => {
  const cars = await db
    .select()
    .from(carsTable)
    .where(eq(carsTable.status, "available"))
    .orderBy(desc(carsTable.inspectionScore))
    .limit(6);
  return c.json(cars.map((car) => buildCarCard(car)));
});

router.get("/cars/:id/similar", async (c) => {
  const params = GetSimilarCarsParams.safeParse({ id: c.req.param("id") });
  if (!params.success) {
    return c.json({ error: params.error.message }, 400);
  }

  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, params.data.id)).limit(1);
  if (!car) {
    return c.json({ error: "Car not found" }, 404);
  }

  const similar = await db
    .select()
    .from(carsTable)
    .where(
      and(
        eq(carsTable.brand, car.brand),
        eq(carsTable.status, "available"),
        sql`id != ${params.data.id}`,
      ),
    )
    .limit(6);

  return c.json(similar.map((s) => buildCarCard(s)));
});

router.get("/cars/:id", async (c) => {
  const params = GetCarParams.safeParse({ id: c.req.param("id") });
  if (!params.success) {
    return c.json({ error: "Invalid car ID" }, 400);
  }

  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, params.data.id));
  if (!car) {
    return c.json({ error: "Car not found" }, 404);
  }

  return c.json({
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
