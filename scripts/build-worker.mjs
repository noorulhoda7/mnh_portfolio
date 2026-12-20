import { spawnSync } from "node:child_process";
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
