import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';

const ALIAS = {
  '@app': 'src/app',
  '@ds': 'src/design-system',
  '@shared': 'src/shared',
  '@modules': 'src/modules',
};

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (/\.(js|vue)$/.test(e.name)) out.push(full);
  }
  return out;
}

const exists = async (p) => access(p).then(() => true).catch(() => false);
const RE = /(?:^|\s)(?:import|from)\s+['"]([^'"]+)['"]/gm;
const files = await walk('src');
let broken = 0;

for (const file of files) {
  for (const m of (await readFile(file, 'utf8')).matchAll(RE)) {
    const spec = m[1];
    let target = null;

    for (const [alias, base] of Object.entries(ALIAS)) {
      if (spec.startsWith(alias + '/')) target = path.join(base, spec.slice(alias.length + 1));
    }
    if (!target && spec.startsWith('.')) target = path.join(path.dirname(file), spec);
    if (!target) continue;

    if (!(await exists(target))) {
      console.error(`  RUSAK ${file}\n        -> ${spec} (dicari di ${target})`);
      broken++;
    }
  }
}

console.log(broken === 0
  ? `import-check: seluruh impor internal pada ${files.length} berkas terselesaikan.`
  : `\nimport-check: ${broken} impor rusak.`);
process.exit(broken ? 1 : 0);
