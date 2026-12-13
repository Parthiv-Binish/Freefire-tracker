import { NextRequest, NextResponse } from "next/server";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

function clientAddress(request: NextRequest): string {
  // Vercel supplies this platform header; avoid trusting arbitrary browser-supplied IP headers.
  return request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")?.trim()
    || "unknown";
}

export function enforceRateLimit(
  request: NextRequest,
  route: string,
  limit: number,
  windowMs = 60_000,
): NextResponse | null {
  const now = Date.now();
  const ip = clientAddress(request);
  const key = route + ":" + ip;
  let bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  if (buckets.size > MAX_BUCKETS) {
    for (const [entry, value] of buckets) {
      if (value.resetAt <= now) buckets.delete(entry);
    }
    if (buckets.size > MAX_BUCKETS) buckets.clear();
  }

  const remaining = Math.max(0, limit - bucket.count);
  const headers = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "RateLimit-Limit": String(limit),
    "RateLimit-Remaining": String(remaining),
    "RateLimit-Reset": String(Math.ceil(bucket.resetAt / 1000)),
  };

  if (bucket.count > limit) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please wait before trying again." },
      { status: 429, headers: { ...headers, "Retry-After": String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))) } },
    );
  }

  return null;
}

export function adminAuthorized(request: NextRequest): boolean {
  const expected = process.env.DROPZONE_ADMIN_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!expected || !supplied || expected.length !== supplied.length) return false;
  // Constant-time comparison without introducing a crypto dependency.
  let mismatch = 0;
  for (let i = 0; i < expected.length; i += 1) mismatch |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
  return mismatch === 0;
}
