import { pool } from './pool.js';
import { isUuid } from '../../shared/kernel/identifier.js';
import { AppError, ErrorCode } from '../errors/AppError.js';

/**
 * Unit of Work — satu-satunya pintu menuju database.
 *
 * ================== BAGIAN PALING KRITIS DI SELURUH BACKEND ==================
 *
 * Dokumen database menandai RD-01 sebagai risiko terbesar: memakai `SET` alih-alih
 * `SET LOCAL` untuk konteks penyewa. `SET` bertahan pada koneksi setelah transaksi
 * selesai; ketika koneksi kembali ke pool dan dipakai pengguna lain, konteks
 * penyewa yang salah ikut terbawa — dan pengguna kedua membaca data penyewa
 * pertama. Kebocoran ini tidak muncul di beban rendah dan tidak tertangkap tes
 * unit biasa.
 *
 * Mitigasinya struktural, bukan disiplin: modul TIDAK PERNAH memegang klien pg
 * secara langsung. Satu-satunya jalan mendapatkan klien adalah lewat fungsi di
 * bawah ini, dan fungsi ini SELALU menerbitkan SET LOCAL di dalam transaksi.
 * Tidak ada jalur di mana seorang engineer bisa "lupa" menetapkan konteks.
 * =============================================================================
 */

async function begin(client) {
  await client.query('BEGIN');
}

/**
 * Transaksi bercakupan penyewa. Semua kueri di dalamnya tunduk pada RLS.
 *
 * @param {{ workspaceId: string, userId?: string|null }} tenant
 * @param {(client: import('pg').PoolClient) => Promise<any>} work
 */
export async function withTenantTransaction(tenant, work) {
  if (!tenant || !isUuid(tenant.workspaceId)) {
    // Gagal keras, bukan diam-diam melewati RLS.
    throw new AppError({
      code: ErrorCode.SYS_UNEXPECTED,
      message: 'Ada gangguan di sistem kami.',
      action: 'Coba lagi sebentar lagi.',
      meta: { reason: 'workspaceId tidak valid saat membuka transaksi bertenant' },
    });
  }

  const client = await pool.connect();
  try {
    await begin(client);

    // SET LOCAL — bukan SET. Otomatis hilang saat COMMIT/ROLLBACK.
    await client.query('SELECT set_config($1, $2, true)', [
      'invitium.workspace_id',
      tenant.workspaceId,
    ]);
    if (tenant.userId) {
      await client.query('SELECT set_config($1, $2, true)', ['invitium.user_id', tenant.userId]);
    }

    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Transaksi tanpa konteks penyewa.
 *
 * Dipakai HANYA untuk tabel yang memang tidak bertenant: user_account,
 * auth_credential, user_session. Dinamai eksplisit agar setiap pemanggilan
 * terlihat jelas saat peninjauan kode — kalau muncul di modul bisnis,
 * itu tanda batas dilanggar.
 */
export async function withUntenantedTransaction(work) {
  const client = await pool.connect();
  try {
    await begin(client);
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
