# Installation and maintenance mandate

Read START-HERE.md and docs/SPEC.md before changes. This is the implemented archive, not a greenfield task. Retain the four editorial definitions, design tokens, canonical routes, and contextual reader unless the owner explicitly requests changes. Fix actual deficits, do not gratuitously replace Astro/CMS/hosting.

Use Node 24, npm ci, npm run test:all. Demo entries belong in src/demo-content; never publish them. Real entries belong in src/content. All assets referenced by real entries live in content-media; never put unpublished media in public. Verify production claims with actual logs and URLs. Keep GitHub private and ordinary CMS publishing direct-to-main; the production build is a schema/link safety gate. No paid services, purchases, credential exposure or fabricated content. Follow the ownership/approval matrix in START-HERE and docs/FOLLOW-UP-JOBS.md. Report blocked launch gates honestly and consolidate only required owner actions.
