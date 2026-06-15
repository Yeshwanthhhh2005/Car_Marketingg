import { Hono } from "hono";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { LoginBody, RegisterBody, VerifyOtpBody } from "@workspace/api-zod";
import { signToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { generateOtp, storeOtp, sendOtp, verifyOtp as verifyStoredOtp } from "../lib/otp";
import {
  setAuthCookies,
  clearAuthCookies,
  getRefreshTokenFromRequest,
} from "../lib/auth-cookies";

const router = new Hono<{ Variables: AuthVariables }>();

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

router.post("/auth/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RegisterBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const { name, email, phone, password, role } = parsed.data;

  const existing = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.phone, phone))
    .limit(1);

  if (existing[0]) {
    return c.json({ error: "User already exists with this phone number" }, 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [user] = await db
    .insert(usersTable)
    .values({ name, email: email ?? null, phone, passwordHash, role, isVerified: false })
    .returning();

  const token = await signToken({ userId: user.id, role: user.role });
  const refreshToken = await signRefreshToken({ userId: user.id });

  const otp = generateOtp();
  await storeOtp(phone, otp);
  await sendOtp(phone, otp).catch(() => {/* non-fatal in dev */});

  setAuthCookies(c, token, refreshToken);
  return c.json(
    { user: buildUser(user), token, refreshToken, message: "Registered. Please verify your OTP." },
    201,
  );
});

router.post("/auth/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = LoginBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const { email, phone, password } = parsed.data;

  let user: typeof usersTable.$inferSelect | undefined;

  if (email) {
    const result = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    user = result[0];
  } else if (phone) {
    const result = await db.select().from(usersTable).where(eq(usersTable.phone, phone)).limit(1);
    user = result[0];
  }

  if (!user) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  if (user.passwordHash) {
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return c.json({ error: "Invalid credentials" }, 401);
    }
  }

  const token = await signToken({ userId: user.id, role: user.role });
  const refreshToken = await signRefreshToken({ userId: user.id });

  setAuthCookies(c, token, refreshToken);
  return c.json({ user: buildUser(user), token, refreshToken, message: "Login successful" });
});

router.post("/auth/verify-otp", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = VerifyOtpBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const { phone, otp } = parsed.data;

  const result = await verifyStoredOtp(phone, otp);
  if (result !== "valid") {
    const messages: Record<string, string> = {
      invalid: "Invalid OTP",
      expired: "OTP has expired. Please request a new one.",
      too_many_attempts: "Too many failed attempts. Please request a new OTP.",
    };
    return c.json({ error: messages[result] ?? "Invalid OTP" }, 400);
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.phone, phone)).limit(1);
  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  await db.update(usersTable).set({ isVerified: true }).where(eq(usersTable.id, user.id));

  const token = await signToken({ userId: user.id, role: user.role });
  const refreshToken = await signRefreshToken({ userId: user.id });

  setAuthCookies(c, token, refreshToken);
  return c.json({
    user: buildUser({ ...user, isVerified: true }),
    token,
    refreshToken,
    message: "OTP verified successfully",
  });
});

router.post("/auth/resend-otp", async (c) => {
  const body = await c.req.json().catch(() => null);
  const phone = body?.phone;
  if (!phone) return c.json({ error: "phone is required" }, 400);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.phone, phone)).limit(1);
  if (!user) return c.json({ error: "User not found" }, 404);

  const otp = generateOtp();
  await storeOtp(phone, otp);
  await sendOtp(phone, otp);

  return c.json({ message: "OTP sent" });
});

router.post("/auth/refresh", async (c) => {
  const body = await c.req.json().catch(() => null);
  const incoming = body?.refreshToken ?? getRefreshTokenFromRequest(c);
  if (!incoming) return c.json({ error: "refreshToken is required" }, 400);

  let payload: { userId: number };
  try {
    payload = await verifyRefreshToken(incoming);
  } catch {
    return c.json({ error: "Invalid or expired refresh token" }, 401);
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
  if (!user) return c.json({ error: "User not found" }, 404);

  const token = await signToken({ userId: user.id, role: user.role });
  const refreshToken = await signRefreshToken({ userId: user.id });

  setAuthCookies(c, token, refreshToken);
  return c.json({ token, refreshToken });
});

router.post("/auth/logout", async (c) => {
  clearAuthCookies(c);
  return c.json({ message: "Logged out" });
});

router.get("/auth/me", requireAuth, async (c) => {
  const userId = c.get("userId");

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  return c.json(buildUser(user));
});

export default router;
