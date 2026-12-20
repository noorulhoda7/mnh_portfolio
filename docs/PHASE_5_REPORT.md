# MNH — Beyond Conventional | Phase 5

Verification date 10 December 2026, India Standard Time.

**Classification — PARTIAL PASS.** The owner can manage and publish content on a local PostgreSQL-backed installation. The mobile homepage median was 89 against the required 90. Hosted owner identity, database and media delivery still require authorization and account-specific verification.

| Stage                      | Implemented and verified locally                                                                                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5A · Database              | Two migrations applied to disposable UTF-8 PostgreSQL. Imported ten projects and fourteen content sections. A second import created zero records. Cross-project revision ownership and draft isolation passed |
| 5B · Authentication        | Owner-only sign-in, server-side authorization, expiry, revocation, rate limiting and authentication audit. The Workerd-specific Prisma client resolved the initial query compiler failure                     |
| 5C · CMS                   | Responsive overview, searchable project inventory, project and editorial draft editors, security and activity. The editor uses labeled forms and keeps private verification notes outside public projections  |
| 5D · Publication and media | Authenticated preview, publication controls, revision history, private local PNG/PDF storage and approved résumé selection. The local browser suite exercised status transitions and protected file delivery  |
| 5E · Public integration    | Explicit build mode serves published PostgreSQL content. Next.js browser verification exercised immediate project publication and removal, and approved résumé delivery and revocation                        |

## Implementation

The local admin includes /admin/login, /admin, /admin/projects and its editor, profile, experience, education, skills, ventures, journey, achievements, philosophy, impact, settings, security, activity, media and résumé. The public default configuration keeps admin paths closed. Privileged responses use private no-store and noindex policies. The local owner password uses scrypt. The database stores digest-only revocable sessions. The database also enforces an ownership constraint on revision pointers and a single approved active résumé. [Admin guide](ADMIN_USER_GUIDE.md) · [Authentication](AUTHENTICATION.md) · [Database schema](DATABASE_SCHEMA.md)

Drafts are saved as separate revisions. Explicit publication changes the published pointer and writes the audit event in the same transaction. Published-built public pages query published pointers only, batch editorial reads within a request and preserve the offline fixture mode as a separate build choice. An unavailable database in published mode does not restore fixture data that the owner might have unpublished. [CMS architecture](CMS_ARCHITECTURE.md) · [Publishing workflow](PUBLISHING_WORKFLOW.md)

Local files have random IDs and protected delivery; PDF delivery uses an attachment. PNG metadata is stripped by keeping the chunks needed for basic rendering. Public résumé downloads require the active approved version and return 404 after removal. The verification used a disposable PDF fixture. [Media management](MEDIA_MANAGEMENT.md) · [Threat model](THREAT_MODEL.md)

## Regression and Workerd verification

| Check                                        | Result                                                                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js production builds                    | Offline and PostgreSQL-backed modes passed                                                                                                        |
| OpenNext production build                    | Passed with a Windows compatibility warning and a Turbopack trace warning on the Prisma WASM loader                                               |
| TypeScript, ESLint, Prettier, Git diff check | Passed                                                                                                                                            |
| Prisma                                       | Schema validated. Both migrations, idempotent import and revision constraint checks passed                                                        |
| Vitest                                       | 12 tests passed                                                                                                                                   |
| Playwright                                   | 32 public regressions passed, including themes, responsive layouts and JavaScript-independent reading paths                                       |
| Local authenticated browser                  | Passed in Next.js and Workerd. The Workerd run also covered revision restoration, replacing the approved résumé and invalidating the old download |
| Local Workerd HTTP                           | 28 checks passed in published mode, including ten cases, protected admin redirects and staging indexing                                           |
| Dependency audit                             | Zero reported vulnerabilities                                                                                                                     |

The first Workerd authentication attempt failed before password verification. A focused probe confirmed scrypt worked and the Node-targeted Prisma query compiler failed to initialize. Generating a Workerd client and using it in the OpenNext build fixed the integration. After the final Worker checks, stopping the disposable database caused the published homepage to return HTTP 500 without rendering the fixture homepage. Host credentials and real user data were never used.

In single sequential loopback probes, PostgreSQL recorded 4 SELECT statements for Home, 2 each for Projects, PetBasket, Journey and About, 5 for Recruiter, and 0 for unauthenticated Login. These counts include the queries Prisma used for nested selections. [Local Worker query probe](../artifacts/phase-5/worker-db-probe.json)

## Benchmark method

Use the optimized PostgreSQL-backed local Next.js build, Lighthouse 13.7.0, Chromium and the Phase 4B desktop and mobile presets. The runner uses five rounds with a fresh browser context on each navigation and retains individual measurements. The dashboard receives a single session provisioned for the disposable benchmark owner. The login page runs unauthenticated. The dashboard run reuses only the cookie, and no reusable session cookie is written to the measurement index. Run the warm-cache probe separately. [Benchmark procedure](PERFORMANCE_BENCHMARKING.md)

All 80 runs were valid. Every desktop performance score was 100. All accessibility and best-practices scores were 100. All public medians met LCP and CLS targets. Mobile Home missed the performance floor, with scores 85, 95, 84, 94 and 89. The host benchmark index ranged from 991 to 2,578.5. [All scores and timings](../artifacts/phase-5/lighthouse/measurements.json)

| Route           | Phase 4B desktop / mobile | Phase 5 desktop / mobile | Mobile LCP | Mobile CLS | Mobile TBT |
| --------------- | ------------------------: | -----------------------: | ---------: | ---------: | ---------: |
| Home            |                  100 / 98 |                 100 / 89 |     2.04 s |     0.0000 |     419 ms |
| Projects        |                  100 / 99 |                 100 / 95 |     0.62 s |     0.0203 |     254 ms |
| PetBasket       |                  100 / 99 |                 100 / 96 |     0.61 s |     0.0001 |     232 ms |
| Recruiter       |                  100 / 99 |                 100 / 96 |     0.62 s |     0.0001 |     224 ms |
| Journey         |                  100 / 99 |                 100 / 96 |     0.66 s |     0.0004 |     222 ms |
| About           |                  100 / 99 |                 100 / 97 |     2.03 s |     0.0002 |     154 ms |
| Admin login     |                         — |                 100 / 99 |     0.91 s |     0.0001 |     139 ms |
| Admin dashboard |                         — |                 100 / 94 |     0.62 s |     0.1090 |     194 ms |

Mobile Home transferred 154,979 script bytes, up 446 bytes from Phase 4B. The increase was in the Turbopack runtime chunk. The other seven transferred script chunks matched their earlier names and sizes. Its fastest and slowest sampled layouts both involved 677 dirty objects. The longest layout event measured 80 ms elapsed and 71 ms on CPU in the faster trial and 162 ms elapsed and 149 ms on CPU in the slower trial. Lighthouse attributed major long tasks to the document and an existing framework chunk. The trace shows extra rendering and script work on a slower host sample. The source of the extra browser work remains unresolved.

The separate warm-cache probe reused 14 subresources without a transfer on each measured route. Warm document requests still transferred fresh HTML. Home recorded 329 ms cold and 286 ms warm navigation duration, Projects 235 and 190 ms, and PetBasket 230 and 195 ms. These are loopback samples. Field Core Web Vitals, hosted latency and production Worker CPU remain unmeasured. [Warm-cache probe](../artifacts/phase-5/lighthouse/cache-probe.json)

## Design evidence

Both the final offline build and the final database-backed Workerd preview matched the approved Phase 2 homepage pixel for pixel at 1440 px dark and 390 px light. The first Workerd capture differed by seven desktop pixels at a maximum RGB-channel delta of one. The repeat matched exactly. [Workerd desktop homepage](../artifacts/phase-5/home-desktop-regression.png) · [Workerd mobile homepage](../artifacts/phase-5/home-mobile-regression.png) · [Offline desktop homepage](../artifacts/phase-5/offline/home-desktop-regression.png) · [Offline mobile homepage](../artifacts/phase-5/offline/home-mobile-regression.png)

Approved homepage references and local app captures are stored under artifacts/phase-5. The workspace screenshots use a disposable test account and fixture data. [Desktop login](../artifacts/phase-5/login-dark.png) · [Mobile login](../artifacts/phase-5/login-light-mobile.png) · [Desktop dashboard](../artifacts/phase-5/dashboard-dark.png) · [Mobile dashboard](../artifacts/phase-5/dashboard-light-mobile.png) · [Projects](../artifacts/phase-5/projects-dark.png) · [Project editor](../artifacts/phase-5/project-editor-dark.png) · [Preview](../artifacts/phase-5/project-preview-dark.png) · [Profile](../artifacts/phase-5/profile-editor-dark.png) · [Media](../artifacts/phase-5/media-dark.png) · [Résumé](../artifacts/phase-5/resume-dark.png) · [Settings](../artifacts/phase-5/settings-dark.png)

## Local startup and hosted prerequisites

Use Node 24 and an isolated local PostgreSQL database. Install dependencies, generate Prisma, migrate, seed the approved starting content, provision your local owner and start a loopback preview. The database setup and owner provisioning guides show the exact commands. Build with CMS_PUBLISHED_CONTENT=true to exercise public publication. Keep SITE_INDEXING=false in staging. [Local migration and import](DATABASE_SCHEMA.md) · [Owner provisioning](AUTHENTICATION.md)

The local runtime cost was zero in service charges. Approve the staging PostgreSQL and MFA-capable identity provider before any account setup, credential provisioning or remote migration. Approve media infrastructure separately before enabling remote delivery. No staging or production resources were created or changed. [Free infrastructure review](FREE_INFRASTRUCTURE.md) · [Backup and recovery](BACKUP_AND_RECOVERY.md)

The Phase 5 changes cover the Prisma schema and migrations, typed seed import, local authentication and admin routes, media and publication flows, published content repository, public server-side data wiring, verification scripts and tests, screenshots and documentation. The direct dependency additions are the matching Prisma adapter and the TypeScript script runner.

Remaining acceptance items include hosted MFA/provider and backup restore drills, a more complete media workflow for public portraits and certificates, and integration of some editable settings with global metadata and footer surfaces. After Phase 5 acceptance and explicit approval, Phase 6 could add a journal using the existing revision, preview and audit workflow.
