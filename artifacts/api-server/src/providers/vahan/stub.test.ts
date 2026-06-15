import { describe, it, expect } from "vitest";
import { stubVahanProvider } from "./stub";

describe("stub vahan provider", () => {
  it("returns fixture data for a known reg", async () => {
    const r = await stubVahanProvider.lookupRc("MH01AB1234");
    expect(r.brand).toBe("Hyundai");
    expect(r.model).toBe("Creta");
    expect(r.year).toBe(2021);
  });

  it("normalises whitespace + case", async () => {
    const r = await stubVahanProvider.lookupRc("ka 05 cd 5678");
    expect(r.registrationNumber).toBe("KA05CD5678");
    expect(r.brand).toBe("Maruti Suzuki");
  });

  it("throws for unknown reg numbers", async () => {
    await expect(stubVahanProvider.lookupRc("XX99XX9999")).rejects.toThrow(/not found/i);
  });

  it("returns deterministic e-challans", async () => {
    const a = await stubVahanProvider.lookupEChallan("MH01AB1234");
    const b = await stubVahanProvider.lookupEChallan("MH01AB1234");
    expect(a.challans.length).toBe(b.challans.length);
  });
});
