CREATE SCHEMA "rubrics";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
CREATE EXTENSION IF NOT EXISTS "pg_trgm" SCHEMA "public" VERSION "1.6";

CREATE FUNCTION "qti"."__combine_kind_names_csqxvbvomc"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"weighted","all-of-any-of","k-of-n"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"() FROM PUBLIC;

CREATE FUNCTION "qti"."__criterion_role_names_trnq3jskai"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"required","optional"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__criterion_role_names_trnq3jskai"() FROM PUBLIC;

CREATE FUNCTION "qti"."__rubric_form_names_a6d5oeeilg"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"criteria","grading-prompt"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "qti"."__rubric_form_names_a6d5oeeilg"() FROM PUBLIC;

CREATE FUNCTION "qti"."__combine_kind_live_x2jxb76i5k"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__combine_kind_live_x2jxb76i5k"() FROM PUBLIC;

CREATE FUNCTION "qti"."__criterion_role_live_76yqwisawv"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__criterion_role_live_76yqwisawv"() FROM PUBLIC;

CREATE FUNCTION "qti"."__rubric_form_live_pnn3qc62xh"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'C0'::bit varying;

REVOKE ALL ON FUNCTION "qti"."__rubric_form_live_pnn3qc62xh"() FROM PUBLIC;

CREATE FUNCTION "qti"."__row_ymfsx4kffq"("p1" "pg_catalog"."bytea") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"pg_catalog"."bytea") <= 52428800 THEN "pg_catalog"."encode"($1::"pg_catalog"."bytea", 'hex'::"pg_catalog"."text") ~ '^(?:(?:0[1-9a-f]|[1-7][0-9a-f])|(?:c[2-9a-f]|d[0-9a-f])[89ab][0-9a-f]|e0[ab][0-9a-f][89ab][0-9a-f]|e[1-9a-c][89ab][0-9a-f][89ab][0-9a-f]|ed[89][0-9a-f][89ab][0-9a-f]|e[ef][89ab][0-9a-f][89ab][0-9a-f]|f0[9ab][0-9a-f][89ab][0-9a-f][89ab][0-9a-f]|f[1-3][89ab][0-9a-f][89ab][0-9a-f][89ab][0-9a-f]|f48[0-9a-f][89ab][0-9a-f][89ab][0-9a-f])*$'::"pg_catalog"."text" ELSE false END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_ymfsx4kffq"("pg_catalog"."bytea") FROM PUBLIC;

CREATE FUNCTION "qti"."__row_op2fjozk55"("p1" "pg_catalog"."bytea") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"pg_catalog"."bytea") <= 103026754 THEN "pg_catalog"."encode"($1::"pg_catalog"."bytea", 'hex'::"pg_catalog"."text") ~ '^(?:(?:0[1-9a-f]|[1-7][0-9a-f])|(?:c[2-9a-f]|d[0-9a-f])[89ab][0-9a-f]|e0[ab][0-9a-f][89ab][0-9a-f]|e[1-9a-c][89ab][0-9a-f][89ab][0-9a-f]|ed[89][0-9a-f][89ab][0-9a-f]|e[ef][89ab][0-9a-f][89ab][0-9a-f]|f0[9ab][0-9a-f][89ab][0-9a-f][89ab][0-9a-f]|f[1-3][89ab][0-9a-f][89ab][0-9a-f][89ab][0-9a-f]|f48[0-9a-f][89ab][0-9a-f][89ab][0-9a-f])*$'::"pg_catalog"."text" ELSE false END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_op2fjozk55"("pg_catalog"."bytea") FROM PUBLIC;

CREATE DOMAIN "qti"."__text_elx76ai3a6" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 255 AND VALUE ~ '\A[\u0001-\U0010FFFF]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_xz2yn2yzat"("p1" "qti"."__text_elx76ai3a6") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_elx76ai3a6") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_elx76ai3a6") = "pg_catalog"."char_length"($1::"qti"."__text_elx76ai3a6") ELSE NOT $1::"qti"."__text_elx76ai3a6" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_elx76ai3a6", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_xz2yn2yzat"("qti"."__text_elx76ai3a6") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_meta_drive_path_lqbljqu7uj" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_meta_match_all_path_i2kxscumq2" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_meta_match_any_path_dv4xw5g7zu" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__param_meta_path_6vg3t6b3dj" AS "qti"."__text_my2el2mew7";

CREATE DOMAIN "qti"."__text_kwnrwtclhq" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (VALUE ~ '\A[\!-\uFFFD\U00010000-\U0010FFFF](?:[\u0009\u000A -\uFFFD\U00010000-\U0010FFFF]*[\!-\uFFFD\U00010000-\U0010FFFF])?\Z'::"pg_catalog"."text") IS TRUE);

CREATE FUNCTION "qti"."__row_flwr7f6qmd"("p1" "qti"."__text_kwnrwtclhq") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"qti"."__text_kwnrwtclhq") > 178956971 THEN "pg_catalog"."octet_length"($1::"qti"."__text_kwnrwtclhq") = "pg_catalog"."char_length"($1::"qti"."__text_kwnrwtclhq") ELSE NOT $1::"qti"."__text_kwnrwtclhq" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"qti"."__text_kwnrwtclhq", 'NFC'::"pg_catalog"."text") END;
END
$$;

REVOKE ALL ON FUNCTION "qti"."__row_flwr7f6qmd"("qti"."__text_kwnrwtclhq") FROM PUBLIC;

CREATE DOMAIN "qti"."__param_title_mzbck3hvzp" AS "qti"."__text_avfs7tfm26";

CREATE DOMAIN "qti"."__text_it4ljxdoa4" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR ("pg_catalog"."octet_length"(VALUE) <= 8) IS TRUE);

CREATE DOMAIN "qti"."__param_match_all_clause_zxamc7xvvr" AS "qti"."__text_it4ljxdoa4";

CREATE DOMAIN "qti"."__param_match_any_clause_zgvw667aqn" AS "qti"."__text_it4ljxdoa4";

CREATE DOMAIN "qti"."__param_meta_drive_clause_thqgtbm4hh" AS "qti"."__text_it4ljxdoa4";

CREATE DOMAIN "qti"."__param_meta_match_all_clause_mj7xto32id" AS "qti"."__text_it4ljxdoa4";

CREATE DOMAIN "qti"."__param_meta_match_any_clause_zhws63lv3p" AS "qti"."__text_it4ljxdoa4";

CREATE DOMAIN "qti"."__param_raw_xml_all_clause_qwip3q7euc" AS "qti"."__text_it4ljxdoa4";

CREATE DOMAIN "qti"."__param_raw_xml_any_clause_l2bylhhgcg" AS "qti"."__text_it4ljxdoa4";

CREATE DOMAIN "qti"."__param_meta_value_xt5eflynm6" AS "qti"."__text_rq2ysxttxs";

CREATE DOMAIN "rubrics"."combine_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__combine_kind_live_x2jxb76i5k"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "rubrics"."criterion_role" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__criterion_role_live_76yqwisawv"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "rubrics"."rubric_form" AS smallint CONSTRAINT "check" CHECK (VALUE IS NOT DISTINCT FROM NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("qti"."__rubric_form_live_pnn3qc62xh"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE TYPE "qti"."__delta_news_rubric_all_any_bgwl62wf5c" AS ("family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "points" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_rubric_all_any_bgwl62wf5c" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_rubric_k_of_n_kmh4q4x5yn" AS ("family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "k" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_rubric_k_of_n_kmh4q4x5yn" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_rubric_role_ua6y5dycvd" AS ("criterion" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "role" smallint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_rubric_role_ua6y5dycvd" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_rubric_version_nh5xkhqdwa" AS ("body" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "combine" smallint, "digest" "pg_catalog"."bytea", "family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "form" smallint, "model" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_rubric_version_nh5xkhqdwa" FROM PUBLIC;

CREATE TYPE "qti"."__delta_news_rubric_weight_fffwxjzmjq" AS ("criterion" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "version" bigint, "weight" bigint, "__count" smallint);

REVOKE ALL ON TYPE "qti"."__delta_news_rubric_weight_fffwxjzmjq" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_rubric_all_any_lufjkw6uhg" AS ("__delta_news_rubric_all_any_bgwl62wf5c" "qti"."__delta_news_rubric_all_any_bgwl62wf5c"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_rubric_all_any_lufjkw6uhg" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_rubric_k_of_n_gkyechy2qz" AS ("__delta_news_rubric_k_of_n_kmh4q4x5yn" "qti"."__delta_news_rubric_k_of_n_kmh4q4x5yn"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_rubric_k_of_n_gkyechy2qz" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_rubric_role_ojlof244qq" AS ("__delta_news_rubric_role_ua6y5dycvd" "qti"."__delta_news_rubric_role_ua6y5dycvd"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_rubric_role_ojlof244qq" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_rubric_version_4osk72goo5" AS ("__delta_news_rubric_version_nh5xkhqdwa" "qti"."__delta_news_rubric_version_nh5xkhqdwa"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_rubric_version_4osk72goo5" FROM PUBLIC;

CREATE TYPE "qti"."__judge_netted_rubric_weight_vm5fksikez" AS ("__delta_news_rubric_weight_fffwxjzmjq" "qti"."__delta_news_rubric_weight_fffwxjzmjq"[]);

REVOKE ALL ON TYPE "qti"."__judge_netted_rubric_weight_vm5fksikez" FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__borrow_counts"("tables" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "held_schema" "pg_catalog"."text";
  "held_name" "pg_catalog"."text";
  "held_oid" bigint;
  "held_key" integer;
  "held_zero" boolean;
  "held_empty" boolean;
  "held_index" "pg_catalog"."text";
BEGIN
  FOR "held_schema", "held_name", "held_oid", "held_key" IN SELECT (SELECT "r2"."c1" FROM (SELECT "r3"."nspname"::"pg_catalog"."text" FROM "pg_catalog"."pg_namespace" AS "r3" WHERE "r3"."oid" = "r1"."relnamespace" OFFSET 0) AS "r2"("c1")), "r1"."relname"::"pg_catalog"."text", "r1"."oid"::bigint, "r1"."oid"::integer FROM "pg_catalog"."pg_class" AS "r1" WHERE "r1"."oid" = ANY ("tables") ORDER BY "r1"."oid" LOOP "held_empty" := CASE WHEN "held_oid" = ('"qti"."adaptive_pool_item"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_pool_item" AS "r5" OFFSET 0) AS "r4") WHEN "held_oid" = ('"qti"."adaptive_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_ref" AS "r7" OFFSET 0) AS "r6") WHEN "held_oid" = ('"qti"."adaptive_ref_target"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_ref_target" AS "r9" OFFSET 0) AS "r8") WHEN "held_oid" = ('"qti"."adaptive_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."adaptive_section" AS "r11" OFFSET 0) AS "r10") WHEN "held_oid" = ('"timeback_stored"."body_content"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."body_content" AS "r13" OFFSET 0) AS "r12") WHEN "held_oid" = ('"timeback_stored"."body_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."body_slot" AS "r15" OFFSET 0) AS "r14") WHEN "held_oid" = ('"timeback_stored"."change_revision"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."change_revision" AS "r17" OFFSET 0) AS "r16") WHEN "held_oid" = ('"qti"."choice"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."choice" AS "r19" OFFSET 0) AS "r18") WHEN "held_oid" = ('"timeback_stored"."choice_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."choice_rename" AS "r21" OFFSET 0) AS "r20") WHEN "held_oid" = ('"qti"."content"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."content" AS "r23" OFFSET 0) AS "r22") WHEN "held_oid" = ('"timeback_stored"."content_json"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."content_json" AS "r25" OFFSET 0) AS "r24") WHEN "held_oid" = ('"timeback_stored"."content_raw_xml"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."content_raw_xml" AS "r27" OFFSET 0) AS "r26") WHEN "held_oid" = ('"qti"."custom_operator_call"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."custom_operator_call" AS "r29" OFFSET 0) AS "r28") WHEN "held_oid" = ('"qti"."custom_operator_definition"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."custom_operator_definition" AS "r31" OFFSET 0) AS "r30") WHEN "held_oid" = ('"qti"."custom_operator_operand"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."custom_operator_operand" AS "r33" OFFSET 0) AS "r32") WHEN "held_oid" = ('"qti"."declaration_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."declaration_name" AS "r35" OFFSET 0) AS "r34") WHEN "held_oid" = ('"qti"."digital_material"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."digital_material" AS "r37" OFFSET 0) AS "r36") WHEN "held_oid" = ('"qti"."document"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."document" AS "r39" OFFSET 0) AS "r38") WHEN "held_oid" = ('"timeback_stored"."document_change"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_change" AS "r41" OFFSET 0) AS "r40") WHEN "held_oid" = ('"timeback_stored"."document_key"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_key" AS "r43" OFFSET 0) AS "r42") WHEN "held_oid" = ('"timeback_stored"."document_metadata"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_metadata" AS "r45" OFFSET 0) AS "r44") WHEN "held_oid" = ('"timeback_stored"."document_owner"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_owner" AS "r47" OFFSET 0) AS "r46") WHEN "held_oid" = ('"qti"."document_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."document_reference" AS "r49" OFFSET 0) AS "r48") WHEN "held_oid" = ('"timeback_stored"."document_version"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."document_version" AS "r51" OFFSET 0) AS "r50") WHEN "held_oid" = ('"timeback_stored"."feedback"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback" AS "r53" OFFSET 0) AS "r52") WHEN "held_oid" = ('"timeback_stored"."feedback_question"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_question" AS "r55" OFFSET 0) AS "r54") WHEN "held_oid" = ('"timeback_stored"."feedback_question_withdrawn"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_question_withdrawn" AS "r57" OFFSET 0) AS "r56") WHEN "held_oid" = ('"timeback_stored"."feedback_text"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_text" AS "r59" OFFSET 0) AS "r58") WHEN "held_oid" = ('"timeback_stored"."feedback_withdrawn"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."feedback_withdrawn" AS "r61" OFFSET 0) AS "r60") WHEN "held_oid" = ('"qti"."foreign_prefixed_read"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."foreign_prefixed_read" AS "r63" OFFSET 0) AS "r62") WHEN "held_oid" = ('"timeback_stored"."gap_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."gap_rename" AS "r65" OFFSET 0) AS "r64") WHEN "held_oid" = ('"qti"."interaction"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."interaction" AS "r67" OFFSET 0) AS "r66") WHEN "held_oid" = ('"qti"."interaction_expected_length"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."interaction_expected_length" AS "r69" OFFSET 0) AS "r68") WHEN "held_oid" = ('"qti"."interaction_expected_lines"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."interaction_expected_lines" AS "r71" OFFSET 0) AS "r70") WHEN "held_oid" = ('"qti"."item_mode"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."item_mode" AS "r73" OFFSET 0) AS "r72") WHEN "held_oid" = ('"qti"."item_ref_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."item_ref_section" AS "r75" OFFSET 0) AS "r74") WHEN "held_oid" = ('"qti"."item_ref_trait"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."item_ref_trait" AS "r77" OFFSET 0) AS "r76") WHEN "held_oid" = ('"timeback_stored"."json_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."json_slot" AS "r79" OFFSET 0) AS "r78") WHEN "held_oid" = ('"timeback_stored"."json_slot_media"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."json_slot_media" AS "r81" OFFSET 0) AS "r80") WHEN "held_oid" = ('"qti"."late_submission"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."late_submission" AS "r83" OFFSET 0) AS "r82") WHEN "held_oid" = ('"qti"."max_attempts"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."max_attempts" AS "r85" OFFSET 0) AS "r84") WHEN "held_oid" = ('"qti"."max_time"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."max_time" AS "r87" OFFSET 0) AS "r86") WHEN "held_oid" = ('"qti"."media"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."media" AS "r89" OFFSET 0) AS "r88") WHEN "held_oid" = ('"timeback_stored"."media_absent"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_absent" AS "r91" OFFSET 0) AS "r90") WHEN "held_oid" = ('"timeback_stored"."media_address"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_address" AS "r93" OFFSET 0) AS "r92") WHEN "held_oid" = ('"timeback_stored"."media_content_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_content_name" AS "r95" OFFSET 0) AS "r94") WHEN "held_oid" = ('"timeback_stored"."media_file"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_file" AS "r97" OFFSET 0) AS "r96") WHEN "held_oid" = ('"qti"."media_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."media_reference" AS "r99" OFFSET 0) AS "r98") WHEN "held_oid" = ('"timeback_stored"."media_url"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."media_url" AS "r101" OFFSET 0) AS "r100") WHEN "held_oid" = ('"timeback_stored"."metadata_facet"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."metadata_facet" AS "r103" OFFSET 0) AS "r102") WHEN "held_oid" = ('"timeback_stored"."metadata_string"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."metadata_string" AS "r105" OFFSET 0) AS "r104") WHEN "held_oid" = ('"qti"."min_time"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."min_time" AS "r107" OFFSET 0) AS "r106") WHEN "held_oid" = ('"timeback_stored"."module_path"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."module_path" AS "r109" OFFSET 0) AS "r108") WHEN "held_oid" = ('"qti"."normal_maximum"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."normal_maximum" AS "r111" OFFSET 0) AS "r110") WHEN "held_oid" = ('"qti"."operand_literal"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."operand_literal" AS "r113" OFFSET 0) AS "r112") WHEN "held_oid" = ('"qti"."operand_variable"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."operand_variable" AS "r115" OFFSET 0) AS "r114") WHEN "held_oid" = ('"qti"."outcome_external_scored"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."outcome_external_scored" AS "r117" OFFSET 0) AS "r116") WHEN "held_oid" = ('"qti"."outcome_hidden_from_candidate"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."outcome_hidden_from_candidate" AS "r119" OFFSET 0) AS "r118") WHEN "held_oid" = ('"qti"."package"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."package" AS "r121" OFFSET 0) AS "r120") WHEN "held_oid" = ('"qti"."package_manifest"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."package_manifest" AS "r123" OFFSET 0) AS "r122") WHEN "held_oid" = ('"qti"."packaged_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."packaged_reference" AS "r125" OFFSET 0) AS "r124") WHEN "held_oid" = ('"timeback_stored"."put_attempt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."put_attempt" AS "r127" OFFSET 0) AS "r126") WHEN "held_oid" = ('"timeback_stored"."raw_xml_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."raw_xml_bytes" AS "r129" OFFSET 0) AS "r128") WHEN "held_oid" = ('"timeback_stored"."reference_target"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."reference_target" AS "r131" OFFSET 0) AS "r130") WHEN "held_oid" = ('"timeback_stored"."repaired_revision"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."repaired_revision" AS "r133" OFFSET 0) AS "r132") WHEN "held_oid" = ('"timeback_stored"."response_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."response_rename" AS "r135" OFFSET 0) AS "r134") WHEN "held_oid" = ('"timeback_stored"."response_shape"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."response_shape" AS "r137" OFFSET 0) AS "r136") WHEN "held_oid" = ('"timeback_stored"."response_value_shift"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."response_value_shift" AS "r139" OFFSET 0) AS "r138") WHEN "held_oid" = ('"timeback_stored"."revision_floor"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."revision_floor" AS "r141" OFFSET 0) AS "r140") WHEN "held_oid" = ('"rubrics"."rubric_all_any"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_all_any" AS "r143" OFFSET 0) AS "r142") WHEN "held_oid" = ('"rubrics"."rubric_applied"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_applied" AS "r145" OFFSET 0) AS "r144") WHEN "held_oid" = ('"qti"."rubric_block_view"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."rubric_block_view" AS "r147" OFFSET 0) AS "r146") WHEN "held_oid" = ('"rubrics"."rubric_cap"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_cap" AS "r149" OFFSET 0) AS "r148") WHEN "held_oid" = ('"rubrics"."rubric_criterion"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_criterion" AS "r151" OFFSET 0) AS "r150") WHEN "held_oid" = ('"rubrics"."rubric_k_of_n"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_k_of_n" AS "r153" OFFSET 0) AS "r152") WHEN "held_oid" = ('"rubrics"."rubric_role"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_role" AS "r155" OFFSET 0) AS "r154") WHEN "held_oid" = ('"rubrics"."rubric_use"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_use" AS "r157" OFFSET 0) AS "r156") WHEN "held_oid" = ('"rubrics"."rubric_version"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_version" AS "r159" OFFSET 0) AS "r158") WHEN "held_oid" = ('"rubrics"."rubric_weight"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "rubrics"."rubric_weight" AS "r161" OFFSET 0) AS "r160") WHEN "held_oid" = ('"qti"."scope"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."scope" AS "r163" OFFSET 0) AS "r162") WHEN "held_oid" = ('"qti"."scorer_rubric"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."scorer_rubric" AS "r165" OFFSET 0) AS "r164") WHEN "held_oid" = ('"qti"."section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."section" AS "r167" OFFSET 0) AS "r166") WHEN "held_oid" = ('"qti"."section_shuffle"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."section_shuffle" AS "r169" OFFSET 0) AS "r168") WHEN "held_oid" = ('"qti"."session_control"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."session_control" AS "r171" OFFSET 0) AS "r170") WHEN "held_oid" = ('"timeback_stored"."source_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."source_bytes" AS "r173" OFFSET 0) AS "r172") WHEN "held_oid" = ('"timeback_stored"."source_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."source_slot" AS "r175" OFFSET 0) AS "r174") WHEN "held_oid" = ('"timeback_stored"."structure_attribute"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_attribute" AS "r177" OFFSET 0) AS "r176") WHEN "held_oid" = ('"timeback_stored"."structure_item_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_item_ref" AS "r179" OFFSET 0) AS "r178") WHEN "held_oid" = ('"timeback_stored"."structure_nested_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_nested_ref" AS "r181" OFFSET 0) AS "r180") WHEN "held_oid" = ('"timeback_stored"."structure_outcome"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_outcome" AS "r183" OFFSET 0) AS "r182") WHEN "held_oid" = ('"timeback_stored"."structure_part"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_part" AS "r185" OFFSET 0) AS "r184") WHEN "held_oid" = ('"timeback_stored"."structure_rule"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_rule" AS "r187" OFFSET 0) AS "r186") WHEN "held_oid" = ('"timeback_stored"."structure_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."structure_section" AS "r189" OFFSET 0) AS "r188") WHEN "held_oid" = ('"qti"."subsection"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."subsection" AS "r191" OFFSET 0) AS "r190") WHEN "held_oid" = ('"qti"."test_identifier"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_identifier" AS "r193" OFFSET 0) AS "r192") WHEN "held_oid" = ('"qti"."test_member"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_member" AS "r195" OFFSET 0) AS "r194") WHEN "held_oid" = ('"qti"."test_part"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_part" AS "r197" OFFSET 0) AS "r196") WHEN "held_oid" = ('"qti"."test_part_title"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_part_title" AS "r199" OFFSET 0) AS "r198") WHEN "held_oid" = ('"qti"."test_root"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."test_root" AS "r201" OFFSET 0) AS "r200") WHEN "held_oid" = ('"timeback_stored"."test_structure"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."test_structure" AS "r203" OFFSET 0) AS "r202") WHEN "held_oid" = ('"timeback_stored"."test_tool"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."test_tool" AS "r205" OFFSET 0) AS "r204") WHEN "held_oid" = ('"timeback_stored"."test_tools"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."test_tools" AS "r207" OFFSET 0) AS "r206") WHEN "held_oid" = ('"timeback_stored"."title_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."title_bytes" AS "r209" OFFSET 0) AS "r208") WHEN "held_oid" = ('"qti"."typed_declaration_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."typed_declaration_name" AS "r211" OFFSET 0) AS "r210") WHEN "held_oid" = ('"qti"."uncounting_end_attempt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."uncounting_end_attempt" AS "r213" OFFSET 0) AS "r212") WHEN "held_oid" = ('"qti"."undeliverable_test"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."undeliverable_test" AS "r215" OFFSET 0) AS "r214") WHEN "held_oid" = ('"qti"."unlimited_attempts"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti"."unlimited_attempts" AS "r217" OFFSET 0) AS "r216") WHEN "held_oid" = ('"timeback_stored"."version_document"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_document" AS "r219" OFFSET 0) AS "r218") WHEN "held_oid" = ('"timeback_stored"."version_interaction"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_interaction" AS "r221" OFFSET 0) AS "r220") WHEN "held_oid" = ('"timeback_stored"."version_item_count"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_item_count" AS "r223" OFFSET 0) AS "r222") WHEN "held_oid" = ('"timeback_stored"."version_item_type"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_item_type" AS "r225" OFFSET 0) AS "r224") WHEN "held_oid" = ('"timeback_stored"."version_json"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_json" AS "r227" OFFSET 0) AS "r226") WHEN "held_oid" = ('"timeback_stored"."version_listing"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_listing" AS "r229" OFFSET 0) AS "r228") WHEN "held_oid" = ('"timeback_stored"."version_prompt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_prompt" AS "r231" OFFSET 0) AS "r230") WHEN "held_oid" = ('"timeback_stored"."version_raw_xml"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_raw_xml" AS "r233" OFFSET 0) AS "r232") WHEN "held_oid" = ('"timeback_stored"."version_repair"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_repair" AS "r235" OFFSET 0) AS "r234") WHEN "held_oid" = ('"timeback_stored"."version_sent"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_sent" AS "r237" OFFSET 0) AS "r236") WHEN "held_oid" = ('"timeback_stored"."version_test_mode"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "timeback_stored"."version_test_mode" AS "r239" OFFSET 0) AS "r238") ELSE false END; "held_zero" := (SELECT "r240"."c1" FROM (SELECT "r241"."reltuples" = 0::real FROM "pg_catalog"."pg_class" AS "r241" WHERE "r241"."oid" = "held_oid" OFFSET 0) AS "r240"("c1")); IF "held_zero" OR "held_empty" THEN IF "pg_catalog"."pg_try_advisory_xact_lock"(1259, "held_key") THEN PERFORM "pg_catalog"."pg_restore_relation_stats"('schemaname'::"pg_catalog"."text", "held_schema", 'relname'::"pg_catalog"."text", "held_name", 'reltuples'::"pg_catalog"."text", '-1'::real); FOR "held_index" IN SELECT "r242"."relname"::"pg_catalog"."text" FROM "pg_catalog"."pg_class" AS "r242" WHERE "r242"."reltuples" = 0::real AND EXISTS (SELECT FROM (SELECT FROM "pg_catalog"."pg_index" AS "r244" WHERE "r244"."indexrelid" = "r242"."oid" AND "r244"."indrelid" = "held_oid" AND "r244"."indpred" IS NOT NULL OFFSET 0) AS "r243") ORDER BY "r242"."oid" LOOP PERFORM "pg_catalog"."pg_restore_relation_stats"('schemaname'::"pg_catalog"."text", "held_schema", 'relname'::"pg_catalog"."text", "held_index", 'reltuples'::"pg_catalog"."text", '-1'::real); END LOOP; ELSE PERFORM "pg_catalog"."pg_advisory_lock_shared"(1259, "held_key"); PERFORM "pg_catalog"."pg_advisory_unlock_shared"(1259, "held_key"); PERFORM "qti"."__borrow_counts"(ARRAY(SELECT "held_oid")); END IF; END IF; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__borrow_counts"(bigint[]) FROM PUBLIC;

COMMENT ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"() IS 'names of roster CombineKind (cfa4097959e3b8f01af155216ac132814c582f4943f88d1f92ffa6abf26d8f42)';

COMMENT ON FUNCTION "qti"."__criterion_role_names_trnq3jskai"() IS 'names of roster CriterionRole (63ea772ea326f04baba74c5ddd148c3b072d925ec23699d3648f616e5cfac634)';

COMMENT ON FUNCTION "qti"."__rubric_form_names_a6d5oeeilg"() IS 'names of roster RubricForm (cc25a789795d9c2a3e79ca6cc9351fcb0471a784c56e89bc995bbde63a704f31)';

COMMENT ON FUNCTION "qti"."__combine_kind_live_x2jxb76i5k"() IS 'live codes of roster CombineKind (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "qti"."__criterion_role_live_76yqwisawv"() IS 'live codes of roster CriterionRole (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__rubric_form_live_pnn3qc62xh"() IS 'live codes of roster RubricForm (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "qti"."__row_ymfsx4kffq"("pg_catalog"."bytea") IS 'row function 1fe4cccec7a833e96701b8746bbaf1928c145934fdc1b1dd8940bb4eb2543b53';

COMMENT ON FUNCTION "qti"."__row_op2fjozk55"("pg_catalog"."bytea") IS 'row function 5d8aebf8d2bab32b81196a4690577c40e7a1d3fc63a04718b6b3d9fc7ade0984';

COMMENT ON DOMAIN "qti"."__text_elx76ai3a6" IS 'text domain of definition 64495cc3aa22756e3a8bfc12db4fc182cbdc902f4f08706b21fe6a29e11cb010';

COMMENT ON FUNCTION "qti"."__row_xz2yn2yzat"("qti"."__text_elx76ai3a6") IS 'row function 009660763f9d5c7f84def03f6b0ed82a01191925729efd5a92007a4f76aabfec';

COMMENT ON DOMAIN "qti"."__param_meta_drive_path_lqbljqu7uj" IS 'pattern domain of parameter metaDrive.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_meta_match_all_path_i2kxscumq2" IS 'pattern domain of parameter metaMatchAll.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_meta_match_any_path_dv4xw5g7zu" IS 'pattern domain of parameter metaMatchAny.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__param_meta_path_6vg3t6b3dj" IS 'pattern domain of parameter metaPath of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "qti"."__text_kwnrwtclhq" IS 'text domain of definition 7d1460c641fc6c7ecebd38959ab7a29049a88af34566f786d424df74477a5366';

COMMENT ON FUNCTION "qti"."__row_flwr7f6qmd"("qti"."__text_kwnrwtclhq") IS 'row function f0336963ac4a46242fdb84c198e3cd95a3f52f2e62e2061d7ab7917e40ceadb9';

COMMENT ON DOMAIN "qti"."__param_title_mzbck3hvzp" IS 'pattern domain of parameter title of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "qti"."__text_it4ljxdoa4" IS 'text domain of definition d82d9352f8d9e00688f4938432c7a2babde39c7f8f7d6a4739fa2d57a7b0d2f5';

COMMENT ON DOMAIN "qti"."__param_match_all_clause_zxamc7xvvr" IS 'pattern domain of parameter matchAll.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "qti"."__param_match_any_clause_zgvw667aqn" IS 'pattern domain of parameter matchAny.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "qti"."__param_meta_drive_clause_thqgtbm4hh" IS 'pattern domain of parameter metaDrive.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "qti"."__param_meta_match_all_clause_mj7xto32id" IS 'pattern domain of parameter metaMatchAll.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "qti"."__param_meta_match_any_clause_zhws63lv3p" IS 'pattern domain of parameter metaMatchAny.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "qti"."__param_raw_xml_all_clause_qwip3q7euc" IS 'pattern domain of parameter rawXmlAll.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "qti"."__param_raw_xml_any_clause_l2bylhhgcg" IS 'pattern domain of parameter rawXmlAny.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "qti"."__param_meta_value_xt5eflynm6" IS 'pattern domain of parameter metaValue of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON TYPE "qti"."__delta_news_rubric_all_any_bgwl62wf5c" IS 'delta of news of RubricAllAny';

COMMENT ON TYPE "qti"."__delta_news_rubric_k_of_n_kmh4q4x5yn" IS 'delta of news of RubricKOfN';

COMMENT ON TYPE "qti"."__delta_news_rubric_role_ua6y5dycvd" IS 'delta of news of RubricRole';

COMMENT ON TYPE "qti"."__delta_news_rubric_version_nh5xkhqdwa" IS 'delta of news of RubricVersion';

COMMENT ON TYPE "qti"."__delta_news_rubric_weight_fffwxjzmjq" IS 'delta of news of RubricWeight';

COMMENT ON TYPE "qti"."__judge_netted_rubric_all_any_lufjkw6uhg" IS 'the netted deltas of RubricAllAny its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_rubric_k_of_n_gkyechy2qz" IS 'the netted deltas of RubricKOfN its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_rubric_role_ojlof244qq" IS 'the netted deltas of RubricRole its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_rubric_version_4osk72goo5" IS 'the netted deltas of RubricVersion its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "qti"."__judge_netted_rubric_weight_vm5fksikez" IS 'the netted deltas of RubricWeight its netting returns to the one rule judge part that reads them';
