import { requirePositiveNumberEnv } from "@/lib/env";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

type RateLimitScope = "LOGIN" | "REGISTER" | "DOWNLOAD" | "API";

export function rateLimit(scope: RateLimitScope) {
  return {
    check: (token: string): RateLimitResult => {
      const now = Date.now();
      const limit = requirePositiveNumberEnv(`${scope}_RATE_LIMIT_MAX`);
      const interval = requirePositiveNumberEnv(`${scope}_RATE_LIMIT_WINDOW_MS`);
      const key = `${scope}:${token}`;

      cleanupExpiredEntries(now);

      const entry = rateLimitMap.get(key);

      if (!entry || now > entry.resetTime) {
        rateLimitMap.set(key, {
          count: 1,
          resetTime: now + interval,
        });
        return {
          success: true,
          limit,
          remaining: limit - 1,
          reset: now + interval,
        };
      }

      if (entry.count >= limit) {
        return {
          success: false,
          limit,
          remaining: 0,
          reset: entry.resetTime,
        };
      }

      entry.count += 1;
      return {
        success: true,
        limit,
        remaining: limit - entry.count,
        reset: entry.resetTime,
      };
    },
  };
}

function cleanupExpiredEntries(now: number) {
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}

export const loginRateLimit = rateLimit("LOGIN");
export const registerRateLimit = rateLimit("REGISTER");
export const downloadRateLimit = rateLimit("DOWNLOAD");
export const apiRateLimit = rateLimit("API");
