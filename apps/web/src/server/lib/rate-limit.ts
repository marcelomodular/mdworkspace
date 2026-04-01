import { NextResponse } from "next/server";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

const WINDOW_MS = 15 * 60 * 1000; // 15 minutos
const MAX_REQUESTS = 100; // max requests per window
const AUTH_MAX_REQUESTS = 10; // max auth attempts per window

function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const cfIP = request.headers.get("cf-connecting-ip");
  return (forwarded?.split(",")[0]?.trim()) ?? (cfIP?.split(",")[0]?.trim()) ?? "unknown";
}

function rateLimit(
  key: string,
  windowMs: number,
  maxRequests: number
): { success: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: maxRequests - 1, resetAt: now + windowMs };
  }

  if (entry.count >= maxRequests) {
    return { success: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { success: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt };
}

export async function rateLimitMiddleware(
  request: Request,
  options: { windowMs?: number; maxRequests?: number; path?: string } = {}
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const { windowMs = WINDOW_MS, maxRequests = MAX_REQUESTS, path } = options;

  if (path && !request.url.includes(path)) {
    return { allowed: true, remaining: maxRequests, resetAt: 0 };
  }

  const ip = getClientIP(request);
  const key = `${ip}:${path ?? "global"}`;
  const result = rateLimit(key, windowMs, maxRequests);

  return {
    allowed: result.success,
    remaining: result.remaining,
    resetAt: result.resetAt,
  };
}

export function isAuthPath(url: string): boolean {
  return url.includes("/api/auth/sign-in") || url.includes("/api/auth/sign-up");
}

export function getRateLimitHeaders(result: { remaining: number; resetAt: number }) {
  return {
    "X-RateLimit-Limit": String(MAX_REQUESTS),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAt),
  };
}
