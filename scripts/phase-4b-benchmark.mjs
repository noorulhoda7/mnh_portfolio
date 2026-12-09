import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { freemem, totalmem } from "node:os";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { setTimeout as delay } from "node:timers/promises";

const { values } = parseArgs({
  options: {
    origin: { type: "string", default: "http://127.0.0.1:3213" },
    output: { type: "string", default: "artifacts/phase-4b/controlled" },
    runs: { type: "string", default: "5" },
    pilot: { type: "boolean", default: false },
    "cache-probe": { type: "boolean", default: false },
  },
});
const origin = new URL(values.origin);
if (!["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname)) {
  throw new Error("Use a loopback preview");
}
const repetitions = Number(values.runs);
if (!Number.isInteger(repetitions) || repetitions < 1) throw new Error("Invalid run count");
if (!process.env.MNH_LIGHTHOUSE_ROOT || !process.env.CHROME_PATH) {
  throw new Error("Set MNH_LIGHTHOUSE_ROOT and CHROME_PATH");
}

const root = resolve(process.env.MNH_LIGHTHOUSE_ROOT);
const require = createRequire(resolve(root, "package.json"));
const { default: lighthouse } = await import(pathToFileURL(resolve(root, "core/index.js")).href);
const { default: desktopConfig } = await import(pathToFileURL(resolve(root, "core/config/desktop-config.js")).href);
const puppeteer = require("puppeteer-core");
const output = resolve(values.output);
const urls = {
  home: "/",
  projects: "/projects",
  petbasket: "/projects/petbasket",
  recruiter: "/recruiter",
  journey: "/journey",
  about: "/about",
};
const affected = new Set(["home", "projects", "petbasket"]);
const cases = Object.keys(urls).flatMap((name) =>
  (values.pilot ? affected.has(name) ? ["mobile"] : [] : ["desktop", "mobile"]).map(
    (preset) => ({ name, preset }),
  ),
);
const report = {
  origin: origin.href,
  node: process.version,
  startedAt: new Date().toISOString(),
  config: { repetitions, cleanContextPerRun: true, throttling: "simulate", recoveryMs: 750 },
  runs: [],
  invalid: [],
  traceSamples: {},
};
const metrics = {
  lcp: "largest-contentful-paint",
  cls: "cumulative-layout-shift",
  tbt: "total-blocking-time",
  fcp: "first-contentful-paint",
  speedIndex: "speed-index",
  scriptExecution: "bootup-time",
  mainThread: "mainthread-work-breakdown",
};

await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: ["--disable-extensions", "--disable-background-networking", "--no-first-run"],
});
report.browser = await browser.version();

function writeJson(name, value) {
  return writeFile(resolve(output, name), JSON.stringify(value, null, 2) + "\n");
}

function gzipJson(name, value) {
  return writeFile(resolve(output, name), gzipSync(JSON.stringify(value)));
}

async function runAudit(name, preset, trial) {
  const context = await browser.createBrowserContext();
  const key = name + "-" + preset + "-" + trial;
  try {
    const page = await context.newPage();
    const startedAt = new Date().toISOString();
    const freeMemory = freemem();
    const result = await lighthouse(
      new URL(urls[name], origin).href,
      { logLevel: "error", output: "json", throttlingMethod: "simulate" },
      preset === "desktop" ? desktopConfig : undefined,
      page,
    );
    const lhr = result?.lhr;
    if (!lhr || lhr.runtimeError || lhr.finalDisplayedUrl !== new URL(urls[name], origin).href) {
      if (lhr) await gzipJson(key + ".invalid.json.gz", lhr);
      throw new Error(lhr?.runtimeError?.message ?? "Unexpected audit result URL");
    }
    const audits = lhr.audits;
    const requests = audits["network-requests"].details.items;
    const transfer = Object.fromEntries(
      ["Document", "Script", "Stylesheet", "Font", "Image"].map((type) => {
        const entries = requests.filter((request) => request.resourceType === type);
        return [type, {
          count: entries.length,
          bytes: entries.reduce((sum, request) => sum + request.transferSize, 0),
        }];
      }),
    );
    const run = {
      key, name, preset, trial, startedAt, freeMemory, totalMemory: totalmem(),
      lighthouse: lhr.lighthouseVersion, benchmarkIndex: lhr.environment.benchmarkIndex,
      scores: Object.fromEntries(Object.entries(lhr.categories).map(([id, category]) => [id, Math.round(category.score * 100)])),
      metrics: Object.fromEntries(Object.entries(metrics).map(([name, id]) => [name, audits[id]?.numericValue ?? null])),
      mainThread: audits["mainthread-work-breakdown"].details.items,
      scriptBreakdown: audits["bootup-time"].details?.items ?? [],
      longTasks: audits["long-tasks"].details?.items ?? [],
      transfer, requestCount: requests.length,
      scripts: requests.filter((request) => request.resourceType === "Script").map(({ url, transferSize, resourceSize }) => ({ url, transferSize, resourceSize })),
      warnings: lhr.runWarnings,
    };
    await gzipJson(key + ".lhr.json.gz", lhr);
    if (affected.has(name) && result.artifacts.Trace) {
      for (const extreme of ["fast", "slow"]) {
        const sample = name + "-" + preset + "-" + extreme;
        const previous = report.traceSamples[sample];
        if (!previous || (extreme === "fast" ? run.metrics.tbt < previous.tbt : run.metrics.tbt > previous.tbt)) {
          await gzipJson(sample + ".trace.json.gz", result.artifacts.Trace);
          report.traceSamples[sample] = { key, tbt: run.metrics.tbt };
        }
      }
    }
    report.runs.push(run);
    console.log(key, run.scores.performance, Math.round(run.metrics.tbt) + " ms TBT", "host", run.benchmarkIndex);
  } catch (error) {
    report.invalid.push({ key, error: String(error), time: new Date().toISOString() });
    console.error(key, error);
  } finally {
    await context.close();
    await writeJson("measurements.json", report);
  }
}

async function cacheProbe() {
  const probes = [];
  for (const name of affected) {
    const context = await browser.createBrowserContext();
    try {
      for (const cache of ["cold", "warm"]) {
        const page = await context.newPage();
        await page.setViewport({ width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 });
        await page.goto(new URL(urls[name], origin).href, { waitUntil: "networkidle0" });
        const result = await page.evaluate(() => {
          const navigation = performance.getEntriesByType("navigation")[0];
          const resources = performance.getEntriesByType("resource");
          return {
            duration: navigation.duration,
            documentTransfer: navigation.transferSize,
            requests: resources.length,
            resourceTransfer: resources.reduce((sum, entry) => sum + entry.transferSize, 0),
            zeroTransferCount: resources.filter((entry) => entry.transferSize === 0).length,
          };
        });
        probes.push({ name, cache, ...result });
        await page.close();
      }
    } finally {
      await context.close();
    }
  }
  await writeJson("cache-probe.json", probes);
}

try {
  if (values["cache-probe"]) await cacheProbe();
  else {
    for (let trial = 1; trial <= repetitions; trial++) {
      const offset = (trial - 1) % cases.length;
      for (const { name, preset } of [...cases.slice(offset), ...cases.slice(0, offset)]) {
        await runAudit(name, preset, trial);
        await delay(750);
      }
    }
    if (report.invalid.length) process.exitCode = 1;
  }
} finally {
  await browser.close();
}
