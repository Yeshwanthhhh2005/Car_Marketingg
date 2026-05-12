import { Hono } from "hono";
import { sql, desc, eq, and } from "drizzle-orm";
import { db, carsTable, usersTable, sellListingsTable, inspectionsTable, platformSettingsTable, DEFAULT_SETTINGS, auditLogTable } from "@workspace/db";
import { requireAuth, requireAdmin, type AuthVariables } from "../middlewares/auth";
import { buildCarCard } from "../lib/helpers";
import { sendOfferMade, sendCarApproved, sendInspectionScheduled } from "../lib/email";
import { auditLog } from "../middlewares/audit";

const router = new Hono<{ Variables: AuthVariables }>();

router.use("*", requireAuth, requireAdmin);

// ─── Stats ───────────────────────────────────────────────────────────────────

router.get("/admin/stats", async (c) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [totalUsers, totalCars, pending, active, sold, soldThisMonth, listedToday] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(usersTable),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.status, "pending")),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.status, "available")),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(eq(carsTable.status, "sold")),
    db.select({ count: sql<number>`count(*)::int`, revenue: sql<number>`coalesce(sum(price),0)::int` })
      .from(carsTable)
      .where(and(eq(carsTable.status, "sold"), sql`created_at >= ${startOfMonth.toISOString()}`)),
    db.select({ count: sql<number>`count(*)::int` })
      .from(carsTable)
      .where(sql`created_at >= ${startOfToday.toISOString()}`),
  ]);

  const [brandCounts, statusCounts, revenueRows, totalRevenue] = await Promise.all([
    db.select({ brand: carsTable.brand, count: sql<number>`count(*)::int` })
      .from(carsTable).groupBy(carsTable.brand).orderBy(desc(sql`count(*)`)).limit(8),
    db.select({ status: carsTable.status, count: sql<number>`count(*)::int` })
      .from(carsTable).groupBy(carsTable.status),
    db.select({
        month: sql<string>`to_char(date_trunc('month', created_at), 'Mon YYYY')`,
        revenue: sql<number>`coalesce(sum(price),0)::int`,
        count: sql<number>`count(*)::int`,
      })
      .from(carsTable)
      .where(and(eq(carsTable.status, "sold"), sql`created_at >= now() - interval '12 months'`))
      .groupBy(sql`date_trunc('month', created_at)`)
      .orderBy(sql`date_trunc('month', created_at)`),
    db.select({ revenue: sql<number>`coalesce(sum(price),0)::int` })
      .from(carsTable).where(eq(carsTable.status, "sold")),
  ]);

  return c.json({
    totalUsers: totalUsers[0]?.count ?? 0,
    totalCars: totalCars[0]?.count ?? 0,
    activeCarsCount: active[0]?.count ?? 0,
    pendingCarsCount: pending[0]?.count ?? 0,
    soldCarsCount: sold[0]?.count ?? 0,
    totalRevenue: totalRevenue[0]?.revenue ?? 0,
    pendingApprovals: pending[0]?.count ?? 0,
    carsListedToday: listedToday[0]?.count ?? 0,
    soldThisMonth: soldThisMonth[0]?.count ?? 0,
    revenueThisMonth: soldThisMonth[0]?.revenue ?? 0,
    revenueByMonth: revenueRows.map((r) => ({ month: r.month, revenue: r.revenue ?? 0, carsold: r.count ?? 0 })),
    carsByBrand: brandCounts.map((b) => ({ brand: b.brand, count: b.count })),
    carsByStatus: statusCounts.map((s) => ({ status: s.status, count: s.count })),
  });
});

// ─── Cars management ─────────────────────────────────────────────────────────

router.get("/admin/cars", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Number(c.req.query("limit") ?? 10);
  const status = c.req.query("status");
  const offset = (page - 1) * limit;

  const where = status ? eq(carsTable.status, status) : undefined;

  const [cars, countResult] = await Promise.all([
    db.select().from(carsTable)
      .where(where)
      .orderBy(desc(carsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(carsTable).where(where),
  ]);

  return c.json({
    cars: cars.map((car) => buildCarCard(car)),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
  });
});

router.patch(
  "/admin/cars/:id",
  auditLog({ action: "update_car", resource: "car", getResourceId: (c) => c.req.param("id") }),
  async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid car ID" }, 400);

  const body = await c.req.json().catch(() => ({}));
  const allowed = ["status", "isFeatured", "isCertified", "inspectionScore"];
  const updates: Record<string, unknown> = {};

  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }

  if (Object.keys(updates).length === 0) {
    return c.json({ error: "Nothing to update" }, 400);
  }

  const [car] = await db.update(carsTable).set(updates).where(eq(carsTable.id, id)).returning();
  if (!car) return c.json({ error: "Car not found" }, 404);

  // Notify seller when their listing goes live
  if (updates.status === "available" && car.sellerId) {
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, car.sellerId)).limit(1);
    if (seller?.email) {
      sendCarApproved({ to: seller.email, name: seller.name, carTitle: car.title }).catch(() => {});
    }
  }

  return c.json(buildCarCard(car));
});

router.delete("/admin/cars/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid car ID" }, 400);

  await db.delete(carsTable).where(eq(carsTable.id, id));
  return c.json({ message: "Car deleted" });
});

// ─── Users management ────────────────────────────────────────────────────────

router.get("/admin/users", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Number(c.req.query("limit") ?? 10);
  const role = c.req.query("role");
  const offset = (page - 1) * limit;

  const where = role ? eq(usersTable.role, role) : undefined;

  const [users, countResult] = await Promise.all([
    db.select().from(usersTable).where(where).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(usersTable).where(where),
  ]);

  return c.json({
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      avatarUrl: u.avatarUrl,
      isVerified: u.isVerified,
      createdAt: u.createdAt?.toISOString(),
    })),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
  });
});

router.patch(
  "/admin/users/:id",
  auditLog({ action: "update_user", resource: "user", getResourceId: (c) => c.req.param("id") }),
  async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid user ID" }, 400);

  const body = await c.req.json().catch(() => ({}));
  const allowed = ["role", "isVerified", "avatarUrl"];
  const updates: Record<string, unknown> = {};

  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }

  if (Object.keys(updates).length === 0) {
    return c.json({ error: "Nothing to update" }, 400);
  }

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
  if (!user) return c.json({ error: "User not found" }, 404);

  return c.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isVerified: user.isVerified,
    createdAt: user.createdAt?.toISOString(),
  });
});

// ─── Sell listings management ─────────────────────────────────────────────────

router.get("/admin/sell-listings", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Number(c.req.query("limit") ?? 10);
  const status = c.req.query("status");
  const offset = (page - 1) * limit;

  const where = status ? eq(sellListingsTable.status, status) : undefined;

  const [listings, countResult] = await Promise.all([
    db.select().from(sellListingsTable).where(where).orderBy(desc(sellListingsTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(sellListingsTable).where(where),
  ]);

  return c.json({
    listings: listings.map((l) => ({
      id: l.id,
      userId: l.userId,
      carId: l.carId,
      status: l.status,
      brand: l.brand,
      model: l.model,
      year: l.year,
      kmDriven: l.kmDriven,
      fuelType: l.fuelType,
      transmission: l.transmission,
      city: l.city,
      askingPrice: l.askingPrice,
      offeredPrice: l.offeredPrice,
      registrationNumber: l.registrationNumber,
      inspectionDate: l.inspectionDate,
      pickupDate: l.pickupDate,
      createdAt: l.createdAt?.toISOString(),
    })),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
  });
});

router.patch("/admin/sell-listings/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid listing ID" }, 400);

  const body = await c.req.json().catch(() => ({}));
  const allowed = ["status", "offeredPrice", "inspectionDate", "pickupDate"];
  const updates: Record<string, unknown> = {};

  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }

  if (Object.keys(updates).length === 0) {
    return c.json({ error: "Nothing to update" }, 400);
  }

  const [listing] = await db.update(sellListingsTable).set(updates).where(eq(sellListingsTable.id, id)).returning();
  if (!listing) return c.json({ error: "Listing not found" }, 404);

  if (updates.status === "offer_made" && listing.offeredPrice) {
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, listing.userId)).limit(1);
    if (seller?.email) {
      const carTitle = `${listing.year} ${listing.brand} ${listing.model}`;
      sendOfferMade({ to: seller.email, name: seller.name, carTitle, offeredPrice: listing.offeredPrice }).catch(() => {});
    }
  }

  return c.json({ id: listing.id, status: listing.status, offeredPrice: listing.offeredPrice });
});

// ─── Inspections management ───────────────────────────────────────────────────

router.get("/admin/inspections", async (c) => {
  const status = c.req.query("status");
  const where = status ? eq(inspectionsTable.status, status) : undefined;

  const rows = await db
    .select({ inspection: inspectionsTable, car: carsTable })
    .from(inspectionsTable)
    .leftJoin(carsTable, eq(inspectionsTable.carId, carsTable.id))
    .where(where)
    .orderBy(desc(inspectionsTable.createdAt))
    .limit(50);

  return c.json(
    rows.map((r) => ({
      id: r.inspection.id,
      carId: r.inspection.carId,
      car: r.car ? buildCarCard(r.car) : undefined,
      inspectorId: r.inspection.inspectorId,
      scheduledDate: r.inspection.scheduledDate,
      status: r.inspection.status,
      address: r.inspection.address,
      overallScore: r.inspection.overallScore,
    })),
  );
});

router.post("/admin/inspections", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body?.carId || !body?.scheduledDate || !body?.address) {
    return c.json({ error: "carId, scheduledDate and address are required" }, 400);
  }

  const [inspection] = await db.insert(inspectionsTable).values({
    carId: body.carId,
    inspectorId: body.inspectorId ?? null,
    scheduledDate: body.scheduledDate,
    address: body.address,
    status: "scheduled",
  }).returning();

  // Notify the car's seller about the scheduled inspection
  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, body.carId)).limit(1);
  if (car?.sellerId) {
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, car.sellerId)).limit(1);
    if (seller?.email) {
      sendInspectionScheduled({
        to: seller.email,
        name: seller.name,
        carTitle: car.title,
        date: body.scheduledDate,
        address: body.address,
      }).catch(() => {});
    }
  }

  return c.json(inspection, 201);
});

router.patch("/admin/inspections/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid inspection ID" }, 400);

  const body = await c.req.json().catch(() => ({}));
  const allowed = ["status", "inspectorId", "scheduledDate", "address"];
  const updates: Record<string, unknown> = {};

  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }

  const [inspection] = await db.update(inspectionsTable).set(updates).where(eq(inspectionsTable.id, id)).returning();
  if (!inspection) return c.json({ error: "Inspection not found" }, 404);

  return c.json({ id: inspection.id, status: inspection.status });
});

// ─── Platform settings ────────────────────────────────────────────────────────

router.get("/admin/settings", async (c) => {
  let settings = await db.select().from(platformSettingsTable).orderBy(platformSettingsTable.key);

  // Seed defaults on first run
  if (settings.length === 0) {
    await db.insert(platformSettingsTable).values(DEFAULT_SETTINGS).onConflictDoNothing();
    settings = await db.select().from(platformSettingsTable).orderBy(platformSettingsTable.key);
  }

  return c.json(settings);
});

router.patch("/admin/settings/:key", async (c) => {
  const key = c.req.param("key");
  const body = await c.req.json().catch(() => null);

  if (!body?.value) {
    return c.json({ error: "value is required" }, 400);
  }

  const existing = await db.select().from(platformSettingsTable).where(eq(platformSettingsTable.key, key)).limit(1);

  if (!existing[0]) {
    return c.json({ error: "Setting not found" }, 404);
  }

  const [updated] = await db
    .update(platformSettingsTable)
    .set({ value: String(body.value) })
    .where(eq(platformSettingsTable.key, key))
    .returning();

  return c.json(updated);
});

// ─── Audit log ────────────────────────────────────────────────────────────────

router.get("/admin/audit-log", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Math.min(Number(c.req.query("limit") ?? 50), 100);
  const offset = (page - 1) * limit;

  const [logs, countResult] = await Promise.all([
    db
      .select({
        log: auditLogTable,
        adminName: usersTable.name,
        adminEmail: usersTable.email,
      })
      .from(auditLogTable)
      .leftJoin(usersTable, eq(auditLogTable.adminId, usersTable.id))
      .orderBy(desc(auditLogTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(auditLogTable),
  ]);

  return c.json({
    logs: logs.map((r) => ({
      ...r.log,
      adminName: r.adminName,
      adminEmail: r.adminEmail,
      createdAt: r.log.createdAt.toISOString(),
    })),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
  });
});

export default router;
