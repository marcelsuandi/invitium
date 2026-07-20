import { uuidv7 } from '../../../shared/kernel/identifier.js';

export const IdentifierKind = Object.freeze({ PHONE: 'phone', EMAIL: 'email' });

const E164 = /^\+[1-9]\d{7,14}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Menormalkan nomor telepon Indonesia ke E.164.
 *
 * Pengguna mengetik "0812...", "62812...", "+62 812-...". Ketiganya orang yang
 * sama. Tanpa normalisasi, uxp_user_account__phone_active tidak akan pernah
 * mendeteksi duplikat (BR-001) — constraint database hanya sebaik data yang
 * masuk ke sana.
 */
export function normalizePhone(raw) {
  if (typeof raw !== 'string') return null;
  const digits = raw.replace(/[^\d+]/g, '');

  let e164;
  if (digits.startsWith('+')) e164 = digits;
  else if (digits.startsWith('0')) e164 = `+62${digits.slice(1)}`;
  else if (digits.startsWith('62')) e164 = `+${digits}`;
  else e164 = `+62${digits}`;

  return E164.test(e164) ? e164 : null;
}

export function normalizeEmail(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  return EMAIL.test(trimmed) ? trimmed : null;
}

/**
 * Mengenali jenis identitas dari satu masukan bebas.
 * Pengguna tidak perlu memilih "telepon atau email" — sistem yang menebak.
 */
export function classifyIdentifier(raw) {
  const email = normalizeEmail(raw);
  if (email) return { kind: IdentifierKind.EMAIL, value: email };

  const phone = normalizePhone(raw);
  if (phone) return { kind: IdentifierKind.PHONE, value: phone };

  return null;
}

export function createUserAccount({ kind, value, displayName }) {
  const now = new Date();
  return {
    id: uuidv7(),
    email: kind === IdentifierKind.EMAIL ? value : null,
    phoneE164: kind === IdentifierKind.PHONE ? value : null,
    emailVerifiedAt: kind === IdentifierKind.EMAIL ? now : null,
    phoneVerifiedAt: kind === IdentifierKind.PHONE ? now : null,
    displayName: displayName?.trim() || defaultDisplayName(kind, value),
    preferredLocale: 'id-ID',
    status: 'active',
    failedLoginCount: 0,
    lockedUntil: null,
  };
}

function defaultDisplayName(kind, value) {
  if (kind === IdentifierKind.EMAIL) return value.split('@')[0];
  return `Pengguna ${value.slice(-4)}`;
}

/**
 * DDR-02 — setiap pengguna memperoleh workspace personal, termasuk pengguna B2C.
 *
 * Ini yang menghilangkan percabangan "kalau workspace kosong, bandingkan userId"
 * dari setiap kebijakan RLS. Satu baris tambahan per pengguna, ditukar dengan
 * satu aturan isolasi yang berlaku seragam di seluruh sistem.
 */
export function createPersonalWorkspace(user) {
  return {
    id: uuidv7(),
    kind: 'personal',
    name: user.displayName,
    ownerUserId: user.id,
    countryCode: 'ID',
    dataRegion: 'id-primary',
  };
}
