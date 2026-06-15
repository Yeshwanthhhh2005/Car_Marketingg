import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db, sellListingsTable } from "@workspace/db";
import { ValuateCarBody, CreateSellListingBody } from "@workspace/api-zod";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { getValuationEngine } from "../providers/valuation";

const router = new Hono<{ Variables: AuthVariables }>();

router.post("/sell/valuate", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ValuateCarBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const result = await getValuationEngine().valuate({
    brand: parsed.data.brand,
    model: parsed.data.model,
    year: parsed.data.year,
    kmDriven: parsed.data.kmDriven,
    fuelType: parsed.data.fuelType,
    transmission: parsed.data.transmission,
    city: parsed.data.city,
  });

  return c.json(result);
});

router.use("/sell/listings*", requireAuth);

router.post("/sell/listings", async (c) => {
  const userId = c.get("userId");
  const body = await c.req.json().catch(() => null);
  const parsed = CreateSellListingBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const [listing] = await db
    .insert(sellListingsTable)
    .values({
      userId,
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
    })
    .returning();

  return c.json(buildListing(listing), 201);
});

router.get("/sell/listings", async (c) => {
  const userId = c.get("userId");

  const listings = await db
    .select()
    .from(sellListingsTable)
    .where(eq(sellListingsTable.userId, userId))
    .orderBy(sellListingsTable.createdAt);

  return c.json(listings.map(buildListing));
});

function buildListing(listing: typeof sellListingsTable.$inferSelect) {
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

export default router;
