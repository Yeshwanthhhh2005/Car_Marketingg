import { Hono } from "hono";
import { desc } from "drizzle-orm";
import { db, testimonialsTable } from "@workspace/db";

const router = new Hono();

router.get("/testimonials", async (c) => {
  const testimonials = await db
    .select()
    .from(testimonialsTable)
    .orderBy(desc(testimonialsTable.createdAt))
    .limit(12);

  return c.json(
    testimonials.map((t) => ({
      id: t.id,
      customerName: t.customerName,
      avatarUrl: t.avatarUrl,
      city: t.city,
      rating: t.rating,
      review: t.review,
      carPurchased: t.carPurchased,
      createdAt: t.createdAt?.toISOString(),
    })),
  );
});

export default router;
