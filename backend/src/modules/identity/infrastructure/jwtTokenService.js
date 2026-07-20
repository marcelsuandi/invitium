import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';
import { IdentityErrors } from '../domain/errors.js';

/**
 * Token akses: JWT bertanda tangan, berumur pendek (15 menit).
 * Token penyegar: string acak buram, disimpan sebagai hash di database.
 *
 * Token penyegar sengaja BUKAN JWT. FR-01-009 menuntut kemampuan mencabut sesi,
 * dan token mandiri tidak dapat dicabut sebelum kedaluwarsa. Untuk akun yang
 * mengendalikan uang, itu kelemahan yang tidak dapat diterima. Biayanya satu
 * pencarian database per pembaruan — harga yang murah.
 */
export function createJwtTokenService({ config }) {
  return {
    issueAccessToken(payload) {
      return jwt.sign(payload, config.JWT_ACCESS_SECRET, {
        expiresIn: config.ACCESS_TOKEN_TTL_SECONDS,
        issuer: 'invitium',
        audience: 'invitium-api',
      });
    },

    verifyAccessToken(token) {
      try {
        return jwt.verify(token, config.JWT_ACCESS_SECRET, {
          issuer: 'invitium',
          audience: 'invitium-api',
        });
      } catch (err) {
        if (err.name === 'TokenExpiredError') {
          throw IdentityErrors.sessionRevoked();
        }
        throw IdentityErrors.tokenInvalid();
      }
    },

    issueRefreshToken() {
      const token = randomBytes(32).toString('base64url');
      return { token, hash: createHash('sha256').update(token).digest() };
    },

    hashRefreshToken(token) {
      return createHash('sha256').update(token).digest();
    },
  };
}
