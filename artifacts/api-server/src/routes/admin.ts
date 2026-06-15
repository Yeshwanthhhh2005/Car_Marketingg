import { Hono } from "hono";
import { sql, desc, eq, and, or, ilike } from "drizzle-orm";
import {
  db,
  carsTable,
  usersTable,
  sellListingsTable,
  inspectionsTable,
  testDrivesTable,
  platformSettingsTable,
  DEFAULT_SETTINGS,
  auditLogTable,
  paymentsTable,
  kycProfilesTable,
  financingApplicationsTable,
  vehicleLookupsTable,
} from "@workspace/db";
import { requireAuth, requireAdmin, type AuthVariables } from "../middlewares/auth";
import { buildCarCard } from "../lib/helpers";
import { sendOfferMade, sendCarApproved, sendInspectionScheduled } from "../lib/email";
import { auditLog } from "../middlewares/audit";
import { getPaymentProvider } from "../providers/payments";
import { getVahanProvider } from "../providers/vahan";
import { getKycProvider } from "../providers/kyc";
import { getLendingProvider } from "../providers/lending";
import { getValuationEngine } from "../providers/valuation";

const router = new Hono<{ Variables: AuthVariables }>();

router.use("/admin/*", requireAuth, requireAdmin);

// ─── Stats ───────────────────────────────────────────────────────────────────

router.get("/admin/stats", async (c) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalUsers,
    totalCars,
    pending,
    active,
    sold,
    soldThisMonth,
    listedToday,
    pendingInspections,
    pendingSellListings,
    pendingFinancing,
    paymentsSuccess,
    paymentsFailedToday,
    kycVerifiedCount,
    activeTestDrives,
  ] = await Promise.all([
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
    db.select({ count: sql<number>`count(*)::int` }).from(inspectionsTable).where(eq(inspectionsTable.status, "scheduled")),
    db.select({ count: sql<number>`count(*)::int` }).from(sellListingsTable).where(eq(sellListingsTable.status, "valuation_pending")),
    db.select({ count: sql<number>`count(*)::int` }).from(financingApplicationsTable).where(eq(financingApplicationsTable.status, "submitted")),
    db.select({
        count: sql<number>`count(*)::int`,
        volume: sql<number>`coalesce(sum(amount),0)::int`,
      })
      .from(paymentsTable)
      .where(and(eq(paymentsTable.status, "success"), sql`created_at >= ${startOfMonth.toISOString()}`)),
    db.select({ count: sql<number>`count(*)::int` })
      .from(paymentsTable)
      .where(and(eq(paymentsTable.status, "failed"), sql`created_at >= ${startOfToday.toISOString()}`)),
    db.select({ count: sql<number>`count(*)::int` })
      .from(kycProfilesTable)
      .where(eq(kycProfilesTable.panStatus, "verified")),
    db.select({ count: sql<number>`count(*)::int` })
      .from(testDrivesTable)
      .where(or(eq(testDrivesTable.status, "pending"), eq(testDrivesTable.status, "confirmed"))),
  ]);

  const [brandCounts, statusCounts, revenueRows, totalRevenue, paymentsByStatus] = await Promise.all([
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
    db.select({ status: paymentsTable.status, count: sql<number>`count(*)::int` })
      .from(paymentsTable).groupBy(paymentsTable.status),
  ]);

  const fuelDistribution = await db
    .select({ fuelType: carsTable.fuelType, count: sql<number>`count(*)::int` })
    .from(carsTable)
    .groupBy(carsTable.fuelType);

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
    fuelDistribution: fuelDistribution.map((f) => ({ fuelType: f.fuelType, count: f.count })),
    // New widgets
    pendingInspections: pendingInspections[0]?.count ?? 0,
    pendingSellListings: pendingSellListings[0]?.count ?? 0,
    pendingFinancing: pendingFinancing[0]?.count ?? 0,
    activeTestDrives: activeTestDrives[0]?.count ?? 0,
    paymentsThisMonth: paymentsSuccess[0]?.count ?? 0,
    paymentsVolumeThisMonth: paymentsSuccess[0]?.volume ?? 0,
    paymentsFailedToday: paymentsFailedToday[0]?.count ?? 0,
    paymentsByStatus: paymentsByStatus.map((p) => ({ status: p.status, count: p.count })),
    kycVerifiedCount: kycVerifiedCount[0]?.count ?? 0,
  });
});

// ─── Cars management ─────────────────────────────────────────────────────────

router.get("/admin/cars", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Number(c.req.query("limit") ?? 10);
  const status = c.req.query("status");
  const search = c.req.query("q");
  const offset = (page - 1) * limit;

  const conditions = [
    status ? eq(carsTable.status, status) : undefined,
    search ? or(ilike(carsTable.title, `%${search}%`), ilike(carsTable.brand, `%${search}%`), ilike(carsTable.model, `%${search}%`)) : undefined,
  ].filter(Boolean) as any[];
  const where = conditions.length ? and(...conditions) : undefined;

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
  const search = c.req.query("q");
  const offset = (page - 1) * limit;

  const conditions = [
    role ? eq(usersTable.role, role) : undefined,
    search ? or(ilike(usersTable.name, `%${search}%`), ilike(usersTable.email, `%${search}%`), ilike(usersTable.phone, `%${search}%`)) : undefined,
  ].filter(Boolean) as any[];
  const where = conditions.length ? and(...conditions) : undefined;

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

router.get("/admin/users/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid user ID" }, 400);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) return c.json({ error: "User not found" }, 404);

  const [listings, drives, payments, financing, kyc] = await Promise.all([
    db.select().from(carsTable).where(eq(carsTable.sellerId, id)).orderBy(desc(carsTable.createdAt)).limit(10),
    db.select().from(testDrivesTable).where(eq(testDrivesTable.userId, id)).orderBy(desc(testDrivesTable.createdAt)).limit(10),
    db.select().from(paymentsTable).where(eq(paymentsTable.userId, id)).orderBy(desc(paymentsTable.createdAt)).limit(10),
    db.select().from(financingApplicationsTable).where(eq(financingApplicationsTable.userId, id)).orderBy(desc(financingApplicationsTable.createdAt)).limit(10),
    db.select().from(kycProfilesTable).where(eq(kycProfilesTable.userId, id)).limit(1),
  ]);

  return c.json({
    user: {
      id: user.id, name: user.name, email: user.email, phone: user.phone,
      role: user.role, avatarUrl: user.avatarUrl, isVerified: user.isVerified,
      createdAt: user.createdAt?.toISOString(),
    },
    listings: listings.map(buildCarCard),
    testDrives: drives,
    payments,
    financingApplications: financing,
    kyc: kyc[0] ?? null,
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
    .limit(100);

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

  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, body.carId)).limit(1);
  if (car?.sellerId) {
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, car.sellerId)).limit(1);
    if (seller?.email) {
      sendInspectionScheduled({
        to: seller.email, name: seller.name, carTitle: car.title,
        date: body.scheduledDate, address: body.address,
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

// ─── Test drives management ───────────────────────────────────────────────────

router.get("/admin/test-drives", async (c) => {
  const status = c.req.query("status");
  const where = status ? eq(testDrivesTable.status, status) : undefined;

  const rows = await db
    .select({ td: testDrivesTable, car: carsTable, user: usersTable })
    .from(testDrivesTable)
    .leftJoin(carsTable, eq(testDrivesTable.carId, carsTable.id))
    .leftJoin(usersTable, eq(testDrivesTable.userId, usersTable.id))
    .where(where)
    .orderBy(desc(testDrivesTable.createdAt))
    .limit(100);

  return c.json(
    rows.map((r) => ({
      id: r.td.id,
      userId: r.td.userId,
      userName: r.user?.name ?? null,
      userPhone: r.user?.phone ?? null,
      carId: r.td.carId,
      car: r.car ? buildCarCard(r.car) : undefined,
      scheduledDate: r.td.scheduledDate,
      scheduledTime: r.td.scheduledTime,
      status: r.td.status,
      address: r.td.address,
      notes: r.td.notes,
      createdAt: r.td.createdAt?.toISOString(),
    })),
  );
});

router.patch(
  "/admin/test-drives/:id",
  auditLog({ action: "update_test_drive", resource: "test_drive", getResourceId: (c) => c.req.param("id") }),
  async (c) => {
    const id = Number(c.req.param("id"));
    if (isNaN(id)) return c.json({ error: "Invalid id" }, 400);

    const body = await c.req.json().catch(() => ({}));
    const allowed = ["status", "scheduledDate", "scheduledTime", "address"];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) updates[key] = body[key];
    }
    if (!Object.keys(updates).length) return c.json({ error: "Nothing to update" }, 400);

    const [td] = await db.update(testDrivesTable).set(updates).where(eq(testDrivesTable.id, id)).returning();
    if (!td) return c.json({ error: "Not found" }, 404);
    return c.json(td);
  },
);

// ─── Payments management ──────────────────────────────────────────────────────

router.get("/admin/payments", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Math.min(Number(c.req.query("limit") ?? 20), 100);
  const status = c.req.query("status");
  const purpose = c.req.query("purpose");
  const offset = (page - 1) * limit;

  const conditions = [
    status ? eq(paymentsTable.status, status) : undefined,
    purpose ? eq(paymentsTable.purpose, purpose) : undefined,
  ].filter(Boolean) as any[];
  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, countResult, totalsByStatus] = await Promise.all([
    db
      .select({ p: paymentsTable, userName: usersTable.name, userPhone: usersTable.phone })
      .from(paymentsTable)
      .leftJoin(usersTable, eq(paymentsTable.userId, usersTable.id))
      .where(where)
      .orderBy(desc(paymentsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(paymentsTable).where(where),
    db
      .select({
        status: paymentsTable.status,
        count: sql<number>`count(*)::int`,
        volume: sql<number>`coalesce(sum(amount),0)::int`,
      })
      .from(paymentsTable)
      .groupBy(paymentsTable.status),
  ]);

  return c.json({
    payments: rows.map((r) => ({
      ...r.p,
      userName: r.userName,
      userPhone: r.userPhone,
      createdAt: r.p.createdAt?.toISOString(),
      updatedAt: r.p.updatedAt?.toISOString(),
    })),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
    summary: totalsByStatus,
  });
});

router.get("/admin/payments/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid id" }, 400);
  const [row] = await db
    .select({ p: paymentsTable, user: usersTable })
    .from(paymentsTable)
    .leftJoin(usersTable, eq(paymentsTable.userId, usersTable.id))
    .where(eq(paymentsTable.id, id))
    .limit(1);
  if (!row) return c.json({ error: "Not found" }, 404);
  return c.json({
    ...row.p,
    user: row.user ? { id: row.user.id, name: row.user.name, phone: row.user.phone, email: row.user.email } : null,
  });
});

router.post(
  "/admin/payments/:id/mark-refunded",
  auditLog({ action: "refund_payment", resource: "payment", getResourceId: (c) => c.req.param("id") }),
  async (c) => {
    const id = Number(c.req.param("id"));
    if (isNaN(id)) return c.json({ error: "Invalid id" }, 400);
    const body = await c.req.json().catch(() => ({}));
    const [row] = await db
      .update(paymentsTable)
      .set({ status: "refunded", failureReason: body?.reason ?? "Manual refund by admin" })
      .where(eq(paymentsTable.id, id))
      .returning();
    if (!row) return c.json({ error: "Not found" }, 404);
    // NOTE: this only updates our DB. Issuing the actual refund with the
    // payment provider must be done in the provider dashboard until we
    // implement a provider.refund() method.
    return c.json(row);
  },
);

// ─── KYC management ───────────────────────────────────────────────────────────

router.get("/admin/kyc", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Math.min(Number(c.req.query("limit") ?? 20), 100);
  const status = c.req.query("status"); // pan status filter
  const offset = (page - 1) * limit;

  const where = status ? eq(kycProfilesTable.panStatus, status) : undefined;

  const [rows, countResult, byStatus] = await Promise.all([
    db
      .select({ k: kycProfilesTable, user: usersTable })
      .from(kycProfilesTable)
      .leftJoin(usersTable, eq(kycProfilesTable.userId, usersTable.id))
      .where(where)
      .orderBy(desc(kycProfilesTable.updatedAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(kycProfilesTable).where(where),
    db
      .select({ panStatus: kycProfilesTable.panStatus, count: sql<number>`count(*)::int` })
      .from(kycProfilesTable)
      .groupBy(kycProfilesTable.panStatus),
  ]);

  return c.json({
    profiles: rows.map((r) => ({
      id: r.k.id,
      userId: r.k.userId,
      userName: r.user?.name ?? null,
      userPhone: r.user?.phone ?? null,
      userEmail: r.user?.email ?? null,
      panStatus: r.k.panStatus,
      panName: r.k.panName,
      panNumber: r.k.panNumber ? `XXXXX${r.k.panNumber.slice(-4)}` : null,
      aadhaarStatus: r.k.aadhaarStatus,
      aadhaarLast4: r.k.aadhaarLast4,
      aadhaarName: r.k.aadhaarName,
      dlStatus: r.k.dlStatus,
      provider: r.k.provider,
      verifiedAt: r.k.verifiedAt?.toISOString() ?? null,
      updatedAt: r.k.updatedAt?.toISOString() ?? null,
    })),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
    summary: byStatus,
  });
});

router.post(
  "/admin/kyc/:userId/reset",
  auditLog({ action: "reset_kyc", resource: "kyc_profile", getResourceId: (c) => c.req.param("userId") }),
  async (c) => {
    const userId = Number(c.req.param("userId"));
    if (isNaN(userId)) return c.json({ error: "Invalid user id" }, 400);
    const [row] = await db
      .update(kycProfilesTable)
      .set({
        panStatus: "pending", aadhaarStatus: "pending", dlStatus: "pending",
        panNumber: null, panName: null, aadhaarLast4: null, aadhaarName: null,
        dlNumber: null, verifiedAt: null, providerData: null,
      })
      .where(eq(kycProfilesTable.userId, userId))
      .returning();
    if (!row) return c.json({ error: "KYC profile not found" }, 404);
    return c.json(row);
  },
);

// ─── Financing applications management ───────────────────────────────────────

router.get("/admin/financing", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Math.min(Number(c.req.query("limit") ?? 20), 100);
  const status = c.req.query("status");
  const offset = (page - 1) * limit;

  const where = status ? eq(financingApplicationsTable.status, status) : undefined;

  const [rows, countResult, byStatus] = await Promise.all([
    db
      .select({ f: financingApplicationsTable, user: usersTable, car: carsTable })
      .from(financingApplicationsTable)
      .leftJoin(usersTable, eq(financingApplicationsTable.userId, usersTable.id))
      .leftJoin(carsTable, eq(financingApplicationsTable.carId, carsTable.id))
      .where(where)
      .orderBy(desc(financingApplicationsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(financingApplicationsTable).where(where),
    db
      .select({ status: financingApplicationsTable.status, count: sql<number>`count(*)::int` })
      .from(financingApplicationsTable)
      .groupBy(financingApplicationsTable.status),
  ]);

  return c.json({
    applications: rows.map((r) => ({
      id: r.f.id,
      userId: r.f.userId,
      userName: r.user?.name ?? null,
      userPhone: r.user?.phone ?? null,
      carId: r.f.carId,
      carTitle: r.car?.title ?? null,
      carPrice: r.f.carPrice,
      downPayment: r.f.downPayment,
      loanAmount: r.f.loanAmount,
      tenureMonths: r.f.tenureMonths,
      monthlyIncome: r.f.monthlyIncome,
      employmentType: r.f.employmentType,
      status: r.f.status,
      partnerBank: r.f.partnerBank,
      partnerApplicationId: r.f.partnerApplicationId,
      approvedAmount: r.f.approvedAmount,
      approvedRate: r.f.approvedRate,
      rejectionReason: r.f.rejectionReason,
      createdAt: r.f.createdAt?.toISOString(),
      updatedAt: r.f.updatedAt?.toISOString(),
    })),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
    summary: byStatus,
  });
});

router.patch(
  "/admin/financing/:id",
  auditLog({ action: "update_financing", resource: "financing_application", getResourceId: (c) => c.req.param("id") }),
  async (c) => {
    const id = Number(c.req.param("id"));
    if (isNaN(id)) return c.json({ error: "Invalid id" }, 400);
    const body = await c.req.json().catch(() => ({}));
    const allowed = ["status", "approvedAmount", "approvedRate", "rejectionReason", "partnerBank", "partnerApplicationId"];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) updates[key] = body[key];
    }
    if (!Object.keys(updates).length) return c.json({ error: "Nothing to update" }, 400);

    const [row] = await db
      .update(financingApplicationsTable)
      .set(updates)
      .where(eq(financingApplicationsTable.id, id))
      .returning();
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  },
);

// ─── Vehicle lookups (Vahan / e-challan cache) ───────────────────────────────

router.get("/admin/vehicle-lookups", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Math.min(Number(c.req.query("limit") ?? 30), 100);
  const type = c.req.query("type");
  const offset = (page - 1) * limit;

  const where = type ? eq(vehicleLookupsTable.lookupType, type) : undefined;

  const [rows, countResult, totals] = await Promise.all([
    db.select().from(vehicleLookupsTable).where(where).orderBy(desc(vehicleLookupsTable.fetchedAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(vehicleLookupsTable).where(where),
    db
      .select({
        lookupType: vehicleLookupsTable.lookupType,
        provider: vehicleLookupsTable.provider,
        count: sql<number>`count(*)::int`,
        last7d: sql<number>`count(*) filter (where fetched_at >= now() - interval '7 days')::int`,
        last24h: sql<number>`count(*) filter (where fetched_at >= now() - interval '24 hours')::int`,
      })
      .from(vehicleLookupsTable)
      .groupBy(vehicleLookupsTable.lookupType, vehicleLookupsTable.provider),
  ]);

  return c.json({
    lookups: rows.map((r) => ({
      id: r.id,
      registrationNumber: r.registrationNumber,
      lookupType: r.lookupType,
      provider: r.provider,
      requestedBy: r.requestedBy,
      fetchedAt: r.fetchedAt.toISOString(),
    })),
    total: countResult[0]?.count ?? 0,
    page,
    totalPages: Math.ceil((countResult[0]?.count ?? 0) / limit),
    summary: totals,
  });
});

router.get("/admin/vehicle-lookups/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (isNaN(id)) return c.json({ error: "Invalid id" }, 400);
  const [row] = await db.select().from(vehicleLookupsTable).where(eq(vehicleLookupsTable.id, id)).limit(1);
  if (!row) return c.json({ error: "Not found" }, 404);
  return c.json(row);
});

// ─── Provider health & config ────────────────────────────────────────────────

router.get("/admin/providers", (c) => {
  // Read provider selection without leaking secrets.
  const safeEnv = (k: string) => (process.env[k] ? `set (${process.env[k]!.slice(0, 4)}…)` : null);
  return c.json({
    payments: {
      active: getPaymentProvider().name,
      env: process.env.CASHFREE_ENV ?? "sandbox",
      cashfreeAppId: safeEnv("CASHFREE_APP_ID"),
      webhookSecret: safeEnv("CASHFREE_WEBHOOK_SECRET"),
    },
    vahan: {
      active: getVahanProvider().name,
      surepassApiKey: safeEnv("SUREPASS_API_KEY"),
    },
    kyc: {
      active: getKycProvider().name,
      choice: process.env.KYC_PROVIDER ?? "auto",
    },
    lending: {
      active: getLendingProvider().name,
      choice: process.env.LENDING_PROVIDER ?? "stub",
    },
    valuation: {
      active: getValuationEngine().name,
    },
    sms: {
      msg91AuthKey: safeEnv("MSG91_AUTH_KEY"),
      msg91TemplateId: safeEnv("MSG91_TEMPLATE_ID"),
    },
    email: {
      resendApiKey: safeEnv("RESEND_API_KEY"),
      from: process.env.EMAIL_FROM ?? null,
    },
    storage: {
      cloudinaryCloud: process.env.CLOUDINARY_CLOUD_NAME ?? null,
    },
    cache: {
      redisUrl: process.env.REDIS_URL ? "set" : null,
    },
    nodeEnv: process.env.NODE_ENV ?? "development",
  });
});

// ─── Platform settings ────────────────────────────────────────────────────────

router.get("/admin/settings", async (c) => {
  let settings = await db.select().from(platformSettingsTable).orderBy(platformSettingsTable.key);

  if (settings.length === 0) {
    await db.insert(platformSettingsTable).values(DEFAULT_SETTINGS).onConflictDoNothing();
    settings = await db.select().from(platformSettingsTable).orderBy(platformSettingsTable.key);
  }

  return c.json(settings);
});

router.patch(
  "/admin/settings/:key",
  auditLog({ action: "update_setting", resource: "platform_setting", getResourceId: (c) => c.req.param("key") }),
  async (c) => {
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
  },
);

// ─── Audit log ────────────────────────────────────────────────────────────────

router.get("/admin/audit-log", async (c) => {
  const page = Number(c.req.query("page") ?? 1);
  const limit = Math.min(Number(c.req.query("limit") ?? 50), 100);
  const resource = c.req.query("resource");
  const action = c.req.query("action");
  const offset = (page - 1) * limit;

  const conditions = [
    resource ? eq(auditLogTable.resource, resource) : undefined,
    action ? eq(auditLogTable.action, action) : undefined,
  ].filter(Boolean) as any[];
  const where = conditions.length ? and(...conditions) : undefined;

  const [logs, countResult] = await Promise.all([
    db
      .select({
        log: auditLogTable,
        adminName: usersTable.name,
        adminEmail: usersTable.email,
      })
      .from(auditLogTable)
      .leftJoin(usersTable, eq(auditLogTable.adminId, usersTable.id))
      .where(where)
      .orderBy(desc(auditLogTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(auditLogTable).where(where),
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
