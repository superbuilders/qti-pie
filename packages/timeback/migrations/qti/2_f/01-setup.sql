SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
CREATE EXTENSION IF NOT EXISTS "pg_trgm" SCHEMA "public" VERSION "1.6";

CREATE OR REPLACE FUNCTION "qti"."__snapshot_guard"("fingerprint" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "verdict" "pg_catalog"."text";
BEGIN
  "verdict" := COALESCE((SELECT "r1"."c1" FROM (SELECT CASE WHEN NOT "r2"."complete" THEN 'migrating'::"pg_catalog"."text" WHEN "r2"."target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") THEN 'admitted'::"pg_catalog"."text" ELSE 'migrated'::"pg_catalog"."text" END FROM "qti"."__ledger_head" AS "r2" OFFSET 0) AS "r1"("c1")), 'migrated'::"pg_catalog"."text");
  IF "verdict" = 'admitted'::"pg_catalog"."text" THEN ELSE IF EXISTS (SELECT "r3"."c1" FROM (SELECT true FROM "qti"."__ledger_run" AS "r4" WHERE "r4"."__target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") OFFSET 0) AS "r3"("c1")) THEN "verdict" := 'admitted'::"pg_catalog"."text"; END IF; END IF;
  IF "verdict" = 'migrating'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a grizzle migration of this schema is running or stopped part-way' USING ERRCODE = '55Z02'::"pg_catalog"."text"; ELSIF "verdict" <> 'admitted'::"pg_catalog"."text" THEN RAISE EXCEPTION 'the latest grizzle migration of this schema is not the snapshot of this Db' USING ERRCODE = '55Z01'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text") FROM PUBLIC;

CREATE TABLE "qti"."__ledger_run" (
  "__target" "qti"."__sha256" NOT NULL,
  CONSTRAINT "__ledger_run_pk" PRIMARY KEY ("__target")
);

REVOKE ALL ON TABLE "qti"."__ledger_run" FROM PUBLIC;
