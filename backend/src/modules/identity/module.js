import { createPostgresUserRepository } from './infrastructure/postgresUserRepository.js';
import { createPostgresWorkspaceRepository } from './infrastructure/postgresWorkspaceRepository.js';
import { createPostgresSessionRepository } from './infrastructure/postgresSessionRepository.js';
import { createRedisOtpStore } from './infrastructure/redisOtpStore.js';
import { createJwtTokenService } from './infrastructure/jwtTokenService.js';
import { createConsoleOtpSender } from './infrastructure/consoleOtpSender.js';

import { makeRequestOtp } from './application/commands/requestOtp.js';
import { makeVerifyOtp } from './application/commands/verifyOtp.js';
import { makeRefreshSession } from './application/commands/refreshSession.js';
import { makeRevokeSession } from './application/commands/revokeSession.js';

import { createIdentityRoutes } from './interface/http/routes.js';
import { createIdentityPublicApi } from './contracts/publicApi.js';

/**
 * Titik rakit modul.
 *
 * Di sinilah — dan HANYA di sini — implementasi konkret dipasangkan ke port.
 * Seluruh berkas lain menerima dependensinya sebagai parameter dan tidak pernah
 * mengimpor adapter secara langsung. Itulah yang membuat use case dapat diuji
 * dengan repository palsu tanpa menyentuh PostgreSQL sama sekali.
 */
export function createIdentityModule({ unitOfWork, redis, clock, config }) {
  const userRepository = createPostgresUserRepository();
  const workspaceRepository = createPostgresWorkspaceRepository();
  const sessionRepository = createPostgresSessionRepository();
  const otpStore = createRedisOtpStore({ redis });
  const tokenService = createJwtTokenService({ config });
  const otpSender = createConsoleOtpSender();

  const deps = {
    userRepository,
    workspaceRepository,
    sessionRepository,
    otpStore,
    otpSender,
    tokenService,
    unitOfWork,
    clock,
    config,
  };

  const useCases = {
    requestOtp: makeRequestOtp(deps),
    verifyOtp: makeVerifyOtp(deps),
    refreshSession: makeRefreshSession(deps),
    revokeSession: makeRevokeSession(deps),
  };

  return {
    name: 'identity',
    basePath: '/api/v1/auth',
    router: createIdentityRoutes({ useCases }),
    publicApi: createIdentityPublicApi({ tokenService, workspaceRepository, unitOfWork }),
  };
}
