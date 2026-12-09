CREATE SCHEMA "check_pulls";

CREATE SCHEMA "checks";

CREATE FUNCTION "checks"."__constant_xsjpdb6j3h"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'000000F800000800000040000000B000000007060000'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__constant_xsjpdb6j3h"() FROM PUBLIC;

-- closed cells: 15 rows in 75 cells, content 9a85b60ad86930d7de8371c52a0347df4b1a8832e03f2be70fcde2084c7372b8
CREATE FUNCTION "checks"."__constant_jkeig6pe6u"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,8,9,9,10,10,11,11,12,12,13,19,20,31,32,45,46,47,48,48,49,65,66,66,67,67,68,73,74,74,75}'::bigint[];

REVOKE ALL ON FUNCTION "checks"."__constant_jkeig6pe6u"() FROM PUBLIC;

-- closed cells: 5 rows in 75 cells, content c427fae09b7804097d31fb93b1e70b8257e07cf67f56230c04504aa3309c9488
CREATE FUNCTION "checks"."__constant_gstvxrlpel"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,0,1,15,16,30,31,45,46,60,61}'::bigint[];

REVOKE ALL ON FUNCTION "checks"."__constant_gstvxrlpel"() FROM PUBLIC;

CREATE FUNCTION "checks"."__text_digest_2x5x4iwe4m"("text" "pg_catalog"."text") RETURNS "pg_catalog"."bytea"
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN "pg_catalog"."sha256"("pg_catalog"."convert_to"($1::"pg_catalog"."text", 'UTF8'::"pg_catalog"."text"));

REVOKE ALL ON FUNCTION "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text") FROM PUBLIC;

CREATE FUNCTION "checks"."__check_names_ketpnmcchy"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"gate-allow-review","gate-part-modes","record-no-custom-keys","record-readable","test-part-modes"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__check_names_ketpnmcchy"() FROM PUBLIC;

CREATE FUNCTION "checks"."__code_names_5ccfqxygq2"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"custom-key-holds-nul","custom-key-present","document-unreadable","metadata-not-object","modes-not-normal","modes-outside-subset","navigation-mode-missing","not-an-assessment-test","part-without-items","review-denied","review-not-boolean","review-scope-disagrees","section-ref-unresolved","submission-mode-missing","test-part-missing"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__code_names_5ccfqxygq2"() FROM PUBLIC;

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

CREATE FUNCTION "checks"."__code_live_f6yp6dx7tr"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFE'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__code_live_f6yp6dx7tr"() FROM PUBLIC;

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

CREATE DOMAIN "checks"."__ledger_file_name" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255) IS TRUE);

CREATE TABLE "checks"."__ledger" (
  "folder" "checks"."__ledger_file_name" NOT NULL,
  "source" "checks"."__sha256" NOT NULL,
  "target" "checks"."__sha256" NOT NULL,
  "files" integer NOT NULL,
  "meta" "checks"."__sha256" NOT NULL,
  "started" integer NOT NULL,
  CONSTRAINT "__ledger_pk" PRIMARY KEY ("folder"),
  CONSTRAINT "__ledger_files_check" CHECK (("files" >= 0) IS TRUE),
  CONSTRAINT "__ledger_started_check" CHECK (("started" >= 0) IS TRUE)
);

REVOKE ALL ON TABLE "checks"."__ledger" FROM PUBLIC;

CREATE TABLE "checks"."__ledger_files" (
  "folder" "checks"."__ledger_file_name" NOT NULL,
  "ordinal" integer NOT NULL,
  "file" "checks"."__ledger_file_name" NOT NULL,
  "digest" "checks"."__sha256" NOT NULL,
  CONSTRAINT "__ledger_files_pk" PRIMARY KEY ("folder", "ordinal"),
  CONSTRAINT "__ledger_files_ordinal_check" CHECK (("ordinal" >= 1) IS TRUE)
);

ALTER TABLE "checks"."__ledger_files" ADD CONSTRAINT "__ledger_files_folder_fk" FOREIGN KEY ("folder") REFERENCES "checks"."__ledger" ("folder") MATCH SIMPLE;

REVOKE ALL ON TABLE "checks"."__ledger_files" FROM PUBLIC;

CREATE TABLE "checks"."__ledger_head" (
  "head" boolean NOT NULL,
  "folder" "checks"."__ledger_file_name" NOT NULL,
  "target" "checks"."__sha256" NOT NULL,
  "complete" boolean NOT NULL,
  CONSTRAINT "__ledger_head_pk" PRIMARY KEY ("head"),
  CONSTRAINT "__ledger_head_row_check" CHECK (("head") IS TRUE)
);

ALTER TABLE "checks"."__ledger_head" ADD CONSTRAINT "__ledger_head_folder_fk" FOREIGN KEY ("folder") REFERENCES "checks"."__ledger" ("folder") MATCH SIMPLE;

REVOKE ALL ON TABLE "checks"."__ledger_head" FROM PUBLIC;

CREATE TABLE "checks"."__drift_proofs" (
  "object" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "ddl" "checks"."__sha256" NOT NULL,
  "description" "checks"."__sha256" NOT NULL,
  CONSTRAINT "__drift_proofs_pk" PRIMARY KEY ("object")
);

REVOKE ALL ON TABLE "checks"."__drift_proofs" FROM PUBLIC;

CREATE DOMAIN "checks"."check" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("checks"."__check_live_5s3pjckw3u"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks"."code" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("checks"."__code_live_f6yp6dx7tr"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "checks"."__row_mz2kenomjq"("p1" "checks"."check", "p2" "checks"."code") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN "pg_catalog"."width_bucket"($1::"checks"."check" * 15::bigint + $2::"checks"."code", "checks"."__constant_jkeig6pe6u"()) % 2 = 0;
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_mz2kenomjq"("checks"."check", "checks"."code") FROM PUBLIC;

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

CREATE TYPE "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_pull_aeqlclm2d7" AS ("kind" smallint, "registry" "pg_catalog"."bytea", "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_pull_aeqlclm2d7" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_pull_done_tak4ahdomq" AS ("refused" bigint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "tests" bigint, "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_pull_done_tak4ahdomq" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_pull_test_cdatvpe2i2" AS ("digest" "pg_catalog"."bytea", "registry" "pg_catalog"."bytea", "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "test" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_pull_test_cdatvpe2i2" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_ran_ikgk7i2d2d" AS ("check" smallint, "digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_ran_ikgk7i2d2d" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_refusal_zxawwqnl7j" AS ("check" smallint, "code" smallint, "digest" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "why" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_refusal_zxawwqnl7j" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_refusal_tally_osfdmtyw7x" AS ("n" bigint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "checks"."__delta_olds_refusal_tally_osfdmtyw7x" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_refused_record_6xtg3j6ysk" AS ("digest" "pg_catalog"."bytea", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "line" bigint, "reason" smallint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_refused_record_6xtg3j6ysk" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_subject_2whsr2dyb3" AS ("digest" "pg_catalog"."bytea", "gated" bigint, "ran" bigint, "refusals" bigint, "registry" "pg_catalog"."bytea", "test" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_subject_2whsr2dyb3" FROM PUBLIC;

CREATE TYPE "checks"."__delta_news_subject_gate_qb7bhcmvcs" AS ("digest" "pg_catalog"."bytea", "grade" smallint, "__count" smallint);

REVOKE ALL ON TYPE "checks"."__delta_news_subject_gate_qb7bhcmvcs" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7" AS ("digest" "pg_catalog"."bytea", "n" bigint);

REVOKE ALL ON TYPE "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_subject_ran_tally_7blw3kge63" AS ("digest" "pg_catalog"."bytea", "n" bigint);

REVOKE ALL ON TYPE "checks"."__delta_olds_subject_ran_tally_7blw3kge63" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp" AS ("digest" "pg_catalog"."bytea", "n" bigint);

REVOKE ALL ON TYPE "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp" FROM PUBLIC;

CREATE TYPE "checks"."__delta_olds_test_tally_mr2mxmpfxm" AS ("n" bigint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "checks"."__delta_olds_test_tally_mr2mxmpfxm" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_canonical_0631_b_953083033_b_5_p5mkljujej" AS ("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[], "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_canonical_0631_b_953083033_b_5_p5mkljujej" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_pull_test_ahyrwozhqr" AS ("__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_pull_test_ahyrwozhqr" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_ran_7ev6um4rby" AS ("__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_ran_7ev6um4rby" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_refusal_b5nl7woemz" AS ("__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_refusal_b5nl7woemz" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_refusal_tally_paki6n25gr" AS ("__delta_olds_refusal_tally_osfdmtyw7x" "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_refusal_tally_paki6n25gr" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_refused_record_efibwxv6bz" AS ("__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_refused_record_efibwxv6bz" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_subject_gate_3sqjy2gpp7" AS ("__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_subject_gate_3sqjy2gpp7" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_subject_gate_tally_kco6ack5lk" AS ("__delta_olds_subject_gate_tally_6mepjvfwn7" "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_subject_gate_tally_kco6ack5lk" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_subject_ran_tally_lrupnjkrw2" AS ("__delta_olds_subject_ran_tally_7blw3kge63" "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_subject_ran_tally_lrupnjkrw2" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_subject_refusal_tally_7k5qtlbzlc" AS ("__delta_olds_subject_refusal_tally_4zsqjserkp" "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_subject_refusal_tally_7k5qtlbzlc" FROM PUBLIC;

CREATE TYPE "checks"."__judge_netted_test_tally_6s6e3domqc" AS ("__delta_olds_test_tally_mr2mxmpfxm" "checks"."__delta_olds_test_tally_mr2mxmpfxm"[]);

REVOKE ALL ON TYPE "checks"."__judge_netted_test_tally_6s6e3domqc" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__refuse"("state" "pg_catalog"."text", "constraint_name" "pg_catalog"."text", "detail" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql VOLATILE PARALLEL SAFE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  RAISE EXCEPTION 'grizzle refused the statement' USING ERRCODE = "state", CONSTRAINT = "constraint_name", DETAIL = "detail";
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__borrow"("ids" bigint[], "exclusive" boolean[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "at" integer;
BEGIN
  FOR "at" IN SELECT DISTINCT "r1"."c1" FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r1"("c1") ORDER BY "r1"."c1" LOOP PERFORM CASE WHEN ("exclusive")["at"] THEN "pg_catalog"."pg_advisory_xact_lock"(("ids")["at"]) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(("ids")["at"]) END; END LOOP;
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

CREATE OR REPLACE FUNCTION "checks"."__claims"() RETURNS "pg_catalog"."text"
LANGUAGE plpgsql VOLATILE PARALLEL RESTRICTED SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 checks.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  RETURN (SELECT "r1"."c1" FROM (SELECT CASE WHEN "pg_catalog"."left"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 64) = "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("r2"."__secret") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65), 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") THEN "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65) ELSE ''::"pg_catalog"."text" END FROM "checks"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0::bigint) AS "r1"("c1"));
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__claims"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__enter_claims"("key" "pg_catalog"."uuid", "document" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 checks.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  IF NOT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__secret" = "key" FROM "checks"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0::bigint) AS "r1"("c1")), false) THEN RAISE EXCEPTION 'these claims are refused: the key is not this session''s secret, or no seal sealed it' USING ERRCODE = '28Z01'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."set_config"('grizzle.claims'::"pg_catalog"."text", "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("key") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "document", 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") || "document", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__seal_session"() RETURNS "pg_catalog"."uuid"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "begun" bigint;
  "sealed" "pg_catalog"."uuid";
BEGIN
  "begun" := (SELECT ("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "r1"."c11") * 1000000::numeric)::bigint FROM "pg_catalog"."pg_stat_get_activity"("pg_catalog"."pg_backend_pid"()) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"));
  INSERT INTO "checks"."__sessions" AS "r2" ("__pid", "__started", "__secret") VALUES ("pg_catalog"."pg_backend_pid"(), "begun", "pg_catalog"."gen_random_uuid"()) ON CONFLICT ("__pid") DO UPDATE SET "__started" = EXCLUDED."__started", "__secret" = EXCLUDED."__secret" WHERE "r2"."__started" <> EXCLUDED."__started" RETURNING "r2"."__secret" INTO "sealed";
  IF "pg_catalog"."num_nulls"("sealed") = 1 THEN RAISE EXCEPTION 'a session is sealed once: this one is sealed already' USING ERRCODE = '55Z05'::"pg_catalog"."text"; END IF;
  RETURN "sealed";
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__seal_session"() FROM PUBLIC;

COMMENT ON FUNCTION "checks"."__constant_xsjpdb6j3h"() IS 'closed constant 80eec971d4abf97badc1b9d376edd67f58c9b23e88c8094c33048ed23c8fb3fc';

COMMENT ON FUNCTION "checks"."__constant_jkeig6pe6u"() IS 'closed constant 9a85b60ad86930d7de8371c52a0347df4b1a8832e03f2be70fcde2084c7372b8';

COMMENT ON FUNCTION "checks"."__constant_gstvxrlpel"() IS 'closed constant c427fae09b7804097d31fb93b1e70b8257e07cf67f56230c04504aa3309c9488';

COMMENT ON FUNCTION "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text") IS 'library function textDigest (da364432aaff69eb9ff03bb55dd710826331c1394522123ddfb92b1e3d7c5ba7)';

COMMENT ON FUNCTION "checks"."__check_names_ketpnmcchy"() IS 'names of roster Check (a684384818c45f4b1f563d748be0e18776480e090776087d231376dbd8803859)';

COMMENT ON FUNCTION "checks"."__code_names_5ccfqxygq2"() IS 'names of roster Code (288835428534f9b205289ebaf21db355d6a958a9878d2f796cf9b0aa586ab1a6)';

COMMENT ON FUNCTION "checks"."__gate_grade_names_aptvx24adr"() IS 'names of roster GateGrade (a2a23c80d7e9b996182d4b2c999db187b9e94e1eac64d4fc747601b62d3ee002)';

COMMENT ON FUNCTION "checks"."__pull_kind_names_flgw5ugn3g"() IS 'names of roster PullKind (f758efbfc03651eff9e70ee37b6e1f4d90e9f4ed1d042ecce4a3b3a1cdf77707)';

COMMENT ON FUNCTION "checks"."__record_refusal_names_ktliqvm2le"() IS 'names of roster RecordRefusal (6f249f40e3bb1f4ab01a98300a7627249edb3b2ae659144c6ecb1c33bbb09e87)';

COMMENT ON FUNCTION "checks"."__check_live_5s3pjckw3u"() IS 'live codes of roster Check (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "checks"."__code_live_f6yp6dx7tr"() IS 'live codes of roster Code (6b5bb153c8aebfd5bd214cd8f923329f17400ff07cdbedb61fdc8c3f209600c6)';

COMMENT ON FUNCTION "checks"."__gate_grade_live_ecget4gpxy"() IS 'live codes of roster GateGrade (9eded03305dc3b71a9ff087d6c7dc83f77fd3ee7f4793a489bbb0b1704a87f51)';

COMMENT ON FUNCTION "checks"."__pull_kind_live_7ukl653eoy"() IS 'live codes of roster PullKind (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "checks"."__record_refusal_live_anmys5y4zp"() IS 'live codes of roster RecordRefusal (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "checks"."__row_4kaaiqgyvv"("pg_catalog"."text") IS 'row function ebd85bd6685341a45296d0e1bf0313159d9a696ae8ac78a12b363a711e3aaf0b';

COMMENT ON FUNCTION "checks"."__row_mz2kenomjq"("checks"."check", "checks"."code") IS 'row function e6df92bb73ef0f83b84cd19a8d1691324293ac8e88f9473c3a947f3c8e08ca3f';

COMMENT ON FUNCTION "checks"."__row_2qrg5vvd6w"("pg_catalog"."text") IS 'row function 0dd0159b7686e563bb841d49811456b9abf29d1d2d54abc516c563308e61f15d';

COMMENT ON DOMAIN "checks"."__domain_azhscbpabj" IS 'domain of definition 39922592cedecf769d6df372d6df99e0b82206b0bf6dacd9722d0490f83cc782';

COMMENT ON DOMAIN "checks"."__text_4f7z5e2bd6" IS 'text domain of definition 0f9fedc090782d30b6e3be7fc8368fa4f1752c27eaba3fd84e93b77454a35c07';

COMMENT ON DOMAIN "checks"."__text_dnkyev2flm" IS 'text domain of definition 3baa06dd82d23abb9d6e7f460956960508d934110a3dc677d57744ab17b1c122';

COMMENT ON DOMAIN "checks"."__text_sg6rzm6gb5" IS 'text domain of definition 8796a4f519eea31c758b558ac227f0e23ae17fed7ca557738d408f95b7a338b6';

COMMENT ON DOMAIN "checks"."__text_ptbuuwsap2" IS 'text domain of definition ece49a89bc409a189bda33a6cb35eada597be269b9a42e9f3fc53b9120704c59';

COMMENT ON TYPE "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" IS 'delta of news of __canonical_0631b953083033b5';

COMMENT ON TYPE "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" IS 'delta of olds of __canonical_0631b953083033b5';

COMMENT ON TYPE "checks"."__delta_news_pull_aeqlclm2d7" IS 'delta of news of Pull';

COMMENT ON TYPE "checks"."__delta_news_pull_done_tak4ahdomq" IS 'delta of news of PullDone';

COMMENT ON TYPE "checks"."__delta_news_pull_test_cdatvpe2i2" IS 'delta of news of PullTest';

COMMENT ON TYPE "checks"."__delta_news_ran_ikgk7i2d2d" IS 'delta of news of Ran';

COMMENT ON TYPE "checks"."__delta_news_refusal_zxawwqnl7j" IS 'delta of news of Refusal';

COMMENT ON TYPE "checks"."__delta_olds_refusal_tally_osfdmtyw7x" IS 'delta of olds of RefusalTally';

COMMENT ON TYPE "checks"."__delta_news_refused_record_6xtg3j6ysk" IS 'delta of news of RefusedRecord';

COMMENT ON TYPE "checks"."__delta_news_subject_2whsr2dyb3" IS 'delta of news of Subject';

COMMENT ON TYPE "checks"."__delta_news_subject_gate_qb7bhcmvcs" IS 'delta of news of SubjectGate';

COMMENT ON TYPE "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7" IS 'delta of olds of SubjectGateTally';

COMMENT ON TYPE "checks"."__delta_olds_subject_ran_tally_7blw3kge63" IS 'delta of olds of SubjectRanTally';

COMMENT ON TYPE "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp" IS 'delta of olds of SubjectRefusalTally';

COMMENT ON TYPE "checks"."__delta_olds_test_tally_mr2mxmpfxm" IS 'delta of olds of TestTally';

COMMENT ON TYPE "checks"."__judge_netted_canonical_0631_b_953083033_b_5_p5mkljujej" IS 'the netted deltas of __canonical_0631b953083033b5 its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_pull_test_ahyrwozhqr" IS 'the netted deltas of PullTest its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_ran_7ev6um4rby" IS 'the netted deltas of Ran its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_refusal_b5nl7woemz" IS 'the netted deltas of Refusal its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_refusal_tally_paki6n25gr" IS 'the netted deltas of RefusalTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_refused_record_efibwxv6bz" IS 'the netted deltas of RefusedRecord its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_subject_gate_3sqjy2gpp7" IS 'the netted deltas of SubjectGate its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_subject_gate_tally_kco6ack5lk" IS 'the netted deltas of SubjectGateTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_subject_ran_tally_lrupnjkrw2" IS 'the netted deltas of SubjectRanTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_subject_refusal_tally_7k5qtlbzlc" IS 'the netted deltas of SubjectRefusalTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "checks"."__judge_netted_test_tally_6s6e3domqc" IS 'the netted deltas of TestTally its netting returns to the one rule judge part that reads them';
