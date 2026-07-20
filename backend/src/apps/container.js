import { pool } from '../platform/persistence/pool.js';
import { redis } from '../platform/cache/redis.js';
import { withTenantTransaction, withUntenantedTransaction } from '../platform/persistence/unitOfWork.js';
import { systemClock } from '../shared/kernel/clock.js';
import { config } from '../platform/config/index.js';

import { createHealthModule } from '../modules/health/module.js';
import { createIdentityModule } from '../modules/identity/module.js';

/**
 * Perakitan aplikasi — composition root.
 *
 * Berkas ini tinggal di apps/, BUKAN di platform/. Pembedaannya bukan selera:
 * platform/ menyediakan kapabilitas teknis dan tidak boleh tahu modul bisnis apa
 * yang ada (aturan L-3). Composition root justru pekerjaannya mengetahui itu,
 * sehingga ia milik lapisan aplikasi. dependency-guard menangkap penempatan yang
 * keliru pada percobaan pertama — persis fungsi yang diharapkan darinya.
 *
 * Ini SATU-SATUNYA tempat di seluruh basis kode yang mengetahui daftar modul.
 * Tidak ada modul yang mengimpor modul lain secara langsung; bila sebuah modul
 * membutuhkan kapabilitas modul lain, ia menerimanya di sini melalui publicApi.
 * Dengan begitu graf ketergantungan tetap berbentuk pohon, bukan jaring — dan
 * memisahkan sebuah modul menjadi layanan tersendiri kelak menjadi pekerjaan
 * berhari-hari, bukan berbulan-bulan.
 */
export function buildContainer() {
  const unitOfWork = {
    tenant: withTenantTransaction,
    untenanted: withUntenantedTransaction,
  };

  const shared = { pool, redis, unitOfWork, clock: systemClock, config };

  const identity = createIdentityModule(shared);
  const health = createHealthModule(shared);

  const modules = [health, identity];

  return {
    ...shared,
    modules,
    publicApis: Object.fromEntries(
      modules.filter((m) => m.publicApi).map((m) => [m.name, m.publicApi]),
    ),
  };
}
