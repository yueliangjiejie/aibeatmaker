import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const outDir = process.argv[2] ?? 'dist';
const base = 'https://aibeatmaker.org';
const ogImage = 'https://aibeatmaker.org/og.png';
// Utility pages carry WebPage JSON-LD; all other non-home pages must be Articles.
const utilityPaths = new Set(['/blog/', '/privacy/', '/terms/', '/about/', '/contact/', '/pricing/', '/404.html']);

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : entry.name.endsWith('.html') ? [path] : [];
  }));
  return files.flat();
}

const files = await htmlFiles(outDir);
assert.ok(files.length > 0, 'No HTML pages found in build output');
const pages = new Map();

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const rel = relative(outDir, file).split(sep).join('/');
  const urlPath = rel === 'index.html' ? '/' : `/${rel.replace(/index\.html$/, '')}`;
  const canonical = `${base}${urlPath}`;
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"\s*\/?\s*>/i)?.[1];
  const canonicalTag = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"\s*\/?\s*>/i)?.[1];
  const scripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  assert.ok(title?.trim(), `${urlPath}: missing title`);
  assert.ok(description?.trim(), `${urlPath}: missing meta description`);
  assert.equal(canonicalTag, canonical, `${urlPath}: canonical must match its public URL`);
  assert.equal(scripts.length, 1, `${urlPath}: expected one JSON-LD graph`);
  assert.ok(html.match(new RegExp(`<meta\\s+property="og:image"\\s+content="${ogImage.replace(/\//g, '\\/')}"`, 'i')), `${urlPath}: missing og:image`);
  assert.ok(html.match(/<meta\s+name="twitter:image"\s+content="[^"]+"/i), `${urlPath}: missing twitter:image`);
  assert.ok(html.includes('plausible.shipsolo.io/js/script.js'), `${urlPath}: missing Plausible analytics script`);
  assert.ok(html.includes('t.src="https://www.clarity.ms/tag/"+i') && html.includes('"zl4gzdtang"'), `${urlPath}: missing Clarity tag`);
  assert.ok(html.match(/<link\s+rel="icon"\s+type="image\/png"[^>]*href="\/favicon\.png"/i), `${urlPath}: missing favicon link`);
  assert.ok(html.includes('href="/apple-touch-icon.png"'), `${urlPath}: missing apple-touch-icon link`);
  const jsonLd = JSON.parse(scripts[0][1]);
  const graph = jsonLd['@graph'] ?? [jsonLd];

  const assertBreadcrumbs = () => {
    const crumbs = graph.find(node => node['@type'] === 'BreadcrumbList')?.itemListElement;
    assert.ok(crumbs?.length, `${urlPath}: missing BreadcrumbList JSON-LD`);
    const crumbNav = html.match(/<nav class="breadcrumbs" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(crumbNav, `${urlPath}: missing visible breadcrumb`);
    const visibleCrumbs = [...crumbNav.matchAll(/<a\s+href="([^"]+)"[^>]*>([^<]+)<\/a>|<span[^>]*>([^<]+)<\/span>/g)]
      .map(match => ({ url: match[1] ? new URL(match[1], base).href : null, name: (match[2] ?? match[3]).trim() }))
      .filter(crumb => crumb.name !== '›');
    assert.equal(visibleCrumbs.length, crumbs.length, `${urlPath}: visible and structured breadcrumbs differ in length`);
    for (const [index, crumb] of crumbs.entries()) {
      assert.equal(visibleCrumbs[index].name, crumb.name, `${urlPath}: breadcrumb label mismatch at position ${index + 1}`);
      if (visibleCrumbs[index].url) assert.equal(visibleCrumbs[index].url, crumb.item, `${urlPath}: breadcrumb URL mismatch at position ${index + 1}`);
    }
  };

  if (urlPath === '/') {
    assert.ok(graph.some(node => node['@type'] === 'WebSite' && node.url === canonical), 'Homepage: missing WebSite JSON-LD');
    assert.ok(graph.some(node => node['@type'] === 'WebApplication' && node.url === canonical), 'Homepage: missing WebApplication JSON-LD');
    assert.ok(graph.some(node => node['@type'] === 'FAQPage'), 'Homepage: missing FAQPage JSON-LD');
    assert.match(title, /free online beat maker/i, 'Homepage title must identify the online beat maker');
    const templateIds = [...html.matchAll(/class="preset-load"[^>]*data-template="([^"]+)"/g)].map(match => match[1]);
    assert.equal(templateIds.length, 15, 'Homepage: expected 15 visible beat templates');
    assert.equal(new Set(templateIds).size, templateIds.length, 'Homepage: beat template IDs must be unique');
  } else if (utilityPaths.has(urlPath)) {
    assert.ok(graph.some(node => node['@type'] === 'WebPage' && node.url === canonical), `${urlPath}: missing WebPage JSON-LD`);
    assertBreadcrumbs();
  } else {
    assert.ok(graph.some(node => node['@type'] === 'Article' && node.mainEntityOfPage === canonical), `${urlPath}: missing Article JSON-LD`);
    assertBreadcrumbs();
    // Landing pages (everything outside /blog/) ship a FAQ block with structured data.
    if (!urlPath.startsWith('/blog/')) assert.ok(graph.some(node => node['@type'] === 'FAQPage'), `${urlPath}: missing FAQPage JSON-LD`);
  }
  // The friendly 404 page is served for dead links but is not an indexable URL:
  // validate it head/markdown but keep it out of the sitemap-vs-pages reconciliation.
  if (urlPath !== '/404.html') {
    const dateModified = graph.find(node => typeof node.dateModified === 'string' && node.dateModified)?.dateModified;
    pages.set(canonical, { path: urlPath, title, description, type: urlPath === '/' ? 'WebSite' : utilityPaths.has(urlPath) ? 'WebPage' : 'Article', dateModified: dateModified ?? null });
  }
}

const sitemap = await readFile(join(outDir, 'sitemap.xml'), 'utf8');
const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
const sitemapUrls = sitemapEntries.map(entry => entry[1].match(/<loc>([^<]+)<\/loc>/)?.[1]);
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, 'Sitemap contains duplicate URLs');
assert.ok(sitemapUrls.every(url => url), 'Sitemap contains a <url> block without <loc>');
for (const entry of sitemapEntries) {
  const loc = entry[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
  assert.match(entry[1], /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, `Sitemap: ${loc} missing lastmod`);
}
// A generated article's own date must agree with the sitemap's lastmod for
// its URL: the sitemap claims when a page last changed and the page says the
// same thing to readers and to structured data. Checked for /blog/ articles
// (the generated posts); indexes and static copies carry no dateModified.
for (const [url, page] of pages) {
  if (page.type !== 'Article' || !url.startsWith(`${base}/blog/`) || !page.dateModified) continue;
  const entry = sitemapEntries.find(entry => entry[1].match(/<loc>([^<]+)<\/loc>/)?.[1] === url);
  const lastmod = entry?.[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  assert.ok(lastmod, `Sitemap: ${url} missing lastmod`);
  assert.equal(lastmod, page.dateModified, `${page.path}: sitemap lastmod ${lastmod} must match the page's own dateModified ${page.dateModified}`);
}
assert.deepEqual([...sitemapUrls].sort(), [...pages.keys()].sort(), 'Sitemap URLs must exactly match the HTML page inventory');
console.log(`SEO validation passed: ${pages.size} pages (title, description, canonical, page type, JSON-LD, FAQ schema, og:image, analytics, sitemap lastmod).`);
