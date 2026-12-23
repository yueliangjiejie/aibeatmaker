#!/usr/bin/env bash
set -euo pipefail

rm -rf dist
mkdir -p dist
cp guide-conversion.js wav.js beat-pad.js instruments.js index.html styles.css content.css search.js robots.txt sitemap.xml og.png favicon.png favicon.ico apple-touch-icon.png 404.html dist/
# Minify app.js through esbuild when npx can provide it; otherwise ship the
# readable source so offline builds stay green. hash-assets.mjs runs later and
# hashes whichever app.js landed in dist/.
if npx --yes esbuild@0.25.10 app.js --minify --charset=utf8 --outfile=dist/app.js >/dev/null 2>&1; then
  echo 'app.js: minified with esbuild'
else
  cp app.js dist/app.js
  echo 'app.js: esbuild unavailable, shipped unminified'
fi
cp -R assets dist/
cp -R about contact privacy terms pricing dist/
node seo-pages.mjs dist
node blog-pages.mjs dist
node build-search-index.mjs dist
node hash-assets.mjs dist
node validate-seo.mjs dist
node indexnow.mjs dist
