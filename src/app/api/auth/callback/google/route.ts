import { cookies } from "next/headers";
import { googleAdminConfig } from "@/features/cms/admin-config";
import {
  googleCookieOptions,
  googleTransactionCookie,
  verifyGoogleCallback,
} from "@/features/cms/google-auth";
import { establishGoogleSession } from "@/features/cms/local-auth";

const headers = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

export async function GET(request: Request) {
  const config = googleAdminConfig();
  const url = new URL(request.url);
  if (!config || url.origin !== config.origin)
    return new Response(null, { status: 404, headers });

  const jar = await cookies();
  const transaction = jar.get(googleTransactionCookie)?.value;
  jar.set(googleTransactionCookie, "", { ...googleCookieOptions, maxAge: 0 });
  let success = false;
  if (transaction) {
    try {
      const identity = await verifyGoogleCallback(config, url, transaction);
      if (identity)
        success = await establishGoogleSession(
          config,
          identity.subject,
          identity.email,
        );
    } catch {
      // Provider errors and rejected callbacks share one response.
    }
  }

  return new Response(null, {
    status: 303,
    headers: {
      ...headers,
      Location: config.origin + (success ? "/admin" : "/admin/login?error=1"),
    },
  });
}
