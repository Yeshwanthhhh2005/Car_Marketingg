import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db, carsTable } from "@workspace/db";
import type { ValuationEngine, ValuationInput, ValuationResult } from "./types";

// Heuristic valuation:
//   1. Pick a brand+model base price (or fall back to brand average).
//   2. Apply depreciation (faster early years, slower later — broadly matches
//      Indian used-car market behavior).
//   3. Adjust for kilometres driven (against vehicle's expected km/year).
//   4. Adjust for fuel type, transmission, ownership chain, inspection score.
//   5. Query our own `cars` table for comparable listings; if we have ≥3
//      comps, blend the heuristic with the median comp price.
//
// Confidence scales with how many comps we found. modelVersion bumps when
// any factor changes so cached predictions can be invalidated.

const MODEL_VERSION = "heuristic-2026.05";

// Approximate ex-showroom price by brand+model (top trims). Used as the
// starting point for depreciation. Rough — meant to be replaced by a
// real price-master table or ML model. Fall back to BRAND_AVG if not
// listed.
const MODEL_BASE_PRICE: Record<string, number> = {
  "maruti suzuki|swift": 700000,
  "maruti suzuki|baleno": 800000,
  "maruti suzuki|brezza": 1100000,
  "maruti suzuki|wagon r": 600000,
  "maruti suzuki|alto": 450000,
  "hyundai|creta": 1400000,
  "hyundai|i20": 800000,
  "hyundai|venue": 1000000,
  "hyundai|verna": 1200000,
  "tata|nexon": 1100000,
  "tata|nexon ev": 1700000,
  "tata|punch": 800000,
  "tata|harrier": 1800000,
  "honda|city": 1300000,
  "honda|amaze": 800000,
  "toyota|innova crysta": 2200000,
  "toyota|fortuner": 4500000,
  "toyota|glanza": 800000,
  "kia|seltos": 1500000,
  "kia|sonet": 1100000,
  "mahindra|xuv700": 2200000,
  "mahindra|thar": 1700000,
  "mahindra|scorpio n": 2000000,
  "volkswagen|virtus": 1400000,
  "volkswagen|taigun": 1500000,
  "skoda|kushaq": 1500000,
  "bmw|3 series": 5500000,
  "bmw|x1": 5000000,
  "mercedes-benz|c-class": 6500000,
  "mercedes-benz|gla": 5500000,
  "audi|a4": 5000000,
  "audi|q3": 5500000,
  "jeep|compass": 2500000,
};

const BRAND_AVG: Record<string, number> = {
  "maruti suzuki": 700000,
  hyundai: 1000000,
  tata: 1100000,
  honda: 1100000,
  toyota: 1500000,
  kia: 1300000,
  mahindra: 1500000,
  volkswagen: 1300000,
  skoda: 1500000,
  jeep: 2200000,
  bmw: 5500000,
  "mercedes-benz": 6500000,
  audi: 5500000,
  "land rover": 8000000,
};

function basePrice(brand: string, model: string): { value: number; source: "model" | "brand" | "default" } {
  const key = `${brand.toLowerCase()}|${model.toLowerCase()}`;
  if (key in MODEL_BASE_PRICE) return { value: MODEL_BASE_PRICE[key], source: "model" };
  const ba = BRAND_AVG[brand.toLowerCase()];
  if (ba) return { value: ba, source: "brand" };
  return { value: 800000, source: "default" };
}

// Indian used-car depreciation curve (rule of thumb): ~15% in year 1,
// then ~10% / year through year 5, slowing afterwards. Returns a
// retention factor (0–1).
function depreciationFactor(ageYears: number): number {
  if (ageYears <= 0) return 1;
  let retained = 1;
  for (let y = 1; y <= ageYears; y++) {
    if (y === 1) retained *= 0.85;
    else if (y <= 5) retained *= 0.9;
    else if (y <= 10) retained *= 0.93;
    else retained *= 0.95;
  }
  return Math.max(0.15, retained);
}

function kmFactor(kmDriven: number, ageYears: number): number {
  // Expected lifetime kms at current age (15k/year average in India).
  const expected = Math.max(15000, ageYears * 15000);
  const ratio = kmDriven / expected;
  // 1.0 at expected kms, scales down (high mileage) or up (low mileage).
  // Clamped to keep extreme cases sane.
  if (ratio < 0.5) return 1.08;
  if (ratio < 0.8) return 1.04;
  if (ratio < 1.2) return 1.0;
  if (ratio < 1.6) return 0.92;
  if (ratio < 2.0) return 0.85;
  return 0.75;
}

function fuelFactor(fuel: string): number {
  switch (fuel.toLowerCase()) {
    case "electric": return 1.05;
    case "diesel": return 1.03;
    case "cng": return 0.98;
    case "hybrid": return 1.05;
    default: return 1.0;
  }
}

function transmissionFactor(t: string): number {
  return t.toLowerCase() === "automatic" ? 1.06 : 1.0;
}

function ownershipFactor(o?: number): number {
  if (!o || o <= 1) return 1.0;
  if (o === 2) return 0.95;
  if (o === 3) return 0.88;
  return 0.8;
}

function inspectionFactor(score?: number): number {
  if (score == null) return 1.0;
  // 50 = neutral, 100 = +5%, 0 = -10%
  if (score >= 90) return 1.05;
  if (score >= 75) return 1.02;
  if (score >= 50) return 1.0;
  if (score >= 30) return 0.95;
  return 0.9;
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export const heuristicValuationEngine: ValuationEngine = {
  name: "heuristic",

  async valuate(input: ValuationInput): Promise<ValuationResult> {
    const ageYears = Math.max(0, new Date().getFullYear() - input.year);
    const { value: base, source } = basePrice(input.brand, input.model);

    const fDepr = depreciationFactor(ageYears);
    const fKm = kmFactor(input.kmDriven, ageYears);
    const fFuel = fuelFactor(input.fuelType);
    const fTrans = transmissionFactor(input.transmission);
    const fOwn = ownershipFactor(input.ownership);
    const fInsp = inspectionFactor(input.inspectionScore);

    let heuristic = base * fDepr * fKm * fFuel * fTrans * fOwn * fInsp;

    // Pull comparable listings from our own catalogue: same brand+model,
    // year ±1, kms ±30%. We blend if we have enough.
    const yearLow = input.year - 1;
    const yearHigh = input.year + 1;
    const kmLow = Math.max(0, Math.round(input.kmDriven * 0.7));
    const kmHigh = Math.round(input.kmDriven * 1.3);
    const comps = await db
      .select({
        title: carsTable.title,
        price: carsTable.price,
        kmDriven: carsTable.kmDriven,
        year: carsTable.year,
      })
      .from(carsTable)
      .where(
        and(
          sql`lower(${carsTable.brand}) = lower(${input.brand})`,
          sql`lower(${carsTable.model}) = lower(${input.model})`,
          gte(carsTable.year, yearLow),
          lte(carsTable.year, yearHigh),
          gte(carsTable.kmDriven, kmLow),
          lte(carsTable.kmDriven, kmHigh),
        ),
      )
      .orderBy(desc(carsTable.createdAt))
      .limit(8);

    let blended = heuristic;
    let confidence = 0.55;
    if (comps.length >= 3) {
      const compMedian = median(comps.map((c) => c.price));
      // 60% weight to comps, 40% to heuristic when we have data.
      blended = compMedian * 0.6 + heuristic * 0.4;
      confidence = Math.min(0.9, 0.6 + comps.length * 0.04);
    } else if (comps.length > 0) {
      const compMedian = median(comps.map((c) => c.price));
      blended = compMedian * 0.3 + heuristic * 0.7;
      confidence = 0.65;
    } else if (source === "model") {
      confidence = 0.6;
    } else if (source === "brand") {
      confidence = 0.5;
    } else {
      confidence = 0.4;
    }

    const estimated = Math.round(blended);
    const factors: string[] = [
      `${ageYears}-year-old vehicle`,
      `${input.kmDriven.toLocaleString("en-IN")} km driven`,
      `${input.fuelType} ${input.transmission}`,
    ];
    if (input.ownership && input.ownership > 1) factors.push(`${input.ownership}${["", "st", "nd", "rd"][input.ownership] ?? "th"} owner`);
    if (input.inspectionScore != null) factors.push(`Inspection score ${input.inspectionScore}/100`);
    if (comps.length > 0) factors.push(`${comps.length} comparable listings on AutoPrime`);
    if (source !== "model") factors.push("Model not in price-master — accuracy reduced");

    const marketTrend: "rising" | "stable" | "falling" = ageYears < 3 ? "rising" : ageYears < 6 ? "stable" : "falling";

    return {
      estimatedValue: estimated,
      estimatedMin: Math.round(estimated * (confidence > 0.7 ? 0.93 : 0.88)),
      estimatedMax: Math.round(estimated * (confidence > 0.7 ? 1.07 : 1.12)),
      confidence,
      factors,
      marketTrend,
      comps: comps.slice(0, 5),
      modelVersion: MODEL_VERSION,
    };
  },
};
