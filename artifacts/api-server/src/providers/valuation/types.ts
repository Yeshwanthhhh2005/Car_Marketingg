// Pluggable valuation engine. Today the heuristic implementation is
// the production default. A future ML backend (xgboost / vendor like
// CarTrade Tech) drops in by implementing this interface.

export interface ValuationInput {
  brand: string;
  model: string;
  year: number;
  kmDriven: number;
  fuelType: "petrol" | "diesel" | "electric" | "cng" | "hybrid" | string;
  transmission: "manual" | "automatic" | string;
  city?: string;
  ownership?: number; // 1, 2, 3...
  variant?: string;
  // Inspection score 0–100, if available
  inspectionScore?: number;
}

export interface ValuationResult {
  estimatedValue: number;
  estimatedMin: number;
  estimatedMax: number;
  // 0-1, vendor-defined
  confidence: number;
  factors: string[];
  marketTrend: "rising" | "stable" | "falling";
  // Comparable listings the engine used (for transparency)
  comps?: Array<{ title: string; price: number; kmDriven: number; year: number }>;
  modelVersion: string;
}

export interface ValuationEngine {
  name: string;
  valuate(input: ValuationInput): Promise<ValuationResult>;
}
