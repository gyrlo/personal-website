# Install and launch — task for the downstream agent

## Goal
Take this already implemented package, verify it in the target environment, establish the owner's repository, deploy a clean production website on Cloudflare Workers, connect Pages CMS and enable privacy-respecting analytics. The owner should only have to decide identity/domain, authorize accounts, and approve release of real content.

Read README, docs/SPEC.md, docs/OPERATIONS.md, docs/PUBLISHING.md, docs/ACCEPTANCE.md and docs/FOLLOW-UP-JOBS.md. Source implementation overrides illustrative file-tree suggestions in the spec. Preserve the editorial taxonomy and the contextual reader. Do not redesign or rebuild from scratch unless a specific failure requires it.

## Phase A — local reconstitution (agent; no owner action)
1. Unpack into a NEW working directory. Do not overwrite any existing repository or credentials.
2. Inspect package.json, package-lock.json and configuration. Use Node 24, npm ci, npx playwright install --with-deps chromium. If the browser CDN is unavailable, use an existing compatible Chromium binary via CHROMIUM_PATH.
3. Run npm run test:all and serve the included demo. Confirm actual page rendering, keyboard and touch flows. Inspect mocks; do not treat them as independent design requirements.
4. Record actual test results, dependency versions and defects. Fix implementation defects rather than declaring acceptance from scaffolding. Keep demo fixtures segregated. Reconfirm that clean production has no fictional entries or unpublished media.
5. Prepare a single owner authorization packet with the remaining choices in Phase B. Do not ask for decisions that the existing config or authorized accounts already resolve.

## Phase B — identity and control (owner where required; agent prepares)
| Decision or authorization | Who | Minimum action |
|---|---|---|
| Site name, optional author credit/contact, optional custom domain | Owner | Supply final name; authorize a domain only if wanted |
| Repository | Agent with authorized GitHub CLI/session; otherwise owner | Create/authorize an owner-controlled private repo; authorize only necessary access |
| Cloudflare | Owner authorizes; agent configures | Official sign-in/OAuth or existing authorized CLI/account |
| Pages CMS | Owner authorizes; agent configures | Sign in with GitHub and grant app access to this private repo |
| Analytics | Owner authorizes; agent configures | Enable free privacy-oriented analytics in the owning Cloudflare account |
| Actual initial writings/projects | Owner | Supply or explicitly approve final real content; empty site acceptable only with approval |
| Custom domain purchase or paid product | Owner only | Explicit approval; optional, not needed to launch on workers.dev |

Use existing authenticated access if legitimately available and scoped. Never solicit account passwords, expose tokens or store credentials in the repository. Do not create the site under an agent's own account. Do not purchase anything. The user can authorize one combined packet instead of several back-and-forths.

## Phase C — repository and deployment (agent)
1. Set final title, description, author and contact in src/config/site.json; set Worker name. Use free workers.dev URL initially if no domain authorized. Discover actual account subdomain and configure HTTPS canonical siteUrl BEFORE production deploy. If title is changed, regenerate the optional branded social.png using scripts/make-media.mjs (review mock screenshots; do not carry demo labels into public assets).
2. Initialize Git only if no repository already exists; create main branch, lock dependencies, commit and push to the owner-approved private remote. Preserve .pages.yml, content-media, empty content folders and all tests/docs.
3. Attach Cloudflare Workers static Git integration. Production branch: main. Build command: npm run check:production && npm run build. Deploy command: npm run deploy:built. Confirm dist is static-only, no main Worker script. Verify free plan and HTTPS, canonical host, robots and sitemap.
4. Configure Pages CMS using .pages.yml and production main. Verify actual CMS forms and the save-to-Git-to-build-to-publish path. No PR for ordinary content edits. Fix field schema/round-trip problems before launch.
5. Configure Cloudflare Web Analytics (free) with owner's approval. Set public beacon token in site.json, not a credential. Verify at least one browser page view when possible; leave no token if unavailable.
6. Connect approved custom domain only if explicitly requested/authorized. Keep canonical URL and redirects consistent.

## Phase D — real acceptance (agent; owner reviews launch)
- In an approved private/staging workflow, create a temporary editorial test draft through Pages CMS on phone-width UI; verify it and uploaded draft images are not in public artifact. Publish approved test entry; verify commit, deployment, page, search, RSS (where applicable), source notes, social metadata, dictionary links; edit and unpublish. Remove temporary content and don't present it as owner-authored.
- Test live Wikimedia for Cybernetics and Feedback, full available extract or explicit summary fallback. Verify account/service integrations and mobile accessibility. Run Lighthouse on production or equivalent staging and record real scores/limitations (do not invent scores).
- Verify rollback and last-good deployment behavior. Confirm real links and actual production HTTPS URL. Confirm analytics collection if consented. Review supplied initial content for accuracy and owner authorization.
- Return a one-page release report: PASS/FAIL/BLOCKED per gate, production URL, repository URL, CMS login/editor URL, analytics navigation, actual costs, any remaining exact owner task. No claim of production success until it is observed.

## Stop conditions
Stop for missing identity/approval, private account authorization, paid billing, or unauthorized publication. Continue independent local work first. State precise next action and why it is necessary. For production errors, fix and reverify; do not bypass draft safety, deploy-demo safety or link/schema gates.

## Agent kickoff prompt

"You are the installation and release agent. Implement START-HERE.md in this repository. Do not plan a replacement application. Verify the supplied build, repair only actual deficits, then create the owner-controlled repository, connect CMS plus Cloudflare, and release with evidence. Consolidate only truly necessary owner actions into one authorization packet. No billing, domain purchases, credentials in code, or fabricated published content. Use docs/ACCEPTANCE.md as the baseline, execute the outstanding gates, and return a real deployment report."
