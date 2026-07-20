/**
 * Result eksplisit untuk hasil use case.
 *
 * Alasan tidak melempar exception untuk kegagalan yang diharapkan: kegagalan
 * bisnis (OTP salah, kuota habis) adalah bagian normal dari alur, bukan kondisi
 * luar biasa. Melemparnya sebagai exception mencampur "hal yang kita antisipasi"
 * dengan "hal yang tidak kita antisipasi", dan membuat blok catch di lapisan
 * atas menangkap keduanya tanpa bisa membedakan.
 *
 * Exception tetap dipakai untuk kegagalan infrastruktur — koneksi putus, bug.
 */
export function ok(value = null) {
  return { ok: true, value, error: null };
}

export function fail(error) {
  return { ok: false, value: null, error };
}

export function isOk(result) {
  return result?.ok === true;
}
