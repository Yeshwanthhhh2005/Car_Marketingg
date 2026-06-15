import { logger } from "../../lib/logger";
import { stubKycProvider } from "./stub";
import { surepassKycProvider } from "./surepass";
import type { KycProvider } from "./types";

export type {
  KycProvider,
  PanVerifyResult,
  AadhaarOtpInitResult,
  AadhaarVerifyResult,
  DlVerifyResult,
} from "./types";

let cached: KycProvider | null = null;

export function getKycProvider(): KycProvider {
  if (cached) return cached;
  const choice = (process.env.KYC_PROVIDER ?? "auto").toLowerCase();

  if (choice === "surepass" || (choice === "auto" && process.env.SUREPASS_API_KEY)) {
    cached = surepassKycProvider;
    logger.info({ provider: "surepass" }, "KYC provider selected");
  } else {
    cached = stubKycProvider;
    if (choice !== "stub") {
      logger.warn(
        "KYC provider falling back to stub. Set KYC_PROVIDER=surepass and SUREPASS_API_KEY for real verification.",
      );
    }
  }
  return cached;
}
