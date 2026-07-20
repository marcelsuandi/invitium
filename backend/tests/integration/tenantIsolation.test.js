import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * TES PALING PENTING DI SELURUH SUITE.
 *
 * Dokumen database menandai RD-01 sebagai risiko terbesar: konteks penyewa yang
 * bocor lewat koneksi yang dikembalikan ke pool. Kebocoran itu tidak muncul pada
 * beban rendah dan tidak tertangkap tes unit — ia baru menampakkan diri pada hari
 * trafik tinggi, ketika koneksi benar-benar dipakai bergantian oleh pengguna
 * berbeda.
 *
 * Tes ini memaksa dua transaksi berbeda memakai pool yang sama, lalu membuktikan
 * konteks penyewa pertama tidak terbawa ke transaksi kedua maupun ke koneksi
 * setelah transaksi selesai.
 *
 * Jalankan dengan database sungguhan:
 *   docker compose up -d postgres redis
 *   DATABASE_URL=... npm run migrate
 *   DATABASE_URL=... node --test tests/integration/tenantIsolation.test.js
 */

const hasDatabase = Boolean(process.env.DATABASE_URL);
const skip = hasDatabase ? false : 'DATABASE_URL tidak diset — tes dilewati';

test('RD-01: konteks penyewa tidak bocor antar transaksi', { skip }, async () => {
  const { withTenantTransaction } = await import('../../src/platform/persistence/unitOfWork.js');

  const workspaceA = '018f3a2e-0000-7000-8000-00000000000a';
  const workspaceB = '018f3a2e-0000-7000-8000-00000000000b';

  const seenA = await withTenantTransaction({ workspaceId: workspaceA }, async (client) => {
    const { rows } = await client.query('SELECT platform.current_workspace_id() AS id');
    return rows[0].id;
  });

  // Transaksi berikutnya sangat mungkin memperoleh koneksi fisik yang sama.
  const seenB = await withTenantTransaction({ workspaceId: workspaceB }, async (client) => {
    const { rows } = await client.query('SELECT platform.current_workspace_id() AS id');
    return rows[0].id;
  });

  assert.equal(seenA, workspaceA);
  assert.equal(
    seenB,
    workspaceB,
    'konteks penyewa bocor antar transaksi — SET dipakai, bukan SET LOCAL',
  );
});

test('RD-01: konteks tidak bertahan setelah transaksi selesai', { skip }, async () => {
  const { withTenantTransaction } = await import('../../src/platform/persistence/unitOfWork.js');
  const { pool, closePool } = await import('../../src/platform/persistence/pool.js');

  await withTenantTransaction({ workspaceId: '018f3a2e-0000-7000-8000-00000000000a' }, async (c) => {
    await c.query('SELECT 1');
  });

  const client = await pool.connect();
  try {
    const { rows } = await client.query('SELECT platform.current_workspace_id() AS id');
    assert.equal(rows[0].id, null, 'konteks penyewa bertahan pada koneksi setelah COMMIT');
  } finally {
    client.release();
    await closePool();
  }
});

test('transaksi bertenant menolak workspaceId yang tidak valid', { skip }, async () => {
  const { withTenantTransaction } = await import('../../src/platform/persistence/unitOfWork.js');
  await assert.rejects(
    () => withTenantTransaction({ workspaceId: 'bukan-uuid' }, async () => null),
    /gangguan di sistem/i,
  );
});
