CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_eccvupwo7s"("rows" "__grizzle_qti"."__stored_ysotk5jeif"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."package", "r3"."path" FROM "__grizzle_qti"."__stored_ysotk5jeif" AS "r3" WHERE "r3"."package" = "r1"."package" AND "r3"."path" = "r1"."path" OFFSET 0) AS "r2"("c1", "c2") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_qti"."__stored_ysotk5jeif" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_eccvupwo7s"("__grizzle_qti"."__stored_ysotk5jeif"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("__selection_news_typed_declaration_name_xj2ri3whnt" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_SCAN(r9@r8 qti.__declaration_name_pk_dn7lm6didd) JOIN_ORDER(r5@r4 r8@r4) NESTED_LOOP_PLAIN(r8@r4)'
AS $$
DECLARE
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  WITH "r2"("c1", "c2") AS ( INSERT INTO "__grizzle_qti"."__stored_ysotk5jeif" AS "r3" ("package", "path") SELECT "r4"."c28", "r4"."c29" FROM (SELECT DISTINCT "r5"."c14", "r5"."c15" FROM (SELECT DISTINCT "r6"."c11", "r6"."c12", "r6"."c13" FROM (SELECT "r7"."c5", "r7"."c6", "r7"."c7" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r6"("c11", "c12", "c13")) AS "r5"("c14", "c15", "c16") CROSS JOIN LATERAL (SELECT true FROM "qti"."declaration_name" AS "r9" WHERE "r9"."cardinality" = 0::smallint AND "r9"."declaration_kind" = 3::smallint AND "r9"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r9"."package" = "r5"."c14" AND "r9"."path" = "r5"."c15" AND "r9"."start" = "r5"."c16" LIMIT 1) AS "r8"("c24")) AS "r4"("c28", "c29") RETURNING "r3"."package" AS "c1", "r3"."path" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r10"."c1", "r10"."c2")::"pg_catalog"."text")::bigint + 64::bigint + (15::bigint + "pg_catalog"."octet_length"("r10"."c1"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r10"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r2" AS "r10" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_ysotk5jeif'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_ysotk5jeif'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_ysotk5jeif'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("__selection_news_typed_declaration_name_xj2ri3whnt" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_ONLY_SCAN(r6@r5 __grizzle_qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) NO_GATHER(r6@r5) NO_GATHER(r9@r8) INDEX_SCAN(r14@r13 qti.__declaration_name_key_package_path_identifier_chs6u4yn2z) NO_GATHER(r14@r13) INDEX_SCAN(r16@r15 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r16@r15) JOIN_ORDER(r13@r12 r15@r12) NESTED_LOOP_PLAIN(r15@r12) NO_GATHER(r13@r12) NO_GATHER(r15@r12) NO_GATHER(r12@r11) JOIN_ORDER(r8@r7 r11@r7) NESTED_LOOP_PLAIN(r11@r7) NO_GATHER(r8@r7) NO_GATHER(r11@r7) JOIN_ORDER(r3@r2 r5@r2) NESTED_LOOP_PLAIN(r5@r2) NO_GATHER(r3@r2) NO_GATHER(r5@r2) NO_GATHER(r2) INDEX_SCAN(r27@r26 qti.__declaration_name_key_package_path_identifier_chs6u4yn2z) INDEX_SCAN(r29@r28 qti.__typed_declaration_name_pk_eu2ynlgh72) JOIN_ORDER(r26@r25 r28@r25) NESTED_LOOP_PLAIN(r28@r25) INDEX_ONLY_SCAN(r31@r30 __grizzle_qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) JOIN_ORDER(r21@r20 r24@r20) NESTED_LOOP_PLAIN(r24@r20)'
AS $$
DECLARE
  "__gone" "__grizzle_qti"."__stored_ysotk5jeif"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::"__grizzle_qti"."__stored_ysotk5jeif"[]) AS "c1" FROM (SELECT DISTINCT ("r5"."package", "r5"."path")::"__grizzle_qti"."__stored_ysotk5jeif" FROM (SELECT DISTINCT "r4"."c5", "r4"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7")) AS "r3"("c10", "c11") CROSS JOIN LATERAL (SELECT "r6"."package", "r6"."path" FROM "__grizzle_qti"."__stored_ysotk5jeif" AS "r6" WHERE "r6"."package" = "r3"."c10" AND "r6"."path" = "r3"."c11" LIMIT 1) AS "r5"("package", "path") WHERE NOT EXISTS (SELECT FROM (SELECT FROM (SELECT DISTINCT "r9"."c12", "r9"."c13" FROM (SELECT "r10"."c5", "r10"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r10"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r9"("c12", "c13")) AS "r8"("c14", "c15") CROSS JOIN LATERAL (SELECT "r12"."c36" FROM (SELECT "r8"."c14", "r8"."c15" FROM (SELECT "r14"."start" FROM "qti"."declaration_name" AS "r14" WHERE "r14"."cardinality" = 0::smallint AND "r14"."declaration_kind" = 3::smallint AND "r14"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r14"."package" = "r8"."c14" AND "r14"."path" = "r8"."c15" OFFSET 0) AS "r13"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r16" WHERE "r16"."base_type" = 2::smallint AND "r16"."package" = "r8"."c14" AND "r16"."path" = "r8"."c15" AND "r16"."start" = "r13"."c24" LIMIT 1) AS "r15"("c30") LIMIT 1::bigint) AS "r12"("c36", "c37") WHERE "r5"."package" = "r12"."c36" AND "r5"."path" = "r12"."c37" OFFSET 0) AS "r11"("c38") OFFSET 0) AS "r7")) AS "r2"("c1") INTO "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r17"."package", "r17"."path")::"pg_catalog"."text")::bigint + 64::bigint + (15::bigint + "pg_catalog"."octet_length"("r17"."package"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r17"."path"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r17" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_ysotk5jeif'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_ysotk5jeif'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_ysotk5jeif'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_eccvupwo7s"("__gone");
  WITH "r18"("c1", "c2") AS ( INSERT INTO "__grizzle_qti"."__stored_ysotk5jeif" AS "r19" ("package", "path") SELECT "r20"."c1", "r20"."c2" FROM (SELECT "r24"."c38", "r24"."c39" FROM (SELECT DISTINCT "r22"."c12", "r22"."c13" FROM (SELECT "r23"."c5", "r23"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r23"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r22"("c12", "c13")) AS "r21"("c14", "c15") CROSS JOIN LATERAL (SELECT "r25"."c36", "r25"."c37" FROM (SELECT "r21"."c14", "r21"."c15" FROM (SELECT "r27"."start" FROM "qti"."declaration_name" AS "r27" WHERE "r27"."cardinality" = 0::smallint AND "r27"."declaration_kind" = 3::smallint AND "r27"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r27"."package" = "r21"."c14" AND "r27"."path" = "r21"."c15" OFFSET 0) AS "r26"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r29" WHERE "r29"."base_type" = 2::smallint AND "r29"."package" = "r21"."c14" AND "r29"."path" = "r21"."c15" AND "r29"."start" = "r26"."c24" LIMIT 1) AS "r28"("c30") LIMIT 1::bigint) AS "r25"("c36", "c37") OFFSET 0) AS "r24"("c38", "c39") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r31"."package" FROM "__grizzle_qti"."__stored_ysotk5jeif" AS "r31" WHERE "r31"."package" = "r24"."c38" AND "r31"."path" = "r24"."c39" LIMIT 1) AS "r30"("c1")) OFFSET 0) AS "r20"("c1", "c2") RETURNING "r19"."package" AS "c1", "r19"."path" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r32"."c1", "r32"."c2")::"pg_catalog"."text")::bigint + 64::bigint + (15::bigint + "pg_catalog"."octet_length"("r32"."c1"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r32"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r18" AS "r32" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_ysotk5jeif'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_ysotk5jeif'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_ysotk5jeif'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_5nckrydrgl"("rows" "__grizzle_qti"."__stored_ub2ta2fhfi"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_qti.__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."package", "r3"."path", "r3"."start", "r3"."trait" FROM "__grizzle_qti"."__stored_ub2ta2fhfi" AS "r3" WHERE "r3"."package" = "r1"."package" AND "r3"."path" = "r1"."path" AND "r3"."start" = "r1"."start" AND "r3"."trait" = "r1"."trait" OFFSET 0) AS "r2"("c1", "c2", "c3", "c4") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_qti"."__stored_ub2ta2fhfi" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_5nckrydrgl"("__grizzle_qti"."__stored_ub2ta2fhfi"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_SCAN(r9@r8 qti.__test_member_pk_wet4lmmyby) JOIN_ORDER(r5@r4 r8@r4) NESTED_LOOP_PLAIN(r8@r4)'
AS $$
DECLARE
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  WITH "r2"("c1", "c2", "c3", "c4", "c5", "c6") AS ( INSERT INTO "__grizzle_qti"."__stored_ub2ta2fhfi" AS "r3" ("document", "item_package", "package", "path", "start", "trait") SELECT "r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6" FROM (SELECT "r8"."c30", "r8"."c31", "r5"."c17", "r5"."c18", "r5"."c19", "r5"."c20" FROM (SELECT DISTINCT "r6"."c13", "r6"."c14", "r6"."c15", "r6"."c16" FROM (SELECT "r7"."c1", "r7"."c2", "r7"."c3", "r7"."c4" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r7"("c1", "c2", "c3", "c4") OFFSET 0) AS "r6"("c13", "c14", "c15", "c16")) AS "r5"("c17", "c18", "c19", "c20") CROSS JOIN LATERAL (SELECT "r9"."document", "r9"."item_package" FROM "qti"."test_member" AS "r9" WHERE "r9"."package" = "r5"."c17" AND "r9"."path" = "r5"."c18" AND "r9"."start" = "r5"."c19" OFFSET 0) AS "r8"("c30", "c31") OFFSET 0) AS "r4"("c1", "c2", "c3", "c4", "c5", "c6") RETURNING "r3"."document" AS "c1", "r3"."item_package" AS "c2", "r3"."package" AS "c3", "r3"."path" AS "c4", "r3"."start" AS "c5", "r3"."trait" AS "c6" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r10"."c3", "r10"."c4", "r10"."c5", "r10"."c6")::"pg_catalog"."text")::bigint + 64::bigint + (16::bigint + "pg_catalog"."octet_length"("r10"."c1"::"pg_catalog"."text")::bigint) + (20::bigint + "pg_catalog"."octet_length"("r10"."c2"::"pg_catalog"."text")::bigint) + (15::bigint + "pg_catalog"."octet_length"("r10"."c3"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r10"."c4"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r10"."c5"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r10"."c6"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r2" AS "r10" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_ub2ta2fhfi'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_ub2ta2fhfi'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_ub2ta2fhfi'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_7462zuir4n"("__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_SCAN(r6@r5 __grizzle_qti.__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o) NO_GATHER(r6@r5) NO_GATHER(r9@r8) INDEX_SCAN(r13@r12 qti.__test_member_pk_wet4lmmyby) NO_GATHER(r13@r12) INDEX_ONLY_SCAN(r15@r14 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r15@r14) JOIN_ORDER(r12@r11 r14@r11) NESTED_LOOP_PLAIN(r14@r11) NO_GATHER(r12@r11) NO_GATHER(r14@r11) JOIN_ORDER(r8@r7 r11@r7) NESTED_LOOP_PLAIN(r11@r7) NO_GATHER(r8@r7) NO_GATHER(r11@r7) JOIN_ORDER(r3@r2 r5@r2) NESTED_LOOP_PLAIN(r5@r2) NO_GATHER(r3@r2) NO_GATHER(r5@r2) NO_GATHER(r2) INDEX_SCAN(r25@r24 qti.__test_member_pk_wet4lmmyby) INDEX_ONLY_SCAN(r27@r26 qti.__item_ref_trait_pk_cxyxdyjh2o) JOIN_ORDER(r24@r23 r26@r23) NESTED_LOOP_PLAIN(r26@r23) INDEX_ONLY_SCAN(r29@r28 __grizzle_qti.__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o) JOIN_ORDER(r20@r19 r23@r19) NESTED_LOOP_PLAIN(r23@r19)'
AS $$
DECLARE
  "__gone" "__grizzle_qti"."__stored_ub2ta2fhfi"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::"__grizzle_qti"."__stored_ub2ta2fhfi"[]) AS "c1" FROM (SELECT DISTINCT ("r5"."document", "r5"."item_package", "r5"."package", "r5"."path", "r5"."start", "r5"."trait")::"__grizzle_qti"."__stored_ub2ta2fhfi" FROM (SELECT DISTINCT "r4"."c1", "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r4"("c1", "c2", "c3", "c4")) AS "r3"("c7", "c8", "c9") CROSS JOIN LATERAL (SELECT "r6"."document", "r6"."item_package", "r6"."package", "r6"."path", "r6"."start", "r6"."trait" FROM "__grizzle_qti"."__stored_ub2ta2fhfi" AS "r6" WHERE "r6"."package" = "r3"."c7" AND "r6"."path" = "r3"."c8" AND "r6"."start" = "r3"."c9" OFFSET 0) AS "r5"("document", "item_package", "package", "path", "start", "trait") WHERE NOT EXISTS (SELECT FROM (SELECT FROM (SELECT DISTINCT "r9"."c10", "r9"."c11", "r9"."c12" FROM (SELECT "r10"."c1", "r10"."c2", "r10"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r10"("c1", "c2", "c3", "c4") OFFSET 0) AS "r9"("c10", "c11", "c12")) AS "r8"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r12"."c25" FROM (SELECT "r13"."document" FROM "qti"."test_member" AS "r13" WHERE "r13"."package" = "r8"."c13" AND "r13"."path" = "r8"."c14" AND "r13"."start" = "r8"."c15" AND "r5"."document" = "r13"."document" AND "r5"."item_package" = "r13"."item_package" OFFSET 0) AS "r12"("c25") CROSS JOIN (SELECT "r15"."trait" FROM "qti"."item_ref_trait" AS "r15" WHERE "r15"."package" = "r8"."c13" AND "r15"."path" = "r8"."c14" AND "r15"."start" = "r8"."c15" AND "r5"."trait" = "r15"."trait" OFFSET 0) AS "r14"("c33") WHERE "r5"."package" = "r8"."c13" AND "r5"."path" = "r8"."c14" AND "r5"."start" = "r8"."c15" OFFSET 0) AS "r11"("c46") OFFSET 0) AS "r7")) AS "r2"("c1") INTO "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r16"."package", "r16"."path", "r16"."start", "r16"."trait")::"pg_catalog"."text")::bigint + 64::bigint + (16::bigint + "pg_catalog"."octet_length"("r16"."document"::"pg_catalog"."text")::bigint) + (20::bigint + "pg_catalog"."octet_length"("r16"."item_package"::"pg_catalog"."text")::bigint) + (15::bigint + "pg_catalog"."octet_length"("r16"."package"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r16"."path"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r16"."start"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r16"."trait"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r16" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_ub2ta2fhfi'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_ub2ta2fhfi'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_ub2ta2fhfi'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_qti"."__upkeep_item_ref_trait_item_5nckrydrgl"("__gone");
  WITH "r17"("c1", "c2", "c3", "c4", "c5", "c6") AS ( INSERT INTO "__grizzle_qti"."__stored_ub2ta2fhfi" AS "r18" ("document", "item_package", "package", "path", "start", "trait") SELECT "r19"."c1", "r19"."c2", "r19"."c3", "r19"."c4", "r19"."c5", "r19"."c6" FROM (SELECT "r23"."c46", "r23"."c47", "r23"."c48", "r23"."c49", "r23"."c50", "r23"."c51" FROM (SELECT DISTINCT "r21"."c10", "r21"."c11", "r21"."c12" FROM (SELECT "r22"."c1", "r22"."c2", "r22"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r22"("c1", "c2", "c3", "c4") OFFSET 0) AS "r21"("c10", "c11", "c12")) AS "r20"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r24"."c25", "r24"."c26", "r20"."c13", "r20"."c14", "r20"."c15", "r26"."c33" FROM (SELECT "r25"."document", "r25"."item_package" FROM "qti"."test_member" AS "r25" WHERE "r25"."package" = "r20"."c13" AND "r25"."path" = "r20"."c14" AND "r25"."start" = "r20"."c15" OFFSET 0) AS "r24"("c25", "c26") CROSS JOIN (SELECT "r27"."trait" FROM "qti"."item_ref_trait" AS "r27" WHERE "r27"."package" = "r20"."c13" AND "r27"."path" = "r20"."c14" AND "r27"."start" = "r20"."c15" OFFSET 0) AS "r26"("c33") OFFSET 0) AS "r23"("c46", "c47", "c48", "c49", "c50", "c51") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r29"."package" FROM "__grizzle_qti"."__stored_ub2ta2fhfi" AS "r29" WHERE "r29"."package" = "r23"."c48" AND "r29"."path" = "r23"."c49" AND "r29"."start" = "r23"."c50" AND "r29"."trait" = "r23"."c51" LIMIT 1) AS "r28"("c1")) OFFSET 0) AS "r19"("c1", "c2", "c3", "c4", "c5", "c6") RETURNING "r18"."document" AS "c1", "r18"."item_package" AS "c2", "r18"."package" AS "c3", "r18"."path" AS "c4", "r18"."start" AS "c5", "r18"."trait" AS "c6" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r30"."c3", "r30"."c4", "r30"."c5", "r30"."c6")::"pg_catalog"."text")::bigint + 64::bigint + (16::bigint + "pg_catalog"."octet_length"("r30"."c1"::"pg_catalog"."text")::bigint) + (20::bigint + "pg_catalog"."octet_length"("r30"."c2"::"pg_catalog"."text")::bigint) + (15::bigint + "pg_catalog"."octet_length"("r30"."c3"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r30"."c4"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r30"."c5"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r30"."c6"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r17" AS "r30" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_ub2ta2fhfi'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_ub2ta2fhfi'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_ub2ta2fhfi'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_7462zuir4n"("__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_item_trait_j54byi4ctx"("rows" "__grizzle_qti"."__stored_b7lpi43anj"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_qti.__item_trait_key_package_path_trait_lts573lzni) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2", "r2"."c3" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."package", "r3"."path", "r3"."trait" FROM "__grizzle_qti"."__stored_b7lpi43anj" AS "r3" WHERE "r3"."package" = "r1"."package" AND "r3"."path" = "r1"."path" AND "r3"."trait" = "r1"."trait" OFFSET 0) AS "r2"("c1", "c2", "c3") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_qti"."__stored_b7lpi43anj" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_item_trait_j54byi4ctx"("__grizzle_qti"."__stored_b7lpi43anj"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_item_trait_b77bqdoe2m"("__selection_news_document_kl5x7jx5yr" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[], "__selection_news_interaction_ixprmnpeds" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[], "__selection_news_item_mode_qmx3eqvnut" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_mrif3heytg" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_4kth6ixr7v" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_ulaairptn4" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_typed_declaration_name_3lfs4e2c3i" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_ONLY_SCAN(r14@r13 __grizzle_qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4)'
AS $$
DECLARE
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  WITH "r2"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_qti"."__stored_b7lpi43anj" AS "r3" ("package", "path", "trait") SELECT "r4"."c66", "r4"."c67", "r4"."c68" FROM ((SELECT "r5"."c5" AS "c66", "r5"."c6"::"pg_catalog"."text" AS "c67", 0::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c5" AS "c66", "r6"."c6"::"pg_catalog"."text" AS "c67", 4::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r7"."c5" AS "c66", "r7"."c6"::"pg_catalog"."text" AS "c67", 3::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r8"."c5" AS "c66", "r8"."c6"::"pg_catalog"."text" AS "c67", 1::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r9"."c3" AS "c66", "r9"."c4"::"pg_catalog"."text" AS "c67", 6::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r10"."c5" AS "c66", "r10"."c6"::"pg_catalog"."text" AS "c67", 2::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r10"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r11"."c66", "r11"."c67", "r11"."c68" FROM (SELECT "r12"."c4", "r12"."c5"::"pg_catalog"."text", 5::smallint FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r12"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r14"."package" FROM "__grizzle_qti"."__stored_ysotk5jeif" AS "r14" WHERE "r14"."package" = "r12"."c4" AND "r14"."path" = "r12"."c5" OFFSET 0) AS "r13"("c61")) OFFSET 0) AS "r11"("c66", "c67", "c68"))) AS "r4"("c66", "c67", "c68") RETURNING "r3"."package" AS "c1", "r3"."path" AS "c2", "r3"."trait" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r15"."c1", "r15"."c2", "r15"."c3")::"pg_catalog"."text")::bigint + 64::bigint + (15::bigint + "pg_catalog"."octet_length"("r15"."c1"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r15"."c2"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r15"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r2" AS "r15" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_b7lpi43anj'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_b7lpi43anj'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_b7lpi43anj'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_item_trait_b77bqdoe2m"("__grizzle_qti"."__delta_news_document_grfc5wfno2"[], "__grizzle_qti"."__delta_news_interaction_45utnirmww"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__upkeep_item_trait_pir3yvlgkk"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "__selection_news_document_kl5x7jx5yr" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[], "__selection_news_interaction_ixprmnpeds" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[], "__selection_news_item_mode_qmx3eqvnut" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_mrif3heytg" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_4kth6ixr7v" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_ulaairptn4" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_typed_declaration_name_3lfs4e2c3i" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_ONLY_SCAN(r14@r13 __grizzle_qti.__item_trait_key_package_path_trait_lts573lzni) NO_GATHER(r14@r13) INDEX_SCAN(r33@r32 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r33@r32) NO_GATHER(r32@r31) JOIN_ORDER(r30@r29 r31@r29) NESTED_LOOP_PLAIN(r31@r29) NO_GATHER(r31@r29) INDEX_SCAN(r38@r37 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r38@r37) NO_GATHER(r37@r36) JOIN_ORDER(r35@r34 r36@r34) NESTED_LOOP_PLAIN(r36@r34) NO_GATHER(r36@r34) INDEX_SCAN(r43@r42 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r43@r42) NO_GATHER(r42@r41) JOIN_ORDER(r40@r39 r41@r39) NESTED_LOOP_PLAIN(r41@r39) NO_GATHER(r41@r39) INDEX_SCAN(r48@r47 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r48@r47) NO_GATHER(r47@r46) JOIN_ORDER(r45@r44 r46@r44) NESTED_LOOP_PLAIN(r46@r44) NO_GATHER(r46@r44) INDEX_ONLY_SCAN(r53@r52 qti.__interaction_ix_package_path_kind_tqw32oupgu) NO_GATHER(r53@r52) NO_GATHER(r52@r51) JOIN_ORDER(r50@r49 r51@r49) NESTED_LOOP_PLAIN(r51@r49) NO_GATHER(r51@r49) INDEX_ONLY_SCAN(r58@r57 qti.__typed_declaration_name_ix_package_path_base_type_raayld66ck) NO_GATHER(r58@r57) NO_GATHER(r57@r56) JOIN_ORDER(r55@r54 r56@r54) NESTED_LOOP_PLAIN(r56@r54) NO_GATHER(r56@r54) INDEX_ONLY_SCAN(r65@r64 __grizzle_qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) NO_GATHER(r65@r64) INDEX_SCAN(r63@r62 qti.__document_pk_4kx3ps5ktb) NO_GATHER(r63@r62) NO_GATHER(r62@r61) JOIN_ORDER(r60@r59 r61@r59) NESTED_LOOP_PLAIN(r61@r59) NO_GATHER(r61@r59) NO_GATHER(r28@r15) NO_GATHER(r29@r15) NO_GATHER(r34@r15) NO_GATHER(r39@r15) NO_GATHER(r44@r15) NO_GATHER(r49@r15) NO_GATHER(r54@r15) NO_GATHER(r59@r15) JOIN_ORDER(r3@r2 r13@r2 r15@r2) NESTED_LOOP_PLAIN(r13@r2) HASH_JOIN(r15@r2) NO_GATHER(r3@r2) NO_GATHER(r13@r2) NO_GATHER(r15@r2) NO_GATHER(r2) INDEX_SCAN(r87@r86 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r84@r83 r85@r83) NESTED_LOOP_PLAIN(r85@r83) INDEX_SCAN(r92@r91 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r89@r88 r90@r88) NESTED_LOOP_PLAIN(r90@r88) INDEX_SCAN(r97@r96 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r94@r93 r95@r93) NESTED_LOOP_PLAIN(r95@r93) INDEX_SCAN(r102@r101 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r99@r98 r100@r98) NESTED_LOOP_PLAIN(r100@r98) INDEX_ONLY_SCAN(r107@r106 qti.__interaction_ix_package_path_kind_tqw32oupgu) JOIN_ORDER(r104@r103 r105@r103) NESTED_LOOP_PLAIN(r105@r103) INDEX_ONLY_SCAN(r112@r111 qti.__typed_declaration_name_ix_package_path_base_type_raayld66ck) JOIN_ORDER(r109@r108 r110@r108) NESTED_LOOP_PLAIN(r110@r108) INDEX_ONLY_SCAN(r119@r118 __grizzle_qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) INDEX_SCAN(r117@r116 qti.__document_pk_4kx3ps5ktb) JOIN_ORDER(r114@r113 r115@r113) NESTED_LOOP_PLAIN(r115@r113) INDEX_ONLY_SCAN(r121@r120 __grizzle_qti.__item_trait_key_package_path_trait_lts573lzni)'
AS $$
DECLARE
  "__gone" "__grizzle_qti"."__stored_b7lpi43anj"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::"__grizzle_qti"."__stored_b7lpi43anj"[]) AS "c1" FROM (SELECT DISTINCT ("r13"."package", "r13"."path", "r13"."trait")::"__grizzle_qti"."__stored_b7lpi43anj" FROM ((SELECT "r4"."c5" AS "c90", "r4"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r5"."c5" AS "c90", "r5"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c5" AS "c90", "r6"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r7"."c5" AS "c90", "r7"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r8"."c3" AS "c90", "r8"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r9"."c5" AS "c90", "r9"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r10"."c4" AS "c90", "r10"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r10"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r11"."c1" AS "c90", "r11"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r11"("c1", "c2") UNION SELECT "r12"."c1" AS "c90", "r12"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r12"("c1", "c2"))) AS "r3"("c90", "c91") CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path", "r14"."trait" FROM "__grizzle_qti"."__stored_b7lpi43anj" AS "r14" WHERE "r14"."package" = "r3"."c90" AND "r14"."path" = "r3"."c91" OFFSET 0) AS "r13"("package", "path", "trait") WHERE NOT EXISTS (SELECT FROM (WITH "r16"("c90", "c91") AS MATERIALIZED ((SELECT "r18"."c5" AS "c90", "r18"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r18"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r19"."c5" AS "c90", "r19"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r19"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r20"."c5" AS "c90", "r20"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r20"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r21"."c5" AS "c90", "r21"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r21"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r22"."c3" AS "c90", "r22"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r22"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r23"."c5" AS "c90", "r23"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r23"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r24"."c4" AS "c90", "r24"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r24"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r25"."c1" AS "c90", "r25"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r25"("c1", "c2") UNION SELECT "r26"."c1" AS "c90", "r26"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r26"("c1", "c2"))), "r17"("c94", "c95") AS MATERIALIZED (SELECT "r27"."c90", "r27"."c91" FROM "r16" AS "r27" OFFSET 0) SELECT "r28"."c275", "r28"."c276", "r28"."c277" FROM ((SELECT "r29"."c275", "r29"."c276", "r29"."c277" FROM (SELECT "r31"."c109", "r31"."c110"::"pg_catalog"."text", "r31"."c111" FROM "r17" AS "r30" CROSS JOIN LATERAL (SELECT "r32"."c106", "r32"."c107", "r32"."c108" FROM (SELECT "r30"."c94", "r30"."c95", 0::smallint FROM "qti"."item_mode" AS "r33" WHERE "r33"."adaptive" = true AND "r33"."package" = "r30"."c94" AND "r33"."path" = "r30"."c95" LIMIT 1::bigint) AS "r32"("c106", "c107", "c108") OFFSET 0) AS "r31"("c109", "c110", "c111") OFFSET 0) AS "r29"("c275", "c276", "c277") UNION ALL SELECT "r34"."c275", "r34"."c276", "r34"."c277" FROM (SELECT "r36"."c133", "r36"."c134"::"pg_catalog"."text", "r36"."c135" FROM "r17" AS "r35" CROSS JOIN LATERAL (SELECT "r37"."c130", "r37"."c131", "r37"."c132" FROM (SELECT "r35"."c94", "r35"."c95", 4::smallint FROM "qti"."item_mode" AS "r38" WHERE "r38"."has_template_processing" = true AND "r38"."package" = "r35"."c94" AND "r38"."path" = "r35"."c95" LIMIT 1::bigint) AS "r37"("c130", "c131", "c132") OFFSET 0) AS "r36"("c133", "c134", "c135") OFFSET 0) AS "r34"("c275", "c276", "c277") UNION ALL SELECT "r39"."c275", "r39"."c276", "r39"."c277" FROM (SELECT "r41"."c157", "r41"."c158"::"pg_catalog"."text", "r41"."c159" FROM "r17" AS "r40" CROSS JOIN LATERAL (SELECT "r42"."c154", "r42"."c155", "r42"."c156" FROM (SELECT "r40"."c94", "r40"."c95", 3::smallint FROM "qti"."item_mode" AS "r43" WHERE "r43"."has_partial_credit" = true AND "r43"."package" = "r40"."c94" AND "r43"."path" = "r40"."c95" LIMIT 1::bigint) AS "r42"("c154", "c155", "c156") OFFSET 0) AS "r41"("c157", "c158", "c159") OFFSET 0) AS "r39"("c275", "c276", "c277") UNION ALL SELECT "r44"."c275", "r44"."c276", "r44"."c277" FROM (SELECT "r46"."c181", "r46"."c182"::"pg_catalog"."text", "r46"."c183" FROM "r17" AS "r45" CROSS JOIN LATERAL (SELECT "r47"."c178", "r47"."c179", "r47"."c180" FROM (SELECT "r45"."c94", "r45"."c95", 1::smallint FROM "qti"."item_mode" AS "r48" WHERE "r48"."has_autoplay" = true AND "r48"."package" = "r45"."c94" AND "r48"."path" = "r45"."c95" LIMIT 1::bigint) AS "r47"("c178", "c179", "c180") OFFSET 0) AS "r46"("c181", "c182", "c183") OFFSET 0) AS "r44"("c275", "c276", "c277") UNION ALL SELECT "r49"."c275", "r49"."c276", "r49"."c277" FROM (SELECT "r51"."c206", "r51"."c207"::"pg_catalog"."text", "r51"."c208" FROM "r17" AS "r50" CROSS JOIN LATERAL (SELECT "r52"."c203", "r52"."c204", "r52"."c205" FROM (SELECT "r50"."c94", "r50"."c95", 6::smallint FROM "qti"."interaction" AS "r53" WHERE "r53"."kind" = 21::smallint AND "r53"."package" = "r50"."c94" AND "r53"."path" = "r50"."c95" LIMIT 1::bigint) AS "r52"("c203", "c204", "c205") OFFSET 0) AS "r51"("c206", "c207", "c208") OFFSET 0) AS "r49"("c275", "c276", "c277") UNION ALL SELECT "r54"."c275", "r54"."c276", "r54"."c277" FROM (SELECT "r56"."c231", "r56"."c232"::"pg_catalog"."text", "r56"."c233" FROM "r17" AS "r55" CROSS JOIN LATERAL (SELECT "r57"."c228", "r57"."c229", "r57"."c230" FROM (SELECT "r55"."c94", "r55"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r58" WHERE "r58"."base_type" = 10::smallint AND "r58"."package" = "r55"."c94" AND "r58"."path" = "r55"."c95" LIMIT 1::bigint) AS "r57"("c228", "c229", "c230") OFFSET 0) AS "r56"("c231", "c232", "c233") OFFSET 0) AS "r54"("c275", "c276", "c277") UNION ALL SELECT "r59"."c275", "r59"."c276", "r59"."c277" FROM (SELECT "r61"."c264", "r61"."c265"::"pg_catalog"."text", "r61"."c266" FROM "r17" AS "r60" CROSS JOIN LATERAL (SELECT "r62"."c261", "r62"."c262", "r62"."c263" FROM (SELECT "r60"."c94", "r60"."c95", 5::smallint FROM "qti"."document" AS "r63" WHERE "r63"."package" = "r60"."c94" AND "r63"."path" = "r60"."c95" AND "r63"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r65"."package" FROM "__grizzle_qti"."__stored_ysotk5jeif" AS "r65" WHERE "r65"."package" = "r60"."c94" AND "r65"."path" = "r60"."c95" OFFSET 0) AS "r64"("c256")) LIMIT 1::bigint) AS "r62"("c261", "c262", "c263") OFFSET 0) AS "r61"("c264", "c265", "c266") OFFSET 0) AS "r59"("c275", "c276", "c277"))) AS "r28"("c275", "c276", "c277")) AS "r15"("c1", "c2", "c3") WHERE "r13"."package" = "r15"."c1" AND "r13"."path" = "r15"."c2" AND "r13"."trait" = "r15"."c3")) AS "r2"("c1") INTO "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r66"."package", "r66"."path", "r66"."trait")::"pg_catalog"."text")::bigint + 64::bigint + (15::bigint + "pg_catalog"."octet_length"("r66"."package"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r66"."path"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r66"."trait"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r66" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_b7lpi43anj'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_b7lpi43anj'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_b7lpi43anj'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_qti"."__upkeep_item_trait_j54byi4ctx"("__gone");
  WITH "r67"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_qti"."__stored_b7lpi43anj" AS "r68" ("package", "path", "trait") SELECT "r69"."c1", "r69"."c2", "r69"."c3" FROM (WITH "r70"("c90", "c91") AS MATERIALIZED ((SELECT "r72"."c5" AS "c90", "r72"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r72"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r73"."c5" AS "c90", "r73"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r73"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r74"."c5" AS "c90", "r74"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r74"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r75"."c5" AS "c90", "r75"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r75"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r76"."c3" AS "c90", "r76"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r76"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r77"."c5" AS "c90", "r77"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r77"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r78"."c4" AS "c90", "r78"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r78"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r79"."c1" AS "c90", "r79"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r79"("c1", "c2") UNION SELECT "r80"."c1" AS "c90", "r80"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r80"("c1", "c2"))), "r71"("c94", "c95") AS MATERIALIZED (SELECT "r81"."c90", "r81"."c91" FROM "r70" AS "r81" OFFSET 0) SELECT "r82"."c275", "r82"."c276", "r82"."c277" FROM ((SELECT "r83"."c275", "r83"."c276", "r83"."c277" FROM (SELECT "r85"."c109", "r85"."c110"::"pg_catalog"."text", "r85"."c111" FROM "r71" AS "r84" CROSS JOIN LATERAL (SELECT "r86"."c106", "r86"."c107", "r86"."c108" FROM (SELECT "r84"."c94", "r84"."c95", 0::smallint FROM "qti"."item_mode" AS "r87" WHERE "r87"."adaptive" = true AND "r87"."package" = "r84"."c94" AND "r87"."path" = "r84"."c95" LIMIT 1::bigint) AS "r86"("c106", "c107", "c108") OFFSET 0) AS "r85"("c109", "c110", "c111") OFFSET 0) AS "r83"("c275", "c276", "c277") UNION ALL SELECT "r88"."c275", "r88"."c276", "r88"."c277" FROM (SELECT "r90"."c133", "r90"."c134"::"pg_catalog"."text", "r90"."c135" FROM "r71" AS "r89" CROSS JOIN LATERAL (SELECT "r91"."c130", "r91"."c131", "r91"."c132" FROM (SELECT "r89"."c94", "r89"."c95", 4::smallint FROM "qti"."item_mode" AS "r92" WHERE "r92"."has_template_processing" = true AND "r92"."package" = "r89"."c94" AND "r92"."path" = "r89"."c95" LIMIT 1::bigint) AS "r91"("c130", "c131", "c132") OFFSET 0) AS "r90"("c133", "c134", "c135") OFFSET 0) AS "r88"("c275", "c276", "c277") UNION ALL SELECT "r93"."c275", "r93"."c276", "r93"."c277" FROM (SELECT "r95"."c157", "r95"."c158"::"pg_catalog"."text", "r95"."c159" FROM "r71" AS "r94" CROSS JOIN LATERAL (SELECT "r96"."c154", "r96"."c155", "r96"."c156" FROM (SELECT "r94"."c94", "r94"."c95", 3::smallint FROM "qti"."item_mode" AS "r97" WHERE "r97"."has_partial_credit" = true AND "r97"."package" = "r94"."c94" AND "r97"."path" = "r94"."c95" LIMIT 1::bigint) AS "r96"("c154", "c155", "c156") OFFSET 0) AS "r95"("c157", "c158", "c159") OFFSET 0) AS "r93"("c275", "c276", "c277") UNION ALL SELECT "r98"."c275", "r98"."c276", "r98"."c277" FROM (SELECT "r100"."c181", "r100"."c182"::"pg_catalog"."text", "r100"."c183" FROM "r71" AS "r99" CROSS JOIN LATERAL (SELECT "r101"."c178", "r101"."c179", "r101"."c180" FROM (SELECT "r99"."c94", "r99"."c95", 1::smallint FROM "qti"."item_mode" AS "r102" WHERE "r102"."has_autoplay" = true AND "r102"."package" = "r99"."c94" AND "r102"."path" = "r99"."c95" LIMIT 1::bigint) AS "r101"("c178", "c179", "c180") OFFSET 0) AS "r100"("c181", "c182", "c183") OFFSET 0) AS "r98"("c275", "c276", "c277") UNION ALL SELECT "r103"."c275", "r103"."c276", "r103"."c277" FROM (SELECT "r105"."c206", "r105"."c207"::"pg_catalog"."text", "r105"."c208" FROM "r71" AS "r104" CROSS JOIN LATERAL (SELECT "r106"."c203", "r106"."c204", "r106"."c205" FROM (SELECT "r104"."c94", "r104"."c95", 6::smallint FROM "qti"."interaction" AS "r107" WHERE "r107"."kind" = 21::smallint AND "r107"."package" = "r104"."c94" AND "r107"."path" = "r104"."c95" LIMIT 1::bigint) AS "r106"("c203", "c204", "c205") OFFSET 0) AS "r105"("c206", "c207", "c208") OFFSET 0) AS "r103"("c275", "c276", "c277") UNION ALL SELECT "r108"."c275", "r108"."c276", "r108"."c277" FROM (SELECT "r110"."c231", "r110"."c232"::"pg_catalog"."text", "r110"."c233" FROM "r71" AS "r109" CROSS JOIN LATERAL (SELECT "r111"."c228", "r111"."c229", "r111"."c230" FROM (SELECT "r109"."c94", "r109"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r112" WHERE "r112"."base_type" = 10::smallint AND "r112"."package" = "r109"."c94" AND "r112"."path" = "r109"."c95" LIMIT 1::bigint) AS "r111"("c228", "c229", "c230") OFFSET 0) AS "r110"("c231", "c232", "c233") OFFSET 0) AS "r108"("c275", "c276", "c277") UNION ALL SELECT "r113"."c275", "r113"."c276", "r113"."c277" FROM (SELECT "r115"."c264", "r115"."c265"::"pg_catalog"."text", "r115"."c266" FROM "r71" AS "r114" CROSS JOIN LATERAL (SELECT "r116"."c261", "r116"."c262", "r116"."c263" FROM (SELECT "r114"."c94", "r114"."c95", 5::smallint FROM "qti"."document" AS "r117" WHERE "r117"."package" = "r114"."c94" AND "r117"."path" = "r114"."c95" AND "r117"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r119"."package" FROM "__grizzle_qti"."__stored_ysotk5jeif" AS "r119" WHERE "r119"."package" = "r114"."c94" AND "r119"."path" = "r114"."c95" OFFSET 0) AS "r118"("c256")) LIMIT 1::bigint) AS "r116"("c261", "c262", "c263") OFFSET 0) AS "r115"("c264", "c265", "c266") OFFSET 0) AS "r113"("c275", "c276", "c277"))) AS "r82"("c275", "c276", "c277")) AS "r69"("c1", "c2", "c3") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r121"."package" FROM "__grizzle_qti"."__stored_b7lpi43anj" AS "r121" WHERE "r121"."package" = "r69"."c1" AND "r121"."path" = "r69"."c2" AND "r121"."trait" = "r69"."c3" LIMIT 1) AS "r120"("c1")) RETURNING "r68"."package" AS "c1", "r68"."path" AS "c2", "r68"."trait" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r122"."c1", "r122"."c2", "r122"."c3")::"pg_catalog"."text")::bigint + 64::bigint + (15::bigint + "pg_catalog"."octet_length"("r122"."c1"::"pg_catalog"."text")::bigint) + (12::bigint + "pg_catalog"."octet_length"("r122"."c2"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r122"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r67" AS "r122" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_b7lpi43anj'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_b7lpi43anj'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_qti'::"pg_catalog"."text", TABLE = '__stored_b7lpi43anj'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__upkeep_item_trait_pir3yvlgkk"("__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "__grizzle_qti"."__delta_news_document_grfc5wfno2"[], "__grizzle_qti"."__delta_news_interaction_45utnirmww"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r3) NO_GATHER(r7@r6) NO_GATHER(r6@r5) NO_GATHER(r5) JOIN_ORDER(r12 r13 r15 r16) NESTED_LOOP_PLAIN(r13) NESTED_LOOP_PLAIN(r15) NESTED_LOOP_PLAIN(r16) TID_SCAN(r12) NO_GATHER(r13) NO_GATHER(r16) JOIN_ORDER(r17 r18 r20) NESTED_LOOP_PLAIN(r18) NESTED_LOOP_PLAIN(r20) TID_SCAN(r17) NO_GATHER(r18) NO_GATHER(r20)'
AS $$
DECLARE
  "__tags" bigint[];
  "__walked" bigint[];
  "__tag" bigint;
  "__due" smallint[];
  "__part" smallint;
  "__lo" smallint;
  "__hi" smallint;
  "__again" boolean;
  "__locks" bigint[];
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF "pg_catalog"."pg_trigger_depth"() > 1 THEN SET CONSTRAINTS "__grizzle_qti"."__judge" DEFERRED; INSERT INTO "__grizzle_qti"."__judge_marker" AS "r1" ("nonce") VALUES (NEW."nonce") RETURNING "r1"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r2" WHERE "r2"."ctid" = "__at" ; ELSE SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; IF COALESCE("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text") <> NEW."nonce"::"pg_catalog"."text" THEN RAISE EXCEPTION 'the rule judge''s state of this transaction was reset before COMMIT' USING ERRCODE = '55000'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'a RESET ALL or DISCARD after a write discards what the rule judge reads of it at COMMIT; write again in a transaction that resets no setting'::"pg_catalog"."text"; END IF; "__set" := "pg_catalog"."set_config"("__prefix" || '_run'::"pg_catalog"."text", "pg_catalog"."gen_random_uuid"()::"pg_catalog"."text", true); "__due" := '{}'::smallint[]; "__tags" := '{}'::bigint[]; "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r4"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r4"("c1") LOOP IF "__tag" < 838601466827351::bigint THEN IF "__tag" < 222184018397575::bigint THEN IF "__tag" < 163458545602022::bigint THEN "__due" := "__due" || '{5,8}'::smallint[]; PERFORM "__grizzle_qti"."__judge_net_item_trait_3y5gv2yks4"(); ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; ELSE IF "__tag" < 576862997050417::bigint THEN "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "__grizzle_qti"."__judge_net_document_nprfjjak7x"(); ELSE IF "__tag" < 730753238066291::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 1004075745557038::bigint THEN IF "__tag" < 909383404202025::bigint THEN "__due" := "__due" || '{0,2}'::smallint[]; PERFORM "__grizzle_qti"."__judge_net_typed_declaration_name_crufusg4uw"(); ELSE "__due" := "__due" || '{7}'::smallint[]; END IF; ELSE IF "__tag" < 1054476704279722::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE IF "__tag" < 1061049812056251::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP; IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF; "__locks" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; PERFORM "r5"."c5" FROM (SELECT "__grizzle_qti"."__borrow"("pg_catalog"."array_agg"("r6"."c1" ORDER BY "r6"."c3", "r6"."c1"), "pg_catalog"."array_agg"("r6"."c2" ORDER BY "r6"."c3", "r6"."c1"), 17::bigint)::"pg_catalog"."text" FROM (SELECT "r7"."c1", "pg_catalog"."bool_or"("r7"."c2"), "r7"."c3", true FROM (SELECT "r8"."c1", true, ('{0,1}'::bigint[])[("r8"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__locks") AS "r8"("c1") OFFSET 0) AS "r7"("c1", "c2", "c3") GROUP BY "r7"."c1", "r7"."c3") AS "r6"("c1", "c2", "c3", "c4") GROUP BY "r6"."c4") AS "r5"("c5"); FOR "__lo", "__hi", "__again" IN SELECT ('{0,2,3}'::smallint[])["r9"."c1"] AS "c2", ('{2,3,9}'::smallint[])["r9"."c1"] AS "c3", ('{true,true,false}'::boolean[])["r9"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r9"("c1") ORDER BY "r9"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r10"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r10"("c1") WHERE "r10"."c1" >= "__lo" AND "r10"."c1" < "__hi" ORDER BY "r10"."c1" LOOP IF "__part" < 4::smallint THEN IF "__part" < 2::smallint THEN IF "__part" < 1::smallint THEN PERFORM "__grizzle_qti"."__judge_typed_declaration_name_j5thkav7bq"("__tags"); ELSE PERFORM "__grizzle_qti"."__judge_item_ref_trait_b5556yh3r2"("__tags"); END IF; ELSE IF "__part" < 3::smallint THEN PERFORM "__grizzle_qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"("__tags"); ELSE PERFORM "__grizzle_qti"."__judge_declaration_name_zzw33nurdx"("__tags"); END IF; END IF; ELSE IF "__part" < 6::smallint THEN IF "__part" < 5::smallint THEN PERFORM "__grizzle_qti"."__judge_document_sqzas4hvkx"("__tags"); ELSE PERFORM "__grizzle_qti"."__judge_item_trait_nirmpjzalg"("__tags"); END IF; ELSE IF "__part" < 7::smallint THEN PERFORM "__grizzle_qti"."__judge_test_member_g5kfq4d57z"("__tags"); ELSE IF "__part" < 8::smallint THEN PERFORM "__grizzle_qti"."__judge_item_ref_trait_item_hxditfibmp"("__tags"); ELSE PERFORM "__grizzle_qti"."__judge_item_trait_lj6mczm5vd"("__tags"); END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r11"("c1") LOOP IF "__tag" < 838601466827351::bigint THEN IF "__tag" < 222184018397575::bigint THEN IF "__tag" < 163458545602022::bigint THEN "__due" := "__due" || '{5,8}'::smallint[]; PERFORM "__grizzle_qti"."__judge_net_item_trait_3y5gv2yks4"(); ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; ELSE IF "__tag" < 576862997050417::bigint THEN "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "__grizzle_qti"."__judge_net_document_nprfjjak7x"(); ELSE IF "__tag" < 730753238066291::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 1004075745557038::bigint THEN IF "__tag" < 909383404202025::bigint THEN "__due" := "__due" || '{0,2}'::smallint[]; PERFORM "__grizzle_qti"."__judge_net_typed_declaration_name_crufusg4uw"(); ELSE "__due" := "__due" || '{7}'::smallint[]; END IF; ELSE IF "__tag" < 1054476704279722::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE IF "__tag" < 1061049812056251::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP; END IF; END LOOP; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", ''::"pg_catalog"."text", true) FROM "__grizzle_qti"."__judge_secret" AS "r12" CROSS JOIN (SELECT DISTINCT "r14"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r14"("c1")) AS "r13"("c1") CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r15"("c1") CROSS JOIN (VALUES ('_a'::"pg_catalog"."text"), ('_r'::"pg_catalog"."text") OFFSET 0) AS "r16"("c1") WHERE "r12"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", true) <> ''::"pg_catalog"."text"; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", ''::"pg_catalog"."text", true) FROM "__grizzle_qti"."__judge_secret" AS "r17" CROSS JOIN (SELECT DISTINCT "r19"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r19"("c1")) AS "r18"("c1") CROSS JOIN (VALUES ('_c'::"pg_catalog"."text", ''::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_a'::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_r'::"pg_catalog"."text") OFFSET 0) AS "r20"("c1", "c2") WHERE "r17"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", true) <> ''::"pg_catalog"."text"; "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_run'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__judge"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_declaration_name_delete_msx7uwsgmx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_declaration_name_delete_msx7uwsgmx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_declaration_name_insert_vjxsd4tz76"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_declaration_name_insert_vjxsd4tz76"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_declaration_name_update_gmpnorkoxn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  SELECT "__delta_news_declaration_name_3gkulzvmrz" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_declaration_name_update_gmpnorkoxn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_document_delete_42epri2ji6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_document_delete_42epri2ji6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_document_insert_gqnztm3t66"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_document_insert_gqnztm3t66"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_document_update_nwrctk2fxy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_grfc5wfno2";
  SELECT "__delta_news_document_grfc5wfno2" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_document_update_nwrctk2fxy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_interaction_delete_zta7w2dxm2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_interaction_delete_zta7w2dxm2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_interaction_insert_aw2iossdau"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_interaction_insert_aw2iossdau"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_interaction_update_25mi3bsled"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_45utnirmww";
  SELECT "__delta_news_interaction_45utnirmww" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_interaction_update_25mi3bsled"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_item_mode_delete_qqtoqd5k5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_item_mode_delete_qqtoqd5k5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_item_mode_insert_wq6njwmfmc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_item_mode_insert_wq6njwmfmc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_item_mode_update_7bspkoaenx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  SELECT "__delta_news_item_mode_ccnoizxnwp" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_item_mode_update_7bspkoaenx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_item_ref_trait_delete_tvz76zl6nw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_item_ref_trait_delete_tvz76zl6nw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_item_ref_trait_insert_lgskqal27u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_item_ref_trait_insert_lgskqal27u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_item_ref_trait_update_3jblx7w7t6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  SELECT "__delta_news_item_ref_trait_eljrgrnr2l" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_item_ref_trait_update_3jblx7w7t6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_test_member_delete_h62hhbqlfe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_test_member_delete_h62hhbqlfe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_test_member_insert_3ekotvf567"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_test_member_insert_3ekotvf567"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_test_member_update_nj3lwuno3t"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  SELECT "__delta_news_test_member_vpzirmrlr5" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_test_member_update_nj3lwuno3t"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_typed_declaration_name_delete_agwhvara2g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_typed_declaration_name_delete_agwhvara2g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  SELECT "__delta_news_typed_declaration_name_onpuo25nis" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_delete_7krl5nd3eu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", (-1)::smallint)::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "olds" AS "r1" INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path")::"__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"), '{}'::"__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[]) FROM "olds" AS "r2" INTO "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 576862997050417::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d576862997050417_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c576862997050417'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_delete_7krl5nd3eu"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_insert_ipxeen35ue"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "news" AS "r1" INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 576862997050417::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d576862997050417_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c576862997050417'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_insert_ipxeen35ue"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_update_6x4hm3a6cc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r7) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path") INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  SELECT "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", (-1)::smallint)::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path") INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path")::"__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"), '{}'::"__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path") INTO "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r7" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 576862997050417::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d576862997050417_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c576862997050417'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_update_6x4hm3a6cc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_declaration_name_delete_eymlhjgkid"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_3gkulzvmrz") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_declaration_name_delete_eymlhjgkid"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_declaration_name_insert_jky3fkj5am"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_3gkulzvmrz") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_declaration_name_insert_jky3fkj5am"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_declaration_name_update_xpcw4bkuoo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  SELECT "__delta_news_declaration_name_3gkulzvmrz" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"__grizzle_qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_3gkulzvmrz") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_declaration_name_update_xpcw4bkuoo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_document_delete_xmuawzvmyb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_document_delete_xmuawzvmyb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_document_insert_secerzcxfn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_document_insert_secerzcxfn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_document_update_deaaon63e5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "__grizzle_qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_grfc5wfno2";
  SELECT "__delta_news_document_grfc5wfno2" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"__grizzle_qti"."__delta_news_document_grfc5wfno2"), '{}'::"__grizzle_qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_document_update_deaaon63e5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_interaction_delete_5mklj7tbkh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_interaction_delete_5mklj7tbkh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_interaction_insert_fgp2zd2b33"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_interaction_insert_fgp2zd2b33"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_interaction_update_jzs4xt2bqm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "__grizzle_qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_45utnirmww";
  SELECT "__delta_news_interaction_45utnirmww" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_interaction_45utnirmww"), '{}'::"__grizzle_qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_interaction_update_jzs4xt2bqm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_mode_delete_5qwxhlxrz6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_mode_delete_5qwxhlxrz6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_mode_insert_b7kuttvq7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_mode_insert_b7kuttvq7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_mode_update_piekowpt7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  SELECT "__delta_news_item_mode_ccnoizxnwp" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_mode_update_piekowpt7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_ref_trait_delete_tbf7tgluut"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_delete_tbf7tgluut"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_ref_trait_insert_527gxgz5jx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_insert_527gxgz5jx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  SELECT "__delta_news_item_ref_trait_eljrgrnr2l" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_5a63ij2j72" "__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_5a63ij2j72") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c909383404202025'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c909383404202025'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_item_5a63ij2j72"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_5a63ij2j72" "__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_5a63ij2j72") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c909383404202025'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c909383404202025'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_item_5a63ij2j72"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_5a63ij2j72" "__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  SELECT "__delta_news_item_ref_trait_item_5a63ij2j72" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"__grizzle_qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_5a63ij2j72") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c909383404202025'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c909383404202025'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_item_5a63ij2j72"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_trait_delete_xbfjt3iduh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_trait_vo7oncxvgj" "__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"[];
  "__delta_olds_item_trait_vvsy3jbnnh" "__grizzle_qti"."__delta_olds_item_trait_vvsy3jbnnh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "olds" AS "r1" INTO "__delta_news_item_trait_vo7oncxvgj";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path", "r2"."trait")::"__grizzle_qti"."__delta_olds_item_trait_vvsy3jbnnh"), '{}'::"__grizzle_qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) FROM "olds" AS "r2" INTO "__delta_olds_item_trait_vvsy3jbnnh";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_vo7oncxvgj") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_vvsy3jbnnh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c156785010945531'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_trait_vo7oncxvgj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_trait_delete_xbfjt3iduh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_trait_insert_ql5kvtfauq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_trait_vo7oncxvgj" "__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "news" AS "r1" INTO "__delta_news_item_trait_vo7oncxvgj";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_vo7oncxvgj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c156785010945531'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_trait_vo7oncxvgj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_trait_insert_ql5kvtfauq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_item_trait_update_rclrcf6ew7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r7) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_item_trait_vo7oncxvgj" "__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"[];
  "__delta_olds_item_trait_vvsy3jbnnh" "__grizzle_qti"."__delta_olds_item_trait_vvsy3jbnnh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_trait_vo7oncxvgj";
  SELECT "__delta_news_item_trait_vo7oncxvgj" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."trait", (-1)::smallint)::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"__grizzle_qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_trait_vo7oncxvgj";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path", "r5"."trait")::"__grizzle_qti"."__delta_olds_item_trait_vvsy3jbnnh"), '{}'::"__grizzle_qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path" AND "r6"."trait" = "r5"."trait") INTO "__delta_olds_item_trait_vvsy3jbnnh";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_vo7oncxvgj") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_vvsy3jbnnh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r7" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c156785010945531'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_trait_vo7oncxvgj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_item_trait_update_rclrcf6ew7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_test_member_delete_tjgecgt2sw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_vpzirmrlr5") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_test_member_delete_tjgecgt2sw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_test_member_insert_nguslnsx7a"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_vpzirmrlr5") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_test_member_insert_nguslnsx7a"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_test_member_update_nqc5ojm7af"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  SELECT "__delta_news_test_member_vpzirmrlr5" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"__grizzle_qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_vpzirmrlr5") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_test_member_update_nqc5ojm7af"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_update_afzpvijtjl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  SELECT "__delta_news_typed_declaration_name_onpuo25nis" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('13:__grizzle_qti7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_update_afzpvijtjl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptivePoolItem) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."item", OLD."item_package", OLD."package", OLD."path", OLD."section", OLD."start"), (NEW."document", NEW."item", NEW."item_package", NEW."package", NEW."path", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptivePoolItem) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_adaptive_ref_53hpu7xll5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRef) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."href", OLD."package", OLD."path", OLD."role", OLD."section"), (NEW."href", NEW."package", NEW."path", NEW."role", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRef) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_adaptive_ref_target_tw7qrccff6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRefTarget) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."role", OLD."section", OLD."target"), (NEW."package", NEW."path", NEW."role", NEW."section", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRefTarget) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_adaptive_section_idch23qfff"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveSection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."engine", OLD."identifier", OLD."package", OLD."part", OLD."path", OLD."section"), (NEW."engine", NEW."identifier", NEW."package", NEW."part", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveSection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_choice_4dx7qxfvve"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Choice) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."interaction", OLD."package", OLD."path", OLD."response_identifier", OLD."start"), (NEW."identifier", NEW."interaction", NEW."package", NEW."path", NEW."response_identifier", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Choice) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_content_trjrn7kzvd"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Content) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."text", OLD."digest"), (NEW."text", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Content) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_custom_operator_call_piypnnutei"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorCall) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."class_name", OLD."element_children", OLD."has_open_attribute", OLD."language", OLD."package", OLD."path", OLD."start"), (NEW."class_name", NEW."element_children", NEW."has_open_attribute", NEW."language", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorCall) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_custom_operator_definition_q6625nt2uf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorDefinition) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."definition", OLD."package", OLD."path", OLD."start"), (NEW."definition", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorDefinition) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_custom_operator_operand_cb6yunvw4m"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorOperand) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."all_members_base_value", OLD."base_type", OLD."cardinality", OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank", OLD."start"), (NEW."all_members_base_value", NEW."base_type", NEW."cardinality", NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorOperand) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_declaration_name_on7hrafiqb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DeclarationName) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."cardinality", OLD."declaration_kind", OLD."identifier", OLD."package", OLD."path", OLD."start"), (NEW."cardinality", NEW."declaration_kind", NEW."identifier", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DeclarationName) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_digital_material_zirqqliv54"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DigitalMaterial) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."href", OLD."mime_type", OLD."package", OLD."path", OLD."start", OLD."target"), (NEW."href", NEW."mime_type", NEW."package", NEW."path", NEW."start", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DigitalMaterial) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_document_noh7wufotj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Document) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."extractor", OLD."identifier", OLD."package", OLD."path", OLD."root"), (NEW."digest", NEW."extractor", NEW."identifier", NEW."package", NEW."path", NEW."root")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Document) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_document_reference_i4ywphjjao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."name", OLD."package", OLD."path", OLD."scope", OLD."start"), (NEW."kind", NEW."name", NEW."package", NEW."path", NEW."scope", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ForeignPrefixedRead) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."identifier", OLD."item_package", OLD."member", OLD."package", OLD."path", OLD."start"), (NEW."document", NEW."identifier", NEW."item_package", NEW."member", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ForeignPrefixedRead) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_interaction_7pog3n5qgg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Interaction) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."kind", OLD."package", OLD."path", OLD."response_identifier", OLD."start"), (NEW."declaration_kind", NEW."kind", NEW."package", NEW."path", NEW."response_identifier", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Interaction) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_interaction_expected_length_su32k7xcag"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLength) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLength) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_interaction_expected_lines_bid2vnkchs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLines) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLines) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_item_mode_67els2w5yt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemMode) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."adaptive", OLD."has_autoplay", OLD."has_partial_credit", OLD."has_template_processing", OLD."package", OLD."path", OLD."root", OLD."time_dependent"), (NEW."adaptive", NEW."has_autoplay", NEW."has_partial_credit", NEW."has_template_processing", NEW."package", NEW."path", NEW."root", NEW."time_dependent")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemMode) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_item_ref_section_wrf7ymawk2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefSection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."package", OLD."path", OLD."section", OLD."start"), (NEW."identifier", NEW."package", NEW."path", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefSection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_item_ref_trait_o6iycu6iqi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefTrait) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."trait"), (NEW."package", NEW."path", NEW."start", NEW."trait")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefTrait) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_late_submission_eypxgsmsej"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LateSubmission) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope"), (NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LateSubmission) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_max_attempts_dhoxgrn4ll"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxAttempts) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."attempts", OLD."package", OLD."path", OLD."scope"), (NEW."attempts", NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxAttempts) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_max_time_aldcjojqfy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxTime) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."seconds"), (NEW."package", NEW."path", NEW."scope", NEW."seconds")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxTime) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_media_7lkus7gewb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Media) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."media_digest", OLD."media_type", OLD."package", OLD."path"), (NEW."media_digest", NEW."media_type", NEW."package", NEW."path")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Media) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_media_reference_6lfjc4hxer"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MediaReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."target"), (NEW."package", NEW."path", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MediaReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_min_time_mujgtgapuk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MinTime) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."seconds"), (NEW."package", NEW."path", NEW."scope", NEW."seconds")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MinTime) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_normal_maximum_p3jaaco7uo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(NormalMaximum) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(NormalMaximum) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_operand_literal_gevcaervw3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandLiteral) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank", OLD."text"), (NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank", NEW."text")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandLiteral) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_operand_variable_iiwvxqf3ln"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandVariable) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank"), (NEW."identifier", NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandVariable) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_outcome_external_scored_r3suexa4u4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeExternalScored) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."scored_by", OLD."start"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."scored_by", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeExternalScored) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeHiddenFromCandidate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."start"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeHiddenFromCandidate) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_package_ywso4xifpb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Package) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."package"), (NEW."digest", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Package) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_package_manifest_yjkfranoen"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageManifest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."package"), (NEW."digest", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageManifest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_packaged_reference_aehxlwefpl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackagedReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."name", OLD."package", OLD."path", OLD."scope", OLD."start", OLD."target", OLD."target_root"), (NEW."kind", NEW."name", NEW."package", NEW."path", NEW."scope", NEW."start", NEW."target", NEW."target_root")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackagedReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_rubric_block_view_cj5lc7vpf4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RubricBlockView) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."sole_view", OLD."start", OLD."view"), (NEW."package", NEW."path", NEW."scope", NEW."sole_view", NEW."start", NEW."view")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RubricBlockView) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_scope_lhkh74zmoc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Scope) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope_kind", OLD."start"), (NEW."package", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Scope) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_scorer_rubric_gkxtbtcjj5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."id", OLD."package", OLD."path", OLD."start", OLD."use", OLD."view"), (NEW."id", NEW."package", NEW."path", NEW."start", NEW."use", NEW."view")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_section_p2ucvywijz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Section) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."ordinal", OLD."package", OLD."part", OLD."path", OLD."scope_kind", OLD."start"), (NEW."identifier", NEW."ordinal", NEW."package", NEW."part", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Section) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_section_shuffle_vibrm5ocax"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SectionShuffle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."section"), (NEW."package", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SectionShuffle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_session_control_2m62sa5owr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SessionControl) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."setting", OLD."value"), (NEW."package", NEW."path", NEW."scope", NEW."setting", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SessionControl) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_subsection_3p6wp65yvh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subsection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."parent", OLD."path", OLD."section"), (NEW."package", NEW."parent", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subsection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_test_identifier_cbpyisodzu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestIdentifier) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."package", OLD."path", OLD."scope_kind", OLD."start"), (NEW."identifier", NEW."package", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestIdentifier) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_test_member_qk3tkd42gp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestMember) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."item", OLD."item_package", OLD."k", OLD."kind", OLD."name", OLD."package", OLD."part", OLD."path", OLD."root", OLD."scope_kind", OLD."section", OLD."start"), (NEW."document", NEW."item", NEW."item_package", NEW."k", NEW."kind", NEW."name", NEW."package", NEW."part", NEW."path", NEW."root", NEW."scope_kind", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestMember) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_test_part_l6nr4dczyk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPart) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."navigation", OLD."ordinal", OLD."package", OLD."part", OLD."parts", OLD."path", OLD."scope_kind", OLD."start", OLD."submission"), (NEW."navigation", NEW."ordinal", NEW."package", NEW."part", NEW."parts", NEW."path", NEW."scope_kind", NEW."start", NEW."submission")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPart) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_test_part_title_ytf2zuoxaj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPartTitle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."title"), (NEW."package", NEW."path", NEW."start", NEW."title")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPartTitle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_test_root_75pnarnmqn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestRoot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."parts", OLD."path", OLD."root", OLD."start", OLD."test"), (NEW."package", NEW."parts", NEW."path", NEW."root", NEW."start", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestRoot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_typed_declaration_name_hagbl7l3ut"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TypedDeclarationName) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."base_type", OLD."cardinality", OLD."declaration_kind", OLD."identifier", OLD."package", OLD."path", OLD."start"), (NEW."base_type", NEW."cardinality", NEW."declaration_kind", NEW."identifier", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TypedDeclarationName) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UncountingEndAttempt) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."package", OLD."path", OLD."start"), (NEW."kind", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UncountingEndAttempt) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_undeliverable_test_ntcqnwhiy5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UndeliverableTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."rule"), (NEW."package", NEW."path", NEW."rule")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UndeliverableTest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."__immutable_unlimited_attempts_2hfx4ibslw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UnlimitedAttempts) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope"), (NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UnlimitedAttempts) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_eccvupwo7s"("__grizzle_qti"."__stored_ysotk5jeif"[]) IS 'the rule judge''s upkeep of stored relation __canonical_57db38239a2b70f0: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation __canonical_57db38239a2b70f0: the facts of the units a transaction founded';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation __canonical_57db38239a2b70f0';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_5nckrydrgl"("__grizzle_qti"."__stored_ub2ta2fhfi"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem: the facts of the units a transaction founded';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_item_ref_trait_item_7462zuir4n"("__grizzle_qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_item_trait_j54byi4ctx"("__grizzle_qti"."__stored_b7lpi43anj"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_item_trait_b77bqdoe2m"("__grizzle_qti"."__delta_news_document_grfc5wfno2"[], "__grizzle_qti"."__delta_news_interaction_45utnirmww"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait: the facts of the units a transaction founded';

COMMENT ON FUNCTION "__grizzle_qti"."__upkeep_item_trait_pir3yvlgkk"("__grizzle_qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "__grizzle_qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "__grizzle_qti"."__delta_news_document_grfc5wfno2"[], "__grizzle_qti"."__delta_news_interaction_45utnirmww"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_item_mode_ccnoizxnwp"[], "__grizzle_qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__held_declaration_name_delete_msx7uwsgmx"() IS 'held rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__held_declaration_name_insert_vjxsd4tz76"() IS 'held rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__held_declaration_name_update_gmpnorkoxn"() IS 'held rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__held_document_delete_42epri2ji6"() IS 'held rule capture of each delete of Document';

COMMENT ON FUNCTION "__grizzle_qti"."__held_document_insert_gqnztm3t66"() IS 'held rule capture of each insert of Document';

COMMENT ON FUNCTION "__grizzle_qti"."__held_document_update_nwrctk2fxy"() IS 'held rule capture of each update of Document';

COMMENT ON FUNCTION "__grizzle_qti"."__held_interaction_delete_zta7w2dxm2"() IS 'held rule capture of each delete of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."__held_interaction_insert_aw2iossdau"() IS 'held rule capture of each insert of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."__held_interaction_update_25mi3bsled"() IS 'held rule capture of each update of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."__held_item_mode_delete_qqtoqd5k5y"() IS 'held rule capture of each delete of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."__held_item_mode_insert_wq6njwmfmc"() IS 'held rule capture of each insert of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."__held_item_mode_update_7bspkoaenx"() IS 'held rule capture of each update of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."__held_item_ref_trait_delete_tvz76zl6nw"() IS 'held rule capture of each delete of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__held_item_ref_trait_insert_lgskqal27u"() IS 'held rule capture of each insert of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__held_item_ref_trait_update_3jblx7w7t6"() IS 'held rule capture of each update of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__held_test_member_delete_h62hhbqlfe"() IS 'held rule capture of each delete of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."__held_test_member_insert_3ekotvf567"() IS 'held rule capture of each insert of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."__held_test_member_update_nj3lwuno3t"() IS 'held rule capture of each update of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."__held_typed_declaration_name_delete_agwhvara2g"() IS 'held rule capture of each delete of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() IS 'held rule capture of each insert of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() IS 'held rule capture of each update of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_delete_7krl5nd3eu"() IS 'rule capture of each delete of __canonical_57db38239a2b70f0';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_insert_ipxeen35ue"() IS 'rule capture of each insert of __canonical_57db38239a2b70f0';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_update_6x4hm3a6cc"() IS 'rule capture of each update of __canonical_57db38239a2b70f0';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_declaration_name_delete_eymlhjgkid"() IS 'rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_declaration_name_insert_jky3fkj5am"() IS 'rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_declaration_name_update_xpcw4bkuoo"() IS 'rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_document_delete_xmuawzvmyb"() IS 'rule capture of each delete of Document';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_document_insert_secerzcxfn"() IS 'rule capture of each insert of Document';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_document_update_deaaon63e5"() IS 'rule capture of each update of Document';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_interaction_delete_5mklj7tbkh"() IS 'rule capture of each delete of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_interaction_insert_fgp2zd2b33"() IS 'rule capture of each insert of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_interaction_update_jzs4xt2bqm"() IS 'rule capture of each update of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_mode_delete_5qwxhlxrz6"() IS 'rule capture of each delete of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_mode_insert_b7kuttvq7x"() IS 'rule capture of each insert of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_mode_update_piekowpt7x"() IS 'rule capture of each update of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_delete_tbf7tgluut"() IS 'rule capture of each delete of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_insert_527gxgz5jx"() IS 'rule capture of each insert of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() IS 'rule capture of each update of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() IS 'rule capture of each delete of ItemRefTraitItem';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() IS 'rule capture of each insert of ItemRefTraitItem';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() IS 'rule capture of each update of ItemRefTraitItem';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_trait_delete_xbfjt3iduh"() IS 'rule capture of each delete of ItemTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_trait_insert_ql5kvtfauq"() IS 'rule capture of each insert of ItemTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_item_trait_update_rclrcf6ew7"() IS 'rule capture of each update of ItemTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_test_member_delete_tjgecgt2sw"() IS 'rule capture of each delete of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_test_member_insert_nguslnsx7a"() IS 'rule capture of each insert of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_test_member_update_nqc5ojm7af"() IS 'rule capture of each update of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() IS 'rule capture of each delete of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() IS 'rule capture of each insert of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__capture_typed_declaration_name_update_afzpvijtjl"() IS 'rule capture of each update of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() IS 'immutability guard of AdaptivePoolItem';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_adaptive_ref_53hpu7xll5"() IS 'immutability guard of AdaptiveRef';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_adaptive_ref_target_tw7qrccff6"() IS 'immutability guard of AdaptiveRefTarget';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_adaptive_section_idch23qfff"() IS 'immutability guard of AdaptiveSection';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_choice_4dx7qxfvve"() IS 'immutability guard of Choice';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_content_trjrn7kzvd"() IS 'immutability guard of Content';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_custom_operator_call_piypnnutei"() IS 'immutability guard of CustomOperatorCall';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_custom_operator_definition_q6625nt2uf"() IS 'immutability guard of CustomOperatorDefinition';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_custom_operator_operand_cb6yunvw4m"() IS 'immutability guard of CustomOperatorOperand';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_declaration_name_on7hrafiqb"() IS 'immutability guard of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_digital_material_zirqqliv54"() IS 'immutability guard of DigitalMaterial';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_document_noh7wufotj"() IS 'immutability guard of Document';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_document_reference_i4ywphjjao"() IS 'immutability guard of DocumentReference';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() IS 'immutability guard of ForeignPrefixedRead';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_interaction_7pog3n5qgg"() IS 'immutability guard of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_interaction_expected_length_su32k7xcag"() IS 'immutability guard of InteractionExpectedLength';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_interaction_expected_lines_bid2vnkchs"() IS 'immutability guard of InteractionExpectedLines';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_item_mode_67els2w5yt"() IS 'immutability guard of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_item_ref_section_wrf7ymawk2"() IS 'immutability guard of ItemRefSection';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_item_ref_trait_o6iycu6iqi"() IS 'immutability guard of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_late_submission_eypxgsmsej"() IS 'immutability guard of LateSubmission';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_max_attempts_dhoxgrn4ll"() IS 'immutability guard of MaxAttempts';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_max_time_aldcjojqfy"() IS 'immutability guard of MaxTime';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_media_7lkus7gewb"() IS 'immutability guard of Media';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_media_reference_6lfjc4hxer"() IS 'immutability guard of MediaReference';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_min_time_mujgtgapuk"() IS 'immutability guard of MinTime';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_normal_maximum_p3jaaco7uo"() IS 'immutability guard of NormalMaximum';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_operand_literal_gevcaervw3"() IS 'immutability guard of OperandLiteral';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_operand_variable_iiwvxqf3ln"() IS 'immutability guard of OperandVariable';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_outcome_external_scored_r3suexa4u4"() IS 'immutability guard of OutcomeExternalScored';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"() IS 'immutability guard of OutcomeHiddenFromCandidate';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_package_ywso4xifpb"() IS 'immutability guard of Package';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_package_manifest_yjkfranoen"() IS 'immutability guard of PackageManifest';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_packaged_reference_aehxlwefpl"() IS 'immutability guard of PackagedReference';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_rubric_block_view_cj5lc7vpf4"() IS 'immutability guard of RubricBlockView';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_scope_lhkh74zmoc"() IS 'immutability guard of Scope';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_scorer_rubric_gkxtbtcjj5"() IS 'immutability guard of ScorerRubric';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_section_p2ucvywijz"() IS 'immutability guard of Section';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_section_shuffle_vibrm5ocax"() IS 'immutability guard of SectionShuffle';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_session_control_2m62sa5owr"() IS 'immutability guard of SessionControl';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_subsection_3p6wp65yvh"() IS 'immutability guard of Subsection';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_test_identifier_cbpyisodzu"() IS 'immutability guard of TestIdentifier';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_test_member_qk3tkd42gp"() IS 'immutability guard of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_test_part_l6nr4dczyk"() IS 'immutability guard of TestPart';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_test_part_title_ytf2zuoxaj"() IS 'immutability guard of TestPartTitle';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_test_root_75pnarnmqn"() IS 'immutability guard of TestRoot';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_typed_declaration_name_hagbl7l3ut"() IS 'immutability guard of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() IS 'immutability guard of UncountingEndAttempt';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_undeliverable_test_ntcqnwhiy5"() IS 'immutability guard of UndeliverableTest';

COMMENT ON FUNCTION "__grizzle_qti"."__immutable_unlimited_attempts_2hfx4ibslw"() IS 'immutability guard of UnlimitedAttempts';
