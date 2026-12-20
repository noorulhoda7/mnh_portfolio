import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const directory = process.env.MNH_SCREENSHOT_DIR ?? "artifacts/phase-4";
const origin = process.env.MNH_PREVIEW_URL ?? "http://127.0.0.1:3213";

async function capture(
  browser,
  path,
  file,
  {
    mobile = false,
    theme = "dark",
    fullPage = false,
    universe = false,
    print = false,
  } = {},
) {
  const viewport = mobile
    ? { width: 390, height: 844 }
    : { width: print ? 816 : 1440, height: print ? 1056 : 1000 };
  const page = await browser.newPage({
    viewport,
    colorScheme: theme,
    reducedMotion: "reduce",
  });
  try {
    if (print) await page.emulateMedia({ media: "print" });
    const response = await page.goto(new URL(path, origin).href);
    if (!response?.ok()) throw new Error("Could not render " + path);
    if (universe) {
      await page
        .getByRole("radio", { name: "Entrepreneurial ventures" })
        .check();
      await page
        .locator(".universe summary")
        .filter({ hasText: "Vekrion Technology" })
        .click();
      if (fullPage) await page.evaluate(() => window.scrollTo(0, 0));
    }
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
    const options = {
      path: join(directory, file + ".png"),
      animations: "disabled",
    };
    return universe && !fullPage
      ? await page.locator(".universe").screenshot(options)
      : await page.screenshot({ ...options, fullPage });
  } finally {
    await page.close();
  }
}

await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: "chromium" });
try {
  await capture(browser, "/projects", "universe-desktop", { universe: true });
  await capture(browser, "/projects", "universe-mobile", {
    universe: true,
    mobile: true,
    theme: "light",
    fullPage: true,
  });
  await capture(browser, "/projects", "project-index-dark", { fullPage: true });
  await capture(browser, "/projects", "project-index-light", {
    fullPage: true,
    theme: "light",
  });
  await capture(browser, "/projects/petbasket", "case-petbasket", {
    fullPage: true,
    theme: "light",
  });
  await capture(browser, "/experience", "experience", { fullPage: true });
  await capture(browser, "/skills", "skills", {
    fullPage: true,
    theme: "light",
  });
  await capture(browser, "/ventures", "ventures", { fullPage: true });
  await capture(browser, "/recruiter", "recruiter-desktop", { fullPage: true });
  await capture(browser, "/recruiter", "recruiter-mobile", {
    fullPage: true,
    mobile: true,
    theme: "light",
  });
  await capture(browser, "/recruiter", "recruiter-print", {
    fullPage: true,
    print: true,
  });
  for (const [label, mobile, theme] of [
    ["desktop", false, "dark"],
    ["mobile", true, "light"],
  ]) {
    const name = "home-" + label + "-regression";
    const actual = await capture(browser, "/", name, {
      mobile,
      theme,
      fullPage: true,
    });
    const earlier = await sharp("artifacts/phase-2/" + label + "-full.png")
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const current = await sharp(actual)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width, height } = earlier.info;
    if (current.info.width !== width || current.info.height !== height) {
      throw new Error(name + " dimensions changed");
    }
    let changed = 0;
    for (let i = 0; i < earlier.data.length; i += 3) {
      if (
        earlier.data[i] !== current.data[i] ||
        earlier.data[i + 1] !== current.data[i + 1] ||
        earlier.data[i + 2] !== current.data[i + 2]
      )
        changed++;
    }
    console.log(name + " changed pixels: " + changed + " of " + width * height);
    if (changed > 20) process.exitCode = 1; // Allow only isolated Chromium raster variation.
  }
} finally {
  await browser.close();
}
