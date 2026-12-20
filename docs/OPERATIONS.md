# Operations and deployment guide — installer

## Runtime
Node 24 LTS, npm, committed package-lock.json. No database or daemon in production. Astro static output is dist. Playwright and test browser are development-only.

## First launch on Cloudflare

Mind Dump is approved to launch with empty collections. Your public address will have the form `https://mind-dump.<your-subdomain>.workers.dev/`. Cloudflare provides the HTTPS address on Workers Free. The GitHub repository stays private. [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)

1. Sign in to your [Cloudflare dashboard](https://dash.cloudflare.com/) and select the account that should own the site. Open **Workers & Pages**. Find **Your subdomain** and note the value before `.workers.dev`. If prompted, register an available subdomain there. [Cloudflare workers.dev setup](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
2. On GitHub, open [`src/config/site.json` on main](https://github.com/nydiokar/personal-website/blob/main/src/config/site.json), select the pencil icon, and replace the empty `siteUrl` with `https://mind-dump.<your-subdomain>.workers.dev/`, substituting your actual value. Commit the edit to `main`. The deploy check requires this real HTTPS URL before the first deployment.
3. Back in **Workers & Pages**, select **Create application** and import an existing Git repository into **Workers**. If prompted, authorize Cloudflare in GitHub and give the Cloudflare app access to `nydiokar/personal-website` under **Only select repositories**. Select that repository. [Cloudflare dashboard setup](https://developers.cloudflare.com/workers/get-started/dashboard/), [Cloudflare GitHub integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)
4. Enter these settings before choosing **Deploy**. If a setting is needed after creation, find it under the Worker's **Settings → Build**. [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [Cloudflare build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/)

   | Setting | Value |
   |---|---|
   | Worker name | `mind-dump` |
   | Production branch | `main` |
   | Root directory | Repository root (`/`) |
   | Build command | `npm run check:production && npm run build` |
   | Deploy command | `npm run deploy:built` |
   | Build environment variable | `NODE_VERSION=24` |

5. After the deployment succeeds, open the URL Cloudflare shows for **workers.dev** under **Settings → Domains & Routes**. Enable that route there if needed. Confirm the homepage says **Mind Dump** and open `/robots.txt` and `/sitemap-index.xml` on the same host. Share the HTTPS homepage URL. If the build failed, open its log from **Deployments** and check the URL, Worker name, Node version, and commands above. [Cloudflare workers.dev setup](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
6. To publish from your phone or browser, connect [Pages CMS](PUBLISHING.md#connect-the-editor). Analytics can be enabled separately from the Cloudflare dashboard after launch.

## GitHub and Cloudflare setup
- Use an owner-approved **private** GitHub repository with main as production branch. Store no secrets. Ensure official Pages CMS GitHub App access is limited to this repository. Avoid mandatory PR rules preventing CMS commits; Cloudflare build validation is the release guard. Code changes can use PRs.
- On the owner's Cloudflare Dashboard → Workers & Pages → Create application → import GitHub repository. Select the exact repository and main. Set project root to the repository root.
- Build command: `npm run check:production && npm run build`.
- Deploy command: `npm run deploy:built`. Set Worker project name equal to wrangler.json's name. Configure actual workers.dev subdomain/hostname first; set siteUrl to its HTTPS URL in src/config/site.json and commit. Node version: 24 (set supported build environment variable `NODE_VERSION=24` if needed). Verify actual current UI and free-tier terms.
- Static assets directory: ./dist. No main field. No Astro Cloudflare adapter/SSR or Worker request handlers. The Wrangler configuration serves trailing-slash HTML and a custom 404.
- A successful Git push triggers rebuild/deploy. GitHub Actions also checks the demo and production; it is not a required manual publishing gate. Cloudflare's own build gate must independently validate actual production content. If account-level plan, integration or limits differ, stop for authorization rather than silently paying.
- Alternate authorized direct deployment: `npx wrangler login` (official OAuth) then `npm run deploy`. Still connect Git integration for ongoing publishing; a one-off direct deployment does not fulfill the editorial workflow.
- Public domain (optional): use Cloudflare Custom Domains once authorized. Set siteUrl to final HTTPS origin and rebuild. Verify domain ownership/DNS, both hosts, canonical URLs and redirect behavior. Never register or transfer a domain unapproved.

## Pages CMS
Visit https://app.pagescms.org/, authorize GitHub and select private repo/main. .pages.yml describes the forms and media. Do not enable additional services just to edit Markdown. Test creation, source/visual round-trip, dates, lists, and image uploads on mobile UI. CMS hosted Free plan is expected to suffice; confirm live terms.

## Config
`src/config/site.json`: title, description, actual siteUrl, optional author/contactUrl, optional analyticsToken. Set title and siteUrl before launch. SiteUrl used in sitemap, RSS and social metadata. `wrangler.json`: name, static directory and compatibility date. `scripts/release-check.mjs` blocks deploy when these defaults remain unconfigured.

## Analytics
In Cloudflare Web Analytics add site and obtain the public beacon token. Store only this public token in site.json after approval; it is not a management API credential. Rebuild and confirm actual traffic is recorded (allow for blockers, processing latency). Dashboard shows page visits, paths, referrers and performance metrics where available. No third-party analytics tracker is needed. Remove token to disable the explicit beacon.

## Content and assets
Real Markdown in src/content; demo-only fixtures in src/demo-content. Do not move demonstration data into real collections. A normal production build does not load it. Files in content-media are private repo assets; the media route exports only paths used by published Markdown image nodes or covers. Do not store draft assets in public/. Restrict uploaded images to supported formats and safe ASCII names. Use safe, unique filename slugs; edit title without renaming filename. For a required permalink change, add an approved redirect and test it (Cloudflare static redirects via public/_redirects).

## Backups / rollback / updates
- Git history is the backup for source, Markdown and media. Maintain a private offsite clone or authorized repository backup. No database migration or snapshot needed.
- Restore a failed content edit using Pages CMS/Git revert as appropriate; never force-push shared main to fix a normal edit. A rejected build should leave last successful production deployment. Use Cloudflare Deployments to inspect or roll back to verified last good version. Reconcile Git afterward so future deployments don't restore the defective state.
- Monthly or quarterly dependency check: npm outdated, review security and release notes; create a code branch, upgrade in compatible batches, npm ci + full tests + preview then merge. Keep Node/toolchain coherent. Do not automatically major-upgrade the framework, CMS or runtime.
- Cloudflare Web Analytics and Pages CMS account permissions should be reviewed periodically. The owner need not run recurring server jobs.
- Migration: npm run build creates portable static HTML/assets. Move dist to any static HTTPS host and reconnect the Git-based CMS. Set siteUrl to new host and replace deployment configuration. Content remains Markdown and media.

The deploy commands include a final artifact guard to refuse a demonstration, noindex build, or stale canonical configuration. Do not bypass this guard with raw Wrangler commands.
