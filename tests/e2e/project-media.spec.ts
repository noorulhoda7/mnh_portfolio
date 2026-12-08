import { expect, test, type Locator } from "@playwright/test";

async function expectLocalImage(image: Locator) {
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => ({
    loaded: element.complete && element.naturalWidth > 0,
    local: new URL(element.currentSrc || element.src).origin === location.origin,
    hasAlt: Boolean(element.alt),
  }))).toEqual({ loaded: true, local: true, hasAlt: true });
}

for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
  test("public project captures load at " + viewport.width + " pixels", async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const work = page.getByRole("region", { name: "Selected work." });
    await expect(work.locator("figure")).toHaveCount(5);
    for (const picture of await work.getByRole("img").all()) await expectLocalImage(picture);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);

    for (const slug of ["petbasket", "angel-home-salon", "askmaa", "sajdah", "janvritt", "vekrion-technology"]) {
      await page.goto("/projects/" + slug);
      const figure = page.locator(".project-preview");
      await expectLocalImage(figure.getByRole("img"));
      await expect(figure.getByRole("link", { name: "Source website" })).toHaveAttribute("href", /^https:\/\//);
    }
  });
}

test("projects without genuine media use typographic covers", async ({ page }) => {
  for (const slug of ["zaien", "jobpilot-ai", "shifting-wallah", "smart-campus-face-attendance"]) {
    await page.goto("/projects/" + slug);
    await expect(page.locator(".project-cover-type")).toBeVisible();
    await expect(page.locator(".project-preview img")).toHaveCount(0);
  }
});
