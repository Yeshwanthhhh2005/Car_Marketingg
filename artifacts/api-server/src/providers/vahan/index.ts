import { logger } from "../../lib/logger";
import { stubVahanProvider } from "./stub";
import { surepassVahanProvider } from "./surepass";
import type { VahanProvider } from "./types";

export type { VahanProvider, RcLookupResult, EChallanResult, EChallan } from "./types";

let cached: VahanProvider | null = null;

export function getVahanProvider(): VahanProvider {
  if (cached) return cached;
  if (process.env.SUREPASS_API_KEY) {
    cached = surepassVahanProvider;
    logger.info({ provider: "surepass" }, "Vahan provider selected");
  } else {
    cached = stubVahanProvider;
    logger.warn("SUREPASS_API_KEY not set — using stub Vahan provider with fixtures.");
  }
  return cached;
}
