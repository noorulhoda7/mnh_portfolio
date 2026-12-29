# CMS architecture

Next.js 16.5.1 uses OpenNext 1.20.20. Prisma Client and its PostgreSQL adapter are pinned at 7.10.1. Zod validates imported and managed data at the server boundary. The default build uses approved fixtures. An explicit build option enables published PostgreSQL content.

## Persistence

Use Prisma with the PostgreSQL driver adapter for the local TCP connection. The database helper owns each adapter instance for the duration of an operation. This avoids sharing a request-owned connection across Worker invocations. Prisma generates distinct Node.js and Workerd clients. The Worker build aliases the database import to the Workerd client after the default Node client failed to initialize its query compiler in Workerd. For Neon, Prisma v7 documents a Neon adapter, and Cloudflare also supports PostgreSQL via Hyperdrive. Qualify one on the intended hosted environment and limit connections before making it the hosted default. [Prisma v7 Worker guide](https://www.prisma.io/docs/orm/v7/prisma-client/deployment/edge/deploy-to-cloudflare) · [OpenNext database guidance](https://opennext.js.org/cloudflare/howtos/db)

Use a direct URL for migrations and a pooled runtime URL where the host supports one. Keep separate database roles and credentials per environment. The runtime role requires the minimum data permissions and the migration role owns schema changes. Local migration and import commands use a database dedicated to this repository. [Neon connection pooling](https://neon.com/docs/connect/connection-pooling)

Projects retain their dedicated entity and revisions. Editorial domains use explicit Zod schemas and ordered collections in revision payloads. Draft and public revision pointers allow a section, including dependent copy and ordering, to publish together. The public repository reads published pointers and excludes internal verification notes. React deduplicates reads within a render. The repository batches editable sections in one query, uses another query for projects where needed and checks the approved résumé selection separately. Published pages and downloads read current data on each request. Fixture mode is a separate build setting. Published mode fails closed during an outage.

Set `CMS_PUBLISHED_CONTENT=true` before the Next.js or OpenNext build, then run the preview with its local `DATABASE_URL`. Use `SITE_INDEXING=false` during staging. For local CMS edits, configure the isolated admin origin separately. Protected admin controls remain available for managing publication even if a public section has no published version.

## Identity decision

Hosted staging uses Google OpenID Connect via `openid-client` and a single preprovisioned owner. It matches the issuer, immutable subject and verified email. PostgreSQL sessions store token digests and enforce expiry and revocation at privileged boundaries. The owner should enable MFA on their Google account. Verify the provider flow and session behavior in Workerd before acceptance. [Hosted staging identity](HOSTED_STAGING_SETUP.md#identity)

Cloudflare supports Web Crypto primitives, but support for a primitive does not establish that a suitably expensive password hash fits the 10 ms hosted free CPU budget. Hosted credentials authentication remains an alternative only after runtime and CPU qualification. [Workers Web Crypto](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)

## Media decision

Use isolated development storage for initial asset testing. Hosted media requires authenticated delivery for originals and derivatives, with private drafts kept behind server authorization. A signed or authenticated Cloudinary delivery path must be verified for the actual account, resource types and supported access controls before use. Keep résumé approval and active selection in PostgreSQL so the public endpoint can enforce both on delivery. [Cloudinary access control](https://cloudinary.com/documentation/control_access_to_media)
