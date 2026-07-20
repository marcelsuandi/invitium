import { ZodError } from 'zod';
import { AppError, ErrorCode } from '../../errors/AppError.js';
import { logger } from '../../logger/index.js';
import { isProduction } from '../../config/index.js';

function fromZod(err) {
  const first = err.issues[0];
  return AppError.validation(
    first?.message ?? 'Ada isian yang belum benar.',
    first?.path?.join('.') ?? null,
  );
}

/**
 * Satu-satunya tempat kesalahan diubah menjadi respons HTTP.
 *
 * Prinsip: kesalahan yang TIDAK dikenali tidak pernah bocor apa adanya ke
 * pengguna. Detailnya masuk log; pengguna menerima pesan generik dengan
 * traceId agar dukungan bisa menelusurinya.
 */
export function errorHandler() {
  // eslint-disable-next-line no-unused-vars
  return function middleware(err, req, res, _next) {
    const traceId = req.context?.traceId ?? null;

    let appError;
    if (err instanceof AppError) {
      appError = err;
    } else if (err instanceof ZodError) {
      appError = fromZod(err);
    } else {
      appError = AppError.unexpected(err);
    }

    const logPayload = {
      traceId,
      code: appError.code,
      method: req.method,
      path: req.path,
      statusCode: appError.statusCode,
    };

    if (appError.statusCode >= 500) {
      logger.error({ ...logPayload, err: appError.cause ?? err }, appError.message);
    } else {
      logger.info(logPayload, appError.message);
    }

    const body = appError.toPublicJSON(traceId);
    if (!isProduction && appError.statusCode >= 500) {
      body.error.debug = String(err?.stack ?? err);
    }

    res.status(appError.statusCode).json(body);
  };
}

export { ErrorCode };
