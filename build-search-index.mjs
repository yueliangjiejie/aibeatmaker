// Builds dist/search-index.json for the site's client-side search.
// Walks every built page (except the noindex 404) and records the fields the
// search UI matches against: title, meta description, h1, h2s, and a text
// sample of the page body. Runs inside build.sh after the generators.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const outDir = process.argv[2] ?? 'dist';

const strip = html => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

function kindFor(path) {
  if (path === '/') return 'Studio';
  if (path.startsWith('/blog/')) return 'Guide';
  if (path === '/pricing/') return 'Pricing';
  if (['/license/', '/updates/', '/about/', '/contact/', '/privacy/', '/terms/'].includes(path)) return 'Info';
  return 'Guide';
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

const pages = [];
for await (const file of walk(outDir)) {
  const rel = relative(outDir, file).split(sep).join('/');
  if (rel === '404.html') continue;
  const path = rel === 'index.html' ? '/' : `/${rel.replace(/index\.html$/, '')}`;
  const html = await readFile(file, 'utf8');
  const title = (html.match(/<title>([^<]+)<\/title>/)?.[1] ?? '').replace(/\s*\| Beatmaker$/, '').trim();
  const desc = (html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1] ?? '').trim();
  const h1 = strip(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  const h2s = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(m => strip(m[1])).filter(Boolean);
  const bodyText = strip(html.replace(/[\s\S]*?<\/h1>/, ''));
  pages.push({
    t: title, u: path, k: kindFor(path), d: desc, h: [h1, ...h2s].filter(Boolean),
    x: bodyText.slice(0, 1200),
  });
}

pages.sort((a, b) => a.u.localeCompare(b.u));
const payload = JSON.stringify({ generated: new Date().toISOString().slice(0, 10), count: pages.length, pages });
await writeFile(join(outDir, 'search-index.json'), payload);
console.log(`search-index: ${pages.length} pages, ${(payload.length / 1024).toFixed(0)} KB`);
