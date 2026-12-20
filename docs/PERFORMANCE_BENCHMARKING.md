# Phase 4B benchmark procedure

Run the benchmark on a quiet host with a local optimized build. Record the power mode, power source, operating system, CPU, available memory, tool versions and the build revision. Check for existing development or preview servers before starting. Leave unrelated processes and system settings as they are. Avoid builds, test suites and other browser sessions while the benchmark runs.

```powershell
$env:NEXT_TELEMETRY_DISABLED = '1'
$env:SITE_INDEXING = 'false'
npm run build
npm start -- --hostname 127.0.0.1 --port 3213
```

In another terminal, install the pinned diagnostic tool outside the repository. Set `CHROME_PATH` to the Chromium executable on the benchmark host. On Windows with the Phase 4B Playwright installation, the following commands reproduce the setup.

```powershell
$tools = Join-Path $env:TEMP 'mnh-phase2-tools'
npm install --prefix $tools --no-audit --no-fund lighthouse@13.7.0
$env:MNH_LIGHTHOUSE_ROOT = Join-Path $tools 'node_modules/lighthouse'
$env:CHROME_PATH = Join-Path $env:LOCALAPPDATA 'ms-playwright/chromium-1255/chrome-win64/chrome.exe'
node scripts/phase-4b-benchmark.mjs --runs 5 --output artifacts/phase-4b/controlled
node scripts/phase-4b-benchmark.mjs --cache-probe --output artifacts/phase-4b/controlled
```

Use a fresh output directory for independent reruns. The production server uses loopback, so these results capture browser work and Lighthouse's modeled network conditions. They do not measure deployed Worker latency or field Core Web Vitals.

The runner launches one fresh headless Chromium process with extensions and background networking disabled. Every scored navigation uses a fresh isolated browser context, Lighthouse's standard desktop or mobile preset with simulated throttling, and a 750 ms recovery interval. Starting positions rotate between rounds. The warm-cache probe uses a second navigation in the same browser context at 390 px. It records browser resource timing without Lighthouse throttling or scoring. A fresh context removes prior page storage and resource-cache state while process-level and OS caches can persist.

The measurement index records individual scores, timings, Lighthouse benchmark index, transferred content by resource type, JavaScript URLs and sizes, long tasks, and main-thread groups. Full Lighthouse reports are gzip-compressed. The fastest and slowest raw traces by TBT are saved for Home, Projects and PetBasket on each preset. The runner records browser or audit failures separately and returns a nonzero exit code when any audit is invalid. Keep valid results including low scores. If a case needs replacement trials, retain the original output and record the reason and commands for the replacement batch.

For the visual check, keep the same production server running and use the existing capture scripts. The captures show the local portfolio.

```powershell
$env:MNH_SCREENSHOT_DIR = 'artifacts/phase-4b'
node scripts/phase-3-screenshots.mjs
node scripts/phase-4-screenshots.mjs
```

To reproduce the optional Workerd cache comparison, stop the Next.js preview, build with `npm run worker:build`, and start `npm run worker:preview -- --ip 127.0.0.1 --port 3214`. Use the same Chromium and Lighthouse tool paths and run the following command after Wrangler reports readiness.

```powershell
node scripts/phase-4b-benchmark.mjs --cache-probe --origin http://127.0.0.1:3214 --output artifacts/phase-4b/worker
```

## Phase 5 published content

Use the same tools and a seeded disposable PostgreSQL database. Build with `CMS_PUBLISHED_CONTENT=true` and start an optimized loopback preview with `DATABASE_URL` and `CMS_LOCAL_ADMIN_ORIGIN`. Provision a disposable owner and supply its email and password in the benchmark process environment. The runner signs in once to measure the protected dashboard and keeps the login-page measurements unauthenticated.

```powershell
node scripts/phase-4b-benchmark.mjs --admin --runs 5 --origin http://127.0.0.1:3215 --output artifacts/phase-5/lighthouse
node scripts/phase-4b-benchmark.mjs --cache-probe --origin http://127.0.0.1:3215 --output artifacts/phase-5/lighthouse
```
