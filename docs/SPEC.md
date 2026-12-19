# Personal website — implementation and launch specification

**Version:** 1.0  
**Status:** Implementation mandate; design defaults proposed, editorial intent fixed.  
**Owner:** The website owner. Do not invent a name, biography, projects, philosophical positions, or domain.

## 0. Agent execution prompt

Implement this specification from an empty repository through a verified production deployment. Act as the lead engineer, designer, and release owner. Deliver working software, not a proposal or a mockup. Make sensible implementation decisions inside the constraints below. Use existing established libraries where they eliminate maintenance. Do not introduce paid services, databases, server administration, mandatory editorial PRs, or a complex publishing workflow.

Complete all milestones in order. Verify the actual visitor and publisher experiences with tests and manual inspection. Use sample material only for development and acceptance testing; make sure it does not appear on the public production site as the owner's real writing. If a necessary account authorization, domain choice, or permission is missing, complete everything that does not depend on it, then report the precise remaining action and resume criteria. Do not claim successful production deployment or analytics collection without evidence.

---

## 1. Objective and constraints

Create an understated, editorial personal website combining a portfolio, chronological observations, a collection of influential ideas, and an evolving lexicon. It should behave partly like a personal digital garden while remaining immediately understandable to a first-time visitor.

Success is measured against three experiences:

- **Author:** sign in from a desktop or phone; write, save drafts, attach images, link concepts, and publish without using a terminal or modifying application code.
- **Reader:** understand the four sections immediately; read comfortably; follow references without losing the current article or reading position; find anything through a fast search; share any entry directly.
- **Developer:** one repository and reproducible setup; typed content; straightforward static build; automated tests, previews, deployment, rollback, and a short operations guide.

Hard constraints:

- No paid hosting or CMS subscription required at launch. An optional custom domain is the only expected recurring expense, subject to current provider limits.
- No database, persistent application server, account system for visitors, comments, newsletter service, or third-party search backend in v1.
- Do not require Git operations, deployment commands, PR creation, or manual rebuilds for ordinary publishing.
- Preserve all writing and assets in portable, version-controlled formats. No proprietary content store.
- Mobile-first, accessible, fast, usable without JavaScript for core reading and navigation.
- Do not misrepresent third-party material, fictional placeholder text, or the owner's views.

## 2. Information architecture and editorial contract

Top-level navigation: **Home · Profane · Sacred · Dictionary · Projects**, plus search. The site name links Home. About/contact information belongs in a restrained footer or short standalone About page if the owner supplies it.

| Section | Editorial meaning | Presentation | URL |
|---|---|---|---|
| Home | Entry point to the whole collection | Recent writing, selected concepts, and projects grouped by section | / |
| Profane | What happened: everyday events, observations, experiences, encounters and reactions to them. Chronological, situated, contingent. | Dated journal, latest first | /profane/ |
| Sacred | Important or influential concepts, ideas, works, questions and frameworks that merit sustained reflection; why they matter or what they illuminate. Not necessarily religious. | Essay index with dates and optional topics | /sacred/ |
| Dictionary | Foundational vocabulary: the meaning of words, concepts and distinctions as used within this site. An evolving reference system with relationships and sources. | Alphabetical lexicon, search and related terms | /dictionary/ |
| Projects | Work the owner has undertaken or built, with the problem, contribution, outcome/status, and relevant links or evidence. | Compact project directory | /projects/ |

Rules:
- Profane is primarily temporal; Sacred is primarily conceptual; Dictionary is primarily definitional. Do not reduce Sacred to religious writing, Profane to profanity, or Dictionary to generic copied definitions.
- One entry belongs to one primary collection. Link between collections rather than duplicating content.
- Each published entry has exactly one stable canonical path: /{collection}/{slug}/. No additional navigational hierarchy. Keep tags/filters optional and local to indexes.
- Home uses clearly labeled, small groups with links to the full sections. No padded marketing hero, fabricated metrics, or giant decorative cards.
- Sparse content is valid: provide a calm empty state instead of manufacturing content.
- Projects may have curated external links, screenshots, and status; never imply an accomplishment that the owner has not supplied.

### Content schema

Use Astro Content Collections with a shared validated base and collection-specific extensions. Keep the forms simple; fields marked optional must not block publication.

**Shared:** title, stable slug (derive on first creation; validate uniqueness within collection), short description, status/draft state, created date, published date (required when published), optional updated date, language (EN default; support BG and other Unicode content), optional tags, optional cover image + meaningful alt text, Markdown body.

**Profane:** event date (optional if publication date suffices), chronological index.

**Sacred:** short abstract or description; optional source references, related dictionary terms.

**Dictionary:** term/title, concise owner-authored definition required, aliases (optional), expanded explanation (Markdown body), related term IDs (optional), cited source links (optional), revised date. Distinguish the owner's usage from quoted or historical definitions. Build backlinks from actual published references.

**Projects:** title, description, status (planned / active / maintained / completed / archived; optional), period (optional), optional repo, live demo and other evidence links, optional images, contribution/outcome body.

Prefer a single Markdown file per entry with YAML frontmatter. Store local media in an organized repository directory; do not hotlink essential visual assets. Use slug-based links, not mutable display titles, for identity. Changing a title must not silently break links. If a slug is changed intentionally, provide a documented redirect mechanism. Drafts are excluded from all public output, navigation, previews, feeds, backlinks, search indexes and sitemaps.

## 3. Design system — locked first version

### Direction

Modern editorial minimalism. A personal library or journal, not a corporate landing page, dashboard, or imitation of a specific proprietary interface. Restrained typography and purposeful whitespace provide the visual identity.

### Typography

| Role | Font | Use |
|---|---|---|
| Headings and long-form reading | Source Serif 4 | Literary, contemporary and comfortable at reading size |
| Navigation, metadata, controls | Inter | Neutral, readable utility typography |
| Code | System monospace stack | Rare technical content; no extra font package |

- Self-host only the needed variable WOFF2 font files with their licenses; no third-party font request. Verify Latin and Cyrillic coverage, including Bulgarian; use appropriate system fallbacks if a font subset lacks glyphs.
- Body text 18 px desktop, 16–18 px mobile; line height approximately 1.7. Reading measure 62–75 characters. Headings use a restrained fluid scale (H1 approx. 30–44 px); avoid oversized display text. Metadata at least 13–14 px.
- Use serif body text for essays and journal entries, sans-serif interface text and compact indexes. Do not use typewriter effects or ornamental headings.
- Respect browser zoom, user text sizes and reduced-motion preferences.

### Color tokens

Treat these values as defaults; verify WCAG AA contrast for the actual foreground/background pair, particularly muted labels and links. Adjust a token if necessary and document the correction.

| Token | Light | Dark |
|---|---|---|
| Canvas | #F4F2ED | #181916 |
| Surface / contextual panel | #FAF9F6 | #22231F |
| Primary ink | #20211F | #E9E7E0 |
| Secondary ink | #62665D | #B9B9AC |
| Divider | #D9D7CE | #3C3E36 |
| Profane accent | #596B60 | #A8C4B0 |
| Sacred accent | #826747 | #D3B68E |
| Dictionary accent | #426B75 | #8EBCC9 |
| Projects accent | #6B6275 | #BFB0CE |

- Color communicates the current collection subtly: link treatment, tiny section label, or active navigation underline. Do not create four incompatible palettes. Labels, not color alone, distinguish sections.
- Follow system light/dark preference with an accessible manual toggle; remember the choice locally. No account needed; prevent theme flash.
- Minimal iconography, subtle borders; no glossy gradients, oversized shadows, glassmorphism, gratuitous animation, badge clutter or stock photography.

### Layout

- Consistent header, compact top-level links, visible search, responsive footer. At narrow widths, preserve access to all four sections via a keyboard-accessible compact navigation.
- Main reading column centered; on wide screens an optional reference panel uses available right-side space rather than narrowing the text below its comfortable minimum.
- Indexes use structured rows or lists, not walls of cards. Dates, labels, concise descriptions; projects may use one relevant image if provided.
- Article pages: title, section, date where meaningful, optional short description, body, sources/related entries, backlinks if applicable, share/copy action.
- Sticky in-page table of contents only for genuinely long articles with meaningful headings; collapse on mobile. Heading anchor links work without JavaScript.

## 4. Reader interaction: contextual navigation

Build a coherent reading system, not a collection of unrelated widgets. Establish one interaction language for internal links, external references, footnotes and definitions.

### 4.1 Internal concepts and article previews

- Support ordinary Markdown links to canonical internal entries. Also support explicit wiki-link syntax `[[term-slug|display text]]` (resolve only against the published Dictionary; default display title when omitted) if the chosen CMS editor preserves it reliably. The canonical Markdown form remains the guaranteed portable authoring path.
- Explicit linking only: do not automatically link every occurrence of every word or create ambiguous matches. Resolve aliases uniquely; report broken explicit links during build.
- Generate a lightweight public preview manifest or per-entry static JSON at build time. Include only public title, collection, concise definition/description, canonical link, and optional safe reference payload.
- Hover or keyboard focus on an internal reference reveals a small, readable preview showing title, definition or excerpt, and entry type. Use a short delay to avoid flicker; the preview remains available when pointer moves into it.
- A contextual action, e.g. “Read here”, opens an in-page reading panel with the referenced entry's full relevant content. Clicking the main enhanced reference may open the panel by default; modified clicks and the explicit “Open full page” link retain real URL behavior. Without JavaScript, the anchor navigates normally.
- Include backlinks on Dictionary entries and relevant “Referenced by” links on other entries. Related-term links derive from explicit relationships; do not invent semantic relationships.
- Footnotes support an adjacent short preview or jump-and-return behavior.

### 4.2 Reference reader (the defining feature)

Desktop: a non-disruptive, independently scrollable side panel when adequate space exists; overlay when it does not. Mobile: a swipe-free, accessible large sheet or full-screen overlay with visible Close/Back controls. Do not require a hover gesture on touch.

- Original article stays mounted at the same scroll position. Opening or closing a panel must not navigate away or reset the text.
- The panel has clear title, origin, scroll area, close control, canonical source link, and internal Back/Forward history while following further references.
- Links within the panel may open other supported references in the same panel, maintaining a small history rather than stacking unlimited popups.
- Use Escape to dismiss, appropriate focus management and focus return, accessible naming and keyboard access. For modal variants, trap focus appropriately and prevent background scroll. For a nonmodal desktop variant, allow normal article reading.
- Load only when requested. Display loading, empty, error, and retry states. Cache safely for the current browser session. Never silently substitute unrelated content.
- The normal browser Back behavior and article URL remain predictable. Include an explicit full-page link for every panel.

### 4.3 External references, including Wikipedia

General websites cannot reliably be embedded in arbitrary iframes: response security policies may prohibit framing. Do not promise universal webpage embedding or bypass a site's protections.

- Treat a supported Wikipedia link as a reference target: use the currently documented Wikimedia API to retrieve the article's source title and summary on explicit request. Present it within the same reference panel.
- Provide “Read article here” expansion into a scrollable, readable full article or available sections **only if** a current supported API, browser access, and applicable content licensing allow it. Use a safe structured representation or strictly sanitized HTML, strip scripts/forms/unsafe elements, resolve relative URLs, attribute source/contributors and license as required. Verify actual behavior on at least two articles. If expansion is unsupported, the attributed summary plus original-source link is the honest fallback. The full third-party webpage itself need not be embedded.
- For other external links, use optional author-supplied reference notes (title, short description, origin, URL) in the panel. Only use an authorized provider's official embeddable/API content where explicitly supported. Otherwise show a clear “Open original source” link, not a broken frame or fabricated summary.
- No generic URL-fetch proxy, no scraping arbitrary sites, no remote script execution. Allow only known supported API providers, validate HTTPS destinations, handle timeouts/rate limits/errors, and never expose secrets in browser code.
- No automatic third-party request merely because someone reads or hovers over an article. Request external content only after a deliberate action.

### 4.4 Search and navigation quality

- Static full-text search using Pagefind, built from published HTML only. Load search assets lazily; search across all four collections, show title, snippet, section and a direct result link. Support filter by section if useful.
- Header search accessible on mouse, touch and keyboard. Shortcut Ctrl/Cmd+K (and optional "/" when not typing), arrow keys, Enter, Escape. Do not override input editing shortcuts.
- Dictionary index sorted appropriately with alias matching and optional letter navigation for a large lexicon.
- Real anchors with visible focus, meaningful history, deep links, and correct link semantics. No SPA router required.
- Copy permalink and native share sheet where supported; graceful fallback to clipboard. No social tracking widgets.
- Make the site usable with JavaScript disabled: article body, indexes, canonical links and footnotes still work. Search/preview enhancements may be unavailable, with honest fallback behavior.

## 5. Technology and repository

| Layer | Decision |
|---|---|
| Runtime/toolchain | Supported Node.js LTS, TypeScript strict, npm with committed lockfile |
| Framework | Current stable Astro, static output with Content Collections |
| Authoring | Markdown + YAML frontmatter; static Astro components for presentation |
| Styling | CSS design tokens, component CSS; no mandatory UI component framework |
| Interactive code | Small TypeScript modules/Astro islands only where necessary; avoid global client hydration |
| Search | Pagefind, indexed after Astro build |
| CMS | Hosted Pages CMS configured with .pages.yml |
| Source control | Owner-controlled GitHub repository, preferably private so unpublished drafts stay private |
| Hosting | Cloudflare Workers static assets with Git-connected builds |
| Analytics | Cloudflare Web Analytics |
| Distribution | RSS, sitemap, canonical URLs, Open Graph and card metadata |

Use supported stable dependencies at implementation time and document the actual versions. Do not choose a full-stack framework or Worker compute path for functionality that can be handled by static output and browser interactions.

Repository structure (illustrative, adapt to current Astro conventions):
- src/content/ (four collections), src/content.config.ts
- src/pages/, src/layouts/, src/components/, src/styles/, src/lib/
- public/media/, public/fonts/
- tests/, .pages.yml, wrangler configuration, lockfile, CI workflow
- README.md, docs/PUBLISHING.md, docs/OPERATIONS.md, docs/ACCEPTANCE.md

Required scripts: npm ci; npm run dev; npm run check (types, content and link validation); npm run build (including search indexing); npm run preview; npm run test (focused integration/interaction tests). Keep reproducible local and production commands identical where possible.

## 6. Publishing and editorial operations

Configure hosted Pages CMS against the owner's GitHub repository with separate collections and editable forms matching section schemas. Use suitable date, select, text, textarea/rich-text, and image fields. Verify exact field types against current CMS docs. Ensure the Markdown body round-trips correctly, including links, formatting, images, footnotes, and Cyrillic content.

Publishing sequence:

1. Sign in to Pages CMS through the browser.
2. Select Profane, Sacred, Dictionary, or Projects.
3. Create/edit item using the corresponding form, write body, attach images, add links.
4. Save as a draft (draft flag true) or publish (draft false, valid published date).
5. CMS commits to the configured production branch (normally main).
6. Cloudflare sees the push, builds, validates, and deploys the site automatically.
7. Published entry is reachable at its permalink, index, search, feed and share metadata as applicable.

Distinguish local unsaved CMS edits from durable saved drafts. Do not rely on unsaved browser storage as the only draft mechanism. A saved draft in a private repository must not leak into public generated output. Unpublish by changing the draft flag or removing publication status; verify removal from every discovery surface. For ordinary publishing, no branch approval, shell commands, or extra deployment click should be necessary.

CMS configuration must permit normal content edits while not exposing application config as editorial fields. Document how to add a dictionary link using its canonical Markdown path and optionally wiki-link syntax; include examples and note any real CMS editing limitations. A simple authoring convention is preferable to a custom editor plugin maintained by the owner.

Provide a one-page publisher guide with screenshots or verified steps for creating a post, saving a durable draft, adding a term/link/image, publishing, updating and unpublishing, and sharing the URL. Include how to see whether deployment succeeded and what to do if it fails.

## 7. Deployment, SEO, analytics and operating cost

- Create or use an owner-controlled GitHub repository. Do not publish under an agent's identity. Connect Cloudflare Workers to it using static assets and the build output directory. Set production branch and explicit build/deploy commands according to the current official integration.
- CI/deployment must fail on invalid schemas or broken explicit internal links, and should retain the last successful production deployment. Avoid branch rules that make the CMS's direct content commit workflow impossible; make code changes reviewable on separate branches.
- Provide a public HTTPS preview/production URL on the provider subdomain until the owner supplies an approved domain. If authorized, attach custom domain and verify HTTPS, canonical host and redirects. Never purchase or transfer a domain or activate paid billing without explicit approval.
- Set one canonical URL per public entry; semantic document headings, sensible titles/descriptions, robots policy and sitemap. Generate RSS for written content with a global feed (optionally per Profane/Sacred); do not expose drafts.
- Generate predictable social preview metadata per published entry: title, description, canonical URL, absolute preview image URL and social card metadata. Provide a locally hosted brand fallback image; optionally generate title/section-specific OG images at build time if reliable and low maintenance. Test actual rendered tags, not only UI labels.
- Enable Cloudflare Web Analytics where the owner authorizes it. Provide basic page views, visits, top pages, referral data where available and basic performance measurements. No visitor profiling, ad trackers or unnecessary cookies. Verify dashboard or captured real analytics event with appropriate authorization; account for blockers and sampling.
- No recurring cost beyond domain registration within verified free usage limits. Record actual current plan, limits and any billing risk. Stop for owner approval before any cost-incurring change.

## 8. Execution milestones and acceptance gates

### M1 — Foundation and editorial identity
Implement static Astro setup, four validated content collections, design tokens, font assets/licenses, responsive layout, indexes, article pages, stable slugs, draft filtering, and CMS configuration. Use clearly marked development fixtures in a non-public test environment.

Acceptance: all collections render correctly; title changes preserve slugs; schema and duplicate-slug failures detected; long articles and empty sections work; fonts render Latin/Cyrillic; layout reviewed at 360, 768 and 1440 px, light/dark.

### M2 — Contextual reader and discovery
Implement internal previews, panel reader, dictionary links and backlinks, external reference handling, search, sharing, keyboard/touch interactions.

Acceptance:
- A journal entry links to a Dictionary term and Sacred entry; hover/focus previews are correct and accessible.
- Open a term in the panel, follow another term, go Back, close; verify unchanged article scroll position and returned focus. Repeat on mobile touch and with keyboard only.
- Wiki-link alias and broken-reference cases validated, if supported. Normal canonical links work without JavaScript.
- A Wikipedia reference opens an attributed summary in-panel after deliberate interaction; expansion works on two distinct articles if supported, otherwise tested fallback. Simulate unavailable network, timeout, invalid data, unsupported external page, and close during load. No unsafe remote HTML.
- Search finds published content including Cyrillic, filters appropriately, never indexes drafts, and is keyboard-operable. Copy/share gives a valid permalink.

### M3 — Real publishing and release
Wire CI, CMS, deployment, domain fallback, analytics, RSS, sitemap and social metadata. Conduct a real end-to-end publishing test using an authorized test item or staging branch.

Acceptance:
- Clean clone: npm ci, check, build, preview, test succeed. Verify static output and source repository have no secrets.
- Browser CMS: create a durable draft from mobile-width UI; verify draft absent from production artifacts. Publish it by the intended single editorial action; verify commit, successful deploy and permalink, search, feed, preview metadata. Edit and unpublish, verify discovery surfaces. Remove test content before public launch.
- Confirm actual production URL, HTTPS, mobile layout, no unintended horizontal scrolling, console errors, broken images, broken internal links, or major automated accessibility violations.
- Target WCAG 2.2 AA; test keyboard/focus order, contrast, zoom/reflow, labels, reduced motion and panel interaction. Aim for Lighthouse production mobile scores ≥90 Performance and ≥95 Accessibility/Best Practices/SEO on representative pages under stated conditions. Record actual scores, investigate misses, and do not claim guarantees.
- Test unsuccessful deployment/rollback path to retain or restore last good public version. Record owner-controlled rollback procedure.
- Demonstrate analytics configuration and evidence when authorized; state accurately what is active, pending, or not verified.

## 9. Final handoff and stop conditions

Deliver:
- Owner-controlled repository with clean reproducible build, CI, implemented design, and source files.
- Actual deployed URL or explicitly documented deployment blocker (not a fabricated URL).
- CMS sign-in/editor URL and working publishing guide.
- Analytics dashboard access path and status.
- Compact acceptance report with commands, test results, screenshots of desktop/mobile reference reader and publisher, production evidence, free-tier/ongoing costs, known limitations, and remaining owner actions.
- Short operations guide: local setup, adding a collection entry, dependency updates, backups (Git clone/assets), rollback, custom domain and migration to alternate static hosting.

Use autonomous implementation discretion for low-risk design refinements. Escalate only for owner identity/domain, account authorization, costs, publication of personal content, or material deviations from the mandate.

Do not stop after scaffolding, mockups, or local development if deployment can proceed. Do stop before unauthorized paid activation, credential handling outside official authentication, or publishing fabricated owner content. Any blocked release must state exact missing authorization, what was already verified, and how to finish with minimal owner involvement.

## 10. Decision notes and technical reference material

The proposed fonts, color tokens, content field names, static search library and panel interaction are implementation defaults, not user-supplied brand decisions. Preserve the editorial meanings above. The full external site embedding feature is intentionally replaced with supported, on-demand reference rendering where necessary to respect browser framing/security restrictions.

Verify current documentation when implementing:
- Astro content collections and Markdown: https://docs.astro.build/en/guides/content-collections/ ; https://docs.astro.build/en/guides/markdown-content/
- Astro deployment to Cloudflare: https://docs.astro.build/en/guides/deploy/cloudflare/
- Cloudflare Git-connected Workers builds: https://developers.cloudflare.com/workers/ci-cd/builds/
- Cloudflare pricing and analytics: https://developers.cloudflare.com/workers/platform/pricing/ ; https://developers.cloudflare.com/web-analytics/about/
- Pages CMS configuration and publishing: https://pagescms.org/docs/ ; https://pagescms.org/docs/how-it-works/
- Pagefind search: https://pagefind.app/docs/
- Wikimedia APIs: https://www.mediawiki.org/wiki/Wikimedia_REST_API/en ; https://www.mediawiki.org/wiki/API:Action_API/en
- Browser framing restrictions: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options ; https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors
- RSS and sitemap: https://docs.astro.build/recipes/rss/ ; https://docs.astro.build/en/guides/integrations-guide/sitemap/
