/**
 * Adapter Postgres untuk UserRepository.
 *
 * Repository Pattern: satu-satunya tempat SQL untuk user_account berada.
 * Use case tidak pernah melihat nama kolom, dan pemetaan snake_case ke camelCase
 * berhenti di sini. Konsekuensinya, mengganti nama kolom di database adalah
 * perubahan satu berkas, bukan perburuan lintas modul.
 *
 * Klien transaksi diterima sebagai parameter, bukan disimpan sebagai state.
 * Ini yang membuat satu repository dapat ikut serta dalam transaksi milik use
 * case tanpa membuka transaksinya sendiri — syarat agar Unit of Work bermakna.
 */

function toDomain(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    phoneE164: row.phone_e164,
    emailVerifiedAt: row.email_verified_at,
    phoneVerifiedAt: row.phone_verified_at,
    displayName: row.display_name,
    preferredLocale: row.preferred_locale,
    status: row.status,
    failedLoginCount: row.failed_login_count,
    lockedUntil: row.locked_until,
  };
}

export function createPostgresUserRepository() {
  return {
    async findByIdentifier(client, kind, value) {
      const column = kind === 'email' ? 'email' : 'phone_e164';
      const { rows } = await client.query(
        `SELECT * FROM tenancy.user_account
          WHERE ${column} = $1 AND deleted_at IS NULL
          LIMIT 1`,
        [value],
      );
      return toDomain(rows[0]);
    },

    async findById(client, id) {
      const { rows } = await client.query(
        `SELECT * FROM tenancy.user_account WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
        [id],
      );
      return toDomain(rows[0]);
    },

    async insert(client, user) {
      const { rows } = await client.query(
        `INSERT INTO tenancy.user_account
           (id, email, phone_e164, email_verified_at, phone_verified_at,
            display_name, preferred_locale, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          user.id,
          user.email,
          user.phoneE164,
          user.emailVerifiedAt,
          user.phoneVerifiedAt,
          user.displayName,
          user.preferredLocale,
          user.status,
        ],
      );
      return toDomain(rows[0]);
    },

    async updateLockState(client, id, patch) {
      await client.query(
        `UPDATE tenancy.user_account
            SET failed_login_count = $2, locked_until = $3
          WHERE id = $1`,
        [id, patch.failedLoginCount, patch.lockedUntil],
      );
    },
  };
}
