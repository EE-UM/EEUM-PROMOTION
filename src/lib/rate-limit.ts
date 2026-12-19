import "server-only";

/**
 * 인스턴스 메모리 기반 고정 윈도우 제한 (최선 노력). 서버리스 인스턴스마다 따로 세므로 정확한 한도는 아니다.
 * 백엔드는 프록시인 이 서버의 IP만 보므로, 사용자 단위 제한은 여기서 건다.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, { limit, windowMs }: { limit: number; windowMs: number }) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    }
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}
