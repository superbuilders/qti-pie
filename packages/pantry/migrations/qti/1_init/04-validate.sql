CREATE OR REPLACE FUNCTION "qti"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti.__test_root_pk_vsvtyf23xf) NO_GATHER(r4@r3) SEQ_SCAN(r2@r1) NO_GATHER(r2@r1) NO_GATHER(r1) INDEX_ONLY_SCAN(r8@r7 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r8@r7) SEQ_SCAN(r6@r5) NO_GATHER(r6@r5) NO_GATHER(r5) INDEX_ONLY_SCAN(r12@r11 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r12@r11) SEQ_SCAN(r10@r9) NO_GATHER(r10@r9) NO_GATHER(r9)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c18", "r1"."c19" FROM (SELECT DISTINCT "r2"."package", "r2"."path" FROM "qti"."document" AS "r2" WHERE "r2"."root" = 2::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."test_root" AS "r4" WHERE "r4"."package" = "r2"."package" AND "r4"."path" = "r2"."path" OFFSET 0) AS "r3"("c16"))) AS "r1"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_test_root_br6fecwyq4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_test_root_br6fecwyq4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r5"."c25", "r5"."c26", "r5"."c27" FROM (SELECT DISTINCT "r6"."package", "r6"."path", "r6"."start" FROM "qti"."declaration_name" AS "r6" WHERE "r6"."cardinality" <> 3::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."package" FROM "qti"."typed_declaration_name" AS "r8" WHERE "r8"."package" = "r6"."package" AND "r8"."path" = "r6"."path" AND "r8"."start" = "r6"."start" OFFSET 0) AS "r7"("c22"))) AS "r5"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __declaration_name_cardinality_in_typed_declaration_dek3izloob is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__declaration_name_cardinality_in_typed_declaration_dek3izloob'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r9"."c18", "r9"."c19" FROM (SELECT DISTINCT "r10"."package", "r10"."path" FROM "qti"."document" AS "r10" WHERE "r10"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r12"."package" FROM "qti"."item_mode" AS "r12" WHERE "r12"."package" = "r10"."package" AND "r12"."path" = "r10"."path" OFFSET 0) AS "r11"("c16"))) AS "r9"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_item_mode_sytij3f47c is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_item_mode_sytij3f47c'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_yxexlmtwjk"("__selection_news_declaration_name_cbwca3xpl2" "qti"."__delta_news_declaration_name_invtnjqemm"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c25", "r1"."c26", "r1"."c27" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5", "r2"."c6" FROM "pg_catalog"."unnest"("__selection_news_declaration_name_cbwca3xpl2") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."typed_declaration_name" AS "r4" WHERE "r4"."package" = "r2"."c4" AND "r4"."path" = "r2"."c5" AND "r4"."start" = "r2"."c6" OFFSET 0) AS "r3"("c22"))) AS "r1"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_declaration_name_cardinality_in_typed_c55vv7uc3x'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'declaration_name'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_yxexlmtwjk"("qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("__selection_news_document_226zshumkx" "qti"."__delta_news_document_42lob7emwg"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c18", "r1"."c19" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5" FROM "pg_catalog"."unnest"("__selection_news_document_226zshumkx") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."item_mode" AS "r4" WHERE "r4"."package" = "r2"."c4" AND "r4"."path" = "r2"."c5" OFFSET 0) AS "r3"("c16"))) AS "r1"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_root_in_item_mode_7y7oscusjr'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("qti"."__delta_news_document_42lob7emwg"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("__selection_news_document_mcwnl3wmen" "qti"."__delta_news_document_42lob7emwg"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti.__test_root_pk_vsvtyf23xf) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c18", "r1"."c19" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5" FROM "pg_catalog"."unnest"("__selection_news_document_mcwnl3wmen") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."test_root" AS "r4" WHERE "r4"."package" = "r2"."c4" AND "r4"."path" = "r2"."c5" OFFSET 0) AS "r3"("c16"))) AS "r1"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_root_in_test_root_bqam4cfzuw'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("qti"."__delta_news_document_42lob7emwg"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_declaration_name_6wwan65gmm"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_declaration_name_invtnjqemm") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 0::smallint INTO "__delta_news_declaration_name_invtnjqemm";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM (SELECT "r5"."cardinality", "r5"."declaration_kind", "r5"."identifier", "r5"."package", "r5"."path", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."cardinality"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."cardinality" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_declaration_name_invtnjqemm"; END IF;
  RETURN QUERY SELECT "__delta_news_declaration_name_invtnjqemm" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_declaration_name_eufo6vj5bg"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
  "__selection_news_declaration_name_cbwca3xpl2" "qti"."__delta_news_declaration_name_invtnjqemm"[];
BEGIN
  IF 0::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_declaration_name_5cr6j3tfqu"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_declaration_name_invtnjqemm"; ELSE "__delta_news_declaration_name_invtnjqemm" := '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."cardinality", "r2"."declaration_kind", "r2"."identifier", "r2"."package", "r2"."path", "r2"."start", "r2"."__count")::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r2" WHERE "r2"."cardinality" <> 3::smallint INTO "__selection_news_declaration_name_cbwca3xpl2";
  IF "pg_catalog"."cardinality"("__selection_news_declaration_name_cbwca3xpl2") > 0 THEN PERFORM "qti"."__judge_declaration_name_cardinality_in_typed_yxexlmtwjk"("__selection_news_declaration_name_cbwca3xpl2"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_declaration_name_eufo6vj5bg"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_txtjvfh62m"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_wr4bllnpbf"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", "r3"."__count")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_42lob7emwg") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 1::smallint INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."package", "r5"."path", "r5"."root", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_document_42lob7emwg"; END IF;
  RETURN QUERY SELECT "__delta_news_document_42lob7emwg" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_cvgutbhpxd"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__selection_news_document_226zshumkx" "qti"."__delta_news_document_42lob7emwg"[];
  "__selection_news_document_mcwnl3wmen" "qti"."__delta_news_document_42lob7emwg"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_document_42lob7emwg"[];
BEGIN
  IF 1::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_txtjvfh62m"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_document_42lob7emwg"; ELSE "__delta_news_document_42lob7emwg" := '{}'::"qti"."__delta_news_document_42lob7emwg"[]; END IF;
  SELECT '{}'::"qti"."__delta_news_document_42lob7emwg"[] AS "c1", '{}'::"qti"."__delta_news_document_42lob7emwg"[] AS "c2" INTO "__selection_news_document_226zshumkx", "__selection_news_document_mcwnl3wmen";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r2"."root" AS "c1", "pg_catalog"."array_agg"(("r2"."digest", "r2"."extractor", "r2"."identifier", "r2"."package", "r2"."path", "r2"."root", "r2"."__count")::"qti"."__delta_news_document_42lob7emwg") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r2" WHERE "r2"."root" IN (0::smallint, 2::smallint) GROUP BY "r2"."root" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_document_226zshumkx" := "__group_rows_1"; WHEN 2::smallint THEN "__selection_news_document_mcwnl3wmen" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_document_226zshumkx") > 0 THEN PERFORM "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("__selection_news_document_226zshumkx"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_mcwnl3wmen") > 0 THEN PERFORM "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("__selection_news_document_mcwnl3wmen"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_cvgutbhpxd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_adaptive_pool_item_z62hr33ko2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_adaptive_pool_item_z62hr33ko2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_adaptive_ref_bflkq4wyoo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_adaptive_ref_bflkq4wyoo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_adaptive_ref_target_lgsewxep6o"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_adaptive_ref_target_lgsewxep6o"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_adaptive_section_v52wvjjblj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_adaptive_section_v52wvjjblj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_choice_z37ptomsgz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_choice_z37ptomsgz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_custom_operator_call_nxgijthvpa"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_custom_operator_call_nxgijthvpa"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_custom_operator_operand_d4whmlk4qv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_custom_operator_operand_d4whmlk4qv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_declaration_name_6r2rx5ewnl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_declaration_name_6r2rx5ewnl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_digital_material_tttjvjtai5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_digital_material_tttjvjtai5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_document_vhkwz2yjp4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_document_vhkwz2yjp4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_document_reference_3mca7rfjsd"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_document_reference_3mca7rfjsd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_interaction_2c47po7eyb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_interaction_2c47po7eyb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_interaction_expected_length_2kchikoelz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_interaction_expected_length_2kchikoelz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_interaction_expected_lines_53dy5hmtp4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_interaction_expected_lines_53dy5hmtp4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_item_mode_4mj3rmwt3v"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_item_mode_4mj3rmwt3v"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_item_ref_section_ptaiipgavi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_item_ref_section_ptaiipgavi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_item_ref_trait_ueh2of27ay"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_item_ref_trait_ueh2of27ay"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_last_part_tsf4ybbyzo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_last_part_tsf4ybbyzo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_late_submission_hf4g4nj3h7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_late_submission_hf4g4nj3h7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_max_attempts_ekpod7hyse"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_max_attempts_ekpod7hyse"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_max_time_3c7j5oggtf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_max_time_3c7j5oggtf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_media_sby2i2ou7s"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_media_sby2i2ou7s"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_media_reference_2bnubjegnz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_media_reference_2bnubjegnz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_min_time_nw7mlkpkwt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_min_time_nw7mlkpkwt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_normal_maximum_l2u4qb3vnv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_normal_maximum_l2u4qb3vnv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_operand_literal_unehetybvq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_operand_literal_unehetybvq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_operand_variable_aq2p67mn7g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_operand_variable_aq2p67mn7g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_outcome_external_scored_wiyzkqkwvt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_outcome_external_scored_wiyzkqkwvt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_outcome_hidden_from_candidate_oyekiitlau"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_outcome_hidden_from_candidate_oyekiitlau"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_package_xrwvwh75cj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_package_xrwvwh75cj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_package_bundle_5svxtemnfw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_package_bundle_5svxtemnfw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_package_manifest_g57jhw4aia"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_package_manifest_g57jhw4aia"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_packaged_reference_ptobs6e2u3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_packaged_reference_ptobs6e2u3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_rubric_block_view_2bgrc4xtfm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_rubric_block_view_2bgrc4xtfm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_scorer_rubric_4jrbxxyxht"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_scorer_rubric_4jrbxxyxht"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_section_vxgr6fzqmj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_section_vxgr6fzqmj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_section_shuffle_ykizazvvuy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_section_shuffle_ykizazvvuy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_session_control_yrwjd66zaw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_session_control_yrwjd66zaw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_subsection_ulgepo2tou"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_subsection_ulgepo2tou"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_member_iqrgmxl4su"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_test_member_iqrgmxl4su"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_part_2mil3r7oxg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_test_part_2mil3r7oxg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_part_title_ngphxkbsce"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_test_part_title_ngphxkbsce"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_root_7u6puplt24"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_test_root_7u6puplt24"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_scope_h2wz6ifazm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_test_scope_h2wz6ifazm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_typed_declaration_name_wxtlw26w74"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_typed_declaration_name_wxtlw26w74"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_uncounting_end_attempt_w56ksbwz6c"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_uncounting_end_attempt_w56ksbwz6c"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_undeliverable_test_w5wx6yr25h"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_undeliverable_test_w5wx6yr25h"() FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_declaration_name_c56ujg6uqi" (
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_declaration_name_c56ujg6uqi" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_declaration_name_k432xhdjwt"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_declaration_name_k432xhdjwt"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_p6wsj75vmt" (
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_p6wsj75vmt" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_fzdl4qvaw6"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_fzdl4qvaw6"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r4@r3) JOIN_ORDER(r6@r5 r7@r5) NESTED_LOOP_PLAIN(r7@r5) TID_SCAN(r7@r5) JOIN_ORDER(r12 r13) NESTED_LOOP_PLAIN(r13) TID_SCAN(r13) NO_GATHER(r14)'
AS $$
DECLARE
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__seen" "pg_catalog"."tid";
  "__links" "pg_catalog"."tid"[];
  "__tids" "pg_catalog"."tid"[];
  "__tags" smallint[];
  "__walked_links" "pg_catalog"."tid"[];
  "__walked_tids" "pg_catalog"."tid"[];
  "__walked_tags" smallint[];
  "__tag" smallint;
  "__due" smallint[];
  "__part" smallint;
  "__lo" smallint;
  "__hi" smallint;
  "__again" boolean;
  "__netted_tids" "pg_catalog"."tid"[];
  "__netted_tags" smallint[];
  "__netted" "pg_catalog"."tid";
  "__cleared" "pg_catalog"."tid"[];
BEGIN
  "__due" := '{}'::smallint[];
  "__netted_tids" := '{}'::"pg_catalog"."tid"[];
  "__netted_tags" := '{}'::smallint[];
  INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r1" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r1"."ctid", "r1"."__last" INTO "__slot", "__head";
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r2"("c1", "c2", "c3", "c4") AS ( SELECT "r3"."c1", "r3"."c2", "r3"."c3", "r3"."c4" FROM (SELECT "r4"."ctid", "r4"."__of", "r4"."__prev", "r4"."__at" FROM "qti"."__judge_log_kil25rysgy" AS "r4" WHERE "r4"."ctid" = "__head" AND "pg_catalog"."num_nonnulls"("__head") > 0 OFFSET 0) AS "r3"("c1", "c2", "c3", "c4") UNION ALL SELECT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4" FROM (SELECT "r7"."ctid", "r7"."__of", "r7"."__prev", "r7"."__at" FROM "r2" AS "r6" CROSS JOIN "qti"."__judge_log_kil25rysgy" AS "r7" WHERE "r7"."ctid" = "r6"."c3" AND "pg_catalog"."num_nonnulls"("r6"."c3") > 0 OFFSET 0) AS "r5"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r8"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r8"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r8"."c2"), '{}'::smallint[]) FROM "r2" AS "r8" INTO "__links", "__tids", "__tags";
  FOR "__tag" IN SELECT DISTINCT "r9"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r9"("c1") LOOP IF "__tag" < 1::smallint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; END LOOP;
  "__seen" := "__head";
  FOR "__lo", "__hi", "__again" IN SELECT ('{0}'::smallint[])["r10"."c1"] AS "c2", ('{2}'::smallint[])["r10"."c1"] AS "c3", ('{false}'::boolean[])["r10"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1}'::integer[]) AS "r10"("c1") ORDER BY "r10"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r11"("c1") WHERE "r11"."c1" >= "__lo" AND "r11"."c1" < "__hi" ORDER BY "r11"."c1" LOOP IF "__part" < 1::smallint THEN PERFORM "qti"."__judge_declaration_name_eufo6vj5bg"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_document_cvgutbhpxd"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END LOOP; END LOOP;
  DELETE FROM "qti"."__judge_log_kil25rysgy" AS "r13" USING "pg_catalog"."unnest"("__links" || "__slot") AS "r12"("c1") WHERE "r13"."ctid" = "r12"."c1" ;
  FOR "__tag", "__cleared" IN SELECT "r14"."c2" AS "c1", "pg_catalog"."array_agg"("r14"."c1") AS "c2" FROM (SELECT "pg_catalog"."unnest"("__tids" || "__netted_tids") AS "c1", "pg_catalog"."unnest"("__tags" || "__netted_tags") AS "c2") AS "r14" GROUP BY "r14"."c2" LOOP IF "__tag" < 1::smallint THEN PERFORM "qti"."__judge_clear_declaration_name_k432xhdjwt"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_fzdl4qvaw6"("__cleared"); END IF; END LOOP;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_log_kil25rysgy" (
  "__xact" pg_catalog.xid8,
  "__moved" boolean,
  "__last" pg_catalog.tid,
  "__prev" pg_catalog.tid,
  "__of" smallint,
  "__locks" pg_catalog.int8[],
  "__at" pg_catalog.tid,
  CONSTRAINT "__judge_slot_4d4mneesns" UNIQUE ("__xact", "__moved")
);

REVOKE ALL ON TABLE "qti"."__judge_log_kil25rysgy" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "qti"."__judge_log_kil25rysgy"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW WHEN ("pg_catalog"."num_nonnulls"(NEW."__xact", NEW."__of") = 2)
  EXECUTE FUNCTION "qti"."__judge"();

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_invtnjqemm";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_kil25rysgy" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_invtnjqemm";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_kil25rysgy" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_invtnjqemm";
  SELECT "__delta_news_declaration_name_invtnjqemm" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_invtnjqemm";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r5" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_kil25rysgy" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "olds" AS "r1" INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_kil25rysgy" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_insert_secerzcxfn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "news" AS "r1" INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_kil25rysgy" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_insert_secerzcxfn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_update_deaaon63e5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_42lob7emwg";
  SELECT "__delta_news_document_42lob7emwg" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r5" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_kil25rysgy" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_kil25rysgy" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() FROM PUBLIC;

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."adaptive_pool_item"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_adaptive_pool_item_z62hr33ko2"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."adaptive_ref"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_adaptive_ref_bflkq4wyoo"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."adaptive_ref_target"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_adaptive_ref_target_lgsewxep6o"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."adaptive_section"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_adaptive_section_v52wvjjblj"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."choice"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_choice_z37ptomsgz"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."custom_operator_call"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_custom_operator_call_nxgijthvpa"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."custom_operator_operand"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_custom_operator_operand_d4whmlk4qv"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."declaration_name"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."declaration_name"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."declaration_name"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."declaration_name"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_declaration_name_6r2rx5ewnl"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."digital_material"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_digital_material_tttjvjtai5"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."document"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."document"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_insert_secerzcxfn"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."document"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_update_deaaon63e5"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."document"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_document_vhkwz2yjp4"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."document_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_document_reference_3mca7rfjsd"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."interaction"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_interaction_2c47po7eyb"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."interaction_expected_length"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_interaction_expected_length_2kchikoelz"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."interaction_expected_lines"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_interaction_expected_lines_53dy5hmtp4"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."item_mode"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_item_mode_4mj3rmwt3v"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."item_ref_section"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_item_ref_section_ptaiipgavi"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."item_ref_trait"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_item_ref_trait_ueh2of27ay"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."last_part"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_last_part_tsf4ybbyzo"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."late_submission"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_late_submission_hf4g4nj3h7"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."max_attempts"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_max_attempts_ekpod7hyse"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."max_time"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_max_time_3c7j5oggtf"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."media"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_media_sby2i2ou7s"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."media_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_media_reference_2bnubjegnz"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."min_time"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_min_time_nw7mlkpkwt"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."normal_maximum"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_normal_maximum_l2u4qb3vnv"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."operand_literal"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_operand_literal_unehetybvq"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."operand_variable"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_operand_variable_aq2p67mn7g"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."outcome_external_scored"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_outcome_external_scored_wiyzkqkwvt"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."outcome_hidden_from_candidate"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_outcome_hidden_from_candidate_oyekiitlau"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."package"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_package_xrwvwh75cj"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."package_bundle"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_package_bundle_5svxtemnfw"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."package_manifest"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_package_manifest_g57jhw4aia"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."packaged_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_packaged_reference_ptobs6e2u3"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."rubric_block_view"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_rubric_block_view_2bgrc4xtfm"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."scorer_rubric"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_scorer_rubric_4jrbxxyxht"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."section"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_section_vxgr6fzqmj"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."section_shuffle"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_section_shuffle_ykizazvvuy"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."session_control"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_session_control_yrwjd66zaw"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."subsection"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_subsection_ulgepo2tou"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."test_member"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_test_member_iqrgmxl4su"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."test_part"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_test_part_2mil3r7oxg"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."test_part_title"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_test_part_title_ngphxkbsce"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."test_root"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_test_root_7u6puplt24"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."test_scope"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_test_scope_h2wz6ifazm"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."typed_declaration_name"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_typed_declaration_name_wxtlw26w74"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."uncounting_end_attempt"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_uncounting_end_attempt_w56ksbwz6c"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."undeliverable_test"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_undeliverable_test_w5wx6yr25h"();

CREATE OR REPLACE FUNCTION "qti"."__truncate_guard"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  RAISE EXCEPTION 'a TRUNCATE of a relation removes its rows past every law and stored relation over them' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'delete its rows: a DELETE is judged'::"pg_catalog"."text";
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__truncate_guard"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptivePoolItem) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."item", OLD."item_package", OLD."package", OLD."path", OLD."section", OLD."start"), (NEW."document", NEW."item", NEW."item_package", NEW."package", NEW."path", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptivePoolItem) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRef) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."href", OLD."package", OLD."path", OLD."role", OLD."section"), (NEW."href", NEW."package", NEW."path", NEW."role", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRef) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRefTarget) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."role", OLD."section", OLD."target"), (NEW."package", NEW."path", NEW."role", NEW."section", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRefTarget) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveSection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."engine", OLD."identifier", OLD."package", OLD."part", OLD."path", OLD."section"), (NEW."engine", NEW."identifier", NEW."package", NEW."part", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveSection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_choice_4dx7qxfvve"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Choice) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."interaction", OLD."package", OLD."path", OLD."response_identifier", OLD."start"), (NEW."identifier", NEW."interaction", NEW."package", NEW."path", NEW."response_identifier", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Choice) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_choice_4dx7qxfvve"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_content_trjrn7kzvd"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Content) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."text", OLD."digest"), (NEW."text", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Content) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_content_trjrn7kzvd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorCall) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."class_name", OLD."definition", OLD."element_children", OLD."has_open_attribute", OLD."language", OLD."package", OLD."path", OLD."start"), (NEW."class_name", NEW."definition", NEW."element_children", NEW."has_open_attribute", NEW."language", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorCall) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorOperand) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."all_members_base_value", OLD."base_type", OLD."cardinality", OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank", OLD."start"), (NEW."all_members_base_value", NEW."base_type", NEW."cardinality", NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorOperand) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DeclarationName) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."cardinality", OLD."declaration_kind", OLD."identifier", OLD."package", OLD."path", OLD."start"), (NEW."cardinality", NEW."declaration_kind", NEW."identifier", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DeclarationName) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_digital_material_zirqqliv54"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DigitalMaterial) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."href", OLD."mime_type", OLD."package", OLD."path", OLD."start", OLD."target"), (NEW."href", NEW."mime_type", NEW."package", NEW."path", NEW."start", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DigitalMaterial) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_digital_material_zirqqliv54"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_noh7wufotj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Document) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."extractor", OLD."identifier", OLD."package", OLD."path", OLD."root"), (NEW."digest", NEW."extractor", NEW."identifier", NEW."package", NEW."path", NEW."root")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Document) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_noh7wufotj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."name", OLD."package", OLD."path", OLD."scope", OLD."start"), (NEW."kind", NEW."name", NEW."package", NEW."path", NEW."scope", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Interaction) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."kind", OLD."package", OLD."path", OLD."response_identifier", OLD."start"), (NEW."declaration_kind", NEW."kind", NEW."package", NEW."path", NEW."response_identifier", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Interaction) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLength) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLength) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLines) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLines) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_item_mode_67els2w5yt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemMode) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."adaptive", OLD."has_template_processing", OLD."package", OLD."path", OLD."root", OLD."time_dependent"), (NEW."adaptive", NEW."has_template_processing", NEW."package", NEW."path", NEW."root", NEW."time_dependent")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemMode) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_item_mode_67els2w5yt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefSection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."package", OLD."path", OLD."section", OLD."start"), (NEW."identifier", NEW."package", NEW."path", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefSection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefTrait) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."trait"), (NEW."package", NEW."path", NEW."start", NEW."trait")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefTrait) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_last_part_pos44drx2m"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LastPart) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."ordinal", OLD."package", OLD."path", OLD."start"), (NEW."ordinal", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LastPart) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_last_part_pos44drx2m"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LateSubmission) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope"), (NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LateSubmission) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxAttempts) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."attempts", OLD."package", OLD."path", OLD."scope"), (NEW."attempts", NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxAttempts) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_max_time_aldcjojqfy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxTime) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."seconds"), (NEW."package", NEW."path", NEW."scope", NEW."seconds")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxTime) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_max_time_aldcjojqfy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_media_7lkus7gewb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Media) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."media_digest", OLD."media_type", OLD."package", OLD."path"), (NEW."media_digest", NEW."media_type", NEW."package", NEW."path")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Media) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_media_7lkus7gewb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MediaReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."target"), (NEW."package", NEW."path", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MediaReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_min_time_mujgtgapuk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MinTime) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."seconds"), (NEW."package", NEW."path", NEW."scope", NEW."seconds")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MinTime) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_min_time_mujgtgapuk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_normal_maximum_p3jaaco7uo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(NormalMaximum) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(NormalMaximum) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_normal_maximum_p3jaaco7uo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_operand_literal_gevcaervw3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandLiteral) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank", OLD."text"), (NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank", NEW."text")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandLiteral) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_operand_literal_gevcaervw3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_operand_variable_iiwvxqf3ln"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandVariable) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank"), (NEW."identifier", NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandVariable) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_operand_variable_iiwvxqf3ln"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_outcome_external_scored_r3suexa4u4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeExternalScored) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."scored_by", OLD."start"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."scored_by", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeExternalScored) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_outcome_external_scored_r3suexa4u4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeHiddenFromCandidate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."start"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeHiddenFromCandidate) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_package_ywso4xifpb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Package) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"(ROW(OLD."package"), ROW(NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Package) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_package_ywso4xifpb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageBundle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."bundle", OLD."package"), (NEW."bundle", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageBundle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageManifest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."package"), (NEW."digest", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageManifest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackagedReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."name", OLD."package", OLD."path", OLD."scope", OLD."start", OLD."target", OLD."target_root"), (NEW."kind", NEW."name", NEW."package", NEW."path", NEW."scope", NEW."start", NEW."target", NEW."target_root")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackagedReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RubricBlockView) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."sole_view", OLD."start", OLD."view"), (NEW."package", NEW."path", NEW."scope", NEW."sole_view", NEW."start", NEW."view")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RubricBlockView) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."id", OLD."package", OLD."path", OLD."start", OLD."use"), (NEW."id", NEW."package", NEW."path", NEW."start", NEW."use")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_section_p2ucvywijz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Section) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."ordinal", OLD."package", OLD."part", OLD."path", OLD."scope_kind", OLD."start"), (NEW."identifier", NEW."ordinal", NEW."package", NEW."part", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Section) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_section_p2ucvywijz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SectionShuffle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."section"), (NEW."package", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SectionShuffle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_session_control_2m62sa5owr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SessionControl) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."setting", OLD."value"), (NEW."package", NEW."path", NEW."scope", NEW."setting", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SessionControl) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_session_control_2m62sa5owr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subsection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."parent", OLD."part", OLD."path", OLD."section"), (NEW."package", NEW."parent", NEW."part", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subsection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestMember) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."item", OLD."item_package", OLD."k", OLD."kind", OLD."name", OLD."package", OLD."part", OLD."path", OLD."root", OLD."scope_kind", OLD."section", OLD."start"), (NEW."document", NEW."item", NEW."item_package", NEW."k", NEW."kind", NEW."name", NEW."package", NEW."part", NEW."path", NEW."root", NEW."scope_kind", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestMember) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPart) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."navigation", OLD."ordinal", OLD."package", OLD."part", OLD."path", OLD."scope_kind", OLD."start", OLD."submission"), (NEW."navigation", NEW."ordinal", NEW."package", NEW."part", NEW."path", NEW."scope_kind", NEW."start", NEW."submission")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPart) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPartTitle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."title"), (NEW."package", NEW."path", NEW."start", NEW."title")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPartTitle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestRoot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."root", OLD."start", OLD."test"), (NEW."package", NEW."path", NEW."root", NEW."start", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestRoot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_scope_3nrnrwdjj3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestScope) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope_kind", OLD."start"), (NEW."package", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestScope) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_scope_3nrnrwdjj3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TypedDeclarationName) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."base_type", OLD."cardinality", OLD."declaration_kind", OLD."identifier", OLD."package", OLD."path", OLD."start"), (NEW."base_type", NEW."cardinality", NEW."declaration_kind", NEW."identifier", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TypedDeclarationName) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UncountingEndAttempt) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."package", OLD."path", OLD."start"), (NEW."kind", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UncountingEndAttempt) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UndeliverableTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."rule"), (NEW."package", NEW."path", NEW."rule")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UndeliverableTest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() FROM PUBLIC;

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_pool_item"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_pool_item"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_ref"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_ref"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_ref_target"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_ref_target"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_section"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."adaptive_section"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."choice"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_choice_4dx7qxfvve"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."choice"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."content"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_content_trjrn7kzvd"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."content"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."custom_operator_call"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."custom_operator_call"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."custom_operator_operand"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."custom_operator_operand"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."declaration_name"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."declaration_name"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."digital_material"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_digital_material_zirqqliv54"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."digital_material"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."document"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_noh7wufotj"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."document"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."document_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."document_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."interaction"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."interaction"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."interaction_expected_length"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."interaction_expected_length"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."interaction_expected_lines"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."interaction_expected_lines"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."item_mode"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_item_mode_67els2w5yt"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."item_mode"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."item_ref_section"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."item_ref_section"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."item_ref_trait"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."item_ref_trait"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."last_part"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_last_part_pos44drx2m"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."last_part"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."late_submission"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."late_submission"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."max_attempts"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."max_attempts"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."max_time"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_max_time_aldcjojqfy"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."max_time"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."media"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_media_7lkus7gewb"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."media"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."media_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."media_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."min_time"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_min_time_mujgtgapuk"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."min_time"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."normal_maximum"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_normal_maximum_p3jaaco7uo"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."normal_maximum"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."operand_literal"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_operand_literal_gevcaervw3"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."operand_literal"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."operand_variable"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_operand_variable_iiwvxqf3ln"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."operand_variable"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."outcome_external_scored"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_outcome_external_scored_r3suexa4u4"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."outcome_external_scored"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."outcome_hidden_from_candidate"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."outcome_hidden_from_candidate"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."package"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_package_ywso4xifpb"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."package"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."package_bundle"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."package_bundle"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."package_manifest"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."package_manifest"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."packaged_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."packaged_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."rubric_block_view"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."rubric_block_view"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."scorer_rubric"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."scorer_rubric"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."section"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_section_p2ucvywijz"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."section"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."section_shuffle"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."section_shuffle"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."session_control"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_session_control_2m62sa5owr"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."session_control"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."subsection"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."subsection"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_member"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_member"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_part"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_part"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_part_title"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_part_title"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_root"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_root_75pnarnmqn"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_root"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_scope"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_scope_3nrnrwdjj3"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_scope"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."typed_declaration_name"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."typed_declaration_name"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."uncounting_end_attempt"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."uncounting_end_attempt"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."undeliverable_test"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."undeliverable_test"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

COMMENT ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_yxexlmtwjk"("qti"."__delta_news_declaration_name_invtnjqemm"[]) IS 'the rule judge''s block of rule DeclarationName(package, path, start) where Logic.ne(cardinality, "record") in TypedDeclarationName(package, path, start) over the rows a write adds to DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "item") in ItemMode(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "test") in TestRoot(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_eufo6vj5bg"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DeclarationName and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Document the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_cvgutbhpxd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of Document and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_pool_item_z62hr33ko2"() IS 'seal guard of AdaptivePoolItem under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_ref_bflkq4wyoo"() IS 'seal guard of AdaptiveRef under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_ref_target_lgsewxep6o"() IS 'seal guard of AdaptiveRefTarget under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_section_v52wvjjblj"() IS 'seal guard of AdaptiveSection under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_choice_z37ptomsgz"() IS 'seal guard of Choice under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_custom_operator_call_nxgijthvpa"() IS 'seal guard of CustomOperatorCall under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_custom_operator_operand_d4whmlk4qv"() IS 'seal guard of CustomOperatorOperand under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_declaration_name_6r2rx5ewnl"() IS 'seal guard of DeclarationName under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_digital_material_tttjvjtai5"() IS 'seal guard of DigitalMaterial under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_document_vhkwz2yjp4"() IS 'seal guard of Document under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_document_reference_3mca7rfjsd"() IS 'seal guard of DocumentReference under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_interaction_2c47po7eyb"() IS 'seal guard of Interaction under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_interaction_expected_length_2kchikoelz"() IS 'seal guard of InteractionExpectedLength under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_interaction_expected_lines_53dy5hmtp4"() IS 'seal guard of InteractionExpectedLines under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_item_mode_4mj3rmwt3v"() IS 'seal guard of ItemMode under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_item_ref_section_ptaiipgavi"() IS 'seal guard of ItemRefSection under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_item_ref_trait_ueh2of27ay"() IS 'seal guard of ItemRefTrait under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_last_part_tsf4ybbyzo"() IS 'seal guard of LastPart under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_late_submission_hf4g4nj3h7"() IS 'seal guard of LateSubmission under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_max_attempts_ekpod7hyse"() IS 'seal guard of MaxAttempts under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_max_time_3c7j5oggtf"() IS 'seal guard of MaxTime under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_media_sby2i2ou7s"() IS 'seal guard of Media under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_media_reference_2bnubjegnz"() IS 'seal guard of MediaReference under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_min_time_nw7mlkpkwt"() IS 'seal guard of MinTime under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_normal_maximum_l2u4qb3vnv"() IS 'seal guard of NormalMaximum under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_operand_literal_unehetybvq"() IS 'seal guard of OperandLiteral under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_operand_variable_aq2p67mn7g"() IS 'seal guard of OperandVariable under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_outcome_external_scored_wiyzkqkwvt"() IS 'seal guard of OutcomeExternalScored under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_outcome_hidden_from_candidate_oyekiitlau"() IS 'seal guard of OutcomeHiddenFromCandidate under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_package_xrwvwh75cj"() IS 'seal guard of Package under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_package_bundle_5svxtemnfw"() IS 'seal guard of PackageBundle under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_package_manifest_g57jhw4aia"() IS 'seal guard of PackageManifest under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_packaged_reference_ptobs6e2u3"() IS 'seal guard of PackagedReference under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_rubric_block_view_2bgrc4xtfm"() IS 'seal guard of RubricBlockView under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_scorer_rubric_4jrbxxyxht"() IS 'seal guard of ScorerRubric under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_section_vxgr6fzqmj"() IS 'seal guard of Section under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_section_shuffle_ykizazvvuy"() IS 'seal guard of SectionShuffle under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_session_control_yrwjd66zaw"() IS 'seal guard of SessionControl under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_subsection_ulgepo2tou"() IS 'seal guard of Subsection under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_member_iqrgmxl4su"() IS 'seal guard of TestMember under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_part_2mil3r7oxg"() IS 'seal guard of TestPart under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_part_title_ngphxkbsce"() IS 'seal guard of TestPartTitle under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_root_7u6puplt24"() IS 'seal guard of TestRoot under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_scope_h2wz6ifazm"() IS 'seal guard of TestScope under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_typed_declaration_name_wxtlw26w74"() IS 'seal guard of TypedDeclarationName under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_uncounting_end_attempt_w56ksbwz6c"() IS 'seal guard of UncountingEndAttempt under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_undeliverable_test_w5wx6yr25h"() IS 'seal guard of UndeliverableTest under unit Package';

COMMENT ON TABLE "qti"."__judge_rows_declaration_name_c56ujg6uqi" IS 'the rule judge''s rows of DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_clear_declaration_name_k432xhdjwt"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DeclarationName';

COMMENT ON TABLE "qti"."__judge_rows_document_p6wsj75vmt" IS 'the rule judge''s rows of Document';

COMMENT ON FUNCTION "qti"."__judge_clear_document_fzdl4qvaw6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Document';

COMMENT ON TABLE "qti"."__judge_log_kil25rysgy" IS 'the rule judge''s log of schema Qti';

COMMENT ON CONSTRAINT "__judge_slot_4d4mneesns" ON "qti"."__judge_log_kil25rysgy" IS 'the slot of the rule judge''s log of schema Qti';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() IS 'rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() IS 'rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() IS 'rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() IS 'rule capture of each delete of Document';

COMMENT ON FUNCTION "qti"."__capture_document_insert_secerzcxfn"() IS 'rule capture of each insert of Document';

COMMENT ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() IS 'rule capture of each update of Document';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() IS 'immutability guard of AdaptivePoolItem';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"() IS 'immutability guard of AdaptiveRef';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"() IS 'immutability guard of AdaptiveRefTarget';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"() IS 'immutability guard of AdaptiveSection';

COMMENT ON FUNCTION "qti"."__immutable_choice_4dx7qxfvve"() IS 'immutability guard of Choice';

COMMENT ON FUNCTION "qti"."__immutable_content_trjrn7kzvd"() IS 'immutability guard of Content';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() IS 'immutability guard of CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"() IS 'immutability guard of CustomOperatorOperand';

COMMENT ON FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"() IS 'immutability guard of DeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_digital_material_zirqqliv54"() IS 'immutability guard of DigitalMaterial';

COMMENT ON FUNCTION "qti"."__immutable_document_noh7wufotj"() IS 'immutability guard of Document';

COMMENT ON FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"() IS 'immutability guard of DocumentReference';

COMMENT ON FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"() IS 'immutability guard of Interaction';

COMMENT ON FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"() IS 'immutability guard of InteractionExpectedLength';

COMMENT ON FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"() IS 'immutability guard of InteractionExpectedLines';

COMMENT ON FUNCTION "qti"."__immutable_item_mode_67els2w5yt"() IS 'immutability guard of ItemMode';

COMMENT ON FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"() IS 'immutability guard of ItemRefSection';

COMMENT ON FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"() IS 'immutability guard of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__immutable_last_part_pos44drx2m"() IS 'immutability guard of LastPart';

COMMENT ON FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"() IS 'immutability guard of LateSubmission';

COMMENT ON FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"() IS 'immutability guard of MaxAttempts';

COMMENT ON FUNCTION "qti"."__immutable_max_time_aldcjojqfy"() IS 'immutability guard of MaxTime';

COMMENT ON FUNCTION "qti"."__immutable_media_7lkus7gewb"() IS 'immutability guard of Media';

COMMENT ON FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"() IS 'immutability guard of MediaReference';

COMMENT ON FUNCTION "qti"."__immutable_min_time_mujgtgapuk"() IS 'immutability guard of MinTime';

COMMENT ON FUNCTION "qti"."__immutable_normal_maximum_p3jaaco7uo"() IS 'immutability guard of NormalMaximum';

COMMENT ON FUNCTION "qti"."__immutable_operand_literal_gevcaervw3"() IS 'immutability guard of OperandLiteral';

COMMENT ON FUNCTION "qti"."__immutable_operand_variable_iiwvxqf3ln"() IS 'immutability guard of OperandVariable';

COMMENT ON FUNCTION "qti"."__immutable_outcome_external_scored_r3suexa4u4"() IS 'immutability guard of OutcomeExternalScored';

COMMENT ON FUNCTION "qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"() IS 'immutability guard of OutcomeHiddenFromCandidate';

COMMENT ON FUNCTION "qti"."__immutable_package_ywso4xifpb"() IS 'immutability guard of Package';

COMMENT ON FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"() IS 'immutability guard of PackageBundle';

COMMENT ON FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"() IS 'immutability guard of PackageManifest';

COMMENT ON FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"() IS 'immutability guard of PackagedReference';

COMMENT ON FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"() IS 'immutability guard of RubricBlockView';

COMMENT ON FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() IS 'immutability guard of ScorerRubric';

COMMENT ON FUNCTION "qti"."__immutable_section_p2ucvywijz"() IS 'immutability guard of Section';

COMMENT ON FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"() IS 'immutability guard of SectionShuffle';

COMMENT ON FUNCTION "qti"."__immutable_session_control_2m62sa5owr"() IS 'immutability guard of SessionControl';

COMMENT ON FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"() IS 'immutability guard of Subsection';

COMMENT ON FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() IS 'immutability guard of TestMember';

COMMENT ON FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() IS 'immutability guard of TestPart';

COMMENT ON FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() IS 'immutability guard of TestPartTitle';

COMMENT ON FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() IS 'immutability guard of TestRoot';

COMMENT ON FUNCTION "qti"."__immutable_test_scope_3nrnrwdjj3"() IS 'immutability guard of TestScope';

COMMENT ON FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() IS 'immutability guard of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() IS 'immutability guard of UncountingEndAttempt';

COMMENT ON FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() IS 'immutability guard of UndeliverableTest';
