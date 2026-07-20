/**
 * Waktu sebagai dependensi, bukan sebagai pemanggilan global.
 *
 * `Date.now()` yang tersebar di seluruh kode membuat aturan berbasis waktu
 * (kedaluwarsa OTP, penguncian akun, batas RSVP) mustahil diuji tanpa menunggu
 * waktu nyata. Dengan Clock sebagai port, tes menyuntikkan waktu palsu.
 */
export const systemClock = Object.freeze({
  now: () => new Date(),
  epochMs: () => Date.now(),
});

export function fixedClock(isoString) {
  const fixed = new Date(isoString);
  return Object.freeze({
    now: () => new Date(fixed),
    epochMs: () => fixed.getTime(),
  });
}
