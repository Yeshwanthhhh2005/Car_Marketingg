import { Router, type IRouter } from "express";
import { db, testimonialsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/testimonials", async (_req, res): Promise<void> => {
  const testimonials = await db.select().from(testimonialsTable).orderBy(desc(testimonialsTable.createdAt)).limit(12);
  res.json(testimonials.map(t => ({
    id: t.id,
    customerName: t.customerName,
    avatarUrl: t.avatarUrl,
    city: t.city,
    rating: t.rating,
    review: t.review,
    carPurchased: t.carPurchased,
    createdAt: t.createdAt?.toISOString(),
  })));
});

export default router;
