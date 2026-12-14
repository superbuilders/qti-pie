CREATE OR REPLACE FUNCTION "qti"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r5@r4 qti.__declaration_name_pk_dn7lm6didd) SEQ_SCAN(r3@r2) JOIN_ORDER(r6 r1) HASH_JOIN(r1) SEQ_SCAN(r6) SEQ_SCAN(r10@r9) SEQ_SCAN(r12@r11) SEQ_SCAN(r14@r13) SEQ_SCAN(r16@r15) SEQ_SCAN(r18@r17) SEQ_SCAN(r20@r19) INDEX_ONLY_SCAN(r24@r23 qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) SEQ_SCAN(r22@r21) JOIN_ORDER(r25 r7) HASH_JOIN(r7) SEQ_SCAN(r25) INDEX_SCAN(r29@r28 qti.__test_member_pk_wet4lmmyby) JOIN_ORDER(r27@r26 r28@r26) NESTED_LOOP_PLAIN(r28@r26) SEQ_SCAN(r27@r26) JOIN_ORDER(r30 r26) HASH_JOIN(r26) SEQ_SCAN(r30) SEQ_SCAN(r32@r31) NO_GATHER(r32@r31) INDEX_ONLY_SCAN(r34@r33 qti.__test_root_pk_vsvtyf23xf) NO_GATHER(r34@r33) NO_GATHER(r31) SEQ_SCAN(r36@r35) NO_GATHER(r36@r35) INDEX_ONLY_SCAN(r38@r37 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r38@r37) NO_GATHER(r35) SEQ_SCAN(r40@r39) NO_GATHER(r40@r39) INDEX_ONLY_SCAN(r42@r41 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r42@r41) NO_GATHER(r39) SEQ_SCAN(r47@r46) NO_GATHER(r47@r46) NO_GATHER(r46@r45) INDEX_ONLY_SCAN(r49@r48 qti_traits.__item_trait_key_package_path_trait_lts573lzni) NO_GATHER(r49@r48) JOIN_ORDER(r45@r44 r48@r44) NESTED_LOOP_PLAIN(r48@r44) NO_GATHER(r45@r44) NO_GATHER(r48@r44) INDEX_ONLY_SCAN(r51@r50 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r51@r50) NO_GATHER(r44@r43) NO_GATHER(r43)'
AS $$
BEGIN
  MERGE INTO "qti"."__stored_ysotk5jeif" AS "r6" USING (SELECT "r2"."c23", "r2"."c24" FROM (SELECT DISTINCT "r3"."package", "r3"."path" FROM "qti"."typed_declaration_name" AS "r3" WHERE "r3"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r5"."package" FROM "qti"."declaration_name" AS "r5" WHERE "r5"."cardinality" = 0::smallint AND "r5"."declaration_kind" = 3::smallint AND "r5"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r5"."package" = "r3"."package" AND "r5"."path" = "r3"."path" AND "r5"."start" = "r3"."start" OFFSET 0) AS "r4"("c17"))) AS "r2"("c23", "c24") OFFSET 0) AS "r1"("c1", "c2") ON "r6"."package" = "r1"."c1"::"qti"."__sha256" AND "r6"."path" = "r1"."c2"::"qti"."__text_viybvx6n34" WHEN NOT MATCHED THEN INSERT ("package", "path") VALUES ("r1"."c1"::"qti"."__sha256", "r1"."c2"::"qti"."__text_viybvx6n34") WHEN NOT MATCHED BY SOURCE THEN DELETE ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "qti_traits"."__stored_b7lpi43anj" AS "r25" USING (SELECT "r8"."c68", "r8"."c69", "r8"."c70"::"qti"."item_trait_kind" FROM ((SELECT "r9"."c68", "r9"."c69", "r9"."c70" FROM (SELECT "r10"."package", "r10"."path", 0::smallint FROM "qti"."item_mode" AS "r10" WHERE "r10"."adaptive" = true OFFSET 0) AS "r9"("c68", "c69", "c70") UNION SELECT "r11"."c68", "r11"."c69", "r11"."c70" FROM (SELECT "r12"."package", "r12"."path", 4::smallint FROM "qti"."item_mode" AS "r12" WHERE "r12"."has_template_processing" = true OFFSET 0) AS "r11"("c68", "c69", "c70") UNION SELECT "r13"."c68", "r13"."c69", "r13"."c70" FROM (SELECT "r14"."package", "r14"."path", 3::smallint FROM "qti"."item_mode" AS "r14" WHERE "r14"."has_partial_credit" = true OFFSET 0) AS "r13"("c68", "c69", "c70") UNION SELECT "r15"."c68", "r15"."c69", "r15"."c70" FROM (SELECT "r16"."package", "r16"."path", 1::smallint FROM "qti"."item_mode" AS "r16" WHERE "r16"."has_autoplay" = true OFFSET 0) AS "r15"("c68", "c69", "c70") UNION SELECT "r17"."c68", "r17"."c69", "r17"."c70" FROM (SELECT "r18"."package", "r18"."path", 6::smallint FROM "qti"."interaction" AS "r18" WHERE "r18"."kind" = 21::smallint OFFSET 0) AS "r17"("c68", "c69", "c70") UNION SELECT "r19"."c68", "r19"."c69", "r19"."c70" FROM (SELECT "r20"."package", "r20"."path", 2::smallint FROM "qti"."typed_declaration_name" AS "r20" WHERE "r20"."base_type" = 10::smallint OFFSET 0) AS "r19"("c68", "c69", "c70") UNION SELECT "r21"."c68", "r21"."c69", "r21"."c70" FROM (SELECT "r22"."package", "r22"."path", 5::smallint FROM "qti"."document" AS "r22" WHERE "r22"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r24"."package" FROM "qti"."__stored_ysotk5jeif" AS "r24" WHERE "r24"."package" = "r22"."package" AND "r24"."path" = "r22"."path" OFFSET 0) AS "r23"("c63")) OFFSET 0) AS "r21"("c68", "c69", "c70"))) AS "r8"("c68", "c69", "c70") OFFSET 0) AS "r7"("c1", "c2", "c3") ON "r25"."package" = "r7"."c1"::"qti"."__sha256" AND "r25"."path" = "r7"."c2"::"qti"."__text_viybvx6n34" AND "r25"."trait" = "r7"."c3"::"qti"."item_trait_kind" WHEN NOT MATCHED THEN INSERT ("package", "path", "trait") VALUES ("r7"."c1"::"qti"."__sha256", "r7"."c2"::"qti"."__text_viybvx6n34", "r7"."c3"::"qti"."item_trait_kind") WHEN NOT MATCHED BY SOURCE THEN DELETE ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "qti_traits"."__stored_ub2ta2fhfi" AS "r30" USING (SELECT "r28"."c5", "r28"."c6", "r27"."package", "r27"."path", "r27"."start", "r27"."trait" FROM "qti"."item_ref_trait" AS "r27" CROSS JOIN LATERAL (SELECT "r29"."document", "r29"."item_package" FROM "qti"."test_member" AS "r29" WHERE "r27"."package" = "r29"."package" AND "r27"."path" = "r29"."path" AND "r27"."start" = "r29"."start" OFFSET 0) AS "r28"("c5", "c6") OFFSET 0) AS "r26"("c1", "c2", "c3", "c4", "c5", "c6") ON "r30"."package" = "r26"."c3"::"qti"."__sha256" AND "r30"."path" = "r26"."c4"::"qti"."__text_viybvx6n34" AND "r30"."start" = "r26"."c5"::"qti"."__domain_4rhue24ldm" AND "r30"."trait" = "r26"."c6"::"qti"."item_trait_kind" WHEN NOT MATCHED THEN INSERT ("document", "item_package", "package", "path", "start", "trait") VALUES ("r26"."c1"::"qti"."__text_viybvx6n34", "r26"."c2"::"qti"."__sha256", "r26"."c3"::"qti"."__sha256", "r26"."c4"::"qti"."__text_viybvx6n34", "r26"."c5"::"qti"."__domain_4rhue24ldm", "r26"."c6"::"qti"."item_trait_kind") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r30"."document", "r30"."item_package"), ("r26"."c1"::"qti"."__text_viybvx6n34", "r26"."c2"::"qti"."__sha256")) THEN UPDATE SET "document" = "r26"."c1"::"qti"."__text_viybvx6n34", "item_package" = "r26"."c2"::"qti"."__sha256" ; SET CONSTRAINTS ALL IMMEDIATE; PERFORM 1 FROM (SELECT "r31"."c10", "r31"."c11" FROM (SELECT DISTINCT "r32"."package", "r32"."path" FROM "qti"."document" AS "r32" WHERE "r32"."root" = 2::smallint) AS "r31"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r34"."package" FROM "qti"."test_root" AS "r34" WHERE "r34"."package" = "r31"."c10" AND "r34"."path" = "r31"."c11" OFFSET 0) AS "r33"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_test_root_br6fecwyq4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_test_root_br6fecwyq4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r35"."c13", "r35"."c14", "r35"."c15" FROM (SELECT DISTINCT "r36"."package", "r36"."path", "r36"."start" FROM "qti"."declaration_name" AS "r36" WHERE "r36"."cardinality" <> 3::smallint) AS "r35"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r38"."package" FROM "qti"."typed_declaration_name" AS "r38" WHERE "r38"."package" = "r35"."c13" AND "r38"."path" = "r35"."c14" AND "r38"."start" = "r35"."c15" OFFSET 0) AS "r37"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __declaration_name_cardinality_in_typed_declaration_dek3izloob is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__declaration_name_cardinality_in_typed_declaration_dek3izloob'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r39"."c10", "r39"."c11" FROM (SELECT DISTINCT "r40"."package", "r40"."path" FROM "qti"."document" AS "r40" WHERE "r40"."root" = 0::smallint) AS "r39"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r42"."package" FROM "qti"."item_mode" AS "r42" WHERE "r42"."package" = "r39"."c10" AND "r42"."path" = "r39"."c11" OFFSET 0) AS "r41"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_item_mode_sytij3f47c is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_item_mode_sytij3f47c'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r43"."c78", "r43"."c79", "r43"."c80", "r43"."c81" FROM (SELECT DISTINCT "r44"."c46", "r44"."c47", "r44"."c48", "r44"."c49" FROM (SELECT "r45"."c23", "r45"."c24", "r45"."c25", "r48"."c35" FROM (SELECT DISTINCT "r46"."c16", "r46"."c17", "r46"."c18", "r46"."c19", "r46"."c20" FROM (SELECT "r47"."document", "r47"."item_package", "r47"."package", "r47"."path", "r47"."start" FROM "qti"."test_member" AS "r47" OFFSET 0) AS "r46"("c16", "c17", "c18", "c19", "c20")) AS "r45"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r49"."trait" FROM "qti_traits"."__stored_b7lpi43anj" AS "r49" WHERE "r49"."path" = "r45"."c21" AND "r49"."package" = "r45"."c22" OFFSET 0) AS "r48"("c35") OFFSET 0) AS "r44"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r51" WHERE "r51"."package" = "r44"."c46" AND "r51"."path" = "r44"."c47" AND "r51"."start" = "r44"."c48" AND "r51"."trait" = "r44"."c49" LIMIT 1) AS "r50"("c67"))) AS "r43"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__package_founding_fresh_ud6wf2fpfv"("__k1" "pg_catalog"."bytea"[], "__run" "pg_catalog"."uuid") RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__stale" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1", "c2") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."c1", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND ("r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" OR "r2"."__judged" = "__run") AS "c2" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE NOT "r4"."c2" IS TRUE INTO "__stale";
  RETURN "pg_catalog"."num_nonnulls"("__stale") = 0;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__package_founding_fresh_ud6wf2fpfv"("pg_catalog"."bytea"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__package_founding_judged_6klkrtfdcq"("__k1" "pg_catalog"."bytea"[], "__run" "pg_catalog"."uuid") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  WITH "r1"("c1", "c0") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."c1", "pg_catalog"."pg_current_xact_id"(), "__run" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("package") DO SELECT RETURNING "r2"."package" AS "c1", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" AS "c0" ) INSERT INTO "qti"."__package_founding_uhrajutine" AS "r4" ("package", "__founder", "__judged") SELECT DISTINCT "r5"."c1", "pg_catalog"."pg_current_xact_id"(), "__run" FROM "r1" AS "r5" WHERE "r5"."c0" ON CONFLICT ("package") DO UPDATE SET "__judged" = "__run" WHERE "r4"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r4"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__package_founding_judged_6klkrtfdcq"("pg_catalog"."bytea"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_tozntemiwx"("__selection_news_declaration_name_ar4ytm2k3b" "qti"."__delta_news_declaration_name_3gkulzvmrz"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c13", "r1"."c14", "r1"."c15" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5", "r2"."c6" FROM "pg_catalog"."unnest"("__selection_news_declaration_name_ar4ytm2k3b") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."typed_declaration_name" AS "r4" WHERE "r4"."package" = "r1"."c13" AND "r4"."path" = "r1"."c14" AND "r4"."start" = "r1"."c15" OFFSET 0) AS "r3"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_declaration_name_cardinality_in_typed_c55vv7uc3x'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'declaration_name'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_tozntemiwx"("qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_root_in_item_mode_2wz3geeqnd"("__selection_news_document_kl5x7jx5yr" "qti"."__delta_news_document_grfc5wfno2"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c10", "r1"."c11" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."item_mode" AS "r4" WHERE "r4"."package" = "r1"."c10" AND "r4"."path" = "r1"."c11" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_root_in_item_mode_7y7oscusjr'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_root_in_item_mode_2wz3geeqnd"("qti"."__delta_news_document_grfc5wfno2"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_root_in_test_root_7dblmm24e5"("__selection_news_document_rzyq7df42h" "qti"."__delta_news_document_grfc5wfno2"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti.__test_root_pk_vsvtyf23xf) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c10", "r1"."c11" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5" FROM "pg_catalog"."unnest"("__selection_news_document_rzyq7df42h") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."test_root" AS "r4" WHERE "r4"."package" = "r1"."c10" AND "r4"."path" = "r1"."c11" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_root_in_test_root_bqam4cfzuw'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_root_in_test_root_7dblmm24e5"("qti"."__delta_news_document_grfc5wfno2"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_a52hmlbgta"("__delta_news_item_trait_vo7oncxvgj" "qti"."__delta_news_item_trait_vo7oncxvgj"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_SCAN(r7@r6 qti.__test_member_ix_document_item_package_dnu2djfc5m) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c76", "r1"."c77", "r1"."c78", "r1"."c79" FROM (SELECT DISTINCT "r2"."c45", "r2"."c46", "r2"."c47", "r2"."c44" FROM (SELECT "r3"."c15", "r6"."c31", "r6"."c32", "r6"."c33" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_trait_vo7oncxvgj") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r7"."package", "r7"."path", "r7"."start" FROM "qti"."test_member" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" OFFSET 0) AS "r6"("c31", "c32", "c33") OFFSET 0) AS "r2"("c44", "c45", "c46", "c47") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c45" AND "r9"."path" = "r2"."c46" AND "r9"."start" = "r2"."c47" AND "r9"."trait" = "r2"."c44" LIMIT 1) AS "r8"("c65"))) AS "r1"("c76", "c77", "c78", "c79")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_b7lpi43anj'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_a52hmlbgta"("qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_77qrsl7bad"("__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 qti_traits.__item_trait_key_package_path_trait_lts573lzni) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c78", "r1"."c79", "r1"."c80", "r1"."c81" FROM (SELECT DISTINCT "r2"."c46", "r2"."c47", "r2"."c48", "r2"."c49" FROM (SELECT "r3"."c23", "r3"."c24", "r3"."c25", "r6"."c35" FROM (SELECT DISTINCT "r4"."c16", "r4"."c17", "r4"."c18", "r4"."c19", "r4"."c20" FROM (SELECT "r5"."c1", "r5"."c3", "r5"."c7", "r5"."c9", "r5"."c13" FROM "pg_catalog"."unnest"("__delta_news_test_member_vpzirmrlr5") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r4"("c16", "c17", "c18", "c19", "c20")) AS "r3"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r7"."trait" FROM "qti_traits"."__stored_b7lpi43anj" AS "r7" WHERE "r7"."path" = "r3"."c21" AND "r7"."package" = "r3"."c22" OFFSET 0) AS "r6"("c35") OFFSET 0) AS "r2"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c46" AND "r9"."path" = "r2"."c47" AND "r9"."start" = "r2"."c48" AND "r9"."trait" = "r2"."c49" LIMIT 1) AS "r8"("c67"))) AS "r1"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'test_member'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_77qrsl7bad"("qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_cbogzlre2d"("__delta_news_item_ref_trait_item_5a63ij2j72" "qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti_traits.__item_trait_key_package_path_trait_lts573lzni) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c6" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_item_5a63ij2j72") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_b7lpi43anj" AS "r4" WHERE "r4"."package" = "r1"."c7" AND "r4"."path" = "r1"."c8" AND "r4"."trait" = "r1"."c9" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_ub2ta2fhfi'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_cbogzlre2d"("qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_h5e7oqgdel"("__delta_olds_item_trait_vvsy3jbnnh" "qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 qti_traits.__item_ref_trait_item_ix_document_item_package_tsenwf24z2) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti_traits.__item_trait_key_package_path_trait_lts573lzni) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c61", "r1"."c62", "r1"."c63" FROM (SELECT DISTINCT "r2"."c36", "r2"."c37", "r2"."c38" FROM (SELECT "r3"."c13", "r3"."c14", "r3"."c15" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_olds_item_trait_vvsy3jbnnh") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT true FROM "qti_traits"."__stored_ub2ta2fhfi" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" AND "r7"."trait" = "r3"."c15" LIMIT 1) AS "r6"("c29") OFFSET 0) AS "r2"("c36", "c37", "c38") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti_traits"."__stored_b7lpi43anj" AS "r9" WHERE "r9"."package" = "r2"."c36" AND "r9"."path" = "r2"."c37" AND "r9"."trait" = "r2"."c38" LIMIT 1) AS "r8"("c52"))) AS "r1"("c61", "c62", "c63")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_b7lpi43anj'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_h5e7oqgdel"("qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_sqzas4hvkx"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__selection_news_document_kl5x7jx5yr" "qti"."__delta_news_document_grfc5wfno2"[];
  "__selection_news_document_rzyq7df42h" "qti"."__delta_news_document_grfc5wfno2"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_document_grfc5wfno2"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "__delta_news_document_grfc5wfno2" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_grfc5wfno2"[];
  SELECT '{}'::"qti"."__delta_news_document_grfc5wfno2"[] AS "c1", '{}'::"qti"."__delta_news_document_grfc5wfno2"[] AS "c2" INTO "__selection_news_document_kl5x7jx5yr", "__selection_news_document_rzyq7df42h";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r2"."root" AS "c1", "pg_catalog"."array_agg"(("r2"."digest", "r2"."extractor", "r2"."identifier", "r2"."package", "r2"."path", "r2"."root", "r2"."__count")::"qti"."__delta_news_document_grfc5wfno2") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r2" WHERE "r2"."root" IN (0::smallint, 2::smallint) GROUP BY "r2"."root" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_document_kl5x7jx5yr" := "__group_rows_1"; WHEN 2::smallint THEN "__selection_news_document_rzyq7df42h" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_document_kl5x7jx5yr") > 0 THEN PERFORM "qti"."__judge_document_root_in_item_mode_2wz3geeqnd"("__selection_news_document_kl5x7jx5yr"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_rzyq7df42h") > 0 THEN PERFORM "qti"."__judge_document_root_in_test_root_7dblmm24e5"("__selection_news_document_rzyq7df42h"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_sqzas4hvkx"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_trait_nirmpjzalg"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_item_trait_vo7oncxvgj" "qti"."__delta_news_item_trait_vo7oncxvgj"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "__delta_news_item_trait_vo7oncxvgj" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n156785010945531_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_vo7oncxvgj"[];
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_vo7oncxvgj") > 0 THEN PERFORM "qti"."__judge_item_ref_item_trait_in_item_ref_trait_a52hmlbgta"("__delta_news_item_trait_vo7oncxvgj"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_nirmpjzalg"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_trait_lj6mczm5vd"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_olds_item_trait_vvsy3jbnnh" "qti"."__delta_olds_item_trait_vvsy3jbnnh"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "__delta_olds_item_trait_vvsy3jbnnh" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n156785010945531_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_item_trait_vvsy3jbnnh"[];
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_vvsy3jbnnh") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_h5e7oqgdel"("__delta_olds_item_trait_vvsy3jbnnh"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_lj6mczm5vd"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_canonical_57_db_38239_a_2_b_70_f_0_z55dgzwwaf"() RETURNS SETOF "qti"."__judge_netted_canonical_57_db_38239_a_2_b_70_f_0_zi37qd5b7p"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2) JOIN_ORDER(r7@r6 r8@r6 r9@r6) NESTED_LOOP_PLAIN(r8@r6) NESTED_LOOP_PLAIN(r9@r6) TID_SCAN(r7@r6) NO_GATHER(r6)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3")::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM (SELECT "r5"."package", "r5"."path", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d576862997050417_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE "r2"."c4" > 0::bigint AND "r2"."c5" = 1::bigint INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."c1", "r6"."c2")::"qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"), '{}'::"qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[]) FROM (SELECT "r9"."package", "r9"."path", "pg_catalog"."sum"("r9"."__count") OVER (PARTITION BY "r9"."package", "r9"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r9"."package", "r9"."path" ORDER BY "r9"."__count") FROM "qti"."__judge_secret" AS "r7" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r8"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d576862997050417_a_'::"pg_catalog"."text" || "r8"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) AS "r9" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r6"("c1", "c2", "c3", "c4") WHERE "r6"."c3" < 0::bigint AND "r6"."c4" = 1::bigint INTO "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr";
  RETURN QUERY SELECT "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks", "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_canonical_57_db_38239_a_2_b_70_f_0_z55dgzwwaf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_declaration_name_pqlzkbprzm"() RETURNS SETOF "qti"."__judge_netted_declaration_name_sqvirc3hqi"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM (SELECT "r5"."cardinality", "r5"."declaration_kind", "r5"."identifier", "r5"."package", "r5"."path", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."cardinality"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."cardinality" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d1004075745557038_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_declaration_name_3gkulzvmrz";
  RETURN QUERY SELECT "__delta_news_declaration_name_3gkulzvmrz" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_declaration_name_pqlzkbprzm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_declaration_name_zzw33nurdx"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__selection_news_declaration_name_ar4ytm2k3b" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
BEGIN
  IF 1004075745557038::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_declaration_name_pqlzkbprzm"() AS "r1"("c1") INTO "__delta_news_declaration_name_3gkulzvmrz"; ELSE "__delta_news_declaration_name_3gkulzvmrz" := '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."cardinality", "r2"."declaration_kind", "r2"."identifier", "r2"."package", "r2"."path", "r2"."start", "r2"."__count")::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_3gkulzvmrz") AS "r2" WHERE "r2"."cardinality" <> 3::smallint INTO "__selection_news_declaration_name_ar4ytm2k3b";
  IF "pg_catalog"."cardinality"("__selection_news_declaration_name_ar4ytm2k3b") > 0 THEN PERFORM "qti"."__judge_declaration_name_cardinality_in_typed_tozntemiwx"("__selection_news_declaration_name_ar4ytm2k3b"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_declaration_name_zzw33nurdx"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_nprfjjak7x"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM (SELECT "r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."package", "r5"."path", "r5"."root", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d222184018397575_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_grfc5wfno2"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_document_grfc5wfno2";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n222184018397575_a'::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_nprfjjak7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_interaction_hrn76l5vrd"() RETURNS SETOF "qti"."__judge_netted_interaction_xr47wchevu"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM (SELECT "r5"."declaration_kind", "r5"."kind", "r5"."package", "r5"."path", "r5"."response_identifier", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."kind"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."kind" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d1054476704279722_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_45utnirmww"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_interaction_45utnirmww";
  RETURN QUERY SELECT "__delta_news_interaction_45utnirmww" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_interaction_hrn76l5vrd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_mode_wmrdnnyoo6"() RETURNS SETOF "qti"."__judge_netted_item_mode_3kakgs2wdn"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9")::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM (SELECT "r5"."adaptive", "r5"."has_autoplay", "r5"."has_partial_credit", "r5"."has_template_processing", "r5"."package", "r5"."path", "r5"."root", "r5"."time_dependent", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."adaptive", "r5"."has_autoplay", "r5"."has_partial_credit", "r5"."has_template_processing"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."adaptive", "r5"."has_autoplay", "r5"."has_partial_credit", "r5"."has_template_processing" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d730753238066291_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") WHERE "r2"."c10" > 0::bigint AND "r2"."c11" = 1::bigint INTO "__delta_news_item_mode_ccnoizxnwp";
  RETURN QUERY SELECT "__delta_news_item_mode_ccnoizxnwp" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_mode_wmrdnnyoo6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_ref_trait_6fm37rkqqr"() RETURNS SETOF "qti"."__judge_netted_item_ref_trait_fe4a2qfktv"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5")::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM (SELECT "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d163458545602022_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r2"."c6" > 0::bigint AND "r2"."c7" = 1::bigint INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  RETURN QUERY SELECT "__delta_news_item_ref_trait_eljrgrnr2l" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_ref_trait_6fm37rkqqr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_ref_trait_item_7j7pf7m7tc"() RETURNS SETOF "qti"."__judge_netted_item_ref_trait_item_ltyyqjkdlk"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_ref_trait_item_5a63ij2j72" "qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM (SELECT "r5"."document", "r5"."item_package", "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."document", "r5"."item_package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."trait", "r5"."document", "r5"."item_package" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c909383404202025'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d909383404202025_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  RETURN QUERY SELECT "__delta_news_item_ref_trait_item_5a63ij2j72" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_ref_trait_item_7j7pf7m7tc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_hxditfibmp"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_5a63ij2j72" "qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
BEGIN
  IF 909383404202025::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_item_7j7pf7m7tc"() AS "r1"("c1") INTO "__delta_news_item_ref_trait_item_5a63ij2j72"; ELSE "__delta_news_item_ref_trait_item_5a63ij2j72" := '{}'::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_5a63ij2j72") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_cbogzlre2d"("__delta_news_item_ref_trait_item_5a63ij2j72"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_hxditfibmp"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_trait_3y5gv2yks4"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2) JOIN_ORDER(r7@r6 r8@r6 r9@r6) NESTED_LOOP_PLAIN(r8@r6) NESTED_LOOP_PLAIN(r9@r6) TID_SCAN(r7@r6) NO_GATHER(r6)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_trait_vo7oncxvgj" "qti"."__delta_news_item_trait_vo7oncxvgj"[];
  "__delta_olds_item_trait_vvsy3jbnnh" "qti"."__delta_olds_item_trait_vvsy3jbnnh"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4")::"qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM (SELECT "r5"."package", "r5"."path", "r5"."trait", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."trait" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d156785010945531_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_vo7oncxvgj"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE "r2"."c5" > 0::bigint AND "r2"."c6" = 1::bigint INTO "__delta_news_item_trait_vo7oncxvgj";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."c1", "r6"."c2", "r6"."c3")::"qti"."__delta_olds_item_trait_vvsy3jbnnh"), '{}'::"qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) FROM (SELECT "r9"."package", "r9"."path", "r9"."trait", "pg_catalog"."sum"("r9"."__count") OVER (PARTITION BY "r9"."package", "r9"."path", "r9"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r9"."package", "r9"."path", "r9"."trait" ORDER BY "r9"."__count") FROM "qti"."__judge_secret" AS "r7" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r8"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d156785010945531_a_'::"pg_catalog"."text" || "r8"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_vo7oncxvgj"[]) AS "r9" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r6"("c1", "c2", "c3", "c4", "c5") WHERE "r6"."c4" < 0::bigint AND "r6"."c5" = 1::bigint INTO "__delta_olds_item_trait_vvsy3jbnnh";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n156785010945531_a'::"pg_catalog"."text", "__delta_news_item_trait_vo7oncxvgj"::"pg_catalog"."text", true);
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n156785010945531_r'::"pg_catalog"."text", "__delta_olds_item_trait_vvsy3jbnnh"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_trait_3y5gv2yks4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_test_member_vti2usgowk"() RETURNS SETOF "qti"."__judge_netted_test_member_xd4qqn45bq"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c11", "r2"."c12", "r2"."c13", "r2"."c14")::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM (SELECT "r5"."document", "r5"."item", "r5"."item_package", "r5"."k", "r5"."kind", "r5"."name", "r5"."package", "r5"."part", "r5"."path", "r5"."root", "r5"."scope_kind", "r5"."section", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."document", "r5"."item_package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."document", "r5"."item_package" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d1061049812056251_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_vpzirmrlr5"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16") WHERE "r2"."c15" > 0::bigint AND "r2"."c16" = 1::bigint INTO "__delta_news_test_member_vpzirmrlr5";
  RETURN QUERY SELECT "__delta_news_test_member_vpzirmrlr5" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_test_member_vti2usgowk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_test_member_g5kfq4d57z"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
BEGIN
  IF 1061049812056251::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_test_member_vti2usgowk"() AS "r1"("c1") INTO "__delta_news_test_member_vpzirmrlr5"; ELSE "__delta_news_test_member_vpzirmrlr5" := '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN PERFORM "qti"."__judge_item_ref_item_trait_in_item_ref_trait_77qrsl7bad"("__delta_news_test_member_vpzirmrlr5"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_member_g5kfq4d57z"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_typed_declaration_name_crufusg4uw"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8")::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM (SELECT "r5"."base_type", "r5"."cardinality", "r5"."declaration_kind", "r5"."identifier", "r5"."package", "r5"."path", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type" ORDER BY "r5"."__count" DESC) FROM "qti"."__judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d838601466827351_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r2"."c9" > 0::bigint AND "r2"."c10" = 1::bigint INTO "__delta_news_typed_declaration_name_onpuo25nis";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n838601466827351_a'::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_typed_declaration_name_crufusg4uw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_adaptive_pool_item_z62hr33ko2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_subsection_ulgepo2tou"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_identifier_ntpabzbtc4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_test_identifier_ntpabzbtc4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_member_iqrgmxl4su"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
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
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."package", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit Package is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit Package at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_unlimited_attempts_7qj7vzjzp7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("__selection_news_typed_declaration_name_xj2ri3whnt" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r8@r7 qti.__declaration_name_key_package_path_identifier_chs6u4yn2z) INDEX_SCAN(r10@r9 qti.__typed_declaration_name_pk_eu2ynlgh72) JOIN_ORDER(r7@r6 r9@r6) NESTED_LOOP_PLAIN(r9@r6) INDEX_ONLY_SCAN(r12@r11 qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1)'
AS $$
BEGIN
  INSERT INTO "qti"."__stored_ysotk5jeif" ("package", "path") SELECT "r1"."c1", "r1"."c2" FROM (SELECT "r5"."c38", "r5"."c39" FROM (SELECT DISTINCT "r3"."c12", "r3"."c13" FROM (SELECT "r4"."c5", "r4"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r3"("c12", "c13")) AS "r2"("c14", "c15") CROSS JOIN LATERAL (SELECT "r6"."c36", "r6"."c37" FROM (SELECT "r2"."c14", "r2"."c15" FROM (SELECT "r8"."start" FROM "qti"."declaration_name" AS "r8" WHERE "r8"."cardinality" = 0::smallint AND "r8"."declaration_kind" = 3::smallint AND "r8"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r8"."package" = "r2"."c14" AND "r8"."path" = "r2"."c15" OFFSET 0) AS "r7"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r10" WHERE "r10"."base_type" = 2::smallint AND "r10"."package" = "r2"."c14" AND "r10"."path" = "r2"."c15" AND "r10"."start" = "r7"."c24" LIMIT 1) AS "r9"("c30") LIMIT 1::bigint) AS "r6"("c36", "c37") OFFSET 0) AS "r5"("c38", "c39") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r12"."package" FROM "qti"."__stored_ysotk5jeif" AS "r12" WHERE "r12"."package" = "r5"."c38" AND "r12"."path" = "r5"."c39" LIMIT 1) AS "r11"("c1")) OFFSET 0) AS "r1"("c1", "c2") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("__selection_news_typed_declaration_name_xj2ri3whnt" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r5@r4 qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) INDEX_SCAN(r13@r12 qti.__declaration_name_key_package_path_identifier_chs6u4yn2z) INDEX_SCAN(r15@r14 qti.__typed_declaration_name_pk_eu2ynlgh72) JOIN_ORDER(r12@r11 r14@r11) NESTED_LOOP_PLAIN(r14@r11) JOIN_ORDER(r7@r6 r10@r6) NESTED_LOOP_PLAIN(r10@r6) JOIN_ORDER(r2@r1 r4@r1) NESTED_LOOP_PLAIN(r4@r1) JOIN_ORDER(r1 r16) NESTED_LOOP_PLAIN(r16) TID_SCAN(r16) INDEX_SCAN(r24@r23 qti.__declaration_name_key_package_path_identifier_chs6u4yn2z) INDEX_SCAN(r26@r25 qti.__typed_declaration_name_pk_eu2ynlgh72) JOIN_ORDER(r23@r22 r25@r22) NESTED_LOOP_PLAIN(r25@r22) INDEX_ONLY_SCAN(r28@r27 qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) JOIN_ORDER(r18@r17 r21@r17) NESTED_LOOP_PLAIN(r21@r17)'
AS $$
BEGIN
  DELETE FROM "qti"."__stored_ysotk5jeif" AS "r16" USING (SELECT DISTINCT "r4"."ctid" FROM (SELECT DISTINCT "r3"."c5", "r3"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7")) AS "r2"("c10", "c11") CROSS JOIN LATERAL (SELECT "r5"."ctid", "r5"."package", "r5"."path" FROM "qti"."__stored_ysotk5jeif" AS "r5" WHERE "r5"."package" = "r2"."c10" AND "r5"."path" = "r2"."c11" LIMIT 1) AS "r4"("ctid", "package", "path") WHERE NOT EXISTS (SELECT FROM (SELECT FROM (SELECT DISTINCT "r8"."c12", "r8"."c13" FROM (SELECT "r9"."c5", "r9"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r8"("c12", "c13")) AS "r7"("c14", "c15") CROSS JOIN LATERAL (SELECT "r11"."c36" FROM (SELECT "r7"."c14", "r7"."c15" FROM (SELECT "r13"."start" FROM "qti"."declaration_name" AS "r13" WHERE "r13"."cardinality" = 0::smallint AND "r13"."declaration_kind" = 3::smallint AND "r13"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r13"."package" = "r7"."c14" AND "r13"."path" = "r7"."c15" OFFSET 0) AS "r12"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r15" WHERE "r15"."base_type" = 2::smallint AND "r15"."package" = "r7"."c14" AND "r15"."path" = "r7"."c15" AND "r15"."start" = "r12"."c24" LIMIT 1) AS "r14"("c30") LIMIT 1::bigint) AS "r11"("c36", "c37") WHERE "r4"."package" = "r11"."c36" AND "r4"."path" = "r11"."c37" OFFSET 0) AS "r10"("c38") OFFSET 0) AS "r6")) AS "r1"("c1") WHERE "r16"."ctid" = "r1"."c1" ;
  INSERT INTO "qti"."__stored_ysotk5jeif" ("package", "path") SELECT "r17"."c1", "r17"."c2" FROM (SELECT "r21"."c38", "r21"."c39" FROM (SELECT DISTINCT "r19"."c12", "r19"."c13" FROM (SELECT "r20"."c5", "r20"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r20"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r19"("c12", "c13")) AS "r18"("c14", "c15") CROSS JOIN LATERAL (SELECT "r22"."c36", "r22"."c37" FROM (SELECT "r18"."c14", "r18"."c15" FROM (SELECT "r24"."start" FROM "qti"."declaration_name" AS "r24" WHERE "r24"."cardinality" = 0::smallint AND "r24"."declaration_kind" = 3::smallint AND "r24"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r24"."package" = "r18"."c14" AND "r24"."path" = "r18"."c15" OFFSET 0) AS "r23"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r26" WHERE "r26"."base_type" = 2::smallint AND "r26"."package" = "r18"."c14" AND "r26"."path" = "r18"."c15" AND "r26"."start" = "r23"."c24" LIMIT 1) AS "r25"("c30") LIMIT 1::bigint) AS "r22"("c36", "c37") OFFSET 0) AS "r21"("c38", "c39") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r28"."package" FROM "qti"."__stored_ysotk5jeif" AS "r28" WHERE "r28"."package" = "r21"."c38" AND "r28"."path" = "r21"."c39" LIMIT 1) AS "r27"("c1")) OFFSET 0) AS "r17"("c1", "c2") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_typed_declaration_name_j5thkav7bq"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__selection_news_typed_declaration_name_xj2ri3whnt" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__run" "pg_catalog"."uuid";
  "__fresh1" boolean;
  "__keys1_1" "pg_catalog"."bytea"[];
  "__took1_1" "pg_catalog"."bytea"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "__delta_news_typed_declaration_name_onpuo25nis" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."base_type", "r2"."cardinality", "r2"."declaration_kind", "r2"."identifier", "r2"."package", "r2"."path", "r2"."start", "r2"."__count")::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r2" WHERE "r2"."base_type" = 2::smallint INTO "__selection_news_typed_declaration_name_xj2ri3whnt";
  "__run" := "pg_catalog"."current_setting"("__prefix" || '_run'::"pg_catalog"."text", true)::"pg_catalog"."uuid";
  "__keys1_1" := '{}'::"pg_catalog"."bytea"[];
  SELECT COALESCE("pg_catalog"."array_agg"("r3"."c5"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  "__fresh1" := "pg_catalog"."pg_trigger_depth"() < 2 AND "qti"."__package_founding_fresh_ud6wf2fpfv"("__keys1_1", "__run");
  IF "__fresh1" AND "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_xj2ri3whnt") > 0 THEN PERFORM "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("__selection_news_typed_declaration_name_xj2ri3whnt"); END IF;
  IF NOT "__fresh1" AND "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_xj2ri3whnt") > 0 THEN PERFORM "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("__selection_news_typed_declaration_name_xj2ri3whnt"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_typed_declaration_name_j5thkav7bq"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r7@r6 qti.__test_member_pk_wet4lmmyby) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) JOIN_ORDER(r6@r5 r8@r5) NESTED_LOOP_PLAIN(r8@r5) INDEX_ONLY_SCAN(r11@r10 qti_traits.__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1)'
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_ub2ta2fhfi" ("document", "item_package", "package", "path", "start", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c5", "r1"."c6" FROM (SELECT "r5"."c46", "r5"."c47", "r5"."c48", "r5"."c49", "r5"."c50", "r5"."c51" FROM (SELECT DISTINCT "r3"."c10", "r3"."c11", "r3"."c12" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c10", "c11", "c12")) AS "r2"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r6"."c25", "r6"."c26", "r2"."c13", "r2"."c14", "r2"."c15", "r8"."c33" FROM (SELECT "r7"."document", "r7"."item_package" FROM "qti"."test_member" AS "r7" WHERE "r7"."package" = "r2"."c13" AND "r7"."path" = "r2"."c14" AND "r7"."start" = "r2"."c15" OFFSET 0) AS "r6"("c25", "c26") CROSS JOIN (SELECT "r9"."trait" FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c13" AND "r9"."path" = "r2"."c14" AND "r9"."start" = "r2"."c15" OFFSET 0) AS "r8"("c33") OFFSET 0) AS "r5"("c46", "c47", "c48", "c49", "c50", "c51") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r11"."package" FROM "qti_traits"."__stored_ub2ta2fhfi" AS "r11" WHERE "r11"."package" = "r5"."c48" AND "r11"."path" = "r5"."c49" AND "r11"."start" = "r5"."c50" AND "r11"."trait" = "r5"."c51" LIMIT 1) AS "r10"("c1")) OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_ref_trait_item_7462zuir4n"("__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r5@r4 qti_traits.__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o) INDEX_SCAN(r12@r11 qti.__test_member_pk_wet4lmmyby) INDEX_ONLY_SCAN(r14@r13 qti.__item_ref_trait_pk_cxyxdyjh2o) JOIN_ORDER(r11@r10 r13@r10) NESTED_LOOP_PLAIN(r13@r10) JOIN_ORDER(r7@r6 r10@r6) NESTED_LOOP_PLAIN(r10@r6) JOIN_ORDER(r2@r1 r4@r1) NESTED_LOOP_PLAIN(r4@r1) JOIN_ORDER(r1 r15) NESTED_LOOP_PLAIN(r15) TID_SCAN(r15) INDEX_SCAN(r22@r21 qti.__test_member_pk_wet4lmmyby) INDEX_ONLY_SCAN(r24@r23 qti.__item_ref_trait_pk_cxyxdyjh2o) JOIN_ORDER(r21@r20 r23@r20) NESTED_LOOP_PLAIN(r23@r20) INDEX_ONLY_SCAN(r26@r25 qti_traits.__item_ref_trait_item_key_package_path_start_trait_psxpfbvp4o) JOIN_ORDER(r17@r16 r20@r16) NESTED_LOOP_PLAIN(r20@r16)'
AS $$
BEGIN
  DELETE FROM "qti_traits"."__stored_ub2ta2fhfi" AS "r15" USING (SELECT DISTINCT "r4"."ctid" FROM (SELECT DISTINCT "r3"."c1", "r3"."c2", "r3"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r3"("c1", "c2", "c3", "c4")) AS "r2"("c7", "c8", "c9") CROSS JOIN LATERAL (SELECT "r5"."ctid", "r5"."document", "r5"."item_package", "r5"."package", "r5"."path", "r5"."start", "r5"."trait" FROM "qti_traits"."__stored_ub2ta2fhfi" AS "r5" WHERE "r5"."package" = "r2"."c7" AND "r5"."path" = "r2"."c8" AND "r5"."start" = "r2"."c9" OFFSET 0) AS "r4"("ctid", "document", "item_package", "package", "path", "start", "trait") WHERE NOT EXISTS (SELECT FROM (SELECT FROM (SELECT DISTINCT "r8"."c10", "r8"."c11", "r8"."c12" FROM (SELECT "r9"."c1", "r9"."c2", "r9"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r9"("c1", "c2", "c3", "c4") OFFSET 0) AS "r8"("c10", "c11", "c12")) AS "r7"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r11"."c25" FROM (SELECT "r12"."document" FROM "qti"."test_member" AS "r12" WHERE "r12"."package" = "r7"."c13" AND "r12"."path" = "r7"."c14" AND "r12"."start" = "r7"."c15" AND "r4"."document" = "r12"."document" AND "r4"."item_package" = "r12"."item_package" OFFSET 0) AS "r11"("c25") CROSS JOIN (SELECT "r14"."trait" FROM "qti"."item_ref_trait" AS "r14" WHERE "r14"."package" = "r7"."c13" AND "r14"."path" = "r7"."c14" AND "r14"."start" = "r7"."c15" AND "r4"."trait" = "r14"."trait" OFFSET 0) AS "r13"("c33") WHERE "r4"."package" = "r7"."c13" AND "r4"."path" = "r7"."c14" AND "r4"."start" = "r7"."c15" OFFSET 0) AS "r10"("c46") OFFSET 0) AS "r6")) AS "r1"("c1") WHERE "r15"."ctid" = "r1"."c1" ;
  INSERT INTO "qti_traits"."__stored_ub2ta2fhfi" ("document", "item_package", "package", "path", "start", "trait") SELECT "r16"."c1", "r16"."c2", "r16"."c3", "r16"."c4", "r16"."c5", "r16"."c6" FROM (SELECT "r20"."c46", "r20"."c47", "r20"."c48", "r20"."c49", "r20"."c50", "r20"."c51" FROM (SELECT DISTINCT "r18"."c10", "r18"."c11", "r18"."c12" FROM (SELECT "r19"."c1", "r19"."c2", "r19"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r19"("c1", "c2", "c3", "c4") OFFSET 0) AS "r18"("c10", "c11", "c12")) AS "r17"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r21"."c25", "r21"."c26", "r17"."c13", "r17"."c14", "r17"."c15", "r23"."c33" FROM (SELECT "r22"."document", "r22"."item_package" FROM "qti"."test_member" AS "r22" WHERE "r22"."package" = "r17"."c13" AND "r22"."path" = "r17"."c14" AND "r22"."start" = "r17"."c15" OFFSET 0) AS "r21"("c25", "c26") CROSS JOIN (SELECT "r24"."trait" FROM "qti"."item_ref_trait" AS "r24" WHERE "r24"."package" = "r17"."c13" AND "r24"."path" = "r17"."c14" AND "r24"."start" = "r17"."c15" OFFSET 0) AS "r23"("c33") OFFSET 0) AS "r20"("c46", "c47", "c48", "c49", "c50", "c51") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r26"."package" FROM "qti_traits"."__stored_ub2ta2fhfi" AS "r26" WHERE "r26"."package" = "r20"."c48" AND "r26"."path" = "r20"."c49" AND "r26"."start" = "r20"."c50" AND "r26"."trait" = "r20"."c51" LIMIT 1) AS "r25"("c1")) OFFSET 0) AS "r16"("c1", "c2", "c3", "c4", "c5", "c6") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_ref_trait_item_7462zuir4n"("qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_b5556yh3r2"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__prefix" "pg_catalog"."text";
  "__run" "pg_catalog"."uuid";
  "__fresh1" boolean;
  "__keys1_1" "pg_catalog"."bytea"[];
  "__took1_1" "pg_catalog"."bytea"[];
BEGIN
  IF 163458545602022::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_6fm37rkqqr"() AS "r1"("c1") INTO "__delta_news_item_ref_trait_eljrgrnr2l"; ELSE "__delta_news_item_ref_trait_eljrgrnr2l" := '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]; END IF;
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "__run" := "pg_catalog"."current_setting"("__prefix" || '_run'::"pg_catalog"."text", true)::"pg_catalog"."uuid";
  "__keys1_1" := '{}'::"pg_catalog"."bytea"[];
  SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r3"("c1", "c2", "c3", "c4", "c5") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  "__fresh1" := "pg_catalog"."pg_trigger_depth"() < 2 AND "qti"."__package_founding_fresh_ud6wf2fpfv"("__keys1_1", "__run");
  IF "__fresh1" AND "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN PERFORM "qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("__delta_news_item_ref_trait_eljrgrnr2l"); END IF;
  IF NOT "__fresh1" AND "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN PERFORM "qti"."__upkeep_item_ref_trait_item_7462zuir4n"("__delta_news_item_ref_trait_eljrgrnr2l"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_b5556yh3r2"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_trait_xoz2l4gy5k"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "__selection_news_document_kl5x7jx5yr" "qti"."__delta_news_document_grfc5wfno2"[], "__selection_news_interaction_ixprmnpeds" "qti"."__delta_news_interaction_45utnirmww"[], "__selection_news_item_mode_qmx3eqvnut" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_mrif3heytg" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_4kth6ixr7v" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_ulaairptn4" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_typed_declaration_name_3lfs4e2c3i" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r19@r18 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r16@r15 r17@r15) NESTED_LOOP_PLAIN(r17@r15) INDEX_SCAN(r24@r23 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r21@r20 r22@r20) NESTED_LOOP_PLAIN(r22@r20) INDEX_SCAN(r29@r28 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r26@r25 r27@r25) NESTED_LOOP_PLAIN(r27@r25) INDEX_SCAN(r34@r33 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r31@r30 r32@r30) NESTED_LOOP_PLAIN(r32@r30) INDEX_ONLY_SCAN(r39@r38 qti.__interaction_ix_package_path_kind_tqw32oupgu) JOIN_ORDER(r36@r35 r37@r35) NESTED_LOOP_PLAIN(r37@r35) INDEX_ONLY_SCAN(r44@r43 qti.__typed_declaration_name_ix_package_path_base_type_raayld66ck) JOIN_ORDER(r41@r40 r42@r40) NESTED_LOOP_PLAIN(r42@r40) INDEX_ONLY_SCAN(r51@r50 qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) INDEX_SCAN(r49@r48 qti.__document_pk_4kx3ps5ktb) JOIN_ORDER(r46@r45 r47@r45) NESTED_LOOP_PLAIN(r47@r45) INDEX_ONLY_SCAN(r53@r52 qti_traits.__item_trait_key_package_path_trait_lts573lzni)'
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_b7lpi43anj" ("package", "path", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3" FROM (WITH "r2"("c90", "c91") AS MATERIALIZED ((SELECT "r4"."c5" AS "c90", "r4"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r5"."c5" AS "c90", "r5"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c5" AS "c90", "r6"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r7"."c5" AS "c90", "r7"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r8"."c3" AS "c90", "r8"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r9"."c5" AS "c90", "r9"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r10"."c4" AS "c90", "r10"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r10"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r11"."c1" AS "c90", "r11"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r11"("c1", "c2") UNION SELECT "r12"."c1" AS "c90", "r12"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r12"("c1", "c2"))), "r3"("c94", "c95") AS MATERIALIZED (SELECT "r13"."c90", "r13"."c91" FROM "r2" AS "r13" OFFSET 0) SELECT "r14"."c275", "r14"."c276", "r14"."c277" FROM ((SELECT "r15"."c275", "r15"."c276", "r15"."c277" FROM (SELECT "r17"."c109", "r17"."c110"::"pg_catalog"."text", "r17"."c111" FROM "r3" AS "r16" CROSS JOIN LATERAL (SELECT "r18"."c106", "r18"."c107", "r18"."c108" FROM (SELECT "r16"."c94", "r16"."c95", 0::smallint FROM "qti"."item_mode" AS "r19" WHERE "r19"."adaptive" = true AND "r19"."package" = "r16"."c94" AND "r19"."path" = "r16"."c95" LIMIT 1::bigint) AS "r18"("c106", "c107", "c108") OFFSET 0) AS "r17"("c109", "c110", "c111") OFFSET 0) AS "r15"("c275", "c276", "c277") UNION ALL SELECT "r20"."c275", "r20"."c276", "r20"."c277" FROM (SELECT "r22"."c133", "r22"."c134"::"pg_catalog"."text", "r22"."c135" FROM "r3" AS "r21" CROSS JOIN LATERAL (SELECT "r23"."c130", "r23"."c131", "r23"."c132" FROM (SELECT "r21"."c94", "r21"."c95", 4::smallint FROM "qti"."item_mode" AS "r24" WHERE "r24"."has_template_processing" = true AND "r24"."package" = "r21"."c94" AND "r24"."path" = "r21"."c95" LIMIT 1::bigint) AS "r23"("c130", "c131", "c132") OFFSET 0) AS "r22"("c133", "c134", "c135") OFFSET 0) AS "r20"("c275", "c276", "c277") UNION ALL SELECT "r25"."c275", "r25"."c276", "r25"."c277" FROM (SELECT "r27"."c157", "r27"."c158"::"pg_catalog"."text", "r27"."c159" FROM "r3" AS "r26" CROSS JOIN LATERAL (SELECT "r28"."c154", "r28"."c155", "r28"."c156" FROM (SELECT "r26"."c94", "r26"."c95", 3::smallint FROM "qti"."item_mode" AS "r29" WHERE "r29"."has_partial_credit" = true AND "r29"."package" = "r26"."c94" AND "r29"."path" = "r26"."c95" LIMIT 1::bigint) AS "r28"("c154", "c155", "c156") OFFSET 0) AS "r27"("c157", "c158", "c159") OFFSET 0) AS "r25"("c275", "c276", "c277") UNION ALL SELECT "r30"."c275", "r30"."c276", "r30"."c277" FROM (SELECT "r32"."c181", "r32"."c182"::"pg_catalog"."text", "r32"."c183" FROM "r3" AS "r31" CROSS JOIN LATERAL (SELECT "r33"."c178", "r33"."c179", "r33"."c180" FROM (SELECT "r31"."c94", "r31"."c95", 1::smallint FROM "qti"."item_mode" AS "r34" WHERE "r34"."has_autoplay" = true AND "r34"."package" = "r31"."c94" AND "r34"."path" = "r31"."c95" LIMIT 1::bigint) AS "r33"("c178", "c179", "c180") OFFSET 0) AS "r32"("c181", "c182", "c183") OFFSET 0) AS "r30"("c275", "c276", "c277") UNION ALL SELECT "r35"."c275", "r35"."c276", "r35"."c277" FROM (SELECT "r37"."c206", "r37"."c207"::"pg_catalog"."text", "r37"."c208" FROM "r3" AS "r36" CROSS JOIN LATERAL (SELECT "r38"."c203", "r38"."c204", "r38"."c205" FROM (SELECT "r36"."c94", "r36"."c95", 6::smallint FROM "qti"."interaction" AS "r39" WHERE "r39"."kind" = 21::smallint AND "r39"."package" = "r36"."c94" AND "r39"."path" = "r36"."c95" LIMIT 1::bigint) AS "r38"("c203", "c204", "c205") OFFSET 0) AS "r37"("c206", "c207", "c208") OFFSET 0) AS "r35"("c275", "c276", "c277") UNION ALL SELECT "r40"."c275", "r40"."c276", "r40"."c277" FROM (SELECT "r42"."c231", "r42"."c232"::"pg_catalog"."text", "r42"."c233" FROM "r3" AS "r41" CROSS JOIN LATERAL (SELECT "r43"."c228", "r43"."c229", "r43"."c230" FROM (SELECT "r41"."c94", "r41"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r44" WHERE "r44"."base_type" = 10::smallint AND "r44"."package" = "r41"."c94" AND "r44"."path" = "r41"."c95" LIMIT 1::bigint) AS "r43"("c228", "c229", "c230") OFFSET 0) AS "r42"("c231", "c232", "c233") OFFSET 0) AS "r40"("c275", "c276", "c277") UNION ALL SELECT "r45"."c275", "r45"."c276", "r45"."c277" FROM (SELECT "r47"."c264", "r47"."c265"::"pg_catalog"."text", "r47"."c266" FROM "r3" AS "r46" CROSS JOIN LATERAL (SELECT "r48"."c261", "r48"."c262", "r48"."c263" FROM (SELECT "r46"."c94", "r46"."c95", 5::smallint FROM "qti"."document" AS "r49" WHERE "r49"."package" = "r46"."c94" AND "r49"."path" = "r46"."c95" AND "r49"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r51"."package" FROM "qti"."__stored_ysotk5jeif" AS "r51" WHERE "r51"."package" = "r46"."c94" AND "r51"."path" = "r46"."c95" OFFSET 0) AS "r50"("c256")) LIMIT 1::bigint) AS "r48"("c261", "c262", "c263") OFFSET 0) AS "r47"("c264", "c265", "c266") OFFSET 0) AS "r45"("c275", "c276", "c277"))) AS "r14"("c275", "c276", "c277")) AS "r1"("c1", "c2", "c3") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r53"."package" FROM "qti_traits"."__stored_b7lpi43anj" AS "r53" WHERE "r53"."package" = "r1"."c1" AND "r53"."path" = "r1"."c2" AND "r53"."trait" = "r1"."c3" LIMIT 1) AS "r52"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_trait_xoz2l4gy5k"("qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_trait_pir3yvlgkk"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "__selection_news_document_kl5x7jx5yr" "qti"."__delta_news_document_grfc5wfno2"[], "__selection_news_interaction_ixprmnpeds" "qti"."__delta_news_interaction_45utnirmww"[], "__selection_news_item_mode_qmx3eqvnut" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_mrif3heytg" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_4kth6ixr7v" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_ulaairptn4" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_typed_declaration_name_3lfs4e2c3i" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r13@r12 qti_traits.__item_trait_key_package_path_trait_lts573lzni) INDEX_SCAN(r32@r31 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r29@r28 r30@r28) NESTED_LOOP_PLAIN(r30@r28) INDEX_SCAN(r37@r36 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r34@r33 r35@r33) NESTED_LOOP_PLAIN(r35@r33) INDEX_SCAN(r42@r41 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r39@r38 r40@r38) NESTED_LOOP_PLAIN(r40@r38) INDEX_SCAN(r47@r46 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r44@r43 r45@r43) NESTED_LOOP_PLAIN(r45@r43) INDEX_ONLY_SCAN(r52@r51 qti.__interaction_ix_package_path_kind_tqw32oupgu) JOIN_ORDER(r49@r48 r50@r48) NESTED_LOOP_PLAIN(r50@r48) INDEX_ONLY_SCAN(r57@r56 qti.__typed_declaration_name_ix_package_path_base_type_raayld66ck) JOIN_ORDER(r54@r53 r55@r53) NESTED_LOOP_PLAIN(r55@r53) INDEX_ONLY_SCAN(r64@r63 qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) INDEX_SCAN(r62@r61 qti.__document_pk_4kx3ps5ktb) JOIN_ORDER(r59@r58 r60@r58) NESTED_LOOP_PLAIN(r60@r58) JOIN_ORDER(r2@r1 r12@r1 r14@r1) NESTED_LOOP_PLAIN(r12@r1) HASH_JOIN(r14@r1) JOIN_ORDER(r1 r65) NESTED_LOOP_PLAIN(r65) TID_SCAN(r65) INDEX_SCAN(r84@r83 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r81@r80 r82@r80) NESTED_LOOP_PLAIN(r82@r80) INDEX_SCAN(r89@r88 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r86@r85 r87@r85) NESTED_LOOP_PLAIN(r87@r85) INDEX_SCAN(r94@r93 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r91@r90 r92@r90) NESTED_LOOP_PLAIN(r92@r90) INDEX_SCAN(r99@r98 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r96@r95 r97@r95) NESTED_LOOP_PLAIN(r97@r95) INDEX_ONLY_SCAN(r104@r103 qti.__interaction_ix_package_path_kind_tqw32oupgu) JOIN_ORDER(r101@r100 r102@r100) NESTED_LOOP_PLAIN(r102@r100) INDEX_ONLY_SCAN(r109@r108 qti.__typed_declaration_name_ix_package_path_base_type_raayld66ck) JOIN_ORDER(r106@r105 r107@r105) NESTED_LOOP_PLAIN(r107@r105) INDEX_ONLY_SCAN(r116@r115 qti.__canonical_57_db_38239_a_2_b_70_f_0_key_package_ix4mocomk4) INDEX_SCAN(r114@r113 qti.__document_pk_4kx3ps5ktb) JOIN_ORDER(r111@r110 r112@r110) NESTED_LOOP_PLAIN(r112@r110) INDEX_ONLY_SCAN(r118@r117 qti_traits.__item_trait_key_package_path_trait_lts573lzni)'
AS $$
BEGIN
  DELETE FROM "qti_traits"."__stored_b7lpi43anj" AS "r65" USING (SELECT DISTINCT "r12"."ctid" FROM ((SELECT "r3"."c5" AS "c90", "r3"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r4"."c5" AS "c90", "r4"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r5"."c5" AS "c90", "r5"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c5" AS "c90", "r6"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r7"."c3" AS "c90", "r7"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r8"."c5" AS "c90", "r8"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r9"."c4" AS "c90", "r9"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r10"."c1" AS "c90", "r10"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r10"("c1", "c2") UNION SELECT "r11"."c1" AS "c90", "r11"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r11"("c1", "c2"))) AS "r2"("c90", "c91") CROSS JOIN LATERAL (SELECT "r13"."ctid", "r13"."package", "r13"."path", "r13"."trait" FROM "qti_traits"."__stored_b7lpi43anj" AS "r13" WHERE "r13"."package" = "r2"."c90" AND "r13"."path" = "r2"."c91" OFFSET 0) AS "r12"("ctid", "package", "path", "trait") WHERE NOT EXISTS (SELECT FROM (WITH "r15"("c90", "c91") AS MATERIALIZED ((SELECT "r17"."c5" AS "c90", "r17"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r17"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r18"."c5" AS "c90", "r18"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r18"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r19"."c5" AS "c90", "r19"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r19"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r20"."c5" AS "c90", "r20"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r20"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r21"."c3" AS "c90", "r21"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r21"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r22"."c5" AS "c90", "r22"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r22"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r23"."c4" AS "c90", "r23"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r23"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r24"."c1" AS "c90", "r24"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r24"("c1", "c2") UNION SELECT "r25"."c1" AS "c90", "r25"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r25"("c1", "c2"))), "r16"("c94", "c95") AS MATERIALIZED (SELECT "r26"."c90", "r26"."c91" FROM "r15" AS "r26" OFFSET 0) SELECT "r27"."c275", "r27"."c276", "r27"."c277" FROM ((SELECT "r28"."c275", "r28"."c276", "r28"."c277" FROM (SELECT "r30"."c109", "r30"."c110"::"pg_catalog"."text", "r30"."c111" FROM "r16" AS "r29" CROSS JOIN LATERAL (SELECT "r31"."c106", "r31"."c107", "r31"."c108" FROM (SELECT "r29"."c94", "r29"."c95", 0::smallint FROM "qti"."item_mode" AS "r32" WHERE "r32"."adaptive" = true AND "r32"."package" = "r29"."c94" AND "r32"."path" = "r29"."c95" LIMIT 1::bigint) AS "r31"("c106", "c107", "c108") OFFSET 0) AS "r30"("c109", "c110", "c111") OFFSET 0) AS "r28"("c275", "c276", "c277") UNION ALL SELECT "r33"."c275", "r33"."c276", "r33"."c277" FROM (SELECT "r35"."c133", "r35"."c134"::"pg_catalog"."text", "r35"."c135" FROM "r16" AS "r34" CROSS JOIN LATERAL (SELECT "r36"."c130", "r36"."c131", "r36"."c132" FROM (SELECT "r34"."c94", "r34"."c95", 4::smallint FROM "qti"."item_mode" AS "r37" WHERE "r37"."has_template_processing" = true AND "r37"."package" = "r34"."c94" AND "r37"."path" = "r34"."c95" LIMIT 1::bigint) AS "r36"("c130", "c131", "c132") OFFSET 0) AS "r35"("c133", "c134", "c135") OFFSET 0) AS "r33"("c275", "c276", "c277") UNION ALL SELECT "r38"."c275", "r38"."c276", "r38"."c277" FROM (SELECT "r40"."c157", "r40"."c158"::"pg_catalog"."text", "r40"."c159" FROM "r16" AS "r39" CROSS JOIN LATERAL (SELECT "r41"."c154", "r41"."c155", "r41"."c156" FROM (SELECT "r39"."c94", "r39"."c95", 3::smallint FROM "qti"."item_mode" AS "r42" WHERE "r42"."has_partial_credit" = true AND "r42"."package" = "r39"."c94" AND "r42"."path" = "r39"."c95" LIMIT 1::bigint) AS "r41"("c154", "c155", "c156") OFFSET 0) AS "r40"("c157", "c158", "c159") OFFSET 0) AS "r38"("c275", "c276", "c277") UNION ALL SELECT "r43"."c275", "r43"."c276", "r43"."c277" FROM (SELECT "r45"."c181", "r45"."c182"::"pg_catalog"."text", "r45"."c183" FROM "r16" AS "r44" CROSS JOIN LATERAL (SELECT "r46"."c178", "r46"."c179", "r46"."c180" FROM (SELECT "r44"."c94", "r44"."c95", 1::smallint FROM "qti"."item_mode" AS "r47" WHERE "r47"."has_autoplay" = true AND "r47"."package" = "r44"."c94" AND "r47"."path" = "r44"."c95" LIMIT 1::bigint) AS "r46"("c178", "c179", "c180") OFFSET 0) AS "r45"("c181", "c182", "c183") OFFSET 0) AS "r43"("c275", "c276", "c277") UNION ALL SELECT "r48"."c275", "r48"."c276", "r48"."c277" FROM (SELECT "r50"."c206", "r50"."c207"::"pg_catalog"."text", "r50"."c208" FROM "r16" AS "r49" CROSS JOIN LATERAL (SELECT "r51"."c203", "r51"."c204", "r51"."c205" FROM (SELECT "r49"."c94", "r49"."c95", 6::smallint FROM "qti"."interaction" AS "r52" WHERE "r52"."kind" = 21::smallint AND "r52"."package" = "r49"."c94" AND "r52"."path" = "r49"."c95" LIMIT 1::bigint) AS "r51"("c203", "c204", "c205") OFFSET 0) AS "r50"("c206", "c207", "c208") OFFSET 0) AS "r48"("c275", "c276", "c277") UNION ALL SELECT "r53"."c275", "r53"."c276", "r53"."c277" FROM (SELECT "r55"."c231", "r55"."c232"::"pg_catalog"."text", "r55"."c233" FROM "r16" AS "r54" CROSS JOIN LATERAL (SELECT "r56"."c228", "r56"."c229", "r56"."c230" FROM (SELECT "r54"."c94", "r54"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r57" WHERE "r57"."base_type" = 10::smallint AND "r57"."package" = "r54"."c94" AND "r57"."path" = "r54"."c95" LIMIT 1::bigint) AS "r56"("c228", "c229", "c230") OFFSET 0) AS "r55"("c231", "c232", "c233") OFFSET 0) AS "r53"("c275", "c276", "c277") UNION ALL SELECT "r58"."c275", "r58"."c276", "r58"."c277" FROM (SELECT "r60"."c264", "r60"."c265"::"pg_catalog"."text", "r60"."c266" FROM "r16" AS "r59" CROSS JOIN LATERAL (SELECT "r61"."c261", "r61"."c262", "r61"."c263" FROM (SELECT "r59"."c94", "r59"."c95", 5::smallint FROM "qti"."document" AS "r62" WHERE "r62"."package" = "r59"."c94" AND "r62"."path" = "r59"."c95" AND "r62"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r64"."package" FROM "qti"."__stored_ysotk5jeif" AS "r64" WHERE "r64"."package" = "r59"."c94" AND "r64"."path" = "r59"."c95" OFFSET 0) AS "r63"("c256")) LIMIT 1::bigint) AS "r61"("c261", "c262", "c263") OFFSET 0) AS "r60"("c264", "c265", "c266") OFFSET 0) AS "r58"("c275", "c276", "c277"))) AS "r27"("c275", "c276", "c277")) AS "r14"("c1", "c2", "c3") WHERE "r12"."package" = "r14"."c1" AND "r12"."path" = "r14"."c2" AND "r12"."trait" = "r14"."c3")) AS "r1"("c1") WHERE "r65"."ctid" = "r1"."c1" ;
  INSERT INTO "qti_traits"."__stored_b7lpi43anj" ("package", "path", "trait") SELECT "r66"."c1", "r66"."c2", "r66"."c3" FROM (WITH "r67"("c90", "c91") AS MATERIALIZED ((SELECT "r69"."c5" AS "c90", "r69"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r69"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r70"."c5" AS "c90", "r70"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r70"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r71"."c5" AS "c90", "r71"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r71"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r72"."c5" AS "c90", "r72"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r72"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r73"."c3" AS "c90", "r73"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r73"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r74"."c5" AS "c90", "r74"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r74"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r75"."c4" AS "c90", "r75"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r75"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r76"."c1" AS "c90", "r76"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r76"("c1", "c2") UNION SELECT "r77"."c1" AS "c90", "r77"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r77"("c1", "c2"))), "r68"("c94", "c95") AS MATERIALIZED (SELECT "r78"."c90", "r78"."c91" FROM "r67" AS "r78" OFFSET 0) SELECT "r79"."c275", "r79"."c276", "r79"."c277" FROM ((SELECT "r80"."c275", "r80"."c276", "r80"."c277" FROM (SELECT "r82"."c109", "r82"."c110"::"pg_catalog"."text", "r82"."c111" FROM "r68" AS "r81" CROSS JOIN LATERAL (SELECT "r83"."c106", "r83"."c107", "r83"."c108" FROM (SELECT "r81"."c94", "r81"."c95", 0::smallint FROM "qti"."item_mode" AS "r84" WHERE "r84"."adaptive" = true AND "r84"."package" = "r81"."c94" AND "r84"."path" = "r81"."c95" LIMIT 1::bigint) AS "r83"("c106", "c107", "c108") OFFSET 0) AS "r82"("c109", "c110", "c111") OFFSET 0) AS "r80"("c275", "c276", "c277") UNION ALL SELECT "r85"."c275", "r85"."c276", "r85"."c277" FROM (SELECT "r87"."c133", "r87"."c134"::"pg_catalog"."text", "r87"."c135" FROM "r68" AS "r86" CROSS JOIN LATERAL (SELECT "r88"."c130", "r88"."c131", "r88"."c132" FROM (SELECT "r86"."c94", "r86"."c95", 4::smallint FROM "qti"."item_mode" AS "r89" WHERE "r89"."has_template_processing" = true AND "r89"."package" = "r86"."c94" AND "r89"."path" = "r86"."c95" LIMIT 1::bigint) AS "r88"("c130", "c131", "c132") OFFSET 0) AS "r87"("c133", "c134", "c135") OFFSET 0) AS "r85"("c275", "c276", "c277") UNION ALL SELECT "r90"."c275", "r90"."c276", "r90"."c277" FROM (SELECT "r92"."c157", "r92"."c158"::"pg_catalog"."text", "r92"."c159" FROM "r68" AS "r91" CROSS JOIN LATERAL (SELECT "r93"."c154", "r93"."c155", "r93"."c156" FROM (SELECT "r91"."c94", "r91"."c95", 3::smallint FROM "qti"."item_mode" AS "r94" WHERE "r94"."has_partial_credit" = true AND "r94"."package" = "r91"."c94" AND "r94"."path" = "r91"."c95" LIMIT 1::bigint) AS "r93"("c154", "c155", "c156") OFFSET 0) AS "r92"("c157", "c158", "c159") OFFSET 0) AS "r90"("c275", "c276", "c277") UNION ALL SELECT "r95"."c275", "r95"."c276", "r95"."c277" FROM (SELECT "r97"."c181", "r97"."c182"::"pg_catalog"."text", "r97"."c183" FROM "r68" AS "r96" CROSS JOIN LATERAL (SELECT "r98"."c178", "r98"."c179", "r98"."c180" FROM (SELECT "r96"."c94", "r96"."c95", 1::smallint FROM "qti"."item_mode" AS "r99" WHERE "r99"."has_autoplay" = true AND "r99"."package" = "r96"."c94" AND "r99"."path" = "r96"."c95" LIMIT 1::bigint) AS "r98"("c178", "c179", "c180") OFFSET 0) AS "r97"("c181", "c182", "c183") OFFSET 0) AS "r95"("c275", "c276", "c277") UNION ALL SELECT "r100"."c275", "r100"."c276", "r100"."c277" FROM (SELECT "r102"."c206", "r102"."c207"::"pg_catalog"."text", "r102"."c208" FROM "r68" AS "r101" CROSS JOIN LATERAL (SELECT "r103"."c203", "r103"."c204", "r103"."c205" FROM (SELECT "r101"."c94", "r101"."c95", 6::smallint FROM "qti"."interaction" AS "r104" WHERE "r104"."kind" = 21::smallint AND "r104"."package" = "r101"."c94" AND "r104"."path" = "r101"."c95" LIMIT 1::bigint) AS "r103"("c203", "c204", "c205") OFFSET 0) AS "r102"("c206", "c207", "c208") OFFSET 0) AS "r100"("c275", "c276", "c277") UNION ALL SELECT "r105"."c275", "r105"."c276", "r105"."c277" FROM (SELECT "r107"."c231", "r107"."c232"::"pg_catalog"."text", "r107"."c233" FROM "r68" AS "r106" CROSS JOIN LATERAL (SELECT "r108"."c228", "r108"."c229", "r108"."c230" FROM (SELECT "r106"."c94", "r106"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r109" WHERE "r109"."base_type" = 10::smallint AND "r109"."package" = "r106"."c94" AND "r109"."path" = "r106"."c95" LIMIT 1::bigint) AS "r108"("c228", "c229", "c230") OFFSET 0) AS "r107"("c231", "c232", "c233") OFFSET 0) AS "r105"("c275", "c276", "c277") UNION ALL SELECT "r110"."c275", "r110"."c276", "r110"."c277" FROM (SELECT "r112"."c264", "r112"."c265"::"pg_catalog"."text", "r112"."c266" FROM "r68" AS "r111" CROSS JOIN LATERAL (SELECT "r113"."c261", "r113"."c262", "r113"."c263" FROM (SELECT "r111"."c94", "r111"."c95", 5::smallint FROM "qti"."document" AS "r114" WHERE "r114"."package" = "r111"."c94" AND "r114"."path" = "r111"."c95" AND "r114"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r116"."package" FROM "qti"."__stored_ysotk5jeif" AS "r116" WHERE "r116"."package" = "r111"."c94" AND "r116"."path" = "r111"."c95" OFFSET 0) AS "r115"("c256")) LIMIT 1::bigint) AS "r113"("c261", "c262", "c263") OFFSET 0) AS "r112"("c264", "c265", "c266") OFFSET 0) AS "r110"("c275", "c276", "c277"))) AS "r79"("c275", "c276", "c277")) AS "r66"("c1", "c2", "c3") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r118"."package" FROM "qti_traits"."__stored_b7lpi43anj" AS "r118" WHERE "r118"."package" = "r66"."c1" AND "r118"."path" = "r66"."c2" AND "r118"."trait" = "r66"."c3" LIMIT 1) AS "r117"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_trait_pir3yvlgkk"("qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[];
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__selection_news_document_kl5x7jx5yr" "qti"."__delta_news_document_grfc5wfno2"[];
  "__selection_news_interaction_ixprmnpeds" "qti"."__delta_news_interaction_45utnirmww"[];
  "__selection_news_item_mode_qmx3eqvnut" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__selection_news_item_mode_mrif3heytg" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__selection_news_item_mode_4kth6ixr7v" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__selection_news_item_mode_ulaairptn4" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__selection_news_typed_declaration_name_3lfs4e2c3i" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__run" "pg_catalog"."uuid";
  "__fresh1" boolean;
  "__keys1_1" "pg_catalog"."bytea"[];
  "__took1_1" "pg_catalog"."bytea"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "__delta_news_document_grfc5wfno2" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_grfc5wfno2"[];
  "__delta_news_typed_declaration_name_onpuo25nis" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  IF 1054476704279722::bigint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "qti"."__judge_net_interaction_hrn76l5vrd"() AS "r2"("c1") INTO "__delta_news_interaction_45utnirmww"; ELSE "__delta_news_interaction_45utnirmww" := '{}'::"qti"."__delta_news_interaction_45utnirmww"[]; END IF;
  IF 730753238066291::bigint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "qti"."__judge_net_item_mode_wmrdnnyoo6"() AS "r3"("c1") INTO "__delta_news_item_mode_ccnoizxnwp"; ELSE "__delta_news_item_mode_ccnoizxnwp" := '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]; END IF;
  IF 576862997050417::bigint = ANY ("__tags") THEN SELECT "r4"."c1", "r4"."c2" FROM "qti"."__judge_net_canonical_57_db_38239_a_2_b_70_f_0_z55dgzwwaf"() AS "r4"("c1", "c2") INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks", "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"; ELSE "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" := '{}'::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]; "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" := '{}'::"qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."package", "r5"."path", "r5"."root", "r5"."__count")::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r5" WHERE "r5"."root" = 0::smallint INTO "__selection_news_document_kl5x7jx5yr";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."declaration_kind", "r6"."kind", "r6"."package", "r6"."path", "r6"."response_identifier", "r6"."start", "r6"."__count")::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r6" WHERE "r6"."kind" = 21::smallint INTO "__selection_news_interaction_ixprmnpeds";
  SELECT COALESCE("pg_catalog"."array_agg"(("r7"."adaptive", "r7"."has_autoplay", "r7"."has_partial_credit", "r7"."has_template_processing", "r7"."package", "r7"."path", "r7"."root", "r7"."time_dependent", "r7"."__count")::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r7" WHERE "r7"."adaptive" = true INTO "__selection_news_item_mode_qmx3eqvnut";
  SELECT COALESCE("pg_catalog"."array_agg"(("r8"."adaptive", "r8"."has_autoplay", "r8"."has_partial_credit", "r8"."has_template_processing", "r8"."package", "r8"."path", "r8"."root", "r8"."time_dependent", "r8"."__count")::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r8" WHERE "r8"."has_autoplay" = true INTO "__selection_news_item_mode_mrif3heytg";
  SELECT COALESCE("pg_catalog"."array_agg"(("r9"."adaptive", "r9"."has_autoplay", "r9"."has_partial_credit", "r9"."has_template_processing", "r9"."package", "r9"."path", "r9"."root", "r9"."time_dependent", "r9"."__count")::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r9" WHERE "r9"."has_partial_credit" = true INTO "__selection_news_item_mode_4kth6ixr7v";
  SELECT COALESCE("pg_catalog"."array_agg"(("r10"."adaptive", "r10"."has_autoplay", "r10"."has_partial_credit", "r10"."has_template_processing", "r10"."package", "r10"."path", "r10"."root", "r10"."time_dependent", "r10"."__count")::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r10" WHERE "r10"."has_template_processing" = true INTO "__selection_news_item_mode_ulaairptn4";
  SELECT COALESCE("pg_catalog"."array_agg"(("r11"."base_type", "r11"."cardinality", "r11"."declaration_kind", "r11"."identifier", "r11"."package", "r11"."path", "r11"."start", "r11"."__count")::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r11" WHERE "r11"."base_type" = 10::smallint INTO "__selection_news_typed_declaration_name_3lfs4e2c3i";
  "__run" := "pg_catalog"."current_setting"("__prefix" || '_run'::"pg_catalog"."text", true)::"pg_catalog"."uuid";
  "__keys1_1" := '{}'::"pg_catalog"."bytea"[];
  SELECT COALESCE("pg_catalog"."array_agg"("r12"."c1"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") AS "r12"("c1", "c2", "c3") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r13"."c1"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") AS "r13"("c1", "c2") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r14"."c4"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r14"("c1", "c2", "c3", "c4", "c5", "c6", "c7") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r15"."c3"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r15"("c1", "c2", "c3", "c4", "c5", "c6", "c7") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r16"."c5"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r16"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r17"."c5"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r17"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  "__fresh1" := "pg_catalog"."pg_trigger_depth"() < 2 AND "qti"."__package_founding_fresh_ud6wf2fpfv"("__keys1_1", "__run");
  IF "__fresh1" AND ("pg_catalog"."cardinality"("__selection_news_item_mode_qmx3eqvnut") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_ulaairptn4") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_4kth6ixr7v") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_mrif3heytg") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_ixprmnpeds") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_3lfs4e2c3i") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_kl5x7jx5yr") > 0) THEN PERFORM "qti"."__upkeep_item_trait_xoz2l4gy5k"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks", "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr", "__selection_news_document_kl5x7jx5yr", "__selection_news_interaction_ixprmnpeds", "__selection_news_item_mode_qmx3eqvnut", "__selection_news_item_mode_mrif3heytg", "__selection_news_item_mode_4kth6ixr7v", "__selection_news_item_mode_ulaairptn4", "__selection_news_typed_declaration_name_3lfs4e2c3i"); END IF;
  IF NOT "__fresh1" AND ("pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_kl5x7jx5yr") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_ixprmnpeds") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_qmx3eqvnut") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_mrif3heytg") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_4kth6ixr7v") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_ulaairptn4") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_3lfs4e2c3i") > 0) THEN PERFORM "qti"."__upkeep_item_trait_pir3yvlgkk"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks", "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr", "__selection_news_document_kl5x7jx5yr", "__selection_news_interaction_ixprmnpeds", "__selection_news_item_mode_qmx3eqvnut", "__selection_news_item_mode_mrif3heytg", "__selection_news_item_mode_4kth6ixr7v", "__selection_news_item_mode_ulaairptn4", "__selection_news_typed_declaration_name_3lfs4e2c3i"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."pg_trigger_depth"() > 1 THEN SET CONSTRAINTS "qti"."__judge" DEFERRED; INSERT INTO "qti"."__judge_marker" AS "r1" ("nonce") VALUES (NEW."nonce") RETURNING "r1"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r2" WHERE "r2"."ctid" = "__at" ; ELSE SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; IF COALESCE("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text") <> NEW."nonce"::"pg_catalog"."text" THEN RAISE EXCEPTION 'the rule judge''s state of this transaction was reset before COMMIT' USING ERRCODE = '55000'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'a RESET ALL or DISCARD after a write discards what the rule judge reads of it at COMMIT; write again in a transaction that resets no setting'::"pg_catalog"."text"; END IF; "__set" := "pg_catalog"."set_config"("__prefix" || '_run'::"pg_catalog"."text", "pg_catalog"."gen_random_uuid"()::"pg_catalog"."text", true); "__due" := '{}'::smallint[]; "__tags" := '{}'::bigint[]; "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r4"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r4"("c1") LOOP IF "__tag" < 838601466827351::bigint THEN IF "__tag" < 222184018397575::bigint THEN IF "__tag" < 163458545602022::bigint THEN "__due" := "__due" || '{5,8}'::smallint[]; PERFORM "qti"."__judge_net_item_trait_3y5gv2yks4"(); ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; ELSE IF "__tag" < 576862997050417::bigint THEN "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "qti"."__judge_net_document_nprfjjak7x"(); ELSE IF "__tag" < 730753238066291::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 1004075745557038::bigint THEN IF "__tag" < 909383404202025::bigint THEN "__due" := "__due" || '{0,2}'::smallint[]; PERFORM "qti"."__judge_net_typed_declaration_name_crufusg4uw"(); ELSE "__due" := "__due" || '{7}'::smallint[]; END IF; ELSE IF "__tag" < 1054476704279722::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE IF "__tag" < 1061049812056251::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP; IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF; "__locks" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; PERFORM "r5"."c5" FROM (SELECT "qti"."__borrow"("pg_catalog"."array_agg"("r6"."c1" ORDER BY "r6"."c3", "r6"."c1"), "pg_catalog"."array_agg"("r6"."c2" ORDER BY "r6"."c3", "r6"."c1"))::"pg_catalog"."text" FROM (SELECT "r7"."c1", "pg_catalog"."bool_or"("r7"."c2"), "r7"."c3", true FROM (SELECT "r8"."c1", true, ('{0,1}'::bigint[])[("r8"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__locks") AS "r8"("c1") OFFSET 0) AS "r7"("c1", "c2", "c3") GROUP BY "r7"."c1", "r7"."c3") AS "r6"("c1", "c2", "c3", "c4") GROUP BY "r6"."c4") AS "r5"("c5"); FOR "__lo", "__hi", "__again" IN SELECT ('{0,2,3}'::smallint[])["r9"."c1"] AS "c2", ('{2,3,9}'::smallint[])["r9"."c1"] AS "c3", ('{true,true,false}'::boolean[])["r9"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r9"("c1") ORDER BY "r9"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r10"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r10"("c1") WHERE "r10"."c1" >= "__lo" AND "r10"."c1" < "__hi" ORDER BY "r10"."c1" LOOP IF "__part" < 4::smallint THEN IF "__part" < 2::smallint THEN IF "__part" < 1::smallint THEN PERFORM "qti"."__judge_typed_declaration_name_j5thkav7bq"("__tags"); ELSE PERFORM "qti"."__judge_item_ref_trait_b5556yh3r2"("__tags"); END IF; ELSE IF "__part" < 3::smallint THEN PERFORM "qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"("__tags"); ELSE PERFORM "qti"."__judge_declaration_name_zzw33nurdx"("__tags"); END IF; END IF; ELSE IF "__part" < 6::smallint THEN IF "__part" < 5::smallint THEN PERFORM "qti"."__judge_document_sqzas4hvkx"("__tags"); ELSE PERFORM "qti"."__judge_item_trait_nirmpjzalg"("__tags"); END IF; ELSE IF "__part" < 7::smallint THEN PERFORM "qti"."__judge_test_member_g5kfq4d57z"("__tags"); ELSE IF "__part" < 8::smallint THEN PERFORM "qti"."__judge_item_ref_trait_item_hxditfibmp"("__tags"); ELSE PERFORM "qti"."__judge_item_trait_lj6mczm5vd"("__tags"); END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r11"("c1") LOOP IF "__tag" < 838601466827351::bigint THEN IF "__tag" < 222184018397575::bigint THEN IF "__tag" < 163458545602022::bigint THEN "__due" := "__due" || '{5,8}'::smallint[]; PERFORM "qti"."__judge_net_item_trait_3y5gv2yks4"(); ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; ELSE IF "__tag" < 576862997050417::bigint THEN "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "qti"."__judge_net_document_nprfjjak7x"(); ELSE IF "__tag" < 730753238066291::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 1004075745557038::bigint THEN IF "__tag" < 909383404202025::bigint THEN "__due" := "__due" || '{0,2}'::smallint[]; PERFORM "qti"."__judge_net_typed_declaration_name_crufusg4uw"(); ELSE "__due" := "__due" || '{7}'::smallint[]; END IF; ELSE IF "__tag" < 1054476704279722::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE IF "__tag" < 1061049812056251::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP; END IF; END LOOP; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", ''::"pg_catalog"."text", true) FROM "qti"."__judge_secret" AS "r12" CROSS JOIN (SELECT DISTINCT "r14"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r14"("c1")) AS "r13"("c1") CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r15"("c1") CROSS JOIN (VALUES ('_a'::"pg_catalog"."text"), ('_r'::"pg_catalog"."text") OFFSET 0) AS "r16"("c1") WHERE "r12"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", true) <> ''::"pg_catalog"."text"; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", ''::"pg_catalog"."text", true) FROM "qti"."__judge_secret" AS "r17" CROSS JOIN (SELECT DISTINCT "r19"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r19"("c1")) AS "r18"("c1") CROSS JOIN (VALUES ('_c'::"pg_catalog"."text", ''::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_a'::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_r'::"pg_catalog"."text") OFFSET 0) AS "r20"("c1", "c2") WHERE "r17"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", true) <> ''::"pg_catalog"."text"; "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_run'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_marker" ("nonce" pg_catalog.uuid NOT NULL) WITH (vacuum_truncate = false);

REVOKE ALL ON TABLE "qti"."__judge_marker" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "qti"."__judge_marker"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW
  EXECUTE FUNCTION "qti"."__judge"();

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  SELECT "__delta_news_declaration_name_3gkulzvmrz" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_delete_42epri2ji6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_delete_42epri2ji6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_insert_gqnztm3t66"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_insert_gqnztm3t66"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_update_nwrctk2fxy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_grfc5wfno2";
  SELECT "__delta_news_document_grfc5wfno2" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_delete_zta7w2dxm2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_delete_zta7w2dxm2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_insert_aw2iossdau"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_insert_aw2iossdau"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_update_25mi3bsled"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_45utnirmww";
  SELECT "__delta_news_interaction_45utnirmww" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_update_25mi3bsled"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  SELECT "__delta_news_item_mode_ccnoizxnwp" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_delete_tvz76zl6nw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_delete_tvz76zl6nw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_insert_lgskqal27u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_insert_lgskqal27u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_update_3jblx7w7t6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  SELECT "__delta_news_item_ref_trait_eljrgrnr2l" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_update_3jblx7w7t6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_delete_h62hhbqlfe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_delete_h62hhbqlfe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_insert_3ekotvf567"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_insert_3ekotvf567"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_update_nj3lwuno3t"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  SELECT "__delta_news_test_member_vpzirmrlr5" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_update_nj3lwuno3t"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_delete_agwhvara2g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_delete_agwhvara2g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  SELECT "__delta_news_typed_declaration_name_onpuo25nis" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_delete_7krl5nd3eu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", (-1)::smallint)::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "olds" AS "r1" INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path")::"qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"), '{}'::"qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[]) FROM "olds" AS "r2" INTO "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 576862997050417::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d576862997050417_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c576862997050417'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_delete_7krl5nd3eu"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_insert_ipxeen35ue"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "news" AS "r1" INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 576862997050417::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d576862997050417_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c576862997050417'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_insert_ipxeen35ue"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_update_6x4hm3a6cc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r7) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" "qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[];
  "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr" "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path") INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  SELECT "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", (-1)::smallint)::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"), '{}'::"qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path") INTO "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path")::"qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"), '{}'::"qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path") INTO "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r7" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 576862997050417::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d576862997050417_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c576862997050417'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c576862997050417'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_update_6x4hm3a6cc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_3gkulzvmrz") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_3gkulzvmrz") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_declaration_name_3gkulzvmrz" "qti"."__delta_news_declaration_name_3gkulzvmrz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  SELECT "__delta_news_declaration_name_3gkulzvmrz" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_3gkulzvmrz"), '{}'::"qti"."__delta_news_declaration_name_3gkulzvmrz"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_3gkulzvmrz";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_3gkulzvmrz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_3gkulzvmrz") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1004075745557038'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_declaration_name_3gkulzvmrz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_insert_secerzcxfn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_insert_secerzcxfn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_update_deaaon63e5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_document_grfc5wfno2" "qti"."__delta_news_document_grfc5wfno2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_grfc5wfno2";
  SELECT "__delta_news_document_grfc5wfno2" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"qti"."__delta_news_document_grfc5wfno2"), '{}'::"qti"."__delta_news_document_grfc5wfno2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_grfc5wfno2";
  IF "pg_catalog"."cardinality"("__delta_news_document_grfc5wfno2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_grfc5wfno2") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c222184018397575'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c222184018397575'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_document_grfc5wfno2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_interaction_45utnirmww" "qti"."__delta_news_interaction_45utnirmww"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_45utnirmww";
  SELECT "__delta_news_interaction_45utnirmww" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"qti"."__delta_news_interaction_45utnirmww"), '{}'::"qti"."__delta_news_interaction_45utnirmww"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_45utnirmww";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_45utnirmww") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_45utnirmww") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1054476704279722'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_interaction_45utnirmww"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_item_mode_ccnoizxnwp" "qti"."__delta_news_item_mode_ccnoizxnwp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  SELECT "__delta_news_item_mode_ccnoizxnwp" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_ccnoizxnwp"), '{}'::"qti"."__delta_news_item_mode_ccnoizxnwp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_ccnoizxnwp";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_ccnoizxnwp") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_ccnoizxnwp") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c730753238066291'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c730753238066291'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_mode_ccnoizxnwp"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  SELECT "__delta_news_item_ref_trait_eljrgrnr2l" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"), '{}'::"qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_eljrgrnr2l";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_eljrgrnr2l") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c163458545602022'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c163458545602022'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_eljrgrnr2l"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_5a63ij2j72" "qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_5a63ij2j72") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c909383404202025'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c909383404202025'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_item_5a63ij2j72"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_5a63ij2j72" "qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_5a63ij2j72") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c909383404202025'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c909383404202025'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_item_5a63ij2j72"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_5a63ij2j72" "qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  SELECT "__delta_news_item_ref_trait_item_5a63ij2j72" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"), '{}'::"qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_item_ref_trait_item_5a63ij2j72";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_5a63ij2j72") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c909383404202025'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c909383404202025'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_ref_trait_item_5a63ij2j72"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_trait_vo7oncxvgj" "qti"."__delta_news_item_trait_vo7oncxvgj"[];
  "__delta_olds_item_trait_vvsy3jbnnh" "qti"."__delta_olds_item_trait_vvsy3jbnnh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "olds" AS "r1" INTO "__delta_news_item_trait_vo7oncxvgj";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path", "r2"."trait")::"qti"."__delta_olds_item_trait_vvsy3jbnnh"), '{}'::"qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) FROM "olds" AS "r2" INTO "__delta_olds_item_trait_vvsy3jbnnh";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_vo7oncxvgj") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_vvsy3jbnnh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c156785010945531'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_trait_vo7oncxvgj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_item_trait_vo7oncxvgj" "qti"."__delta_news_item_trait_vo7oncxvgj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "news" AS "r1" INTO "__delta_news_item_trait_vo7oncxvgj";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_vo7oncxvgj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c156785010945531'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_trait_vo7oncxvgj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r7) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_item_trait_vo7oncxvgj" "qti"."__delta_news_item_trait_vo7oncxvgj"[];
  "__delta_olds_item_trait_vvsy3jbnnh" "qti"."__delta_olds_item_trait_vvsy3jbnnh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_trait_vo7oncxvgj";
  SELECT "__delta_news_item_trait_vo7oncxvgj" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_trait_vo7oncxvgj"), '{}'::"qti"."__delta_news_item_trait_vo7oncxvgj"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_trait_vo7oncxvgj";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path", "r5"."trait")::"qti"."__delta_olds_item_trait_vvsy3jbnnh"), '{}'::"qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path" AND "r6"."trait" = "r5"."trait") INTO "__delta_olds_item_trait_vvsy3jbnnh";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_vo7oncxvgj") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_vvsy3jbnnh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r7" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c156785010945531'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c156785010945531'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_item_trait_vo7oncxvgj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_vpzirmrlr5") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_vpzirmrlr5") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_test_member_vpzirmrlr5" "qti"."__delta_news_test_member_vpzirmrlr5"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  SELECT "__delta_news_test_member_vpzirmrlr5" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"qti"."__delta_news_test_member_vpzirmrlr5"), '{}'::"qti"."__delta_news_test_member_vpzirmrlr5"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_vpzirmrlr5";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_vpzirmrlr5") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_vpzirmrlr5") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c1061049812056251'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_test_member_vpzirmrlr5"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_onpuo25nis" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  SELECT "__delta_news_typed_declaration_name_onpuo25nis" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_onpuo25nis"), '{}'::"qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_onpuo25nis";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_onpuo25nis") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."package", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_onpuo25nis") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c838601466827351'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c838601466827351'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_typed_declaration_name_onpuo25nis"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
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

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "qti"."test_identifier"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_test_identifier_ntpabzbtc4"();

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
  AFTER DELETE ON "qti"."__stored_ysotk5jeif"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_delete_7krl5nd3eu"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."__stored_ysotk5jeif"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_insert_ipxeen35ue"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."__stored_ysotk5jeif"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_update_6x4hm3a6cc"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti_traits"."__stored_ub2ta2fhfi"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti_traits"."__stored_ub2ta2fhfi"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti_traits"."__stored_ub2ta2fhfi"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti_traits"."__stored_b7lpi43anj"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti_traits"."__stored_b7lpi43anj"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti_traits"."__stored_b7lpi43anj"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"();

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
  IF "pg_catalog"."record_image_ne"((OLD."adaptive", OLD."has_autoplay", OLD."has_partial_credit", OLD."has_template_processing", OLD."package", OLD."path", OLD."root", OLD."time_dependent"), (NEW."adaptive", NEW."has_autoplay", NEW."has_partial_credit", NEW."has_template_processing", NEW."package", NEW."path", NEW."root", NEW."time_dependent")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemMode) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestIdentifier) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."package", OLD."path", OLD."scope_kind", OLD."start"), (NEW."identifier", NEW."package", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestIdentifier) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"() FROM PUBLIC;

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
  IF "pg_catalog"."record_image_ne"((OLD."navigation", OLD."ordinal", OLD."package", OLD."part", OLD."parts", OLD."path", OLD."scope_kind", OLD."start", OLD."submission"), (NEW."navigation", NEW."ordinal", NEW."package", NEW."part", NEW."parts", NEW."path", NEW."scope_kind", NEW."start", NEW."submission")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPart) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__judge_marker"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_pool_item"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_ref"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_ref_target"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."adaptive_section"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."choice"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_choice_4dx7qxfvve"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."content"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_content_trjrn7kzvd"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."custom_operator_call"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."custom_operator_definition"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."custom_operator_operand"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."declaration_name"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."digital_material"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_digital_material_zirqqliv54"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."document"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_noh7wufotj"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."document_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."foreign_prefixed_read"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."interaction"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."interaction_expected_length"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."interaction_expected_lines"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."item_mode"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_item_mode_67els2w5yt"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."item_ref_section"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."item_ref_trait"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."late_submission"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."max_attempts"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."max_time"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_max_time_aldcjojqfy"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."media"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_media_7lkus7gewb"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."media_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."min_time"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_min_time_mujgtgapuk"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."normal_maximum"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_normal_maximum_p3jaaco7uo"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."operand_literal"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_operand_literal_gevcaervw3"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."operand_variable"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_operand_variable_iiwvxqf3ln"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."outcome_external_scored"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_outcome_external_scored_r3suexa4u4"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."outcome_hidden_from_candidate"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."package"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_package_ywso4xifpb"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."package_manifest"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."packaged_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."rubric_block_view"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."scope"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_scope_lhkh74zmoc"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."scorer_rubric"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."section"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_section_p2ucvywijz"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."section_shuffle"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."session_control"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_session_control_2m62sa5owr"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."subsection"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_identifier"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_member"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_part"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_part_title"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."test_root"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_root_75pnarnmqn"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."typed_declaration_name"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."uncounting_end_attempt"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."undeliverable_test"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "qti"."unlimited_attempts"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"();

-- The full violation query of law __item_ref_trait_item_in_item_trait_yhhgyu2655.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."item_package", "r2"."document", "r2"."trait" FROM "qti_traits"."__stored_ub2ta2fhfi" AS "r2") AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_b7lpi43anj" AS "r4" WHERE "r4"."package" = "r1"."c7" AND "r4"."path" = "r1"."c8" AND "r4"."trait" = "r1"."c9" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_trait_item_in_item_trait_yhhgyu2655 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_trait_item_in_item_trait_yhhgyu2655'::"pg_catalog"."text"; END IF;
END
$$;

COMMENT ON FUNCTION "qti"."__package_founding_fresh_ud6wf2fpfv"("pg_catalog"."bytea"[], "pg_catalog"."uuid") IS 'fresh founding of unit Package';

COMMENT ON FUNCTION "qti"."__package_founding_judged_6klkrtfdcq"("pg_catalog"."bytea"[], "pg_catalog"."uuid") IS 'judged founding of unit Package';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_tozntemiwx"("qti"."__delta_news_declaration_name_3gkulzvmrz"[]) IS 'the rule judge''s block of rule DeclarationName(package, path, start) where Logic.ne(cardinality, "record") in TypedDeclarationName(package, path, start) over the rows a write adds to DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_item_mode_2wz3geeqnd"("qti"."__delta_news_document_grfc5wfno2"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "item") in ItemMode(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_test_root_7dblmm24e5"("qti"."__delta_news_document_grfc5wfno2"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "test") in TestRoot(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_a52hmlbgta"("qti"."__delta_news_item_trait_vo7oncxvgj"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_77qrsl7bad"("qti"."__delta_news_test_member_vpzirmrlr5"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to TestMember';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_cbogzlre2d"("qti"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write adds to ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_h5e7oqgdel"("qti"."__delta_olds_item_trait_vvsy3jbnnh"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write removes from ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_document_sqzas4hvkx"(bigint[]) IS 'the rule judge of the deltas of Document and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_nirmpjzalg"(bigint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_lj6mczm5vd"(bigint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_canonical_57_db_38239_a_2_b_70_f_0_z55dgzwwaf"() IS 'the netting of the deltas of __canonical_57db38239a2b70f0 the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_declaration_name_pqlzkbprzm"() IS 'the netting of the deltas of DeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_zzw33nurdx"(bigint[]) IS 'the rule judge of the deltas of DeclarationName and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_nprfjjak7x"() IS 'the netting of the deltas of Document the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_interaction_hrn76l5vrd"() IS 'the netting of the deltas of Interaction the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_mode_wmrdnnyoo6"() IS 'the netting of the deltas of ItemMode the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_6fm37rkqqr"() IS 'the netting of the deltas of ItemRefTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_item_7j7pf7m7tc"() IS 'the netting of the deltas of ItemRefTraitItem the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_hxditfibmp"(bigint[]) IS 'the rule judge of the deltas of ItemRefTraitItem and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_item_trait_3y5gv2yks4"() IS 'the netting of the deltas of ItemTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_test_member_vti2usgowk"() IS 'the netting of the deltas of TestMember the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_test_member_g5kfq4d57z"(bigint[]) IS 'the rule judge of the deltas of TestMember and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_typed_declaration_name_crufusg4uw"() IS 'the netting of the deltas of TypedDeclarationName the rule judge''s parts read';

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

COMMENT ON FUNCTION "qti"."__sealed_test_identifier_ntpabzbtc4"() IS 'seal guard of TestIdentifier under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_member_iqrgmxl4su"() IS 'seal guard of TestMember under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_part_2mil3r7oxg"() IS 'seal guard of TestPart under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_part_title_ngphxkbsce"() IS 'seal guard of TestPartTitle under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_test_root_7u6puplt24"() IS 'seal guard of TestRoot under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_typed_declaration_name_wxtlw26w74"() IS 'seal guard of TypedDeclarationName under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_uncounting_end_attempt_w56ksbwz6c"() IS 'seal guard of UncountingEndAttempt under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_undeliverable_test_w5wx6yr25h"() IS 'seal guard of UndeliverableTest under unit Package';

COMMENT ON FUNCTION "qti"."__sealed_unlimited_attempts_7qj7vzjzp7"() IS 'seal guard of UnlimitedAttempts under unit Package';

COMMENT ON FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation __canonical_57db38239a2b70f0: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation __canonical_57db38239a2b70f0';

COMMENT ON FUNCTION "qti"."__judge_typed_declaration_name_j5thkav7bq"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of TypedDeclarationName and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_7462zuir4n"("qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_b5556yh3r2"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of ItemRefTrait and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_xoz2l4gy5k"("qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_pir3yvlgkk"("qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"(bigint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_57db38239a2b70f0 and the relations they read beside it';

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

COMMENT ON FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_delete_7krl5nd3eu"() IS 'rule capture of each delete of __canonical_57db38239a2b70f0';

COMMENT ON FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_insert_ipxeen35ue"() IS 'rule capture of each insert of __canonical_57db38239a2b70f0';

COMMENT ON FUNCTION "qti"."__capture_canonical_57_db_38239_a_2_b_70_f_0_update_6x4hm3a6cc"() IS 'rule capture of each update of __canonical_57db38239a2b70f0';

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

COMMENT ON FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"() IS 'immutability guard of TestIdentifier';

COMMENT ON FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() IS 'immutability guard of TestMember';

COMMENT ON FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() IS 'immutability guard of TestPart';

COMMENT ON FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() IS 'immutability guard of TestPartTitle';

COMMENT ON FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() IS 'immutability guard of TestRoot';

COMMENT ON FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() IS 'immutability guard of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() IS 'immutability guard of UncountingEndAttempt';

COMMENT ON FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() IS 'immutability guard of UndeliverableTest';

COMMENT ON FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"() IS 'immutability guard of UnlimitedAttempts';
