-- Migration: Convert thread.cipp_results and thread.annotated_components to JSONB (Postgres)
-- Backup current columns, add JSONB columns, copy values casted to jsonb, then drop old columns and rename new ones.

BEGIN;

-- Add new JSONB columns
ALTER TABLE thread ADD COLUMN cipp_results_json JSONB;
ALTER TABLE thread ADD COLUMN annotated_components_json JSONB;

-- Copy data (assumes existing columns contain valid JSON text or NULL)
UPDATE thread SET cipp_results_json = cipp_results::jsonb WHERE cipp_results IS NOT NULL AND cipp_results <> '';
UPDATE thread SET annotated_components_json = annotated_components::jsonb WHERE annotated_components IS NOT NULL AND annotated_components <> '';

-- Optional: validate rows with invalid JSON (this will throw if invalid)
-- SELECT id FROM thread WHERE (cipp_results IS NOT NULL AND cipp_results <> '' AND cipp_results::jsonb IS NULL);

-- Drop the old text columns
ALTER TABLE thread DROP COLUMN cipp_results;
ALTER TABLE thread DROP COLUMN annotated_components;

-- Rename the new columns to the original names
ALTER TABLE thread RENAME COLUMN cipp_results_json TO cipp_results;
ALTER TABLE thread RENAME COLUMN annotated_components_json TO annotated_components;

COMMIT;
