// In-memory OTP store. Replace with Redis in production for multi-instance deployments.
const otpStore = new Map<string, { code: string; expiresAt: number; attempts: number }>();

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function storeOtp(phone: string, code: string): void {
  otpStore.set(phone, { code, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });
}

export function verifyOtp(phone: string, code: string): "valid" | "invalid" | "expired" | "too_many_attempts" {
  const entry = otpStore.get(phone);
  if (!entry) return "invalid";
  if (Date.now() > entry.expiresAt) { otpStore.delete(phone); return "expired"; }
  if (entry.attempts >= MAX_ATTEMPTS) return "too_many_attempts";

  entry.attempts++;
  if (entry.code !== code) return "invalid";

  otpStore.delete(phone);
  return "valid";
}

// Send OTP via MSG91 if configured, otherwise log to console (dev mode)
export async function sendOtp(phone: string, otp: string): Promise<void> {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;

  if (!authKey || !templateId) {
    console.log(`[DEV] OTP for ${phone}: ${otp}`);
    return;
  }

  const e164 = phone.startsWith("+") ? phone.slice(1) : `91${phone.replace(/^0/, "")}`;

  const res = await fetch("https://api.msg91.com/api/v5/otp", {
    method: "POST",
    headers: { "Content-Type": "application/json", authkey: authKey },
    body: JSON.stringify({
      template_id: templateId,
      mobile: e164,
      otp,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`MSG91 error: ${body}`);
  }
}
