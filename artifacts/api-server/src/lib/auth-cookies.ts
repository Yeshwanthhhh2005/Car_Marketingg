import type { Context } from "hono";
import { setCookie, deleteCookie, getCookie } from "hono/cookie";
import { randomBytes } from "node:crypto";

export const ACCESS_COOKIE = "ap_access";
export const REFRESH_COOKIE = "ap_refresh";
export const CSRF_COOKIE = "ap_csrf";

const ACCESS_TTL = 15 * 60;
const REFRESH_TTL = 30 * 24 * 60 * 60;

const isProd = () => process.env.NODE_ENV === "production";

const cookieOpts = (ttlSeconds: number, httpOnly = true) => ({
  httpOnly,
  secure: isProd(),
  sameSite: "Lax" as const,
  path: "/",
  maxAge: ttlSeconds,
});

export function setAuthCookies(c: Context, accessToken: string, refreshToken: string) {
  setCookie(c, ACCESS_COOKIE, accessToken, cookieOpts(ACCESS_TTL));
  setCookie(c, REFRESH_COOKIE, refreshToken, cookieOpts(REFRESH_TTL));
  // CSRF: readable by JS so frontend can echo it in a header. Double-submit pattern.
  const csrf = randomBytes(24).toString("base64url");
  setCookie(c, CSRF_COOKIE, csrf, cookieOpts(REFRESH_TTL, false));
}

export function clearAuthCookies(c: Context) {
  deleteCookie(c, ACCESS_COOKIE, { path: "/" });
  deleteCookie(c, REFRESH_COOKIE, { path: "/" });
  deleteCookie(c, CSRF_COOKIE, { path: "/" });
}

export function getAccessTokenFromRequest(c: Context): string | null {
  const cookieToken = getCookie(c, ACCESS_COOKIE);
  if (cookieToken) return cookieToken;
  const auth = c.req.header("Authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  return null;
}

export function getRefreshTokenFromRequest(c: Context): string | null {
  const cookieToken = getCookie(c, REFRESH_COOKIE);
  if (cookieToken) return cookieToken;
  return null;
}

export function verifyCsrf(c: Context): boolean {
  const method = c.req.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return true;
  // CSRF only applies when auth is via cookie. Bearer-token requests are exempt.
  if (!getCookie(c, ACCESS_COOKIE)) return true;
  const cookieCsrf = getCookie(c, CSRF_COOKIE);
  const headerCsrf = c.req.header("x-csrf-token");
  if (!cookieCsrf || !headerCsrf) return false;
  return cookieCsrf === headerCsrf;
}
