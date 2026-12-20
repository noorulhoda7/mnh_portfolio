# Owner authentication

The local owner sign-in accepts a manually provisioned account and creates revocable PostgreSQL sessions. Admin routes return HTTP 404 unless both the database and the configured admin origin use loopback addresses. Run the local server on loopback. Hosted use requires the approved owner identity provider and actual Workerd integration verification.

## Provision a local owner

Start a dedicated local PostgreSQL instance, create a new development database and follow the migration commands in [Database schema](DATABASE_SCHEMA.md). Use a separate local-only password. On PowerShell 7, enter the password at the masked terminal prompt.

```powershell
$env:CMS_OWNER_EMAIL = 'owner@example.test'
$env:CMS_OWNER_PASSWORD = Read-Host -MaskInput 'Local owner password'
try {
  npm run admin:provision-local
} finally {
  Remove-Item Env:CMS_OWNER_PASSWORD -ErrorAction SilentlyContinue
}
$env:CMS_LOCAL_ADMIN_ORIGIN = 'http://127.0.0.1:3000'
npm run dev -- --hostname 127.0.0.1
```

Visit `/admin/login`. Provisioning holds a database lock and refuses to replace an existing owner. There is no registration endpoint. Credentials use scrypt with N = 65,536, r = 8, p = 2 and a random salt. The provisioning command accepts 16–128 characters and never prints the password. [OWASP password storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

## Session handling

- Server actions enforce the configured origin before mutation and use Next.js server action origin checks. The cookie is host-only, HttpOnly, SameSite Strict and scoped to `/admin`, with Secure enabled on HTTPS loopback.
- Each successful login issues a fresh random token. PostgreSQL stores its SHA-256 digest and absolute eight-hour expiry. The server checks session expiry and account disablement on privileged routes and actions.
- The session page can revoke all sessions. Sign-out revokes the current session. Successful logins, credential failures, logout and revocation write audit events without submitted addresses or passwords in failure records.
- A PostgreSQL-backed limiter allows eight attempts in a rolling-start 15-minute window and applies across processes. This is a single local-owner budget. Hosted authentication needs a separately qualified identity and rate policy.

## Hosted owner identity

Phase 5F documents the proposed Google owner subject binding and provider-managed two-step verification. The local password path remains the only enabled sign-in. [Hosted staging setup](HOSTED_STAGING_SETUP.md)

Recommend an MFA-enforced provider and an allowlist keyed on the exact issuer and immutable subject. Credentials, OAuth application creation and callback registration require owner authorization. The local credentials path deliberately requires a loopback origin and database. See the [architecture decision](CMS_ARCHITECTURE.md).

## Verify on a disposable database

Use a freshly migrated `mnh_test` database, provision its disposable owner, and start the optimized server with the loopback variables. In a separate terminal run `npx tsx scripts/verify-local-auth.ts` with the same database and origin and the disposable account credentials in the process environment. Set `MNH_PHASE5_SCREENSHOTS=artifacts/phase-5` to capture the login form. The suite deliberately expires sessions and fills the login rate limit, so reruns need a fresh test database.
