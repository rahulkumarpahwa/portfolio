interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const stores = new Map<string, RateLimitEntry>();

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const entry = stores.get(key);

  if (!entry || now > entry.resetTime) {
    stores.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetTime: now + windowMs };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetTime: entry.resetTime };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, resetTime: entry.resetTime };
}

export function clearRateLimit(key: string): void {
  stores.delete(key);
}
