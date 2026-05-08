import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, favoritesTable, testDrivesTable, carsTable, sellListingsTable } from "@workspace/db";

const router: IRouter = Router();

const MOCK_USER_ID = 1;

router.get("/dashboard/buyer-summary", async (_req, res): Promise<void> => {
  const [savedCars, testDrives] = await Promise.all([
    db.select().from(favoritesTable).where(eq(favoritesTable.userId, MOCK_USER_ID)),
    db.select({ td: testDrivesTable, car: carsTable })
      .from(testDrivesTable)
      .leftJoin(carsTable, eq(testDrivesTable.carId, carsTable.id))
      .where(eq(testDrivesTable.userId, MOCK_USER_ID))
      .limit(3),
  ]);

  const recentFavs = await db.select({ car: carsTable })
    .from(favoritesTable)
    .innerJoin(carsTable, eq(favoritesTable.carId, carsTable.id))
    .where(eq(favoritesTable.userId, MOCK_USER_ID))
    .limit(3);

  res.json({
    savedCarsCount: savedCars.length,
    activeOrdersCount: 1,
    testDrivesCount: testDrives.length,
    recentlyViewedCount: 5,
    recentTestDrives: testDrives.map(r => ({
      id: r.td.id,
      carId: r.td.carId,
      car: r.car ? { id: r.car.id, title: r.car.title, brand: r.car.brand, model: r.car.model, year: r.car.year, price: r.car.price, kmDriven: r.car.kmDriven, fuelType: r.car.fuelType, transmission: r.car.transmission, bodyType: r.car.bodyType, city: r.car.city, images: r.car.images ?? [], inspectionScore: r.car.inspectionScore ?? 0, isCertified: r.car.isCertified, emiStartsAt: r.car.emiStartsAt ?? 0, ownership: r.car.ownership, status: r.car.status, isFavorited: false } : undefined,
      scheduledDate: r.td.scheduledDate,
      scheduledTime: r.td.scheduledTime,
      status: r.td.status,
      address: r.td.address,
    })),
    recentFavorites: recentFavs.map(f => ({
      id: f.car.id, title: f.car.title, brand: f.car.brand, model: f.car.model, year: f.car.year, price: f.car.price, kmDriven: f.car.kmDriven, fuelType: f.car.fuelType, transmission: f.car.transmission, bodyType: f.car.bodyType, city: f.car.city, images: f.car.images ?? [], inspectionScore: f.car.inspectionScore ?? 0, isCertified: f.car.isCertified, emiStartsAt: f.car.emiStartsAt ?? 0, ownership: f.car.ownership, status: f.car.status, isFavorited: true,
    })),
  });
});

router.get("/dashboard/seller-summary", async (_req, res): Promise<void> => {
  const listings = await db.select().from(sellListingsTable)
    .where(eq(sellListingsTable.userId, MOCK_USER_ID))
    .limit(5);

  res.json({
    listedCarsCount: listings.length,
    pendingOffersCount: listings.filter(l => l.status === "offer_made").length,
    totalEarnings: listings.filter(l => l.status === "completed").reduce((s, l) => s + (l.offeredPrice ?? 0), 0),
    activeListings: listings.map(l => ({
      id: l.id,
      carId: l.carId,
      status: l.status,
      askingPrice: l.askingPrice,
      offeredPrice: l.offeredPrice,
      inspectionDate: l.inspectionDate,
      pickupDate: l.pickupDate,
      createdAt: l.createdAt?.toISOString(),
    })),
  });
});

export default router;
