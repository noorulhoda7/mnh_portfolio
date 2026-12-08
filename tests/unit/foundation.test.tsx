import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  EmptyState,
  ErrorState,
  Field,
  Input,
  LoadingState,
  TextLink,
} from "../../src/components/ui/primitives";
import { readSiteEnv } from "../../src/config/env";
import { projects } from "../../src/features/projects/catalog";

describe("site environment", () => {
  it("keeps indexing disabled by default and outside production", () => {
    expect(readSiteEnv({}).indexable).toBe(false);
    expect(
      readSiteEnv({
        NODE_ENV: "development",
        SITE_INDEXING: "true",
        SITE_URL: "https://example.org",
      }).indexable,
    ).toBe(false);
  });
  it("requires an HTTPS origin to opt in", () => {
    expect(() => readSiteEnv({ SITE_INDEXING: "true" })).toThrow("SITE_URL");
    expect(() =>
      readSiteEnv({ SITE_URL: "https://user:password@example.org/private" }),
    ).toThrow(/^Invalid site configuration: SITE_URL$/);
    expect(
      readSiteEnv({
        NODE_ENV: "production",
        SITE_INDEXING: "true",
        SITE_URL: "https://example.org",
      }).indexable,
    ).toBe(true);
  });
});

describe("component semantics", () => {
  it("announces loading and error states", () => {
    expect(renderToStaticMarkup(<LoadingState />)).toContain('role="status"');
    expect(renderToStaticMarkup(<ErrorState />)).toContain('role="alert"');
    expect(
      renderToStaticMarkup(
        <EmptyState title="No entries">Check back later.</EmptyState>,
      ),
    ).toContain("<h2>No entries</h2>");
  });
  it("associates labels and rejects executable links", () => {
    const field = renderToStaticMarkup(
      <Field id="email" label="Email">
        <Input id="email" type="email" />
      </Field>,
    );
    expect(field).toContain('for="email"');
    expect(field).toContain('id="email"');
    expect(() =>
      renderToStaticMarkup(
        <TextLink href="javascript:alert(1)">Invalid</TextLink>,
      ),
    ).toThrow("Unsupported external link");
  });
});

it("contains ten uniquely addressable project records", () => {
  const slugs = projects.map((project) => project.slug);
  expect(slugs).toHaveLength(10);
  expect(new Set(slugs).size).toBe(slugs.length);
});
