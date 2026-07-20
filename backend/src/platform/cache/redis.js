import Redis from 'ioredis';
import { config } from '../config/index.js';
import { logger } from '../logger/index.js';

export const redis = new Redis(config.REDIS_URL, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: false,
  retryStrategy: (times) => Math.min(times * 200, 3_000),
});

redis.on('error', (err) => logger.error({ err }, 'Kesalahan koneksi Redis'));
redis.on('ready', () => logger.info('Redis siap'));

export async function closeRedis() {
  await redis.quit();
}
