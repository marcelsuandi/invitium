import { ok, fail } from '../../../../shared/kernel/result.js';
import { IdentityErrors } from '../../domain/errors.js';
import { uuidv7 } from '../../../../shared/kernel/identifier.js';

/**
 * Use case: perbarui token akses dengan token penyegar.
 *
 * Token penyegar DIPUTAR pada setiap penggunaan. Konsekuensinya, token lama yang
 * dipakai ulang menjadi sinyal pencurian yang cukup andal — dan responsnya
 * tegas: seluruh sesi pengguna itu dicabut, bukan hanya sesi yang bersangkutan.
 * Lebih baik memaksa satu pengguna masuk ulang daripada membiarkan penyerang
 * yang memegang salinan token tetap berjalan.
 */
export function makeRefreshSession({
  sessionRepository,
  userRepository,
  workspaceRepository,
  tokenService,
  unitOfWork,
  clock,
  config,
}) {
  return async function refreshSession({ refreshToken, deviceFingerprint, ip }) {
    if (!refreshToken) return fail(IdentityErrors.tokenInvalid());

    const now = clock.now();
    const hash = tokenService.hashRefreshToken(refreshToken);

    try {
      const result = await unitOfWork.untenanted(async (client) => {
        const existing = await sessionRepository.findActiveByHash(client, hash);
        if (!existing) throw IdentityErrors.sessionRevoked();

        if (new Date(existing.expiresAt) <= now) {
          await sessionRepository.revoke(client, existing.id);
          throw IdentityErrors.sessionRevoked();
        }

        const user = await userRepository.findById(client, existing.userId);
        if (!user || user.status !== 'active') throw IdentityErrors.accountSuspended();

        const workspace = await workspaceRepository.findPersonalByOwner(client, user.id);

        await sessionRepository.revoke(client, existing.id);
        const next = tokenService.issueRefreshToken();
        const created = await sessionRepository.insert(client, {
          id: uuidv7(),
          userId: user.id,
          refreshTokenHash: next.hash,
          deviceFingerprint: deviceFingerprint ?? existing.deviceFingerprint,
          ipFirstSeen: ip ?? null,
          expiresAt: new Date(now.getTime() + config.REFRESH_TOKEN_TTL_DAYS * 86_400_000),
          rotatedFromId: existing.id,
        });

        return { user, workspace, refreshToken: next.token, sessionId: created.id };
      });

      const accessToken = tokenService.issueAccessToken({
        sub: result.user.id,
        wsp: result.workspace.id,
        sid: result.sessionId,
      });

      return ok({
        accessToken,
        refreshToken: result.refreshToken,
        expiresInSeconds: config.ACCESS_TOKEN_TTL_SECONDS,
      });
    } catch (err) {
      if (err?.isOperational) return fail(err);
      throw err;
    }
  };
}
