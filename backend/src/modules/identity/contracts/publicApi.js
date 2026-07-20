/**
 * KONTRAK PUBLIK MODUL IDENTITY.
 *
 * Ini satu-satunya berkas di dalam modules/identity yang boleh diimpor modul
 * lain. Aturan MR-1 ditegakkan mesin oleh tools/dependency-guard, bukan oleh
 * ingatan seseorang saat peninjauan kode.
 *
 * Modul lain memerlukan tepat dua hal dari identity:
 *  1. memverifikasi token akses (dipakai middleware autentikasi)
 *  2. menanyakan workspace yang boleh diakses seorang pengguna
 *
 * Segala hal lain — bentuk tabel, cara OTP disimpan, strategi rotasi token —
 * adalah urusan internal dan tidak pernah bocor keluar.
 */
export function createIdentityPublicApi({ tokenService, workspaceRepository, unitOfWork }) {
  return {
    verifyAccessToken(token) {
      const claims = tokenService.verifyAccessToken(token);
      return { userId: claims.sub, workspaceId: claims.wsp, sessionId: claims.sid };
    },

    async listWorkspacesForUser(userId) {
      return unitOfWork.untenanted((client) => workspaceRepository.listForUser(client, userId));
    },
  };
}
