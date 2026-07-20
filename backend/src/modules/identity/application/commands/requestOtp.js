import { createHash, randomInt } from 'node:crypto';
import { ok, fail } from '../../../../shared/kernel/result.js';
import { classifyIdentifier } from '../../domain/userAccount.js';
import { isLocked, minutesUntilUnlock } from '../../domain/policies/lockoutPolicy.js';
import { IdentityErrors } from '../../domain/errors.js';
import { AppError } from '../../../../platform/errors/AppError.js';

function hashCode(code, salt) {
  return createHash('sha256').update(`${salt}:${code}`).digest('hex');
}

/**
 * Use case: minta kode sekali pakai.
 *
 * Satu alur untuk daftar DAN masuk. Pengguna tidak diminta memilih lebih dahulu
 * "sudah punya akun atau belum" — pertanyaan yang sering dijawab salah dan
 * selalu bisa disimpulkan sistem.
 *
 * Keputusan keamanan: respons SELALU sama, baik akun ada maupun tidak. Respons
 * yang berbeda menjadikan titik akhir ini alat pencacahan nomor telepon.
 */
export function makeRequestOtp({ userRepository, otpStore, otpSender, unitOfWork, clock, config }) {
  return async function requestOtp({ identifier }) {
    const classified = classifyIdentifier(identifier);
    if (!classified) {
      return fail(
        AppError.validation(
          'Format nomor telepon atau email belum benar.',
          'identifier',
          'Masukkan nomor seperti 0812xxxxxxx atau alamat email yang aktif.',
        ),
      );
    }

    const { kind, value } = classified;
    const now = clock.now();

    const user = await unitOfWork.untenanted((client) =>
      userRepository.findByIdentifier(client, kind, value),
    );

    if (user && isLocked(user, now)) {
      return fail(IdentityErrors.accountLocked(minutesUntilUnlock(user, now)));
    }
    if (user && user.status !== 'active') {
      return fail(IdentityErrors.accountSuspended());
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const key = `otp:${kind}:${value}`;

    await otpStore.put(key, hashCode(code, value), config.OTP_TTL_SECONDS);
    await otpSender.send(kind, value, code);

    return ok({
      kind,
      maskedDestination: mask(kind, value),
      expiresInSeconds: config.OTP_TTL_SECONDS,
      isNewAccount: !user,
    });
  };
}

function mask(kind, value) {
  if (kind === 'email') {
    const [name, domain] = value.split('@');
    const head = name.slice(0, 2);
    return `${head}${'*'.repeat(Math.max(1, name.length - 2))}@${domain}`;
  }
  return `${value.slice(0, 5)}${'*'.repeat(Math.max(1, value.length - 8))}${value.slice(-3)}`;
}

export { hashCode };
