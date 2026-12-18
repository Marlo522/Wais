\set ON_ERROR_STOP on
BEGIN;
SELECT pg_advisory_xact_lock(90127001);
SELECT NOT EXISTS (SELECT FROM wais_migrations WHERE version = 3) AS apply_migration \gset
\if :apply_migration
ALTER TABLE "AspNetUsers" ADD COLUMN "SessionVersion" bigint NOT NULL DEFAULT 0;
INSERT INTO wais_migrations VALUES (3);
\endif
COMMIT;
