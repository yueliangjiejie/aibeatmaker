// Appends short content-hash queries (?v=) to built asset URLs so the Worker
// can cache them immutably for a year (see src/index.js). Run after the dist
// tree is assembled, before validation. Portable: runs anywhere node does.
//
// fonts.css was merged into styles.css, so @font-face src URLs are versioned
// inside the built styles.css. Hero media (demo.webm/.mp4/poster) and the two
// preloaded variable fonts are versioned directly in the HTML.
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

const targets = ['wav.js', 'beat-pad.js', 'instruments.js', 'guide-conversion.js', 'app.js', 'styles.css', 'content.css', 'search.js'];

(async () => {
  const hashes = {};
  for (const name of targets) hashes[name] = await short(join(outDir, name));

  // Version the Sample Pack fetch URL inside the built app.js. The fetch path
  // is a runtime template literal, so stamp one pack hash (any sample change
  // busts the whole pack's cache) onto the literal.
  const kitDir = join(outDir, 'assets', 'kits', 'sample-vol1');
  const appJsPath = join(outDir, 'app.js');
  let appJs = await readFile(appJsPath, 'utf8');
  const samplePack = createHash('sha256');
  for (const file of (await readdir(kitDir)).filter(f => f.endsWith('.mp3')).sort()) {
    samplePack.update(await readFile(join(kitDir, file)));
  }
  const packVersion = samplePack.digest('hex').slice(0, 8);
  // esbuild renames the template variable, so match the invariant shape.
  appJs = appJs.replace(/(\/assets\/kits\/sample-vol1\/\$\{[^}]+\}\.mp3)(`)/g, '$1?v=' + packVersion + '$2');
  await writeFile(appJsPath, appJs);

  // Version-stamped URLs: hero media under /assets/ and font files under
  // /assets/fonts/ (the two variable fonts are preloaded from the HTML head).
  const versioned = {};
  for (const rel of await readdir(join(outDir, 'assets'))) {
    if (/\.(webm|mp4|webp|gif|mp3)$/.test(rel)) {
      versioned[`assets/${rel}`] = await short(join(outDir, 'assets', rel));
    }
  }
  for (const rel of await readdir(join(outDir, 'assets', 'fonts'))) {
    if (rel.endsWith('.woff2')) {
      versioned[`assets/fonts/${rel}`] = await short(join(outDir, 'assets', 'fonts', rel));
    }
  }

  for await (const file of walk(outDir)) {
    let html = await readFile(file, 'utf8');
    const before = html;
    for (const name of ['wav.js', 'beat-pad.js', 'instruments.js', 'guide-conversion.js']) html = html.replace(`src="/${name}"`, `src="/${name}?v=${hashes[name]}"`);
    html = html.replace(/app\.js(?:\?v=[0-9a-f]+)?"/g, `app.js?v=${hashes['app.js']}"`);
    html = html.replace(/styles\.css(?:\?v=[0-9a-zA-Z-]+)?"/g, `styles.css?v=${hashes['styles.css']}"`);
    html = html.replace(/\/content\.css(?:\?v=[0-9a-f]+)?"/g, `/content.css?v=${hashes['content.css']}"`);
    html = html.replace(/\/search\.js(?:\?v=[0-9a-f]+)?"/g, `/search.js?v=${hashes['search.js']}"`);
    html = html.replace(/\/(assets\/[A-Za-z0-9._-]+\.(?:webm|mp4|webp|gif|mp3))(?:\?v=[0-9a-f]*)?"/g,
      (match, path) => `/${path}?v=${versioned[path] ?? match}"`);
    html = html.replace(/\/(assets\/fonts\/[A-Za-z0-9._-]+\.woff2)(?:\?v=[0-9a-f]*)?"/g,
      (match, path) => `/${path}?v=${versioned[path] ?? match}"`);
    if (html !== before) await writeFile(file, html);
  }

  // Version the woff2 references inside the built styles.css (@font-face src).
  const cssPath = join(outDir, 'styles.css');
  let css = await readFile(cssPath, 'utf8');
  for (const w of await readdir(join(outDir, 'assets', 'fonts'))) {
    if (!w.endsWith('.woff2')) continue;
    const ver = await short(join(outDir, 'assets', 'fonts', w));
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    css = css.replace(new RegExp(`/assets/fonts/${escaped}(?:\\?v=[0-9a-f]+)?'`, 'g'), `/assets/fonts/${w}?v=${ver}'`);
  }
  await writeFile(cssPath, css);
  console.log('hash-assets:', JSON.stringify({ ...hashes, media: versioned }));
})().catch(error => { console.error(error); process.exit(1); });
