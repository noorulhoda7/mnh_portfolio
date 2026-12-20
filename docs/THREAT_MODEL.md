# CMS threat model

The local implementation protects owner sessions and PostgreSQL data. The future hosted service also needs to protect previews, unpublished content, media, résumé versions and provider credentials. A browser, request header, upload and API input are untrusted. Database and identity-provider connections are separate server-side trust boundaries.

| Threat                                       | Phase 5A and local Phase 5B controls                                                                                                                        |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unauthorized admin access                    | Off by default. Loopback database and origin required. Server-side lookup checks token digest, expiry and owner disablement                                 |
| Session theft or fixation                    | Fresh random token on sign-in, digest only in the database, HttpOnly and SameSite Strict cookie, absolute expiry, logout and revocation                     |
| Password guesses or account enumeration      | scrypt with a unique salt, constant-time comparison, dummy hash for an unknown account, generic failures and a shared PostgreSQL attempt limit              |
| Cross-site mutation                          | Require the exact configured Origin for admin writes and rely on Next.js server action origin protection as an additional check                             |
| Leak of private routes                       | No-store and noindex response policy for admin paths. No admin dependencies imported by public page components                                              |
| SQL injection                                | Prisma query builders and parameterized tagged queries. The app never executes SQL from input                                                               |
| Cross-content draft or publication reference | Composite foreign keys constrain pointers to revisions owned by the same record. Published records require publication timestamp and revision               |
| Unsafe content URLs                          | Zod restricts managed external links to HTTPS and validates email addresses separately. Seeded links are stored as data and never requested by the importer |
| Unauthorized file publication                | Local uploads and private delivery require a session. Public PDF delivery queries only the approved active version. Upload size and types are bounded       |

Hosted sign-in requires verified provider issuer and subject, MFA, secret isolation, compatible durable rate limiting and authenticated Workerd verification. Hosted media delivery, account-specific authorization, audit retention and recovery drills remain to be verified. Never publish credentials, session tokens, raw upload data or verification notes in logs.
