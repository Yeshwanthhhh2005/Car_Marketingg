import { describe, it, expect } from "vitest";
import { stubLendingProvider } from "./stub";

const baseInput = {
  applicationId: 1,
  user: { id: 1, name: "Test", email: null, phone: "+919999999999" },
  car: { id: 100, title: "Honda City 2020", price: 800000 },
  loanAmount: 600000,
  tenureMonths: 60,
  monthlyIncome: 60000,
  employmentType: "salaried" as const,
};

describe("stub lending provider (FOIR rule)", () => {
  it("approves when EMI < 40% of monthly income", async () => {
    const r = await stubLendingProvider.submitApplication(baseInput);
    expect(r.status).toBe("approved");
    expect(r.approvedAmount).toBe(600000);
    expect(r.approvedRate).toBeGreaterThan(0);
  });

  it("rejects when EMI exceeds 40% of monthly income", async () => {
    const r = await stubLendingProvider.submitApplication({
      ...baseInput,
      applicationId: 2,
      monthlyIncome: 10000, // way too low
    });
    expect(r.status).toBe("rejected");
    expect(r.rejectionReason).toMatch(/FOIR/i);
  });

  it("fetchStatus returns the same result", async () => {
    const r = await stubLendingProvider.submitApplication({ ...baseInput, applicationId: 3 });
    const again = await stubLendingProvider.fetchStatus(r.partnerApplicationId);
    expect(again.status).toBe(r.status);
  });
});
