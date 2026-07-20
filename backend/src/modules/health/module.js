import { makeGetHealth } from './application/getHealth.js';
import { createHealthRoutes } from './interface/http/routes.js';

export function createHealthModule({ pool, redis }) {
  const getHealth = makeGetHealth({
    probes: {
      postgres: async () => { await pool.query('SELECT 1'); },
      redis: async () => { await redis.ping(); },
    },
  });

  return {
    name: 'health',
    basePath: '/health',
    router: createHealthRoutes({ getHealth }),
    publicApi: null,
  };
}
