import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { db, favoritesTable, carsTable } from "@workspace/db";
import { AddFavoriteBody, RemoveFavoriteParams } from "@workspace/api-zod";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { buildCarCard } from "../lib/helpers";

const router = new Hono<{ Variables: AuthVariables }>();

router.use("/favorites", requireAuth);
router.use("/favorites/*", requireAuth);

router.get("/favorites", async (c) => {
  const userId = c.get("userId");

  const favs = await db
    .select({ car: carsTable })
    .from(favoritesTable)
    .innerJoin(carsTable, eq(favoritesTable.carId, carsTable.id))
    .where(eq(favoritesTable.userId, userId));

  return c.json(favs.map((f) => buildCarCard(f.car, true)));
});

router.post("/favorites", async (c) => {
  const userId = c.get("userId");
  const body = await c.req.json().catch(() => null);
  const parsed = AddFavoriteBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const existing = await db
    .select()
    .from(favoritesTable)
    .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.carId, parsed.data.carId)))
    .limit(1);

  if (!existing[0]) {
    await db.insert(favoritesTable).values({ userId, carId: parsed.data.carId });
  }

  return c.json({ message: "Added to favorites" }, 201);
});

router.delete("/favorites/:carId", async (c) => {
  const userId = c.get("userId");
  const params = RemoveFavoriteParams.safeParse({ carId: c.req.param("carId") });
  if (!params.success) {
    return c.json({ error: params.error.message }, 400);
  }

  await db
    .delete(favoritesTable)
    .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.carId, params.data.carId)));

  return c.json({ message: "Removed from favorites" });
});

export default router;
