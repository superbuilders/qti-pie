CREATE SCHEMA "check_pulls";

CREATE SCHEMA "checks";

-- closed cells: 5 rows in 70 cells, content 1b49e215eac1a3be69cd919f8b4f54556dfeb1e93655dfe12a1c9bd903aa7ef0
CREATE FUNCTION "checks"."__constant_lsatdepoob"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,0,1,14,15,28,29,42,43,56,57}'::bigint[];

REVOKE ALL ON FUNCTION "checks"."__constant_lsatdepoob"() FROM PUBLIC;

-- closed cells: 14 rows in 70 cells, content 2cdf2596441e525d83b1fc7c74b8872c913ee148d7a60ff332e4eccf38bec22e
CREATE FUNCTION "checks"."__constant_pead3fiji3"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,7,8,8,9,9,10,10,11,11,12,17,18,28,29,43,44,44,45,60,61,61,62,62,63,68,69,69,70}'::bigint[];

REVOKE ALL ON FUNCTION "checks"."__constant_pead3fiji3"() FROM PUBLIC;

CREATE FUNCTION "checks"."__constant_6nmxnxxdrw"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'000001F000001000000080000000600000000E0C0000'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__constant_6nmxnxxdrw"() FROM PUBLIC;

CREATE FUNCTION "checks"."__text_digest_2x5x4iwe4m"("text" "pg_catalog"."text") RETURNS "pg_catalog"."bytea"
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN "pg_catalog"."sha256"("pg_catalog"."convert_to"($1::"pg_catalog"."text", 'UTF8'::"pg_catalog"."text"));

REVOKE ALL ON FUNCTION "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text") FROM PUBLIC;

CREATE FUNCTION "checks"."__check_names_ketpnmcchy"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"gate-allow-review","gate-part-modes","record-no-custom-keys","record-readable","test-part-modes"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__check_names_ketpnmcchy"() FROM PUBLIC;

CREATE FUNCTION "checks"."__code_names_jqiwzuwdr7"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"custom-key-present","document-unreadable","metadata-not-object","modes-not-grade","modes-outside-subset","navigation-mode-missing","not-an-assessment-test","part-without-items","review-allowed","review-not-boolean","review-scope-disagrees","section-ref-unresolved","submission-mode-missing","test-part-missing"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__code_names_jqiwzuwdr7"() FROM PUBLIC;

CREATE FUNCTION "checks"."__gate_grade_names_aptvx24adr"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"K","1","2","3","4","5","6","7","8"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__gate_grade_names_aptvx24adr"() FROM PUBLIC;

CREATE FUNCTION "checks"."__pull_kind_names_flgw5ugn3g"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"plan","subset-reading","whole-reading"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__pull_kind_names_flgw5ugn3g"() FROM PUBLIC;

CREATE FUNCTION "checks"."__record_refusal_names_ktliqvm2le"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"identifier-characters","identifier-empty","identifier-too-long"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__record_refusal_names_ktliqvm2le"() FROM PUBLIC;

CREATE FUNCTION "checks"."__check_live_5s3pjckw3u"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F8'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__check_live_5s3pjckw3u"() FROM PUBLIC;

CREATE FUNCTION "checks"."__code_live_hixyerazhk"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFC'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__code_live_hixyerazhk"() FROM PUBLIC;

CREATE FUNCTION "checks"."__gate_grade_live_ecget4gpxy"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FF80'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__gate_grade_live_ecget4gpxy"() FROM PUBLIC;

CREATE FUNCTION "checks"."__pull_kind_live_7ukl653eoy"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__pull_kind_live_7ukl653eoy"() FROM PUBLIC;

CREATE FUNCTION "checks"."__record_refusal_live_anmys5y4zp"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__record_refusal_live_anmys5y4zp"() FROM PUBLIC;

CREATE FUNCTION "checks"."__row_4kaaiqgyvv"("p1" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN NOT $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" OR "pg_catalog"."octet_length"($1::"pg_catalog"."text") > 256;
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_4kaaiqgyvv"("pg_catalog"."text") FROM PUBLIC;

CREATE DOMAIN "checks"."__sha256" AS "pg_catalog"."bytea" CONSTRAINT "check" CHECK (VALUE IS NULL OR ("pg_catalog"."octet_length"(VALUE) = 32) IS TRUE);

CREATE TABLE "checks"."__ledger" (
  "folder" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "ordinal" integer NOT NULL,
  "file" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "source" "checks"."__sha256" NOT NULL,
  "target" "checks"."__sha256" NOT NULL,
  "files" integer NOT NULL,
  "digest" "checks"."__sha256" NOT NULL,
  CONSTRAINT "__ledger_pk" PRIMARY KEY ("folder", "ordinal"),
  CONSTRAINT "__ledger_ordinal_check" CHECK (("ordinal" >= 0) IS TRUE),
  CONSTRAINT "__ledger_files_check" CHECK (("files" >= 0) IS TRUE)
);

REVOKE ALL ON TABLE "checks"."__ledger" FROM PUBLIC;

CREATE TABLE "checks"."__ledger_head" (
  "head" boolean NOT NULL,
  "folder" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "target" "checks"."__sha256" NOT NULL,
  "complete" boolean NOT NULL,
  CONSTRAINT "__ledger_head_pk" PRIMARY KEY ("head"),
  CONSTRAINT "__ledger_head_row_check" CHECK (("head") IS TRUE)
);

REVOKE ALL ON TABLE "checks"."__ledger_head" FROM PUBLIC;

CREATE TABLE "checks"."__drift_proofs" (
  "object" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "ddl" "checks"."__sha256" NOT NULL,
  "description" "checks"."__sha256" NOT NULL,
  CONSTRAINT "__drift_proofs_pk" PRIMARY KEY ("object")
);

REVOKE ALL ON TABLE "checks"."__drift_proofs" FROM PUBLIC;

CREATE DOMAIN "checks"."check" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("checks"."__check_live_5s3pjckw3u"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks"."code" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("checks"."__code_live_hixyerazhk"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "checks"."__row_krajr6bahw"("p1" "checks"."check", "p2" "checks"."code") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN "pg_catalog"."width_bucket"($1::"checks"."check" * 14::bigint + $2::"checks"."code", "checks"."__constant_pead3fiji3"()) % 2 = 0;
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_krajr6bahw"("checks"."check", "checks"."code") FROM PUBLIC;

CREATE DOMAIN "checks"."gate_grade" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("checks"."__gate_grade_live_ecget4gpxy"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks"."pull_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("checks"."__pull_kind_live_7ukl653eoy"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks"."record_refusal" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("checks"."__record_refusal_live_anmys5y4zp"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "checks"."__row_2qrg5vvd6w"("p1" "pg_catalog"."text") RETURNS "checks"."record_refusal"
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN $1::"pg_catalog"."text" = ''::"pg_catalog"."text" THEN 1::smallint ELSE CASE WHEN $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" THEN 2::smallint ELSE 0::smallint END END;
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_2qrg5vvd6w"("pg_catalog"."text") FROM PUBLIC;

CREATE DOMAIN "checks"."__domain_azhscbpabj" AS bigint CONSTRAINT "check" CHECK (VALUE IS NULL OR (VALUE >= 0::bigint) IS TRUE);

CREATE DOMAIN "checks"."__text_4f7z5e2bd6" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR (VALUE ~ '\A[\u0001-\U0010FFFF]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "checks"."__text_dnkyev2flm" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "checks"."__text_sg6rzm6gb5" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR (VALUE ~ '\A[a-z][\-0-9a-z]{0,62}\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "checks"."__text_ptbuuwsap2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\--9A-\[\]a-z]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE TYPE "checks"."__delta_news_pull_cm3zdeusge" AS ("kind" smallint, "registry" "pg_catalog"."bytea", "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_pull_cm3zdeusge" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_pull_done_xmz5haq4bg" AS ("refused" bigint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "tests" bigint, "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_pull_done_xmz5haq4bg" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_pull_test_tiglot3yc4" AS ("digest" "pg_catalog"."bytea", "registry" "pg_catalog"."bytea", "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "test" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_pull_test_tiglot3yc4" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_refusal_tally_75ef4vvuv5" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "n" bigint);

REVOKE ALL ON TYPE "checks"."__delta_olds_refusal_tally_75ef4vvuv5" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_refused_record_npdgxuztij" AS ("digest" "pg_catalog"."bytea", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "line" bigint, "reason" smallint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_refused_record_npdgxuztij" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_test_tally_dua4bttqym" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "n" bigint);

REVOKE ALL ON TYPE "checks"."__delta_olds_test_tally_dua4bttqym" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_canonical_bedbaa_0792195_c_23_k6slijgwek" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_canonical_bedbaa_0792195_c_23_k6slijgwek" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_canonical_bedbaa_0792195_c_23_xlstbyfs4s" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "checks"."__delta_olds_canonical_bedbaa_0792195_c_23_xlstbyfs4s" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__refuse"("state" "pg_catalog"."text", "constraint_name" "pg_catalog"."text", "detail" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql VOLATILE PARALLEL SAFE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  RAISE EXCEPTION 'grizzle refused the statement' USING ERRCODE = "state", CONSTRAINT = "constraint_name", DETAIL = "detail";
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__borrow"("ids" bigint[], "exclusive" boolean[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1)'
AS $$
DECLARE
  "at" integer;
BEGIN
  FOR "at" IN SELECT DISTINCT "r1"."c1" FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r1"("c1") ORDER BY "r1"."c1" LOOP IF ("exclusive")["at"] THEN PERFORM "pg_catalog"."pg_advisory_xact_lock"(("ids")["at"]); ELSE PERFORM "pg_catalog"."pg_advisory_xact_lock_shared"(("ids")["at"]); END IF; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__snapshot_guard"("fingerprint" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r3@r2) NO_GATHER(r3@r2)'
AS $$
DECLARE
  "verdict" "pg_catalog"."text";
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "pg_catalog"."pg_get_loaded_modules"() AS "r1"("c1", "c2", "c3") WHERE "r1"."c1" = 'pg_plan_advice'::"pg_catalog"."text") THEN RAISE EXCEPTION 'pg_plan_advice is not loaded in this session: a superuser loads it for the database (ALTER DATABASE ... SET session_preload_libraries = ''pg_plan_advice'') or for the server (shared_preload_libraries = ''pg_plan_advice'')' USING ERRCODE = '55Z04'::"pg_catalog"."text"; END IF;
  "verdict" := COALESCE((SELECT "r2"."c1" FROM (SELECT CASE WHEN NOT "r3"."complete" THEN 'migrating'::"pg_catalog"."text" WHEN "r3"."target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") THEN 'admitted'::"pg_catalog"."text" ELSE 'migrated'::"pg_catalog"."text" END FROM "checks"."__ledger_head" AS "r3" OFFSET 0::bigint) AS "r2"("c1")), 'migrated'::"pg_catalog"."text");
  IF "verdict" = 'migrating'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a grizzle migration of this schema is running or stopped part-way' USING ERRCODE = '55Z02'::"pg_catalog"."text"; ELSIF "verdict" <> 'admitted'::"pg_catalog"."text" THEN RAISE EXCEPTION 'the latest grizzle migration of this schema is not the snapshot of this Db' USING ERRCODE = '55Z01'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text") FROM PUBLIC;
