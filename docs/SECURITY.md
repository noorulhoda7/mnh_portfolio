# Security

## Active controls

- Administrative URLs fail closed with 404 responses by default and set noindex and private no-store headers. On an explicitly configured loopback preview, owner sign-in and session management use PostgreSQL. The public site remains read-only. [Owner authentication](AUTHENTICATION.md)
- Site configuration validates an optional HTTP origin and requires an HTTPS origin before opt-in indexing. Errors report variable names without their values.
- Security headers disable MIME sniffing and framing and restrict referrers, permissions, form destinations and object embedding. The baseline CSP permits Next.js bootstrap scripts. A strict script policy requires a separate Worker and rendering compatibility review.
- Typed content renders as React text. External links allow HTTPS and mailto. The structured data script escapes opening angle brackets. Source-controlled environment documentation uses illustrative values.
- Theme preference stays in browser storage. Public contact is via owner-approved links. No application database or media credentials are needed.

## Gates for privileged features

Use a stable OAuth/identity provider and require verified owner identity, MFA and server-side authorization on every admin page, mutation and API handler. Store session secrets in the Worker secret store with separate preview and production values. Where app-managed sessions are used, rotate and revoke them, store only a digest and use Secure, HttpOnly and appropriately scoped SameSite cookies. Treat any access proxy as defense in depth unless the origin validates the issuer, audience, signature and expiry itself.

Validate write payloads on the server using explicit Zod schemas. Enforce CSRF tokens or verified same-origin requests for authenticated writes, including login flows as applicable. Rate limit auth, enquiry and upload endpoints with a durable provider-backed limiter and test burst and replay behavior. Sanitize parsed rich text with an allowlist before publishing. Redact credentials, cookies, message bodies and unnecessary identifiers from logs.

Sign uploads server-side after authorization, bound file type and size, verify signatures and actual media format, and isolate unpublished assets from public delivery. Log significant privileged actions without copying secret or personal payloads. These gates precede enabling write routes.
