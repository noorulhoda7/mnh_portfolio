import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const directory = "artifacts/phase-2";
const baseUrl = process.env.MNH_PREVIEW_URL ?? "http://127.0.0.1:3213";
const screenshots = [
  { name: "desktop-dark", width: 1440, height: 1000, colorScheme: "dark" },
  { name: "desktop-light", width: 1440, height: 1000, colorScheme: "light" },
  { name: "mobile-dark", width: 390, height: 844, colorScheme: "dark" },
  { name: "mobile-light", width: 390, height: 844, colorScheme: "light" },
  { name: "tablet-light", width: 768, height: 1024, colorScheme: "light" },
  {
    name: "desktop-full",
    width: 1440,
    height: 1000,
    colorScheme: "dark",
    fullPage: true,
  },
  {
    name: "mobile-full",
    width: 390,
    height: 844,
    colorScheme: "light",
    fullPage: true,
  },
];

await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: "chromium" });
try {
  for (const { name, width, height, colorScheme, fullPage } of screenshots) {
    const page = await browser.newPage({
      viewport: { width, height },
      colorScheme,
      reducedMotion: "reduce",
    });
    const response = await page.goto(baseUrl);
    if (!response?.ok()) throw new Error("Preview did not serve the homepage");
    await page.evaluate(async (includeLazy) => {
      const images = [...document.images].filter(
        (image) => includeLazy || image.loading !== "lazy",
      );
      if (includeLazy)
        images.forEach((image) => {
          image.loading = "eager";
        });
      await Promise.all([
        document.fonts.ready,
        ...images.map((image) => image.decode()),
      ]);
    }, Boolean(fullPage));
    await page.screenshot({
      path: join(directory, name + ".png"),
      fullPage,
      animations: "disabled",
    });
    await page.close();
    console.log(name + ".png");
  }
} finally {
  await browser.close();
}
