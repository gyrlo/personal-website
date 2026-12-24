# Implementation acceptance and release status

**Baseline:** implemented and locally verified, not publicly deployed. The name "Personal archive", tagline, editorial palette and examples are provisional design content. No real owner writing, biography, domain, account or project was assumed. The verification records below are historical and retain the commands and results observed at the time; current pnpm migration verification is recorded at the end of this document.

## Implemented
- Astro 7.5.3 static website, TypeScript 6.0.3, Node 24, pnpm 12.30.1 pinned in `package.json` with committed `pnpm-lock.yaml`; Markdown and validated collections, separately stored demos, portable source/media; production build excludes demo and draft entries.
- Responsive editorial design, Source Serif 4 and Inter, self-hosted Cyrillic and Latin font assets/licenses, light/dark theme, section accents, indexes, alphabetical dictionary, semantic article layout.
- Real internal links, optional explicit wiki syntax, hover/focus previews, contextual full-entry reader, panel history, canonical link, Escape/keyboard handling, focus return and page scroll preservation, mobile overlay. Related entries and backlinks.
- On-demand Wikipedia summary and expanded available plain-text extract using Wikimedia Action API, provenance/licensing/history, explicit original link, timeout/error/retry. Arbitrary external sites use normal links and optional source notes rather than generic iframes or a scraping proxy.
- Pagefind search, section filters, Cyrillic matching, native share/copy fallback, RSS, conditional sitemap/canonical/OG metadata with cover or brand-neutral image, robots, custom 404.
- Pages CMS forms and Git-based publishing configuration; private media staging with only published referenced images exported; GitHub workflow; Vercel static configuration; deployment guard. Source, security boundaries, mock, docs, and job ownership included.

## Local verification performed
| Gate | Result | Evidence |
|---|---|---|
| Fresh dependency reinstall in a separate clean tree | PASS | npm ci completed, 489 packages; npm run check passed |
| Demo types | PASS | Astro check 31 files, 0 errors/warnings/hints |
| Production types | PASS | Astro check 31 files, 0 errors/warnings/hints |
| Wiki-link unit tests | PASS | 3/3 |
| Browser integration tests | PASS | 7/7 in final full test run; desktop, hover/focus, panel history, mobile, search/Cyrillic, Wikipedia deterministic success/failure, dark theme and no-JS anchors |
| Automated accessibility | PASS for tested pages | axe WCAG-tagged checks on dark home and light Dictionary article, zero detected violations; not a claim of exhaustive WCAG compliance |
| Demo build | PASS | 16 rendered pages including 10 public entries; search 10 entry pages, draft omitted |
| Clean production build | PASS | 6 public pages including empty collection indexes/404; zero published entries; no demo/draft content |
| Production fixture | PASS | Reproducible test: published image present; private draft image and route absent; canonical OG, RSS, sitemap correct; temporary fixture removed and clean output rebuilt |
| Negative reference and duplicate slug | PASS | Build rejected missing published Dictionary reference; preflight rejected duplicate filename/slug |
| Wikimedia API availability | PASS for direct API probes | Cybernetics and Feedback, both summaries and expanded text returned nonempty content and CORS allow-origin; browser behavior separately tested against deterministic fixtures |
| Local deployment configuration | PASS | Vercel configuration selects Astro, Node 24, npm ci, static dist output and trailing slash routes. No deployment/upload made |
| Rendered mock | PASS | Inspected actual desktop home/reference, dark home, mobile dictionary/reference screenshots; fixed clipped TOC, target-section accent, arrow glyphs and mobile scrollbar gutter |

The restricted test environment could not download Playwright's standard browser CDN; a compatible Chromium 158 binary was obtained from an npm-distributed Chromium package exclusively for local verification. The supplied package does not contain a browser binary or require that workaround elsewhere. Local npm emitted nonblocking package-manager/install-script/deprecation notices; actual install, checks, build and test commands succeeded.

## Launch status — still required
| Gate | Status | Responsibility |
|---|---|---|
| Final title/identity and content approval | PASS | Owner approved Mind Dump and an empty launch |
| GitHub owner repository | PASS | [Private repository](https://github.com/nydiokar/personal-website) |
| Vercel and Pages CMS GitHub App access | PENDING | Owner grants access to the private repository during setup |
| Vercel project, actual production hostname, deployment and rollback | PENDING | Agent with owner authorization |
| Actual Pages CMS form round-trip, mobile draft/save, media upload and automated deploy | PENDING | Agent with owner authorization; no live account was available here |
| Analytics dashboard and actual measured page view | NOT CONFIGURED | Analytics is outside the migration and requires owner direction |
| Actual live browser Wikimedia access under final deployment security/network conditions | PENDING | Agent; local direct API and mocked browser tests passed, live production must be verified |
| Lighthouse production performance and full manual accessibility review | PENDING | Agent; no invented score or universal WCAG assertion |
| Domain registration/configuration | OPTIONAL | Owner approves domain/purchase, agent configures |

Current implementation is installable and demo-tested. It is not a live site. The remaining jobs are release integration, account authorization, actual publishing verification, and owner content—not a greenfield build.

## Known scope decisions
The portable canonical Markdown path is the guaranteed linking workflow. Wiki-link syntax has a tested renderer; hosted CMS visual editor preservation is a live integration test. Non-Wikimedia pages are not universally embeddable; only Wikimedia supported text extraction is currently implemented. A general external preview/relationship graph or custom editor extension is deferred to proven need. The social card is generated from the site identity and entry-specific metadata; an uploaded cover can replace it. Unique dynamic title cards are optional follow-up.

## Historical installation verification on 20 December 2026

This section records the pre-migration Wrangler verification. Its dependency counts and audit result are historical; current deployment status and dependency results are recorded below.

Verified on Linux ARM64 with Node 24.24.0, npm 11.21.3, Astro 7.5.2, Pagefind 1.6.0, Playwright 1.66.1, Chromium 161.0.8219.4 and Wrangler 4.176.0. `npm ci` installed 489 packages from the supplied lockfile. npm audit reported four moderate findings in the Astro build dependency chain. The lockfile uses the supplied versions.

| Gate | Result | Evidence |
|---|---|---|
| Local suite and static output | PASS | `npm run test:all` passed 4 unit tests and 7 browser tests. Both Astro checks passed. The demo rendered 16 pages. Clean production rendered 6 HTML pages with an empty entry manifest and no exported editorial media. |
| Reader and Wikimedia | PASS locally | Keyboard open/Escape/focus return and mobile tap worked in the bundled demo. A real Chromium session loaded and expanded both Cybernetics and Feedback. |
| Draft, media and metadata | PASS locally | `npm run test:release-fixture` passed in a disposable copy. The published entry and image appeared, the draft and draft image stayed private, and RSS, sitemap and canonical/social checks passed. |
| Deployment guard and static packaging | PASS locally | The guard accepted a stale canonical tag when the expected URL appeared elsewhere. It now compares the canonical tag directly, with regression coverage. The corrected guard accepted a production build with a disposable test hostname. Wrangler dry run read 66 static assets and found no bindings. |
| Mobile Lighthouse | PASS locally for performance, accessibility and best practices | Lighthouse 13.9.1 on loopback showed a 0.225 article layout shift from font swaps. Preloading the two existing Latin variable fonts reduced the measured shift to 0. The rebuilt demo article scored 100 performance, 100 accessibility, 100 best practices and 63 SEO. The demo sets `noindex`. An empty local production fixture scored 96, 100, 100 and 100 respectively before the preload change. |
| Production acceptance at that time | BLOCKED | Cloudflare sign-in and repository-scoped GitHub App access were pending. This records the pre-migration state; current Vercel access and deployment status are listed above. |

See START-HERE.md and FOLLOW-UP-JOBS.md for the installer mandate and task ownership.

## pnpm migration verification on 24 December 2026

The older npm/Wrangler verification results above are retained as history. This section records the current pnpm toolchain and actual local verification of the migration.

- Node 24.24.0, pnpm 12.30.1 pinned in `package.json` `packageManager` and locked in `pnpm-lock.yaml`; the npm lockfile is removed. A clean pnpm install linked 406 packages versus the recorded npm clean install's 489 (83 fewer).
- `pnpm-workspace.yaml` sets `allowBuilds: {}`; `pnpm permissions list` reports no approved, denied, or pending dependency build scripts. No package in the committed lockfile requires a lifecycle install script.
- CI installs pnpm before `actions/setup-node` (`cache: pnpm`) and uses `pnpm install --frozen-lockfile`, `pnpm exec playwright install --with-deps chromium`, `pnpm run test:all`. `vercel.json` uses `pnpm install --frozen-lockfile` and `pnpm run check:production && pnpm run build`.

| Gate | Result | Evidence |
|---|---|---|
| Clean frozen-lockfile install | PASS | `pnpm install --frozen-lockfile` in a separate clean tree: 406 packages linked from store, lockfile up to date, supply-chain policies passed |
| Full test suite | PASS | `pnpm run test:all` passed 4 unit tests, 7 browser tests, both Astro checks (31 files, 0 errors/warnings/hints), demo build (10 public entries) and clean production build (6 pages, 0 public entries) |
| Release fixture and guard | PASS | `pnpm run test:release-fixture` passed with draft/draft-image exclusion, canonical/OG/RSS/sitemap checks and clean rebuild; `pnpm run release:check -- --built` passed |
| Dependency audit | PASS | Initial findings: Astro (moderate) → SVGO (moderate) → css-select (high) and css-what (moderate); css-select → domutils (high). The scoped overrides select css-select 7.0.0, css-what 8.1.0, and domutils 4.1.2. `pnpm audit` reports 0 vulnerabilities. These are build-time dependencies; Vercel publishes static files without a Node package runtime. |
| Wrangler-only dependency paths | PASS | `workerd` and deprecated `node-domexception` were reachable only through Wrangler → Miniflare and Wrangler → cloudflare → formdata-node, respectively; Wrangler removal removes both paths. |
| Cache-dir configuration | PASS | No repository `.npmrc`, `cache-dir` setting, or matching environment variable exists. Local npm configuration only exposes its normal `cache` setting. The warning does not originate from repository configuration; identifying a Vercel-side source needs the actual Vercel build log/settings. |

Astro checks report zero warnings, including for the intentionally empty production collections. The full test run emits only Node's environment warning that `NO_COLOR` is ignored because `FORCE_COLOR` is also set by the runner. Pagefind's no-body marker message on the empty production site is informational.
| Bootstrap entry point | NOT RUN | The clean frozen install and full suite were run independently; bootstrap has no additional application checks. |

No Vercel deployment was performed during this migration verification; live account, deployment, and CMS gates remain as recorded above.
