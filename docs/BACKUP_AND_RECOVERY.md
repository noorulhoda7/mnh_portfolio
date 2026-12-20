# Backup and recovery

Back up PostgreSQL with a direct connection and a restricted backup role. Use a protected PostgreSQL service configuration and credential store. Keep database exports outside the repository and encrypt them at rest. Confirm that the selected provider's restore history and retention match the intended recovery window. [PostgreSQL backup and restore](https://www.postgresql.org/docs/current/backup.html) · [Neon pricing and retention](https://neon.com/pricing)

For a local restore drill, take a custom-format dump and restore into a different empty database. The service names below are placeholders for isolated local connections.

```sh
pg_dump --dbname service=mnh_local_source --format custom --file mnh.dump
pg_restore --dbname service=mnh_local_restore --exit-on-error --no-owner mnh.dump
```

After a restore, compare project and revision counts, draft and published pointers, and the active résumé selection. Revoke restored sessions before starting an admin server. Test public projection behavior when integration exists. This procedure restores database records. Media backups must separately cover bytes, access classification and a stable mapping to database keys.

Local migrations and seed checks used disposable PostgreSQL. A dump-and-restore drill and hosted backup procedures remain pending.
