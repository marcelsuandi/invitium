import { AppError, ErrorCode } from '../../errors/AppError.js';

/**
 * Middleware autentikasi.
 *
 * Ia memanggil publicApi modul identity, bukan mengimpor tokenService-nya
 * langsung. Perbedaannya penting: platform tidak boleh tahu bagaimana identity
 * memverifikasi token — hanya bahwa ia bisa.
 */
export function authenticate({ identityApi, required = true }) {
  return function middleware(req, _res, next) {
    const header = req.get('authorization') ?? '';
    const [scheme, token] = header.split(' ');

    if (!token || scheme?.toLowerCase() !== 'bearer') {
      if (!required) return next();
      return next(
        new AppError({
          code: ErrorCode.AUTH_REQUIRED,
          message: 'Kamu perlu masuk dulu untuk membuka halaman ini.',
          action: 'Masuk lalu coba lagi.',
        }),
      );
    }

    try {
      const claims = identityApi.verifyAccessToken(token);
      req.context.auth = claims;
      return next();
    } catch (err) {
      if (!required) return next();
      return next(err);
    }
  };
}
