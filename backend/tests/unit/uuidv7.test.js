import test from 'node:test';
import assert from 'node:assert/strict';
import { uuidv7, isUuid } from '../../src/shared/kernel/identifier.js';

test('DDR-01: UUIDv7 berbentuk sah dan bernomor versi 7', () => {
  const id = uuidv7();
  assert.ok(isUuid(id));
  assert.equal(id[14], '7');
  assert.ok(['8', '9', 'a', 'b'].includes(id[19]));
});

test('DDR-01: UUIDv7 terurut secara leksikografis mengikuti waktu', async () => {
  const first = uuidv7();
  await new Promise((r) => setTimeout(r, 5));
  const second = uuidv7();
  assert.ok(first < second, 'urutan waktu tidak terjaga — lokalitas indeks hilang');
});

test('id yang dibangkitkan berturut-turut tetap unik', () => {
  const ids = new Set(Array.from({ length: 5000 }, () => uuidv7()));
  assert.equal(ids.size, 5000);
});
