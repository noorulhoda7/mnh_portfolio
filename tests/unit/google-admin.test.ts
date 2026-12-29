import { expect, it, vi } from "vitest";
import { googleAdminConfig } from "@/features/cms/admin-config";
import { verifyGoogleCallback } from "@/features/cms/google-auth";

const staging = {
  NODE_ENV: "production" as const,
  SITE_URL: "https://mnh.noorulhoda.workers.dev",
  SITE_INDEXING: "false",
  DATABASE_URL: "postgresql://example.invalid/mnh_staging",
  CMS_GOOGLE_CLIENT_ID: "test-client",
  CMS_GOOGLE_CLIENT_SECRET: "test-secret",
};

it("enables Google admin only on the unindexed staging origin with credentials", () => {
  expect(googleAdminConfig(staging)?.mode).toBe("google");
  expect(
    googleAdminConfig({ ...staging, SITE_INDEXING: "true" }),
  ).toBeUndefined();
  expect(
    googleAdminConfig({ ...staging, SITE_URL: "https://example.org" }),
  ).toBeUndefined();
  expect(
    googleAdminConfig({ ...staging, CMS_GOOGLE_CLIENT_SECRET: "" }),
  ).toBeUndefined();
});

it("rejects a mismatched callback before contacting Google", async () => {
  const fetch = vi.spyOn(globalThis, "fetch");
  try {
    await expect(
      verifyGoogleCallback(
        googleAdminConfig(staging)!,
        new URL(staging.SITE_URL + "/api/auth/callback/google?state=wrong"),
        JSON.stringify({
          state: "s".repeat(43),
          nonce: "n".repeat(43),
          verifier: "v".repeat(43),
        }),
      ),
    ).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    fetch.mockRestore();
  }
});
