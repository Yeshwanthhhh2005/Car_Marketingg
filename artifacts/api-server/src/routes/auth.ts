import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { LoginBody, RegisterBody, VerifyOtpBody } from "@workspace/api-zod";

const router: IRouter = Router();

function buildUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isVerified: user.isVerified,
    createdAt: user.createdAt?.toISOString(),
  };
}

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, phone } = parsed.data;
  let user;

  if (email) {
    const result = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    user = result[0];
  } else if (phone) {
    const result = await db.select().from(usersTable).where(eq(usersTable.phone, phone)).limit(1);
    user = result[0];
  }

  if (!user) {
    const [created] = await db.insert(usersTable).values({
      name: email?.split("@")[0] ?? phone ?? "User",
      email: email ?? null,
      phone: phone ?? null,
      role: "buyer",
      isVerified: true,
    }).returning();
    user = created;
  }

  res.json({ user: buildUser(user), token: `mock-token-${user.id}`, message: "Login successful" });
});

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.phone, parsed.data.phone)).limit(1);
  if (existing[0]) {
    res.status(400).json({ error: "User already exists with this phone number" });
    return;
  }

  const [user] = await db.insert(usersTable).values({
    name: parsed.data.name,
    email: parsed.data.email ?? null,
    phone: parsed.data.phone,
    role: parsed.data.role,
    isVerified: false,
  }).returning();

  res.status(201).json({ user: buildUser(user), token: `mock-token-${user.id}`, message: "Registration successful. Please verify your OTP." });
});

router.post("/auth/verify-otp", async (req, res): Promise<void> => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.phone, parsed.data.phone)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  await db.update(usersTable).set({ isVerified: true }).where(eq(usersTable.id, user.id));

  res.json({ user: buildUser({ ...user, isVerified: true }), token: `mock-token-${user.id}`, message: "OTP verified successfully" });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = authHeader.replace("Bearer ", "");
  const userId = parseInt(token.replace("mock-token-", ""), 10);

  if (isNaN(userId)) {
    res.status(401).json({ error: "Invalid token" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json(buildUser(user));
});

export default router;
