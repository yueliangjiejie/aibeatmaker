# aibeatmaker.org

Static prototype for an AI beat making product. The current preview builds a local two-bar drum pattern from style and energy presets and synthesizes eight tracks in the browser. It includes four synth kits, per-track voice selection, mute/solo, and a level fader. It supports named BPM quick picks, Swing, MIDI export, and browser-synthesized WAV export; it does not call an AI model or load licensed sample recordings.

## Cloudflare Workers

- Local preview: `bash build.sh && npx wrangler dev`
- Deploy the existing Worker: `bash build.sh && npx wrangler deploy`
- Worker name: `aibeatmaker` (must match the existing Cloudflare Worker)

The build script copies public site files, `og.png`, and the trust pages (about/contact/privacy/terms) into `dist/`, including `robots.txt` and `sitemap.xml`, and generates static HTML from two generators: the landing pages (five genre guides plus 808/drum-machine/beat-generator) from `seo-pages.mjs`, and the blog posts plus `/blog/` index from `blog-pages.mjs`. Planning documents stay in the repository and are not deployed. The Worker serves those files as static assets; the root custom domain remains configured in Cloudflare.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for product scope, audit notes, and launch checklist.
