import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * PENEGAK BATAS MODUL.
 *
 * Dokumen arsitektur menyebut ini keputusan terpenting sekaligus paling tidak
 * terlihat: yang membedakan modular monolith yang bertahan dari monolit kusut
 * bukan niat baik, melainkan apakah batasnya ditegakkan mesin. Batas yang hanya
 * tertulis di dokumen akan dilanggar dalam tiga bulan — biasanya pada malam
 * menjelang tenggat, oleh orang yang sedang terburu-buru dan bermaksud baik.
 *
 * Aturan yang ditegakkan:
 *  MR-1  Modul hanya boleh mengimpor modul lain melalui contracts/
 *  MR-4  Ketergantungan melingkar antar modul dilarang
 *  L-1   Domain dilarang mengimpor lapisan mana pun di luar dirinya
 *  L-2   Application dilarang mengimpor infrastructure atau interface
 *  L-3   platform/ dilarang mengimpor modules/
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = path.join(ROOT, 'src');

const violations = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.name.endsWith('.js')) files.push(full);
  }
  return files;
}

const IMPORT_RE = /^\s*import\s+(?:[\s\S]*?from\s+)?['"]([^'"]+)['"]/gm;

function relativeToSrc(file) {
  return path.relative(SRC, file).split(path.sep).join('/');
}

function moduleNameOf(relPath) {
  const match = relPath.match(/^modules\/([^/]+)\//);
  return match ? match[1] : null;
}

function layerOf(relPath) {
  const match = relPath.match(/^modules\/[^/]+\/([^/]+)\//);
  return match ? match[1] : null;
}

function resolveImport(fromFile, spec) {
  if (!spec.startsWith('.')) return null;
  const abs = path.resolve(path.dirname(fromFile), spec);
  return path.relative(SRC, abs).split(path.sep).join('/');
}

const graph = new Map();

const files = await walk(SRC);

for (const file of files) {
  const rel = relativeToSrc(file);
  const source = await readFile(file, 'utf8');
  const fromModule = moduleNameOf(rel);
  const fromLayer = layerOf(rel);

  for (const match of source.matchAll(IMPORT_RE)) {
    const target = resolveImport(file, match[1]);
    if (!target) continue;

    const toModule = moduleNameOf(target);
    const toLayer = layerOf(target);

    if (rel.startsWith('platform/') && target.startsWith('modules/')) {
      violations.push(`L-3  ${rel}\n     mengimpor ${target}\n     platform/ tidak boleh bergantung pada modules/`);
    }

    if (fromModule && toModule && fromModule !== toModule) {
      if (!target.startsWith(`modules/${toModule}/contracts/`)) {
        violations.push(`MR-1 ${rel}\n     mengimpor ${target}\n     impor lintas modul hanya sah lewat contracts/`);
      }
      if (!graph.has(fromModule)) graph.set(fromModule, new Set());
      graph.get(fromModule).add(toModule);
    }

    if (fromModule && fromModule === toModule) {
      if (fromLayer === 'domain' && toLayer && toLayer !== 'domain') {
        violations.push(`L-1  ${rel}\n     mengimpor ${target}\n     domain/ tidak boleh bergantung pada lapisan lain`);
      }
      if (fromLayer === 'application' && ['infrastructure', 'interface'].includes(toLayer)) {
        violations.push(`L-2  ${rel}\n     mengimpor ${target}\n     application/ tidak boleh bergantung pada ${toLayer}/`);
      }
    }
  }
}

function findCycle() {
  const visiting = new Set();
  const done = new Set();
  let cycle = null;

  function dfs(node, trail) {
    if (cycle) return;
    if (visiting.has(node)) {
      cycle = [...trail.slice(trail.indexOf(node)), node].join(' -> ');
      return;
    }
    if (done.has(node)) return;
    visiting.add(node);
    for (const next of graph.get(node) ?? []) dfs(next, [...trail, node]);
    visiting.delete(node);
    done.add(node);
  }

  for (const node of graph.keys()) dfs(node, []);
  return cycle;
}

const cycle = findCycle();
if (cycle) violations.push(`MR-4 Ketergantungan melingkar antar modul: ${cycle}`);

if (violations.length > 0) {
  console.error(`\nBatas modul dilanggar (${violations.length}):\n`);
  for (const v of violations) console.error(`  ${v}\n`);
  console.error('Perbaiki pelanggaran di atas, atau ajukan perubahan aturan secara eksplisit.\n');
  process.exit(1);
}

console.log(`dependency-guard: ${files.length} berkas diperiksa, batas modul utuh.`);
