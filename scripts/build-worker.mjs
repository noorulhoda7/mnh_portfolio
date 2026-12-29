import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(
  new URL(
    "../node_modules/@opennextjs/cloudflare/dist/cli/index.js",
    import.meta.url,
  ),
);
const result = spawnSync(
  process.execPath,
  [cli, "build", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: { ...process.env, MNH_WORKER_BUILD: "1" },
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

if (result.status === 0) {
  // OpenNext's image handler imports this binary from the Worker bundle.
  const require = createRequire(import.meta.url);
  const renderer = "next/dist/compiled/@vercel/og/resvg.wasm";
  const destination = new URL(
    "../.open-next/server-functions/default/node_modules/next/dist/compiled/@vercel/og/",
    import.meta.url,
  );
  mkdirSync(destination, { recursive: true });
  copyFileSync(require.resolve(renderer), new URL("resvg.wasm", destination));
}
