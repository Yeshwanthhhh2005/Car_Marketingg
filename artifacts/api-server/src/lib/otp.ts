import { getCache } from "./cache";
import { logger } from "./logger";

const OTP_TTL_SECONDS = 10 * 60;
const MAX_ATTEMPTS = 5;

interface OtpEntry {
  code: string;
  attempts: number;
}

function key(phone: string) {
  return `otp:${phone}`;
}

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function storeOtp(phone: string, code: string): Promise<void> {
  const cache = await getCache();
  const entry: OtpEntry = { code, attempts: 0 };
  await cache.set(key(phone), JSON.stringify(entry), OTP_TTL_SECONDS);
}

export async function verifyOtp(
  phone: string,
  code: string,
): Promise<"valid" | "invalid" | "expired" | "too_many_attempts"> {
  const cache = await getCache();
  const raw = await cache.get(key(phone));
  if (!raw) return "expired";

  const entry: OtpEntry = JSON.parse(raw);
  if (entry.attempts >= MAX_ATTEMPTS) {
    return "too_many_attempts";
  }

  entry.attempts++;
  if (entry.code !== code) {
    await cache.set(key(phone), JSON.stringify(entry), OTP_TTL_SECONDS);
    return "invalid";
  }

  await cache.del(key(phone));
  return "valid";
}

export async function sendOtp(phone: string, otp: string): Promise<void> {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;

  if (!authKey || !templateId) {
    logger.info({ phone, otp }, "[DEV] OTP (MSG91 not configured)");
    return;
  }

  const e164 = phone.startsWith("+") ? phone.slice(1) : `91${phone.replace(/^0/, "")}`;

  const res = await fetch("https://api.msg91.com/api/v5/otp", {
    method: "POST",
    headers: { "Content-Type": "application/json", authkey: authKey },
    body: JSON.stringify({ template_id: templateId, mobile: e164, otp }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`MSG91 error: ${body}`);
  }
}
