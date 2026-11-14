#!/usr/bin/env bash
set -euo pipefail

rm -rf dist
mkdir -p dist
cp index.html styles.css content.css app.js robots.txt sitemap.xml dist/
cp -R blog dist/
node seo-pages.mjs dist
node validate-seo.mjs dist
