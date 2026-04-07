// ══════════════════════════════════════
// In-Memory Rate Limiter
// ══════════════════════════════════════
// Sliding window counter per key (IP address).
// Zero external dependencies — uses Map.
// Production upgrade: swap Map for Upstash Redis.

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type RateLimitConfig = {
  /** Max requests allowed per window */
  maxAttempts: number;
  /** Window duration in milliseconds */
  windowMs: number;
};

type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
};

const stores = new Map<string, Map<string, RateLimitEntry>>();

if (typeof globalThis !== "undefined" && typeof setInterval !== "undefined") {
  const cleanup = () => {
    const now = Date.now();
    stores.forEach((store) => {
      store.forEach((entry, key) => {
        if (entry.resetAt <= now) store.delete(key);
      });
    });
  };

  const g = globalThis as unknown as { __rateLimitCleanup?: ReturnType<typeof setInterval> };
  if (!g.__rateLimitCleanup) {
    g.__rateLimitCleanup = setInterval(cleanup, 60_000);
  }
}

/**
 * Create a named rate limiter instance.
 */
export function rateLimit(name: string, config: RateLimitConfig) {
  if (!stores.has(name)) stores.set(name, new Map());
  const store = stores.get(name)!;

  return {
    check(key: string): RateLimitResult {
      const now = Date.now();
      const entry = store.get(key);

      if (!entry || entry.resetAt <= now) {
        store.set(key, {
          count: 1,
          resetAt: now + config.windowMs,
        });
        return {
          success: true,
          remaining: config.maxAttempts - 1,
          resetAt: now + config.windowMs,
        };
      }

      entry.count += 1;

      if (entry.count > config.maxAttempts) {
        return {
          success: false,
          remaining: 0,
          resetAt: entry.resetAt,
        };
      }

      return {
        success: true,
        remaining: config.maxAttempts - entry.count,
        resetAt: entry.resetAt,
      };
    },

    reset(key: string): void {
      store.delete(key);
    },
  };
}
