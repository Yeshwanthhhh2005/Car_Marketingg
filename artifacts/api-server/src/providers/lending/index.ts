import { logger } from "../../lib/logger";
import { stubLendingProvider } from "./stub";
import type { LendingProvider } from "./types";

export type { LendingProvider, LoanApplicationInput, LoanApplicationResult } from "./types";

let cached: LendingProvider | null = null;

export function getLendingProvider(): LendingProvider {
  if (cached) return cached;
  // Real partner adapters (HDFC, IDFC, Lendingkart) plug in here. Until
  // partner BAAS contracts are signed, only the stub is wired.
  const choice = (process.env.LENDING_PROVIDER ?? "stub").toLowerCase();
  if (choice !== "stub") {
    logger.warn(
      { requested: choice },
      "Requested lending provider not implemented yet — falling back to stub. Add an adapter under providers/lending/.",
    );
  }
  cached = stubLendingProvider;
  return cached;
}
