import { describe, it, expect } from "vitest";
import { stubKycProvider } from "./stub";

describe("stub kyc provider", () => {
  it("verifies a well-formed PAN", async () => {
    const r = await stubKycProvider.verifyPan("ABCDE1234F");
    expect(r.verified).toBe(true);
  });

  it("rejects a malformed PAN", async () => {
    const r = await stubKycProvider.verifyPan("not-a-pan");
    expect(r.verified).toBe(false);
  });

  it("aadhaar OTP round-trip succeeds with 123456", async () => {
    const init = await stubKycProvider.initAadhaarOtp("123456789012");
    const verified = await stubKycProvider.verifyAadhaarOtp(init.referenceId, "123456");
    expect(verified.verified).toBe(true);
    expect(verified.aadhaarLast4).toBe("9012");
  });

  it("aadhaar OTP fails with wrong code", async () => {
    const init = await stubKycProvider.initAadhaarOtp("123456789012");
    const verified = await stubKycProvider.verifyAadhaarOtp(init.referenceId, "000000");
    expect(verified.verified).toBe(false);
  });
});
