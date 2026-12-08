import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3210";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  workers: 2,
  use: { baseURL, ...devices["Desktop Chrome"], channel: "chromium" },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3210",
    url: baseURL,
    timeout: 60_000,
    env: { SITE_INDEXING: "false", NEXT_TELEMETRY_DISABLED: "1" },
  },
});
