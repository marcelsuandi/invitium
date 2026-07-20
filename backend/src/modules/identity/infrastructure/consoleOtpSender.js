import { logger } from '../../../platform/logger/index.js';

/**
 * Adapter pengiriman OTP untuk pengembangan.
 *
 * OI-01 dalam SRS mencatat kebijakan dan tarif penyedia pesan belum final. Justru
 * karena itu pengiriman berada di balik port: mengganti adapter ini dengan
 * penyedia sungguhan nanti adalah perubahan satu berkas, dan logika pembatasan
 * serta preferensi tidak tersentuh sama sekali.
 */
export function createConsoleOtpSender() {
  return {
    async send(kind, destination, code) {
      logger.info({ kind, destination, code }, '[DEV] Kode sekali pakai diterbitkan');
    },
  };
}
