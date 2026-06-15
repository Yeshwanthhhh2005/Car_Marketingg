import type { Redis } from "ioredis";
import { logger } from "./logger";

export interface KvCache {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  incr(key: string, ttlSeconds: number): Promise<number>;
}

class InMemoryCache implements KvCache {
  private store = new Map<string, { value: string; expiresAt: number }>();

  private prune() {
    const now = Date.now();
    for (const [k, entry] of this.store) {
      if (entry.expiresAt <= now) this.store.delete(k);
    }
  }

  async get(key: string) {
    this.prune();
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds: number) {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async del(key: string) {
    this.store.delete(key);
  }

  async incr(key: string, ttlSeconds: number) {
    const current = await this.get(key);
    const next = (current ? Number(current) : 0) + 1;
    await this.set(key, String(next), ttlSeconds);
    return next;
  }
}

class RedisCache implements KvCache {
  constructor(private client: Redis) {}

  async get(key: string) {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds: number) {
    await this.client.set(key, value, "EX", ttlSeconds);
  }

  async del(key: string) {
    await this.client.del(key);
  }

  async incr(key: string, ttlSeconds: number) {
    const next = await this.client.incr(key);
    if (next === 1) await this.client.expire(key, ttlSeconds);
    return next;
  }
}

let cache: KvCache | null = null;

export async function getCache(): Promise<KvCache> {
  if (cache) return cache;

  const url = process.env.REDIS_URL;
  if (!url) {
    logger.warn("REDIS_URL not set — using in-memory cache (single-instance only).");
    cache = new InMemoryCache();
    return cache;
  }

  try {
    const { default: IORedis } = await import("ioredis");
    const client = new IORedis(url, { maxRetriesPerRequest: 3, lazyConnect: false });
    client.on("error", (err) => logger.error({ err }, "Redis error"));
    cache = new RedisCache(client);
    logger.info("Connected to Redis cache");
    return cache;
  } catch (err) {
    logger.error({ err }, "Failed to connect to Redis — falling back to in-memory cache");
    cache = new InMemoryCache();
    return cache;
  }
}
