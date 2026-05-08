import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, favoritesTable, carsTable } from "@workspace/db";
import { AddFavoriteBody, RemoveFavoriteParams } from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_USER_ID = 1;

function buildCarCard(car: typeof carsTable.$inferSelect, isFavorited = true) {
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

router.get("/favorites", async (_req, res): Promise<void> => {
  const favs = await db.select({ car: carsTable })
    .from(favoritesTable)
    .innerJoin(carsTable, eq(favoritesTable.carId, carsTable.id))
    .where(eq(favoritesTable.userId, MOCK_USER_ID));

  res.json(favs.map(f => buildCarCard(f.car, true)));
});

router.post("/favorites", async (req, res): Promise<void> => {
  const parsed = AddFavoriteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(favoritesTable)
    .where(and(eq(favoritesTable.userId, MOCK_USER_ID), eq(favoritesTable.carId, parsed.data.carId)))
    .limit(1);

  if (!existing[0]) {
    await db.insert(favoritesTable).values({ userId: MOCK_USER_ID, carId: parsed.data.carId });
  }

  res.status(201).json({ message: "Added to favorites" });
});

router.delete("/favorites/:carId", async (req, res): Promise<void> => {
  const params = RemoveFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(favoritesTable)
    .where(and(eq(favoritesTable.userId, MOCK_USER_ID), eq(favoritesTable.carId, params.data.carId)));

  res.json({ message: "Removed from favorites" });
});

export default router;
