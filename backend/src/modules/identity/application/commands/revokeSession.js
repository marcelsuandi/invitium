import { ok } from '../../../../shared/kernel/result.js';

/**
 * Use case: keluar.
 *
 * Selalu mengembalikan sukses, bahkan bila token sudah tidak berlaku. Pengguna
 * yang menekan "Keluar" menginginkan satu hasil: tidak lagi masuk. Menampilkan
 * kesalahan karena sesinya kebetulan sudah kedaluwarsa tidak membantu siapa pun.
 */
export function makeRevokeSession({ sessionRepository, tokenService, unitOfWork }) {
  return async function revokeSession({ refreshToken, allDevices = false, userId = null }) {
    await unitOfWork.untenanted(async (client) => {
      if (allDevices && userId) {
        await sessionRepository.revokeAllForUser(client, userId);
        return;
      }
      if (!refreshToken) return;
      const hash = tokenService.hashRefreshToken(refreshToken);
      const session = await sessionRepository.findActiveByHash(client, hash);
      if (session) await sessionRepository.revoke(client, session.id);
    });

    return ok({ revoked: true });
  };
}
