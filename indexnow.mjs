// Naver shares submissions with the IndexNow network. The global endpoint
// rejected this host with 403 even when its public key file matched.
// https://www.indexnow.org/faq
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'dist';

async function collectSitemapUrls() {
  const sitemap = await readFile(join(outDir, 'sitemap.xml'), 'utf8');
  const found = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
  const urls = found.map(match => match[1]).filter(url => /^https:\/\/aibeatmaker\.org\//.test(url));
  if (!urls.length) throw new Error('No indexable URLs found in sitemap.xml');
  return urls;
}

(async () => {
  const { key } = JSON.parse(await readFile('indexnow.json', 'utf8'));
  if (!/^[0-9a-f]{32}$/.test(key)) throw new Error('indexnow.json key must be a 32-char lowercase hex string');

  // 1. Self-verification file: https://aibeatmaker.org/<key>.txt
  // Body is the key with no trailing newline: some engines compare the full
  // file body strictly against the submitted key.
  await writeFile(join(outDir, `${key}.txt`), key);
  console.log(`indexnow: verification file written (${key}.txt)`);

  // 2. Collect URLs and push.
  const urlList = await collectSitemapUrls();
  const payload = {
    host: 'aibeatmaker.org',
    key,
    keyLocation: `https://aibeatmaker.org/${key}.txt`,
    urlList
  };
  const post = () => fetch('https://searchadvisor.naver.com/indexnow', {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });
  try {
    const res = await post();
    if (res.status === 200 || res.status === 202) {
      console.log(`indexnow: Naver accepted ${urlList.length} URLs (HTTP ${res.status})`);
    } else {
      const body = (await res.text().catch(() => '')).slice(0, 300);
      console.warn(`indexnow: Naver HTTP ${res.status} for ${urlList.length} URLs; will retry next deploy${body ? ` — ${body}` : ''}`);
    }
  } catch (error) {
    console.warn('indexnow: push failed, will retry next deploy:', error.message);
  }
})().catch(error => {
  // Verification-file/write errors are local problems — surface them, but do
  // not fail the build for push errors (those are network-side).
  console.error('indexnow: aborted:', error.message);
  process.exit(1);
});
