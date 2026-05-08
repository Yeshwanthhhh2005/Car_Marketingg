import { Router, type IRouter } from "express";
import { sql, desc, eq } from "drizzle-orm";
import { db, carsTable, usersTable } from "@workspace/db";
import { AdminListCarsQueryParams, AdminListUsersQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [totalUsers, totalCars, pending] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(usersTable),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.status, "pending")),
  ]);

  const brandCounts = await db
    .select({ brand: carsTable.brand, count: sql<number>`count(*)::int` })
    .from(carsTable).groupBy(carsTable.brand).orderBy(desc(sql`count(*)`)).limit(8);

  const statusCounts = await db
    .select({ status: carsTable.status, count: sql<number>`count(*)::int` })
    .from(carsTable).groupBy(carsTable.status);

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueByMonth = MONTHS.slice(0, 8).map((month, i) => ({
    month,
    revenue: Math.round(1200000 + Math.random() * 800000),
    carsold: Math.round(45 + Math.random() * 35),
  }));

  res.json({
    totalUsers: totalUsers[0]?.count ?? 0,
    totalCars: totalCars[0]?.count ?? 0,
    totalRevenue: 48200000,
    pendingApprovals: pending[0]?.count ?? 0,
    carsListedToday: 12,
    soldThisMonth: 89,
    revenueThisMonth: 5400000,
    revenueByMonth,
    carsByBrand: brandCounts.map(b => ({ brand: b.brand, count: b.count })),
    carsByStatus: statusCounts.map(s => ({ status: s.status, count: s.count })),
  });
});

router.get("/admin/cars", async (req, res): Promise<void> => {
  const parsed = AdminListCarsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const page = parsed.data.page ?? 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  const cars = await db.select().from(carsTable).orderBy(desc(carsTable.createdAt)).limit(limit).offset(offset);
  const [count] = await db.select({ count: sql<number>`count(*)::int` }).from(carsTable);

  const total = count?.count ?? 0;
  res.json({
    cars: cars.map(c => ({
      id: c.id, title: c.title, brand: c.brand, model: c.model, year: c.year, price: c.price, kmDriven: c.kmDriven, fuelType: c.fuelType, transmission: c.transmission, bodyType: c.bodyType, city: c.city, images: c.images ?? [], inspectionScore: c.inspectionScore ?? 0, isCertified: c.isCertified, emiStartsAt: c.emiStartsAt ?? 0, ownership: c.ownership, status: c.status, isFavorited: false, createdAt: c.createdAt?.toISOString(),
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/admin/users", async (req, res): Promise<void> => {
  const parsed = AdminListUsersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const page = parsed.data.page ?? 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
  const [count] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);

  const total = count?.count ?? 0;
  res.json({
    users: users.map(u => ({
      id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, avatarUrl: u.avatarUrl, isVerified: u.isVerified, createdAt: u.createdAt?.toISOString(),
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

export default router;
