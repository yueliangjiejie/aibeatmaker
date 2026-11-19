#!/usr/bin/env bash
set -euo pipefail

rm -rf dist
mkdir -p dist
cp index.html styles.css content.css app.js robots.txt sitemap.xml og.png favicon.png apple-touch-icon.png dist/
cp -R about contact privacy terms dist/
node seo-pages.mjs dist
node blog-pages.mjs dist
node validate-seo.mjs dist
