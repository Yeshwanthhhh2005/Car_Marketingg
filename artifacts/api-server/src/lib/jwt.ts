import { SignJWT, jwtVerify } from "jose";

const isProd = process.env.NODE_ENV === "production";

function loadSecret(envVar: string, devFallback: string): Uint8Array {
  const raw = process.env[envVar];
  if (!raw) {
    if (isProd) {
      throw new Error(
        `${envVar} must be set in production. Run "pnpm --filter @workspace/api-server run rotate-secrets" to generate one.`,
      );
    }
    return new TextEncoder().encode(devFallback);
  }
  if (raw.length < 32 && isProd) {
    throw new Error(`${envVar} must be at least 32 characters in production`);
  }
  return new TextEncoder().encode(raw);
}

const secret = loadSecret("JWT_SECRET", "dev-secret-key-change-in-production");
const refreshSecret = loadSecret("JWT_REFRESH_SECRET", "dev-refresh-secret-change-in-production");

export interface JwtPayload {
  userId: number;
  role: string;
}

export async function signToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, secret);
  return payload as unknown as JwtPayload;
}

export async function signRefreshToken(payload: { userId: number }): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(refreshSecret);
}

export async function verifyRefreshToken(token: string): Promise<{ userId: number }> {
  const { payload } = await jwtVerify(token, refreshSecret);
  return payload as unknown as { userId: number };
}
