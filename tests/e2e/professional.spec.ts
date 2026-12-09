import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { projects } from "../../src/features/projects/catalog";
import { owner } from "../../src/content/owner";

test("Project Universe filters and previews are keyboard operable", async ({
  page,
}) => {
  await page.goto("/projects");
  const universe = page.getByRole("region", {
    name: "Explore the project universe",
  });
  const collaborative = universe.getByRole("radio", {
    name: "Professional and collaborative projects",
  });
  await collaborative.focus();
  await expect(collaborative).toBeFocused();
  await page.keyboard.press("Space");
  await expect(collaborative).toBeChecked();
  await expect(
    universe.getByRole("heading", { name: "Entrepreneurial ventures" }),
  ).toBeHidden();
  const selection = universe
    .locator("summary")
    .filter({ hasText: "PetBasket" });
  await selection.focus();
  await page.keyboard.press("Enter");
  await expect(
    universe.getByRole("link", { name: "Read PetBasket case study" }),
  ).toBeVisible();
  await expect(
    universe.getByRole("link", { name: "Visit PetBasket" }),
  ).toHaveAttribute("href", "https://petbasket.in/");
  await universe.getByRole("radio", { name: "All categories" }).check();
  await expect(
    universe.getByRole("heading", { name: "Entrepreneurial ventures" }),
  ).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("all ten case studies are reachable from the unfiltered directory", async ({
    page,
  }) => {
    await page.goto("/projects");
    const directory = page.getByRole("region", { name: "All ten projects" });
    await expect(directory.getByRole("link")).toHaveCount(10);
    for (const project of projects) {
      await expect(
        directory.getByRole("link", { name: new RegExp(project.title) }),
      ).toHaveAttribute("href", "/projects/" + project.slug);
    }
    for (const { slug, title, status, role, url } of projects) {
      await page.goto("/projects/" + slug);
      await expect(
        page.getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
      const facts = page.getByRole("complementary", { name: "Project facts" });
      await expect(facts).toContainText(status);
      await expect(facts).toContainText(role);
      const live = facts.getByRole("link", { name: "Visit " + title });
      if (url) await expect(live).toHaveAttribute("href", url);
      else await expect(live).toHaveCount(0);
      await expect(
        facts.getByRole("link", { name: /source repository/ }),
      ).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    }
  });
});

test("professional routes separate employment, capabilities and ventures", async ({
  page,
}) => {
  await page.goto("/experience");
  await expect(
    page.getByRole("heading", { name: "Formal employment" }),
  ).toBeVisible();
  await expect(page.getByText("January to June 2026")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Project experience" }),
  ).toBeVisible();
  await page.goto("/skills");
  for (const title of [
    "Mobile development",
    "Backend and databases",
    "Data science and computer vision",
    "Software engineering",
    "Business and product thinking",
  ]) {
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
  await expect(
    page.getByText("Academic foundations", { exact: true }),
  ).toBeVisible();
  await page.goto("/ventures");
  for (const name of ["Vekrion Technology", "Sajdah", "Shifting Wallah"])
    await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Visit Vekrion Technology" }),
  ).toHaveAttribute("href", owner.links["Vekrion Technology"]);
  await expect(
    page.getByText("Operational status pending confirmation"),
  ).toBeVisible();
});

test("Recruiter Mode provides real contact links and clean print styling", async ({
  page,
}) => {
  await page.goto("/recruiter");
  await expect(
    page.getByRole("heading", { level: 1, name: owner.name }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Email " + owner.name }),
  ).toHaveAttribute("href", "mailto:" + owner.email);
  await expect(
    page.getByRole("main").getByRole("link", { name: "LinkedIn" }),
  ).toHaveAttribute("href", owner.links.LinkedIn);
  await expect(
    page.getByRole("link", { name: /download approved résumé/i }),
  ).toHaveCount(0);
  await expect(
    page.getByText("For résumé enquiries, please reach out by email."),
  ).toBeVisible();
  await page.emulateMedia({ media: "print", colorScheme: "dark" });
  await expect(page.locator(".signature-header")).toBeHidden();
  await expect(page.locator(".signature-footer")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Professional experience" }),
  ).toBeVisible();
  await expect(page.locator(".recruiter-page")).toHaveCSS(
    "color",
    "rgb(17, 17, 17)",
  );
});

for (const [theme, width] of [
  ["dark", 1440],
  ["light", 390],
] as const) {
  test(
    "professional layouts fit and pass automated accessibility in " + theme,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      for (const path of [
        "/projects",
        "/projects/petbasket",
        "/experience",
        "/skills",
        "/ventures",
        "/recruiter",
      ]) {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          path,
        ).toBe(true);
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(result.violations, path).toEqual([]);
      }
    },
  );
}
