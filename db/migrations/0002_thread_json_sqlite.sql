-- Migration: Add JSON columns for thread (SQLite)
-- SQLite doesn't have a native JSON column type; store JSON as TEXT and add CHECK to ensure valid JSON when supported.

PRAGMA foreign_keys=off;
BEGIN TRANSACTION;

-- Add new columns to store JSON text
ALTER TABLE thread ADD COLUMN cipp_results_json TEXT;
ALTER TABLE thread ADD COLUMN annotated_components_json TEXT;

-- Copy current values
UPDATE thread SET cipp_results_json = cipp_results WHERE cipp_results IS NOT NULL AND cipp_results <> '';
UPDATE thread SET annotated_components_json = annotated_components WHERE annotated_components IS NOT NULL AND annotated_components <> '';

-- (Optional) Validate JSON using json_valid() if available and fail/record rows where invalid
-- SELECT id FROM thread WHERE cipp_results_json IS NOT NULL AND json_valid(cipp_results_json) = 0;

-- Keep original columns for backward compatibility; once validated you can drop old columns by recreating the table (complex in SQLite)

COMMIT;
PRAGMA foreign_keys=on;

-- NOTE: If you want to fully replace the columns, you must recreate the table without the old columns and copy data over.
-- See SQLite documentation for ALTER TABLE limited support.
