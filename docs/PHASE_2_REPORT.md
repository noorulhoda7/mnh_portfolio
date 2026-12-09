# Phase 2 execution report

Verified on 8 December 2026 in the Windows workspace using Node.js 24.19.0 and npm 11.17.0.

**Classification: PASS.** The homepage and navigation passed local visual, functional, accessibility, production build and Worker verification. The median desktop and mobile performance scores met the target, with crawlability intentionally disabled.

## Project presentation revision

Verified on 9 December 2026. Selected Work uses the original typographic covers, project palettes and alternating desktop layout. The homepage and project detail routes render without project screenshots or device frames. Screenshot capture automation and its generated media were removed. Confirmed roles, technologies, project descriptions, live links and [public website research](PROJECT_RESEARCH.md) were retained.

Full-page Chromium captures matched the original Phase 2 images pixel for pixel at 1440 px in dark mode and 390 px in light mode. The production build, TypeScript, ESLint, seven unit tests and 21 Playwright tests passed. The new regressions cover desktop alternation, mobile stacking, distinct project colors, live links and project details. Lighthouse and Worker results below refer to the original Phase 2 verification.

## Summary

Phase 2 builds the premium homepage and responsive site navigation on the existing Next.js and OpenNext foundation. The homepage introduces Mohammad Noorul Hoda, presents five verified project entries, and gives recruiters, potential partners and other visitors working destinations.

## Implemented sections

- A typographic hero with local professional portrait, signature statement, identity, primary actions, recruiter information and social profiles.
- Six dimensions of MNH, five selected projects with typographic covers, the Roots to Horizons preview, and a dedicated Vekrion Technology chapter.
- Professional and academic capabilities, Beyond the Work, humanity and purpose, three visitor pathways, and direct contact links.
- Sticky desktop and mobile navigation, grouped additional destinations, theme control, and a simplified footer with contact and privacy links.

[Homepage design](HOMEPAGE_DESIGN.md) records the component, typography, responsive and motion decisions. [Media asset requirements](MEDIA_ASSET_REQUIREMENTS.md) records the original filenames, optimized variants and media still to be supplied.

## Files

| Change                         | Paths                                                                                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| New homepage and brand modules | `src/features/home/{content,media,portrait,sections}`, `src/components/brand/mark.tsx`, `src/styles/{home,shell}.css`              |
| Updated routes and shell       | Homepage, public section route, navigation, footer, route and owner fixtures, favicon, global styles                               |
| Responsive media               | Seven optimized WebP variants in `public/images/personal/optimized/`                                                               |
| Configuration                  | Build-time portrait availability in `next.config.ts`, Wrangler artifact exclusions for lint and formatting, Vitest path resolution |
| Verification                   | Updated Phase 1 browser locators, new homepage browser checks and portrait component tests, screenshot script under `scripts/`     |
| Documentation and output       | README, design and content docs, three new Phase 2 docs, screenshots and Lighthouse reports under `artifacts/phase-2/`             |

The supplied portrait PNGs were preserved. No site dependencies or lockfile changes were needed. Lighthouse was installed into an isolated temporary tool directory.

## Baseline

Before changes, the production build, strict TypeScript, Prettier, five unit tests, six Playwright tests, Prisma validation and dependency audit passed. ESLint failed because a prior local Worker preview left generated files in `.wrangler/`. The Phase 2 lint configuration excludes that generated directory.

## Verification

| Check                                   | Observed result                                                                                                                                                                                                             |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js production build and TypeScript | Passed, with a statically rendered homepage                                                                                                                                                                                 |
| ESLint and Prettier                     | Passed                                                                                                                                                                                                                      |
| Vitest                                  | Seven tests passed, including the portrait fallback and responsive source markup                                                                                                                                            |
| Playwright                              | Eighteen tests passed against a production build, including both theme accessibility checks, seven screen widths and the no-JavaScript homepage                                                                             |
| Admin and staging policy                | Admin paths returned HTTP 404 with the noindex and framing headers. Robots exclusions and homepage noindex passed                                                                                                           |
| Dependency audit                        | Zero reported vulnerabilities                                                                                                                                                                                               |
| OpenNext Worker build                   | Passed on Windows and generated `.open-next/worker.js`. OpenNext emitted its Windows compatibility warning                                                                                                                  |
| Local Worker smoke                      | Nine endpoint checks passed on port 3214, including public pages, the responsive WebP, admin denial, journal 404 and robots policy. The homepage, mobile disclosure and section anchor also worked with JavaScript disabled |

The initial browser run caught a test focusing a non-interactive child of the redesigned mobile summary. The test now focuses the native summary and retains the keyboard, Escape and navigation assertions. The first Worker browser pass with JavaScript disabled surfaced a loading fallback. Moving the homepage outside that streaming boundary made the initial HTML directly usable.

## Lighthouse

Lighthouse 13.7.0 ran on the optimized Next.js server at `http://127.0.0.1:3213/` using Chromium 159.0.8154.6 headless on Windows 11 build 26300 with an Intel Core i5-1235U. The desktop preset and default mobile preset both used simulated throttling. Three sequential runs per preset were captured on the final build. The reported result is the median run sorted by performance score, then by capture order.

| Preset  | Performance | Accessibility | Best practices | SEO |    LCP |   CLS |    TBT |
| ------- | ----------: | ------------: | -------------: | --: | -----: | ----: | -----: |
| Desktop |         100 |           100 |            100 |  66 | 0.39 s | 0.002 |  14 ms |
| Mobile  |          98 |           100 |            100 |  66 | 2.26 s | 0.017 | 113 ms |

Desktop performance scores were 100, 100 and 100. Mobile scores were 98, 98 and 84. The slower mobile run recorded 575 ms of total blocking time. These are local lab measurements with run-to-run variation. Field INP and production latency remain unmeasured.

The initial mobile audit scored 65. The revised build removed background route prefetch on the homepage and shared shell, used native anchors for the in-page actions, and reduced the portrait request from the 106 KB variant to approximately 68 KB at the audited mobile viewport. No prefetch RSC requests appeared in the representative desktop or mobile trace.

The only scored SEO audit failure was crawlability. The staging homepage intentionally declares noindex and the robots configuration excludes indexing. The standard lab setup follows [Lighthouse’s simulated throttling presets](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md).

Reports are in [artifacts/phase-2](../artifacts/phase-2), including the representative [desktop JSON](../artifacts/phase-2/lighthouse-desktop.json) and [mobile JSON](../artifacts/phase-2/lighthouse-mobile.json).

## Screenshots

| Requested view         | Capture                                                     |
| ---------------------- | ----------------------------------------------------------- |
| Desktop dark, 1440 px  | [desktop-dark.png](../artifacts/phase-2/desktop-dark.png)   |
| Desktop light, 1440 px | [desktop-light.png](../artifacts/phase-2/desktop-light.png) |
| Mobile dark, 390 px    | [mobile-dark.png](../artifacts/phase-2/mobile-dark.png)     |
| Mobile light, 390 px   | [mobile-light.png](../artifacts/phase-2/mobile-light.png)   |
| Tablet light, 768 px   | [tablet-light.png](../artifacts/phase-2/tablet-light.png)   |
| Full desktop, 1440 px  | [desktop-full.png](../artifacts/phase-2/desktop-full.png)   |
| Full mobile, 390 px    | [mobile-full.png](../artifacts/phase-2/mobile-full.png)     |

The screenshots use Chromium and a local production build. Visual review covered all seven captures, including the alternating project layout and the placement of mobile actions before the portrait. The final capture follows adjustments to the portrait crop, grid contrast and project labels. To reproduce the set, start the built app on port 3213 and run `node scripts/phase-2-screenshots.mjs`.

## Remaining decisions and Phase 3

Confirm approved travel imagery and any permissions for group photographs. Approve a public résumé and any additional career details before they are used publicly. Confirm the canonical domain and indexing policy in a later release. Gallery, journaling and full recruiter features remain visibly planned. No deployment, production migration or GitHub push was performed.

Proposed Phase 3 scope is the detailed Roots to Horizons journey, based on owner-reviewed milestones and approved photographs. Any immersive timeline should preserve the static, keyboard-accessible reading path. Phase 3 awaits explicit approval.

## Local startup

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` and `npm start` for a local optimized build.
