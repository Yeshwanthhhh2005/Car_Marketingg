import { randomUUID } from "node:crypto";
import { logger } from "../../lib/logger";
import { getCache } from "../../lib/cache";
import type { KycProvider } from "./types";

// Stub KYC: deterministic, never hits a real KYC vendor. Stores pending
// Aadhaar OTPs in the shared cache so multi-instance deployments still work.

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const AADHAAR_REGEX = /^\d{12}$/;
const DL_REGEX = /^[A-Z]{2}\d{2}\s?\d{4}\s?\d{7}$/;

export const stubKycProvider: KycProvider = {
  name: "stub",

  async verifyPan(pan) {
    const clean = pan.replace(/\s/g, "").toUpperCase();
    logger.warn({ pan: clean }, "[STUB KYC] PAN verify — set KYC_PROVIDER for real verification.");
    return {
      verified: PAN_REGEX.test(clean),
      pan: clean,
      name: PAN_REGEX.test(clean) ? "Demo User" : null,
      panType: "individual",
      raw: { stub: true },
    };
  },

  async initAadhaarOtp(aadhaar) {
    if (!AADHAAR_REGEX.test(aadhaar.replace(/\s/g, ""))) {
      throw new Error("Invalid Aadhaar number");
    }
    const referenceId = `stub_aadhaar_${randomUUID()}`;
    const cache = await getCache();
    // OTP `123456` always works in stub.
    await cache.set(`stub_aadhaar:${referenceId}`, aadhaar.replace(/\s/g, ""), 600);
    logger.warn({ referenceId }, "[STUB KYC] Aadhaar OTP initiated. Use OTP `123456` to verify.");
    return { referenceId, raw: { stub: true } };
  },

  async verifyAadhaarOtp(referenceId, otp) {
    const cache = await getCache();
    const aadhaar = await cache.get(`stub_aadhaar:${referenceId}`);
    if (!aadhaar) throw new Error("Aadhaar OTP session expired or unknown");
    if (otp !== "123456") {
      return {
        verified: false,
        aadhaarLast4: aadhaar.slice(-4),
        name: null,
        dob: null,
        gender: null,
        address: null,
        raw: { stub: true, reason: "wrong_otp" },
      };
    }
    await cache.del(`stub_aadhaar:${referenceId}`);
    return {
      verified: true,
      aadhaarLast4: aadhaar.slice(-4),
      name: "Demo User",
      dob: "1990-01-01",
      gender: "M",
      address: "Demo address, Bengaluru",
      raw: { stub: true },
    };
  },

  async verifyDl(dlNumber, dob) {
    const clean = dlNumber.replace(/\s/g, "").toUpperCase();
    logger.warn({ dl: clean }, "[STUB KYC] DL verify — not real RTO data.");
    return {
      verified: DL_REGEX.test(dlNumber.toUpperCase()),
      dlNumber: clean,
      name: "Demo User",
      dob,
      expiry: "2030-12-31",
      raw: { stub: true },
    };
  },
};
