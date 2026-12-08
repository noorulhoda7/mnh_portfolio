import { expect, test } from "@playwright/test";
import { contactLinks, owner } from "../../src/content/owner";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("the homepage, native menu and section links remain usable", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: owner.name }),
    ).toBeVisible();
    const summary = page.locator(".navigation-disclosure summary");
    await summary.click();
    await expect(
      page
        .getByRole("navigation", { name: "Primary mobile" })
        .getByRole("link", { name: "Work" }),
    ).toBeVisible();
    await summary.click();
    await page
      .getByRole("link", { name: "Explore My World", exact: true })
      .click();
    await expect(page).toHaveURL(/#my-world$/);
  });
});

test("homepage introduces the owner and routes visitors to working destinations", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: owner.name }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Explore My World", exact: true })
    .click();
  await expect(page).toHaveURL(/#my-world$/);
  await expect(
    page.getByRole("heading", { name: "The many dimensions of MNH." }),
  ).toBeInViewport();
  await page.getByRole("link", { name: "Let’s Connect" }).click();
  await expect(page).toHaveURL(/#connect$/);
  const contact = page.getByRole("region", {
    name: "Great things begin with a conversation.",
  });
  for (const { label, href } of contactLinks) {
    await expect(
      contact.getByRole("link", { name: new RegExp(label) }),
    ).toHaveAttribute("href", href);
  }
  const work = page.getByRole("region", { name: "Selected work." });
  for (const project of [
    "JanVritt",
    "PetBasket",
    "Vekrion Technology",
    "Sajdah",
    "Angel Home Salon",
  ]) {
    await expect(work.getByRole("heading", { name: project })).toBeVisible();
  }
  await page
    .getByRole("link", { name: "Recruiter information", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/recruiter$/);
  await expect(
    page.getByRole("link", { name: "email " + owner.name }),
  ).toHaveAttribute("href", "mailto:" + owner.email);
});

test("desktop primary navigation and disclosure follow keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(nav.getByRole("link")).toHaveText([
    "Home",
    "About",
    "Work",
    "Ventures",
    "Journal",
    "Connect",
  ]);
  const summary = page.locator(".navigation-disclosure summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  const more = page.getByRole("navigation", { name: "More destinations" });
  await expect(
    more.getByRole("link", { name: "Innovation Lab Planned" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(more.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(summary).toBeFocused();
  await expect(more).toBeHidden();
  await nav.getByRole("link", { name: "Work" }).click();
  await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("homepage metadata is accurate and remains excluded from indexing", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Mohammad Noorul Hoda.*Beyond Conventional/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Saharsa, Bihar/,
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /Mohammad Noorul Hoda/,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  const person = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ??
      "{}",
  );
  expect(person).toMatchObject({
    "@type": "Person",
    name: owner.name,
    sameAs: [owner.links.LinkedIn, owner.links.GitHub],
  });
});

test("reduced motion keeps content visible and suppresses the hero animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-portrait")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Explore My World", exact: true }),
  ).toBeVisible();
});

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test("homepage fits at " + width + " pixels", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Explore My World", exact: true }),
    ).toBeInViewport();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    const menu = page.locator(".navigation-disclosure summary");
    await menu.click();
    const panel = page.locator(".navigation-panel");
    const bounds = await panel.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
  });
}
