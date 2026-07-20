import { Router } from 'express';
import { asyncHandler } from '../../../../platform/http/asyncHandler.js';
import { rateLimit } from '../../../../platform/http/middleware/rateLimit.js';
import { requestOtpSchema, verifyOtpSchema, refreshSchema, logoutSchema } from './schemas.js';

/**
 * Lapisan Interface — sengaja tipis.
 *
 * Tugasnya persis tiga: menerjemahkan HTTP menjadi masukan use case, memanggil
 * use case, lalu menerjemahkan hasilnya kembali menjadi HTTP. Tidak ada satu pun
 * aturan bisnis di berkas ini. Ujinya sederhana: bila sebuah aturan hanya berlaku
 * untuk permintaan HTTP dan tidak untuk pekerjaan latar belakang, ia mungkin
 * memang milik lapisan ini — selain itu, tidak.
 */
export function createIdentityRoutes({ useCases }) {
  const router = Router();

  const otpThrottle = rateLimit({
    keyPrefix: 'otp-request',
    limit: 5,
    windowSeconds: 900,
    identify: (req) => `${req.ip}:${req.body?.identifier ?? 'anon'}`,
  });

  const verifyThrottle = rateLimit({
    keyPrefix: 'otp-verify',
    limit: 10,
    windowSeconds: 900,
    identify: (req) => `${req.ip}:${req.body?.identifier ?? 'anon'}`,
  });

  router.post(
    '/otp/request',
    otpThrottle,
    asyncHandler(async (req, res, next) => {
      const input = requestOtpSchema.parse(req.body);
      const result = await useCases.requestOtp(input);
      if (!result.ok) return next(result.error);
      return res.status(200).json({ data: result.value });
    }),
  );

  router.post(
    '/otp/verify',
    verifyThrottle,
    asyncHandler(async (req, res, next) => {
      const input = verifyOtpSchema.parse(req.body);
      const result = await useCases.verifyOtp({
        ...input,
        deviceFingerprint: req.get('user-agent') ?? null,
        ip: req.ip,
      });
      if (!result.ok) return next(result.error);
      return res.status(200).json({ data: result.value });
    }),
  );

  router.post(
    '/session/refresh',
    asyncHandler(async (req, res, next) => {
      const input = refreshSchema.parse(req.body);
      const result = await useCases.refreshSession({
        ...input,
        deviceFingerprint: req.get('user-agent') ?? null,
        ip: req.ip,
      });
      if (!result.ok) return next(result.error);
      return res.status(200).json({ data: result.value });
    }),
  );

  router.post(
    '/session/logout',
    asyncHandler(async (req, res, next) => {
      const input = logoutSchema.parse(req.body ?? {});
      const result = await useCases.revokeSession({
        ...input,
        userId: req.context?.auth?.userId ?? null,
      });
      if (!result.ok) return next(result.error);
      return res.status(200).json({ data: result.value });
    }),
  );

  return router;
}
