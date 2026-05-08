import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, sellListingsTable } from "@workspace/db";
import { ValuateCarBody, CreateSellListingBody } from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_USER_ID = 1;

function buildSellListing(listing: typeof sellListingsTable.$inferSelect) {
  return {
    id: listing.id,
    carId: listing.carId,
    status: listing.status,
    askingPrice: listing.askingPrice,
    offeredPrice: listing.offeredPrice,
    inspectionDate: listing.inspectionDate,
    pickupDate: listing.pickupDate,
    createdAt: listing.createdAt?.toISOString(),
    car: {
      id: listing.carId ?? 0,
      title: `${listing.year} ${listing.brand} ${listing.model}`,
      brand: listing.brand,
      model: listing.model,
      year: listing.year,
      price: listing.askingPrice,
      kmDriven: listing.kmDriven,
      fuelType: listing.fuelType,
      transmission: listing.transmission,
      bodyType: "sedan",
      city: listing.city,
      images: listing.images ?? [],
      inspectionScore: 0,
      isCertified: false,
      emiStartsAt: 0,
      ownership: 1,
      status: listing.status,
      isFavorited: false,
    },
  };
}

router.post("/sell/valuate", async (req, res): Promise<void> => {
  const parsed = ValuateCarBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { year, kmDriven, fuelType } = parsed.data;
  const currentYear = new Date().getFullYear();
  const age = currentYear - year;
  const basePrice = 800000;
  const ageFactor = Math.max(0.3, 1 - age * 0.08);
  const kmFactor = Math.max(0.4, 1 - (kmDriven / 200000) * 0.5);
  const fuelFactor = fuelType === "electric" ? 1.2 : fuelType === "diesel" ? 1.05 : 1.0;
  const estimated = Math.round(basePrice * ageFactor * kmFactor * fuelFactor);

  res.json({
    estimatedMin: Math.round(estimated * 0.9),
    estimatedMax: Math.round(estimated * 1.1),
    estimatedValue: estimated,
    confidence: 0.87,
    factors: [
      `${age} year old vehicle`,
      `${kmDriven.toLocaleString()} km driven`,
      `${fuelType} fuel type`,
      "Good market demand",
    ],
    marketTrend: age < 3 ? "rising" : age < 6 ? "stable" : "falling",
  });
});

router.post("/sell/listings", async (req, res): Promise<void> => {
  const parsed = CreateSellListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [listing] = await db.insert(sellListingsTable).values({
    userId: MOCK_USER_ID,
    brand: parsed.data.brand,
    model: parsed.data.model,
    year: parsed.data.year,
    kmDriven: parsed.data.kmDriven,
    fuelType: parsed.data.fuelType,
    transmission: parsed.data.transmission,
    city: parsed.data.city,
    askingPrice: parsed.data.askingPrice,
    description: parsed.data.description ?? null,
    images: parsed.data.images ?? [],
    registrationNumber: parsed.data.registrationNumber ?? null,
    preferredPickupDate: parsed.data.preferredPickupDate ?? null,
    status: "valuation_pending",
  }).returning();

  res.status(201).json(buildSellListing(listing));
});

router.get("/sell/listings", async (_req, res): Promise<void> => {
  const listings = await db.select().from(sellListingsTable)
    .where(eq(sellListingsTable.userId, MOCK_USER_ID))
    .orderBy(sellListingsTable.createdAt);

  res.json(listings.map(buildSellListing));
});

export default router;
