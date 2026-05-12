import { createMiddleware } from "hono/factory";
import { verifyToken } from "../lib/jwt";

export type AuthVariables = {
  userId: number;
  userRole: string;
};

export const requireAuth = createMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const auth = c.req.header("Authorization");
    if (!auth?.startsWith("Bearer ")) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    try {
      const token = auth.slice(7);
      const payload = await verifyToken(token);
      c.set("userId", payload.userId);
      c.set("userRole", payload.role);
      await next();
    } catch {
      return c.json({ error: "Invalid or expired token" }, 401);
    }
  },
);

export const requireAdmin = createMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const role = c.get("userRole");
    if (role !== "admin") {
      return c.json({ error: "Forbidden: admin access required" }, 403);
    }
    await next();
  },
);
