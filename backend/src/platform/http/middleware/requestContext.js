import { AsyncLocalStorage } from 'node:async_hooks';
import { traceId as newTraceId } from '../../../shared/kernel/identifier.js';

const storage = new AsyncLocalStorage();

export function requestContext() {
  return function middleware(req, res, next) {
    const traceId = req.get('x-request-id') ?? newTraceId();
    const ctx = { traceId, startedAt: Date.now(), auth: null };

    req.context = ctx;
    res.setHeader('x-request-id', traceId);

    storage.run(ctx, () => next());
  };
}

/**
 * Konteks permintaan yang dapat dibaca dari lapisan mana pun tanpa harus
 * meneruskan `req` ke bawah. Dipakai logger dan penelusuran — bukan untuk
 * data bisnis. Aturan: use case menerima parameter eksplisit, tidak
 * mengambil dari sini. Konteks tersembunyi yang dipakai logika bisnis
 * membuat pengujian menjadi tebak-tebakan.
 */
export function currentContext() {
  return storage.getStore() ?? null;
}
