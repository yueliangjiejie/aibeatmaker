#!/usr/bin/env bash
set -euo pipefail

# Workers Builds truncates failed logs to the last lines. Echo every step as
# it starts and trap any failure with the exact command, so a failed run names
# the step that broke instead of ending in an unlabeled error.
trap 'echo "build: FAILED at line ${LINENO}: ${BASH_COMMAND}" >&2' ERR

echo 'build: cleaning dist/'
rm -rf dist
mkdir -p dist
echo 'build: copying static site files'
cp index.html styles.css content.css search.js robots.txt sitemap.xml og.png favicon.png favicon.ico apple-touch-icon.png 404.html dist/
# Minify app.js through esbuild when npx can provide it; otherwise ship the
# readable source so offline builds stay green. hash-assets.mjs runs later and
# hashes whichever app.js landed in dist/.
if npx --yes esbuild@0.25.10 app.js --minify --charset=utf8 --outfile=dist/app.js >/dev/null 2>&1; then
  echo 'app.js: minified with esbuild'
else
  cp app.js dist/app.js
  echo 'app.js: esbuild unavailable, shipped unminified'
fi
echo 'build: copying assets/'
cp -R assets dist/
echo 'build: copying trust pages (about/contact/pricing/privacy/terms)'
cp -R about contact pricing privacy terms dist/
echo 'build: generating SEO landing pages (seo-pages.mjs)'
node seo-pages.mjs dist
echo 'build: generating blog pages (blog-pages.mjs)'
node blog-pages.mjs dist
echo 'build: building search index (build-search-index.mjs)'
node build-search-index.mjs dist
echo 'build: versioning asset URLs (hash-assets.mjs)'
node hash-assets.mjs dist
echo 'build: validating SEO output (validate-seo.mjs)'
node validate-seo.mjs dist
echo 'build: pushing IndexNow (indexnow.mjs)'
node indexnow.mjs dist
echo 'build: done'
