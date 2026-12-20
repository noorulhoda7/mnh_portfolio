# Database schema

Use PostgreSQL 14 or newer with UTF-8. The Phase 5A migration initializes a fresh local database. The public site still starts without a database.

| Domain                         | Models and initial coverage                                                                                                                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity                       | `AdminUser`, `Account`, `Session`, `LoginThrottle`                                                                                                                                                    |
| Projects                       | `Project`, `ProjectRevision`, `Technology`, `ProjectTechnology`, `ProjectMedia`                                                                                                                       |
| Editorial content              | `ContentEntry` and `ContentRevision` cover profile copy, education, experience, skills, ventures, journey, philosophy, interests, impact, achievements, homepage, contacts, settings and availability |
| Relational profile scaffolding | Existing `Profile`, `SocialLink`, `Education`, `Experience` remain available. The current import uses one editorial revision per section for atomic publication                                       |
| Assets                         | `MediaAsset` tracks provider keys and publication state. `ResumeVersion` tracks approval and selection                                                                                                |
| Audit                          | `AuditLog` references the actor where available and retains the event if the actor is removed                                                                                                         |

PostgreSQL generates UUIDs with `gen_random_uuid()`. An entity's compound foreign keys constrain its revision pointers to revisions that actually belong to it. Publication checks require a public revision and timestamp when a record is published. The migration uses a partial unique index to allow one active résumé, and a check constraint requires that version to be approved. Creating a draft leaves the published pointer intact. Application publishing must update status, pointer and audit record in one transaction.

## Local migration and import

Phase 5F adds `ContentRevisionMedia`, a foreign-key relation between a revision and its referenced media. It protects portraits and certificates needed by historical revisions from deletion.

Set `DATABASE_URL` to a loopback development database connection and `DIRECT_DATABASE_URL` to its direct migration connection if credentials differ. Keep the values outside source control. Use a fresh disposable database named `mnh_test` for database tests. Confirm the terminal variables identify the intended local database before running Prisma Migrate.

```sh
npm run db:validate
npm run db:generate
npx prisma migrate deploy
npm run db:seed
npm run db:seed
npm run db:verify
```

The import validates existing typed fixtures with Zod, creates all ten projects with their roles, live links, technologies, contributions and case-study palettes, and creates fourteen editorial sections. The second run creates zero entries. The import skips existing slugs and domain keys so it preserves owner edits and unpublished states. Imported payloads exclude private credentials, unapproved assets and internal verification notes. A local database advisory lock serializes concurrent imports.

The database smoke check uses a fresh seeded database, checks publication constraints and rolls back its temporary draft. Credentials, runtime and migration roles must remain isolated across environments. Remote migration requires explicit owner authorization and a separately tested backup and restore procedure.
