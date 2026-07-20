function toDomain(row) {
  if (!row) return null;
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    ownerUserId: row.owner_user_id,
    countryCode: row.country_code,
    dataRegion: row.data_region,
  };
}

export function createPostgresWorkspaceRepository() {
  return {
    async insertPersonal(client, workspace) {
      const { rows } = await client.query(
        `INSERT INTO tenancy.workspace
           (id, kind, name, owner_user_id, country_code, data_region)
         VALUES ($1, 'personal', $2, $3, $4, $5)
         RETURNING *`,
        [
          workspace.id,
          workspace.name,
          workspace.ownerUserId,
          workspace.countryCode,
          workspace.dataRegion,
        ],
      );

      await client.query(
        `INSERT INTO tenancy.workspace_member
           (id, workspace_id, user_id, workspace_role, joined_at)
         VALUES (gen_random_uuid(), $1, $2, 'admin', now())`,
        [workspace.id, workspace.ownerUserId],
      );

      return toDomain(rows[0]);
    },

    async findPersonalByOwner(client, userId) {
      const { rows } = await client.query(
        `SELECT * FROM tenancy.workspace
          WHERE owner_user_id = $1 AND kind = 'personal' AND deleted_at IS NULL
          LIMIT 1`,
        [userId],
      );
      return toDomain(rows[0]);
    },

    async listForUser(client, userId) {
      const { rows } = await client.query(
        `SELECT w.* FROM tenancy.workspace w
           JOIN tenancy.workspace_member m ON m.workspace_id = w.id
          WHERE m.user_id = $1 AND m.revoked_at IS NULL AND w.deleted_at IS NULL
          ORDER BY w.created_at`,
        [userId],
      );
      return rows.map(toDomain);
    },
  };
}
