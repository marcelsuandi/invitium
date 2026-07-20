import { redis } from '../../cache/redis.js';
import { AppError, ErrorCode } from '../../errors/AppError.js';
import { logger } from '../../logger/index.js';

/**
 * Pembatas laju berbasis Redis (NFR-SE-004).
 *
 * Keputusan penting: bila Redis mati, permintaan DIIZINKAN lewat, tidak diblokir.
 * Pembatas laju adalah lapisan perlindungan, bukan lapisan fungsional —
 * menjadikannya titik kegagalan tunggal berarti gangguan Redis melumpuhkan
 * seluruh produk. Kegagalannya dicatat agar tidak lolos tanpa disadari.
 */
export function rateLimit({ keyPrefix, limit, windowSeconds, identify }) {
  return async function middleware(req, res, next) {
    try {
      const identity = identify ? identify(req) : req.ip;
      const key = `rl:${keyPrefix}:${identity}`;

      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, windowSeconds);

      res.setHeader('x-ratelimit-limit', limit);
      res.setHeader('x-ratelimit-remaining', Math.max(0, limit - count));

      if (count > limit) {
        const ttl = await redis.ttl(key);
        return next(
          new AppError({
            code: ErrorCode.SYS_RATE_LIMITED,
            message: 'Terlalu banyak percobaan dalam waktu singkat.',
            action: `Coba lagi dalam ${Math.max(ttl, 1)} detik.`,
          }),
        );
      }

      return next();
    } catch (err) {
      logger.warn({ err }, 'Pembatas laju tidak dapat dievaluasi; permintaan diteruskan');
      return next();
    }
  };
}
