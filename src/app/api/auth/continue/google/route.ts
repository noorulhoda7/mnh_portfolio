import { cookies } from "next/headers";
import { googleAdminConfig } from "@/features/cms/admin-config";
import {
  googleAuthorization,
  googleCookieOptions,
  googleTransactionCookie,
} from "@/features/cms/google-auth";

const headers = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};
const unavailable = () => new Response(null, { status: 404, headers });

export async function POST(request: Request) {
  const config = googleAdminConfig();
  if (!config || new URL(request.url).origin !== config.origin)
    return unavailable();
  if (request.headers.get("origin") !== config.origin)
    return new Response(null, { status: 403, headers });
  const authorization = await googleAuthorization(
    config,
    config.origin + "/api/auth/callback/google",
  ).catch(() => null);
  if (!authorization)
    return new Response(null, {
      status: 303,
      headers: { ...headers, Location: "/admin/login?error=1" },
    });
  (await cookies()).set(
    googleTransactionCookie,
    JSON.stringify({
      ...JSON.parse(authorization.transaction),
      authorizationUrl: authorization.url.href,
    }),
    googleCookieOptions,
  );
  return new Response(null, {
    status: 303,
    headers: { ...headers, Location: "/api/auth/continue/google" },
  });
}

export async function GET(request: Request) {
  const config = googleAdminConfig();
  if (!config || new URL(request.url).origin !== config.origin)
    return unavailable();

  let authorization: URL;
  try {
    const transaction = (await cookies()).get(googleTransactionCookie)?.value;
    if (!transaction) return unavailable();
    authorization = new URL(JSON.parse(transaction).authorizationUrl);
  } catch {
    return unavailable();
  }
  if (
    authorization.origin !== "https://accounts.google.com" ||
    authorization.pathname !== "/o/oauth2/v2/auth" ||
    authorization.username ||
    authorization.password ||
    authorization.hash ||
    authorization.searchParams.get("client_id") !== config.clientId ||
    authorization.searchParams.get("redirect_uri") !==
      config.origin + "/api/auth/callback/google"
  )
    return unavailable();

  // End the form navigation locally before navigating outside form-action 'self'.
  const href = authorization.href
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>MNH owner sign-in</title><a href="${href}" rel="noreferrer">Continue to Google</a></html>`,
    {
      headers: {
        ...headers,
        "Content-Type": "text/html; charset=utf-8",
        Refresh: `0; url=${authorization.href}`,
      },
    },
  );
}
