import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { logger } from '../../platform/logger/index.js';
import { requestContext } from '../../platform/http/middleware/requestContext.js';
import { errorHandler } from '../../platform/http/middleware/errorHandler.js';
import { notFound } from '../../platform/http/middleware/notFound.js';
import { authenticate } from '../../platform/http/middleware/authenticate.js';

export function createServer(container) {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(express.json({ limit: '256kb' }));
  app.use(requestContext());
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.context?.traceId,
      autoLogging: { ignore: (req) => req.url.startsWith('/health') },
    }),
  );

  // Autentikasi opsional dipasang global: rute yang butuh identitas membacanya
  // dari req.context.auth, rute publik mengabaikannya. Rute yang WAJIB
  // terautentikasi memasang authenticate({ required: true }) sendiri.
  app.use(authenticate({ identityApi: container.publicApis.identity, required: false }));

  for (const mod of container.modules) {
    app.use(mod.basePath, mod.router);
    logger.debug({ module: mod.name, basePath: mod.basePath }, 'Modul terpasang');
  }

  app.use(notFound());
  app.use(errorHandler());

  return app;
}
