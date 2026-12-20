# Phase 4B performance investigation

## What the traces establish

The mobile pilot reproduced the homepage slowdown on a single optimized build. Home scored 67 with 3,604 ms TBT. Projects scored 98 with 145 ms TBT, and PetBasket scored 99 with 129 ms TBT. All three transferred the same eight scripts, totaling 154,533 bytes each. Phase 4's fast pre-feature home trace transferred 154,579 bytes. The difference was 46 bytes across those builds.

The slow pilot home report attributed 3,314 ms to style and layout, 1,827 ms to other main-thread work, 1,441 ms to script evaluation, and 174 ms to rendering. Script parsing and compilation accounted for 101 ms, and garbage collection for 24 ms. Lighthouse marked large tasks associated with the document, the framework chunk, and unattributed work. An attribution to a framework chunk can include shared startup or hydration work. It cannot identify a specific React component by itself.

The raw Chrome trace also reveals substantial elapsed time during which the renderer main thread was off CPU. The following values use the longest observed `Layout` event on the renderer main thread for each pilot route. The two duration columns are from Chrome trace `dur` and `tdur` respectively and differ from the modeled Lighthouse durations.

| Route     | Layout wall time | Layout thread CPU | Dirty layout objects |
| --------- | ---------------: | ----------------: | -------------------: |
| Home      |           683 ms |            200 ms |                  677 |
| Projects  |           211 ms |             73 ms |                  369 |
| PetBasket |            54 ms |             47 ms |                  211 |

The home renderer task containing that layout event lasted 718 ms on the clock and used about 222 ms of thread CPU. The home layout therefore involved measurable browser computation and a larger interval spent off CPU. The trace is consistent with scheduling or waits amplifying existing page work. It cannot distinguish Windows scheduling contention, renderer synchronization or another off-thread wait. No stack in the longest layout event identifies an application caller. Benchmark index alone does not capture these per-navigation conditions. The pilot home benchmark index was 2,392, while the fast Projects run recorded 2,281.5.

The pilot establishes blocking as the reason for the low Lighthouse score and shows the contribution of layout, script evaluation and off-CPU time. The exact trigger of the intermittent slowdown remains unconfirmed. The trace does not establish repeated React renders, font decoding, animation initialization, garbage collection, or a specific new dependency as the driver. [Pilot results and traces](../artifacts/phase-4b/pilot)

The controlled batch provides a same-build comparison. In the second controlled mobile Home trial, the longest layout event covered the same 677 dirty objects but took 119 ms elapsed and 103 ms on CPU. Its enclosing main-thread task took 154 ms elapsed and 135 ms on CPU. The pilot's equivalent layout took 683 ms elapsed and 200 ms on CPU. Both elapsed delay and thread CPU work increased in the pilot. The sampled object count cannot explain that timing difference on its own. [Controlled results and traces](../artifacts/phase-4b/controlled)

## Code and bundle review

- Navigation and theme switching are shared client boundaries. Navigation disables link prefetch, and the mobile menu builds on native disclosure. The inline theme initializer reads the saved or system preference before rendering. Journey's chapter tracking is route-specific.
- The Project Universe uses server-rendered markup, native radios and disclosures, and CSS selectors for filtering and visibility. The browser still performs layout and paint for the displayed controls and content. The pilot captured 369 dirty layout objects in its largest layout event, with significantly less blocking than Home despite identical script transfer.
- The production output contained no matched Motion import in its emitted static JavaScript. Large minified Next.js chunks are shared framework output. The measurement index lists script URLs and raw and transferred sizes for each route. Treat raw chunk sizes as disk or decoded bytes and use transferred bytes for the network comparison.
- Shared variable fonts load from local Latin WOFF2 files with `font-display: swap`. Images are already served from responsive optimized assets. Recruiter Mode retains its scoped system-font typography and its Phase 4 layout stability fix.
- The inspected production build emitted four CSS chunks totaling 44,962 bytes on disk across routes. That total includes route-specific stylesheets. The per-route `Stylesheet` measurements show which bytes were transferred. Home's portrait entrance and link hover effects use transforms and respect the reduced-motion preference. The reviewed styles did not show a large animated blur or a recurring animation that changes page geometry. Coverage and interaction-specific CSS costs were not separately quantified.

The archived Phase 3 and Phase 4 reports provide a historical comparison. The Git history available here lacks an isolated Phase 3 app snapshot that can be rebuilt under the same controlled conditions. Historical aggregate scores therefore describe prior observations. They cannot establish a code-level change between identical environments. [Phase 3 report](PHASE_3_REPORT.md) · [Phase 4 report](PHASE_4_REPORT.md)
