import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { sections } from "../../src/config/routes";
import { projects } from "../../src/features/projects/catalog";

test("public routes and published project details respond", async ({
  request,
}) => {
  const paths = [
    "/",
    "/projects",
    ...Object.keys(sections).map((slug) => "/" + slug),
    ...projects.map(({ slug }) => "/projects/" + slug),
  ];
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).toContain("<h1");
  }
  for (const path of [
    "/projects/unknown",
    "/journal/unpublished",
    "/missing",
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("admin paths fail closed and staging is excluded from indexing", async ({
  request,
}) => {
  const paths = [
    "",
    "/login",
    "/profile",
    "/projects",
    "/experience",
    "/skills",
    "/achievements",
    "/journal",
    "/gallery",
    "/enquiries",
    "/analytics",
    "/settings",
    "/unknown/nested",
  ];
  for (const path of paths) {
    const response = await request.get("/admin" + path);
    expect(response.status(), path).toBe(404);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
    expect(response.headers()["x-frame-options"]).toBe("DENY");
  }
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
});

test("theme follows system and persists an explicit preference", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const html = page.locator("html");
  const control = page.getByRole("combobox", { name: "Color theme" });
  await expect(html).toHaveCSS("color-scheme", "dark");
  await control.selectOption("light");
  await expect(html).toHaveCSS("color-scheme", "light");
  const bundles = "**/_next/static/**/*.js";
  await page.route(bundles, (route) => route.abort());
  await page.reload();
  await expect(html).toHaveCSS("color-scheme", "light");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.unroute(bundles);
  await page.reload();
  await expect(control).toHaveValue("light");
  await expect(html).toHaveAttribute("data-theme", "light");
  await control.selectOption("dark");
  await expect(html).toHaveCSS("color-scheme", "dark");
  await control.selectOption("system");
  await expect(html).toHaveCSS("color-scheme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveCSS("color-scheme", "light");
});

test("keyboard navigation and mobile layout work", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const menu = page.locator(".navigation-disclosure summary");
  await menu.focus();
  await expect(menu).toBeFocused();
  await page.keyboard.press("Enter");
  const nav = page.getByRole("navigation", { name: "Primary mobile" });
  await expect(nav).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(nav).toBeHidden();
  await page.keyboard.press("Enter");
  await nav.getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  for (const path of [
    "/",
    "/projects",
    "/projects/smart-campus-face-attendance",
    "/contact",
    "/gallery",
  ]) {
    await page.goto(path);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    ).toBe(true);
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  test(
    "home passes automated accessibility checks in " + colorScheme,
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    },
  );
}
