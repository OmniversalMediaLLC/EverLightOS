# EverLight MCP Dev

Static EverLight Memory Codex site with a local build pipeline that produces a deployable `dist/`
directory for Cloudflare Workers static assets.

## Local Workflow

Install dependencies:

```bash
npm install
```

Build the site:

```bash
npm run build
```

Verify the generated output:

```bash
npm run verify
```

Preview the built site locally:

```bash
npm run preview
```

The build writes everything to `dist/`, including:

- the root site shell (`index.html`, `robots.txt`, `assets/`, `js/`)
- UI search data at `dist/data/records.json`
- canonical context files under `dist/everlight-context/`
- rendered HTML log pages under `dist/everlight-context/logs/`

## Cloudflare Deploy

This project is configured as a Cloudflare Workers static assets deployment through
[`wrangler.toml`](./wrangler.toml).

Deploy from this module root after a successful local build:

```bash
npm run deploy
```

`wrangler deploy` will publish the contents of `dist/` as the site assets. If you later want to
bind the deployment to a custom hostname or route, add that routing configuration in Cloudflare or
extend `wrangler.toml` with the final production route details.

## CI

GitHub Actions installs dependencies, runs the build, and verifies the generated `dist/` output so
the local and CI workflows stay aligned.
