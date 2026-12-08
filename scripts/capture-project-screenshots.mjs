import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdir, mkdtemp, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { sources } from "./project-sources.mjs";

// Use the image encoder already locked by Next.js.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const { values } = parseArgs({
  options: {
    project: { type: "string", default: "all" },
    timeout: { type: "string", default: "30000" },
    originals: { type: "boolean", default: false },
  },
});
const timeout = Number(values.timeout);
if (!Number.isInteger(timeout) || timeout < 1000 || timeout > 120000) throw new Error("--timeout must be between 1000 and 120000 milliseconds");
if (values.project !== "all" && !Object.hasOwn(sources, values.project)) throw new Error("Unknown project: " + values.project);

const output = "public/images/projects";
const manifest = "src/features/projects/media-data.json";
const desktop = { width: 1440, height: 1000 };
const mobile = { width: 390, height: 844 };

async function readManifest() {
  try { return JSON.parse(await readFile(manifest, "utf8")); }
  catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

async function inspectPage(browser, source, url, viewport, visit) {
  const context = await browser.newContext({
    viewport, reducedMotion: "reduce", acceptDownloads: false, serviceWorkers: "block",
    isMobile: viewport === mobile, hasTouch: viewport === mobile,
  });
  const page = await context.newPage();
  const origin = new URL(url).origin;
  try {
    await context.route("**/*", async (route) => {
      const request = route.request();
      const publicQuery = request.method() === "POST" && source.readOnlyPost?.includes(request.url());
      if ((!publicQuery && !["GET", "HEAD", "OPTIONS"].includes(request.method())) ||
        (request.isNavigationRequest() && new URL(request.url()).origin !== origin)) {
        await route.abort();
      } else await route.continue();
    });
    const response = await page.goto(url, { timeout, waitUntil: "domcontentloaded" });
    if (!response?.ok()) throw new Error("HTTP " + (response?.status() ?? "unavailable"));
    await page.waitForFunction((expected) => {
      const title = document.title;
      const copy = document.body?.innerText.trim() ?? "";
      return copy.length > 80 && !/just a moment|access denied|verify you are human/i.test(title)
        && !/^(access denied|verify you are human|404|application error|this page could not be found|oops! something went wrong)\b/i.test(copy)
        && (!expected || new RegExp(expected, "i").test(copy));
    }, source.ready?.[new URL(url).pathname], { timeout });
    await page.waitForLoadState("networkidle", { timeout: Math.min(timeout, 5500) }).catch(() => {});
    if (/^oops! something went wrong/i.test((await page.locator("body").innerText()).trim())) {
      throw new Error("Public page rendered an application error");
    }
    await loadVisibleAssets(page);
    return await visit(page);
  } finally {
    await context.close();
  }
}

async function loadVisibleAssets(page) {
  await page.evaluate(async () => {
    await Promise.race([
      Promise.allSettled([
        document.fonts.ready,
        ...Array.from(document.images).filter((image) => {
          const rect = image.getBoundingClientRect();
          return rect.top < innerHeight && rect.bottom > 0;
        }).map((image) => image.decode()),
      ]),
      new Promise((resolve) => setTimeout(resolve, 4500)),
    ]);
  });
}

async function screenshot(page, fullPage = false) {
  return page.screenshot({ fullPage, animations: "disabled", timeout });
}

async function prepareFullPage(page) {
  await page.evaluate(async () => {
    const height = document.documentElement.scrollHeight;
    for (let y = innerHeight; y < Math.min(height, 16000); y += Math.max(innerHeight - 120, 1)) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.evaluate(async () => {
    await Promise.race([
      Promise.allSettled(Array.from(document.images).filter((image) => image.currentSrc).map((image) => image.decode())),
      new Promise((resolve) => setTimeout(resolve, 4500)),
    ]);
  });
}

async function capture(browser, slug, source, existing) {
  let stage;
  async function save(name, buffer, sourceUrl, caption, cover = false, viewport = desktop) {
    const transform = sharp(buffer);
    const { width, height } = await transform.metadata();
    if (cover) transform.resize({ width: 840, withoutEnlargement: true });
    else if (height > 16200) transform.resize({ height: 16200, withoutEnlargement: true });
    const image = await transform.webp({ quality: 85 }).toFile(join(stage, name + ".webp"));
    if (values.originals && !cover) {
      const originals = join("artifacts", "project-screenshot-originals", slug);
      await mkdir(originals, { recursive: true });
      await writeFile(join(originals, name + ".png"), buffer);
    }
    return {
      src: "/images/projects/" + slug + "/" + name + ".webp",
      sourceUrl, caption, alt: caption, capturedAt: new Date().toISOString(),
      width: image.width, height: image.height, bytes: image.size, originalWidth: width, originalHeight: height, viewport,
    };
  }

  try {
    await mkdir(output, { recursive: true });
    await mkdir("artifacts", { recursive: true });
    stage = await mkdtemp(join("artifacts", ".project-capture-"));
    const home = await retry(() => inspectPage(browser, source, source.url, desktop, async (page) => {
      const metadata = await page.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content ?? "",
        language: document.documentElement.lang,
      }));
      const image = await screenshot(page);
      await prepareFullPage(page);
      return { metadata, image, fullPage: await screenshot(page, true), url: page.url() };
    }));
    const phone = await retry(() => inspectPage(browser, source, source.url, mobile, async (page) => ({
      image: await screenshot(page),
      url: page.url(),
      layout: await page.evaluate(() => ({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth })),
    })));
    const title = source.name;
    const captures = {
      ...existing?.captures,
      cover: await save("cover", home.image, home.url, title + " public website homepage", true),
      desktop: await save("desktop", home.image, home.url, title + " desktop homepage"),
      mobile: await save("mobile", phone.image, phone.url, title + " mobile homepage", false, mobile),
      "full-page": await save("full-page", home.fullPage, home.url, title + " full desktop homepage"),
    };
    const failures = [];
    const routes = source.features.map(([path, label], index) => [path, label, "feature-" + String(index + 1).padStart(2, "0"), desktop]);
    if (source.mobile) routes.push([...source.mobile, "feature-mobile-01", mobile]);
    for (const [path, label, name, viewport] of routes) {
      const url = new URL(path, source.url).href;
      try {
        captures[name] = await retry(() => inspectPage(browser, source, url, viewport, async (page) => {
          const focus = source.featureFocus?.[path];
          if (focus) {
            const target = page.locator(focus).first();
            if (await target.count()) await target.scrollIntoViewIfNeeded({ timeout });
            await loadVisibleAssets(page);
          }
          return save(name, await screenshot(page), page.url(), title + " — " + label, false, viewport);
        }));
      } catch (error) {
        failures.push({ url, error: error.message.split("\n")[0] });
      }
    }
    const destination = join(output, slug);
    await mkdir(destination, { recursive: true });
    for (const name of Object.keys(captures)) {
      try { await rename(join(stage, name + ".webp"), join(destination, name + ".webp")); }
      catch (error) { if (error.code !== "ENOENT") throw error; }
    }
    return { metadata: home.metadata, mobileLayout: phone.layout, captures, failures };
  } finally {
    if (stage) {
      // Only remove files created by this invocation in its temporary directory.
      const { readdir, unlink, rmdir } = await import("node:fs/promises");
      for (const file of await readdir(stage)) await unlink(join(stage, file));
      await rmdir(stage);
    }
  }
}

async function retry(visit) {
  try { return await visit(); }
  catch {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return visit();
  }
}

const previous = await readManifest();
const selected = Object.entries(sources).filter(([slug]) => values.project === "all" || slug === values.project);
const browser = await chromium.launch({ channel: "chromium" });
try {
  const results = await Promise.allSettled(selected.map(async ([slug, source]) => {
    const result = await capture(browser, slug, source, previous[slug]);
    console.log(slug + ": " + Object.keys(result.captures).length + " captures, " + result.failures.length + " feature failures");
    for (const failure of result.failures) console.warn(failure.url, failure.error);
    return [slug, result];
  }));
  for (const [index, result] of results.entries()) {
    if (result.status === "fulfilled") {
      const [slug, data] = result.value;
      previous[slug] = data;
    } else {
      const [slug, source] = selected[index];
      previous[slug] = {
        ...previous[slug],
        homepageFailure: { url: source.url, attemptedAt: new Date().toISOString(), error: result.reason.message.split("\n")[0] },
      };
      console.error(slug + ": " + result.reason.message.split("\n")[0]);
      process.exitCode = 1;
    }
  }
  await writeFile(manifest + ".tmp", JSON.stringify(previous, null, 2) + "\n");
  await rename(manifest + ".tmp", manifest);
} finally {
  await browser.close();
}
