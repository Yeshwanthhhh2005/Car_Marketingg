import { randomUUID } from "node:crypto";
import { logger } from "../../lib/logger";
import type { LendingProvider, LoanApplicationResult } from "./types";

// Stub lending provider. Approves loans where requested EMI is below 40%
// of declared monthly income (a common bank rule of thumb), otherwise
// rejects. Real partners do this server-side with bureau pulls.

const PARTNER_BANKS = ["HDFC Bank", "ICICI Bank", "Axis Bank", "SBI"];
const lastResults = new Map<string, LoanApplicationResult>();

function emi(principal: number, ratePct: number, tenureMonths: number): number {
  const r = ratePct / 12 / 100;
  return Math.round((principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1));
}

export const stubLendingProvider: LendingProvider = {
  name: "stub",

  async submitApplication(input) {
    const partnerApplicationId = `STUB-${randomUUID().slice(0, 8).toUpperCase()}`;
    const partnerBank = PARTNER_BANKS[input.applicationId % PARTNER_BANKS.length];
    const proposedRate = 9.0;
    const monthlyEmi = emi(input.loanAmount, proposedRate, input.tenureMonths);

    let result: LoanApplicationResult;
    if (input.monthlyIncome <= 0 || monthlyEmi > input.monthlyIncome * 0.4) {
      result = {
        status: "rejected",
        partnerBank,
        partnerApplicationId,
        approvedAmount: null,
        approvedRate: null,
        rejectionReason: "EMI exceeds 40% of declared monthly income (FOIR rule)",
        raw: { stub: true, monthlyEmi, monthlyIncome: input.monthlyIncome },
      };
    } else {
      result = {
        status: "approved",
        partnerBank,
        partnerApplicationId,
        approvedAmount: input.loanAmount,
        approvedRate: proposedRate,
        rejectionReason: null,
        raw: { stub: true, monthlyEmi, partnerBank },
      };
    }
    lastResults.set(partnerApplicationId, result);
    logger.warn(
      { partnerApplicationId, status: result.status },
      "[STUB LENDING] Application processed — no real bank integration. Set LENDING_PROVIDER for live partners.",
    );
    return result;
  },

  async fetchStatus(partnerApplicationId) {
    const cached = lastResults.get(partnerApplicationId);
    if (!cached) {
      return {
        status: "submitted",
        partnerBank: "Unknown",
        partnerApplicationId,
        approvedAmount: null,
        approvedRate: null,
        rejectionReason: null,
        raw: { stub: true, note: "Application not in memory (server restarted)" },
      };
    }
    return cached;
  },
};
