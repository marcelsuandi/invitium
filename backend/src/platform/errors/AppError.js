import { ErrorCategory, STATUS_BY_CATEGORY, ErrorCode } from './codes.js';

/**
 * Kesalahan yang diketahui sistem dan aman ditampilkan kepada pengguna.
 *
 * Setiap AppError WAJIB memuat empat hal (SRS §8.5):
 *  1. code    - kode mesin yang stabil, dipakai klien untuk bercabang
 *  2. message - kalimat Bahasa Indonesia untuk pengguna akhir
 *  3. action  - apa yang harus dilakukan pengguna; boleh null bila memang tidak ada
 *  4. field   - bidang bermasalah bila kesalahan berasal dari input
 *
 * Aturan: pesan TIDAK boleh berhenti pada "apa yang salah". Ia wajib menyebut
 * jalan keluar (NFR-US-005). Kesalahan tanpa `action` yang bisa diisi dianggap
 * cacat, bukan sekadar kurang sempurna.
 */
export class AppError extends Error {
  constructor({ code, message, action = null, field = null, meta = null, cause = null }) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.action = action;
    this.field = field;
    this.meta = meta;
    this.cause = cause;
    this.category = String(code).split('_')[0];
    this.statusCode = STATUS_BY_CATEGORY[this.category] ?? 500;
    this.isOperational = true;
    Error.captureStackTrace?.(this, AppError);
  }

  static validation(message, field, action = 'Perbaiki isian tersebut lalu coba lagi.') {
    return new AppError({ code: ErrorCode.VALID_INPUT, message, field, action });
  }

  static unexpected(cause) {
    return new AppError({
      code: ErrorCode.SYS_UNEXPECTED,
      message: 'Ada gangguan di sistem kami.',
      action: 'Coba lagi sebentar lagi. Kalau masih gagal, hubungi dukungan.',
      cause,
    });
  }

  toPublicJSON(traceId) {
    return {
      error: {
        code: this.code,
        message: this.message,
        action: this.action,
        field: this.field,
        traceId,
      },
    };
  }
}

export { ErrorCode, ErrorCategory };
