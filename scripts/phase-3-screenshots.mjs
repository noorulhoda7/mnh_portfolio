import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const directory = process.env.MNH_SCREENSHOT_DIR ?? "artifacts/phase-3";
const origin = process.env.MNH_PREVIEW_URL ?? "http://127.0.0.1:3213";

async function screenshot(
  browser,
  path,
  name,
  width,
  height,
  colorScheme,
  fullPage = false,
) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme,
    reducedMotion: "reduce",
  });
  try {
    const response = await page.goto(new URL(path, origin).href);
    if (!response?.ok()) throw new Error("Unable to capture " + path);
    await page.evaluate(async (full) => {
      const images = [...document.images].filter(
        (image) => full || image.loading !== "lazy",
      );
      if (full) for (const image of images) image.loading = "eager";
      await Promise.all([
        document.fonts.ready,
        ...images.map((image) => image.decode()),
      ]);
    }, fullPage);
    return await page.screenshot({
      path: join(directory, name + ".png"),
      fullPage,
      animations: "disabled",
    });
  } finally {
    await page.close();
  }
}

await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: "chromium" });
try {
  for (const page of [
    "about",
    "journey",
    "philosophy",
    "impact",
    "interests",
  ]) {
    await screenshot(
      browser,
      "/" + page,
      page + "-desktop",
      1440,
      1000,
      "dark",
    );
    await screenshot(browser, "/" + page, page + "-mobile", 390, 844, "light");
  }
  await screenshot(
    browser,
    "/journey",
    "journey-full",
    1440,
    1000,
    "dark",
    true,
  );
  for (const [label, width, height, theme] of [
    ["desktop", 1440, 1000, "dark"],
    ["mobile", 390, 844, "light"],
  ]) {
    const name = "home-" + label + "-regression";
    const capture = await screenshot(
      browser,
      "/",
      name,
      width,
      height,
      theme,
      true,
    );
    const previous = await sharp("artifacts/phase-2/" + label + "-full.png")
      .removeAlpha()
      .raw()
      .toBuffer();
    const current = await sharp(capture).removeAlpha().raw().toBuffer();
    console.log(name + " pixel-identical: " + previous.equals(current));
    if (!previous.equals(current)) process.exitCode = 1;
  }
} finally {
  await browser.close();
}
