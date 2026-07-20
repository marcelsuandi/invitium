import { httpClient } from '@shared/api/httpClient.js';

/**
 * Lapisan API modul auth.
 *
 * Satu-satunya tempat yang mengetahui bentuk endpoint dan bentuk respons
 * backend. Store dan komponen tidak pernah melihat `data.data` atau nama
 * bidang mentah — pemetaan berhenti di sini.
 *
 * Konsekuensinya: bila backend mengubah bentuk respons, yang berubah satu
 * berkas, bukan setiap komponen yang kebetulan memakainya.
 */
export const authApi = {
  async requestOtp({ identifier }) {
    const { data } = await httpClient.post('/auth/otp/request', { identifier });
    return {
      kind: data.data.kind,
      maskedDestination: data.data.maskedDestination,
      expiresInSeconds: data.data.expiresInSeconds,
      isNewAccount: data.data.isNewAccount,
    };
  },

  async verifyOtp({ identifier, code, displayName }) {
    const { data } = await httpClient.post('/auth/otp/verify', {
      identifier,
      code,
      ...(displayName ? { displayName } : {}),
    });
    return {
      accessToken: data.data.accessToken,
      refreshToken: data.data.refreshToken,
      user: data.data.user,
      workspace: data.data.workspace,
    };
  },

  async logout({ refreshToken, allDevices = false }) {
    await httpClient.post('/auth/session/logout', { refreshToken, allDevices });
  },
};
