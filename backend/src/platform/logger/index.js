import pino from 'pino';
import { config, isProduction } from '../config/index.js';

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.body.phone',
  'req.body.email',
  'req.body.code',
  'password',
  '*.password',
  'refreshToken',
  '*.refreshToken',
];

export const logger = pino({
  level: config.LOG_LEVEL,
  redact: { paths: REDACT_PATHS, censor: '[disunting]' },
  base: { service: 'invitium-api' },
  transport: isProduction ? undefined : { target: 'pino/file', options: { destination: 1 } },
});

export function childLogger(bindings) {
  return logger.child(bindings);
}
