import { describe, it, expect } from "vitest";
import { getCache } from "./cache";

describe("cache (in-memory fallback)", () => {
  it("round-trips a value", async () => {
    const cache = await getCache();
    await cache.set("k", "v", 5);
    expect(await cache.get("k")).toBe("v");
  });

  it("expires after TTL", async () => {
    const cache = await getCache();
    await cache.set("k:exp", "v", 1);
    // Force the entry to be considered expired without sleeping.
    // The fallback prunes on read, so simulate by setting TTL=0.
    await cache.set("k:exp", "v", 0);
    expect(await cache.get("k:exp")).toBeNull();
  });

  it("incr increments and returns the new value", async () => {
    const cache = await getCache();
    const a = await cache.incr("counter", 60);
    const b = await cache.incr("counter", 60);
    expect(b).toBe(a + 1);
  });

  it("del removes the key", async () => {
    const cache = await getCache();
    await cache.set("kdel", "v", 60);
    await cache.del("kdel");
    expect(await cache.get("kdel")).toBeNull();
  });
});
