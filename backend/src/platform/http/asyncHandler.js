/**
 * Express 4 tidak menangkap penolakan Promise dari handler async.
 * Tanpa pembungkus ini, satu await yang gagal akan menggantung permintaan
 * sampai timeout, tanpa satu baris log pun.
 */
export function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
