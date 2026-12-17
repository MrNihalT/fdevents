import "server-only";

// Bounded per-process protection. Use a hosting firewall for distributed enforcement.
const attempts = new Map<string, { count: number; expires: number }>();
export function consumeAttempt(key: string, limit: number, windowMs: number, now = Date.now()) {
  for (const [id, entry] of attempts) if (entry.expires <= now) attempts.delete(id);
  const existing = attempts.get(key);
  if (existing) {
    if (existing.count >= limit) return false;
    existing.count++;
    return true;
  }
  // Reject new keys while full instead of evicting an active limit.
  if (attempts.size >= 5000) return false;
  attempts.set(key, { count: 1, expires: now + windowMs });
  return true;
}
