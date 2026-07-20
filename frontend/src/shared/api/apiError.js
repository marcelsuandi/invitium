/**
 * Bentuk kesalahan yang seragam untuk seluruh antarmuka.
 *
 * Backend mengembalikan taksonomi berawalan: AUTH_, PERM_, ENTL_, RULE_, VALID_,
 * CONF_, EXT_, SYS_. Frontend TIDAK memperlakukan semuanya sama — dan justru itu
 * inti berkas ini.
 *
 * Pembedaan paling penting: PERM_ versus ENTL_. Keduanya menghasilkan penolakan,
 * tetapi menuntut antarmuka yang berlawanan.
 *   PERM_ berarti "kamu tidak berhak"       → jalan buntu, jelaskan saja
 *   ENTL_ berarti "paketmu belum mencakup"  → peluang, tawarkan peningkatan
 * Menggabungkan keduanya menghasilkan pengalaman buruk sekaligus kehilangan
 * pendapatan.
 */
export const ErrorKind = Object.freeze({
  AUTH: 'AUTH',
  PERMISSION: 'PERM',
  ENTITLEMENT: 'ENTL',
  RULE: 'RULE',
  VALIDATION: 'VALID',
  CONFLICT: 'CONF',
  EXTERNAL: 'EXT',
  SYSTEM: 'SYS',
  NETWORK: 'NETWORK',
});

export class ApiError extends Error {
  constructor({ code, message, action, field, traceId, kind, status }) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.action = action ?? null;
    this.field = field ?? null;
    this.traceId = traceId ?? null;
    this.kind = kind;
    this.status = status ?? null;
  }

  get isEntitlement() {
    return this.kind === ErrorKind.ENTITLEMENT;
  }

  get isAuth() {
    return this.kind === ErrorKind.AUTH;
  }

  /** Kesalahan yang layak dicoba ulang oleh pengguna tanpa mengubah apa pun. */
  get isRetryable() {
    return this.kind === ErrorKind.NETWORK || this.kind === ErrorKind.EXTERNAL;
  }
}

export function toApiError(axiosError) {
  // Tidak ada respons sama sekali: jaringan mati, DNS gagal, atau permintaan dibatalkan.
  if (!axiosError.response) {
    return new ApiError({
      code: 'NETWORK_UNREACHABLE',
      message: 'Koneksi ke Invitium terputus.',
      action: 'Periksa jaringan kamu, lalu coba lagi.',
      kind: ErrorKind.NETWORK,
      status: null,
    });
  }

  const { status, data } = axiosError.response;
  const payload = data?.error;

  if (!payload?.code) {
    return new ApiError({
      code: 'SYS_UNEXPECTED',
      message: 'Ada gangguan di sistem kami.',
      action: 'Coba lagi sebentar lagi.',
      kind: ErrorKind.SYSTEM,
      status,
    });
  }

  return new ApiError({
    code: payload.code,
    message: payload.message,
    action: payload.action,
    field: payload.field,
    traceId: payload.traceId,
    kind: String(payload.code).split('_')[0],
    status,
  });
}
