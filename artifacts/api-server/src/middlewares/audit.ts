import { createMiddleware } from "hono/factory";
import { db, auditLogTable } from "@workspace/db";
import type { AuthVariables } from "./auth";

interface AuditOptions {
  action: string;
  resource: string;
  getResourceId?: (c: any) => string | undefined;
  getBefore?: (c: any) => Promise<unknown>;
}

export function auditLog(opts: AuditOptions) {
  return createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const before = opts.getBefore ? await opts.getBefore(c).catch(() => null) : undefined;
    await next();
    // Only log successful mutating requests
    if (c.res.status >= 200 && c.res.status < 300) {
      const adminId = c.get("userId");
      const resourceId = opts.getResourceId?.(c);
      let after: unknown;
      try {
        const clone = c.res.clone();
        after = await clone.json();
      } catch {
        after = null;
      }
      db.insert(auditLogTable)
        .values({ adminId, action: opts.action, resource: opts.resource, resourceId, before, after })
        .catch(() => {});
    }
  });
}
