import { config } from '../../platform/config/index.js';
import { logger } from '../../platform/logger/index.js';
import { buildContainer } from '../container.js';
import { closePool } from '../../platform/persistence/pool.js';
import { closeRedis } from '../../platform/cache/redis.js';
import { createServer } from './server.js';

const container = buildContainer();
const app = createServer(container);

const server = app.listen(config.PORT, () => {
  logger.info(
    { port: config.PORT, env: config.NODE_ENV, modules: container.modules.map((m) => m.name) },
    'Invitium API siap',
  );
});

/**
 * Penghentian yang tertib.
 *
 * Tanpa ini, penerapan versi baru memutus permintaan yang sedang berjalan di
 * tengah jalan — termasuk transaksi pembayaran. Server berhenti menerima
 * koneksi baru lebih dahulu, menyelesaikan yang sedang berjalan, baru menutup
 * pool. Batas 10 detik mencegah proses menggantung selamanya.
 */
async function shutdown(signal) {
  logger.info({ signal }, 'Sinyal berhenti diterima, menutup dengan tertib');
  const force = setTimeout(() => {
    logger.error('Penutupan tertib melewati batas waktu, keluar paksa');
    process.exit(1);
  }, 10_000);

  server.close(async () => {
    try {
      await Promise.allSettled([closePool(), closeRedis()]);
      clearTimeout(force);
      logger.info('Selesai');
      process.exit(0);
    } catch (err) {
      logger.error({ err }, 'Kesalahan saat menutup');
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'Penolakan promise tidak tertangani');
  process.exit(1);
});
