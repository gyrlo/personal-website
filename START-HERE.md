# Install and launch — task for the downstream agent

## Goal
Take this already implemented package, verify it in the target environment, establish the owner's repository, deploy the clean static production website on Vercel, and connect Pages CMS. The owner should only have to decide identity/domain, authorize accounts, and approve release of real content.

Read README, docs/SPEC.md, docs/OPERATIONS.md, docs/PUBLISHING.md, docs/ACCEPTANCE.md and docs/FOLLOW-UP-JOBS.md. Source implementation overrides illustrative file-tree suggestions in the spec. Preserve the editorial taxonomy and the contextual reader. Do not redesign or rebuild from scratch unless a specific failure requires it.

## Phase A — local reconstitution (agent; no owner action)
1. Unpack into a NEW working directory. Do not overwrite any existing repository or credentials.
2. Inspect package.json, pnpm-lock.yaml, pnpm-workspace.yaml and configuration. Use Node 24, pnpm 12.30.1 (pinned via `packageManager`), `pnpm install --frozen-lockfile`, `pnpm exec playwright install --with-deps chromium`. If the browser CDN is unavailable, use an existing compatible Chromium binary via CHROMIUM_PATH.
3. Run `pnpm run test:all` and serve the included demo. Confirm actual page rendering, keyboard and touch flows. Inspect mocks; do not treat them as independent design requirements.
4. Record actual test results, dependency versions and defects. Fix implementation defects rather than declaring acceptance from scaffolding. Keep demo fixtures segregated. Reconfirm that clean production has no fictional entries or unpublished media.
5. Prepare a single owner authorization packet with the remaining choices in Phase B. Do not ask for decisions that the existing config or authorized accounts already resolve.

## Phase B — identity and control (owner where required; agent prepares)
| Decision or authorization | Who | Minimum action |
|---|---|---|
| Site name, optional author credit/contact, optional custom domain | Owner | Supply final name; authorize a domain only if wanted |
| Repository | Agent with authorized GitHub CLI/session; otherwise owner | Create/authorize an owner-controlled private repo; authorize only necessary access |
| Vercel | Owner authorizes; agent configures | Official GitHub integration or existing authorized account |
| Pages CMS | Owner authorizes; agent configures | Sign in with GitHub and grant app access to this private repo |
| Analytics | Optional | No analytics provider is configured by this repository |
| Actual initial writings/projects | Owner | Supply or explicitly approve final real content; empty site acceptable only with approval |
| Custom domain or paid product | Owner only | Explicit approval; optional, not needed for a Vercel-provided HTTPS URL |

Use existing authenticated access if legitimately available and scoped. Never solicit account passwords, expose tokens or store credentials in the repository. Do not create the site under an agent's own account. Do not purchase anything. The user can authorize one combined packet instead of several back-and-forths.

## Phase C — repository and deployment (agent)
1. Set final title, description, author and contact in src/config/site.json; configure the actual Vercel production HTTPS URL as canonical siteUrl before production deploy. If title is changed, regenerate the optional branded social.png using scripts/make-media.mjs (review mock screenshots; do not carry demo labels into public assets).
2. Initialize Git only if no repository already exists; create main branch, lock dependencies, commit and push to the owner-approved private remote. Preserve .pages.yml, content-media, empty content folders and all tests/docs.
3. Attach Vercel Git integration. Production branch: main. Use the checked-in vercel.json: `pnpm install --frozen-lockfile`, `pnpm run check:production && pnpm run build`, output dist. Confirm Vercel uses pnpm 12.30.1 from package.json and has no dashboard command override. Confirm static-only output, HTTPS, canonical host, robots and sitemap.
4. Configure Pages CMS using .pages.yml and production main. Verify actual CMS forms and the save-to-Git-to-build-to-publish path. No PR for ordinary content edits. Fix field schema/round-trip problems before launch.
5. Analytics is outside this bounded migration; do not configure a provider or add a tracking script.
6. Connect approved custom domain only if explicitly requested/authorized. Keep canonical URL and redirects consistent.

## Phase D — real acceptance (agent; owner reviews launch)
- In an approved private/staging workflow, create a temporary editorial test draft through Pages CMS on phone-width UI; verify it and uploaded draft images are not in public artifact. Publish approved test entry; verify commit, deployment, page, search, RSS (where applicable), source notes, social metadata, dictionary links; edit and unpublish. Remove temporary content and don't present it as owner-authored.
- Test live Wikimedia for Cybernetics and Feedback, full available extract or explicit summary fallback. Verify account/service integrations and mobile accessibility. Run Lighthouse on production or equivalent staging and record real scores/limitations (do not invent scores).
- Verify rollback and last-good deployment behavior. Confirm real links and actual production HTTPS URL. Confirm analytics collection if consented. Review supplied initial content for accuracy and owner authorization.
- Return a one-page release report: PASS/FAIL/BLOCKED per gate, production URL, repository URL, CMS login/editor URL, analytics navigation, actual costs, any remaining exact owner task. No claim of production success until it is observed.

## Stop conditions
Stop for missing identity/approval, private account authorization, paid billing, or unauthorized publication. Continue independent local work first. State precise next action and why it is necessary. For production errors, fix and reverify; do not bypass draft safety, deploy-demo safety or link/schema gates.

## Agent kickoff prompt

"You are the installation and release agent. Implement START-HERE.md in this repository. Do not plan a replacement application. Verify the supplied build, repair only actual deficits, then create the owner-controlled repository, connect CMS plus Vercel, and release with evidence. Consolidate only truly necessary owner actions into one authorization packet. No billing, domain purchases, credentials in code, or fabricated published content. Use docs/ACCEPTANCE.md as the baseline, execute the outstanding gates, and return a real deployment report."
