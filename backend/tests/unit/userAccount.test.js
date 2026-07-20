import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePhone,
  normalizeEmail,
  classifyIdentifier,
  createUserAccount,
  createPersonalWorkspace,
} from '../../src/modules/identity/domain/userAccount.js';

test('BR-001: tiga cara menulis nomor yang sama dinormalkan menjadi satu', () => {
  const expected = '+6281234567890';
  assert.equal(normalizePhone('081234567890'), expected);
  assert.equal(normalizePhone('6281234567890'), expected);
  assert.equal(normalizePhone('+62 812-3456-7890'), expected);
});

test('nomor yang terlalu pendek ditolak, bukan diterima diam-diam', () => {
  assert.equal(normalizePhone('0812'), null);
  assert.equal(normalizePhone('bukan nomor'), null);
});

test('email dinormalkan ke huruf kecil', () => {
  assert.equal(normalizeEmail('  Marcel@Example.COM '), 'marcel@example.com');
  assert.equal(normalizeEmail('bukan-email'), null);
});

test('jenis identitas dikenali tanpa pengguna perlu memilih', () => {
  assert.deepEqual(classifyIdentifier('a@b.co'), { kind: 'email', value: 'a@b.co' });
  assert.deepEqual(classifyIdentifier('08123456789'), { kind: 'phone', value: '+628123456789' });
  assert.equal(classifyIdentifier('???'), null);
});

test('DDR-02: setiap pengguna baru memperoleh workspace personal', () => {
  const user = createUserAccount({ kind: 'phone', value: '+628123456789', displayName: 'Sinta' });
  const workspace = createPersonalWorkspace(user);
  assert.equal(workspace.kind, 'personal');
  assert.equal(workspace.ownerUserId, user.id);
  assert.equal(workspace.name, 'Sinta');
  assert.equal(workspace.dataRegion, 'id-primary');
});

test('pengguna tanpa nama tetap memperoleh nama tampilan yang masuk akal', () => {
  const byPhone = createUserAccount({ kind: 'phone', value: '+628123456789' });
  const byEmail = createUserAccount({ kind: 'email', value: 'marcel@example.com' });
  assert.equal(byPhone.displayName, 'Pengguna 6789');
  assert.equal(byEmail.displayName, 'marcel');
});
