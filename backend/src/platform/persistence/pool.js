import pg from 'pg';
import { config } from '../config/index.js';
import { logger } from '../logger/index.js';

const { Pool, types } = pg;

// numeric (OID 1700) dikembalikan sebagai string, bukan float.
// Uang disimpan numeric(20,4) (DDR-05); mengubahnya jadi Number JavaScript
// akan kehilangan presisi persis pada data yang paling tidak boleh salah.
types.setTypeParser(1700, (v) => v);

// int8 (OID 20) juga string — di luar Number.MAX_SAFE_INTEGER.
types.setTypeParser(20, (v) => v);

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: config.DATABASE_POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  application_name: 'invitium-api',
});

pool.on('error', (err) => {
  logger.error({ err }, 'Klien idle di pool mengalami kesalahan');
});

export async function closePool() {
  await pool.end();
}
