CREATE OR REPLACE FUNCTION "qti"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf) SEQ_SCAN(r2@r1) JOIN_ORDER(r5 r1) HASH_JOIN(r1) SEQ_SCAN(r5) INDEX_SCAN(r10@r9 qti.__declaration_name_pk_dn7lm6didd) SEQ_SCAN(r8@r7) JOIN_ORDER(r11 r6) HASH_JOIN(r6) SEQ_SCAN(r11) SEQ_SCAN(r15@r14) SEQ_SCAN(r17@r16) SEQ_SCAN(r19@r18) SEQ_SCAN(r21@r20) INDEX_ONLY_SCAN(r25@r24 qti.__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n) SEQ_SCAN(r23@r22) JOIN_ORDER(r26 r12) HASH_JOIN(r12) SEQ_SCAN(r26) INDEX_SCAN(r30@r29 qti.__test_member_pk_wet4lmmyby) JOIN_ORDER(r28@r27 r29@r27) NESTED_LOOP_PLAIN(r29@r27) SEQ_SCAN(r28@r27) JOIN_ORDER(r31 r27) HASH_JOIN(r27) SEQ_SCAN(r31) INDEX_ONLY_SCAN(r35@r34 qti.__test_root_pk_vsvtyf23xf) NO_GATHER(r35@r34) SEQ_SCAN(r33@r32) NO_GATHER(r33@r32) NO_GATHER(r32) INDEX_ONLY_SCAN(r39@r38 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r39@r38) SEQ_SCAN(r37@r36) NO_GATHER(r37@r36) NO_GATHER(r36) INDEX_ONLY_SCAN(r43@r42 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r43@r42) SEQ_SCAN(r41@r40) NO_GATHER(r41@r40) NO_GATHER(r40) SEQ_SCAN(r48@r47) NO_GATHER(r48@r47) NO_GATHER(r47@r46) INDEX_ONLY_SCAN(r50@r49 qti_traits.__item_trait_key_package_path_trait_yw2zdrcbbq) NO_GATHER(r50@r49) JOIN_ORDER(r46@r45 r49@r45) NESTED_LOOP_PLAIN(r49@r45) NO_GATHER(r46@r45) NO_GATHER(r49@r45) INDEX_ONLY_SCAN(r52@r51 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r52@r51) NO_GATHER(r45@r44) NO_GATHER(r44) INDEX_SCAN(r56@r55 timeback_stored.__document_version_pk_7rubs2chdj) NO_GATHER(r56@r55) SEQ_SCAN(r54@r53) NO_GATHER(r54@r53) NO_GATHER(r53) INDEX_ONLY_SCAN(r60@r59 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r60@r59) SEQ_SCAN(r58@r57) NO_GATHER(r58@r57) NO_GATHER(r57) INDEX_ONLY_SCAN(r64@r63 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r64@r63) SEQ_SCAN(r62@r61) NO_GATHER(r62@r61) NO_GATHER(r61) SEQ_SCAN(r69@r68) NO_GATHER(r69@r68) NO_GATHER(r68@r67) INDEX_ONLY_SCAN(r71@r70 timeback_stored.__package_bundle_pk_75re54g7o6) NO_GATHER(r71@r70) JOIN_ORDER(r67@r66 r70@r66) NESTED_LOOP_PLAIN(r70@r66) NO_GATHER(r67@r66) NO_GATHER(r70@r66) INDEX_ONLY_SCAN(r73@r72 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r73@r72) NO_GATHER(r66@r65) NO_GATHER(r65) SEQ_SCAN(r77@r76) NO_GATHER(r77@r76) NO_GATHER(r76@r75) INDEX_SCAN(r89@r88 timeback_stored.__xml_slot_pk_mdat3gfz4h) NO_GATHER(r89@r88) JOIN_ORDER(r87@r86 r88@r86) NESTED_LOOP_PLAIN(r88@r86) NO_GATHER(r88@r86) JOIN_ORDER(r85@r80 r86@r80) HASH_JOIN(r86@r80) NO_GATHER(r86@r80) INDEX_SCAN(r99@r98 timeback_stored.__json_slot_pk_cu56iznqpk) NO_GATHER(r99@r98) JOIN_ORDER(r97@r96 r98@r96) NESTED_LOOP_PLAIN(r98@r96) NO_GATHER(r98@r96) JOIN_ORDER(r95@r90 r96@r90) HASH_JOIN(r96@r90) NO_GATHER(r96@r90) SEQ_SCAN(r105@r104) NO_GATHER(r105@r104) NO_GATHER(r104@r103) INDEX_SCAN(r107@r106 timeback_stored.__version_body_pk_5iusrxdkqn) NO_GATHER(r107@r106) JOIN_ORDER(r103@r101 r106@r101) NESTED_LOOP_PLAIN(r106@r101) NO_GATHER(r103@r101) NO_GATHER(r106@r101) INDEX_SCAN(r113@r112 timeback_stored.__body_slot_pk_udzgtjjsly) NO_GATHER(r113@r112) JOIN_ORDER(r111@r110 r112@r110) NESTED_LOOP_PLAIN(r112@r110) NO_GATHER(r112@r110) JOIN_ORDER(r109@r100 r110@r100) HASH_JOIN(r110@r100) NO_GATHER(r110@r100) NO_GATHER(r79@r78) INDEX_ONLY_SCAN(r115@r114 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r115@r114) NO_GATHER(r78@r74) NO_GATHER(r74) INDEX_ONLY_SCAN(r118@r117 timeback.__current_change_key_at_identifier_kind_cxtj7nf4kt) NO_GATHER(r118@r117) SEQ_SCAN(r116) NO_GATHER(r116)'
AS $$
BEGIN
  MERGE INTO "timeback"."__stored_m6khcolnjh" AS "r5" USING (SELECT "r2"."at", "r2"."created", "r2"."identifier", "r2"."kind", "r2"."metadata_seq", "r2"."owner_seq", "r2"."revision", "r2"."seq", "r2"."standing", "r2"."version" FROM "timeback_stored"."document_change" AS "r2" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."identifier" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."prior" = "r2"."seq" AND "r4"."identifier" = "r2"."identifier" AND "r4"."kind" = "r2"."kind" OFFSET 0) AS "r3"("c30")) OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") ON "r5"."at" = "r1"."c1" AND "r5"."identifier" = "r1"."c3" AND "r5"."kind" = "r1"."c4" WHEN NOT MATCHED THEN INSERT ("at", "created", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "version") VALUES ("r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c5", "r1"."c6", "r1"."c7", "r1"."c8", "r1"."c9", "r1"."c10") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r5"."created", "r5"."metadata_seq", "r5"."owner_seq", "r5"."revision", "r5"."seq", "r5"."standing", "r5"."version"), ("r1"."c2", "r1"."c5", "r1"."c6", "r1"."c7", "r1"."c8", "r1"."c9", "r1"."c10")) THEN UPDATE SET "created" = "r1"."c2", "metadata_seq" = "r1"."c5", "owner_seq" = "r1"."c6", "revision" = "r1"."c7", "seq" = "r1"."c8", "standing" = "r1"."c9", "version" = "r1"."c10" ; MERGE INTO "qti"."__stored_wyciv4xk6w" AS "r11" USING (SELECT "r7"."c23", "r7"."c24" FROM (SELECT DISTINCT "r8"."package", "r8"."path" FROM "qti"."typed_declaration_name" AS "r8" WHERE "r8"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r10"."package" FROM "qti"."declaration_name" AS "r10" WHERE "r10"."cardinality" = 0::smallint AND "r10"."declaration_kind" = 3::smallint AND "r10"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r10"."package" = "r8"."package" AND "r10"."path" = "r8"."path" AND "r10"."start" = "r8"."start" OFFSET 0) AS "r9"("c17"))) AS "r7"("c23", "c24") OFFSET 0) AS "r6"("c1", "c2") ON "r11"."package" = "r6"."c1" AND "r11"."path" = "r6"."c2" WHEN NOT MATCHED THEN INSERT ("package", "path") VALUES ("r6"."c1", "r6"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "qti_traits"."__stored_tptoirumbk" AS "r26" USING (SELECT "r13"."c52", "r13"."c53", "r13"."c54"::"qti"."item_trait_kind" FROM ((SELECT "r14"."c52", "r14"."c53", "r14"."c54" FROM (SELECT "r15"."package", "r15"."path", 0::smallint FROM "qti"."item_mode" AS "r15" WHERE "r15"."adaptive" = true OFFSET 0) AS "r14"("c52", "c53", "c54") UNION SELECT "r16"."c52", "r16"."c53", "r16"."c54" FROM (SELECT "r17"."package", "r17"."path", 2::smallint FROM "qti"."item_mode" AS "r17" WHERE "r17"."has_template_processing" = true OFFSET 0) AS "r16"("c52", "c53", "c54") UNION SELECT "r18"."c52", "r18"."c53", "r18"."c54" FROM (SELECT "r19"."package", "r19"."path", 4::smallint FROM "qti"."interaction" AS "r19" WHERE "r19"."kind" = 21::smallint OFFSET 0) AS "r18"("c52", "c53", "c54") UNION SELECT "r20"."c52", "r20"."c53", "r20"."c54" FROM (SELECT "r21"."package", "r21"."path", 1::smallint FROM "qti"."typed_declaration_name" AS "r21" WHERE "r21"."base_type" = 10::smallint OFFSET 0) AS "r20"("c52", "c53", "c54") UNION SELECT "r22"."c52", "r22"."c53", "r22"."c54" FROM (SELECT "r23"."package", "r23"."path", 3::smallint FROM "qti"."document" AS "r23" WHERE "r23"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r25"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r25" WHERE "r25"."package" = "r23"."package" AND "r25"."path" = "r23"."path" OFFSET 0) AS "r24"("c47")) OFFSET 0) AS "r22"("c52", "c53", "c54"))) AS "r13"("c52", "c53", "c54") OFFSET 0) AS "r12"("c1", "c2", "c3") ON "r26"."package" = "r12"."c1" AND "r26"."path" = "r12"."c2" AND "r26"."trait" = "r12"."c3" WHEN NOT MATCHED THEN INSERT ("package", "path", "trait") VALUES ("r12"."c1", "r12"."c2", "r12"."c3") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "qti_traits"."__stored_777g3rfdw5" AS "r31" USING (SELECT "r29"."c5", "r29"."c6", "r28"."package", "r28"."path", "r28"."start", "r28"."trait" FROM "qti"."item_ref_trait" AS "r28" CROSS JOIN LATERAL (SELECT "r30"."document", "r30"."item_package" FROM "qti"."test_member" AS "r30" WHERE "r28"."package" = "r30"."package" AND "r28"."path" = "r30"."path" AND "r28"."start" = "r30"."start" OFFSET 0) AS "r29"("c5", "c6") OFFSET 0) AS "r27"("c1", "c2", "c3", "c4", "c5", "c6") ON "r31"."package" = "r27"."c3" AND "r31"."path" = "r27"."c4" AND "r31"."start" = "r27"."c5" AND "r31"."trait" = "r27"."c6" WHEN NOT MATCHED THEN INSERT ("document", "item_package", "package", "path", "start", "trait") VALUES ("r27"."c1", "r27"."c2", "r27"."c3", "r27"."c4", "r27"."c5", "r27"."c6") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r31"."document", "r31"."item_package"), ("r27"."c1", "r27"."c2")) THEN UPDATE SET "document" = "r27"."c1", "item_package" = "r27"."c2" ; PERFORM 1 FROM (SELECT "r32"."c18", "r32"."c19" FROM (SELECT DISTINCT "r33"."package", "r33"."path" FROM "qti"."document" AS "r33" WHERE "r33"."root" = 2::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r35"."package" FROM "qti"."test_root" AS "r35" WHERE "r35"."package" = "r33"."package" AND "r35"."path" = "r33"."path" OFFSET 0) AS "r34"("c16"))) AS "r32"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_test_root_br6fecwyq4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_test_root_br6fecwyq4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r36"."c25", "r36"."c26", "r36"."c27" FROM (SELECT DISTINCT "r37"."package", "r37"."path", "r37"."start" FROM "qti"."declaration_name" AS "r37" WHERE "r37"."cardinality" <> 3::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r39"."package" FROM "qti"."typed_declaration_name" AS "r39" WHERE "r39"."package" = "r37"."package" AND "r39"."path" = "r37"."path" AND "r39"."start" = "r37"."start" OFFSET 0) AS "r38"("c22"))) AS "r36"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __declaration_name_cardinality_in_typed_declaration_dek3izloob is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__declaration_name_cardinality_in_typed_declaration_dek3izloob'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r40"."c18", "r40"."c19" FROM (SELECT DISTINCT "r41"."package", "r41"."path" FROM "qti"."document" AS "r41" WHERE "r41"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r43"."package" FROM "qti"."item_mode" AS "r43" WHERE "r43"."package" = "r41"."package" AND "r43"."path" = "r41"."path" OFFSET 0) AS "r42"("c16"))) AS "r40"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_item_mode_sytij3f47c is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_item_mode_sytij3f47c'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r44"."c78", "r44"."c79", "r44"."c80", "r44"."c81" FROM (SELECT DISTINCT "r45"."c46", "r45"."c47", "r45"."c48", "r45"."c49" FROM (SELECT "r46"."c23", "r46"."c24", "r46"."c25", "r49"."c35" FROM (SELECT DISTINCT "r47"."c16", "r47"."c17", "r47"."c18", "r47"."c19", "r47"."c20" FROM (SELECT "r48"."document", "r48"."item_package", "r48"."package", "r48"."path", "r48"."start" FROM "qti"."test_member" AS "r48" OFFSET 0) AS "r47"("c16", "c17", "c18", "c19", "c20")) AS "r46"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r50"."trait" FROM "qti_traits"."__stored_tptoirumbk" AS "r50" WHERE "r50"."path" = "r46"."c21" AND "r50"."package" = "r46"."c22" OFFSET 0) AS "r49"("c35") OFFSET 0) AS "r45"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r52" WHERE "r52"."package" = "r45"."c46" AND "r52"."path" = "r45"."c47" AND "r52"."start" = "r45"."c48" AND "r52"."trait" = "r45"."c49" LIMIT 1) AS "r51"("c67"))) AS "r44"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r53"."c31", "r53"."c32", "r53"."c33" FROM (SELECT DISTINCT "r54"."kind", "r54"."identifier", "r54"."number" FROM "timeback_stored"."version_document" AS "r54" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r56"."kind" FROM "timeback_stored"."document_version" AS "r56" WHERE "r56"."kind" = "r54"."kind" AND "r56"."identifier" = "r54"."identifier" AND "r56"."number" = "r54"."number" AND "r56"."content" = 0::smallint OFFSET 0) AS "r55"("c28"))) AS "r53"("c31", "c32", "c33")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __version_document_in_document_version_fqiqlar2b5 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_document_in_document_version_fqiqlar2b5'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r57"."c22", "r57"."c23", "r57"."c24" FROM (SELECT DISTINCT "r58"."kind", "r58"."identifier", "r58"."number" FROM "timeback_stored"."choice_rename" AS "r58" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r60"."kind" FROM "timeback_stored"."version_document" AS "r60" WHERE "r60"."kind" = "r58"."kind" AND "r60"."identifier" = "r58"."identifier" AND "r60"."number" = "r58"."number" AND "r60"."kind" = 0::smallint OFFSET 0) AS "r59"("c19"))) AS "r57"("c22", "c23", "c24")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __choice_rename_in_version_document_s5sos5twei is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__choice_rename_in_version_document_s5sos5twei'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r61"."c25", "r61"."c26", "r61"."c27" FROM (SELECT DISTINCT "r62"."kind", "r62"."identifier", "r62"."number" FROM "timeback_stored"."document_version" AS "r62" WHERE "r62"."content" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r64"."kind" FROM "timeback_stored"."version_document" AS "r64" WHERE "r64"."kind" = "r62"."kind" AND "r64"."identifier" = "r62"."identifier" AND "r64"."number" = "r62"."number" OFFSET 0) AS "r63"("c22"))) AS "r61"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_version_content_in_version_document_je7txmvrvv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_version_content_in_version_document_je7txmvrvv'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r65"."c74", "r65"."c75", "r65"."c76", "r65"."c77" FROM (SELECT DISTINCT "r66"."c45", "r66"."c43", "r66"."c44", "r66"."c42" FROM (SELECT "r67"."c24", "r67"."c26", "r67"."c27", "r70"."c32" FROM (SELECT DISTINCT "r68"."c20", "r68"."c21", "r68"."c22", "r68"."c23" FROM (SELECT "r69"."name", "r69"."package", "r69"."path", "r69"."start" FROM "qti"."document_reference" AS "r69" WHERE "r69"."scope" = 2::smallint OFFSET 0) AS "r68"("c20", "c21", "c22", "c23")) AS "r67"("c24", "c25", "c26", "c27") CROSS JOIN LATERAL (SELECT "r71"."package" FROM "timeback_stored"."package_bundle" AS "r71" WHERE "r71"."package" = "r67"."c25" OFFSET 0) AS "r70"("c32") OFFSET 0) AS "r66"("c42", "c43", "c44", "c45") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r73" WHERE "r73"."package" = "r66"."c45" AND "r73"."path" = "r66"."c43" AND "r73"."start" = "r66"."c44" AND "r73"."name" = "r66"."c42" LIMIT 1) AS "r72"("c63"))) AS "r65"("c74", "c75", "c76", "c77")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __bundled_external_reference_in_reference_target_vp6caf6755 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__bundled_external_reference_in_reference_target_vp6caf6755'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (WITH "r75"("c19", "c20", "c21", "c22") AS MATERIALIZED (SELECT DISTINCT "r76"."c15", "r76"."c16", "r76"."c17", "r76"."c18" FROM (SELECT "r77"."digest", "r77"."extractor", "r77"."package", "r77"."path" FROM "timeback_stored"."version_document" AS "r77" OFFSET 0) AS "r76"("c15", "c16", "c17", "c18")) SELECT "r78"."c152", "r78"."c153", "r78"."c154" FROM (SELECT "r79"."c143", "r79"."c144", "r79"."c145" FROM ((SELECT "r80"."c45"::"pg_catalog"."text" AS "c143", "r80"."c46"::"pg_catalog"."text" AS "c144", "r80"."c47" AS "c145" FROM (WITH "r81"("c39", "c40", "c41", "c42") AS MATERIALIZED (SELECT "r83"."c19", "r83"."c20", "r83"."c21", "r83"."c22" FROM "r75" AS "r83"), "r82"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r84"."c39", "r84"."c40" FROM "r81" AS "r84") SELECT "r85"."c41", "r85"."c42", "r86"."c38" FROM "r81" AS "r85" CROSS JOIN (SELECT DISTINCT "r88"."c37", "r87"."c1", "r87"."c2" FROM "r82" AS "r87" CROSS JOIN LATERAL (SELECT "r89"."target" FROM "timeback_stored"."xml_slot" AS "r89" WHERE "r89"."xml" = "r87"."c1" AND "r89"."extractor" = "r87"."c2" OFFSET 0) AS "r88"("c37")) AS "r86"("c38", "c1", "c2") WHERE "r86"."c1" = "r85"."c39" AND "r86"."c2" = "r85"."c40") AS "r80"("c45", "c46", "c47") UNION SELECT "r90"."c75"::"pg_catalog"."text" AS "c143", "r90"."c76"::"pg_catalog"."text" AS "c144", "r90"."c77" AS "c145" FROM (WITH "r91"("c69", "c70", "c71", "c72") AS MATERIALIZED (SELECT "r93"."c19", "r93"."c20", "r93"."c21", "r93"."c22" FROM "r75" AS "r93"), "r92"("c51", "c52") AS MATERIALIZED (SELECT DISTINCT "r94"."c69", "r94"."c70" FROM "r91" AS "r94") SELECT "r95"."c71", "r95"."c72", "r96"."c68" FROM "r91" AS "r95" CROSS JOIN (SELECT DISTINCT "r98"."c67", "r97"."c51", "r97"."c52" FROM "r92" AS "r97" CROSS JOIN LATERAL (SELECT "r99"."target" FROM "timeback_stored"."json_slot" AS "r99" WHERE "r99"."xml" = "r97"."c51" AND "r99"."extractor" = "r97"."c52" OFFSET 0) AS "r98"("c67")) AS "r96"("c68", "c51", "c52") WHERE "r96"."c51" = "r95"."c69" AND "r96"."c52" = "r95"."c70") AS "r90"("c75", "c76", "c77") UNION SELECT "r100"."c136"::"pg_catalog"."text" AS "c143", "r100"."c137"::"pg_catalog"."text" AS "c144", "r100"."c139" AS "c145" FROM (WITH "r101"("c130", "c131", "c132") AS MATERIALIZED (SELECT "r103"."c105", "r103"."c106", "r106"."c119" FROM (SELECT DISTINCT "r104"."c97", "r104"."c98", "r104"."c99", "r104"."c100", "r104"."c101" FROM (SELECT "r105"."identifier", "r105"."kind", "r105"."number", "r105"."package", "r105"."path" FROM "timeback_stored"."version_document" AS "r105" OFFSET 0) AS "r104"("c97", "c98", "c99", "c100", "c101")) AS "r103"("c102", "c103", "c104", "c105", "c106") CROSS JOIN LATERAL (SELECT "r107"."body_digest" FROM "timeback_stored"."version_body" AS "r107" WHERE "r107"."identifier" = "r103"."c102" AND "r107"."kind" = "r103"."c103" AND "r107"."number" = "r103"."c104" OFFSET 0) AS "r106"("c119")), "r102"("c81") AS MATERIALIZED (SELECT DISTINCT "r108"."c132" FROM "r101" AS "r108") SELECT "r109"."c130", "r109"."c131", "r110"."c126" FROM "r101" AS "r109" CROSS JOIN (SELECT DISTINCT "r112"."c125", "r111"."c81" FROM "r102" AS "r111" CROSS JOIN LATERAL (SELECT "r113"."target" FROM "timeback_stored"."body_slot" AS "r113" WHERE "r113"."body_digest" = "r111"."c81" OFFSET 0) AS "r112"("c125")) AS "r110"("c126", "c81") WHERE "r110"."c81" = "r109"."c132") AS "r100"("c136", "c137", "c139"))) AS "r79"("c143", "c144", "c145") OFFSET 0) AS "r78"("c152", "c153", "c154") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r115" WHERE "r115"."package" = "r78"."c152" AND "r115"."path" = "r78"."c153" AND "r115"."target" = "r78"."c154" LIMIT 1) AS "r114"("c168"))) AS "r74"; IF FOUND THEN RAISE EXCEPTION 'law __version_media_in_media_reference_vvrd3hxr4b is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_media_in_media_reference_vvrd3hxr4b'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r116"."kind", "r116"."identifier" FROM "timeback_stored"."document_key" AS "r116" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r118"."kind" FROM "timeback"."__stored_m6khcolnjh" AS "r118" WHERE "r118"."kind" = "r116"."kind" AND "r118"."identifier" = "r116"."identifier" OFFSET 0) AS "r117"("c19"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_key_in_current_change_2hs6vg2cto is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_key_in_current_change_2hs6vg2cto'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__clocked_document_change_yzplt2yldz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 qti.__timeback_key_head_pk_w6r3fghaad) NO_GATHER(r4@r3)'
AS $$
BEGIN
  IF EXISTS (SELECT FROM (SELECT DISTINCT "r2"."identifier", "r2"."kind", "r2"."at" FROM "news" AS "r2") AS "r1"("c1", "c2", "c3") WHERE NOT EXISTS (SELECT FROM (SELECT FROM "qti"."__timeback_key_head_2rcllqvhhn" AS "r4" WHERE "r4"."identifier" = "r1"."c1" AND "r4"."kind" = "r1"."c2" AND "r4"."__instant" = "r1"."c3" AND "r4"."__stamper" = "pg_catalog"."pg_current_xact_id"() OFFSET 0) AS "r3")) THEN RAISE EXCEPTION 'a row of DocumentChange is inserted at an instant of DocumentChange.at its transaction did not stamp at its key' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__clocked'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'leave at out of a served insert, which stamps it; a direct writer calls its scope''s stamp function first and states the instant it returns'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__clocked_document_change_yzplt2yldz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__clock_moved_document_change_333daypqlq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 qti.__timeback_key_head_pk_w6r3fghaad) NO_GATHER(r2@r1)'
AS $$
BEGIN
  IF (NEW."identifier", NEW."kind", NEW."at") <> (OLD."identifier", OLD."kind", OLD."at") AND NOT EXISTS (SELECT FROM (SELECT FROM "qti"."__timeback_key_head_2rcllqvhhn" AS "r2" WHERE "r2"."identifier" = NEW."identifier" AND "r2"."kind" = NEW."kind" AND "r2"."__instant" = NEW."at" AND "r2"."__stamper" = "pg_catalog"."pg_current_xact_id"() OFFSET 0) AS "r1") THEN RAISE EXCEPTION 'a row of DocumentChange is moved to an instant of DocumentChange.at its transaction did not stamp at its key' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__clock_moved'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'leave at out of a served insert, which stamps it; a direct writer calls its scope''s stamp function first and states the instant it returns'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__clock_moved_document_change_333daypqlq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_bundled_external_reference_in_reference_m4cryinc2c"("__selection_news_document_reference_qhnu2ya7oc" "qti"."__delta_news_document_reference_yss2pxebe5"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 timeback_stored.__package_bundle_pk_75re54g7o6) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c74", "r1"."c75", "r1"."c76", "r1"."c77" FROM (SELECT DISTINCT "r2"."c45", "r2"."c43", "r2"."c44", "r2"."c42" FROM (SELECT "r3"."c24", "r3"."c26", "r3"."c27", "r6"."c32" FROM (SELECT DISTINCT "r4"."c20", "r4"."c21", "r4"."c22", "r4"."c23" FROM (SELECT "r5"."c2", "r5"."c3", "r5"."c4", "r5"."c6" FROM "pg_catalog"."unnest"("__selection_news_document_reference_qhnu2ya7oc") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r4"("c20", "c21", "c22", "c23")) AS "r3"("c24", "c25", "c26", "c27") CROSS JOIN LATERAL (SELECT "r7"."package" FROM "timeback_stored"."package_bundle" AS "r7" WHERE "r7"."package" = "r3"."c25" OFFSET 0) AS "r6"("c32") OFFSET 0) AS "r2"("c42", "c43", "c44", "c45") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r9" WHERE "r9"."package" = "r2"."c45" AND "r9"."path" = "r2"."c43" AND "r9"."start" = "r2"."c44" AND "r9"."name" = "r2"."c42" LIMIT 1) AS "r8"("c63"))) AS "r1"("c74", "c75", "c76", "c77")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_bundled_external_reference_in_reference_2fpo2boah2'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document_reference'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_m4cryinc2c"("qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_bundled_external_reference_in_reference_c65vmb4gxq"("__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_SCAN(r7@r6 qti.__document_reference_ix_package_scope_hdnul6vryw) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c65", "r1"."c66", "r1"."c67", "r1"."c68" FROM (SELECT DISTINCT "r2"."c34", "r2"."c35", "r2"."c36", "r2"."c33" FROM (SELECT "r6"."c20", "r6"."c21", "r6"."c22", "r6"."c23" FROM (SELECT DISTINCT "r4"."c4" FROM (SELECT "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_package_bundle_iymkkn5qgb") AS "r5"("c1", "c2") OFFSET 0) AS "r4"("c4")) AS "r3"("c5") CROSS JOIN LATERAL (SELECT "r7"."name", "r7"."package", "r7"."path", "r7"."start" FROM "qti"."document_reference" AS "r7" WHERE "r7"."scope" = 2::smallint AND "r7"."package" = "r3"."c5" OFFSET 0) AS "r6"("c20", "c21", "c22", "c23") OFFSET 0) AS "r2"("c33", "c34", "c35", "c36") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r9" WHERE "r9"."package" = "r2"."c34" AND "r9"."path" = "r2"."c35" AND "r9"."start" = "r2"."c36" AND "r9"."name" = "r2"."c33" LIMIT 1) AS "r8"("c54"))) AS "r1"("c65", "c66", "c67", "c68")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_bundled_external_reference_in_reference_2fpo2boah2'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'package_bundle'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_c65vmb4gxq"("qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_choice_rename_in_version_document_vbnxdlq3yw"("__delta_news_choice_rename_upimyw23ck" "qti"."__delta_news_choice_rename_upimyw23ck"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c22", "r1"."c23", "r1"."c24" FROM (SELECT DISTINCT "r2"."c3", "r2"."c2", "r2"."c4" FROM "pg_catalog"."unnest"("__delta_news_choice_rename_upimyw23ck") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."version_document" AS "r4" WHERE "r4"."kind" = "r2"."c3" AND "r4"."identifier" = "r2"."c2" AND "r4"."number" = "r2"."c4" AND "r4"."kind" = 0::smallint OFFSET 0) AS "r3"("c19"))) AS "r1"("c22", "c23", "c24")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_choice_rename_in_version_document_yvhlkqeh7p'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'choice_rename'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_choice_rename_in_version_document_vbnxdlq3yw"("qti"."__delta_news_choice_rename_upimyw23ck"[]) FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__judge_document_key_in_current_change_33x4oe7dpd"("__delta_olds_current_change_iizbwnx7jd" "qti"."__delta_olds_current_change_iizbwnx7jd"[], "__delta_news_document_key_52jusv353g" "qti"."__delta_news_document_key_52jusv353g"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_ONLY_SCAN(r9@r8 timeback.__current_change_key_at_identifier_kind_cxtj7nf4kt) NO_GATHER(r9@r8) INDEX_ONLY_SCAN(r7@r6 timeback_stored.__document_key_pk_jbvi6qx53q) NO_GATHER(r7@r6) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c41", "r5"."c42" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c2"::"pg_catalog"."text" AS "c13", "r3"."c3" AS "c14" FROM "pg_catalog"."unnest"("__delta_news_document_key_52jusv353g") AS "r3"("c1", "c2", "c3", "c4") UNION SELECT "r4"."c3"::"pg_catalog"."text" AS "c13", "r4"."c4" AS "c14" FROM "pg_catalog"."unnest"("__delta_olds_current_change_iizbwnx7jd") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r6"."c39", "r6"."c40" FROM (SELECT "r1"."c16", "r1"."c15" FROM "timeback_stored"."document_key" AS "r7" WHERE "r7"."identifier" = "r1"."c15" AND "r7"."kind" = "r1"."c16" AND NOT EXISTS (SELECT 1 FROM (SELECT "r9"."kind" FROM "timeback"."__stored_m6khcolnjh" AS "r9" WHERE "r9"."kind" = "r1"."c16" AND "r9"."identifier" = "r1"."c15" OFFSET 0) AS "r8"("c35")) LIMIT 1::bigint) AS "r6"("c39", "c40") OFFSET 0) AS "r5"("c41", "c42")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_key_in_current_change_3f5lmqys5q'::"pg_catalog"."text", SCHEMA = 'timeback'::"pg_catalog"."text", TABLE = '__stored_m6khcolnjh'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_key_in_current_change_33x4oe7dpd"("qti"."__delta_olds_current_change_iizbwnx7jd"[], "qti"."__delta_news_document_key_52jusv353g"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_version_content_in_version_tm7kaz2q7y"("__selection_news_document_version_oko6iqwbsb" "qti"."__delta_news_document_version_a5qne56x5o"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c25", "r1"."c26", "r1"."c27" FROM (SELECT DISTINCT "r2"."c3", "r2"."c2", "r2"."c4" FROM "pg_catalog"."unnest"("__selection_news_document_version_oko6iqwbsb") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."version_document" AS "r4" WHERE "r4"."kind" = "r2"."c3" AND "r4"."identifier" = "r2"."c2" AND "r4"."number" = "r2"."c4" OFFSET 0) AS "r3"("c22"))) AS "r1"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_version_content_in_version_document_vidnh4g6jx'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_version'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_version_content_in_version_tm7kaz2q7y"("qti"."__delta_news_document_version_a5qne56x5o"[]) FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__judge_version_document_in_document_version_ofjwfkzhcm"("__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__document_version_pk_7rubs2chdj) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c31", "r1"."c32", "r1"."c33" FROM (SELECT DISTINCT "r2"."c4", "r2"."c3", "r2"."c6" FROM "pg_catalog"."unnest"("__delta_news_version_document_a2sefvnmby") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_version" AS "r4" WHERE "r4"."kind" = "r2"."c4" AND "r4"."identifier" = "r2"."c3" AND "r4"."number" = "r2"."c6" AND "r4"."content" = 0::smallint OFFSET 0) AS "r3"("c28"))) AS "r1"("c31", "c32", "c33")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_document_in_document_version_zigrlaj2sn'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_document_in_document_version_ofjwfkzhcm"("qti"."__delta_news_version_document_a2sefvnmby"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_nze5vmhrbd"("__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_SCAN(r7@r6 timeback_stored.__version_body_ix_body_digest_6tbrvs6cx2) NO_GATHER(r7@r6) INDEX_SCAN(r9@r8 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r9@r8) JOIN_ORDER(r3@r2 r6@r2 r8@r2) NESTED_LOOP_PLAIN(r6@r2) NESTED_LOOP_PLAIN(r8@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) NO_GATHER(r8@r2) INDEX_ONLY_SCAN(r11@r10 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r11@r10) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c72", "r1"."c73", "r1"."c74" FROM (SELECT DISTINCT "r2"."c48", "r2"."c49", "r2"."c47" FROM (SELECT "r3"."c10", "r8"."c35", "r8"."c36" FROM (SELECT DISTINCT "r4"."c7", "r4"."c8" FROM (SELECT "r5"."c2", "r5"."c7" FROM "pg_catalog"."unnest"("__delta_news_body_slot_22e7xcfj55") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") OFFSET 0) AS "r4"("c7", "c8")) AS "r3"("c9", "c10") CROSS JOIN LATERAL (SELECT "r7"."identifier", "r7"."kind", "r7"."number" FROM "timeback_stored"."version_body" AS "r7" WHERE "r7"."body_digest" = "r3"."c9" OFFSET 0) AS "r6"("c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r9"."package", "r9"."path" FROM "timeback_stored"."version_document" AS "r9" WHERE "r9"."identifier" = "r6"."c23" AND "r9"."kind" = "r6"."c24" AND "r9"."number" = "r6"."c25" OFFSET 0) AS "r8"("c35", "c36") OFFSET 0) AS "r2"("c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r11" WHERE "r11"."package" = "r2"."c48" AND "r11"."path" = "r2"."c49" AND "r11"."target" = "r2"."c47" LIMIT 1) AS "r10"("c63"))) AS "r1"("c72", "c73", "c74")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'body_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_nze5vmhrbd"("qti"."__delta_news_body_slot_22e7xcfj55"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_h2sqakjcxu"("__delta_news_json_slot_xfj3xmcc5q" "qti"."__delta_news_json_slot_xfj3xmcc5q"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_ONLY_SCAN(r14@r13 timeback_stored.__version_document_ix_digest_extractor_kind_name_h7t7kksnwz) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c73", "r1"."c74", "r1"."c75" FROM (SELECT DISTINCT "r2"."c49", "r2"."c50", "r2"."c48" FROM (SELECT "r3"."c41", "r3"."c43", "r3"."c44" FROM (WITH "r4"("c37", "c38", "c39") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c3", "r8"."c7", "r8"."c10" FROM "pg_catalog"."unnest"("__delta_news_json_slot_xfj3xmcc5q") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c37", "r9"."c39" FROM "r4" AS "r9") SELECT "r10"."c38", "r11"."c35", "r11"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c33", "r13"."c34", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c33", "c34")) AS "r11"("c35", "c36", "c1", "c2") WHERE "r11"."c1" = "r10"."c37" AND "r11"."c2" = "r10"."c39") AS "r3"("c41", "c43", "c44") OFFSET 0) AS "r2"("c48", "c49", "c50") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c49" AND "r16"."path" = "r2"."c50" AND "r16"."target" = "r2"."c48" LIMIT 1) AS "r15"("c64"))) AS "r1"("c73", "c74", "c75")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_h2sqakjcxu"("qti"."__delta_news_json_slot_xfj3xmcc5q"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_tqu3jhq5tl"("__delta_news_version_body_csnioqii46" "qti"."__delta_news_version_body_csnioqii46"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) INDEX_SCAN(r10@r9 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r10@r9) JOIN_ORDER(r6@r4 r9@r4) NESTED_LOOP_PLAIN(r9@r4) NO_GATHER(r6@r4) NO_GATHER(r9@r4) INDEX_SCAN(r16@r15 timeback_stored.__body_slot_pk_udzgtjjsly) NO_GATHER(r16@r15) JOIN_ORDER(r14@r13 r15@r13) NESTED_LOOP_PLAIN(r15@r13) NO_GATHER(r15@r13) JOIN_ORDER(r12@r3 r13@r3) HASH_JOIN(r13@r3) NO_GATHER(r13@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r18@r17 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r18@r17) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c89", "r1"."c90", "r1"."c91" FROM (SELECT DISTINCT "r2"."c65", "r2"."c66", "r2"."c64" FROM (SELECT "r3"."c60", "r3"."c58", "r3"."c59" FROM (WITH "r4"("c48", "c52", "c53") AS MATERIALIZED (SELECT "r6"."c18", "r9"."c37", "r9"."c38" FROM (SELECT DISTINCT "r7"."c14", "r7"."c15", "r7"."c16", "r7"."c17" FROM (SELECT "r8"."c1", "r8"."c2", "r8"."c3", "r8"."c4" FROM "pg_catalog"."unnest"("__delta_news_version_body_csnioqii46") AS "r8"("c1", "c2", "c3", "c4") OFFSET 0) AS "r7"("c14", "c15", "c16", "c17")) AS "r6"("c18", "c19", "c20", "c21") CROSS JOIN LATERAL (SELECT "r10"."package", "r10"."path" FROM "timeback_stored"."version_document" AS "r10" WHERE "r10"."identifier" = "r6"."c19" AND "r10"."kind" = "r6"."c20" AND "r10"."number" = "r6"."c21" OFFSET 0) AS "r9"("c37", "c38")), "r5"("c1") AS MATERIALIZED (SELECT DISTINCT "r11"."c48" FROM "r4" AS "r11") SELECT "r12"."c52", "r12"."c53", "r13"."c47" FROM "r4" AS "r12" CROSS JOIN (SELECT DISTINCT "r15"."c46", "r14"."c1" FROM "r5" AS "r14" CROSS JOIN LATERAL (SELECT "r16"."target" FROM "timeback_stored"."body_slot" AS "r16" WHERE "r16"."body_digest" = "r14"."c1" OFFSET 0) AS "r15"("c46")) AS "r13"("c47", "c1") WHERE "r13"."c1" = "r12"."c48") AS "r3"("c58", "c59", "c60") OFFSET 0) AS "r2"("c64", "c65", "c66") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r18" WHERE "r18"."package" = "r2"."c65" AND "r18"."path" = "r2"."c66" AND "r18"."target" = "r2"."c64" LIMIT 1) AS "r17"("c80"))) AS "r1"("c89", "c90", "c91")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_body'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_tqu3jhq5tl"("qti"."__delta_news_version_body_csnioqii46"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_inip2kx6pn"("__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r16@r15 timeback_stored.__xml_slot_pk_mdat3gfz4h) NO_GATHER(r16@r15) JOIN_ORDER(r14@r13 r15@r13) NESTED_LOOP_PLAIN(r15@r13) NO_GATHER(r15@r13) JOIN_ORDER(r12@r7 r13@r7) HASH_JOIN(r13@r7) NO_GATHER(r13@r7) INDEX_SCAN(r26@r25 timeback_stored.__json_slot_pk_cu56iznqpk) NO_GATHER(r26@r25) JOIN_ORDER(r24@r23 r25@r23) NESTED_LOOP_PLAIN(r25@r23) NO_GATHER(r25@r23) JOIN_ORDER(r22@r17 r23@r17) HASH_JOIN(r23@r17) NO_GATHER(r23@r17) NO_GATHER(r6@r5) INDEX_ONLY_SCAN(r28@r27 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r28@r27) NO_GATHER(r5@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (WITH "r2"("c19", "c20", "c21", "c22") AS MATERIALIZED (SELECT DISTINCT "r3"."c15", "r3"."c16", "r3"."c17", "r3"."c18" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c7", "r4"."c8" FROM "pg_catalog"."unnest"("__delta_news_version_document_a2sefvnmby") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") OFFSET 0) AS "r3"("c15", "c16", "c17", "c18")) SELECT "r5"."c90", "r5"."c91", "r5"."c92" FROM (SELECT "r6"."c81", "r6"."c82", "r6"."c83" FROM ((SELECT "r7"."c45"::"pg_catalog"."text" AS "c81", "r7"."c46"::"pg_catalog"."text" AS "c82", "r7"."c47" AS "c83" FROM (WITH "r8"("c39", "c40", "c41", "c42") AS MATERIALIZED (SELECT "r10"."c19", "r10"."c20", "r10"."c21", "r10"."c22" FROM "r2" AS "r10"), "r9"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r11"."c39", "r11"."c40" FROM "r8" AS "r11") SELECT "r12"."c41", "r12"."c42", "r13"."c38" FROM "r8" AS "r12" CROSS JOIN (SELECT DISTINCT "r15"."c37", "r14"."c1", "r14"."c2" FROM "r9" AS "r14" CROSS JOIN LATERAL (SELECT "r16"."target" FROM "timeback_stored"."xml_slot" AS "r16" WHERE "r16"."xml" = "r14"."c1" AND "r16"."extractor" = "r14"."c2" OFFSET 0) AS "r15"("c37")) AS "r13"("c38", "c1", "c2") WHERE "r13"."c1" = "r12"."c39" AND "r13"."c2" = "r12"."c40") AS "r7"("c45", "c46", "c47") UNION SELECT "r17"."c75"::"pg_catalog"."text" AS "c81", "r17"."c76"::"pg_catalog"."text" AS "c82", "r17"."c77" AS "c83" FROM (WITH "r18"("c69", "c70", "c71", "c72") AS MATERIALIZED (SELECT "r20"."c19", "r20"."c20", "r20"."c21", "r20"."c22" FROM "r2" AS "r20"), "r19"("c51", "c52") AS MATERIALIZED (SELECT DISTINCT "r21"."c69", "r21"."c70" FROM "r18" AS "r21") SELECT "r22"."c71", "r22"."c72", "r23"."c68" FROM "r18" AS "r22" CROSS JOIN (SELECT DISTINCT "r25"."c67", "r24"."c51", "r24"."c52" FROM "r19" AS "r24" CROSS JOIN LATERAL (SELECT "r26"."target" FROM "timeback_stored"."json_slot" AS "r26" WHERE "r26"."xml" = "r24"."c51" AND "r26"."extractor" = "r24"."c52" OFFSET 0) AS "r25"("c67")) AS "r23"("c68", "c51", "c52") WHERE "r23"."c51" = "r22"."c69" AND "r23"."c52" = "r22"."c70") AS "r17"("c75", "c76", "c77"))) AS "r6"("c81", "c82", "c83") OFFSET 0) AS "r5"("c90", "c91", "c92") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r28" WHERE "r28"."package" = "r5"."c90" AND "r28"."path" = "r5"."c91" AND "r28"."target" = "r5"."c92" LIMIT 1) AS "r27"("c106"))) AS "r1"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_inip2kx6pn"("qti"."__delta_news_version_document_a2sefvnmby"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_icr52wpygx"("__delta_news_xml_slot_pfzp565hux" "qti"."__delta_news_xml_slot_pfzp565hux"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_ONLY_SCAN(r14@r13 timeback_stored.__version_document_ix_digest_extractor_kind_name_h7t7kksnwz) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c73", "r1"."c74", "r1"."c75" FROM (SELECT DISTINCT "r2"."c49", "r2"."c50", "r2"."c48" FROM (SELECT "r3"."c41", "r3"."c43", "r3"."c44" FROM (WITH "r4"("c37", "c38", "c39") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c3", "r8"."c7", "r8"."c10" FROM "pg_catalog"."unnest"("__delta_news_xml_slot_pfzp565hux") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c37", "r9"."c39" FROM "r4" AS "r9") SELECT "r10"."c38", "r11"."c35", "r11"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c33", "r13"."c34", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c33", "c34")) AS "r11"("c35", "c36", "c1", "c2") WHERE "r11"."c1" = "r10"."c37" AND "r11"."c2" = "r10"."c39") AS "r3"("c41", "c43", "c44") OFFSET 0) AS "r2"("c48", "c49", "c50") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c49" AND "r16"."path" = "r2"."c50" AND "r16"."target" = "r2"."c48" LIMIT 1) AS "r15"("c64"))) AS "r1"("c73", "c74", "c75")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_icr52wpygx"("qti"."__delta_news_xml_slot_pfzp565hux"[]) FROM PUBLIC;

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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_42lob7emwg" FROM "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 4::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) INTO "__delta_news_document_42lob7emwg";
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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_item_trait_56g4xjo4b4" FROM "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 13::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) INTO "__delta_news_item_trait_56g4xjo4b4";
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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_olds_item_trait_2i3rkyitnn" FROM "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 13::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("__delta_olds_item_trait_2i3rkyitnn"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_4bkwswybyt"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_body_slot_46vpnnl6wu"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_body_slot_6cvxam2i3o"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."body_digest", "r3"."encoding", "r3"."from", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."units", "r3"."__count")::"qti"."__delta_news_body_slot_22e7xcfj55"), '{}'::"qti"."__delta_news_body_slot_22e7xcfj55"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_body_slot_qkehgkkry3" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_body_slot_22e7xcfj55") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 0::smallint INTO "__delta_news_body_slot_22e7xcfj55";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_22e7xcfj55") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10")::"qti"."__delta_news_body_slot_22e7xcfj55"), '{}'::"qti"."__delta_news_body_slot_22e7xcfj55"[]) FROM (SELECT "r5"."after", "r5"."body_digest", "r5"."encoding", "r5"."from", "r5"."place", "r5"."slots", "r5"."target", "r5"."to", "r5"."units", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."body_digest", "r5"."place", "r5"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."body_digest", "r5"."place", "r5"."target" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_body_slot_22e7xcfj55") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12") WHERE "r4"."c11" > 0::bigint AND "r4"."c12" = 1::bigint INTO "__delta_news_body_slot_22e7xcfj55"; END IF;
  RETURN QUERY SELECT "__delta_news_body_slot_22e7xcfj55" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_body_slot_46vpnnl6wu"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_body_slot_olhbd6kpv4"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[];
BEGIN
  IF 0::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_body_slot_46vpnnl6wu"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_body_slot_22e7xcfj55"; ELSE "__delta_news_body_slot_22e7xcfj55" := '{}'::"qti"."__delta_news_body_slot_22e7xcfj55"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_22e7xcfj55") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_nze5vmhrbd"("__delta_news_body_slot_22e7xcfj55"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_body_slot_olhbd6kpv4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_canonical_232_fa_50_baa_3182_ee_pkljyxfxq3"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) JOIN_ORDER(r4 r5 r6) NESTED_LOOP_PLAIN(r5) NESTED_LOOP_PLAIN(r6) TID_SCAN(r5) NO_GATHER(r4) NO_GATHER(r7) NO_GATHER(r9)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."__count")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 21::smallint INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."package", "r6"."path")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r4" CROSS JOIN "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r5" CROSS JOIN LATERAL "pg_catalog"."unnest"("r5"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r6" WHERE "r5"."ctid" = "r4"."c1" AND "r4"."c2" = 21::smallint INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7";
  IF "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."c1", "r7"."c2")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM (SELECT "r8"."package", "r8"."path", "pg_catalog"."sum"("r8"."__count") OVER (PARTITION BY "r8"."package", "r8"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r8"."package", "r8"."path" ORDER BY "r8"."__count") FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r8") AS "r7"("c1", "c2", "c3", "c4") WHERE "r7"."c3" < 0::bigint AND "r7"."c4" = 1::bigint INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM (SELECT "r10"."package", "r10"."path", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."package", "r10"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."package", "r10"."path" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5") WHERE "r9"."c4" > 0::bigint AND "r9"."c5" = 1::bigint INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"; END IF;
  RETURN QUERY SELECT "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_choice_rename_xvpurljre3"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_choice_rename_mqodq5f6me"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_choice_rename_upimyw23ck" "qti"."__delta_news_choice_rename_upimyw23ck"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."fresh", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."old", "r3"."response", "r3"."__count")::"qti"."__delta_news_choice_rename_upimyw23ck"), '{}'::"qti"."__delta_news_choice_rename_upimyw23ck"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_choice_rename_m6adxrdp4x" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_choice_rename_upimyw23ck") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 1::smallint INTO "__delta_news_choice_rename_upimyw23ck";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_upimyw23ck") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_choice_rename_upimyw23ck"), '{}'::"qti"."__delta_news_choice_rename_upimyw23ck"[]) FROM (SELECT "r5"."fresh", "r5"."identifier", "r5"."kind", "r5"."number", "r5"."old", "r5"."response", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."response", "r5"."old"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."response", "r5"."old" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_choice_rename_upimyw23ck") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_choice_rename_upimyw23ck"; END IF;
  RETURN QUERY SELECT "__delta_news_choice_rename_upimyw23ck" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_choice_rename_xvpurljre3"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_choice_rename_lefr5igs7e"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_choice_rename_upimyw23ck" "qti"."__delta_news_choice_rename_upimyw23ck"[];
BEGIN
  IF 1::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_choice_rename_xvpurljre3"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_choice_rename_upimyw23ck"; ELSE "__delta_news_choice_rename_upimyw23ck" := '{}'::"qti"."__delta_news_choice_rename_upimyw23ck"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_upimyw23ck") > 0 THEN PERFORM "qti"."__judge_choice_rename_in_version_document_vbnxdlq3yw"("__delta_news_choice_rename_upimyw23ck"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_choice_rename_lefr5igs7e"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_current_change_fqyg23xwta"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_current_change_gemjenuf2w"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_olds_current_change_iizbwnx7jd" "qti"."__delta_olds_current_change_iizbwnx7jd"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."revision", "r3"."seq", "r3"."standing", "r3"."version")::"qti"."__delta_olds_current_change_iizbwnx7jd"), '{}'::"qti"."__delta_olds_current_change_iizbwnx7jd"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_current_change_hqxq74cd6j" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_olds_current_change_iizbwnx7jd") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 2::smallint INTO "__delta_olds_current_change_iizbwnx7jd";
  RETURN QUERY SELECT "__delta_olds_current_change_iizbwnx7jd" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_current_change_fqyg23xwta"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_declaration_name_6wwan65gmm"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_declaration_name_invtnjqemm") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 3::smallint INTO "__delta_news_declaration_name_invtnjqemm";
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
  IF 3::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_declaration_name_5cr6j3tfqu"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_declaration_name_invtnjqemm"; ELSE "__delta_news_declaration_name_invtnjqemm" := '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]; END IF;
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", "r3"."__count")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_42lob7emwg") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 4::smallint INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."package", "r5"."path", "r5"."root", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_document_42lob7emwg"; END IF;
  INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r6" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_change_varizud3bn"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_change_ppvhiqth2e"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."standing", "r3"."version", "r3"."__count")::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_change_djsghn7fvb") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 5::smallint INTO "__delta_news_document_change_djsghn7fvb";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11", "r4"."c12")::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM (SELECT "r5"."at", "r5"."created", "r5"."identifier", "r5"."kind", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."standing", "r5"."version", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."at", "r5"."created", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."standing", "r5"."version"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."at", "r5"."created", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."standing", "r5"."version" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_change_djsghn7fvb") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14") WHERE "r4"."c13" > 0::bigint AND "r4"."c14" = 1::bigint INTO "__delta_news_document_change_djsghn7fvb"; END IF;
  RETURN QUERY SELECT "__delta_news_document_change_djsghn7fvb" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_change_varizud3bn"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_key_tc7t6yhldo"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_key_gfqd3q35ut"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_key_52jusv353g" "qti"."__delta_news_document_key_52jusv353g"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."floor", "r3"."identifier", "r3"."kind", "r3"."name", "r3"."__count")::"qti"."__delta_news_document_key_52jusv353g"), '{}'::"qti"."__delta_news_document_key_52jusv353g"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_key_wgr3owf6rf" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_key_52jusv353g") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 6::smallint INTO "__delta_news_document_key_52jusv353g";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_52jusv353g") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"qti"."__delta_news_document_key_52jusv353g"), '{}'::"qti"."__delta_news_document_key_52jusv353g"[]) FROM (SELECT "r5"."floor", "r5"."identifier", "r5"."kind", "r5"."name", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_key_52jusv353g") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_document_key_52jusv353g"; END IF;
  RETURN QUERY SELECT "__delta_news_document_key_52jusv353g" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_key_tc7t6yhldo"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_current_change_2uhhdnashq"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_olds_current_change_iizbwnx7jd" "qti"."__delta_olds_current_change_iizbwnx7jd"[];
  "__delta_news_document_key_52jusv353g" "qti"."__delta_news_document_key_52jusv353g"[];
BEGIN
  IF 2::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_current_change_fqyg23xwta"("__tids", "__tags") AS "r1"("c1") INTO "__delta_olds_current_change_iizbwnx7jd"; ELSE "__delta_olds_current_change_iizbwnx7jd" := '{}'::"qti"."__delta_olds_current_change_iizbwnx7jd"[]; END IF;
  IF 6::smallint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "qti"."__judge_net_document_key_tc7t6yhldo"("__tids", "__tags") AS "r2"("c1") INTO "__delta_news_document_key_52jusv353g"; ELSE "__delta_news_document_key_52jusv353g" := '{}'::"qti"."__delta_news_document_key_52jusv353g"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_iizbwnx7jd") > 0 OR "pg_catalog"."cardinality"("__delta_news_document_key_52jusv353g") > 0 THEN PERFORM "qti"."__judge_document_key_in_current_change_33x4oe7dpd"("__delta_olds_current_change_iizbwnx7jd", "__delta_news_document_key_52jusv353g"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_current_change_2uhhdnashq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_reference_issxnu3sb5"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_reference_ve32yrml7j"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."scope", "r3"."start", "r3"."__count")::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_reference_yss2pxebe5") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 7::smallint INTO "__delta_news_document_reference_yss2pxebe5";
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_yss2pxebe5") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM (SELECT "r5"."kind", "r5"."name", "r5"."package", "r5"."path", "r5"."scope", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."name", "r5"."scope"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."name", "r5"."scope" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_reference_yss2pxebe5") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_document_reference_yss2pxebe5"; END IF;
  RETURN QUERY SELECT "__delta_news_document_reference_yss2pxebe5" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_reference_issxnu3sb5"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_reference_bkrnjjnmy3"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[];
  "__selection_news_document_reference_qhnu2ya7oc" "qti"."__delta_news_document_reference_yss2pxebe5"[];
BEGIN
  IF 7::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_reference_issxnu3sb5"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_document_reference_yss2pxebe5"; ELSE "__delta_news_document_reference_yss2pxebe5" := '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."kind", "r2"."name", "r2"."package", "r2"."path", "r2"."scope", "r2"."start", "r2"."__count")::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM "pg_catalog"."unnest"("__delta_news_document_reference_yss2pxebe5") AS "r2" WHERE "r2"."scope" = 2::smallint INTO "__selection_news_document_reference_qhnu2ya7oc";
  IF "pg_catalog"."cardinality"("__selection_news_document_reference_qhnu2ya7oc") > 0 THEN PERFORM "qti"."__judge_bundled_external_reference_in_reference_m4cryinc2c"("__selection_news_document_reference_qhnu2ya7oc"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_reference_bkrnjjnmy3"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_version_exmdnmgoeb"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_version_pbu24py33t"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_version_a5qne56x5o" "qti"."__delta_news_document_version_a5qne56x5o"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", "r3"."__count")::"qti"."__delta_news_document_version_a5qne56x5o"), '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_version_a6vpv3va6y" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_version_a5qne56x5o") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 8::smallint INTO "__delta_news_document_version_a5qne56x5o";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_a5qne56x5o") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6")::"qti"."__delta_news_document_version_a5qne56x5o"), '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]) FROM (SELECT "r5"."content", "r5"."identifier", "r5"."kind", "r5"."number", "r5"."prior", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."content"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."content" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_version_a5qne56x5o") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r4"."c7" > 0::bigint AND "r4"."c8" = 1::bigint INTO "__delta_news_document_version_a5qne56x5o"; END IF;
  RETURN QUERY SELECT "__delta_news_document_version_a5qne56x5o" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_version_exmdnmgoeb"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_version_orwxdk42he"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_document_version_a5qne56x5o" "qti"."__delta_news_document_version_a5qne56x5o"[];
  "__selection_news_document_version_oko6iqwbsb" "qti"."__delta_news_document_version_a5qne56x5o"[];
BEGIN
  IF 8::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_version_exmdnmgoeb"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_document_version_a5qne56x5o"; ELSE "__delta_news_document_version_a5qne56x5o" := '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."content", "r2"."identifier", "r2"."kind", "r2"."number", "r2"."prior", "r2"."__count")::"qti"."__delta_news_document_version_a5qne56x5o"), '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]) FROM "pg_catalog"."unnest"("__delta_news_document_version_a5qne56x5o") AS "r2" WHERE "r2"."content" = 0::smallint INTO "__selection_news_document_version_oko6iqwbsb";
  IF "pg_catalog"."cardinality"("__selection_news_document_version_oko6iqwbsb") > 0 THEN PERFORM "qti"."__judge_document_version_content_in_version_tm7kaz2q7y"("__selection_news_document_version_oko6iqwbsb"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_version_orwxdk42he"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_interaction_menxvephjv"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", "r3"."__count")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_interaction_bp63u7ovwb") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 9::smallint INTO "__delta_news_interaction_bp63u7ovwb";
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", "r3"."__count")::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_mode_sygtrj6chp") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 10::smallint INTO "__delta_news_item_mode_sygtrj6chp";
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_ref_trait_6tkjuswqfh") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 11::smallint INTO "__delta_news_item_ref_trait_6tkjuswqfh";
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_ref_trait_item_wrht6dvezr") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 12::smallint INTO "__delta_news_item_ref_trait_item_wrht6dvezr";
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
  IF 12::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_item_ref_trait_item_wrht6dvezr"; ELSE "__delta_news_item_ref_trait_item_wrht6dvezr" := '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]; END IF;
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_trait_56g4xjo4b4") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 13::smallint INTO "__delta_news_item_trait_56g4xjo4b4";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."package", "r6"."path", "r6"."trait")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r4" CROSS JOIN "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r5" CROSS JOIN LATERAL "pg_catalog"."unnest"("r5"."__delta_olds_item_trait_2i3rkyitnn") AS "r6" WHERE "r5"."ctid" = "r4"."c1" AND "r4"."c2" = 13::smallint INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."c1", "r7"."c2", "r7"."c3")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM (SELECT "r8"."package", "r8"."path", "r8"."trait", "pg_catalog"."sum"("r8"."__count") OVER (PARTITION BY "r8"."package", "r8"."path", "r8"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r8"."package", "r8"."path", "r8"."trait" ORDER BY "r8"."__count") FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r8") AS "r7"("c1", "c2", "c3", "c4", "c5") WHERE "r7"."c4" < 0::bigint AND "r7"."c5" = 1::bigint INTO "__delta_olds_item_trait_2i3rkyitnn"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3", "r9"."c4")::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM (SELECT "r10"."package", "r10"."path", "r10"."trait", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."package", "r10"."path", "r10"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."package", "r10"."path", "r10"."trait" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6") WHERE "r9"."c5" > 0::bigint AND "r9"."c6" = 1::bigint INTO "__delta_news_item_trait_56g4xjo4b4"; END IF;
  INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r11" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r11"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_trait_h3o2xjqh5g"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_json_slot_qixlpd7wpg"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_json_slot_jus7ul5zfw"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_json_slot_xfj3xmcc5q" "qti"."__delta_news_json_slot_xfj3xmcc5q"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."from", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."units", "r3"."xml", "r3"."__count")::"qti"."__delta_news_json_slot_xfj3xmcc5q"), '{}'::"qti"."__delta_news_json_slot_xfj3xmcc5q"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_json_slot_jdzkje7ffr" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_json_slot_xfj3xmcc5q") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 14::smallint INTO "__delta_news_json_slot_xfj3xmcc5q";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_xfj3xmcc5q") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11")::"qti"."__delta_news_json_slot_xfj3xmcc5q"), '{}'::"qti"."__delta_news_json_slot_xfj3xmcc5q"[]) FROM (SELECT "r5"."after", "r5"."encoding", "r5"."extractor", "r5"."from", "r5"."place", "r5"."slots", "r5"."target", "r5"."to", "r5"."units", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_json_slot_xfj3xmcc5q") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") WHERE "r4"."c12" > 0::bigint AND "r4"."c13" = 1::bigint INTO "__delta_news_json_slot_xfj3xmcc5q"; END IF;
  RETURN QUERY SELECT "__delta_news_json_slot_xfj3xmcc5q" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_json_slot_qixlpd7wpg"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_pzhj2f4va2"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_json_slot_xfj3xmcc5q" "qti"."__delta_news_json_slot_xfj3xmcc5q"[];
BEGIN
  IF 14::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_json_slot_qixlpd7wpg"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_json_slot_xfj3xmcc5q"; ELSE "__delta_news_json_slot_xfj3xmcc5q" := '{}'::"qti"."__delta_news_json_slot_xfj3xmcc5q"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_xfj3xmcc5q") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_h2sqakjcxu"("__delta_news_json_slot_xfj3xmcc5q"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_pzhj2f4va2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_package_bundle_uskcdmwrzz"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_package_bundle_5uvio3uunu"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."bundle", "r3"."package", "r3"."__count")::"qti"."__delta_news_package_bundle_iymkkn5qgb"), '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_package_bundle_3luao35amd" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_package_bundle_iymkkn5qgb") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 15::smallint INTO "__delta_news_package_bundle_iymkkn5qgb";
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3")::"qti"."__delta_news_package_bundle_iymkkn5qgb"), '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM (SELECT "r5"."bundle", "r5"."package", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_package_bundle_iymkkn5qgb") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5") WHERE "r4"."c4" > 0::bigint AND "r4"."c5" = 1::bigint INTO "__delta_news_package_bundle_iymkkn5qgb"; END IF;
  RETURN QUERY SELECT "__delta_news_package_bundle_iymkkn5qgb" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_package_bundle_uskcdmwrzz"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_package_bundle_szypknmcss"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[];
BEGIN
  IF 15::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_package_bundle_uskcdmwrzz"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_package_bundle_iymkkn5qgb"; ELSE "__delta_news_package_bundle_iymkkn5qgb" := '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN PERFORM "qti"."__judge_bundled_external_reference_in_reference_c65vmb4gxq"("__delta_news_package_bundle_iymkkn5qgb"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_package_bundle_szypknmcss"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_test_member_rktxtopbsh"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_test_member_2baqbgnpag"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", "r3"."__count")::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_test_member_eiedodkalk") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 16::smallint INTO "__delta_news_test_member_eiedodkalk";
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
  IF 16::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_test_member_rktxtopbsh"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_test_member_eiedodkalk"; ELSE "__delta_news_test_member_eiedodkalk" := '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]; END IF;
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 17::smallint INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM (SELECT "r5"."base_type", "r5"."cardinality", "r5"."declaration_kind", "r5"."identifier", "r5"."package", "r5"."path", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r4"."c9" > 0::bigint AND "r4"."c10" = 1::bigint INTO "__delta_news_typed_declaration_name_pfcbmlfi5x"; END IF;
  INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r6" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_version_body_wsfhvtj5hf"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_version_body_aqqytkvkrc"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_version_body_csnioqii46" "qti"."__delta_news_version_body_csnioqii46"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."body_digest", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."__count")::"qti"."__delta_news_version_body_csnioqii46"), '{}'::"qti"."__delta_news_version_body_csnioqii46"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_version_body_hprhtkammz" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_version_body_csnioqii46") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 18::smallint INTO "__delta_news_version_body_csnioqii46";
  IF "pg_catalog"."cardinality"("__delta_news_version_body_csnioqii46") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"qti"."__delta_news_version_body_csnioqii46"), '{}'::"qti"."__delta_news_version_body_csnioqii46"[]) FROM (SELECT "r5"."body_digest", "r5"."identifier", "r5"."kind", "r5"."number", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."body_digest"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."body_digest" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_version_body_csnioqii46") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_version_body_csnioqii46"; END IF;
  RETURN QUERY SELECT "__delta_news_version_body_csnioqii46" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_version_body_wsfhvtj5hf"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_body_yttlsnlujd"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_version_body_csnioqii46" "qti"."__delta_news_version_body_csnioqii46"[];
BEGIN
  IF 18::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_version_body_wsfhvtj5hf"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_version_body_csnioqii46"; ELSE "__delta_news_version_body_csnioqii46" := '{}'::"qti"."__delta_news_version_body_csnioqii46"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_body_csnioqii46") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_tqu3jhq5tl"("__delta_news_version_body_csnioqii46"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_body_yttlsnlujd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_version_document_vv6ytg4kar"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_version_document_fvfpllzigt"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."kind", "r3"."name", "r3"."number", "r3"."package", "r3"."path", "r3"."__count")::"qti"."__delta_news_version_document_a2sefvnmby"), '{}'::"qti"."__delta_news_version_document_a2sefvnmby"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_version_document_mrmrbuw567" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_version_document_a2sefvnmby") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 19::smallint INTO "__delta_news_version_document_a2sefvnmby";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_a2sefvnmby") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9")::"qti"."__delta_news_version_document_a2sefvnmby"), '{}'::"qti"."__delta_news_version_document_a2sefvnmby"[]) FROM (SELECT "r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."kind", "r5"."name", "r5"."number", "r5"."package", "r5"."path", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."digest", "r5"."extractor", "r5"."package", "r5"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."digest", "r5"."extractor", "r5"."package", "r5"."path" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_version_document_a2sefvnmby") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") WHERE "r4"."c10" > 0::bigint AND "r4"."c11" = 1::bigint INTO "__delta_news_version_document_a2sefvnmby"; END IF;
  RETURN QUERY SELECT "__delta_news_version_document_a2sefvnmby" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_version_document_vv6ytg4kar"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_document_dil7yjbcws"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[];
BEGIN
  IF 19::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_version_document_vv6ytg4kar"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_version_document_a2sefvnmby"; ELSE "__delta_news_version_document_a2sefvnmby" := '{}'::"qti"."__delta_news_version_document_a2sefvnmby"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_a2sefvnmby") > 0 THEN PERFORM "qti"."__judge_version_document_in_document_version_ofjwfkzhcm"("__delta_news_version_document_a2sefvnmby"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_a2sefvnmby") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_inip2kx6pn"("__delta_news_version_document_a2sefvnmby"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_document_dil7yjbcws"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_xml_slot_ve3gn46lfr"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_xml_slot_xw6wru6hwb"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_xml_slot_pfzp565hux" "qti"."__delta_news_xml_slot_pfzp565hux"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."from", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."units", "r3"."xml", "r3"."__count")::"qti"."__delta_news_xml_slot_pfzp565hux"), '{}'::"qti"."__delta_news_xml_slot_pfzp565hux"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_xml_slot_apdrhufnuf" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_xml_slot_pfzp565hux") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 20::smallint INTO "__delta_news_xml_slot_pfzp565hux";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_pfzp565hux") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11")::"qti"."__delta_news_xml_slot_pfzp565hux"), '{}'::"qti"."__delta_news_xml_slot_pfzp565hux"[]) FROM (SELECT "r5"."after", "r5"."encoding", "r5"."extractor", "r5"."from", "r5"."place", "r5"."slots", "r5"."target", "r5"."to", "r5"."units", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_xml_slot_pfzp565hux") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") WHERE "r4"."c12" > 0::bigint AND "r4"."c13" = 1::bigint INTO "__delta_news_xml_slot_pfzp565hux"; END IF;
  RETURN QUERY SELECT "__delta_news_xml_slot_pfzp565hux" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_xml_slot_ve3gn46lfr"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_2ovy542umy"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_xml_slot_pfzp565hux" "qti"."__delta_news_xml_slot_pfzp565hux"[];
BEGIN
  IF 20::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_xml_slot_ve3gn46lfr"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_xml_slot_pfzp565hux"; ELSE "__delta_news_xml_slot_pfzp565hux" := '{}'::"qti"."__delta_news_xml_slot_pfzp565hux"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_pfzp565hux") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_icr52wpygx"("__delta_news_xml_slot_pfzp565hux"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_2ovy542umy"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_body_content_nvbak4usje"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_body_founding_amwskuitir" AS "r2" ("body_digest", "__founder") SELECT DISTINCT "r3"."body_digest", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("body_digest") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackBody is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackBody at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_body_content_nvbak4usje"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_body_slot_jcdpeyvxea"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_body_founding_amwskuitir" AS "r2" ("body_digest", "__founder") SELECT DISTINCT "r3"."body_digest", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("body_digest") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackBody is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackBody at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_body_slot_jcdpeyvxea"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_content_json_qwyudsby6z"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_content_json_qwyudsby6z"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_json_slot_x7p2oipmo2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_json_slot_x7p2oipmo2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_xml_slot_rv6qo5y26r"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"() FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_xml_slot_rv6qo5y26r"() FROM PUBLIC;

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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_typed_declaration_name_pfcbmlfi5x" FROM "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 17::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r3" WHERE "r3"."base_type" = 2::smallint INTO "__selection_news_typed_declaration_name_tdoj3reezy";
  IF "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_tdoj3reezy") > 0 THEN PERFORM "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("__selection_news_typed_declaration_name_tdoj3reezy"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_typed_declaration_name_y3iipjxnp2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_current_change_xnjgewvmfq"("__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf)'
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_m6khcolnjh" ("at", "created", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "version") SELECT "r1"."c32", "r1"."c33", "r1"."c34", "r1"."c35", "r1"."c36", "r1"."c37", "r1"."c38", "r1"."c39", "r1"."c40", "r1"."c41" FROM (SELECT DISTINCT "r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c11" FROM "pg_catalog"."unnest"("__delta_news_document_change_djsghn7fvb") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."identifier" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."prior" = "r2"."c9" AND "r4"."identifier" = "r2"."c3" AND "r4"."kind" = "r2"."c4" OFFSET 0) AS "r3"("c30"))) AS "r1"("c32", "c33", "c34", "c35", "c36", "c37", "c38", "c39", "c40", "c41") ON CONFLICT ("identifier", "kind", "at") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_current_change_xnjgewvmfq"("qti"."__delta_news_document_change_djsghn7fvb"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_current_change_mlq6bzgpxb"("__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r8@r7 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) INDEX_SCAN(r11@r10 timeback_stored.__document_change_pk_iu7gnnkdmo) INDEX_ONLY_SCAN(r13@r12 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) INDEX_SCAN(r15@r14 timeback.__current_change_key_at_identifier_kind_cxtj7nf4kt) JOIN_ORDER(r2@r1 r14@r1) NESTED_LOOP_PLAIN(r14@r1) JOIN_ORDER(r1 r16) NESTED_LOOP_PLAIN(r16) TID_SCAN(r16)'
AS $$
BEGIN
  DELETE FROM "timeback"."__stored_m6khcolnjh" AS "r16" USING (SELECT DISTINCT "r14"."ctid" FROM (SELECT DISTINCT "r6"."c179", "r6"."c180", "r6"."c181", "r6"."c182", "r6"."c183", "r6"."c184", "r6"."c185", "r6"."c186", "r6"."c187", "r6"."c188" FROM (SELECT DISTINCT "r4"."c7", "r4"."c8", "r4"."c9" FROM (SELECT "r5"."c3", "r5"."c4", "r5"."c7" FROM "pg_catalog"."unnest"("__delta_news_document_change_djsghn7fvb") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") OFFSET 0) AS "r4"("c7", "c8", "c9")) AS "r3"("c10", "c11", "c12") CROSS JOIN LATERAL (SELECT "r7"."c59", "r7"."c60", "r7"."c61", "r7"."c62", "r7"."c63", "r7"."c64", "r7"."c65", "r7"."c66", "r7"."c67", "r7"."c68" FROM (SELECT "r8"."at", "r8"."created", "r8"."identifier", "r8"."kind", "r8"."metadata_seq", "r8"."owner_seq", "r8"."revision", "r8"."seq", "r8"."standing", "r8"."version" FROM "timeback_stored"."document_change" AS "r8" WHERE "r8"."identifier" = "r3"."c10" AND "r8"."kind" = "r3"."c11" AND "r8"."seq" = "r3"."c12" OFFSET 0) AS "r7"("c59", "c60", "c61", "c62", "c63", "c64", "c65", "c66", "c67", "c68") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "timeback_stored"."document_change" AS "r11" WHERE "r11"."at" = "r7"."c59" AND "r11"."created" = "r7"."c60" AND "r11"."identifier" = "r3"."c10" AND "r11"."kind" = "r3"."c11" AND "r11"."metadata_seq" = "r7"."c63" AND "r11"."owner_seq" = "r7"."c64" AND "r11"."revision" = "r7"."c65" AND "r11"."seq" = "r7"."c66" AND "r11"."standing" = "r7"."c67" AND "r11"."version" = "r7"."c68" LIMIT 1) AS "r10"("c113") LIMIT 1) AS "r9"("c125") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."document_change" AS "r13" WHERE "r13"."identifier" = "r3"."c10" AND "r13"."kind" = "r3"."c11" AND "r13"."prior" = "r7"."c66" LIMIT 1) AS "r12"("c142"))) OFFSET 0) AS "r6"("c179", "c180", "c181", "c182", "c183", "c184", "c185", "c186", "c187", "c188")) AS "r2"("c202", "c203", "c204", "c205", "c206", "c207", "c208", "c209", "c210", "c211") CROSS JOIN LATERAL (SELECT "r15"."ctid" FROM "timeback"."__stored_m6khcolnjh" AS "r15" WHERE "r15"."at" = "r2"."c202" AND "r15"."created" = "r2"."c203" AND "r15"."identifier" = "r2"."c204" AND "r15"."kind" = "r2"."c205" AND "r15"."metadata_seq" = "r2"."c206" AND "r15"."owner_seq" = "r2"."c207" AND "r15"."revision" = "r2"."c208" AND "r15"."seq" = "r2"."c209" AND "r15"."standing" = "r2"."c210" AND "r15"."version" = "r2"."c211" LIMIT 1) AS "r14"("ctid")) AS "r1"("c1") WHERE "r16"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_current_change_mlq6bzgpxb"("qti"."__delta_news_document_change_djsghn7fvb"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_n4gcwodvv7"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
BEGIN
  IF 5::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_change_varizud3bn"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_document_change_djsghn7fvb"; ELSE "__delta_news_document_change_djsghn7fvb" := '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN PERFORM "qti"."__upkeep_current_change_mlq6bzgpxb"("__delta_news_document_change_djsghn7fvb"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN PERFORM "qti"."__upkeep_current_change_xnjgewvmfq"("__delta_news_document_change_djsghn7fvb"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_n4gcwodvv7"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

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
  IF 11::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_v3rllobyj7"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_item_ref_trait_6tkjuswqfh"; ELSE "__delta_news_item_ref_trait_6tkjuswqfh" := '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]; END IF;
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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_42lob7emwg" FROM "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 4::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_42lob7emwg"[]), COALESCE((SELECT "r3"."c1" FROM (SELECT "r4"."__delta_news_typed_declaration_name_pfcbmlfi5x" FROM "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r4" WHERE "r4"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 17::smallint)] OFFSET 0) AS "r3"("c1")), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) INTO "__delta_news_document_42lob7emwg", "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF 9::smallint = ANY ("__tags") THEN SELECT "r5"."c1" FROM "qti"."__judge_net_interaction_chps3xmb72"("__tids", "__tags") AS "r5"("c1") INTO "__delta_news_interaction_bp63u7ovwb"; ELSE "__delta_news_interaction_bp63u7ovwb" := '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]; END IF;
  IF 10::smallint = ANY ("__tags") THEN SELECT "r6"."c1" FROM "qti"."__judge_net_item_mode_suhuca2vl3"("__tids", "__tags") AS "r6"("c1") INTO "__delta_news_item_mode_sygtrj6chp"; ELSE "__delta_news_item_mode_sygtrj6chp" := '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]; END IF;
  IF 21::smallint = ANY ("__tags") THEN SELECT "r7"."c1", "r7"."c2" FROM "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("__tids", "__tags") AS "r7"("c1", "c2") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; ELSE "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" := '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]; "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" := '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r8"."digest", "r8"."extractor", "r8"."identifier", "r8"."package", "r8"."path", "r8"."root", "r8"."__count")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r8" WHERE "r8"."root" = 0::smallint INTO "__selection_news_document_226zshumkx";
  SELECT COALESCE("pg_catalog"."array_agg"(("r9"."declaration_kind", "r9"."kind", "r9"."package", "r9"."path", "r9"."response_identifier", "r9"."start", "r9"."__count")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r9" WHERE "r9"."kind" = 21::smallint INTO "__selection_news_interaction_sanm5z4nlp";
  SELECT COALESCE("pg_catalog"."array_agg"(("r10"."adaptive", "r10"."has_template_processing", "r10"."package", "r10"."path", "r10"."root", "r10"."time_dependent", "r10"."__count")::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r10" WHERE "r10"."adaptive" = true INTO "__selection_news_item_mode_s4gje7i2ju";
  SELECT COALESCE("pg_catalog"."array_agg"(("r11"."adaptive", "r11"."has_template_processing", "r11"."package", "r11"."path", "r11"."root", "r11"."time_dependent", "r11"."__count")::"qti"."__delta_news_item_mode_sygtrj6chp"), '{}'::"qti"."__delta_news_item_mode_sygtrj6chp"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r11" WHERE "r11"."has_template_processing" = true INTO "__selection_news_item_mode_unpcmappkq";
  SELECT COALESCE("pg_catalog"."array_agg"(("r12"."base_type", "r12"."cardinality", "r12"."declaration_kind", "r12"."identifier", "r12"."package", "r12"."path", "r12"."start", "r12"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r12" WHERE "r12"."base_type" = 10::smallint INTO "__selection_news_typed_declaration_name_ahla3hwejn";
  IF "pg_catalog"."cardinality"("__selection_news_item_mode_s4gje7i2ju") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_unpcmappkq") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_sanm5z4nlp") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_ahla3hwejn") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_226zshumkx") > 0 THEN PERFORM "qti"."__upkeep_item_trait_2f4kdgskqm"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7", "__selection_news_document_226zshumkx", "__selection_news_interaction_sanm5z4nlp", "__selection_news_item_mode_s4gje7i2ju", "__selection_news_item_mode_unpcmappkq", "__selection_news_typed_declaration_name_ahla3hwejn"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_rfl7jytaf2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_body_slot_qkehgkkry3" (
  "__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_body_slot_qkehgkkry3" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_body_slot_enmoap45m6"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_body_slot_qkehgkkry3" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_body_slot_enmoap45m6"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_choice_rename_m6adxrdp4x" (
  "__delta_news_choice_rename_upimyw23ck" "qti"."__delta_news_choice_rename_upimyw23ck"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_choice_rename_m6adxrdp4x" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_choice_rename_524nlik77a"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_choice_rename_m6adxrdp4x" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_choice_rename_524nlik77a"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_current_change_hqxq74cd6j" (
  "__delta_olds_current_change_iizbwnx7jd" "qti"."__delta_olds_current_change_iizbwnx7jd"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_current_change_hqxq74cd6j" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_current_change_els2o3i2m7"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_current_change_hqxq74cd6j" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_current_change_els2o3i2m7"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_change_hoqfw4ntpo" (
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_change_hoqfw4ntpo" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_change_uwhqkczlim"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_change_uwhqkczlim"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_key_wgr3owf6rf" (
  "__delta_news_document_key_52jusv353g" "qti"."__delta_news_document_key_52jusv353g"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_key_wgr3owf6rf" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_key_yoqj6ntf2z"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_key_wgr3owf6rf" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_key_yoqj6ntf2z"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_reference_ytgl6ckjra" (
  "__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_reference_ytgl6ckjra" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_reference_zzh7acqcoj"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_reference_zzh7acqcoj"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_version_a6vpv3va6y" (
  "__delta_news_document_version_a5qne56x5o" "qti"."__delta_news_document_version_a5qne56x5o"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_version_a6vpv3va6y" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_version_qfuarbshmb"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_version_a6vpv3va6y" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_version_qfuarbshmb"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_json_slot_jdzkje7ffr" (
  "__delta_news_json_slot_xfj3xmcc5q" "qti"."__delta_news_json_slot_xfj3xmcc5q"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_json_slot_jdzkje7ffr" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_json_slot_xcz62zxaa2"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_json_slot_jdzkje7ffr" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_json_slot_xcz62zxaa2"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_package_bundle_3luao35amd" (
  "__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_package_bundle_3luao35amd" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_package_bundle_5syq4nnaha"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_package_bundle_3luao35amd" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_package_bundle_5syq4nnaha"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_version_body_hprhtkammz" (
  "__delta_news_version_body_csnioqii46" "qti"."__delta_news_version_body_csnioqii46"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_version_body_hprhtkammz" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_version_body_v3wce4eumb"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_version_body_hprhtkammz" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_version_body_v3wce4eumb"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_version_document_mrmrbuw567" (
  "__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_version_document_mrmrbuw567" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_version_document_zzpdihv4zl"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_version_document_mrmrbuw567" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_version_document_zzpdihv4zl"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_xml_slot_apdrhufnuf" (
  "__delta_news_xml_slot_pfzp565hux" "qti"."__delta_news_xml_slot_pfzp565hux"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_xml_slot_apdrhufnuf" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_xml_slot_eggp3qqpld"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_xml_slot_apdrhufnuf" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_xml_slot_eggp3qqpld"("pg_catalog"."tid"[]) FROM PUBLIC;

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
  INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r1" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r1"."ctid", "r1"."__last" INTO "__slot", "__head";
  IF "pg_catalog"."num_nonnulls"("__head") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r2" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r2"."__last") = 0 RETURNING "r2"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__head") RETURNING "r3"."ctid" INTO "__slot"; END IF;
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r4"("c1", "c2", "c3", "c4") AS ( SELECT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4" FROM (SELECT "r6"."ctid", "r6"."__of", "r6"."__prev", "r6"."__at" FROM "qti"."__judge_log_aidhm3y3zf" AS "r6" WHERE "r6"."ctid" = "__head" AND "pg_catalog"."num_nonnulls"("__head") > 0 OFFSET 0) AS "r5"("c1", "c2", "c3", "c4") UNION ALL SELECT "r7"."c1", "r7"."c2", "r7"."c3", "r7"."c4" FROM (SELECT "r9"."ctid", "r9"."__of", "r9"."__prev", "r9"."__at" FROM "r4" AS "r8" CROSS JOIN "qti"."__judge_log_aidhm3y3zf" AS "r9" WHERE "r9"."ctid" = "r8"."c3" AND "pg_catalog"."num_nonnulls"("r8"."c3") > 0 OFFSET 0) AS "r7"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r10"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c2"), '{}'::smallint[]) FROM "r4" AS "r10" INTO "__links", "__tids", "__tags";
  FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r11"("c1") LOOP IF "__tag" < 11::smallint THEN IF "__tag" < 5::smallint THEN IF "__tag" < 2::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{16}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; ELSE IF "__tag" < 3::smallint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE IF "__tag" < 4::smallint THEN "__due" := "__due" || '{7}'::smallint[]; ELSE "__due" := "__due" || '{3,9}'::smallint[]; SELECT "qti"."__judge_net_document_txtjvfh62m"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 4::smallint || "__netted_tags"; END IF; END IF; END IF; ELSE IF "__tag" < 8::smallint THEN IF "__tag" < 6::smallint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE IF "__tag" < 7::smallint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{4}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 9::smallint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE IF "__tag" < 10::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; ELSE IF "__tag" < 16::smallint THEN IF "__tag" < 13::smallint THEN IF "__tag" < 12::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{13}'::smallint[]; END IF; ELSE IF "__tag" < 14::smallint THEN "__due" := "__due" || '{11,14}'::smallint[]; SELECT "qti"."__judge_net_item_trait_h3o2xjqh5g"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 13::smallint || "__netted_tags"; ELSE IF "__tag" < 15::smallint THEN "__due" := "__due" || '{17}'::smallint[]; ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 19::smallint THEN IF "__tag" < 17::smallint THEN "__due" := "__due" || '{12}'::smallint[]; ELSE IF "__tag" < 18::smallint THEN "__due" := "__due" || '{1,3}'::smallint[]; SELECT "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 17::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{18}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 20::smallint THEN "__due" := "__due" || '{15}'::smallint[]; ELSE IF "__tag" < 21::smallint THEN "__due" := "__due" || '{19}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; END IF; END LOOP;
  "__seen" := "__head";
  IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF;
  PERFORM "r12"."c5" FROM (SELECT "qti"."__borrow"("pg_catalog"."array_agg"("r13"."c1" ORDER BY "r13"."c3", "r13"."c1"), "pg_catalog"."array_agg"("r13"."c2" ORDER BY "r13"."c3", "r13"."c1"))::"pg_catalog"."text" FROM (SELECT "r14"."c1", "pg_catalog"."bool_or"("r14"."c2"), "r14"."c3", true FROM (SELECT "r17"."c1", true, ('{0,1,2,3,4,5,6}'::bigint[])[("r17"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__links") AS "r15"("c1") CROSS JOIN "qti"."__judge_log_aidhm3y3zf" AS "r16" CROSS JOIN LATERAL "pg_catalog"."unnest"("r16"."__locks") AS "r17"("c1") WHERE "r16"."ctid" = "r15"."c1" OFFSET 0) AS "r14"("c1", "c2", "c3") GROUP BY "r14"."c1", "r14"."c3") AS "r13"("c1", "c2", "c3", "c4") GROUP BY "r13"."c4") AS "r12"("c5");
  FOR "__lo", "__hi", "__again" IN SELECT ('{0,3,4}'::smallint[])["r18"."c1"] AS "c2", ('{3,4,20}'::smallint[])["r18"."c1"] AS "c3", ('{true,true,false}'::boolean[])["r18"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r18"("c1") ORDER BY "r18"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r19"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r19"("c1") WHERE "r19"."c1" >= "__lo" AND "r19"."c1" < "__hi" ORDER BY "r19"."c1" LOOP IF "__part" < 10::smallint THEN IF "__part" < 5::smallint THEN IF "__part" < 2::smallint THEN IF "__part" < 1::smallint THEN PERFORM "qti"."__judge_document_change_n4gcwodvv7"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_typed_declaration_name_y3iipjxnp2"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 3::smallint THEN PERFORM "qti"."__judge_item_ref_trait_rfjfd7qr52"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 4::smallint THEN PERFORM "qti"."__judge_canonical_232_fa_50_baa_3182_ee_rfl7jytaf2"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_document_reference_bkrnjjnmy3"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; ELSE IF "__part" < 7::smallint THEN IF "__part" < 6::smallint THEN PERFORM "qti"."__judge_package_bundle_szypknmcss"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_choice_rename_lefr5igs7e"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 8::smallint THEN PERFORM "qti"."__judge_declaration_name_eufo6vj5bg"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 9::smallint THEN PERFORM "qti"."__judge_current_change_2uhhdnashq"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_document_cvgutbhpxd"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; END IF; ELSE IF "__part" < 15::smallint THEN IF "__part" < 12::smallint THEN IF "__part" < 11::smallint THEN PERFORM "qti"."__judge_document_version_orwxdk42he"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_item_trait_xswmhjrjv6"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 13::smallint THEN PERFORM "qti"."__judge_test_member_dannsxufud"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 14::smallint THEN PERFORM "qti"."__judge_item_ref_trait_item_3loengf5we"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_item_trait_4bkwswybyt"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; ELSE IF "__part" < 17::smallint THEN IF "__part" < 16::smallint THEN PERFORM "qti"."__judge_version_document_dil7yjbcws"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_body_slot_olhbd6kpv4"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 18::smallint THEN PERFORM "qti"."__judge_json_slot_pzhj2f4va2"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 19::smallint THEN PERFORM "qti"."__judge_version_body_yttlsnlujd"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_xml_slot_2ovy542umy"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r20" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r20"."ctid", "r20"."__last" INTO "__slot", "__head"; "__head" := COALESCE("__head", "__slot"); WITH RECURSIVE "r21"("c1", "c2", "c3", "c4") AS ( SELECT "r22"."c1", "r22"."c2", "r22"."c3", "r22"."c4" FROM (SELECT "r23"."ctid", "r23"."__of", "r23"."__prev", "r23"."__at" FROM "qti"."__judge_log_aidhm3y3zf" AS "r23" WHERE "r23"."ctid" = "__head" AND "__head" <> "__seen" OFFSET 0) AS "r22"("c1", "c2", "c3", "c4") UNION ALL SELECT "r24"."c1", "r24"."c2", "r24"."c3", "r24"."c4" FROM (SELECT "r26"."ctid", "r26"."__of", "r26"."__prev", "r26"."__at" FROM "r21" AS "r25" CROSS JOIN "qti"."__judge_log_aidhm3y3zf" AS "r26" WHERE "r26"."ctid" = "r25"."c3" AND "r25"."c3" <> "__seen" OFFSET 0) AS "r24"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r27"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c2"), '{}'::smallint[]) FROM "r21" AS "r27" INTO "__walked_links", "__walked_tids", "__walked_tags"; "__links" := "__links" || "__walked_links"; "__tids" := "__tids" || "__walked_tids"; "__tags" := "__tags" || "__walked_tags"; FOR "__tag" IN SELECT DISTINCT "r28"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked_tags") AS "r28"("c1") LOOP IF "__tag" < 11::smallint THEN IF "__tag" < 5::smallint THEN IF "__tag" < 2::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{16}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; ELSE IF "__tag" < 3::smallint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE IF "__tag" < 4::smallint THEN "__due" := "__due" || '{7}'::smallint[]; ELSE "__due" := "__due" || '{3,9}'::smallint[]; SELECT "qti"."__judge_net_document_txtjvfh62m"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 4::smallint || "__netted_tags"; END IF; END IF; END IF; ELSE IF "__tag" < 8::smallint THEN IF "__tag" < 6::smallint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE IF "__tag" < 7::smallint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{4}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 9::smallint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE IF "__tag" < 10::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; ELSE IF "__tag" < 16::smallint THEN IF "__tag" < 13::smallint THEN IF "__tag" < 12::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{13}'::smallint[]; END IF; ELSE IF "__tag" < 14::smallint THEN "__due" := "__due" || '{11,14}'::smallint[]; SELECT "qti"."__judge_net_item_trait_h3o2xjqh5g"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 13::smallint || "__netted_tags"; ELSE IF "__tag" < 15::smallint THEN "__due" := "__due" || '{17}'::smallint[]; ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 19::smallint THEN IF "__tag" < 17::smallint THEN "__due" := "__due" || '{12}'::smallint[]; ELSE IF "__tag" < 18::smallint THEN "__due" := "__due" || '{1,3}'::smallint[]; SELECT "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 17::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{18}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 20::smallint THEN "__due" := "__due" || '{15}'::smallint[]; ELSE IF "__tag" < 21::smallint THEN "__due" := "__due" || '{19}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; END IF; END LOOP; "__seen" := "__head"; END IF; END LOOP;
  DELETE FROM "qti"."__judge_log_aidhm3y3zf" AS "r30" USING "pg_catalog"."unnest"("__links" || "__slot") AS "r29"("c1") WHERE "r30"."ctid" = "r29"."c1" ;
  FOR "__tag", "__cleared" IN SELECT "r31"."c2" AS "c1", "pg_catalog"."array_agg"("r31"."c1") AS "c2" FROM (SELECT "pg_catalog"."unnest"("__tids" || "__netted_tids") AS "c1", "pg_catalog"."unnest"("__tags" || "__netted_tags") AS "c2") AS "r31" GROUP BY "r31"."c2" LOOP IF "__tag" < 11::smallint THEN IF "__tag" < 5::smallint THEN IF "__tag" < 2::smallint THEN IF "__tag" < 1::smallint THEN PERFORM "qti"."__judge_clear_body_slot_enmoap45m6"("__cleared"); ELSE PERFORM "qti"."__judge_clear_choice_rename_524nlik77a"("__cleared"); END IF; ELSE IF "__tag" < 3::smallint THEN PERFORM "qti"."__judge_clear_current_change_els2o3i2m7"("__cleared"); ELSE IF "__tag" < 4::smallint THEN PERFORM "qti"."__judge_clear_declaration_name_k432xhdjwt"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_fzdl4qvaw6"("__cleared"); END IF; END IF; END IF; ELSE IF "__tag" < 8::smallint THEN IF "__tag" < 6::smallint THEN PERFORM "qti"."__judge_clear_document_change_uwhqkczlim"("__cleared"); ELSE IF "__tag" < 7::smallint THEN PERFORM "qti"."__judge_clear_document_key_yoqj6ntf2z"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_reference_zzh7acqcoj"("__cleared"); END IF; END IF; ELSE IF "__tag" < 9::smallint THEN PERFORM "qti"."__judge_clear_document_version_qfuarbshmb"("__cleared"); ELSE IF "__tag" < 10::smallint THEN PERFORM "qti"."__judge_clear_interaction_c3dwaazpsr"("__cleared"); ELSE PERFORM "qti"."__judge_clear_item_mode_2qwb6m63i5"("__cleared"); END IF; END IF; END IF; END IF; ELSE IF "__tag" < 16::smallint THEN IF "__tag" < 13::smallint THEN IF "__tag" < 12::smallint THEN PERFORM "qti"."__judge_clear_item_ref_trait_2xenlqluoy"("__cleared"); ELSE PERFORM "qti"."__judge_clear_item_ref_trait_item_rsghtnktt6"("__cleared"); END IF; ELSE IF "__tag" < 14::smallint THEN PERFORM "qti"."__judge_clear_item_trait_i5qjvvmahx"("__cleared"); ELSE IF "__tag" < 15::smallint THEN PERFORM "qti"."__judge_clear_json_slot_xcz62zxaa2"("__cleared"); ELSE PERFORM "qti"."__judge_clear_package_bundle_5syq4nnaha"("__cleared"); END IF; END IF; END IF; ELSE IF "__tag" < 19::smallint THEN IF "__tag" < 17::smallint THEN PERFORM "qti"."__judge_clear_test_member_jh6ipb2r5u"("__cleared"); ELSE IF "__tag" < 18::smallint THEN PERFORM "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("__cleared"); ELSE PERFORM "qti"."__judge_clear_version_body_v3wce4eumb"("__cleared"); END IF; END IF; ELSE IF "__tag" < 20::smallint THEN PERFORM "qti"."__judge_clear_version_document_zzpdihv4zl"("__cleared"); ELSE IF "__tag" < 21::smallint THEN PERFORM "qti"."__judge_clear_xml_slot_eggp3qqpld"("__cleared"); ELSE PERFORM "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("__cleared"); END IF; END IF; END IF; END IF; END IF; END LOOP;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_log_aidhm3y3zf" (
  "__xact" pg_catalog.xid8,
  "__moved" boolean,
  "__last" pg_catalog.tid,
  "__prev" pg_catalog.tid,
  "__of" smallint,
  "__locks" pg_catalog.int8[],
  "__at" pg_catalog.tid,
  CONSTRAINT "__judge_slot_s6hr6tqrwc" UNIQUE ("__xact", "__moved")
);

REVOKE ALL ON TABLE "qti"."__judge_log_aidhm3y3zf" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "qti"."__judge_log_aidhm3y3zf"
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r5" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r5" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version", (-1)::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "olds" AS "r1" INTO "__delta_news_document_change_djsghn7fvb";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r2" ("__delta_news_document_change_djsghn7fvb") VALUES ("__delta_news_document_change_djsghn7fvb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "news" AS "r1" INTO "__delta_news_document_change_djsghn7fvb";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r2" ("__delta_news_document_change_djsghn7fvb") VALUES ("__delta_news_document_change_djsghn7fvb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at" AND "r2"."created" = "r1"."created" AND "r2"."metadata_seq" = "r1"."metadata_seq" AND "r2"."owner_seq" = "r1"."owner_seq" AND "r2"."prior" = "r1"."prior" AND "r2"."revision" = "r1"."revision" AND "r2"."seq" = "r1"."seq" AND "r2"."standing" = "r1"."standing" AND "r2"."version" = "r1"."version") INTO "__delta_news_document_change_djsghn7fvb";
  SELECT "__delta_news_document_change_djsghn7fvb" || COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."standing", "r3"."version", (-1)::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."at" = "r3"."at" AND "r4"."created" = "r3"."created" AND "r4"."metadata_seq" = "r3"."metadata_seq" AND "r4"."owner_seq" = "r3"."owner_seq" AND "r4"."prior" = "r3"."prior" AND "r4"."revision" = "r3"."revision" AND "r4"."seq" = "r3"."seq" AND "r4"."standing" = "r3"."standing" AND "r4"."version" = "r3"."version") INTO "__delta_news_document_change_djsghn7fvb";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r5" ("__delta_news_document_change_djsghn7fvb") VALUES ("__delta_news_document_change_djsghn7fvb") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r5" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r5" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r5" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r5" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r5" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", (-1)::smallint)::"qti"."__delta_news_body_slot_22e7xcfj55"), '{}'::"qti"."__delta_news_body_slot_22e7xcfj55"[]) FROM "olds" AS "r1" INTO "__delta_news_body_slot_22e7xcfj55";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_22e7xcfj55") > 0 THEN INSERT INTO "qti"."__judge_rows_body_slot_qkehgkkry3" AS "r2" ("__delta_news_body_slot_22e7xcfj55") VALUES ("__delta_news_body_slot_22e7xcfj55") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", 1::smallint)::"qti"."__delta_news_body_slot_22e7xcfj55"), '{}'::"qti"."__delta_news_body_slot_22e7xcfj55"[]) FROM "news" AS "r1" INTO "__delta_news_body_slot_22e7xcfj55";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_22e7xcfj55") > 0 THEN INSERT INTO "qti"."__judge_rows_body_slot_qkehgkkry3" AS "r2" ("__delta_news_body_slot_22e7xcfj55") VALUES ("__delta_news_body_slot_22e7xcfj55") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_update_bzp4d5wirh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_body_slot_22e7xcfj55" "qti"."__delta_news_body_slot_22e7xcfj55"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", 1::smallint)::"qti"."__delta_news_body_slot_22e7xcfj55"), '{}'::"qti"."__delta_news_body_slot_22e7xcfj55"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."body_digest" = "r1"."body_digest" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_body_slot_22e7xcfj55";
  SELECT "__delta_news_body_slot_22e7xcfj55" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."body_digest", "r3"."encoding", "r3"."from", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."units", (-1)::smallint)::"qti"."__delta_news_body_slot_22e7xcfj55"), '{}'::"qti"."__delta_news_body_slot_22e7xcfj55"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."body_digest" = "r3"."body_digest" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_body_slot_22e7xcfj55";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_22e7xcfj55") > 0 THEN INSERT INTO "qti"."__judge_rows_body_slot_qkehgkkry3" AS "r5" ("__delta_news_body_slot_22e7xcfj55") VALUES ("__delta_news_body_slot_22e7xcfj55") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_update_bzp4d5wirh"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r3" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 21::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r2" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 21::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r7" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") RETURNING "r7"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 21::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_choice_rename_upimyw23ck" "qti"."__delta_news_choice_rename_upimyw23ck"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", (-1)::smallint)::"qti"."__delta_news_choice_rename_upimyw23ck"), '{}'::"qti"."__delta_news_choice_rename_upimyw23ck"[]) FROM "olds" AS "r1" INTO "__delta_news_choice_rename_upimyw23ck";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_upimyw23ck") > 0 THEN INSERT INTO "qti"."__judge_rows_choice_rename_m6adxrdp4x" AS "r2" ("__delta_news_choice_rename_upimyw23ck") VALUES ("__delta_news_choice_rename_upimyw23ck") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_choice_rename_upimyw23ck" "qti"."__delta_news_choice_rename_upimyw23ck"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", 1::smallint)::"qti"."__delta_news_choice_rename_upimyw23ck"), '{}'::"qti"."__delta_news_choice_rename_upimyw23ck"[]) FROM "news" AS "r1" INTO "__delta_news_choice_rename_upimyw23ck";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_upimyw23ck") > 0 THEN INSERT INTO "qti"."__judge_rows_choice_rename_m6adxrdp4x" AS "r2" ("__delta_news_choice_rename_upimyw23ck") VALUES ("__delta_news_choice_rename_upimyw23ck") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_choice_rename_upimyw23ck" "qti"."__delta_news_choice_rename_upimyw23ck"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", 1::smallint)::"qti"."__delta_news_choice_rename_upimyw23ck"), '{}'::"qti"."__delta_news_choice_rename_upimyw23ck"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."response" = "r1"."response" AND "r2"."old" = "r1"."old") INTO "__delta_news_choice_rename_upimyw23ck";
  SELECT "__delta_news_choice_rename_upimyw23ck" || COALESCE("pg_catalog"."array_agg"(("r3"."fresh", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."old", "r3"."response", (-1)::smallint)::"qti"."__delta_news_choice_rename_upimyw23ck"), '{}'::"qti"."__delta_news_choice_rename_upimyw23ck"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."response" = "r3"."response" AND "r4"."old" = "r3"."old") INTO "__delta_news_choice_rename_upimyw23ck";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_upimyw23ck") > 0 THEN INSERT INTO "qti"."__judge_rows_choice_rename_m6adxrdp4x" AS "r5" ("__delta_news_choice_rename_upimyw23ck") VALUES ("__delta_news_choice_rename_upimyw23ck") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_current_change_iizbwnx7jd" "qti"."__delta_olds_current_change_iizbwnx7jd"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version")::"qti"."__delta_olds_current_change_iizbwnx7jd"), '{}'::"qti"."__delta_olds_current_change_iizbwnx7jd"[]) FROM "olds" AS "r1" INTO "__delta_olds_current_change_iizbwnx7jd";
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_iizbwnx7jd") > 0 THEN INSERT INTO "qti"."__judge_rows_current_change_hqxq74cd6j" AS "r2" ("__delta_olds_current_change_iizbwnx7jd") VALUES ("__delta_olds_current_change_iizbwnx7jd") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_olds_current_change_iizbwnx7jd" "qti"."__delta_olds_current_change_iizbwnx7jd"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version")::"qti"."__delta_olds_current_change_iizbwnx7jd"), '{}'::"qti"."__delta_olds_current_change_iizbwnx7jd"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at") INTO "__delta_olds_current_change_iizbwnx7jd";
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_iizbwnx7jd") > 0 THEN INSERT INTO "qti"."__judge_rows_current_change_hqxq74cd6j" AS "r3" ("__delta_olds_current_change_iizbwnx7jd") VALUES ("__delta_olds_current_change_iizbwnx7jd") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r5" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r5" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version", (-1)::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "olds" AS "r1" INTO "__delta_news_document_change_djsghn7fvb";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r2" ("__delta_news_document_change_djsghn7fvb") VALUES ("__delta_news_document_change_djsghn7fvb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_djsghn7fvb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "news" AS "r1" INTO "__delta_news_document_change_djsghn7fvb";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r2" ("__delta_news_document_change_djsghn7fvb") VALUES ("__delta_news_document_change_djsghn7fvb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_djsghn7fvb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_update_glrxqqocah"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_document_change_djsghn7fvb" "qti"."__delta_news_document_change_djsghn7fvb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at" AND "r2"."created" = "r1"."created" AND "r2"."metadata_seq" = "r1"."metadata_seq" AND "r2"."owner_seq" = "r1"."owner_seq" AND "r2"."prior" = "r1"."prior" AND "r2"."revision" = "r1"."revision" AND "r2"."seq" = "r1"."seq" AND "r2"."standing" = "r1"."standing" AND "r2"."version" = "r1"."version") INTO "__delta_news_document_change_djsghn7fvb";
  SELECT "__delta_news_document_change_djsghn7fvb" || COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."standing", "r3"."version", (-1)::smallint)::"qti"."__delta_news_document_change_djsghn7fvb"), '{}'::"qti"."__delta_news_document_change_djsghn7fvb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."at" = "r3"."at" AND "r4"."created" = "r3"."created" AND "r4"."metadata_seq" = "r3"."metadata_seq" AND "r4"."owner_seq" = "r3"."owner_seq" AND "r4"."prior" = "r3"."prior" AND "r4"."revision" = "r3"."revision" AND "r4"."seq" = "r3"."seq" AND "r4"."standing" = "r3"."standing" AND "r4"."version" = "r3"."version") INTO "__delta_news_document_change_djsghn7fvb";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_djsghn7fvb") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_hoqfw4ntpo" AS "r5" ("__delta_news_document_change_djsghn7fvb") VALUES ("__delta_news_document_change_djsghn7fvb") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_djsghn7fvb") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_update_glrxqqocah"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_key_52jusv353g" "qti"."__delta_news_document_key_52jusv353g"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."floor", "r1"."identifier", "r1"."kind", "r1"."name", (-1)::smallint)::"qti"."__delta_news_document_key_52jusv353g"), '{}'::"qti"."__delta_news_document_key_52jusv353g"[]) FROM "olds" AS "r1" INTO "__delta_news_document_key_52jusv353g";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_52jusv353g") > 0 THEN INSERT INTO "qti"."__judge_rows_document_key_wgr3owf6rf" AS "r2" ("__delta_news_document_key_52jusv353g") VALUES ("__delta_news_document_key_52jusv353g") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_key_52jusv353g" "qti"."__delta_news_document_key_52jusv353g"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."floor", "r1"."identifier", "r1"."kind", "r1"."name", 1::smallint)::"qti"."__delta_news_document_key_52jusv353g"), '{}'::"qti"."__delta_news_document_key_52jusv353g"[]) FROM "news" AS "r1" INTO "__delta_news_document_key_52jusv353g";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_52jusv353g") > 0 THEN INSERT INTO "qti"."__judge_rows_document_key_wgr3owf6rf" AS "r2" ("__delta_news_document_key_52jusv353g") VALUES ("__delta_news_document_key_52jusv353g") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_key_52jusv353g" "qti"."__delta_news_document_key_52jusv353g"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."floor", "r1"."identifier", "r1"."kind", "r1"."name", 1::smallint)::"qti"."__delta_news_document_key_52jusv353g"), '{}'::"qti"."__delta_news_document_key_52jusv353g"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_document_key_52jusv353g";
  SELECT "__delta_news_document_key_52jusv353g" || COALESCE("pg_catalog"."array_agg"(("r3"."floor", "r3"."identifier", "r3"."kind", "r3"."name", (-1)::smallint)::"qti"."__delta_news_document_key_52jusv353g"), '{}'::"qti"."__delta_news_document_key_52jusv353g"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_document_key_52jusv353g";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_52jusv353g") > 0 THEN INSERT INTO "qti"."__judge_rows_document_key_wgr3owf6rf" AS "r5" ("__delta_news_document_key_52jusv353g") VALUES ("__delta_news_document_key_52jusv353g") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_reference_delete_vqsw7hukz3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."scope", "r1"."start", (-1)::smallint)::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM "olds" AS "r1" INTO "__delta_news_document_reference_yss2pxebe5";
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_yss2pxebe5") > 0 THEN INSERT INTO "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r2" ("__delta_news_document_reference_yss2pxebe5") VALUES ("__delta_news_document_reference_yss2pxebe5") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_reference_delete_vqsw7hukz3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_reference_insert_ask5fcght4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."scope", "r1"."start", 1::smallint)::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM "news" AS "r1" INTO "__delta_news_document_reference_yss2pxebe5";
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_yss2pxebe5") > 0 THEN INSERT INTO "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r2" ("__delta_news_document_reference_yss2pxebe5") VALUES ("__delta_news_document_reference_yss2pxebe5") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_reference_insert_ask5fcght4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_reference_update_byqlbyb5qk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."scope", "r1"."start", 1::smallint)::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."name" = "r1"."name" AND "r2"."scope" = "r1"."scope") INTO "__delta_news_document_reference_yss2pxebe5";
  SELECT "__delta_news_document_reference_yss2pxebe5" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."scope", "r3"."start", (-1)::smallint)::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."name" = "r3"."name" AND "r4"."scope" = "r3"."scope") INTO "__delta_news_document_reference_yss2pxebe5";
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_yss2pxebe5") > 0 THEN INSERT INTO "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r5" ("__delta_news_document_reference_yss2pxebe5") VALUES ("__delta_news_document_reference_yss2pxebe5") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_reference_update_byqlbyb5qk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_version_a5qne56x5o" "qti"."__delta_news_document_version_a5qne56x5o"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", (-1)::smallint)::"qti"."__delta_news_document_version_a5qne56x5o"), '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]) FROM "olds" AS "r1" INTO "__delta_news_document_version_a5qne56x5o";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_a5qne56x5o") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_a6vpv3va6y" AS "r2" ("__delta_news_document_version_a5qne56x5o") VALUES ("__delta_news_document_version_a5qne56x5o") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_version_a5qne56x5o" "qti"."__delta_news_document_version_a5qne56x5o"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", 1::smallint)::"qti"."__delta_news_document_version_a5qne56x5o"), '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]) FROM "news" AS "r1" INTO "__delta_news_document_version_a5qne56x5o";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_a5qne56x5o") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_a6vpv3va6y" AS "r2" ("__delta_news_document_version_a5qne56x5o") VALUES ("__delta_news_document_version_a5qne56x5o") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_version_a5qne56x5o" "qti"."__delta_news_document_version_a5qne56x5o"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", 1::smallint)::"qti"."__delta_news_document_version_a5qne56x5o"), '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."content" = "r1"."content") INTO "__delta_news_document_version_a5qne56x5o";
  SELECT "__delta_news_document_version_a5qne56x5o" || COALESCE("pg_catalog"."array_agg"(("r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", (-1)::smallint)::"qti"."__delta_news_document_version_a5qne56x5o"), '{}'::"qti"."__delta_news_document_version_a5qne56x5o"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."content" = "r3"."content") INTO "__delta_news_document_version_a5qne56x5o";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_a5qne56x5o") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_a6vpv3va6y" AS "r5" ("__delta_news_document_version_a5qne56x5o") VALUES ("__delta_news_document_version_a5qne56x5o") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 9::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 9::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 9::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 9::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r5" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 9::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 9::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 10::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 10::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r2" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 10::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 10::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_sygtrj6chp") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_ouxqvl57ae" AS "r5" ("__delta_news_item_mode_sygtrj6chp") VALUES ("__delta_news_item_mode_sygtrj6chp") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_sygtrj6chp") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 10::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 10::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 11::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 11::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 11::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 11::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r5" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 11::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 11::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r5" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r3" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" ("__delta_news_item_trait_56g4xjo4b4") VALUES ("__delta_news_item_trait_56g4xjo4b4") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r7" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r7"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_xfj3xmcc5q" "qti"."__delta_news_json_slot_xfj3xmcc5q"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_xfj3xmcc5q"), '{}'::"qti"."__delta_news_json_slot_xfj3xmcc5q"[]) FROM "olds" AS "r1" INTO "__delta_news_json_slot_xfj3xmcc5q";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_xfj3xmcc5q") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_jdzkje7ffr" AS "r2" ("__delta_news_json_slot_xfj3xmcc5q") VALUES ("__delta_news_json_slot_xfj3xmcc5q") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_xfj3xmcc5q" "qti"."__delta_news_json_slot_xfj3xmcc5q"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_xfj3xmcc5q"), '{}'::"qti"."__delta_news_json_slot_xfj3xmcc5q"[]) FROM "news" AS "r1" INTO "__delta_news_json_slot_xfj3xmcc5q";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_xfj3xmcc5q") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_jdzkje7ffr" AS "r2" ("__delta_news_json_slot_xfj3xmcc5q") VALUES ("__delta_news_json_slot_xfj3xmcc5q") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_json_slot_xfj3xmcc5q" "qti"."__delta_news_json_slot_xfj3xmcc5q"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_xfj3xmcc5q"), '{}'::"qti"."__delta_news_json_slot_xfj3xmcc5q"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_json_slot_xfj3xmcc5q";
  SELECT "__delta_news_json_slot_xfj3xmcc5q" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."from", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."units", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_xfj3xmcc5q"), '{}'::"qti"."__delta_news_json_slot_xfj3xmcc5q"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_json_slot_xfj3xmcc5q";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_xfj3xmcc5q") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_jdzkje7ffr" AS "r5" ("__delta_news_json_slot_xfj3xmcc5q") VALUES ("__delta_news_json_slot_xfj3xmcc5q") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_package_bundle_delete_gww3d2blty"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."bundle", "r1"."package", (-1)::smallint)::"qti"."__delta_news_package_bundle_iymkkn5qgb"), '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM "olds" AS "r1" INTO "__delta_news_package_bundle_iymkkn5qgb";
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN INSERT INTO "qti"."__judge_rows_package_bundle_3luao35amd" AS "r2" ("__delta_news_package_bundle_iymkkn5qgb") VALUES ("__delta_news_package_bundle_iymkkn5qgb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_package_bundle_delete_gww3d2blty"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_package_bundle_insert_wrm5r6goct"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."bundle", "r1"."package", 1::smallint)::"qti"."__delta_news_package_bundle_iymkkn5qgb"), '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM "news" AS "r1" INTO "__delta_news_package_bundle_iymkkn5qgb";
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN INSERT INTO "qti"."__judge_rows_package_bundle_3luao35amd" AS "r2" ("__delta_news_package_bundle_iymkkn5qgb") VALUES ("__delta_news_package_bundle_iymkkn5qgb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_package_bundle_insert_wrm5r6goct"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."bundle", "r1"."package", 1::smallint)::"qti"."__delta_news_package_bundle_iymkkn5qgb"), '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package") INTO "__delta_news_package_bundle_iymkkn5qgb";
  SELECT "__delta_news_package_bundle_iymkkn5qgb" || COALESCE("pg_catalog"."array_agg"(("r3"."bundle", "r3"."package", (-1)::smallint)::"qti"."__delta_news_package_bundle_iymkkn5qgb"), '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package") INTO "__delta_news_package_bundle_iymkkn5qgb";
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN INSERT INTO "qti"."__judge_rows_package_bundle_3luao35amd" AS "r5" ("__delta_news_package_bundle_iymkkn5qgb") VALUES ("__delta_news_package_bundle_iymkkn5qgb") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 16::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 16::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 16::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 16::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r5" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 16::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 16::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 17::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 17::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 17::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 17::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r5" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 17::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 17::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_body_delete_3iqzvhwghf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_version_body_csnioqii46" "qti"."__delta_news_version_body_csnioqii46"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."identifier", "r1"."kind", "r1"."number", (-1)::smallint)::"qti"."__delta_news_version_body_csnioqii46"), '{}'::"qti"."__delta_news_version_body_csnioqii46"[]) FROM "olds" AS "r1" INTO "__delta_news_version_body_csnioqii46";
  IF "pg_catalog"."cardinality"("__delta_news_version_body_csnioqii46") > 0 THEN INSERT INTO "qti"."__judge_rows_version_body_hprhtkammz" AS "r2" ("__delta_news_version_body_csnioqii46") VALUES ("__delta_news_version_body_csnioqii46") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 18::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_body_delete_3iqzvhwghf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_body_insert_pezqngryji"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_version_body_csnioqii46" "qti"."__delta_news_version_body_csnioqii46"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."identifier", "r1"."kind", "r1"."number", 1::smallint)::"qti"."__delta_news_version_body_csnioqii46"), '{}'::"qti"."__delta_news_version_body_csnioqii46"[]) FROM "news" AS "r1" INTO "__delta_news_version_body_csnioqii46";
  IF "pg_catalog"."cardinality"("__delta_news_version_body_csnioqii46") > 0 THEN INSERT INTO "qti"."__judge_rows_version_body_hprhtkammz" AS "r2" ("__delta_news_version_body_csnioqii46") VALUES ("__delta_news_version_body_csnioqii46") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 18::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_body_insert_pezqngryji"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_body_update_skb3xfkfep"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_version_body_csnioqii46" "qti"."__delta_news_version_body_csnioqii46"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."identifier", "r1"."kind", "r1"."number", 1::smallint)::"qti"."__delta_news_version_body_csnioqii46"), '{}'::"qti"."__delta_news_version_body_csnioqii46"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."body_digest" = "r1"."body_digest") INTO "__delta_news_version_body_csnioqii46";
  SELECT "__delta_news_version_body_csnioqii46" || COALESCE("pg_catalog"."array_agg"(("r3"."body_digest", "r3"."identifier", "r3"."kind", "r3"."number", (-1)::smallint)::"qti"."__delta_news_version_body_csnioqii46"), '{}'::"qti"."__delta_news_version_body_csnioqii46"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."body_digest" = "r3"."body_digest") INTO "__delta_news_version_body_csnioqii46";
  IF "pg_catalog"."cardinality"("__delta_news_version_body_csnioqii46") > 0 THEN INSERT INTO "qti"."__judge_rows_version_body_hprhtkammz" AS "r5" ("__delta_news_version_body_csnioqii46") VALUES ("__delta_news_version_body_csnioqii46") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 18::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_body_update_skb3xfkfep"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", (-1)::smallint)::"qti"."__delta_news_version_document_a2sefvnmby"), '{}'::"qti"."__delta_news_version_document_a2sefvnmby"[]) FROM "olds" AS "r1" INTO "__delta_news_version_document_a2sefvnmby";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_a2sefvnmby") > 0 THEN INSERT INTO "qti"."__judge_rows_version_document_mrmrbuw567" AS "r2" ("__delta_news_version_document_a2sefvnmby") VALUES ("__delta_news_version_document_a2sefvnmby") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 19::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_version_document_a2sefvnmby"), '{}'::"qti"."__delta_news_version_document_a2sefvnmby"[]) FROM "news" AS "r1" INTO "__delta_news_version_document_a2sefvnmby";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_a2sefvnmby") > 0 THEN INSERT INTO "qti"."__judge_rows_version_document_mrmrbuw567" AS "r2" ("__delta_news_version_document_a2sefvnmby") VALUES ("__delta_news_version_document_a2sefvnmby") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 19::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_update_oab6zail22"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_version_document_a2sefvnmby" "qti"."__delta_news_version_document_a2sefvnmby"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_version_document_a2sefvnmby"), '{}'::"qti"."__delta_news_version_document_a2sefvnmby"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."digest" = "r1"."digest" AND "r2"."extractor" = "r1"."extractor" AND "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path") INTO "__delta_news_version_document_a2sefvnmby";
  SELECT "__delta_news_version_document_a2sefvnmby" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."kind", "r3"."name", "r3"."number", "r3"."package", "r3"."path", (-1)::smallint)::"qti"."__delta_news_version_document_a2sefvnmby"), '{}'::"qti"."__delta_news_version_document_a2sefvnmby"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."digest" = "r3"."digest" AND "r4"."extractor" = "r3"."extractor" AND "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path") INTO "__delta_news_version_document_a2sefvnmby";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_a2sefvnmby") > 0 THEN INSERT INTO "qti"."__judge_rows_version_document_mrmrbuw567" AS "r5" ("__delta_news_version_document_a2sefvnmby") VALUES ("__delta_news_version_document_a2sefvnmby") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 19::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_update_oab6zail22"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_pfzp565hux" "qti"."__delta_news_xml_slot_pfzp565hux"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_pfzp565hux"), '{}'::"qti"."__delta_news_xml_slot_pfzp565hux"[]) FROM "olds" AS "r1" INTO "__delta_news_xml_slot_pfzp565hux";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_pfzp565hux") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_apdrhufnuf" AS "r2" ("__delta_news_xml_slot_pfzp565hux") VALUES ("__delta_news_xml_slot_pfzp565hux") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 20::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_pfzp565hux" "qti"."__delta_news_xml_slot_pfzp565hux"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_pfzp565hux"), '{}'::"qti"."__delta_news_xml_slot_pfzp565hux"[]) FROM "news" AS "r1" INTO "__delta_news_xml_slot_pfzp565hux";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_pfzp565hux") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_apdrhufnuf" AS "r2" ("__delta_news_xml_slot_pfzp565hux") VALUES ("__delta_news_xml_slot_pfzp565hux") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 20::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_xml_slot_pfzp565hux" "qti"."__delta_news_xml_slot_pfzp565hux"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."from", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", "r1"."units", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_pfzp565hux"), '{}'::"qti"."__delta_news_xml_slot_pfzp565hux"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_xml_slot_pfzp565hux";
  SELECT "__delta_news_xml_slot_pfzp565hux" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."from", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."units", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_pfzp565hux"), '{}'::"qti"."__delta_news_xml_slot_pfzp565hux"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_xml_slot_pfzp565hux";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_pfzp565hux") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_apdrhufnuf" AS "r5" ("__delta_news_xml_slot_pfzp565hux") VALUES ("__delta_news_xml_slot_pfzp565hux") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 20::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_aidhm3y3zf" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_aidhm3y3zf" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() FROM PUBLIC;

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."document_reference"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_reference_delete_vqsw7hukz3"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."document_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_reference_insert_ask5fcght4"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."document_reference"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_reference_update_byqlbyb5qk"();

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback"."__stored_m6khcolnjh"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback"."__stored_m6khcolnjh"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."body_content"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_body_content_nvbak4usje"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."body_slot"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."body_slot"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."body_slot"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_body_slot_update_bzp4d5wirh"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."body_slot"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_body_slot_jcdpeyvxea"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."choice_rename"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."choice_rename"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."choice_rename"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."content_json"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_content_json_qwyudsby6z"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."document_change"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"('"qti"."__held_document_change_delete_jhbwy4i6ec"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."document_change"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"('"qti"."__held_document_change_insert_eli2ooi7e4"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."document_change"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_change_update_glrxqqocah"('"qti"."__held_document_change_update_wy6dzkcdtj"');

CREATE CONSTRAINT TRIGGER "__clock_moved"
  AFTER UPDATE OF "at", "identifier", "kind" ON "timeback_stored"."document_change"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW
  EXECUTE FUNCTION "qti"."__clock_moved_document_change_333daypqlq"();

CREATE TRIGGER "__clocked"
  AFTER INSERT ON "timeback_stored"."document_change"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__clocked_document_change_yzplt2yldz"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."document_key"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."document_key"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."document_key"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."document_version"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."document_version"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."document_version"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."json_slot"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."json_slot"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."json_slot"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."json_slot"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_json_slot_x7p2oipmo2"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."package_bundle"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_package_bundle_delete_gww3d2blty"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."package_bundle"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_package_bundle_insert_wrm5r6goct"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."package_bundle"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."version_body"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_version_body_delete_3iqzvhwghf"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."version_body"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_version_body_insert_pezqngryji"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."version_body"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_version_body_update_skb3xfkfep"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."version_document"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."version_document"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."version_document"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_version_document_update_oab6zail22"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."xml_slot"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."xml_slot"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."xml_slot"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."xml_slot"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_xml_slot_rv6qo5y26r"();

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_body_content_tobv3y2azt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodyContent) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."body", OLD."slots", OLD."body_digest"), (NEW."body", NEW."slots", NEW."body_digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodyContent) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_body_content_tobv3y2azt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_body_slot_h6xpk22uwj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodySlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."place", OLD."slots", OLD."target", OLD."to", OLD."units", OLD."body_digest"), (NEW."after", NEW."encoding", NEW."from", NEW."place", NEW."slots", NEW."target", NEW."to", NEW."units", NEW."body_digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodySlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_body_slot_h6xpk22uwj"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_choice_rename_4nvi2o57ir"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ChoiceRename) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."fresh", OLD."number", OLD."old", OLD."response"), (NEW."identifier", NEW."kind", NEW."fresh", NEW."number", NEW."old", NEW."response")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ChoiceRename) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_choice_rename_4nvi2o57ir"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_content_json_vnh3abfyaf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ContentJson) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."slots", OLD."text", OLD."xml", OLD."xml_slots"), (NEW."extractor", NEW."slots", NEW."text", NEW."xml", NEW."xml_slots")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ContentJson) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_content_json_vnh3abfyaf"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentChange) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."at", OLD."created", OLD."metadata_seq", OLD."owner_seq", OLD."revision", OLD."seq", OLD."standing", OLD."version"), (NEW."identifier", NEW."kind", NEW."at", NEW."created", NEW."metadata_seq", NEW."owner_seq", NEW."revision", NEW."seq", NEW."standing", NEW."version")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentChange) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentKey) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."floor", OLD."name"), (NEW."identifier", NEW."kind", NEW."floor", NEW."name")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentKey) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentMetadata) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."seq"), (NEW."identifier", NEW."kind", NEW."seq")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentMetadata) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_owner_npkr7jqhkr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentOwner) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."owner", OLD."seq"), (NEW."identifier", NEW."kind", NEW."owner", NEW."seq")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentOwner) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_owner_npkr7jqhkr"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_version_pijoqqym56"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentVersion) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."content", OLD."number"), (NEW."identifier", NEW."kind", NEW."content", NEW."number")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentVersion) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_version_pijoqqym56"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_json_slot_njieucbcuj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."place", OLD."slots", OLD."target", OLD."to", OLD."units", OLD."extractor", OLD."xml"), (NEW."after", NEW."encoding", NEW."from", NEW."place", NEW."slots", NEW."target", NEW."to", NEW."units", NEW."extractor", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_json_slot_njieucbcuj"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ReferenceTarget) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."name", OLD."package", OLD."path", OLD."ref_kind", OLD."scope", OLD."start"), (NEW."identifier", NEW."kind", NEW."name", NEW."package", NEW."path", NEW."ref_kind", NEW."scope", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ReferenceTarget) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_version_body_uita43fmxx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionBody) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."body_digest", OLD."number"), (NEW."identifier", NEW."kind", NEW."body_digest", NEW."number")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionBody) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_version_body_uita43fmxx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionDocument) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."digest", OLD."extractor", OLD."name", OLD."number", OLD."package", OLD."path"), (NEW."identifier", NEW."kind", NEW."digest", NEW."extractor", NEW."name", NEW."number", NEW."package", NEW."path")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionDocument) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionRepair) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."number", OLD."repair"), (NEW."identifier", NEW."kind", NEW."number", NEW."repair")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionRepair) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_version_source_x6dz773sl7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionSource) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."digest", OLD."number"), (NEW."identifier", NEW."kind", NEW."digest", NEW."number")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionSource) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_version_source_x6dz773sl7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."place", OLD."slots", OLD."target", OLD."to", OLD."units", OLD."extractor", OLD."xml"), (NEW."after", NEW."encoding", NEW."from", NEW."place", NEW."slots", NEW."target", NEW."to", NEW."units", NEW."extractor", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() FROM PUBLIC;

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

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_m6khcolnjh"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."body_content"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_body_content_tobv3y2azt"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."body_content"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."body_slot"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_body_slot_h6xpk22uwj"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."body_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."choice_rename"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_choice_rename_4nvi2o57ir"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."choice_rename"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."content_json"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_content_json_vnh3abfyaf"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."content_json"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_change"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_change"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_key"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_key"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_metadata"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_metadata"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_owner"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_owner_npkr7jqhkr"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_owner"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_version"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_version_pijoqqym56"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."document_version"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."json_slot"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_json_slot_njieucbcuj"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."json_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."package_bundle"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."package_bundle"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."reference_target"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."reference_target"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."version_body"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_version_body_uita43fmxx"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_body"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."version_document"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_document"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."version_repair"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_repair"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."version_source"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_version_source_x6dz773sl7"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_source"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."xml_slot"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."xml_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

-- The full violation query of law __item_ref_trait_item_in_item_trait_yhhgyu2655.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c19", "r1"."c20", "r1"."c21" FROM (SELECT DISTINCT "r2"."item_package", "r2"."document", "r2"."trait" FROM "qti_traits"."__stored_777g3rfdw5" AS "r2" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_tptoirumbk" AS "r4" WHERE "r4"."package" = "r2"."item_package" AND "r4"."path" = "r2"."document" AND "r4"."trait" = "r2"."trait" OFFSET 0) AS "r3"("c16"))) AS "r1"("c19", "c20", "c21")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_trait_item_in_item_trait_yhhgyu2655 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_trait_item_in_item_trait_yhhgyu2655'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __document_key_in_current_change_2hs6vg2cto.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."kind", "r5"."identifier" FROM "timeback_stored"."document_key" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r7"."kind" FROM "timeback"."__stored_m6khcolnjh" AS "r7" WHERE "r7"."kind" = "r5"."kind" AND "r7"."identifier" = "r5"."identifier" OFFSET 0) AS "r6"("c19"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_key_in_current_change_2hs6vg2cto is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_key_in_current_change_2hs6vg2cto'::"pg_catalog"."text"; END IF;
END
$$;

COMMENT ON FUNCTION "qti"."__clocked_document_change_yzplt2yldz"() IS 'clock guard of DocumentChange';

COMMENT ON FUNCTION "qti"."__clock_moved_document_change_333daypqlq"() IS 'clock move guard of DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_m4cryinc2c"("qti"."__delta_news_document_reference_yss2pxebe5"[]) IS 'the rule judge''s block of rule BundledExternalReference(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to DocumentReference';

COMMENT ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_c65vmb4gxq"("qti"."__delta_news_package_bundle_iymkkn5qgb"[]) IS 'the rule judge''s block of rule BundledExternalReference(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to PackageBundle';

COMMENT ON FUNCTION "qti"."__judge_choice_rename_in_version_document_vbnxdlq3yw"("qti"."__delta_news_choice_rename_upimyw23ck"[]) IS 'the rule judge''s block of rule ChoiceRename(kind, identifier, number) in VersionDocument(kind, identifier, number) where Logic.eq(kind, "item") over the rows a write adds to ChoiceRename';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_yxexlmtwjk"("qti"."__delta_news_declaration_name_invtnjqemm"[]) IS 'the rule judge''s block of rule DeclarationName(package, path, start) where Logic.ne(cardinality, "record") in TypedDeclarationName(package, path, start) over the rows a write adds to DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "item") in ItemMode(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "test") in TestRoot(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_key_in_current_change_33x4oe7dpd"("qti"."__delta_olds_current_change_iizbwnx7jd"[], "qti"."__delta_news_document_key_52jusv353g"[]) IS 'the rule judge''s block of rule DocumentKey(kind, identifier) in CurrentChange(kind, identifier) over its units';

COMMENT ON FUNCTION "qti"."__judge_document_version_content_in_version_tm7kaz2q7y"("qti"."__delta_news_document_version_a5qne56x5o"[]) IS 'the rule judge''s block of rule DocumentVersion(kind, identifier, number) where Logic.eq(content, "kept") in VersionDocument(kind, identifier, number) over the rows a write adds to DocumentVersion';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("qti"."__delta_news_item_trait_56g4xjo4b4"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("qti"."__delta_news_test_member_eiedodkalk"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to TestMember';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write adds to ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("qti"."__delta_olds_item_trait_2i3rkyitnn"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write removes from ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_version_document_in_document_version_ofjwfkzhcm"("qti"."__delta_news_version_document_a2sefvnmby"[]) IS 'the rule judge''s block of rule VersionDocument(kind, identifier, number) in DocumentVersion(kind, identifier, number) where Logic.eq(content, "kept") over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_nze5vmhrbd"("qti"."__delta_news_body_slot_22e7xcfj55"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to BodySlot';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_h2sqakjcxu"("qti"."__delta_news_json_slot_xfj3xmcc5q"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_tqu3jhq5tl"("qti"."__delta_news_version_body_csnioqii46"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to VersionBody';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_inip2kx6pn"("qti"."__delta_news_version_document_a2sefvnmby"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_icr52wpygx"("qti"."__delta_news_xml_slot_pfzp565hux"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to XmlSlot';

COMMENT ON FUNCTION "qti"."__judge_document_cvgutbhpxd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of Document and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_xswmhjrjv6"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_4bkwswybyt"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_body_slot_46vpnnl6wu"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of BodySlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_body_slot_olhbd6kpv4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of BodySlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of __canonical_232fa50baa3182ee the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_choice_rename_xvpurljre3"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ChoiceRename the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_choice_rename_lefr5igs7e"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ChoiceRename and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_current_change_fqyg23xwta"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of CurrentChange the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_eufo6vj5bg"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DeclarationName and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Document the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_document_change_varizud3bn"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentChange the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_document_key_tc7t6yhldo"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentKey the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_current_change_2uhhdnashq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of CurrentChange and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_reference_issxnu3sb5"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentReference the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_reference_bkrnjjnmy3"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DocumentReference and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_version_exmdnmgoeb"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentVersion the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_version_orwxdk42he"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DocumentVersion and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Interaction the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_mode_suhuca2vl3"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemMode the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_v3rllobyj7"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemRefTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemRefTraitItem the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_3loengf5we"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemRefTraitItem and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_item_trait_h3o2xjqh5g"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_json_slot_qixlpd7wpg"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of JsonSlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_json_slot_pzhj2f4va2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of JsonSlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_package_bundle_uskcdmwrzz"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of PackageBundle the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_package_bundle_szypknmcss"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of PackageBundle and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_test_member_rktxtopbsh"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TestMember the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_test_member_dannsxufud"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of TestMember and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TypedDeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_version_body_wsfhvtj5hf"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of VersionBody the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_version_body_yttlsnlujd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of VersionBody and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_version_document_vv6ytg4kar"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of VersionDocument the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_version_document_dil7yjbcws"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of VersionDocument and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_xml_slot_ve3gn46lfr"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of XmlSlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_2ovy542umy"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of XmlSlot and the relations its rules join it to';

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

COMMENT ON FUNCTION "qti"."__sealed_body_content_nvbak4usje"() IS 'seal guard of BodyContent under unit TimebackBody';

COMMENT ON FUNCTION "qti"."__sealed_body_slot_jcdpeyvxea"() IS 'seal guard of BodySlot under unit TimebackBody';

COMMENT ON FUNCTION "qti"."__sealed_content_json_qwyudsby6z"() IS 'seal guard of ContentJson under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_json_slot_x7p2oipmo2"() IS 'seal guard of JsonSlot under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_xml_slot_rv6qo5y26r"() IS 'seal guard of XmlSlot under unit TimebackText';

COMMENT ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) IS 'the rule judge''s upkeep of stored relation __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__judge_typed_declaration_name_y3iipjxnp2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of TypedDeclarationName and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_current_change_xnjgewvmfq"("qti"."__delta_news_document_change_djsghn7fvb"[]) IS 'the rule judge''s upkeep of stored relation CurrentChange: the facts a write gains';

COMMENT ON FUNCTION "qti"."__upkeep_current_change_mlq6bzgpxb"("qti"."__delta_news_document_change_djsghn7fvb"[]) IS 'the rule judge''s upkeep of stored relation CurrentChange: the facts a write withdraws';

COMMENT ON FUNCTION "qti"."__judge_document_change_n4gcwodvv7"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of DocumentChange and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_rfjfd7qr52"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of ItemRefTrait and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_2f4kdgskqm"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_42lob7emwg"[], "qti"."__delta_news_interaction_bp63u7ovwb"[], "qti"."__delta_news_item_mode_sygtrj6chp"[], "qti"."__delta_news_item_mode_sygtrj6chp"[], "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_rfl7jytaf2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_232fa50baa3182ee and the relations they read beside it';

COMMENT ON TABLE "qti"."__judge_rows_body_slot_qkehgkkry3" IS 'the rule judge''s rows of BodySlot';

COMMENT ON FUNCTION "qti"."__judge_clear_body_slot_enmoap45m6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of BodySlot';

COMMENT ON TABLE "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" IS 'the rule judge''s rows of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of __canonical_232fa50baa3182ee';

COMMENT ON TABLE "qti"."__judge_rows_choice_rename_m6adxrdp4x" IS 'the rule judge''s rows of ChoiceRename';

COMMENT ON FUNCTION "qti"."__judge_clear_choice_rename_524nlik77a"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ChoiceRename';

COMMENT ON TABLE "qti"."__judge_rows_current_change_hqxq74cd6j" IS 'the rule judge''s rows of CurrentChange';

COMMENT ON FUNCTION "qti"."__judge_clear_current_change_els2o3i2m7"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of CurrentChange';

COMMENT ON TABLE "qti"."__judge_rows_declaration_name_c56ujg6uqi" IS 'the rule judge''s rows of DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_clear_declaration_name_k432xhdjwt"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DeclarationName';

COMMENT ON TABLE "qti"."__judge_rows_document_p6wsj75vmt" IS 'the rule judge''s rows of Document';

COMMENT ON FUNCTION "qti"."__judge_clear_document_fzdl4qvaw6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Document';

COMMENT ON TABLE "qti"."__judge_rows_document_change_hoqfw4ntpo" IS 'the rule judge''s rows of DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_clear_document_change_uwhqkczlim"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentChange';

COMMENT ON TABLE "qti"."__judge_rows_document_key_wgr3owf6rf" IS 'the rule judge''s rows of DocumentKey';

COMMENT ON FUNCTION "qti"."__judge_clear_document_key_yoqj6ntf2z"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentKey';

COMMENT ON TABLE "qti"."__judge_rows_document_reference_ytgl6ckjra" IS 'the rule judge''s rows of DocumentReference';

COMMENT ON FUNCTION "qti"."__judge_clear_document_reference_zzh7acqcoj"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentReference';

COMMENT ON TABLE "qti"."__judge_rows_document_version_a6vpv3va6y" IS 'the rule judge''s rows of DocumentVersion';

COMMENT ON FUNCTION "qti"."__judge_clear_document_version_qfuarbshmb"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentVersion';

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

COMMENT ON TABLE "qti"."__judge_rows_json_slot_jdzkje7ffr" IS 'the rule judge''s rows of JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_clear_json_slot_xcz62zxaa2"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of JsonSlot';

COMMENT ON TABLE "qti"."__judge_rows_package_bundle_3luao35amd" IS 'the rule judge''s rows of PackageBundle';

COMMENT ON FUNCTION "qti"."__judge_clear_package_bundle_5syq4nnaha"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of PackageBundle';

COMMENT ON TABLE "qti"."__judge_rows_test_member_jhr7dvjueu" IS 'the rule judge''s rows of TestMember';

COMMENT ON FUNCTION "qti"."__judge_clear_test_member_jh6ipb2r5u"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TestMember';

COMMENT ON TABLE "qti"."__judge_rows_typed_declaration_name_aefof262id" IS 'the rule judge''s rows of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TypedDeclarationName';

COMMENT ON TABLE "qti"."__judge_rows_version_body_hprhtkammz" IS 'the rule judge''s rows of VersionBody';

COMMENT ON FUNCTION "qti"."__judge_clear_version_body_v3wce4eumb"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of VersionBody';

COMMENT ON TABLE "qti"."__judge_rows_version_document_mrmrbuw567" IS 'the rule judge''s rows of VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_clear_version_document_zzpdihv4zl"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of VersionDocument';

COMMENT ON TABLE "qti"."__judge_rows_xml_slot_apdrhufnuf" IS 'the rule judge''s rows of XmlSlot';

COMMENT ON FUNCTION "qti"."__judge_clear_xml_slot_eggp3qqpld"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of XmlSlot';

COMMENT ON TABLE "qti"."__judge_log_aidhm3y3zf" IS 'the rule judge''s log of schema Qti';

COMMENT ON CONSTRAINT "__judge_slot_s6hr6tqrwc" ON "qti"."__judge_log_aidhm3y3zf" IS 'the slot of the rule judge''s log of schema Qti';

COMMENT ON FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() IS 'held rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() IS 'held rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() IS 'held rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_document_delete_42epri2ji6"() IS 'held rule capture of each delete of Document';

COMMENT ON FUNCTION "qti"."__held_document_insert_gqnztm3t66"() IS 'held rule capture of each insert of Document';

COMMENT ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() IS 'held rule capture of each update of Document';

COMMENT ON FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() IS 'held rule capture of each delete of DocumentChange';

COMMENT ON FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() IS 'held rule capture of each insert of DocumentChange';

COMMENT ON FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() IS 'held rule capture of each update of DocumentChange';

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

COMMENT ON FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"() IS 'rule capture of each delete of BodySlot';

COMMENT ON FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"() IS 'rule capture of each insert of BodySlot';

COMMENT ON FUNCTION "qti"."__capture_body_slot_update_bzp4d5wirh"() IS 'rule capture of each update of BodySlot';

COMMENT ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_delete_266w67zqnj"() IS 'rule capture of each delete of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_insert_g37kuy2ep2"() IS 'rule capture of each insert of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() IS 'rule capture of each update of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"() IS 'rule capture of each delete of ChoiceRename';

COMMENT ON FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"() IS 'rule capture of each insert of ChoiceRename';

COMMENT ON FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"() IS 'rule capture of each update of ChoiceRename';

COMMENT ON FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() IS 'rule capture of each delete of CurrentChange';

COMMENT ON FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() IS 'rule capture of each update of CurrentChange';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() IS 'rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() IS 'rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() IS 'rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() IS 'rule capture of each delete of Document';

COMMENT ON FUNCTION "qti"."__capture_document_insert_secerzcxfn"() IS 'rule capture of each insert of Document';

COMMENT ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() IS 'rule capture of each update of Document';

COMMENT ON FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"() IS 'rule capture of each delete of DocumentChange';

COMMENT ON FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"() IS 'rule capture of each insert of DocumentChange';

COMMENT ON FUNCTION "qti"."__capture_document_change_update_glrxqqocah"() IS 'rule capture of each update of DocumentChange';

COMMENT ON FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"() IS 'rule capture of each delete of DocumentKey';

COMMENT ON FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"() IS 'rule capture of each insert of DocumentKey';

COMMENT ON FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"() IS 'rule capture of each update of DocumentKey';

COMMENT ON FUNCTION "qti"."__capture_document_reference_delete_vqsw7hukz3"() IS 'rule capture of each delete of DocumentReference';

COMMENT ON FUNCTION "qti"."__capture_document_reference_insert_ask5fcght4"() IS 'rule capture of each insert of DocumentReference';

COMMENT ON FUNCTION "qti"."__capture_document_reference_update_byqlbyb5qk"() IS 'rule capture of each update of DocumentReference';

COMMENT ON FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"() IS 'rule capture of each delete of DocumentVersion';

COMMENT ON FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"() IS 'rule capture of each insert of DocumentVersion';

COMMENT ON FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"() IS 'rule capture of each update of DocumentVersion';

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

COMMENT ON FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"() IS 'rule capture of each delete of JsonSlot';

COMMENT ON FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"() IS 'rule capture of each insert of JsonSlot';

COMMENT ON FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"() IS 'rule capture of each update of JsonSlot';

COMMENT ON FUNCTION "qti"."__capture_package_bundle_delete_gww3d2blty"() IS 'rule capture of each delete of PackageBundle';

COMMENT ON FUNCTION "qti"."__capture_package_bundle_insert_wrm5r6goct"() IS 'rule capture of each insert of PackageBundle';

COMMENT ON FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"() IS 'rule capture of each update of PackageBundle';

COMMENT ON FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() IS 'rule capture of each delete of TestMember';

COMMENT ON FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() IS 'rule capture of each insert of TestMember';

COMMENT ON FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() IS 'rule capture of each update of TestMember';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() IS 'rule capture of each delete of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() IS 'rule capture of each insert of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() IS 'rule capture of each update of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_version_body_delete_3iqzvhwghf"() IS 'rule capture of each delete of VersionBody';

COMMENT ON FUNCTION "qti"."__capture_version_body_insert_pezqngryji"() IS 'rule capture of each insert of VersionBody';

COMMENT ON FUNCTION "qti"."__capture_version_body_update_skb3xfkfep"() IS 'rule capture of each update of VersionBody';

COMMENT ON FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() IS 'rule capture of each delete of VersionDocument';

COMMENT ON FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() IS 'rule capture of each insert of VersionDocument';

COMMENT ON FUNCTION "qti"."__capture_version_document_update_oab6zail22"() IS 'rule capture of each update of VersionDocument';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() IS 'rule capture of each delete of XmlSlot';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() IS 'rule capture of each insert of XmlSlot';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() IS 'rule capture of each update of XmlSlot';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() IS 'immutability guard of AdaptivePoolItem';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"() IS 'immutability guard of AdaptiveRef';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"() IS 'immutability guard of AdaptiveRefTarget';

COMMENT ON FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"() IS 'immutability guard of AdaptiveSection';

COMMENT ON FUNCTION "qti"."__immutable_body_content_tobv3y2azt"() IS 'immutability guard of BodyContent';

COMMENT ON FUNCTION "qti"."__immutable_body_slot_h6xpk22uwj"() IS 'immutability guard of BodySlot';

COMMENT ON FUNCTION "qti"."__immutable_choice_4dx7qxfvve"() IS 'immutability guard of Choice';

COMMENT ON FUNCTION "qti"."__immutable_choice_rename_4nvi2o57ir"() IS 'immutability guard of ChoiceRename';

COMMENT ON FUNCTION "qti"."__immutable_content_trjrn7kzvd"() IS 'immutability guard of Content';

COMMENT ON FUNCTION "qti"."__immutable_content_json_vnh3abfyaf"() IS 'immutability guard of ContentJson';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() IS 'immutability guard of CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"() IS 'immutability guard of CustomOperatorDefinition';

COMMENT ON FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"() IS 'immutability guard of CustomOperatorOperand';

COMMENT ON FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"() IS 'immutability guard of DeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_digital_material_zirqqliv54"() IS 'immutability guard of DigitalMaterial';

COMMENT ON FUNCTION "qti"."__immutable_document_noh7wufotj"() IS 'immutability guard of Document';

COMMENT ON FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"() IS 'immutability guard of DocumentChange';

COMMENT ON FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"() IS 'immutability guard of DocumentKey';

COMMENT ON FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"() IS 'immutability guard of DocumentMetadata';

COMMENT ON FUNCTION "qti"."__immutable_document_owner_npkr7jqhkr"() IS 'immutability guard of DocumentOwner';

COMMENT ON FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"() IS 'immutability guard of DocumentReference';

COMMENT ON FUNCTION "qti"."__immutable_document_version_pijoqqym56"() IS 'immutability guard of DocumentVersion';

COMMENT ON FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() IS 'immutability guard of ForeignPrefixedRead';

COMMENT ON FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"() IS 'immutability guard of Interaction';

COMMENT ON FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"() IS 'immutability guard of InteractionExpectedLength';

COMMENT ON FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"() IS 'immutability guard of InteractionExpectedLines';

COMMENT ON FUNCTION "qti"."__immutable_item_mode_67els2w5yt"() IS 'immutability guard of ItemMode';

COMMENT ON FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"() IS 'immutability guard of ItemRefSection';

COMMENT ON FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"() IS 'immutability guard of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__immutable_json_slot_njieucbcuj"() IS 'immutability guard of JsonSlot';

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

COMMENT ON FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"() IS 'immutability guard of ReferenceTarget';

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

COMMENT ON FUNCTION "qti"."__immutable_version_body_uita43fmxx"() IS 'immutability guard of VersionBody';

COMMENT ON FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"() IS 'immutability guard of VersionDocument';

COMMENT ON FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"() IS 'immutability guard of VersionRepair';

COMMENT ON FUNCTION "qti"."__immutable_version_source_x6dz773sl7"() IS 'immutability guard of VersionSource';

COMMENT ON FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() IS 'immutability guard of XmlSlot';
