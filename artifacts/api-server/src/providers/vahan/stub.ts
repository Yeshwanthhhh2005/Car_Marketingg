import { logger } from "../../lib/logger";
import type { EChallanResult, RcLookupResult, VahanProvider } from "./types";

// Stub Vahan provider — returns plausible data for a small set of test reg
// numbers. Used in dev / when SUREPASS_API_KEY is missing. Logs a warning
// loudly so nobody mistakes this for real RTO data.

const FIXTURES: Record<string, Partial<RcLookupResult>> = {
  MH01AB1234: {
    ownerName: "Rohan Sharma",
    brand: "Hyundai", model: "Creta", variant: "SX 1.5", year: 2021,
    fuelType: "Petrol", bodyType: "SUV",
    rtoCode: "MH01", rtoName: "Mumbai Central RTO",
    insuranceValid: true, insuranceExpiry: "2026-08-12",
  },
  KA05CD5678: {
    ownerName: "Priya Iyer",
    brand: "Maruti Suzuki", model: "Swift", variant: "VXi", year: 2020,
    fuelType: "Petrol", bodyType: "Hatchback",
    rtoCode: "KA05", rtoName: "Bengaluru East RTO",
    insuranceValid: true, insuranceExpiry: "2026-03-22",
  },
  DL01EF9999: {
    ownerName: "Arjun Mehta",
    brand: "Tata", model: "Nexon EV", variant: "XZ+ Lux", year: 2022,
    fuelType: "Electric", bodyType: "SUV",
    rtoCode: "DL01", rtoName: "Delhi Central RTO",
    insuranceValid: true, insuranceExpiry: "2027-01-05",
  },
};

export const stubVahanProvider: VahanProvider = {
  name: "stub",

  async lookupRc(reg): Promise<RcLookupResult> {
    const key = reg.replace(/\s/g, "").toUpperCase();
    const f = FIXTURES[key];
    logger.warn({ reg: key }, "[STUB VAHAN] RC lookup — not real RTO data. Set SUREPASS_API_KEY to use live data.");
    if (!f) {
      throw new Error("Vehicle not found in stub fixtures. Configure SUREPASS_API_KEY for live RTO lookups.");
    }
    return {
      registrationNumber: key,
      ownerName: f.ownerName ?? null,
      brand: f.brand ?? null,
      model: f.model ?? null,
      variant: f.variant ?? null,
      year: f.year ?? null,
      fuelType: f.fuelType ?? null,
      bodyType: f.bodyType ?? null,
      engineNumber: null,
      chassisNumber: null,
      registeredAt: f.year ? `${f.year}-01-15` : null,
      rtoCode: f.rtoCode ?? null,
      rtoName: f.rtoName ?? null,
      insuranceValid: f.insuranceValid ?? null,
      insuranceExpiry: f.insuranceExpiry ?? null,
      pucExpiry: f.insuranceExpiry ?? null,
      raw: { stub: true, fixture: key },
    };
  },

  async lookupEChallan(reg): Promise<EChallanResult> {
    const key = reg.replace(/\s/g, "").toUpperCase();
    logger.warn({ reg: key }, "[STUB VAHAN] e-Challan lookup — not real data.");
    // Deterministic fake challan list
    const seed = [...key].reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const count = seed % 3;
    const challans = Array.from({ length: count }, (_, i) => ({
      challanNumber: `FAKE${seed}${i}`,
      date: new Date(Date.now() - i * 30 * 86_400_000).toISOString().slice(0, 10),
      amount: 500 * (i + 1),
      status: "pending" as const,
      offence: ["Over-speeding", "Signal jumping", "No helmet"][i % 3],
      location: "Demo location",
    }));
    return {
      registrationNumber: key,
      challans,
      totalPending: challans.reduce((s, c) => s + c.amount, 0),
      raw: { stub: true },
    };
  },
};
