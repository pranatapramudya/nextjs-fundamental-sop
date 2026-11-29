// ⏱️ LIB RATE LIMITER SEDERHANA (TOKEN BUCKET / SLIDING WINDOW IN-MEMORY)
// Di server production nyata dengan multi-instance, Anda bisa menghubungkannya ke Upstash Redis.
// Standar BAB D.1 MASTER_SOP.md: Maksimal 5 percobaan gagal per 5 menit (5 * 60 * 1000 ms) pada endpoint login.

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const ipRequestMap = new Map<string, RateLimitRecord>();

/**
 * Fungsi pembatas kecepatan (Rate Limiter)
 * @param key Identifier client (misal IP Address atau gabungan IP + No. HP)
 * @param limit Batas maksimal request yang diizinkan (default: 5 request)
 * @param windowMs Rentang waktu dalam milidetik (default: 5 menit = 300000 ms)
 */
export function rateLimit(key: string, limit: number = 5, windowMs: number = 5 * 60 * 1000) {
  const now = Date.now();
  const record = ipRequestMap.get(key);

  if (!record || now > record.resetTime) {
    ipRequestMap.set(key, {
      count: 1,
      resetTime: now + windowMs,
    });
    return {
      success: true,
      remaining: limit - 1,
      resetInSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (record.count < limit) {
    record.count += 1;
    return {
      success: true,
      remaining: limit - record.count,
      resetInSeconds: Math.ceil((record.resetTime - now) / 1000),
    };
  }

  return {
    success: false,
    remaining: 0,
    resetInSeconds: Math.ceil((record.resetTime - now) / 1000),
  };
}
