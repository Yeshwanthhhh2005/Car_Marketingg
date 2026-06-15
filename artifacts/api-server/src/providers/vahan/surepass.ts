import { logger } from "../../lib/logger";
import type { EChallanResult, RcLookupResult, VahanProvider } from "./types";

// Surepass — https://docs.surepass.io
// RC:        POST /api/v1/rc/rc-full
// e-Challan: POST /api/v1/challan/challan
// Auth:      Bearer token in `Authorization` header

function baseUrl(): string {
  return process.env.SUREPASS_BASE_URL ?? "https://kyc-api.surepass.io";
}

function authHeader() {
  const key = process.env.SUREPASS_API_KEY;
  if (!key) throw new Error("SUREPASS_API_KEY must be set");
  return { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

export const surepassVahanProvider: VahanProvider = {
  name: "surepass",

  async lookupRc(registrationNumber): Promise<RcLookupResult> {
    const res = await fetch(`${baseUrl()}/api/v1/rc/rc-full`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify({ id_number: registrationNumber }),
    });

    const json: any = await res.json();
    if (!res.ok || !json?.data) {
      logger.error({ status: res.status, json }, "Surepass RC lookup failed");
      throw new Error(`Surepass error: ${json?.message ?? res.statusText}`);
    }

    const d = json.data;
    return {
      registrationNumber: d.rc_number ?? registrationNumber,
      ownerName: d.owner_name ?? null,
      brand: d.maker_description ?? d.maker ?? null,
      model: d.model ?? null,
      variant: d.variant ?? null,
      year: d.manufacturing_date_year ? Number(d.manufacturing_date_year) : null,
      fuelType: d.fuel_type ?? null,
      bodyType: d.body_type ?? null,
      engineNumber: d.engine_number ?? null,
      chassisNumber: d.chassis_number ?? null,
      registeredAt: d.registration_date ?? null,
      rtoCode: d.rto_code ?? null,
      rtoName: d.registered_at ?? null,
      insuranceValid: d.insurance_validity
        ? new Date(d.insurance_validity).getTime() > Date.now()
        : null,
      insuranceExpiry: d.insurance_validity ?? null,
      pucExpiry: d.puc_validity ?? null,
      raw: json,
    };
  },

  async lookupEChallan(registrationNumber): Promise<EChallanResult> {
    const res = await fetch(`${baseUrl()}/api/v1/challan/challan`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify({ vehicle_id: registrationNumber }),
    });

    const json: any = await res.json();
    if (!res.ok || !json?.data) {
      logger.error({ status: res.status, json }, "Surepass e-challan lookup failed");
      throw new Error(`Surepass error: ${json?.message ?? res.statusText}`);
    }

    const challans = (json.data.challans ?? []).map((c: any) => ({
      challanNumber: c.challan_no ?? c.challan_id ?? "",
      date: c.challan_date ?? c.date ?? "",
      amount: Number(c.amount ?? 0),
      status: (c.challan_status ?? "pending").toLowerCase() as "pending" | "paid" | "disposed",
      offence: c.offences?.join?.(", ") ?? c.offence ?? "Unknown",
      location: c.area ?? c.location ?? null,
    }));

    return {
      registrationNumber,
      challans,
      totalPending: challans
        .filter((c: { status: string; amount: number }) => c.status === "pending")
        .reduce((s: number, c: { amount: number }) => s + c.amount, 0),
      raw: json,
    };
  },
};
