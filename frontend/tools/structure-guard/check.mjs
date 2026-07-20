import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * PENEGAK BATAS FRONTEND.
 *
 * Padanan dependency-guard di backend, dengan aturan yang disesuaikan pada
 * lapisan Atomic Design. Alasannya sama persis: batas yang hanya tertulis di
 * README akan dilanggar dalam tiga bulan, biasanya oleh orang yang bermaksud
 * baik dan sedang terburu-buru.
 *
 * Aturan:
 *  F-1  design-system/ tidak boleh mengimpor modules/ atau shared/api/
 *       (design system wajib bebas domain agar benar-benar dapat dipakai ulang)
 *  F-2  atoms/ tidak boleh mengimpor molecules/ atau organisms/
 *       (arah komposisi Atomic Design hanya satu arah: dari kecil ke besar)
 *  F-3  molecules/ tidak boleh mengimpor organisms/
 *  F-4  Modul tidak boleh mengimpor bagian dalam modul lain selain stores/ dan routes.js
 *  F-5  shared/ tidak boleh mengimpor modules/
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = path.join(ROOT, 'src');
const violations = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const out = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (/\.(js|vue)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const IMPORT_RE = /(?:^|\s)(?:import|from)\s+['"]([^'"]+)['"]/gm;

const files = await walk(SRC);

for (const file of files) {
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  const source = await readFile(file, 'utf8');

  for (const match of source.matchAll(IMPORT_RE)) {
    const spec = match[1];
    let target = null;

    if (spec.startsWith('@ds/')) target = `design-system/${spec.slice(4)}`;
    else if (spec.startsWith('@shared/')) target = `shared/${spec.slice(8)}`;
    else if (spec.startsWith('@modules/')) target = `modules/${spec.slice(9)}`;
    else if (spec.startsWith('@app/')) target = `app/${spec.slice(5)}`;
    else if (spec.startsWith('.')) {
      target = path
        .relative(SRC, path.resolve(path.dirname(file), spec))
        .split(path.sep)
        .join('/');
    }
    if (!target) continue;

    if (rel.startsWith('design-system/')) {
      if (target.startsWith('modules/') || target.startsWith('shared/api/')) {
        violations.push(`F-1  ${rel}\n     mengimpor ${target}\n     design-system wajib bebas domain`);
      }
      if (rel.startsWith('design-system/atoms/') && /^design-system\/(molecules|organisms)\//.test(target)) {
        violations.push(`F-2  ${rel}\n     mengimpor ${target}\n     atom tidak boleh menyusun molekul atau organisme`);
      }
      if (rel.startsWith('design-system/molecules/') && target.startsWith('design-system/organisms/')) {
        violations.push(`F-3  ${rel}\n     mengimpor ${target}\n     molekul tidak boleh menyusun organisme`);
      }
    }

    if (rel.startsWith('shared/') && target.startsWith('modules/')) {
      violations.push(`F-5  ${rel}\n     mengimpor ${target}\n     shared/ tidak boleh bergantung pada modul`);
    }

    const fromModule = rel.match(/^modules\/([^/]+)\//)?.[1];
    const toModule = target.match(/^modules\/([^/]+)\//)?.[1];
    if (fromModule && toModule && fromModule !== toModule) {
      const allowed =
        target.startsWith(`modules/${toModule}/stores/`) ||
        target === `modules/${toModule}/routes.js`;
      if (!allowed) {
        violations.push(`F-4  ${rel}\n     mengimpor ${target}\n     lintas modul hanya lewat stores/ atau routes.js`);
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`\nBatas struktur dilanggar (${violations.length}):\n`);
  for (const v of violations) console.error(`  ${v}\n`);
  process.exit(1);
}

console.log(`structure-guard: ${files.length} berkas diperiksa, batas struktur utuh.`);
