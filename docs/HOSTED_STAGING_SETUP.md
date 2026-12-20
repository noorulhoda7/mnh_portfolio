# Hosted staging setup

This is the owner approval checkpoint. Local Workerd and a disposable PostgreSQL server qualify the application runtime. Hosted resources, a hosted OAuth callback and account-specific limits require separate verification.

## Owner authorization

Approve a dedicated MNH staging Neon project, a separate Cloudflare staging Worker and an MFA-capable identity provider before creating resources, applying remote migrations or deploying. Keep staging indexing off. If the account cannot create another free Neon project, obtain approval for a separately administered PostgreSQL instance with its own roles and backups. Keep JanVritt, Zaien and other project databases separate.

## Database and secrets

1. After approval, create a Free Neon project named `mnh-staging` and a database dedicated to this app. Confirm current account quota and restore history. Create a migration role and a separate least-privilege runtime role.
2. Store the pooled runtime URL as `DATABASE_URL` and the direct migration URL as `DIRECT_DATABASE_URL`. Include TLS according to Neon instructions. Place local values in an ignored environment file and load them into a private terminal session. For a Cloudflare staging Worker, provision the runtime value as an encrypted Worker secret. Keep the direct migration value local. Never paste credentials into chat or put them in source or shell history.
3. Verify the direct and pooled connections to the intended dedicated database. From a terminal with the direct migration URL loaded, run `npx prisma migrate status`, then `npx prisma migrate deploy` after confirming the approved target. The seed defaults to loopback. The explicit staging import uses the direct migration URL and requires `MNH_STAGING_DIRECT_HOST` and `SITE_INDEXING=false`. See the [Phase 5G verification and commands](PHASE_5G_REPORT.md).
4. Export a backup with `pg_dump` using the direct connection outside the repository. Restore to a separate empty test database and verify public revision pointers and media. Revoke restored sessions before enabling the admin. [Backup and recovery](BACKUP_AND_RECOVERY.md) · [Neon pooling](https://neon.com/docs/connect/connection-pooling) · [Neon pricing](https://neon.com/pricing)

## Identity

The proposed approach is Google OpenID Connect via Auth.js, with Google's two-step verification enabled and verified on the owner's account. After approval, use a dedicated Google Cloud OAuth web client with an exact HTTPS callback at `https://<staging-host>/api/auth/callback/google` and add only the owner as a test user. Store the client ID, client secret and session secret in staging secret storage. The OAuth application and callback are pending.

Before enabling hosted admin, require a validated OIDC provider response and provision the single allowed Google subject out of band in the database. Use issuer and immutable subject, and require a verified email as an additional check. Do not create or link admin users during arbitrary sign-in. Qualify state, nonce, PKCE, same-origin mutations, same-host redirects, shared rate limits and revocable secure sessions. Google OAuth alone supplies no application-level MFA guarantee. If the owner requires the app to enforce a fresh second factor, qualify WebAuthn or an identity policy that supplies and enforces assurance. The loopback password flow remains available for local testing only. [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) · [Auth.js Google provider](https://authjs.dev/getting-started/providers/google) · [Auth.js runtime compatibility](https://authjs.dev/guides/edge-compatibility)

## Runtime and budgets

Build staging with `CMS_PUBLISHED_CONTENT=true` and `SITE_INDEXING=false`. Use an independent Cloudflare Worker identity, secrets and HTTPS hostname. Qualify the existing Workerd Prisma PostgreSQL adapter against the pooled endpoint before adding another adapter. The Free Worker plan documents 100,000 daily requests, 10 ms CPU per invocation and 128 MB memory. Check real CPU usage, upload processing and database cold starts before relying on free hosted operation. Confirm current free quota and applicable commercial terms in the selected accounts. [OpenNext database guide](https://opennext.js.org/cloudflare/howtos/db) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Cloudflare terms](https://www.cloudflare.com/terms/) · [Neon terms](https://neon.com/platform-terms)

Keep private media in the revocable database-backed adapter. Cloudinary is a candidate for explicitly approved public images, subject to usage, terms and delivery review. Its Free plan allows production use within its budget, while token- and cookie-based access have plan restrictions. A provider URL or previously cached copy is unsuitable for a document that must be immediately withdrawn. Verify hosted certificate, portrait and résumé behavior with synthetic files first. [Cloudinary Free plan](https://cloudinary.com/documentation/developer_onboarding_faq_free_plan) · [Cloudinary access controls](https://cloudinary.com/documentation/control_access_to_media)
