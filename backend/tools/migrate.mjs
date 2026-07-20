import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';

// Migrasi tinggal di database/, bukan di backend/. Skema adalah milik sistem,
// bukan milik satu aplikasi — dan memisahkannya membuat jelas bahwa perubahan
// skema menyentuh kontrak yang dipakai lebih dari satu komponen.
// Di kontainer, database/migrations dipasang sebagai volume ke /app/migrations.
const dir = process.env.MIGRATIONS_DIR
  ? path.resolve(process.env.MIGRATIONS_DIR)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();
await client.query(`
  CREATE SCHEMA IF NOT EXISTS platform;
  CREATE TABLE IF NOT EXISTS platform.schema_migration (
    filename   text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  );
`);

const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
const { rows } = await client.query('SELECT filename FROM platform.schema_migration');
const applied = new Set(rows.map((r) => r.filename));

let count = 0;
for (const file of files) {
  if (applied.has(file)) continue;
  const sql = await readFile(path.join(dir, file), 'utf8');
  // Migrasi selalu maju, tidak ada skrip mundur (MG-1).
  // Setiap berkas dijalankan dalam satu transaksi: berhasil seluruhnya atau tidak sama sekali.
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO platform.schema_migration (filename) VALUES ($1)', [file]);
    await client.query('COMMIT');
    console.log(`  diterapkan  ${file}`);
    count += 1;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(`  GAGAL       ${file}\n${err.message}`);
    process.exitCode = 1;
    break;
  }
}

console.log(count === 0 ? 'Tidak ada migrasi baru.' : `${count} migrasi diterapkan.`);
await client.end();
