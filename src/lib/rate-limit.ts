interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Clean up old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 60000); // Clean up every minute

export interface RateLimitConfig {
  interval: number; // Time window in milliseconds
  uniqueTokenPerInterval: number; // Max unique tokens per interval
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

export function rateLimit(config: RateLimitConfig) {
  return {
    check: (limit: number, token: string): RateLimitResult => {
      const now = Date.now();
      const key = `${token}`;
      const entry = rateLimitMap.get(key);

      if (!entry || now > entry.resetTime) {
        // New entry or expired
        rateLimitMap.set(key, {
          count: 1,
          resetTime: now + config.interval,
        });
        return {
          success: true,
          limit,
          remaining: limit - 1,
          reset: now + config.interval,
        };
      }

      if (entry.count >= limit) {
        // Rate limit exceeded
        return {
          success: false,
          limit,
          remaining: 0,
          reset: entry.resetTime,
        };
      }

      // Increment count
      entry.count++;
      return {
        success: true,
        limit,
        remaining: limit - entry.count,
        reset: entry.resetTime,
      };
    },
  };
}

// Pre-configured rate limiters
export const loginRateLimit = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

export const registerRateLimit = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

export const downloadRateLimit = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

export const apiRateLimit = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});
