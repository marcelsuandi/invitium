import { AppError, ErrorCode } from '../../errors/AppError.js';

export function notFound() {
  return function middleware(req, _res, next) {
    next(
      new AppError({
        code: ErrorCode.SYS_UNEXPECTED,
        message: 'Alamat yang kamu buka tidak ada.',
        action: 'Periksa kembali tautannya.',
        meta: { method: req.method, path: req.path },
      }),
    );
  };
}
