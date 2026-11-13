# aibeatmaker.org

Static prototype for an AI beat making product. The current preview builds a local two-bar drum pattern from style and energy controls and synthesizes six tracks in the browser; it does not call an AI model or export audio.

## Cloudflare Workers

- Local preview: `bash build.sh && npx wrangler dev`
- Deploy the existing Worker: `bash build.sh && npx wrangler deploy`
- Worker name: `aibeatmaker` (must match the existing Cloudflare Worker)

The build script copies only public site files into `dist/`, including `robots.txt` and `sitemap.xml`, and generates static HTML for the five genre guides from `seo-pages.mjs`. Planning documents stay in the repository and are not deployed. The Worker serves those files as static assets; the root custom domain remains configured in Cloudflare.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for product scope, audit notes, and launch checklist.
