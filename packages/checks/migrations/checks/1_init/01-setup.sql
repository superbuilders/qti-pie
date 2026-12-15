CREATE SCHEMA "__grizzle_checks";

CREATE SCHEMA "checks_check_pulls";

CREATE SCHEMA "checks_checks";

CREATE FUNCTION "__grizzle_checks"."constant_xsjpdb6j3h"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'000000F800000800000040000000B000000007060000'::bit varying;

REVOKE ALL ON FUNCTION "__grizzle_checks"."constant_xsjpdb6j3h"() FROM PUBLIC;

-- closed cells: 15 rows in 75 cells, content 9a85b60ad86930d7de8371c52a0347df4b1a8832e03f2be70fcde2084c7372b8
CREATE FUNCTION "__grizzle_checks"."constant_jkeig6pe6u"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,8,9,9,10,10,11,11,12,12,13,19,20,31,32,45,46,47,48,48,49,65,66,66,67,67,68,73,74,74,75}'::bigint[];

REVOKE ALL ON FUNCTION "__grizzle_checks"."constant_jkeig6pe6u"() FROM PUBLIC;

-- closed cells: 5 rows in 75 cells, content c427fae09b7804097d31fb93b1e70b8257e07cf67f56230c04504aa3309c9488
CREATE FUNCTION "__grizzle_checks"."constant_gstvxrlpel"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,0,1,15,16,30,31,45,46,60,61}'::bigint[];

REVOKE ALL ON FUNCTION "__grizzle_checks"."constant_gstvxrlpel"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."text_digest_t4dd2q37je"("text" "pg_catalog"."text") RETURNS "pg_catalog"."bytea"
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN "pg_catalog"."sha256"("pg_catalog"."convert_to"($1::"pg_catalog"."text", 'UTF8'::"pg_catalog"."text"));

REVOKE ALL ON FUNCTION "__grizzle_checks"."text_digest_t4dd2q37je"("pg_catalog"."text") FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."check_names_ketpnmcchy"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"gate-allow-review","gate-part-modes","record-no-custom-keys","record-readable","test-part-modes"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "__grizzle_checks"."check_names_ketpnmcchy"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."code_names_5ccfqxygq2"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"custom-key-holds-nul","custom-key-present","document-unreadable","metadata-not-object","modes-not-normal","modes-outside-subset","navigation-mode-missing","not-an-assessment-test","part-without-items","review-denied","review-not-boolean","review-scope-disagrees","section-ref-unresolved","submission-mode-missing","test-part-missing"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "__grizzle_checks"."code_names_5ccfqxygq2"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."gate_grade_names_aptvx24adr"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"K","1","2","3","4","5","6","7","8"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "__grizzle_checks"."gate_grade_names_aptvx24adr"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."pull_kind_names_flgw5ugn3g"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"plan","subset-reading","whole-reading"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "__grizzle_checks"."pull_kind_names_flgw5ugn3g"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."record_refusal_names_ktliqvm2le"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"identifier-characters","identifier-empty","identifier-too-long"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "__grizzle_checks"."record_refusal_names_ktliqvm2le"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."check_live_5s3pjckw3u"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F8'::bit varying;

REVOKE ALL ON FUNCTION "__grizzle_checks"."check_live_5s3pjckw3u"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."code_live_f6yp6dx7tr"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFE'::bit varying;

REVOKE ALL ON FUNCTION "__grizzle_checks"."code_live_f6yp6dx7tr"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."gate_grade_live_ecget4gpxy"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FF80'::bit varying;

REVOKE ALL ON FUNCTION "__grizzle_checks"."gate_grade_live_ecget4gpxy"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."pull_kind_live_7ukl653eoy"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "__grizzle_checks"."pull_kind_live_7ukl653eoy"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."record_refusal_live_anmys5y4zp"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "__grizzle_checks"."record_refusal_live_anmys5y4zp"() FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."row_satmyic4tj"("p1" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"pg_catalog"."text") > 178956971 THEN "pg_catalog"."octet_length"($1::"pg_catalog"."text") = "pg_catalog"."char_length"($1::"pg_catalog"."text") ELSE NOT $1::"pg_catalog"."text" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"pg_catalog"."text", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "__grizzle_checks"."row_satmyic4tj"("pg_catalog"."text") FROM PUBLIC;

CREATE FUNCTION "__grizzle_checks"."row_ejux5no6ku"("p1" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN NOT $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" OR "pg_catalog"."octet_length"($1::"pg_catalog"."text") > 256;
END
$$;

REVOKE ALL ON FUNCTION "__grizzle_checks"."row_ejux5no6ku"("pg_catalog"."text") FROM PUBLIC;

CREATE DOMAIN "__grizzle_checks"."sha256" AS "pg_catalog"."bytea" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) = 32) IS TRUE);

CREATE DOMAIN "__grizzle_checks"."ledger_file_name" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255) IS TRUE);

CREATE TABLE "__grizzle_checks"."ledger" (
  "folder" "__grizzle_checks"."ledger_file_name" NOT NULL,
  "source" "__grizzle_checks"."sha256" NOT NULL,
  "target" "__grizzle_checks"."sha256" NOT NULL,
  "files" integer NOT NULL,
  "meta" "__grizzle_checks"."sha256" NOT NULL,
  "started" integer NOT NULL,
  CONSTRAINT "__ledger_pk" PRIMARY KEY ("folder"),
  CONSTRAINT "__ledger_files_check" CHECK (("files" >= 0) IS TRUE),
  CONSTRAINT "__ledger_started_check" CHECK (("started" >= 0) IS TRUE)
);

REVOKE ALL ON TABLE "__grizzle_checks"."ledger" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."ledger_files" (
  "folder" "__grizzle_checks"."ledger_file_name" NOT NULL,
  "ordinal" integer NOT NULL,
  "file" "__grizzle_checks"."ledger_file_name" NOT NULL,
  "digest" "__grizzle_checks"."sha256" NOT NULL,
  CONSTRAINT "__ledger_files_pk" PRIMARY KEY ("folder", "ordinal"),
  CONSTRAINT "__ledger_files_ordinal_check" CHECK (("ordinal" >= 1) IS TRUE)
);

ALTER TABLE "__grizzle_checks"."ledger_files" ADD CONSTRAINT "__ledger_files_folder_fk" FOREIGN KEY ("folder") REFERENCES "__grizzle_checks"."ledger" ("folder") MATCH SIMPLE;

REVOKE ALL ON TABLE "__grizzle_checks"."ledger_files" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."ledger_head" (
  "head" boolean NOT NULL,
  "folder" "__grizzle_checks"."ledger_file_name" NOT NULL,
  "target" "__grizzle_checks"."sha256" NOT NULL,
  "complete" boolean NOT NULL,
  CONSTRAINT "__ledger_head_pk" PRIMARY KEY ("head"),
  CONSTRAINT "__ledger_head_row_check" CHECK (("head") IS TRUE)
);

ALTER TABLE "__grizzle_checks"."ledger_head" ADD CONSTRAINT "__ledger_head_folder_fk" FOREIGN KEY ("folder") REFERENCES "__grizzle_checks"."ledger" ("folder") MATCH SIMPLE;

REVOKE ALL ON TABLE "__grizzle_checks"."ledger_head" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."drift_proofs" (
  "object" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "ddl" "__grizzle_checks"."sha256" NOT NULL,
  "description" "__grizzle_checks"."sha256" NOT NULL,
  CONSTRAINT "__drift_proofs_pk" PRIMARY KEY ("object")
);

REVOKE ALL ON TABLE "__grizzle_checks"."drift_proofs" FROM PUBLIC;

CREATE DOMAIN "__grizzle_checks"."domain_4rhue24ldm" AS bigint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE >= 0::bigint) IS TRUE);

CREATE DOMAIN "__grizzle_checks"."text_lkuubpsre4" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "__grizzle_checks"."text_xj2abuvygr" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE ~ '\A[a-z][\-0-9a-z]{0,62}\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "__grizzle_checks"."text_kdbckepoph" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\--9A-\[\]a-z]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "__grizzle_checks"."text_ugniunhv2k" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE ~ '\A[\u0001-\U0010FFFF]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "__grizzle_checks"."row_z45r5hy3ug"("p1" "__grizzle_checks"."text_ugniunhv2k") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"__grizzle_checks"."text_ugniunhv2k") > 178956971 THEN "pg_catalog"."octet_length"($1::"__grizzle_checks"."text_ugniunhv2k") = "pg_catalog"."char_length"($1::"__grizzle_checks"."text_ugniunhv2k") ELSE NOT $1::"__grizzle_checks"."text_ugniunhv2k" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"__grizzle_checks"."text_ugniunhv2k", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "__grizzle_checks"."row_z45r5hy3ug"("__grizzle_checks"."text_ugniunhv2k") FROM PUBLIC;

CREATE DOMAIN "checks_checks"."check" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("__grizzle_checks"."check_live_5s3pjckw3u"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks_checks"."code" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("__grizzle_checks"."code_live_f6yp6dx7tr"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "__grizzle_checks"."row_w2wghk2wf5"("p1" "checks_checks"."check", "p2" "checks_checks"."code") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN "pg_catalog"."width_bucket"($1::"checks_checks"."check" * 15::bigint + $2::"checks_checks"."code", "__grizzle_checks"."constant_jkeig6pe6u"()) % 2 = 0;
END
$$;

REVOKE ALL ON FUNCTION "__grizzle_checks"."row_w2wghk2wf5"("checks_checks"."check", "checks_checks"."code") FROM PUBLIC;

CREATE DOMAIN "checks_checks"."gate_grade" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("__grizzle_checks"."gate_grade_live_ecget4gpxy"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks_checks"."pull_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("__grizzle_checks"."pull_kind_live_7ukl653eoy"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks_checks"."record_refusal" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("__grizzle_checks"."record_refusal_live_anmys5y4zp"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "__grizzle_checks"."row_2s4rcf7ifg"("p1" "pg_catalog"."text") RETURNS "checks_checks"."record_refusal"
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN $1::"pg_catalog"."text" = ''::"pg_catalog"."text" THEN 1::smallint ELSE CASE WHEN $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" THEN 2::smallint ELSE 0::smallint END END;
END
$$;

REVOKE ALL ON FUNCTION "__grizzle_checks"."row_2s4rcf7ifg"("pg_catalog"."text") FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" AS ("source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_pull_56cnc2kns2" AS ("kind" smallint, "registry" "pg_catalog"."bytea", "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_pull_56cnc2kns2" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k" AS ("refused" bigint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "tests" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct" AS ("digest" "pg_catalog"."bytea", "registry" "pg_catalog"."bytea", "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "test" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_ran_i3t4wghaun" AS ("check" smallint, "digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_ran_i3t4wghaun" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_refusal_swqyt566k4" AS ("check" smallint, "code" smallint, "digest" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "why" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_refusal_swqyt566k4" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2" AS ("n" bigint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh" AS ("digest" "pg_catalog"."bytea", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "line" bigint, "reason" smallint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_subject_dnbbvqdrpw" AS ("digest" "pg_catalog"."bytea", "gated" bigint, "ran" bigint, "refusals" bigint, "registry" "pg_catalog"."bytea", "test" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_subject_dnbbvqdrpw" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4" AS ("digest" "pg_catalog"."bytea", "grade" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo" AS ("digest" "pg_catalog"."bytea", "n" bigint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh" AS ("digest" "pg_catalog"."bytea", "n" bigint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d" AS ("digest" "pg_catalog"."bytea", "n" bigint);

REVOKE ALL ON TYPE "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc" AS ("n" bigint, "source" bigint, "store" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_canonical_0631_b_953083033_b_5_tb64t5knwl" AS ("__delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[], "__delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_canonical_0631_b_953083033_b_5_tb64t5knwl" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_pull_test_6oslpyarxo" AS ("__delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_pull_test_6oslpyarxo" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_ran_ulp5goxn5g" AS ("__delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_ran_ulp5goxn5g" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_refusal_cz42oyrpna" AS ("__delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_refusal_cz42oyrpna" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_refusal_tally_lmywgzfin5" AS ("__delta_olds_refusal_tally_se65fy3ef2" "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_refusal_tally_lmywgzfin5" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_refused_record_7i7z4hgojh" AS ("__delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_refused_record_7i7z4hgojh" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_subject_gate_kbkb3phxxu" AS ("__delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_subject_gate_kbkb3phxxu" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_subject_gate_tally_zsfn2bz4fg" AS ("__delta_olds_subject_gate_tally_eccbn3tkfo" "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_subject_gate_tally_zsfn2bz4fg" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_subject_ran_tally_pg6zm6srfq" AS ("__delta_olds_subject_ran_tally_nhykz7nxnh" "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_subject_ran_tally_pg6zm6srfq" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_subject_refusal_tally_f357aipiww" AS ("__delta_olds_subject_refusal_tally_or3jqviy2d" "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_subject_refusal_tally_f357aipiww" FROM PUBLIC;

CREATE TYPE "__grizzle_checks"."judge_netted_test_tally_vgig6pebgr" AS ("__delta_olds_test_tally_chwnxlvzsc" "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]);

REVOKE ALL ON TYPE "__grizzle_checks"."judge_netted_test_tally_vgig6pebgr" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."refuse"("state" "pg_catalog"."text", "constraint_name" "pg_catalog"."text", "detail" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql VOLATILE PARALLEL SAFE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  RAISE EXCEPTION 'grizzle refused the statement' USING ERRCODE = "state", CONSTRAINT = "constraint_name", DETAIL = "detail";
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."borrow"("ids" bigint[], "exclusive" boolean[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "taken" "pg_catalog"."text";
BEGIN
  FOR "at" IN 1 .. "pg_catalog"."cardinality"("ids") LOOP "taken" := CASE WHEN ("exclusive")["at"] THEN "pg_catalog"."pg_advisory_xact_lock"(("ids")["at"]) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(("ids")["at"]) END::"pg_catalog"."text"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."borrow"(bigint[], boolean[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."borrow_escalating"("ids" bigint[], "exclusive" boolean[], "reserve" bigint, "bulk" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r2) JOIN_ORDER(r8@r7 r9@r7) HASH_JOIN(r9@r7) NO_GATHER(r6) NO_GATHER(r7) NO_GATHER(r10)'
AS $$
DECLARE
  "taken_id" bigint;
  "taken_exclusive" boolean;
  "taken_ids" bigint[];
  "taken_modes" boolean[];
  "taken_place" bigint;
BEGIN
  "taken_ids" := '{}'::bigint[];
  "taken_modes" := '{}'::boolean[];
  FOR "taken_id", "taken_exclusive", "taken_place" IN WITH "r1"("c1", "c2", "c3", "c4") AS (SELECT ("ids")["r3"."c3"], ("exclusive")["r3"."c3"], "r3"."c3", ("ids")["r3"."c3"] & (-281474976710656)::bigint FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r3"("c3")), "r2"("c4", "c6", "c7", "c8") AS (SELECT "r4"."c4", "r4"."c6", "r4"."c7", ("r4"."c5" + 1::bigint) * "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 1::bigint ELSE 0::bigint END) OVER () <= "pg_catalog"."current_setting"('max_locks_per_transaction'::"pg_catalog"."text")::integer - "reserve" - COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer - "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 0::bigint ELSE "r4"."c5" END) OVER () FROM (SELECT "r5"."c4", "pg_catalog"."count"(*), "pg_catalog"."min"("r5"."c3"), "r5"."c4" = ANY ("bulk") AND NOT "r5"."c4" = ANY (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]) FROM "r1" AS "r5" GROUP BY "r5"."c4") AS "r4"("c4", "c5", "c6", "c7")) SELECT DISTINCT "r6"."c1", "r6"."c2", "r6"."c3" FROM (SELECT "r7"."c1", "r7"."c2", "r7"."c3" FROM (SELECT "r8"."c1", "r8"."c2", "r8"."c3" FROM "r1" AS "r8" JOIN "r2" AS "r9" ON "r9"."c4" = "r8"."c4" WHERE NOT "r9"."c7" OR "r9"."c8" OFFSET 0) AS "r7"("c1", "c2", "c3") UNION ALL SELECT "r10"."c1", "r10"."c2", "r10"."c3" FROM (SELECT "r11"."c4", NOT "r11"."c8", "r11"."c6" FROM "r2" AS "r11" WHERE "r11"."c7" OFFSET 0) AS "r10"("c1", "c2", "c3")) AS "r6"("c1", "c2", "c3") ORDER BY "r6"."c3", "r6"."c1" LOOP PERFORM CASE WHEN "taken_id" = "taken_id" & (-281474976710656)::bigint THEN CASE WHEN "taken_exclusive" THEN "pg_catalog"."pg_advisory_xact_lock"(('"__grizzle_checks"."ledger_head"'::"pg_catalog"."regclass")::integer, ("taken_id" >> 48 & 65535::bigint)::integer) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(('"__grizzle_checks"."ledger_head"'::"pg_catalog"."regclass")::integer, ("taken_id" >> 48 & 65535::bigint)::integer) END ELSE CASE WHEN "taken_exclusive" THEN "pg_catalog"."pg_advisory_xact_lock"("taken_id") ELSE "pg_catalog"."pg_advisory_xact_lock_shared"("taken_id") END END; "taken_ids" := "taken_ids" || "taken_id"; "taken_modes" := "taken_modes" || "taken_exclusive"; END LOOP;
  PERFORM "pg_catalog"."set_config"('grizzle.__borrow_held'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + "pg_catalog"."cardinality"("taken_ids"))::"pg_catalog"."text", true), "pg_catalog"."set_config"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || ARRAY(SELECT ("taken_ids")["r12"."c1"] FROM "pg_catalog"."generate_subscripts"("taken_ids", 1) AS "r12"("c1") WHERE NOT ("taken_modes")["r12"."c1"] AND ("taken_ids")["r12"."c1"] = ("taken_ids")["r12"."c1"] & (-281474976710656)::bigint ORDER BY "r12"."c1"))::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."borrow_escalating"(bigint[], boolean[], bigint, bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."lock_protocol"() RETURNS "pg_catalog"."text"
LANGUAGE sql IMMUTABLE PARALLEL SAFE SECURITY INVOKER
RETURN 'e20a8b4ad2dba2f29e91f6c04c9f9eb71d8fbeb78349fda96837bf181a767e47'::"pg_catalog"."text";

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."lock_protocol"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."snapshot_guard"("fingerprint" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r2@r1) NO_GATHER(r2@r1) INDEX_ONLY_SCAN(r4@r3 __grizzle_checks.__ledger_run_pk) NO_GATHER(r4@r3)'
AS $$
DECLARE
  "verdict" "pg_catalog"."text";
BEGIN
  "verdict" := COALESCE((SELECT "r1"."c1" FROM (SELECT CASE WHEN NOT "r2"."complete" THEN 'migrating'::"pg_catalog"."text" WHEN "r2"."target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") THEN 'admitted'::"pg_catalog"."text" ELSE 'migrated'::"pg_catalog"."text" END FROM "__grizzle_checks"."ledger_head" AS "r2" OFFSET 0) AS "r1"("c1")), 'migrated'::"pg_catalog"."text");
  IF "verdict" = 'admitted'::"pg_catalog"."text" THEN ELSE IF EXISTS (SELECT "r3"."c1" FROM (SELECT true FROM "__grizzle_checks"."ledger_run" AS "r4" WHERE "r4"."__target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") OFFSET 0) AS "r3"("c1")) THEN "verdict" := 'admitted'::"pg_catalog"."text"; END IF; END IF;
  IF "verdict" = 'migrating'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a grizzle migration of this schema is running or stopped part-way' USING ERRCODE = '55Z02'::"pg_catalog"."text"; ELSIF "verdict" <> 'admitted'::"pg_catalog"."text" THEN RAISE EXCEPTION 'the latest grizzle migration of this schema is not the snapshot of this Db' USING ERRCODE = '55Z01'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."snapshot_guard"("pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."claims"() RETURNS "pg_catalog"."text"
LANGUAGE plpgsql VOLATILE PARALLEL RESTRICTED SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 __grizzle_checks.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  RETURN (SELECT "r1"."c1" FROM (SELECT CASE WHEN "pg_catalog"."left"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 64) = "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("r2"."__secret") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65), 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") THEN "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65) ELSE ''::"pg_catalog"."text" END FROM "__grizzle_checks"."sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1"));
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."claims"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."enter_claims"("key" "pg_catalog"."uuid", "document" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 __grizzle_checks.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  IF NOT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__secret" = "key" FROM "__grizzle_checks"."sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1")), false) THEN RAISE EXCEPTION 'these claims are refused: the key is not this session''s secret, or no seal sealed it' USING ERRCODE = '28Z01'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."set_config"('grizzle.claims'::"pg_catalog"."text", "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("key") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "document", 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") || "document", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."enter_claims"("pg_catalog"."uuid", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."seal_session"() RETURNS "pg_catalog"."uuid"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "begun" bigint;
  "sealed" "pg_catalog"."uuid";
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "pg_catalog"."pg_get_loaded_modules"() AS "r1"("c1", "c2", "c3") WHERE "r1"."c1" = 'pg_plan_advice'::"pg_catalog"."text") THEN RAISE EXCEPTION 'pg_plan_advice is not loaded in this session: a superuser loads it for the database (ALTER DATABASE ... SET session_preload_libraries = ''pg_plan_advice'') or for the server (shared_preload_libraries = ''pg_plan_advice'')' USING ERRCODE = '55Z04'::"pg_catalog"."text"; END IF;
  "begun" := (SELECT ("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "r2"."c11") * 1000000::numeric)::bigint FROM "pg_catalog"."pg_stat_get_activity"("pg_catalog"."pg_backend_pid"()) AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"));
  INSERT INTO "__grizzle_checks"."sessions" AS "r3" ("__pid", "__started", "__secret") VALUES ("pg_catalog"."pg_backend_pid"(), "begun", "pg_catalog"."gen_random_uuid"()) ON CONFLICT ("__pid") DO UPDATE SET "__started" = EXCLUDED."__started", "__secret" = EXCLUDED."__secret" WHERE "r3"."__started" <> EXCLUDED."__started" RETURNING "r3"."__secret" INTO "sealed";
  IF "pg_catalog"."num_nulls"("sealed") = 1 THEN RAISE EXCEPTION 'a session is sealed once: this one is sealed already' USING ERRCODE = '55Z05'::"pg_catalog"."text"; END IF;
  RETURN "sealed";
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."seal_session"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."truncate_guard"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  RAISE EXCEPTION 'a TRUNCATE of a table removes its rows past every law and stored relation over them' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", CONSTRAINT = '__truncate'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'delete its rows: a DELETE is judged'::"pg_catalog"."text";
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."truncate_guard"() FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."ledger_run" (
  "__target" "__grizzle_checks"."sha256" NOT NULL,
  CONSTRAINT "__ledger_run_pk" PRIMARY KEY ("__target")
);

REVOKE ALL ON TABLE "__grizzle_checks"."ledger_run" FROM PUBLIC;

COMMENT ON FUNCTION "__grizzle_checks"."constant_xsjpdb6j3h"() IS 'closed constant 80eec971d4abf97badc1b9d376edd67f58c9b23e88c8094c33048ed23c8fb3fc';

COMMENT ON FUNCTION "__grizzle_checks"."constant_jkeig6pe6u"() IS 'closed constant 9a85b60ad86930d7de8371c52a0347df4b1a8832e03f2be70fcde2084c7372b8';

COMMENT ON FUNCTION "__grizzle_checks"."constant_gstvxrlpel"() IS 'closed constant c427fae09b7804097d31fb93b1e70b8257e07cf67f56230c04504aa3309c9488';

COMMENT ON FUNCTION "__grizzle_checks"."text_digest_t4dd2q37je"("pg_catalog"."text") IS 'library function textDigest (5b799d45e1e1dfe16d79af784d61db69c85462f75c00d450340f92fd5f14b049)';

COMMENT ON FUNCTION "__grizzle_checks"."check_names_ketpnmcchy"() IS 'names of roster Check (a684384818c45f4b1f563d748be0e18776480e090776087d231376dbd8803859)';

COMMENT ON FUNCTION "__grizzle_checks"."code_names_5ccfqxygq2"() IS 'names of roster Code (288835428534f9b205289ebaf21db355d6a958a9878d2f796cf9b0aa586ab1a6)';

COMMENT ON FUNCTION "__grizzle_checks"."gate_grade_names_aptvx24adr"() IS 'names of roster GateGrade (a2a23c80d7e9b996182d4b2c999db187b9e94e1eac64d4fc747601b62d3ee002)';

COMMENT ON FUNCTION "__grizzle_checks"."pull_kind_names_flgw5ugn3g"() IS 'names of roster PullKind (f758efbfc03651eff9e70ee37b6e1f4d90e9f4ed1d042ecce4a3b3a1cdf77707)';

COMMENT ON FUNCTION "__grizzle_checks"."record_refusal_names_ktliqvm2le"() IS 'names of roster RecordRefusal (6f249f40e3bb1f4ab01a98300a7627249edb3b2ae659144c6ecb1c33bbb09e87)';

COMMENT ON FUNCTION "__grizzle_checks"."check_live_5s3pjckw3u"() IS 'live codes of roster Check (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "__grizzle_checks"."code_live_f6yp6dx7tr"() IS 'live codes of roster Code (6b5bb153c8aebfd5bd214cd8f923329f17400ff07cdbedb61fdc8c3f209600c6)';

COMMENT ON FUNCTION "__grizzle_checks"."gate_grade_live_ecget4gpxy"() IS 'live codes of roster GateGrade (9eded03305dc3b71a9ff087d6c7dc83f77fd3ee7f4793a489bbb0b1704a87f51)';

COMMENT ON FUNCTION "__grizzle_checks"."pull_kind_live_7ukl653eoy"() IS 'live codes of roster PullKind (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_checks"."record_refusal_live_anmys5y4zp"() IS 'live codes of roster RecordRefusal (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_checks"."row_satmyic4tj"("pg_catalog"."text") IS 'row function 3785360d9321446eb88560a5fba1867c5f7c9ca8812f28da1bbd8a7cc9503ef5';

COMMENT ON FUNCTION "__grizzle_checks"."row_ejux5no6ku"("pg_catalog"."text") IS 'row function 7a437f13027adbc1150c95177bef50af309e9184121db4efcb9f6fbe68253762';

COMMENT ON DOMAIN "__grizzle_checks"."domain_4rhue24ldm" IS 'domain of definition 61283aac928bbb8d77b28ebcd8f7209b7bcd7ae09df73f712c3056eb0104d4dd';

COMMENT ON DOMAIN "__grizzle_checks"."text_lkuubpsre4" IS 'text domain of definition 62b6536f69038d627ff5f8c3adcb4f3e2b8281a7aa97e17d7b251592e3850e35';

COMMENT ON DOMAIN "__grizzle_checks"."text_xj2abuvygr" IS 'text domain of definition 6d93639fabd94cb603d076ca1268c8c6f2f446b106c51edd22d495fa7e71bd18';

COMMENT ON DOMAIN "__grizzle_checks"."text_kdbckepoph" IS 'text domain of definition c94286ab6f31114474778f18de5052296b3319766efbf7835f2e98d49af29dac';

COMMENT ON DOMAIN "__grizzle_checks"."text_ugniunhv2k" IS 'text domain of definition f2db715a6fcaf62fc93450eb347b260171a02759e68fc95a607f3ed95be91138';

COMMENT ON FUNCTION "__grizzle_checks"."row_z45r5hy3ug"("__grizzle_checks"."text_ugniunhv2k") IS 'row function d9044e14947848561efcc00e2d15eab5a0e05ca7e3dd6925a52381b18781a1c0';

COMMENT ON FUNCTION "__grizzle_checks"."row_w2wghk2wf5"("checks_checks"."check", "checks_checks"."code") IS 'row function 5e18bc50221e3ef424ba6861a0cd068fdab96ec25fb30d772671889caf3378be';

COMMENT ON FUNCTION "__grizzle_checks"."row_2s4rcf7ifg"("pg_catalog"."text") IS 'row function 280aec5c8d867eebbb2923bd6b66a8be7611327ea5a2e22af6482f8bc9a8e5c2';

COMMENT ON TYPE "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" IS 'delta of news of __canonical_0631b953083033b5';

COMMENT ON TYPE "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" IS 'delta of olds of __canonical_0631b953083033b5';

COMMENT ON TYPE "__grizzle_checks"."delta_news_pull_56cnc2kns2" IS 'delta of news of Pull';

COMMENT ON TYPE "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k" IS 'delta of news of PullDone';

COMMENT ON TYPE "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct" IS 'delta of news of PullTest';

COMMENT ON TYPE "__grizzle_checks"."delta_news_ran_i3t4wghaun" IS 'delta of news of Ran';

COMMENT ON TYPE "__grizzle_checks"."delta_news_refusal_swqyt566k4" IS 'delta of news of Refusal';

COMMENT ON TYPE "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2" IS 'delta of olds of RefusalTally';

COMMENT ON TYPE "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh" IS 'delta of news of RefusedRecord';

COMMENT ON TYPE "__grizzle_checks"."delta_news_subject_dnbbvqdrpw" IS 'delta of news of Subject';

COMMENT ON TYPE "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4" IS 'delta of news of SubjectGate';

COMMENT ON TYPE "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo" IS 'delta of olds of SubjectGateTally';

COMMENT ON TYPE "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh" IS 'delta of olds of SubjectRanTally';

COMMENT ON TYPE "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d" IS 'delta of olds of SubjectRefusalTally';

COMMENT ON TYPE "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc" IS 'delta of olds of TestTally';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_canonical_0631_b_953083033_b_5_tb64t5knwl" IS 'the netted deltas of __canonical_0631b953083033b5 its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_pull_test_6oslpyarxo" IS 'the netted deltas of PullTest its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_ran_ulp5goxn5g" IS 'the netted deltas of Ran its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_refusal_cz42oyrpna" IS 'the netted deltas of Refusal its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_refusal_tally_lmywgzfin5" IS 'the netted deltas of RefusalTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_refused_record_7i7z4hgojh" IS 'the netted deltas of RefusedRecord its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_subject_gate_kbkb3phxxu" IS 'the netted deltas of SubjectGate its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_subject_gate_tally_zsfn2bz4fg" IS 'the netted deltas of SubjectGateTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_subject_ran_tally_pg6zm6srfq" IS 'the netted deltas of SubjectRanTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_subject_refusal_tally_f357aipiww" IS 'the netted deltas of SubjectRefusalTally its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_checks"."judge_netted_test_tally_vgig6pebgr" IS 'the netted deltas of TestTally its netting returns to the one rule judge part that reads them';
