import { logger } from '../../platform/logger/index.js';

/**
 * Proses worker.
 *
 * Sengaja dipisahkan sejak Increment 1 meski belum ada pekerjaan yang diproses
 * (ADR-06). Alasannya: memisahkan worker dari API setelah kode terlanjur
 * mengasumsikan keduanya satu proses adalah pekerjaan besar. Menyiapkan
 * pemisahannya sekarang berbiaya hampir nol.
 *
 * Increment berikutnya mengisi berkas ini dengan outbox publisher dan konsumen
 * antrean.
 */
logger.info('Invitium worker siap — belum ada pekerjaan terdaftar');

process.on('SIGTERM', () => process.exit(0));
process.on('SIGINT', () => process.exit(0));

setInterval(() => {}, 1 << 30);
