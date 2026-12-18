import { createHmac, randomBytes } from 'node:crypto';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_SUBMISSIONS = 5;
const MAX_BUCKETS = 10000;
const salt = randomBytes(32);
type Bucket = {
  count: number;
  resetAt: number;
  timer?: ReturnType<typeof setTimeout>;
};
const buckets = new Map<string, Bucket>();

export function consumeContactRateLimit(request: Request, now = Date.now()) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }

  const address = request.headers.get('x-real-ip')?.trim() || 'unknown';
  const key = createHmac('sha256', salt).update(address).digest('hex');
  let bucket = buckets.get(key);

  if (!bucket) {
    if (buckets.size >= MAX_BUCKETS) {
      const oldest = buckets.entries().next();
      if (!oldest.done) {
        clearTimeout(oldest.value[1].timer);
        buckets.delete(oldest.value[0]);
      }
    }

    const resetAt = now + WINDOW_MS;
    const entry: Bucket = { count: 0, resetAt };
    entry.timer = setTimeout(() => {
      if (buckets.get(key) === entry) buckets.delete(key);
    }, WINDOW_MS);
    entry.timer.unref?.();
    bucket = entry;
    buckets.set(key, bucket);
  }

  if (bucket.count >= MAX_SUBMISSIONS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
