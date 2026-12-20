# Mind Dump

An installable Astro/TypeScript editorial website with a journal, an essay collection, an interconnected dictionary and a project directory.

- [Give Mind Dump a public HTTPS address](docs/OPERATIONS.md#first-launch-on-cloudflare)
- [Write, publish, and rename the site](docs/PUBLISHING.md)

**To the implementing agent:** read [START-HERE.md](START-HERE.md) first. It is the deployment mandate, not just a description of the source. The original intent is in [docs/SPEC.md](docs/SPEC.md); actual implementation decisions and verification limits are in [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md).

## See the demo

The demonstration is built from invented, explicitly labelled fixtures. It does not imply anything about the owner's identity, projects or views.

Requires Node.js 24 LTS and npm. From this directory:

```sh
npm ci
npm run build:demo
npm run preview
```

Open http://127.0.0.1:4321/ and explore Sacred → The value of an unresolved question → distinction. Try the dictionary panel and Wikipedia reference. Ctrl/Cmd+K opens search. To preview the included built mock without installing dependencies, run `npm run preview:mock` (the preview server itself only needs Node).

For source editing: `npm run dev` shows demonstration data; `npm run dev:clean` shows real editorial content. Search needs a build because its index is generated after static rendering.

## Production

1. Configure `src/config/site.json` with the owner-approved identity, actual HTTPS URL, optional contact URL and optional analytics token.
2. Use `mind-dump`, the Worker name set in `wrangler.json`, when connecting Cloudflare.
3. Put real Markdown in `src/content/{profane,sacred,dictionary,projects}/`; the Pages CMS editor manages these folders.
4. Production output: `npm run build`. Demo fixtures live separately in `src/demo-content/` and are never loaded by production. Uploaded media lives in `content-media/`; only media referenced by a published item is exported.
5. Connect GitHub to Cloudflare Workers static assets with the exact settings in [docs/OPERATIONS.md](docs/OPERATIONS.md). Do not deploy demo output.

The code, lockfile, components, configuration, CI, content schemas, tests, demonstration and guides travel together. No backend database, no application server, no user accounts for readers.

## Verification

```sh
npm ci
npx playwright install --with-deps chromium
npm run test:all
```

If an existing Chromium executable is used, set `CHROMIUM_PATH` to its actual binary. `npm run test:all` runs types, unit tests, demo build/validation, browser tests, then clean production types and build. The browser test suite uses known deterministic Wikimedia responses; actual provider behavior still requires a launch check.

Important: do not set a billing plan, register a domain, publish personal material, or claim successful live deployment without authorization. The owner-facing publishing flow begins only after the external accounts have been connected.

For the handoff agent, `node scripts/bootstrap.mjs` is the turnkey local setup/verification command. Run `npm run test:release-fixture` in a disposable working tree to reproduce the production draft/media/SEO test. Do not start account setup until local verification succeeds.
