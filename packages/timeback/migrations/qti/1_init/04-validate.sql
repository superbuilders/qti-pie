CREATE OR REPLACE FUNCTION "qti"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r3@r1) HASH_JOIN(r3@r1) SEQ_SCAN(r2@r1) SEQ_SCAN(r3@r1) JOIN_ORDER(r4 r1) HASH_JOIN(r1) SEQ_SCAN(r4) INDEX_ONLY_SCAN(r8@r7 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf) SEQ_SCAN(r6@r5) JOIN_ORDER(r9 r5) HASH_JOIN(r5) SEQ_SCAN(r9) INDEX_SCAN(r14@r13 qti.__declaration_name_pk_dn7lm6didd) SEQ_SCAN(r12@r11) JOIN_ORDER(r15 r10) HASH_JOIN(r10) SEQ_SCAN(r15) SEQ_SCAN(r19@r18) SEQ_SCAN(r21@r20) SEQ_SCAN(r23@r22) SEQ_SCAN(r25@r24) SEQ_SCAN(r27@r26) SEQ_SCAN(r29@r28) INDEX_ONLY_SCAN(r33@r32 qti.__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n) SEQ_SCAN(r31@r30) JOIN_ORDER(r34 r16) HASH_JOIN(r16) SEQ_SCAN(r34) INDEX_SCAN(r38@r37 qti.__test_member_pk_wet4lmmyby) JOIN_ORDER(r36@r35 r37@r35) NESTED_LOOP_PLAIN(r37@r35) SEQ_SCAN(r36@r35) JOIN_ORDER(r39 r35) HASH_JOIN(r35) SEQ_SCAN(r39) INDEX_SCAN(r43@r42 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) JOIN_ORDER(r41@r40 r42@r40) NESTED_LOOP_PLAIN(r42@r40) SEQ_SCAN(r41@r40) JOIN_ORDER(r44 r40) HASH_JOIN(r40) SEQ_SCAN(r44) JOIN_ORDER(r46@r45 r47@r45 r48@r45) HASH_JOIN(r47@r45) HASH_JOIN(r48@r45) SEQ_SCAN(r46@r45) SEQ_SCAN(r47@r45) SEQ_SCAN(r48@r45) JOIN_ORDER(r49 r45) HASH_JOIN(r45) SEQ_SCAN(r49) INDEX_ONLY_SCAN(r53@r52 qti.__test_root_pk_vsvtyf23xf) NO_GATHER(r53@r52) SEQ_SCAN(r51@r50) NO_GATHER(r51@r50) NO_GATHER(r50) INDEX_ONLY_SCAN(r57@r56 qti.__typed_declaration_name_pk_eu2ynlgh72) NO_GATHER(r57@r56) SEQ_SCAN(r55@r54) NO_GATHER(r55@r54) NO_GATHER(r54) INDEX_ONLY_SCAN(r61@r60 qti.__item_mode_pk_rmbrjefggb) NO_GATHER(r61@r60) SEQ_SCAN(r59@r58) NO_GATHER(r59@r58) NO_GATHER(r58) SEQ_SCAN(r66@r65) NO_GATHER(r66@r65) NO_GATHER(r65@r64) INDEX_ONLY_SCAN(r68@r67 qti_traits.__item_trait_key_package_path_trait_vqxgvwcvsy) NO_GATHER(r68@r67) JOIN_ORDER(r64@r63 r67@r63) NESTED_LOOP_PLAIN(r67@r63) NO_GATHER(r64@r63) NO_GATHER(r67@r63) INDEX_ONLY_SCAN(r70@r69 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r70@r69) NO_GATHER(r63@r62) NO_GATHER(r62) INDEX_ONLY_SCAN(r74@r73 timeback_stored.__xml_slot_media_pk_hcoyai6fej) NO_GATHER(r74@r73) SEQ_SCAN(r72@r71) NO_GATHER(r72@r71) NO_GATHER(r71) INDEX_ONLY_SCAN(r78@r77 timeback_stored.__document_owner_pk_z7vugvv2qr) NO_GATHER(r78@r77) SEQ_SCAN(r76@r75) NO_GATHER(r76@r75) NO_GATHER(r75) INDEX_SCAN(r82@r81 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r82@r81) SEQ_SCAN(r80@r79) NO_GATHER(r80@r79) NO_GATHER(r79) INDEX_SCAN(r86@r85 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) NO_GATHER(r86@r85) SEQ_SCAN(r84@r83) NO_GATHER(r84@r83) NO_GATHER(r83) INDEX_SCAN(r90@r89 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) NO_GATHER(r90@r89) SEQ_SCAN(r88@r87) NO_GATHER(r88@r87) NO_GATHER(r87) INDEX_ONLY_SCAN(r94@r93 timeback_stored.__document_metadata_pk_e4n5xzsmzw) NO_GATHER(r94@r93) SEQ_SCAN(r92@r91) NO_GATHER(r92@r91) NO_GATHER(r91) INDEX_SCAN(r98@r97 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) NO_GATHER(r98@r97) SEQ_SCAN(r96@r95) NO_GATHER(r96@r95) NO_GATHER(r95) INDEX_ONLY_SCAN(r102@r101 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r102@r101) SEQ_SCAN(r100@r99) NO_GATHER(r100@r99) NO_GATHER(r99) INDEX_ONLY_SCAN(r106@r105 timeback_stored.__json_slot_reference_pk_4vu73lucz4) NO_GATHER(r106@r105) SEQ_SCAN(r104@r103) NO_GATHER(r104@r103) NO_GATHER(r103) INDEX_ONLY_SCAN(r110@r109 timeback_stored.__json_slot_media_pk_yntfp5n6a2) NO_GATHER(r110@r109) SEQ_SCAN(r108@r107) NO_GATHER(r108@r107) NO_GATHER(r107) INDEX_SCAN(r114@r113 timeback_stored.__json_slot_pk_cu56iznqpk) NO_GATHER(r114@r113) SEQ_SCAN(r112@r111) NO_GATHER(r112@r111) NO_GATHER(r111) INDEX_ONLY_SCAN(r118@r117 timeback_stored.__test_tools_pk_wc6y7766u7) NO_GATHER(r118@r117) SEQ_SCAN(r116@r115) NO_GATHER(r116@r115) NO_GATHER(r115) INDEX_ONLY_SCAN(r122@r121 timeback_stored.__xml_slot_reference_pk_vnzb244x45) NO_GATHER(r122@r121) SEQ_SCAN(r120@r119) NO_GATHER(r120@r119) NO_GATHER(r119) INDEX_SCAN(r126@r125 timeback_stored.__document_version_pk_7rubs2chdj) NO_GATHER(r126@r125) SEQ_SCAN(r124@r123) NO_GATHER(r124@r123) NO_GATHER(r123) INDEX_SCAN(r130@r129 timeback_stored.__content_json_pk_igyixd5cac) NO_GATHER(r130@r129) SEQ_SCAN(r128@r127) NO_GATHER(r128@r127) NO_GATHER(r127) SEQ_SCAN(r135@r134) NO_GATHER(r135@r134) NO_GATHER(r134@r133) INDEX_ONLY_SCAN(r137@r136 timeback_stored.__package_bundle_pk_75re54g7o6) NO_GATHER(r137@r136) JOIN_ORDER(r133@r132 r136@r132) NESTED_LOOP_PLAIN(r136@r132) NO_GATHER(r133@r132) NO_GATHER(r136@r132) INDEX_ONLY_SCAN(r139@r138 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r139@r138) NO_GATHER(r132@r131) NO_GATHER(r131) SEQ_SCAN(r143@r142) NO_GATHER(r143@r142) NO_GATHER(r142@r141) INDEX_SCAN(r155@r154 timeback_stored.__xml_slot_media_pk_hcoyai6fej) NO_GATHER(r155@r154) JOIN_ORDER(r153@r152 r154@r152) NESTED_LOOP_PLAIN(r154@r152) NO_GATHER(r154@r152) JOIN_ORDER(r151@r146 r152@r146) HASH_JOIN(r152@r146) NO_GATHER(r152@r146) INDEX_SCAN(r165@r164 timeback_stored.__json_slot_media_pk_yntfp5n6a2) NO_GATHER(r165@r164) JOIN_ORDER(r163@r162 r164@r162) NESTED_LOOP_PLAIN(r164@r162) NO_GATHER(r164@r162) JOIN_ORDER(r161@r156 r162@r156) HASH_JOIN(r162@r156) NO_GATHER(r162@r156) SEQ_SCAN(r171@r170) NO_GATHER(r171@r170) NO_GATHER(r170@r169) NO_GATHER(r169@r167) INDEX_SCAN(r177@r176 timeback_stored.__body_slot_pk_udzgtjjsly) NO_GATHER(r177@r176) JOIN_ORDER(r175@r174 r176@r174) NESTED_LOOP_PLAIN(r176@r174) NO_GATHER(r176@r174) JOIN_ORDER(r173@r166 r174@r166) HASH_JOIN(r174@r166) NO_GATHER(r174@r166) NO_GATHER(r145@r144) INDEX_ONLY_SCAN(r179@r178 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r179@r178) NO_GATHER(r144@r140) NO_GATHER(r140) SEQ_SCAN(r184@r183) NO_GATHER(r184@r183) NO_GATHER(r183@r182) INDEX_ONLY_SCAN(r186@r185 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r186@r185) JOIN_ORDER(r182@r181 r185@r181) NESTED_LOOP_PLAIN(r185@r181) NO_GATHER(r182@r181) NO_GATHER(r185@r181) INDEX_ONLY_SCAN(r188@r187 timeback_stored.__xml_slot_reference_key_xml_extractor_start_name_vvvisd5ais) NO_GATHER(r188@r187) NO_GATHER(r181@r180) NO_GATHER(r180) SEQ_SCAN(r196@r195) NO_GATHER(r196@r195) NO_GATHER(r195@r194) NO_GATHER(r194@r192) INDEX_ONLY_SCAN(r202@r201 qti.__custom_operator_call_ix_class_name_package_path_xlnsrrykv5) NO_GATHER(r202@r201) JOIN_ORDER(r200@r199 r201@r199) NESTED_LOOP_PLAIN(r201@r199) NO_GATHER(r201@r199) JOIN_ORDER(r198@r191 r199@r191) HASH_JOIN(r199@r191) NO_GATHER(r199@r191) NO_GATHER(r191@r190) INDEX_ONLY_SCAN(r204@r203 timeback_stored.__source_bytes_pk_fsmchb7qkt) NO_GATHER(r204@r203) NO_GATHER(r190@r189) NO_GATHER(r189) SEQ_SCAN(r208@r207) NO_GATHER(r208@r207) NO_GATHER(r207@r206) INDEX_SCAN(r214@r213 timeback_stored.__xml_slot_reference_pk_vnzb244x45) NO_GATHER(r214@r213) JOIN_ORDER(r212@r211 r213@r211) NESTED_LOOP_PLAIN(r213@r211) NO_GATHER(r213@r211) INDEX_SCAN(r218@r217 timeback_stored.__json_slot_reference_pk_4vu73lucz4) NO_GATHER(r218@r217) JOIN_ORDER(r216@r215 r217@r215) NESTED_LOOP_PLAIN(r217@r215) NO_GATHER(r217@r215) NO_GATHER(r210@r209) INDEX_ONLY_SCAN(r220@r219 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r220@r219) NO_GATHER(r209@r205) NO_GATHER(r205) INDEX_ONLY_SCAN(r223@r222 timeback.__current_change_key_identifier_kind_ngkn5h4ldl) NO_GATHER(r223@r222) SEQ_SCAN(r221) NO_GATHER(r221)'
AS $$
BEGIN
  MERGE INTO "timeback"."__stored_2vqq5vrebc" AS "r4" USING (SELECT "r2"."created_at", "r2"."has_metadata", "r2"."has_owner", "r2"."has_tools", "r2"."identifier", "r2"."kind", "r2"."metadata_seq", "r2"."owner_seq", "r3"."created_at", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."metadata_seq", "r3"."owner_seq", "r3"."revision", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", "r2"."revision", "r2"."seq", "r2"."source", "r2"."standing", "r2"."tools_seq", "r2"."updated_at", "r2"."version" FROM "timeback_stored"."document_change" AS "r2" CROSS JOIN "timeback_stored"."document_change" AS "r3" WHERE "r2"."identifier" = "r3"."identifier" AND "r2"."kind" = "r3"."kind" AND "r2"."prior" = "r3"."seq" OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18", "c19", "c20", "c21", "c22", "c23", "c24", "c25", "c26", "c27") ON "r4"."identifier" = "r1"."c5" AND "r4"."kind" = "r1"."c6" AND "r4"."prior_created_at" = "r1"."c9" AND "r4"."prior_has_metadata" = "r1"."c10" AND "r4"."prior_has_owner" = "r1"."c11" AND "r4"."prior_has_tools" = "r1"."c12" AND "r4"."prior_metadata_seq" = "r1"."c13" AND "r4"."prior_owner_seq" = "r1"."c14" AND "r4"."prior_revision" = "r1"."c15" AND "r4"."prior_source" = "r1"."c16" AND "r4"."prior_standing" = "r1"."c17" AND "r4"."prior_tools_seq" = "r1"."c18" AND "r4"."prior_updated_at" = "r1"."c19" AND "r4"."prior_version" = "r1"."c20" AND "r4"."seq" = "r1"."c22" WHEN NOT MATCHED THEN INSERT ("created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "prior_created_at", "prior_has_metadata", "prior_has_owner", "prior_has_tools", "prior_metadata_seq", "prior_owner_seq", "prior_revision", "prior_source", "prior_standing", "prior_tools_seq", "prior_updated_at", "prior_version", "revision", "seq", "source", "standing", "tools_seq", "updated_at", "version") VALUES ("r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c5", "r1"."c6", "r1"."c7", "r1"."c8", "r1"."c9", "r1"."c10", "r1"."c11", "r1"."c12", "r1"."c13", "r1"."c14", "r1"."c15", "r1"."c16", "r1"."c17", "r1"."c18", "r1"."c19", "r1"."c20", "r1"."c21", "r1"."c22", "r1"."c23", "r1"."c24", "r1"."c25", "r1"."c26", "r1"."c27") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r4"."created_at", "r4"."has_metadata", "r4"."has_owner", "r4"."has_tools", "r4"."metadata_seq", "r4"."owner_seq", "r4"."revision", "r4"."source", "r4"."standing", "r4"."tools_seq", "r4"."updated_at", "r4"."version"), ("r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c7", "r1"."c8", "r1"."c21", "r1"."c23", "r1"."c24", "r1"."c25", "r1"."c26", "r1"."c27")) THEN UPDATE SET "created_at" = "r1"."c1", "has_metadata" = "r1"."c2", "has_owner" = "r1"."c3", "has_tools" = "r1"."c4", "metadata_seq" = "r1"."c7", "owner_seq" = "r1"."c8", "revision" = "r1"."c21", "source" = "r1"."c23", "standing" = "r1"."c24", "tools_seq" = "r1"."c25", "updated_at" = "r1"."c26", "version" = "r1"."c27" ; MERGE INTO "timeback"."__stored_2t5q6mixyv" AS "r9" USING (SELECT "r6"."at", "r6"."created_at", "r6"."has_metadata", "r6"."has_owner", "r6"."has_tools", "r6"."identifier", "r6"."kind", "r6"."metadata_seq", "r6"."owner_seq", "r6"."revision", "r6"."seq", "r6"."standing", "r6"."tools_seq", "r6"."updated_at", "r6"."version" FROM "timeback_stored"."document_change" AS "r6" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."identifier" FROM "timeback_stored"."document_change" AS "r8" WHERE "r8"."prior" = "r6"."seq" AND "r8"."identifier" = "r6"."identifier" AND "r8"."kind" = "r6"."kind" OFFSET 0) AS "r7"("c40")) OFFSET 0) AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15") ON "r9"."at" = "r5"."c1" AND "r9"."identifier" = "r5"."c6" AND "r9"."kind" = "r5"."c7" WHEN NOT MATCHED THEN INSERT ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") VALUES ("r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4", "r5"."c5", "r5"."c6", "r5"."c7", "r5"."c8", "r5"."c9", "r5"."c10", "r5"."c11", "r5"."c12", "r5"."c13", "r5"."c14", "r5"."c15") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r9"."created_at", "r9"."has_metadata", "r9"."has_owner", "r9"."has_tools", "r9"."metadata_seq", "r9"."owner_seq", "r9"."revision", "r9"."seq", "r9"."standing", "r9"."tools_seq", "r9"."updated_at", "r9"."version"), ("r5"."c2", "r5"."c3", "r5"."c4", "r5"."c5", "r5"."c8", "r5"."c9", "r5"."c10", "r5"."c11", "r5"."c12", "r5"."c13", "r5"."c14", "r5"."c15")) THEN UPDATE SET "created_at" = "r5"."c2", "has_metadata" = "r5"."c3", "has_owner" = "r5"."c4", "has_tools" = "r5"."c5", "metadata_seq" = "r5"."c8", "owner_seq" = "r5"."c9", "revision" = "r5"."c10", "seq" = "r5"."c11", "standing" = "r5"."c12", "tools_seq" = "r5"."c13", "updated_at" = "r5"."c14", "version" = "r5"."c15" ; MERGE INTO "qti"."__stored_wyciv4xk6w" AS "r15" USING (SELECT "r11"."c23", "r11"."c24" FROM (SELECT DISTINCT "r12"."package", "r12"."path" FROM "qti"."typed_declaration_name" AS "r12" WHERE "r12"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r14"."package" FROM "qti"."declaration_name" AS "r14" WHERE "r14"."cardinality" = 0::smallint AND "r14"."declaration_kind" = 3::smallint AND "r14"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r14"."package" = "r12"."package" AND "r14"."path" = "r12"."path" AND "r14"."start" = "r12"."start" OFFSET 0) AS "r13"("c17"))) AS "r11"("c23", "c24") OFFSET 0) AS "r10"("c1", "c2") ON "r15"."package" = "r10"."c1" AND "r15"."path" = "r10"."c2" WHEN NOT MATCHED THEN INSERT ("package", "path") VALUES ("r10"."c1", "r10"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "qti_traits"."__stored_o6yobz577k" AS "r34" USING (SELECT "r17"."c68", "r17"."c69", "r17"."c70"::"qti"."item_trait_kind" FROM ((SELECT "r18"."c68", "r18"."c69", "r18"."c70" FROM (SELECT "r19"."package", "r19"."path", 0::smallint FROM "qti"."item_mode" AS "r19" WHERE "r19"."adaptive" = true OFFSET 0) AS "r18"("c68", "c69", "c70") UNION SELECT "r20"."c68", "r20"."c69", "r20"."c70" FROM (SELECT "r21"."package", "r21"."path", 4::smallint FROM "qti"."item_mode" AS "r21" WHERE "r21"."has_template_processing" = true OFFSET 0) AS "r20"("c68", "c69", "c70") UNION SELECT "r22"."c68", "r22"."c69", "r22"."c70" FROM (SELECT "r23"."package", "r23"."path", 3::smallint FROM "qti"."item_mode" AS "r23" WHERE "r23"."has_partial_credit" = true OFFSET 0) AS "r22"("c68", "c69", "c70") UNION SELECT "r24"."c68", "r24"."c69", "r24"."c70" FROM (SELECT "r25"."package", "r25"."path", 1::smallint FROM "qti"."item_mode" AS "r25" WHERE "r25"."has_autoplay" = true OFFSET 0) AS "r24"("c68", "c69", "c70") UNION SELECT "r26"."c68", "r26"."c69", "r26"."c70" FROM (SELECT "r27"."package", "r27"."path", 6::smallint FROM "qti"."interaction" AS "r27" WHERE "r27"."kind" = 21::smallint OFFSET 0) AS "r26"("c68", "c69", "c70") UNION SELECT "r28"."c68", "r28"."c69", "r28"."c70" FROM (SELECT "r29"."package", "r29"."path", 2::smallint FROM "qti"."typed_declaration_name" AS "r29" WHERE "r29"."base_type" = 10::smallint OFFSET 0) AS "r28"("c68", "c69", "c70") UNION SELECT "r30"."c68", "r30"."c69", "r30"."c70" FROM (SELECT "r31"."package", "r31"."path", 5::smallint FROM "qti"."document" AS "r31" WHERE "r31"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r33"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r33" WHERE "r33"."package" = "r31"."package" AND "r33"."path" = "r31"."path" OFFSET 0) AS "r32"("c63")) OFFSET 0) AS "r30"("c68", "c69", "c70"))) AS "r17"("c68", "c69", "c70") OFFSET 0) AS "r16"("c1", "c2", "c3") ON "r34"."package" = "r16"."c1" AND "r34"."path" = "r16"."c2" AND "r34"."trait" = "r16"."c3" WHEN NOT MATCHED THEN INSERT ("package", "path", "trait") VALUES ("r16"."c1", "r16"."c2", "r16"."c3") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "qti_traits"."__stored_4nlw2ykxps" AS "r39" USING (SELECT "r37"."c5", "r37"."c6", "r36"."package", "r36"."path", "r36"."start", "r36"."trait" FROM "qti"."item_ref_trait" AS "r36" CROSS JOIN LATERAL (SELECT "r38"."document", "r38"."item_package" FROM "qti"."test_member" AS "r38" WHERE "r36"."package" = "r38"."package" AND "r36"."path" = "r38"."path" AND "r36"."start" = "r38"."start" OFFSET 0) AS "r37"("c5", "c6") OFFSET 0) AS "r35"("c1", "c2", "c3", "c4", "c5", "c6") ON "r39"."package" = "r35"."c3" AND "r39"."path" = "r35"."c4" AND "r39"."start" = "r35"."c5" AND "r39"."trait" = "r35"."c6" WHEN NOT MATCHED THEN INSERT ("document", "item_package", "package", "path", "start", "trait") VALUES ("r35"."c1", "r35"."c2", "r35"."c3", "r35"."c4", "r35"."c5", "r35"."c6") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r39"."document", "r39"."item_package"), ("r35"."c1", "r35"."c2")) THEN UPDATE SET "document" = "r35"."c1", "item_package" = "r35"."c2" ; MERGE INTO "timeback"."__stored_qntnajf34x" AS "r44" USING (SELECT "r41"."identifier", "r41"."kind", "r41"."number", "r41"."seq", "r42"."c9" FROM "timeback_stored"."document_version" AS "r41" CROSS JOIN LATERAL (SELECT "r43"."version" FROM "timeback_stored"."document_change" AS "r43" WHERE "r41"."identifier" = "r43"."identifier" AND "r41"."kind" = "r43"."kind" AND "r41"."seq" = "r43"."seq" OFFSET 0) AS "r42"("c9") OFFSET 0) AS "r40"("c1", "c2", "c3", "c4", "c5") ON "r44"."identifier" = "r40"."c1" AND "r44"."kind" = "r40"."c2" AND "r44"."number" = "r40"."c3" WHEN NOT MATCHED THEN INSERT ("identifier", "kind", "number", "seq", "version") VALUES ("r40"."c1", "r40"."c2", "r40"."c3", "r40"."c4", "r40"."c5") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r44"."seq", "r44"."version"), ("r40"."c4", "r40"."c5")) THEN UPDATE SET "seq" = "r40"."c4", "version" = "r40"."c5" ; MERGE INTO "timeback"."__stored_b4t5hllert" AS "r49" USING (SELECT "r46"."identifier", "r46"."kind", "r46"."number", "r48"."version", "r46"."seq" FROM "timeback_stored"."document_version" AS "r46" CROSS JOIN "timeback_stored"."document_change" AS "r47" CROSS JOIN "timeback_stored"."document_change" AS "r48" WHERE "r46"."identifier" = "r47"."identifier" AND "r46"."kind" = "r47"."kind" AND "r46"."seq" = "r47"."seq" AND "r46"."identifier" = "r48"."identifier" AND "r46"."kind" = "r48"."kind" AND "r47"."prior" = "r48"."seq" OFFSET 0) AS "r45"("c1", "c2", "c3", "c4", "c5") ON "r49"."identifier" = "r45"."c1" AND "r49"."kind" = "r45"."c2" AND "r49"."number" = "r45"."c3" AND "r49"."prior_version" = "r45"."c4" WHEN NOT MATCHED THEN INSERT ("identifier", "kind", "number", "prior_version", "seq") VALUES ("r45"."c1", "r45"."c2", "r45"."c3", "r45"."c4", "r45"."c5") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r49"."seq"), ROW("r45"."c5")) THEN UPDATE SET "seq" = "r45"."c5" ; PERFORM 1 FROM (SELECT "r50"."c18", "r50"."c19" FROM (SELECT DISTINCT "r51"."package", "r51"."path" FROM "qti"."document" AS "r51" WHERE "r51"."root" = 2::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r53"."package" FROM "qti"."test_root" AS "r53" WHERE "r53"."package" = "r51"."package" AND "r53"."path" = "r51"."path" OFFSET 0) AS "r52"("c16"))) AS "r50"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_test_root_br6fecwyq4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_test_root_br6fecwyq4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r54"."c25", "r54"."c26", "r54"."c27" FROM (SELECT DISTINCT "r55"."package", "r55"."path", "r55"."start" FROM "qti"."declaration_name" AS "r55" WHERE "r55"."cardinality" <> 3::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r57"."package" FROM "qti"."typed_declaration_name" AS "r57" WHERE "r57"."package" = "r55"."package" AND "r57"."path" = "r55"."path" AND "r57"."start" = "r55"."start" OFFSET 0) AS "r56"("c22"))) AS "r54"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __declaration_name_cardinality_in_typed_declaration_dek3izloob is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__declaration_name_cardinality_in_typed_declaration_dek3izloob'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r58"."c18", "r58"."c19" FROM (SELECT DISTINCT "r59"."package", "r59"."path" FROM "qti"."document" AS "r59" WHERE "r59"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r61"."package" FROM "qti"."item_mode" AS "r61" WHERE "r61"."package" = "r59"."package" AND "r61"."path" = "r59"."path" OFFSET 0) AS "r60"("c16"))) AS "r58"("c18", "c19")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_item_mode_sytij3f47c is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_item_mode_sytij3f47c'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r62"."c78", "r62"."c79", "r62"."c80", "r62"."c81" FROM (SELECT DISTINCT "r63"."c46", "r63"."c47", "r63"."c48", "r63"."c49" FROM (SELECT "r64"."c23", "r64"."c24", "r64"."c25", "r67"."c35" FROM (SELECT DISTINCT "r65"."c16", "r65"."c17", "r65"."c18", "r65"."c19", "r65"."c20" FROM (SELECT "r66"."document", "r66"."item_package", "r66"."package", "r66"."path", "r66"."start" FROM "qti"."test_member" AS "r66" OFFSET 0) AS "r65"("c16", "c17", "c18", "c19", "c20")) AS "r64"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r68"."trait" FROM "qti_traits"."__stored_o6yobz577k" AS "r68" WHERE "r68"."path" = "r64"."c21" AND "r68"."package" = "r64"."c22" OFFSET 0) AS "r67"("c35") OFFSET 0) AS "r63"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r70" WHERE "r70"."package" = "r63"."c46" AND "r70"."path" = "r63"."c47" AND "r70"."start" = "r63"."c48" AND "r70"."trait" = "r63"."c49" LIMIT 1) AS "r69"("c67"))) AS "r62"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r71"."c25", "r71"."c26", "r71"."c27" FROM (SELECT DISTINCT "r72"."xml", "r72"."extractor", "r72"."place" FROM "timeback_stored"."xml_slot" AS "r72" WHERE "r72"."fill" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r74"."xml" FROM "timeback_stored"."xml_slot_media" AS "r74" WHERE "r74"."xml" = "r72"."xml" AND "r74"."extractor" = "r72"."extractor" AND "r74"."place" = "r72"."place" OFFSET 0) AS "r73"("c22"))) AS "r71"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __xml_slot_fill_in_xml_slot_media_ywpceojetl is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__xml_slot_fill_in_xml_slot_media_ywpceojetl'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r75"."c28", "r75"."c29", "r75"."c30" FROM (SELECT DISTINCT "r76"."kind", "r76"."identifier", "r76"."seq" FROM "timeback_stored"."document_change" AS "r76" WHERE "r76"."owner_seq" = "r76"."seq" AND "r76"."has_owner" = true AND NOT EXISTS (SELECT 1 FROM (SELECT "r78"."kind" FROM "timeback_stored"."document_owner" AS "r78" WHERE "r78"."kind" = "r76"."kind" AND "r78"."identifier" = "r76"."identifier" AND "r78"."seq" = "r76"."seq" OFFSET 0) AS "r77"("c25"))) AS "r75"("c28", "c29", "c30")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_change_has_owner_owner_seq_seq_in_iprvgrsedm is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_change_has_owner_owner_seq_seq_in_iprvgrsedm'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r79"."c32", "r79"."c33", "r79"."c34", "r79"."c35" FROM (SELECT DISTINCT "r80"."kind", "r80"."identifier", "r80"."number", "r80"."seq" FROM "timeback_stored"."document_version" AS "r80" WHERE "r80"."content" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r82"."kind" FROM "timeback_stored"."version_document" AS "r82" WHERE "r82"."kind" = "r80"."kind" AND "r82"."identifier" = "r80"."identifier" AND "r82"."number" = "r80"."number" AND "r82"."seq" = "r80"."seq" OFFSET 0) AS "r81"("c28"))) AS "r79"("c32", "c33", "c34", "c35")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_version_content_in_version_document_mexw4tmxpe is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_version_content_in_version_document_mexw4tmxpe'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r83"."c35", "r83"."c36", "r83"."c37" FROM (SELECT DISTINCT "r84"."kind", "r84"."identifier", "r84"."seq" FROM "timeback_stored"."test_tools" AS "r84" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r86"."kind" FROM "timeback_stored"."document_change" AS "r86" WHERE "r86"."kind" = "r84"."kind" AND "r86"."identifier" = "r84"."identifier" AND "r86"."seq" = "r84"."seq" AND "r86"."tools_seq" = "r84"."seq" AND "r86"."has_tools" = true OFFSET 0) AS "r85"("c32"))) AS "r83"("c35", "c36", "c37")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __test_tools_in_document_change_gk3s3kffsp is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__test_tools_in_document_change_gk3s3kffsp'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r87"."c35", "r87"."c36", "r87"."c37" FROM (SELECT DISTINCT "r88"."kind", "r88"."identifier", "r88"."seq" FROM "timeback_stored"."document_owner" AS "r88" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r90"."kind" FROM "timeback_stored"."document_change" AS "r90" WHERE "r90"."kind" = "r88"."kind" AND "r90"."identifier" = "r88"."identifier" AND "r90"."owner_seq" = "r88"."seq" AND "r90"."seq" = "r88"."seq" AND "r90"."has_owner" = true OFFSET 0) AS "r89"("c32"))) AS "r87"("c35", "c36", "c37")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_owner_in_document_change_deq6xg75dv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_owner_in_document_change_deq6xg75dv'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r91"."c28", "r91"."c29", "r91"."c30" FROM (SELECT DISTINCT "r92"."kind", "r92"."identifier", "r92"."seq" FROM "timeback_stored"."document_change" AS "r92" WHERE "r92"."metadata_seq" = "r92"."seq" AND "r92"."has_metadata" = true AND NOT EXISTS (SELECT 1 FROM (SELECT "r94"."kind" FROM "timeback_stored"."document_metadata" AS "r94" WHERE "r94"."kind" = "r92"."kind" AND "r94"."identifier" = "r92"."identifier" AND "r94"."seq" = "r92"."seq" OFFSET 0) AS "r93"("c25"))) AS "r91"("c28", "c29", "c30")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_change_has_metadata_metadata_seq_seq_in_gr2el3fusv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_change_has_metadata_metadata_seq_seq_in_gr2el3fusv'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r95"."c35", "r95"."c36", "r95"."c37" FROM (SELECT DISTINCT "r96"."kind", "r96"."identifier", "r96"."seq" FROM "timeback_stored"."document_metadata" AS "r96" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r98"."kind" FROM "timeback_stored"."document_change" AS "r98" WHERE "r98"."kind" = "r96"."kind" AND "r98"."identifier" = "r96"."identifier" AND "r98"."metadata_seq" = "r96"."seq" AND "r98"."seq" = "r96"."seq" AND "r98"."has_metadata" = true OFFSET 0) AS "r97"("c32"))) AS "r95"("c35", "c36", "c37")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_metadata_in_document_change_tfxposvl2a is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_metadata_in_document_change_tfxposvl2a'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r99"."c22", "r99"."c23", "r99"."c24" FROM (SELECT DISTINCT "r100"."kind", "r100"."identifier", "r100"."number" FROM "timeback_stored"."choice_rename" AS "r100" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r102"."kind" FROM "timeback_stored"."version_document" AS "r102" WHERE "r102"."kind" = "r100"."kind" AND "r102"."identifier" = "r100"."identifier" AND "r102"."number" = "r100"."number" AND "r102"."kind" = 0::smallint OFFSET 0) AS "r101"("c19"))) AS "r99"("c22", "c23", "c24")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __choice_rename_in_version_document_s5sos5twei is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__choice_rename_in_version_document_s5sos5twei'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r103"."c25", "r103"."c26", "r103"."c27" FROM (SELECT DISTINCT "r104"."xml", "r104"."extractor", "r104"."place" FROM "timeback_stored"."json_slot" AS "r104" WHERE "r104"."fill" = 1::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r106"."xml" FROM "timeback_stored"."json_slot_reference" AS "r106" WHERE "r106"."xml" = "r104"."xml" AND "r106"."extractor" = "r104"."extractor" AND "r106"."place" = "r104"."place" OFFSET 0) AS "r105"("c22"))) AS "r103"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __json_slot_fill_in_json_slot_reference_7pu73fklcu is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__json_slot_fill_in_json_slot_reference_7pu73fklcu'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r107"."c25", "r107"."c26", "r107"."c27" FROM (SELECT DISTINCT "r108"."xml", "r108"."extractor", "r108"."place" FROM "timeback_stored"."json_slot" AS "r108" WHERE "r108"."fill" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r110"."xml" FROM "timeback_stored"."json_slot_media" AS "r110" WHERE "r110"."xml" = "r108"."xml" AND "r110"."extractor" = "r108"."extractor" AND "r110"."place" = "r108"."place" OFFSET 0) AS "r109"("c22"))) AS "r107"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __json_slot_fill_in_json_slot_media_fknqxx6hfm is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__json_slot_fill_in_json_slot_media_fknqxx6hfm'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r111"."c31", "r111"."c32", "r111"."c33" FROM (SELECT DISTINCT "r112"."xml", "r112"."extractor", "r112"."xml_place" FROM "timeback_stored"."content_json" AS "r112" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r114"."xml" FROM "timeback_stored"."json_slot" AS "r114" WHERE "r114"."xml" = "r112"."xml" AND "r114"."extractor" = "r112"."extractor" AND "r114"."place" = "r112"."xml_place" AND "r114"."fill" = 2::smallint OFFSET 0) AS "r113"("c28"))) AS "r111"("c31", "c32", "c33")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __content_json_in_json_slot_xjcpdfqsga is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__content_json_in_json_slot_xjcpdfqsga'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r115"."c28", "r115"."c29", "r115"."c30" FROM (SELECT DISTINCT "r116"."kind", "r116"."identifier", "r116"."seq" FROM "timeback_stored"."document_change" AS "r116" WHERE "r116"."seq" = "r116"."tools_seq" AND "r116"."has_tools" = true AND NOT EXISTS (SELECT 1 FROM (SELECT "r118"."kind" FROM "timeback_stored"."test_tools" AS "r118" WHERE "r118"."kind" = "r116"."kind" AND "r118"."identifier" = "r116"."identifier" AND "r118"."seq" = "r116"."seq" OFFSET 0) AS "r117"("c25"))) AS "r115"("c28", "c29", "c30")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_change_has_tools_seq_tools_seq_in_test_mruzef47ev is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_change_has_tools_seq_tools_seq_in_test_mruzef47ev'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r119"."c25", "r119"."c26", "r119"."c27" FROM (SELECT DISTINCT "r120"."xml", "r120"."extractor", "r120"."place" FROM "timeback_stored"."xml_slot" AS "r120" WHERE "r120"."fill" = 1::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r122"."xml" FROM "timeback_stored"."xml_slot_reference" AS "r122" WHERE "r122"."xml" = "r120"."xml" AND "r122"."extractor" = "r120"."extractor" AND "r122"."place" = "r120"."place" OFFSET 0) AS "r121"("c22"))) AS "r119"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __xml_slot_fill_in_xml_slot_reference_3xhl75rkda is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__xml_slot_fill_in_xml_slot_reference_3xhl75rkda'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r123"."c40", "r123"."c41", "r123"."c42", "r123"."c43" FROM (SELECT DISTINCT "r124"."kind", "r124"."identifier", "r124"."number", "r124"."seq" FROM "timeback_stored"."version_document" AS "r124" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r126"."kind" FROM "timeback_stored"."document_version" AS "r126" WHERE "r126"."kind" = "r124"."kind" AND "r126"."identifier" = "r124"."identifier" AND "r126"."number" = "r124"."number" AND "r126"."seq" = "r124"."seq" AND "r126"."content" = 0::smallint OFFSET 0) AS "r125"("c36"))) AS "r123"("c40", "c41", "c42", "c43")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __version_document_in_document_version_qtqaxvt6pp is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_document_in_document_version_qtqaxvt6pp'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r127"."c25", "r127"."c26", "r127"."c27" FROM (SELECT DISTINCT "r128"."xml", "r128"."extractor", "r128"."place" FROM "timeback_stored"."json_slot" AS "r128" WHERE "r128"."fill" = 2::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r130"."xml" FROM "timeback_stored"."content_json" AS "r130" WHERE "r130"."xml" = "r128"."xml" AND "r130"."extractor" = "r128"."extractor" AND "r130"."xml_place" = "r128"."place" OFFSET 0) AS "r129"("c22"))) AS "r127"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __json_slot_fill_in_content_json_vduik5cqo7 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__json_slot_fill_in_content_json_vduik5cqo7'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r131"."c74", "r131"."c75", "r131"."c76", "r131"."c77" FROM (SELECT DISTINCT "r132"."c45", "r132"."c43", "r132"."c44", "r132"."c42" FROM (SELECT "r133"."c24", "r133"."c26", "r133"."c27", "r136"."c32" FROM (SELECT DISTINCT "r134"."c20", "r134"."c21", "r134"."c22", "r134"."c23" FROM (SELECT "r135"."name", "r135"."package", "r135"."path", "r135"."start" FROM "qti"."document_reference" AS "r135" WHERE "r135"."scope" = 2::smallint OFFSET 0) AS "r134"("c20", "c21", "c22", "c23")) AS "r133"("c24", "c25", "c26", "c27") CROSS JOIN LATERAL (SELECT "r137"."package" FROM "timeback_stored"."package_bundle" AS "r137" WHERE "r137"."package" = "r133"."c25" OFFSET 0) AS "r136"("c32") OFFSET 0) AS "r132"("c42", "c43", "c44", "c45") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r139" WHERE "r139"."package" = "r132"."c45" AND "r139"."path" = "r132"."c43" AND "r139"."start" = "r132"."c44" AND "r139"."name" = "r132"."c42" LIMIT 1) AS "r138"("c63"))) AS "r131"("c74", "c75", "c76", "c77")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __bundled_external_reference_in_reference_target_vp6caf6755 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__bundled_external_reference_in_reference_target_vp6caf6755'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (WITH "r141"("c19", "c20", "c21", "c22") AS MATERIALIZED (SELECT DISTINCT "r142"."c15", "r142"."c16", "r142"."c17", "r142"."c18" FROM (SELECT "r143"."digest", "r143"."extractor", "r143"."package", "r143"."path" FROM "timeback_stored"."version_document" AS "r143" OFFSET 0) AS "r142"("c15", "c16", "c17", "c18")) SELECT "r144"."c125", "r144"."c126", "r144"."c127" FROM (SELECT "r145"."c116", "r145"."c117", "r145"."c118" FROM ((SELECT "r146"."c45"::"pg_catalog"."text" AS "c116", "r146"."c46"::"pg_catalog"."text" AS "c117", "r146"."c47" AS "c118" FROM (WITH "r147"("c39", "c40", "c41", "c42") AS MATERIALIZED (SELECT "r149"."c19", "r149"."c20", "r149"."c21", "r149"."c22" FROM "r141" AS "r149"), "r148"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r150"."c39", "r150"."c40" FROM "r147" AS "r150") SELECT "r151"."c41", "r151"."c42", "r152"."c38" FROM "r147" AS "r151" CROSS JOIN (SELECT DISTINCT "r154"."c37", "r153"."c1", "r153"."c2" FROM "r148" AS "r153" CROSS JOIN LATERAL (SELECT "r155"."target" FROM "timeback_stored"."xml_slot_media" AS "r155" WHERE "r155"."xml" = "r153"."c1" AND "r155"."extractor" = "r153"."c2" OFFSET 0) AS "r154"("c37")) AS "r152"("c38", "c1", "c2") WHERE "r152"."c1" = "r151"."c39" AND "r152"."c2" = "r151"."c40") AS "r146"("c45", "c46", "c47") UNION SELECT "r156"."c75"::"pg_catalog"."text" AS "c116", "r156"."c76"::"pg_catalog"."text" AS "c117", "r156"."c77" AS "c118" FROM (WITH "r157"("c69", "c70", "c71", "c72") AS MATERIALIZED (SELECT "r159"."c19", "r159"."c20", "r159"."c21", "r159"."c22" FROM "r141" AS "r159"), "r158"("c51", "c52") AS MATERIALIZED (SELECT DISTINCT "r160"."c69", "r160"."c70" FROM "r157" AS "r160") SELECT "r161"."c71", "r161"."c72", "r162"."c68" FROM "r157" AS "r161" CROSS JOIN (SELECT DISTINCT "r164"."c67", "r163"."c51", "r163"."c52" FROM "r158" AS "r163" CROSS JOIN LATERAL (SELECT "r165"."target" FROM "timeback_stored"."json_slot_media" AS "r165" WHERE "r165"."xml" = "r163"."c51" AND "r165"."extractor" = "r163"."c52" OFFSET 0) AS "r164"("c67")) AS "r162"("c68", "c51", "c52") WHERE "r162"."c51" = "r161"."c69" AND "r162"."c52" = "r161"."c70") AS "r156"("c75", "c76", "c77") UNION SELECT "r166"."c110"::"pg_catalog"."text" AS "c116", "r166"."c111"::"pg_catalog"."text" AS "c117", "r166"."c112" AS "c118" FROM (WITH "r167"("c106", "c107", "c108") AS MATERIALIZED (SELECT "r169"."c94", "r169"."c95", "r169"."c96" FROM (SELECT DISTINCT "r170"."c91", "r170"."c92", "r170"."c93" FROM (SELECT "r171"."body_digest", "r171"."package", "r171"."path" FROM "timeback_stored"."version_document" AS "r171" OFFSET 0) AS "r170"("c91", "c92", "c93")) AS "r169"("c94", "c95", "c96")), "r168"("c81") AS MATERIALIZED (SELECT DISTINCT "r172"."c106" FROM "r167" AS "r172") SELECT "r173"."c107", "r173"."c108", "r174"."c105" FROM "r167" AS "r173" CROSS JOIN (SELECT DISTINCT "r176"."c104", "r175"."c81" FROM "r168" AS "r175" CROSS JOIN LATERAL (SELECT "r177"."target" FROM "timeback_stored"."body_slot" AS "r177" WHERE "r177"."body_digest" = "r175"."c81" OFFSET 0) AS "r176"("c104")) AS "r174"("c105", "c81") WHERE "r174"."c81" = "r173"."c106") AS "r166"("c110", "c111", "c112"))) AS "r145"("c116", "c117", "c118") OFFSET 0) AS "r144"("c125", "c126", "c127") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r179" WHERE "r179"."package" = "r144"."c125" AND "r179"."path" = "r144"."c126" AND "r179"."target" = "r144"."c127" LIMIT 1) AS "r178"("c141"))) AS "r140"; IF FOUND THEN RAISE EXCEPTION 'law __version_media_in_media_reference_vvrd3hxr4b is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_media_in_media_reference_vvrd3hxr4b'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r180"."c78", "r180"."c79", "r180"."c80", "r180"."c81" FROM (SELECT DISTINCT "r181"."c45", "r181"."c46", "r181"."c48", "r181"."c47" FROM (SELECT "r182"."c17", "r182"."c18", "r185"."c33", "r185"."c34" FROM (SELECT DISTINCT "r183"."c13", "r183"."c14", "r183"."c15", "r183"."c16" FROM (SELECT "r184"."digest", "r184"."extractor", "r184"."package", "r184"."path" FROM "timeback_stored"."version_document" AS "r184" OFFSET 0) AS "r183"("c13", "c14", "c15", "c16")) AS "r182"("c17", "c18", "c19", "c20") CROSS JOIN LATERAL (SELECT "r186"."name", "r186"."start" FROM "timeback_stored"."reference_target" AS "r186" WHERE "r186"."package" = "r182"."c19" AND "r186"."path" = "r182"."c20" OFFSET 0) AS "r185"("c33", "c34") OFFSET 0) AS "r181"("c45", "c46", "c47", "c48") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."xml_slot_reference" AS "r188" WHERE "r188"."xml" = "r181"."c45" AND "r188"."extractor" = "r181"."c46" AND "r188"."start" = "r181"."c48" AND "r188"."name" = "r181"."c47" LIMIT 1) AS "r187"("c67"))) AS "r180"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __version_target_in_xml_slot_reference_vgwnb47oy2 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_target_in_xml_slot_reference_vgwnb47oy2'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r189"."c52" FROM (SELECT DISTINCT "r190"."c41" FROM (SELECT "r191"."c39" FROM (WITH "r192"("c34", "c35", "c36") AS MATERIALIZED (SELECT "r194"."c15", "r194"."c16", "r194"."c17" FROM (SELECT DISTINCT "r195"."c12", "r195"."c13", "r195"."c14" FROM (SELECT "r196"."package", "r196"."path", "r196"."source" FROM "timeback_stored"."version_document" AS "r196" OFFSET 0) AS "r195"("c12", "c13", "c14")) AS "r194"("c15", "c16", "c17")), "r193"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r197"."c34", "r197"."c35" FROM "r192" AS "r197") SELECT "r198"."c36" FROM "r192" AS "r198" CROSS JOIN (SELECT DISTINCT "r200"."c1", "r200"."c2" FROM "r193" AS "r200" CROSS JOIN LATERAL (SELECT true FROM "qti"."custom_operator_call" AS "r202" WHERE "r202"."package" = "r200"."c1" AND "r202"."path" = "r200"."c2" AND "r202"."class_name" IN ('com.alpha-1edtech.ExternalApiScore'::"pg_catalog"."text", 'com.alpha-1edtech.FRQGraderScore'::"pg_catalog"."text", 'com.alpha-1edtech.AsyncScore'::"pg_catalog"."text") LIMIT 1) AS "r201"("c33")) AS "r199"("c1", "c2") WHERE "r199"."c1" = "r198"."c34" AND "r199"."c2" = "r198"."c35") AS "r191"("c39") OFFSET 0) AS "r190"("c41") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."source_bytes" AS "r204" WHERE "r204"."digest" = "r190"."c41" LIMIT 1) AS "r203"("c47"))) AS "r189"("c52")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __outside_graded_source_in_source_bytes_mwvz4zjdmo is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__outside_graded_source_in_source_bytes_mwvz4zjdmo'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (WITH "r206"("c17", "c18", "c19", "c20") AS MATERIALIZED (SELECT DISTINCT "r207"."c13", "r207"."c14", "r207"."c15", "r207"."c16" FROM (SELECT "r208"."digest", "r208"."extractor", "r208"."package", "r208"."path" FROM "timeback_stored"."version_document" AS "r208" OFFSET 0) AS "r207"("c13", "c14", "c15", "c16")) SELECT "r209"."c91", "r209"."c92", "r209"."c93", "r209"."c94" FROM (SELECT "r210"."c79", "r210"."c80", "r210"."c81", "r210"."c82" FROM ((SELECT "r211"."c79", "r211"."c80", "r211"."c81", "r211"."c82" FROM (SELECT "r212"."c19"::"pg_catalog"."text", "r212"."c20"::"pg_catalog"."text", "r213"."c39", "r213"."c38" FROM "r206" AS "r212" CROSS JOIN LATERAL (SELECT "r214"."name", "r214"."start" FROM "timeback_stored"."xml_slot_reference" AS "r214" WHERE "r214"."xml" = "r212"."c17" AND "r214"."extractor" = "r212"."c18" OFFSET 0) AS "r213"("c38", "c39") OFFSET 0) AS "r211"("c79", "c80", "c81", "c82") UNION SELECT "r215"."c79", "r215"."c80", "r215"."c81", "r215"."c82" FROM (SELECT "r216"."c19"::"pg_catalog"."text", "r216"."c20"::"pg_catalog"."text", "r217"."c68", "r217"."c67" FROM "r206" AS "r216" CROSS JOIN LATERAL (SELECT "r218"."name", "r218"."start" FROM "timeback_stored"."json_slot_reference" AS "r218" WHERE "r218"."xml" = "r216"."c17" AND "r218"."extractor" = "r216"."c18" OFFSET 0) AS "r217"("c67", "c68") OFFSET 0) AS "r215"("c79", "c80", "c81", "c82"))) AS "r210"("c79", "c80", "c81", "c82") OFFSET 0) AS "r209"("c91", "c92", "c93", "c94") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r220" WHERE "r220"."package" = "r209"."c91" AND "r220"."path" = "r209"."c92" AND "r220"."start" = "r209"."c93" AND "r220"."name" = "r209"."c94" LIMIT 1) AS "r219"("c112"))) AS "r205"; IF FOUND THEN RAISE EXCEPTION 'law __version_reference_slot_in_reference_target_xijmda3rk4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_reference_slot_in_reference_target_xijmda3rk4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r221"."kind", "r221"."identifier" FROM "timeback_stored"."document_key" AS "r221" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r223"."kind" FROM "timeback"."__stored_2t5q6mixyv" AS "r223" WHERE "r223"."kind" = "r221"."kind" AND "r223"."identifier" = "r221"."identifier" OFFSET 0) AS "r222"("c24"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_key_in_current_change_2hs6vg2cto is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_key_in_current_change_2hs6vg2cto'::"pg_catalog"."text"; END IF;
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

CREATE OR REPLACE FUNCTION "qti"."__judge_choice_rename_in_version_document_m47kk5grf4"("__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c22", "r1"."c23", "r1"."c24" FROM (SELECT DISTINCT "r2"."c4", "r2"."c3", "r2"."c5" FROM "pg_catalog"."unnest"("__delta_news_choice_rename_zov5gjf4ig") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."version_document" AS "r4" WHERE "r4"."kind" = "r2"."c4" AND "r4"."identifier" = "r2"."c3" AND "r4"."number" = "r2"."c5" AND "r4"."kind" = 0::smallint OFFSET 0) AS "r3"("c19"))) AS "r1"("c22", "c23", "c24")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_choice_rename_in_version_document_yvhlkqeh7p'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'choice_rename'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_choice_rename_in_version_document_m47kk5grf4"("qti"."__delta_news_choice_rename_zov5gjf4ig"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_content_json_in_json_slot_5jlsvjt6ay"("__delta_news_content_json_csdtyzwd7r" "qti"."__delta_news_content_json_csdtyzwd7r"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__json_slot_pk_cu56iznqpk) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c31", "r1"."c32", "r1"."c33" FROM (SELECT DISTINCT "r2"."c5", "r2"."c1", "r2"."c6" FROM "pg_catalog"."unnest"("__delta_news_content_json_csdtyzwd7r") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."json_slot" AS "r4" WHERE "r4"."xml" = "r2"."c5" AND "r4"."extractor" = "r2"."c1" AND "r4"."place" = "r2"."c6" AND "r4"."fill" = 2::smallint OFFSET 0) AS "r3"("c28"))) AS "r1"("c31", "c32", "c33")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_content_json_in_json_slot_d3iwrzkpyd'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'content_json'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_content_json_in_json_slot_5jlsvjt6ay"("qti"."__delta_news_content_json_csdtyzwd7r"[]) FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_has_metadata_metadata_seq_ecqz2ui5ka"("__selection_news_document_change_zvo7jppkqi" "qti"."__delta_news_document_change_guvgj65sng"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__document_metadata_pk_e4n5xzsmzw) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c28", "r1"."c29", "r1"."c30" FROM (SELECT DISTINCT "r2"."c8", "r2"."c7", "r2"."c13" FROM "pg_catalog"."unnest"("__selection_news_document_change_zvo7jppkqi") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") WHERE "r2"."c4" = true AND NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_metadata" AS "r4" WHERE "r4"."kind" = "r2"."c8" AND "r4"."identifier" = "r2"."c7" AND "r4"."seq" = "r2"."c13" OFFSET 0) AS "r3"("c25"))) AS "r1"("c28", "c29", "c30")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_change_has_metadata_metadata_seq_udgprknp6k'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_has_metadata_metadata_seq_ecqz2ui5ka"("qti"."__delta_news_document_change_guvgj65sng"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_has_owner_owner_seq_seq_in_c3uarjlo44"("__selection_news_document_change_owlsqa35td" "qti"."__delta_news_document_change_guvgj65sng"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__document_owner_pk_z7vugvv2qr) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c28", "r1"."c29", "r1"."c30" FROM (SELECT DISTINCT "r2"."c8", "r2"."c7", "r2"."c13" FROM "pg_catalog"."unnest"("__selection_news_document_change_owlsqa35td") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") WHERE "r2"."c5" = true AND NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_owner" AS "r4" WHERE "r4"."kind" = "r2"."c8" AND "r4"."identifier" = "r2"."c7" AND "r4"."seq" = "r2"."c13" OFFSET 0) AS "r3"("c25"))) AS "r1"("c28", "c29", "c30")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_change_has_owner_owner_seq_seq_in_qxy3p362o6'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_has_owner_owner_seq_seq_in_c3uarjlo44"("qti"."__delta_news_document_change_guvgj65sng"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_has_tools_seq_tools_seq_in_nozkj5ct72"("__selection_news_document_change_khhyxcprga" "qti"."__delta_news_document_change_guvgj65sng"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__test_tools_pk_wc6y7766u7) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c28", "r1"."c29", "r1"."c30" FROM (SELECT DISTINCT "r2"."c8", "r2"."c7", "r2"."c13" FROM "pg_catalog"."unnest"("__selection_news_document_change_khhyxcprga") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") WHERE "r2"."c6" = true AND NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."test_tools" AS "r4" WHERE "r4"."kind" = "r2"."c8" AND "r4"."identifier" = "r2"."c7" AND "r4"."seq" = "r2"."c13" OFFSET 0) AS "r3"("c25"))) AS "r1"("c28", "c29", "c30")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_change_has_tools_seq_tools_seq_in_lemkxhqwn7'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_has_tools_seq_tools_seq_in_nozkj5ct72"("qti"."__delta_news_document_change_guvgj65sng"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_key_in_current_change_lyrjgdg6bv"("__delta_olds_current_change_kt4ev7xzw3" "qti"."__delta_olds_current_change_kt4ev7xzw3"[], "__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_ONLY_SCAN(r9@r8 timeback.__current_change_key_identifier_kind_ngkn5h4ldl) NO_GATHER(r9@r8) INDEX_ONLY_SCAN(r7@r6 timeback_stored.__document_key_pk_jbvi6qx53q) NO_GATHER(r7@r6) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c46", "r5"."c47" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c1"::"pg_catalog"."text" AS "c13", "r3"."c2" AS "c14" FROM "pg_catalog"."unnest"("__delta_news_document_key_a5kisvjlci") AS "r3"("c1", "c2", "c3") UNION SELECT "r4"."c6"::"pg_catalog"."text" AS "c13", "r4"."c7" AS "c14" FROM "pg_catalog"."unnest"("__delta_olds_current_change_kt4ev7xzw3") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r6"."c44", "r6"."c45" FROM (SELECT "r1"."c16", "r1"."c15" FROM "timeback_stored"."document_key" AS "r7" WHERE "r7"."identifier" = "r1"."c15" AND "r7"."kind" = "r1"."c16" AND NOT EXISTS (SELECT 1 FROM (SELECT "r9"."kind" FROM "timeback"."__stored_2t5q6mixyv" AS "r9" WHERE "r9"."kind" = "r1"."c16" AND "r9"."identifier" = "r1"."c15" OFFSET 0) AS "r8"("c40")) LIMIT 1::bigint) AS "r6"("c44", "c45") OFFSET 0) AS "r5"("c46", "c47")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_key_in_current_change_3f5lmqys5q'::"pg_catalog"."text", SCHEMA = 'timeback'::"pg_catalog"."text", TABLE = '__stored_2t5q6mixyv'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_key_in_current_change_lyrjgdg6bv"("qti"."__delta_olds_current_change_kt4ev7xzw3"[], "qti"."__delta_news_document_key_a5kisvjlci"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_metadata_in_document_change_hry5qe2zvj"("__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c35", "r1"."c36", "r1"."c37" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c3" FROM "pg_catalog"."unnest"("__delta_news_document_metadata_vbhef7z33i") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."kind" = "r2"."c2" AND "r4"."identifier" = "r2"."c1" AND "r4"."metadata_seq" = "r2"."c3" AND "r4"."seq" = "r2"."c3" AND "r4"."has_metadata" = true OFFSET 0) AS "r3"("c32"))) AS "r1"("c35", "c36", "c37")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_metadata_in_document_change_ok6r6cn6ot'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_metadata'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_metadata_in_document_change_hry5qe2zvj"("qti"."__delta_news_document_metadata_vbhef7z33i"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_owner_in_document_change_qqb6hftpc2"("__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c35", "r1"."c36", "r1"."c37" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c4" FROM "pg_catalog"."unnest"("__delta_news_document_owner_5yumfehemg") AS "r2"("c1", "c2", "c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."kind" = "r2"."c2" AND "r4"."identifier" = "r2"."c1" AND "r4"."owner_seq" = "r2"."c4" AND "r4"."seq" = "r2"."c4" AND "r4"."has_owner" = true OFFSET 0) AS "r3"("c32"))) AS "r1"("c35", "c36", "c37")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_owner_in_document_change_dzzurreovt'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_owner'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_owner_in_document_change_qqb6hftpc2"("qti"."__delta_news_document_owner_5yumfehemg"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_version_content_in_version_bvlqmdz2yn"("__selection_news_document_version_q7sjyrkkxx" "qti"."__delta_news_document_version_mofiatodhy"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__version_document_pk_4uybhwznhe) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c32", "r1"."c33", "r1"."c34", "r1"."c35" FROM (SELECT DISTINCT "r2"."c3", "r2"."c2", "r2"."c4", "r2"."c6" FROM "pg_catalog"."unnest"("__selection_news_document_version_q7sjyrkkxx") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."version_document" AS "r4" WHERE "r4"."kind" = "r2"."c3" AND "r4"."identifier" = "r2"."c2" AND "r4"."number" = "r2"."c4" AND "r4"."seq" = "r2"."c6" OFFSET 0) AS "r3"("c28"))) AS "r1"("c32", "c33", "c34", "c35")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_version_content_in_version_document_qnm6jgafg3'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_version'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_version_content_in_version_bvlqmdz2yn"("qti"."__delta_news_document_version_mofiatodhy"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_SCAN(r7@r6 qti.__test_member_ix_document_item_package_root_kmuzhfjuf7) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c76", "r1"."c77", "r1"."c78", "r1"."c79" FROM (SELECT DISTINCT "r2"."c45", "r2"."c46", "r2"."c47", "r2"."c44" FROM (SELECT "r3"."c15", "r6"."c31", "r6"."c32", "r6"."c33" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r7"."package", "r7"."path", "r7"."start" FROM "qti"."test_member" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" OFFSET 0) AS "r6"("c31", "c32", "c33") OFFSET 0) AS "r2"("c44", "c45", "c46", "c47") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c45" AND "r9"."path" = "r2"."c46" AND "r9"."start" = "r2"."c47" AND "r9"."trait" = "r2"."c44" LIMIT 1) AS "r8"("c65"))) AS "r1"("c76", "c77", "c78", "c79")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_o6yobz577k'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 qti_traits.__item_trait_key_package_path_trait_vqxgvwcvsy) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c78", "r1"."c79", "r1"."c80", "r1"."c81" FROM (SELECT DISTINCT "r2"."c46", "r2"."c47", "r2"."c48", "r2"."c49" FROM (SELECT "r3"."c23", "r3"."c24", "r3"."c25", "r6"."c35" FROM (SELECT DISTINCT "r4"."c16", "r4"."c17", "r4"."c18", "r4"."c19", "r4"."c20" FROM (SELECT "r5"."c1", "r5"."c3", "r5"."c7", "r5"."c9", "r5"."c13" FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r4"("c16", "c17", "c18", "c19", "c20")) AS "r3"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r7"."trait" FROM "qti_traits"."__stored_o6yobz577k" AS "r7" WHERE "r7"."path" = "r3"."c21" AND "r7"."package" = "r3"."c22" OFFSET 0) AS "r6"("c35") OFFSET 0) AS "r2"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c46" AND "r9"."path" = "r2"."c47" AND "r9"."start" = "r2"."c48" AND "r9"."trait" = "r2"."c49" LIMIT 1) AS "r8"("c67"))) AS "r1"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'test_member'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("qti"."__delta_news_test_member_eiedodkalk"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("__delta_news_item_ref_trait_item_wrht6dvezr" "qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 qti_traits.__item_trait_key_package_path_trait_vqxgvwcvsy) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c19", "r1"."c20", "r1"."c21" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c6" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_item_wrht6dvezr") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_o6yobz577k" AS "r4" WHERE "r4"."package" = "r2"."c2" AND "r4"."path" = "r2"."c1" AND "r4"."trait" = "r2"."c6" OFFSET 0) AS "r3"("c16"))) AS "r1"("c19", "c20", "c21")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_4nlw2ykxps'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("__delta_olds_item_trait_2i3rkyitnn" "qti"."__delta_olds_item_trait_2i3rkyitnn"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 qti_traits.__item_ref_trait_item_ix_document_item_package_tsenwf24z2) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 qti_traits.__item_trait_key_package_path_trait_vqxgvwcvsy) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c61", "r1"."c62", "r1"."c63" FROM (SELECT DISTINCT "r2"."c36", "r2"."c37", "r2"."c38" FROM (SELECT "r3"."c13", "r3"."c14", "r3"."c15" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_olds_item_trait_2i3rkyitnn") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT true FROM "qti_traits"."__stored_4nlw2ykxps" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" AND "r7"."trait" = "r3"."c15" LIMIT 1) AS "r6"("c29") OFFSET 0) AS "r2"("c36", "c37", "c38") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti_traits"."__stored_o6yobz577k" AS "r9" WHERE "r9"."package" = "r2"."c36" AND "r9"."path" = "r2"."c37" AND "r9"."trait" = "r2"."c38" LIMIT 1) AS "r8"("c52"))) AS "r1"("c61", "c62", "c63")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_o6yobz577k'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_media_klcdkgp4ll"("__selection_news_json_slot_li3p7sdihc" "qti"."__delta_news_json_slot_b3v7imsixd"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__json_slot_media_pk_yntfp5n6a2) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c25", "r1"."c26", "r1"."c27" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_json_slot_li3p7sdihc") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."json_slot_media" AS "r4" WHERE "r4"."xml" = "r2"."c10" AND "r4"."extractor" = "r2"."c3" AND "r4"."place" = "r2"."c7" OFFSET 0) AS "r3"("c22"))) AS "r1"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_json_slot_fill_in_json_slot_media_poosthdhrp'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_media_klcdkgp4ll"("qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_reference_jemdodqfiv"("__selection_news_json_slot_ywelual2nc" "qti"."__delta_news_json_slot_b3v7imsixd"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__json_slot_reference_pk_4vu73lucz4) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c25", "r1"."c26", "r1"."c27" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_json_slot_ywelual2nc") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."json_slot_reference" AS "r4" WHERE "r4"."xml" = "r2"."c10" AND "r4"."extractor" = "r2"."c3" AND "r4"."place" = "r2"."c7" OFFSET 0) AS "r3"("c22"))) AS "r1"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_json_slot_fill_in_json_slot_reference_m6hnduqsc6'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_reference_jemdodqfiv"("qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_fill_in_content_json_qwzsrazwdo"("__selection_news_json_slot_eltdb2jf3w" "qti"."__delta_news_json_slot_b3v7imsixd"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__content_json_pk_igyixd5cac) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c25", "r1"."c26", "r1"."c27" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_json_slot_eltdb2jf3w") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."content_json" AS "r4" WHERE "r4"."xml" = "r2"."c10" AND "r4"."extractor" = "r2"."c3" AND "r4"."xml_place" = "r2"."c7" OFFSET 0) AS "r3"("c22"))) AS "r1"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_json_slot_fill_in_content_json_6felxiks34'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_fill_in_content_json_qwzsrazwdo"("qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_2faqyufnd6"("__selection_news_custom_operator_call_oeyjqt2grk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_SCAN(r7@r6 timeback_stored.__version_document_ix_package_path_62wmqowa63) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 timeback_stored.__source_bytes_pk_fsmchb7qkt) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c44" FROM (SELECT DISTINCT "r2"."c33" FROM (SELECT "r6"."c28" FROM (SELECT DISTINCT "r4"."c12", "r4"."c13" FROM (SELECT "r5"."c5", "r5"."c6" FROM "pg_catalog"."unnest"("__selection_news_custom_operator_call_oeyjqt2grk") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r4"("c12", "c13")) AS "r3"("c14", "c15") CROSS JOIN LATERAL (SELECT "r7"."source" FROM "timeback_stored"."version_document" AS "r7" WHERE "r7"."package" = "r3"."c14" AND "r7"."path" = "r3"."c15" OFFSET 0) AS "r6"("c28") OFFSET 0) AS "r2"("c33") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."source_bytes" AS "r9" WHERE "r9"."digest" = "r2"."c33" LIMIT 1) AS "r8"("c39"))) AS "r1"("c44")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_outside_graded_source_in_source_bytes_v6xgc36jed'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'custom_operator_call'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_2faqyufnd6"("qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_dhygjwylzs"("__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_ONLY_SCAN(r14@r13 qti.__custom_operator_call_ix_class_name_package_path_xlnsrrykv5) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 timeback_stored.__source_bytes_pk_fsmchb7qkt) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c52" FROM (SELECT DISTINCT "r2"."c41" FROM (SELECT "r3"."c39" FROM (WITH "r4"("c34", "c35", "c36") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c8", "r8"."c9", "r8"."c13" FROM "pg_catalog"."unnest"("__delta_news_version_document_hwz6i4yhkx") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c34", "r9"."c35" FROM "r4" AS "r9") SELECT "r10"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT true FROM "qti"."custom_operator_call" AS "r14" WHERE "r14"."package" = "r12"."c1" AND "r14"."path" = "r12"."c2" AND "r14"."class_name" IN ('com.alpha-1edtech.ExternalApiScore'::"pg_catalog"."text", 'com.alpha-1edtech.FRQGraderScore'::"pg_catalog"."text", 'com.alpha-1edtech.AsyncScore'::"pg_catalog"."text") LIMIT 1) AS "r13"("c33")) AS "r11"("c1", "c2") WHERE "r11"."c1" = "r10"."c34" AND "r11"."c2" = "r10"."c35") AS "r3"("c39") OFFSET 0) AS "r2"("c41") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."source_bytes" AS "r16" WHERE "r16"."digest" = "r2"."c41" LIMIT 1) AS "r15"("c47"))) AS "r1"("c52")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_outside_graded_source_in_source_bytes_v6xgc36jed'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_dhygjwylzs"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_test_tools_in_document_change_hwp6vogw75"("__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c35", "r1"."c36", "r1"."c37" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c3" FROM "pg_catalog"."unnest"("__delta_news_test_tools_kxyy5733gv") AS "r2"("c1", "c2", "c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."kind" = "r2"."c2" AND "r4"."identifier" = "r2"."c1" AND "r4"."seq" = "r2"."c3" AND "r4"."tools_seq" = "r2"."c3" AND "r4"."has_tools" = true OFFSET 0) AS "r3"("c32"))) AS "r1"("c35", "c36", "c37")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_test_tools_in_document_change_ijcwounpo6'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'test_tools'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_tools_in_document_change_hwp6vogw75"("qti"."__delta_news_test_tools_kxyy5733gv"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_document_in_document_version_vvb2idw6g4"("__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 timeback_stored.__document_version_pk_7rubs2chdj) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c40", "r1"."c41", "r1"."c42", "r1"."c43" FROM (SELECT DISTINCT "r2"."c5", "r2"."c4", "r2"."c7", "r2"."c12" FROM "pg_catalog"."unnest"("__delta_news_version_document_hwz6i4yhkx") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_version" AS "r4" WHERE "r4"."kind" = "r2"."c5" AND "r4"."identifier" = "r2"."c4" AND "r4"."number" = "r2"."c7" AND "r4"."seq" = "r2"."c12" AND "r4"."content" = 0::smallint OFFSET 0) AS "r3"("c36"))) AS "r1"("c40", "c41", "c42", "c43")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_document_in_document_version_xs2g7i4t37'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_document_in_document_version_vvb2idw6g4"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_ltzzagpi73"("__delta_news_body_slot_qljup54ybs" "qti"."__delta_news_body_slot_qljup54ybs"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_SCAN(r14@r13 timeback_stored.__version_document_ix_body_digest_dvx4ngimha) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c62", "r1"."c63", "r1"."c64" FROM (SELECT DISTINCT "r2"."c38", "r2"."c39", "r2"."c37" FROM (SELECT "r3"."c31", "r3"."c32", "r3"."c33" FROM (WITH "r4"("c28", "c29") AS MATERIALIZED (SELECT "r6"."c10", "r6"."c11" FROM (SELECT DISTINCT "r7"."c8", "r7"."c9" FROM (SELECT "r8"."c2", "r8"."c8" FROM "pg_catalog"."unnest"("__delta_news_body_slot_qljup54ybs") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") OFFSET 0) AS "r7"("c8", "c9")) AS "r6"("c10", "c11")), "r5"("c1") AS MATERIALIZED (SELECT DISTINCT "r9"."c28" FROM "r4" AS "r9") SELECT "r10"."c29", "r11"."c26", "r11"."c27" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c24", "r13"."c25", "r12"."c1" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."body_digest" = "r12"."c1" OFFSET 0) AS "r13"("c24", "c25")) AS "r11"("c26", "c27", "c1") WHERE "r11"."c1" = "r10"."c28") AS "r3"("c31", "c32", "c33") OFFSET 0) AS "r2"("c37", "c38", "c39") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c38" AND "r16"."path" = "r2"."c39" AND "r16"."target" = "r2"."c37" LIMIT 1) AS "r15"("c53"))) AS "r1"("c62", "c63", "c64")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'body_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_ltzzagpi73"("qti"."__delta_news_body_slot_qljup54ybs"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_sklbp6vwvk"("__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_ONLY_SCAN(r14@r13 timeback_stored.__version_document_ix_digest_extractor_kind_name_h7t7kksnwz) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c73", "r1"."c74", "r1"."c75" FROM (SELECT DISTINCT "r2"."c49", "r2"."c50", "r2"."c48" FROM (SELECT "r3"."c41", "r3"."c43", "r3"."c44" FROM (WITH "r4"("c37", "c38", "c39") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c1", "r8"."c4", "r8"."c5" FROM "pg_catalog"."unnest"("__delta_news_json_slot_media_vfxhc3wwp3") AS "r8"("c1", "c2", "c3", "c4", "c5") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c37", "r9"."c39" FROM "r4" AS "r9") SELECT "r10"."c38", "r11"."c35", "r11"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c33", "r13"."c34", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c33", "c34")) AS "r11"("c35", "c36", "c1", "c2") WHERE "r11"."c1" = "r10"."c37" AND "r11"."c2" = "r10"."c39") AS "r3"("c41", "c43", "c44") OFFSET 0) AS "r2"("c48", "c49", "c50") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c49" AND "r16"."path" = "r2"."c50" AND "r16"."target" = "r2"."c48" LIMIT 1) AS "r15"("c64"))) AS "r1"("c73", "c74", "c75")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot_media'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_sklbp6vwvk"("qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_6puttrvlh3"("__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r16@r15 timeback_stored.__xml_slot_media_pk_hcoyai6fej) NO_GATHER(r16@r15) JOIN_ORDER(r14@r13 r15@r13) NESTED_LOOP_PLAIN(r15@r13) NO_GATHER(r15@r13) JOIN_ORDER(r12@r7 r13@r7) HASH_JOIN(r13@r7) NO_GATHER(r13@r7) INDEX_SCAN(r26@r25 timeback_stored.__json_slot_media_pk_yntfp5n6a2) NO_GATHER(r26@r25) JOIN_ORDER(r24@r23 r25@r23) NESTED_LOOP_PLAIN(r25@r23) NO_GATHER(r25@r23) JOIN_ORDER(r22@r17 r23@r17) HASH_JOIN(r23@r17) NO_GATHER(r23@r17) NO_GATHER(r31@r30) NO_GATHER(r30@r28) INDEX_SCAN(r38@r37 timeback_stored.__body_slot_pk_udzgtjjsly) NO_GATHER(r38@r37) JOIN_ORDER(r36@r35 r37@r35) NESTED_LOOP_PLAIN(r37@r35) NO_GATHER(r37@r35) JOIN_ORDER(r34@r27 r35@r27) HASH_JOIN(r35@r27) NO_GATHER(r35@r27) NO_GATHER(r6@r5) INDEX_ONLY_SCAN(r40@r39 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r40@r39) NO_GATHER(r5@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (WITH "r2"("c19", "c20", "c21", "c22") AS MATERIALIZED (SELECT DISTINCT "r3"."c15", "r3"."c16", "r3"."c17", "r3"."c18" FROM (SELECT "r4"."c2", "r4"."c3", "r4"."c8", "r4"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_hwz6i4yhkx") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r3"("c15", "c16", "c17", "c18")) SELECT "r5"."c125", "r5"."c126", "r5"."c127" FROM (SELECT "r6"."c116", "r6"."c117", "r6"."c118" FROM ((SELECT "r7"."c45"::"pg_catalog"."text" AS "c116", "r7"."c46"::"pg_catalog"."text" AS "c117", "r7"."c47" AS "c118" FROM (WITH "r8"("c39", "c40", "c41", "c42") AS MATERIALIZED (SELECT "r10"."c19", "r10"."c20", "r10"."c21", "r10"."c22" FROM "r2" AS "r10"), "r9"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r11"."c39", "r11"."c40" FROM "r8" AS "r11") SELECT "r12"."c41", "r12"."c42", "r13"."c38" FROM "r8" AS "r12" CROSS JOIN (SELECT DISTINCT "r15"."c37", "r14"."c1", "r14"."c2" FROM "r9" AS "r14" CROSS JOIN LATERAL (SELECT "r16"."target" FROM "timeback_stored"."xml_slot_media" AS "r16" WHERE "r16"."xml" = "r14"."c1" AND "r16"."extractor" = "r14"."c2" OFFSET 0) AS "r15"("c37")) AS "r13"("c38", "c1", "c2") WHERE "r13"."c1" = "r12"."c39" AND "r13"."c2" = "r12"."c40") AS "r7"("c45", "c46", "c47") UNION SELECT "r17"."c75"::"pg_catalog"."text" AS "c116", "r17"."c76"::"pg_catalog"."text" AS "c117", "r17"."c77" AS "c118" FROM (WITH "r18"("c69", "c70", "c71", "c72") AS MATERIALIZED (SELECT "r20"."c19", "r20"."c20", "r20"."c21", "r20"."c22" FROM "r2" AS "r20"), "r19"("c51", "c52") AS MATERIALIZED (SELECT DISTINCT "r21"."c69", "r21"."c70" FROM "r18" AS "r21") SELECT "r22"."c71", "r22"."c72", "r23"."c68" FROM "r18" AS "r22" CROSS JOIN (SELECT DISTINCT "r25"."c67", "r24"."c51", "r24"."c52" FROM "r19" AS "r24" CROSS JOIN LATERAL (SELECT "r26"."target" FROM "timeback_stored"."json_slot_media" AS "r26" WHERE "r26"."xml" = "r24"."c51" AND "r26"."extractor" = "r24"."c52" OFFSET 0) AS "r25"("c67")) AS "r23"("c68", "c51", "c52") WHERE "r23"."c51" = "r22"."c69" AND "r23"."c52" = "r22"."c70") AS "r17"("c75", "c76", "c77") UNION SELECT "r27"."c110"::"pg_catalog"."text" AS "c116", "r27"."c111"::"pg_catalog"."text" AS "c117", "r27"."c112" AS "c118" FROM (WITH "r28"("c106", "c107", "c108") AS MATERIALIZED (SELECT "r30"."c94", "r30"."c95", "r30"."c96" FROM (SELECT DISTINCT "r31"."c91", "r31"."c92", "r31"."c93" FROM (SELECT "r32"."c1", "r32"."c8", "r32"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_hwz6i4yhkx") AS "r32"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r31"("c91", "c92", "c93")) AS "r30"("c94", "c95", "c96")), "r29"("c81") AS MATERIALIZED (SELECT DISTINCT "r33"."c106" FROM "r28" AS "r33") SELECT "r34"."c107", "r34"."c108", "r35"."c105" FROM "r28" AS "r34" CROSS JOIN (SELECT DISTINCT "r37"."c104", "r36"."c81" FROM "r29" AS "r36" CROSS JOIN LATERAL (SELECT "r38"."target" FROM "timeback_stored"."body_slot" AS "r38" WHERE "r38"."body_digest" = "r36"."c81" OFFSET 0) AS "r37"("c104")) AS "r35"("c105", "c81") WHERE "r35"."c81" = "r34"."c106") AS "r27"("c110", "c111", "c112"))) AS "r6"("c116", "c117", "c118") OFFSET 0) AS "r5"("c125", "c126", "c127") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r40" WHERE "r40"."package" = "r5"."c125" AND "r40"."path" = "r5"."c126" AND "r40"."target" = "r5"."c127" LIMIT 1) AS "r39"("c141"))) AS "r1"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_6puttrvlh3"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_fri4ljtchm"("__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_ONLY_SCAN(r14@r13 timeback_stored.__version_document_ix_digest_extractor_kind_name_h7t7kksnwz) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 qti.__media_reference_pk_xncuwxx7be) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c73", "r1"."c74", "r1"."c75" FROM (SELECT DISTINCT "r2"."c49", "r2"."c50", "r2"."c48" FROM (SELECT "r3"."c41", "r3"."c43", "r3"."c44" FROM (WITH "r4"("c37", "c38", "c39") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c1", "r8"."c4", "r8"."c5" FROM "pg_catalog"."unnest"("__delta_news_xml_slot_media_of433w2lnq") AS "r8"("c1", "c2", "c3", "c4", "c5") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c37", "r9"."c39" FROM "r4" AS "r9") SELECT "r10"."c38", "r11"."c35", "r11"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c33", "r13"."c34", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c33", "c34")) AS "r11"("c35", "c36", "c1", "c2") WHERE "r11"."c1" = "r10"."c37" AND "r11"."c2" = "r10"."c39") AS "r3"("c41", "c43", "c44") OFFSET 0) AS "r2"("c48", "c49", "c50") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c49" AND "r16"."path" = "r2"."c50" AND "r16"."target" = "r2"."c48" LIMIT 1) AS "r15"("c64"))) AS "r1"("c73", "c74", "c75")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot_media'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_fri4ljtchm"("qti"."__delta_news_xml_slot_media_of433w2lnq"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_c2rs2ooaws"("__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_ONLY_SCAN(r14@r13 timeback_stored.__version_document_ix_digest_extractor_kind_name_h7t7kksnwz) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c88", "r1"."c89", "r1"."c90", "r1"."c91" FROM (SELECT DISTINCT "r2"."c58", "r2"."c59", "r2"."c57", "r2"."c56" FROM (SELECT "r3"."c47", "r3"."c48", "r3"."c50", "r3"."c51" FROM (WITH "r4"("c42", "c43", "c44", "c45") AS MATERIALIZED (SELECT "r6"."c19", "r6"."c20", "r6"."c21", "r6"."c22" FROM (SELECT DISTINCT "r7"."c15", "r7"."c16", "r7"."c17", "r7"."c18" FROM (SELECT "r8"."c1", "r8"."c3", "r8"."c5", "r8"."c6" FROM "pg_catalog"."unnest"("__delta_news_json_slot_reference_4enpsjdjzs") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r7"("c15", "c16", "c17", "c18")) AS "r6"("c19", "c20", "c21", "c22")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c42", "r9"."c45" FROM "r4" AS "r9") SELECT "r10"."c43", "r10"."c44", "r11"."c40", "r11"."c41" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c38", "r13"."c39", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c38", "c39")) AS "r11"("c40", "c41", "c1", "c2") WHERE "r11"."c1" = "r10"."c42" AND "r11"."c2" = "r10"."c45") AS "r3"("c47", "c48", "c50", "c51") OFFSET 0) AS "r2"("c56", "c57", "c58", "c59") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r16" WHERE "r16"."package" = "r2"."c58" AND "r16"."path" = "r2"."c59" AND "r16"."start" = "r2"."c57" AND "r16"."name" = "r2"."c56" LIMIT 1) AS "r15"("c77"))) AS "r1"("c88", "c89", "c90", "c91")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_reference_slot_in_reference_target_3xgceqleic'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot_reference'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_c2rs2ooaws"("qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_wrtelpmti3"("__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r10@r9 timeback_stored.__xml_slot_reference_pk_vnzb244x45) NO_GATHER(r10@r9) JOIN_ORDER(r8@r7 r9@r7) NESTED_LOOP_PLAIN(r9@r7) NO_GATHER(r9@r7) INDEX_SCAN(r14@r13 timeback_stored.__json_slot_reference_pk_4vu73lucz4) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) NO_GATHER(r6@r5) INDEX_ONLY_SCAN(r16@r15 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r16@r15) NO_GATHER(r5@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (WITH "r2"("c17", "c18", "c19", "c20") AS MATERIALIZED (SELECT DISTINCT "r3"."c13", "r3"."c14", "r3"."c15", "r3"."c16" FROM (SELECT "r4"."c2", "r4"."c3", "r4"."c8", "r4"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_hwz6i4yhkx") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r3"("c13", "c14", "c15", "c16")) SELECT "r5"."c91", "r5"."c92", "r5"."c93", "r5"."c94" FROM (SELECT "r6"."c79", "r6"."c80", "r6"."c81", "r6"."c82" FROM ((SELECT "r7"."c79", "r7"."c80", "r7"."c81", "r7"."c82" FROM (SELECT "r8"."c19"::"pg_catalog"."text", "r8"."c20"::"pg_catalog"."text", "r9"."c39", "r9"."c38" FROM "r2" AS "r8" CROSS JOIN LATERAL (SELECT "r10"."name", "r10"."start" FROM "timeback_stored"."xml_slot_reference" AS "r10" WHERE "r10"."xml" = "r8"."c17" AND "r10"."extractor" = "r8"."c18" OFFSET 0) AS "r9"("c38", "c39") OFFSET 0) AS "r7"("c79", "c80", "c81", "c82") UNION SELECT "r11"."c79", "r11"."c80", "r11"."c81", "r11"."c82" FROM (SELECT "r12"."c19"::"pg_catalog"."text", "r12"."c20"::"pg_catalog"."text", "r13"."c68", "r13"."c67" FROM "r2" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."name", "r14"."start" FROM "timeback_stored"."json_slot_reference" AS "r14" WHERE "r14"."xml" = "r12"."c17" AND "r14"."extractor" = "r12"."c18" OFFSET 0) AS "r13"("c67", "c68") OFFSET 0) AS "r11"("c79", "c80", "c81", "c82"))) AS "r6"("c79", "c80", "c81", "c82") OFFSET 0) AS "r5"("c91", "c92", "c93", "c94") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r16" WHERE "r16"."package" = "r5"."c91" AND "r16"."path" = "r5"."c92" AND "r16"."start" = "r5"."c93" AND "r16"."name" = "r5"."c94" LIMIT 1) AS "r15"("c112"))) AS "r1"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_reference_slot_in_reference_target_3xgceqleic'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_wrtelpmti3"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_5akmnknyb3"("__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_ONLY_SCAN(r14@r13 timeback_stored.__version_document_ix_digest_extractor_kind_name_h7t7kksnwz) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c88", "r1"."c89", "r1"."c90", "r1"."c91" FROM (SELECT DISTINCT "r2"."c58", "r2"."c59", "r2"."c57", "r2"."c56" FROM (SELECT "r3"."c47", "r3"."c48", "r3"."c50", "r3"."c51" FROM (WITH "r4"("c42", "c43", "c44", "c45") AS MATERIALIZED (SELECT "r6"."c19", "r6"."c20", "r6"."c21", "r6"."c22" FROM (SELECT DISTINCT "r7"."c15", "r7"."c16", "r7"."c17", "r7"."c18" FROM (SELECT "r8"."c1", "r8"."c3", "r8"."c5", "r8"."c6" FROM "pg_catalog"."unnest"("__delta_news_xml_slot_reference_hxyxjdvtre") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r7"("c15", "c16", "c17", "c18")) AS "r6"("c19", "c20", "c21", "c22")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c42", "r9"."c45" FROM "r4" AS "r9") SELECT "r10"."c43", "r10"."c44", "r11"."c40", "r11"."c41" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c38", "r13"."c39", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c38", "c39")) AS "r11"("c40", "c41", "c1", "c2") WHERE "r11"."c1" = "r10"."c42" AND "r11"."c2" = "r10"."c45") AS "r3"("c47", "c48", "c50", "c51") OFFSET 0) AS "r2"("c56", "c57", "c58", "c59") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r16" WHERE "r16"."package" = "r2"."c58" AND "r16"."path" = "r2"."c59" AND "r16"."start" = "r2"."c57" AND "r16"."name" = "r2"."c56" LIMIT 1) AS "r15"("c77"))) AS "r1"("c88", "c89", "c90", "c91")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_reference_slot_in_reference_target_3xgceqleic'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot_reference'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_5akmnknyb3"("qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_yri5tvdvty"("__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r7@r6) NO_GATHER(r6@r4) INDEX_SCAN(r14@r13 timeback_stored.__version_document_ix_package_path_62wmqowa63) NO_GATHER(r14@r13) JOIN_ORDER(r12@r11 r13@r11) NESTED_LOOP_PLAIN(r13@r11) NO_GATHER(r13@r11) JOIN_ORDER(r10@r3 r11@r3) HASH_JOIN(r11@r3) NO_GATHER(r11@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r16@r15 timeback_stored.__xml_slot_reference_key_xml_extractor_start_name_vvvisd5ais) NO_GATHER(r16@r15) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c89", "r1"."c90", "r1"."c91", "r1"."c92" FROM (SELECT DISTINCT "r2"."c58", "r2"."c59", "r2"."c57", "r2"."c56" FROM (SELECT "r3"."c46", "r3"."c49", "r3"."c50", "r3"."c51" FROM (WITH "r4"("c42", "c43", "c44", "c45") AS MATERIALIZED (SELECT "r6"."c19", "r6"."c20", "r6"."c21", "r6"."c22" FROM (SELECT DISTINCT "r7"."c15", "r7"."c16", "r7"."c17", "r7"."c18" FROM (SELECT "r8"."c3", "r8"."c4", "r8"."c5", "r8"."c9" FROM "pg_catalog"."unnest"("__delta_news_reference_target_tslpsk3og5") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") OFFSET 0) AS "r7"("c15", "c16", "c17", "c18")) AS "r6"("c19", "c20", "c21", "c22")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c43", "r9"."c44" FROM "r4" AS "r9") SELECT "r10"."c42", "r10"."c45", "r11"."c40", "r11"."c41" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c38", "r13"."c39", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."digest", "r14"."extractor" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."package" = "r12"."c1" AND "r14"."path" = "r12"."c2" OFFSET 0) AS "r13"("c38", "c39")) AS "r11"("c40", "c41", "c1", "c2") WHERE "r11"."c1" = "r10"."c43" AND "r11"."c2" = "r10"."c44") AS "r3"("c46", "c49", "c50", "c51") OFFSET 0) AS "r2"("c56", "c57", "c58", "c59") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."xml_slot_reference" AS "r16" WHERE "r16"."xml" = "r2"."c58" AND "r16"."extractor" = "r2"."c59" AND "r16"."start" = "r2"."c57" AND "r16"."name" = "r2"."c56" LIMIT 1) AS "r15"("c78"))) AS "r1"("c89", "c90", "c91", "c92")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_target_in_xml_slot_reference_fy6wedxhdl'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'reference_target'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_yri5tvdvty"("qti"."__delta_news_reference_target_tslpsk3og5"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_a5rtdahwbs"("__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) INDEX_ONLY_SCAN(r7@r6 timeback_stored.__reference_target_pk_4y26a62n73) NO_GATHER(r7@r6) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) NO_GATHER(r3@r2) NO_GATHER(r6@r2) INDEX_ONLY_SCAN(r9@r8 timeback_stored.__xml_slot_reference_key_xml_extractor_start_name_vvvisd5ais) NO_GATHER(r9@r8) NO_GATHER(r2@r1) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c78", "r1"."c79", "r1"."c80", "r1"."c81" FROM (SELECT DISTINCT "r2"."c45", "r2"."c46", "r2"."c48", "r2"."c47" FROM (SELECT "r3"."c17", "r3"."c18", "r6"."c33", "r6"."c34" FROM (SELECT DISTINCT "r4"."c13", "r4"."c14", "r4"."c15", "r4"."c16" FROM (SELECT "r5"."c2", "r5"."c3", "r5"."c8", "r5"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_hwz6i4yhkx") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r4"("c13", "c14", "c15", "c16")) AS "r3"("c17", "c18", "c19", "c20") CROSS JOIN LATERAL (SELECT "r7"."name", "r7"."start" FROM "timeback_stored"."reference_target" AS "r7" WHERE "r7"."package" = "r3"."c19" AND "r7"."path" = "r3"."c20" OFFSET 0) AS "r6"("c33", "c34") OFFSET 0) AS "r2"("c45", "c46", "c47", "c48") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."xml_slot_reference" AS "r9" WHERE "r9"."xml" = "r2"."c45" AND "r9"."extractor" = "r2"."c46" AND "r9"."start" = "r2"."c48" AND "r9"."name" = "r2"."c47" LIMIT 1) AS "r8"("c67"))) AS "r1"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_target_in_xml_slot_reference_fy6wedxhdl'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_a5rtdahwbs"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_media_6q7doieiwf"("__selection_news_xml_slot_k3zwrdvkqe" "qti"."__delta_news_xml_slot_t52fcn72tn"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__xml_slot_media_pk_hcoyai6fej) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c25", "r1"."c26", "r1"."c27" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_xml_slot_k3zwrdvkqe") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."xml_slot_media" AS "r4" WHERE "r4"."xml" = "r2"."c10" AND "r4"."extractor" = "r2"."c3" AND "r4"."place" = "r2"."c7" OFFSET 0) AS "r3"("c22"))) AS "r1"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_xml_slot_fill_in_xml_slot_media_2my3ek3ekd'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_media_6q7doieiwf"("qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_reference_cdmaequldr"("__selection_news_xml_slot_zb4ymjfy2u" "qti"."__delta_news_xml_slot_t52fcn72tn"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__xml_slot_reference_pk_vnzb244x45) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c25", "r1"."c26", "r1"."c27" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_xml_slot_zb4ymjfy2u") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."xml_slot_reference" AS "r4" WHERE "r4"."xml" = "r2"."c10" AND "r4"."extractor" = "r2"."c3" AND "r4"."place" = "r2"."c7" OFFSET 0) AS "r3"("c22"))) AS "r1"("c25", "c26", "c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_xml_slot_fill_in_xml_slot_reference_zdj267dxuu'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_reference_cdmaequldr"("qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM PUBLIC;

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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_42lob7emwg" FROM "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 6::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) INTO "__delta_news_document_42lob7emwg";
  SELECT '{}'::"qti"."__delta_news_document_42lob7emwg"[] AS "c1", '{}'::"qti"."__delta_news_document_42lob7emwg"[] AS "c2" INTO "__selection_news_document_226zshumkx", "__selection_news_document_mcwnl3wmen";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r3"."root" AS "c1", "pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", "r3"."__count")::"qti"."__delta_news_document_42lob7emwg") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r3" WHERE "r3"."root" IN (0::smallint, 2::smallint) GROUP BY "r3"."root" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_document_226zshumkx" := "__group_rows_1"; WHEN 2::smallint THEN "__selection_news_document_mcwnl3wmen" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_document_226zshumkx") > 0 THEN PERFORM "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("__selection_news_document_226zshumkx"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_mcwnl3wmen") > 0 THEN PERFORM "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("__selection_news_document_mcwnl3wmen"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_cvgutbhpxd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_hvvcng2vv6"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__selection_news_document_change_zvo7jppkqi" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__selection_news_document_change_owlsqa35td" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__selection_news_document_change_khhyxcprga" "qti"."__delta_news_document_change_guvgj65sng"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_change_guvgj65sng" FROM "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 7::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) INTO "__delta_news_document_change_guvgj65sng";
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", "r3"."__count")::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r3" WHERE "r3"."metadata_seq" = "r3"."seq" INTO "__selection_news_document_change_zvo7jppkqi";
  SELECT COALESCE("pg_catalog"."array_agg"(("r4"."at", "r4"."created_at", "r4"."floor", "r4"."has_metadata", "r4"."has_owner", "r4"."has_tools", "r4"."identifier", "r4"."kind", "r4"."metadata_seq", "r4"."owner_seq", "r4"."prior", "r4"."revision", "r4"."seq", "r4"."source", "r4"."standing", "r4"."tools_seq", "r4"."updated_at", "r4"."version", "r4"."__count")::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r4" WHERE "r4"."owner_seq" = "r4"."seq" INTO "__selection_news_document_change_owlsqa35td";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."at", "r5"."created_at", "r5"."floor", "r5"."has_metadata", "r5"."has_owner", "r5"."has_tools", "r5"."identifier", "r5"."kind", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."source", "r5"."standing", "r5"."tools_seq", "r5"."updated_at", "r5"."version", "r5"."__count")::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r5" WHERE "r5"."seq" = "r5"."tools_seq" INTO "__selection_news_document_change_khhyxcprga";
  IF "pg_catalog"."cardinality"("__selection_news_document_change_zvo7jppkqi") > 0 THEN PERFORM "qti"."__judge_document_change_has_metadata_metadata_seq_ecqz2ui5ka"("__selection_news_document_change_zvo7jppkqi"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_change_owlsqa35td") > 0 THEN PERFORM "qti"."__judge_document_change_has_owner_owner_seq_seq_in_c3uarjlo44"("__selection_news_document_change_owlsqa35td"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_change_khhyxcprga") > 0 THEN PERFORM "qti"."__judge_document_change_has_tools_seq_tools_seq_in_nozkj5ct72"("__selection_news_document_change_khhyxcprga"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_hvvcng2vv6"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_version_uwa42htxlv"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__selection_news_document_version_q7sjyrkkxx" "qti"."__delta_news_document_version_mofiatodhy"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_version_mofiatodhy" FROM "qti"."__judge_rows_document_version_ewbmtathdx" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 12::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) INTO "__delta_news_document_version_mofiatodhy";
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", "r3"."seq", "r3"."__count")::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "pg_catalog"."unnest"("__delta_news_document_version_mofiatodhy") AS "r3" WHERE "r3"."content" = 0::smallint INTO "__selection_news_document_version_q7sjyrkkxx";
  IF "pg_catalog"."cardinality"("__selection_news_document_version_q7sjyrkkxx") > 0 THEN PERFORM "qti"."__judge_document_version_content_in_version_bvlqmdz2yn"("__selection_news_document_version_q7sjyrkkxx"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_version_uwa42htxlv"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_trait_xswmhjrjv6"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_item_trait_56g4xjo4b4" "qti"."__delta_news_item_trait_56g4xjo4b4"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_item_trait_56g4xjo4b4" FROM "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 17::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) INTO "__delta_news_item_trait_56g4xjo4b4";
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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_olds_item_trait_2i3rkyitnn" FROM "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 17::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("__delta_olds_item_trait_2i3rkyitnn"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_4bkwswybyt"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_body_slot_xzxv2j47ao"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_body_slot_l4pnvx5grz"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_body_slot_qljup54ybs" "qti"."__delta_news_body_slot_qljup54ybs"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."body_digest", "r3"."encoding", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."__count")::"qti"."__delta_news_body_slot_qljup54ybs"), '{}'::"qti"."__delta_news_body_slot_qljup54ybs"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_body_slot_qpd22ahvs6" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_body_slot_qljup54ybs") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 0::smallint INTO "__delta_news_body_slot_qljup54ybs";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_qljup54ybs") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10")::"qti"."__delta_news_body_slot_qljup54ybs"), '{}'::"qti"."__delta_news_body_slot_qljup54ybs"[]) FROM (SELECT "r5"."after", "r5"."body_digest", "r5"."encoding", "r5"."from", "r5"."octets", "r5"."place", "r5"."slots", "r5"."target", "r5"."to", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."body_digest", "r5"."place", "r5"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."body_digest", "r5"."place", "r5"."target" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_body_slot_qljup54ybs") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12") WHERE "r4"."c11" > 0::bigint AND "r4"."c12" = 1::bigint INTO "__delta_news_body_slot_qljup54ybs"; END IF;
  RETURN QUERY SELECT "__delta_news_body_slot_qljup54ybs" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_body_slot_xzxv2j47ao"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_body_slot_dqq7dbklep"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_body_slot_qljup54ybs" "qti"."__delta_news_body_slot_qljup54ybs"[];
BEGIN
  IF 0::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_body_slot_xzxv2j47ao"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_body_slot_qljup54ybs"; ELSE "__delta_news_body_slot_qljup54ybs" := '{}'::"qti"."__delta_news_body_slot_qljup54ybs"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_qljup54ybs") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_ltzzagpi73"("__delta_news_body_slot_qljup54ybs"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_body_slot_dqq7dbklep"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_canonical_232_fa_50_baa_3182_ee_pkljyxfxq3"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) JOIN_ORDER(r4 r5 r6) NESTED_LOOP_PLAIN(r5) NESTED_LOOP_PLAIN(r6) TID_SCAN(r5) NO_GATHER(r4) NO_GATHER(r7) NO_GATHER(r9)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."__count")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 30::smallint INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."package", "r6"."path")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r4" CROSS JOIN "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r5" CROSS JOIN LATERAL "pg_catalog"."unnest"("r5"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r6" WHERE "r5"."ctid" = "r4"."c1" AND "r4"."c2" = 30::smallint INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7";
  IF "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."c1", "r7"."c2")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM (SELECT "r8"."package", "r8"."path", "pg_catalog"."sum"("r8"."__count") OVER (PARTITION BY "r8"."package", "r8"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r8"."package", "r8"."path" ORDER BY "r8"."__count") FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r8") AS "r7"("c1", "c2", "c3", "c4") WHERE "r7"."c3" < 0::bigint AND "r7"."c4" = 1::bigint INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]) FROM (SELECT "r10"."package", "r10"."path", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."package", "r10"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."package", "r10"."path" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5") WHERE "r9"."c4" > 0::bigint AND "r9"."c5" = 1::bigint INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"; END IF;
  RETURN QUERY SELECT "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_choice_rename_iqnrfd6hcs"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_choice_rename_smvgksfmat"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."forward", "r3"."fresh", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."old", "r3"."response", "r3"."set", "r3"."__count")::"qti"."__delta_news_choice_rename_zov5gjf4ig"), '{}'::"qti"."__delta_news_choice_rename_zov5gjf4ig"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_choice_rename_y7d36zjgy7" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_choice_rename_zov5gjf4ig") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 1::smallint INTO "__delta_news_choice_rename_zov5gjf4ig";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_zov5gjf4ig") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9")::"qti"."__delta_news_choice_rename_zov5gjf4ig"), '{}'::"qti"."__delta_news_choice_rename_zov5gjf4ig"[]) FROM (SELECT "r5"."forward", "r5"."fresh", "r5"."identifier", "r5"."kind", "r5"."number", "r5"."old", "r5"."response", "r5"."set", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."fresh"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."fresh" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_choice_rename_zov5gjf4ig") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") WHERE "r4"."c10" > 0::bigint AND "r4"."c11" = 1::bigint INTO "__delta_news_choice_rename_zov5gjf4ig"; END IF;
  RETURN QUERY SELECT "__delta_news_choice_rename_zov5gjf4ig" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_choice_rename_iqnrfd6hcs"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_choice_rename_nmqorfodw5"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[];
BEGIN
  IF 1::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_choice_rename_iqnrfd6hcs"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_choice_rename_zov5gjf4ig"; ELSE "__delta_news_choice_rename_zov5gjf4ig" := '{}'::"qti"."__delta_news_choice_rename_zov5gjf4ig"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_zov5gjf4ig") > 0 THEN PERFORM "qti"."__judge_choice_rename_in_version_document_m47kk5grf4"("__delta_news_choice_rename_zov5gjf4ig"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_choice_rename_nmqorfodw5"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_content_json_xuv7gfva3i"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_content_json_7sj2w5x33n"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_content_json_csdtyzwd7r" "qti"."__delta_news_content_json_csdtyzwd7r"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."octets", "r3"."slots", "r3"."text", "r3"."xml", "r3"."xml_place", "r3"."xml_slots", "r3"."__count")::"qti"."__delta_news_content_json_csdtyzwd7r"), '{}'::"qti"."__delta_news_content_json_csdtyzwd7r"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_content_json_3noo5m7cnp" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_content_json_csdtyzwd7r") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 2::smallint INTO "__delta_news_content_json_csdtyzwd7r";
  IF "pg_catalog"."cardinality"("__delta_news_content_json_csdtyzwd7r") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8")::"qti"."__delta_news_content_json_csdtyzwd7r"), '{}'::"qti"."__delta_news_content_json_csdtyzwd7r"[]) FROM (SELECT "r5"."extractor", "r5"."octets", "r5"."slots", "r5"."text", "r5"."xml", "r5"."xml_place", "r5"."xml_slots", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."xml_place"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."xml_place" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_content_json_csdtyzwd7r") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r4"."c9" > 0::bigint AND "r4"."c10" = 1::bigint INTO "__delta_news_content_json_csdtyzwd7r"; END IF;
  RETURN QUERY SELECT "__delta_news_content_json_csdtyzwd7r" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_content_json_xuv7gfva3i"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_content_json_jqxijqoy6i"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_content_json_csdtyzwd7r" "qti"."__delta_news_content_json_csdtyzwd7r"[];
BEGIN
  IF 2::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_content_json_xuv7gfva3i"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_content_json_csdtyzwd7r"; ELSE "__delta_news_content_json_csdtyzwd7r" := '{}'::"qti"."__delta_news_content_json_csdtyzwd7r"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_content_json_csdtyzwd7r") > 0 THEN PERFORM "qti"."__judge_content_json_in_json_slot_5jlsvjt6ay"("__delta_news_content_json_csdtyzwd7r"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_content_json_jqxijqoy6i"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_current_change_7vnikqfbxj"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_current_change_h77h4oscbt"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_olds_current_change_kt4ev7xzw3" "qti"."__delta_olds_current_change_kt4ev7xzw3"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."revision", "r3"."seq", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version")::"qti"."__delta_olds_current_change_kt4ev7xzw3"), '{}'::"qti"."__delta_olds_current_change_kt4ev7xzw3"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_current_change_7qaspsfyv5" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_olds_current_change_kt4ev7xzw3") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 3::smallint INTO "__delta_olds_current_change_kt4ev7xzw3";
  RETURN QUERY SELECT "__delta_olds_current_change_kt4ev7xzw3" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_current_change_7vnikqfbxj"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_custom_operator_call_324tvegfhg"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_custom_operator_call_s6pnhg3fxz"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_custom_operator_call_zvlfa5xbfk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."class_name", "r3"."element_children", "r3"."has_open_attribute", "r3"."language", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"), '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_custom_operator_call_epirxnczfu" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_custom_operator_call_zvlfa5xbfk") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 4::smallint INTO "__delta_news_custom_operator_call_zvlfa5xbfk";
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_zvlfa5xbfk") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8")::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"), '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM (SELECT "r5"."class_name", "r5"."element_children", "r5"."has_open_attribute", "r5"."language", "r5"."package", "r5"."path", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."class_name"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."class_name" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_custom_operator_call_zvlfa5xbfk") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r4"."c9" > 0::bigint AND "r4"."c10" = 1::bigint INTO "__delta_news_custom_operator_call_zvlfa5xbfk"; END IF;
  RETURN QUERY SELECT "__delta_news_custom_operator_call_zvlfa5xbfk" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_custom_operator_call_324tvegfhg"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_custom_operator_call_zojh2dqcoq"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_custom_operator_call_zvlfa5xbfk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[];
  "__selection_news_custom_operator_call_oeyjqt2grk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[];
BEGIN
  IF 4::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_custom_operator_call_324tvegfhg"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_custom_operator_call_zvlfa5xbfk"; ELSE "__delta_news_custom_operator_call_zvlfa5xbfk" := '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."class_name", "r2"."element_children", "r2"."has_open_attribute", "r2"."language", "r2"."package", "r2"."path", "r2"."start", "r2"."__count")::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"), '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM "pg_catalog"."unnest"("__delta_news_custom_operator_call_zvlfa5xbfk") AS "r2" WHERE "r2"."class_name" IN ('com.alpha-1edtech.ExternalApiScore'::"pg_catalog"."text", 'com.alpha-1edtech.FRQGraderScore'::"pg_catalog"."text", 'com.alpha-1edtech.AsyncScore'::"pg_catalog"."text") INTO "__selection_news_custom_operator_call_oeyjqt2grk";
  IF "pg_catalog"."cardinality"("__selection_news_custom_operator_call_oeyjqt2grk") > 0 THEN PERFORM "qti"."__judge_outside_graded_source_in_source_bytes_2faqyufnd6"("__selection_news_custom_operator_call_oeyjqt2grk"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_custom_operator_call_zojh2dqcoq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_declaration_name_6wwan65gmm"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_declaration_name_invtnjqemm" "qti"."__delta_news_declaration_name_invtnjqemm"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_declaration_name_invtnjqemm"), '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_declaration_name_invtnjqemm") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 5::smallint INTO "__delta_news_declaration_name_invtnjqemm";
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
  IF 5::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_declaration_name_5cr6j3tfqu"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_declaration_name_invtnjqemm"; ELSE "__delta_news_declaration_name_invtnjqemm" := '{}'::"qti"."__delta_news_declaration_name_invtnjqemm"[]; END IF;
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", "r3"."__count")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_42lob7emwg") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 6::smallint INTO "__delta_news_document_42lob7emwg";
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM (SELECT "r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."package", "r5"."path", "r5"."root", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."root" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_document_42lob7emwg"; END IF;
  INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r6" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_change_zzjrc6knib"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", "r3"."__count")::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_change_guvgj65sng") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 7::smallint INTO "__delta_news_document_change_guvgj65sng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11", "r4"."c12", "r4"."c13", "r4"."c14", "r4"."c15", "r4"."c16", "r4"."c17", "r4"."c18", "r4"."c19")::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM (SELECT "r5"."at", "r5"."created_at", "r5"."floor", "r5"."has_metadata", "r5"."has_owner", "r5"."has_tools", "r5"."identifier", "r5"."kind", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."source", "r5"."standing", "r5"."tools_seq", "r5"."updated_at", "r5"."version", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."at", "r5"."created_at", "r5"."has_metadata", "r5"."has_owner", "r5"."has_tools", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."source", "r5"."standing", "r5"."tools_seq", "r5"."updated_at", "r5"."version"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."at", "r5"."created_at", "r5"."has_metadata", "r5"."has_owner", "r5"."has_tools", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."source", "r5"."standing", "r5"."tools_seq", "r5"."updated_at", "r5"."version" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18", "c19", "c20", "c21") WHERE "r4"."c20" > 0::bigint AND "r4"."c21" = 1::bigint INTO "__delta_news_document_change_guvgj65sng"; END IF;
  INSERT INTO "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r6" ("__delta_news_document_change_guvgj65sng") VALUES ("__delta_news_document_change_guvgj65sng") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_change_zzjrc6knib"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_key_4a4bq4wxy7"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_key_e23klmvzel"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."name", "r3"."__count")::"qti"."__delta_news_document_key_a5kisvjlci"), '{}'::"qti"."__delta_news_document_key_a5kisvjlci"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_key_lrdodl5izv" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_key_a5kisvjlci") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 8::smallint INTO "__delta_news_document_key_a5kisvjlci";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_a5kisvjlci") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4")::"qti"."__delta_news_document_key_a5kisvjlci"), '{}'::"qti"."__delta_news_document_key_a5kisvjlci"[]) FROM (SELECT "r5"."identifier", "r5"."kind", "r5"."name", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_key_a5kisvjlci") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6") WHERE "r4"."c5" > 0::bigint AND "r4"."c6" = 1::bigint INTO "__delta_news_document_key_a5kisvjlci"; END IF;
  RETURN QUERY SELECT "__delta_news_document_key_a5kisvjlci" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_key_4a4bq4wxy7"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_current_change_zhpkr6uqch"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_olds_current_change_kt4ev7xzw3" "qti"."__delta_olds_current_change_kt4ev7xzw3"[];
  "__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[];
BEGIN
  IF 3::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_current_change_7vnikqfbxj"("__tids", "__tags") AS "r1"("c1") INTO "__delta_olds_current_change_kt4ev7xzw3"; ELSE "__delta_olds_current_change_kt4ev7xzw3" := '{}'::"qti"."__delta_olds_current_change_kt4ev7xzw3"[]; END IF;
  IF 8::smallint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "qti"."__judge_net_document_key_4a4bq4wxy7"("__tids", "__tags") AS "r2"("c1") INTO "__delta_news_document_key_a5kisvjlci"; ELSE "__delta_news_document_key_a5kisvjlci" := '{}'::"qti"."__delta_news_document_key_a5kisvjlci"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_kt4ev7xzw3") > 0 OR "pg_catalog"."cardinality"("__delta_news_document_key_a5kisvjlci") > 0 THEN PERFORM "qti"."__judge_document_key_in_current_change_lyrjgdg6bv"("__delta_olds_current_change_kt4ev7xzw3", "__delta_news_document_key_a5kisvjlci"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_current_change_zhpkr6uqch"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_metadata_afwzgpmibd"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_metadata_lnacilfhdo"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."seq", "r3"."strings", "r3"."value", "r3"."__count")::"qti"."__delta_news_document_metadata_vbhef7z33i"), '{}'::"qti"."__delta_news_document_metadata_vbhef7z33i"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_metadata_k7sh43i5xc" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_metadata_vbhef7z33i") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 9::smallint INTO "__delta_news_document_metadata_vbhef7z33i";
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_vbhef7z33i") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6")::"qti"."__delta_news_document_metadata_vbhef7z33i"), '{}'::"qti"."__delta_news_document_metadata_vbhef7z33i"[]) FROM (SELECT "r5"."identifier", "r5"."kind", "r5"."seq", "r5"."strings", "r5"."value", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."seq" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_metadata_vbhef7z33i") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r4"."c7" > 0::bigint AND "r4"."c8" = 1::bigint INTO "__delta_news_document_metadata_vbhef7z33i"; END IF;
  RETURN QUERY SELECT "__delta_news_document_metadata_vbhef7z33i" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_metadata_afwzgpmibd"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_metadata_xvqazdtwup"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[];
BEGIN
  IF 9::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_metadata_afwzgpmibd"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_document_metadata_vbhef7z33i"; ELSE "__delta_news_document_metadata_vbhef7z33i" := '{}'::"qti"."__delta_news_document_metadata_vbhef7z33i"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_vbhef7z33i") > 0 THEN PERFORM "qti"."__judge_document_metadata_in_document_change_hry5qe2zvj"("__delta_news_document_metadata_vbhef7z33i"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_metadata_xvqazdtwup"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_owner_ffkwo3ggnx"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_owner_cnlrk6p7or"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."owner", "r3"."seq", "r3"."__count")::"qti"."__delta_news_document_owner_5yumfehemg"), '{}'::"qti"."__delta_news_document_owner_5yumfehemg"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_owner_mibofxjm4i" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_owner_5yumfehemg") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 10::smallint INTO "__delta_news_document_owner_5yumfehemg";
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_5yumfehemg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"qti"."__delta_news_document_owner_5yumfehemg"), '{}'::"qti"."__delta_news_document_owner_5yumfehemg"[]) FROM (SELECT "r5"."identifier", "r5"."kind", "r5"."owner", "r5"."seq", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."seq" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_owner_5yumfehemg") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_document_owner_5yumfehemg"; END IF;
  RETURN QUERY SELECT "__delta_news_document_owner_5yumfehemg" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_owner_ffkwo3ggnx"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_owner_4j4zn6cajn"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[];
BEGIN
  IF 10::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_owner_ffkwo3ggnx"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_document_owner_5yumfehemg"; ELSE "__delta_news_document_owner_5yumfehemg" := '{}'::"qti"."__delta_news_document_owner_5yumfehemg"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_5yumfehemg") > 0 THEN PERFORM "qti"."__judge_document_owner_in_document_change_qqb6hftpc2"("__delta_news_document_owner_5yumfehemg"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_owner_4j4zn6cajn"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_reference_issxnu3sb5"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_document_reference_ve32yrml7j"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_reference_yss2pxebe5" "qti"."__delta_news_document_reference_yss2pxebe5"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."scope", "r3"."start", "r3"."__count")::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_reference_yss2pxebe5") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 11::smallint INTO "__delta_news_document_reference_yss2pxebe5";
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
  IF 11::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_reference_issxnu3sb5"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_document_reference_yss2pxebe5"; ELSE "__delta_news_document_reference_yss2pxebe5" := '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."kind", "r2"."name", "r2"."package", "r2"."path", "r2"."scope", "r2"."start", "r2"."__count")::"qti"."__delta_news_document_reference_yss2pxebe5"), '{}'::"qti"."__delta_news_document_reference_yss2pxebe5"[]) FROM "pg_catalog"."unnest"("__delta_news_document_reference_yss2pxebe5") AS "r2" WHERE "r2"."scope" = 2::smallint INTO "__selection_news_document_reference_qhnu2ya7oc";
  IF "pg_catalog"."cardinality"("__selection_news_document_reference_qhnu2ya7oc") > 0 THEN PERFORM "qti"."__judge_bundled_external_reference_in_reference_m4cryinc2c"("__selection_news_document_reference_qhnu2ya7oc"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_reference_bkrnjjnmy3"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_version_j2knkqh5do"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", "r3"."seq", "r3"."__count")::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_document_version_ewbmtathdx" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_document_version_mofiatodhy") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 12::smallint INTO "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM (SELECT "r5"."content", "r5"."identifier", "r5"."kind", "r5"."number", "r5"."prior", "r5"."seq", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."content", "r5"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."content", "r5"."seq" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_version_mofiatodhy") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_document_version_mofiatodhy"; END IF;
  INSERT INTO "qti"."__judge_rows_document_version_ewbmtathdx" AS "r6" ("__delta_news_document_version_mofiatodhy") VALUES ("__delta_news_document_version_mofiatodhy") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_version_j2knkqh5do"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_interaction_menxvephjv"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", "r3"."__count")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_interaction_bp63u7ovwb") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 13::smallint INTO "__delta_news_interaction_bp63u7ovwb";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM (SELECT "r5"."declaration_kind", "r5"."kind", "r5"."package", "r5"."path", "r5"."response_identifier", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."kind"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."kind" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_interaction_bp63u7ovwb"; END IF;
  RETURN QUERY SELECT "__delta_news_interaction_bp63u7ovwb" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_mode_thi7j74a55"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_item_mode_3bxkxpat3l"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", "r3"."__count")::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_mode_r3z7qfiml6") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 14::smallint INTO "__delta_news_item_mode_r3z7qfiml6";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_r3z7qfiml6") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9")::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM (SELECT "r5"."adaptive", "r5"."has_autoplay", "r5"."has_partial_credit", "r5"."has_template_processing", "r5"."package", "r5"."path", "r5"."root", "r5"."time_dependent", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."adaptive", "r5"."has_autoplay", "r5"."has_partial_credit", "r5"."has_template_processing"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."adaptive", "r5"."has_autoplay", "r5"."has_partial_credit", "r5"."has_template_processing" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") WHERE "r4"."c10" > 0::bigint AND "r4"."c11" = 1::bigint INTO "__delta_news_item_mode_r3z7qfiml6"; END IF;
  RETURN QUERY SELECT "__delta_news_item_mode_r3z7qfiml6" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_mode_thi7j74a55"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_ref_trait_v3rllobyj7"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_item_ref_trait_lmej5pekc4"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"), '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_ref_trait_6tkjuswqfh") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 15::smallint INTO "__delta_news_item_ref_trait_6tkjuswqfh";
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"), '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_ref_trait_item_wrht6dvezr") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 16::smallint INTO "__delta_news_item_ref_trait_item_wrht6dvezr";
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
  IF 16::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_item_ref_trait_item_wrht6dvezr"; ELSE "__delta_news_item_ref_trait_item_wrht6dvezr" := '{}'::"qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]; END IF;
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
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."trait", "r3"."__count")::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_item_trait_56g4xjo4b4") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 17::smallint INTO "__delta_news_item_trait_56g4xjo4b4";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."package", "r6"."path", "r6"."trait")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r4" CROSS JOIN "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r5" CROSS JOIN LATERAL "pg_catalog"."unnest"("r5"."__delta_olds_item_trait_2i3rkyitnn") AS "r6" WHERE "r5"."ctid" = "r4"."c1" AND "r4"."c2" = 17::smallint INTO "__delta_olds_item_trait_2i3rkyitnn";
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."c1", "r7"."c2", "r7"."c3")::"qti"."__delta_olds_item_trait_2i3rkyitnn"), '{}'::"qti"."__delta_olds_item_trait_2i3rkyitnn"[]) FROM (SELECT "r8"."package", "r8"."path", "r8"."trait", "pg_catalog"."sum"("r8"."__count") OVER (PARTITION BY "r8"."package", "r8"."path", "r8"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r8"."package", "r8"."path", "r8"."trait" ORDER BY "r8"."__count") FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r8") AS "r7"("c1", "c2", "c3", "c4", "c5") WHERE "r7"."c4" < 0::bigint AND "r7"."c5" = 1::bigint INTO "__delta_olds_item_trait_2i3rkyitnn"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3", "r9"."c4")::"qti"."__delta_news_item_trait_56g4xjo4b4"), '{}'::"qti"."__delta_news_item_trait_56g4xjo4b4"[]) FROM (SELECT "r10"."package", "r10"."path", "r10"."trait", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."package", "r10"."path", "r10"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."package", "r10"."path", "r10"."trait" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_trait_56g4xjo4b4") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6") WHERE "r9"."c5" > 0::bigint AND "r9"."c6" = 1::bigint INTO "__delta_news_item_trait_56g4xjo4b4"; END IF;
  INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r11" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r11"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_trait_h3o2xjqh5g"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_json_slot_jphrxoiqo2"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_json_slot_fdlzmeij4j"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_json_slot_b3v7imsixd" "qti"."__delta_news_json_slot_b3v7imsixd"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", "r3"."__count")::"qti"."__delta_news_json_slot_b3v7imsixd"), '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_json_slot_ezerkiaezt" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_json_slot_b3v7imsixd") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 18::smallint INTO "__delta_news_json_slot_b3v7imsixd";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_b3v7imsixd") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11")::"qti"."__delta_news_json_slot_b3v7imsixd"), '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM (SELECT "r5"."after", "r5"."encoding", "r5"."extractor", "r5"."fill", "r5"."from", "r5"."octets", "r5"."place", "r5"."slots", "r5"."to", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."fill"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."fill" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_json_slot_b3v7imsixd") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") WHERE "r4"."c12" > 0::bigint AND "r4"."c13" = 1::bigint INTO "__delta_news_json_slot_b3v7imsixd"; END IF;
  RETURN QUERY SELECT "__delta_news_json_slot_b3v7imsixd" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_json_slot_jphrxoiqo2"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_s5qv7cc5q4"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_json_slot_b3v7imsixd" "qti"."__delta_news_json_slot_b3v7imsixd"[];
  "__selection_news_json_slot_li3p7sdihc" "qti"."__delta_news_json_slot_b3v7imsixd"[];
  "__selection_news_json_slot_ywelual2nc" "qti"."__delta_news_json_slot_b3v7imsixd"[];
  "__selection_news_json_slot_eltdb2jf3w" "qti"."__delta_news_json_slot_b3v7imsixd"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_json_slot_b3v7imsixd"[];
BEGIN
  IF 18::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_json_slot_jphrxoiqo2"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_json_slot_b3v7imsixd"; ELSE "__delta_news_json_slot_b3v7imsixd" := '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[]; END IF;
  SELECT '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[] AS "c1", '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[] AS "c2", '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[] AS "c3" INTO "__selection_news_json_slot_li3p7sdihc", "__selection_news_json_slot_ywelual2nc", "__selection_news_json_slot_eltdb2jf3w";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r2"."fill" AS "c1", "pg_catalog"."array_agg"(("r2"."after", "r2"."encoding", "r2"."extractor", "r2"."fill", "r2"."from", "r2"."octets", "r2"."place", "r2"."slots", "r2"."to", "r2"."xml", "r2"."__count")::"qti"."__delta_news_json_slot_b3v7imsixd") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_json_slot_b3v7imsixd") AS "r2" WHERE "r2"."fill" IN (0::smallint, 1::smallint, 2::smallint) GROUP BY "r2"."fill" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_json_slot_li3p7sdihc" := "__group_rows_1"; WHEN 1::smallint THEN "__selection_news_json_slot_ywelual2nc" := "__group_rows_1"; WHEN 2::smallint THEN "__selection_news_json_slot_eltdb2jf3w" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_json_slot_eltdb2jf3w") > 0 THEN PERFORM "qti"."__judge_json_slot_fill_in_content_json_qwzsrazwdo"("__selection_news_json_slot_eltdb2jf3w"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_json_slot_li3p7sdihc") > 0 THEN PERFORM "qti"."__judge_json_slot_fill_in_json_slot_media_klcdkgp4ll"("__selection_news_json_slot_li3p7sdihc"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_json_slot_ywelual2nc") > 0 THEN PERFORM "qti"."__judge_json_slot_fill_in_json_slot_reference_jemdodqfiv"("__selection_news_json_slot_ywelual2nc"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_s5qv7cc5q4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_json_slot_media_vb4q5e7ezl"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_json_slot_media_oeeatjxreq"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", "r3"."__count")::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"), '{}'::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_json_slot_media_ua2izhoapb" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_json_slot_media_vfxhc3wwp3") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 19::smallint INTO "__delta_news_json_slot_media_vfxhc3wwp3";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_vfxhc3wwp3") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6")::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"), '{}'::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) FROM (SELECT "r5"."extractor", "r5"."fill", "r5"."place", "r5"."target", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_json_slot_media_vfxhc3wwp3") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r4"."c7" > 0::bigint AND "r4"."c8" = 1::bigint INTO "__delta_news_json_slot_media_vfxhc3wwp3"; END IF;
  RETURN QUERY SELECT "__delta_news_json_slot_media_vfxhc3wwp3" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_json_slot_media_vb4q5e7ezl"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_media_lyjhlg3wje"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[];
BEGIN
  IF 19::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_json_slot_media_vb4q5e7ezl"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_json_slot_media_vfxhc3wwp3"; ELSE "__delta_news_json_slot_media_vfxhc3wwp3" := '{}'::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_vfxhc3wwp3") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_sklbp6vwvk"("__delta_news_json_slot_media_vfxhc3wwp3"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_media_lyjhlg3wje"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_json_slot_reference_hkcdu2tlem"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_json_slot_reference_tj36mcks3f"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", "r3"."__count")::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"), '{}'::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_json_slot_reference_c263n4oy7u" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_json_slot_reference_4enpsjdjzs") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 20::smallint INTO "__delta_news_json_slot_reference_4enpsjdjzs";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_4enpsjdjzs") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"), '{}'::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) FROM (SELECT "r5"."extractor", "r5"."fill", "r5"."name", "r5"."place", "r5"."start", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."name", "r5"."start"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."name", "r5"."start" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_json_slot_reference_4enpsjdjzs") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_json_slot_reference_4enpsjdjzs"; END IF;
  RETURN QUERY SELECT "__delta_news_json_slot_reference_4enpsjdjzs" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_json_slot_reference_hkcdu2tlem"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_reference_njdaugyg4c"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[];
BEGIN
  IF 20::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_json_slot_reference_hkcdu2tlem"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_json_slot_reference_4enpsjdjzs"; ELSE "__delta_news_json_slot_reference_4enpsjdjzs" := '{}'::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_4enpsjdjzs") > 0 THEN PERFORM "qti"."__judge_version_reference_slot_in_reference_target_c2rs2ooaws"("__delta_news_json_slot_reference_4enpsjdjzs"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_reference_njdaugyg4c"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_package_bundle_uskcdmwrzz"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_package_bundle_5uvio3uunu"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_package_bundle_iymkkn5qgb" "qti"."__delta_news_package_bundle_iymkkn5qgb"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."bundle", "r3"."package", "r3"."__count")::"qti"."__delta_news_package_bundle_iymkkn5qgb"), '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_package_bundle_3luao35amd" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_package_bundle_iymkkn5qgb") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 21::smallint INTO "__delta_news_package_bundle_iymkkn5qgb";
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
  IF 21::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_package_bundle_uskcdmwrzz"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_package_bundle_iymkkn5qgb"; ELSE "__delta_news_package_bundle_iymkkn5qgb" := '{}'::"qti"."__delta_news_package_bundle_iymkkn5qgb"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN PERFORM "qti"."__judge_bundled_external_reference_in_reference_c65vmb4gxq"("__delta_news_package_bundle_iymkkn5qgb"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_package_bundle_szypknmcss"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_reference_target_tjuiekrbp7"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_reference_target_tgxxum747u"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."ref_kind", "r3"."scope", "r3"."served", "r3"."start", "r3"."__count")::"qti"."__delta_news_reference_target_tslpsk3og5"), '{}'::"qti"."__delta_news_reference_target_tslpsk3og5"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_reference_target_f4xk45vier" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_reference_target_tslpsk3og5") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 22::smallint INTO "__delta_news_reference_target_tslpsk3og5";
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_tslpsk3og5") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10")::"qti"."__delta_news_reference_target_tslpsk3og5"), '{}'::"qti"."__delta_news_reference_target_tslpsk3og5"[]) FROM (SELECT "r5"."identifier", "r5"."kind", "r5"."name", "r5"."package", "r5"."path", "r5"."ref_kind", "r5"."scope", "r5"."served", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."name"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."name" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_reference_target_tslpsk3og5") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12") WHERE "r4"."c11" > 0::bigint AND "r4"."c12" = 1::bigint INTO "__delta_news_reference_target_tslpsk3og5"; END IF;
  RETURN QUERY SELECT "__delta_news_reference_target_tslpsk3og5" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_reference_target_tjuiekrbp7"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_reference_target_5drv67poam"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[];
BEGIN
  IF 22::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_reference_target_tjuiekrbp7"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_reference_target_tslpsk3og5"; ELSE "__delta_news_reference_target_tslpsk3og5" := '{}'::"qti"."__delta_news_reference_target_tslpsk3og5"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_tslpsk3og5") > 0 THEN PERFORM "qti"."__judge_version_target_in_xml_slot_reference_yri5tvdvty"("__delta_news_reference_target_tslpsk3og5"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_reference_target_5drv67poam"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_test_member_rktxtopbsh"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_test_member_2baqbgnpag"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_test_member_eiedodkalk" "qti"."__delta_news_test_member_eiedodkalk"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", "r3"."__count")::"qti"."__delta_news_test_member_eiedodkalk"), '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_test_member_eiedodkalk") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 23::smallint INTO "__delta_news_test_member_eiedodkalk";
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
  IF 23::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_test_member_rktxtopbsh"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_test_member_eiedodkalk"; ELSE "__delta_news_test_member_eiedodkalk" := '{}'::"qti"."__delta_news_test_member_eiedodkalk"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN PERFORM "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("__delta_news_test_member_eiedodkalk"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_member_dannsxufud"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_test_tools_7qefln5put"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_test_tools_qijdqyu5o4"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."seq", "r3"."tools", "r3"."__count")::"qti"."__delta_news_test_tools_kxyy5733gv"), '{}'::"qti"."__delta_news_test_tools_kxyy5733gv"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_test_tools_sqwmidnbiu" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_test_tools_kxyy5733gv") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 24::smallint INTO "__delta_news_test_tools_kxyy5733gv";
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_kxyy5733gv") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"qti"."__delta_news_test_tools_kxyy5733gv"), '{}'::"qti"."__delta_news_test_tools_kxyy5733gv"[]) FROM (SELECT "r5"."identifier", "r5"."kind", "r5"."seq", "r5"."tools", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."seq" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_test_tools_kxyy5733gv") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_test_tools_kxyy5733gv"; END IF;
  RETURN QUERY SELECT "__delta_news_test_tools_kxyy5733gv" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_test_tools_7qefln5put"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_test_tools_24jeu3yqm7"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[];
BEGIN
  IF 24::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_test_tools_7qefln5put"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_test_tools_kxyy5733gv"; ELSE "__delta_news_test_tools_kxyy5733gv" := '{}'::"qti"."__delta_news_test_tools_kxyy5733gv"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_kxyy5733gv") > 0 THEN PERFORM "qti"."__judge_test_tools_in_document_change_hwp6vogw75"("__delta_news_test_tools_kxyy5733gv"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_tools_24jeu3yqm7"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 25::smallint INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM (SELECT "r5"."base_type", "r5"."cardinality", "r5"."declaration_kind", "r5"."identifier", "r5"."package", "r5"."path", "r5"."start", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."start", "r5"."base_type" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r4"."c9" > 0::bigint AND "r4"."c10" = 1::bigint INTO "__delta_news_typed_declaration_name_pfcbmlfi5x"; END IF;
  INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r6" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_version_document_fuztht5fkz"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_version_document_jbhpjnuwv3"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."body_digest", "r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."kind", "r3"."name", "r3"."number", "r3"."package", "r3"."path", "r3"."renames", "r3"."repairs", "r3"."seq", "r3"."source", "r3"."__count")::"qti"."__delta_news_version_document_hwz6i4yhkx"), '{}'::"qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_version_document_z2azh5h5cb" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_version_document_hwz6i4yhkx") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 26::smallint INTO "__delta_news_version_document_hwz6i4yhkx";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11", "r4"."c12", "r4"."c13", "r4"."c14")::"qti"."__delta_news_version_document_hwz6i4yhkx"), '{}'::"qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM (SELECT "r5"."body_digest", "r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."kind", "r5"."name", "r5"."number", "r5"."package", "r5"."path", "r5"."renames", "r5"."repairs", "r5"."seq", "r5"."source", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."body_digest", "r5"."digest", "r5"."extractor", "r5"."package", "r5"."path", "r5"."seq", "r5"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."identifier", "r5"."kind", "r5"."number", "r5"."body_digest", "r5"."digest", "r5"."extractor", "r5"."package", "r5"."path", "r5"."seq", "r5"."source" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_version_document_hwz6i4yhkx") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16") WHERE "r4"."c15" > 0::bigint AND "r4"."c16" = 1::bigint INTO "__delta_news_version_document_hwz6i4yhkx"; END IF;
  RETURN QUERY SELECT "__delta_news_version_document_hwz6i4yhkx" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_version_document_fuztht5fkz"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_document_egxourdlyr"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[];
BEGIN
  IF 26::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_version_document_fuztht5fkz"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_version_document_hwz6i4yhkx"; ELSE "__delta_news_version_document_hwz6i4yhkx" := '{}'::"qti"."__delta_news_version_document_hwz6i4yhkx"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN PERFORM "qti"."__judge_outside_graded_source_in_source_bytes_dhygjwylzs"("__delta_news_version_document_hwz6i4yhkx"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN PERFORM "qti"."__judge_version_document_in_document_version_vvb2idw6g4"("__delta_news_version_document_hwz6i4yhkx"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_6puttrvlh3"("__delta_news_version_document_hwz6i4yhkx"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN PERFORM "qti"."__judge_version_reference_slot_in_reference_target_wrtelpmti3"("__delta_news_version_document_hwz6i4yhkx"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN PERFORM "qti"."__judge_version_target_in_xml_slot_reference_a5rtdahwbs"("__delta_news_version_document_hwz6i4yhkx"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_document_egxourdlyr"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_xml_slot_6vhjph7fu6"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_xml_slot_m2o4ra7ntk"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_xml_slot_t52fcn72tn" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", "r3"."__count")::"qti"."__delta_news_xml_slot_t52fcn72tn"), '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_xml_slot_qf4kapyjgc" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_xml_slot_t52fcn72tn") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 27::smallint INTO "__delta_news_xml_slot_t52fcn72tn";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_t52fcn72tn") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7", "r4"."c8", "r4"."c9", "r4"."c10", "r4"."c11")::"qti"."__delta_news_xml_slot_t52fcn72tn"), '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM (SELECT "r5"."after", "r5"."encoding", "r5"."extractor", "r5"."fill", "r5"."from", "r5"."octets", "r5"."place", "r5"."slots", "r5"."to", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."fill"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."fill" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_xml_slot_t52fcn72tn") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") WHERE "r4"."c12" > 0::bigint AND "r4"."c13" = 1::bigint INTO "__delta_news_xml_slot_t52fcn72tn"; END IF;
  RETURN QUERY SELECT "__delta_news_xml_slot_t52fcn72tn" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_xml_slot_6vhjph7fu6"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_argnnhg7gi"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_xml_slot_t52fcn72tn" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
  "__selection_news_xml_slot_k3zwrdvkqe" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
  "__selection_news_xml_slot_zb4ymjfy2u" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
BEGIN
  IF 27::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_xml_slot_6vhjph7fu6"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_xml_slot_t52fcn72tn"; ELSE "__delta_news_xml_slot_t52fcn72tn" := '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[]; END IF;
  SELECT '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[] AS "c1", '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[] AS "c2" INTO "__selection_news_xml_slot_k3zwrdvkqe", "__selection_news_xml_slot_zb4ymjfy2u";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r2"."fill" AS "c1", "pg_catalog"."array_agg"(("r2"."after", "r2"."encoding", "r2"."extractor", "r2"."fill", "r2"."from", "r2"."octets", "r2"."place", "r2"."slots", "r2"."to", "r2"."xml", "r2"."__count")::"qti"."__delta_news_xml_slot_t52fcn72tn") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_xml_slot_t52fcn72tn") AS "r2" WHERE "r2"."fill" IN (0::smallint, 1::smallint) GROUP BY "r2"."fill" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_xml_slot_k3zwrdvkqe" := "__group_rows_1"; WHEN 1::smallint THEN "__selection_news_xml_slot_zb4ymjfy2u" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_xml_slot_k3zwrdvkqe") > 0 THEN PERFORM "qti"."__judge_xml_slot_fill_in_xml_slot_media_6q7doieiwf"("__selection_news_xml_slot_k3zwrdvkqe"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_xml_slot_zb4ymjfy2u") > 0 THEN PERFORM "qti"."__judge_xml_slot_fill_in_xml_slot_reference_cdmaequldr"("__selection_news_xml_slot_zb4ymjfy2u"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_argnnhg7gi"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_xml_slot_media_wgnqzzkbmj"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_xml_slot_media_wavbdmrxvm"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", "r3"."__count")::"qti"."__delta_news_xml_slot_media_of433w2lnq"), '{}'::"qti"."__delta_news_xml_slot_media_of433w2lnq"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_xml_slot_media_of433w2lnq") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 28::smallint INTO "__delta_news_xml_slot_media_of433w2lnq";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_of433w2lnq") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6")::"qti"."__delta_news_xml_slot_media_of433w2lnq"), '{}'::"qti"."__delta_news_xml_slot_media_of433w2lnq"[]) FROM (SELECT "r5"."extractor", "r5"."fill", "r5"."place", "r5"."target", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."target" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_xml_slot_media_of433w2lnq") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r4"."c7" > 0::bigint AND "r4"."c8" = 1::bigint INTO "__delta_news_xml_slot_media_of433w2lnq"; END IF;
  RETURN QUERY SELECT "__delta_news_xml_slot_media_of433w2lnq" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_xml_slot_media_wgnqzzkbmj"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_media_cqucx2cxmq"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[];
BEGIN
  IF 28::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_xml_slot_media_wgnqzzkbmj"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_xml_slot_media_of433w2lnq"; ELSE "__delta_news_xml_slot_media_of433w2lnq" := '{}'::"qti"."__delta_news_xml_slot_media_of433w2lnq"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_of433w2lnq") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_fri4ljtchm"("__delta_news_xml_slot_media_of433w2lnq"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_media_cqucx2cxmq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_xml_slot_reference_vpsmodx7eh"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "qti"."__judge_netted_xml_slot_reference_u52dyirhvy"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", "r3"."__count")::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"), '{}'::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_xml_slot_reference_hxyxjdvtre") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 29::smallint INTO "__delta_news_xml_slot_reference_hxyxjdvtre";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_hxyxjdvtre") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"), '{}'::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) FROM (SELECT "r5"."extractor", "r5"."fill", "r5"."name", "r5"."place", "r5"."start", "r5"."xml", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."name", "r5"."start"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."xml", "r5"."extractor", "r5"."place", "r5"."name", "r5"."start" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_xml_slot_reference_hxyxjdvtre") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_xml_slot_reference_hxyxjdvtre"; END IF;
  RETURN QUERY SELECT "__delta_news_xml_slot_reference_hxyxjdvtre" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_xml_slot_reference_vpsmodx7eh"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_reference_dv3zfrl4li"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[];
BEGIN
  IF 29::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_xml_slot_reference_vpsmodx7eh"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_xml_slot_reference_hxyxjdvtre"; ELSE "__delta_news_xml_slot_reference_hxyxjdvtre" := '{}'::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_hxyxjdvtre") > 0 THEN PERFORM "qti"."__judge_version_reference_slot_in_reference_target_5akmnknyb3"("__delta_news_xml_slot_reference_hxyxjdvtre"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_reference_dv3zfrl4li"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_test_identifier_ntpabzbtc4"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_test_identifier_ntpabzbtc4"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_json_slot_media_dec75x22gq"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_json_slot_media_dec75x22gq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_json_slot_reference_pf73ojo3kj"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_json_slot_reference_pf73ojo3kj"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__sealed_xml_slot_media_kyoxyiproj"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_xml_slot_media_kyoxyiproj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_xml_slot_reference_3yk5rozsvi"() RETURNS "pg_catalog"."trigger"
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

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_xml_slot_reference_3yk5rozsvi"() FROM PUBLIC;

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
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_typed_declaration_name_pfcbmlfi5x" FROM "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 25::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) INTO "__delta_news_typed_declaration_name_pfcbmlfi5x";
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r3" WHERE "r3"."base_type" = 2::smallint INTO "__selection_news_typed_declaration_name_tdoj3reezy";
  IF "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_tdoj3reezy") > 0 THEN PERFORM "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("__selection_news_typed_declaration_name_tdoj3reezy"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_typed_declaration_name_y3iipjxnp2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_change_step_bctuuqen2o"("__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r13@r12 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) JOIN_ORDER(r11@r10 r12@r10) NESTED_LOOP_PLAIN(r12@r10) JOIN_ORDER(r9@r2 r10@r2) HASH_JOIN(r10@r2) INDEX_SCAN(r25@r24 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf) JOIN_ORDER(r23@r22 r24@r22) NESTED_LOOP_PLAIN(r24@r22) JOIN_ORDER(r21@r14 r22@r14) HASH_JOIN(r22@r14)'
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_2vqq5vrebc" ("created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "prior_created_at", "prior_has_metadata", "prior_has_owner", "prior_has_tools", "prior_metadata_seq", "prior_owner_seq", "prior_revision", "prior_source", "prior_standing", "prior_tools_seq", "prior_updated_at", "prior_version", "revision", "seq", "source", "standing", "tools_seq", "updated_at", "version") SELECT "r1"."c481", "r1"."c482", "r1"."c483", "r1"."c484", "r1"."c485", "r1"."c486", "r1"."c487", "r1"."c488", "r1"."c489", "r1"."c490", "r1"."c491", "r1"."c492", "r1"."c493", "r1"."c494", "r1"."c495", "r1"."c496", "r1"."c497", "r1"."c498", "r1"."c499", "r1"."c500", "r1"."c501", "r1"."c502", "r1"."c503", "r1"."c504", "r1"."c505", "r1"."c506", "r1"."c507" FROM ((SELECT "r2"."c194"::bigint AS "c481", "r2"."c195" AS "c482", "r2"."c196" AS "c483", "r2"."c197" AS "c484", "r2"."c214" AS "c485", "r2"."c215" AS "c486", "r2"."c200"::bigint AS "c487", "r2"."c201"::bigint AS "c488", "r2"."c210"::bigint AS "c489", "r2"."c211" AS "c490", "r2"."c212" AS "c491", "r2"."c213" AS "c492", "r2"."c216"::bigint AS "c493", "r2"."c217"::bigint AS "c494", "r2"."c218"::bigint AS "c495", "r2"."c219" AS "c496", "r2"."c220" AS "c497", "r2"."c221"::bigint AS "c498", "r2"."c222"::bigint AS "c499", "r2"."c223"::bigint AS "c500", "r2"."c203"::bigint AS "c501", "r2"."c204"::bigint AS "c502", "r2"."c205" AS "c503", "r2"."c206" AS "c504", "r2"."c207"::bigint AS "c505", "r2"."c208"::bigint AS "c506", "r2"."c209"::bigint AS "c507" FROM (WITH "r3"("c178", "c179", "c180", "c181", "c182", "c183", "c184", "c185", "c186", "c187", "c188", "c189", "c190", "c191", "c192", "c193") AS MATERIALIZED (SELECT "r5"."c68", "r5"."c69", "r5"."c70", "r5"."c71", "r5"."c72", "r5"."c73", "r5"."c74", "r5"."c75", "r5"."c76", "r5"."c77", "r5"."c78", "r5"."c79", "r5"."c80", "r5"."c81", "r5"."c82", "r5"."c83" FROM (SELECT DISTINCT "r6"."c52", "r6"."c53", "r6"."c54", "r6"."c55", "r6"."c56", "r6"."c57", "r6"."c58", "r6"."c59", "r6"."c60", "r6"."c61", "r6"."c62", "r6"."c63", "r6"."c64", "r6"."c65", "r6"."c66", "r6"."c67" FROM (SELECT "r7"."c2", "r7"."c4", "r7"."c13", "r7"."c14", "r7"."c15", "r7"."c16", "r7"."c17", "r7"."c18", "r7"."c5", "r7"."c6", "r7"."c7", "r7"."c8", "r7"."c9", "r7"."c10", "r7"."c11", "r7"."c12" FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r6"("c52", "c53", "c54", "c55", "c56", "c57", "c58", "c59", "c60", "c61", "c62", "c63", "c64", "c65", "c66", "c67")) AS "r5"("c68", "c69", "c70", "c71", "c72", "c73", "c74", "c75", "c76", "c77", "c78", "c79", "c80", "c81", "c82", "c83")), "r4"("c1", "c2", "c3") AS MATERIALIZED (SELECT DISTINCT "r8"."c188", "r8"."c189", "r8"."c192" FROM "r3" AS "r8") SELECT "r9"."c178", "r9"."c179", "r9"."c186", "r9"."c187", "r9"."c190", "r9"."c191", "r9"."c193", "r9"."c180", "r9"."c181", "r9"."c182", "r9"."c183", "r9"."c184", "r9"."c185", "r10"."c164", "r10"."c165", "r10"."c171", "r10"."c172", "r10"."c173", "r10"."c174", "r10"."c175", "r10"."c176", "r10"."c177", "r10"."c166", "r10"."c167", "r10"."c168", "r10"."c169", "r10"."c170" FROM "r3" AS "r9" CROSS JOIN (SELECT DISTINCT "r12"."c150", "r12"."c151", "r12"."c152", "r12"."c153", "r12"."c154", "r12"."c155", "r12"."c156", "r12"."c157", "r12"."c158", "r12"."c159", "r12"."c160", "r12"."c161", "r12"."c162", "r12"."c163", "r11"."c1", "r11"."c2", "r11"."c3" FROM "r4" AS "r11" CROSS JOIN LATERAL (SELECT "r13"."created_at", "r13"."has_metadata", "r13"."source", "r13"."standing", "r13"."tools_seq", "r13"."updated_at", "r13"."version", "r13"."has_owner", "r13"."has_tools", "r13"."identifier", "r13"."kind", "r13"."metadata_seq", "r13"."owner_seq", "r13"."revision" FROM "timeback_stored"."document_change" AS "r13" WHERE "r13"."identifier" = "r11"."c1" AND "r13"."kind" = "r11"."c2" AND "r13"."seq" = "r11"."c3" OFFSET 0) AS "r12"("c150", "c151", "c152", "c153", "c154", "c155", "c156", "c157", "c158", "c159", "c160", "c161", "c162", "c163")) AS "r10"("c164", "c165", "c166", "c167", "c168", "c169", "c170", "c171", "c172", "c173", "c174", "c175", "c176", "c177", "c1", "c2", "c3") WHERE "r10"."c1" = "r9"."c188" AND "r10"."c2" = "r9"."c189" AND "r10"."c3" = "r9"."c192") AS "r2"("c194", "c195", "c196", "c197", "c200", "c201", "c203", "c204", "c205", "c206", "c207", "c208", "c209", "c210", "c211", "c212", "c213", "c214", "c215", "c216", "c217", "c218", "c219", "c220", "c221", "c222", "c223") UNION SELECT "r14"."c439"::bigint AS "c481", "r14"."c440" AS "c482", "r14"."c441" AS "c483", "r14"."c442" AS "c484", "r14"."c443" AS "c485", "r14"."c444" AS "c486", "r14"."c445"::bigint AS "c487", "r14"."c446"::bigint AS "c488", "r14"."c424"::bigint AS "c489", "r14"."c425" AS "c490", "r14"."c426" AS "c491", "r14"."c427" AS "c492", "r14"."c430"::bigint AS "c493", "r14"."c431"::bigint AS "c494", "r14"."c432"::bigint AS "c495", "r14"."c434" AS "c496", "r14"."c435" AS "c497", "r14"."c436"::bigint AS "c498", "r14"."c437"::bigint AS "c499", "r14"."c438"::bigint AS "c500", "r14"."c447"::bigint AS "c501", "r14"."c448"::bigint AS "c502", "r14"."c449" AS "c503", "r14"."c450" AS "c504", "r14"."c451"::bigint AS "c505", "r14"."c452"::bigint AS "c506", "r14"."c453"::bigint AS "c507" FROM (WITH "r15"("c409", "c410", "c411", "c412", "c413", "c414", "c415", "c416", "c417", "c418", "c419", "c420", "c421", "c422", "c423") AS MATERIALIZED (SELECT "r17"."c314", "r17"."c315", "r17"."c316", "r17"."c317", "r17"."c318", "r17"."c319", "r17"."c320", "r17"."c321", "r17"."c322", "r17"."c323", "r17"."c324", "r17"."c325", "r17"."c326", "r17"."c327", "r17"."c328" FROM (SELECT DISTINCT "r18"."c299", "r18"."c300", "r18"."c301", "r18"."c302", "r18"."c303", "r18"."c304", "r18"."c305", "r18"."c306", "r18"."c307", "r18"."c308", "r18"."c309", "r18"."c310", "r18"."c311", "r18"."c312", "r18"."c313" FROM (SELECT "r19"."c2", "r19"."c4", "r19"."c14", "r19"."c15", "r19"."c16", "r19"."c17", "r19"."c18", "r19"."c5", "r19"."c6", "r19"."c7", "r19"."c8", "r19"."c9", "r19"."c10", "r19"."c12", "r19"."c13" FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r19"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r18"("c299", "c300", "c301", "c302", "c303", "c304", "c305", "c306", "c307", "c308", "c309", "c310", "c311", "c312", "c313")) AS "r17"("c314", "c315", "c316", "c317", "c318", "c319", "c320", "c321", "c322", "c323", "c324", "c325", "c326", "c327", "c328")), "r16"("c251", "c252", "c253") AS MATERIALIZED (SELECT DISTINCT "r20"."c423", "r20"."c418", "r20"."c419" FROM "r15" AS "r20") SELECT "r21"."c409", "r21"."c410", "r21"."c416", "r21"."c417", "r21"."c420", "r21"."c421", "r21"."c422", "r21"."c411", "r21"."c412", "r21"."c413", "r21"."c414", "r21"."c415", "r22"."c394", "r22"."c395", "r22"."c401", "r22"."c402", "r22"."c403", "r22"."c404", "r22"."c405", "r22"."c406", "r22"."c407", "r22"."c408", "r22"."c396", "r22"."c397", "r22"."c398", "r22"."c399", "r22"."c400" FROM "r15" AS "r21" CROSS JOIN (SELECT DISTINCT "r24"."c379", "r24"."c380", "r24"."c381", "r24"."c382", "r24"."c383", "r24"."c384", "r24"."c385", "r24"."c386", "r24"."c387", "r24"."c388", "r24"."c389", "r24"."c390", "r24"."c391", "r24"."c392", "r24"."c393", "r23"."c251", "r23"."c252", "r23"."c253" FROM "r16" AS "r23" CROSS JOIN LATERAL (SELECT "r25"."created_at", "r25"."has_metadata", "r25"."source", "r25"."standing", "r25"."tools_seq", "r25"."updated_at", "r25"."version", "r25"."has_owner", "r25"."has_tools", "r25"."identifier", "r25"."kind", "r25"."metadata_seq", "r25"."owner_seq", "r25"."revision", "r25"."seq" FROM "timeback_stored"."document_change" AS "r25" WHERE "r25"."prior" = "r23"."c251" AND "r25"."identifier" = "r23"."c252" AND "r25"."kind" = "r23"."c253" OFFSET 0) AS "r24"("c379", "c380", "c381", "c382", "c383", "c384", "c385", "c386", "c387", "c388", "c389", "c390", "c391", "c392", "c393")) AS "r22"("c394", "c395", "c396", "c397", "c398", "c399", "c400", "c401", "c402", "c403", "c404", "c405", "c406", "c407", "c408", "c251", "c252", "c253") WHERE "r22"."c251" = "r21"."c423" AND "r22"."c252" = "r21"."c418" AND "r22"."c253" = "r21"."c419") AS "r14"("c424", "c425", "c426", "c427", "c430", "c431", "c432", "c434", "c435", "c436", "c437", "c438", "c439", "c440", "c441", "c442", "c443", "c444", "c445", "c446", "c447", "c448", "c449", "c450", "c451", "c452", "c453"))) AS "r1"("c481", "c482", "c483", "c484", "c485", "c486", "c487", "c488", "c489", "c490", "c491", "c492", "c493", "c494", "c495", "c496", "c497", "c498", "c499", "c500", "c501", "c502", "c503", "c504", "c505", "c506", "c507") ON CONFLICT ("identifier", "kind", "seq", "prior_created_at", "prior_has_metadata", "prior_has_owner", "prior_has_tools", "prior_metadata_seq", "prior_owner_seq", "prior_revision", "prior_source", "prior_standing", "prior_tools_seq", "prior_updated_at", "prior_version") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_change_step_bctuuqen2o"("qti"."__delta_news_document_change_guvgj65sng"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_current_change_p42e7szhqt"("__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf)'
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_2t5q6mixyv" ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") SELECT "r1"."c42", "r1"."c43", "r1"."c44", "r1"."c45", "r1"."c46", "r1"."c47", "r1"."c48", "r1"."c49", "r1"."c50", "r1"."c51", "r1"."c52", "r1"."c53", "r1"."c54", "r1"."c55", "r1"."c56" FROM (SELECT DISTINCT "r2"."c1", "r2"."c2", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c12", "r2"."c13", "r2"."c15", "r2"."c16", "r2"."c17", "r2"."c18" FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."identifier" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."prior" = "r2"."c13" AND "r4"."identifier" = "r2"."c7" AND "r4"."kind" = "r2"."c8" OFFSET 0) AS "r3"("c40"))) AS "r1"("c42", "c43", "c44", "c45", "c46", "c47", "c48", "c49", "c50", "c51", "c52", "c53", "c54", "c55", "c56") ON CONFLICT ("identifier", "kind", "at") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_current_change_p42e7szhqt"("qti"."__delta_news_document_change_guvgj65sng"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_current_change_rjlgjo7bxr"("__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r8@r7 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) INDEX_SCAN(r11@r10 timeback_stored.__document_change_pk_iu7gnnkdmo) INDEX_ONLY_SCAN(r13@r12 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf) JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) INDEX_SCAN(r15@r14 timeback.__current_change_key_identifier_kind_ngkn5h4ldl) JOIN_ORDER(r2@r1 r14@r1) NESTED_LOOP_PLAIN(r14@r1) JOIN_ORDER(r1 r16) NESTED_LOOP_PLAIN(r16) TID_SCAN(r16)'
AS $$
BEGIN
  DELETE FROM "timeback"."__stored_2t5q6mixyv" AS "r16" USING (SELECT DISTINCT "r14"."ctid" FROM (SELECT DISTINCT "r6"."c249", "r6"."c250", "r6"."c251", "r6"."c252", "r6"."c253", "r6"."c254", "r6"."c255", "r6"."c256", "r6"."c257", "r6"."c258", "r6"."c259", "r6"."c260", "r6"."c261", "r6"."c262", "r6"."c263" FROM (SELECT DISTINCT "r4"."c7", "r4"."c8", "r4"."c9" FROM (SELECT "r5"."c7", "r5"."c8", "r5"."c11" FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r4"("c7", "c8", "c9")) AS "r3"("c10", "c11", "c12") CROSS JOIN LATERAL (SELECT "r7"."c79", "r7"."c80", "r7"."c86", "r7"."c87", "r7"."c88", "r7"."c89", "r7"."c90", "r7"."c91", "r7"."c92", "r7"."c93", "r7"."c81", "r7"."c82", "r7"."c83", "r7"."c84", "r7"."c85" FROM (SELECT "r8"."at", "r8"."created_at", "r8"."seq", "r8"."standing", "r8"."tools_seq", "r8"."updated_at", "r8"."version", "r8"."has_metadata", "r8"."has_owner", "r8"."has_tools", "r8"."identifier", "r8"."kind", "r8"."metadata_seq", "r8"."owner_seq", "r8"."revision" FROM "timeback_stored"."document_change" AS "r8" WHERE "r8"."identifier" = "r3"."c10" AND "r8"."kind" = "r3"."c11" AND "r8"."seq" = "r3"."c12" OFFSET 0) AS "r7"("c79", "c80", "c81", "c82", "c83", "c84", "c85", "c86", "c87", "c88", "c89", "c90", "c91", "c92", "c93") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "timeback_stored"."document_change" AS "r11" WHERE "r11"."at" = "r7"."c79" AND "r11"."created_at" = "r7"."c80" AND "r11"."has_metadata" = "r7"."c86" AND "r11"."has_owner" = "r7"."c87" AND "r11"."has_tools" = "r7"."c88" AND "r11"."identifier" = "r3"."c10" AND "r11"."kind" = "r3"."c11" AND "r11"."metadata_seq" = "r7"."c91" AND "r11"."owner_seq" = "r7"."c92" AND "r11"."revision" = "r7"."c93" AND "r11"."seq" = "r7"."c81" AND "r11"."standing" = "r7"."c82" AND "r11"."tools_seq" = "r7"."c83" AND "r11"."updated_at" = "r7"."c84" AND "r11"."version" = "r7"."c85" LIMIT 1) AS "r10"("c158") LIMIT 1) AS "r9"("c175") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."document_change" AS "r13" WHERE "r13"."identifier" = "r3"."c10" AND "r13"."kind" = "r3"."c11" AND "r13"."prior" = "r7"."c81" LIMIT 1) AS "r12"("c197"))) OFFSET 0) AS "r6"("c249", "c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260", "c261", "c262", "c263")) AS "r2"("c282", "c283", "c284", "c285", "c286", "c287", "c288", "c289", "c290", "c291", "c292", "c293", "c294", "c295", "c296") CROSS JOIN LATERAL (SELECT "r15"."ctid" FROM "timeback"."__stored_2t5q6mixyv" AS "r15" WHERE "r15"."at" = "r2"."c282" AND "r15"."created_at" = "r2"."c283" AND "r15"."has_metadata" = "r2"."c284" AND "r15"."has_owner" = "r2"."c285" AND "r15"."has_tools" = "r2"."c286" AND "r15"."identifier" = "r2"."c287" AND "r15"."kind" = "r2"."c288" AND "r15"."metadata_seq" = "r2"."c289" AND "r15"."owner_seq" = "r2"."c290" AND "r15"."revision" = "r2"."c291" AND "r15"."seq" = "r2"."c292" AND "r15"."standing" = "r2"."c293" AND "r15"."tools_seq" = "r2"."c294" AND "r15"."updated_at" = "r2"."c295" AND "r15"."version" = "r2"."c296" LIMIT 1) AS "r14"("ctid")) AS "r1"("c1") WHERE "r16"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_current_change_rjlgjo7bxr"("qti"."__delta_news_document_change_guvgj65sng"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r7@r6 qti.__test_member_pk_wet4lmmyby) INDEX_ONLY_SCAN(r9@r8 qti.__item_ref_trait_pk_cxyxdyjh2o) JOIN_ORDER(r6@r5 r8@r5) NESTED_LOOP_PLAIN(r8@r5) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1)'
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_4nlw2ykxps" ("document", "item_package", "package", "path", "start", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c5", "r1"."c6" FROM (SELECT "r5"."c46", "r5"."c47", "r5"."c48", "r5"."c49", "r5"."c50", "r5"."c51" FROM (SELECT DISTINCT "r3"."c10", "r3"."c11", "r3"."c12" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c10", "c11", "c12")) AS "r2"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r6"."c25", "r6"."c26", "r2"."c13", "r2"."c14", "r2"."c15", "r8"."c33" FROM (SELECT "r7"."document", "r7"."item_package" FROM "qti"."test_member" AS "r7" WHERE "r7"."package" = "r2"."c13" AND "r7"."path" = "r2"."c14" AND "r7"."start" = "r2"."c15" OFFSET 0) AS "r6"("c25", "c26") CROSS JOIN (SELECT "r9"."trait" FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c13" AND "r9"."path" = "r2"."c14" AND "r9"."start" = "r2"."c15" OFFSET 0) AS "r8"("c33") OFFSET 0) AS "r5"("c46", "c47", "c48", "c49", "c50", "c51") OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6") ON CONFLICT ("package", "path", "start", "trait") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_rfjfd7qr52"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "__delta_news_item_ref_trait_6tkjuswqfh" "qti"."__delta_news_item_ref_trait_6tkjuswqfh"[];
BEGIN
  IF 15::smallint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_v3rllobyj7"("__tids", "__tags") AS "r1"("c1") INTO "__delta_news_item_ref_trait_6tkjuswqfh"; ELSE "__delta_news_item_ref_trait_6tkjuswqfh" := '{}'::"qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN PERFORM "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("__delta_news_item_ref_trait_6tkjuswqfh"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_rfjfd7qr52"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_trait_yct2vjr527"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "__selection_news_document_226zshumkx" "qti"."__delta_news_document_42lob7emwg"[], "__selection_news_interaction_sanm5z4nlp" "qti"."__delta_news_interaction_bp63u7ovwb"[], "__selection_news_item_mode_zkhgdig6xz" "qti"."__delta_news_item_mode_r3z7qfiml6"[], "__selection_news_item_mode_r3xlh6kyzk" "qti"."__delta_news_item_mode_r3z7qfiml6"[], "__selection_news_item_mode_jmls5uasqh" "qti"."__delta_news_item_mode_r3z7qfiml6"[], "__selection_news_item_mode_4nsynj73sf" "qti"."__delta_news_item_mode_r3z7qfiml6"[], "__selection_news_typed_declaration_name_ahla3hwejn" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r19@r18 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r16@r15 r17@r15) NESTED_LOOP_PLAIN(r17@r15) INDEX_SCAN(r24@r23 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r21@r20 r22@r20) NESTED_LOOP_PLAIN(r22@r20) INDEX_SCAN(r29@r28 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r26@r25 r27@r25) NESTED_LOOP_PLAIN(r27@r25) INDEX_SCAN(r34@r33 qti.__item_mode_pk_rmbrjefggb) JOIN_ORDER(r31@r30 r32@r30) NESTED_LOOP_PLAIN(r32@r30) INDEX_ONLY_SCAN(r39@r38 qti.__interaction_ix_package_path_kind_tqw32oupgu) JOIN_ORDER(r36@r35 r37@r35) NESTED_LOOP_PLAIN(r37@r35) INDEX_ONLY_SCAN(r44@r43 qti.__typed_declaration_name_ix_package_path_base_type_raayld66ck) JOIN_ORDER(r41@r40 r42@r40) NESTED_LOOP_PLAIN(r42@r40) INDEX_ONLY_SCAN(r51@r50 qti.__canonical_232_fa_50_baa_3182_ee_key_package_path_g5nsr2c26n) INDEX_SCAN(r49@r48 qti.__document_pk_4kx3ps5ktb) JOIN_ORDER(r46@r45 r47@r45) NESTED_LOOP_PLAIN(r47@r45)'
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_o6yobz577k" ("package", "path", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3" FROM (WITH "r2"("c90", "c91") AS MATERIALIZED ((SELECT "r4"."c5"::"pg_catalog"."text" AS "c90", "r4"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_zkhgdig6xz") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r5"."c5"::"pg_catalog"."text" AS "c90", "r5"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4nsynj73sf") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c5"::"pg_catalog"."text" AS "c90", "r6"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_jmls5uasqh") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r7"."c5"::"pg_catalog"."text" AS "c90", "r7"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_r3xlh6kyzk") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r8"."c3"::"pg_catalog"."text" AS "c90", "r8"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_sanm5z4nlp") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r9"."c5"::"pg_catalog"."text" AS "c90", "r9"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_ahla3hwejn") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r10"."c4"::"pg_catalog"."text" AS "c90", "r10"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_226zshumkx") AS "r10"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r11"."c1"::"pg_catalog"."text" AS "c90", "r11"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") AS "r11"("c1", "c2") UNION SELECT "r12"."c1"::"pg_catalog"."text" AS "c90", "r12"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r12"("c1", "c2"))), "r3"("c94", "c95") AS MATERIALIZED (SELECT "r13"."c90", "r13"."c91" FROM "r2" AS "r13" OFFSET 0) SELECT "r14"."c275", "r14"."c276", "r14"."c277" FROM ((SELECT "r15"."c275", "r15"."c276", "r15"."c277" FROM (SELECT "r17"."c109"::"pg_catalog"."text", "r17"."c110"::"pg_catalog"."text", "r17"."c111" FROM "r3" AS "r16" CROSS JOIN LATERAL (SELECT "r18"."c106", "r18"."c107", "r18"."c108" FROM (SELECT "r16"."c94", "r16"."c95", 0::smallint FROM "qti"."item_mode" AS "r19" WHERE "r19"."adaptive" = true AND "r19"."package" = "r16"."c94" AND "r19"."path" = "r16"."c95" LIMIT 1::bigint) AS "r18"("c106", "c107", "c108") OFFSET 0) AS "r17"("c109", "c110", "c111") OFFSET 0) AS "r15"("c275", "c276", "c277") UNION ALL SELECT "r20"."c275", "r20"."c276", "r20"."c277" FROM (SELECT "r22"."c133"::"pg_catalog"."text", "r22"."c134"::"pg_catalog"."text", "r22"."c135" FROM "r3" AS "r21" CROSS JOIN LATERAL (SELECT "r23"."c130", "r23"."c131", "r23"."c132" FROM (SELECT "r21"."c94", "r21"."c95", 4::smallint FROM "qti"."item_mode" AS "r24" WHERE "r24"."has_template_processing" = true AND "r24"."package" = "r21"."c94" AND "r24"."path" = "r21"."c95" LIMIT 1::bigint) AS "r23"("c130", "c131", "c132") OFFSET 0) AS "r22"("c133", "c134", "c135") OFFSET 0) AS "r20"("c275", "c276", "c277") UNION ALL SELECT "r25"."c275", "r25"."c276", "r25"."c277" FROM (SELECT "r27"."c157"::"pg_catalog"."text", "r27"."c158"::"pg_catalog"."text", "r27"."c159" FROM "r3" AS "r26" CROSS JOIN LATERAL (SELECT "r28"."c154", "r28"."c155", "r28"."c156" FROM (SELECT "r26"."c94", "r26"."c95", 3::smallint FROM "qti"."item_mode" AS "r29" WHERE "r29"."has_partial_credit" = true AND "r29"."package" = "r26"."c94" AND "r29"."path" = "r26"."c95" LIMIT 1::bigint) AS "r28"("c154", "c155", "c156") OFFSET 0) AS "r27"("c157", "c158", "c159") OFFSET 0) AS "r25"("c275", "c276", "c277") UNION ALL SELECT "r30"."c275", "r30"."c276", "r30"."c277" FROM (SELECT "r32"."c181"::"pg_catalog"."text", "r32"."c182"::"pg_catalog"."text", "r32"."c183" FROM "r3" AS "r31" CROSS JOIN LATERAL (SELECT "r33"."c178", "r33"."c179", "r33"."c180" FROM (SELECT "r31"."c94", "r31"."c95", 1::smallint FROM "qti"."item_mode" AS "r34" WHERE "r34"."has_autoplay" = true AND "r34"."package" = "r31"."c94" AND "r34"."path" = "r31"."c95" LIMIT 1::bigint) AS "r33"("c178", "c179", "c180") OFFSET 0) AS "r32"("c181", "c182", "c183") OFFSET 0) AS "r30"("c275", "c276", "c277") UNION ALL SELECT "r35"."c275", "r35"."c276", "r35"."c277" FROM (SELECT "r37"."c206"::"pg_catalog"."text", "r37"."c207"::"pg_catalog"."text", "r37"."c208" FROM "r3" AS "r36" CROSS JOIN LATERAL (SELECT "r38"."c203", "r38"."c204", "r38"."c205" FROM (SELECT "r36"."c94", "r36"."c95", 6::smallint FROM "qti"."interaction" AS "r39" WHERE "r39"."kind" = 21::smallint AND "r39"."package" = "r36"."c94" AND "r39"."path" = "r36"."c95" LIMIT 1::bigint) AS "r38"("c203", "c204", "c205") OFFSET 0) AS "r37"("c206", "c207", "c208") OFFSET 0) AS "r35"("c275", "c276", "c277") UNION ALL SELECT "r40"."c275", "r40"."c276", "r40"."c277" FROM (SELECT "r42"."c231"::"pg_catalog"."text", "r42"."c232"::"pg_catalog"."text", "r42"."c233" FROM "r3" AS "r41" CROSS JOIN LATERAL (SELECT "r43"."c228", "r43"."c229", "r43"."c230" FROM (SELECT "r41"."c94", "r41"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r44" WHERE "r44"."base_type" = 10::smallint AND "r44"."package" = "r41"."c94" AND "r44"."path" = "r41"."c95" LIMIT 1::bigint) AS "r43"("c228", "c229", "c230") OFFSET 0) AS "r42"("c231", "c232", "c233") OFFSET 0) AS "r40"("c275", "c276", "c277") UNION ALL SELECT "r45"."c275", "r45"."c276", "r45"."c277" FROM (SELECT "r47"."c264"::"pg_catalog"."text", "r47"."c265"::"pg_catalog"."text", "r47"."c266" FROM "r3" AS "r46" CROSS JOIN LATERAL (SELECT "r48"."c261", "r48"."c262", "r48"."c263" FROM (SELECT "r46"."c94", "r46"."c95", 5::smallint FROM "qti"."document" AS "r49" WHERE "r49"."package" = "r46"."c94" AND "r49"."path" = "r46"."c95" AND "r49"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r51"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r51" WHERE "r51"."package" = "r46"."c94" AND "r51"."path" = "r46"."c95" OFFSET 0) AS "r50"("c256")) LIMIT 1::bigint) AS "r48"("c261", "c262", "c263") OFFSET 0) AS "r47"("c264", "c265", "c266") OFFSET 0) AS "r45"("c275", "c276", "c277"))) AS "r14"("c275", "c276", "c277")) AS "r1"("c1", "c2", "c3") ON CONFLICT ("package", "path", "trait") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_trait_yct2vjr527"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_42lob7emwg"[], "qti"."__delta_news_interaction_bp63u7ovwb"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_tvkhnj5zw4"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1) TID_SCAN(r4@r3)'
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  "__delta_news_document_42lob7emwg" "qti"."__delta_news_document_42lob7emwg"[];
  "__delta_news_interaction_bp63u7ovwb" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__delta_news_typed_declaration_name_pfcbmlfi5x" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
  "__selection_news_document_226zshumkx" "qti"."__delta_news_document_42lob7emwg"[];
  "__selection_news_interaction_sanm5z4nlp" "qti"."__delta_news_interaction_bp63u7ovwb"[];
  "__selection_news_item_mode_zkhgdig6xz" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__selection_news_item_mode_r3xlh6kyzk" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__selection_news_item_mode_jmls5uasqh" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__selection_news_item_mode_4nsynj73sf" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__selection_news_typed_declaration_name_ahla3hwejn" "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_42lob7emwg" FROM "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 6::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_42lob7emwg"[]), COALESCE((SELECT "r3"."c1" FROM (SELECT "r4"."__delta_news_typed_declaration_name_pfcbmlfi5x" FROM "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r4" WHERE "r4"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 25::smallint)] OFFSET 0) AS "r3"("c1")), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) INTO "__delta_news_document_42lob7emwg", "__delta_news_typed_declaration_name_pfcbmlfi5x";
  IF 13::smallint = ANY ("__tags") THEN SELECT "r5"."c1" FROM "qti"."__judge_net_interaction_chps3xmb72"("__tids", "__tags") AS "r5"("c1") INTO "__delta_news_interaction_bp63u7ovwb"; ELSE "__delta_news_interaction_bp63u7ovwb" := '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]; END IF;
  IF 14::smallint = ANY ("__tags") THEN SELECT "r6"."c1" FROM "qti"."__judge_net_item_mode_thi7j74a55"("__tids", "__tags") AS "r6"("c1") INTO "__delta_news_item_mode_r3z7qfiml6"; ELSE "__delta_news_item_mode_r3z7qfiml6" := '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]; END IF;
  IF 30::smallint = ANY ("__tags") THEN SELECT "r7"."c1", "r7"."c2" FROM "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("__tids", "__tags") AS "r7"("c1", "c2") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; ELSE "__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma" := '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[]; "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" := '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r8"."digest", "r8"."extractor", "r8"."identifier", "r8"."package", "r8"."path", "r8"."root", "r8"."__count")::"qti"."__delta_news_document_42lob7emwg"), '{}'::"qti"."__delta_news_document_42lob7emwg"[]) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r8" WHERE "r8"."root" = 0::smallint INTO "__selection_news_document_226zshumkx";
  SELECT COALESCE("pg_catalog"."array_agg"(("r9"."declaration_kind", "r9"."kind", "r9"."package", "r9"."path", "r9"."response_identifier", "r9"."start", "r9"."__count")::"qti"."__delta_news_interaction_bp63u7ovwb"), '{}'::"qti"."__delta_news_interaction_bp63u7ovwb"[]) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r9" WHERE "r9"."kind" = 21::smallint INTO "__selection_news_interaction_sanm5z4nlp";
  SELECT COALESCE("pg_catalog"."array_agg"(("r10"."adaptive", "r10"."has_autoplay", "r10"."has_partial_credit", "r10"."has_template_processing", "r10"."package", "r10"."path", "r10"."root", "r10"."time_dependent", "r10"."__count")::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r10" WHERE "r10"."adaptive" = true INTO "__selection_news_item_mode_zkhgdig6xz";
  SELECT COALESCE("pg_catalog"."array_agg"(("r11"."adaptive", "r11"."has_autoplay", "r11"."has_partial_credit", "r11"."has_template_processing", "r11"."package", "r11"."path", "r11"."root", "r11"."time_dependent", "r11"."__count")::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r11" WHERE "r11"."has_autoplay" = true INTO "__selection_news_item_mode_r3xlh6kyzk";
  SELECT COALESCE("pg_catalog"."array_agg"(("r12"."adaptive", "r12"."has_autoplay", "r12"."has_partial_credit", "r12"."has_template_processing", "r12"."package", "r12"."path", "r12"."root", "r12"."time_dependent", "r12"."__count")::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r12" WHERE "r12"."has_partial_credit" = true INTO "__selection_news_item_mode_jmls5uasqh";
  SELECT COALESCE("pg_catalog"."array_agg"(("r13"."adaptive", "r13"."has_autoplay", "r13"."has_partial_credit", "r13"."has_template_processing", "r13"."package", "r13"."path", "r13"."root", "r13"."time_dependent", "r13"."__count")::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r13" WHERE "r13"."has_template_processing" = true INTO "__selection_news_item_mode_4nsynj73sf";
  SELECT COALESCE("pg_catalog"."array_agg"(("r14"."base_type", "r14"."cardinality", "r14"."declaration_kind", "r14"."identifier", "r14"."package", "r14"."path", "r14"."start", "r14"."__count")::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"), '{}'::"qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r14" WHERE "r14"."base_type" = 10::smallint INTO "__selection_news_typed_declaration_name_ahla3hwejn";
  IF "pg_catalog"."cardinality"("__selection_news_item_mode_zkhgdig6xz") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_4nsynj73sf") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_jmls5uasqh") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_r3xlh6kyzk") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_sanm5z4nlp") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_ahla3hwejn") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_226zshumkx") > 0 THEN PERFORM "qti"."__upkeep_item_trait_yct2vjr527"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7", "__selection_news_document_226zshumkx", "__selection_news_interaction_sanm5z4nlp", "__selection_news_item_mode_zkhgdig6xz", "__selection_news_item_mode_r3xlh6kyzk", "__selection_news_item_mode_jmls5uasqh", "__selection_news_item_mode_4nsynj73sf", "__selection_news_typed_declaration_name_ahla3hwejn"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_tvkhnj5zw4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_version_added_7fq5xo2jll"("__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r6@r5 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1)'
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_qntnajf34x" ("identifier", "kind", "number", "seq", "version") SELECT "r1"."c49", "r1"."c50", "r1"."c51", "r1"."c52", "r1"."c53" FROM (SELECT DISTINCT "r5"."c37", "r5"."c38", "r2"."c19", "r5"."c39", "r5"."c40" FROM (SELECT DISTINCT "r3"."c13", "r3"."c14", "r3"."c15", "r3"."c16" FROM (SELECT "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c6" FROM "pg_catalog"."unnest"("__delta_news_document_version_mofiatodhy") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r3"("c13", "c14", "c15", "c16")) AS "r2"("c17", "c18", "c19", "c20") CROSS JOIN LATERAL (SELECT "r6"."identifier", "r6"."kind", "r6"."seq", "r6"."version" FROM "timeback_stored"."document_change" AS "r6" WHERE "r6"."identifier" = "r2"."c17" AND "r6"."kind" = "r2"."c18" AND "r6"."seq" = "r2"."c20" OFFSET 0) AS "r5"("c37", "c38", "c39", "c40")) AS "r1"("c49", "c50", "c51", "c52", "c53") ON CONFLICT ("identifier", "kind", "number") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_version_added_7fq5xo2jll"("qti"."__delta_news_document_version_mofiatodhy"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_version_after_snk7652fk2"("__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[], "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r13@r12 timeback_stored.__document_change_ix_identifier_kind_prior_5e23kd4khf) JOIN_ORDER(r11@r10 r12@r10) NESTED_LOOP_PLAIN(r12@r10) INDEX_SCAN(r15@r14 timeback_stored.__document_version_ix_identifier_kind_seq_ak6y7al6il) JOIN_ORDER(r9@r2 r10@r2 r14@r2) HASH_JOIN(r10@r2) NESTED_LOOP_PLAIN(r14@r2) INDEX_SCAN(r23@r22 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) JOIN_ORDER(r19@r17 r22@r17) NESTED_LOOP_PLAIN(r22@r17) INDEX_SCAN(r29@r28 timeback_stored.__document_change_key_kind_identifier_seq_l64gqlbrv6) JOIN_ORDER(r27@r26 r28@r26) NESTED_LOOP_PLAIN(r28@r26) JOIN_ORDER(r25@r16 r26@r16) HASH_JOIN(r26@r16)'
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_b4t5hllert" ("identifier", "kind", "number", "prior_version", "seq") SELECT "r1"."c147", "r1"."c148", "r1"."c149", "r1"."c150", "r1"."c151" FROM ((SELECT "r2"."c59" AS "c147", "r2"."c60" AS "c148", "r2"."c62"::bigint AS "c149", "r2"."c58"::bigint AS "c150", "r2"."c61" AS "c151" FROM (WITH "r3"("c51", "c52", "c53", "c54") AS MATERIALIZED (SELECT "r5"."c20", "r5"."c21", "r5"."c22", "r5"."c23" FROM (SELECT DISTINCT "r6"."c16", "r6"."c17", "r6"."c18", "r6"."c19" FROM (SELECT "r7"."c7", "r7"."c8", "r7"."c13", "r7"."c18" FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r6"("c16", "c17", "c18", "c19")) AS "r5"("c20", "c21", "c22", "c23")), "r4"("c1", "c2", "c3") AS MATERIALIZED (SELECT DISTINCT "r8"."c53", "r8"."c51", "r8"."c52" FROM "r3" AS "r8") SELECT "r9"."c54", "r10"."c41", "r10"."c42", "r10"."c43", "r14"."c50" FROM "r3" AS "r9" CROSS JOIN (SELECT DISTINCT "r12"."c38", "r12"."c39", "r12"."c40", "r11"."c1", "r11"."c2", "r11"."c3" FROM "r4" AS "r11" CROSS JOIN LATERAL (SELECT "r13"."identifier", "r13"."kind", "r13"."seq" FROM "timeback_stored"."document_change" AS "r13" WHERE "r13"."prior" = "r11"."c1" AND "r13"."identifier" = "r11"."c2" AND "r13"."kind" = "r11"."c3" OFFSET 0) AS "r12"("c38", "c39", "c40")) AS "r10"("c41", "c42", "c43", "c1", "c2", "c3") CROSS JOIN LATERAL (SELECT "r15"."number" FROM "timeback_stored"."document_version" AS "r15" WHERE "r15"."identifier" = "r10"."c41" AND "r15"."kind" = "r10"."c42" AND "r15"."seq" = "r10"."c43" OFFSET 0) AS "r14"("c50") WHERE "r10"."c1" = "r9"."c53" AND "r10"."c2" = "r9"."c51" AND "r10"."c3" = "r9"."c52") AS "r2"("c58", "c59", "c60", "c61", "c62") UNION SELECT "r16"."c137" AS "c147", "r16"."c138" AS "c148", "r16"."c135"::bigint AS "c149", "r16"."c141"::bigint AS "c150", "r16"."c140" AS "c151" FROM (WITH "r17"("c127", "c129", "c130", "c131", "c132") AS MATERIALIZED (SELECT "r19"."c89", "r22"."c107", "r22"."c108", "r22"."c109", "r22"."c110" FROM (SELECT DISTINCT "r20"."c83", "r20"."c84", "r20"."c85", "r20"."c86" FROM (SELECT "r21"."c2", "r21"."c3", "r21"."c4", "r21"."c6" FROM "pg_catalog"."unnest"("__delta_news_document_version_mofiatodhy") AS "r21"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r20"("c83", "c84", "c85", "c86")) AS "r19"("c87", "c88", "c89", "c90") CROSS JOIN LATERAL (SELECT "r23"."identifier", "r23"."kind", "r23"."prior", "r23"."seq" FROM "timeback_stored"."document_change" AS "r23" WHERE "r23"."identifier" = "r19"."c87" AND "r23"."kind" = "r19"."c88" AND "r23"."seq" = "r19"."c90" OFFSET 0) AS "r22"("c107", "c108", "c109", "c110")), "r18"("c68", "c69", "c70") AS MATERIALIZED (SELECT DISTINCT "r24"."c129", "r24"."c130", "r24"."c131" FROM "r17" AS "r24") SELECT "r25"."c127", "r25"."c129", "r25"."c130", "r25"."c132", "r26"."c124" FROM "r17" AS "r25" CROSS JOIN (SELECT DISTINCT "r28"."c123", "r27"."c68", "r27"."c69", "r27"."c70" FROM "r18" AS "r27" CROSS JOIN LATERAL (SELECT "r29"."version" FROM "timeback_stored"."document_change" AS "r29" WHERE "r29"."identifier" = "r27"."c68" AND "r29"."kind" = "r27"."c69" AND "r27"."c70" = "r29"."seq" OFFSET 0) AS "r28"("c123")) AS "r26"("c124", "c68", "c69", "c70") WHERE "r26"."c68" = "r25"."c129" AND "r26"."c69" = "r25"."c130" AND "r26"."c70" = "r25"."c131") AS "r16"("c135", "c137", "c138", "c140", "c141"))) AS "r1"("c147", "c148", "c149", "c150", "c151") ON CONFLICT ("identifier", "kind", "number", "prior_version") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_version_after_snk7652fk2"("qti"."__delta_news_document_change_guvgj65sng"[], "qti"."__delta_news_document_version_mofiatodhy"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_o2a4zzbsib"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1) TID_SCAN(r4@r3)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_document_change_guvgj65sng" FROM "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 7::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]), COALESCE((SELECT "r3"."c1" FROM (SELECT "r4"."__delta_news_document_version_mofiatodhy" FROM "qti"."__judge_rows_document_version_ewbmtathdx" AS "r4" WHERE "r4"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 12::smallint)] OFFSET 0) AS "r3"("c1")), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) INTO "__delta_news_document_change_guvgj65sng", "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN PERFORM "qti"."__upkeep_change_step_bctuuqen2o"("__delta_news_document_change_guvgj65sng"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN PERFORM "qti"."__upkeep_current_change_rjlgjo7bxr"("__delta_news_document_change_guvgj65sng"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN PERFORM "qti"."__upkeep_current_change_p42e7szhqt"("__delta_news_document_change_guvgj65sng"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN PERFORM "qti"."__upkeep_version_added_7fq5xo2jll"("__delta_news_document_version_mofiatodhy"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 OR "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN PERFORM "qti"."__upkeep_version_after_snk7652fk2"("__delta_news_document_change_guvgj65sng", "__delta_news_document_version_mofiatodhy"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_o2a4zzbsib"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_body_slot_qpd22ahvs6" (
  "__delta_news_body_slot_qljup54ybs" "qti"."__delta_news_body_slot_qljup54ybs"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_body_slot_qpd22ahvs6" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_body_slot_memd5p5ghi"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_body_slot_qpd22ahvs6" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_body_slot_memd5p5ghi"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_choice_rename_y7d36zjgy7" (
  "__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_choice_rename_y7d36zjgy7" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_choice_rename_exfo23jgqu"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_choice_rename_y7d36zjgy7" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_choice_rename_exfo23jgqu"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_content_json_3noo5m7cnp" (
  "__delta_news_content_json_csdtyzwd7r" "qti"."__delta_news_content_json_csdtyzwd7r"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_content_json_3noo5m7cnp" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_content_json_bnzp7v7zc6"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_content_json_3noo5m7cnp" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_content_json_bnzp7v7zc6"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_current_change_7qaspsfyv5" (
  "__delta_olds_current_change_kt4ev7xzw3" "qti"."__delta_olds_current_change_kt4ev7xzw3"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_current_change_7qaspsfyv5" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_current_change_t7e3gmftu3"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_current_change_7qaspsfyv5" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_current_change_t7e3gmftu3"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_custom_operator_call_epirxnczfu" (
  "__delta_news_custom_operator_call_zvlfa5xbfk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_custom_operator_call_epirxnczfu" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_custom_operator_call_fvaphypx6x"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_custom_operator_call_epirxnczfu" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_custom_operator_call_fvaphypx6x"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_change_36uvzaf6i6" (
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_change_36uvzaf6i6" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_change_ezevj6nze4"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_change_ezevj6nze4"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_key_lrdodl5izv" (
  "__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_key_lrdodl5izv" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_key_nthy4ergzc"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_key_lrdodl5izv" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_key_nthy4ergzc"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_metadata_k7sh43i5xc" (
  "__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_metadata_k7sh43i5xc" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_metadata_nzhbq7jme5"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_metadata_k7sh43i5xc" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_metadata_nzhbq7jme5"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_owner_mibofxjm4i" (
  "__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_owner_mibofxjm4i" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_owner_xbreebz6up"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_owner_mibofxjm4i" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_owner_xbreebz6up"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_document_version_ewbmtathdx" (
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_document_version_ewbmtathdx" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_document_version_zx5pz5koyc"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_document_version_ewbmtathdx" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_document_version_zx5pz5koyc"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_item_mode_xnnohdfbf4" (
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_item_mode_xnnohdfbf4" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_item_mode_vt4yxs3whh"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_item_mode_vt4yxs3whh"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_json_slot_ezerkiaezt" (
  "__delta_news_json_slot_b3v7imsixd" "qti"."__delta_news_json_slot_b3v7imsixd"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_json_slot_ezerkiaezt" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_json_slot_mrcxufeych"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_json_slot_ezerkiaezt" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_json_slot_mrcxufeych"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_json_slot_media_ua2izhoapb" (
  "__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_json_slot_media_ua2izhoapb" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_json_slot_media_6pjd233a3t"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_json_slot_media_ua2izhoapb" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_json_slot_media_6pjd233a3t"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_json_slot_reference_c263n4oy7u" (
  "__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_json_slot_reference_c263n4oy7u" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_json_slot_reference_tz2wk3phlh"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_json_slot_reference_c263n4oy7u" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_json_slot_reference_tz2wk3phlh"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_reference_target_f4xk45vier" (
  "__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_reference_target_f4xk45vier" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_reference_target_cvhkgbkwzm"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_reference_target_f4xk45vier" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_reference_target_cvhkgbkwzm"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_test_tools_sqwmidnbiu" (
  "__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_test_tools_sqwmidnbiu" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_test_tools_6wnbirhg47"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_test_tools_sqwmidnbiu" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_test_tools_6wnbirhg47"("pg_catalog"."tid"[]) FROM PUBLIC;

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

CREATE UNLOGGED TABLE "qti"."__judge_rows_version_document_z2azh5h5cb" (
  "__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_version_document_z2azh5h5cb" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_version_document_qmopggjxoj"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_version_document_z2azh5h5cb" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_version_document_qmopggjxoj"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_xml_slot_qf4kapyjgc" (
  "__delta_news_xml_slot_t52fcn72tn" "qti"."__delta_news_xml_slot_t52fcn72tn"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_xml_slot_qf4kapyjgc" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_xml_slot_62frhhttaj"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_xml_slot_qf4kapyjgc" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_xml_slot_62frhhttaj"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" (
  "__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_xml_slot_media_mntz2p6jns"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_xml_slot_media_mntz2p6jns"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" (
  "__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]
);

REVOKE ALL ON TABLE "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_clear_xml_slot_reference_cf6fiogdpp"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_clear_xml_slot_reference_cf6fiogdpp"("pg_catalog"."tid"[]) FROM PUBLIC;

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
  INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r1" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r1"."ctid", "r1"."__last" INTO "__slot", "__head";
  IF "pg_catalog"."num_nonnulls"("__head") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r2" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r2"."__last") = 0 RETURNING "r2"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__head") RETURNING "r3"."ctid" INTO "__slot"; END IF;
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r4"("c1", "c2", "c3", "c4") AS ( SELECT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4" FROM (SELECT "r6"."ctid", "r6"."__of", "r6"."__prev", "r6"."__at" FROM "qti"."__judge_log_orezvpu7kn" AS "r6" WHERE "r6"."ctid" = "__head" AND "pg_catalog"."num_nonnulls"("__head") > 0 OFFSET 0) AS "r5"("c1", "c2", "c3", "c4") UNION ALL SELECT "r7"."c1", "r7"."c2", "r7"."c3", "r7"."c4" FROM (SELECT "r9"."ctid", "r9"."__of", "r9"."__prev", "r9"."__at" FROM "r4" AS "r8" CROSS JOIN "qti"."__judge_log_orezvpu7kn" AS "r9" WHERE "r9"."ctid" = "r8"."c3" AND "pg_catalog"."num_nonnulls"("r8"."c3") > 0 OFFSET 0) AS "r7"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r10"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c2"), '{}'::smallint[]) FROM "r4" AS "r10" INTO "__links", "__tids", "__tags";
  FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r11"("c1") LOOP IF "__tag" < 15::smallint THEN IF "__tag" < 7::smallint THEN IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{23}'::smallint[]; ELSE IF "__tag" < 2::smallint THEN "__due" := "__due" || '{6}'::smallint[]; ELSE "__due" := "__due" || '{7}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE "__due" := "__due" || '{20}'::smallint[]; END IF; ELSE IF "__tag" < 6::smallint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{3,13}'::smallint[]; SELECT "qti"."__judge_net_document_txtjvfh62m"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 6::smallint || "__netted_tags"; END IF; END IF; END IF; ELSE IF "__tag" < 11::smallint THEN IF "__tag" < 9::smallint THEN IF "__tag" < 8::smallint THEN "__due" := "__due" || '{0,9}'::smallint[]; SELECT "qti"."__judge_net_document_change_zzjrc6knib"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 7::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{10}'::smallint[]; END IF; ELSE IF "__tag" < 10::smallint THEN "__due" := "__due" || '{11}'::smallint[]; ELSE "__due" := "__due" || '{12}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 13::smallint THEN IF "__tag" < 12::smallint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{0,14}'::smallint[]; SELECT "qti"."__judge_net_document_version_j2knkqh5do"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 12::smallint || "__netted_tags"; END IF; ELSE IF "__tag" < 14::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; ELSE IF "__tag" < 23::smallint THEN IF "__tag" < 19::smallint THEN IF "__tag" < 17::smallint THEN IF "__tag" < 16::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{17}'::smallint[]; END IF; ELSE IF "__tag" < 18::smallint THEN "__due" := "__due" || '{15,18}'::smallint[]; SELECT "qti"."__judge_net_item_trait_h3o2xjqh5g"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 17::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{19}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 21::smallint THEN IF "__tag" < 20::smallint THEN "__due" := "__due" || '{24}'::smallint[]; ELSE "__due" := "__due" || '{26}'::smallint[]; END IF; ELSE IF "__tag" < 22::smallint THEN "__due" := "__due" || '{5}'::smallint[]; ELSE "__due" := "__due" || '{28}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 27::smallint THEN IF "__tag" < 25::smallint THEN IF "__tag" < 24::smallint THEN "__due" := "__due" || '{16}'::smallint[]; ELSE "__due" := "__due" || '{22}'::smallint[]; END IF; ELSE IF "__tag" < 26::smallint THEN "__due" := "__due" || '{1,3}'::smallint[]; SELECT "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 25::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{21}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 29::smallint THEN IF "__tag" < 28::smallint THEN "__due" := "__due" || '{29}'::smallint[]; ELSE "__due" := "__due" || '{25}'::smallint[]; END IF; ELSE IF "__tag" < 30::smallint THEN "__due" := "__due" || '{27}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; END IF; END LOOP;
  "__seen" := "__head";
  IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF;
  PERFORM "r12"."c5" FROM (SELECT "qti"."__borrow"("pg_catalog"."array_agg"("r13"."c1" ORDER BY "r13"."c3", "r13"."c1"), "pg_catalog"."array_agg"("r13"."c2" ORDER BY "r13"."c3", "r13"."c1"))::"pg_catalog"."text" FROM (SELECT "r14"."c1", "pg_catalog"."bool_or"("r14"."c2"), "r14"."c3", true FROM (SELECT "r17"."c1", true, ('{0,1,2,3,4,5,6,7,8}'::bigint[])[("r17"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__links") AS "r15"("c1") CROSS JOIN "qti"."__judge_log_orezvpu7kn" AS "r16" CROSS JOIN LATERAL "pg_catalog"."unnest"("r16"."__locks") AS "r17"("c1") WHERE "r16"."ctid" = "r15"."c1" OFFSET 0) AS "r14"("c1", "c2", "c3") GROUP BY "r14"."c1", "r14"."c3") AS "r13"("c1", "c2", "c3", "c4") GROUP BY "r13"."c4") AS "r12"("c5");
  FOR "__lo", "__hi", "__again" IN SELECT ('{0,3,4}'::smallint[])["r18"."c1"] AS "c2", ('{3,4,30}'::smallint[])["r18"."c1"] AS "c3", ('{true,true,false}'::boolean[])["r18"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r18"("c1") ORDER BY "r18"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r19"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r19"("c1") WHERE "r19"."c1" >= "__lo" AND "r19"."c1" < "__hi" ORDER BY "r19"."c1" LOOP IF "__part" < 15::smallint THEN IF "__part" < 7::smallint THEN IF "__part" < 3::smallint THEN IF "__part" < 1::smallint THEN PERFORM "qti"."__judge_document_change_o2a4zzbsib"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 2::smallint THEN PERFORM "qti"."__judge_typed_declaration_name_y3iipjxnp2"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_item_ref_trait_rfjfd7qr52"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; ELSE IF "__part" < 5::smallint THEN IF "__part" < 4::smallint THEN PERFORM "qti"."__judge_canonical_232_fa_50_baa_3182_ee_tvkhnj5zw4"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_document_reference_bkrnjjnmy3"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 6::smallint THEN PERFORM "qti"."__judge_package_bundle_szypknmcss"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_choice_rename_nmqorfodw5"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; ELSE IF "__part" < 11::smallint THEN IF "__part" < 9::smallint THEN IF "__part" < 8::smallint THEN PERFORM "qti"."__judge_content_json_jqxijqoy6i"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_declaration_name_eufo6vj5bg"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 10::smallint THEN PERFORM "qti"."__judge_document_change_hvvcng2vv6"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_current_change_zhpkr6uqch"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; ELSE IF "__part" < 13::smallint THEN IF "__part" < 12::smallint THEN PERFORM "qti"."__judge_document_metadata_xvqazdtwup"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_document_owner_4j4zn6cajn"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 14::smallint THEN PERFORM "qti"."__judge_document_cvgutbhpxd"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_document_version_uwa42htxlv"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; END IF; ELSE IF "__part" < 22::smallint THEN IF "__part" < 18::smallint THEN IF "__part" < 16::smallint THEN PERFORM "qti"."__judge_item_trait_xswmhjrjv6"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 17::smallint THEN PERFORM "qti"."__judge_test_member_dannsxufud"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_item_ref_trait_item_3loengf5we"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; ELSE IF "__part" < 20::smallint THEN IF "__part" < 19::smallint THEN PERFORM "qti"."__judge_item_trait_4bkwswybyt"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_json_slot_s5qv7cc5q4"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 21::smallint THEN PERFORM "qti"."__judge_custom_operator_call_zojh2dqcoq"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_version_document_egxourdlyr"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; ELSE IF "__part" < 26::smallint THEN IF "__part" < 24::smallint THEN IF "__part" < 23::smallint THEN PERFORM "qti"."__judge_test_tools_24jeu3yqm7"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_body_slot_dqq7dbklep"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 25::smallint THEN PERFORM "qti"."__judge_json_slot_media_lyjhlg3wje"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_xml_slot_media_cqucx2cxmq"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; ELSE IF "__part" < 28::smallint THEN IF "__part" < 27::smallint THEN PERFORM "qti"."__judge_json_slot_reference_njdaugyg4c"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_xml_slot_reference_dv3zfrl4li"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; ELSE IF "__part" < 29::smallint THEN PERFORM "qti"."__judge_reference_target_5drv67poam"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "qti"."__judge_xml_slot_argnnhg7gi"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r20" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r20"."ctid", "r20"."__last" INTO "__slot", "__head"; "__head" := COALESCE("__head", "__slot"); WITH RECURSIVE "r21"("c1", "c2", "c3", "c4") AS ( SELECT "r22"."c1", "r22"."c2", "r22"."c3", "r22"."c4" FROM (SELECT "r23"."ctid", "r23"."__of", "r23"."__prev", "r23"."__at" FROM "qti"."__judge_log_orezvpu7kn" AS "r23" WHERE "r23"."ctid" = "__head" AND "__head" <> "__seen" OFFSET 0) AS "r22"("c1", "c2", "c3", "c4") UNION ALL SELECT "r24"."c1", "r24"."c2", "r24"."c3", "r24"."c4" FROM (SELECT "r26"."ctid", "r26"."__of", "r26"."__prev", "r26"."__at" FROM "r21" AS "r25" CROSS JOIN "qti"."__judge_log_orezvpu7kn" AS "r26" WHERE "r26"."ctid" = "r25"."c3" AND "r25"."c3" <> "__seen" OFFSET 0) AS "r24"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r27"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c2"), '{}'::smallint[]) FROM "r21" AS "r27" INTO "__walked_links", "__walked_tids", "__walked_tags"; "__links" := "__links" || "__walked_links"; "__tids" := "__tids" || "__walked_tids"; "__tags" := "__tags" || "__walked_tags"; FOR "__tag" IN SELECT DISTINCT "r28"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked_tags") AS "r28"("c1") LOOP IF "__tag" < 15::smallint THEN IF "__tag" < 7::smallint THEN IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{23}'::smallint[]; ELSE IF "__tag" < 2::smallint THEN "__due" := "__due" || '{6}'::smallint[]; ELSE "__due" := "__due" || '{7}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE "__due" := "__due" || '{20}'::smallint[]; END IF; ELSE IF "__tag" < 6::smallint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{3,13}'::smallint[]; SELECT "qti"."__judge_net_document_txtjvfh62m"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 6::smallint || "__netted_tags"; END IF; END IF; END IF; ELSE IF "__tag" < 11::smallint THEN IF "__tag" < 9::smallint THEN IF "__tag" < 8::smallint THEN "__due" := "__due" || '{0,9}'::smallint[]; SELECT "qti"."__judge_net_document_change_zzjrc6knib"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 7::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{10}'::smallint[]; END IF; ELSE IF "__tag" < 10::smallint THEN "__due" := "__due" || '{11}'::smallint[]; ELSE "__due" := "__due" || '{12}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 13::smallint THEN IF "__tag" < 12::smallint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{0,14}'::smallint[]; SELECT "qti"."__judge_net_document_version_j2knkqh5do"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 12::smallint || "__netted_tags"; END IF; ELSE IF "__tag" < 14::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; ELSE IF "__tag" < 23::smallint THEN IF "__tag" < 19::smallint THEN IF "__tag" < 17::smallint THEN IF "__tag" < 16::smallint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{17}'::smallint[]; END IF; ELSE IF "__tag" < 18::smallint THEN "__due" := "__due" || '{15,18}'::smallint[]; SELECT "qti"."__judge_net_item_trait_h3o2xjqh5g"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 17::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{19}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 21::smallint THEN IF "__tag" < 20::smallint THEN "__due" := "__due" || '{24}'::smallint[]; ELSE "__due" := "__due" || '{26}'::smallint[]; END IF; ELSE IF "__tag" < 22::smallint THEN "__due" := "__due" || '{5}'::smallint[]; ELSE "__due" := "__due" || '{28}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 27::smallint THEN IF "__tag" < 25::smallint THEN IF "__tag" < 24::smallint THEN "__due" := "__due" || '{16}'::smallint[]; ELSE "__due" := "__due" || '{22}'::smallint[]; END IF; ELSE IF "__tag" < 26::smallint THEN "__due" := "__due" || '{1,3}'::smallint[]; SELECT "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 25::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{21}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 29::smallint THEN IF "__tag" < 28::smallint THEN "__due" := "__due" || '{29}'::smallint[]; ELSE "__due" := "__due" || '{25}'::smallint[]; END IF; ELSE IF "__tag" < 30::smallint THEN "__due" := "__due" || '{27}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; END IF; END LOOP; "__seen" := "__head"; END IF; END LOOP;
  DELETE FROM "qti"."__judge_log_orezvpu7kn" AS "r30" USING "pg_catalog"."unnest"("__links" || "__slot") AS "r29"("c1") WHERE "r30"."ctid" = "r29"."c1" ;
  FOR "__tag", "__cleared" IN SELECT "r31"."c2" AS "c1", "pg_catalog"."array_agg"("r31"."c1") AS "c2" FROM (SELECT "pg_catalog"."unnest"("__tids" || "__netted_tids") AS "c1", "pg_catalog"."unnest"("__tags" || "__netted_tags") AS "c2") AS "r31" GROUP BY "r31"."c2" LOOP IF "__tag" < 15::smallint THEN IF "__tag" < 7::smallint THEN IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN PERFORM "qti"."__judge_clear_body_slot_memd5p5ghi"("__cleared"); ELSE IF "__tag" < 2::smallint THEN PERFORM "qti"."__judge_clear_choice_rename_exfo23jgqu"("__cleared"); ELSE PERFORM "qti"."__judge_clear_content_json_bnzp7v7zc6"("__cleared"); END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN PERFORM "qti"."__judge_clear_current_change_t7e3gmftu3"("__cleared"); ELSE PERFORM "qti"."__judge_clear_custom_operator_call_fvaphypx6x"("__cleared"); END IF; ELSE IF "__tag" < 6::smallint THEN PERFORM "qti"."__judge_clear_declaration_name_k432xhdjwt"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_fzdl4qvaw6"("__cleared"); END IF; END IF; END IF; ELSE IF "__tag" < 11::smallint THEN IF "__tag" < 9::smallint THEN IF "__tag" < 8::smallint THEN PERFORM "qti"."__judge_clear_document_change_ezevj6nze4"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_key_nthy4ergzc"("__cleared"); END IF; ELSE IF "__tag" < 10::smallint THEN PERFORM "qti"."__judge_clear_document_metadata_nzhbq7jme5"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_owner_xbreebz6up"("__cleared"); END IF; END IF; ELSE IF "__tag" < 13::smallint THEN IF "__tag" < 12::smallint THEN PERFORM "qti"."__judge_clear_document_reference_zzh7acqcoj"("__cleared"); ELSE PERFORM "qti"."__judge_clear_document_version_zx5pz5koyc"("__cleared"); END IF; ELSE IF "__tag" < 14::smallint THEN PERFORM "qti"."__judge_clear_interaction_c3dwaazpsr"("__cleared"); ELSE PERFORM "qti"."__judge_clear_item_mode_vt4yxs3whh"("__cleared"); END IF; END IF; END IF; END IF; ELSE IF "__tag" < 23::smallint THEN IF "__tag" < 19::smallint THEN IF "__tag" < 17::smallint THEN IF "__tag" < 16::smallint THEN PERFORM "qti"."__judge_clear_item_ref_trait_2xenlqluoy"("__cleared"); ELSE PERFORM "qti"."__judge_clear_item_ref_trait_item_rsghtnktt6"("__cleared"); END IF; ELSE IF "__tag" < 18::smallint THEN PERFORM "qti"."__judge_clear_item_trait_i5qjvvmahx"("__cleared"); ELSE PERFORM "qti"."__judge_clear_json_slot_mrcxufeych"("__cleared"); END IF; END IF; ELSE IF "__tag" < 21::smallint THEN IF "__tag" < 20::smallint THEN PERFORM "qti"."__judge_clear_json_slot_media_6pjd233a3t"("__cleared"); ELSE PERFORM "qti"."__judge_clear_json_slot_reference_tz2wk3phlh"("__cleared"); END IF; ELSE IF "__tag" < 22::smallint THEN PERFORM "qti"."__judge_clear_package_bundle_5syq4nnaha"("__cleared"); ELSE PERFORM "qti"."__judge_clear_reference_target_cvhkgbkwzm"("__cleared"); END IF; END IF; END IF; ELSE IF "__tag" < 27::smallint THEN IF "__tag" < 25::smallint THEN IF "__tag" < 24::smallint THEN PERFORM "qti"."__judge_clear_test_member_jh6ipb2r5u"("__cleared"); ELSE PERFORM "qti"."__judge_clear_test_tools_6wnbirhg47"("__cleared"); END IF; ELSE IF "__tag" < 26::smallint THEN PERFORM "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("__cleared"); ELSE PERFORM "qti"."__judge_clear_version_document_qmopggjxoj"("__cleared"); END IF; END IF; ELSE IF "__tag" < 29::smallint THEN IF "__tag" < 28::smallint THEN PERFORM "qti"."__judge_clear_xml_slot_62frhhttaj"("__cleared"); ELSE PERFORM "qti"."__judge_clear_xml_slot_media_mntz2p6jns"("__cleared"); END IF; ELSE IF "__tag" < 30::smallint THEN PERFORM "qti"."__judge_clear_xml_slot_reference_cf6fiogdpp"("__cleared"); ELSE PERFORM "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("__cleared"); END IF; END IF; END IF; END IF; END IF; END LOOP;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "qti"."__judge_log_orezvpu7kn" (
  "__xact" pg_catalog.xid8,
  "__moved" boolean,
  "__last" pg_catalog.tid,
  "__prev" pg_catalog.tid,
  "__of" smallint,
  "__locks" pg_catalog.int8[],
  "__at" pg_catalog.tid,
  CONSTRAINT "__judge_slot_mqjvtng7kf" UNIQUE ("__xact", "__moved")
);

REVOKE ALL ON TABLE "qti"."__judge_log_orezvpu7kn" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "qti"."__judge_log_orezvpu7kn"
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r5" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r5" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", (-1)::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "olds" AS "r1" INTO "__delta_news_document_change_guvgj65sng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" ("__delta_news_document_change_guvgj65sng") VALUES ("__delta_news_document_change_guvgj65sng") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "news" AS "r1" INTO "__delta_news_document_change_guvgj65sng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" ("__delta_news_document_change_guvgj65sng") VALUES ("__delta_news_document_change_guvgj65sng") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at" AND "r2"."created_at" = "r1"."created_at" AND "r2"."has_metadata" = "r1"."has_metadata" AND "r2"."has_owner" = "r1"."has_owner" AND "r2"."has_tools" = "r1"."has_tools" AND "r2"."metadata_seq" = "r1"."metadata_seq" AND "r2"."owner_seq" = "r1"."owner_seq" AND "r2"."prior" = "r1"."prior" AND "r2"."revision" = "r1"."revision" AND "r2"."seq" = "r1"."seq" AND "r2"."source" = "r1"."source" AND "r2"."standing" = "r1"."standing" AND "r2"."tools_seq" = "r1"."tools_seq" AND "r2"."updated_at" = "r1"."updated_at" AND "r2"."version" = "r1"."version") INTO "__delta_news_document_change_guvgj65sng";
  SELECT "__delta_news_document_change_guvgj65sng" || COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", (-1)::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."at" = "r3"."at" AND "r4"."created_at" = "r3"."created_at" AND "r4"."has_metadata" = "r3"."has_metadata" AND "r4"."has_owner" = "r3"."has_owner" AND "r4"."has_tools" = "r3"."has_tools" AND "r4"."metadata_seq" = "r3"."metadata_seq" AND "r4"."owner_seq" = "r3"."owner_seq" AND "r4"."prior" = "r3"."prior" AND "r4"."revision" = "r3"."revision" AND "r4"."seq" = "r3"."seq" AND "r4"."source" = "r3"."source" AND "r4"."standing" = "r3"."standing" AND "r4"."tools_seq" = "r3"."tools_seq" AND "r4"."updated_at" = "r3"."updated_at" AND "r4"."version" = "r3"."version") INTO "__delta_news_document_change_guvgj65sng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r5" ("__delta_news_document_change_guvgj65sng") VALUES ("__delta_news_document_change_guvgj65sng") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_version_delete_3rmhfckdhg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", (-1)::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "olds" AS "r1" INTO "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_ewbmtathdx" AS "r2" ("__delta_news_document_version_mofiatodhy") VALUES ("__delta_news_document_version_mofiatodhy") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_version_delete_3rmhfckdhg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_version_insert_j3wawt5hb3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "news" AS "r1" INTO "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_ewbmtathdx" AS "r2" ("__delta_news_document_version_mofiatodhy") VALUES ("__delta_news_document_version_mofiatodhy") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_version_insert_j3wawt5hb3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_version_update_evbtwje6d7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."content" = "r1"."content" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_document_version_mofiatodhy";
  SELECT "__delta_news_document_version_mofiatodhy" || COALESCE("pg_catalog"."array_agg"(("r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", "r3"."seq", (-1)::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."content" = "r3"."content" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_ewbmtathdx" AS "r5" ("__delta_news_document_version_mofiatodhy") VALUES ("__delta_news_document_version_mofiatodhy") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_version_update_evbtwje6d7"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r5" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_update_25mi3bsled"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_r3z7qfiml6";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_r3z7qfiml6") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r2" ("__delta_news_item_mode_r3z7qfiml6") VALUES ("__delta_news_item_mode_r3z7qfiml6") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_r3z7qfiml6";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_r3z7qfiml6") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r2" ("__delta_news_item_mode_r3z7qfiml6") VALUES ("__delta_news_item_mode_r3z7qfiml6") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_r3z7qfiml6";
  SELECT "__delta_news_item_mode_r3z7qfiml6" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_r3z7qfiml6";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_r3z7qfiml6") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r5" ("__delta_news_item_mode_r3z7qfiml6") VALUES ("__delta_news_item_mode_r3z7qfiml6") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 14::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r5" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 15::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 23::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 23::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 23::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 23::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 23::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 23::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r5" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 23::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 23::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 23::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 25::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 25::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 25::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 25::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 25::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 25::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r5" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 25::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 25::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 25::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_body_slot_qljup54ybs" "qti"."__delta_news_body_slot_qljup54ybs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", (-1)::smallint)::"qti"."__delta_news_body_slot_qljup54ybs"), '{}'::"qti"."__delta_news_body_slot_qljup54ybs"[]) FROM "olds" AS "r1" INTO "__delta_news_body_slot_qljup54ybs";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_qljup54ybs") > 0 THEN INSERT INTO "qti"."__judge_rows_body_slot_qpd22ahvs6" AS "r2" ("__delta_news_body_slot_qljup54ybs") VALUES ("__delta_news_body_slot_qljup54ybs") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_body_slot_qljup54ybs" "qti"."__delta_news_body_slot_qljup54ybs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", 1::smallint)::"qti"."__delta_news_body_slot_qljup54ybs"), '{}'::"qti"."__delta_news_body_slot_qljup54ybs"[]) FROM "news" AS "r1" INTO "__delta_news_body_slot_qljup54ybs";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_qljup54ybs") > 0 THEN INSERT INTO "qti"."__judge_rows_body_slot_qpd22ahvs6" AS "r2" ("__delta_news_body_slot_qljup54ybs") VALUES ("__delta_news_body_slot_qljup54ybs") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_update_bzp4d5wirh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_body_slot_qljup54ybs" "qti"."__delta_news_body_slot_qljup54ybs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", 1::smallint)::"qti"."__delta_news_body_slot_qljup54ybs"), '{}'::"qti"."__delta_news_body_slot_qljup54ybs"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."body_digest" = "r1"."body_digest" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_body_slot_qljup54ybs";
  SELECT "__delta_news_body_slot_qljup54ybs" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."body_digest", "r3"."encoding", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", (-1)::smallint)::"qti"."__delta_news_body_slot_qljup54ybs"), '{}'::"qti"."__delta_news_body_slot_qljup54ybs"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."body_digest" = "r3"."body_digest" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_body_slot_qljup54ybs";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_qljup54ybs") > 0 THEN INSERT INTO "qti"."__judge_rows_body_slot_qpd22ahvs6" AS "r5" ("__delta_news_body_slot_qljup54ybs") VALUES ("__delta_news_body_slot_qljup54ybs") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r3" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 30::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 30::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 30::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r2" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 30::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 30::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 30::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN INSERT INTO "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" AS "r7" ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") VALUES ("__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") RETURNING "r7"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 30::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__at") VALUES ("__head", 30::smallint, "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__at") VALUES ("__head", 30::smallint, "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."forward", "r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", "r1"."set", (-1)::smallint)::"qti"."__delta_news_choice_rename_zov5gjf4ig"), '{}'::"qti"."__delta_news_choice_rename_zov5gjf4ig"[]) FROM "olds" AS "r1" INTO "__delta_news_choice_rename_zov5gjf4ig";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_zov5gjf4ig") > 0 THEN INSERT INTO "qti"."__judge_rows_choice_rename_y7d36zjgy7" AS "r2" ("__delta_news_choice_rename_zov5gjf4ig") VALUES ("__delta_news_choice_rename_zov5gjf4ig") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."forward", "r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", "r1"."set", 1::smallint)::"qti"."__delta_news_choice_rename_zov5gjf4ig"), '{}'::"qti"."__delta_news_choice_rename_zov5gjf4ig"[]) FROM "news" AS "r1" INTO "__delta_news_choice_rename_zov5gjf4ig";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_zov5gjf4ig") > 0 THEN INSERT INTO "qti"."__judge_rows_choice_rename_y7d36zjgy7" AS "r2" ("__delta_news_choice_rename_zov5gjf4ig") VALUES ("__delta_news_choice_rename_zov5gjf4ig") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_choice_rename_zov5gjf4ig" "qti"."__delta_news_choice_rename_zov5gjf4ig"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."forward", "r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", "r1"."set", 1::smallint)::"qti"."__delta_news_choice_rename_zov5gjf4ig"), '{}'::"qti"."__delta_news_choice_rename_zov5gjf4ig"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."fresh" = "r1"."fresh") INTO "__delta_news_choice_rename_zov5gjf4ig";
  SELECT "__delta_news_choice_rename_zov5gjf4ig" || COALESCE("pg_catalog"."array_agg"(("r3"."forward", "r3"."fresh", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."old", "r3"."response", "r3"."set", (-1)::smallint)::"qti"."__delta_news_choice_rename_zov5gjf4ig"), '{}'::"qti"."__delta_news_choice_rename_zov5gjf4ig"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."fresh" = "r3"."fresh") INTO "__delta_news_choice_rename_zov5gjf4ig";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_zov5gjf4ig") > 0 THEN INSERT INTO "qti"."__judge_rows_choice_rename_y7d36zjgy7" AS "r5" ("__delta_news_choice_rename_zov5gjf4ig") VALUES ("__delta_news_choice_rename_zov5gjf4ig") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_content_json_delete_vmo6mamiby"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_content_json_csdtyzwd7r" "qti"."__delta_news_content_json_csdtyzwd7r"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."octets", "r1"."slots", "r1"."text", "r1"."xml", "r1"."xml_place", "r1"."xml_slots", (-1)::smallint)::"qti"."__delta_news_content_json_csdtyzwd7r"), '{}'::"qti"."__delta_news_content_json_csdtyzwd7r"[]) FROM "olds" AS "r1" INTO "__delta_news_content_json_csdtyzwd7r";
  IF "pg_catalog"."cardinality"("__delta_news_content_json_csdtyzwd7r") > 0 THEN INSERT INTO "qti"."__judge_rows_content_json_3noo5m7cnp" AS "r2" ("__delta_news_content_json_csdtyzwd7r") VALUES ("__delta_news_content_json_csdtyzwd7r") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_content_json_delete_vmo6mamiby"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_content_json_insert_77woynowrx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_content_json_csdtyzwd7r" "qti"."__delta_news_content_json_csdtyzwd7r"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."octets", "r1"."slots", "r1"."text", "r1"."xml", "r1"."xml_place", "r1"."xml_slots", 1::smallint)::"qti"."__delta_news_content_json_csdtyzwd7r"), '{}'::"qti"."__delta_news_content_json_csdtyzwd7r"[]) FROM "news" AS "r1" INTO "__delta_news_content_json_csdtyzwd7r";
  IF "pg_catalog"."cardinality"("__delta_news_content_json_csdtyzwd7r") > 0 THEN INSERT INTO "qti"."__judge_rows_content_json_3noo5m7cnp" AS "r2" ("__delta_news_content_json_csdtyzwd7r") VALUES ("__delta_news_content_json_csdtyzwd7r") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_content_json_insert_77woynowrx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_content_json_update_h654ohwgro"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_content_json_csdtyzwd7r" "qti"."__delta_news_content_json_csdtyzwd7r"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."octets", "r1"."slots", "r1"."text", "r1"."xml", "r1"."xml_place", "r1"."xml_slots", 1::smallint)::"qti"."__delta_news_content_json_csdtyzwd7r"), '{}'::"qti"."__delta_news_content_json_csdtyzwd7r"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."xml_place" = "r1"."xml_place") INTO "__delta_news_content_json_csdtyzwd7r";
  SELECT "__delta_news_content_json_csdtyzwd7r" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."octets", "r3"."slots", "r3"."text", "r3"."xml", "r3"."xml_place", "r3"."xml_slots", (-1)::smallint)::"qti"."__delta_news_content_json_csdtyzwd7r"), '{}'::"qti"."__delta_news_content_json_csdtyzwd7r"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."xml_place" = "r3"."xml_place") INTO "__delta_news_content_json_csdtyzwd7r";
  IF "pg_catalog"."cardinality"("__delta_news_content_json_csdtyzwd7r") > 0 THEN INSERT INTO "qti"."__judge_rows_content_json_3noo5m7cnp" AS "r5" ("__delta_news_content_json_csdtyzwd7r") VALUES ("__delta_news_content_json_csdtyzwd7r") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_content_json_update_h654ohwgro"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_current_change_kt4ev7xzw3" "qti"."__delta_olds_current_change_kt4ev7xzw3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version")::"qti"."__delta_olds_current_change_kt4ev7xzw3"), '{}'::"qti"."__delta_olds_current_change_kt4ev7xzw3"[]) FROM "olds" AS "r1" INTO "__delta_olds_current_change_kt4ev7xzw3";
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_kt4ev7xzw3") > 0 THEN INSERT INTO "qti"."__judge_rows_current_change_7qaspsfyv5" AS "r2" ("__delta_olds_current_change_kt4ev7xzw3") VALUES ("__delta_olds_current_change_kt4ev7xzw3") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_olds_current_change_kt4ev7xzw3" "qti"."__delta_olds_current_change_kt4ev7xzw3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version")::"qti"."__delta_olds_current_change_kt4ev7xzw3"), '{}'::"qti"."__delta_olds_current_change_kt4ev7xzw3"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at") INTO "__delta_olds_current_change_kt4ev7xzw3";
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_kt4ev7xzw3") > 0 THEN INSERT INTO "qti"."__judge_rows_current_change_7qaspsfyv5" AS "r3" ("__delta_olds_current_change_kt4ev7xzw3") VALUES ("__delta_olds_current_change_kt4ev7xzw3") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_custom_operator_call_delete_rny4cuc2gi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_custom_operator_call_zvlfa5xbfk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."class_name", "r1"."element_children", "r1"."has_open_attribute", "r1"."language", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"), '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM "olds" AS "r1" INTO "__delta_news_custom_operator_call_zvlfa5xbfk";
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_zvlfa5xbfk") > 0 THEN INSERT INTO "qti"."__judge_rows_custom_operator_call_epirxnczfu" AS "r2" ("__delta_news_custom_operator_call_zvlfa5xbfk") VALUES ("__delta_news_custom_operator_call_zvlfa5xbfk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_custom_operator_call_delete_rny4cuc2gi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_custom_operator_call_insert_mlk57ebl47"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_custom_operator_call_zvlfa5xbfk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."class_name", "r1"."element_children", "r1"."has_open_attribute", "r1"."language", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"), '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM "news" AS "r1" INTO "__delta_news_custom_operator_call_zvlfa5xbfk";
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_zvlfa5xbfk") > 0 THEN INSERT INTO "qti"."__judge_rows_custom_operator_call_epirxnczfu" AS "r2" ("__delta_news_custom_operator_call_zvlfa5xbfk") VALUES ("__delta_news_custom_operator_call_zvlfa5xbfk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_custom_operator_call_insert_mlk57ebl47"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_custom_operator_call_update_dugndxsze7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_custom_operator_call_zvlfa5xbfk" "qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."class_name", "r1"."element_children", "r1"."has_open_attribute", "r1"."language", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"), '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."class_name" = "r1"."class_name") INTO "__delta_news_custom_operator_call_zvlfa5xbfk";
  SELECT "__delta_news_custom_operator_call_zvlfa5xbfk" || COALESCE("pg_catalog"."array_agg"(("r3"."class_name", "r3"."element_children", "r3"."has_open_attribute", "r3"."language", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"), '{}'::"qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."class_name" = "r3"."class_name") INTO "__delta_news_custom_operator_call_zvlfa5xbfk";
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_zvlfa5xbfk") > 0 THEN INSERT INTO "qti"."__judge_rows_custom_operator_call_epirxnczfu" AS "r5" ("__delta_news_custom_operator_call_zvlfa5xbfk") VALUES ("__delta_news_custom_operator_call_zvlfa5xbfk") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_custom_operator_call_update_dugndxsze7"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r2" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_invtnjqemm") > 0 THEN INSERT INTO "qti"."__judge_rows_declaration_name_c56ujg6uqi" AS "r5" ("__delta_news_declaration_name_invtnjqemm") VALUES ("__delta_news_declaration_name_invtnjqemm") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_invtnjqemm") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 5::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r2" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_42lob7emwg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_p6wsj75vmt" AS "r5" ("__delta_news_document_42lob7emwg") VALUES ("__delta_news_document_42lob7emwg") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_42lob7emwg") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", (-1)::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "olds" AS "r1" INTO "__delta_news_document_change_guvgj65sng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" ("__delta_news_document_change_guvgj65sng") VALUES ("__delta_news_document_change_guvgj65sng") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1125899906842624::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "news" AS "r1" INTO "__delta_news_document_change_guvgj65sng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r2" ("__delta_news_document_change_guvgj65sng") VALUES ("__delta_news_document_change_guvgj65sng") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1125899906842624::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_update_glrxqqocah"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_document_change_guvgj65sng" "qti"."__delta_news_document_change_guvgj65sng"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at" AND "r2"."created_at" = "r1"."created_at" AND "r2"."has_metadata" = "r1"."has_metadata" AND "r2"."has_owner" = "r1"."has_owner" AND "r2"."has_tools" = "r1"."has_tools" AND "r2"."metadata_seq" = "r1"."metadata_seq" AND "r2"."owner_seq" = "r1"."owner_seq" AND "r2"."prior" = "r1"."prior" AND "r2"."revision" = "r1"."revision" AND "r2"."seq" = "r1"."seq" AND "r2"."source" = "r1"."source" AND "r2"."standing" = "r1"."standing" AND "r2"."tools_seq" = "r1"."tools_seq" AND "r2"."updated_at" = "r1"."updated_at" AND "r2"."version" = "r1"."version") INTO "__delta_news_document_change_guvgj65sng";
  SELECT "__delta_news_document_change_guvgj65sng" || COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", (-1)::smallint)::"qti"."__delta_news_document_change_guvgj65sng"), '{}'::"qti"."__delta_news_document_change_guvgj65sng"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."at" = "r3"."at" AND "r4"."created_at" = "r3"."created_at" AND "r4"."has_metadata" = "r3"."has_metadata" AND "r4"."has_owner" = "r3"."has_owner" AND "r4"."has_tools" = "r3"."has_tools" AND "r4"."metadata_seq" = "r3"."metadata_seq" AND "r4"."owner_seq" = "r3"."owner_seq" AND "r4"."prior" = "r3"."prior" AND "r4"."revision" = "r3"."revision" AND "r4"."seq" = "r3"."seq" AND "r4"."source" = "r3"."source" AND "r4"."standing" = "r3"."standing" AND "r4"."tools_seq" = "r3"."tools_seq" AND "r4"."updated_at" = "r3"."updated_at" AND "r4"."version" = "r3"."version") INTO "__delta_news_document_change_guvgj65sng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_guvgj65sng") > 0 THEN INSERT INTO "qti"."__judge_rows_document_change_36uvzaf6i6" AS "r5" ("__delta_news_document_change_guvgj65sng") VALUES ("__delta_news_document_change_guvgj65sng") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1125899906842624::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_guvgj65sng") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_update_glrxqqocah"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", (-1)::smallint)::"qti"."__delta_news_document_key_a5kisvjlci"), '{}'::"qti"."__delta_news_document_key_a5kisvjlci"[]) FROM "olds" AS "r1" INTO "__delta_news_document_key_a5kisvjlci";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_a5kisvjlci") > 0 THEN INSERT INTO "qti"."__judge_rows_document_key_lrdodl5izv" AS "r2" ("__delta_news_document_key_a5kisvjlci") VALUES ("__delta_news_document_key_a5kisvjlci") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", 1::smallint)::"qti"."__delta_news_document_key_a5kisvjlci"), '{}'::"qti"."__delta_news_document_key_a5kisvjlci"[]) FROM "news" AS "r1" INTO "__delta_news_document_key_a5kisvjlci";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_a5kisvjlci") > 0 THEN INSERT INTO "qti"."__judge_rows_document_key_lrdodl5izv" AS "r2" ("__delta_news_document_key_a5kisvjlci") VALUES ("__delta_news_document_key_a5kisvjlci") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_key_a5kisvjlci" "qti"."__delta_news_document_key_a5kisvjlci"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", 1::smallint)::"qti"."__delta_news_document_key_a5kisvjlci"), '{}'::"qti"."__delta_news_document_key_a5kisvjlci"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_document_key_a5kisvjlci";
  SELECT "__delta_news_document_key_a5kisvjlci" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."name", (-1)::smallint)::"qti"."__delta_news_document_key_a5kisvjlci"), '{}'::"qti"."__delta_news_document_key_a5kisvjlci"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_document_key_a5kisvjlci";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_a5kisvjlci") > 0 THEN INSERT INTO "qti"."__judge_rows_document_key_lrdodl5izv" AS "r5" ("__delta_news_document_key_a5kisvjlci") VALUES ("__delta_news_document_key_a5kisvjlci") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_metadata_delete_pzp4e3sut7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."strings", "r1"."value", (-1)::smallint)::"qti"."__delta_news_document_metadata_vbhef7z33i"), '{}'::"qti"."__delta_news_document_metadata_vbhef7z33i"[]) FROM "olds" AS "r1" INTO "__delta_news_document_metadata_vbhef7z33i";
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_vbhef7z33i") > 0 THEN INSERT INTO "qti"."__judge_rows_document_metadata_k7sh43i5xc" AS "r2" ("__delta_news_document_metadata_vbhef7z33i") VALUES ("__delta_news_document_metadata_vbhef7z33i") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_metadata_delete_pzp4e3sut7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_metadata_insert_jnh4u6gu7s"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."strings", "r1"."value", 1::smallint)::"qti"."__delta_news_document_metadata_vbhef7z33i"), '{}'::"qti"."__delta_news_document_metadata_vbhef7z33i"[]) FROM "news" AS "r1" INTO "__delta_news_document_metadata_vbhef7z33i";
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_vbhef7z33i") > 0 THEN INSERT INTO "qti"."__judge_rows_document_metadata_k7sh43i5xc" AS "r2" ("__delta_news_document_metadata_vbhef7z33i") VALUES ("__delta_news_document_metadata_vbhef7z33i") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_metadata_insert_jnh4u6gu7s"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_metadata_update_kdfoqtsjyc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_metadata_vbhef7z33i" "qti"."__delta_news_document_metadata_vbhef7z33i"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."strings", "r1"."value", 1::smallint)::"qti"."__delta_news_document_metadata_vbhef7z33i"), '{}'::"qti"."__delta_news_document_metadata_vbhef7z33i"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_document_metadata_vbhef7z33i";
  SELECT "__delta_news_document_metadata_vbhef7z33i" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."seq", "r3"."strings", "r3"."value", (-1)::smallint)::"qti"."__delta_news_document_metadata_vbhef7z33i"), '{}'::"qti"."__delta_news_document_metadata_vbhef7z33i"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_document_metadata_vbhef7z33i";
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_vbhef7z33i") > 0 THEN INSERT INTO "qti"."__judge_rows_document_metadata_k7sh43i5xc" AS "r5" ("__delta_news_document_metadata_vbhef7z33i") VALUES ("__delta_news_document_metadata_vbhef7z33i") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_metadata_update_kdfoqtsjyc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_owner_delete_rxrirnddx6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."owner", "r1"."seq", (-1)::smallint)::"qti"."__delta_news_document_owner_5yumfehemg"), '{}'::"qti"."__delta_news_document_owner_5yumfehemg"[]) FROM "olds" AS "r1" INTO "__delta_news_document_owner_5yumfehemg";
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_5yumfehemg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_owner_mibofxjm4i" AS "r2" ("__delta_news_document_owner_5yumfehemg") VALUES ("__delta_news_document_owner_5yumfehemg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_owner_delete_rxrirnddx6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_owner_insert_vkea3dcdhj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."owner", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_owner_5yumfehemg"), '{}'::"qti"."__delta_news_document_owner_5yumfehemg"[]) FROM "news" AS "r1" INTO "__delta_news_document_owner_5yumfehemg";
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_5yumfehemg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_owner_mibofxjm4i" AS "r2" ("__delta_news_document_owner_5yumfehemg") VALUES ("__delta_news_document_owner_5yumfehemg") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_owner_insert_vkea3dcdhj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_owner_update_ca5mwqlcrm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_document_owner_5yumfehemg" "qti"."__delta_news_document_owner_5yumfehemg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."owner", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_owner_5yumfehemg"), '{}'::"qti"."__delta_news_document_owner_5yumfehemg"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_document_owner_5yumfehemg";
  SELECT "__delta_news_document_owner_5yumfehemg" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."owner", "r3"."seq", (-1)::smallint)::"qti"."__delta_news_document_owner_5yumfehemg"), '{}'::"qti"."__delta_news_document_owner_5yumfehemg"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_document_owner_5yumfehemg";
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_5yumfehemg") > 0 THEN INSERT INTO "qti"."__judge_rows_document_owner_mibofxjm4i" AS "r5" ("__delta_news_document_owner_5yumfehemg") VALUES ("__delta_news_document_owner_5yumfehemg") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_owner_update_ca5mwqlcrm"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_yss2pxebe5") > 0 THEN INSERT INTO "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r2" ("__delta_news_document_reference_yss2pxebe5") VALUES ("__delta_news_document_reference_yss2pxebe5") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_yss2pxebe5") > 0 THEN INSERT INTO "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r2" ("__delta_news_document_reference_yss2pxebe5") VALUES ("__delta_news_document_reference_yss2pxebe5") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_yss2pxebe5") > 0 THEN INSERT INTO "qti"."__judge_rows_document_reference_ytgl6ckjra" AS "r5" ("__delta_news_document_reference_yss2pxebe5") VALUES ("__delta_news_document_reference_yss2pxebe5") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_reference_update_byqlbyb5qk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", (-1)::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "olds" AS "r1" INTO "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_ewbmtathdx" AS "r2" ("__delta_news_document_version_mofiatodhy") VALUES ("__delta_news_document_version_mofiatodhy") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1125899906842624::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_version_mofiatodhy") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 12::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 12::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "news" AS "r1" INTO "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_ewbmtathdx" AS "r2" ("__delta_news_document_version_mofiatodhy") VALUES ("__delta_news_document_version_mofiatodhy") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1125899906842624::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_version_mofiatodhy") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 12::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 12::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_document_version_mofiatodhy" "qti"."__delta_news_document_version_mofiatodhy"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."content" = "r1"."content" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_document_version_mofiatodhy";
  SELECT "__delta_news_document_version_mofiatodhy" || COALESCE("pg_catalog"."array_agg"(("r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", "r3"."seq", (-1)::smallint)::"qti"."__delta_news_document_version_mofiatodhy"), '{}'::"qti"."__delta_news_document_version_mofiatodhy"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."content" = "r3"."content" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_document_version_mofiatodhy";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_mofiatodhy") > 0 THEN INSERT INTO "qti"."__judge_rows_document_version_ewbmtathdx" AS "r5" ("__delta_news_document_version_mofiatodhy") VALUES ("__delta_news_document_version_mofiatodhy") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1125899906842624::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_version_mofiatodhy") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 12::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 12::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 13::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 13::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r2" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 13::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 13::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_interaction_bp63u7ovwb") > 0 THEN INSERT INTO "qti"."__judge_rows_interaction_pmyrulettb" AS "r5" ("__delta_news_interaction_bp63u7ovwb") VALUES ("__delta_news_interaction_bp63u7ovwb") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_bp63u7ovwb") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 13::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 13::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_r3z7qfiml6";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_r3z7qfiml6") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r2" ("__delta_news_item_mode_r3z7qfiml6") VALUES ("__delta_news_item_mode_r3z7qfiml6") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 14::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 14::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_r3z7qfiml6";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_r3z7qfiml6") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r2" ("__delta_news_item_mode_r3z7qfiml6") VALUES ("__delta_news_item_mode_r3z7qfiml6") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 14::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 14::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_item_mode_r3z7qfiml6" "qti"."__delta_news_item_mode_r3z7qfiml6"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_r3z7qfiml6";
  SELECT "__delta_news_item_mode_r3z7qfiml6" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_r3z7qfiml6"), '{}'::"qti"."__delta_news_item_mode_r3z7qfiml6"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_r3z7qfiml6";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_r3z7qfiml6") > 0 THEN INSERT INTO "qti"."__judge_rows_item_mode_xnnohdfbf4" AS "r5" ("__delta_news_item_mode_r3z7qfiml6") VALUES ("__delta_news_item_mode_r3z7qfiml6") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_r3z7qfiml6") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 14::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 14::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 14::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 15::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 15::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r2" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 15::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 15::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_6tkjuswqfh") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" AS "r5" ("__delta_news_item_ref_trait_6tkjuswqfh") VALUES ("__delta_news_item_ref_trait_6tkjuswqfh") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_6tkjuswqfh") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 15::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 15::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 15::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r2" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_wrht6dvezr") > 0 THEN INSERT INTO "qti"."__judge_rows_item_ref_trait_item_5acxddommq" AS "r5" ("__delta_news_item_ref_trait_item_wrht6dvezr") VALUES ("__delta_news_item_ref_trait_item_wrht6dvezr") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 16::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 16::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r3" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r2" ("__delta_news_item_trait_56g4xjo4b4") VALUES ("__delta_news_item_trait_56g4xjo4b4") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_56g4xjo4b4") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_2i3rkyitnn") > 0 THEN INSERT INTO "qti"."__judge_rows_item_trait_dtzuscqrik" AS "r7" ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") VALUES ("__delta_news_item_trait_56g4xjo4b4", "__delta_olds_item_trait_2i3rkyitnn") RETURNING "r7"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 17::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__at") VALUES ("__head", 17::smallint, "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_b3v7imsixd" "qti"."__delta_news_json_slot_b3v7imsixd"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_b3v7imsixd"), '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM "olds" AS "r1" INTO "__delta_news_json_slot_b3v7imsixd";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_b3v7imsixd") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_ezerkiaezt" AS "r2" ("__delta_news_json_slot_b3v7imsixd") VALUES ("__delta_news_json_slot_b3v7imsixd") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 18::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_b3v7imsixd" "qti"."__delta_news_json_slot_b3v7imsixd"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_b3v7imsixd"), '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM "news" AS "r1" INTO "__delta_news_json_slot_b3v7imsixd";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_b3v7imsixd") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_ezerkiaezt" AS "r2" ("__delta_news_json_slot_b3v7imsixd") VALUES ("__delta_news_json_slot_b3v7imsixd") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 18::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_json_slot_b3v7imsixd" "qti"."__delta_news_json_slot_b3v7imsixd"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_b3v7imsixd"), '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."fill" = "r1"."fill") INTO "__delta_news_json_slot_b3v7imsixd";
  SELECT "__delta_news_json_slot_b3v7imsixd" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_b3v7imsixd"), '{}'::"qti"."__delta_news_json_slot_b3v7imsixd"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."fill" = "r3"."fill") INTO "__delta_news_json_slot_b3v7imsixd";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_b3v7imsixd") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_ezerkiaezt" AS "r5" ("__delta_news_json_slot_b3v7imsixd") VALUES ("__delta_news_json_slot_b3v7imsixd") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 18::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 18::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_media_delete_yu5l32yhrj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"), '{}'::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) FROM "olds" AS "r1" INTO "__delta_news_json_slot_media_vfxhc3wwp3";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_vfxhc3wwp3") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_media_ua2izhoapb" AS "r2" ("__delta_news_json_slot_media_vfxhc3wwp3") VALUES ("__delta_news_json_slot_media_vfxhc3wwp3") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 19::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_media_delete_yu5l32yhrj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_media_insert_7ii5kkvksh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"), '{}'::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) FROM "news" AS "r1" INTO "__delta_news_json_slot_media_vfxhc3wwp3";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_vfxhc3wwp3") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_media_ua2izhoapb" AS "r2" ("__delta_news_json_slot_media_vfxhc3wwp3") VALUES ("__delta_news_json_slot_media_vfxhc3wwp3") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 19::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_media_insert_7ii5kkvksh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_media_update_5v2636romz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_json_slot_media_vfxhc3wwp3" "qti"."__delta_news_json_slot_media_vfxhc3wwp3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"), '{}'::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_json_slot_media_vfxhc3wwp3";
  SELECT "__delta_news_json_slot_media_vfxhc3wwp3" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"), '{}'::"qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_json_slot_media_vfxhc3wwp3";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_vfxhc3wwp3") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_media_ua2izhoapb" AS "r5" ("__delta_news_json_slot_media_vfxhc3wwp3") VALUES ("__delta_news_json_slot_media_vfxhc3wwp3") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 19::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 19::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_media_update_5v2636romz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_reference_delete_kctewxz7kq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"), '{}'::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) FROM "olds" AS "r1" INTO "__delta_news_json_slot_reference_4enpsjdjzs";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_4enpsjdjzs") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_reference_c263n4oy7u" AS "r2" ("__delta_news_json_slot_reference_4enpsjdjzs") VALUES ("__delta_news_json_slot_reference_4enpsjdjzs") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 20::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_reference_delete_kctewxz7kq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_reference_insert_v6szkfyydw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"), '{}'::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) FROM "news" AS "r1" INTO "__delta_news_json_slot_reference_4enpsjdjzs";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_4enpsjdjzs") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_reference_c263n4oy7u" AS "r2" ("__delta_news_json_slot_reference_4enpsjdjzs") VALUES ("__delta_news_json_slot_reference_4enpsjdjzs") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 20::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_reference_insert_v6szkfyydw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_reference_update_mrgm3be3yj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_json_slot_reference_4enpsjdjzs" "qti"."__delta_news_json_slot_reference_4enpsjdjzs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"), '{}'::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."name" = "r1"."name" AND "r2"."start" = "r1"."start") INTO "__delta_news_json_slot_reference_4enpsjdjzs";
  SELECT "__delta_news_json_slot_reference_4enpsjdjzs" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"), '{}'::"qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."name" = "r3"."name" AND "r4"."start" = "r3"."start") INTO "__delta_news_json_slot_reference_4enpsjdjzs";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_4enpsjdjzs") > 0 THEN INSERT INTO "qti"."__judge_rows_json_slot_reference_c263n4oy7u" AS "r5" ("__delta_news_json_slot_reference_4enpsjdjzs") VALUES ("__delta_news_json_slot_reference_4enpsjdjzs") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 20::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 20::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_reference_update_mrgm3be3yj"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN INSERT INTO "qti"."__judge_rows_package_bundle_3luao35amd" AS "r2" ("__delta_news_package_bundle_iymkkn5qgb") VALUES ("__delta_news_package_bundle_iymkkn5qgb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 21::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN INSERT INTO "qti"."__judge_rows_package_bundle_3luao35amd" AS "r2" ("__delta_news_package_bundle_iymkkn5qgb") VALUES ("__delta_news_package_bundle_iymkkn5qgb") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 21::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_iymkkn5qgb") > 0 THEN INSERT INTO "qti"."__judge_rows_package_bundle_3luao35amd" AS "r5" ("__delta_news_package_bundle_iymkkn5qgb") VALUES ("__delta_news_package_bundle_iymkkn5qgb") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 21::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 21::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_reference_target_delete_k3h55if3gq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."ref_kind", "r1"."scope", "r1"."served", "r1"."start", (-1)::smallint)::"qti"."__delta_news_reference_target_tslpsk3og5"), '{}'::"qti"."__delta_news_reference_target_tslpsk3og5"[]) FROM "olds" AS "r1" INTO "__delta_news_reference_target_tslpsk3og5";
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_tslpsk3og5") > 0 THEN INSERT INTO "qti"."__judge_rows_reference_target_f4xk45vier" AS "r2" ("__delta_news_reference_target_tslpsk3og5") VALUES ("__delta_news_reference_target_tslpsk3og5") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 22::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 22::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 22::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_reference_target_delete_k3h55if3gq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_reference_target_insert_vm7dpl6j2p"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."ref_kind", "r1"."scope", "r1"."served", "r1"."start", 1::smallint)::"qti"."__delta_news_reference_target_tslpsk3og5"), '{}'::"qti"."__delta_news_reference_target_tslpsk3og5"[]) FROM "news" AS "r1" INTO "__delta_news_reference_target_tslpsk3og5";
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_tslpsk3og5") > 0 THEN INSERT INTO "qti"."__judge_rows_reference_target_f4xk45vier" AS "r2" ("__delta_news_reference_target_tslpsk3og5") VALUES ("__delta_news_reference_target_tslpsk3og5") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 22::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 22::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 22::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_reference_target_insert_vm7dpl6j2p"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_reference_target_update_hs2s5i3rl3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_reference_target_tslpsk3og5" "qti"."__delta_news_reference_target_tslpsk3og5"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."ref_kind", "r1"."scope", "r1"."served", "r1"."start", 1::smallint)::"qti"."__delta_news_reference_target_tslpsk3og5"), '{}'::"qti"."__delta_news_reference_target_tslpsk3og5"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."name" = "r1"."name") INTO "__delta_news_reference_target_tslpsk3og5";
  SELECT "__delta_news_reference_target_tslpsk3og5" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."ref_kind", "r3"."scope", "r3"."served", "r3"."start", (-1)::smallint)::"qti"."__delta_news_reference_target_tslpsk3og5"), '{}'::"qti"."__delta_news_reference_target_tslpsk3og5"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."name" = "r3"."name") INTO "__delta_news_reference_target_tslpsk3og5";
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_tslpsk3og5") > 0 THEN INSERT INTO "qti"."__judge_rows_reference_target_f4xk45vier" AS "r5" ("__delta_news_reference_target_tslpsk3og5") VALUES ("__delta_news_reference_target_tslpsk3og5") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 22::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 22::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 22::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_reference_target_update_hs2s5i3rl3"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 23::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 23::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 23::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r2" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 23::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 23::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 23::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_test_member_eiedodkalk") > 0 THEN INSERT INTO "qti"."__judge_rows_test_member_jhr7dvjueu" AS "r5" ("__delta_news_test_member_eiedodkalk") VALUES ("__delta_news_test_member_eiedodkalk") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_eiedodkalk") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 23::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 23::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 23::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_tools_delete_y5taxzl7eb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."tools", (-1)::smallint)::"qti"."__delta_news_test_tools_kxyy5733gv"), '{}'::"qti"."__delta_news_test_tools_kxyy5733gv"[]) FROM "olds" AS "r1" INTO "__delta_news_test_tools_kxyy5733gv";
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_kxyy5733gv") > 0 THEN INSERT INTO "qti"."__judge_rows_test_tools_sqwmidnbiu" AS "r2" ("__delta_news_test_tools_kxyy5733gv") VALUES ("__delta_news_test_tools_kxyy5733gv") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 24::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 24::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 24::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_tools_delete_y5taxzl7eb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_tools_insert_m2lqpldyfx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."tools", 1::smallint)::"qti"."__delta_news_test_tools_kxyy5733gv"), '{}'::"qti"."__delta_news_test_tools_kxyy5733gv"[]) FROM "news" AS "r1" INTO "__delta_news_test_tools_kxyy5733gv";
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_kxyy5733gv") > 0 THEN INSERT INTO "qti"."__judge_rows_test_tools_sqwmidnbiu" AS "r2" ("__delta_news_test_tools_kxyy5733gv") VALUES ("__delta_news_test_tools_kxyy5733gv") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 24::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 24::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 24::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_tools_insert_m2lqpldyfx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_tools_update_qcs56qnlwn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_test_tools_kxyy5733gv" "qti"."__delta_news_test_tools_kxyy5733gv"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."tools", 1::smallint)::"qti"."__delta_news_test_tools_kxyy5733gv"), '{}'::"qti"."__delta_news_test_tools_kxyy5733gv"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_test_tools_kxyy5733gv";
  SELECT "__delta_news_test_tools_kxyy5733gv" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."seq", "r3"."tools", (-1)::smallint)::"qti"."__delta_news_test_tools_kxyy5733gv"), '{}'::"qti"."__delta_news_test_tools_kxyy5733gv"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_test_tools_kxyy5733gv";
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_kxyy5733gv") > 0 THEN INSERT INTO "qti"."__judge_rows_test_tools_sqwmidnbiu" AS "r5" ("__delta_news_test_tools_kxyy5733gv") VALUES ("__delta_news_test_tools_kxyy5733gv") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 24::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 24::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 24::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_tools_update_qcs56qnlwn"() FROM PUBLIC;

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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 25::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 25::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 25::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r2" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 25::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 25::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 25::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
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
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_pfcbmlfi5x") > 0 THEN INSERT INTO "qti"."__judge_rows_typed_declaration_name_aefof262id" AS "r5" ("__delta_news_typed_declaration_name_pfcbmlfi5x") VALUES ("__delta_news_typed_declaration_name_pfcbmlfi5x") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 562949953421312::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_pfcbmlfi5x") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 25::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 25::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 25::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", "r1"."renames", "r1"."repairs", "r1"."seq", "r1"."source", (-1)::smallint)::"qti"."__delta_news_version_document_hwz6i4yhkx"), '{}'::"qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM "olds" AS "r1" INTO "__delta_news_version_document_hwz6i4yhkx";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN INSERT INTO "qti"."__judge_rows_version_document_z2azh5h5cb" AS "r2" ("__delta_news_version_document_hwz6i4yhkx") VALUES ("__delta_news_version_document_hwz6i4yhkx") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 26::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 26::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 26::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", "r1"."renames", "r1"."repairs", "r1"."seq", "r1"."source", 1::smallint)::"qti"."__delta_news_version_document_hwz6i4yhkx"), '{}'::"qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM "news" AS "r1" INTO "__delta_news_version_document_hwz6i4yhkx";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN INSERT INTO "qti"."__judge_rows_version_document_z2azh5h5cb" AS "r2" ("__delta_news_version_document_hwz6i4yhkx") VALUES ("__delta_news_version_document_hwz6i4yhkx") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 26::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 26::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 26::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_update_oab6zail22"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_version_document_hwz6i4yhkx" "qti"."__delta_news_version_document_hwz6i4yhkx"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", "r1"."renames", "r1"."repairs", "r1"."seq", "r1"."source", 1::smallint)::"qti"."__delta_news_version_document_hwz6i4yhkx"), '{}'::"qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."body_digest" = "r1"."body_digest" AND "r2"."digest" = "r1"."digest" AND "r2"."extractor" = "r1"."extractor" AND "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."seq" = "r1"."seq" AND "r2"."source" = "r1"."source") INTO "__delta_news_version_document_hwz6i4yhkx";
  SELECT "__delta_news_version_document_hwz6i4yhkx" || COALESCE("pg_catalog"."array_agg"(("r3"."body_digest", "r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."kind", "r3"."name", "r3"."number", "r3"."package", "r3"."path", "r3"."renames", "r3"."repairs", "r3"."seq", "r3"."source", (-1)::smallint)::"qti"."__delta_news_version_document_hwz6i4yhkx"), '{}'::"qti"."__delta_news_version_document_hwz6i4yhkx"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."body_digest" = "r3"."body_digest" AND "r4"."digest" = "r3"."digest" AND "r4"."extractor" = "r3"."extractor" AND "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."seq" = "r3"."seq" AND "r4"."source" = "r3"."source") INTO "__delta_news_version_document_hwz6i4yhkx";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_hwz6i4yhkx") > 0 THEN INSERT INTO "qti"."__judge_rows_version_document_z2azh5h5cb" AS "r5" ("__delta_news_version_document_hwz6i4yhkx") VALUES ("__delta_news_version_document_hwz6i4yhkx") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 26::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 26::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 26::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_update_oab6zail22"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_t52fcn72tn" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_t52fcn72tn"), '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM "olds" AS "r1" INTO "__delta_news_xml_slot_t52fcn72tn";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_t52fcn72tn") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_qf4kapyjgc" AS "r2" ("__delta_news_xml_slot_t52fcn72tn") VALUES ("__delta_news_xml_slot_t52fcn72tn") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 27::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 27::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 27::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_t52fcn72tn" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_t52fcn72tn"), '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM "news" AS "r1" INTO "__delta_news_xml_slot_t52fcn72tn";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_t52fcn72tn") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_qf4kapyjgc" AS "r2" ("__delta_news_xml_slot_t52fcn72tn") VALUES ("__delta_news_xml_slot_t52fcn72tn") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 27::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 27::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 27::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_xml_slot_t52fcn72tn" "qti"."__delta_news_xml_slot_t52fcn72tn"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_t52fcn72tn"), '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."fill" = "r1"."fill") INTO "__delta_news_xml_slot_t52fcn72tn";
  SELECT "__delta_news_xml_slot_t52fcn72tn" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_t52fcn72tn"), '{}'::"qti"."__delta_news_xml_slot_t52fcn72tn"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."fill" = "r3"."fill") INTO "__delta_news_xml_slot_t52fcn72tn";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_t52fcn72tn") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_qf4kapyjgc" AS "r5" ("__delta_news_xml_slot_t52fcn72tn") VALUES ("__delta_news_xml_slot_t52fcn72tn") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 27::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 27::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 27::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_media_delete_kykxsvv4ti"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_media_of433w2lnq"), '{}'::"qti"."__delta_news_xml_slot_media_of433w2lnq"[]) FROM "olds" AS "r1" INTO "__delta_news_xml_slot_media_of433w2lnq";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_of433w2lnq") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" AS "r2" ("__delta_news_xml_slot_media_of433w2lnq") VALUES ("__delta_news_xml_slot_media_of433w2lnq") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 28::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 28::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 28::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_media_delete_kykxsvv4ti"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_media_insert_tcneykjbar"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_media_of433w2lnq"), '{}'::"qti"."__delta_news_xml_slot_media_of433w2lnq"[]) FROM "news" AS "r1" INTO "__delta_news_xml_slot_media_of433w2lnq";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_of433w2lnq") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" AS "r2" ("__delta_news_xml_slot_media_of433w2lnq") VALUES ("__delta_news_xml_slot_media_of433w2lnq") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 28::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 28::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 28::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_media_insert_tcneykjbar"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_media_update_eo3wtmmv36"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_xml_slot_media_of433w2lnq" "qti"."__delta_news_xml_slot_media_of433w2lnq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_media_of433w2lnq"), '{}'::"qti"."__delta_news_xml_slot_media_of433w2lnq"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_xml_slot_media_of433w2lnq";
  SELECT "__delta_news_xml_slot_media_of433w2lnq" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_media_of433w2lnq"), '{}'::"qti"."__delta_news_xml_slot_media_of433w2lnq"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_xml_slot_media_of433w2lnq";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_of433w2lnq") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" AS "r5" ("__delta_news_xml_slot_media_of433w2lnq") VALUES ("__delta_news_xml_slot_media_of433w2lnq") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 28::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 28::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 28::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_media_update_eo3wtmmv36"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_reference_delete_jrfrdaw3wl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"), '{}'::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) FROM "olds" AS "r1" INTO "__delta_news_xml_slot_reference_hxyxjdvtre";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_hxyxjdvtre") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" AS "r2" ("__delta_news_xml_slot_reference_hxyxjdvtre") VALUES ("__delta_news_xml_slot_reference_hxyxjdvtre") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 29::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 29::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 29::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_reference_delete_jrfrdaw3wl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_reference_insert_6x3bnv6w5u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"), '{}'::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) FROM "news" AS "r1" INTO "__delta_news_xml_slot_reference_hxyxjdvtre";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_hxyxjdvtre") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" AS "r2" ("__delta_news_xml_slot_reference_hxyxjdvtre") VALUES ("__delta_news_xml_slot_reference_hxyxjdvtre") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 29::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 29::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 29::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_reference_insert_6x3bnv6w5u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_reference_update_ieoj2qx3ow"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_xml_slot_reference_hxyxjdvtre" "qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"), '{}'::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."name" = "r1"."name" AND "r2"."start" = "r1"."start") INTO "__delta_news_xml_slot_reference_hxyxjdvtre";
  SELECT "__delta_news_xml_slot_reference_hxyxjdvtre" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"), '{}'::"qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."name" = "r3"."name" AND "r4"."start" = "r3"."start") INTO "__delta_news_xml_slot_reference_hxyxjdvtre";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_hxyxjdvtre") > 0 THEN INSERT INTO "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" AS "r5" ("__delta_news_xml_slot_reference_hxyxjdvtre") VALUES ("__delta_news_xml_slot_reference_hxyxjdvtre") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 29::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 29::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "qti"."__judge_log_orezvpu7kn" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 29::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "qti"."__judge_log_orezvpu7kn" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_reference_update_ieoj2qx3ow"() FROM PUBLIC;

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti"."custom_operator_call"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_custom_operator_call_delete_rny4cuc2gi"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti"."custom_operator_call"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_custom_operator_call_insert_mlk57ebl47"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti"."custom_operator_call"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_custom_operator_call_update_dugndxsze7"();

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
  AFTER DELETE ON "qti_traits"."__stored_o6yobz577k"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti_traits"."__stored_o6yobz577k"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti_traits"."__stored_o6yobz577k"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "qti_traits"."__stored_4nlw2ykxps"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "qti_traits"."__stored_4nlw2ykxps"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "qti_traits"."__stored_4nlw2ykxps"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback"."__stored_2t5q6mixyv"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback"."__stored_2t5q6mixyv"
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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."content_json"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_content_json_delete_vmo6mamiby"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."content_json"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_content_json_insert_77woynowrx"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."content_json"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_content_json_update_h654ohwgro"();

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
  AFTER DELETE ON "timeback_stored"."document_metadata"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_metadata_delete_pzp4e3sut7"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."document_metadata"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_metadata_insert_jnh4u6gu7s"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."document_metadata"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_metadata_update_kdfoqtsjyc"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."document_owner"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_owner_delete_rxrirnddx6"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."document_owner"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_owner_insert_vkea3dcdhj"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."document_owner"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_owner_update_ca5mwqlcrm"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."document_version"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"('"qti"."__held_document_version_delete_3rmhfckdhg"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."document_version"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"('"qti"."__held_document_version_insert_j3wawt5hb3"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."document_version"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"('"qti"."__held_document_version_update_evbtwje6d7"');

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
  AFTER DELETE ON "timeback_stored"."json_slot_media"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_media_delete_yu5l32yhrj"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."json_slot_media"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_media_insert_7ii5kkvksh"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."json_slot_media"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_media_update_5v2636romz"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."json_slot_media"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_json_slot_media_dec75x22gq"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."json_slot_reference"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_reference_delete_kctewxz7kq"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."json_slot_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_reference_insert_v6szkfyydw"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."json_slot_reference"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_json_slot_reference_update_mrgm3be3yj"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."json_slot_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_json_slot_reference_pf73ojo3kj"();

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
  AFTER DELETE ON "timeback_stored"."reference_target"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_reference_target_delete_k3h55if3gq"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."reference_target"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_reference_target_insert_vm7dpl6j2p"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."reference_target"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_reference_target_update_hs2s5i3rl3"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."test_tools"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_test_tools_delete_y5taxzl7eb"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."test_tools"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_test_tools_insert_m2lqpldyfx"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."test_tools"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_test_tools_update_qcs56qnlwn"();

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."xml_slot_media"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_media_delete_kykxsvv4ti"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."xml_slot_media"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_media_insert_tcneykjbar"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."xml_slot_media"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_media_update_eo3wtmmv36"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."xml_slot_media"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_xml_slot_media_kyoxyiproj"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "timeback_stored"."xml_slot_reference"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_reference_delete_jrfrdaw3wl"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "timeback_stored"."xml_slot_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_reference_insert_6x3bnv6w5u"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "timeback_stored"."xml_slot_reference"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__capture_xml_slot_reference_update_ieoj2qx3ow"();

CREATE TRIGGER "__sealed"
  AFTER INSERT ON "timeback_stored"."xml_slot_reference"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__sealed_xml_slot_reference_3yk5rozsvi"();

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
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."octets", OLD."place", OLD."slots", OLD."to", OLD."body_digest", OLD."target"), (NEW."after", NEW."encoding", NEW."from", NEW."octets", NEW."place", NEW."slots", NEW."to", NEW."body_digest", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodySlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."forward", OLD."fresh", OLD."number", OLD."old", OLD."response", OLD."set"), (NEW."identifier", NEW."kind", NEW."forward", NEW."fresh", NEW."number", NEW."old", NEW."response", NEW."set")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ChoiceRename) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."slots", OLD."text", OLD."xml", OLD."xml_place", OLD."xml_slots"), (NEW."extractor", NEW."slots", NEW."text", NEW."xml", NEW."xml_place", NEW."xml_slots")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ContentJson) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."at", OLD."created_at", OLD."floor", OLD."has_metadata", OLD."has_owner", OLD."has_tools", OLD."metadata_seq", OLD."owner_seq", OLD."revision", OLD."seq", OLD."source", OLD."standing", OLD."tools_seq", OLD."updated_at", OLD."version"), (NEW."identifier", NEW."kind", NEW."at", NEW."created_at", NEW."floor", NEW."has_metadata", NEW."has_owner", NEW."has_tools", NEW."metadata_seq", NEW."owner_seq", NEW."revision", NEW."seq", NEW."source", NEW."standing", NEW."tools_seq", NEW."updated_at", NEW."version")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentChange) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentKey) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."name"), (NEW."identifier", NEW."kind", NEW."name")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentKey) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentMetadata) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."seq", OLD."strings", OLD."value"), (NEW."identifier", NEW."kind", NEW."seq", NEW."strings", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentMetadata) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."content", OLD."number", OLD."seq"), (NEW."identifier", NEW."kind", NEW."content", NEW."number", NEW."seq")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentVersion) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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

CREATE OR REPLACE FUNCTION "qti"."__immutable_json_slot_njieucbcuj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."octets", OLD."place", OLD."slots", OLD."to", OLD."extractor", OLD."fill", OLD."xml"), (NEW."after", NEW."encoding", NEW."from", NEW."octets", NEW."place", NEW."slots", NEW."to", NEW."extractor", NEW."fill", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_json_slot_njieucbcuj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_json_slot_media_25267knbwk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotMedia) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."place", OLD."target", OLD."xml"), (NEW."extractor", NEW."fill", NEW."place", NEW."target", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotMedia) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_json_slot_media_25267knbwk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_json_slot_reference_b3lzhb4stl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."name", OLD."place", OLD."start", OLD."xml"), (NEW."extractor", NEW."fill", NEW."name", NEW."place", NEW."start", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_json_slot_reference_b3lzhb4stl"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_metadata_string_pavakedi6a"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MetadataString) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."depth", OLD."path", OLD."seq", OLD."value", OLD."value_digest"), (NEW."identifier", NEW."kind", NEW."depth", NEW."path", NEW."seq", NEW."value", NEW."value_digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MetadataString) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_metadata_string_pavakedi6a"() FROM PUBLIC;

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
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."name", OLD."package", OLD."path", OLD."ref_kind", OLD."scope", OLD."served", OLD."start"), (NEW."identifier", NEW."kind", NEW."name", NEW."package", NEW."path", NEW."ref_kind", NEW."scope", NEW."served", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ReferenceTarget) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_revision_floor_xq5m5jrjyn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RevisionFloor) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."floor", OLD."source"), (NEW."floor", NEW."source")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RevisionFloor) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_revision_floor_xq5m5jrjyn"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_source_bytes_5lc7iapfd7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SourceBytes) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."bytes", OLD."digest"), (NEW."bytes", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SourceBytes) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_source_bytes_5lc7iapfd7"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_tool_h5o43by6gu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTool) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."enabled", OLD."seq", OLD."tool"), (NEW."identifier", NEW."kind", NEW."enabled", NEW."seq", NEW."tool")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTool) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_tool_h5o43by6gu"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_tools_6jb7kchyeq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTools) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."seq", OLD."tools"), (NEW."identifier", NEW."kind", NEW."seq", NEW."tools")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTools) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_tools_6jb7kchyeq"() FROM PUBLIC;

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

CREATE OR REPLACE FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionDocument) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."body_digest", OLD."digest", OLD."extractor", OLD."name", OLD."number", OLD."package", OLD."path", OLD."renames", OLD."repairs", OLD."seq", OLD."source"), (NEW."identifier", NEW."kind", NEW."body_digest", NEW."digest", NEW."extractor", NEW."name", NEW."number", NEW."package", NEW."path", NEW."renames", NEW."repairs", NEW."seq", NEW."source")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionDocument) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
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

CREATE OR REPLACE FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."octets", OLD."place", OLD."slots", OLD."to", OLD."extractor", OLD."fill", OLD."xml"), (NEW."after", NEW."encoding", NEW."from", NEW."octets", NEW."place", NEW."slots", NEW."to", NEW."extractor", NEW."fill", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_xml_slot_media_2erin6dvsb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotMedia) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."place", OLD."target", OLD."xml"), (NEW."extractor", NEW."fill", NEW."place", NEW."target", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotMedia) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_xml_slot_media_2erin6dvsb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_xml_slot_reference_zhhjb7o4bo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."name", OLD."place", OLD."start", OLD."xml"), (NEW."extractor", NEW."fill", NEW."name", NEW."place", NEW."start", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_xml_slot_reference_zhhjb7o4bo"() FROM PUBLIC;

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
  BEFORE UPDATE OR DELETE ON "qti"."test_identifier"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."test_identifier"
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
  BEFORE TRUNCATE ON "qti_traits"."__stored_o6yobz577k"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti_traits"."__stored_4nlw2ykxps"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_b4t5hllert"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_qntnajf34x"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_2t5q6mixyv"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback"."__stored_2vqq5vrebc"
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
  BEFORE UPDATE OR DELETE ON "timeback_stored"."json_slot_media"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_json_slot_media_25267knbwk"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."json_slot_media"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."json_slot_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_json_slot_reference_b3lzhb4stl"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."json_slot_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."metadata_string"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_metadata_string_pavakedi6a"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."metadata_string"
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
  BEFORE UPDATE OR DELETE ON "timeback_stored"."revision_floor"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_revision_floor_xq5m5jrjyn"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."revision_floor"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."source_bytes"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_source_bytes_5lc7iapfd7"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."source_bytes"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."test_tool"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_tool_h5o43by6gu"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."test_tool"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."test_tools"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_tools_6jb7kchyeq"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."test_tools"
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
  BEFORE UPDATE OR DELETE ON "timeback_stored"."xml_slot"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."xml_slot"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."xml_slot_media"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_xml_slot_media_2erin6dvsb"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."xml_slot_media"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."xml_slot_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_xml_slot_reference_zhhjb7o4bo"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."xml_slot_reference"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

-- The full violation query of law __item_ref_trait_item_in_item_trait_yhhgyu2655.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c19", "r1"."c20", "r1"."c21" FROM (SELECT DISTINCT "r2"."item_package", "r2"."document", "r2"."trait" FROM "qti_traits"."__stored_4nlw2ykxps" AS "r2" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_o6yobz577k" AS "r4" WHERE "r4"."package" = "r2"."item_package" AND "r4"."path" = "r2"."document" AND "r4"."trait" = "r2"."trait" OFFSET 0) AS "r3"("c16"))) AS "r1"("c19", "c20", "c21")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_trait_item_in_item_trait_yhhgyu2655 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_trait_item_in_item_trait_yhhgyu2655'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __document_key_in_current_change_2hs6vg2cto.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."kind", "r5"."identifier" FROM "timeback_stored"."document_key" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r7"."kind" FROM "timeback"."__stored_2t5q6mixyv" AS "r7" WHERE "r7"."kind" = "r5"."kind" AND "r7"."identifier" = "r5"."identifier" OFFSET 0) AS "r6"("c24"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_key_in_current_change_2hs6vg2cto is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_key_in_current_change_2hs6vg2cto'::"pg_catalog"."text"; END IF;
END
$$;

COMMENT ON FUNCTION "qti"."__clocked_document_change_yzplt2yldz"() IS 'clock guard of DocumentChange';

COMMENT ON FUNCTION "qti"."__clock_moved_document_change_333daypqlq"() IS 'clock move guard of DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_m4cryinc2c"("qti"."__delta_news_document_reference_yss2pxebe5"[]) IS 'the rule judge''s block of rule BundledExternalReference(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to DocumentReference';

COMMENT ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_c65vmb4gxq"("qti"."__delta_news_package_bundle_iymkkn5qgb"[]) IS 'the rule judge''s block of rule BundledExternalReference(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to PackageBundle';

COMMENT ON FUNCTION "qti"."__judge_choice_rename_in_version_document_m47kk5grf4"("qti"."__delta_news_choice_rename_zov5gjf4ig"[]) IS 'the rule judge''s block of rule ChoiceRename(kind, identifier, number) in VersionDocument(kind, identifier, number) where Logic.eq(kind, "item") over the rows a write adds to ChoiceRename';

COMMENT ON FUNCTION "qti"."__judge_content_json_in_json_slot_5jlsvjt6ay"("qti"."__delta_news_content_json_csdtyzwd7r"[]) IS 'the rule judge''s block of rule ContentJson(xml, extractor, xmlPlace) in JsonSlot(xml, extractor, place) where Logic.eq(fill, "xml") over the rows a write adds to ContentJson';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_yxexlmtwjk"("qti"."__delta_news_declaration_name_invtnjqemm"[]) IS 'the rule judge''s block of rule DeclarationName(package, path, start) where Logic.ne(cardinality, "record") in TypedDeclarationName(package, path, start) over the rows a write adds to DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_item_mode_36lbudlrkp"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "item") in ItemMode(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_test_root_3l7mp2zo3r"("qti"."__delta_news_document_42lob7emwg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "test") in TestRoot(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_change_has_metadata_metadata_seq_ecqz2ui5ka"("qti"."__delta_news_document_change_guvgj65sng"[]) IS 'the rule judge''s block of rule DocumentChange(kind, identifier, seq) where hasMetadata and Logic.eq(metadataSeq, seq) in DocumentMetadata(kind, identifier, seq) over the rows a write adds to DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_document_change_has_owner_owner_seq_seq_in_c3uarjlo44"("qti"."__delta_news_document_change_guvgj65sng"[]) IS 'the rule judge''s block of rule DocumentChange(kind, identifier, seq) where hasOwner and Logic.eq(ownerSeq, seq) in DocumentOwner(kind, identifier, seq) over the rows a write adds to DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_document_change_has_tools_seq_tools_seq_in_nozkj5ct72"("qti"."__delta_news_document_change_guvgj65sng"[]) IS 'the rule judge''s block of rule DocumentChange(kind, identifier, seq) where hasTools and Logic.eq(seq, toolsSeq) in TestTools(kind, identifier, seq) over the rows a write adds to DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_document_key_in_current_change_lyrjgdg6bv"("qti"."__delta_olds_current_change_kt4ev7xzw3"[], "qti"."__delta_news_document_key_a5kisvjlci"[]) IS 'the rule judge''s block of rule DocumentKey(kind, identifier) in CurrentChange(kind, identifier) over its units';

COMMENT ON FUNCTION "qti"."__judge_document_metadata_in_document_change_hry5qe2zvj"("qti"."__delta_news_document_metadata_vbhef7z33i"[]) IS 'the rule judge''s block of rule DocumentMetadata(kind, identifier, seq) in DocumentChange(kind, identifier, seq) where hasMetadata and Logic.eq(metadataSeq, seq) over the rows a write adds to DocumentMetadata';

COMMENT ON FUNCTION "qti"."__judge_document_owner_in_document_change_qqb6hftpc2"("qti"."__delta_news_document_owner_5yumfehemg"[]) IS 'the rule judge''s block of rule DocumentOwner(kind, identifier, seq) in DocumentChange(kind, identifier, seq) where hasOwner and Logic.eq(ownerSeq, seq) over the rows a write adds to DocumentOwner';

COMMENT ON FUNCTION "qti"."__judge_document_version_content_in_version_bvlqmdz2yn"("qti"."__delta_news_document_version_mofiatodhy"[]) IS 'the rule judge''s block of rule DocumentVersion(kind, identifier, number, seq) where Logic.eq(content, "kept") in VersionDocument(kind, identifier, number, seq) over the rows a write adds to DocumentVersion';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_wmfpln2q45"("qti"."__delta_news_item_trait_56g4xjo4b4"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_ke75xqo5cs"("qti"."__delta_news_test_member_eiedodkalk"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to TestMember';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_kssey6emor"("qti"."__delta_news_item_ref_trait_item_wrht6dvezr"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write adds to ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_57adpyaakj"("qti"."__delta_olds_item_trait_2i3rkyitnn"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write removes from ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_media_klcdkgp4ll"("qti"."__delta_news_json_slot_b3v7imsixd"[]) IS 'the rule judge''s block of rule JsonSlot(xml, extractor, place) where Logic.eq(fill, "media") in JsonSlotMedia(xml, extractor, place) over the rows a write adds to JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_reference_jemdodqfiv"("qti"."__delta_news_json_slot_b3v7imsixd"[]) IS 'the rule judge''s block of rule JsonSlot(xml, extractor, place) where Logic.eq(fill, "reference") in JsonSlotReference(xml, extractor, place) over the rows a write adds to JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_json_slot_fill_in_content_json_qwzsrazwdo"("qti"."__delta_news_json_slot_b3v7imsixd"[]) IS 'the rule judge''s block of rule JsonSlot(xml, extractor, place) where Logic.eq(fill, "xml") in ContentJson(xml, extractor, xmlPlace) over the rows a write adds to JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_2faqyufnd6"("qti"."__delta_news_custom_operator_call_zvlfa5xbfk"[]) IS 'the rule judge''s block of rule OutsideGradedSource(source) in SourceBytes(digest) over the rows a write adds to CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_dhygjwylzs"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) IS 'the rule judge''s block of rule OutsideGradedSource(source) in SourceBytes(digest) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_test_tools_in_document_change_hwp6vogw75"("qti"."__delta_news_test_tools_kxyy5733gv"[]) IS 'the rule judge''s block of rule TestTools(kind, identifier, seq) in DocumentChange(kind, identifier, seq) where hasTools and Logic.eq(seq, toolsSeq) over the rows a write adds to TestTools';

COMMENT ON FUNCTION "qti"."__judge_version_document_in_document_version_vvb2idw6g4"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) IS 'the rule judge''s block of rule VersionDocument(kind, identifier, number, seq) in DocumentVersion(kind, identifier, number, seq) where Logic.eq(content, "kept") over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_ltzzagpi73"("qti"."__delta_news_body_slot_qljup54ybs"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to BodySlot';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_sklbp6vwvk"("qti"."__delta_news_json_slot_media_vfxhc3wwp3"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to JsonSlotMedia';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_6puttrvlh3"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_fri4ljtchm"("qti"."__delta_news_xml_slot_media_of433w2lnq"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to XmlSlotMedia';

COMMENT ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_c2rs2ooaws"("qti"."__delta_news_json_slot_reference_4enpsjdjzs"[]) IS 'the rule judge''s block of rule VersionReferenceSlot(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to JsonSlotReference';

COMMENT ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_wrtelpmti3"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) IS 'the rule judge''s block of rule VersionReferenceSlot(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_5akmnknyb3"("qti"."__delta_news_xml_slot_reference_hxyxjdvtre"[]) IS 'the rule judge''s block of rule VersionReferenceSlot(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to XmlSlotReference';

COMMENT ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_yri5tvdvty"("qti"."__delta_news_reference_target_tslpsk3og5"[]) IS 'the rule judge''s block of rule VersionTarget(xml, extractor, start, name) in XmlSlotReference(xml, extractor, start, name) over the rows a write adds to ReferenceTarget';

COMMENT ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_a5rtdahwbs"("qti"."__delta_news_version_document_hwz6i4yhkx"[]) IS 'the rule judge''s block of rule VersionTarget(xml, extractor, start, name) in XmlSlotReference(xml, extractor, start, name) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_media_6q7doieiwf"("qti"."__delta_news_xml_slot_t52fcn72tn"[]) IS 'the rule judge''s block of rule XmlSlot(xml, extractor, place) where Logic.eq(fill, "media") in XmlSlotMedia(xml, extractor, place) over the rows a write adds to XmlSlot';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_reference_cdmaequldr"("qti"."__delta_news_xml_slot_t52fcn72tn"[]) IS 'the rule judge''s block of rule XmlSlot(xml, extractor, place) where Logic.eq(fill, "reference") in XmlSlotReference(xml, extractor, place) over the rows a write adds to XmlSlot';

COMMENT ON FUNCTION "qti"."__judge_document_cvgutbhpxd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of Document and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_document_change_hvvcng2vv6"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DocumentChange and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_document_version_uwa42htxlv"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DocumentVersion and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_xswmhjrjv6"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_4bkwswybyt"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_body_slot_xzxv2j47ao"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of BodySlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_body_slot_dqq7dbklep"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of BodySlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_sso37c6xib"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of __canonical_232fa50baa3182ee the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_choice_rename_iqnrfd6hcs"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ChoiceRename the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_choice_rename_nmqorfodw5"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ChoiceRename and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_content_json_xuv7gfva3i"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ContentJson the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_content_json_jqxijqoy6i"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ContentJson and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_current_change_7vnikqfbxj"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of CurrentChange the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_custom_operator_call_324tvegfhg"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of CustomOperatorCall the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_custom_operator_call_zojh2dqcoq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of CustomOperatorCall and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_declaration_name_5cr6j3tfqu"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_eufo6vj5bg"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DeclarationName and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_txtjvfh62m"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Document the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_document_change_zzjrc6knib"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentChange the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_document_key_4a4bq4wxy7"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentKey the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_current_change_zhpkr6uqch"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of CurrentChange and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_metadata_afwzgpmibd"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentMetadata the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_metadata_xvqazdtwup"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DocumentMetadata and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_owner_ffkwo3ggnx"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentOwner the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_owner_4j4zn6cajn"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DocumentOwner and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_reference_issxnu3sb5"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentReference the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_reference_bkrnjjnmy3"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of DocumentReference and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_version_j2knkqh5do"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of DocumentVersion the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_interaction_chps3xmb72"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Interaction the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_mode_thi7j74a55"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemMode the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_v3rllobyj7"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemRefTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_item_7ztg7m2a75"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemRefTraitItem the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_3loengf5we"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ItemRefTraitItem and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_item_trait_h3o2xjqh5g"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ItemTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_json_slot_jphrxoiqo2"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of JsonSlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_json_slot_s5qv7cc5q4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of JsonSlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_json_slot_media_vb4q5e7ezl"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of JsonSlotMedia the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_json_slot_media_lyjhlg3wje"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of JsonSlotMedia and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_json_slot_reference_hkcdu2tlem"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of JsonSlotReference the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_json_slot_reference_njdaugyg4c"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of JsonSlotReference and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_package_bundle_uskcdmwrzz"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of PackageBundle the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_package_bundle_szypknmcss"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of PackageBundle and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_reference_target_tjuiekrbp7"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of ReferenceTarget the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_reference_target_5drv67poam"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of ReferenceTarget and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_test_member_rktxtopbsh"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TestMember the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_test_member_dannsxufud"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of TestMember and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_test_tools_7qefln5put"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TestTools the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_test_tools_24jeu3yqm7"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of TestTools and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_typed_declaration_name_hnquthpkzr"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TypedDeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_version_document_fuztht5fkz"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of VersionDocument the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_version_document_egxourdlyr"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of VersionDocument and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_xml_slot_6vhjph7fu6"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of XmlSlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_argnnhg7gi"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of XmlSlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_xml_slot_media_wgnqzzkbmj"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of XmlSlotMedia the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_media_cqucx2cxmq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of XmlSlotMedia and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_xml_slot_reference_vpsmodx7eh"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of XmlSlotReference the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_reference_dv3zfrl4li"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of XmlSlotReference and the relations its rules join it to';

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

COMMENT ON FUNCTION "qti"."__sealed_body_content_nvbak4usje"() IS 'seal guard of BodyContent under unit TimebackBody';

COMMENT ON FUNCTION "qti"."__sealed_body_slot_jcdpeyvxea"() IS 'seal guard of BodySlot under unit TimebackBody';

COMMENT ON FUNCTION "qti"."__sealed_content_json_qwyudsby6z"() IS 'seal guard of ContentJson under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_json_slot_x7p2oipmo2"() IS 'seal guard of JsonSlot under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_json_slot_media_dec75x22gq"() IS 'seal guard of JsonSlotMedia under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_json_slot_reference_pf73ojo3kj"() IS 'seal guard of JsonSlotReference under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_xml_slot_rv6qo5y26r"() IS 'seal guard of XmlSlot under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_xml_slot_media_kyoxyiproj"() IS 'seal guard of XmlSlotMedia under unit TimebackText';

COMMENT ON FUNCTION "qti"."__sealed_xml_slot_reference_3yk5rozsvi"() IS 'seal guard of XmlSlotReference under unit TimebackText';

COMMENT ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_hg5m7atmm3"("qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) IS 'the rule judge''s upkeep of stored relation __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__judge_typed_declaration_name_y3iipjxnp2"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of TypedDeclarationName and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_change_step_bctuuqen2o"("qti"."__delta_news_document_change_guvgj65sng"[]) IS 'the rule judge''s upkeep of stored relation ChangeStep: the facts a write gains';

COMMENT ON FUNCTION "qti"."__upkeep_current_change_p42e7szhqt"("qti"."__delta_news_document_change_guvgj65sng"[]) IS 'the rule judge''s upkeep of stored relation CurrentChange: the facts a write gains';

COMMENT ON FUNCTION "qti"."__upkeep_current_change_rjlgjo7bxr"("qti"."__delta_news_document_change_guvgj65sng"[]) IS 'the rule judge''s upkeep of stored relation CurrentChange: the facts a write withdraws';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_kpeajrtogl"("qti"."__delta_news_item_ref_trait_6tkjuswqfh"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_rfjfd7qr52"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of ItemRefTrait and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_yct2vjr527"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_ngzmr2szma"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_42lob7emwg"[], "qti"."__delta_news_interaction_bp63u7ovwb"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_item_mode_r3z7qfiml6"[], "qti"."__delta_news_typed_declaration_name_pfcbmlfi5x"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_tvkhnj5zw4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_232fa50baa3182ee and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_version_added_7fq5xo2jll"("qti"."__delta_news_document_version_mofiatodhy"[]) IS 'the rule judge''s upkeep of stored relation VersionAdded: the facts a write gains';

COMMENT ON FUNCTION "qti"."__upkeep_version_after_snk7652fk2"("qti"."__delta_news_document_change_guvgj65sng"[], "qti"."__delta_news_document_version_mofiatodhy"[]) IS 'the rule judge''s upkeep of stored relation VersionAfter: the facts a write gains';

COMMENT ON FUNCTION "qti"."__judge_document_change_o2a4zzbsib"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of DocumentChange and the relations they read beside it';

COMMENT ON TABLE "qti"."__judge_rows_body_slot_qpd22ahvs6" IS 'the rule judge''s rows of BodySlot';

COMMENT ON FUNCTION "qti"."__judge_clear_body_slot_memd5p5ghi"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of BodySlot';

COMMENT ON TABLE "qti"."__judge_rows_canonical_232_fa_50_baa_3182_ee_kqjp7banzg" IS 'the rule judge''s rows of __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__judge_clear_canonical_232_fa_50_baa_3182_ee_xyeamoe5rp"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of __canonical_232fa50baa3182ee';

COMMENT ON TABLE "qti"."__judge_rows_choice_rename_y7d36zjgy7" IS 'the rule judge''s rows of ChoiceRename';

COMMENT ON FUNCTION "qti"."__judge_clear_choice_rename_exfo23jgqu"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ChoiceRename';

COMMENT ON TABLE "qti"."__judge_rows_content_json_3noo5m7cnp" IS 'the rule judge''s rows of ContentJson';

COMMENT ON FUNCTION "qti"."__judge_clear_content_json_bnzp7v7zc6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ContentJson';

COMMENT ON TABLE "qti"."__judge_rows_current_change_7qaspsfyv5" IS 'the rule judge''s rows of CurrentChange';

COMMENT ON FUNCTION "qti"."__judge_clear_current_change_t7e3gmftu3"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of CurrentChange';

COMMENT ON TABLE "qti"."__judge_rows_custom_operator_call_epirxnczfu" IS 'the rule judge''s rows of CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__judge_clear_custom_operator_call_fvaphypx6x"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of CustomOperatorCall';

COMMENT ON TABLE "qti"."__judge_rows_declaration_name_c56ujg6uqi" IS 'the rule judge''s rows of DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_clear_declaration_name_k432xhdjwt"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DeclarationName';

COMMENT ON TABLE "qti"."__judge_rows_document_p6wsj75vmt" IS 'the rule judge''s rows of Document';

COMMENT ON FUNCTION "qti"."__judge_clear_document_fzdl4qvaw6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Document';

COMMENT ON TABLE "qti"."__judge_rows_document_change_36uvzaf6i6" IS 'the rule judge''s rows of DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_clear_document_change_ezevj6nze4"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentChange';

COMMENT ON TABLE "qti"."__judge_rows_document_key_lrdodl5izv" IS 'the rule judge''s rows of DocumentKey';

COMMENT ON FUNCTION "qti"."__judge_clear_document_key_nthy4ergzc"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentKey';

COMMENT ON TABLE "qti"."__judge_rows_document_metadata_k7sh43i5xc" IS 'the rule judge''s rows of DocumentMetadata';

COMMENT ON FUNCTION "qti"."__judge_clear_document_metadata_nzhbq7jme5"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentMetadata';

COMMENT ON TABLE "qti"."__judge_rows_document_owner_mibofxjm4i" IS 'the rule judge''s rows of DocumentOwner';

COMMENT ON FUNCTION "qti"."__judge_clear_document_owner_xbreebz6up"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentOwner';

COMMENT ON TABLE "qti"."__judge_rows_document_reference_ytgl6ckjra" IS 'the rule judge''s rows of DocumentReference';

COMMENT ON FUNCTION "qti"."__judge_clear_document_reference_zzh7acqcoj"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentReference';

COMMENT ON TABLE "qti"."__judge_rows_document_version_ewbmtathdx" IS 'the rule judge''s rows of DocumentVersion';

COMMENT ON FUNCTION "qti"."__judge_clear_document_version_zx5pz5koyc"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of DocumentVersion';

COMMENT ON TABLE "qti"."__judge_rows_interaction_pmyrulettb" IS 'the rule judge''s rows of Interaction';

COMMENT ON FUNCTION "qti"."__judge_clear_interaction_c3dwaazpsr"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Interaction';

COMMENT ON TABLE "qti"."__judge_rows_item_mode_xnnohdfbf4" IS 'the rule judge''s rows of ItemMode';

COMMENT ON FUNCTION "qti"."__judge_clear_item_mode_vt4yxs3whh"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemMode';

COMMENT ON TABLE "qti"."__judge_rows_item_ref_trait_mlo6ikdupq" IS 'the rule judge''s rows of ItemRefTrait';

COMMENT ON FUNCTION "qti"."__judge_clear_item_ref_trait_2xenlqluoy"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemRefTrait';

COMMENT ON TABLE "qti"."__judge_rows_item_ref_trait_item_5acxddommq" IS 'the rule judge''s rows of ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_clear_item_ref_trait_item_rsghtnktt6"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemRefTraitItem';

COMMENT ON TABLE "qti"."__judge_rows_item_trait_dtzuscqrik" IS 'the rule judge''s rows of ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_clear_item_trait_i5qjvvmahx"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ItemTrait';

COMMENT ON TABLE "qti"."__judge_rows_json_slot_ezerkiaezt" IS 'the rule judge''s rows of JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_clear_json_slot_mrcxufeych"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of JsonSlot';

COMMENT ON TABLE "qti"."__judge_rows_json_slot_media_ua2izhoapb" IS 'the rule judge''s rows of JsonSlotMedia';

COMMENT ON FUNCTION "qti"."__judge_clear_json_slot_media_6pjd233a3t"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of JsonSlotMedia';

COMMENT ON TABLE "qti"."__judge_rows_json_slot_reference_c263n4oy7u" IS 'the rule judge''s rows of JsonSlotReference';

COMMENT ON FUNCTION "qti"."__judge_clear_json_slot_reference_tz2wk3phlh"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of JsonSlotReference';

COMMENT ON TABLE "qti"."__judge_rows_package_bundle_3luao35amd" IS 'the rule judge''s rows of PackageBundle';

COMMENT ON FUNCTION "qti"."__judge_clear_package_bundle_5syq4nnaha"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of PackageBundle';

COMMENT ON TABLE "qti"."__judge_rows_reference_target_f4xk45vier" IS 'the rule judge''s rows of ReferenceTarget';

COMMENT ON FUNCTION "qti"."__judge_clear_reference_target_cvhkgbkwzm"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of ReferenceTarget';

COMMENT ON TABLE "qti"."__judge_rows_test_member_jhr7dvjueu" IS 'the rule judge''s rows of TestMember';

COMMENT ON FUNCTION "qti"."__judge_clear_test_member_jh6ipb2r5u"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TestMember';

COMMENT ON TABLE "qti"."__judge_rows_test_tools_sqwmidnbiu" IS 'the rule judge''s rows of TestTools';

COMMENT ON FUNCTION "qti"."__judge_clear_test_tools_6wnbirhg47"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TestTools';

COMMENT ON TABLE "qti"."__judge_rows_typed_declaration_name_aefof262id" IS 'the rule judge''s rows of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__judge_clear_typed_declaration_name_xmtrz6shsh"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TypedDeclarationName';

COMMENT ON TABLE "qti"."__judge_rows_version_document_z2azh5h5cb" IS 'the rule judge''s rows of VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_clear_version_document_qmopggjxoj"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of VersionDocument';

COMMENT ON TABLE "qti"."__judge_rows_xml_slot_qf4kapyjgc" IS 'the rule judge''s rows of XmlSlot';

COMMENT ON FUNCTION "qti"."__judge_clear_xml_slot_62frhhttaj"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of XmlSlot';

COMMENT ON TABLE "qti"."__judge_rows_xml_slot_media_mt7xfvtuht" IS 'the rule judge''s rows of XmlSlotMedia';

COMMENT ON FUNCTION "qti"."__judge_clear_xml_slot_media_mntz2p6jns"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of XmlSlotMedia';

COMMENT ON TABLE "qti"."__judge_rows_xml_slot_reference_56u2ecrukq" IS 'the rule judge''s rows of XmlSlotReference';

COMMENT ON FUNCTION "qti"."__judge_clear_xml_slot_reference_cf6fiogdpp"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of XmlSlotReference';

COMMENT ON TABLE "qti"."__judge_log_orezvpu7kn" IS 'the rule judge''s log of schema Qti';

COMMENT ON CONSTRAINT "__judge_slot_mqjvtng7kf" ON "qti"."__judge_log_orezvpu7kn" IS 'the slot of the rule judge''s log of schema Qti';

COMMENT ON FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() IS 'held rule capture of each delete of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() IS 'held rule capture of each insert of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() IS 'held rule capture of each update of DeclarationName';

COMMENT ON FUNCTION "qti"."__held_document_delete_42epri2ji6"() IS 'held rule capture of each delete of Document';

COMMENT ON FUNCTION "qti"."__held_document_insert_gqnztm3t66"() IS 'held rule capture of each insert of Document';

COMMENT ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() IS 'held rule capture of each update of Document';

COMMENT ON FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() IS 'held rule capture of each delete of DocumentChange';

COMMENT ON FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() IS 'held rule capture of each insert of DocumentChange';

COMMENT ON FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() IS 'held rule capture of each update of DocumentChange';

COMMENT ON FUNCTION "qti"."__held_document_version_delete_3rmhfckdhg"() IS 'held rule capture of each delete of DocumentVersion';

COMMENT ON FUNCTION "qti"."__held_document_version_insert_j3wawt5hb3"() IS 'held rule capture of each insert of DocumentVersion';

COMMENT ON FUNCTION "qti"."__held_document_version_update_evbtwje6d7"() IS 'held rule capture of each update of DocumentVersion';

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

COMMENT ON FUNCTION "qti"."__capture_content_json_delete_vmo6mamiby"() IS 'rule capture of each delete of ContentJson';

COMMENT ON FUNCTION "qti"."__capture_content_json_insert_77woynowrx"() IS 'rule capture of each insert of ContentJson';

COMMENT ON FUNCTION "qti"."__capture_content_json_update_h654ohwgro"() IS 'rule capture of each update of ContentJson';

COMMENT ON FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() IS 'rule capture of each delete of CurrentChange';

COMMENT ON FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() IS 'rule capture of each update of CurrentChange';

COMMENT ON FUNCTION "qti"."__capture_custom_operator_call_delete_rny4cuc2gi"() IS 'rule capture of each delete of CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__capture_custom_operator_call_insert_mlk57ebl47"() IS 'rule capture of each insert of CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__capture_custom_operator_call_update_dugndxsze7"() IS 'rule capture of each update of CustomOperatorCall';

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

COMMENT ON FUNCTION "qti"."__capture_document_metadata_delete_pzp4e3sut7"() IS 'rule capture of each delete of DocumentMetadata';

COMMENT ON FUNCTION "qti"."__capture_document_metadata_insert_jnh4u6gu7s"() IS 'rule capture of each insert of DocumentMetadata';

COMMENT ON FUNCTION "qti"."__capture_document_metadata_update_kdfoqtsjyc"() IS 'rule capture of each update of DocumentMetadata';

COMMENT ON FUNCTION "qti"."__capture_document_owner_delete_rxrirnddx6"() IS 'rule capture of each delete of DocumentOwner';

COMMENT ON FUNCTION "qti"."__capture_document_owner_insert_vkea3dcdhj"() IS 'rule capture of each insert of DocumentOwner';

COMMENT ON FUNCTION "qti"."__capture_document_owner_update_ca5mwqlcrm"() IS 'rule capture of each update of DocumentOwner';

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

COMMENT ON FUNCTION "qti"."__capture_json_slot_media_delete_yu5l32yhrj"() IS 'rule capture of each delete of JsonSlotMedia';

COMMENT ON FUNCTION "qti"."__capture_json_slot_media_insert_7ii5kkvksh"() IS 'rule capture of each insert of JsonSlotMedia';

COMMENT ON FUNCTION "qti"."__capture_json_slot_media_update_5v2636romz"() IS 'rule capture of each update of JsonSlotMedia';

COMMENT ON FUNCTION "qti"."__capture_json_slot_reference_delete_kctewxz7kq"() IS 'rule capture of each delete of JsonSlotReference';

COMMENT ON FUNCTION "qti"."__capture_json_slot_reference_insert_v6szkfyydw"() IS 'rule capture of each insert of JsonSlotReference';

COMMENT ON FUNCTION "qti"."__capture_json_slot_reference_update_mrgm3be3yj"() IS 'rule capture of each update of JsonSlotReference';

COMMENT ON FUNCTION "qti"."__capture_package_bundle_delete_gww3d2blty"() IS 'rule capture of each delete of PackageBundle';

COMMENT ON FUNCTION "qti"."__capture_package_bundle_insert_wrm5r6goct"() IS 'rule capture of each insert of PackageBundle';

COMMENT ON FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"() IS 'rule capture of each update of PackageBundle';

COMMENT ON FUNCTION "qti"."__capture_reference_target_delete_k3h55if3gq"() IS 'rule capture of each delete of ReferenceTarget';

COMMENT ON FUNCTION "qti"."__capture_reference_target_insert_vm7dpl6j2p"() IS 'rule capture of each insert of ReferenceTarget';

COMMENT ON FUNCTION "qti"."__capture_reference_target_update_hs2s5i3rl3"() IS 'rule capture of each update of ReferenceTarget';

COMMENT ON FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() IS 'rule capture of each delete of TestMember';

COMMENT ON FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() IS 'rule capture of each insert of TestMember';

COMMENT ON FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() IS 'rule capture of each update of TestMember';

COMMENT ON FUNCTION "qti"."__capture_test_tools_delete_y5taxzl7eb"() IS 'rule capture of each delete of TestTools';

COMMENT ON FUNCTION "qti"."__capture_test_tools_insert_m2lqpldyfx"() IS 'rule capture of each insert of TestTools';

COMMENT ON FUNCTION "qti"."__capture_test_tools_update_qcs56qnlwn"() IS 'rule capture of each update of TestTools';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() IS 'rule capture of each delete of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() IS 'rule capture of each insert of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() IS 'rule capture of each update of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() IS 'rule capture of each delete of VersionDocument';

COMMENT ON FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() IS 'rule capture of each insert of VersionDocument';

COMMENT ON FUNCTION "qti"."__capture_version_document_update_oab6zail22"() IS 'rule capture of each update of VersionDocument';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() IS 'rule capture of each delete of XmlSlot';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() IS 'rule capture of each insert of XmlSlot';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() IS 'rule capture of each update of XmlSlot';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_media_delete_kykxsvv4ti"() IS 'rule capture of each delete of XmlSlotMedia';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_media_insert_tcneykjbar"() IS 'rule capture of each insert of XmlSlotMedia';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_media_update_eo3wtmmv36"() IS 'rule capture of each update of XmlSlotMedia';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_reference_delete_jrfrdaw3wl"() IS 'rule capture of each delete of XmlSlotReference';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_reference_insert_6x3bnv6w5u"() IS 'rule capture of each insert of XmlSlotReference';

COMMENT ON FUNCTION "qti"."__capture_xml_slot_reference_update_ieoj2qx3ow"() IS 'rule capture of each update of XmlSlotReference';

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

COMMENT ON FUNCTION "qti"."__immutable_json_slot_media_25267knbwk"() IS 'immutability guard of JsonSlotMedia';

COMMENT ON FUNCTION "qti"."__immutable_json_slot_reference_b3lzhb4stl"() IS 'immutability guard of JsonSlotReference';

COMMENT ON FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"() IS 'immutability guard of LateSubmission';

COMMENT ON FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"() IS 'immutability guard of MaxAttempts';

COMMENT ON FUNCTION "qti"."__immutable_max_time_aldcjojqfy"() IS 'immutability guard of MaxTime';

COMMENT ON FUNCTION "qti"."__immutable_media_7lkus7gewb"() IS 'immutability guard of Media';

COMMENT ON FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"() IS 'immutability guard of MediaReference';

COMMENT ON FUNCTION "qti"."__immutable_metadata_string_pavakedi6a"() IS 'immutability guard of MetadataString';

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

COMMENT ON FUNCTION "qti"."__immutable_revision_floor_xq5m5jrjyn"() IS 'immutability guard of RevisionFloor';

COMMENT ON FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"() IS 'immutability guard of RubricBlockView';

COMMENT ON FUNCTION "qti"."__immutable_scope_lhkh74zmoc"() IS 'immutability guard of Scope';

COMMENT ON FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() IS 'immutability guard of ScorerRubric';

COMMENT ON FUNCTION "qti"."__immutable_section_p2ucvywijz"() IS 'immutability guard of Section';

COMMENT ON FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"() IS 'immutability guard of SectionShuffle';

COMMENT ON FUNCTION "qti"."__immutable_session_control_2m62sa5owr"() IS 'immutability guard of SessionControl';

COMMENT ON FUNCTION "qti"."__immutable_source_bytes_5lc7iapfd7"() IS 'immutability guard of SourceBytes';

COMMENT ON FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"() IS 'immutability guard of Subsection';

COMMENT ON FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"() IS 'immutability guard of TestIdentifier';

COMMENT ON FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() IS 'immutability guard of TestMember';

COMMENT ON FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() IS 'immutability guard of TestPart';

COMMENT ON FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() IS 'immutability guard of TestPartTitle';

COMMENT ON FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() IS 'immutability guard of TestRoot';

COMMENT ON FUNCTION "qti"."__immutable_test_tool_h5o43by6gu"() IS 'immutability guard of TestTool';

COMMENT ON FUNCTION "qti"."__immutable_test_tools_6jb7kchyeq"() IS 'immutability guard of TestTools';

COMMENT ON FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() IS 'immutability guard of TypedDeclarationName';

COMMENT ON FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() IS 'immutability guard of UncountingEndAttempt';

COMMENT ON FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() IS 'immutability guard of UndeliverableTest';

COMMENT ON FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"() IS 'immutability guard of UnlimitedAttempts';

COMMENT ON FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"() IS 'immutability guard of VersionDocument';

COMMENT ON FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"() IS 'immutability guard of VersionRepair';

COMMENT ON FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() IS 'immutability guard of XmlSlot';

COMMENT ON FUNCTION "qti"."__immutable_xml_slot_media_2erin6dvsb"() IS 'immutability guard of XmlSlotMedia';

COMMENT ON FUNCTION "qti"."__immutable_xml_slot_reference_zhhjb7o4bo"() IS 'immutability guard of XmlSlotReference';
