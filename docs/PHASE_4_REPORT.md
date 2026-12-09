# Phase 4 execution report

Verified on 9 December 2026 in the Windows workspace.

**Classification: PARTIAL PASS.** The professional experience, case studies and recruiter flows are implemented and pass functional, accessibility and build verification. Four Lighthouse performance medians remain below the Phase 4 target.

## Delivered pages

| Route              | Delivered experience                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| `/projects`        | Category map, keyboard-operable filters, project previews and a complete static directory                 |
| `/projects/[slug]` | Ten static case studies with typographic covers and evidence-specific content                             |
| `/experience`      | Formal PetBasket internship, separate project contributions and confirmed education                       |
| `/skills`          | Five groups covering mobile development, backend, academic work, engineering tools and business interests |
| `/ventures`        | Vekrion Technology, Sajdah and Shifting Wallah, with distinct typography and confirmed statuses           |
| `/recruiter`       | A scan-friendly professional profile, direct contact and browser print styles                             |

The original home and personal pages retained their design and navigation. The Project Universe uses browser-native controls and a server-rendered directory. All ten case studies are accessible without JavaScript. [Universe design](PROJECT_UNIVERSE_DESIGN.md) · [Case-study inventory](PROJECT_CASE_STUDIES.md)

The professional pages use verified experience and distinguish formal work, projects, academic foundations and interests. The local search found no approved public résumé. Recruiter Mode provides email for résumé enquiries and leaves availability and unconfirmed achievements unpublished. [Professional content inventory](PROFESSIONAL_CONTENT_INVENTORY.md) · [Recruiter Mode](RECRUITER_MODE.md)

## Baseline and mobile investigation

The pre-change TypeScript and Next.js production build passed. The baseline also passed formatting, ESLint, 7 Vitest tests and 26 browser tests. The dependency audit reported zero vulnerabilities.

Three fresh mobile homepage Lighthouse runs scored **98, 98, 98**, with LCP at roughly 2.19, 2.26 and 2.19 seconds, CLS close to 0.017 and total blocking time of 91, 95 and 101 ms. The earlier Phase 3 86 run recorded roughly the same LCP and CLS but 490 ms total blocking time. The comparison identifies main-thread blocking as the observed difference. It does not establish a specific root cause in the archived run. Fresh baseline traces associated some long tasks with the initial document and existing Next.js chunks. The Universe adds zero client-side JavaScript and lives on the project index route.

## Verification

The final Next.js and OpenNext Worker builds passed. TypeScript and formatting checks passed. Wrangler preview passed 28 HTTP endpoint checks, including the ten case studies, staging robots and sitemap, and HTTP 404 for admin and unknown or unpublished routes. A local Worker browser check also verified the directory, category filter and project selection with JavaScript disabled. OpenNext emitted its Windows compatibility warning.

| Check                      | Observed result                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js production build   | Passed. All professional routes and ten case studies are statically generated                                                         |
| ESLint and Vitest          | Passed, including all seven unit tests                                                                                                |
| Playwright                 | 32 passed, including preserved homepage and personal page tests and six new professional checks                                       |
| Keyboard and static access | Category selection and previews worked by keyboard. The unfiltered directory and all ten case studies worked with JavaScript disabled |
| Accessibility              | Automated axe checks passed on the professional pages at 1440 px dark and 390 px light                                                |
| Dependency audit           | Zero reported vulnerabilities                                                                                                         |
| Homepage visual regression | Zero changed pixels versus the Phase 2 full-page references in the final Chromium captures                                            |

## Lighthouse

Lighthouse 13.7.0 used headless Chromium on Windows and standard simulated desktop and mobile presets against the local optimized Next.js server. Each row contains three runs and per-metric medians. The initial batch measured all five routes. Only Recruiter Mode was subsequently changed and remeasured. Its desktop CLS improved from 0.1689 to 0.0005 after switching the recruiter content to system fonts.

| Page                 | Preset  | Performance median | Individual scores | Accessibility | Best practices | SEO |    LCP |    CLS |     TBT |
| -------------------- | ------- | -----------------: | ----------------- | ------------: | -------------: | --: | -----: | -----: | ------: |
| Home                 | Desktop |                 99 | 70, 99, 100       |           100 |            100 |  66 | 0.62 s | 0.0010 |   48 ms |
| Home                 | Mobile  |                 66 | 77, 64, 66        |           100 |            100 |  66 | 2.38 s | 0.0000 | 3307 ms |
| Project index        | Desktop |                 78 | 66, 100, 78       |           100 |            100 |  63 | 0.47 s | 0.0012 |  504 ms |
| Project index        | Mobile  |                 71 | 73, 71, 70        |           100 |            100 |  63 | 1.30 s | 0.0197 | 2311 ms |
| PetBasket case study | Desktop |                100 | 100, 100, 87      |           100 |            100 |  63 | 0.25 s | 0.0005 |    7 ms |
| PetBasket case study | Mobile  |                 73 | 57, 73, 99        |           100 |            100 |  63 | 1.08 s | 0.0000 | 1699 ms |
| Recruiter Mode       | Desktop |                100 | 89, 100, 100      |           100 |            100 |  63 | 0.44 s | 0.0005 |    7 ms |
| Recruiter Mode       | Mobile  |                 99 | 99, 80, 100       |           100 |            100 |  63 | 0.94 s | 0.0000 |  149 ms |
| Journey              | Desktop |                100 | 77, 100, 100      |           100 |            100 |  63 | 0.42 s | 0.0029 |   19 ms |
| Journey              | Mobile  |                 96 | 99, 96, 95        |           100 |            100 |  63 | 0.91 s | 0.0004 |  238 ms |

Median performance missed 90 on Home mobile, both Project index presets and PetBasket mobile. The original final batch benchmark index ranged from 693 to 2332.5. The slowest homepage mobile run logged extended style, layout and unattributed main-thread work. Its eight script requests transferred 154,533 bytes, compared with 154,579 bytes in the comparable baseline trace. The Project Universe trace used the same eight scripts and transfer size. The results demonstrate variability in this environment and leave the cause of the extra blocking unresolved. Staging crawlability was the only failed SEO audit. These are lab measurements. Production latency and field INP remain unmeasured.

[Baseline, mitigation and final run data](../artifacts/phase-4/lighthouse-measurements.json)

## Visual evidence

| View                                     | Capture                                                                                                                                                               |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project Universe with a selected preview | [Desktop](../artifacts/phase-4/universe-desktop.png) · [Mobile](../artifacts/phase-4/universe-mobile.png)                                                             |
| Complete project index                   | [Dark](../artifacts/phase-4/project-index-dark.png) · [Light](../artifacts/phase-4/project-index-light.png)                                                           |
| Case study                               | [PetBasket](../artifacts/phase-4/case-petbasket.png)                                                                                                                  |
| Professional pages                       | [Experience](../artifacts/phase-4/experience.png) · [Skills](../artifacts/phase-4/skills.png) · [Ventures](../artifacts/phase-4/ventures.png)                         |
| Recruiter Mode                           | [Desktop](../artifacts/phase-4/recruiter-desktop.png) · [Mobile](../artifacts/phase-4/recruiter-mobile.png) · [Print media](../artifacts/phase-4/recruiter-print.png) |
| Homepage regression                      | [Desktop](../artifacts/phase-4/home-desktop-regression.png) · [Mobile](../artifacts/phase-4/home-mobile-regression.png)                                               |

Run the optimized site on port 3213 and use `node scripts/phase-4-screenshots.mjs` to reproduce the captures. The print capture uses Chromium print media emulation.

## Files and decisions

- Dedicated professional routes under `src/app/(professional)` replace the generic stubs and preserve the original URLs. The project list and case-study routes were moved outside the public loading boundary.
- `src/features/projects` contains the catalog grouping, Universe, covers and project facts. `src/content/professional.ts` and `src/features/professional` hold reportable evidence and shared presentation.
- `src/styles/professional.css` provides theme-aware layouts, native filter states, covers and recruiter print rules. The homepage and personal page components did not change.
- New professional browser tests, a portfolio-only screenshot script, Phase 4 documentation and evidence complete the verification record. The site dependencies and lockfile did not change.

## Remaining decisions and Phase 5

Evidence remains pending for detailed personal contributions, advanced skills, project repositories, availability, achievements and the résumé. Shifting Wallah’s operational status remains unresolved. LinkedIn blocked automated live verification, and the confirmed profile URL remains in use. Staging indexing remains disabled. The work remained local.

Suggested Phase 5 scope is an owner-reviewed publication workflow for professional credentials, project evidence and approved résumé replacement. The separate approval and evidence records can later support CMS migration. Phase 5 awaits explicit approval.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` and `npm start` for the optimized app, and `npm run worker:build` and `npm run worker:preview` for local Worker verification.
