// Appends short content-hash queries (?v=) to built asset URLs so the Worker
// can cache them immutably for a year (see src/index.js). Run after the dist
// tree is assembled, before validation. Portable: runs anywhere node does.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'dist';

async function short(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex').slice(0, 8);
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

const targets = ['app.js', 'commerce.js', 'styles.css', 'content.css', 'fonts.css'];

(async () => {
  const hashes = {};
  for (const name of targets) hashes[name] = await short(join(outDir, name));

  for await (const file of walk(outDir)) {
    let html = await readFile(file, 'utf8');
    const before = html;
    html = html.replace(/app\.js(?:\?v=[0-9a-f]+)?"/g, `app.js?v=${hashes['app.js']}"`);
    html = html.replace(/commerce\.js(?:\?v=[0-9a-f]+)?"/g, `commerce.js?v=${hashes['commerce.js']}"`);
    html = html.replace(/styles\.css(?:\?v=[0-9a-zA-Z-]+)?"/g, `styles.css?v=${hashes['styles.css']}"`);
    html = html.replace(/\/content\.css(?:\?v=[0-9a-f]+)?"/g, `/content.css?v=${hashes['content.css']}"`);
    html = html.replace(/\/fonts\.css(?:\?v=[0-9a-f]+)?"/g, `/fonts.css?v=${hashes['fonts.css']}"`);
    if (html !== before) await writeFile(file, html);
  }

  // Version the woff2 references inside the built fonts.css.
  const cssPath = join(outDir, 'fonts.css');
  let css = await readFile(cssPath, 'utf8');
  for (const w of await readdir(join(outDir, 'assets', 'fonts'))) {
    if (!w.endsWith('.woff2')) continue;
    const ver = await short(join(outDir, 'assets', 'fonts', w));
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    css = css.replace(new RegExp(`/assets/fonts/${escaped}(?:\\?v=[0-9a-f]+)?'`, 'g'), `/assets/fonts/${w}?v=${ver}'`);
  }
  await writeFile(cssPath, css);
  console.log('hash-assets:', JSON.stringify(hashes));
})().catch(error => { console.error(error); process.exit(1); });
