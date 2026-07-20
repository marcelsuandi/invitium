function toDomain(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    deviceFingerprint: row.device_fingerprint,
    issuedAt: row.issued_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    rotatedFromId: row.rotated_from_id,
  };
}

export function createPostgresSessionRepository() {
  return {
    async insert(client, session) {
      const { rows } = await client.query(
        `INSERT INTO tenancy.user_session
           (id, user_id, refresh_token_hash, device_fingerprint,
            ip_first_seen, expires_at, rotated_from_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          session.id,
          session.userId,
          session.refreshTokenHash,
          session.deviceFingerprint,
          session.ipFirstSeen,
          session.expiresAt,
          session.rotatedFromId ?? null,
        ],
      );
      return toDomain(rows[0]);
    },

    async findActiveByHash(client, tokenHash) {
      const { rows } = await client.query(
        `SELECT * FROM tenancy.user_session
          WHERE refresh_token_hash = $1 AND revoked_at IS NULL
          LIMIT 1`,
        [tokenHash],
      );
      return toDomain(rows[0]);
    },

    async revoke(client, id) {
      await client.query(
        `UPDATE tenancy.user_session SET revoked_at = now()
          WHERE id = $1 AND revoked_at IS NULL`,
        [id],
      );
    },

    async revokeAllForUser(client, userId) {
      await client.query(
        `UPDATE tenancy.user_session SET revoked_at = now()
          WHERE user_id = $1 AND revoked_at IS NULL`,
        [userId],
      );
    },
  };
}
