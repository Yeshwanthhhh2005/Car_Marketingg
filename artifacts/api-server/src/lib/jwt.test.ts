import { describe, it, expect } from "vitest";
import { signToken, verifyToken, signRefreshToken, verifyRefreshToken } from "./jwt";

describe("jwt", () => {
  it("signs and verifies an access token", async () => {
    const token = await signToken({ userId: 42, role: "buyer" });
    const payload = await verifyToken(token);
    expect(payload.userId).toBe(42);
    expect(payload.role).toBe("buyer");
  });

  it("signs and verifies a refresh token", async () => {
    const token = await signRefreshToken({ userId: 7 });
    const payload = await verifyRefreshToken(token);
    expect(payload.userId).toBe(7);
  });

  it("rejects a tampered token", async () => {
    const token = await signToken({ userId: 1, role: "buyer" });
    const broken = token.slice(0, -2) + "xx";
    await expect(verifyToken(broken)).rejects.toThrow();
  });
});
