#!/usr/bin/env bash
set -euo pipefail

rm -rf dist
mkdir -p dist
cp index.html styles.css content.css fonts.css app.js commerce.js robots.txt sitemap.xml og.png favicon.png favicon.ico apple-touch-icon.png 404.html dist/
cp -R assets dist/
cp -R about contact privacy terms pricing dist/
node seo-pages.mjs dist
node blog-pages.mjs dist
node hash-assets.mjs dist
node validate-seo.mjs dist
node indexnow.mjs dist
