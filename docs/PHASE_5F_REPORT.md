# MNH — Beyond Conventional | Phase 5F

**Classification — PARTIAL PASS.** The first local matrix met the mobile homepage target and missed the mobile Recruiter target by one point. The focused Recruiter retest met the target. Hosted resources and OAuth callback verification require explicit owner authorization.

## Checkpoint A

Profile can select separately approved professional and casual portraits. The current selection, crop coordinates and attached certificate documents are part of a content revision. Saving a draft leaves live selections intact. Only assets attached to the current published revision can be downloaded anonymously. Protected previews use the existing owner session. A revision relationship prevents deletion while any current or historical revision references the asset. Published achievements appear on Experience and Recruiter, with category, issuer, date, description and verification link. The form clears certificate review confirmation when the selected document changes. [CMS inventory](CMS_COMPLETION_INVENTORY.md) · [Media privacy](MEDIA_PRIVACY_VERIFICATION.md)

The public shell and homepage read published settings, including footer, name, title and description. Recruiter displays availability when the owner publishes it. The offline fixture build remains available and independently verified. Existing static portrait variants remain the initial approved assets. The local replacement pipeline currently serves one validated PNG master using the original responsive frame.

## Checkpoint B

The local published repository now uses a single ownership-checked JOIN for projects and a single JOIN for editorial sections. This eliminates the separate nested Prisma selection query on each collection. A render can share those reads via React request cache. Published data and file delivery bypass cross-request caches so the next request observes withdrawal. Private endpoints remain no-store. The app retains no stale public snapshot in published mode.

The first matrix contains 60 valid runs, with five desktop and five mobile runs per route. Chromium and Lighthouse reused the Phase 4B procedure. Accessibility and best practices medians were 100. The table lists all individual mobile scores. [Benchmark results](../artifacts/phase-5f/lighthouse/measurements.json)

| Route     | Desktop median | Mobile scores      | Mobile median | Mobile LCP | Mobile CLS | Mobile TBT |
| --------- | -------------: | ------------------ | ------------: | ---------: | ---------: | ---------: |
| Home      |            100 | 95, 87, 98, 98, 90 |            95 |     2.04 s |     0.0171 |     223 ms |
| Projects  |            100 | 99, 81, 88, 99, 99 |            99 |     0.76 s |     0.0203 |     121 ms |
| PetBasket |            100 | 95, 82, 87, 99, 99 |            95 |     0.76 s |     0.0001 |     273 ms |
| Recruiter |            100 | 85, 85, 89, 97, 99 |            89 |     0.76 s |     0.0001 |     438 ms |
| Journey   |            100 | 84, 86, 91, 96, 97 |            91 |     0.76 s |     0.0004 |     376 ms |
| About     |            100 | 89, 87, 99, 97, 98 |            97 |     2.11 s |     0.0002 |     152 ms |

The homepage improved from 89 in Phase 5 to 95. Recruiter’s three slower runs reported host benchmark indices between 1,079 and 1,245.5. Its two faster runs reported 2,414 and 2,329.5. Layout shift and LCP remained within target. The correlation points to host variability as a factor, and does not isolate the database or a client-side cause.

The focused mobile Recruiter retest retained all five valid scores of 63, 94, 95, 99 and 99. The median was 95. The 63-point run recorded a host benchmark index of 153 and around 4,469 ms of blocking time. The last two scored 99 with roughly 109 and 113 ms of blocking time. This retest is reported separately from the original six-route matrix. [Recruiter retest](../artifacts/phase-5f/recruiter-retest/measurements.json)

The separate Next.js cache probe recorded 14 zero-transfer subresources for each warm navigation on Home, Projects and PetBasket. The HTML still transferred fresh on each request and ranged from 6,953 to 13,456 bytes. Home’s observed load duration was 385 ms cold and 327 ms warm. These are one-run loopback samples. Hosted latency, live Worker CPU and field performance remain unverified. [Cache probe](../artifacts/phase-5f/lighthouse/cache-probe.json)

Vitest passed 14 tests, including the existing portrait fallback and responsive image tests and two new certificate policy tests. Prisma validation, all three migrations, the idempotent import, ESLint, Prettier and the dependency audit passed. The OpenNext build passed with the existing Windows and WASM trace warnings. The local Workerd editorial-media test verified denial before publication, protected delivery, rendering after publication and denial after withdrawal.

Both Next.js production modes passed. Thirty Playwright tests passed in the initial offline run. Two professional accessibility tests timed out while other local verification was running. Both passed on a serial retry. The local Workerd build passed 28 HTTP checks and the authenticated browser suite after the test waited for login page hydration. The final synchronous portrait renderer and editor adjustments passed the subsequent Next.js builds. The Workerd captures at 1440 px dark and 390 px light differed by one pixel each, within the established 20-pixel tolerance. Project Universe and the original typographic covers were retained. [Desktop homepage](../artifacts/phase-5f/home-desktop-regression.png) · [Mobile homepage](../artifacts/phase-5f/home-mobile-regression.png) · [PetBasket case study](../artifacts/phase-5f/case-petbasket.png) · [Project Universe](../artifacts/phase-5f/universe-mobile.png)

## Checkpoint C

The setup guide documents dedicated Neon staging, pooled runtime and direct migration connections, backup and recovery, the proposed Google owner allowlist and provider-managed two-step verification, and media privacy and free-tier constraints. The app keeps its loopback authentication. A Google callback and actual hosted account policy are pending. No remote resources were created or changed. [Hosted staging setup](HOSTED_STAGING_SETUP.md)
