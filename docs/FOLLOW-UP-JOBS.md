# Follow-up execution jobs and ownership

These jobs are a handoff queue, not automated tasks already scheduled. Run in dependency order. A job closes only with recorded evidence; blocked jobs must name the exact blocker.

| ID | Owner | Dependency | Task | Acceptance |
|---|---|---|---|---|
| J0 | Agent | Package | Reconstitute, build, browser-test; inspect demo | Clean dependency install + check, unit, browser, production build evidence |
| J1 | Owner | J0 | Approve identity, launch content, domain if desired | One decision packet; no domain purchase required |
| J2 | Agent / owner authorization | J0, J1 | Create/private GitHub repository or connect existing owner repository | Verified remote + commit; scoped permissions |
| J3 | Agent / owner authorization | J2 | Cloudflare static Workers deployment with Git integration | HTTPS URL, clean production output, automatic push-to-deploy evidence |
| J4 | Agent / owner authorization | J2 | Connect hosted Pages CMS; verify all four forms and Markdown/source-mode link preservation | Real draft → save → Git → deploy → publish → unpublish test |
| J5 | Agent / owner consent | J3 | Web Analytics | Configuration + observed event or explicit pending |
| J6 | Agent | J3,J4 | Launch acceptance: real references, accessibility, mobile, performance, links, metadata, rollback | Signed-off evidence including actual Lighthouse scores or stated test limitations |
| J7 | Owner | J6 | Approve final live identity/content | Approval; no agent-authored fictional writings |
| J8 | Agent | J7 | Final deployment + concise handoff | Real URLs, publisher guide and actual plan/cost |
| J9 | Agent, on request | J8 | Enable approved custom domain if not done | Working HTTPS/canonical redirects, no surprise fee |
| J10 | Agent, on request | J8 | Add licensed title-specific social cards if justified | Generated preview images, no external service or manual publishing burden |
| J11 | Agent, quarterly/on request | J8 | Update dependency lock and review build/analytics/CMS limits | Passing tests, free-tier/permissions review, release notes |
| J12 | Owner | J8 | Editorial work: write, publish, curate references | Published entries; no software maintenance |

## Optional improvements, only after real use
- Curated external-source notes that open as richer in-page previews for non-Wikimedia domains. Do not implement arbitrary scraping/proxy or frame bypass.
- Rich structured citation snippets, relationship visualization or larger dictionary index only if corpus size justifies them. Normal readable lists and backlinks first.
- A CMS extension for term selection only if the existing link editor genuinely obstructs frequent writing.
- Per-entry Open Graph image generation, advanced filter/tag pages, private newsletter or comments only on explicit owner request, with cost/maintenance assessed.

## Owner actions in plain language
1. Give the agent the chosen title, optional name/contact and any initial real content (or permit an empty release).
2. Approve access in the official GitHub, Cloudflare and Pages CMS login/authorization screens if needed.
3. Review the real preview and approve publication.
4. Decide if you want to pay for a custom domain. The free workers.dev URL is sufficient.

The agent handles commands, code, deployment wiring, tests, bugs, actual config and documentation. No credentials in chat.
