import { expect, test } from "@playwright/test";
import { projects } from "../../src/features/projects/catalog";

for (const width of [1440, 390]) {
  test(
    "selected work keeps its typographic layout at " + width + " pixels",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/");
      const work = page.getByRole("region", { name: "Selected work." });
      const covers = work.locator(".project-cover");
      await expect(covers.locator("strong")).toHaveText([
        "JanVritt",
        "PetBasket",
        "Vekrion Technology",
        "Sajdah",
        "Angel Home Salon",
      ]);
      await expect(work.locator("img, picture, iframe")).toHaveCount(0);
      const colors = await covers.evaluateAll((elements) =>
        elements.map((element) => getComputedStyle(element).backgroundColor),
      );
      expect(new Set(colors).size).toBe(5);

      for (const [index, cover] of (await covers.all()).entries()) {
        const slug = await cover.getAttribute("data-project");
        const project = projects.find((item) => item.slug === slug)!;
        const details = cover.locator("..").locator(".work-details");
        await expect(details).toContainText(project.role);
        await expect(
          details.getByRole("link", { name: "Visit " + project.title }),
        ).toHaveAttribute("href", project.url!);
        const [coverBox, detailsBox] = await Promise.all([
          cover.boundingBox(),
          details.boundingBox(),
        ]);
        expect(coverBox).not.toBeNull();
        expect(detailsBox).not.toBeNull();
        if (width === 390) {
          expect(detailsBox!.y).toBeGreaterThanOrEqual(
            coverBox!.y + coverBox!.height,
          );
        } else {
          expect(
            index % 2 === 0
              ? coverBox!.x < detailsBox!.x
              : coverBox!.x > detailsBox!.x,
          ).toBe(true);
        }
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    },
  );
}

test("project detail retains verified content without project imagery", async ({
  page,
}) => {
  await page.goto("/projects/petbasket");
  await expect(page.getByRole("main").getByRole("img")).toHaveCount(0);
  await expect(page.getByRole("main")).toContainText(
    "Flutter development internship",
  );
  await expect(page.getByRole("main")).toContainText("Flutter (mobile role)");
  await expect(
    page.getByRole("link", { name: "Visit PetBasket" }),
  ).toHaveAttribute("href", "https://petbasket.in/");
});
