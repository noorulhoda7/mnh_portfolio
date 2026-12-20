# MNH Phase 5G staging verification

## Neon staging

- Provisioned dedicated Free project `mnh-staging` (`bitter-recipe-52052500`) and database `mnh_staging` on PostgreSQL 17 in Singapore. The organization reported the Free plan and listed two existing projects before provisioning. [Neon pricing](https://neon.com/pricing)
- Verified the direct `mnh_migrator` and pooled `mnh_runtime` connections with full TLS verification and checked the database and role returned by PostgreSQL. The scoped runtime role can access app tables and lacks schema creation permission. Connection strings are in the Git-ignored `.env.staging.local`.
- Applied the CMS foundation, local media and editorial media migrations. Prisma reported the staging schema up to date.
- The guarded staging import created 10 projects and 14 editorial sections. A second run created zero. The runtime connection verified 10 published projects, 14 published sections and one revision per record. Admin and media tables were empty.

```powershell
node --env-file=.env.staging.local node_modules/prisma/build/index.js migrate status
node --env-file=.env.staging.local node_modules/prisma/build/index.js migrate deploy
node --env-file=.env.staging.local node_modules/tsx/dist/cli.mjs prisma/seed.ts --staging
```

The staging seed requires explicit opt-in, the pinned direct endpoint, the dedicated database and migration role, full TLS and indexing disabled. It checks the connected database and role before importing. Default seed usage remains loopback-only.

## Approval checkpoint

Neon setup is complete. Cloudflare staging setup, Google OAuth, and hosted CMS, media and performance checks await separate approval. All database changes were confined to the dedicated staging project.
