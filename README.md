# aibeatmaker.org

Static prototype for an AI beat making product. The current preview builds a local drum pattern from style and energy controls and synthesizes the sound in the browser; it does not call an AI model or export audio.

## Cloudflare Pages

- Build command: `bash build.sh`
- Build output directory: `dist`
- No framework preset or environment variables are required.

The build script copies only the public site files into `dist/`. Planning documents stay in the repository and are not deployed.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for product scope, audit notes, and launch checklist.
