import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { chapters, education, internship } from "../../src/content/personal";

const pages = [
  ["/about", "Mohammad Noorul Hoda"],
  ["/journey", "Roots to Horizons"],
  ["/philosophy", "My Philosophy"],
  ["/impact", "Humanity and Impact"],
  ["/interests", "Beyond the Work"],
] as const;

for (const [scheme, width] of [
  ["dark", 1440],
  ["light", 390],
] as const) {
  test(
    "personal pages fit and pass accessibility checks in " + scheme,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      for (const [path, title] of pages) {
        await page.goto(path);
        await expect(
          page.getByRole("heading", { level: 1, name: title }),
        ).toBeVisible();
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          /\S/,
        );
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          "content",
          /noindex/,
        );
        await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
          "content",
          /\S/,
        );
        const structured = JSON.parse(
          (await page
            .locator('script[type="application/ld+json"]')
            .textContent())!,
        );
        expect(structured["@type"]).toBe(
          path === "/about" ? "ProfilePage" : "WebPage",
        );
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(results.violations, path).toEqual([]);
      }
    },
  );
}

test("About connects to education, interests and the documented journey", async ({
  page,
}) => {
  await page.goto("/about");
  await expect(
    page.getByRole("heading", { name: education.institution }),
  ).toBeVisible();
  await expect(page.getByText(education.degree)).toBeVisible();
  await expect(page.getByText(education.years, { exact: true })).toBeVisible();
  const portrait = page.getByRole("img", { name: /Mohammad Noorul Hoda/ });
  await expect(portrait).toBeVisible();
  await expect
    .poll(() =>
      portrait.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.getByRole("link", { name: "Explore my interests" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Beyond the Work" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Continue reading" })
    .getByRole("link", { name: "About me" })
    .click();
  await page.getByRole("link", { name: "Follow my journey" }).click();
  await expect(page.getByText(new RegExp(internship.period))).toBeVisible();
});

test("timeline links support direct navigation, keyboard focus and browser history", async ({
  page,
}) => {
  await page.goto("/journey#the-beginning");
  const nav = page.getByRole("navigation", { name: "Journey chapters" });
  await expect(nav.getByRole("link")).toHaveCount(chapters.length);
  const engineering = nav.getByRole("link", { name: chapters[1].title });
  await engineering.focus();
  await expect(engineering).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#engineering$/);
  await expect(page.locator("#engineering")).toBeFocused();
  await expect(engineering).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect(page).toHaveURL(/#the-beginning$/);
});

test.describe("without JavaScript", () => {
  test.use({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });

  test("all five pages render and the journey has a static reading path", async ({
    page,
  }) => {
    for (const [path, title] of pages) {
      await page.goto(path);
      await expect(
        page.getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
    }
    await page.goto("/journey#engineering");
    for (const chapter of chapters) {
      await expect(
        page.getByRole("heading", { name: chapter.title }),
      ).toBeVisible();
    }
    const nav = page.getByRole("navigation", { name: "Journey chapters" });
    await nav.getByRole("link", { name: "Vision Without Borders" }).click();
    await expect(page).toHaveURL(/#vision-without-borders$/);
    await expect(page.locator("#vision-without-borders")).toHaveCSS(
      "animation-name",
      "none",
    );
  });
});
