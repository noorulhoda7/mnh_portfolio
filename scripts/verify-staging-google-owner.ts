import { execFile, execFileSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { parseEnv } from "node:util";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  googleAuthorization,
  verifyGoogleCallback,
} from "@/features/cms/google-auth";
import { ownerEmail } from "@/features/cms/password";

const host = "127.0.0.1:43179";
const origin = `http://${host}`;
const callback = "/oauth/google/callback";
const envPath = ".env.staging.local";

async function saveOwner(email: string, subject: string) {
  const original = await readFile(envPath, "utf8");
  const current = parseEnv(original);
  const values = { CMS_OWNER_EMAIL: email, CMS_GOOGLE_OWNER_SUBJECT: subject };
  for (const [key, value] of Object.entries(values)) {
    if (current[key] && current[key] !== value)
      throw new Error("Owner configuration differs");
  }
  if (!/^[0-9]{1,255}$/.test(subject))
    throw new Error("Unexpected Google subject format");
  const additions = Object.entries(values).filter(([key]) => !current[key]);
  if (!additions.length) return;
  const newline = original.includes("\r\n") ? "\r\n" : "\n";
  const updated =
    original.trimEnd() +
    newline +
    additions
      .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
      .join(newline) +
    newline;
  const parsed = parseEnv(updated);
  for (const [key, value] of Object.entries({ ...current, ...values })) {
    if (parsed[key] !== value) throw new Error("Environment validation failed");
  }
  const temporary = envPath + "." + randomUUID();
  try {
    await writeFile(temporary, updated, { flag: "wx", mode: 0o600 });
    await rename(temporary, envPath);
  } finally {
    await rm(temporary, { force: true });
  }
}

function respond(
  response: ServerResponse,
  status: number,
  body: string,
  formPage = false,
  navigateTo?: URL,
) {
  response.writeHead(status, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    // Chromium sends Origin: null on a navigation POST from a no-referrer page.
    // Send only the loopback origin and never the private verification path.
    "Referrer-Policy": formPage ? "strict-origin" : "no-referrer",
    "Content-Security-Policy":
      "default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    "X-Content-Type-Options": "nosniff",
    ...(navigateTo ? { Refresh: `0; url=${navigateTo.href}` } : {}),
  });
  response.end(
    `<!doctype html><meta charset="utf-8"><title>MNH owner verification</title>${body}`,
  );
}

async function readForm(request: IncomingMessage) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 2048) throw new Error("Form too large");
  }
  return new URLSearchParams(body);
}

export function createOwnerVerifier({
  port = 43179,
  open,
  authorize,
  verify,
  save,
}: {
  port?: number;
  open: (url: string) => void;
  authorize: (email: string) => ReturnType<typeof googleAuthorization>;
  verify: (
    url: URL,
    transaction: string,
  ) => ReturnType<typeof verifyGoogleCallback>;
  save: typeof saveOwner;
}) {
  const host = `127.0.0.1:${port}`;
  const origin = `http://${host}`;
  let pending:
    { transaction: string; email: string; authorizationUrl: URL } | undefined;
  let starting = false;
  let start = "";
  let pageOpened = false;
  let expiration: NodeJS.Timeout | undefined;

  function reset() {
    clearTimeout(expiration);
    pending = undefined;
    starting = false;
    pageOpened = false;
    start = "/verify/" + randomBytes(32).toString("hex");
  }

  function openFreshLink() {
    reset();
    open(origin + start);
  }

  function progressPage() {
    if (!pending)
      return "<h1>Google verification in progress</h1><p>Wait for the current request to finish.</p>";
    const google = pending.authorizationUrl.href
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;");
    return `<h1>Google verification in progress</h1><p><a href="${google}" rel="noreferrer">Open Google sign-in</a></p><form method="post" action="${start}/reset"><button>Discard this attempt and start over</button></form>`;
  }

  const server = createServer(async (request, response) => {
    try {
      if (request.headers.host !== host || !request.url?.startsWith("/")) {
        return respond(response, 404, "<p>Page unavailable.</p>");
      }
      const url = new URL(origin + request.url);
      const isStart =
        Boolean(start) &&
        (url.pathname === start || url.pathname === start + "/");
      if (
        request.method === "GET" &&
        pending &&
        url.pathname === start + "/continue"
      ) {
        // Chromium applies form-action to the POST redirect chain. End that
        // chain locally before navigating to Google, retaining a manual link.
        return respond(
          response,
          200,
          progressPage(),
          true,
          pending.authorizationUrl,
        );
      }
      if (request.method === "GET" && url.pathname === "/") {
        return respond(
          response,
          200,
          "<h1>MNH owner verifier is running</h1><p>Use the verification tab opened by the local verifier.</p>",
        );
      }
      if ((request.method === "GET" || request.method === "HEAD") && isStart) {
        if (!pageOpened && request.method === "GET") {
          pageOpened = true;
          console.log("Current verification page loaded.");
        }
        return respond(
          response,
          200,
          starting
            ? progressPage()
            : `<h1>Verify the MNH staging owner</h1><form method="post" action="${start}"><label>Approved Google account email <input type="email" name="email" maxlength="254" required></label> <button>Continue with Google</button></form>`,
          !starting || Boolean(pending),
        );
      }
      const isReset = Boolean(start) && url.pathname === start + "/reset";
      if (request.method === "POST" && (isStart || isReset)) {
        if (request.headers.origin !== origin)
          return respond(
            response,
            403,
            "<p>Sign-in must start on the local verification page.</p>",
          );
        if (isReset && pending) {
          console.log("Abandoned Google verification discarded.");
          reset();
          response.writeHead(303, {
            Location: start,
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
          });
          return response.end();
        }
        if (starting || isReset)
          return respond(response, 409, progressPage(), Boolean(pending));
        starting = true;
        const email = ownerEmail.parse((await readForm(request)).get("email"));
        const authorization = await authorize(email);
        pending = {
          email,
          transaction: authorization.transaction,
          authorizationUrl: authorization.url,
        };
        console.log("One-time Google verification started.");
        expiration = setTimeout(
          () => {
            console.log("Google verification expired. Opening a fresh link.");
            openFreshLink();
          },
          10 * 60 * 1000,
        ).unref();
        response.writeHead(303, {
          Location: start + "/continue",
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
        });
        return response.end();
      }
      if (request.method !== "GET" || url.pathname !== callback || !pending) {
        return respond(
          response,
          410,
          "<h1>Verification link unavailable</h1><p>Use the latest tab opened by the local verifier. A verification link can only be submitted once.</p>",
        );
      }
      const { email, transaction } = pending;
      if (url.searchParams.get("state") !== JSON.parse(transaction).state) {
        console.log("Ignored a stale or unmatched Google callback.");
        return respond(
          response,
          410,
          "<h1>Verification response unavailable</h1><p>Continue in the latest verification tab.</p>",
        );
      }
      pending = undefined;
      clearTimeout(expiration);
      console.log("One-time Google callback received.");
      const identity = await verify(url, transaction);
      if (!identity || identity.email !== email)
        throw new Error("Owner identity did not match");
      await save(identity.email, identity.subject);
      respond(
        response,
        200,
        "<h1>Owner verified</h1><p>The local configuration was saved. You can close this tab.</p>",
      );
      console.log("Google owner verified. Local configuration saved.");
      server.close();
    } catch {
      respond(
        response,
        400,
        "<h1>Verification failed</h1><p>Check the registered loopback redirect and use only the approved Google account in the new verification tab.</p>",
      );
      console.error(
        "Google owner verification failed. No owner values were printed.",
      );
      openFreshLink();
    }
  });
  server.on("close", () => clearTimeout(expiration));
  return { server, openFreshLink };
}

async function main() {
  execFileSync("git", ["check-ignore", "-q", envPath], { stdio: "ignore" });
  const local = parseEnv(await readFile(envPath, "utf8"));
  if (local.CMS_OWNER_EMAIL && local.CMS_GOOGLE_OWNER_SUBJECT) {
    console.log(
      "Staging owner verification is already configured. The loopback callback is inactive.",
    );
    return;
  }
  const {
    CMS_GOOGLE_CLIENT_ID: clientId,
    CMS_GOOGLE_CLIENT_SECRET: clientSecret,
  } = local;
  if (!clientId || !clientSecret)
    throw new Error("Missing Google client credentials");
  const credentials = { clientId, clientSecret };
  const { server, openFreshLink } = createOwnerVerifier({
    open(url) {
      // Pass the exact trusted loopback URL to the Windows default browser.
      const command = Buffer.from(
        `Start-Process -FilePath '${url}'`,
        "utf16le",
      ).toString("base64");
      execFile(
        "powershell.exe",
        ["-NoProfile", "-EncodedCommand", command],
        { windowsHide: true },
        (error) => {
          if (error)
            console.error("Could not open the browser for owner verification.");
        },
      );
    },
    authorize: (email) =>
      googleAuthorization(credentials, origin + callback, email),
    verify: (url, transaction) =>
      verifyGoogleCallback(credentials, url, transaction),
    save: saveOwner,
  });
  server.on("error", () => {
    console.error("Could not listen on the verification loopback port.");
    process.exitCode = 1;
  });
  server.listen(43179, "127.0.0.1", () => {
    console.log(
      "Local owner verification is ready. Complete it in the browser window.",
    );
    openFreshLink();
  });
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  void main().catch(() => {
    console.error(
      "Could not start owner verification. Check the ignored staging environment file.",
    );
    process.exitCode = 1;
  });
