import { describe, it, expect } from "vitest";
import { generateOtp, storeOtp, verifyOtp } from "./otp";

describe("otp", () => {
  it("generates a 6-digit numeric OTP", () => {
    const otp = generateOtp();
    expect(otp).toMatch(/^\d{6}$/);
  });

  it("stores then verifies a code", async () => {
    const phone = "+919999900001";
    const code = "123456";
    await storeOtp(phone, code);
    expect(await verifyOtp(phone, code)).toBe("valid");
  });

  it("rejects a wrong code and increments attempts", async () => {
    const phone = "+919999900002";
    await storeOtp(phone, "111111");
    expect(await verifyOtp(phone, "999999")).toBe("invalid");
    expect(await verifyOtp(phone, "999999")).toBe("invalid");
  });

  it("returns expired when no code is stored", async () => {
    expect(await verifyOtp("+919999900099", "000000")).toBe("expired");
  });

  it("locks after 5 failed attempts", async () => {
    const phone = "+919999900003";
    await storeOtp(phone, "555555");
    for (let i = 0; i < 5; i++) {
      await verifyOtp(phone, "000000");
    }
    expect(await verifyOtp(phone, "000000")).toBe("too_many_attempts");
    // Even the right code should now be locked out
    expect(await verifyOtp(phone, "555555")).toBe("too_many_attempts");
  });

  it("clears the entry on success", async () => {
    const phone = "+919999900004";
    await storeOtp(phone, "777777");
    expect(await verifyOtp(phone, "777777")).toBe("valid");
    expect(await verifyOtp(phone, "777777")).toBe("expired");
  });
});
