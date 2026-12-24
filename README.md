# Mind Dump

An installable Astro/TypeScript editorial website with a journal, an essay collection, an interconnected dictionary and a project directory.

- [Deploy Mind Dump on Vercel](docs/OPERATIONS.md#vercel-project-settings)
- [Write, publish, and rename the site](docs/PUBLISHING.md)

**To the implementing agent:** read [START-HERE.md](START-HERE.md) first. It is the deployment mandate, not just a description of the source. The original intent is in [docs/SPEC.md](docs/SPEC.md); actual implementation decisions and verification limits are in [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md).

## See the demo

The demonstration is built from invented, explicitly labelled fixtures. It does not imply anything about the owner's identity, projects or views.

Requires Node.js 24 LTS and pnpm 12.30.1 (pinned via `packageManager` in `package.json`, with the committed `pnpm-lock.yaml`). From this directory:

```sh
pnpm install --frozen-lockfile
pnpm run build:demo
pnpm run preview
```

Open http://127.0.0.1:4321/ and explore Sacred → The value of an unresolved question → distinction. Try the dictionary panel and Wikipedia reference. Ctrl/Cmd+K opens search. To preview the included built mock without installing dependencies, run `pnpm run preview:mock` (the preview server itself only needs Node).

For source editing: `pnpm run dev` shows demonstration data; `pnpm run dev:clean` shows real editorial content. Search needs a build because its index is generated after static rendering.

## Production

1. Configure `src/config/site.json` with the owner-approved identity, actual HTTPS URL and optional contact URL.
2. Connect the repository to Vercel with the settings in [docs/OPERATIONS.md](docs/OPERATIONS.md#vercel-project-settings).
3. Put real Markdown in `src/content/{profane,sacred,dictionary,projects}/`; the Pages CMS editor manages these folders.
4. Production output: `pnpm run build`. Demo fixtures live separately in `src/demo-content/` and are never loaded by production. Uploaded media lives in `content-media/`; only media referenced by a published item is exported.
5. Vercel builds the static `dist/` output on pushes to the production branch. Do not deploy demo output.

The code, lockfile, components, configuration, CI, content schemas, tests, demonstration and guides travel together. No backend database, no application server, no user accounts for readers.

## Verification

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install --with-deps chromium
pnpm run test:all
```

If an existing Chromium executable is used, set `CHROMIUM_PATH` to its actual binary. `pnpm run test:all` runs types, unit tests, demo build/validation, browser tests, then clean production types and build. Dependency lifecycle scripts are denied by default in `pnpm-workspace.yaml`; review `pnpm permissions list` before authorizing any new trusted package. The browser test suite uses known deterministic Wikimedia responses; actual provider behavior still requires a launch check.

Important: do not set a billing plan, register a domain, publish personal material, or claim successful live deployment without authorization. The owner-facing publishing flow begins only after the external accounts have been connected.

For the handoff agent, `node scripts/bootstrap.mjs` is the turnkey local setup/verification command. Run `pnpm run test:release-fixture` in a disposable working tree to reproduce the production draft/media/SEO test. Do not start account setup until local verification succeeds.
