import { describe, expect, it } from "vitest";
import { projectContent, sectionSchemas } from "@/features/cms/content-schema";
import { projects } from "@/features/projects/catalog";
import { chapters } from "@/content/personal";

describe("CMS content model", () => {
  it("validates the ten approved projects and preserves roles and features", () => {
    expect(projects).toHaveLength(10);
    for (const project of projects) {
      const content = projectContent.parse(project);
      expect(content.role).toBe(project.role);
      expect(content.research.features).toEqual(project.research?.features);
      expect(content.research.contributions).toEqual(
        project.research?.contributions,
      );
    }
  });

  it("rejects unsafe links and CSS values", () => {
    for (const url of [
      "javascript:alert(1)",
      "http://example.com",
      "//example.com",
    ]) {
      expect(projectContent.safeParse({ ...projects[0], url }).success).toBe(
        false,
      );
    }
    expect(
      projectContent.safeParse({
        ...projects[0],
        palette: {
          background: "url(https://example.com/test)",
          foreground: "#ffffff",
        },
      }).success,
    ).toBe(false);
    expect(
      sectionSchemas.SOCIAL_LINKS.safeParse([
        {
          label: "Email",
          href: "mailto:valid@example.com?bcc=other@example.com",
        },
      ]).success,
    ).toBe(false);
  });

  it("keeps unique journey anchors and local links", () => {
    expect(sectionSchemas.JOURNEY.safeParse(chapters).success).toBe(true);
    expect(
      sectionSchemas.JOURNEY.safeParse([...chapters, chapters[0]]).success,
    ).toBe(false);
    expect(
      sectionSchemas.JOURNEY.safeParse([
        { ...chapters[0], link: { href: "//example.com", label: "Open" } },
      ]).success,
    ).toBe(false);
  });
});
