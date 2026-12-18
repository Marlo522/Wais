\set ON_ERROR_STOP on
BEGIN;
SELECT pg_advisory_xact_lock(90127001);
SELECT NOT EXISTS (SELECT FROM wais_migrations WHERE version = 2) AS apply_migration \gset
\if :apply_migration
ALTER TABLE expenses ADD COLUMN archived boolean NOT NULL DEFAULT false;
INSERT INTO wais_migrations VALUES (2);
\endif
COMMIT;
