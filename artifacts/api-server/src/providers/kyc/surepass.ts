import { logger } from "../../lib/logger";
import type {
  AadhaarOtpInitResult,
  AadhaarVerifyResult,
  DlVerifyResult,
  KycProvider,
  PanVerifyResult,
} from "./types";

// Surepass KYC — same vendor as the Vahan provider, separate endpoints.
// Docs: https://docs.surepass.io
//   PAN:        POST /api/v1/pan/pan
//   Aadhaar:    POST /api/v1/aadhaar-v2/generate-otp  (then submit-otp)
//   DL:         POST /api/v1/driving-license/driving-license

function baseUrl() {
  return process.env.SUREPASS_BASE_URL ?? "https://kyc-api.surepass.io";
}

function authHeader() {
  const key = process.env.SUREPASS_API_KEY;
  if (!key) throw new Error("SUREPASS_API_KEY must be set");
  return { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

async function callJson<T = any>(path: string, body: object): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(body),
  });
  const json: any = await res.json();
  if (!res.ok || (json && json.success === false)) {
    logger.error({ path, status: res.status, json }, "Surepass KYC call failed");
    throw new Error(`Surepass error: ${json?.message ?? res.statusText}`);
  }
  return json;
}

export const surepassKycProvider: KycProvider = {
  name: "surepass",

  async verifyPan(pan): Promise<PanVerifyResult> {
    const json: any = await callJson("/api/v1/pan/pan", { id_number: pan });
    const d = json.data ?? {};
    return {
      verified: Boolean(d.full_name),
      pan: d.pan_number ?? pan,
      name: d.full_name ?? null,
      panType: (d.category ?? "individual").toLowerCase(),
      raw: json,
    };
  },

  async initAadhaarOtp(aadhaar): Promise<AadhaarOtpInitResult> {
    const json: any = await callJson("/api/v1/aadhaar-v2/generate-otp", { id_number: aadhaar });
    return {
      referenceId: json?.data?.client_id ?? "",
      raw: json,
    };
  },

  async verifyAadhaarOtp(referenceId, otp): Promise<AadhaarVerifyResult> {
    const json: any = await callJson("/api/v1/aadhaar-v2/submit-otp", {
      client_id: referenceId,
      otp,
    });
    const d = json.data ?? {};
    const aadhaar: string = d.aadhaar_number ?? "";
    return {
      verified: Boolean(d.full_name),
      aadhaarLast4: aadhaar.slice(-4),
      name: d.full_name ?? null,
      dob: d.dob ?? null,
      gender: d.gender ?? null,
      address: d.address ? Object.values(d.address).filter(Boolean).join(", ") : null,
      raw: json,
    };
  },

  async verifyDl(dlNumber, dob): Promise<DlVerifyResult> {
    const json: any = await callJson("/api/v1/driving-license/driving-license", {
      id_number: dlNumber,
      dob,
    });
    const d = json.data ?? {};
    return {
      verified: Boolean(d.name),
      dlNumber: d.license_number ?? dlNumber,
      name: d.name ?? null,
      dob: d.dob ?? dob,
      expiry: d.doe ?? null,
      raw: json,
    };
  },
};
