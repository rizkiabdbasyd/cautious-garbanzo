# Database migration notes

This project does not enforce a single database engine. The `thread` table previously stored `cipp_results` and `annotated_components` as text.

We added two migrations in `/db/migrations` to help convert these safely:

- `0002_thread_json_postgres.sql` — For PostgreSQL. This migration creates JSONB columns, copies and casts existing text into JSONB, drops old columns, and renames the new columns to the original names.

- `0002_thread_json_sqlite.sql` — For SQLite. SQLite doesn't have a native JSON column type. This migration adds new TEXT columns (`*_json`) and copies existing values. Use `json_valid()` to validate JSON and then recreate the table to remove the old columns if desired.

Recommended steps:

1. Back up your database.
2. Run the appropriate migration for your DB engine.
3. Validate JSON for all rows (Postgres cast will fail if invalid; for SQLite use `json_valid()`).
4. After validating, you can remove the old columns (for SQLite you'll need to recreate the table without the old columns).

If you want, I can add scripts to apply these migrations automatically for common setups.
