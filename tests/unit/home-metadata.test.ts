import { afterEach, expect, it, vi } from "vitest";

const { optionalPublishedSection } = vi.hoisted(() => ({
  optionalPublishedSection: vi.fn(),
}));

vi.mock("@/features/cms/public-content", () => ({ optionalPublishedSection }));
vi.mock("@/features/home/sections", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  optionalPublishedSection.mockReset();
});

it.each([
  ["staging", "false", false],
  ["production", "true", true],
] as const)(
  "uses the %s indexing flag for both homepage metadata sources",
  async (_, flag, index) => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SITE_URL", "https://example.org");
    vi.stubEnv("SITE_INDEXING", flag);
    const { generateMetadata } = await import("@/app/page");
    expect((await generateMetadata()).robots).toEqual({ index, follow: index });

    optionalPublishedSection.mockImplementation(async (domain) =>
      domain === "SETTINGS"
        ? { title: "MNH", description: "CMS description" }
        : undefined,
    );
    expect(await generateMetadata()).toMatchObject({
      description: "CMS description",
      robots: { index, follow: index },
    });
  },
);
