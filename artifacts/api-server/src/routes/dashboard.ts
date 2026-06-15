import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db, favoritesTable, testDrivesTable, carsTable, sellListingsTable } from "@workspace/db";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { buildCarCard } from "../lib/helpers";

const router = new Hono<{ Variables: AuthVariables }>();

router.use("/dashboard/*", requireAuth);

router.get("/dashboard/buyer-summary", async (c) => {
  const userId = c.get("userId");

  const [savedCars, testDrives, recentFavs] = await Promise.all([
    db.select().from(favoritesTable).where(eq(favoritesTable.userId, userId)),
    db
      .select({ td: testDrivesTable, car: carsTable })
      .from(testDrivesTable)
      .leftJoin(carsTable, eq(testDrivesTable.carId, carsTable.id))
      .where(eq(testDrivesTable.userId, userId))
      .limit(3),
    db
      .select({ car: carsTable })
      .from(favoritesTable)
      .innerJoin(carsTable, eq(favoritesTable.carId, carsTable.id))
      .where(eq(favoritesTable.userId, userId))
      .limit(3),
  ]);

  return c.json({
    savedCarsCount: savedCars.length,
    activeOrdersCount: 1,
    testDrivesCount: testDrives.length,
    recentlyViewedCount: 5,
    recentTestDrives: testDrives.map((r) => ({
      id: r.td.id,
      carId: r.td.carId,
      car: r.car ? buildCarCard(r.car) : undefined,
      scheduledDate: r.td.scheduledDate,
      scheduledTime: r.td.scheduledTime,
      status: r.td.status,
      address: r.td.address,
    })),
    recentFavorites: recentFavs.map((f) => buildCarCard(f.car, true)),
  });
});

router.get("/dashboard/seller-summary", async (c) => {
  const userId = c.get("userId");

  const listings = await db
    .select()
    .from(sellListingsTable)
    .where(eq(sellListingsTable.userId, userId))
    .limit(5);

  return c.json({
    listedCarsCount: listings.length,
    pendingOffersCount: listings.filter((l) => l.status === "offer_made").length,
    totalEarnings: listings
      .filter((l) => l.status === "completed")
      .reduce((s, l) => s + (l.offeredPrice ?? 0), 0),
    activeListings: listings.map((l) => ({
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
