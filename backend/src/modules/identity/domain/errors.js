import { AppError, ErrorCode } from '../../../platform/errors/AppError.js';

/**
 * Kesalahan domain identity.
 *
 * Dikumpulkan di satu berkas agar seluruh pesan yang dilihat pengguna dapat
 * ditinjau sekaligus — termasuk oleh penulis konten. Pesan tersebar di puluhan
 * berkas tidak akan pernah konsisten nadanya.
 */
export const IdentityErrors = {
  otpInvalid: () =>
    new AppError({
      code: ErrorCode.AUTH_OTP_INVALID,
      message: 'Kodenya belum cocok.',
      action: 'Periksa lagi kode yang kamu terima, atau minta kode baru.',
      field: 'code',
    }),

  otpExpired: () =>
    new AppError({
      code: ErrorCode.AUTH_OTP_EXPIRED,
      message: 'Kode ini sudah kedaluwarsa.',
      action: 'Minta kode baru, lalu masukkan dalam 10 menit.',
      field: 'code',
    }),

  accountLocked: (minutesLeft) =>
    new AppError({
      code: ErrorCode.AUTH_ACCOUNT_LOCKED,
      message: 'Akun dikunci sementara karena terlalu banyak percobaan.',
      action: `Coba lagi dalam ${minutesLeft} menit, atau masuk dengan cara lain.`,
    }),

  sessionRevoked: () =>
    new AppError({
      code: ErrorCode.AUTH_SESSION_REVOKED,
      message: 'Sesi kamu sudah tidak berlaku.',
      action: 'Masuk lagi untuk melanjutkan.',
    }),

  tokenInvalid: () =>
    new AppError({
      code: ErrorCode.AUTH_TOKEN_INVALID,
      message: 'Sesi kamu tidak dikenali.',
      action: 'Masuk lagi untuk melanjutkan.',
    }),

  authRequired: () =>
    new AppError({
      code: ErrorCode.AUTH_REQUIRED,
      message: 'Kamu perlu masuk dulu untuk membuka halaman ini.',
      action: 'Masuk lalu coba lagi.',
    }),

  accountSuspended: () =>
    new AppError({
      code: ErrorCode.AUTH_INVALID_CREDENTIALS,
      message: 'Akun ini sedang tidak aktif.',
      action: 'Hubungi dukungan untuk mengaktifkannya kembali.',
    }),
};
