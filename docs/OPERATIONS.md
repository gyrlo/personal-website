# Operations and deployment guide

## Runtime and build

Use Node.js 24 and pnpm 12.30.1 (pinned in `package.json` `packageManager`) with the committed `pnpm-lock.yaml`. `pnpm install --frozen-lockfile` installs the locked dependency graph. Dependency lifecycle scripts are denied by default in `pnpm-workspace.yaml`; review `pnpm permissions list` and authorize only necessary, trusted packages before adding them to `allowBuilds`. Astro emits a static site to `dist/`; Vercel serves that directory without a server runtime, functions, database, or adapter. The browser test suite uses Playwright and is development-only.

## Vercel project settings

Connect the owner-controlled GitHub repository to Vercel and set the repository root as the project root. Keep `main` as the production branch so Pages CMS edits publish through the normal automatic deployment. The checked-in [`vercel.json`](../vercel.json) is authoritative:

| Setting | Value |
|---|---|
| Framework preset | Astro |
| Install command | `pnpm install --frozen-lockfile` |
| Build command | `pnpm run check:production && pnpm run build` |
| Output directory | `dist` |
| Node.js | 24.x, selected by `package.json` `engines` |
| Package manager | pnpm 12.30.1, selected by `package.json` `packageManager` |
| Trailing slash | Enabled |
| Root directory | Repository root (`/`) |

Set the actual Vercel production HTTPS URL in `src/config/site.json` before the first production deployment. The build validates content and references, generates Pagefind, then validates the static output. It excludes demo entries and drafts, and exports only media referenced by published content. The release guard rejects demo/noindex output and a stale canonical URL. Vercel's Git integration deploys successful pushes automatically; no deployment command or application adapter is needed.

Vercel dashboard settings can override checked-in project settings. If a dashboard override exists, update the Install and Build commands to the pnpm commands above (or clear the overrides so `vercel.json` and `packageManager` apply). Check the Vercel build log and project/build environment settings for any external override; do not add repository config to work around an external cache warning.

## Pages CMS and content

Visit https://app.pagescms.org/, authorize GitHub access only to this private repository, and select `main`. `.pages.yml` defines the four existing editorial collections. A saved draft is durable in Git but remains absent from public output. Publishing sets a publication date and turns Draft off; the commit to `main` triggers Vercel. Unpublishing turns Draft on and triggers another build.

Real Markdown belongs in `src/content/`; demo-only fixtures belong in `src/demo-content/`. Uploaded assets stay in `content-media/` and are copied into public output only when referenced by published content. Never move unpublished media into `public/`. Use stable ASCII slugs and meaningful alt text. A required permalink change needs an intentional redirect and validation.

## Canonical URLs and static checks

`src/config/site.json` supplies the title, description, canonical `siteUrl`, optional author, and optional contact URL. The site uses Astro static output with trailing-slash routes. Confirm the production homepage, `/robots.txt`, `/sitemap-index.xml`, `/rss.xml`, canonical tags, and entry routes on the actual Vercel URL after launch. Do not treat local artifact checks as evidence of a live deployment.

## Backups, rollback, and updates

Git history backs up source, Markdown, and media. Pages CMS content edits commit directly to `main`; code changes should use a focused branch. If a deployment fails, inspect the Vercel build log and retain the last successful production deployment. Restore the source state in Git as well so a later build does not reintroduce a bad change. Never force-push shared history.

For dependency updates, review advisories and compatible releases, review `pnpm permissions list` for any new install scripts, then run `pnpm install --frozen-lockfile`, `pnpm run check`, `pnpm run test:unit`, and `pnpm run test:all` before delivery. Keep Node 24, the pinned pnpm version, and the pnpm lockfile coherent. Do not major-upgrade the framework or replace the hosting architecture without a concrete need.

The output is portable static HTML/assets. Moving to another static host requires changing deployment configuration and `siteUrl`; content remains Markdown and media remains in the repository.
