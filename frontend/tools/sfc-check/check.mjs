import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse, compileScript, compileTemplate } from '@vue/compiler-sfc';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (e.name.endsWith('.vue')) out.push(full);
  }
  return out;
}

const files = await walk('src');
let failed = 0;

for (const file of files) {
  const source = await readFile(file, 'utf8');
  const id = path.basename(file);
  try {
    const { descriptor, errors } = parse(source, { filename: file });
    if (errors.length) throw new Error(errors.map((e) => e.message).join('; '));

    if (descriptor.scriptSetup || descriptor.script) {
      compileScript(descriptor, { id });
    }
    if (descriptor.template) {
      const r = compileTemplate({
        source: descriptor.template.content,
        filename: file,
        id,
        compilerOptions: { bindingMetadata: {} },
      });
      if (r.errors.length) throw new Error(r.errors.map((e) => e.message ?? e).join('; '));
    }
    console.log(`  ok    ${file}`);
  } catch (err) {
    failed++;
    console.error(`  GAGAL ${file}\n        ${err.message}`);
  }
}

console.log(`\n${files.length} SFC diperiksa, ${failed} gagal.`);
process.exit(failed ? 1 : 0);
