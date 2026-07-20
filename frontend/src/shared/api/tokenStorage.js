/**
 * Penyimpanan token.
 *
 * Token akses ditahan HANYA di memori — hilang saat tab ditutup, dan tidak dapat
 * dibaca skrip pihak ketiga yang menyelinap ke halaman. Umurnya 15 menit, jadi
 * biayanya kecil.
 *
 * Token penyegar disimpan di localStorage. Ini kompromi yang perlu dinyatakan
 * jujur: pilihan yang benar-benar aman adalah cookie httpOnly yang ditetapkan
 * server, dan itulah yang seharusnya dipakai sebelum produksi. localStorage
 * dipakai di sini karena backend Increment 1 mengembalikan token di badan
 * respons, bukan sebagai cookie. Dicatat sebagai utang teknis, bukan sebagai
 * keputusan final.
 */
const REFRESH_KEY = 'invitium.refresh';

let accessToken = null;

export const tokenStorage = {
  getAccessToken: () => accessToken,
  setAccessToken(value) {
    accessToken = value ?? null;
  },

  getRefreshToken() {
    try {
      return localStorage.getItem(REFRESH_KEY);
    } catch {
      return null;
    }
  },

  setRefreshToken(value) {
    try {
      if (value) localStorage.setItem(REFRESH_KEY, value);
      else localStorage.removeItem(REFRESH_KEY);
    } catch {
      /* mode privat memblokir localStorage — sesi jadi hanya seumur tab */
    }
  },

  clear() {
    accessToken = null;
    this.setRefreshToken(null);
  },
};
