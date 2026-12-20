# Implementation acceptance and release status

**Baseline:** implemented and locally verified, not publicly deployed. The name "Personal archive", tagline, editorial palette and examples are provisional design content. No real owner writing, biography, domain, account or project was assumed.

## Implemented
- Astro 7.5.2 static website, TypeScript 6.0.3, Node 24, committed npm lock; Markdown and validated collections, separately stored demos, portable source/media; production build excludes demo and draft entries.
- Responsive editorial design, Source Serif 4 and Inter, self-hosted Cyrillic and Latin font assets/licenses, light/dark theme, section accents, indexes, alphabetical dictionary, semantic article layout.
- Real internal links, optional explicit wiki syntax, hover/focus previews, contextual full-entry reader, panel history, canonical link, Escape/keyboard handling, focus return and page scroll preservation, mobile overlay. Related entries and backlinks.
- On-demand Wikipedia summary and expanded available plain-text extract using Wikimedia Action API, provenance/licensing/history, explicit original link, timeout/error/retry. Arbitrary external sites use normal links and optional source notes rather than generic iframes or a scraping proxy.
- Pagefind search, section filters, Cyrillic matching, native share/copy fallback, RSS, conditional sitemap/canonical/OG metadata with cover or brand-neutral image, robots, custom 404.
- Pages CMS forms and Git-based publishing configuration; private media staging with only published referenced images exported; GitHub workflow; Wrangler static asset configuration; deployment guard. Source, security boundaries, mock, docs, and job ownership included.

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
| Local Wrangler configuration | PASS | wrangler deploy --dry-run, static assets recognized, no bindings, exit 0. No deployment/upload made |
| Rendered mock | PASS | Inspected actual desktop home/reference, dark home, mobile dictionary/reference screenshots; fixed clipped TOC, target-section accent, arrow glyphs and mobile scrollbar gutter |

The restricted test environment could not download Playwright's standard browser CDN; a compatible Chromium 158 binary was obtained from an npm-distributed Chromium package exclusively for local verification. The supplied package does not contain a browser binary or require that workaround elsewhere. Local npm emitted nonblocking package-manager/install-script/deprecation notices; actual install, checks, build and test commands succeeded.

## Launch status — still required
| Gate | Status | Responsibility |
|---|---|---|
| Final title/identity and content approval | PASS | Owner approved Mind Dump and an empty launch |
| GitHub owner repository | PASS | [Private repository](https://github.com/nydiokar/personal-website) |
| Cloudflare and Pages CMS GitHub App access | PENDING | Owner grants access to the private repository during setup |
| Cloudflare project, actual production hostname, deployment and rollback | PENDING | Agent with owner authorization |
| Actual Pages CMS form round-trip, mobile draft/save, media upload and automated deploy | PENDING | Agent with owner authorization; no live account was available here |
| Analytics dashboard and actual measured page view | PENDING | Agent with owner consent |
| Actual live browser Wikimedia access under final deployment security/network conditions | PENDING | Agent; local direct API and mocked browser tests passed, live production must be verified |
| Lighthouse production performance and full manual accessibility review | PENDING | Agent; no invented score or universal WCAG assertion |
| Domain registration/configuration | OPTIONAL | Owner approves domain/purchase, agent configures |

Current implementation is installable and demo-tested. It is not a live site. The remaining jobs are release integration, account authorization, actual publishing verification, and owner content—not a greenfield build.

## Known scope decisions
The portable canonical Markdown path is the guaranteed linking workflow. Wiki-link syntax has a tested renderer; hosted CMS visual editor preservation is a live integration test. Non-Wikimedia pages are not universally embeddable; only Wikimedia supported text extraction is currently implemented. A general external preview/relationship graph or custom editor extension is deferred to proven need. The social card is generated from the site identity and entry-specific metadata; an uploaded cover can replace it. Unique dynamic title cards are optional follow-up.

## Installation verification on 20 December 2026

Verified on Linux ARM64 with Node 24.24.0, npm 11.21.3, Astro 7.5.2, Pagefind 1.6.0, Playwright 1.66.1, Chromium 161.0.8219.4 and Wrangler 4.176.0. `npm ci` installed 489 packages from the supplied lockfile. npm audit reported four moderate findings in the Astro build dependency chain. The lockfile uses the supplied versions.

| Gate | Result | Evidence |
|---|---|---|
| Local suite and static output | PASS | `npm run test:all` passed 4 unit tests and 7 browser tests. Both Astro checks passed. The demo rendered 16 pages. Clean production rendered 6 HTML pages with an empty entry manifest and no exported editorial media. |
| Reader and Wikimedia | PASS locally | Keyboard open/Escape/focus return and mobile tap worked in the bundled demo. A real Chromium session loaded and expanded both Cybernetics and Feedback. |
| Draft, media and metadata | PASS locally | `npm run test:release-fixture` passed in a disposable copy. The published entry and image appeared, the draft and draft image stayed private, and RSS, sitemap and canonical/social checks passed. |
| Deployment guard and static packaging | PASS locally | The guard accepted a stale canonical tag when the expected URL appeared elsewhere. It now compares the canonical tag directly, with regression coverage. The corrected guard accepted a production build with a disposable test hostname. Wrangler dry run read 66 static assets and found no bindings. |
| Mobile Lighthouse | PASS locally for performance, accessibility and best practices | Lighthouse 13.9.1 on loopback showed a 0.225 article layout shift from font swaps. Preloading the two existing Latin variable fonts reduced the measured shift to 0. The rebuilt demo article scored 100 performance, 100 accessibility, 100 best practices and 63 SEO. The demo sets `noindex`. An empty local production fixture scored 96, 100, 100 and 100 respectively before the preload change. |
| Production acceptance | BLOCKED | Cloudflare sign-in and repository-scoped GitHub App access are pending. The [first-launch guide](OPERATIONS.md#first-launch-on-cloudflare) walks through the owner setup. Live HTTPS, Pages CMS publishing, analytics collection and rollback remain unverified. No service charges were incurred. |

See START-HERE.md and FOLLOW-UP-JOBS.md for the installer mandate and task ownership.
