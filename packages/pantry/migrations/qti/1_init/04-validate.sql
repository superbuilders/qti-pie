CREATE OR REPLACE FUNCTION "qti"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r5@r4 qti.__declaration_name_pk_dn7lm6didd) SEQ_SCAN(r3@r2) JOIN_ORDER(r6 r1) HASH_JOIN(r1) SEQ_SCAN(r6) SEQ_SCAN(r10@r9) SEQ_SCAN(r12@r11) SEQ_SCAN(r14@r13) SEQ_SCAN(r16@r15) INDEX_ONLY_SCAN(r20@r19 qti.__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n) SEQ_SCAN(r18@r17) JOIN_ORDER(r21 r7) HASH_JOIN(r7) SEQ_SCAN(r21) INDEX_SCAN(r25@r24 qti.__test_member_pk_wet4lmmyby) JOIN_ORDER(r23@r22 r24@r22) NESTED_LOOP_PLAIN(r24@r22) SEQ_SCAN(r23@r22) JOIN_ORDER(r26 r22) HASH_JOIN(r22) SEQ_SCAN(r26) INDEX_ONLY_SCAN(r30@r29 qti.__test_root_pk_vsvtyf23xf) NO_GATHER(r30@r29) SEQ_SCAN(r28@r27) NO_GATHER(r28@r27) NO_GATHER(r27) INDEX_ONLY_SCAN(r34@r33 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r34@r33) SEQ_SCAN(r32@r31) NO_GATHER(r32@r31) NO_GATHER(r31) INDEX_ONLY_SCAN(r38@r37 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r38@r37) SEQ_SCAN(r36@r35) NO_GATHER(r36@r35) NO_GATHER(r35) SEQ_SCAN(r43@r42) NO_GATHER(r43@r42) NO_GATHER(r42@r41) INDEX_ONLY_SCAN(r45@r44 qti_traits.__item_trait_key_package_path_trait_yw2zdrcbbq) NO_GATHER(r45@r44) JOIN_ORDER(r41@r40 r44@r40) NESTED_LOOP_PLAIN(r44@r40) NO_GATHER(r41@r40) NO_GATHER(r44@r40) INDEX_ONLY_SCAN(r47@r46 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r47@r46) NO_GATHER(r40@r39) NO_GATHER(r39)'
AS $$
BEGIN
  MERGE INTO "qti"."__stored_wyciv4xk6w" AS "r6" USING (SELECT "r2"."c23", "r2"."c24" FROM (SELECT DISTINCT "r3"."package", "r3"."path" FROM "qti"."typed_declaration_name" AS "r3" WHERE "r3"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r5"."package" FROM "qti"."declaration_name" AS "r5" WHERE "r5"."cardinality" = 0::smallint AND "r5"."declaration_kind" = 3::smallint AND "r5"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r5"."package" = "r3"."package" AND "r5"."path" = "r3"."path" AND "r5"."start" = "r3"."start" OFFSET 0) AS "r4"("c17"))) AS "r2"("c23", "c24") OFFSET 0) AS "r1"("c1", "c2") ON "r6"."package" = "r1"."c1" AND "r6"."path" = "r1"."c2" WHEN NOT MATCHED THEN INSERT ("package", "path") VALUES ("r1"."c1", "r1"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "qti_traits"."__stored_tptoirumbk" AS "r21" USING (SELECT "r8"."c52", "r8"."c53", "r8"."c54"::"qti"."item_trait_kind" FROM ((SELECT "r9"."c52", "r9"."c53", "r9"."c54" FROM (SELECT "r10"."package", "r10"."path", 0::smallint FROM "qti"."item_mode" AS "r10" WHERE "r10"."adaptive" = true OFFSET 0) AS "r9"("c52", "c53", "c54") UNION SELECT "r11"."c52", "r11"."c53", "r11"."c54" FROM (SELECT "r12"."package", "r12"."path", 2::smallint FROM "qti"."item_mode" AS "r12" WHERE "r12"."has_template_processing" = true OFFSET 0) AS "r11"("c52", "c53", "c54") UNION SELECT "r13"."c52", "r13"."c53", "r13"."c54" FROM (SELECT "r14"."package", "r14"."path", 4::smallint FROM "qti"."interaction" AS "r14" WHERE "r14"."kind" = 21::smallint OFFSET 0) AS "r13"("c52", "c53", "c54") UNION SELECT "r15"."c52", "r15"."c53", "r15"."c54" FROM (SELECT "r16"."package", "r16"."path", 1::smallint FROM "qti"."typed_declaration_name" AS "r16" WHERE "r16"."base_type" = 10::smallint OFFSET 0) AS "r15"("c52", "c53", "c54") UNION SELECT "r17"."c52", "r17"."c53", "r17"."c54" FROM (SELECT "r18"."package", "r18"."path", 3::smallint FROM "qti"."document" AS "r18" WHERE "r18"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r20"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r20" WHERE "r20"."package" = "r18"."package" AND "r20"."path" = "r18"."path" OFFSET 0) AS "r19"("c47")) OFFSET 0) AS "r17"("c52", "c53", "c54"))) AS "r8"("c52", "c53", "c54") OFFSET 0) AS "r7"("c1", "c2", "c3") ON "r21"."package" = "r7"."c1" AND "r21"."path" = "r7"."c2" AND "r21"."trait" = "r7"."c3" WHEN NOT MATCHED THEN INSERT ("package", "path", "trait") VALUES ("r7"."c1", "r7"."c2", "r7"."c3") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "qti_traits"."__stored_777g3rfdw5" AS "r26" USING (SELECT "r24"."c5", "r24"."c6", "r23"."package", "r23"."path", "r23"."start", "r23"."trait" FROM "qti"."item_ref_trait" AS "r23" CROSS JOIN LATERAL (SELECT "r25"."document", "r25"."item_package" FROM "qti"."test_member" AS "r25" WHERE "r23"."package" = "r25"."package" AND "r23"."path" = "r25"."path" AND "r23"."start" = "r25"."start" OFFSET 0) AS "r24"("c5", "c6") OFFSET 0) AS "r22"("c1", "c2", "c3", "c4", "c5", "c6") ON "r26"."package" = "r22"."c3" AND "r26"."path" = "r22"."c4" AND "r26"."start" = "r22"."c5" AND "r26"."trait" = "r22"."c6" WHEN NOT MATCHED THEN INSERT ("document", "item_package", "package", "path", "start", "trait") VALUES ("r22"."c1", "r22"."c2", "r22"."c3", "r22"."c4", "r22"."c5", "r22"."c6") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r26"."document", "r26"."item_package"), ("r22"."c1", "r22"."c2")) THEN UPDATE SET "document" = "r22"."c1", "item_package" = "r22"."c2" ; PERFORM 1 FROM (SELECT "r27"."c18", "r27"."c19" FROM (SELECT DISTINCT "r28"."package", "r28"."path" FROM "qti"."document" AS "r28" WHERE "r28"."root" = 2::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r30"."package" FROM "qti"."test_root" AS "r30" WHERE "r30"."package" = "r28"."package" AND "r30"."path" = "r28"."path" OFFSET 0) AS "r29"("c16"))) AS "r27"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_test_root_br6fecwyq4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_test_root_br6fecwyq4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r31"."c25", "r31"."c26", "r31"."c27" FROM (SELECT DISTINCT "r32"."package", "r32"."path", "r32"."start" FROM "qti"."declaration_name" AS "r32" WHERE "r32"."cardinality" <> 3::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r34"."package" FROM "qti"."typed_declaration_name" AS "r34" WHERE "r34"."package" = "r32"."package" AND "r34"."path" = "r32"."path" AND "r34"."start" = "r32"."start" OFFSET 0) AS "r33"("c22"))) AS "r31"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __declaration_name_cardinality_in_typed_declaration_dek3izloob is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__declaration_name_cardinality_in_typed_declaration_dek3izloob'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r35"."c18", "r35"."c19" FROM (SELECT DISTINCT "r36"."package", "r36"."path" FROM "qti"."document" AS "r36" WHERE "r36"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r38"."package" FROM "qti"."item_mode" AS "r38" WHERE "r38"."package" = "r36"."package" AND "r38"."path" = "r36"."path" OFFSET 0) AS "r37"("c16"))) AS "r35"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_item_mode_sytij3f47c is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_item_mode_sytij3f47c'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r39"."c78", "r39"."c79", "r39"."c80", "r39"."c81" FROM (SELECT DISTINCT "r40"."c46", "r40"."c47", "r40"."c48", "r40"."c49" FROM (SELECT "r41"."c23", "r41"."c24", "r41"."c25", "r44"."c35" FROM (SELECT DISTINCT "r42"."c16", "r42"."c17", "r42"."c18", "r42"."c19", "r42"."c20" FROM (SELECT "r43"."document", "r43"."item_package", "r43"."package", "r43"."path", "r43"."start" FROM "qti"."test_member" AS "r43" OFFSET 0) AS "r42"("c16", "c17", "c18", "c19", "c20")) AS "r41"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r45"."trait" FROM "qti_traits"."__stored_tptoirumbk" AS "r45" WHERE "r45"."path" = "r41"."c21" AND "r45"."package" = "r41"."c22" OFFSET 0) AS "r44"("c35") OFFSET 0) AS "r40"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r47" WHERE "r47"."package" = "r40"."c46" AND "r47"."path" = "r40"."c47" AND "r47"."start" = "r40"."c48" AND "r47"."trait" = "r40"."c49" LIMIT 1) AS "r46"("c67"))) AS "r39"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n'::"pg_catalog"."text"; END IF;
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

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_SCAN(r7@r6 qti.__test_member_ix_document_item_package_root_kmuzhfjuf7) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c76", "r1"."c77", "r1"."c78", "r1"."c79" FROM (SELECT DISTINCT "r2"."c45", "r2"."c46", "r2"."c47", "r2"."c44" FROM (SELECT "r3"."c15", "r6"."c31", "r6"."c32", "r6"."c33" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r7"."package", "r7"."path", "r7"."start" FROM "qti"."test_member" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" OFFSET 0) AS "r6"("c31", "c32", "c33") OFFSET 0) AS "r2"("c44", "c45", "c46", "c47") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c45" AND "r9"."path" = "r2"."c46" AND "r9"."start" = "r2"."c47" AND "r9"."trait" = "r2"."c44" LIMIT 1) AS "r8"("c65"))) AS "r1"("c76", "c77", "c78", "c79")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_tptoirumbk'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 qti_traits.__item_trait_key_package_path_trait_yw2zdrcbbq) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c78", "r1"."c79", "r1"."c80", "r1"."c81" FROM (SELECT DISTINCT "r2"."c46", "r2"."c47", "r2"."c48", "r2"."c49" FROM (SELECT "r3"."c23", "r3"."c24", "r3"."c25", "r6"."c35" FROM (SELECT DISTINCT "r4"."c16", "r4"."c17", "r4"."c18", "r4"."c19", "r4"."c20" FROM (SELECT "r5"."c1", "r5"."c3", "r5"."c7", "r5"."c9", "r5"."c13" FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r4"("c16", "c17", "c18", "c19", "c20")) AS "r3"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r7"."trait" FROM "qti_traits"."__stored_tptoirumbk" AS "r7" WHERE "r7"."path" = "r3"."c21" AND "r7"."package" = "r3"."c22" OFFSET 0) AS "r6"("c35") OFFSET 0) AS "r2"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c46" AND "r9"."path" = "r2"."c47" AND "r9"."start" = "r2"."c48" AND "r9"."trait" = "r2"."c49" LIMIT 1) AS "r8"("c67"))) AS "r1"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'test_member'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("qti"."__delta_news_test_member_eiedodkalk"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti_traits.__item_trait_key_package_path_trait_yw2zdrcbbq) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c19", "r1"."c20", "r1"."c21" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c6" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_item_wrht6dvezr") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_tptoirumbk" AS "r4" WHERE "r4"."package" = "r2"."c2" AND "r4"."path" = "r2"."c1" AND "r4"."trait" = "r2"."c6" OFFSET 0) AS "r3"("c16"))) AS "r1"("c19", "c20", "c21")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_777g3rfdw5'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("__delta_olds_item_trait_2i3rkyitnn" "qti"."__delta_olds_item_trait_2i3rkyitnn"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 qti_traits.__item_ref_trait_item_ix_document_item_package_tsenwf24z2) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti_traits.__item_trait_key_package_path_trait_yw2zdrcbbq) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c61", "r1"."c62", "r1"."c63" FROM (SELECT DISTINCT "r2"."c36", "r2"."c37", "r2"."c38" FROM (SELECT "r3"."c13", "r3"."c14", "r3"."c15" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_olds_item_trait_2i3rkyitnn") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT true FROM "qti_traits"."__stored_777g3rfdw5" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" AND "r7"."trait" = "r3"."c15" LIMIT 1) AS "r6"("c29") OFFSET 0) AS "r2"("c36", "c37", "c38") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti_traits"."__stored_tptoirumbk" AS "r9" WHERE "r9"."package" = "r2"."c36" AND "r9"."path" = "r2"."c37" AND "r9"."trait" = "r2"."c38" LIMIT 1) AS "r8"("c52"))) AS "r1"("c61", "c62", "c63")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_tptoirumbk'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_cvgutbhpxd"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__selection_news_document_226zshumkx" "qti"."__delta_news_document_42lob7emwg"[];
  "__selection_news_document_mcwnl3wmen" "qti"."__delta_news_document_42lob7emwg"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_document_42lob7emwg"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_42lob7emwg" FROM "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 1::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) INTO "__delta_news_document_42lob7emwg";
  SELECT '{}'::"qti"."__delta_news_document_42lob7emwg"[] AS "c1", '{}'::"qti"."__delta_news_document_42lob7emwg"[] AS "c2" INTO "__selection_news_document_226zshumkx", "__selection_news_document_mcwnl3wmen";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r3"."root" AS "c1", "pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", "r3"."__count")::"qti"."__delta_news_document_42lob7emwg") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r3" WHERE "r3"."root" IN (0::smallint, 2::smallint) GROUP BY "r3"."root" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_document_226zshumkx" := "__group_rows_1"; WHEN 2::smallint THEN "__selection_news_document_mcwnl3wmen" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_document_226zshumkx") > 0 THEN PERFORM "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("__selection_news_document_226zshumkx"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_mcwnl3wmen") > 0 THEN PERFORM "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("__selection_news_document_mcwnl3wmen"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_cvgutbhpxd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_trait_xswmhjrjv6"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_item_trait_56g4xjo4b4" FROM "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 6::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) INTO "__delta_news_item_trait_56g4xjo4b4";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 THEN PERFORM "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("__delta_news_item_trait_56g4xjo4b4"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_xswmhjrjv6"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_trait_4bkwswybyt"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_olds_item_trait_2i3rkyitnn" "qti"."__delta_olds_item_trait_2i3rkyitnn"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_olds_item_trait_2i3rkyitnn" FROM "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 6::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("__delta_olds_item_trait_2i3rkyitnn"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_4bkwswybyt"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_canonical_232_fa_50_baa_3182_ee_pkljyxfxq3"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) JOIN_ORDER(r4 r5 r6) NESTED_LOOP_PLAIN(r5) NESTED_LOOP_PLAIN(r6) TID_SCAN(r5) NO_GATHER(r4) NO_GATHER(r7) NO_GATHER(r9)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."__count")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 9::smallint INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."package", "r6"."path")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r4" CROSS JOIN "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r5" CROSS JOIN LATERAL "pg_catalog"."unnest"("r5"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r6" WHERE "r5"."ctid" = "r4"."c1" AND "r4"."c2" = 9::smallint INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7";
  IF "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."c1", "r7"."c2")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM (SELECT "r8"."package", "r8"."path", "pg_catalog"."sum"("r8"."__count") OVER (PARTITION BY "r8"."package", "r8"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r8"."package", "r8"."path" ORDER BY "r8"."__count") FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r8") AS "r7"("c1", "c2", "c3", "c4") WHERE "r7"."c3" < 0::bigint AND "r7"."c4" = 1::bigint INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM (SELECT "r10"."package", "r10"."path", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."package", "r10"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."package", "r10"."path" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5") WHERE "r9"."c4" > 0::bigint AND "r9"."c5" = 1::bigint INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"; END IF;
  RETURN QUERY SELECT "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_txtjvfh62m"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", "r3"."__count")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_42lob7emwg") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 1::smallint INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."package", "r5"."path", "r5"."root", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_document_42lob7emwg"; END IF;
  INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r6" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_interaction_menxvephjv"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", "r3"."__count")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_interaction_bp63u7ovwb") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 2::smallint INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM (SELECT "r5"."declaration_kind", "r5"."kind", "r5"."package", "r5"."path", "r5"."response_identifier", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."kind"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."kind" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_interaction_bp63u7ovwb"; END IF;
  RETURN QUERY SELECT "__delta_news_interaction_bp63u7ovwb" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_mode_suhuca2vl3"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_item_mode_nnh4llr7xy"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", "r3"."__count")::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_mode_sygtrj6chp") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 3::smallint INTO "__delta_news_item_mode_sygtrj6chp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM (SELECT "r5"."adaptive", "r5"."has_template_processing", "r5"."package", "r5"."path", "r5"."root", "r5"."time_dependent", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."adaptive", "r5"."has_template_processing"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."adaptive", "r5"."has_template_processing" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_item_mode_sygtrj6chp"; END IF;
  RETURN QUERY SELECT "__delta_news_item_mode_sygtrj6chp" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_mode_suhuca2vl3"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_ref_trait_v3rllobyj7"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_item_ref_trait_lmej5pekc4"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_ref_trait_6tkjuswqfh") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 4::smallint INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM (SELECT "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_item_ref_trait_6tkjuswqfh"; END IF;
  RETURN QUERY SELECT "__delta_news_item_ref_trait_6tkjuswqfh" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_ref_trait_v3rllobyj7"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_item_ref_trait_item_4lvymiepxi"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_ref_trait_item_wrht6dvezr") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 5::smallint INTO "__delta_news_item_ref_trait_item_wrht6dvezr";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM (SELECT "r5"."document", "r5"."item_package", "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."document", "r5"."item_package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."document", "r5"."item_package" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_item_wrht6dvezr") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_item_ref_trait_item_wrht6dvezr"; END IF;
  RETURN QUERY SELECT "__delta_news_item_ref_trait_item_wrht6dvezr" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_3loengf5we"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[];
BEGIN
  IF 5::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_item_ref_trait_item_wrht6dvezr"; ELSE "__delta_news_item_ref_trait_item_wrht6dvezr" := '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("__delta_news_item_ref_trait_item_wrht6dvezr"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_3loengf5we"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_trait_h3o2xjqh5g"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) JOIN_ORDER(r4 r5 r6) NESTED_LOOP_PLAIN(r5) NESTED_LOOP_PLAIN(r6) TID_SCAN(r5) NO_GATHER(r4) NO_GATHER(r7) NO_GATHER(r9)'
AS $$
DECLARE
  "__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[];
  "__delta_olds_item_trait_2i3rkyitnn" "qti"."__delta_olds_item_trait_2i3rkyitnn"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_trait_56g4xjo4b4") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 6::smallint INTO "__delta_news_item_trait_56g4xjo4b4";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."package", "r6"."path", "r6"."trait")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r4" CROSS JOIN "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r5" CROSS JOIN LATERAL "pg_catalog"."unnest"("r5"."__delta_olds_item_trait_2i3rkyitnn") AS "r6" WHERE "r5"."ctid" = "r4"."c1" AND "r4"."c2" = 6::smallint INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."c1", "r7"."c2", "r7"."c3")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM (SELECT "r8"."package", "r8"."path", "r8"."trait", "pg_catalog"."sum"("r8"."__count") OVER (PARTITION BY "r8"."package", "r8"."path", "r8"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r8"."package", "r8"."path", "r8"."trait" ORDER BY "r8"."__count") FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r8") AS "r7"("c1", "c2", "c3", "c4", "c5") WHERE "r7"."c4" < 0::bigint AND "r7"."c5" = 1::bigint INTO "__delta_olds_item_trait_2i3rkyitnn"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3", "r9"."c4")::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM (SELECT "r10"."package", "r10"."path", "r10"."trait", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."package", "r10"."path", "r10"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."package", "r10"."path", "r10"."trait" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6") WHERE "r9"."c5" > 0::bigint AND "r9"."c6" = 1::bigint INTO "__delta_news_item_trait_56g4xjo4b4"; END IF;
  INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r11" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r11"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_trait_h3o2xjqh5g"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_test_member_rktxtopbsh"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_test_member_2baqbgnpag"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", "r3"."__count")::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_test_member_eiedodkalk") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 7::smallint INTO "__delta_news_test_member_eiedodkalk";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11", "r4"."c12", "r4"."c13", "r4"."c14")::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM (SELECT "r5"."document", "r5"."item", "r5"."item_package", "r5"."k", "r5"."kind", "r5"."name", "r5"."package", "r5"."part", "r5"."path", "r5"."root", "r5"."scope_kind", "r5"."section", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."document", "r5"."item_package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."document", "r5"."item_package" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16") WHERE "r4"."c15" > 0::bigint AND "r4"."c16" = 1::bigint INTO "__delta_news_test_member_eiedodkalk"; END IF;
  RETURN QUERY SELECT "__delta_news_test_member_eiedodkalk" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_test_member_rktxtopbsh"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_test_member_dannsxufud"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
BEGIN
  IF 7::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_test_member_rktxtopbsh"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_test_member_eiedodkalk"; ELSE "__delta_news_test_member_eiedodkalk" := '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN PERFORM "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("__delta_news_test_member_eiedodkalk"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_member_dannsxufud"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 8::smallint INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM (SELECT "r5"."base_type", "r5"."cardinality", "r5"."declaration_kind", "r5"."identifier", "r5"."package", "r5"."path", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r4"."c9" > 0::bigint AND "r4"."c10" = 1::bigint INTO "__delta_news_typed_declaration_name_pfcbmlfi5x"; END IF;
  INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r6" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_custom_operator_definition_d2k6tu6yjo"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_custom_operator_definition_d2k6tu6yjo"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_foreign_prefixed_read_kvfe54ukyf"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_foreign_prefixed_read_kvfe54ukyf"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_scope_2plpyjy4yh"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_scope_2plpyjy4yh"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_unlimited_attempts_7qj7vzjzp7"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_unlimited_attempts_7qj7vzjzp7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("__selection_news_typed_declaration_name_tdoj3reezy" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r8@r7 qti.__declaration_name_key_package_path_identifier_chs6u4yn2z) INDEX_SCAN(r10@r9 qti.__typed_declaration_name_pk_eu2ynlgh72) JOIN_ORDER(r7@r6 r9@r6) NESTED_LOOP_PLAIN(r9@r6) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1)'
AS $$
BEGIN
  INSERT INTO "qti"."__stored_wyciv4xk6w" ("package", "path") SELECT "r1"."c1", "r1"."c2" FROM (SELECT "r5"."c38", "r5"."c39" FROM (SELECT DISTINCT "r3"."c12", "r3"."c13" FROM (SELECT "r4"."c5", "r4"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_tdoj3reezy") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r3"("c12", "c13")) AS "r2"("c14", "c15") CROSS JOIN LATERAL (SELECT "r6"."c36", "r6"."c37" FROM (SELECT "r2"."c14", "r2"."c15" FROM (SELECT "r8"."start" FROM "qti"."declaration_name" AS "r8" WHERE "r8"."cardinality" = 0::smallint AND "r8"."declaration_kind" = 3::smallint AND "r8"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r8"."package" = "r2"."c14" AND "r8"."path" = "r2"."c15" OFFSET 0) AS "r7"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r10" WHERE "r10"."base_type" = 2::smallint AND "r10"."package" = "r2"."c14" AND "r10"."path" = "r2"."c15" AND "r10"."start" = "r7"."c24" LIMIT 1) AS "r9"("c30") LIMIT 1::bigint) AS "r6"("c36", "c37") OFFSET 0) AS "r5"("c38", "c39") OFFSET 0) AS "r1"("c1", "c2") ON CONFLICT ("package", "path") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_typed_declaration_name_y3iipjxnp2"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__selection_news_typed_declaration_name_tdoj3reezy" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_typed_declaration_name_pfcbmlfi5x" FROM "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 8::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r3" WHERE "r3"."base_type" = 2::smallint INTO "__selection_news_typed_declaration_name_tdoj3reezy";
  IF "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_tdoj3reezy") > 0 THEN PERFORM "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("__selection_news_typed_declaration_name_tdoj3reezy"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_typed_declaration_name_y3iipjxnp2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r7@r6 qti.__test_member_pk_wet4lmmyby) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) JOIN_ORDER(r6@r5 r8@r5) NESTED_LOOP_PLAIN(r8@r5) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1)'
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_777g3rfdw5" ("document", "item_package", "package", "path", "start", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c5", "r1"."c6" FROM (SELECT "r5"."c46", "r5"."c47", "r5"."c48", "r5"."c49", "r5"."c50", "r5"."c51" FROM (SELECT DISTINCT "r3"."c10", "r3"."c11", "r3"."c12" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c10", "c11", "c12")) AS "r2"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r6"."c25", "r6"."c26", "r2"."c13", "r2"."c14", "r2"."c15", "r8"."c33" FROM (SELECT "r7"."document", "r7"."item_package" FROM "qti"."test_member" AS "r7" WHERE "r7"."package" = "r2"."c13" AND "r7"."path" = "r2"."c14" AND "r7"."start" = "r2"."c15" OFFSET 0) AS "r6"("c25", "c26") CROSS JOIN (SELECT "r9"."trait" FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c13" AND "r9"."path" = "r2"."c14" AND "r9"."start" = "r2"."c15" OFFSET 0) AS "r8"("c33") OFFSET 0) AS "r5"("c46", "c47", "c48", "c49", "c50", "c51") OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6") ON CONFLICT ("package", "path", "start", "trait") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_rfjfd7qr52"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
BEGIN
  IF 4::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_v3rllobyj7"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_item_ref_trait_6tkjuswqfh"; ELSE "__delta_news_item_ref_trait_6tkjuswqfh" := '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN PERFORM "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("__delta_news_item_ref_trait_6tkjuswqfh"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_rfjfd7qr52"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_trait_2f4kdgskqm"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "__selection_news_document_226zshumkx" "qti"."__delta_news_document_42lob7emwg"[], "__selection_news_interaction_sanm5z4nlp" "qti"."__delta_news_interaction_bp63u7ovwb"[], "__selection_news_item_mode_s4gje7i2ju" "qti"."__delta_news_item_mode_sygtrj6chp"[], "__selection_news_item_mode_unpcmappkq" "qti"."__delta_news_item_mode_sygtrj6chp"[], "__selection_news_typed_declaration_name_ahla3hwejn" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r17@r16 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r14@r13 r15@r13) NESTED_LOOP_PLAIN(r15@r13) INDEX_SCAN(r22@r21 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r19@r18 r20@r18) NESTED_LOOP_PLAIN(r20@r18) INDEX_ONLY_SCAN(r27@r26 qti.__interaction_ix_package_path_kind_tqw32oupgu) JOIN_ORDER(r24@r23 r25@r23) NESTED_LOOP_PLAIN(r25@r23) INDEX_ONLY_SCAN(r32@r31 qti.__typed_declaration_name_ix_package_path_base_type_raayld66ck) JOIN_ORDER(r29@r28 r30@r28) NESTED_LOOP_PLAIN(r30@r28) INDEX_ONLY_SCAN(r39@r38 qti.__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n) INDEX_SCAN(r37@r36 qti.__document_pk_4kx3ps5ktb) JOIN_ORDER(r34@r33 r35@r33) NESTED_LOOP_PLAIN(r35@r33)'
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_tptoirumbk" ("package", "path", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3" FROM (WITH "r2"("c68", "c69") AS MATERIALIZED ((SELECT "r4"."c3"::"pg_catalog"."text" AS "c68", "r4"."c4"::"pg_catalog"."text" AS "c69" FROM "pg_catalog"."unnest"("__selection_news_item_mode_s4gje7i2ju") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r5"."c3"::"pg_catalog"."text" AS "c68", "r5"."c4"::"pg_catalog"."text" AS "c69" FROM "pg_catalog"."unnest"("__selection_news_item_mode_unpcmappkq") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r6"."c3"::"pg_catalog"."text" AS "c68", "r6"."c4"::"pg_catalog"."text" AS "c69" FROM "pg_catalog"."unnest"("__selection_news_interaction_sanm5z4nlp") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r7"."c5"::"pg_catalog"."text" AS "c68", "r7"."c6"::"pg_catalog"."text" AS "c69" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_ahla3hwejn") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r8"."c4"::"pg_catalog"."text" AS "c68", "r8"."c5"::"pg_catalog"."text" AS "c69" FROM "pg_catalog"."unnest"("__selection_news_document_226zshumkx") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r9"."c1"::"pg_catalog"."text" AS "c68", "r9"."c2"::"pg_catalog"."text" AS "c69" FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r9"("c1", "c2") UNION SELECT "r10"."c1"::"pg_catalog"."text" AS "c68", "r10"."c2"::"pg_catalog"."text" AS "c69" FROM "pg_catalog"."unnest"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r10"("c1", "c2"))), "r3"("c72", "c73") AS MATERIALIZED (SELECT "r11"."c68", "r11"."c69" FROM "r2" AS "r11" OFFSET 0) SELECT "r12"."c205", "r12"."c206", "r12"."c207" FROM ((SELECT "r13"."c205", "r13"."c206", "r13"."c207" FROM (SELECT "r15"."c87"::"pg_catalog"."text", "r15"."c88"::"pg_catalog"."text", "r15"."c89" FROM "r3" AS "r14" CROSS JOIN LATERAL (SELECT "r16"."c84", "r16"."c85", "r16"."c86" FROM (SELECT "r14"."c72", "r14"."c73", 0::smallint FROM "qti"."item_mode" AS "r17" WHERE "r17"."adaptive" = true AND "r17"."package" = "r14"."c72" AND "r17"."path" = "r14"."c73" LIMIT 1::bigint) AS "r16"("c84", "c85", "c86") OFFSET 0) AS "r15"("c87", "c88", "c89") OFFSET 0) AS "r13"("c205", "c206", "c207") UNION ALL SELECT "r18"."c205", "r18"."c206", "r18"."c207" FROM (SELECT "r20"."c111"::"pg_catalog"."text", "r20"."c112"::"pg_catalog"."text", "r20"."c113" FROM "r3" AS "r19" CROSS JOIN LATERAL (SELECT "r21"."c108", "r21"."c109", "r21"."c110" FROM (SELECT "r19"."c72", "r19"."c73", 2::smallint FROM "qti"."item_mode" AS "r22" WHERE "r22"."has_template_processing" = true AND "r22"."package" = "r19"."c72" AND "r22"."path" = "r19"."c73" LIMIT 1::bigint) AS "r21"("c108", "c109", "c110") OFFSET 0) AS "r20"("c111", "c112", "c113") OFFSET 0) AS "r18"("c205", "c206", "c207") UNION ALL SELECT "r23"."c205", "r23"."c206", "r23"."c207" FROM (SELECT "r25"."c136"::"pg_catalog"."text", "r25"."c137"::"pg_catalog"."text", "r25"."c138" FROM "r3" AS "r24" CROSS JOIN LATERAL (SELECT "r26"."c133", "r26"."c134", "r26"."c135" FROM (SELECT "r24"."c72", "r24"."c73", 4::smallint FROM "qti"."interaction" AS "r27" WHERE "r27"."kind" = 21::smallint AND "r27"."package" = "r24"."c72" AND "r27"."path" = "r24"."c73" LIMIT 1::bigint) AS "r26"("c133", "c134", "c135") OFFSET 0) AS "r25"("c136", "c137", "c138") OFFSET 0) AS "r23"("c205", "c206", "c207") UNION ALL SELECT "r28"."c205", "r28"."c206", "r28"."c207" FROM (SELECT "r30"."c161"::"pg_catalog"."text", "r30"."c162"::"pg_catalog"."text", "r30"."c163" FROM "r3" AS "r29" CROSS JOIN LATERAL (SELECT "r31"."c158", "r31"."c159", "r31"."c160" FROM (SELECT "r29"."c72", "r29"."c73", 1::smallint FROM "qti"."typed_declaration_name" AS "r32" WHERE "r32"."base_type" = 10::smallint AND "r32"."package" = "r29"."c72" AND "r32"."path" = "r29"."c73" LIMIT 1::bigint) AS "r31"("c158", "c159", "c160") OFFSET 0) AS "r30"("c161", "c162", "c163") OFFSET 0) AS "r28"("c205", "c206", "c207") UNION ALL SELECT "r33"."c205", "r33"."c206", "r33"."c207" FROM (SELECT "r35"."c194"::"pg_catalog"."text", "r35"."c195"::"pg_catalog"."text", "r35"."c196" FROM "r3" AS "r34" CROSS JOIN LATERAL (SELECT "r36"."c191", "r36"."c192", "r36"."c193" FROM (SELECT "r34"."c72", "r34"."c73", 3::smallint FROM "qti"."document" AS "r37" WHERE "r37"."package" = "r34"."c72" AND "r37"."path" = "r34"."c73" AND "r37"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r39"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r39" WHERE "r39"."package" = "r34"."c72" AND "r39"."path" = "r34"."c73" OFFSET 0) AS "r38"("c186")) LIMIT 1::bigint) AS "r36"("c191", "c192", "c193") OFFSET 0) AS "r35"("c194", "c195", "c196") OFFSET 0) AS "r33"("c205", "c206", "c207"))) AS "r12"("c205", "c206", "c207")) AS "r1"("c1", "c2", "c3") ON CONFLICT ("package", "path", "trait") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_trait_2f4kdgskqm"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_42lob7emwg"[], "qti"."__delta_news_interaction_bp63u7ovwb"[], "qti"."__delta_news_item_mode_sygtrj6chp"[], "qti"."__delta_news_item_mode_sygtrj6chp"[], "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_rfl7jytaf2"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1) TID_SCAN(r4@r3)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__selection_news_document_226zshumkx" "qti"."__delta_news_document_42lob7emwg"[];
  "__selection_news_interaction_sanm5z4nlp" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__selection_news_item_mode_s4gje7i2ju" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__selection_news_item_mode_unpcmappkq" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__selection_news_typed_declaration_name_ahla3hwejn" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_42lob7emwg" FROM "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 1::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_42lob7emwg"[]), COALESCE((SELECT "r3"."c1" FROM (SELECT "r4"."__delta_news_typed_declaration_name_pfcbmlfi5x" FROM "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r4" WHERE "r4"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 8::smallint)] OFFSET 0) AS "r3"("c1")), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) INTO "__delta_news_document_42lob7emwg", "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF 2::smallint = ANY ("__tags") THEN SELECT "r5"."c1" FROM "qti"."__judge_net_interaction_chps3xmb72"("__tids", "__tags") AS "r5"("c1") INTO "__delta_news_interaction_bp63u7ovwb"; ELSE "__delta_news_interaction_bp63u7ovwb" := '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]; END IF;
  IF 3::smallint = ANY ("__tags") THEN SELECT "r6"."c1" FROM "qti"."__judge_net_item_mode_suhuca2vl3"("__tids", "__tags") AS "r6"("c1") INTO "__delta_news_item_mode_sygtrj6chp"; ELSE "__delta_news_item_mode_sygtrj6chp" := '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]; END IF;
  IF 9::smallint = ANY ("__tags") THEN SELECT "r7"."c1", "r7"."c2" FROM "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("__tids", "__tags") AS "r7"("c1", "c2") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; ELSE "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" := '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]; "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" := '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r8"."digest", "r8"."extractor", "r8"."identifier", "r8"."package", "r8"."path", "r8"."root", "r8"."__count")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r8" WHERE "r8"."root" = 0::smallint INTO "__selection_news_document_226zshumkx";
  SELECT COALESCE("pg_catalog"."array_agg"(("r9"."declaration_kind", "r9"."kind", "r9"."package", "r9"."path", "r9"."response_identifier", "r9"."start", "r9"."__count")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r9" WHERE "r9"."kind" = 21::smallint INTO "__selection_news_interaction_sanm5z4nlp";
  SELECT COALESCE("pg_catalog"."array_agg"(("r10"."adaptive", "r10"."has_template_processing", "r10"."package", "r10"."path", "r10"."root", "r10"."time_dependent", "r10"."__count")::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r10" WHERE "r10"."adaptive" = true INTO "__selection_news_item_mode_s4gje7i2ju";
  SELECT COALESCE("pg_catalog"."array_agg"(("r11"."adaptive", "r11"."has_template_processing", "r11"."package", "r11"."path", "r11"."root", "r11"."time_dependent", "r11"."__count")::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r11" WHERE "r11"."has_template_processing" = true INTO "__selection_news_item_mode_unpcmappkq";
  SELECT COALESCE("pg_catalog"."array_agg"(("r12"."base_type", "r12"."cardinality", "r12"."declaration_kind", "r12"."identifier", "r12"."package", "r12"."path", "r12"."start", "r12"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r12" WHERE "r12"."base_type" = 10::smallint INTO "__selection_news_typed_declaration_name_ahla3hwejn";
  IF "pg_catalog"."cardinality"("__selection_news_item_mode_s4gje7i2ju") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_unpcmappkq") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_sanm5z4nlp") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_ahla3hwejn") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_226zshumkx") > 0 THEN PERFORM "qti"."__upkeep_item_trait_2f4kdgskqm"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7", "__selection_news_document_226zshumkx", "__selection_news_interaction_sanm5z4nlp", "__selection_news_item_mode_s4gje7i2ju", "__selection_news_item_mode_unpcmappkq", "__selection_news_typed_declaration_name_ahla3hwejn"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_rfl7jytaf2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" (
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[],
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_interaction_pmyrulettb" (
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_interaction_pmyrulettb" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_interaction_c3dwaazpsr"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_interaction_c3dwaazpsr"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_item_mode_ouxqvl57ae" (
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_item_mode_ouxqvl57ae" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_item_mode_2qwb6m63i5"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_item_mode_2qwb6m63i5"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" (
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_item_ref_trait_2xenlqluoy"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_item_ref_trait_2xenlqluoy"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_item_ref_trait_item_5acxddommq" (
  "__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_item_ref_trait_item_5acxddommq" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_item_ref_trait_item_rsghtnktt6"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_item_ref_trait_item_rsghtnktt6"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_item_trait_dtzuscqrik" (
  "__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[],
  "__delta_olds_item_trait_2i3rkyitnn" "qti"."__delta_olds_item_trait_2i3rkyitnn"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_item_trait_dtzuscqrik" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_item_trait_i5qjvvmahx"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_item_trait_i5qjvvmahx"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_test_member_jhr7dvjueu" (
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_test_member_jhr7dvjueu" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_test_member_jh6ipb2r5u"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_test_member_jh6ipb2r5u"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_typed_declaration_name_aefof262id" (
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_typed_declaration_name_aefof262id" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r6@r5) JOIN_ORDER(r8@r7 r9@r7) NESTED_LOOP_PLAIN(r9@r7) TID_SCAN(r9@r7) JOIN_ORDER(r15@r14 r16@r14 r17@r14) NESTED_LOOP_PLAIN(r16@r14) NESTED_LOOP_PLAIN(r17@r14) TID_SCAN(r16@r14) NO_GATHER(r14@r13) NO_GATHER(r13@r12) NO_GATHER(r12) TID_SCAN(r23@r22) JOIN_ORDER(r25@r24 r26@r24) NESTED_LOOP_PLAIN(r26@r24) TID_SCAN(r26@r24) JOIN_ORDER(r29 r30) NESTED_LOOP_PLAIN(r30) TID_SCAN(r30) NO_GATHER(r31)'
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
  INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r1" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r1"."ctid", "r1"."__last" INTO "__slot", "__head";
  IF "pg_catalog"."num_nonnulls"("__head") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r2" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r2"."__last") = 0 RETURNING "r2"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__head") RETURNING "r3"."ctid" INTO "__slot"; END IF;
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r4"("c1", "c2", "c3", "c4") AS ( SELECT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4" FROM (SELECT "r6"."ctid", "r6"."__of", "r6"."__prev", "r6"."__at" FROM "qti"."__judge_log_x4wsfjjgoz" AS "r6" WHERE "r6"."ctid" = "__head" AND "pg_catalog"."num_nonnulls"("__head") > 0 OFFSET 0) AS "r5"("c1", "c2", "c3", "c4") UNION ALL SELECT "r7"."c1", "r7"."c2", "r7"."c3", "r7"."c4" FROM (SELECT "r9"."ctid", "r9"."__of", "r9"."__prev", "r9"."__at" FROM "r4" AS "r8" CROSS JOIN "qti"."__judge_log_x4wsfjjgoz" AS "r9" WHERE "r9"."ctid" = "r8"."c3" AND "pg_catalog"."num_nonnulls"("r8"."c3") > 0 OFFSET 0) AS "r7"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r10"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c2"), '{}'::smallint[]) FROM "r4" AS "r10" INTO "__links", "__tids", "__tags";
  FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r11"("c1") LOOP IF "__tag" < 5::smallint THEN IF "__tag" < 2::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{2,4}'::smallint[]; SELECT "qti"."__judge_net_document_txtjvfh62m"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 1::smallint || "__netted_tags"; END IF; ELSE IF "__tag" < 3::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE IF "__tag" < 4::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 7::smallint THEN IF "__tag" < 6::smallint THEN "__due" := "__due" || '{7}'::smallint[]; ELSE "__due" := "__due" || '{5,8}'::smallint[]; SELECT "qti"."__judge_net_item_trait_h3o2xjqh5g"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 6::smallint || "__netted_tags"; END IF; ELSE IF "__tag" < 8::smallint THEN "__due" := "__due" || '{6}'::smallint[]; ELSE IF "__tag" < 9::smallint THEN "__due" := "__due" || '{0,2}'::smallint[]; SELECT "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 8::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP;
  "__seen" := "__head";
  IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF;
  PERFORM "r12"."c5" FROM (SELECT "qti"."__borrow"("pg_catalog"."array_agg"("r13"."c1" ORDER BY "r13"."c3", "r13"."c1"), "pg_catalog"."array_agg"("r13"."c2" ORDER BY "r13"."c3", "r13"."c1"))::"pg_catalog"."text" FROM (SELECT "r14"."c1", "pg_catalog"."bool_or"("r14"."c2"), "r14"."c3", true FROM (SELECT "r17"."c1", true, ('{0,1}'::bigint[])[("r17"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__links") AS "r15"("c1") CROSS JOIN "qti"."__judge_log_x4wsfjjgoz" AS "r16" CROSS JOIN LATERAL "pg_catalog"."unnest"("r16"."__locks") AS "r17"("c1") WHERE "r16"."ctid" = "r15"."c1" OFFSET 0) AS "r14"("c1", "c2", "c3") GROUP BY "r14"."c1", "r14"."c3") AS "r13"("c1", "c2", "c3", "c4") GROUP BY "r13"."c4") AS "r12"("c5");
  FOR "__lo", "__hi", "__again" IN SELECT ('{0,2,3}'::smallint[])["r18"."c1"] AS "c2", ('{2,3,9}'::smallint[])["r18"."c1"] AS "c3", ('{true,true,false}'::boolean[])["r18"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r18"("c1") ORDER BY "r18"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r19"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r19"("c1") WHERE "r19"."c1" >= "__lo" AND "r19"."c1" < "__hi" ORDER BY "r19"."c1" LOOP IF "__part" < 4::smallint THEN IF "__part" < 2::smallint THEN IF "__part" < 1::smallint THEN PERFORM "qti"."__judge_typed_declaration_name_y3iipjxnp2"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_item_ref_trait_rfjfd7qr52"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 3::smallint THEN PERFORM "qti"."__judge_canonical_232_fa_50_baa_3182_ee_rfl7jytaf2"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_declaration_name_eufo6vj5bg"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; ELSE IF "__part" < 6::smallint THEN IF "__part" < 5::smallint THEN PERFORM "qti"."__judge_document_cvgutbhpxd"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_item_trait_xswmhjrjv6"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 7::smallint THEN PERFORM "qti"."__judge_test_member_dannsxufud"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 8::smallint THEN PERFORM "qti"."__judge_item_ref_trait_item_3loengf5we"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_item_trait_4bkwswybyt"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r20" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r20"."ctid", "r20"."__last" INTO "__slot", "__head"; "__head" := COALESCE("__head", "__slot"); WITH RECURSIVE "r21"("c1", "c2", "c3", "c4") AS ( SELECT "r22"."c1", "r22"."c2", "r22"."c3", "r22"."c4" FROM (SELECT "r23"."ctid", "r23"."__of", "r23"."__prev", "r23"."__at" FROM "qti"."__judge_log_x4wsfjjgoz" AS "r23" WHERE "r23"."ctid" = "__head" AND "__head" <> "__seen" OFFSET 0) AS "r22"("c1", "c2", "c3", "c4") UNION ALL SELECT "r24"."c1", "r24"."c2", "r24"."c3", "r24"."c4" FROM (SELECT "r26"."ctid", "r26"."__of", "r26"."__prev", "r26"."__at" FROM "r21" AS "r25" CROSS JOIN "qti"."__judge_log_x4wsfjjgoz" AS "r26" WHERE "r26"."ctid" = "r25"."c3" AND "r25"."c3" <> "__seen" OFFSET 0) AS "r24"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r27"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c2"), '{}'::smallint[]) FROM "r21" AS "r27" INTO "__walked_links", "__walked_tids", "__walked_tags"; "__links" := "__links" || "__walked_links"; "__tids" := "__tids" || "__walked_tids"; "__tags" := "__tags" || "__walked_tags"; FOR "__tag" IN SELECT DISTINCT "r28"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked_tags") AS "r28"("c1") LOOP IF "__tag" < 5::smallint THEN IF "__tag" < 2::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{2,4}'::smallint[]; SELECT "qti"."__judge_net_document_txtjvfh62m"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 1::smallint || "__netted_tags"; END IF; ELSE IF "__tag" < 3::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE IF "__tag" < 4::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 7::smallint THEN IF "__tag" < 6::smallint THEN "__due" := "__due" || '{7}'::smallint[]; ELSE "__due" := "__due" || '{5,8}'::smallint[]; SELECT "qti"."__judge_net_item_trait_h3o2xjqh5g"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 6::smallint || "__netted_tags"; END IF; ELSE IF "__tag" < 8::smallint THEN "__due" := "__due" || '{6}'::smallint[]; ELSE IF "__tag" < 9::smallint THEN "__due" := "__due" || '{0,2}'::smallint[]; SELECT "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 8::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP; "__seen" := "__head"; END IF; END LOOP;
  DELETE FROM "qti"."__judge_log_x4wsfjjgoz" AS "r30" USING "pg_catalog"."unnest"("__links" || "__slot") AS "r29"("c1") WHERE "r30"."ctid" = "r29"."c1" ;
  FOR "__tag", "__cleared" IN SELECT "r31"."c2" AS "c1", "pg_catalog"."array_agg"("r31"."c1") AS "c2" FROM (SELECT "pg_catalog"."unnest"("__tids" || "__netted_tids") AS "c1", "pg_catalog"."unnest"("__tags" || "__netted_tags") AS "c2") AS "r31" GROUP BY "r31"."c2" LOOP IF "__tag" < 5::smallint THEN IF "__tag" < 2::smallint THEN IF "__tag" < 1::smallint THEN PERFORM "qti"."__judge_clear_declaration_name_k432xhdjwt"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_fzdl4qvaw6"("__cleared"); END IF; ELSE IF "__tag" < 3::smallint THEN PERFORM "qti"."__judge_clear_interaction_c3dwaazpsr"("__cleared"); ELSE IF "__tag" < 4::smallint THEN PERFORM "qti"."__judge_clear_item_mode_2qwb6m63i5"("__cleared"); ELSE PERFORM "qti"."__judge_clear_item_ref_trait_2xenlqluoy"("__cleared"); END IF; END IF; END IF; ELSE IF "__tag" < 7::smallint THEN IF "__tag" < 6::smallint THEN PERFORM "qti"."__judge_clear_item_ref_trait_item_rsghtnktt6"("__cleared"); ELSE PERFORM "qti"."__judge_clear_item_trait_i5qjvvmahx"("__cleared"); END IF; ELSE IF "__tag" < 8::smallint THEN PERFORM "qti"."__judge_clear_test_member_jh6ipb2r5u"("__cleared"); ELSE IF "__tag" < 9::smallint THEN PERFORM "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("__cleared"); ELSE PERFORM "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("__cleared"); END IF; END IF; END IF; END IF; END LOOP;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_log_x4wsfjjgoz" (
  "__xact" pg_catalog.xid8,
  "__moved" boolean,
  "__last" pg_catalog.tid,
  "__prev" pg_catalog.tid,
  "__of" smallint,
  "__locks" pg_catalog.int8[],
  "__at" pg_catalog.tid,
  CONSTRAINT "__judge_slot_fcz3qaczni" UNIQUE ("__xact", "__moved")
);

REVOKE ALL ON TABLE "qti"."__judge_log_x4wsfjjgoz" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "qti"."__judge_log_x4wsfjjgoz"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW WHEN ("pg_catalog"."num_nonnulls"(NEW."__xact", NEW."__of") = 2)
  EXECUTE FUNCTION "qti"."__judge"();

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r5" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_delete_42epri2ji6"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_delete_42epri2ji6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_insert_gqnztm3t66"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_insert_gqnztm3t66"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_update_nwrctk2fxy"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r5" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_delete_zta7w2dxm2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_delete_zta7w2dxm2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_insert_aw2iossdau"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_insert_aw2iossdau"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_update_25mi3bsled"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_bp63u7ovwb";
  SELECT "__delta_news_interaction_bp63u7ovwb" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r5" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_update_25mi3bsled"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_sygtrj6chp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_sygtrj6chp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_sygtrj6chp";
  SELECT "__delta_news_item_mode_sygtrj6chp" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_sygtrj6chp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r5" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_delete_tvz76zl6nw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_delete_tvz76zl6nw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_insert_lgskqal27u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_insert_lgskqal27u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_update_3jblx7w7t6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  SELECT "__delta_news_item_ref_trait_6tkjuswqfh" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r5" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_update_3jblx7w7t6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_delete_h62hhbqlfe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_eiedodkalk";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_delete_h62hhbqlfe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_insert_3ekotvf567"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_eiedodkalk";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_insert_3ekotvf567"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_update_nj3lwuno3t"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_eiedodkalk";
  SELECT "__delta_news_test_member_eiedodkalk" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_eiedodkalk";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r5" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_update_nj3lwuno3t"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_delete_agwhvara2g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_delete_agwhvara2g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  SELECT "__delta_news_typed_declaration_name_pfcbmlfi5x" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r5" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_delete_266w67zqnj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", (-1)::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM "olds" AS "r1" INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM "olds" AS "r2" INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r3" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_delete_266w67zqnj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_insert_g37kuy2ep2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM "news" AS "r1" INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r2" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_insert_g37kuy2ep2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma";
  SELECT "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", (-1)::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path") INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r7" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") RETURNING "r7"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_invtnjqemm";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_invtnjqemm";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_invtnjqemm";
  SELECT "__delta_news_declaration_name_invtnjqemm" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_invtnjqemm";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r5" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "olds" AS "r1" INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_insert_secerzcxfn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "news" AS "r1" INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_insert_secerzcxfn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_update_deaaon63e5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_42lob7emwg";
  SELECT "__delta_news_document_42lob7emwg" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r5" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_bp63u7ovwb";
  SELECT "__delta_news_interaction_bp63u7ovwb" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r5" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_sygtrj6chp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_sygtrj6chp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_item_mode_sygtrj6chp" "qti"."__delta_news_item_mode_sygtrj6chp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_sygtrj6chp";
  SELECT "__delta_news_item_mode_sygtrj6chp" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_sygtrj6chp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r5" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  SELECT "__delta_news_item_ref_trait_6tkjuswqfh" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_6tkjuswqfh";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r5" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_item_wrht6dvezr";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_item_wrht6dvezr";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_item_ref_trait_item_wrht6dvezr";
  SELECT "__delta_news_item_ref_trait_item_wrht6dvezr" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_item_ref_trait_item_wrht6dvezr";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r5" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[];
  "__delta_olds_item_trait_2i3rkyitnn" "qti"."__delta_olds_item_trait_2i3rkyitnn"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM "olds" AS "r1" INTO "__delta_news_item_trait_56g4xjo4b4";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path", "r2"."trait")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM "olds" AS "r2" INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r3" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM "news" AS "r1" INTO "__delta_news_item_trait_56g4xjo4b4";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" ("__delta_news_item_trait_56g4xjo4b4") VALUES ("__delta_news_item_trait_56g4xjo4b4") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[];
  "__delta_olds_item_trait_2i3rkyitnn" "qti"."__delta_olds_item_trait_2i3rkyitnn"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_trait_56g4xjo4b4";
  SELECT "__delta_news_item_trait_56g4xjo4b4" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_trait_56g4xjo4b4";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path", "r5"."trait")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path" AND "r6"."trait" = "r5"."trait") INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r7" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r7"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_eiedodkalk";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_eiedodkalk";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_eiedodkalk";
  SELECT "__delta_news_test_member_eiedodkalk" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_eiedodkalk";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r5" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  SELECT "__delta_news_typed_declaration_name_pfcbmlfi5x" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r5" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_x4wsfjjgoz" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_x4wsfjjgoz" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() FROM PUBLIC;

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
  AFTER INSERT ON "qti"."custom_operator_definition"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_custom_operator_definition_d2k6tu6yjo"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."custom_operator_operand"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_custom_operator_operand_d4whmlk4qv"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."declaration_name"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"('"qti"."__held_declaration_name_delete_msx7uwsgmx"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."declaration_name"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"('"qti"."__held_declaration_name_insert_vjxsd4tz76"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."declaration_name"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"('"qti"."__held_declaration_name_update_gmpnorkoxn"');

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
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"('"qti"."__held_document_delete_42epri2ji6"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."document"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_insert_secerzcxfn"('"qti"."__held_document_insert_gqnztm3t66"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."document"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_update_deaaon63e5"('"qti"."__held_document_update_nwrctk2fxy"');

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."document"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_document_vhkwz2yjp4"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."document_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_document_reference_3mca7rfjsd"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."foreign_prefixed_read"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_foreign_prefixed_read_kvfe54ukyf"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."interaction"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"('"qti"."__held_interaction_delete_zta7w2dxm2"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."interaction"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"('"qti"."__held_interaction_insert_aw2iossdau"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."interaction"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"('"qti"."__held_interaction_update_25mi3bsled"');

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."item_mode"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"('"qti"."__held_item_mode_delete_qqtoqd5k5y"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."item_mode"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"('"qti"."__held_item_mode_insert_wq6njwmfmc"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."item_mode"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"('"qti"."__held_item_mode_update_7bspkoaenx"');

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."item_mode"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_item_mode_4mj3rmwt3v"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."item_ref_section"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_item_ref_section_ptaiipgavi"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."item_ref_trait"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"('"qti"."__held_item_ref_trait_delete_tvz76zl6nw"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."item_ref_trait"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"('"qti"."__held_item_ref_trait_insert_lgskqal27u"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."item_ref_trait"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"('"qti"."__held_item_ref_trait_update_3jblx7w7t6"');

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."item_ref_trait"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_item_ref_trait_ueh2of27ay"();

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
  AFTER INSERT ON "qti"."scope"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_scope_2plpyjy4yh"();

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."test_member"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"('"qti"."__held_test_member_delete_h62hhbqlfe"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."test_member"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"('"qti"."__held_test_member_insert_3ekotvf567"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."test_member"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"('"qti"."__held_test_member_update_nj3lwuno3t"');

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."typed_declaration_name"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"('"qti"."__held_typed_declaration_name_delete_agwhvara2g"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."typed_declaration_name"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"('"qti"."__held_typed_declaration_name_insert_lsaeruhlj7"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."typed_declaration_name"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"('"qti"."__held_typed_declaration_name_update_ko6fpz6y7l"');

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

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."unlimited_attempts"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_unlimited_attempts_7qj7vzjzp7"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."__stored_wyciv4xk6w"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_delete_266w67zqnj"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."__stored_wyciv4xk6w"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_insert_g37kuy2ep2"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."__stored_wyciv4xk6w"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti_traits"."__stored_777g3rfdw5"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti_traits"."__stored_777g3rfdw5"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti_traits"."__stored_777g3rfdw5"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti_traits"."__stored_tptoirumbk"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti_traits"."__stored_tptoirumbk"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti_traits"."__stored_tptoirumbk"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"();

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
  IF "pg_catalog"."record_image_ne"((OLD."class_name", OLD."element_children", OLD."has_open_attribute", OLD."language", OLD."package", OLD."path", OLD."start"), (NEW."class_name", NEW."element_children", NEW."has_open_attribute", NEW."language", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorCall) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorDefinition) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."definition", OLD."package", OLD."path", OLD."start"), (NEW."definition", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorDefinition) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ForeignPrefixedRead) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."identifier", OLD."item_package", OLD."member", OLD."package", OLD."path", OLD."start"), (NEW."document", NEW."identifier", NEW."item_package", NEW."member", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ForeignPrefixedRead) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() FROM PUBLIC;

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
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."package"), (NEW."digest", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Package) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_package_ywso4xifpb"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_scope_lhkh74zmoc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Scope) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope_kind", OLD."start"), (NEW."package", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Scope) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_scope_lhkh74zmoc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."id", OLD."package", OLD."path", OLD."start", OLD."use", OLD."view"), (NEW."id", NEW."package", NEW."path", NEW."start", NEW."use", NEW."view")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."parent", OLD."path", OLD."section"), (NEW."package", NEW."parent", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subsection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."parts", OLD."path", OLD."root", OLD."start", OLD."test"), (NEW."package", NEW."parts", NEW."path", NEW."root", NEW."start", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestRoot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UnlimitedAttempts) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope"), (NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UnlimitedAttempts) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"() FROM PUBLIC;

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
  BEFORE UPDATE OR DELETE ON "qti"."custom_operator_definition"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."custom_operator_definition"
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
  BEFORE UPDATE OR DELETE ON "qti"."foreign_prefixed_read"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."foreign_prefixed_read"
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
  BEFORE UPDATE OR DELETE ON "qti"."scope"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_scope_lhkh74zmoc"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."scope"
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

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."unlimited_attempts"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."unlimited_attempts"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__stored_wyciv4xk6w"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti_traits"."__stored_777g3rfdw5"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti_traits"."__stored_tptoirumbk"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

-- The full violation query of law __item_ref_trait_item_in_item_trait_yhhgyu2655.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c19", "r1"."c20", "r1"."c21" FROM (SELECT DISTINCT "r2"."item_package", "r2"."document", "r2"."trait" FROM "qti_traits"."__stored_777g3rfdw5" AS "r2" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_tptoirumbk" AS "r4" WHERE "r4"."package" = "r2"."item_package" AND "r4"."path" = "r2"."document" AND "r4"."trait" = "r2"."trait" OFFSET 0) AS "r3"("c16"))) AS "r1"("c19", "c20", "c21")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_trait_item_in_item_trait_yhhgyu2655 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_trait_item_in_item_trait_yhhgyu2655'::"pg_catalog"."text"; END IF;
END
$$;

COMMENT ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_yxexlmtwjk"("qti"."__delta_news_declaration_name_invtnjqemm"[]) IS 'the rule judge''s block of rule DeclarationName(package, path, start) where Logic.ne(cardinality, "record") in TypedDeclarationName(package, path, start) over the rows a write adds to DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "item") in ItemMode(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "test") in TestRoot(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("qti"."__delta_news_item_trait_56g4xjo4b4"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("qti"."__delta_news_test_member_eiedodkalk"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to TestMember';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write adds to ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("qti"."__delta_olds_item_trait_2i3rkyitnn"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write removes from ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_document_cvgutbhpxd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of Document and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_xswmhjrjv6"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_4bkwswybyt"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of __canonical_232fa50baa3182ee the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_eufo6vj5bg"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DeclarationName and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Document the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Interaction the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_mode_suhuca2vl3"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemMode the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_v3rllobyj7"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemRefTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemRefTraitItem the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_3loengf5we"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemRefTraitItem and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_item_trait_h3o2xjqh5g"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_test_member_rktxtopbsh"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TestMember the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_test_member_dannsxufud"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of TestMember and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TypedDeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_pool_item_z62hr33ko2"() IS 'seal guard of AdaptivePoolItem under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_ref_bflkq4wyoo"() IS 'seal guard of AdaptiveRef under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_ref_target_lgsewxep6o"() IS 'seal guard of AdaptiveRefTarget under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_adaptive_section_v52wvjjblj"() IS 'seal guard of AdaptiveSection under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_choice_z37ptomsgz"() IS 'seal guard of Choice under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_custom_operator_call_nxgijthvpa"() IS 'seal guard of CustomOperatorCall under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_custom_operator_definition_d2k6tu6yjo"() IS 'seal guard of CustomOperatorDefinition under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_custom_operator_operand_d4whmlk4qv"() IS 'seal guard of CustomOperatorOperand under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_declaration_name_6r2rx5ewnl"() IS 'seal guard of DeclarationName under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_digital_material_tttjvjtai5"() IS 'seal guard of DigitalMaterial under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_document_vhkwz2yjp4"() IS 'seal guard of Document under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_document_reference_3mca7rfjsd"() IS 'seal guard of DocumentReference under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_foreign_prefixed_read_kvfe54ukyf"() IS 'seal guard of ForeignPrefixedRead under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_interaction_2c47po7eyb"() IS 'seal guard of Interaction under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_interaction_expected_length_2kchikoelz"() IS 'seal guard of InteractionExpectedLength under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_interaction_expected_lines_53dy5hmtp4"() IS 'seal guard of InteractionExpectedLines under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_item_mode_4mj3rmwt3v"() IS 'seal guard of ItemMode under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_item_ref_section_ptaiipgavi"() IS 'seal guard of ItemRefSection under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_item_ref_trait_ueh2of27ay"() IS 'seal guard of ItemRefTrait under unit Package';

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

COMMENT ON FUNCTION "qti"."__sealed_package_manifest_g57jhw4aia"() IS 'seal guard of PackageManifest under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_packaged_reference_ptobs6e2u3"() IS 'seal guard of PackagedReference under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_rubric_block_view_2bgrc4xtfm"() IS 'seal guard of RubricBlockView under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_scope_2plpyjy4yh"() IS 'seal guard of Scope under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_scorer_rubric_4jrbxxyxht"() IS 'seal guard of ScorerRubric under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_section_vxgr6fzqmj"() IS 'seal guard of Section under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_section_shuffle_ykizazvvuy"() IS 'seal guard of SectionShuffle under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_session_control_yrwjd66zaw"() IS 'seal guard of SessionControl under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_subsection_ulgepo2tou"() IS 'seal guard of Subsection under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_member_iqrgmxl4su"() IS 'seal guard of TestMember under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_part_2mil3r7oxg"() IS 'seal guard of TestPart under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_part_title_ngphxkbsce"() IS 'seal guard of TestPartTitle under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_root_7u6puplt24"() IS 'seal guard of TestRoot under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_typed_declaration_name_wxtlw26w74"() IS 'seal guard of TypedDeclarationName under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_uncounting_end_attempt_w56ksbwz6c"() IS 'seal guard of UncountingEndAttempt under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_undeliverable_test_w5wx6yr25h"() IS 'seal guard of UndeliverableTest under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_unlimited_attempts_7qj7vzjzp7"() IS 'seal guard of UnlimitedAttempts under unit Package';

COMMENT ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) IS 'the rule judge''s upkeep of stored relation __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__judge_typed_declaration_name_y3iipjxnp2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of TypedDeclarationName and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_rfjfd7qr52"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of ItemRefTrait and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_2f4kdgskqm"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_42lob7emwg"[], "qti"."__delta_news_interaction_bp63u7ovwb"[], "qti"."__delta_news_item_mode_sygtrj6chp"[], "qti"."__delta_news_item_mode_sygtrj6chp"[], "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_rfl7jytaf2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_232fa50baa3182ee and the relations they read beside it';

COMMENT ON TABLE "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" IS 'the rule judge''s rows of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of __canonical_232fa50baa3182ee';

COMMENT ON TABLE "qti"."__judge_rows_declaration_name_c56ujg6uqi" IS 'the rule judge''s rows of DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_clear_declaration_name_k432xhdjwt"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DeclarationName';

COMMENT ON TABLE "qti"."__judge_rows_document_p6wsj75vmt" IS 'the rule judge''s rows of Document';

COMMENT ON FUNCTION "qti"."__judge_clear_document_fzdl4qvaw6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Document';

COMMENT ON TABLE "qti"."__judge_rows_interaction_pmyrulettb" IS 'the rule judge''s rows of Interaction';

COMMENT ON FUNCTION "qti"."__judge_clear_interaction_c3dwaazpsr"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Interaction';

COMMENT ON TABLE "qti"."__judge_rows_item_mode_ouxqvl57ae" IS 'the rule judge''s rows of ItemMode';

COMMENT ON FUNCTION "qti"."__judge_clear_item_mode_2qwb6m63i5"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemMode';

COMMENT ON TABLE "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" IS 'the rule judge''s rows of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__judge_clear_item_ref_trait_2xenlqluoy"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemRefTrait';

COMMENT ON TABLE "qti"."__judge_rows_item_ref_trait_item_5acxddommq" IS 'the rule judge''s rows of ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_clear_item_ref_trait_item_rsghtnktt6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemRefTraitItem';

COMMENT ON TABLE "qti"."__judge_rows_item_trait_dtzuscqrik" IS 'the rule judge''s rows of ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_clear_item_trait_i5qjvvmahx"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemTrait';

COMMENT ON TABLE "qti"."__judge_rows_test_member_jhr7dvjueu" IS 'the rule judge''s rows of TestMember';

COMMENT ON FUNCTION "qti"."__judge_clear_test_member_jh6ipb2r5u"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TestMember';

COMMENT ON TABLE "qti"."__judge_rows_typed_declaration_name_aefof262id" IS 'the rule judge''s rows of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TypedDeclarationName';

COMMENT ON TABLE "qti"."__judge_log_x4wsfjjgoz" IS 'the rule judge''s log of schema Qti';

COMMENT ON CONSTRAINT "__judge_slot_fcz3qaczni" ON "qti"."__judge_log_x4wsfjjgoz" IS 'the slot of the rule judge''s log of schema Qti';

COMMENT ON FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() IS 'held rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() IS 'held rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() IS 'held rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_document_delete_42epri2ji6"() IS 'held rule capture of each delete of Document';

COMMENT ON FUNCTION "qti"."__held_document_insert_gqnztm3t66"() IS 'held rule capture of each insert of Document';

COMMENT ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() IS 'held rule capture of each update of Document';

COMMENT ON FUNCTION "qti"."__held_interaction_delete_zta7w2dxm2"() IS 'held rule capture of each delete of Interaction';

COMMENT ON FUNCTION "qti"."__held_interaction_insert_aw2iossdau"() IS 'held rule capture of each insert of Interaction';

COMMENT ON FUNCTION "qti"."__held_interaction_update_25mi3bsled"() IS 'held rule capture of each update of Interaction';

COMMENT ON FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() IS 'held rule capture of each delete of ItemMode';

COMMENT ON FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() IS 'held rule capture of each insert of ItemMode';

COMMENT ON FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() IS 'held rule capture of each update of ItemMode';

COMMENT ON FUNCTION "qti"."__held_item_ref_trait_delete_tvz76zl6nw"() IS 'held rule capture of each delete of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__held_item_ref_trait_insert_lgskqal27u"() IS 'held rule capture of each insert of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__held_item_ref_trait_update_3jblx7w7t6"() IS 'held rule capture of each update of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__held_test_member_delete_h62hhbqlfe"() IS 'held rule capture of each delete of TestMember';

COMMENT ON FUNCTION "qti"."__held_test_member_insert_3ekotvf567"() IS 'held rule capture of each insert of TestMember';

COMMENT ON FUNCTION "qti"."__held_test_member_update_nj3lwuno3t"() IS 'held rule capture of each update of TestMember';

COMMENT ON FUNCTION "qti"."__held_typed_declaration_name_delete_agwhvara2g"() IS 'held rule capture of each delete of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() IS 'held rule capture of each insert of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() IS 'held rule capture of each update of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_delete_266w67zqnj"() IS 'rule capture of each delete of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_insert_g37kuy2ep2"() IS 'rule capture of each insert of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() IS 'rule capture of each update of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() IS 'rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() IS 'rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() IS 'rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() IS 'rule capture of each delete of Document';

COMMENT ON FUNCTION "qti"."__capture_document_insert_secerzcxfn"() IS 'rule capture of each insert of Document';

COMMENT ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() IS 'rule capture of each update of Document';

COMMENT ON FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"() IS 'rule capture of each delete of Interaction';

COMMENT ON FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"() IS 'rule capture of each insert of Interaction';

COMMENT ON FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() IS 'rule capture of each update of Interaction';

COMMENT ON FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() IS 'rule capture of each delete of ItemMode';

COMMENT ON FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() IS 'rule capture of each insert of ItemMode';

COMMENT ON FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() IS 'rule capture of each update of ItemMode';

COMMENT ON FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"() IS 'rule capture of each delete of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"() IS 'rule capture of each insert of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() IS 'rule capture of each update of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() IS 'rule capture of each delete of ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() IS 'rule capture of each insert of ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() IS 'rule capture of each update of ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"() IS 'rule capture of each delete of ItemTrait';

COMMENT ON FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"() IS 'rule capture of each insert of ItemTrait';

COMMENT ON FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() IS 'rule capture of each update of ItemTrait';

COMMENT ON FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() IS 'rule capture of each delete of TestMember';

COMMENT ON FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() IS 'rule capture of each insert of TestMember';

COMMENT ON FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() IS 'rule capture of each update of TestMember';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() IS 'rule capture of each delete of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() IS 'rule capture of each insert of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() IS 'rule capture of each update of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() IS 'immutability guard of AdaptivePoolItem';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"() IS 'immutability guard of AdaptiveRef';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"() IS 'immutability guard of AdaptiveRefTarget';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"() IS 'immutability guard of AdaptiveSection';

COMMENT ON FUNCTION "qti"."__immutable_choice_4dx7qxfvve"() IS 'immutability guard of Choice';

COMMENT ON FUNCTION "qti"."__immutable_content_trjrn7kzvd"() IS 'immutability guard of Content';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() IS 'immutability guard of CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"() IS 'immutability guard of CustomOperatorDefinition';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"() IS 'immutability guard of CustomOperatorOperand';

COMMENT ON FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"() IS 'immutability guard of DeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_digital_material_zirqqliv54"() IS 'immutability guard of DigitalMaterial';

COMMENT ON FUNCTION "qti"."__immutable_document_noh7wufotj"() IS 'immutability guard of Document';

COMMENT ON FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"() IS 'immutability guard of DocumentReference';

COMMENT ON FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() IS 'immutability guard of ForeignPrefixedRead';

COMMENT ON FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"() IS 'immutability guard of Interaction';

COMMENT ON FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"() IS 'immutability guard of InteractionExpectedLength';

COMMENT ON FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"() IS 'immutability guard of InteractionExpectedLines';

COMMENT ON FUNCTION "qti"."__immutable_item_mode_67els2w5yt"() IS 'immutability guard of ItemMode';

COMMENT ON FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"() IS 'immutability guard of ItemRefSection';

COMMENT ON FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"() IS 'immutability guard of ItemRefTrait';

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

COMMENT ON FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"() IS 'immutability guard of PackageManifest';

COMMENT ON FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"() IS 'immutability guard of PackagedReference';

COMMENT ON FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"() IS 'immutability guard of RubricBlockView';

COMMENT ON FUNCTION "qti"."__immutable_scope_lhkh74zmoc"() IS 'immutability guard of Scope';

COMMENT ON FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() IS 'immutability guard of ScorerRubric';

COMMENT ON FUNCTION "qti"."__immutable_section_p2ucvywijz"() IS 'immutability guard of Section';

COMMENT ON FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"() IS 'immutability guard of SectionShuffle';

COMMENT ON FUNCTION "qti"."__immutable_session_control_2m62sa5owr"() IS 'immutability guard of SessionControl';

COMMENT ON FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"() IS 'immutability guard of Subsection';

COMMENT ON FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() IS 'immutability guard of TestMember';

COMMENT ON FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() IS 'immutability guard of TestPart';

COMMENT ON FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() IS 'immutability guard of TestPartTitle';

COMMENT ON FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() IS 'immutability guard of TestRoot';

COMMENT ON FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() IS 'immutability guard of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() IS 'immutability guard of UncountingEndAttempt';

COMMENT ON FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() IS 'immutability guard of UndeliverableTest';

COMMENT ON FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"() IS 'immutability guard of UnlimitedAttempts';
