import axios from 'axios';
import { tokenStorage } from './tokenStorage.js';
import { toApiError, ErrorKind } from './apiError.js';

/**
 * ============================ BAGIAN PALING KRITIS ============================
 *
 * Backend memutar token penyegar pada SETIAP penggunaan, dan memperlakukan
 * pemakaian ulang token lama sebagai sinyal pencurian — responsnya mencabut
 * seluruh sesi pengguna.
 *
 * Konsekuensinya bagi frontend tidak boleh diremehkan: bila lima permintaan
 * berjalan bersamaan lalu token akses kedaluwarsa, penanganan naif akan memicu
 * lima permintaan pembaruan sekaligus. Yang pertama berhasil dan memutar token;
 * empat sisanya mengirim token yang sudah usang — dan backend membaca itu
 * sebagai pencurian, lalu mengeluarkan pengguna dari semua perangkat.
 *
 * Pengguna akan melaporkannya sebagai "tiba-tiba logout sendiri", dan bug ini
 * hanya muncul saat beberapa permintaan kebetulan bersamaan. Sangat sulit
 * direproduksi, sangat mudah dicegah.
 *
 * Solusinya: pembaruan single-flight. Permintaan pembaruan pertama menjadi satu-
 * satunya yang berjalan; permintaan lain yang menemui 401 mengantre pada Promise
 * yang sama, lalu diulang setelah token baru tersedia.
 * =============================================================================
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export const httpClient = axios.create({
  baseURL: BASE_URL,
  timeout: 20_000,
  headers: { 'Content-Type': 'application/json' },
});

/** Titik akhir yang tidak boleh memicu siklus pembaruan. */
const NO_REFRESH_PATHS = ['/auth/otp/request', '/auth/otp/verify', '/auth/session/refresh'];

let refreshPromise = null;
let onSessionLost = () => {};

export function setSessionLostHandler(handler) {
  onSessionLost = handler;
}

httpClient.interceptors.request.use((request) => {
  const token = tokenStorage.getAccessToken();
  if (token) request.headers.Authorization = `Bearer ${token}`;
  return request;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config ?? {};
    const status = error.response?.status;
    const isAuthPath = NO_REFRESH_PATHS.some((p) => original.url?.includes(p));

    const shouldRefresh = status === 401 && !original.__retried && !isAuthPath;

    if (!shouldRefresh) return Promise.reject(toApiError(error));

    original.__retried = true;

    try {
      // Single-flight: hanya satu pembaruan berjalan; sisanya menunggu yang sama.
      refreshPromise = refreshPromise ?? performRefresh();
      const accessToken = await refreshPromise;

      original.headers = { ...original.headers, Authorization: `Bearer ${accessToken}` };
      return await httpClient.request(original);
    } catch (refreshError) {
      tokenStorage.clear();
      onSessionLost();
      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  },
);

async function performRefresh() {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    throw toApiError({ response: { status: 401, data: { error: {
      code: 'AUTH_SESSION_REVOKED',
      message: 'Sesi kamu sudah tidak berlaku.',
      action: 'Masuk lagi untuk melanjutkan.',
    } } } });
  }

  // Memakai instance axios polos: permintaan ini TIDAK boleh melewati
  // interceptor di atas, karena kegagalannya akan memicu pembaruan lagi
  // dan menghasilkan rekursi tak berujung.
  const { data } = await axios.post(
    `${BASE_URL}/auth/session/refresh`,
    { refreshToken },
    { headers: { 'Content-Type': 'application/json' }, timeout: 15_000 },
  );

  tokenStorage.setAccessToken(data.data.accessToken);
  tokenStorage.setRefreshToken(data.data.refreshToken);
  return data.data.accessToken;
}

export { ErrorKind };
