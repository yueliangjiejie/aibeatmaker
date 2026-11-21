#!/usr/bin/env bash
# Appends short content hashes (?)v=) to built static asset references so the
# Worker can cache them immutably for a year. Run after dist is assembled,
# before validation and deployment. macOS sed syntax.
set -euo pipefail

dir="${1:-dist}"
[[ -d "$dir" ]] || { echo "hash-assets: $dir not found" >&2; exit 1; }

short() { shasum -a 256 "$1" | cut -c1-8; }

app_js="$(short "$dir/app.js")"
styles="$(short "$dir/styles.css")"
content="$(short "$dir/content.css")"
fonts="$(short "$dir/fonts.css")"

find "$dir" -name '*.html' -print0 | while IFS= read -r -d '' html; do
  sed -i '' \
    -e "s|app\.js?v=[0-9a-f]*\"|app.js?v=${app_js}\"|g" \
    -e "s|app\.js\"|app.js?v=${app_js}\"|g" \
    -e "s|styles\.css?v=[0-9a-z-]*\"|styles.css?v=${styles}\"|g" \
    -e "s|styles\.css\"|styles.css?v=${styles}\"|g" \
    -e "s|/content\.css?v=[0-9a-f]*\"|/content.css?v=${content}\"|g" \
    -e "s|/content\.css\"|/content.css?v=${content}\"|g" \
    -e "s|/fonts\.css?v=[0-9a-f]*\"|/fonts.css?v=${fonts}\"|g" \
    -e "s|/fonts\.css\"|/fonts.css?v=${fonts}\"|g" \
    "$html"
done

for woff2 in "$dir"/assets/fonts/*.woff2; do
  name="$(basename "$woff2")"
  version="$(short "$woff2")"
  sed -i '' \
    -e "s|/assets/fonts/${name}?v=[0-9a-f]*'|/assets/fonts/${name}?v=${version}'|g" \
    -e "s|/assets/fonts/${name}'|/assets/fonts/${name}?v=${version}'|g" \
    "$dir/fonts.css"
done

echo "hash-assets: app.js?v=${app_js} styles.css?v=${styles} content.css?v=${content} fonts.css?v=${fonts}"
