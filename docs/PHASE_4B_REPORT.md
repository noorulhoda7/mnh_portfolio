# MNH — Beyond Conventional | Phase 4B

Verification date 10 December 2026, India Standard Time.

**Classification — PASS.** All required medians and functional and visual checks passed in the controlled environment.

## Executive summary

Phase 4B investigated the intermittent Lighthouse blocking observed in Phase 4. The same optimized build reproduced a slow mobile homepage pilot while Projects and PetBasket ran quickly. Script transfers were identical across all three pilot routes. The slow trace combined real rendering and script work with significant time that elapsed while the renderer thread was off CPU. The precise source of the intermittent delay remains unresolved. The evidence did not support changing the production app to address it.

## Benchmark environment

| Item              | Observed configuration                                                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host              | Windows 11 Home Single Language, build 26300                                                                                                                          |
| CPU and memory    | Intel Core i5-1235U, 10 cores and 12 logical processors, 11.68 GiB RAM                                                                                                |
| Power             | Windows Balanced power plan. A battery query during the controlled batch reported AC present, with 12% charge                                                         |
| Toolchain         | Node.js 24.19.0, npm 11.17.0, Next.js 16.5.1, Chromium 159.0.8154.6, Lighthouse 13.7.0                                                                                |
| Preview           | Optimized Next.js build `7DuP4yPyK5jM0V2JkgLYY` on loopback port 3213                                                                                                 |
| Browser isolation | Sequential headless Chromium runs, fresh browser context per scored navigation, default simulated mobile and desktop throttling, rotated start order, 750 ms recovery |

Phase 4B ran the audits against the current app and compared the results with the archived Phase 3 and Phase 4 measurements. The available Git history does not include a separate, rebuildable Phase 3 snapshot. The historical comparisons therefore combine differences in test conditions and observed app performance. [Reproduction procedure](PERFORMANCE_BENCHMARKING.md) · [Root-cause evidence](PERFORMANCE_ROOT_CAUSE.md)

## Performance results

The final matrix contains 60 valid Lighthouse 13.7.0 runs and zero invalid or excluded runs. Every performance median met the 95 stretch target. Accessibility and best practices scored 100 on every run. Median LCP stayed between 0.25 and 2.26 s, CLS at or below 0.0203, and TBT at or below 130 ms. The environment benchmark index ranged from 1,942 to 2,610.5 and available memory from 2,002 to 2,963 MiB at trial starts. The separate mobile pilot is retained in full, including Home at 67 with 3,604 ms TBT. It was a one-trial diagnostic batch and was never part of the five-round acceptance matrix. The lowest final score was 98. The largest final TBT was 146 ms in Recruiter mobile trial 2, which scored 99.

| Route     | Preset  | Individual scores       | Median | Min–max | LCP (s) |    CLS | TBT (ms) | FCP (s) | Speed Index (s) | Script exec. (ms) | Main thread (ms) |
| --------- | ------- | ----------------------- | -----: | ------: | ------: | -----: | -------: | ------: | --------------: | ----------------: | ---------------: |
| Home      | Desktop | 100, 100, 100, 100, 100 |    100 | 100–100 |    0.41 | 0.0018 |        1 |    0.25 |            0.33 |                87 |              374 |
| Home      | Mobile  | 98, 98, 98, 98, 98      |     98 |   98–98 |    2.18 | 0.0170 |       85 |    0.91 |            1.00 |               328 |             1332 |
| Projects  | Desktop | 100, 100, 100, 100, 100 |    100 | 100–100 |    0.25 | 0.0012 |        0 |    0.25 |            0.26 |                79 |              243 |
| Projects  | Mobile  | 99, 99, 99, 99, 99      |     99 |   99–99 |    0.91 | 0.0203 |      125 |    0.91 |            0.91 |               302 |              948 |
| PetBasket | Desktop | 100, 100, 100, 100, 100 |    100 | 100–100 |    0.25 | 0.0005 |        0 |    0.25 |            0.25 |                72 |              220 |
| PetBasket | Mobile  | 99, 99, 99, 99, 99      |     99 |   99–99 |    0.91 | 0.0001 |      130 |    0.91 |            0.91 |               295 |              902 |
| Recruiter | Desktop | 100, 100, 100, 100, 100 |    100 | 100–100 |    0.25 | 0.0005 |        0 |    0.25 |            0.25 |                79 |              261 |
| Recruiter | Mobile  | 99, 99, 99, 99, 99      |     99 |   99–99 |    0.91 | 0.0001 |      112 |    0.91 |            0.91 |               288 |              893 |
| Journey   | Desktop | 100, 100, 100, 100, 100 |    100 | 100–100 |    0.25 | 0.0035 |        0 |    0.25 |            0.25 |                80 |              244 |
| Journey   | Mobile  | 99, 99, 99, 99, 99      |     99 |   99–99 |    0.91 | 0.0004 |      121 |    0.91 |            0.91 |               283 |              937 |
| About     | Desktop | 100, 100, 100, 100, 100 |    100 | 100–100 |    0.41 | 0.0034 |        0 |    0.25 |            0.28 |                77 |              259 |
| About     | Mobile  | 99, 99, 99, 99, 98      |     99 |   98–99 |    2.26 | 0.0002 |       62 |    0.91 |            0.91 |               298 |              895 |

The timing columns are independent medians. Per-run timings and long-task timings, resource transfers and Chrome environment data are in the index and compressed reports. [Final 60-run measurement index](../artifacts/phase-4b/controlled/measurements.json) · [Mobile pilot](../artifacts/phase-4b/pilot/measurements.json)

| Route     | Phase 3 desktop / mobile | Phase 4 desktop / mobile | Phase 4B desktop / mobile | Phase 3 / 4 / 4B mobile TBT (ms) |
| --------- | -----------------------: | -----------------------: | ------------------------: | -------------------------------: |
| Home      |              99.5 / 90.5 |                  99 / 66 |                  100 / 98 |                  358 / 3307 / 85 |
| Projects  |                        — |                  78 / 71 |                  100 / 99 |                   — / 2311 / 125 |
| PetBasket |                        — |                 100 / 73 |                  100 / 99 |                   — / 1699 / 130 |
| Recruiter |                        — |                 100 / 99 |                  100 / 99 |                    — / 149 / 112 |
| Journey   |                 100 / 91 |                 100 / 96 |                  100 / 99 |                383.5 / 238 / 121 |
| About     |                 100 / 95 |                        — |                  100 / 99 |                     213 / — / 62 |

The dashes indicate routes omitted from the historical final Lighthouse matrices. No app change between the pilot and the final matrix explains the improvement. [Phase 3 measurements](../artifacts/phase-3/lighthouse-measurements.json) · [Phase 4 measurements](../artifacts/phase-4/lighthouse-measurements.json)

The separate, unthrottled Next.js cold/warm probe recorded subresource transfer dropping from 410,564 to 861 bytes on Home and from 311,285 to 561 bytes on both Projects and PetBasket. Each warm navigation logged 14 zero-transfer resource entries. Single observations of navigation time are sensitive to local variation. [Next.js cache probe](../artifacts/phase-4b/controlled/cache-probe.json)

## Bundle and resource comparison

The initial cold mobile navigation on each route recorded the following transfers. Transfer bytes include response overhead as reported by Lighthouse. Journey loaded one extra script totaling 1,324 transferred bytes. The other five routes requested the same eight script chunks. The two largest shared chunks accounted for 121,130 transferred bytes, or about 78% of the eight-script total. The Phase 4 home baseline transferred 154,579 script bytes, and the slow Phase 4 home run transferred 154,533, matching Phase 4B.

| Route | Requests | HTML bytes | JS requests | JS bytes | CSS bytes | Font bytes | Image bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 17 | 13,019 | 8 | 154,533 | 9,342 | 151,644 | 68,908 |
| Projects | 16 | 8,961 | 8 | 154,533 | 9,341 | 151,644 | 0 |
| PetBasket | 16 | 6,491 | 8 | 154,533 | 9,341 | 151,644 | 0 |
| Recruiter | 16 | 7,195 | 8 | 154,533 | 9,341 | 151,644 | 0 |
| Journey | 17 | 7,680 | 9 | 155,857 | 8,480 | 151,644 | 0 |
| About | 17 | 8,024 | 8 | 154,533 | 8,480 | 151,644 | 68,908 |

## Changes and optimization decisions

- Added the local Lighthouse runner and retained cold and warm measurements, per-run Lighthouse reports and representative Chrome traces under `artifacts/phase-4b/`.
- Added an output-directory option to the Phase 3 and Phase 4 screenshot scripts so the new checks preserve their earlier captures. The existing visual checks use the approved Phase 2 homepage references.
- Added this report, the benchmarking guide and the root-cause report. Updated `.prettierignore` for generated measurement indexes.
- Kept the application source and dependencies at the Phase 4 state after examining route bundles, typography, rendering and shared client boundaries. This includes the approved homepage, typographic project presentation, local font assets, native Project Universe controls and Recruiter Mode typography.

## Visual regression

Both screenshot scripts verified pixel-identical approved Phase 2 homepages. The 1440 px dark comparison found zero changed pixels out of 12,052,800. The 390 px light comparison found zero out of 3,799,380. Fresh desktop and mobile captures cover the personal pages, typographic covers, Project Universe with a selected venture, and Recruiter Mode including print. I reviewed representative captures across the themes and routes. The capture directory contains 24 portfolio screenshots. [Desktop homepage](../artifacts/phase-4b/home-desktop-regression.png) · [Mobile homepage](../artifacts/phase-4b/home-mobile-regression.png) · [Desktop Project Universe](../artifacts/phase-4b/universe-desktop.png) · [Mobile Project Universe](../artifacts/phase-4b/universe-mobile.png) · [Mobile Recruiter](../artifacts/phase-4b/recruiter-mobile.png)

## Regression and Worker verification

| Check                                            | Verified result                                                                                                                                                                         |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js production build                         | Passed. 33 static pages generated, including all ten case studies                                                                                                                       |
| TypeScript, ESLint, Prettier, `git diff --check` | Passed                                                                                                                                                                                  |
| Vitest                                           | 7 passed                                                                                                                                                                                |
| Playwright                                       | 32 passed, covering themes, navigation, responsive layouts, personal and professional routes, project presentation, keyboard and no-JavaScript flows                                    |
| Accessibility                                    | Axe passed in dark and light browser tests across Home, personal and professional routes. Lighthouse accessibility and best practices scored 100 throughout                             |
| Dependency audit                                 | `npm audit --audit-level=moderate` reported zero vulnerabilities                                                                                                                        |
| OpenNext production build                        | Passed with the existing Windows compatibility warning                                                                                                                                  |
| Local Workerd HTTP checks                        | 28 passed, including ten case studies, portrait asset, blocked indexing, and 404 responses for admin, unknown and unpublished routes                                                    |
| Local Workerd browser checks                     | Passed desktop Home, Recruiter and Journey navigation. At 390 px without JavaScript, verified the ten-entry directory, category selection, native disclosure and navigation to JanVritt |

The unthrottled local Workerd cache probe transferred 410,285 cold and 5,061 warm subresource bytes on Home. Projects and PetBasket each transferred 311,006 cold and 4,761 warm. The respective Next.js values were 410,564 and 861 for Home and 311,285 and 561 for the two project pages. These are single browser observations of local server behavior. [Workerd cache probe](../artifacts/phase-4b/worker/cache-probe.json)

## Limits and follow-through

The verified app is ready for Phase 5 review. Keep the controlled benchmark as the baseline. If multiple low runs return, repeat this matrix on a quiet, plugged-in host and collect a system scheduler trace alongside Chrome's renderer trace. That would test process contention directly and help isolate a recurring application hotspot if one exists. Hosted latency, production Core Web Vitals and field INP remain unmeasured. Phase 5 awaits explicit owner approval.
