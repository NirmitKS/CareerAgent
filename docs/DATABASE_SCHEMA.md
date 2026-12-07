# Database schema

SQLite database file: `careeragent.sqlite3` under Tauri's per-user application data directory.

## Migration 0001

- `settings`: allowlisted key/value preferences, primary key on `key`.
- `jobs`: reserved normalized job record with source and application URL columns.
- `applications`: tracked application row with a foreign key to jobs and cascade delete.
- `idx_applications_job_id`: supports application lookup by job.

The first-run app applies embedded SQLx migrations. Connections enable foreign keys and WAL. Future schema changes must append a migration; do not change a migration already applied to a user's database. Backup and restore are not implemented yet.
