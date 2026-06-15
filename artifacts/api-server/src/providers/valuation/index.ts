import { heuristicValuationEngine } from "./heuristic";
import type { ValuationEngine } from "./types";

export type { ValuationEngine, ValuationInput, ValuationResult } from "./types";

let cached: ValuationEngine | null = null;

export function getValuationEngine(): ValuationEngine {
  if (cached) return cached;
  // Future: VALUATION_ENGINE=ml_v1 → load an ML adapter that hits an
  // internal model server. Today only the heuristic exists.
  cached = heuristicValuationEngine;
  return cached;
}
