import { Router } from 'express';
import { asyncHandler } from '../../../../platform/http/asyncHandler.js';

export function createHealthRoutes({ getHealth }) {
  const router = Router();

  // Liveness: apakah proses hidup. Tidak menyentuh dependensi apa pun —
  // orkestrator tidak boleh me-restart API hanya karena Redis sedang lambat.
  router.get('/live', (_req, res) => res.status(200).json({ status: 'alive' }));

  // Readiness: apakah proses siap menerima lalu lintas.
  router.get(
    '/ready',
    asyncHandler(async (_req, res) => {
      const result = await getHealth();
      res.status(result.status === 'healthy' ? 200 : 503).json(result);
    }),
  );

  return router;
}
