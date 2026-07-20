/**
 * BR-007 — akun dikunci sementara setelah 5 percobaan gagal berturut-turut.
 *
 * Aturan ini tinggal di Domain, bukan di controller atau di kueri SQL, karena
 * ia benar terlepas dari bagaimana percobaan itu sampai ke sistem: lewat HTTP,
 * lewat pekerjaan latar belakang, atau lewat perbaikan manual di masa depan.
 * Menempatkannya di satu tempat berarti ada tepat satu definisi yang menjaganya.
 */
export const MAX_FAILED_ATTEMPTS = 5;

export function isLocked(user, now) {
  return Boolean(user.lockedUntil) && new Date(user.lockedUntil) > now;
}

export function minutesUntilUnlock(user, now) {
  if (!user.lockedUntil) return 0;
  const ms = new Date(user.lockedUntil).getTime() - now.getTime();
  return Math.max(1, Math.ceil(ms / 60_000));
}

/**
 * Menghitung keadaan penguncian berikutnya setelah satu percobaan gagal.
 * Fungsi murni: tidak menyentuh database, mudah diuji.
 */
export function registerFailedAttempt(user, now, lockoutMinutes) {
  const nextCount = (user.failedLoginCount ?? 0) + 1;

  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    return {
      failedLoginCount: 0,
      lockedUntil: new Date(now.getTime() + lockoutMinutes * 60_000),
      justLocked: true,
    };
  }

  return { failedLoginCount: nextCount, lockedUntil: null, justLocked: false };
}

export function clearFailedAttempts() {
  return { failedLoginCount: 0, lockedUntil: null };
}
