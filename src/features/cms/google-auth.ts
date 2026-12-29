import * as oidc from "openid-client";
import { z } from "zod";

export const googleTransactionCookie = "__Host-mnh-google-transaction";
export const googleCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 300,
};

const transactionSchema = z.object({
  state: z.string().min(32),
  nonce: z.string().min(32),
  verifier: z.string().min(43).max(128),
});

type ClientCredentials = { clientId: string; clientSecret: string };

function client(config: ClientCredentials) {
  return oidc.discovery(
    new URL("https://accounts.google.com"),
    config.clientId,
    config.clientSecret,
    oidc.ClientSecretPost(config.clientSecret),
    { execute: [oidc.enableNonRepudiationChecks] },
  );
}

export async function googleAuthorization(
  config: ClientCredentials,
  redirectUri: string,
  loginHint?: string,
) {
  const verifier = oidc.randomPKCECodeVerifier();
  const nonce = oidc.randomNonce();
  const state = oidc.randomState();
  const url = oidc.buildAuthorizationUrl(await client(config), {
    redirect_uri: redirectUri,
    scope: "openid email",
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    code_challenge_method: "S256",
    nonce,
    state,
    ...(loginHint ? { login_hint: loginHint } : {}),
  });
  return { url, transaction: JSON.stringify({ verifier, nonce, state }) };
}

export async function verifyGoogleCallback(
  config: ClientCredentials,
  url: URL,
  value: string,
) {
  const { verifier, nonce, state } = transactionSchema.parse(JSON.parse(value));
  if (url.searchParams.get("state") !== state) return null;
  const response = await oidc.authorizationCodeGrant(
    await client(config),
    url,
    {
      pkceCodeVerifier: verifier,
      expectedNonce: nonce,
      expectedState: state,
    },
  );
  const claims = response.claims();
  if (claims?.email_verified !== true || typeof claims.email !== "string")
    return null;
  return { subject: claims.sub, email: claims.email.toLowerCase() };
}
