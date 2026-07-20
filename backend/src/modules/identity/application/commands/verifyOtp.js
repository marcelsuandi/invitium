import { ok, fail } from '../../../../shared/kernel/result.js';
import { classifyIdentifier, createUserAccount, createPersonalWorkspace } from '../../domain/userAccount.js';
import {
  isLocked,
  minutesUntilUnlock,
  registerFailedAttempt,
  clearFailedAttempts,
} from '../../domain/policies/lockoutPolicy.js';
import { IdentityErrors } from '../../domain/errors.js';
import { AppError } from '../../../../platform/errors/AppError.js';
import { uuidv7 } from '../../../../shared/kernel/identifier.js';
import { hashCode } from './requestOtp.js';

/**
 * Use case: verifikasi kode, lalu daftarkan atau masukkan pengguna.
 *
 * Di sinilah registrasi dan login menyatu. Bila akun belum ada, akun DAN
 * workspace personalnya dibuat dalam satu transaksi (DDR-02) — keduanya berhasil
 * atau keduanya batal. Pengguna dengan akun tanpa workspace adalah keadaan yang
 * tidak boleh bisa terjadi, jadi tidak dibuat mungkin.
 */
export function makeVerifyOtp({
  userRepository,
  workspaceRepository,
  sessionRepository,
  otpStore,
  tokenService,
  unitOfWork,
  clock,
  config,
}) {
  return async function verifyOtp({ identifier, code, displayName, deviceFingerprint, ip }) {
    const classified = classifyIdentifier(identifier);
    if (!classified) {
      return fail(AppError.validation('Format identitas belum benar.', 'identifier'));
    }

    const { kind, value } = classified;
    const key = `otp:${kind}:${value}`;
    const now = clock.now();

    const stored = await otpStore.get(key);
    if (!stored) return fail(IdentityErrors.otpExpired());

    if (stored.attempts >= config.OTP_MAX_ATTEMPTS) {
      await otpStore.remove(key);
      return fail(IdentityErrors.otpExpired());
    }

    if (stored.codeHash !== hashCode(code, value)) {
      await otpStore.incrementAttempts(key);
      await applyFailedAttempt({ userRepository, unitOfWork, kind, value, now, config });
      return fail(IdentityErrors.otpInvalid());
    }

    // Kode benar — segera dihapus. Satu kode, satu kali pakai (BR-002).
    await otpStore.remove(key);

    const session = await unitOfWork.untenanted(async (client) => {
      let user = await userRepository.findByIdentifier(client, kind, value);
      let workspace;

      if (user) {
        if (isLocked(user, now)) throw IdentityErrors.accountLocked(minutesUntilUnlock(user, now));
        if (user.status !== 'active') throw IdentityErrors.accountSuspended();

        await userRepository.updateLockState(client, user.id, clearFailedAttempts());
        workspace = await workspaceRepository.findPersonalByOwner(client, user.id);
      } else {
        user = await userRepository.insert(client, createUserAccount({ kind, value, displayName }));
        workspace = await workspaceRepository.insertPersonal(client, createPersonalWorkspace(user));
      }

      const refresh = tokenService.issueRefreshToken();
      const record = await sessionRepository.insert(client, {
        id: uuidv7(),
        userId: user.id,
        refreshTokenHash: refresh.hash,
        deviceFingerprint: deviceFingerprint ?? null,
        ipFirstSeen: ip ?? null,
        expiresAt: new Date(now.getTime() + config.REFRESH_TOKEN_TTL_DAYS * 86_400_000),
      });

      return { user, workspace, refreshToken: refresh.token, sessionId: record.id };
    });

    const accessToken = tokenService.issueAccessToken({
      sub: session.user.id,
      wsp: session.workspace.id,
      sid: session.sessionId,
    });

    return ok({
      accessToken,
      refreshToken: session.refreshToken,
      expiresInSeconds: config.ACCESS_TOKEN_TTL_SECONDS,
      user: {
        id: session.user.id,
        displayName: session.user.displayName,
        email: session.user.email,
        phone: session.user.phoneE164,
      },
      workspace: { id: session.workspace.id, name: session.workspace.name, kind: session.workspace.kind },
    });
  };
}

async function applyFailedAttempt({ userRepository, unitOfWork, kind, value, now, config }) {
  await unitOfWork.untenanted(async (client) => {
    const user = await userRepository.findByIdentifier(client, kind, value);
    if (!user) return;
    const next = registerFailedAttempt(user, now, config.LOGIN_LOCKOUT_MINUTES);
    await userRepository.updateLockState(client, user.id, next);
  });
}
