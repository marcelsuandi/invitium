import test from 'node:test';
import assert from 'node:assert/strict';
import {
  registerFailedAttempt,
  isLocked,
  minutesUntilUnlock,
  MAX_FAILED_ATTEMPTS,
} from '../../src/modules/identity/domain/policies/lockoutPolicy.js';

const NOW = new Date('2026-07-20T10:00:00Z');

test('BR-007: percobaan gagal menaikkan hitungan tanpa mengunci', () => {
  const next = registerFailedAttempt({ failedLoginCount: 2 }, NOW, 15);
  assert.equal(next.failedLoginCount, 3);
  assert.equal(next.lockedUntil, null);
  assert.equal(next.justLocked, false);
});

test('BR-007: percobaan kelima mengunci akun selama 15 menit', () => {
  const next = registerFailedAttempt({ failedLoginCount: MAX_FAILED_ATTEMPTS - 1 }, NOW, 15);
  assert.equal(next.justLocked, true);
  assert.equal(next.failedLoginCount, 0);
  assert.equal(next.lockedUntil.toISOString(), '2026-07-20T10:15:00.000Z');
});

test('akun terkunci dikenali, dan sisa waktunya dibulatkan ke atas', () => {
  const user = { lockedUntil: '2026-07-20T10:12:30Z' };
  assert.equal(isLocked(user, NOW), true);
  assert.equal(minutesUntilUnlock(user, NOW), 13);
});

test('kunci yang sudah lewat tidak lagi dianggap aktif', () => {
  assert.equal(isLocked({ lockedUntil: '2026-07-20T09:59:00Z' }, NOW), false);
});
