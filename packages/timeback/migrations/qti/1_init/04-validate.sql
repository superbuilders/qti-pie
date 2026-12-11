CREATE OR REPLACE FUNCTION "qti"."__judge_prefix"() RETURNS "pg_catalog"."text"
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN (SELECT "r1"."c1" FROM (SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" OFFSET 0) AS "r1"("c1"));
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_prefix"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  MERGE INTO "timeback"."__stored_2t5q6mixyv" AS "r5" USING (SELECT "r2"."at", "r2"."created_at", "r2"."has_metadata", "r2"."has_owner", "r2"."has_tools", "r2"."identifier", "r2"."kind", "r2"."metadata_seq", "r2"."owner_seq", "r2"."revision", "r2"."seq", "r2"."standing", "r2"."tools_seq", "r2"."updated_at", "r2"."version" FROM "timeback_stored"."document_change" AS "r2" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."identifier" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."prior" = "r2"."seq" AND "r4"."identifier" = "r2"."identifier" AND "r4"."kind" = "r2"."kind" AND "r4"."seq" = LEAST("r2"."seq", 9223372036854775806::bigint) + 1::bigint OFFSET 0) AS "r3"("c40")) OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15") ON "r5"."at" = "r1"."c1"::"qti"."__domain_4rhue24ldm" AND "r5"."identifier" = "r1"."c6"::"qti"."__text_lnwt7qfxxr" AND "r5"."kind" = "r1"."c7"::"qti"."document_root" WHEN NOT MATCHED THEN INSERT ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") VALUES ("r1"."c1"::"qti"."__domain_4rhue24ldm", "r1"."c2"::"qti"."__domain_n5ybp26a7w", "r1"."c3"::boolean, "r1"."c4"::boolean, "r1"."c5"::boolean, "r1"."c6"::"qti"."__text_lnwt7qfxxr", "r1"."c7"::"qti"."document_root", "r1"."c8"::"qti"."__domain_4rhue24ldm", "r1"."c9"::"qti"."__domain_4rhue24ldm", "r1"."c10"::"qti"."__domain_4rhue24ldm", "r1"."c11"::"qti"."__domain_4rhue24ldm", "r1"."c12"::"timeback_stored"."standing", "r1"."c13"::"qti"."__domain_4rhue24ldm", "r1"."c14"::"qti"."__domain_n5ybp26a7w", "r1"."c15"::"qti"."__domain_4rhue24ldm") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r5"."created_at", "r5"."has_metadata", "r5"."has_owner", "r5"."has_tools", "r5"."metadata_seq", "r5"."owner_seq", "r5"."revision", "r5"."seq", "r5"."standing", "r5"."tools_seq", "r5"."updated_at", "r5"."version"), ("r1"."c2"::"qti"."__domain_n5ybp26a7w", "r1"."c3"::boolean, "r1"."c4"::boolean, "r1"."c5"::boolean, "r1"."c8"::"qti"."__domain_4rhue24ldm", "r1"."c9"::"qti"."__domain_4rhue24ldm", "r1"."c10"::"qti"."__domain_4rhue24ldm", "r1"."c11"::"qti"."__domain_4rhue24ldm", "r1"."c12"::"timeback_stored"."standing", "r1"."c13"::"qti"."__domain_4rhue24ldm", "r1"."c14"::"qti"."__domain_n5ybp26a7w", "r1"."c15"::"qti"."__domain_4rhue24ldm")) THEN UPDATE SET "created_at" = "r1"."c2"::"qti"."__domain_n5ybp26a7w", "has_metadata" = "r1"."c3"::boolean, "has_owner" = "r1"."c4"::boolean, "has_tools" = "r1"."c5"::boolean, "metadata_seq" = "r1"."c8"::"qti"."__domain_4rhue24ldm", "owner_seq" = "r1"."c9"::"qti"."__domain_4rhue24ldm", "revision" = "r1"."c10"::"qti"."__domain_4rhue24ldm", "seq" = "r1"."c11"::"qti"."__domain_4rhue24ldm", "standing" = "r1"."c12"::"timeback_stored"."standing", "tools_seq" = "r1"."c13"::"qti"."__domain_4rhue24ldm", "updated_at" = "r1"."c14"::"qti"."__domain_n5ybp26a7w", "version" = "r1"."c15"::"qti"."__domain_4rhue24ldm" ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "qti"."__stored_wyciv4xk6w" AS "r11" USING (SELECT "r7"."c23", "r7"."c24" FROM (SELECT DISTINCT "r8"."package", "r8"."path" FROM "qti"."typed_declaration_name" AS "r8" WHERE "r8"."base_type" = 2::smallint AND EXISTS (SELECT 1 FROM (SELECT "r10"."package" FROM "qti"."declaration_name" AS "r10" WHERE "r10"."cardinality" = 0::smallint AND "r10"."declaration_kind" = 3::smallint AND "r10"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r10"."package" = "r8"."package" AND "r10"."path" = "r8"."path" AND "r10"."start" = "r8"."start" OFFSET 0) AS "r9"("c17"))) AS "r7"("c23", "c24") OFFSET 0) AS "r6"("c1", "c2") ON "r11"."package" = "r6"."c1"::"qti"."__text_223td4tbse" AND "r11"."path" = "r6"."c2"::"qti"."__text_viybvx6n34" WHEN NOT MATCHED THEN INSERT ("package", "path") VALUES ("r6"."c1"::"qti"."__text_223td4tbse", "r6"."c2"::"qti"."__text_viybvx6n34") WHEN NOT MATCHED BY SOURCE THEN DELETE ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "qti_traits"."__stored_o6yobz577k" AS "r30" USING (SELECT "r13"."c68", "r13"."c69", "r13"."c70"::"qti"."item_trait_kind" FROM ((SELECT "r14"."c68", "r14"."c69", "r14"."c70" FROM (SELECT "r15"."package", "r15"."path", 0::smallint FROM "qti"."item_mode" AS "r15" WHERE "r15"."adaptive" = true OFFSET 0) AS "r14"("c68", "c69", "c70") UNION SELECT "r16"."c68", "r16"."c69", "r16"."c70" FROM (SELECT "r17"."package", "r17"."path", 4::smallint FROM "qti"."item_mode" AS "r17" WHERE "r17"."has_template_processing" = true OFFSET 0) AS "r16"("c68", "c69", "c70") UNION SELECT "r18"."c68", "r18"."c69", "r18"."c70" FROM (SELECT "r19"."package", "r19"."path", 3::smallint FROM "qti"."item_mode" AS "r19" WHERE "r19"."has_partial_credit" = true OFFSET 0) AS "r18"("c68", "c69", "c70") UNION SELECT "r20"."c68", "r20"."c69", "r20"."c70" FROM (SELECT "r21"."package", "r21"."path", 1::smallint FROM "qti"."item_mode" AS "r21" WHERE "r21"."has_autoplay" = true OFFSET 0) AS "r20"("c68", "c69", "c70") UNION SELECT "r22"."c68", "r22"."c69", "r22"."c70" FROM (SELECT "r23"."package", "r23"."path", 6::smallint FROM "qti"."interaction" AS "r23" WHERE "r23"."kind" = 21::smallint OFFSET 0) AS "r22"("c68", "c69", "c70") UNION SELECT "r24"."c68", "r24"."c69", "r24"."c70" FROM (SELECT "r25"."package", "r25"."path", 2::smallint FROM "qti"."typed_declaration_name" AS "r25" WHERE "r25"."base_type" = 10::smallint OFFSET 0) AS "r24"("c68", "c69", "c70") UNION SELECT "r26"."c68", "r26"."c69", "r26"."c70" FROM (SELECT "r27"."package", "r27"."path", 5::smallint FROM "qti"."document" AS "r27" WHERE "r27"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r29"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r29" WHERE "r29"."package" = "r27"."package" AND "r29"."path" = "r27"."path" OFFSET 0) AS "r28"("c63")) OFFSET 0) AS "r26"("c68", "c69", "c70"))) AS "r13"("c68", "c69", "c70") OFFSET 0) AS "r12"("c1", "c2", "c3") ON "r30"."package" = "r12"."c1"::"qti"."__text_223td4tbse" AND "r30"."path" = "r12"."c2"::"qti"."__text_viybvx6n34" AND "r30"."trait" = "r12"."c3"::"qti"."item_trait_kind" WHEN NOT MATCHED THEN INSERT ("package", "path", "trait") VALUES ("r12"."c1"::"qti"."__text_223td4tbse", "r12"."c2"::"qti"."__text_viybvx6n34", "r12"."c3"::"qti"."item_trait_kind") WHEN NOT MATCHED BY SOURCE THEN DELETE ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "qti_traits"."__stored_4nlw2ykxps" AS "r35" USING (SELECT "r33"."c5", "r33"."c6", "r32"."package", "r32"."path", "r32"."start", "r32"."trait" FROM "qti"."item_ref_trait" AS "r32" CROSS JOIN LATERAL (SELECT "r34"."document", "r34"."item_package" FROM "qti"."test_member" AS "r34" WHERE "r32"."package" = "r34"."package" AND "r32"."path" = "r34"."path" AND "r32"."start" = "r34"."start" OFFSET 0) AS "r33"("c5", "c6") OFFSET 0) AS "r31"("c1", "c2", "c3", "c4", "c5", "c6") ON "r35"."package" = "r31"."c3"::"qti"."__text_223td4tbse" AND "r35"."path" = "r31"."c4"::"qti"."__text_viybvx6n34" AND "r35"."start" = "r31"."c5"::"qti"."__domain_4rhue24ldm" AND "r35"."trait" = "r31"."c6"::"qti"."item_trait_kind" WHEN NOT MATCHED THEN INSERT ("document", "item_package", "package", "path", "start", "trait") VALUES ("r31"."c1"::"qti"."__text_viybvx6n34", "r31"."c2"::"qti"."__text_223td4tbse", "r31"."c3"::"qti"."__text_223td4tbse", "r31"."c4"::"qti"."__text_viybvx6n34", "r31"."c5"::"qti"."__domain_4rhue24ldm", "r31"."c6"::"qti"."item_trait_kind") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(("r35"."document", "r35"."item_package"), ("r31"."c1"::"qti"."__text_viybvx6n34", "r31"."c2"::"qti"."__text_223td4tbse")) THEN UPDATE SET "document" = "r31"."c1"::"qti"."__text_viybvx6n34", "item_package" = "r31"."c2"::"qti"."__text_223td4tbse" ; SET CONSTRAINTS ALL IMMEDIATE; PERFORM 1 FROM (SELECT "r36"."c10", "r36"."c11" FROM (SELECT DISTINCT "r37"."package", "r37"."path" FROM "qti"."document" AS "r37" WHERE "r37"."root" = 2::smallint) AS "r36"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r39"."package" FROM "qti"."test_root" AS "r39" WHERE "r39"."package" = "r36"."c10" AND "r39"."path" = "r36"."c11" OFFSET 0) AS "r38"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_test_root_br6fecwyq4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_test_root_br6fecwyq4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r40"."c13", "r40"."c14", "r40"."c15" FROM (SELECT DISTINCT "r41"."package", "r41"."path", "r41"."start" FROM "qti"."declaration_name" AS "r41" WHERE "r41"."cardinality" <> 3::smallint) AS "r40"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r43"."package" FROM "qti"."typed_declaration_name" AS "r43" WHERE "r43"."package" = "r40"."c13" AND "r43"."path" = "r40"."c14" AND "r43"."start" = "r40"."c15" OFFSET 0) AS "r42"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __declaration_name_cardinality_in_typed_declaration_dek3izloob is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__declaration_name_cardinality_in_typed_declaration_dek3izloob'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r44"."c10", "r44"."c11" FROM (SELECT DISTINCT "r45"."package", "r45"."path" FROM "qti"."document" AS "r45" WHERE "r45"."root" = 0::smallint) AS "r44"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r47"."package" FROM "qti"."item_mode" AS "r47" WHERE "r47"."package" = "r44"."c10" AND "r47"."path" = "r44"."c11" OFFSET 0) AS "r46"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_root_in_item_mode_sytij3f47c is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_root_in_item_mode_sytij3f47c'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r48"."c78", "r48"."c79", "r48"."c80", "r48"."c81" FROM (SELECT DISTINCT "r49"."c46", "r49"."c47", "r49"."c48", "r49"."c49" FROM (SELECT "r50"."c23", "r50"."c24", "r50"."c25", "r53"."c35" FROM (SELECT DISTINCT "r51"."c16", "r51"."c17", "r51"."c18", "r51"."c19", "r51"."c20" FROM (SELECT "r52"."document", "r52"."item_package", "r52"."package", "r52"."path", "r52"."start" FROM "qti"."test_member" AS "r52" OFFSET 0) AS "r51"("c16", "c17", "c18", "c19", "c20")) AS "r50"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r54"."trait" FROM "qti_traits"."__stored_o6yobz577k" AS "r54" WHERE "r54"."path" = "r50"."c21" AND "r54"."package" = "r50"."c22" OFFSET 0) AS "r53"("c35") OFFSET 0) AS "r49"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r56" WHERE "r56"."package" = "r49"."c46" AND "r56"."path" = "r49"."c47" AND "r56"."start" = "r49"."c48" AND "r56"."trait" = "r49"."c49" LIMIT 1) AS "r55"("c67"))) AS "r48"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_item_trait_in_item_ref_trait_uzvfxvgb7n'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r57"."c13", "r57"."c14", "r57"."c15" FROM (SELECT DISTINCT "r58"."xml", "r58"."extractor", "r58"."place" FROM "timeback_stored"."xml_slot" AS "r58" WHERE "r58"."fill" = 0::smallint) AS "r57"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r60"."xml" FROM "timeback_stored"."xml_slot_media" AS "r60" WHERE "r60"."xml" = "r57"."c13" AND "r60"."extractor" = "r57"."c14" AND "r60"."place" = "r57"."c15" OFFSET 0) AS "r59"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __xml_slot_fill_in_xml_slot_media_ywpceojetl is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__xml_slot_fill_in_xml_slot_media_ywpceojetl'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r61"."c16", "r61"."c17", "r61"."c18" FROM (SELECT DISTINCT "r62"."kind", "r62"."identifier", "r62"."seq" FROM "timeback_stored"."document_change" AS "r62" WHERE "r62"."owner_seq" = "r62"."seq" AND "r62"."has_owner" = true) AS "r61"("c16", "c17", "c18") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r64"."kind" FROM "timeback_stored"."document_owner" AS "r64" WHERE "r64"."kind" = "r61"."c16" AND "r64"."identifier" = "r61"."c17" AND "r64"."seq" = "r61"."c18" OFFSET 0) AS "r63"("c25"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_change_has_owner_owner_seq_seq_in_iprvgrsedm is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_change_has_owner_owner_seq_seq_in_iprvgrsedm'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r65"."c16", "r65"."c17", "r65"."c18", "r65"."c19" FROM (SELECT DISTINCT "r66"."kind", "r66"."identifier", "r66"."number", "r66"."seq" FROM "timeback_stored"."document_version" AS "r66" WHERE "r66"."content" = 0::smallint) AS "r65"("c16", "c17", "c18", "c19") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r68"."kind" FROM "timeback_stored"."version_document" AS "r68" WHERE "r68"."kind" = "r65"."c16" AND "r68"."identifier" = "r65"."c17" AND "r68"."number" = "r65"."c18" AND "r68"."seq" = "r65"."c19" OFFSET 0) AS "r67"("c28"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_version_content_in_version_document_mexw4tmxpe is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_version_content_in_version_document_mexw4tmxpe'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r69"."c7", "r69"."c8", "r69"."c9" FROM (SELECT DISTINCT "r70"."kind", "r70"."identifier", "r70"."seq" FROM "timeback_stored"."test_tools" AS "r70") AS "r69"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r72"."kind" FROM "timeback_stored"."document_change" AS "r72" WHERE "r72"."kind" = "r69"."c7" AND "r72"."identifier" = "r69"."c8" AND "r72"."seq" = "r69"."c9" AND "r72"."tools_seq" = "r69"."c9" AND "r72"."has_tools" = true OFFSET 0) AS "r71"("c32"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __test_tools_in_document_change_gk3s3kffsp is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__test_tools_in_document_change_gk3s3kffsp'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r73"."c7", "r73"."c8", "r73"."c9" FROM (SELECT DISTINCT "r74"."kind", "r74"."identifier", "r74"."seq" FROM "timeback_stored"."document_owner" AS "r74") AS "r73"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r76"."kind" FROM "timeback_stored"."document_change" AS "r76" WHERE "r76"."kind" = "r73"."c7" AND "r76"."identifier" = "r73"."c8" AND "r76"."owner_seq" = "r73"."c9" AND "r76"."seq" = "r73"."c9" AND "r76"."has_owner" = true OFFSET 0) AS "r75"("c32"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_owner_in_document_change_deq6xg75dv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_owner_in_document_change_deq6xg75dv'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r77"."c16", "r77"."c17", "r77"."c18" FROM (SELECT DISTINCT "r78"."kind", "r78"."identifier", "r78"."seq" FROM "timeback_stored"."document_change" AS "r78" WHERE "r78"."metadata_seq" = "r78"."seq" AND "r78"."has_metadata" = true) AS "r77"("c16", "c17", "c18") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r80"."kind" FROM "timeback_stored"."document_metadata" AS "r80" WHERE "r80"."kind" = "r77"."c16" AND "r80"."identifier" = "r77"."c17" AND "r80"."seq" = "r77"."c18" OFFSET 0) AS "r79"("c25"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_change_has_metadata_metadata_seq_seq_in_gr2el3fusv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_change_has_metadata_metadata_seq_seq_in_gr2el3fusv'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r81"."c7", "r81"."c8", "r81"."c9" FROM (SELECT DISTINCT "r82"."kind", "r82"."identifier", "r82"."seq" FROM "timeback_stored"."document_metadata" AS "r82") AS "r81"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r84"."kind" FROM "timeback_stored"."document_change" AS "r84" WHERE "r84"."kind" = "r81"."c7" AND "r84"."identifier" = "r81"."c8" AND "r84"."metadata_seq" = "r81"."c9" AND "r84"."seq" = "r81"."c9" AND "r84"."has_metadata" = true OFFSET 0) AS "r83"("c32"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_metadata_in_document_change_tfxposvl2a is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_metadata_in_document_change_tfxposvl2a'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r85"."c7", "r85"."c8", "r85"."c9" FROM (SELECT DISTINCT "r86"."kind", "r86"."identifier", "r86"."number" FROM "timeback_stored"."choice_rename" AS "r86") AS "r85"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r88"."kind" FROM "timeback_stored"."version_document" AS "r88" WHERE "r88"."kind" = "r85"."c7" AND "r88"."identifier" = "r85"."c8" AND "r88"."number" = "r85"."c9" AND "r88"."kind" = 0::smallint OFFSET 0) AS "r87"("c19"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __choice_rename_in_version_document_s5sos5twei is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__choice_rename_in_version_document_s5sos5twei'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r89"."c13", "r89"."c14", "r89"."c15" FROM (SELECT DISTINCT "r90"."xml", "r90"."extractor", "r90"."place" FROM "timeback_stored"."json_slot" AS "r90" WHERE "r90"."fill" = 1::smallint) AS "r89"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r92"."xml" FROM "timeback_stored"."json_slot_reference" AS "r92" WHERE "r92"."xml" = "r89"."c13" AND "r92"."extractor" = "r89"."c14" AND "r92"."place" = "r89"."c15" OFFSET 0) AS "r91"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __json_slot_fill_in_json_slot_reference_7pu73fklcu is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__json_slot_fill_in_json_slot_reference_7pu73fklcu'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r93"."c13", "r93"."c14", "r93"."c15" FROM (SELECT DISTINCT "r94"."xml", "r94"."extractor", "r94"."place" FROM "timeback_stored"."json_slot" AS "r94" WHERE "r94"."fill" = 0::smallint) AS "r93"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r96"."xml" FROM "timeback_stored"."json_slot_media" AS "r96" WHERE "r96"."xml" = "r93"."c13" AND "r96"."extractor" = "r93"."c14" AND "r96"."place" = "r93"."c15" OFFSET 0) AS "r95"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __json_slot_fill_in_json_slot_media_fknqxx6hfm is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__json_slot_fill_in_json_slot_media_fknqxx6hfm'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r97"."c7", "r97"."c8", "r97"."c9" FROM (SELECT DISTINCT "r98"."xml", "r98"."extractor", "r98"."xml_place" FROM "timeback_stored"."content_json" AS "r98") AS "r97"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r100"."xml" FROM "timeback_stored"."json_slot" AS "r100" WHERE "r100"."xml" = "r97"."c7" AND "r100"."extractor" = "r97"."c8" AND "r100"."place" = "r97"."c9" AND "r100"."fill" = 2::smallint OFFSET 0) AS "r99"("c28"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __content_json_in_json_slot_xjcpdfqsga is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__content_json_in_json_slot_xjcpdfqsga'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r101"."c16", "r101"."c17", "r101"."c18" FROM (SELECT DISTINCT "r102"."kind", "r102"."identifier", "r102"."seq" FROM "timeback_stored"."document_change" AS "r102" WHERE "r102"."seq" = "r102"."tools_seq" AND "r102"."has_tools" = true) AS "r101"("c16", "c17", "c18") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r104"."kind" FROM "timeback_stored"."test_tools" AS "r104" WHERE "r104"."kind" = "r101"."c16" AND "r104"."identifier" = "r101"."c17" AND "r104"."seq" = "r101"."c18" OFFSET 0) AS "r103"("c25"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_change_has_tools_seq_tools_seq_in_test_mruzef47ev is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_change_has_tools_seq_tools_seq_in_test_mruzef47ev'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r105"."c13", "r105"."c14", "r105"."c15" FROM (SELECT DISTINCT "r106"."xml", "r106"."extractor", "r106"."place" FROM "timeback_stored"."xml_slot" AS "r106" WHERE "r106"."fill" = 1::smallint) AS "r105"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r108"."xml" FROM "timeback_stored"."xml_slot_reference" AS "r108" WHERE "r108"."xml" = "r105"."c13" AND "r108"."extractor" = "r105"."c14" AND "r108"."place" = "r105"."c15" OFFSET 0) AS "r107"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __xml_slot_fill_in_xml_slot_reference_3xhl75rkda is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__xml_slot_fill_in_xml_slot_reference_3xhl75rkda'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r109"."c9", "r109"."c10", "r109"."c11", "r109"."c12" FROM (SELECT DISTINCT "r110"."kind", "r110"."identifier", "r110"."number", "r110"."seq" FROM "timeback_stored"."version_document" AS "r110") AS "r109"("c9", "c10", "c11", "c12") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r112"."kind" FROM "timeback_stored"."document_version" AS "r112" WHERE "r112"."kind" = "r109"."c9" AND "r112"."identifier" = "r109"."c10" AND "r112"."number" = "r109"."c11" AND "r112"."seq" = "r109"."c12" AND "r112"."content" = 0::smallint OFFSET 0) AS "r111"("c36"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __version_document_in_document_version_qtqaxvt6pp is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_document_in_document_version_qtqaxvt6pp'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r113"."c13", "r113"."c14", "r113"."c15" FROM (SELECT DISTINCT "r114"."xml", "r114"."extractor", "r114"."place" FROM "timeback_stored"."json_slot" AS "r114" WHERE "r114"."fill" = 2::smallint) AS "r113"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r116"."xml" FROM "timeback_stored"."content_json" AS "r116" WHERE "r116"."xml" = "r113"."c13" AND "r116"."extractor" = "r113"."c14" AND "r116"."xml_place" = "r113"."c15" OFFSET 0) AS "r115"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __json_slot_fill_in_content_json_vduik5cqo7 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__json_slot_fill_in_content_json_vduik5cqo7'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r117"."c74", "r117"."c75", "r117"."c76", "r117"."c77" FROM (SELECT DISTINCT "r118"."c45", "r118"."c43", "r118"."c44", "r118"."c42" FROM (SELECT "r119"."c24", "r119"."c26", "r119"."c27", "r122"."c32" FROM (SELECT DISTINCT "r120"."c20", "r120"."c21", "r120"."c22", "r120"."c23" FROM (SELECT "r121"."name", "r121"."package", "r121"."path", "r121"."start" FROM "qti"."document_reference" AS "r121" WHERE "r121"."scope" = 2::smallint OFFSET 0) AS "r120"("c20", "c21", "c22", "c23")) AS "r119"("c24", "c25", "c26", "c27") CROSS JOIN LATERAL (SELECT "r123"."package" FROM "timeback_stored"."package_bundle" AS "r123" WHERE "r123"."package" = "r119"."c25" OFFSET 0) AS "r122"("c32") OFFSET 0) AS "r118"("c42", "c43", "c44", "c45") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r125" WHERE "r125"."package" = "r118"."c45" AND "r125"."path" = "r118"."c43" AND "r125"."start" = "r118"."c44" AND "r125"."name" = "r118"."c42" LIMIT 1) AS "r124"("c63"))) AS "r117"("c74", "c75", "c76", "c77")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __bundled_external_reference_in_reference_target_vp6caf6755 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__bundled_external_reference_in_reference_target_vp6caf6755'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r126"."c50", "r126"."c51", "r128"."c129", "r128"."c130", "r128"."c131", "r128"."c132", "r128"."c133", "r128"."c134", "r128"."c135", "r128"."c126", "r128"."c127", "r128"."c128", "r126"."c58", "r126"."c65", "r126"."c52", "r126"."c53", "r126"."c54", "r126"."c55", "r126"."c56", "r126"."c57", "r126"."c59", "r126"."c60", "r126"."c61", "r126"."c62", "r126"."c63", "r128"."c124", "r128"."c125" FROM (SELECT "r127"."created_at", "r127"."has_metadata", "r127"."seq", "r127"."source", "r127"."standing", "r127"."tools_seq", "r127"."updated_at", "r127"."version", "r127"."has_owner", "r127"."has_tools", "r127"."identifier", "r127"."kind", "r127"."metadata_seq", "r127"."owner_seq", "r127"."prior", "r127"."revision" FROM "timeback_stored"."document_change" AS "r127" OFFSET 0) AS "r126"("c50", "c51", "c52", "c53", "c54", "c55", "c56", "c57", "c58", "c59", "c60", "c61", "c62", "c63", "c64", "c65") CROSS JOIN LATERAL (SELECT "r129"."created_at", "r129"."has_metadata", "r129"."tools_seq", "r129"."updated_at", "r129"."version", "r129"."has_owner", "r129"."has_tools", "r129"."metadata_seq", "r129"."owner_seq", "r129"."revision", "r129"."source", "r129"."standing" FROM "timeback_stored"."document_change" AS "r129" WHERE "r129"."identifier" = "r126"."c60" AND "r129"."kind" = "r126"."c61" AND "r126"."c64" = "r129"."seq" AND "r129"."revision" >= "r126"."c65" OFFSET 0) AS "r128"("c124", "c125", "c126", "c127", "c128", "c129", "c130", "c131", "c132", "c133", "c134", "c135")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __change_step_check_revision_rises_ca7qgcsvb6 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__change_step_check_revision_rises_ca7qgcsvb6'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r130"."c13", "r130"."c14", "r130"."c15", "r130"."c16", "r132"."c27" FROM (SELECT "r131"."identifier", "r131"."kind", "r131"."number", "r131"."seq" FROM "timeback_stored"."document_version" AS "r131" OFFSET 0) AS "r130"("c13", "c14", "c15", "c16") CROSS JOIN LATERAL (SELECT "r133"."version" FROM "timeback_stored"."document_change" AS "r133" WHERE "r133"."identifier" = "r130"."c13" AND "r133"."kind" = "r130"."c14" AND "r133"."seq" = "r130"."c16" AND "r130"."c15" > "r133"."version" OFFSET 0) AS "r132"("c27")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __version_added_check_version_within_its_change_pgn5lenwsj is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_added_check_version_within_its_change_pgn5lenwsj'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r134"."c50", "r134"."c51", "r136"."c129", "r136"."c130", "r136"."c131", "r136"."c132", "r136"."c133", "r136"."c134", "r136"."c135", "r136"."c126", "r136"."c127", "r136"."c128", "r134"."c58", "r134"."c65", "r134"."c52", "r134"."c53", "r134"."c54", "r134"."c55", "r134"."c56", "r134"."c57", "r134"."c59", "r134"."c60", "r134"."c61", "r134"."c62", "r134"."c63", "r136"."c124", "r136"."c125" FROM (SELECT "r135"."created_at", "r135"."has_metadata", "r135"."seq", "r135"."source", "r135"."standing", "r135"."tools_seq", "r135"."updated_at", "r135"."version", "r135"."has_owner", "r135"."has_tools", "r135"."identifier", "r135"."kind", "r135"."metadata_seq", "r135"."owner_seq", "r135"."prior", "r135"."revision" FROM "timeback_stored"."document_change" AS "r135" OFFSET 0) AS "r134"("c50", "c51", "c52", "c53", "c54", "c55", "c56", "c57", "c58", "c59", "c60", "c61", "c62", "c63", "c64", "c65") CROSS JOIN LATERAL (SELECT "r137"."created_at", "r137"."has_metadata", "r137"."tools_seq", "r137"."updated_at", "r137"."version", "r137"."has_owner", "r137"."has_tools", "r137"."metadata_seq", "r137"."owner_seq", "r137"."revision", "r137"."source", "r137"."standing" FROM "timeback_stored"."document_change" AS "r137" WHERE "r137"."identifier" = "r134"."c60" AND "r137"."kind" = "r134"."c61" AND "r134"."c64" = "r137"."seq" AND "r137"."version" > "r134"."c57" OFFSET 0) AS "r136"("c124", "c125", "c126", "c127", "c128", "c129", "c130", "c131", "c132", "c133", "c134", "c135")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __change_step_check_version_never_falls_pvrpqbg7d2 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__change_step_check_version_never_falls_pvrpqbg7d2'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (WITH "r139"("c19", "c20", "c21", "c22") AS MATERIALIZED (SELECT DISTINCT "r140"."c15", "r140"."c16", "r140"."c17", "r140"."c18" FROM (SELECT "r141"."digest", "r141"."extractor", "r141"."package", "r141"."path" FROM "timeback_stored"."version_document" AS "r141" OFFSET 0) AS "r140"("c15", "c16", "c17", "c18")) SELECT "r142"."c125", "r142"."c126", "r142"."c127" FROM (SELECT "r143"."c116", "r143"."c117", "r143"."c118" FROM ((SELECT "r144"."c45"::"pg_catalog"."text" AS "c116", "r144"."c46"::"pg_catalog"."text" AS "c117", "r144"."c47" AS "c118" FROM (WITH "r145"("c39", "c40", "c41", "c42") AS MATERIALIZED (SELECT "r147"."c19", "r147"."c20", "r147"."c21", "r147"."c22" FROM "r139" AS "r147"), "r146"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r148"."c39", "r148"."c40" FROM "r145" AS "r148") SELECT "r149"."c41", "r149"."c42", "r150"."c38" FROM "r145" AS "r149" CROSS JOIN (SELECT DISTINCT "r152"."c37", "r151"."c1", "r151"."c2" FROM "r146" AS "r151" CROSS JOIN LATERAL (SELECT "r153"."target" FROM "timeback_stored"."xml_slot_media" AS "r153" WHERE "r153"."xml" = "r151"."c1" AND "r153"."extractor" = "r151"."c2" OFFSET 0) AS "r152"("c37")) AS "r150"("c38", "c1", "c2") WHERE "r150"."c1" = "r149"."c39" AND "r150"."c2" = "r149"."c40") AS "r144"("c45", "c46", "c47") UNION SELECT "r154"."c75"::"pg_catalog"."text" AS "c116", "r154"."c76"::"pg_catalog"."text" AS "c117", "r154"."c77" AS "c118" FROM (WITH "r155"("c69", "c70", "c71", "c72") AS MATERIALIZED (SELECT "r157"."c19", "r157"."c20", "r157"."c21", "r157"."c22" FROM "r139" AS "r157"), "r156"("c51", "c52") AS MATERIALIZED (SELECT DISTINCT "r158"."c69", "r158"."c70" FROM "r155" AS "r158") SELECT "r159"."c71", "r159"."c72", "r160"."c68" FROM "r155" AS "r159" CROSS JOIN (SELECT DISTINCT "r162"."c67", "r161"."c51", "r161"."c52" FROM "r156" AS "r161" CROSS JOIN LATERAL (SELECT "r163"."target" FROM "timeback_stored"."json_slot_media" AS "r163" WHERE "r163"."xml" = "r161"."c51" AND "r163"."extractor" = "r161"."c52" OFFSET 0) AS "r162"("c67")) AS "r160"("c68", "c51", "c52") WHERE "r160"."c51" = "r159"."c69" AND "r160"."c52" = "r159"."c70") AS "r154"("c75", "c76", "c77") UNION SELECT "r164"."c110"::"pg_catalog"."text" AS "c116", "r164"."c111"::"pg_catalog"."text" AS "c117", "r164"."c112" AS "c118" FROM (WITH "r165"("c106", "c107", "c108") AS MATERIALIZED (SELECT "r167"."c94", "r167"."c95", "r167"."c96" FROM (SELECT DISTINCT "r168"."c91", "r168"."c92", "r168"."c93" FROM (SELECT "r169"."body_digest", "r169"."package", "r169"."path" FROM "timeback_stored"."version_document" AS "r169" OFFSET 0) AS "r168"("c91", "c92", "c93")) AS "r167"("c94", "c95", "c96")), "r166"("c81") AS MATERIALIZED (SELECT DISTINCT "r170"."c106" FROM "r165" AS "r170") SELECT "r171"."c107", "r171"."c108", "r172"."c105" FROM "r165" AS "r171" CROSS JOIN (SELECT DISTINCT "r174"."c104", "r173"."c81" FROM "r166" AS "r173" CROSS JOIN LATERAL (SELECT "r175"."target" FROM "timeback_stored"."body_slot" AS "r175" WHERE "r175"."body_digest" = "r173"."c81" OFFSET 0) AS "r174"("c104")) AS "r172"("c105", "c81") WHERE "r172"."c81" = "r171"."c106") AS "r164"("c110", "c111", "c112"))) AS "r143"("c116", "c117", "c118") OFFSET 0) AS "r142"("c125", "c126", "c127") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r177" WHERE "r177"."package" = "r142"."c125" AND "r177"."path" = "r142"."c126" AND "r177"."target" = "r142"."c127" LIMIT 1) AS "r176"("c141"))) AS "r138"; IF FOUND THEN RAISE EXCEPTION 'law __version_media_in_media_reference_vvrd3hxr4b is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_media_in_media_reference_vvrd3hxr4b'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r178"."c78", "r178"."c79", "r178"."c80", "r178"."c81" FROM (SELECT DISTINCT "r179"."c45", "r179"."c46", "r179"."c48", "r179"."c47" FROM (SELECT "r180"."c17", "r180"."c18", "r183"."c33", "r183"."c34" FROM (SELECT DISTINCT "r181"."c13", "r181"."c14", "r181"."c15", "r181"."c16" FROM (SELECT "r182"."digest", "r182"."extractor", "r182"."package", "r182"."path" FROM "timeback_stored"."version_document" AS "r182" OFFSET 0) AS "r181"("c13", "c14", "c15", "c16")) AS "r180"("c17", "c18", "c19", "c20") CROSS JOIN LATERAL (SELECT "r184"."name", "r184"."start" FROM "timeback_stored"."reference_target" AS "r184" WHERE "r184"."package" = "r180"."c19" AND "r184"."path" = "r180"."c20" OFFSET 0) AS "r183"("c33", "c34") OFFSET 0) AS "r179"("c45", "c46", "c47", "c48") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."xml_slot_reference" AS "r186" WHERE "r186"."xml" = "r179"."c45" AND "r186"."extractor" = "r179"."c46" AND "r186"."start" = "r179"."c48" AND "r186"."name" = "r179"."c47" LIMIT 1) AS "r185"("c67"))) AS "r178"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __version_target_in_xml_slot_reference_vgwnb47oy2 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_target_in_xml_slot_reference_vgwnb47oy2'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r187"."c50", "r187"."c51", "r189"."c131", "r189"."c132", "r189"."c133", "r189"."c134", "r189"."c135", "r189"."c136", "r189"."c137", "r189"."c128", "r189"."c129", "r189"."c130", "r187"."c58", "r187"."c65", "r187"."c52", "r187"."c53", "r187"."c54", "r187"."c55", "r187"."c56", "r187"."c57", "r187"."c59", "r187"."c60", "r187"."c61", "r187"."c62", "r187"."c63", "r189"."c126", "r189"."c127" FROM (SELECT "r188"."created_at", "r188"."has_metadata", "r188"."seq", "r188"."source", "r188"."standing", "r188"."tools_seq", "r188"."updated_at", "r188"."version", "r188"."has_owner", "r188"."has_tools", "r188"."identifier", "r188"."kind", "r188"."metadata_seq", "r188"."owner_seq", "r188"."prior", "r188"."revision" FROM "timeback_stored"."document_change" AS "r188" OFFSET 0) AS "r187"("c50", "c51", "c52", "c53", "c54", "c55", "c56", "c57", "c58", "c59", "c60", "c61", "c62", "c63", "c64", "c65") CROSS JOIN LATERAL (SELECT "r190"."created_at", "r190"."has_metadata", "r190"."tools_seq", "r190"."updated_at", "r190"."version", "r190"."has_owner", "r190"."has_tools", "r190"."metadata_seq", "r190"."owner_seq", "r190"."revision", "r190"."source", "r190"."standing" FROM "timeback_stored"."document_change" AS "r190" WHERE "r190"."identifier" = "r187"."c60" AND "r190"."kind" = "r187"."c61" AND "r187"."c64" = "r190"."seq" AND NOT ("r190"."updated_at" <= "r187"."c56" OR "r187"."c53" = 1::smallint) OFFSET 0) AS "r189"("c126", "c127", "c128", "c129", "c130", "c131", "c132", "c133", "c134", "c135", "c136", "c137")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __change_step_check_updated_never_falls_6ccrjley4a is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__change_step_check_updated_never_falls_6ccrjley4a'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r191"."c52" FROM (SELECT DISTINCT "r192"."c41" FROM (SELECT "r193"."c39" FROM (WITH "r194"("c34", "c35", "c36") AS MATERIALIZED (SELECT "r196"."c15", "r196"."c16", "r196"."c17" FROM (SELECT DISTINCT "r197"."c12", "r197"."c13", "r197"."c14" FROM (SELECT "r198"."package", "r198"."path", "r198"."source" FROM "timeback_stored"."version_document" AS "r198" OFFSET 0) AS "r197"("c12", "c13", "c14")) AS "r196"("c15", "c16", "c17")), "r195"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r199"."c34", "r199"."c35" FROM "r194" AS "r199") SELECT "r200"."c36" FROM "r194" AS "r200" CROSS JOIN (SELECT DISTINCT "r202"."c1", "r202"."c2" FROM "r195" AS "r202" CROSS JOIN LATERAL (SELECT true FROM "qti"."custom_operator_call" AS "r204" WHERE "r204"."package" = "r202"."c1" AND "r204"."path" = "r202"."c2" AND "r204"."class_name" IN ('com.alpha-1edtech.ExternalApiScore'::"pg_catalog"."text", 'com.alpha-1edtech.FRQGraderScore'::"pg_catalog"."text", 'com.alpha-1edtech.AsyncScore'::"pg_catalog"."text") LIMIT 1) AS "r203"("c33")) AS "r201"("c1", "c2") WHERE "r201"."c1" = "r200"."c34" AND "r201"."c2" = "r200"."c35") AS "r193"("c39") OFFSET 0) AS "r192"("c41") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."source_bytes" AS "r206" WHERE "r206"."digest" = "r192"."c41" LIMIT 1) AS "r205"("c47"))) AS "r191"("c52")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __outside_graded_source_in_source_bytes_mwvz4zjdmo is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__outside_graded_source_in_source_bytes_mwvz4zjdmo'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r207"."c50", "r207"."c51", "r209"."c129", "r209"."c130", "r209"."c131", "r209"."c132", "r209"."c133", "r209"."c134", "r209"."c135", "r209"."c126", "r209"."c127", "r209"."c128", "r207"."c58", "r207"."c65", "r207"."c52", "r207"."c53", "r207"."c54", "r207"."c55", "r207"."c56", "r207"."c57", "r207"."c59", "r207"."c60", "r207"."c61", "r207"."c62", "r207"."c63", "r209"."c124", "r209"."c125" FROM (SELECT "r208"."created_at", "r208"."has_metadata", "r208"."seq", "r208"."source", "r208"."standing", "r208"."tools_seq", "r208"."updated_at", "r208"."version", "r208"."has_owner", "r208"."has_tools", "r208"."identifier", "r208"."kind", "r208"."metadata_seq", "r208"."owner_seq", "r208"."prior", "r208"."revision" FROM "timeback_stored"."document_change" AS "r208" OFFSET 0) AS "r207"("c50", "c51", "c52", "c53", "c54", "c55", "c56", "c57", "c58", "c59", "c60", "c61", "c62", "c63", "c64", "c65") CROSS JOIN LATERAL (SELECT "r210"."created_at", "r210"."has_metadata", "r210"."tools_seq", "r210"."updated_at", "r210"."version", "r210"."has_owner", "r210"."has_tools", "r210"."metadata_seq", "r210"."owner_seq", "r210"."revision", "r210"."source", "r210"."standing" FROM "timeback_stored"."document_change" AS "r210" WHERE "r210"."identifier" = "r207"."c60" AND "r210"."kind" = "r207"."c61" AND "r207"."c64" = "r210"."seq" AND NOT ("r210"."source" = 1::smallint OR "r207"."c53" = 0::smallint) OFFSET 0) AS "r209"("c124", "c125", "c126", "c127", "c128", "c129", "c130", "c131", "c132", "c133", "c134", "c135")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __change_step_check_loaded_before_stored_mvwhfsm3he is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__change_step_check_loaded_before_stored_mvwhfsm3he'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r211"."c50", "r211"."c51", "r213"."c145", "r213"."c146", "r213"."c147", "r213"."c148", "r213"."c149", "r213"."c150", "r213"."c151", "r213"."c142", "r213"."c143", "r213"."c144", "r211"."c58", "r211"."c65", "r211"."c52", "r211"."c53", "r211"."c54", "r211"."c55", "r211"."c56", "r211"."c57", "r211"."c59", "r211"."c60", "r211"."c61", "r211"."c62", "r211"."c63", "r213"."c140", "r213"."c141" FROM (SELECT "r212"."created_at", "r212"."has_metadata", "r212"."seq", "r212"."source", "r212"."standing", "r212"."tools_seq", "r212"."updated_at", "r212"."version", "r212"."has_owner", "r212"."has_tools", "r212"."identifier", "r212"."kind", "r212"."metadata_seq", "r212"."owner_seq", "r212"."prior", "r212"."revision" FROM "timeback_stored"."document_change" AS "r212" OFFSET 0) AS "r211"("c50", "c51", "c52", "c53", "c54", "c55", "c56", "c57", "c58", "c59", "c60", "c61", "c62", "c63", "c64", "c65") CROSS JOIN LATERAL (SELECT "r214"."created_at", "r214"."has_metadata", "r214"."tools_seq", "r214"."updated_at", "r214"."version", "r214"."has_owner", "r214"."has_tools", "r214"."metadata_seq", "r214"."owner_seq", "r214"."revision", "r214"."source", "r214"."standing" FROM "timeback_stored"."document_change" AS "r214" WHERE "r214"."identifier" = "r211"."c60" AND "r214"."kind" = "r211"."c61" AND "r211"."c64" = "r214"."seq" AND NOT (("r211"."c50" = "r211"."c56" OR "r211"."c53" = 1::smallint) AND ("r211"."c61" <> 2::smallint OR "r211"."c52" = "r211"."c55") AND "r211"."c62" = "r211"."c52" AND "r211"."c63" = "r211"."c52" AND "r211"."c54" = 0::smallint OR "r214"."standing" = 0::smallint) OFFSET 0) AS "r213"("c140", "c141", "c142", "c143", "c144", "c145", "c146", "c147", "c148", "c149", "c150", "c151")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __change_step_check_step_after_withdrawn_revives_2c5ywjzuvx is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__change_step_check_step_after_withdrawn_revives_2c5ywjzuvx'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (WITH "r216"("c17", "c18", "c19", "c20") AS MATERIALIZED (SELECT DISTINCT "r217"."c13", "r217"."c14", "r217"."c15", "r217"."c16" FROM (SELECT "r218"."digest", "r218"."extractor", "r218"."package", "r218"."path" FROM "timeback_stored"."version_document" AS "r218" OFFSET 0) AS "r217"("c13", "c14", "c15", "c16")) SELECT "r219"."c91", "r219"."c92", "r219"."c93", "r219"."c94" FROM (SELECT "r220"."c79", "r220"."c80", "r220"."c81", "r220"."c82" FROM ((SELECT "r221"."c79", "r221"."c80", "r221"."c81", "r221"."c82" FROM (SELECT "r222"."c19"::"pg_catalog"."text", "r222"."c20"::"pg_catalog"."text", "r223"."c39", "r223"."c38" FROM "r216" AS "r222" CROSS JOIN LATERAL (SELECT "r224"."name", "r224"."start" FROM "timeback_stored"."xml_slot_reference" AS "r224" WHERE "r224"."xml" = "r222"."c17" AND "r224"."extractor" = "r222"."c18" OFFSET 0) AS "r223"("c38", "c39") OFFSET 0) AS "r221"("c79", "c80", "c81", "c82") UNION SELECT "r225"."c79", "r225"."c80", "r225"."c81", "r225"."c82" FROM (SELECT "r226"."c19"::"pg_catalog"."text", "r226"."c20"::"pg_catalog"."text", "r227"."c68", "r227"."c67" FROM "r216" AS "r226" CROSS JOIN LATERAL (SELECT "r228"."name", "r228"."start" FROM "timeback_stored"."json_slot_reference" AS "r228" WHERE "r228"."xml" = "r226"."c17" AND "r228"."extractor" = "r226"."c18" OFFSET 0) AS "r227"("c67", "c68") OFFSET 0) AS "r225"("c79", "c80", "c81", "c82"))) AS "r220"("c79", "c80", "c81", "c82") OFFSET 0) AS "r219"("c91", "c92", "c93", "c94") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r230" WHERE "r230"."package" = "r219"."c91" AND "r230"."path" = "r219"."c92" AND "r230"."start" = "r219"."c93" AND "r230"."name" = "r219"."c94" LIMIT 1) AS "r229"("c112"))) AS "r215"; IF FOUND THEN RAISE EXCEPTION 'law __version_reference_slot_in_reference_target_xijmda3rk4 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_reference_slot_in_reference_target_xijmda3rk4'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r231"."kind", "r231"."identifier" FROM "timeback_stored"."document_key" AS "r231" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r233"."kind" FROM "timeback"."__stored_2t5q6mixyv" AS "r233" WHERE "r233"."kind" = "r231"."kind" AND "r233"."identifier" = "r231"."identifier" OFFSET 0) AS "r232"("c24"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __document_key_in_current_change_2hs6vg2cto is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__document_key_in_current_change_2hs6vg2cto'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r234"."c50", "r234"."c51", "r236"."c145", "r236"."c146", "r236"."c147", "r236"."c148", "r236"."c149", "r236"."c150", "r236"."c151", "r236"."c142", "r236"."c143", "r236"."c144", "r234"."c58", "r234"."c65", "r234"."c52", "r234"."c53", "r234"."c54", "r234"."c55", "r234"."c56", "r234"."c57", "r234"."c59", "r234"."c60", "r234"."c61", "r234"."c62", "r234"."c63", "r236"."c140", "r236"."c141" FROM (SELECT "r235"."created_at", "r235"."has_metadata", "r235"."seq", "r235"."source", "r235"."standing", "r235"."tools_seq", "r235"."updated_at", "r235"."version", "r235"."has_owner", "r235"."has_tools", "r235"."identifier", "r235"."kind", "r235"."metadata_seq", "r235"."owner_seq", "r235"."prior", "r235"."revision" FROM "timeback_stored"."document_change" AS "r235" OFFSET 0) AS "r234"("c50", "c51", "c52", "c53", "c54", "c55", "c56", "c57", "c58", "c59", "c60", "c61", "c62", "c63", "c64", "c65") CROSS JOIN LATERAL (SELECT "r237"."created_at", "r237"."has_metadata", "r237"."tools_seq", "r237"."updated_at", "r237"."version", "r237"."has_owner", "r237"."has_tools", "r237"."metadata_seq", "r237"."owner_seq", "r237"."revision", "r237"."source", "r237"."standing" FROM "timeback_stored"."document_change" AS "r237" WHERE "r237"."identifier" = "r234"."c60" AND "r237"."kind" = "r234"."c61" AND "r234"."c64" = "r237"."seq" AND NOT (("r234"."c51" = "r237"."has_metadata" AND "r234"."c62" = "r237"."metadata_seq" OR "r234"."c62" = "r234"."c52") AND ("r234"."c58" = "r237"."has_owner" AND "r234"."c63" = "r237"."owner_seq" OR "r234"."c63" = "r234"."c52") AND ("r234"."c59" = "r237"."has_tools" AND "r237"."tools_seq" = "r234"."c55" OR "r234"."c52" = "r234"."c55") AND ("r234"."c50" = "r237"."created_at" OR "r234"."c53" = 1::smallint) OR "r237"."standing" = 1::smallint) OFFSET 0) AS "r236"("c140", "c141", "c142", "c143", "c144", "c145", "c146", "c147", "c148", "c149", "c150", "c151")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __change_step_check_step_after_live_continues_vmrxumgbbx is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__change_step_check_step_after_live_continues_vmrxumgbbx'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r238"."c13", "r238"."c14", "r238"."c15", "r242"."c39", "r238"."c16" FROM (SELECT "r239"."identifier", "r239"."kind", "r239"."number", "r239"."seq" FROM "timeback_stored"."document_version" AS "r239" OFFSET 0) AS "r238"("c13", "c14", "c15", "c16") CROSS JOIN LATERAL (SELECT "r241"."prior" FROM "timeback_stored"."document_change" AS "r241" WHERE "r241"."identifier" = "r238"."c13" AND "r241"."kind" = "r238"."c14" AND "r241"."seq" = "r238"."c16" OFFSET 0) AS "r240"("c24") CROSS JOIN LATERAL (SELECT "r243"."version" FROM "timeback_stored"."document_change" AS "r243" WHERE "r243"."identifier" = "r238"."c13" AND "r243"."kind" = "r238"."c14" AND "r240"."c24" = "r243"."seq" AND "r243"."version" >= "r238"."c15" OFFSET 0) AS "r242"("c39")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __version_after_check_version_after_its_predecessor_re2lwc2aqt is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__version_after_check_version_after_its_predecessor_re2lwc2aqt'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__clocked_document_change_yzplt2yldz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "refused" boolean;
BEGIN
  WITH "r1"("c1", "c2", "c3", "c4") AS ( SELECT "r3"."c1", "r3"."c2", "pg_catalog"."min"("r3"."c3"), "pg_catalog"."max"("r3"."c3") FROM (SELECT DISTINCT "r4"."identifier", "r4"."kind", "r4"."at" FROM "news" AS "r4") AS "r3"("c1", "c2", "c3") GROUP BY "r3"."c1", "r3"."c2" ), "r2"("c1", "c2", "c3", "c4") AS ( INSERT INTO "qti"."__timeback_key_head_2rcllqvhhn" AS "r5" ("identifier", "kind", "__instant", "__stamper") SELECT "r6"."c1", "r6"."c2", "r6"."c3", CASE WHEN "r6"."c3" = "qti"."__now"() THEN "pg_catalog"."pg_current_xact_id"() ELSE '0'::"pg_catalog"."xid8" END FROM "r1" AS "r6" ORDER BY "r6"."c1", "r6"."c2" ON CONFLICT ("identifier", "kind") DO UPDATE SET "__instant" = CASE WHEN "r5"."__stamper" <> "pg_catalog"."pg_current_xact_id"() AND EXCLUDED."__instant" = CASE WHEN "r5"."__stamper" = '0'::"pg_catalog"."xid8" THEN "qti"."__now"() ELSE GREATEST("qti"."__now"(), "r5"."__instant" + 1::bigint) END THEN EXCLUDED."__instant" ELSE "r5"."__instant" END, "__stamper" = CASE WHEN "r5"."__stamper" <> "pg_catalog"."pg_current_xact_id"() AND EXCLUDED."__instant" = CASE WHEN "r5"."__stamper" = '0'::"pg_catalog"."xid8" THEN "qti"."__now"() ELSE GREATEST("qti"."__now"(), "r5"."__instant" + 1::bigint) END THEN "pg_catalog"."pg_current_xact_id"() ELSE "r5"."__stamper" END WHERE "r5"."__stamper" <> "pg_catalog"."pg_current_xact_id"() OR "r5"."__instant" <> EXCLUDED."__instant" RETURNING "r5"."identifier" AS "c1", "r5"."kind" AS "c2", "r5"."__instant" AS "c3", "r5"."__stamper" AS "c4" ) SELECT EXISTS (SELECT FROM "r1" AS "r7" WHERE "r7"."c3" <> "r7"."c4") OR EXISTS (SELECT FROM (SELECT FROM "r2" AS "r9" CROSS JOIN "r1" AS "r10" WHERE "r9"."c1" = "r10"."c1" AND "r9"."c2" = "r10"."c2" AND ("r9"."c4" <> "pg_catalog"."pg_current_xact_id"() OR "r9"."c3" <> "r10"."c3") OFFSET 0) AS "r8") INTO "refused";
  IF "refused" THEN RAISE EXCEPTION 'a row of DocumentChange is inserted at an instant of DocumentChange.at its transaction did not stamp at its key' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__clocked'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'leave at out of a served insert, which stamps it; a direct writer calls its scope''s stamp function first and states the instant it returns'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__clocked_document_change_yzplt2yldz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__clock_moved_document_change_333daypqlq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "refused" boolean;
BEGIN
  IF (NEW."identifier", NEW."kind", NEW."at") <> (OLD."identifier", OLD."kind", OLD."at") THEN WITH "r1"("c1", "c2", "c3", "c4") AS ( SELECT "r3"."c1", "r3"."c2", "pg_catalog"."min"("r3"."c3"), "pg_catalog"."max"("r3"."c3") FROM (SELECT DISTINCT NEW."identifier", NEW."kind", NEW."at") AS "r3"("c1", "c2", "c3") GROUP BY "r3"."c1", "r3"."c2" ), "r2"("c1", "c2", "c3", "c4") AS ( INSERT INTO "qti"."__timeback_key_head_2rcllqvhhn" AS "r4" ("identifier", "kind", "__instant", "__stamper") SELECT "r5"."c1", "r5"."c2", "r5"."c3", CASE WHEN "r5"."c3" = "qti"."__now"() THEN "pg_catalog"."pg_current_xact_id"() ELSE '0'::"pg_catalog"."xid8" END FROM "r1" AS "r5" ORDER BY "r5"."c1", "r5"."c2" ON CONFLICT ("identifier", "kind") DO UPDATE SET "__instant" = CASE WHEN "r4"."__stamper" <> "pg_catalog"."pg_current_xact_id"() AND EXCLUDED."__instant" = CASE WHEN "r4"."__stamper" = '0'::"pg_catalog"."xid8" THEN "qti"."__now"() ELSE GREATEST("qti"."__now"(), "r4"."__instant" + 1::bigint) END THEN EXCLUDED."__instant" ELSE "r4"."__instant" END, "__stamper" = CASE WHEN "r4"."__stamper" <> "pg_catalog"."pg_current_xact_id"() AND EXCLUDED."__instant" = CASE WHEN "r4"."__stamper" = '0'::"pg_catalog"."xid8" THEN "qti"."__now"() ELSE GREATEST("qti"."__now"(), "r4"."__instant" + 1::bigint) END THEN "pg_catalog"."pg_current_xact_id"() ELSE "r4"."__stamper" END WHERE "r4"."__stamper" <> "pg_catalog"."pg_current_xact_id"() OR "r4"."__instant" <> EXCLUDED."__instant" RETURNING "r4"."identifier" AS "c1", "r4"."kind" AS "c2", "r4"."__instant" AS "c3", "r4"."__stamper" AS "c4" ) SELECT EXISTS (SELECT FROM "r1" AS "r6" WHERE "r6"."c3" <> "r6"."c4") OR EXISTS (SELECT FROM (SELECT FROM "r2" AS "r8" CROSS JOIN "r1" AS "r9" WHERE "r8"."c1" = "r9"."c1" AND "r8"."c2" = "r9"."c2" AND ("r8"."c4" <> "pg_catalog"."pg_current_xact_id"() OR "r8"."c3" <> "r9"."c3") OFFSET 0) AS "r7") INTO "refused"; IF "refused" THEN RAISE EXCEPTION 'a row of DocumentChange is moved to an instant of DocumentChange.at its transaction did not stamp at its key' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__clock_moved'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'leave at out of a served insert, which stamps it; a direct writer calls its scope''s stamp function first and states the instant it returns'::"pg_catalog"."text"; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__clock_moved_document_change_333daypqlq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__package_founding_fresh_ud6wf2fpfv"("__k1" "pg_catalog"."text"[], "__run" "pg_catalog"."uuid") RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__stale" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1", "c2") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."c1", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("package") DO SELECT RETURNING "r2"."__founder" AS "c1", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND ("r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" OR "r2"."__judged" = "__run") AS "c2" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE NOT "r4"."c2" IS TRUE INTO "__stale";
  RETURN "pg_catalog"."num_nonnulls"("__stale") = 0;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__package_founding_fresh_ud6wf2fpfv"("pg_catalog"."text"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__timeback_body_founding_fresh_2ghdptqsz5"("__k1" "pg_catalog"."bytea"[], "__run" "pg_catalog"."uuid") RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__stale" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1", "c2") AS ( INSERT INTO "qti"."__timeback_body_founding_amwskuitir" AS "r2" ("body_digest", "__founder", "__judged") SELECT DISTINCT "r3"."c1", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("body_digest") DO SELECT RETURNING "r2"."__founder" AS "c1", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND ("r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" OR "r2"."__judged" = "__run") AS "c2" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE NOT "r4"."c2" IS TRUE INTO "__stale";
  RETURN "pg_catalog"."num_nonnulls"("__stale") = 0;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__timeback_body_founding_fresh_2ghdptqsz5"("pg_catalog"."bytea"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__timeback_text_founding_fresh_2pdvzr6k34"("__k1" smallint[], "__k2" "pg_catalog"."bytea"[], "__run" "pg_catalog"."uuid") RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__stale" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1", "c2") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."c1", ("__k2")["r3"."c2"], "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND ("r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" OR "r2"."__judged" = "__run") AS "c2" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE NOT "r4"."c2" IS TRUE INTO "__stale";
  RETURN "pg_catalog"."num_nonnulls"("__stale") = 0;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__timeback_text_founding_fresh_2pdvzr6k34"(smallint[], "pg_catalog"."bytea"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__package_founding_judged_6klkrtfdcq"("__k1" "pg_catalog"."text"[], "__run" "pg_catalog"."uuid") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  WITH "r1"("c1", "c0") AS ( INSERT INTO "qti"."__package_founding_uhrajutine" AS "r2" ("package", "__founder", "__judged") SELECT DISTINCT "r3"."c1", "pg_catalog"."pg_current_xact_id"(), "__run" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("package") DO SELECT RETURNING "r2"."package" AS "c1", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" AS "c0" ) INSERT INTO "qti"."__package_founding_uhrajutine" AS "r4" ("package", "__founder", "__judged") SELECT DISTINCT "r5"."c1", "pg_catalog"."pg_current_xact_id"(), "__run" FROM "r1" AS "r5" WHERE "r5"."c0" ON CONFLICT ("package") DO UPDATE SET "__judged" = "__run" WHERE "r4"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r4"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__package_founding_judged_6klkrtfdcq"("pg_catalog"."text"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__timeback_body_founding_judged_vyephr7upd"("__k1" "pg_catalog"."bytea"[], "__run" "pg_catalog"."uuid") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  WITH "r1"("c1", "c0") AS ( INSERT INTO "qti"."__timeback_body_founding_amwskuitir" AS "r2" ("body_digest", "__founder", "__judged") SELECT DISTINCT "r3"."c1", "pg_catalog"."pg_current_xact_id"(), "__run" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("body_digest") DO SELECT RETURNING "r2"."body_digest" AS "c1", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" AS "c0" ) INSERT INTO "qti"."__timeback_body_founding_amwskuitir" AS "r4" ("body_digest", "__founder", "__judged") SELECT DISTINCT "r5"."c1", "pg_catalog"."pg_current_xact_id"(), "__run" FROM "r1" AS "r5" WHERE "r5"."c0" ON CONFLICT ("body_digest") DO UPDATE SET "__judged" = "__run" WHERE "r4"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r4"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__timeback_body_founding_judged_vyephr7upd"("pg_catalog"."bytea"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__timeback_text_founding_judged_5mesnhopw4"("__k1" smallint[], "__k2" "pg_catalog"."bytea"[], "__run" "pg_catalog"."uuid") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  WITH "r1"("c1", "c2", "c0") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."c1", ("__k2")["r3"."c2"], "pg_catalog"."pg_current_xact_id"(), "__run" FROM "pg_catalog"."unnest"("__k1") WITH ORDINALITY AS "r3"("c1", "c2") ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."extractor" AS "c1", "r2"."xml" AS "c2", "r2"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r2"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" AS "c0" ) INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r4" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r5"."c1", "r5"."c2", "pg_catalog"."pg_current_xact_id"(), "__run" FROM "r1" AS "r5" WHERE "r5"."c0" ON CONFLICT ("extractor", "xml") DO UPDATE SET "__judged" = "__run" WHERE "r4"."__founder" = "pg_catalog"."pg_current_xact_id"() AND "r4"."__judged" = '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__timeback_text_founding_judged_5mesnhopw4"(smallint[], "pg_catalog"."bytea"[], "pg_catalog"."uuid") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_change_step_check_loaded_before_stored_hfwolj6iut"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."c237", "r4"."c238", "r4"."c239", "r4"."c240", "r4"."c241", "r4"."c242", "r4"."c243", "r4"."c244", "r4"."c245", "r4"."c246", "r4"."c247", "r4"."c248", "r4"."c249", "r4"."c250", "r4"."c251", "r4"."c252", "r4"."c253", "r4"."c254", "r4"."c255", "r4"."c256", "r4"."c257", "r4"."c258", "r4"."c259", "r4"."c260", "r4"."c261", "r4"."c262", "r4"."c263" FROM (SELECT DISTINCT "r2"."c7", "r2"."c8" FROM (SELECT "r3"."c7", "r3"."c8" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r2"("c7", "c8")) AS "r1"("c9", "c10") CROSS JOIN LATERAL (SELECT "r5"."c180", "r5"."c181", "r5"."c198", "r5"."c199", "r5"."c200", "r5"."c201", "r5"."c202", "r5"."c203", "r5"."c204", "r5"."c205", "r5"."c206", "r5"."c207", "r5"."c182", "r5"."c189", "r5"."c190", "r5"."c191", "r5"."c192", "r5"."c193", "r5"."c194", "r5"."c195", "r5"."c183", "r5"."c208", "r5"."c209", "r5"."c186", "r5"."c187", "r5"."c196", "r5"."c197" FROM (WITH "r6"("c164", "c165", "c166", "c167", "c168", "c169", "c170", "c171", "c172", "c173", "c174", "c175", "c176", "c177", "c178", "c179") AS MATERIALIZED (SELECT "r8"."c66", "r8"."c67", "r8"."c68", "r8"."c69", "r8"."c70", "r8"."c71", "r8"."c72", "r8"."c73", "r8"."c74", "r8"."c75", "r8"."c76", "r8"."c77", "r8"."c78", "r8"."c79", "r8"."c80", "r8"."c81" FROM (SELECT "r9"."created_at", "r9"."has_metadata", "r9"."seq", "r9"."source", "r9"."standing", "r9"."tools_seq", "r9"."updated_at", "r9"."version", "r9"."has_owner", "r9"."has_tools", "r9"."identifier", "r9"."kind", "r9"."metadata_seq", "r9"."owner_seq", "r9"."prior", "r9"."revision" FROM "timeback_stored"."document_change" AS "r9" WHERE "r9"."identifier" = "r1"."c9" AND "r9"."kind" = "r1"."c10" OFFSET 0) AS "r8"("c66", "c67", "c68", "c69", "c70", "c71", "c72", "c73", "c74", "c75", "c76", "c77", "c78", "c79", "c80", "c81")), "r7"("c11", "c12", "c13", "c14") AS MATERIALIZED (SELECT DISTINCT "r10"."c174", "r10"."c175", "r10"."c167", "r10"."c178" FROM "r6" AS "r10") SELECT "r11"."c164", "r11"."c165", "r11"."c172", "r11"."c173", "r11"."c176", "r11"."c177", "r11"."c179", "r11"."c166", "r11"."c167", "r11"."c168", "r11"."c169", "r11"."c170", "r11"."c171", "r12"."c152", "r12"."c153", "r12"."c157", "r12"."c158", "r12"."c159", "r12"."c160", "r12"."c161", "r12"."c162", "r12"."c163", "r12"."c154", "r12"."c155", "r12"."c156", "r1"."c9", "r1"."c10" FROM "r6" AS "r11" CROSS JOIN (SELECT DISTINCT "r14"."c140", "r14"."c141", "r14"."c142", "r14"."c143", "r14"."c144", "r14"."c145", "r14"."c146", "r14"."c147", "r14"."c148", "r14"."c149", "r14"."c150", "r14"."c151", "r13"."c11", "r13"."c12", "r13"."c13", "r13"."c14" FROM "r7" AS "r13" CROSS JOIN LATERAL (SELECT "r15"."created_at", "r15"."has_metadata", "r15"."tools_seq", "r15"."updated_at", "r15"."version", "r15"."has_owner", "r15"."has_tools", "r15"."metadata_seq", "r15"."owner_seq", "r15"."revision", "r15"."source", "r15"."standing" FROM "timeback_stored"."document_change" AS "r15" WHERE "r15"."identifier" = "r13"."c11" AND "r15"."kind" = "r13"."c12" AND "r13"."c14" = "r15"."seq" AND NOT ("r15"."source" = 1::smallint OR "r13"."c13" = 0::smallint) OFFSET 0) AS "r14"("c140", "c141", "c142", "c143", "c144", "c145", "c146", "c147", "c148", "c149", "c150", "c151")) AS "r12"("c152", "c153", "c154", "c155", "c156", "c157", "c158", "c159", "c160", "c161", "c162", "c163", "c11", "c12", "c13", "c14") WHERE "r12"."c11" = "r11"."c174" AND "r12"."c12" = "r11"."c175" AND "r12"."c13" = "r11"."c167" AND "r12"."c14" = "r11"."c178") AS "r5"("c180", "c181", "c182", "c183", "c186", "c187", "c189", "c190", "c191", "c192", "c193", "c194", "c195", "c196", "c197", "c198", "c199", "c200", "c201", "c202", "c203", "c204", "c205", "c206", "c207", "c208", "c209") OFFSET 0) AS "r4"("c237", "c238", "c239", "c240", "c241", "c242", "c243", "c244", "c245", "c246", "c247", "c248", "c249", "c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260", "c261", "c262", "c263")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_change_step_check_loaded_before_stored_jeatourpjc'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_change_step_check_loaded_before_stored_hfwolj6iut"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_change_step_check_revision_rises_bwxd6bpztg"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."c237", "r4"."c238", "r4"."c239", "r4"."c240", "r4"."c241", "r4"."c242", "r4"."c243", "r4"."c244", "r4"."c245", "r4"."c246", "r4"."c247", "r4"."c248", "r4"."c249", "r4"."c250", "r4"."c251", "r4"."c252", "r4"."c253", "r4"."c254", "r4"."c255", "r4"."c256", "r4"."c257", "r4"."c258", "r4"."c259", "r4"."c260", "r4"."c261", "r4"."c262", "r4"."c263" FROM (SELECT DISTINCT "r2"."c7", "r2"."c8" FROM (SELECT "r3"."c7", "r3"."c8" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r2"("c7", "c8")) AS "r1"("c9", "c10") CROSS JOIN LATERAL (SELECT "r5"."c180", "r5"."c181", "r5"."c198", "r5"."c199", "r5"."c200", "r5"."c201", "r5"."c202", "r5"."c203", "r5"."c204", "r5"."c205", "r5"."c206", "r5"."c207", "r5"."c182", "r5"."c189", "r5"."c190", "r5"."c191", "r5"."c192", "r5"."c193", "r5"."c194", "r5"."c195", "r5"."c183", "r5"."c208", "r5"."c209", "r5"."c186", "r5"."c187", "r5"."c196", "r5"."c197" FROM (WITH "r6"("c164", "c165", "c166", "c167", "c168", "c169", "c170", "c171", "c172", "c173", "c174", "c175", "c176", "c177", "c178", "c179") AS MATERIALIZED (SELECT "r8"."c66", "r8"."c67", "r8"."c68", "r8"."c69", "r8"."c70", "r8"."c71", "r8"."c72", "r8"."c73", "r8"."c74", "r8"."c75", "r8"."c76", "r8"."c77", "r8"."c78", "r8"."c79", "r8"."c80", "r8"."c81" FROM (SELECT "r9"."created_at", "r9"."has_metadata", "r9"."seq", "r9"."source", "r9"."standing", "r9"."tools_seq", "r9"."updated_at", "r9"."version", "r9"."has_owner", "r9"."has_tools", "r9"."identifier", "r9"."kind", "r9"."metadata_seq", "r9"."owner_seq", "r9"."prior", "r9"."revision" FROM "timeback_stored"."document_change" AS "r9" WHERE "r9"."identifier" = "r1"."c9" AND "r9"."kind" = "r1"."c10" OFFSET 0) AS "r8"("c66", "c67", "c68", "c69", "c70", "c71", "c72", "c73", "c74", "c75", "c76", "c77", "c78", "c79", "c80", "c81")), "r7"("c11", "c12", "c13", "c14") AS MATERIALIZED (SELECT DISTINCT "r10"."c174", "r10"."c175", "r10"."c179", "r10"."c178" FROM "r6" AS "r10") SELECT "r11"."c164", "r11"."c165", "r11"."c172", "r11"."c173", "r11"."c176", "r11"."c177", "r11"."c179", "r11"."c166", "r11"."c167", "r11"."c168", "r11"."c169", "r11"."c170", "r11"."c171", "r12"."c152", "r12"."c153", "r12"."c157", "r12"."c158", "r12"."c159", "r12"."c160", "r12"."c161", "r12"."c162", "r12"."c163", "r12"."c154", "r12"."c155", "r12"."c156", "r1"."c9", "r1"."c10" FROM "r6" AS "r11" CROSS JOIN (SELECT DISTINCT "r14"."c140", "r14"."c141", "r14"."c142", "r14"."c143", "r14"."c144", "r14"."c145", "r14"."c146", "r14"."c147", "r14"."c148", "r14"."c149", "r14"."c150", "r14"."c151", "r13"."c11", "r13"."c12", "r13"."c13", "r13"."c14" FROM "r7" AS "r13" CROSS JOIN LATERAL (SELECT "r15"."created_at", "r15"."has_metadata", "r15"."tools_seq", "r15"."updated_at", "r15"."version", "r15"."has_owner", "r15"."has_tools", "r15"."metadata_seq", "r15"."owner_seq", "r15"."revision", "r15"."source", "r15"."standing" FROM "timeback_stored"."document_change" AS "r15" WHERE "r15"."identifier" = "r13"."c11" AND "r15"."kind" = "r13"."c12" AND "r13"."c14" = "r15"."seq" AND "r15"."revision" >= "r13"."c13" OFFSET 0) AS "r14"("c140", "c141", "c142", "c143", "c144", "c145", "c146", "c147", "c148", "c149", "c150", "c151")) AS "r12"("c152", "c153", "c154", "c155", "c156", "c157", "c158", "c159", "c160", "c161", "c162", "c163", "c11", "c12", "c13", "c14") WHERE "r12"."c11" = "r11"."c174" AND "r12"."c12" = "r11"."c175" AND "r12"."c13" = "r11"."c179" AND "r12"."c14" = "r11"."c178") AS "r5"("c180", "c181", "c182", "c183", "c186", "c187", "c189", "c190", "c191", "c192", "c193", "c194", "c195", "c196", "c197", "c198", "c199", "c200", "c201", "c202", "c203", "c204", "c205", "c206", "c207", "c208", "c209") OFFSET 0) AS "r4"("c237", "c238", "c239", "c240", "c241", "c242", "c243", "c244", "c245", "c246", "c247", "c248", "c249", "c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260", "c261", "c262", "c263")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_change_step_check_revision_rises_7mnmuhxack'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_change_step_check_revision_rises_bwxd6bpztg"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_change_step_check_step_after_live_continues_j56s3gklq6"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."c221", "r4"."c222", "r4"."c223", "r4"."c224", "r4"."c225", "r4"."c226", "r4"."c227", "r4"."c228", "r4"."c229", "r4"."c230", "r4"."c231", "r4"."c232", "r4"."c233", "r4"."c234", "r4"."c235", "r4"."c236", "r4"."c237", "r4"."c238", "r4"."c239", "r4"."c240", "r4"."c241", "r4"."c242", "r4"."c243", "r4"."c244", "r4"."c245", "r4"."c246", "r4"."c247" FROM (SELECT DISTINCT "r2"."c7", "r2"."c8" FROM (SELECT "r3"."c7", "r3"."c8" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r2"("c7", "c8")) AS "r1"("c9", "c10") CROSS JOIN LATERAL (SELECT "r5"."c62", "r5"."c63", "r7"."c157", "r7"."c158", "r7"."c159", "r7"."c160", "r7"."c161", "r7"."c162", "r7"."c163", "r7"."c154", "r7"."c155", "r7"."c156", "r5"."c70", "r5"."c77", "r5"."c64", "r5"."c65", "r5"."c66", "r5"."c67", "r5"."c68", "r5"."c69", "r5"."c71", "r1"."c9", "r1"."c10", "r5"."c74", "r5"."c75", "r7"."c152", "r7"."c153" FROM (SELECT "r6"."created_at", "r6"."has_metadata", "r6"."seq", "r6"."source", "r6"."standing", "r6"."tools_seq", "r6"."updated_at", "r6"."version", "r6"."has_owner", "r6"."has_tools", "r6"."identifier", "r6"."kind", "r6"."metadata_seq", "r6"."owner_seq", "r6"."prior", "r6"."revision" FROM "timeback_stored"."document_change" AS "r6" WHERE "r6"."identifier" = "r1"."c9" AND "r6"."kind" = "r1"."c10" OFFSET 0) AS "r5"("c62", "c63", "c64", "c65", "c66", "c67", "c68", "c69", "c70", "c71", "c72", "c73", "c74", "c75", "c76", "c77") CROSS JOIN LATERAL (SELECT "r8"."created_at", "r8"."has_metadata", "r8"."tools_seq", "r8"."updated_at", "r8"."version", "r8"."has_owner", "r8"."has_tools", "r8"."metadata_seq", "r8"."owner_seq", "r8"."revision", "r8"."source", "r8"."standing" FROM "timeback_stored"."document_change" AS "r8" WHERE "r8"."identifier" = "r5"."c72" AND "r8"."kind" = "r5"."c73" AND "r5"."c76" = "r8"."seq" AND NOT (("r5"."c63" = "r8"."has_metadata" AND "r5"."c74" = "r8"."metadata_seq" OR "r5"."c74" = "r5"."c64") AND ("r5"."c70" = "r8"."has_owner" AND "r5"."c75" = "r8"."owner_seq" OR "r5"."c75" = "r5"."c64") AND ("r5"."c71" = "r8"."has_tools" AND "r8"."tools_seq" = "r5"."c67" OR "r5"."c64" = "r5"."c67") AND ("r5"."c62" = "r8"."created_at" OR "r5"."c65" = 1::smallint) OR "r8"."standing" = 1::smallint) OFFSET 0) AS "r7"("c152", "c153", "c154", "c155", "c156", "c157", "c158", "c159", "c160", "c161", "c162", "c163") OFFSET 0) AS "r4"("c221", "c222", "c223", "c224", "c225", "c226", "c227", "c228", "c229", "c230", "c231", "c232", "c233", "c234", "c235", "c236", "c237", "c238", "c239", "c240", "c241", "c242", "c243", "c244", "c245", "c246", "c247")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_change_step_check_step_after_live_continues_62v5i7qpag'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_change_step_check_step_after_live_continues_j56s3gklq6"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_change_step_check_step_after_withdrawn_gyeu3m67kx"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."c221", "r4"."c222", "r4"."c223", "r4"."c224", "r4"."c225", "r4"."c226", "r4"."c227", "r4"."c228", "r4"."c229", "r4"."c230", "r4"."c231", "r4"."c232", "r4"."c233", "r4"."c234", "r4"."c235", "r4"."c236", "r4"."c237", "r4"."c238", "r4"."c239", "r4"."c240", "r4"."c241", "r4"."c242", "r4"."c243", "r4"."c244", "r4"."c245", "r4"."c246", "r4"."c247" FROM (SELECT DISTINCT "r2"."c7", "r2"."c8" FROM (SELECT "r3"."c7", "r3"."c8" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r2"("c7", "c8")) AS "r1"("c9", "c10") CROSS JOIN LATERAL (SELECT "r5"."c62", "r5"."c63", "r7"."c157", "r7"."c158", "r7"."c159", "r7"."c160", "r7"."c161", "r7"."c162", "r7"."c163", "r7"."c154", "r7"."c155", "r7"."c156", "r5"."c70", "r5"."c77", "r5"."c64", "r5"."c65", "r5"."c66", "r5"."c67", "r5"."c68", "r5"."c69", "r5"."c71", "r1"."c9", "r1"."c10", "r5"."c74", "r5"."c75", "r7"."c152", "r7"."c153" FROM (SELECT "r6"."created_at", "r6"."has_metadata", "r6"."seq", "r6"."source", "r6"."standing", "r6"."tools_seq", "r6"."updated_at", "r6"."version", "r6"."has_owner", "r6"."has_tools", "r6"."identifier", "r6"."kind", "r6"."metadata_seq", "r6"."owner_seq", "r6"."prior", "r6"."revision" FROM "timeback_stored"."document_change" AS "r6" WHERE "r6"."identifier" = "r1"."c9" AND "r6"."kind" = "r1"."c10" OFFSET 0) AS "r5"("c62", "c63", "c64", "c65", "c66", "c67", "c68", "c69", "c70", "c71", "c72", "c73", "c74", "c75", "c76", "c77") CROSS JOIN LATERAL (SELECT "r8"."created_at", "r8"."has_metadata", "r8"."tools_seq", "r8"."updated_at", "r8"."version", "r8"."has_owner", "r8"."has_tools", "r8"."metadata_seq", "r8"."owner_seq", "r8"."revision", "r8"."source", "r8"."standing" FROM "timeback_stored"."document_change" AS "r8" WHERE "r8"."identifier" = "r5"."c72" AND "r8"."kind" = "r5"."c73" AND "r5"."c76" = "r8"."seq" AND NOT (("r5"."c62" = "r5"."c68" OR "r5"."c65" = 1::smallint) AND ("r1"."c10" <> 2::smallint OR "r5"."c64" = "r5"."c67") AND "r5"."c74" = "r5"."c64" AND "r5"."c75" = "r5"."c64" AND "r5"."c66" = 0::smallint OR "r8"."standing" = 0::smallint) OFFSET 0) AS "r7"("c152", "c153", "c154", "c155", "c156", "c157", "c158", "c159", "c160", "c161", "c162", "c163") OFFSET 0) AS "r4"("c221", "c222", "c223", "c224", "c225", "c226", "c227", "c228", "c229", "c230", "c231", "c232", "c233", "c234", "c235", "c236", "c237", "c238", "c239", "c240", "c241", "c242", "c243", "c244", "c245", "c246", "c247")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_change_step_check_step_after_withdrawn_htj5xd7suk'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_change_step_check_step_after_withdrawn_gyeu3m67kx"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_change_step_check_updated_never_falls_xjl4uu7txn"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."c240", "r4"."c241", "r4"."c242", "r4"."c243", "r4"."c244", "r4"."c245", "r4"."c246", "r4"."c247", "r4"."c248", "r4"."c249", "r4"."c250", "r4"."c251", "r4"."c252", "r4"."c253", "r4"."c254", "r4"."c255", "r4"."c256", "r4"."c257", "r4"."c258", "r4"."c259", "r4"."c260", "r4"."c261", "r4"."c262", "r4"."c263", "r4"."c264", "r4"."c265", "r4"."c266" FROM (SELECT DISTINCT "r2"."c7", "r2"."c8" FROM (SELECT "r3"."c7", "r3"."c8" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r2"("c7", "c8")) AS "r1"("c9", "c10") CROSS JOIN LATERAL (SELECT "r5"."c183", "r5"."c184", "r5"."c201", "r5"."c202", "r5"."c203", "r5"."c204", "r5"."c205", "r5"."c206", "r5"."c207", "r5"."c208", "r5"."c209", "r5"."c210", "r5"."c185", "r5"."c192", "r5"."c193", "r5"."c194", "r5"."c195", "r5"."c196", "r5"."c197", "r5"."c198", "r5"."c186", "r5"."c211", "r5"."c212", "r5"."c189", "r5"."c190", "r5"."c199", "r5"."c200" FROM (WITH "r6"("c167", "c168", "c169", "c170", "c171", "c172", "c173", "c174", "c175", "c176", "c177", "c178", "c179", "c180", "c181", "c182") AS MATERIALIZED (SELECT "r8"."c67", "r8"."c68", "r8"."c69", "r8"."c70", "r8"."c71", "r8"."c72", "r8"."c73", "r8"."c74", "r8"."c75", "r8"."c76", "r8"."c77", "r8"."c78", "r8"."c79", "r8"."c80", "r8"."c81", "r8"."c82" FROM (SELECT "r9"."created_at", "r9"."has_metadata", "r9"."seq", "r9"."source", "r9"."standing", "r9"."tools_seq", "r9"."updated_at", "r9"."version", "r9"."has_owner", "r9"."has_tools", "r9"."identifier", "r9"."kind", "r9"."metadata_seq", "r9"."owner_seq", "r9"."prior", "r9"."revision" FROM "timeback_stored"."document_change" AS "r9" WHERE "r9"."identifier" = "r1"."c9" AND "r9"."kind" = "r1"."c10" OFFSET 0) AS "r8"("c67", "c68", "c69", "c70", "c71", "c72", "c73", "c74", "c75", "c76", "c77", "c78", "c79", "c80", "c81", "c82")), "r7"("c11", "c12", "c13", "c14", "c15") AS MATERIALIZED (SELECT DISTINCT "r10"."c177", "r10"."c178", "r10"."c173", "r10"."c170", "r10"."c181" FROM "r6" AS "r10") SELECT "r11"."c167", "r11"."c168", "r11"."c175", "r11"."c176", "r11"."c179", "r11"."c180", "r11"."c182", "r11"."c169", "r11"."c170", "r11"."c171", "r11"."c172", "r11"."c173", "r11"."c174", "r12"."c155", "r12"."c156", "r12"."c160", "r12"."c161", "r12"."c162", "r12"."c163", "r12"."c164", "r12"."c165", "r12"."c166", "r12"."c157", "r12"."c158", "r12"."c159", "r1"."c9", "r1"."c10" FROM "r6" AS "r11" CROSS JOIN (SELECT DISTINCT "r14"."c143", "r14"."c144", "r14"."c145", "r14"."c146", "r14"."c147", "r14"."c148", "r14"."c149", "r14"."c150", "r14"."c151", "r14"."c152", "r14"."c153", "r14"."c154", "r13"."c11", "r13"."c12", "r13"."c13", "r13"."c14", "r13"."c15" FROM "r7" AS "r13" CROSS JOIN LATERAL (SELECT "r15"."created_at", "r15"."has_metadata", "r15"."tools_seq", "r15"."updated_at", "r15"."version", "r15"."has_owner", "r15"."has_tools", "r15"."metadata_seq", "r15"."owner_seq", "r15"."revision", "r15"."source", "r15"."standing" FROM "timeback_stored"."document_change" AS "r15" WHERE "r15"."identifier" = "r13"."c11" AND "r15"."kind" = "r13"."c12" AND "r13"."c15" = "r15"."seq" AND NOT ("r15"."updated_at" <= "r13"."c13" OR "r13"."c14" = 1::smallint) OFFSET 0) AS "r14"("c143", "c144", "c145", "c146", "c147", "c148", "c149", "c150", "c151", "c152", "c153", "c154")) AS "r12"("c155", "c156", "c157", "c158", "c159", "c160", "c161", "c162", "c163", "c164", "c165", "c166", "c11", "c12", "c13", "c14", "c15") WHERE "r12"."c11" = "r11"."c177" AND "r12"."c12" = "r11"."c178" AND "r12"."c13" = "r11"."c173" AND "r12"."c14" = "r11"."c170" AND "r12"."c15" = "r11"."c181") AS "r5"("c183", "c184", "c185", "c186", "c189", "c190", "c192", "c193", "c194", "c195", "c196", "c197", "c198", "c199", "c200", "c201", "c202", "c203", "c204", "c205", "c206", "c207", "c208", "c209", "c210", "c211", "c212") OFFSET 0) AS "r4"("c240", "c241", "c242", "c243", "c244", "c245", "c246", "c247", "c248", "c249", "c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260", "c261", "c262", "c263", "c264", "c265", "c266")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_change_step_check_updated_never_falls_tj7ukrvly5'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_change_step_check_updated_never_falls_xjl4uu7txn"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_change_step_check_version_never_falls_7333umhzho"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."c237", "r4"."c238", "r4"."c239", "r4"."c240", "r4"."c241", "r4"."c242", "r4"."c243", "r4"."c244", "r4"."c245", "r4"."c246", "r4"."c247", "r4"."c248", "r4"."c249", "r4"."c250", "r4"."c251", "r4"."c252", "r4"."c253", "r4"."c254", "r4"."c255", "r4"."c256", "r4"."c257", "r4"."c258", "r4"."c259", "r4"."c260", "r4"."c261", "r4"."c262", "r4"."c263" FROM (SELECT DISTINCT "r2"."c7", "r2"."c8" FROM (SELECT "r3"."c7", "r3"."c8" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r2"("c7", "c8")) AS "r1"("c9", "c10") CROSS JOIN LATERAL (SELECT "r5"."c180", "r5"."c181", "r5"."c198", "r5"."c199", "r5"."c200", "r5"."c201", "r5"."c202", "r5"."c203", "r5"."c204", "r5"."c205", "r5"."c206", "r5"."c207", "r5"."c182", "r5"."c189", "r5"."c190", "r5"."c191", "r5"."c192", "r5"."c193", "r5"."c194", "r5"."c195", "r5"."c183", "r5"."c208", "r5"."c209", "r5"."c186", "r5"."c187", "r5"."c196", "r5"."c197" FROM (WITH "r6"("c164", "c165", "c166", "c167", "c168", "c169", "c170", "c171", "c172", "c173", "c174", "c175", "c176", "c177", "c178", "c179") AS MATERIALIZED (SELECT "r8"."c66", "r8"."c67", "r8"."c68", "r8"."c69", "r8"."c70", "r8"."c71", "r8"."c72", "r8"."c73", "r8"."c74", "r8"."c75", "r8"."c76", "r8"."c77", "r8"."c78", "r8"."c79", "r8"."c80", "r8"."c81" FROM (SELECT "r9"."created_at", "r9"."has_metadata", "r9"."seq", "r9"."source", "r9"."standing", "r9"."tools_seq", "r9"."updated_at", "r9"."version", "r9"."has_owner", "r9"."has_tools", "r9"."identifier", "r9"."kind", "r9"."metadata_seq", "r9"."owner_seq", "r9"."prior", "r9"."revision" FROM "timeback_stored"."document_change" AS "r9" WHERE "r9"."identifier" = "r1"."c9" AND "r9"."kind" = "r1"."c10" OFFSET 0) AS "r8"("c66", "c67", "c68", "c69", "c70", "c71", "c72", "c73", "c74", "c75", "c76", "c77", "c78", "c79", "c80", "c81")), "r7"("c11", "c12", "c13", "c14") AS MATERIALIZED (SELECT DISTINCT "r10"."c174", "r10"."c175", "r10"."c171", "r10"."c178" FROM "r6" AS "r10") SELECT "r11"."c164", "r11"."c165", "r11"."c172", "r11"."c173", "r11"."c176", "r11"."c177", "r11"."c179", "r11"."c166", "r11"."c167", "r11"."c168", "r11"."c169", "r11"."c170", "r11"."c171", "r12"."c152", "r12"."c153", "r12"."c157", "r12"."c158", "r12"."c159", "r12"."c160", "r12"."c161", "r12"."c162", "r12"."c163", "r12"."c154", "r12"."c155", "r12"."c156", "r1"."c9", "r1"."c10" FROM "r6" AS "r11" CROSS JOIN (SELECT DISTINCT "r14"."c140", "r14"."c141", "r14"."c142", "r14"."c143", "r14"."c144", "r14"."c145", "r14"."c146", "r14"."c147", "r14"."c148", "r14"."c149", "r14"."c150", "r14"."c151", "r13"."c11", "r13"."c12", "r13"."c13", "r13"."c14" FROM "r7" AS "r13" CROSS JOIN LATERAL (SELECT "r15"."created_at", "r15"."has_metadata", "r15"."tools_seq", "r15"."updated_at", "r15"."version", "r15"."has_owner", "r15"."has_tools", "r15"."metadata_seq", "r15"."owner_seq", "r15"."revision", "r15"."source", "r15"."standing" FROM "timeback_stored"."document_change" AS "r15" WHERE "r15"."identifier" = "r13"."c11" AND "r15"."kind" = "r13"."c12" AND "r13"."c14" = "r15"."seq" AND "r15"."version" > "r13"."c13" OFFSET 0) AS "r14"("c140", "c141", "c142", "c143", "c144", "c145", "c146", "c147", "c148", "c149", "c150", "c151")) AS "r12"("c152", "c153", "c154", "c155", "c156", "c157", "c158", "c159", "c160", "c161", "c162", "c163", "c11", "c12", "c13", "c14") WHERE "r12"."c11" = "r11"."c174" AND "r12"."c12" = "r11"."c175" AND "r12"."c13" = "r11"."c171" AND "r12"."c14" = "r11"."c178") AS "r5"("c180", "c181", "c182", "c183", "c186", "c187", "c189", "c190", "c191", "c192", "c193", "c194", "c195", "c196", "c197", "c198", "c199", "c200", "c201", "c202", "c203", "c204", "c205", "c206", "c207", "c208", "c209") OFFSET 0) AS "r4"("c237", "c238", "c239", "c240", "c241", "c242", "c243", "c244", "c245", "c246", "c247", "c248", "c249", "c250", "c251", "c252", "c253", "c254", "c255", "c256", "c257", "c258", "c259", "c260", "c261", "c262", "c263")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_change_step_check_version_never_falls_wpw6x56i2v'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_change_step_check_version_never_falls_7333umhzho"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_added_check_version_within_its_xv5ronuezj"("__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."c52", "r4"."c53", "r4"."c54", "r4"."c55", "r4"."c56" FROM (SELECT DISTINCT "r2"."c7", "r2"."c8" FROM (SELECT "r3"."c2", "r3"."c3" FROM "pg_catalog"."unnest"("__delta_news_document_version_5nnadv22my") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r2"("c7", "c8")) AS "r1"("c9", "c10") CROSS JOIN LATERAL (SELECT "r1"."c9", "r1"."c10", "r5"."c27", "r5"."c28", "r7"."c39" FROM (SELECT "r6"."identifier", "r6"."kind", "r6"."number", "r6"."seq" FROM "timeback_stored"."document_version" AS "r6" WHERE "r6"."identifier" = "r1"."c9" AND "r6"."kind" = "r1"."c10" OFFSET 0) AS "r5"("c25", "c26", "c27", "c28") CROSS JOIN LATERAL (SELECT "r8"."version" FROM "timeback_stored"."document_change" AS "r8" WHERE "r8"."identifier" = "r5"."c25" AND "r8"."kind" = "r5"."c26" AND "r8"."seq" = "r5"."c28" AND "r5"."c27" > "r8"."version" OFFSET 0) AS "r7"("c39") OFFSET 0) AS "r4"("c52", "c53", "c54", "c55", "c56")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_added_check_version_within_its_w62tijrb5j'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_version'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_added_check_version_within_its_xv5ronuezj"("qti"."__delta_news_document_version_5nnadv22my"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_after_check_version_after_its_oy4bv36yoe"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[], "__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c71", "r5"."c72", "r5"."c73", "r5"."c74", "r5"."c75" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c2"::"pg_catalog"."text" AS "c13", "r3"."c3" AS "c14" FROM "pg_catalog"."unnest"("__delta_news_document_version_5nnadv22my") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r4"."c7"::"pg_catalog"."text" AS "c13", "r4"."c8" AS "c14" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r1"."c15", "r1"."c16", "r6"."c33", "r10"."c57", "r6"."c34" FROM (SELECT "r7"."identifier", "r7"."kind", "r7"."number", "r7"."seq" FROM "timeback_stored"."document_version" AS "r7" WHERE "r7"."identifier" = "r1"."c15" AND "r7"."kind" = "r1"."c16" OFFSET 0) AS "r6"("c31", "c32", "c33", "c34") CROSS JOIN LATERAL (SELECT "r9"."prior" FROM "timeback_stored"."document_change" AS "r9" WHERE "r9"."identifier" = "r6"."c31" AND "r9"."kind" = "r6"."c32" AND "r9"."seq" = "r6"."c34" OFFSET 0) AS "r8"("c42") CROSS JOIN LATERAL (SELECT "r11"."version" FROM "timeback_stored"."document_change" AS "r11" WHERE "r11"."identifier" = "r6"."c31" AND "r11"."kind" = "r6"."c32" AND "r8"."c42" = "r11"."seq" AND "r11"."version" >= "r6"."c33" OFFSET 0) AS "r10"("c57") OFFSET 0) AS "r5"("c71", "c72", "c73", "c74", "c75")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'check_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_after_check_version_after_its_pguw2van54'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_after_check_version_after_its_oy4bv36yoe"("qti"."__delta_news_document_change_cc5jooit32"[], "qti"."__delta_news_document_version_5nnadv22my"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_bundled_external_reference_in_reference_do7n5hldz3"("__selection_news_document_reference_e55yyklril" "qti"."__delta_news_document_reference_ulah2f6xci"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c74", "r1"."c75", "r1"."c76", "r1"."c77" FROM (SELECT DISTINCT "r2"."c45", "r2"."c43", "r2"."c44", "r2"."c42" FROM (SELECT "r3"."c24", "r3"."c26", "r3"."c27", "r6"."c32" FROM (SELECT DISTINCT "r4"."c20", "r4"."c21", "r4"."c22", "r4"."c23" FROM (SELECT "r5"."c2", "r5"."c3", "r5"."c4", "r5"."c6" FROM "pg_catalog"."unnest"("__selection_news_document_reference_e55yyklril") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r4"("c20", "c21", "c22", "c23")) AS "r3"("c24", "c25", "c26", "c27") CROSS JOIN LATERAL (SELECT "r7"."package" FROM "timeback_stored"."package_bundle" AS "r7" WHERE "r7"."package" = "r3"."c25" OFFSET 0) AS "r6"("c32") OFFSET 0) AS "r2"("c42", "c43", "c44", "c45") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r9" WHERE "r9"."package" = "r2"."c45" AND "r9"."path" = "r2"."c43" AND "r9"."start" = "r2"."c44" AND "r9"."name" = "r2"."c42" LIMIT 1) AS "r8"("c63"))) AS "r1"("c74", "c75", "c76", "c77")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_bundled_external_reference_in_reference_2fpo2boah2'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document_reference'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_do7n5hldz3"("qti"."__delta_news_document_reference_ulah2f6xci"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_bundled_external_reference_in_reference_zcd7ekcgve"("__delta_news_package_bundle_ojx2pbqbns" "qti"."__delta_news_package_bundle_ojx2pbqbns"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c65", "r1"."c66", "r1"."c67", "r1"."c68" FROM (SELECT DISTINCT "r2"."c34", "r2"."c35", "r2"."c36", "r2"."c33" FROM (SELECT "r6"."c20", "r6"."c21", "r6"."c22", "r6"."c23" FROM (SELECT DISTINCT "r4"."c4" FROM (SELECT "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_package_bundle_ojx2pbqbns") AS "r5"("c1", "c2") OFFSET 0) AS "r4"("c4")) AS "r3"("c5") CROSS JOIN LATERAL (SELECT "r7"."name", "r7"."package", "r7"."path", "r7"."start" FROM "qti"."document_reference" AS "r7" WHERE "r7"."scope" = 2::smallint AND "r7"."package" = "r3"."c5" OFFSET 0) AS "r6"("c20", "c21", "c22", "c23") OFFSET 0) AS "r2"("c33", "c34", "c35", "c36") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r9" WHERE "r9"."package" = "r2"."c34" AND "r9"."path" = "r2"."c35" AND "r9"."start" = "r2"."c36" AND "r9"."name" = "r2"."c33" LIMIT 1) AS "r8"("c54"))) AS "r1"("c65", "c66", "c67", "c68")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_bundled_external_reference_in_reference_2fpo2boah2'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'package_bundle'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_zcd7ekcgve"("qti"."__delta_news_package_bundle_ojx2pbqbns"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_choice_rename_in_version_document_vad3gs2tx2"("__delta_news_choice_rename_o55ipjxnik" "qti"."__delta_news_choice_rename_o55ipjxnik"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c4", "r2"."c3", "r2"."c5" FROM "pg_catalog"."unnest"("__delta_news_choice_rename_o55ipjxnik") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."version_document" AS "r4" WHERE "r4"."kind" = "r1"."c7" AND "r4"."identifier" = "r1"."c8" AND "r4"."number" = "r1"."c9" AND "r4"."kind" = 0::smallint OFFSET 0) AS "r3"("c19"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_choice_rename_in_version_document_yvhlkqeh7p'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'choice_rename'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_choice_rename_in_version_document_vad3gs2tx2"("qti"."__delta_news_choice_rename_o55ipjxnik"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_content_json_in_json_slot_22nzhzmcrg"("__delta_news_content_json_t33i2353k3" "qti"."__delta_news_content_json_t33i2353k3"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c5", "r2"."c1", "r2"."c6" FROM "pg_catalog"."unnest"("__delta_news_content_json_t33i2353k3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."json_slot" AS "r4" WHERE "r4"."xml" = "r1"."c7" AND "r4"."extractor" = "r1"."c8" AND "r4"."place" = "r1"."c9" AND "r4"."fill" = 2::smallint OFFSET 0) AS "r3"("c28"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_content_json_in_json_slot_d3iwrzkpyd'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'content_json'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_content_json_in_json_slot_22nzhzmcrg"("qti"."__delta_news_content_json_t33i2353k3"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_h4pzaj4kky"("__selection_news_declaration_name_6ohsgsd4xl" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c13", "r1"."c14", "r1"."c15" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5", "r2"."c6" FROM "pg_catalog"."unnest"("__selection_news_declaration_name_6ohsgsd4xl") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."typed_declaration_name" AS "r4" WHERE "r4"."package" = "r1"."c13" AND "r4"."path" = "r1"."c14" AND "r4"."start" = "r1"."c15" OFFSET 0) AS "r3"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_declaration_name_cardinality_in_typed_c55vv7uc3x'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'declaration_name'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_h4pzaj4kky"("qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_root_in_item_mode_mzqajqfrqy"("__selection_news_document_e5yhjfynzt" "qti"."__delta_news_document_cndvxcubhg"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c10", "r1"."c11" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5" FROM "pg_catalog"."unnest"("__selection_news_document_e5yhjfynzt") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."item_mode" AS "r4" WHERE "r4"."package" = "r1"."c10" AND "r4"."path" = "r1"."c11" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_root_in_item_mode_7y7oscusjr'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_root_in_item_mode_mzqajqfrqy"("qti"."__delta_news_document_cndvxcubhg"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_root_in_test_root_tjwp2dt7zn"("__selection_news_document_s6wes5pfgi" "qti"."__delta_news_document_cndvxcubhg"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c10", "r1"."c11" FROM (SELECT DISTINCT "r2"."c4", "r2"."c5" FROM "pg_catalog"."unnest"("__selection_news_document_s6wes5pfgi") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c10", "c11") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti"."test_root" AS "r4" WHERE "r4"."package" = "r1"."c10" AND "r4"."path" = "r1"."c11" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_root_in_test_root_bqam4cfzuw'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_root_in_test_root_tjwp2dt7zn"("qti"."__delta_news_document_cndvxcubhg"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_has_metadata_metadata_seq_j3phhek3dm"("__selection_news_document_change_pveslx5lqx" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c16", "r1"."c17", "r1"."c18" FROM (SELECT DISTINCT "r2"."c8", "r2"."c7", "r2"."c13" FROM "pg_catalog"."unnest"("__selection_news_document_change_pveslx5lqx") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") WHERE "r2"."c4" = true) AS "r1"("c16", "c17", "c18") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_metadata" AS "r4" WHERE "r4"."kind" = "r1"."c16" AND "r4"."identifier" = "r1"."c17" AND "r4"."seq" = "r1"."c18" OFFSET 0) AS "r3"("c25"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_change_has_metadata_metadata_seq_udgprknp6k'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_has_metadata_metadata_seq_j3phhek3dm"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_has_owner_owner_seq_seq_in_77knd3zt3p"("__selection_news_document_change_n2bakmuet6" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c16", "r1"."c17", "r1"."c18" FROM (SELECT DISTINCT "r2"."c8", "r2"."c7", "r2"."c13" FROM "pg_catalog"."unnest"("__selection_news_document_change_n2bakmuet6") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") WHERE "r2"."c5" = true) AS "r1"("c16", "c17", "c18") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_owner" AS "r4" WHERE "r4"."kind" = "r1"."c16" AND "r4"."identifier" = "r1"."c17" AND "r4"."seq" = "r1"."c18" OFFSET 0) AS "r3"("c25"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_change_has_owner_owner_seq_seq_in_qxy3p362o6'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_has_owner_owner_seq_seq_in_77knd3zt3p"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_has_tools_seq_tools_seq_in_v4ahnbh3qe"("__selection_news_document_change_kzgnlbghml" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c16", "r1"."c17", "r1"."c18" FROM (SELECT DISTINCT "r2"."c8", "r2"."c7", "r2"."c13" FROM "pg_catalog"."unnest"("__selection_news_document_change_kzgnlbghml") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") WHERE "r2"."c6" = true) AS "r1"("c16", "c17", "c18") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."test_tools" AS "r4" WHERE "r4"."kind" = "r1"."c16" AND "r4"."identifier" = "r1"."c17" AND "r4"."seq" = "r1"."c18" OFFSET 0) AS "r3"("c25"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_change_has_tools_seq_tools_seq_in_lemkxhqwn7'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_change'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_has_tools_seq_tools_seq_in_v4ahnbh3qe"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_key_in_current_change_grt4tp2qzd"("__delta_olds_current_change_jk73epjwdx" "qti"."__delta_olds_current_change_jk73epjwdx"[], "__delta_news_document_key_fee5x2m262" "qti"."__delta_news_document_key_fee5x2m262"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c46", "r5"."c47" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c1"::"pg_catalog"."text" AS "c13", "r3"."c2" AS "c14" FROM "pg_catalog"."unnest"("__delta_news_document_key_fee5x2m262") AS "r3"("c1", "c2", "c3") UNION SELECT "r4"."c6"::"pg_catalog"."text" AS "c13", "r4"."c7" AS "c14" FROM "pg_catalog"."unnest"("__delta_olds_current_change_jk73epjwdx") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r6"."c44", "r6"."c45" FROM (SELECT "r1"."c16", "r1"."c15" FROM "timeback_stored"."document_key" AS "r7" WHERE "r7"."identifier" = "r1"."c15" AND "r7"."kind" = "r1"."c16" AND NOT EXISTS (SELECT 1 FROM (SELECT "r9"."kind" FROM "timeback"."__stored_2t5q6mixyv" AS "r9" WHERE "r9"."kind" = "r1"."c16" AND "r9"."identifier" = "r1"."c15" OFFSET 0) AS "r8"("c40")) LIMIT 1::bigint) AS "r6"("c44", "c45") OFFSET 0) AS "r5"("c46", "c47")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_key_in_current_change_3f5lmqys5q'::"pg_catalog"."text", SCHEMA = 'timeback'::"pg_catalog"."text", TABLE = '__stored_2t5q6mixyv'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_key_in_current_change_grt4tp2qzd"("qti"."__delta_olds_current_change_jk73epjwdx"[], "qti"."__delta_news_document_key_fee5x2m262"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_metadata_in_document_change_n4civosvzv"("__delta_news_document_metadata_7axn3q37wp" "qti"."__delta_news_document_metadata_7axn3q37wp"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c3" FROM "pg_catalog"."unnest"("__delta_news_document_metadata_7axn3q37wp") AS "r2"("c1", "c2", "c3", "c4", "c5")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."kind" = "r1"."c7" AND "r4"."identifier" = "r1"."c8" AND "r4"."metadata_seq" = "r1"."c9" AND "r4"."seq" = "r1"."c9" AND "r4"."has_metadata" = true OFFSET 0) AS "r3"("c32"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_metadata_in_document_change_ok6r6cn6ot'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_metadata'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_metadata_in_document_change_n4civosvzv"("qti"."__delta_news_document_metadata_7axn3q37wp"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_owner_in_document_change_gwq3iqbmam"("__delta_news_document_owner_4r6abw5oxx" "qti"."__delta_news_document_owner_4r6abw5oxx"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c4" FROM "pg_catalog"."unnest"("__delta_news_document_owner_4r6abw5oxx") AS "r2"("c1", "c2", "c3", "c4")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."kind" = "r1"."c7" AND "r4"."identifier" = "r1"."c8" AND "r4"."owner_seq" = "r1"."c9" AND "r4"."seq" = "r1"."c9" AND "r4"."has_owner" = true OFFSET 0) AS "r3"("c32"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_owner_in_document_change_dzzurreovt'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_owner'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_owner_in_document_change_gwq3iqbmam"("qti"."__delta_news_document_owner_4r6abw5oxx"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_version_content_in_version_x7i4abc56b"("__selection_news_document_version_py7jc6tsng" "qti"."__delta_news_document_version_5nnadv22my"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c16", "r1"."c17", "r1"."c18", "r1"."c19" FROM (SELECT DISTINCT "r2"."c3", "r2"."c2", "r2"."c4", "r2"."c6" FROM "pg_catalog"."unnest"("__selection_news_document_version_py7jc6tsng") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c16", "c17", "c18", "c19") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."version_document" AS "r4" WHERE "r4"."kind" = "r1"."c16" AND "r4"."identifier" = "r1"."c17" AND "r4"."number" = "r1"."c18" AND "r4"."seq" = "r1"."c19" OFFSET 0) AS "r3"("c28"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_document_version_content_in_version_document_qnm6jgafg3'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'document_version'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_version_content_in_version_x7i4abc56b"("qti"."__delta_news_document_version_5nnadv22my"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_bh7hds4lxa"("__delta_news_item_trait_xyfnau2x4s" "qti"."__delta_news_item_trait_xyfnau2x4s"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c76", "r1"."c77", "r1"."c78", "r1"."c79" FROM (SELECT DISTINCT "r2"."c45", "r2"."c46", "r2"."c47", "r2"."c44" FROM (SELECT "r3"."c15", "r6"."c31", "r6"."c32", "r6"."c33" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_trait_xyfnau2x4s") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r7"."package", "r7"."path", "r7"."start" FROM "qti"."test_member" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" OFFSET 0) AS "r6"("c31", "c32", "c33") OFFSET 0) AS "r2"("c44", "c45", "c46", "c47") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c45" AND "r9"."path" = "r2"."c46" AND "r9"."start" = "r2"."c47" AND "r9"."trait" = "r2"."c44" LIMIT 1) AS "r8"("c65"))) AS "r1"("c76", "c77", "c78", "c79")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_o6yobz577k'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_bh7hds4lxa"("qti"."__delta_news_item_trait_xyfnau2x4s"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_lbczvmvtrz"("__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c78", "r1"."c79", "r1"."c80", "r1"."c81" FROM (SELECT DISTINCT "r2"."c46", "r2"."c47", "r2"."c48", "r2"."c49" FROM (SELECT "r3"."c23", "r3"."c24", "r3"."c25", "r6"."c35" FROM (SELECT DISTINCT "r4"."c16", "r4"."c17", "r4"."c18", "r4"."c19", "r4"."c20" FROM (SELECT "r5"."c1", "r5"."c3", "r5"."c7", "r5"."c9", "r5"."c13" FROM "pg_catalog"."unnest"("__delta_news_test_member_jjgf3giy7m") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r4"("c16", "c17", "c18", "c19", "c20")) AS "r3"("c21", "c22", "c23", "c24", "c25") CROSS JOIN LATERAL (SELECT "r7"."trait" FROM "qti_traits"."__stored_o6yobz577k" AS "r7" WHERE "r7"."path" = "r3"."c21" AND "r7"."package" = "r3"."c22" OFFSET 0) AS "r6"("c35") OFFSET 0) AS "r2"("c46", "c47", "c48", "c49") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c46" AND "r9"."path" = "r2"."c47" AND "r9"."start" = "r2"."c48" AND "r9"."trait" = "r2"."c49" LIMIT 1) AS "r8"("c67"))) AS "r1"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_item_trait_in_item_ref_trait_aiz6gspjas'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'test_member'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_lbczvmvtrz"("qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_5itnvk2n2i"("__delta_news_item_ref_trait_item_ym6sfu2vmp" "qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c6" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_item_ym6sfu2vmp") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_o6yobz577k" AS "r4" WHERE "r4"."package" = "r1"."c7" AND "r4"."path" = "r1"."c8" AND "r4"."trait" = "r1"."c9" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_4nlw2ykxps'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_5itnvk2n2i"("qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_adwtyykayh"("__delta_olds_item_trait_ilrxtdubl3" "qti"."__delta_olds_item_trait_ilrxtdubl3"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c61", "r1"."c62", "r1"."c63" FROM (SELECT DISTINCT "r2"."c36", "r2"."c37", "r2"."c38" FROM (SELECT "r3"."c13", "r3"."c14", "r3"."c15" FROM (SELECT DISTINCT "r4"."c10", "r4"."c11", "r4"."c12" FROM (SELECT "r5"."c1", "r5"."c2", "r5"."c3" FROM "pg_catalog"."unnest"("__delta_olds_item_trait_ilrxtdubl3") AS "r5"("c1", "c2", "c3") OFFSET 0) AS "r4"("c10", "c11", "c12")) AS "r3"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT true FROM "qti_traits"."__stored_4nlw2ykxps" AS "r7" WHERE "r7"."item_package" = "r3"."c13" AND "r7"."document" = "r3"."c14" AND "r7"."trait" = "r3"."c15" LIMIT 1) AS "r6"("c29") OFFSET 0) AS "r2"("c36", "c37", "c38") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti_traits"."__stored_o6yobz577k" AS "r9" WHERE "r9"."package" = "r2"."c36" AND "r9"."path" = "r2"."c37" AND "r9"."trait" = "r2"."c38" LIMIT 1) AS "r8"("c52"))) AS "r1"("c61", "c62", "c63")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_item_ref_trait_item_in_item_trait_7syewoo5xi'::"pg_catalog"."text", SCHEMA = 'qti_traits'::"pg_catalog"."text", TABLE = '__stored_o6yobz577k'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_adwtyykayh"("qti"."__delta_olds_item_trait_ilrxtdubl3"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_media_o2rsgwafnx"("__selection_news_json_slot_6pgumfllmx" "qti"."__delta_news_json_slot_4flbxuf4jl"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c13", "r1"."c14", "r1"."c15" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_json_slot_6pgumfllmx") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10")) AS "r1"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."json_slot_media" AS "r4" WHERE "r4"."xml" = "r1"."c13" AND "r4"."extractor" = "r1"."c14" AND "r4"."place" = "r1"."c15" OFFSET 0) AS "r3"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_json_slot_fill_in_json_slot_media_poosthdhrp'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_media_o2rsgwafnx"("qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_reference_kfmabkt7rs"("__selection_news_json_slot_onz4i77vaq" "qti"."__delta_news_json_slot_4flbxuf4jl"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c13", "r1"."c14", "r1"."c15" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_json_slot_onz4i77vaq") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10")) AS "r1"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."json_slot_reference" AS "r4" WHERE "r4"."xml" = "r1"."c13" AND "r4"."extractor" = "r1"."c14" AND "r4"."place" = "r1"."c15" OFFSET 0) AS "r3"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_json_slot_fill_in_json_slot_reference_m6hnduqsc6'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_reference_kfmabkt7rs"("qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_fill_in_content_json_4yzyi27pnu"("__selection_news_json_slot_m2m3dtvxx3" "qti"."__delta_news_json_slot_4flbxuf4jl"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c13", "r1"."c14", "r1"."c15" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_json_slot_m2m3dtvxx3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10")) AS "r1"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."content_json" AS "r4" WHERE "r4"."xml" = "r1"."c13" AND "r4"."extractor" = "r1"."c14" AND "r4"."xml_place" = "r1"."c15" OFFSET 0) AS "r3"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_json_slot_fill_in_content_json_6felxiks34'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_fill_in_content_json_4yzyi27pnu"("qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_cwv2s7u7cl"("__selection_news_custom_operator_call_5rimulgukc" "qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c44" FROM (SELECT DISTINCT "r2"."c33" FROM (SELECT "r6"."c28" FROM (SELECT DISTINCT "r4"."c12", "r4"."c13" FROM (SELECT "r5"."c5", "r5"."c6" FROM "pg_catalog"."unnest"("__selection_news_custom_operator_call_5rimulgukc") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r4"("c12", "c13")) AS "r3"("c14", "c15") CROSS JOIN LATERAL (SELECT "r7"."source" FROM "timeback_stored"."version_document" AS "r7" WHERE "r7"."package" = "r3"."c14" AND "r7"."path" = "r3"."c15" OFFSET 0) AS "r6"("c28") OFFSET 0) AS "r2"("c33") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."source_bytes" AS "r9" WHERE "r9"."digest" = "r2"."c33" LIMIT 1) AS "r8"("c39"))) AS "r1"("c44")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_outside_graded_source_in_source_bytes_v6xgc36jed'::"pg_catalog"."text", SCHEMA = 'qti'::"pg_catalog"."text", TABLE = 'custom_operator_call'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_cwv2s7u7cl"("qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_ztybypcm7z"("__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c52" FROM (SELECT DISTINCT "r2"."c41" FROM (SELECT "r3"."c39" FROM (WITH "r4"("c34", "c35", "c36") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c8", "r8"."c9", "r8"."c13" FROM "pg_catalog"."unnest"("__delta_news_version_document_g7vg2bciuc") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c34", "r9"."c35" FROM "r4" AS "r9") SELECT "r10"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT true FROM "qti"."custom_operator_call" AS "r14" WHERE "r14"."package" = "r12"."c1" AND "r14"."path" = "r12"."c2" AND "r14"."class_name" IN ('com.alpha-1edtech.ExternalApiScore'::"pg_catalog"."text", 'com.alpha-1edtech.FRQGraderScore'::"pg_catalog"."text", 'com.alpha-1edtech.AsyncScore'::"pg_catalog"."text") LIMIT 1) AS "r13"("c33")) AS "r11"("c1", "c2") WHERE "r11"."c1" = "r10"."c34" AND "r11"."c2" = "r10"."c35") AS "r3"("c39") OFFSET 0) AS "r2"("c41") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."source_bytes" AS "r16" WHERE "r16"."digest" = "r2"."c41" LIMIT 1) AS "r15"("c47"))) AS "r1"("c52")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_outside_graded_source_in_source_bytes_v6xgc36jed'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_ztybypcm7z"("qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_test_tools_in_document_change_haeaocuqns"("__delta_news_test_tools_heymrqnsll" "qti"."__delta_news_test_tools_heymrqnsll"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c2", "r2"."c1", "r2"."c3" FROM "pg_catalog"."unnest"("__delta_news_test_tools_heymrqnsll") AS "r2"("c1", "c2", "c3", "c4")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."kind" = "r1"."c7" AND "r4"."identifier" = "r1"."c8" AND "r4"."seq" = "r1"."c9" AND "r4"."tools_seq" = "r1"."c9" AND "r4"."has_tools" = true OFFSET 0) AS "r3"("c32"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_test_tools_in_document_change_ijcwounpo6'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'test_tools'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_tools_in_document_change_haeaocuqns"("qti"."__delta_news_test_tools_heymrqnsll"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_document_in_document_version_2eom2qfr2l"("__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c9", "r1"."c10", "r1"."c11", "r1"."c12" FROM (SELECT DISTINCT "r2"."c5", "r2"."c4", "r2"."c7", "r2"."c12" FROM "pg_catalog"."unnest"("__delta_news_version_document_g7vg2bciuc") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13")) AS "r1"("c9", "c10", "c11", "c12") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."kind" FROM "timeback_stored"."document_version" AS "r4" WHERE "r4"."kind" = "r1"."c9" AND "r4"."identifier" = "r1"."c10" AND "r4"."number" = "r1"."c11" AND "r4"."seq" = "r1"."c12" AND "r4"."content" = 0::smallint OFFSET 0) AS "r3"("c36"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_document_in_document_version_xs2g7i4t37'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_document_in_document_version_2eom2qfr2l"("qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_eiumla5j2b"("__delta_news_body_slot_xpajrotgiy" "qti"."__delta_news_body_slot_xpajrotgiy"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c62", "r1"."c63", "r1"."c64" FROM (SELECT DISTINCT "r2"."c38", "r2"."c39", "r2"."c37" FROM (SELECT "r3"."c31", "r3"."c32", "r3"."c33" FROM (WITH "r4"("c28", "c29") AS MATERIALIZED (SELECT "r6"."c10", "r6"."c11" FROM (SELECT DISTINCT "r7"."c8", "r7"."c9" FROM (SELECT "r8"."c2", "r8"."c8" FROM "pg_catalog"."unnest"("__delta_news_body_slot_xpajrotgiy") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") OFFSET 0) AS "r7"("c8", "c9")) AS "r6"("c10", "c11")), "r5"("c1") AS MATERIALIZED (SELECT DISTINCT "r9"."c28" FROM "r4" AS "r9") SELECT "r10"."c29", "r11"."c26", "r11"."c27" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c24", "r13"."c25", "r12"."c1" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."body_digest" = "r12"."c1" OFFSET 0) AS "r13"("c24", "c25")) AS "r11"("c26", "c27", "c1") WHERE "r11"."c1" = "r10"."c28") AS "r3"("c31", "c32", "c33") OFFSET 0) AS "r2"("c37", "c38", "c39") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c38" AND "r16"."path" = "r2"."c39" AND "r16"."target" = "r2"."c37" LIMIT 1) AS "r15"("c53"))) AS "r1"("c62", "c63", "c64")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'body_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_eiumla5j2b"("qti"."__delta_news_body_slot_xpajrotgiy"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_3ovu5wpdkr"("__delta_news_json_slot_media_x4habsop3b" "qti"."__delta_news_json_slot_media_x4habsop3b"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c73", "r1"."c74", "r1"."c75" FROM (SELECT DISTINCT "r2"."c49", "r2"."c50", "r2"."c48" FROM (SELECT "r3"."c41", "r3"."c43", "r3"."c44" FROM (WITH "r4"("c37", "c38", "c39") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c1", "r8"."c4", "r8"."c5" FROM "pg_catalog"."unnest"("__delta_news_json_slot_media_x4habsop3b") AS "r8"("c1", "c2", "c3", "c4", "c5") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c37", "r9"."c39" FROM "r4" AS "r9") SELECT "r10"."c38", "r11"."c35", "r11"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c33", "r13"."c34", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c33", "c34")) AS "r11"("c35", "c36", "c1", "c2") WHERE "r11"."c1" = "r10"."c37" AND "r11"."c2" = "r10"."c39") AS "r3"("c41", "c43", "c44") OFFSET 0) AS "r2"("c48", "c49", "c50") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c49" AND "r16"."path" = "r2"."c50" AND "r16"."target" = "r2"."c48" LIMIT 1) AS "r15"("c64"))) AS "r1"("c73", "c74", "c75")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot_media'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_3ovu5wpdkr"("qti"."__delta_news_json_slot_media_x4habsop3b"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_qjteocjqmk"("__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (WITH "r2"("c19", "c20", "c21", "c22") AS MATERIALIZED (SELECT DISTINCT "r3"."c15", "r3"."c16", "r3"."c17", "r3"."c18" FROM (SELECT "r4"."c2", "r4"."c3", "r4"."c8", "r4"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_g7vg2bciuc") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r3"("c15", "c16", "c17", "c18")) SELECT "r5"."c125", "r5"."c126", "r5"."c127" FROM (SELECT "r6"."c116", "r6"."c117", "r6"."c118" FROM ((SELECT "r7"."c45"::"pg_catalog"."text" AS "c116", "r7"."c46"::"pg_catalog"."text" AS "c117", "r7"."c47" AS "c118" FROM (WITH "r8"("c39", "c40", "c41", "c42") AS MATERIALIZED (SELECT "r10"."c19", "r10"."c20", "r10"."c21", "r10"."c22" FROM "r2" AS "r10"), "r9"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r11"."c39", "r11"."c40" FROM "r8" AS "r11") SELECT "r12"."c41", "r12"."c42", "r13"."c38" FROM "r8" AS "r12" CROSS JOIN (SELECT DISTINCT "r15"."c37", "r14"."c1", "r14"."c2" FROM "r9" AS "r14" CROSS JOIN LATERAL (SELECT "r16"."target" FROM "timeback_stored"."xml_slot_media" AS "r16" WHERE "r16"."xml" = "r14"."c1" AND "r16"."extractor" = "r14"."c2" OFFSET 0) AS "r15"("c37")) AS "r13"("c38", "c1", "c2") WHERE "r13"."c1" = "r12"."c39" AND "r13"."c2" = "r12"."c40") AS "r7"("c45", "c46", "c47") UNION SELECT "r17"."c75"::"pg_catalog"."text" AS "c116", "r17"."c76"::"pg_catalog"."text" AS "c117", "r17"."c77" AS "c118" FROM (WITH "r18"("c69", "c70", "c71", "c72") AS MATERIALIZED (SELECT "r20"."c19", "r20"."c20", "r20"."c21", "r20"."c22" FROM "r2" AS "r20"), "r19"("c51", "c52") AS MATERIALIZED (SELECT DISTINCT "r21"."c69", "r21"."c70" FROM "r18" AS "r21") SELECT "r22"."c71", "r22"."c72", "r23"."c68" FROM "r18" AS "r22" CROSS JOIN (SELECT DISTINCT "r25"."c67", "r24"."c51", "r24"."c52" FROM "r19" AS "r24" CROSS JOIN LATERAL (SELECT "r26"."target" FROM "timeback_stored"."json_slot_media" AS "r26" WHERE "r26"."xml" = "r24"."c51" AND "r26"."extractor" = "r24"."c52" OFFSET 0) AS "r25"("c67")) AS "r23"("c68", "c51", "c52") WHERE "r23"."c51" = "r22"."c69" AND "r23"."c52" = "r22"."c70") AS "r17"("c75", "c76", "c77") UNION SELECT "r27"."c110"::"pg_catalog"."text" AS "c116", "r27"."c111"::"pg_catalog"."text" AS "c117", "r27"."c112" AS "c118" FROM (WITH "r28"("c106", "c107", "c108") AS MATERIALIZED (SELECT "r30"."c94", "r30"."c95", "r30"."c96" FROM (SELECT DISTINCT "r31"."c91", "r31"."c92", "r31"."c93" FROM (SELECT "r32"."c1", "r32"."c8", "r32"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_g7vg2bciuc") AS "r32"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r31"("c91", "c92", "c93")) AS "r30"("c94", "c95", "c96")), "r29"("c81") AS MATERIALIZED (SELECT DISTINCT "r33"."c106" FROM "r28" AS "r33") SELECT "r34"."c107", "r34"."c108", "r35"."c105" FROM "r28" AS "r34" CROSS JOIN (SELECT DISTINCT "r37"."c104", "r36"."c81" FROM "r29" AS "r36" CROSS JOIN LATERAL (SELECT "r38"."target" FROM "timeback_stored"."body_slot" AS "r38" WHERE "r38"."body_digest" = "r36"."c81" OFFSET 0) AS "r37"("c104")) AS "r35"("c105", "c81") WHERE "r35"."c81" = "r34"."c106") AS "r27"("c110", "c111", "c112"))) AS "r6"("c116", "c117", "c118") OFFSET 0) AS "r5"("c125", "c126", "c127") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r40" WHERE "r40"."package" = "r5"."c125" AND "r40"."path" = "r5"."c126" AND "r40"."target" = "r5"."c127" LIMIT 1) AS "r39"("c141"))) AS "r1"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_qjteocjqmk"("qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_media_in_media_reference_zbxeitygsx"("__delta_news_xml_slot_media_k4eldi564x" "qti"."__delta_news_xml_slot_media_k4eldi564x"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c73", "r1"."c74", "r1"."c75" FROM (SELECT DISTINCT "r2"."c49", "r2"."c50", "r2"."c48" FROM (SELECT "r3"."c41", "r3"."c43", "r3"."c44" FROM (WITH "r4"("c37", "c38", "c39") AS MATERIALIZED (SELECT "r6"."c15", "r6"."c16", "r6"."c17" FROM (SELECT DISTINCT "r7"."c12", "r7"."c13", "r7"."c14" FROM (SELECT "r8"."c1", "r8"."c4", "r8"."c5" FROM "pg_catalog"."unnest"("__delta_news_xml_slot_media_k4eldi564x") AS "r8"("c1", "c2", "c3", "c4", "c5") OFFSET 0) AS "r7"("c12", "c13", "c14")) AS "r6"("c15", "c16", "c17")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c37", "r9"."c39" FROM "r4" AS "r9") SELECT "r10"."c38", "r11"."c35", "r11"."c36" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c33", "r13"."c34", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c33", "c34")) AS "r11"("c35", "c36", "c1", "c2") WHERE "r11"."c1" = "r10"."c37" AND "r11"."c2" = "r10"."c39") AS "r3"("c41", "c43", "c44") OFFSET 0) AS "r2"("c48", "c49", "c50") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."media_reference" AS "r16" WHERE "r16"."package" = "r2"."c49" AND "r16"."path" = "r2"."c50" AND "r16"."target" = "r2"."c48" LIMIT 1) AS "r15"("c64"))) AS "r1"("c73", "c74", "c75")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_media_in_media_reference_tmbp2fwqwg'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot_media'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_media_in_media_reference_zbxeitygsx"("qti"."__delta_news_xml_slot_media_k4eldi564x"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_d4q74pos7o"("__delta_news_json_slot_reference_clhtcvsqvd" "qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c88", "r1"."c89", "r1"."c90", "r1"."c91" FROM (SELECT DISTINCT "r2"."c58", "r2"."c59", "r2"."c57", "r2"."c56" FROM (SELECT "r3"."c47", "r3"."c48", "r3"."c50", "r3"."c51" FROM (WITH "r4"("c42", "c43", "c44", "c45") AS MATERIALIZED (SELECT "r6"."c19", "r6"."c20", "r6"."c21", "r6"."c22" FROM (SELECT DISTINCT "r7"."c15", "r7"."c16", "r7"."c17", "r7"."c18" FROM (SELECT "r8"."c1", "r8"."c3", "r8"."c5", "r8"."c6" FROM "pg_catalog"."unnest"("__delta_news_json_slot_reference_clhtcvsqvd") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r7"("c15", "c16", "c17", "c18")) AS "r6"("c19", "c20", "c21", "c22")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c42", "r9"."c45" FROM "r4" AS "r9") SELECT "r10"."c43", "r10"."c44", "r11"."c40", "r11"."c41" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c38", "r13"."c39", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c38", "c39")) AS "r11"("c40", "c41", "c1", "c2") WHERE "r11"."c1" = "r10"."c42" AND "r11"."c2" = "r10"."c45") AS "r3"("c47", "c48", "c50", "c51") OFFSET 0) AS "r2"("c56", "c57", "c58", "c59") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r16" WHERE "r16"."package" = "r2"."c58" AND "r16"."path" = "r2"."c59" AND "r16"."start" = "r2"."c57" AND "r16"."name" = "r2"."c56" LIMIT 1) AS "r15"("c77"))) AS "r1"("c88", "c89", "c90", "c91")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_reference_slot_in_reference_target_3xgceqleic'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'json_slot_reference'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_d4q74pos7o"("qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_btb6ecphoh"("__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (WITH "r2"("c17", "c18", "c19", "c20") AS MATERIALIZED (SELECT DISTINCT "r3"."c13", "r3"."c14", "r3"."c15", "r3"."c16" FROM (SELECT "r4"."c2", "r4"."c3", "r4"."c8", "r4"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_g7vg2bciuc") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r3"("c13", "c14", "c15", "c16")) SELECT "r5"."c91", "r5"."c92", "r5"."c93", "r5"."c94" FROM (SELECT "r6"."c79", "r6"."c80", "r6"."c81", "r6"."c82" FROM ((SELECT "r7"."c79", "r7"."c80", "r7"."c81", "r7"."c82" FROM (SELECT "r8"."c19"::"pg_catalog"."text", "r8"."c20"::"pg_catalog"."text", "r9"."c39", "r9"."c38" FROM "r2" AS "r8" CROSS JOIN LATERAL (SELECT "r10"."name", "r10"."start" FROM "timeback_stored"."xml_slot_reference" AS "r10" WHERE "r10"."xml" = "r8"."c17" AND "r10"."extractor" = "r8"."c18" OFFSET 0) AS "r9"("c38", "c39") OFFSET 0) AS "r7"("c79", "c80", "c81", "c82") UNION SELECT "r11"."c79", "r11"."c80", "r11"."c81", "r11"."c82" FROM (SELECT "r12"."c19"::"pg_catalog"."text", "r12"."c20"::"pg_catalog"."text", "r13"."c68", "r13"."c67" FROM "r2" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."name", "r14"."start" FROM "timeback_stored"."json_slot_reference" AS "r14" WHERE "r14"."xml" = "r12"."c17" AND "r14"."extractor" = "r12"."c18" OFFSET 0) AS "r13"("c67", "c68") OFFSET 0) AS "r11"("c79", "c80", "c81", "c82"))) AS "r6"("c79", "c80", "c81", "c82") OFFSET 0) AS "r5"("c91", "c92", "c93", "c94") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r16" WHERE "r16"."package" = "r5"."c91" AND "r16"."path" = "r5"."c92" AND "r16"."start" = "r5"."c93" AND "r16"."name" = "r5"."c94" LIMIT 1) AS "r15"("c112"))) AS "r1"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_reference_slot_in_reference_target_3xgceqleic'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_btb6ecphoh"("qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_vvwg7cx6tx"("__delta_news_xml_slot_reference_bdgnjjooia" "qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c88", "r1"."c89", "r1"."c90", "r1"."c91" FROM (SELECT DISTINCT "r2"."c58", "r2"."c59", "r2"."c57", "r2"."c56" FROM (SELECT "r3"."c47", "r3"."c48", "r3"."c50", "r3"."c51" FROM (WITH "r4"("c42", "c43", "c44", "c45") AS MATERIALIZED (SELECT "r6"."c19", "r6"."c20", "r6"."c21", "r6"."c22" FROM (SELECT DISTINCT "r7"."c15", "r7"."c16", "r7"."c17", "r7"."c18" FROM (SELECT "r8"."c1", "r8"."c3", "r8"."c5", "r8"."c6" FROM "pg_catalog"."unnest"("__delta_news_xml_slot_reference_bdgnjjooia") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") OFFSET 0) AS "r7"("c15", "c16", "c17", "c18")) AS "r6"("c19", "c20", "c21", "c22")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c42", "r9"."c45" FROM "r4" AS "r9") SELECT "r10"."c43", "r10"."c44", "r11"."c40", "r11"."c41" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c38", "r13"."c39", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."package", "r14"."path" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."extractor" = "r12"."c1" AND "r14"."digest" = "r12"."c2" OFFSET 0) AS "r13"("c38", "c39")) AS "r11"("c40", "c41", "c1", "c2") WHERE "r11"."c1" = "r10"."c42" AND "r11"."c2" = "r10"."c45") AS "r3"("c47", "c48", "c50", "c51") OFFSET 0) AS "r2"("c56", "c57", "c58", "c59") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."reference_target" AS "r16" WHERE "r16"."package" = "r2"."c58" AND "r16"."path" = "r2"."c59" AND "r16"."start" = "r2"."c57" AND "r16"."name" = "r2"."c56" LIMIT 1) AS "r15"("c77"))) AS "r1"("c88", "c89", "c90", "c91")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_reference_slot_in_reference_target_3xgceqleic'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot_reference'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_vvwg7cx6tx"("qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_2commoksxw"("__delta_news_reference_target_l22tgropod" "qti"."__delta_news_reference_target_l22tgropod"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c89", "r1"."c90", "r1"."c91", "r1"."c92" FROM (SELECT DISTINCT "r2"."c58", "r2"."c59", "r2"."c57", "r2"."c56" FROM (SELECT "r3"."c46", "r3"."c49", "r3"."c50", "r3"."c51" FROM (WITH "r4"("c42", "c43", "c44", "c45") AS MATERIALIZED (SELECT "r6"."c19", "r6"."c20", "r6"."c21", "r6"."c22" FROM (SELECT DISTINCT "r7"."c15", "r7"."c16", "r7"."c17", "r7"."c18" FROM (SELECT "r8"."c3", "r8"."c4", "r8"."c5", "r8"."c9" FROM "pg_catalog"."unnest"("__delta_news_reference_target_l22tgropod") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") OFFSET 0) AS "r7"("c15", "c16", "c17", "c18")) AS "r6"("c19", "c20", "c21", "c22")), "r5"("c1", "c2") AS MATERIALIZED (SELECT DISTINCT "r9"."c43", "r9"."c44" FROM "r4" AS "r9") SELECT "r10"."c42", "r10"."c45", "r11"."c40", "r11"."c41" FROM "r4" AS "r10" CROSS JOIN (SELECT DISTINCT "r13"."c38", "r13"."c39", "r12"."c1", "r12"."c2" FROM "r5" AS "r12" CROSS JOIN LATERAL (SELECT "r14"."digest", "r14"."extractor" FROM "timeback_stored"."version_document" AS "r14" WHERE "r14"."package" = "r12"."c1" AND "r14"."path" = "r12"."c2" OFFSET 0) AS "r13"("c38", "c39")) AS "r11"("c40", "c41", "c1", "c2") WHERE "r11"."c1" = "r10"."c43" AND "r11"."c2" = "r10"."c44") AS "r3"("c46", "c49", "c50", "c51") OFFSET 0) AS "r2"("c56", "c57", "c58", "c59") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."xml_slot_reference" AS "r16" WHERE "r16"."xml" = "r2"."c58" AND "r16"."extractor" = "r2"."c59" AND "r16"."start" = "r2"."c57" AND "r16"."name" = "r2"."c56" LIMIT 1) AS "r15"("c78"))) AS "r1"("c89", "c90", "c91", "c92")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_target_in_xml_slot_reference_fy6wedxhdl'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'reference_target'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_2commoksxw"("qti"."__delta_news_reference_target_l22tgropod"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_epcyk4pxbg"("__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c78", "r1"."c79", "r1"."c80", "r1"."c81" FROM (SELECT DISTINCT "r2"."c45", "r2"."c46", "r2"."c48", "r2"."c47" FROM (SELECT "r3"."c17", "r3"."c18", "r6"."c33", "r6"."c34" FROM (SELECT DISTINCT "r4"."c13", "r4"."c14", "r4"."c15", "r4"."c16" FROM (SELECT "r5"."c2", "r5"."c3", "r5"."c8", "r5"."c9" FROM "pg_catalog"."unnest"("__delta_news_version_document_g7vg2bciuc") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") OFFSET 0) AS "r4"("c13", "c14", "c15", "c16")) AS "r3"("c17", "c18", "c19", "c20") CROSS JOIN LATERAL (SELECT "r7"."name", "r7"."start" FROM "timeback_stored"."reference_target" AS "r7" WHERE "r7"."package" = "r3"."c19" AND "r7"."path" = "r3"."c20" OFFSET 0) AS "r6"("c33", "c34") OFFSET 0) AS "r2"("c45", "c46", "c47", "c48") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."xml_slot_reference" AS "r9" WHERE "r9"."xml" = "r2"."c45" AND "r9"."extractor" = "r2"."c46" AND "r9"."start" = "r2"."c48" AND "r9"."name" = "r2"."c47" LIMIT 1) AS "r8"("c67"))) AS "r1"("c78", "c79", "c80", "c81")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_version_target_in_xml_slot_reference_fy6wedxhdl'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'version_document'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_epcyk4pxbg"("qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_media_cf3o7g34hj"("__selection_news_xml_slot_noxrtmu7nh" "qti"."__delta_news_xml_slot_og5tptdwrd"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c13", "r1"."c14", "r1"."c15" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_xml_slot_noxrtmu7nh") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10")) AS "r1"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."xml_slot_media" AS "r4" WHERE "r4"."xml" = "r1"."c13" AND "r4"."extractor" = "r1"."c14" AND "r4"."place" = "r1"."c15" OFFSET 0) AS "r3"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_xml_slot_fill_in_xml_slot_media_2my3ek3ekd'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_media_cf3o7g34hj"("qti"."__delta_news_xml_slot_og5tptdwrd"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_reference_6llabnho5x"("__selection_news_xml_slot_5rdlr2nczr" "qti"."__delta_news_xml_slot_og5tptdwrd"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c13", "r1"."c14", "r1"."c15" FROM (SELECT DISTINCT "r2"."c10", "r2"."c3", "r2"."c7" FROM "pg_catalog"."unnest"("__selection_news_xml_slot_5rdlr2nczr") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10")) AS "r1"("c13", "c14", "c15") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."xml" FROM "timeback_stored"."xml_slot_reference" AS "r4" WHERE "r4"."xml" = "r1"."c13" AND "r4"."extractor" = "r1"."c14" AND "r4"."place" = "r1"."c15" OFFSET 0) AS "r3"("c22"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_xml_slot_fill_in_xml_slot_reference_zdj267dxuu'::"pg_catalog"."text", SCHEMA = 'timeback_stored'::"pg_catalog"."text", TABLE = 'xml_slot'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_reference_6llabnho5x"("qti"."__delta_news_xml_slot_og5tptdwrd"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_ngp2bohp65"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__selection_news_document_e5yhjfynzt" "qti"."__delta_news_document_cndvxcubhg"[];
  "__selection_news_document_s6wes5pfgi" "qti"."__delta_news_document_cndvxcubhg"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_document_cndvxcubhg"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_cndvxcubhg" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[];
  SELECT '{}'::"qti"."__delta_news_document_cndvxcubhg"[] AS "c1", '{}'::"qti"."__delta_news_document_cndvxcubhg"[] AS "c2" INTO "__selection_news_document_e5yhjfynzt", "__selection_news_document_s6wes5pfgi";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r2"."root" AS "c1", "pg_catalog"."array_agg"(("r2"."digest", "r2"."extractor", "r2"."identifier", "r2"."package", "r2"."path", "r2"."root", "r2"."__count")::"qti"."__delta_news_document_cndvxcubhg") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_document_cndvxcubhg") AS "r2" WHERE "r2"."root" IN (0::smallint, 2::smallint) GROUP BY "r2"."root" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_document_e5yhjfynzt" := "__group_rows_1"; WHEN 2::smallint THEN "__selection_news_document_s6wes5pfgi" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_document_e5yhjfynzt") > 0 THEN PERFORM "qti"."__judge_document_root_in_item_mode_mzqajqfrqy"("__selection_news_document_e5yhjfynzt"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_s6wes5pfgi") > 0 THEN PERFORM "qti"."__judge_document_root_in_test_root_tjwp2dt7zn"("__selection_news_document_s6wes5pfgi"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_ngp2bohp65"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_trait_il6ghh5bow"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_item_trait_xyfnau2x4s" "qti"."__delta_news_item_trait_xyfnau2x4s"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_item_trait_xyfnau2x4s" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n156785010945531_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_xyfnau2x4s"[];
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_xyfnau2x4s") > 0 THEN PERFORM "qti"."__judge_item_ref_item_trait_in_item_ref_trait_bh7hds4lxa"("__delta_news_item_trait_xyfnau2x4s"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_il6ghh5bow"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_trait_vl6lmvgiyr"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_olds_item_trait_ilrxtdubl3" "qti"."__delta_olds_item_trait_ilrxtdubl3"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_olds_item_trait_ilrxtdubl3" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n156785010945531_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_item_trait_ilrxtdubl3"[];
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_ilrxtdubl3") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_adwtyykayh"("__delta_olds_item_trait_ilrxtdubl3"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_trait_vl6lmvgiyr"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_body_slot_7xbj3fnaom"() RETURNS SETOF "qti"."__judge_netted_body_slot_nwoyntpbt3"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_body_slot_xpajrotgiy" "qti"."__delta_news_body_slot_xpajrotgiy"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_body_slot_xpajrotgiy" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_body_slot_xpajrotgiy"[];
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_xpajrotgiy") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10")::"qti"."__delta_news_body_slot_xpajrotgiy"), '{}'::"qti"."__delta_news_body_slot_xpajrotgiy"[]) FROM (SELECT "r3"."after", "r3"."body_digest", "r3"."encoding", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."body_digest", "r3"."place", "r3"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."body_digest", "r3"."place", "r3"."target" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_body_slot_xpajrotgiy") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12") WHERE "r2"."c11" > 0::bigint AND "r2"."c12" = 1::bigint INTO "__delta_news_body_slot_xpajrotgiy"; END IF;
  RETURN QUERY SELECT "__delta_news_body_slot_xpajrotgiy" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_body_slot_7xbj3fnaom"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_body_slot_altes2z3ps"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_body_slot_xpajrotgiy" "qti"."__delta_news_body_slot_xpajrotgiy"[];
BEGIN
  IF 976889092187559::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_body_slot_7xbj3fnaom"() AS "r1"("c1") INTO "__delta_news_body_slot_xpajrotgiy"; ELSE "__delta_news_body_slot_xpajrotgiy" := '{}'::"qti"."__delta_news_body_slot_xpajrotgiy"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_xpajrotgiy") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_eiumla5j2b"("__delta_news_body_slot_xpajrotgiy"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_body_slot_altes2z3ps"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_4vcchrs2dr"() RETURNS SETOF "qti"."__judge_netted_canonical_232_fa_50_baa_3182_ee_3ycsu7rquv"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d645328549342482_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  IF "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM (SELECT "r3"."package", "r3"."path", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path" ORDER BY "r3"."__count") FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") AS "r3") AS "r2"("c1", "c2", "c3", "c4") WHERE "r2"."c3" < 0::bigint AND "r2"."c4" = 1::bigint INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[]) FROM (SELECT "r5"."package", "r5"."path", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5") WHERE "r4"."c4" > 0::bigint AND "r4"."c5" = 1::bigint INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"; END IF;
  RETURN QUERY SELECT "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_4vcchrs2dr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_choice_rename_dxlouje7py"() RETURNS SETOF "qti"."__judge_netted_choice_rename_q2hqltib5p"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_choice_rename_o55ipjxnik" "qti"."__delta_news_choice_rename_o55ipjxnik"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_choice_rename_o55ipjxnik" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_choice_rename_o55ipjxnik"[];
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_o55ipjxnik") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9")::"qti"."__delta_news_choice_rename_o55ipjxnik"), '{}'::"qti"."__delta_news_choice_rename_o55ipjxnik"[]) FROM (SELECT "r3"."forward", "r3"."fresh", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."old", "r3"."response", "r3"."set", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."number", "r3"."fresh"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."number", "r3"."fresh" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_choice_rename_o55ipjxnik") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") WHERE "r2"."c10" > 0::bigint AND "r2"."c11" = 1::bigint INTO "__delta_news_choice_rename_o55ipjxnik"; END IF;
  RETURN QUERY SELECT "__delta_news_choice_rename_o55ipjxnik" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_choice_rename_dxlouje7py"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_choice_rename_rnqrls2g7c"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_choice_rename_o55ipjxnik" "qti"."__delta_news_choice_rename_o55ipjxnik"[];
BEGIN
  IF 816925324135042::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_choice_rename_dxlouje7py"() AS "r1"("c1") INTO "__delta_news_choice_rename_o55ipjxnik"; ELSE "__delta_news_choice_rename_o55ipjxnik" := '{}'::"qti"."__delta_news_choice_rename_o55ipjxnik"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_o55ipjxnik") > 0 THEN PERFORM "qti"."__judge_choice_rename_in_version_document_vad3gs2tx2"("__delta_news_choice_rename_o55ipjxnik"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_choice_rename_rnqrls2g7c"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_content_json_irbyu5cgxv"() RETURNS SETOF "qti"."__judge_netted_content_json_s347pb7cq6"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_content_json_t33i2353k3" "qti"."__delta_news_content_json_t33i2353k3"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_content_json_t33i2353k3" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_content_json_t33i2353k3"[];
  IF "pg_catalog"."cardinality"("__delta_news_content_json_t33i2353k3") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8")::"qti"."__delta_news_content_json_t33i2353k3"), '{}'::"qti"."__delta_news_content_json_t33i2353k3"[]) FROM (SELECT "r3"."extractor", "r3"."octets", "r3"."slots", "r3"."text", "r3"."xml", "r3"."xml_place", "r3"."xml_slots", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."xml_place"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."xml_place" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_content_json_t33i2353k3") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r2"."c9" > 0::bigint AND "r2"."c10" = 1::bigint INTO "__delta_news_content_json_t33i2353k3"; END IF;
  RETURN QUERY SELECT "__delta_news_content_json_t33i2353k3" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_content_json_irbyu5cgxv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_content_json_4qyklmmomc"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_content_json_t33i2353k3" "qti"."__delta_news_content_json_t33i2353k3"[];
BEGIN
  IF 695810548017804::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_content_json_irbyu5cgxv"() AS "r1"("c1") INTO "__delta_news_content_json_t33i2353k3"; ELSE "__delta_news_content_json_t33i2353k3" := '{}'::"qti"."__delta_news_content_json_t33i2353k3"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_content_json_t33i2353k3") > 0 THEN PERFORM "qti"."__judge_content_json_in_json_slot_22nzhzmcrg"("__delta_news_content_json_t33i2353k3"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_content_json_4qyklmmomc"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_current_change_rm6d4ogqra"() RETURNS SETOF "qti"."__judge_netted_current_change_ocnrehopj3"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_olds_current_change_jk73epjwdx" "qti"."__delta_olds_current_change_jk73epjwdx"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_olds_current_change_jk73epjwdx" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d4495355096947_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_current_change_jk73epjwdx"[];
  RETURN QUERY SELECT "__delta_olds_current_change_jk73epjwdx" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_current_change_rm6d4ogqra"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_custom_operator_call_z2ptg5llde"() RETURNS SETOF "qti"."__judge_netted_custom_operator_call_dgqrs3su6n"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_custom_operator_call_5mxxqd4iav" "qti"."__delta_news_custom_operator_call_5mxxqd4iav"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_custom_operator_call_5mxxqd4iav" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[];
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_5mxxqd4iav") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8")::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"), '{}'::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) FROM (SELECT "r3"."class_name", "r3"."element_children", "r3"."has_open_attribute", "r3"."language", "r3"."package", "r3"."path", "r3"."start", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."class_name"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."class_name" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_custom_operator_call_5mxxqd4iav") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r2"."c9" > 0::bigint AND "r2"."c10" = 1::bigint INTO "__delta_news_custom_operator_call_5mxxqd4iav"; END IF;
  RETURN QUERY SELECT "__delta_news_custom_operator_call_5mxxqd4iav" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_custom_operator_call_z2ptg5llde"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_custom_operator_call_lij43zegsy"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_custom_operator_call_5mxxqd4iav" "qti"."__delta_news_custom_operator_call_5mxxqd4iav"[];
  "__selection_news_custom_operator_call_5rimulgukc" "qti"."__delta_news_custom_operator_call_5mxxqd4iav"[];
BEGIN
  IF 882442512396808::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_custom_operator_call_z2ptg5llde"() AS "r1"("c1") INTO "__delta_news_custom_operator_call_5mxxqd4iav"; ELSE "__delta_news_custom_operator_call_5mxxqd4iav" := '{}'::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."class_name", "r2"."element_children", "r2"."has_open_attribute", "r2"."language", "r2"."package", "r2"."path", "r2"."start", "r2"."__count")::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"), '{}'::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) FROM "pg_catalog"."unnest"("__delta_news_custom_operator_call_5mxxqd4iav") AS "r2" WHERE "r2"."class_name" IN ('com.alpha-1edtech.ExternalApiScore'::"pg_catalog"."text", 'com.alpha-1edtech.FRQGraderScore'::"pg_catalog"."text", 'com.alpha-1edtech.AsyncScore'::"pg_catalog"."text") INTO "__selection_news_custom_operator_call_5rimulgukc";
  IF "pg_catalog"."cardinality"("__selection_news_custom_operator_call_5rimulgukc") > 0 THEN PERFORM "qti"."__judge_outside_graded_source_in_source_bytes_cwv2s7u7cl"("__selection_news_custom_operator_call_5rimulgukc"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_custom_operator_call_lij43zegsy"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_declaration_name_4awtke6p5f"() RETURNS SETOF "qti"."__judge_netted_declaration_name_oa7pnmnzfw"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_declaration_name_jq2ivm2j4r" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_jq2ivm2j4r") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM (SELECT "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."cardinality"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."cardinality" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_jq2ivm2j4r") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_declaration_name_jq2ivm2j4r"; END IF;
  RETURN QUERY SELECT "__delta_news_declaration_name_jq2ivm2j4r" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_declaration_name_4awtke6p5f"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_declaration_name_2b4c2qm4yk"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  "__selection_news_declaration_name_6ohsgsd4xl" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
BEGIN
  IF 1004075745557038::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_declaration_name_4awtke6p5f"() AS "r1"("c1") INTO "__delta_news_declaration_name_jq2ivm2j4r"; ELSE "__delta_news_declaration_name_jq2ivm2j4r" := '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."cardinality", "r2"."declaration_kind", "r2"."identifier", "r2"."package", "r2"."path", "r2"."start", "r2"."__count")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_jq2ivm2j4r") AS "r2" WHERE "r2"."cardinality" <> 3::smallint INTO "__selection_news_declaration_name_6ohsgsd4xl";
  IF "pg_catalog"."cardinality"("__selection_news_declaration_name_6ohsgsd4xl") > 0 THEN PERFORM "qti"."__judge_declaration_name_cardinality_in_typed_h4pzaj4kky"("__selection_news_declaration_name_6ohsgsd4xl"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_declaration_name_2b4c2qm4yk"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_e4wb7uo5xm"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_cndvxcubhg" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_cndvxcubhg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM (SELECT "r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."root"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."root" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_cndvxcubhg") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_document_cndvxcubhg"; END IF;
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n222184018397575_a'::"pg_catalog"."text", "__delta_news_document_cndvxcubhg"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_e4wb7uo5xm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_change_k4y5lkztgl"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_change_cc5jooit32" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c11", "r2"."c12", "r2"."c13", "r2"."c14", "r2"."c15", "r2"."c16", "r2"."c17", "r2"."c18", "r2"."c19")::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM (SELECT "r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."at", "r3"."created_at", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."at", "r3"."created_at", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18", "c19", "c20", "c21") WHERE "r2"."c20" > 0::bigint AND "r2"."c21" = 1::bigint INTO "__delta_news_document_change_cc5jooit32"; END IF;
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n779991748620205_a'::"pg_catalog"."text", "__delta_news_document_change_cc5jooit32"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_change_k4y5lkztgl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_key_a5savbwrnj"() RETURNS SETOF "qti"."__judge_netted_document_key_uccixrlp2l"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_key_fee5x2m262" "qti"."__delta_news_document_key_fee5x2m262"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_key_fee5x2m262" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_key_fee5x2m262"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_key_fee5x2m262") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4")::"qti"."__delta_news_document_key_fee5x2m262"), '{}'::"qti"."__delta_news_document_key_fee5x2m262"[]) FROM (SELECT "r3"."identifier", "r3"."kind", "r3"."name", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_key_fee5x2m262") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6") WHERE "r2"."c5" > 0::bigint AND "r2"."c6" = 1::bigint INTO "__delta_news_document_key_fee5x2m262"; END IF;
  RETURN QUERY SELECT "__delta_news_document_key_fee5x2m262" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_key_a5savbwrnj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_current_change_gtvwvwkkxw"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_olds_current_change_jk73epjwdx" "qti"."__delta_olds_current_change_jk73epjwdx"[];
  "__delta_news_document_key_fee5x2m262" "qti"."__delta_news_document_key_fee5x2m262"[];
BEGIN
  IF 4495355096947::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_current_change_rm6d4ogqra"() AS "r1"("c1") INTO "__delta_olds_current_change_jk73epjwdx"; ELSE "__delta_olds_current_change_jk73epjwdx" := '{}'::"qti"."__delta_olds_current_change_jk73epjwdx"[]; END IF;
  IF 1043683052262471::bigint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "qti"."__judge_net_document_key_a5savbwrnj"() AS "r2"("c1") INTO "__delta_news_document_key_fee5x2m262"; ELSE "__delta_news_document_key_fee5x2m262" := '{}'::"qti"."__delta_news_document_key_fee5x2m262"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_jk73epjwdx") > 0 OR "pg_catalog"."cardinality"("__delta_news_document_key_fee5x2m262") > 0 THEN PERFORM "qti"."__judge_document_key_in_current_change_grt4tp2qzd"("__delta_olds_current_change_jk73epjwdx", "__delta_news_document_key_fee5x2m262"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_current_change_gtvwvwkkxw"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_metadata_5p22xmt7vp"() RETURNS SETOF "qti"."__judge_netted_document_metadata_xjzlblqjku"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_metadata_7axn3q37wp" "qti"."__delta_news_document_metadata_7axn3q37wp"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_metadata_7axn3q37wp" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_metadata_7axn3q37wp"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_7axn3q37wp") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6")::"qti"."__delta_news_document_metadata_7axn3q37wp"), '{}'::"qti"."__delta_news_document_metadata_7axn3q37wp"[]) FROM (SELECT "r3"."identifier", "r3"."kind", "r3"."seq", "r3"."strings", "r3"."value", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."seq" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_metadata_7axn3q37wp") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r2"."c7" > 0::bigint AND "r2"."c8" = 1::bigint INTO "__delta_news_document_metadata_7axn3q37wp"; END IF;
  RETURN QUERY SELECT "__delta_news_document_metadata_7axn3q37wp" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_metadata_5p22xmt7vp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_metadata_t4r6qebp7e"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_metadata_7axn3q37wp" "qti"."__delta_news_document_metadata_7axn3q37wp"[];
BEGIN
  IF 530435882069686::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_metadata_5p22xmt7vp"() AS "r1"("c1") INTO "__delta_news_document_metadata_7axn3q37wp"; ELSE "__delta_news_document_metadata_7axn3q37wp" := '{}'::"qti"."__delta_news_document_metadata_7axn3q37wp"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_7axn3q37wp") > 0 THEN PERFORM "qti"."__judge_document_metadata_in_document_change_n4civosvzv"("__delta_news_document_metadata_7axn3q37wp"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_metadata_t4r6qebp7e"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_owner_alenekst6e"() RETURNS SETOF "qti"."__judge_netted_document_owner_64gnf6yzyl"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_owner_4r6abw5oxx" "qti"."__delta_news_document_owner_4r6abw5oxx"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_owner_4r6abw5oxx" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_owner_4r6abw5oxx"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_4r6abw5oxx") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5")::"qti"."__delta_news_document_owner_4r6abw5oxx"), '{}'::"qti"."__delta_news_document_owner_4r6abw5oxx"[]) FROM (SELECT "r3"."identifier", "r3"."kind", "r3"."owner", "r3"."seq", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."seq" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_owner_4r6abw5oxx") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r2"."c6" > 0::bigint AND "r2"."c7" = 1::bigint INTO "__delta_news_document_owner_4r6abw5oxx"; END IF;
  RETURN QUERY SELECT "__delta_news_document_owner_4r6abw5oxx" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_owner_alenekst6e"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_owner_ugu7ukjjpk"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_owner_4r6abw5oxx" "qti"."__delta_news_document_owner_4r6abw5oxx"[];
BEGIN
  IF 660749673754379::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_owner_alenekst6e"() AS "r1"("c1") INTO "__delta_news_document_owner_4r6abw5oxx"; ELSE "__delta_news_document_owner_4r6abw5oxx" := '{}'::"qti"."__delta_news_document_owner_4r6abw5oxx"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_4r6abw5oxx") > 0 THEN PERFORM "qti"."__judge_document_owner_in_document_change_gwq3iqbmam"("__delta_news_document_owner_4r6abw5oxx"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_owner_ugu7ukjjpk"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_reference_bmvzsta7n6"() RETURNS SETOF "qti"."__judge_netted_document_reference_r7qkxezmtk"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_reference_ulah2f6xci" "qti"."__delta_news_document_reference_ulah2f6xci"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_reference_ulah2f6xci" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_reference_ulah2f6xci"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_ulah2f6xci") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_document_reference_ulah2f6xci"), '{}'::"qti"."__delta_news_document_reference_ulah2f6xci"[]) FROM (SELECT "r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."scope", "r3"."start", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."name", "r3"."scope"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."name", "r3"."scope" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_reference_ulah2f6xci") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_document_reference_ulah2f6xci"; END IF;
  RETURN QUERY SELECT "__delta_news_document_reference_ulah2f6xci" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_reference_bmvzsta7n6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_reference_gd66hedvu6"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_reference_ulah2f6xci" "qti"."__delta_news_document_reference_ulah2f6xci"[];
  "__selection_news_document_reference_e55yyklril" "qti"."__delta_news_document_reference_ulah2f6xci"[];
BEGIN
  IF 538384790845080::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_document_reference_bmvzsta7n6"() AS "r1"("c1") INTO "__delta_news_document_reference_ulah2f6xci"; ELSE "__delta_news_document_reference_ulah2f6xci" := '{}'::"qti"."__delta_news_document_reference_ulah2f6xci"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."kind", "r2"."name", "r2"."package", "r2"."path", "r2"."scope", "r2"."start", "r2"."__count")::"qti"."__delta_news_document_reference_ulah2f6xci"), '{}'::"qti"."__delta_news_document_reference_ulah2f6xci"[]) FROM "pg_catalog"."unnest"("__delta_news_document_reference_ulah2f6xci") AS "r2" WHERE "r2"."scope" = 2::smallint INTO "__selection_news_document_reference_e55yyklril";
  IF "pg_catalog"."cardinality"("__selection_news_document_reference_e55yyklril") > 0 THEN PERFORM "qti"."__judge_bundled_external_reference_in_reference_do7n5hldz3"("__selection_news_document_reference_e55yyklril"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_reference_gd66hedvu6"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_document_version_2vub5yllby"() RETURNS SETOF "qti"."__judge_netted_document_version_7clg3hgmvq"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_version_5nnadv22my" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_version_5nnadv22my"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_version_5nnadv22my") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_document_version_5nnadv22my"), '{}'::"qti"."__delta_news_document_version_5nnadv22my"[]) FROM (SELECT "r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", "r3"."seq", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."number", "r3"."content", "r3"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."number", "r3"."content", "r3"."seq" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_document_version_5nnadv22my") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_document_version_5nnadv22my"; END IF;
  RETURN QUERY SELECT "__delta_news_document_version_5nnadv22my" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_document_version_2vub5yllby"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_qyyakuoqgj"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[];
  "__selection_news_document_change_pveslx5lqx" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__selection_news_document_change_n2bakmuet6" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__selection_news_document_change_kzgnlbghml" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__selection_news_document_version_py7jc6tsng" "qti"."__delta_news_document_version_5nnadv22my"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_change_cc5jooit32" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[];
  IF 705015920384622::bigint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "qti"."__judge_net_document_version_2vub5yllby"() AS "r2"("c1") INTO "__delta_news_document_version_5nnadv22my"; ELSE "__delta_news_document_version_5nnadv22my" := '{}'::"qti"."__delta_news_document_version_5nnadv22my"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", "r3"."__count")::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r3" WHERE "r3"."metadata_seq" = "r3"."seq" INTO "__selection_news_document_change_pveslx5lqx";
  SELECT COALESCE("pg_catalog"."array_agg"(("r4"."at", "r4"."created_at", "r4"."floor", "r4"."has_metadata", "r4"."has_owner", "r4"."has_tools", "r4"."identifier", "r4"."kind", "r4"."metadata_seq", "r4"."owner_seq", "r4"."prior", "r4"."revision", "r4"."seq", "r4"."source", "r4"."standing", "r4"."tools_seq", "r4"."updated_at", "r4"."version", "r4"."__count")::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r4" WHERE "r4"."owner_seq" = "r4"."seq" INTO "__selection_news_document_change_n2bakmuet6";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."at", "r5"."created_at", "r5"."floor", "r5"."has_metadata", "r5"."has_owner", "r5"."has_tools", "r5"."identifier", "r5"."kind", "r5"."metadata_seq", "r5"."owner_seq", "r5"."prior", "r5"."revision", "r5"."seq", "r5"."source", "r5"."standing", "r5"."tools_seq", "r5"."updated_at", "r5"."version", "r5"."__count")::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r5" WHERE "r5"."seq" = "r5"."tools_seq" INTO "__selection_news_document_change_kzgnlbghml";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."content", "r6"."identifier", "r6"."kind", "r6"."number", "r6"."prior", "r6"."seq", "r6"."__count")::"qti"."__delta_news_document_version_5nnadv22my"), '{}'::"qti"."__delta_news_document_version_5nnadv22my"[]) FROM "pg_catalog"."unnest"("__delta_news_document_version_5nnadv22my") AS "r6" WHERE "r6"."content" = 0::smallint INTO "__selection_news_document_version_py7jc6tsng";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__judge_change_step_check_loaded_before_stored_hfwolj6iut"("__delta_news_document_change_cc5jooit32"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__judge_change_step_check_revision_rises_bwxd6bpztg"("__delta_news_document_change_cc5jooit32"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__judge_change_step_check_step_after_live_continues_j56s3gklq6"("__delta_news_document_change_cc5jooit32"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__judge_change_step_check_step_after_withdrawn_gyeu3m67kx"("__delta_news_document_change_cc5jooit32"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__judge_change_step_check_updated_never_falls_xjl4uu7txn"("__delta_news_document_change_cc5jooit32"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__judge_change_step_check_version_never_falls_7333umhzho"("__delta_news_document_change_cc5jooit32"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_change_pveslx5lqx") > 0 THEN PERFORM "qti"."__judge_document_change_has_metadata_metadata_seq_j3phhek3dm"("__selection_news_document_change_pveslx5lqx"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_change_n2bakmuet6") > 0 THEN PERFORM "qti"."__judge_document_change_has_owner_owner_seq_seq_in_77knd3zt3p"("__selection_news_document_change_n2bakmuet6"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_change_kzgnlbghml") > 0 THEN PERFORM "qti"."__judge_document_change_has_tools_seq_tools_seq_in_v4ahnbh3qe"("__selection_news_document_change_kzgnlbghml"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_document_version_py7jc6tsng") > 0 THEN PERFORM "qti"."__judge_document_version_content_in_version_x7i4abc56b"("__selection_news_document_version_py7jc6tsng"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_version_5nnadv22my") > 0 THEN PERFORM "qti"."__judge_version_added_check_version_within_its_xv5ronuezj"("__delta_news_document_version_5nnadv22my"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 OR "pg_catalog"."cardinality"("__delta_news_document_version_5nnadv22my") > 0 THEN PERFORM "qti"."__judge_version_after_check_version_after_its_oy4bv36yoe"("__delta_news_document_change_cc5jooit32", "__delta_news_document_version_5nnadv22my"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_qyyakuoqgj"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_interaction_juadb34ihr"() RETURNS SETOF "qti"."__judge_netted_interaction_6fijznbqnj"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_interaction_4dt4vp2fr6" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_4dt4vp2fr6"[];
  IF "pg_catalog"."cardinality"("__delta_news_interaction_4dt4vp2fr6") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM (SELECT "r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."kind"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."kind" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_interaction_4dt4vp2fr6") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_interaction_4dt4vp2fr6"; END IF;
  RETURN QUERY SELECT "__delta_news_interaction_4dt4vp2fr6" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_interaction_juadb34ihr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_mode_epvwkwnxrj"() RETURNS SETOF "qti"."__judge_netted_item_mode_ivaeo7hfdr"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_item_mode_dtcuxxlboa" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_dtcuxxlboa"[];
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_dtcuxxlboa") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9")::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM (SELECT "r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11") WHERE "r2"."c10" > 0::bigint AND "r2"."c11" = 1::bigint INTO "__delta_news_item_mode_dtcuxxlboa"; END IF;
  RETURN QUERY SELECT "__delta_news_item_mode_dtcuxxlboa" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_mode_epvwkwnxrj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_ref_trait_uahkd4dfwq"() RETURNS SETOF "qti"."__judge_netted_item_ref_trait_em7zgwnzn7"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_item_ref_trait_utb3xi4r2x" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM (SELECT "r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."trait" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r2"."c6" > 0::bigint AND "r2"."c7" = 1::bigint INTO "__delta_news_item_ref_trait_utb3xi4r2x"; END IF;
  RETURN QUERY SELECT "__delta_news_item_ref_trait_utb3xi4r2x" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_ref_trait_uahkd4dfwq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_ref_trait_item_artx4bibsc"() RETURNS SETOF "qti"."__judge_netted_item_ref_trait_item_xxquz3oefn"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_ref_trait_item_ym6sfu2vmp" "qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_item_ref_trait_item_ym6sfu2vmp" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[];
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_ym6sfu2vmp") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"), '{}'::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) FROM (SELECT "r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."document", "r3"."item_package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."trait", "r3"."document", "r3"."item_package" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_item_ym6sfu2vmp") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_item_ref_trait_item_ym6sfu2vmp"; END IF;
  RETURN QUERY SELECT "__delta_news_item_ref_trait_item_ym6sfu2vmp" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_ref_trait_item_artx4bibsc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_item_dql5v473rl"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_ym6sfu2vmp" "qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[];
BEGIN
  IF 909383404202025::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_item_artx4bibsc"() AS "r1"("c1") INTO "__delta_news_item_ref_trait_item_ym6sfu2vmp"; ELSE "__delta_news_item_ref_trait_item_ym6sfu2vmp" := '{}'::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_ym6sfu2vmp") > 0 THEN PERFORM "qti"."__judge_item_ref_trait_item_in_item_trait_5itnvk2n2i"("__delta_news_item_ref_trait_item_ym6sfu2vmp"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_item_dql5v473rl"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_item_trait_rprq3edbbp"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_item_trait_xyfnau2x4s" "qti"."__delta_news_item_trait_xyfnau2x4s"[];
  "__delta_olds_item_trait_ilrxtdubl3" "qti"."__delta_olds_item_trait_ilrxtdubl3"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_item_trait_xyfnau2x4s" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_xyfnau2x4s"[];
  "__delta_olds_item_trait_ilrxtdubl3" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d156785010945531_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_item_trait_ilrxtdubl3"[];
  IF "pg_catalog"."cardinality"("__delta_olds_item_trait_ilrxtdubl3") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3")::"qti"."__delta_olds_item_trait_ilrxtdubl3"), '{}'::"qti"."__delta_olds_item_trait_ilrxtdubl3"[]) FROM (SELECT "r3"."package", "r3"."path", "r3"."trait", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."trait" ORDER BY "r3"."__count") FROM "pg_catalog"."unnest"("__delta_news_item_trait_xyfnau2x4s") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE "r2"."c4" < 0::bigint AND "r2"."c5" = 1::bigint INTO "__delta_olds_item_trait_ilrxtdubl3"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_xyfnau2x4s") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4")::"qti"."__delta_news_item_trait_xyfnau2x4s"), '{}'::"qti"."__delta_news_item_trait_xyfnau2x4s"[]) FROM (SELECT "r5"."package", "r5"."path", "r5"."trait", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."trait"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."package", "r5"."path", "r5"."trait" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_item_trait_xyfnau2x4s") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6") WHERE "r4"."c5" > 0::bigint AND "r4"."c6" = 1::bigint INTO "__delta_news_item_trait_xyfnau2x4s"; END IF;
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n156785010945531_a'::"pg_catalog"."text", "__delta_news_item_trait_xyfnau2x4s"::"pg_catalog"."text", true);
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n156785010945531_r'::"pg_catalog"."text", "__delta_olds_item_trait_ilrxtdubl3"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_item_trait_rprq3edbbp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_json_slot_tvlpmkpe4j"() RETURNS SETOF "qti"."__judge_netted_json_slot_vyoctsswee"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_json_slot_4flbxuf4jl" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_json_slot_4flbxuf4jl" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_4flbxuf4jl"[];
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_4flbxuf4jl") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c11")::"qti"."__delta_news_json_slot_4flbxuf4jl"), '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM (SELECT "r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."fill"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."fill" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_json_slot_4flbxuf4jl") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") WHERE "r2"."c12" > 0::bigint AND "r2"."c13" = 1::bigint INTO "__delta_news_json_slot_4flbxuf4jl"; END IF;
  RETURN QUERY SELECT "__delta_news_json_slot_4flbxuf4jl" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_json_slot_tvlpmkpe4j"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_dw44n4vfv7"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_4flbxuf4jl" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
  "__selection_news_json_slot_6pgumfllmx" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
  "__selection_news_json_slot_onz4i77vaq" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
  "__selection_news_json_slot_m2m3dtvxx3" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
BEGIN
  IF 358453890063973::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_json_slot_tvlpmkpe4j"() AS "r1"("c1") INTO "__delta_news_json_slot_4flbxuf4jl"; ELSE "__delta_news_json_slot_4flbxuf4jl" := '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[]; END IF;
  SELECT '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[] AS "c1", '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[] AS "c2", '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[] AS "c3" INTO "__selection_news_json_slot_6pgumfllmx", "__selection_news_json_slot_onz4i77vaq", "__selection_news_json_slot_m2m3dtvxx3";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r2"."fill" AS "c1", "pg_catalog"."array_agg"(("r2"."after", "r2"."encoding", "r2"."extractor", "r2"."fill", "r2"."from", "r2"."octets", "r2"."place", "r2"."slots", "r2"."to", "r2"."xml", "r2"."__count")::"qti"."__delta_news_json_slot_4flbxuf4jl") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_json_slot_4flbxuf4jl") AS "r2" WHERE "r2"."fill" IN (0::smallint, 1::smallint, 2::smallint) GROUP BY "r2"."fill" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_json_slot_6pgumfllmx" := "__group_rows_1"; WHEN 1::smallint THEN "__selection_news_json_slot_onz4i77vaq" := "__group_rows_1"; WHEN 2::smallint THEN "__selection_news_json_slot_m2m3dtvxx3" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_json_slot_m2m3dtvxx3") > 0 THEN PERFORM "qti"."__judge_json_slot_fill_in_content_json_4yzyi27pnu"("__selection_news_json_slot_m2m3dtvxx3"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_json_slot_6pgumfllmx") > 0 THEN PERFORM "qti"."__judge_json_slot_fill_in_json_slot_media_o2rsgwafnx"("__selection_news_json_slot_6pgumfllmx"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_json_slot_onz4i77vaq") > 0 THEN PERFORM "qti"."__judge_json_slot_fill_in_json_slot_reference_kfmabkt7rs"("__selection_news_json_slot_onz4i77vaq"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_dw44n4vfv7"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_json_slot_media_sy4cmo374y"() RETURNS SETOF "qti"."__judge_netted_json_slot_media_3ldr5lnwxu"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_json_slot_media_x4habsop3b" "qti"."__delta_news_json_slot_media_x4habsop3b"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_json_slot_media_x4habsop3b" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_media_x4habsop3b"[];
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_x4habsop3b") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6")::"qti"."__delta_news_json_slot_media_x4habsop3b"), '{}'::"qti"."__delta_news_json_slot_media_x4habsop3b"[]) FROM (SELECT "r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."target" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_json_slot_media_x4habsop3b") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r2"."c7" > 0::bigint AND "r2"."c8" = 1::bigint INTO "__delta_news_json_slot_media_x4habsop3b"; END IF;
  RETURN QUERY SELECT "__delta_news_json_slot_media_x4habsop3b" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_json_slot_media_sy4cmo374y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_media_aju6iy5uln"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_media_x4habsop3b" "qti"."__delta_news_json_slot_media_x4habsop3b"[];
BEGIN
  IF 538884480365597::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_json_slot_media_sy4cmo374y"() AS "r1"("c1") INTO "__delta_news_json_slot_media_x4habsop3b"; ELSE "__delta_news_json_slot_media_x4habsop3b" := '{}'::"qti"."__delta_news_json_slot_media_x4habsop3b"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_x4habsop3b") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_3ovu5wpdkr"("__delta_news_json_slot_media_x4habsop3b"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_media_aju6iy5uln"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_json_slot_reference_wg5xypzeso"() RETURNS SETOF "qti"."__judge_netted_json_slot_reference_pgdmseqfxr"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_json_slot_reference_clhtcvsqvd" "qti"."__delta_news_json_slot_reference_clhtcvsqvd"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_json_slot_reference_clhtcvsqvd" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[];
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_clhtcvsqvd") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"), '{}'::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) FROM (SELECT "r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."name", "r3"."start"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."name", "r3"."start" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_json_slot_reference_clhtcvsqvd") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_json_slot_reference_clhtcvsqvd"; END IF;
  RETURN QUERY SELECT "__delta_news_json_slot_reference_clhtcvsqvd" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_json_slot_reference_wg5xypzeso"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_json_slot_reference_cpqktz5nsx"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_reference_clhtcvsqvd" "qti"."__delta_news_json_slot_reference_clhtcvsqvd"[];
BEGIN
  IF 1070823424047423::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_json_slot_reference_wg5xypzeso"() AS "r1"("c1") INTO "__delta_news_json_slot_reference_clhtcvsqvd"; ELSE "__delta_news_json_slot_reference_clhtcvsqvd" := '{}'::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_clhtcvsqvd") > 0 THEN PERFORM "qti"."__judge_version_reference_slot_in_reference_target_d4q74pos7o"("__delta_news_json_slot_reference_clhtcvsqvd"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_json_slot_reference_cpqktz5nsx"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_package_bundle_wsvlwcxfkd"() RETURNS SETOF "qti"."__judge_netted_package_bundle_ifruzqdltm"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_package_bundle_ojx2pbqbns" "qti"."__delta_news_package_bundle_ojx2pbqbns"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_package_bundle_ojx2pbqbns" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_package_bundle_ojx2pbqbns"[];
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_ojx2pbqbns") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3")::"qti"."__delta_news_package_bundle_ojx2pbqbns"), '{}'::"qti"."__delta_news_package_bundle_ojx2pbqbns"[]) FROM (SELECT "r3"."bundle", "r3"."package", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_package_bundle_ojx2pbqbns") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE "r2"."c4" > 0::bigint AND "r2"."c5" = 1::bigint INTO "__delta_news_package_bundle_ojx2pbqbns"; END IF;
  RETURN QUERY SELECT "__delta_news_package_bundle_ojx2pbqbns" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_package_bundle_wsvlwcxfkd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_package_bundle_h43z5dgyzi"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_package_bundle_ojx2pbqbns" "qti"."__delta_news_package_bundle_ojx2pbqbns"[];
BEGIN
  IF 290026755496193::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_package_bundle_wsvlwcxfkd"() AS "r1"("c1") INTO "__delta_news_package_bundle_ojx2pbqbns"; ELSE "__delta_news_package_bundle_ojx2pbqbns" := '{}'::"qti"."__delta_news_package_bundle_ojx2pbqbns"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_ojx2pbqbns") > 0 THEN PERFORM "qti"."__judge_bundled_external_reference_in_reference_zcd7ekcgve"("__delta_news_package_bundle_ojx2pbqbns"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_package_bundle_h43z5dgyzi"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_reference_target_qg7hlyotka"() RETURNS SETOF "qti"."__judge_netted_reference_target_oql7fsngx6"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_reference_target_l22tgropod" "qti"."__delta_news_reference_target_l22tgropod"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_reference_target_l22tgropod" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_reference_target_l22tgropod"[];
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_l22tgropod") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10")::"qti"."__delta_news_reference_target_l22tgropod"), '{}'::"qti"."__delta_news_reference_target_l22tgropod"[]) FROM (SELECT "r3"."identifier", "r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."ref_kind", "r3"."scope", "r3"."served", "r3"."start", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."name"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."name" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_reference_target_l22tgropod") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12") WHERE "r2"."c11" > 0::bigint AND "r2"."c12" = 1::bigint INTO "__delta_news_reference_target_l22tgropod"; END IF;
  RETURN QUERY SELECT "__delta_news_reference_target_l22tgropod" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_reference_target_qg7hlyotka"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_reference_target_ezcma5bm7h"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_reference_target_l22tgropod" "qti"."__delta_news_reference_target_l22tgropod"[];
BEGIN
  IF 1012675666766988::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_reference_target_qg7hlyotka"() AS "r1"("c1") INTO "__delta_news_reference_target_l22tgropod"; ELSE "__delta_news_reference_target_l22tgropod" := '{}'::"qti"."__delta_news_reference_target_l22tgropod"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_l22tgropod") > 0 THEN PERFORM "qti"."__judge_version_target_in_xml_slot_reference_2commoksxw"("__delta_news_reference_target_l22tgropod"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_reference_target_ezcma5bm7h"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_test_member_uvj7es7ltw"() RETURNS SETOF "qti"."__judge_netted_test_member_emg4eaqjip"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_test_member_jjgf3giy7m" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_jjgf3giy7m"[];
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c11", "r2"."c12", "r2"."c13", "r2"."c14")::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM (SELECT "r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."document", "r3"."item_package"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."document", "r3"."item_package" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_test_member_jjgf3giy7m") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16") WHERE "r2"."c15" > 0::bigint AND "r2"."c16" = 1::bigint INTO "__delta_news_test_member_jjgf3giy7m"; END IF;
  RETURN QUERY SELECT "__delta_news_test_member_jjgf3giy7m" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_test_member_uvj7es7ltw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_test_member_6ozszxmjw4"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
BEGIN
  IF 1061049812056251::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_test_member_uvj7es7ltw"() AS "r1"("c1") INTO "__delta_news_test_member_jjgf3giy7m"; ELSE "__delta_news_test_member_jjgf3giy7m" := '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN PERFORM "qti"."__judge_item_ref_item_trait_in_item_ref_trait_lbczvmvtrz"("__delta_news_test_member_jjgf3giy7m"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_member_6ozszxmjw4"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_test_tools_p2h4itssbi"() RETURNS SETOF "qti"."__judge_netted_test_tools_y2xdkwj5h6"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_test_tools_heymrqnsll" "qti"."__delta_news_test_tools_heymrqnsll"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_test_tools_heymrqnsll" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_tools_heymrqnsll"[];
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_heymrqnsll") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5")::"qti"."__delta_news_test_tools_heymrqnsll"), '{}'::"qti"."__delta_news_test_tools_heymrqnsll"[]) FROM (SELECT "r3"."identifier", "r3"."kind", "r3"."seq", "r3"."tools", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."seq"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."seq" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_test_tools_heymrqnsll") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r2"."c6" > 0::bigint AND "r2"."c7" = 1::bigint INTO "__delta_news_test_tools_heymrqnsll"; END IF;
  RETURN QUERY SELECT "__delta_news_test_tools_heymrqnsll" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_test_tools_p2h4itssbi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_test_tools_drh4zucdaw"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_tools_heymrqnsll" "qti"."__delta_news_test_tools_heymrqnsll"[];
BEGIN
  IF 184919373935502::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_test_tools_p2h4itssbi"() AS "r1"("c1") INTO "__delta_news_test_tools_heymrqnsll"; ELSE "__delta_news_test_tools_heymrqnsll" := '{}'::"qti"."__delta_news_test_tools_heymrqnsll"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_heymrqnsll") > 0 THEN PERFORM "qti"."__judge_test_tools_in_document_change_haeaocuqns"("__delta_news_test_tools_heymrqnsll"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_test_tools_drh4zucdaw"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_typed_declaration_name_7gj7hfachr"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_typed_declaration_name_uyblmi6kz7" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_uyblmi6kz7") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM (SELECT "r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."base_type"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."package", "r3"."path", "r3"."start", "r3"."base_type" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") WHERE "r2"."c9" > 0::bigint AND "r2"."c10" = 1::bigint INTO "__delta_news_typed_declaration_name_uyblmi6kz7"; END IF;
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n838601466827351_a'::"pg_catalog"."text", "__delta_news_typed_declaration_name_uyblmi6kz7"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_typed_declaration_name_7gj7hfachr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_version_document_pfwjniebt6"() RETURNS SETOF "qti"."__judge_netted_version_document_czmbzyiin2"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_version_document_g7vg2bciuc" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_version_document_g7vg2bciuc"[];
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c11", "r2"."c12", "r2"."c13", "r2"."c14")::"qti"."__delta_news_version_document_g7vg2bciuc"), '{}'::"qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM (SELECT "r3"."body_digest", "r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."kind", "r3"."name", "r3"."number", "r3"."package", "r3"."path", "r3"."renames", "r3"."repairs", "r3"."seq", "r3"."source", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."number", "r3"."body_digest", "r3"."digest", "r3"."extractor", "r3"."package", "r3"."path", "r3"."seq", "r3"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."identifier", "r3"."kind", "r3"."number", "r3"."body_digest", "r3"."digest", "r3"."extractor", "r3"."package", "r3"."path", "r3"."seq", "r3"."source" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_version_document_g7vg2bciuc") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16") WHERE "r2"."c15" > 0::bigint AND "r2"."c16" = 1::bigint INTO "__delta_news_version_document_g7vg2bciuc"; END IF;
  RETURN QUERY SELECT "__delta_news_version_document_g7vg2bciuc" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_version_document_pfwjniebt6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_version_document_u2wunjba3m"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[];
BEGIN
  IF 818529054341649::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_version_document_pfwjniebt6"() AS "r1"("c1") INTO "__delta_news_version_document_g7vg2bciuc"; ELSE "__delta_news_version_document_g7vg2bciuc" := '{}'::"qti"."__delta_news_version_document_g7vg2bciuc"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN PERFORM "qti"."__judge_outside_graded_source_in_source_bytes_ztybypcm7z"("__delta_news_version_document_g7vg2bciuc"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN PERFORM "qti"."__judge_version_document_in_document_version_2eom2qfr2l"("__delta_news_version_document_g7vg2bciuc"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_qjteocjqmk"("__delta_news_version_document_g7vg2bciuc"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN PERFORM "qti"."__judge_version_reference_slot_in_reference_target_btb6ecphoh"("__delta_news_version_document_g7vg2bciuc"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN PERFORM "qti"."__judge_version_target_in_xml_slot_reference_epcyk4pxbg"("__delta_news_version_document_g7vg2bciuc"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_version_document_u2wunjba3m"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_xml_slot_4oeilzly7s"() RETURNS SETOF "qti"."__judge_netted_xml_slot_lo5ay62o5b"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_xml_slot_og5tptdwrd" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_xml_slot_og5tptdwrd" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_og5tptdwrd"[];
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_og5tptdwrd") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c11")::"qti"."__delta_news_xml_slot_og5tptdwrd"), '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[]) FROM (SELECT "r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."fill"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."fill" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_xml_slot_og5tptdwrd") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13") WHERE "r2"."c12" > 0::bigint AND "r2"."c13" = 1::bigint INTO "__delta_news_xml_slot_og5tptdwrd"; END IF;
  RETURN QUERY SELECT "__delta_news_xml_slot_og5tptdwrd" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_xml_slot_4oeilzly7s"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_pex2pggmzp"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_og5tptdwrd" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
  "__selection_news_xml_slot_noxrtmu7nh" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
  "__selection_news_xml_slot_5rdlr2nczr" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
  "__group_key_1" smallint;
  "__group_rows_1" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
BEGIN
  IF 60372717130311::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_xml_slot_4oeilzly7s"() AS "r1"("c1") INTO "__delta_news_xml_slot_og5tptdwrd"; ELSE "__delta_news_xml_slot_og5tptdwrd" := '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[]; END IF;
  SELECT '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[] AS "c1", '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[] AS "c2" INTO "__selection_news_xml_slot_noxrtmu7nh", "__selection_news_xml_slot_5rdlr2nczr";
  FOR "__group_key_1", "__group_rows_1" IN SELECT "r2"."fill" AS "c1", "pg_catalog"."array_agg"(("r2"."after", "r2"."encoding", "r2"."extractor", "r2"."fill", "r2"."from", "r2"."octets", "r2"."place", "r2"."slots", "r2"."to", "r2"."xml", "r2"."__count")::"qti"."__delta_news_xml_slot_og5tptdwrd") AS "c2" FROM "pg_catalog"."unnest"("__delta_news_xml_slot_og5tptdwrd") AS "r2" WHERE "r2"."fill" IN (0::smallint, 1::smallint) GROUP BY "r2"."fill" LOOP CASE "__group_key_1" WHEN 0::smallint THEN "__selection_news_xml_slot_noxrtmu7nh" := "__group_rows_1"; WHEN 1::smallint THEN "__selection_news_xml_slot_5rdlr2nczr" := "__group_rows_1"; END CASE; END LOOP;
  IF "pg_catalog"."cardinality"("__selection_news_xml_slot_noxrtmu7nh") > 0 THEN PERFORM "qti"."__judge_xml_slot_fill_in_xml_slot_media_cf3o7g34hj"("__selection_news_xml_slot_noxrtmu7nh"); END IF;
  IF "pg_catalog"."cardinality"("__selection_news_xml_slot_5rdlr2nczr") > 0 THEN PERFORM "qti"."__judge_xml_slot_fill_in_xml_slot_reference_6llabnho5x"("__selection_news_xml_slot_5rdlr2nczr"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_pex2pggmzp"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_xml_slot_media_dmhlmzgbu5"() RETURNS SETOF "qti"."__judge_netted_xml_slot_media_xkdygt55d3"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_xml_slot_media_k4eldi564x" "qti"."__delta_news_xml_slot_media_k4eldi564x"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_xml_slot_media_k4eldi564x" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_media_k4eldi564x"[];
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_k4eldi564x") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6")::"qti"."__delta_news_xml_slot_media_k4eldi564x"), '{}'::"qti"."__delta_news_xml_slot_media_k4eldi564x"[]) FROM (SELECT "r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."target"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."target" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_xml_slot_media_k4eldi564x") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r2"."c7" > 0::bigint AND "r2"."c8" = 1::bigint INTO "__delta_news_xml_slot_media_k4eldi564x"; END IF;
  RETURN QUERY SELECT "__delta_news_xml_slot_media_k4eldi564x" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_xml_slot_media_dmhlmzgbu5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_media_iuspipa4o2"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_media_k4eldi564x" "qti"."__delta_news_xml_slot_media_k4eldi564x"[];
BEGIN
  IF 960189695945496::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_xml_slot_media_dmhlmzgbu5"() AS "r1"("c1") INTO "__delta_news_xml_slot_media_k4eldi564x"; ELSE "__delta_news_xml_slot_media_k4eldi564x" := '{}'::"qti"."__delta_news_xml_slot_media_k4eldi564x"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_k4eldi564x") > 0 THEN PERFORM "qti"."__judge_version_media_in_media_reference_zbxeitygsx"("__delta_news_xml_slot_media_k4eldi564x"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_media_iuspipa4o2"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_net_xml_slot_reference_q4uusgxllr"() RETURNS SETOF "qti"."__judge_netted_xml_slot_reference_lh5qb3tmnp"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__delta_news_xml_slot_reference_bdgnjjooia" "qti"."__delta_news_xml_slot_reference_bdgnjjooia"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_xml_slot_reference_bdgnjjooia" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[];
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_bdgnjjooia") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"), '{}'::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) FROM (SELECT "r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", "r3"."__count", "pg_catalog"."sum"("r3"."__count") OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."name", "r3"."start"), "pg_catalog"."row_number"() OVER (PARTITION BY "r3"."xml", "r3"."extractor", "r3"."place", "r3"."name", "r3"."start" ORDER BY "r3"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_xml_slot_reference_bdgnjjooia") AS "r3") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "__delta_news_xml_slot_reference_bdgnjjooia"; END IF;
  RETURN QUERY SELECT "__delta_news_xml_slot_reference_bdgnjjooia" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_net_xml_slot_reference_q4uusgxllr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_xml_slot_reference_ccsek4h75y"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_reference_bdgnjjooia" "qti"."__delta_news_xml_slot_reference_bdgnjjooia"[];
BEGIN
  IF 876096551176650::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_xml_slot_reference_q4uusgxllr"() AS "r1"("c1") INTO "__delta_news_xml_slot_reference_bdgnjjooia"; ELSE "__delta_news_xml_slot_reference_bdgnjjooia" := '{}'::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_bdgnjjooia") > 0 THEN PERFORM "qti"."__judge_version_reference_slot_in_reference_target_vvwg7cx6tx"("__delta_news_xml_slot_reference_bdgnjjooia"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_xml_slot_reference_ccsek4h75y"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_adaptive_pool_item_z62hr33ko2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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

CREATE OR REPLACE FUNCTION "qti"."__sealed_body_content_nvbak4usje"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_body_founding_amwskuitir" AS "r2" ("body_digest", "__founder", "__judged") SELECT DISTINCT "r3"."body_digest", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("body_digest") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackBody is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackBody at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_body_content_nvbak4usje"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_body_slot_jcdpeyvxea"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_body_founding_amwskuitir" AS "r2" ("body_digest", "__founder", "__judged") SELECT DISTINCT "r3"."body_digest", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("body_digest") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackBody is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackBody at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_body_slot_jcdpeyvxea"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_content_json_qwyudsby6z"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_content_json_qwyudsby6z"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_json_slot_x7p2oipmo2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_json_slot_x7p2oipmo2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_json_slot_media_dec75x22gq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_json_slot_media_dec75x22gq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_json_slot_reference_pf73ojo3kj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_json_slot_reference_pf73ojo3kj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_xml_slot_rv6qo5y26r"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_xml_slot_rv6qo5y26r"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_xml_slot_media_kyoxyiproj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_xml_slot_media_kyoxyiproj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__sealed_xml_slot_reference_3yk5rozsvi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__foreign" "pg_catalog"."xid8";
BEGIN
  WITH "r1"("c1") AS ( INSERT INTO "qti"."__timeback_text_founding_ohruka7y2k" AS "r2" ("extractor", "xml", "__founder", "__judged") SELECT DISTINCT "r3"."extractor", "r3"."xml", "pg_catalog"."pg_current_xact_id"(), '00000000-0000-0000-0000-000000000000'::"pg_catalog"."uuid" FROM "news" AS "r3" ON CONFLICT ("extractor", "xml") DO SELECT RETURNING "r2"."__founder" AS "c1" ) SELECT "r4"."c1" FROM "r1" AS "r4" WHERE "r4"."c1" <> "pg_catalog"."pg_current_xact_id"() INTO "__foreign";
  IF "pg_catalog"."num_nonnulls"("__foreign") > 0 THEN RAISE EXCEPTION 'a row of sealed unit TimebackText is inserted at a key another transaction founded' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__sealed'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'insert every row of unit TimebackText at a key in the transaction that inserts the first of them'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__sealed_xml_slot_reference_3yk5rozsvi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_ppp4kepxy3"("__selection_news_typed_declaration_name_h7khoph5fz" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "qti"."__stored_wyciv4xk6w" ("package", "path") SELECT "r1"."c1", "r1"."c2" FROM (SELECT "r5"."c38", "r5"."c39" FROM (SELECT DISTINCT "r3"."c12", "r3"."c13" FROM (SELECT "r4"."c5", "r4"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_h7khoph5fz") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r3"("c12", "c13")) AS "r2"("c14", "c15") CROSS JOIN LATERAL (SELECT "r6"."c36", "r6"."c37" FROM (SELECT "r2"."c14", "r2"."c15" FROM (SELECT "r8"."start" FROM "qti"."declaration_name" AS "r8" WHERE "r8"."cardinality" = 0::smallint AND "r8"."declaration_kind" = 3::smallint AND "r8"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r8"."package" = "r2"."c14" AND "r8"."path" = "r2"."c15" OFFSET 0) AS "r7"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r10" WHERE "r10"."base_type" = 2::smallint AND "r10"."package" = "r2"."c14" AND "r10"."path" = "r2"."c15" AND "r10"."start" = "r7"."c24" LIMIT 1) AS "r9"("c30") LIMIT 1::bigint) AS "r6"("c36", "c37") OFFSET 0) AS "r5"("c38", "c39") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r12"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r12" WHERE "r12"."package" = "r5"."c38" AND "r12"."path" = "r5"."c39" LIMIT 1) AS "r11"("c1")) OFFSET 0) AS "r1"("c1", "c2") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_ppp4kepxy3"("qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_pnmlctpbfc"("__selection_news_typed_declaration_name_h7khoph5fz" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  DELETE FROM "qti"."__stored_wyciv4xk6w" AS "r16" USING (SELECT DISTINCT "r4"."ctid" FROM (SELECT DISTINCT "r3"."c5", "r3"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_h7khoph5fz") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7")) AS "r2"("c10", "c11") CROSS JOIN LATERAL (SELECT "r5"."ctid", "r5"."package", "r5"."path" FROM "qti"."__stored_wyciv4xk6w" AS "r5" WHERE "r5"."package" = "r2"."c10" AND "r5"."path" = "r2"."c11" LIMIT 1) AS "r4"("ctid", "package", "path") WHERE NOT EXISTS (SELECT FROM (SELECT FROM (SELECT DISTINCT "r8"."c12", "r8"."c13" FROM (SELECT "r9"."c5", "r9"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_h7khoph5fz") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r8"("c12", "c13")) AS "r7"("c14", "c15") CROSS JOIN LATERAL (SELECT "r11"."c36" FROM (SELECT "r7"."c14", "r7"."c15" FROM (SELECT "r13"."start" FROM "qti"."declaration_name" AS "r13" WHERE "r13"."cardinality" = 0::smallint AND "r13"."declaration_kind" = 3::smallint AND "r13"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r13"."package" = "r7"."c14" AND "r13"."path" = "r7"."c15" OFFSET 0) AS "r12"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r15" WHERE "r15"."base_type" = 2::smallint AND "r15"."package" = "r7"."c14" AND "r15"."path" = "r7"."c15" AND "r15"."start" = "r12"."c24" LIMIT 1) AS "r14"("c30") LIMIT 1::bigint) AS "r11"("c36", "c37") WHERE "r4"."package" = "r11"."c36" AND "r4"."path" = "r11"."c37" OFFSET 0) AS "r10"("c38") OFFSET 0) AS "r6")) AS "r1"("c1") WHERE "r16"."ctid" = "r1"."c1" ;
  INSERT INTO "qti"."__stored_wyciv4xk6w" ("package", "path") SELECT "r17"."c1", "r17"."c2" FROM (SELECT "r21"."c38", "r21"."c39" FROM (SELECT DISTINCT "r19"."c12", "r19"."c13" FROM (SELECT "r20"."c5", "r20"."c6" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_h7khoph5fz") AS "r20"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r19"("c12", "c13")) AS "r18"("c14", "c15") CROSS JOIN LATERAL (SELECT "r22"."c36", "r22"."c37" FROM (SELECT "r18"."c14", "r18"."c15" FROM (SELECT "r24"."start" FROM "qti"."declaration_name" AS "r24" WHERE "r24"."cardinality" = 0::smallint AND "r24"."declaration_kind" = 3::smallint AND "r24"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r24"."package" = "r18"."c14" AND "r24"."path" = "r18"."c15" OFFSET 0) AS "r23"("c24") CROSS JOIN LATERAL (SELECT true FROM "qti"."typed_declaration_name" AS "r26" WHERE "r26"."base_type" = 2::smallint AND "r26"."package" = "r18"."c14" AND "r26"."path" = "r18"."c15" AND "r26"."start" = "r23"."c24" LIMIT 1) AS "r25"("c30") LIMIT 1::bigint) AS "r22"("c36", "c37") OFFSET 0) AS "r21"("c38", "c39") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r28"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r28" WHERE "r28"."package" = "r21"."c38" AND "r28"."path" = "r21"."c39" LIMIT 1) AS "r27"("c1")) OFFSET 0) AS "r17"("c1", "c2") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_pnmlctpbfc"("qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_typed_declaration_name_zahsrkmzyf"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__selection_news_typed_declaration_name_h7khoph5fz" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__run" "pg_catalog"."uuid";
  "__fresh1" boolean;
  "__keys1_1" "pg_catalog"."text"[];
  "__took1_1" "pg_catalog"."text"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_typed_declaration_name_uyblmi6kz7" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."base_type", "r2"."cardinality", "r2"."declaration_kind", "r2"."identifier", "r2"."package", "r2"."path", "r2"."start", "r2"."__count")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r2" WHERE "r2"."base_type" = 2::smallint INTO "__selection_news_typed_declaration_name_h7khoph5fz";
  "__run" := "pg_catalog"."current_setting"("__prefix" || '_run'::"pg_catalog"."text", true)::"pg_catalog"."uuid";
  "__keys1_1" := '{}'::"pg_catalog"."text"[];
  SELECT COALESCE("pg_catalog"."array_agg"("r3"."c5"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  "__fresh1" := "pg_catalog"."pg_trigger_depth"() < 2 AND "qti"."__package_founding_fresh_ud6wf2fpfv"("__keys1_1", "__run");
  IF "__fresh1" AND "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_h7khoph5fz") > 0 THEN PERFORM "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_ppp4kepxy3"("__selection_news_typed_declaration_name_h7khoph5fz"); END IF;
  IF NOT "__fresh1" AND "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_h7khoph5fz") > 0 THEN PERFORM "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_pnmlctpbfc"("__selection_news_typed_declaration_name_h7khoph5fz"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_typed_declaration_name_zahsrkmzyf"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_current_change_v2xocitpti"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_2t5q6mixyv" ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") SELECT "r1"."c16", "r1"."c17", "r1"."c18", "r1"."c19", "r1"."c20", "r1"."c21", "r1"."c22", "r1"."c23", "r1"."c24", "r1"."c25", "r1"."c26", "r1"."c27", "r1"."c28", "r1"."c29", "r1"."c30" FROM (SELECT DISTINCT "r2"."c1", "r2"."c2", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7", "r2"."c8", "r2"."c9", "r2"."c10", "r2"."c12", "r2"."c13", "r2"."c15", "r2"."c16", "r2"."c17", "r2"."c18" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18")) AS "r1"("c16", "c17", "c18", "c19", "c20", "c21", "c22", "c23", "c24", "c25", "c26", "c27", "c28", "c29", "c30") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."identifier" FROM "timeback_stored"."document_change" AS "r4" WHERE "r4"."prior" = "r1"."c26" AND "r4"."identifier" = "r1"."c21" AND "r4"."kind" = "r1"."c22" AND "r4"."seq" = LEAST("r1"."c26", 9223372036854775806::bigint) + 1::bigint OFFSET 0) AS "r3"("c40")) AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r6"."identifier" FROM "timeback"."__stored_2t5q6mixyv" AS "r6" WHERE "r6"."identifier" = "r1"."c21" AND "r6"."kind" = "r1"."c22" AND "r6"."at" = "r1"."c16" LIMIT 1) AS "r5"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_current_change_v2xocitpti"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_current_change_4mirz4gzwf"("__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  DELETE FROM "timeback"."__stored_2t5q6mixyv" AS "r16" USING (SELECT DISTINCT "r14"."ctid" FROM (SELECT DISTINCT "r3"."c135", "r3"."c136", "r3"."c137", "r3"."c138", "r3"."c139", "r3"."c140", "r3"."c141", "r3"."c127", "r3"."c128", "r3"."c129", "r3"."c130", "r3"."c131", "r3"."c132", "r3"."c133", "r3"."c134" FROM (SELECT "r7"."c86", "r7"."c87", "r7"."c88", "r7"."c89", "r7"."c90", "r7"."c91", "r7"."c92", "r7"."c93", "r7"."c79", "r7"."c80", "r7"."c81", "r7"."c82", "r7"."c83", "r7"."c84", "r7"."c85" FROM (SELECT DISTINCT "r5"."c7", "r5"."c8", "r5"."c9" FROM (SELECT "r6"."c7", "r6"."c8", "r6"."c11" FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17", "c18") OFFSET 0) AS "r5"("c7", "c8", "c9")) AS "r4"("c10", "c11", "c12") CROSS JOIN LATERAL (SELECT "r8"."at", "r8"."created_at", "r8"."has_metadata", "r8"."has_owner", "r8"."has_tools", "r8"."identifier", "r8"."kind", "r8"."metadata_seq", "r8"."owner_seq", "r8"."revision", "r8"."seq", "r8"."standing", "r8"."tools_seq", "r8"."updated_at", "r8"."version" FROM "timeback_stored"."document_change" AS "r8" WHERE "r8"."identifier" = "r4"."c10" AND "r8"."kind" = "r4"."c11" AND "r8"."seq" = "r4"."c12" OFFSET 0) AS "r7"("c79", "c80", "c81", "c82", "c83", "c84", "c85", "c86", "c87", "c88", "c89", "c90", "c91", "c92", "c93") OFFSET 0) AS "r3"("c127", "c128", "c129", "c130", "c131", "c132", "c133", "c134", "c135", "c136", "c137", "c138", "c139", "c140", "c141") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "timeback_stored"."document_change" AS "r11" WHERE "r11"."at" = "r3"."c135" AND "r11"."created_at" = "r3"."c136" AND "r11"."has_metadata" = "r3"."c137" AND "r11"."has_owner" = "r3"."c138" AND "r11"."has_tools" = "r3"."c139" AND "r11"."identifier" = "r3"."c140" AND "r11"."kind" = "r3"."c141" AND "r11"."metadata_seq" = "r3"."c127" AND "r11"."owner_seq" = "r3"."c128" AND "r11"."revision" = "r3"."c129" AND "r11"."seq" = "r3"."c130" AND "r11"."standing" = "r3"."c131" AND "r11"."tools_seq" = "r3"."c132" AND "r11"."updated_at" = "r3"."c133" AND "r11"."version" = "r3"."c134" LIMIT 1) AS "r10"("c203") LIMIT 1) AS "r9"("c220") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "timeback_stored"."document_change" AS "r13" WHERE "r13"."identifier" = "r3"."c140" AND "r13"."kind" = "r3"."c141" AND "r13"."prior" = "r3"."c130" AND "r13"."seq" = LEAST("r3"."c130", 9223372036854775806::bigint) + 1::bigint LIMIT 1) AS "r12"("c242")))) AS "r2"("c276", "c277", "c278", "c279", "c280", "c281", "c282", "c283", "c284", "c285", "c286", "c287", "c288", "c289", "c290") CROSS JOIN LATERAL (SELECT "r15"."ctid" FROM "timeback"."__stored_2t5q6mixyv" AS "r15" WHERE "r15"."at" = "r2"."c276" AND "r15"."created_at" = "r2"."c277" AND "r15"."has_metadata" = "r2"."c278" AND "r15"."has_owner" = "r2"."c279" AND "r15"."has_tools" = "r2"."c280" AND "r15"."identifier" = "r2"."c281" AND "r15"."kind" = "r2"."c282" AND "r15"."metadata_seq" = "r2"."c283" AND "r15"."owner_seq" = "r2"."c284" AND "r15"."revision" = "r2"."c285" AND "r15"."seq" = "r2"."c286" AND "r15"."standing" = "r2"."c287" AND "r15"."tools_seq" = "r2"."c288" AND "r15"."updated_at" = "r2"."c289" AND "r15"."version" = "r2"."c290" LIMIT 1) AS "r14"("ctid")) AS "r1"("c1") WHERE "r16"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_current_change_4mirz4gzwf"("qti"."__delta_news_document_change_cc5jooit32"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_document_change_73xmo2rqyn"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_change_cc5jooit32" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[];
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__upkeep_current_change_4mirz4gzwf"("__delta_news_document_change_cc5jooit32"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN PERFORM "qti"."__upkeep_current_change_v2xocitpti"("__delta_news_document_change_cc5jooit32"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_document_change_73xmo2rqyn"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_ref_trait_item_xtokwumj6l"("__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_4nlw2ykxps" ("document", "item_package", "package", "path", "start", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c5", "r1"."c6" FROM (SELECT "r5"."c46", "r5"."c47", "r5"."c48", "r5"."c49", "r5"."c50", "r5"."c51" FROM (SELECT DISTINCT "r3"."c10", "r3"."c11", "r3"."c12" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c10", "c11", "c12")) AS "r2"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r6"."c25", "r6"."c26", "r2"."c13", "r2"."c14", "r2"."c15", "r8"."c33" FROM (SELECT "r7"."document", "r7"."item_package" FROM "qti"."test_member" AS "r7" WHERE "r7"."package" = "r2"."c13" AND "r7"."path" = "r2"."c14" AND "r7"."start" = "r2"."c15" OFFSET 0) AS "r6"("c25", "c26") CROSS JOIN (SELECT "r9"."trait" FROM "qti"."item_ref_trait" AS "r9" WHERE "r9"."package" = "r2"."c13" AND "r9"."path" = "r2"."c14" AND "r9"."start" = "r2"."c15" OFFSET 0) AS "r8"("c33") OFFSET 0) AS "r5"("c46", "c47", "c48", "c49", "c50", "c51") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r11"."package" FROM "qti_traits"."__stored_4nlw2ykxps" AS "r11" WHERE "r11"."package" = "r5"."c48" AND "r11"."path" = "r5"."c49" AND "r11"."start" = "r5"."c50" AND "r11"."trait" = "r5"."c51" LIMIT 1) AS "r10"("c1")) OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_ref_trait_item_xtokwumj6l"("qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_ref_trait_item_dp4zqbcoub"("__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  DELETE FROM "qti_traits"."__stored_4nlw2ykxps" AS "r15" USING (SELECT DISTINCT "r4"."ctid" FROM (SELECT DISTINCT "r3"."c1", "r3"."c2", "r3"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r3"("c1", "c2", "c3", "c4")) AS "r2"("c7", "c8", "c9") CROSS JOIN LATERAL (SELECT "r5"."ctid", "r5"."document", "r5"."item_package", "r5"."package", "r5"."path", "r5"."start", "r5"."trait" FROM "qti_traits"."__stored_4nlw2ykxps" AS "r5" WHERE "r5"."package" = "r2"."c7" AND "r5"."path" = "r2"."c8" AND "r5"."start" = "r2"."c9" OFFSET 0) AS "r4"("ctid", "document", "item_package", "package", "path", "start", "trait") WHERE NOT EXISTS (SELECT FROM (SELECT FROM (SELECT DISTINCT "r8"."c10", "r8"."c11", "r8"."c12" FROM (SELECT "r9"."c1", "r9"."c2", "r9"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r9"("c1", "c2", "c3", "c4") OFFSET 0) AS "r8"("c10", "c11", "c12")) AS "r7"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r11"."c25" FROM (SELECT "r12"."document" FROM "qti"."test_member" AS "r12" WHERE "r12"."package" = "r7"."c13" AND "r12"."path" = "r7"."c14" AND "r12"."start" = "r7"."c15" AND "r4"."document" = "r12"."document" AND "r4"."item_package" = "r12"."item_package" OFFSET 0) AS "r11"("c25") CROSS JOIN (SELECT "r14"."trait" FROM "qti"."item_ref_trait" AS "r14" WHERE "r14"."package" = "r7"."c13" AND "r14"."path" = "r7"."c14" AND "r14"."start" = "r7"."c15" AND "r4"."trait" = "r14"."trait" OFFSET 0) AS "r13"("c33") WHERE "r4"."package" = "r7"."c13" AND "r4"."path" = "r7"."c14" AND "r4"."start" = "r7"."c15" OFFSET 0) AS "r10"("c46") OFFSET 0) AS "r6")) AS "r1"("c1") WHERE "r15"."ctid" = "r1"."c1" ;
  INSERT INTO "qti_traits"."__stored_4nlw2ykxps" ("document", "item_package", "package", "path", "start", "trait") SELECT "r16"."c1", "r16"."c2", "r16"."c3", "r16"."c4", "r16"."c5", "r16"."c6" FROM (SELECT "r20"."c46", "r20"."c47", "r20"."c48", "r20"."c49", "r20"."c50", "r20"."c51" FROM (SELECT DISTINCT "r18"."c10", "r18"."c11", "r18"."c12" FROM (SELECT "r19"."c1", "r19"."c2", "r19"."c3" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r19"("c1", "c2", "c3", "c4") OFFSET 0) AS "r18"("c10", "c11", "c12")) AS "r17"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT "r21"."c25", "r21"."c26", "r17"."c13", "r17"."c14", "r17"."c15", "r23"."c33" FROM (SELECT "r22"."document", "r22"."item_package" FROM "qti"."test_member" AS "r22" WHERE "r22"."package" = "r17"."c13" AND "r22"."path" = "r17"."c14" AND "r22"."start" = "r17"."c15" OFFSET 0) AS "r21"("c25", "c26") CROSS JOIN (SELECT "r24"."trait" FROM "qti"."item_ref_trait" AS "r24" WHERE "r24"."package" = "r17"."c13" AND "r24"."path" = "r17"."c14" AND "r24"."start" = "r17"."c15" OFFSET 0) AS "r23"("c33") OFFSET 0) AS "r20"("c46", "c47", "c48", "c49", "c50", "c51") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r26"."package" FROM "qti_traits"."__stored_4nlw2ykxps" AS "r26" WHERE "r26"."package" = "r20"."c48" AND "r26"."path" = "r20"."c49" AND "r26"."start" = "r20"."c50" AND "r26"."trait" = "r20"."c51" LIMIT 1) AS "r25"("c1")) OFFSET 0) AS "r16"("c1", "c2", "c3", "c4", "c5", "c6") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_ref_trait_item_dp4zqbcoub"("qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_item_ref_trait_nxzp6mo45k"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  "__prefix" "pg_catalog"."text";
  "__run" "pg_catalog"."uuid";
  "__fresh1" boolean;
  "__keys1_1" "pg_catalog"."text"[];
  "__took1_1" "pg_catalog"."text"[];
BEGIN
  IF 163458545602022::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_item_ref_trait_uahkd4dfwq"() AS "r1"("c1") INTO "__delta_news_item_ref_trait_utb3xi4r2x"; ELSE "__delta_news_item_ref_trait_utb3xi4r2x" := '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]; END IF;
  SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix";
  "__run" := "pg_catalog"."current_setting"("__prefix" || '_run'::"pg_catalog"."text", true)::"pg_catalog"."uuid";
  "__keys1_1" := '{}'::"pg_catalog"."text"[];
  SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r3"("c1", "c2", "c3", "c4", "c5") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  "__fresh1" := "pg_catalog"."pg_trigger_depth"() < 2 AND "qti"."__package_founding_fresh_ud6wf2fpfv"("__keys1_1", "__run");
  IF "__fresh1" AND "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN PERFORM "qti"."__upkeep_item_ref_trait_item_xtokwumj6l"("__delta_news_item_ref_trait_utb3xi4r2x"); END IF;
  IF NOT "__fresh1" AND "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN PERFORM "qti"."__upkeep_item_ref_trait_item_dp4zqbcoub"("__delta_news_item_ref_trait_utb3xi4r2x"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_item_ref_trait_nxzp6mo45k"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_trait_433txoi64i"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[], "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "__selection_news_document_e5yhjfynzt" "qti"."__delta_news_document_cndvxcubhg"[], "__selection_news_interaction_mljcm3v22t" "qti"."__delta_news_interaction_4dt4vp2fr6"[], "__selection_news_item_mode_ye3acumsmg" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_item_mode_hp5infdx5o" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_item_mode_gibp3kqhyf" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_item_mode_k7msbweisz" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_typed_declaration_name_kzj54omjfy" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_o6yobz577k" ("package", "path", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3" FROM (WITH "r2"("c90", "c91") AS MATERIALIZED ((SELECT "r4"."c5"::"pg_catalog"."text" AS "c90", "r4"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ye3acumsmg") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r5"."c5"::"pg_catalog"."text" AS "c90", "r5"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_k7msbweisz") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c5"::"pg_catalog"."text" AS "c90", "r6"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_gibp3kqhyf") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r7"."c5"::"pg_catalog"."text" AS "c90", "r7"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_hp5infdx5o") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r8"."c3"::"pg_catalog"."text" AS "c90", "r8"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_mljcm3v22t") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r9"."c5"::"pg_catalog"."text" AS "c90", "r9"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_kzj54omjfy") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r10"."c4"::"pg_catalog"."text" AS "c90", "r10"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_e5yhjfynzt") AS "r10"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r11"."c1"::"pg_catalog"."text" AS "c90", "r11"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") AS "r11"("c1", "c2") UNION SELECT "r12"."c1"::"pg_catalog"."text" AS "c90", "r12"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r12"("c1", "c2"))), "r3"("c94", "c95") AS MATERIALIZED (SELECT "r13"."c90", "r13"."c91" FROM "r2" AS "r13" OFFSET 0) SELECT "r14"."c275", "r14"."c276", "r14"."c277" FROM ((SELECT "r15"."c275", "r15"."c276", "r15"."c277" FROM (SELECT "r17"."c109"::"pg_catalog"."text", "r17"."c110"::"pg_catalog"."text", "r17"."c111" FROM "r3" AS "r16" CROSS JOIN LATERAL (SELECT "r18"."c106", "r18"."c107", "r18"."c108" FROM (SELECT "r16"."c94", "r16"."c95", 0::smallint FROM "qti"."item_mode" AS "r19" WHERE "r19"."adaptive" = true AND "r19"."package" = "r16"."c94" AND "r19"."path" = "r16"."c95" LIMIT 1::bigint) AS "r18"("c106", "c107", "c108") OFFSET 0) AS "r17"("c109", "c110", "c111") OFFSET 0) AS "r15"("c275", "c276", "c277") UNION ALL SELECT "r20"."c275", "r20"."c276", "r20"."c277" FROM (SELECT "r22"."c133"::"pg_catalog"."text", "r22"."c134"::"pg_catalog"."text", "r22"."c135" FROM "r3" AS "r21" CROSS JOIN LATERAL (SELECT "r23"."c130", "r23"."c131", "r23"."c132" FROM (SELECT "r21"."c94", "r21"."c95", 4::smallint FROM "qti"."item_mode" AS "r24" WHERE "r24"."has_template_processing" = true AND "r24"."package" = "r21"."c94" AND "r24"."path" = "r21"."c95" LIMIT 1::bigint) AS "r23"("c130", "c131", "c132") OFFSET 0) AS "r22"("c133", "c134", "c135") OFFSET 0) AS "r20"("c275", "c276", "c277") UNION ALL SELECT "r25"."c275", "r25"."c276", "r25"."c277" FROM (SELECT "r27"."c157"::"pg_catalog"."text", "r27"."c158"::"pg_catalog"."text", "r27"."c159" FROM "r3" AS "r26" CROSS JOIN LATERAL (SELECT "r28"."c154", "r28"."c155", "r28"."c156" FROM (SELECT "r26"."c94", "r26"."c95", 3::smallint FROM "qti"."item_mode" AS "r29" WHERE "r29"."has_partial_credit" = true AND "r29"."package" = "r26"."c94" AND "r29"."path" = "r26"."c95" LIMIT 1::bigint) AS "r28"("c154", "c155", "c156") OFFSET 0) AS "r27"("c157", "c158", "c159") OFFSET 0) AS "r25"("c275", "c276", "c277") UNION ALL SELECT "r30"."c275", "r30"."c276", "r30"."c277" FROM (SELECT "r32"."c181"::"pg_catalog"."text", "r32"."c182"::"pg_catalog"."text", "r32"."c183" FROM "r3" AS "r31" CROSS JOIN LATERAL (SELECT "r33"."c178", "r33"."c179", "r33"."c180" FROM (SELECT "r31"."c94", "r31"."c95", 1::smallint FROM "qti"."item_mode" AS "r34" WHERE "r34"."has_autoplay" = true AND "r34"."package" = "r31"."c94" AND "r34"."path" = "r31"."c95" LIMIT 1::bigint) AS "r33"("c178", "c179", "c180") OFFSET 0) AS "r32"("c181", "c182", "c183") OFFSET 0) AS "r30"("c275", "c276", "c277") UNION ALL SELECT "r35"."c275", "r35"."c276", "r35"."c277" FROM (SELECT "r37"."c206"::"pg_catalog"."text", "r37"."c207"::"pg_catalog"."text", "r37"."c208" FROM "r3" AS "r36" CROSS JOIN LATERAL (SELECT "r38"."c203", "r38"."c204", "r38"."c205" FROM (SELECT "r36"."c94", "r36"."c95", 6::smallint FROM "qti"."interaction" AS "r39" WHERE "r39"."kind" = 21::smallint AND "r39"."package" = "r36"."c94" AND "r39"."path" = "r36"."c95" LIMIT 1::bigint) AS "r38"("c203", "c204", "c205") OFFSET 0) AS "r37"("c206", "c207", "c208") OFFSET 0) AS "r35"("c275", "c276", "c277") UNION ALL SELECT "r40"."c275", "r40"."c276", "r40"."c277" FROM (SELECT "r42"."c231"::"pg_catalog"."text", "r42"."c232"::"pg_catalog"."text", "r42"."c233" FROM "r3" AS "r41" CROSS JOIN LATERAL (SELECT "r43"."c228", "r43"."c229", "r43"."c230" FROM (SELECT "r41"."c94", "r41"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r44" WHERE "r44"."base_type" = 10::smallint AND "r44"."package" = "r41"."c94" AND "r44"."path" = "r41"."c95" LIMIT 1::bigint) AS "r43"("c228", "c229", "c230") OFFSET 0) AS "r42"("c231", "c232", "c233") OFFSET 0) AS "r40"("c275", "c276", "c277") UNION ALL SELECT "r45"."c275", "r45"."c276", "r45"."c277" FROM (SELECT "r47"."c264"::"pg_catalog"."text", "r47"."c265"::"pg_catalog"."text", "r47"."c266" FROM "r3" AS "r46" CROSS JOIN LATERAL (SELECT "r48"."c261", "r48"."c262", "r48"."c263" FROM (SELECT "r46"."c94", "r46"."c95", 5::smallint FROM "qti"."document" AS "r49" WHERE "r49"."package" = "r46"."c94" AND "r49"."path" = "r46"."c95" AND "r49"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r51"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r51" WHERE "r51"."package" = "r46"."c94" AND "r51"."path" = "r46"."c95" OFFSET 0) AS "r50"("c256")) LIMIT 1::bigint) AS "r48"("c261", "c262", "c263") OFFSET 0) AS "r47"("c264", "c265", "c266") OFFSET 0) AS "r45"("c275", "c276", "c277"))) AS "r14"("c275", "c276", "c277")) AS "r1"("c1", "c2", "c3") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r53"."package" FROM "qti_traits"."__stored_o6yobz577k" AS "r53" WHERE "r53"."package" = "r1"."c1" AND "r53"."path" = "r1"."c2" AND "r53"."trait" = "r1"."c3" LIMIT 1) AS "r52"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_trait_433txoi64i"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_cndvxcubhg"[], "qti"."__delta_news_interaction_4dt4vp2fr6"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_trait_nsyh43dhqx"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[], "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "__selection_news_document_e5yhjfynzt" "qti"."__delta_news_document_cndvxcubhg"[], "__selection_news_interaction_mljcm3v22t" "qti"."__delta_news_interaction_4dt4vp2fr6"[], "__selection_news_item_mode_ye3acumsmg" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_item_mode_hp5infdx5o" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_item_mode_gibp3kqhyf" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_item_mode_k7msbweisz" "qti"."__delta_news_item_mode_dtcuxxlboa"[], "__selection_news_typed_declaration_name_kzj54omjfy" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  DELETE FROM "qti_traits"."__stored_o6yobz577k" AS "r65" USING (SELECT DISTINCT "r12"."ctid" FROM ((SELECT "r3"."c5"::"pg_catalog"."text" AS "c90", "r3"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ye3acumsmg") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r4"."c5"::"pg_catalog"."text" AS "c90", "r4"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_k7msbweisz") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r5"."c5"::"pg_catalog"."text" AS "c90", "r5"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_gibp3kqhyf") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c5"::"pg_catalog"."text" AS "c90", "r6"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_hp5infdx5o") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r7"."c3"::"pg_catalog"."text" AS "c90", "r7"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_mljcm3v22t") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r8"."c5"::"pg_catalog"."text" AS "c90", "r8"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_kzj54omjfy") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r9"."c4"::"pg_catalog"."text" AS "c90", "r9"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_e5yhjfynzt") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r10"."c1"::"pg_catalog"."text" AS "c90", "r10"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") AS "r10"("c1", "c2") UNION SELECT "r11"."c1"::"pg_catalog"."text" AS "c90", "r11"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r11"("c1", "c2"))) AS "r2"("c90", "c91") CROSS JOIN LATERAL (SELECT "r13"."ctid", "r13"."package", "r13"."path", "r13"."trait" FROM "qti_traits"."__stored_o6yobz577k" AS "r13" WHERE "r13"."package" = "r2"."c90" AND "r13"."path" = "r2"."c91" OFFSET 0) AS "r12"("ctid", "package", "path", "trait") WHERE NOT EXISTS (SELECT FROM (WITH "r15"("c90", "c91") AS MATERIALIZED ((SELECT "r17"."c5"::"pg_catalog"."text" AS "c90", "r17"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ye3acumsmg") AS "r17"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r18"."c5"::"pg_catalog"."text" AS "c90", "r18"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_k7msbweisz") AS "r18"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r19"."c5"::"pg_catalog"."text" AS "c90", "r19"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_gibp3kqhyf") AS "r19"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r20"."c5"::"pg_catalog"."text" AS "c90", "r20"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_hp5infdx5o") AS "r20"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r21"."c3"::"pg_catalog"."text" AS "c90", "r21"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_mljcm3v22t") AS "r21"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r22"."c5"::"pg_catalog"."text" AS "c90", "r22"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_kzj54omjfy") AS "r22"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r23"."c4"::"pg_catalog"."text" AS "c90", "r23"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_e5yhjfynzt") AS "r23"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r24"."c1"::"pg_catalog"."text" AS "c90", "r24"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") AS "r24"("c1", "c2") UNION SELECT "r25"."c1"::"pg_catalog"."text" AS "c90", "r25"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r25"("c1", "c2"))), "r16"("c94", "c95") AS MATERIALIZED (SELECT "r26"."c90", "r26"."c91" FROM "r15" AS "r26" OFFSET 0) SELECT "r27"."c275", "r27"."c276", "r27"."c277" FROM ((SELECT "r28"."c275", "r28"."c276", "r28"."c277" FROM (SELECT "r30"."c109"::"pg_catalog"."text", "r30"."c110"::"pg_catalog"."text", "r30"."c111" FROM "r16" AS "r29" CROSS JOIN LATERAL (SELECT "r31"."c106", "r31"."c107", "r31"."c108" FROM (SELECT "r29"."c94", "r29"."c95", 0::smallint FROM "qti"."item_mode" AS "r32" WHERE "r32"."adaptive" = true AND "r32"."package" = "r29"."c94" AND "r32"."path" = "r29"."c95" LIMIT 1::bigint) AS "r31"("c106", "c107", "c108") OFFSET 0) AS "r30"("c109", "c110", "c111") OFFSET 0) AS "r28"("c275", "c276", "c277") UNION ALL SELECT "r33"."c275", "r33"."c276", "r33"."c277" FROM (SELECT "r35"."c133"::"pg_catalog"."text", "r35"."c134"::"pg_catalog"."text", "r35"."c135" FROM "r16" AS "r34" CROSS JOIN LATERAL (SELECT "r36"."c130", "r36"."c131", "r36"."c132" FROM (SELECT "r34"."c94", "r34"."c95", 4::smallint FROM "qti"."item_mode" AS "r37" WHERE "r37"."has_template_processing" = true AND "r37"."package" = "r34"."c94" AND "r37"."path" = "r34"."c95" LIMIT 1::bigint) AS "r36"("c130", "c131", "c132") OFFSET 0) AS "r35"("c133", "c134", "c135") OFFSET 0) AS "r33"("c275", "c276", "c277") UNION ALL SELECT "r38"."c275", "r38"."c276", "r38"."c277" FROM (SELECT "r40"."c157"::"pg_catalog"."text", "r40"."c158"::"pg_catalog"."text", "r40"."c159" FROM "r16" AS "r39" CROSS JOIN LATERAL (SELECT "r41"."c154", "r41"."c155", "r41"."c156" FROM (SELECT "r39"."c94", "r39"."c95", 3::smallint FROM "qti"."item_mode" AS "r42" WHERE "r42"."has_partial_credit" = true AND "r42"."package" = "r39"."c94" AND "r42"."path" = "r39"."c95" LIMIT 1::bigint) AS "r41"("c154", "c155", "c156") OFFSET 0) AS "r40"("c157", "c158", "c159") OFFSET 0) AS "r38"("c275", "c276", "c277") UNION ALL SELECT "r43"."c275", "r43"."c276", "r43"."c277" FROM (SELECT "r45"."c181"::"pg_catalog"."text", "r45"."c182"::"pg_catalog"."text", "r45"."c183" FROM "r16" AS "r44" CROSS JOIN LATERAL (SELECT "r46"."c178", "r46"."c179", "r46"."c180" FROM (SELECT "r44"."c94", "r44"."c95", 1::smallint FROM "qti"."item_mode" AS "r47" WHERE "r47"."has_autoplay" = true AND "r47"."package" = "r44"."c94" AND "r47"."path" = "r44"."c95" LIMIT 1::bigint) AS "r46"("c178", "c179", "c180") OFFSET 0) AS "r45"("c181", "c182", "c183") OFFSET 0) AS "r43"("c275", "c276", "c277") UNION ALL SELECT "r48"."c275", "r48"."c276", "r48"."c277" FROM (SELECT "r50"."c206"::"pg_catalog"."text", "r50"."c207"::"pg_catalog"."text", "r50"."c208" FROM "r16" AS "r49" CROSS JOIN LATERAL (SELECT "r51"."c203", "r51"."c204", "r51"."c205" FROM (SELECT "r49"."c94", "r49"."c95", 6::smallint FROM "qti"."interaction" AS "r52" WHERE "r52"."kind" = 21::smallint AND "r52"."package" = "r49"."c94" AND "r52"."path" = "r49"."c95" LIMIT 1::bigint) AS "r51"("c203", "c204", "c205") OFFSET 0) AS "r50"("c206", "c207", "c208") OFFSET 0) AS "r48"("c275", "c276", "c277") UNION ALL SELECT "r53"."c275", "r53"."c276", "r53"."c277" FROM (SELECT "r55"."c231"::"pg_catalog"."text", "r55"."c232"::"pg_catalog"."text", "r55"."c233" FROM "r16" AS "r54" CROSS JOIN LATERAL (SELECT "r56"."c228", "r56"."c229", "r56"."c230" FROM (SELECT "r54"."c94", "r54"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r57" WHERE "r57"."base_type" = 10::smallint AND "r57"."package" = "r54"."c94" AND "r57"."path" = "r54"."c95" LIMIT 1::bigint) AS "r56"("c228", "c229", "c230") OFFSET 0) AS "r55"("c231", "c232", "c233") OFFSET 0) AS "r53"("c275", "c276", "c277") UNION ALL SELECT "r58"."c275", "r58"."c276", "r58"."c277" FROM (SELECT "r60"."c264"::"pg_catalog"."text", "r60"."c265"::"pg_catalog"."text", "r60"."c266" FROM "r16" AS "r59" CROSS JOIN LATERAL (SELECT "r61"."c261", "r61"."c262", "r61"."c263" FROM (SELECT "r59"."c94", "r59"."c95", 5::smallint FROM "qti"."document" AS "r62" WHERE "r62"."package" = "r59"."c94" AND "r62"."path" = "r59"."c95" AND "r62"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r64"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r64" WHERE "r64"."package" = "r59"."c94" AND "r64"."path" = "r59"."c95" OFFSET 0) AS "r63"("c256")) LIMIT 1::bigint) AS "r61"("c261", "c262", "c263") OFFSET 0) AS "r60"("c264", "c265", "c266") OFFSET 0) AS "r58"("c275", "c276", "c277"))) AS "r27"("c275", "c276", "c277")) AS "r14"("c1", "c2", "c3") WHERE "r12"."package" = "r14"."c1" AND "r12"."path" = "r14"."c2" AND "r12"."trait" = "r14"."c3")) AS "r1"("c1") WHERE "r65"."ctid" = "r1"."c1" ;
  INSERT INTO "qti_traits"."__stored_o6yobz577k" ("package", "path", "trait") SELECT "r66"."c1", "r66"."c2", "r66"."c3" FROM (WITH "r67"("c90", "c91") AS MATERIALIZED ((SELECT "r69"."c5"::"pg_catalog"."text" AS "c90", "r69"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ye3acumsmg") AS "r69"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r70"."c5"::"pg_catalog"."text" AS "c90", "r70"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_k7msbweisz") AS "r70"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r71"."c5"::"pg_catalog"."text" AS "c90", "r71"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_gibp3kqhyf") AS "r71"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r72"."c5"::"pg_catalog"."text" AS "c90", "r72"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_item_mode_hp5infdx5o") AS "r72"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r73"."c3"::"pg_catalog"."text" AS "c90", "r73"."c4"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_interaction_mljcm3v22t") AS "r73"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r74"."c5"::"pg_catalog"."text" AS "c90", "r74"."c6"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_kzj54omjfy") AS "r74"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r75"."c4"::"pg_catalog"."text" AS "c90", "r75"."c5"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__selection_news_document_e5yhjfynzt") AS "r75"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r76"."c1"::"pg_catalog"."text" AS "c90", "r76"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") AS "r76"("c1", "c2") UNION SELECT "r77"."c1"::"pg_catalog"."text" AS "c90", "r77"."c2"::"pg_catalog"."text" AS "c91" FROM "pg_catalog"."unnest"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r77"("c1", "c2"))), "r68"("c94", "c95") AS MATERIALIZED (SELECT "r78"."c90", "r78"."c91" FROM "r67" AS "r78" OFFSET 0) SELECT "r79"."c275", "r79"."c276", "r79"."c277" FROM ((SELECT "r80"."c275", "r80"."c276", "r80"."c277" FROM (SELECT "r82"."c109"::"pg_catalog"."text", "r82"."c110"::"pg_catalog"."text", "r82"."c111" FROM "r68" AS "r81" CROSS JOIN LATERAL (SELECT "r83"."c106", "r83"."c107", "r83"."c108" FROM (SELECT "r81"."c94", "r81"."c95", 0::smallint FROM "qti"."item_mode" AS "r84" WHERE "r84"."adaptive" = true AND "r84"."package" = "r81"."c94" AND "r84"."path" = "r81"."c95" LIMIT 1::bigint) AS "r83"("c106", "c107", "c108") OFFSET 0) AS "r82"("c109", "c110", "c111") OFFSET 0) AS "r80"("c275", "c276", "c277") UNION ALL SELECT "r85"."c275", "r85"."c276", "r85"."c277" FROM (SELECT "r87"."c133"::"pg_catalog"."text", "r87"."c134"::"pg_catalog"."text", "r87"."c135" FROM "r68" AS "r86" CROSS JOIN LATERAL (SELECT "r88"."c130", "r88"."c131", "r88"."c132" FROM (SELECT "r86"."c94", "r86"."c95", 4::smallint FROM "qti"."item_mode" AS "r89" WHERE "r89"."has_template_processing" = true AND "r89"."package" = "r86"."c94" AND "r89"."path" = "r86"."c95" LIMIT 1::bigint) AS "r88"("c130", "c131", "c132") OFFSET 0) AS "r87"("c133", "c134", "c135") OFFSET 0) AS "r85"("c275", "c276", "c277") UNION ALL SELECT "r90"."c275", "r90"."c276", "r90"."c277" FROM (SELECT "r92"."c157"::"pg_catalog"."text", "r92"."c158"::"pg_catalog"."text", "r92"."c159" FROM "r68" AS "r91" CROSS JOIN LATERAL (SELECT "r93"."c154", "r93"."c155", "r93"."c156" FROM (SELECT "r91"."c94", "r91"."c95", 3::smallint FROM "qti"."item_mode" AS "r94" WHERE "r94"."has_partial_credit" = true AND "r94"."package" = "r91"."c94" AND "r94"."path" = "r91"."c95" LIMIT 1::bigint) AS "r93"("c154", "c155", "c156") OFFSET 0) AS "r92"("c157", "c158", "c159") OFFSET 0) AS "r90"("c275", "c276", "c277") UNION ALL SELECT "r95"."c275", "r95"."c276", "r95"."c277" FROM (SELECT "r97"."c181"::"pg_catalog"."text", "r97"."c182"::"pg_catalog"."text", "r97"."c183" FROM "r68" AS "r96" CROSS JOIN LATERAL (SELECT "r98"."c178", "r98"."c179", "r98"."c180" FROM (SELECT "r96"."c94", "r96"."c95", 1::smallint FROM "qti"."item_mode" AS "r99" WHERE "r99"."has_autoplay" = true AND "r99"."package" = "r96"."c94" AND "r99"."path" = "r96"."c95" LIMIT 1::bigint) AS "r98"("c178", "c179", "c180") OFFSET 0) AS "r97"("c181", "c182", "c183") OFFSET 0) AS "r95"("c275", "c276", "c277") UNION ALL SELECT "r100"."c275", "r100"."c276", "r100"."c277" FROM (SELECT "r102"."c206"::"pg_catalog"."text", "r102"."c207"::"pg_catalog"."text", "r102"."c208" FROM "r68" AS "r101" CROSS JOIN LATERAL (SELECT "r103"."c203", "r103"."c204", "r103"."c205" FROM (SELECT "r101"."c94", "r101"."c95", 6::smallint FROM "qti"."interaction" AS "r104" WHERE "r104"."kind" = 21::smallint AND "r104"."package" = "r101"."c94" AND "r104"."path" = "r101"."c95" LIMIT 1::bigint) AS "r103"("c203", "c204", "c205") OFFSET 0) AS "r102"("c206", "c207", "c208") OFFSET 0) AS "r100"("c275", "c276", "c277") UNION ALL SELECT "r105"."c275", "r105"."c276", "r105"."c277" FROM (SELECT "r107"."c231"::"pg_catalog"."text", "r107"."c232"::"pg_catalog"."text", "r107"."c233" FROM "r68" AS "r106" CROSS JOIN LATERAL (SELECT "r108"."c228", "r108"."c229", "r108"."c230" FROM (SELECT "r106"."c94", "r106"."c95", 2::smallint FROM "qti"."typed_declaration_name" AS "r109" WHERE "r109"."base_type" = 10::smallint AND "r109"."package" = "r106"."c94" AND "r109"."path" = "r106"."c95" LIMIT 1::bigint) AS "r108"("c228", "c229", "c230") OFFSET 0) AS "r107"("c231", "c232", "c233") OFFSET 0) AS "r105"("c275", "c276", "c277") UNION ALL SELECT "r110"."c275", "r110"."c276", "r110"."c277" FROM (SELECT "r112"."c264"::"pg_catalog"."text", "r112"."c265"::"pg_catalog"."text", "r112"."c266" FROM "r68" AS "r111" CROSS JOIN LATERAL (SELECT "r113"."c261", "r113"."c262", "r113"."c263" FROM (SELECT "r111"."c94", "r111"."c95", 5::smallint FROM "qti"."document" AS "r114" WHERE "r114"."package" = "r111"."c94" AND "r114"."path" = "r111"."c95" AND "r114"."root" = 0::smallint AND NOT EXISTS (SELECT 1 FROM (SELECT "r116"."package" FROM "qti"."__stored_wyciv4xk6w" AS "r116" WHERE "r116"."package" = "r111"."c94" AND "r116"."path" = "r111"."c95" OFFSET 0) AS "r115"("c256")) LIMIT 1::bigint) AS "r113"("c261", "c262", "c263") OFFSET 0) AS "r112"("c264", "c265", "c266") OFFSET 0) AS "r110"("c275", "c276", "c277"))) AS "r79"("c275", "c276", "c277")) AS "r66"("c1", "c2", "c3") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r118"."package" FROM "qti_traits"."__stored_o6yobz577k" AS "r118" WHERE "r118"."package" = "r66"."c1" AND "r118"."path" = "r66"."c2" AND "r118"."trait" = "r66"."c3" LIMIT 1) AS "r117"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_trait_nsyh43dhqx"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_cndvxcubhg"[], "qti"."__delta_news_interaction_4dt4vp2fr6"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_u3ownsxoze"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__selection_news_document_e5yhjfynzt" "qti"."__delta_news_document_cndvxcubhg"[];
  "__selection_news_interaction_mljcm3v22t" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__selection_news_item_mode_ye3acumsmg" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__selection_news_item_mode_hp5infdx5o" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__selection_news_item_mode_gibp3kqhyf" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__selection_news_item_mode_k7msbweisz" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__selection_news_typed_declaration_name_kzj54omjfy" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__run" "pg_catalog"."uuid";
  "__fresh1" boolean;
  "__keys1_1" "pg_catalog"."text"[];
  "__took1_1" "pg_catalog"."text"[];
BEGIN
  SELECT "r1"."c1" FROM "qti"."__judge_prefix"() AS "r1"("c1") INTO "__prefix";
  "__delta_news_document_cndvxcubhg" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[];
  "__delta_news_typed_declaration_name_uyblmi6kz7" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  IF 1054476704279722::bigint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "qti"."__judge_net_interaction_juadb34ihr"() AS "r2"("c1") INTO "__delta_news_interaction_4dt4vp2fr6"; ELSE "__delta_news_interaction_4dt4vp2fr6" := '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]; END IF;
  IF 730753238066291::bigint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "qti"."__judge_net_item_mode_epvwkwnxrj"() AS "r3"("c1") INTO "__delta_news_item_mode_dtcuxxlboa"; ELSE "__delta_news_item_mode_dtcuxxlboa" := '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]; END IF;
  IF 645328549342482::bigint = ANY ("__tags") THEN SELECT "r4"."c1", "r4"."c2" FROM "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_4vcchrs2dr"() AS "r4"("c1", "c2") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"; ELSE "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" := '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[]; "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" := '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."digest", "r5"."extractor", "r5"."identifier", "r5"."package", "r5"."path", "r5"."root", "r5"."__count")::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "pg_catalog"."unnest"("__delta_news_document_cndvxcubhg") AS "r5" WHERE "r5"."root" = 0::smallint INTO "__selection_news_document_e5yhjfynzt";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."declaration_kind", "r6"."kind", "r6"."package", "r6"."path", "r6"."response_identifier", "r6"."start", "r6"."__count")::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "pg_catalog"."unnest"("__delta_news_interaction_4dt4vp2fr6") AS "r6" WHERE "r6"."kind" = 21::smallint INTO "__selection_news_interaction_mljcm3v22t";
  SELECT COALESCE("pg_catalog"."array_agg"(("r7"."adaptive", "r7"."has_autoplay", "r7"."has_partial_credit", "r7"."has_template_processing", "r7"."package", "r7"."path", "r7"."root", "r7"."time_dependent", "r7"."__count")::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r7" WHERE "r7"."adaptive" = true INTO "__selection_news_item_mode_ye3acumsmg";
  SELECT COALESCE("pg_catalog"."array_agg"(("r8"."adaptive", "r8"."has_autoplay", "r8"."has_partial_credit", "r8"."has_template_processing", "r8"."package", "r8"."path", "r8"."root", "r8"."time_dependent", "r8"."__count")::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r8" WHERE "r8"."has_autoplay" = true INTO "__selection_news_item_mode_hp5infdx5o";
  SELECT COALESCE("pg_catalog"."array_agg"(("r9"."adaptive", "r9"."has_autoplay", "r9"."has_partial_credit", "r9"."has_template_processing", "r9"."package", "r9"."path", "r9"."root", "r9"."time_dependent", "r9"."__count")::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r9" WHERE "r9"."has_partial_credit" = true INTO "__selection_news_item_mode_gibp3kqhyf";
  SELECT COALESCE("pg_catalog"."array_agg"(("r10"."adaptive", "r10"."has_autoplay", "r10"."has_partial_credit", "r10"."has_template_processing", "r10"."package", "r10"."path", "r10"."root", "r10"."time_dependent", "r10"."__count")::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r10" WHERE "r10"."has_template_processing" = true INTO "__selection_news_item_mode_k7msbweisz";
  SELECT COALESCE("pg_catalog"."array_agg"(("r11"."base_type", "r11"."cardinality", "r11"."declaration_kind", "r11"."identifier", "r11"."package", "r11"."path", "r11"."start", "r11"."__count")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r11" WHERE "r11"."base_type" = 10::smallint INTO "__selection_news_typed_declaration_name_kzj54omjfy";
  "__run" := "pg_catalog"."current_setting"("__prefix" || '_run'::"pg_catalog"."text", true)::"pg_catalog"."uuid";
  "__keys1_1" := '{}'::"pg_catalog"."text"[];
  SELECT COALESCE("pg_catalog"."array_agg"("r12"."c1"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") AS "r12"("c1", "c2", "c3") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r13"."c1"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") AS "r13"("c1", "c2") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r14"."c4"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_document_cndvxcubhg") AS "r14"("c1", "c2", "c3", "c4", "c5", "c6", "c7") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r15"."c3"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_interaction_4dt4vp2fr6") AS "r15"("c1", "c2", "c3", "c4", "c5", "c6", "c7") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r16"."c5"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r16"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r17"."c5"), '{}'::"pg_catalog"."text"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r17"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  "__fresh1" := "pg_catalog"."pg_trigger_depth"() < 2 AND "qti"."__package_founding_fresh_ud6wf2fpfv"("__keys1_1", "__run");
  IF "__fresh1" AND ("pg_catalog"."cardinality"("__selection_news_item_mode_ye3acumsmg") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_k7msbweisz") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_gibp3kqhyf") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_hp5infdx5o") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_mljcm3v22t") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_kzj54omjfy") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_e5yhjfynzt") > 0) THEN PERFORM "qti"."__upkeep_item_trait_433txoi64i"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7", "__selection_news_document_e5yhjfynzt", "__selection_news_interaction_mljcm3v22t", "__selection_news_item_mode_ye3acumsmg", "__selection_news_item_mode_hp5infdx5o", "__selection_news_item_mode_gibp3kqhyf", "__selection_news_item_mode_k7msbweisz", "__selection_news_typed_declaration_name_kzj54omjfy"); END IF;
  IF NOT "__fresh1" AND ("pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_e5yhjfynzt") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_mljcm3v22t") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_ye3acumsmg") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_hp5infdx5o") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_gibp3kqhyf") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_k7msbweisz") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_kzj54omjfy") > 0) THEN PERFORM "qti"."__upkeep_item_trait_nsyh43dhqx"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae", "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7", "__selection_news_document_e5yhjfynzt", "__selection_news_interaction_mljcm3v22t", "__selection_news_item_mode_ye3acumsmg", "__selection_news_item_mode_hp5infdx5o", "__selection_news_item_mode_gibp3kqhyf", "__selection_news_item_mode_k7msbweisz", "__selection_news_typed_declaration_name_kzj54omjfy"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_u3ownsxoze"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
  IF "pg_catalog"."pg_trigger_depth"() > 1 THEN SET CONSTRAINTS "qti"."__judge" DEFERRED; INSERT INTO "qti"."__judge_marker" AS "r1" ("nonce") VALUES (NEW."nonce") RETURNING "r1"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r2" WHERE "r2"."ctid" = "__at" ; ELSE SELECT "r3"."c1" FROM "qti"."__judge_prefix"() AS "r3"("c1") INTO "__prefix"; IF COALESCE("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text") <> NEW."nonce"::"pg_catalog"."text" THEN RAISE EXCEPTION 'the rule judge''s state of this transaction was reset before COMMIT' USING ERRCODE = '55000'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'a RESET ALL or DISCARD after a write discards what the rule judge reads of it at COMMIT; write again in a transaction that resets no setting'::"pg_catalog"."text"; END IF; "__set" := "pg_catalog"."set_config"("__prefix" || '_run'::"pg_catalog"."text", "pg_catalog"."gen_random_uuid"()::"pg_catalog"."text", true); "__due" := '{}'::smallint[]; "__tags" := '{}'::bigint[]; "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r4"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r4"("c1") LOOP IF "__tag" < 730753238066291::bigint THEN IF "__tag" < 358453890063973::bigint THEN IF "__tag" < 163458545602022::bigint THEN IF "__tag" < 60372717130311::bigint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE IF "__tag" < 156785010945531::bigint THEN "__due" := "__due" || '{28}'::smallint[]; ELSE "__due" := "__due" || '{14,17}'::smallint[]; PERFORM "qti"."__judge_net_item_trait_rprq3edbbp"(); END IF; END IF; ELSE IF "__tag" < 222184018397575::bigint THEN IF "__tag" < 184919373935502::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{21}'::smallint[]; END IF; ELSE IF "__tag" < 290026755496193::bigint THEN "__due" := "__due" || '{3,13}'::smallint[]; PERFORM "qti"."__judge_net_document_e4wb7uo5xm"(); ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 645328549342482::bigint THEN IF "__tag" < 538384790845080::bigint THEN IF "__tag" < 530435882069686::bigint THEN "__due" := "__due" || '{18}'::smallint[]; ELSE "__due" := "__due" || '{11}'::smallint[]; END IF; ELSE IF "__tag" < 538884480365597::bigint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{23}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 695810548017804::bigint THEN IF "__tag" < 660749673754379::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{12}'::smallint[]; END IF; ELSE IF "__tag" < 705015920384622::bigint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; END IF; END IF; ELSE IF "__tag" < 960189695945496::bigint THEN IF "__tag" < 838601466827351::bigint THEN IF "__tag" < 816925324135042::bigint THEN IF "__tag" < 779991748620205::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0,6}'::smallint[]; PERFORM "qti"."__judge_net_document_change_k4y5lkztgl"(); END IF; ELSE IF "__tag" < 818529054341649::bigint THEN "__due" := "__due" || '{7}'::smallint[]; ELSE "__due" := "__due" || '{20}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 882442512396808::bigint THEN IF "__tag" < 876096551176650::bigint THEN "__due" := "__due" || '{1,3}'::smallint[]; PERFORM "qti"."__judge_net_typed_declaration_name_7gj7hfachr"(); ELSE "__due" := "__due" || '{26}'::smallint[]; END IF; ELSE IF "__tag" < 909383404202025::bigint THEN "__due" := "__due" || '{19}'::smallint[]; ELSE "__due" := "__due" || '{16}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 1043683052262471::bigint THEN IF "__tag" < 1004075745557038::bigint THEN IF "__tag" < 976889092187559::bigint THEN "__due" := "__due" || '{24}'::smallint[]; ELSE "__due" := "__due" || '{22}'::smallint[]; END IF; ELSE IF "__tag" < 1012675666766988::bigint THEN "__due" := "__due" || '{9}'::smallint[]; ELSE "__due" := "__due" || '{27}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 1061049812056251::bigint THEN IF "__tag" < 1054476704279722::bigint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; ELSE IF "__tag" < 1070823424047423::bigint THEN "__due" := "__due" || '{15}'::smallint[]; ELSE "__due" := "__due" || '{25}'::smallint[]; END IF; END IF; END IF; END IF; END IF; END LOOP; IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF; "__locks" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; PERFORM "r5"."c5" FROM (SELECT "qti"."__borrow_escalating"("pg_catalog"."array_agg"("r6"."c1" ORDER BY "r6"."c3", "r6"."c1"), "pg_catalog"."array_agg"("r6"."c2" ORDER BY "r6"."c3", "r6"."c1"), 17::bigint, ARRAY(SELECT DISTINCT 1266637395197952::bigint & (-281474976710656)::bigint))::"pg_catalog"."text" FROM (SELECT "r7"."c1", "pg_catalog"."bool_or"("r7"."c2"), "r7"."c3", true FROM (SELECT "r8"."c1", true, ('{0,1,2,3,4,5,6,7,8}'::bigint[])[("r8"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__locks") AS "r8"("c1") OFFSET 0) AS "r7"("c1", "c2", "c3") GROUP BY "r7"."c1", "r7"."c3") AS "r6"("c1", "c2", "c3", "c4") GROUP BY "r6"."c4") AS "r5"("c5"); FOR "__lo", "__hi", "__again" IN SELECT ('{0,3,4}'::smallint[])["r9"."c1"] AS "c2", ('{3,4,29}'::smallint[])["r9"."c1"] AS "c3", ('{true,true,false}'::boolean[])["r9"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r9"("c1") ORDER BY "r9"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r10"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r10"("c1") WHERE "r10"."c1" >= "__lo" AND "r10"."c1" < "__hi" ORDER BY "r10"."c1" LOOP IF "__part" < 14::smallint THEN IF "__part" < 7::smallint THEN IF "__part" < 3::smallint THEN IF "__part" < 1::smallint THEN PERFORM "qti"."__judge_document_change_73xmo2rqyn"("__tags"); ELSE IF "__part" < 2::smallint THEN PERFORM "qti"."__judge_typed_declaration_name_zahsrkmzyf"("__tags"); ELSE PERFORM "qti"."__judge_item_ref_trait_nxzp6mo45k"("__tags"); END IF; END IF; ELSE IF "__part" < 5::smallint THEN IF "__part" < 4::smallint THEN PERFORM "qti"."__judge_canonical_232_fa_50_baa_3182_ee_u3ownsxoze"("__tags"); ELSE PERFORM "qti"."__judge_document_reference_gd66hedvu6"("__tags"); END IF; ELSE IF "__part" < 6::smallint THEN PERFORM "qti"."__judge_package_bundle_h43z5dgyzi"("__tags"); ELSE PERFORM "qti"."__judge_document_change_qyyakuoqgj"("__tags"); END IF; END IF; END IF; ELSE IF "__part" < 10::smallint THEN IF "__part" < 8::smallint THEN PERFORM "qti"."__judge_choice_rename_rnqrls2g7c"("__tags"); ELSE IF "__part" < 9::smallint THEN PERFORM "qti"."__judge_content_json_4qyklmmomc"("__tags"); ELSE PERFORM "qti"."__judge_declaration_name_2b4c2qm4yk"("__tags"); END IF; END IF; ELSE IF "__part" < 12::smallint THEN IF "__part" < 11::smallint THEN PERFORM "qti"."__judge_current_change_gtvwvwkkxw"("__tags"); ELSE PERFORM "qti"."__judge_document_metadata_t4r6qebp7e"("__tags"); END IF; ELSE IF "__part" < 13::smallint THEN PERFORM "qti"."__judge_document_owner_ugu7ukjjpk"("__tags"); ELSE PERFORM "qti"."__judge_document_ngp2bohp65"("__tags"); END IF; END IF; END IF; END IF; ELSE IF "__part" < 21::smallint THEN IF "__part" < 17::smallint THEN IF "__part" < 15::smallint THEN PERFORM "qti"."__judge_item_trait_il6ghh5bow"("__tags"); ELSE IF "__part" < 16::smallint THEN PERFORM "qti"."__judge_test_member_6ozszxmjw4"("__tags"); ELSE PERFORM "qti"."__judge_item_ref_trait_item_dql5v473rl"("__tags"); END IF; END IF; ELSE IF "__part" < 19::smallint THEN IF "__part" < 18::smallint THEN PERFORM "qti"."__judge_item_trait_vl6lmvgiyr"("__tags"); ELSE PERFORM "qti"."__judge_json_slot_dw44n4vfv7"("__tags"); END IF; ELSE IF "__part" < 20::smallint THEN PERFORM "qti"."__judge_custom_operator_call_lij43zegsy"("__tags"); ELSE PERFORM "qti"."__judge_version_document_u2wunjba3m"("__tags"); END IF; END IF; END IF; ELSE IF "__part" < 25::smallint THEN IF "__part" < 23::smallint THEN IF "__part" < 22::smallint THEN PERFORM "qti"."__judge_test_tools_drh4zucdaw"("__tags"); ELSE PERFORM "qti"."__judge_body_slot_altes2z3ps"("__tags"); END IF; ELSE IF "__part" < 24::smallint THEN PERFORM "qti"."__judge_json_slot_media_aju6iy5uln"("__tags"); ELSE PERFORM "qti"."__judge_xml_slot_media_iuspipa4o2"("__tags"); END IF; END IF; ELSE IF "__part" < 27::smallint THEN IF "__part" < 26::smallint THEN PERFORM "qti"."__judge_json_slot_reference_cpqktz5nsx"("__tags"); ELSE PERFORM "qti"."__judge_xml_slot_reference_ccsek4h75y"("__tags"); END IF; ELSE IF "__part" < 28::smallint THEN PERFORM "qti"."__judge_reference_target_ezcma5bm7h"("__tags"); ELSE PERFORM "qti"."__judge_xml_slot_pex2pggmzp"("__tags"); END IF; END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r11"("c1") LOOP IF "__tag" < 730753238066291::bigint THEN IF "__tag" < 358453890063973::bigint THEN IF "__tag" < 163458545602022::bigint THEN IF "__tag" < 60372717130311::bigint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE IF "__tag" < 156785010945531::bigint THEN "__due" := "__due" || '{28}'::smallint[]; ELSE "__due" := "__due" || '{14,17}'::smallint[]; PERFORM "qti"."__judge_net_item_trait_rprq3edbbp"(); END IF; END IF; ELSE IF "__tag" < 222184018397575::bigint THEN IF "__tag" < 184919373935502::bigint THEN "__due" := "__due" || '{2}'::smallint[]; ELSE "__due" := "__due" || '{21}'::smallint[]; END IF; ELSE IF "__tag" < 290026755496193::bigint THEN "__due" := "__due" || '{3,13}'::smallint[]; PERFORM "qti"."__judge_net_document_e4wb7uo5xm"(); ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 645328549342482::bigint THEN IF "__tag" < 538384790845080::bigint THEN IF "__tag" < 530435882069686::bigint THEN "__due" := "__due" || '{18}'::smallint[]; ELSE "__due" := "__due" || '{11}'::smallint[]; END IF; ELSE IF "__tag" < 538884480365597::bigint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{23}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 695810548017804::bigint THEN IF "__tag" < 660749673754379::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{12}'::smallint[]; END IF; ELSE IF "__tag" < 705015920384622::bigint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; END IF; END IF; ELSE IF "__tag" < 960189695945496::bigint THEN IF "__tag" < 838601466827351::bigint THEN IF "__tag" < 816925324135042::bigint THEN IF "__tag" < 779991748620205::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0,6}'::smallint[]; PERFORM "qti"."__judge_net_document_change_k4y5lkztgl"(); END IF; ELSE IF "__tag" < 818529054341649::bigint THEN "__due" := "__due" || '{7}'::smallint[]; ELSE "__due" := "__due" || '{20}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 882442512396808::bigint THEN IF "__tag" < 876096551176650::bigint THEN "__due" := "__due" || '{1,3}'::smallint[]; PERFORM "qti"."__judge_net_typed_declaration_name_7gj7hfachr"(); ELSE "__due" := "__due" || '{26}'::smallint[]; END IF; ELSE IF "__tag" < 909383404202025::bigint THEN "__due" := "__due" || '{19}'::smallint[]; ELSE "__due" := "__due" || '{16}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 1043683052262471::bigint THEN IF "__tag" < 1004075745557038::bigint THEN IF "__tag" < 976889092187559::bigint THEN "__due" := "__due" || '{24}'::smallint[]; ELSE "__due" := "__due" || '{22}'::smallint[]; END IF; ELSE IF "__tag" < 1012675666766988::bigint THEN "__due" := "__due" || '{9}'::smallint[]; ELSE "__due" := "__due" || '{27}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 1061049812056251::bigint THEN IF "__tag" < 1054476704279722::bigint THEN "__due" := "__due" || '{10}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; ELSE IF "__tag" < 1070823424047423::bigint THEN "__due" := "__due" || '{15}'::smallint[]; ELSE "__due" := "__due" || '{25}'::smallint[]; END IF; END IF; END IF; END IF; END IF; END LOOP; END IF; END LOOP; FOR "__tag" IN SELECT DISTINCT "r12"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r12"("c1") LOOP IF "__tag" < 730753238066291::bigint THEN IF "__tag" < 358453890063973::bigint THEN IF "__tag" < 163458545602022::bigint THEN IF "__tag" < 60372717130311::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d4495355096947_r'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE IF "__tag" < 156785010945531::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_r'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_n156785010945531_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_n156785010945531_r'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; ELSE IF "__tag" < 222184018397575::bigint THEN IF "__tag" < 184919373935502::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; ELSE IF "__tag" < 290026755496193::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_n222184018397575_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; END IF; ELSE IF "__tag" < 645328549342482::bigint THEN IF "__tag" < 538384790845080::bigint THEN IF "__tag" < 530435882069686::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; ELSE IF "__tag" < 538884480365597::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; ELSE IF "__tag" < 695810548017804::bigint THEN IF "__tag" < 660749673754379::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d645328549342482_r'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; ELSE IF "__tag" < 705015920384622::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; END IF; END IF; ELSE IF "__tag" < 960189695945496::bigint THEN IF "__tag" < 838601466827351::bigint THEN IF "__tag" < 816925324135042::bigint THEN IF "__tag" < 779991748620205::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_n779991748620205_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; ELSE IF "__tag" < 818529054341649::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; ELSE IF "__tag" < 882442512396808::bigint THEN IF "__tag" < 876096551176650::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_n838601466827351_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; ELSE IF "__tag" < 909383404202025::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; END IF; ELSE IF "__tag" < 1043683052262471::bigint THEN IF "__tag" < 1004075745557038::bigint THEN IF "__tag" < 976889092187559::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; ELSE IF "__tag" < 1012675666766988::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; ELSE IF "__tag" < 1061049812056251::bigint THEN IF "__tag" < 1054476704279722::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; ELSE IF "__tag" < 1070823424047423::bigint THEN "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); ELSE "__set" := "pg_catalog"."set_config"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF; END IF; END IF; END IF; END IF; END LOOP; "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_run'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF;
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
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_jq2ivm2j4r";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_jq2ivm2j4r") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[] || "__delta_news_declaration_name_jq2ivm2j4r")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_delete_msx7uwsgmx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_jq2ivm2j4r";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_jq2ivm2j4r") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[] || "__delta_news_declaration_name_jq2ivm2j4r")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_insert_vjxsd4tz76"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_jq2ivm2j4r";
  SELECT "__delta_news_declaration_name_jq2ivm2j4r" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_jq2ivm2j4r";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_jq2ivm2j4r") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[] || "__delta_news_declaration_name_jq2ivm2j4r")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_declaration_name_update_gmpnorkoxn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_delete_42epri2ji6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "olds" AS "r1" INTO "__delta_news_document_cndvxcubhg";
  IF "pg_catalog"."cardinality"("__delta_news_document_cndvxcubhg") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[] || "__delta_news_document_cndvxcubhg")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_delete_42epri2ji6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_insert_gqnztm3t66"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "news" AS "r1" INTO "__delta_news_document_cndvxcubhg";
  IF "pg_catalog"."cardinality"("__delta_news_document_cndvxcubhg") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[] || "__delta_news_document_cndvxcubhg")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_insert_gqnztm3t66"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_update_nwrctk2fxy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_cndvxcubhg";
  SELECT "__delta_news_document_cndvxcubhg" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_cndvxcubhg";
  IF "pg_catalog"."cardinality"("__delta_news_document_cndvxcubhg") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[] || "__delta_news_document_cndvxcubhg")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_update_nwrctk2fxy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", (-1)::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "olds" AS "r1" INTO "__delta_news_document_change_cc5jooit32";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 779991748620205::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[] || "__delta_news_document_change_cc5jooit32")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_delete_jhbwy4i6ec"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "news" AS "r1" INTO "__delta_news_document_change_cc5jooit32";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 779991748620205::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[] || "__delta_news_document_change_cc5jooit32")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_insert_eli2ooi7e4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at" AND "r2"."created_at" = "r1"."created_at" AND "r2"."has_metadata" = "r1"."has_metadata" AND "r2"."has_owner" = "r1"."has_owner" AND "r2"."has_tools" = "r1"."has_tools" AND "r2"."metadata_seq" = "r1"."metadata_seq" AND "r2"."owner_seq" = "r1"."owner_seq" AND "r2"."prior" = "r1"."prior" AND "r2"."revision" = "r1"."revision" AND "r2"."seq" = "r1"."seq" AND "r2"."source" = "r1"."source" AND "r2"."standing" = "r1"."standing" AND "r2"."tools_seq" = "r1"."tools_seq" AND "r2"."updated_at" = "r1"."updated_at" AND "r2"."version" = "r1"."version") INTO "__delta_news_document_change_cc5jooit32";
  SELECT "__delta_news_document_change_cc5jooit32" || COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", (-1)::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."at" = "r3"."at" AND "r4"."created_at" = "r3"."created_at" AND "r4"."has_metadata" = "r3"."has_metadata" AND "r4"."has_owner" = "r3"."has_owner" AND "r4"."has_tools" = "r3"."has_tools" AND "r4"."metadata_seq" = "r3"."metadata_seq" AND "r4"."owner_seq" = "r3"."owner_seq" AND "r4"."prior" = "r3"."prior" AND "r4"."revision" = "r3"."revision" AND "r4"."seq" = "r3"."seq" AND "r4"."source" = "r3"."source" AND "r4"."standing" = "r3"."standing" AND "r4"."tools_seq" = "r3"."tools_seq" AND "r4"."updated_at" = "r3"."updated_at" AND "r4"."version" = "r3"."version") INTO "__delta_news_document_change_cc5jooit32";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 779991748620205::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[] || "__delta_news_document_change_cc5jooit32")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_document_change_update_wy6dzkcdtj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_delete_zta7w2dxm2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_4dt4vp2fr6";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_4dt4vp2fr6") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_4dt4vp2fr6"[] || "__delta_news_interaction_4dt4vp2fr6")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_delete_zta7w2dxm2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_insert_aw2iossdau"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_4dt4vp2fr6";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_4dt4vp2fr6") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_4dt4vp2fr6"[] || "__delta_news_interaction_4dt4vp2fr6")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_insert_aw2iossdau"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_interaction_update_25mi3bsled"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_4dt4vp2fr6";
  SELECT "__delta_news_interaction_4dt4vp2fr6" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_4dt4vp2fr6";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_4dt4vp2fr6") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_4dt4vp2fr6"[] || "__delta_news_interaction_4dt4vp2fr6")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_interaction_update_25mi3bsled"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_dtcuxxlboa";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_dtcuxxlboa") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_dtcuxxlboa"[] || "__delta_news_item_mode_dtcuxxlboa")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_delete_qqtoqd5k5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_dtcuxxlboa";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_dtcuxxlboa") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_dtcuxxlboa"[] || "__delta_news_item_mode_dtcuxxlboa")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_insert_wq6njwmfmc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_dtcuxxlboa";
  SELECT "__delta_news_item_mode_dtcuxxlboa" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_dtcuxxlboa";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_dtcuxxlboa") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_dtcuxxlboa"[] || "__delta_news_item_mode_dtcuxxlboa")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_mode_update_7bspkoaenx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_delete_tvz76zl6nw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[] || "__delta_news_item_ref_trait_utb3xi4r2x")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_delete_tvz76zl6nw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_insert_lgskqal27u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[] || "__delta_news_item_ref_trait_utb3xi4r2x")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_insert_lgskqal27u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_item_ref_trait_update_3jblx7w7t6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  SELECT "__delta_news_item_ref_trait_utb3xi4r2x" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[] || "__delta_news_item_ref_trait_utb3xi4r2x")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_item_ref_trait_update_3jblx7w7t6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_delete_h62hhbqlfe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_jjgf3giy7m";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_jjgf3giy7m"[] || "__delta_news_test_member_jjgf3giy7m")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_delete_h62hhbqlfe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_insert_3ekotvf567"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_jjgf3giy7m";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_jjgf3giy7m"[] || "__delta_news_test_member_jjgf3giy7m")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_insert_3ekotvf567"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_test_member_update_nj3lwuno3t"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_jjgf3giy7m";
  SELECT "__delta_news_test_member_jjgf3giy7m" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_jjgf3giy7m";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_jjgf3giy7m"[] || "__delta_news_test_member_jjgf3giy7m")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_test_member_update_nj3lwuno3t"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_delete_agwhvara2g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_uyblmi6kz7") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[] || "__delta_news_typed_declaration_name_uyblmi6kz7")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_delete_agwhvara2g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_uyblmi6kz7") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[] || "__delta_news_typed_declaration_name_uyblmi6kz7")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_insert_lsaeruhlj7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  SELECT "__delta_news_typed_declaration_name_uyblmi6kz7" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_uyblmi6kz7") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[] || "__delta_news_typed_declaration_name_uyblmi6kz7")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__held_typed_declaration_name_update_ko6fpz6y7l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_body_slot_xpajrotgiy" "qti"."__delta_news_body_slot_xpajrotgiy"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", (-1)::smallint)::"qti"."__delta_news_body_slot_xpajrotgiy"), '{}'::"qti"."__delta_news_body_slot_xpajrotgiy"[]) FROM "olds" AS "r1" INTO "__delta_news_body_slot_xpajrotgiy";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_xpajrotgiy") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 976889092187559::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_body_slot_xpajrotgiy"[] || "__delta_news_body_slot_xpajrotgiy")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_delete_uiwqi63wwj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_body_slot_xpajrotgiy" "qti"."__delta_news_body_slot_xpajrotgiy"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", 1::smallint)::"qti"."__delta_news_body_slot_xpajrotgiy"), '{}'::"qti"."__delta_news_body_slot_xpajrotgiy"[]) FROM "news" AS "r1" INTO "__delta_news_body_slot_xpajrotgiy";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_xpajrotgiy") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 976889092187559::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_body_slot_xpajrotgiy"[] || "__delta_news_body_slot_xpajrotgiy")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_insert_phxlh2t55f"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_body_slot_update_bzp4d5wirh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_body_slot_xpajrotgiy" "qti"."__delta_news_body_slot_xpajrotgiy"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."body_digest", "r1"."encoding", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."target", "r1"."to", 1::smallint)::"qti"."__delta_news_body_slot_xpajrotgiy"), '{}'::"qti"."__delta_news_body_slot_xpajrotgiy"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."body_digest" = "r1"."body_digest" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_body_slot_xpajrotgiy";
  SELECT "__delta_news_body_slot_xpajrotgiy" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."body_digest", "r3"."encoding", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."target", "r3"."to", (-1)::smallint)::"qti"."__delta_news_body_slot_xpajrotgiy"), '{}'::"qti"."__delta_news_body_slot_xpajrotgiy"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."body_digest" = "r3"."body_digest" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_body_slot_xpajrotgiy";
  IF "pg_catalog"."cardinality"("__delta_news_body_slot_xpajrotgiy") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 976889092187559::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d976889092187559_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_body_slot_xpajrotgiy"[] || "__delta_news_body_slot_xpajrotgiy")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_body_slot_update_bzp4d5wirh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_delete_266w67zqnj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", (-1)::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[]) FROM "olds" AS "r1" INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM "olds" AS "r2" INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN SELECT "r3"."c1" FROM "qti"."__judge_prefix"() AS "r3"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 645328549342482::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[] || "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d645328549342482_r'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d645328549342482_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[] || "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_delete_266w67zqnj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_insert_g37kuy2ep2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[]) FROM "news" AS "r1" INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 645328549342482::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[] || "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_insert_g37kuy2ep2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" "qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[];
  "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7" "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", 1::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae";
  SELECT "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", (-1)::smallint)::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"), '{}'::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path") INTO "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"), '{}'::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path") INTO "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7") > 0 THEN SELECT "r7"."c1" FROM "qti"."__judge_prefix"() AS "r7"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 645328549342482::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d645328549342482_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[] || "__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d645328549342482_r'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d645328549342482_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[] || "__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_canonical_232_fa_50_baa_3182_ee_update_drkpka6n4u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_choice_rename_o55ipjxnik" "qti"."__delta_news_choice_rename_o55ipjxnik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."forward", "r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", "r1"."set", (-1)::smallint)::"qti"."__delta_news_choice_rename_o55ipjxnik"), '{}'::"qti"."__delta_news_choice_rename_o55ipjxnik"[]) FROM "olds" AS "r1" INTO "__delta_news_choice_rename_o55ipjxnik";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_o55ipjxnik") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 816925324135042::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_choice_rename_o55ipjxnik"[] || "__delta_news_choice_rename_o55ipjxnik")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_delete_5zgurcwkel"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_choice_rename_o55ipjxnik" "qti"."__delta_news_choice_rename_o55ipjxnik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."forward", "r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", "r1"."set", 1::smallint)::"qti"."__delta_news_choice_rename_o55ipjxnik"), '{}'::"qti"."__delta_news_choice_rename_o55ipjxnik"[]) FROM "news" AS "r1" INTO "__delta_news_choice_rename_o55ipjxnik";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_o55ipjxnik") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 816925324135042::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_choice_rename_o55ipjxnik"[] || "__delta_news_choice_rename_o55ipjxnik")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_insert_ot5m3uctb5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_choice_rename_o55ipjxnik" "qti"."__delta_news_choice_rename_o55ipjxnik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."forward", "r1"."fresh", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."old", "r1"."response", "r1"."set", 1::smallint)::"qti"."__delta_news_choice_rename_o55ipjxnik"), '{}'::"qti"."__delta_news_choice_rename_o55ipjxnik"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."fresh" = "r1"."fresh") INTO "__delta_news_choice_rename_o55ipjxnik";
  SELECT "__delta_news_choice_rename_o55ipjxnik" || COALESCE("pg_catalog"."array_agg"(("r3"."forward", "r3"."fresh", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."old", "r3"."response", "r3"."set", (-1)::smallint)::"qti"."__delta_news_choice_rename_o55ipjxnik"), '{}'::"qti"."__delta_news_choice_rename_o55ipjxnik"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."fresh" = "r3"."fresh") INTO "__delta_news_choice_rename_o55ipjxnik";
  IF "pg_catalog"."cardinality"("__delta_news_choice_rename_o55ipjxnik") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 816925324135042::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d816925324135042_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_choice_rename_o55ipjxnik"[] || "__delta_news_choice_rename_o55ipjxnik")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_choice_rename_update_jme3ev26qn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_content_json_delete_vmo6mamiby"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_content_json_t33i2353k3" "qti"."__delta_news_content_json_t33i2353k3"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."octets", "r1"."slots", "r1"."text", "r1"."xml", "r1"."xml_place", "r1"."xml_slots", (-1)::smallint)::"qti"."__delta_news_content_json_t33i2353k3"), '{}'::"qti"."__delta_news_content_json_t33i2353k3"[]) FROM "olds" AS "r1" INTO "__delta_news_content_json_t33i2353k3";
  IF "pg_catalog"."cardinality"("__delta_news_content_json_t33i2353k3") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 695810548017804::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_content_json_t33i2353k3"[] || "__delta_news_content_json_t33i2353k3")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_content_json_delete_vmo6mamiby"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_content_json_insert_77woynowrx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_content_json_t33i2353k3" "qti"."__delta_news_content_json_t33i2353k3"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."octets", "r1"."slots", "r1"."text", "r1"."xml", "r1"."xml_place", "r1"."xml_slots", 1::smallint)::"qti"."__delta_news_content_json_t33i2353k3"), '{}'::"qti"."__delta_news_content_json_t33i2353k3"[]) FROM "news" AS "r1" INTO "__delta_news_content_json_t33i2353k3";
  IF "pg_catalog"."cardinality"("__delta_news_content_json_t33i2353k3") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 695810548017804::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_content_json_t33i2353k3"[] || "__delta_news_content_json_t33i2353k3")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_content_json_insert_77woynowrx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_content_json_update_h654ohwgro"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_content_json_t33i2353k3" "qti"."__delta_news_content_json_t33i2353k3"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."octets", "r1"."slots", "r1"."text", "r1"."xml", "r1"."xml_place", "r1"."xml_slots", 1::smallint)::"qti"."__delta_news_content_json_t33i2353k3"), '{}'::"qti"."__delta_news_content_json_t33i2353k3"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."xml_place" = "r1"."xml_place") INTO "__delta_news_content_json_t33i2353k3";
  SELECT "__delta_news_content_json_t33i2353k3" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."octets", "r3"."slots", "r3"."text", "r3"."xml", "r3"."xml_place", "r3"."xml_slots", (-1)::smallint)::"qti"."__delta_news_content_json_t33i2353k3"), '{}'::"qti"."__delta_news_content_json_t33i2353k3"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."xml_place" = "r3"."xml_place") INTO "__delta_news_content_json_t33i2353k3";
  IF "pg_catalog"."cardinality"("__delta_news_content_json_t33i2353k3") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 695810548017804::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d695810548017804_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_content_json_t33i2353k3"[] || "__delta_news_content_json_t33i2353k3")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_content_json_update_h654ohwgro"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_olds_current_change_jk73epjwdx" "qti"."__delta_olds_current_change_jk73epjwdx"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version")::"qti"."__delta_olds_current_change_jk73epjwdx"), '{}'::"qti"."__delta_olds_current_change_jk73epjwdx"[]) FROM "olds" AS "r1" INTO "__delta_olds_current_change_jk73epjwdx";
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_jk73epjwdx") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 4495355096947::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d4495355096947_r'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d4495355096947_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_current_change_jk73epjwdx"[] || "__delta_olds_current_change_jk73epjwdx")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_current_change_delete_xzofued3ck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_olds_current_change_jk73epjwdx" "qti"."__delta_olds_current_change_jk73epjwdx"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."revision", "r1"."seq", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version")::"qti"."__delta_olds_current_change_jk73epjwdx"), '{}'::"qti"."__delta_olds_current_change_jk73epjwdx"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at") INTO "__delta_olds_current_change_jk73epjwdx";
  IF "pg_catalog"."cardinality"("__delta_olds_current_change_jk73epjwdx") > 0 THEN SELECT "r3"."c1" FROM "qti"."__judge_prefix"() AS "r3"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 4495355096947::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d4495355096947_r'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d4495355096947_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_current_change_jk73epjwdx"[] || "__delta_olds_current_change_jk73epjwdx")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_current_change_update_j4ikrrs3r6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_custom_operator_call_delete_rny4cuc2gi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_custom_operator_call_5mxxqd4iav" "qti"."__delta_news_custom_operator_call_5mxxqd4iav"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."class_name", "r1"."element_children", "r1"."has_open_attribute", "r1"."language", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"), '{}'::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) FROM "olds" AS "r1" INTO "__delta_news_custom_operator_call_5mxxqd4iav";
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_5mxxqd4iav") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 882442512396808::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[] || "__delta_news_custom_operator_call_5mxxqd4iav")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_custom_operator_call_delete_rny4cuc2gi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_custom_operator_call_insert_mlk57ebl47"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_custom_operator_call_5mxxqd4iav" "qti"."__delta_news_custom_operator_call_5mxxqd4iav"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."class_name", "r1"."element_children", "r1"."has_open_attribute", "r1"."language", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"), '{}'::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) FROM "news" AS "r1" INTO "__delta_news_custom_operator_call_5mxxqd4iav";
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_5mxxqd4iav") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 882442512396808::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[] || "__delta_news_custom_operator_call_5mxxqd4iav")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_custom_operator_call_insert_mlk57ebl47"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_custom_operator_call_update_dugndxsze7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_custom_operator_call_5mxxqd4iav" "qti"."__delta_news_custom_operator_call_5mxxqd4iav"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."class_name", "r1"."element_children", "r1"."has_open_attribute", "r1"."language", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"), '{}'::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."class_name" = "r1"."class_name") INTO "__delta_news_custom_operator_call_5mxxqd4iav";
  SELECT "__delta_news_custom_operator_call_5mxxqd4iav" || COALESCE("pg_catalog"."array_agg"(("r3"."class_name", "r3"."element_children", "r3"."has_open_attribute", "r3"."language", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"), '{}'::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."class_name" = "r3"."class_name") INTO "__delta_news_custom_operator_call_5mxxqd4iav";
  IF "pg_catalog"."cardinality"("__delta_news_custom_operator_call_5mxxqd4iav") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 882442512396808::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d882442512396808_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_custom_operator_call_5mxxqd4iav"[] || "__delta_news_custom_operator_call_5mxxqd4iav")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_custom_operator_call_update_dugndxsze7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "olds" AS "r1" INTO "__delta_news_declaration_name_jq2ivm2j4r";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_jq2ivm2j4r") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_jq2ivm2j4r") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[] || "__delta_news_declaration_name_jq2ivm2j4r")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_delete_eymlhjgkid"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "news" AS "r1" INTO "__delta_news_declaration_name_jq2ivm2j4r";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_jq2ivm2j4r") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_jq2ivm2j4r") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[] || "__delta_news_declaration_name_jq2ivm2j4r")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_insert_jky3fkj5am"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_declaration_name_jq2ivm2j4r" "qti"."__delta_news_declaration_name_jq2ivm2j4r"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."cardinality" = "r1"."cardinality") INTO "__delta_news_declaration_name_jq2ivm2j4r";
  SELECT "__delta_news_declaration_name_jq2ivm2j4r" || COALESCE("pg_catalog"."array_agg"(("r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_declaration_name_jq2ivm2j4r"), '{}'::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."cardinality" = "r3"."cardinality") INTO "__delta_news_declaration_name_jq2ivm2j4r";
  IF "pg_catalog"."cardinality"("__delta_news_declaration_name_jq2ivm2j4r") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_declaration_name_jq2ivm2j4r") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1004075745557038::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1004075745557038_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_declaration_name_jq2ivm2j4r"[] || "__delta_news_declaration_name_jq2ivm2j4r")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_declaration_name_update_xpcw4bkuoo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", (-1)::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "olds" AS "r1" INTO "__delta_news_document_cndvxcubhg";
  IF "pg_catalog"."cardinality"("__delta_news_document_cndvxcubhg") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_cndvxcubhg") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[] || "__delta_news_document_cndvxcubhg")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_delete_xmuawzvmyb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_insert_secerzcxfn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "news" AS "r1" INTO "__delta_news_document_cndvxcubhg";
  IF "pg_catalog"."cardinality"("__delta_news_document_cndvxcubhg") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_cndvxcubhg") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[] || "__delta_news_document_cndvxcubhg")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_insert_secerzcxfn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_update_deaaon63e5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_cndvxcubhg" "qti"."__delta_news_document_cndvxcubhg"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."package", "r1"."path", "r1"."root", 1::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."root" = "r1"."root") INTO "__delta_news_document_cndvxcubhg";
  SELECT "__delta_news_document_cndvxcubhg" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."package", "r3"."path", "r3"."root", (-1)::smallint)::"qti"."__delta_news_document_cndvxcubhg"), '{}'::"qti"."__delta_news_document_cndvxcubhg"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."root" = "r3"."root") INTO "__delta_news_document_cndvxcubhg";
  IF "pg_catalog"."cardinality"("__delta_news_document_cndvxcubhg") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_cndvxcubhg") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 222184018397575::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d222184018397575_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_cndvxcubhg"[] || "__delta_news_document_cndvxcubhg")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_update_deaaon63e5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", (-1)::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "olds" AS "r1" INTO "__delta_news_document_change_cc5jooit32";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1266637395197952::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 779991748620205::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[] || "__delta_news_document_change_cc5jooit32")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_delete_kixged4lqo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "news" AS "r1" INTO "__delta_news_document_change_cc5jooit32";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1266637395197952::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 779991748620205::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[] || "__delta_news_document_change_cc5jooit32")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_insert_sgzyabmhjp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_change_update_glrxqqocah"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_change_cc5jooit32" "qti"."__delta_news_document_change_cc5jooit32"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."at", "r1"."created_at", "r1"."floor", "r1"."has_metadata", "r1"."has_owner", "r1"."has_tools", "r1"."identifier", "r1"."kind", "r1"."metadata_seq", "r1"."owner_seq", "r1"."prior", "r1"."revision", "r1"."seq", "r1"."source", "r1"."standing", "r1"."tools_seq", "r1"."updated_at", "r1"."version", 1::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."at" = "r1"."at" AND "r2"."created_at" = "r1"."created_at" AND "r2"."has_metadata" = "r1"."has_metadata" AND "r2"."has_owner" = "r1"."has_owner" AND "r2"."has_tools" = "r1"."has_tools" AND "r2"."metadata_seq" = "r1"."metadata_seq" AND "r2"."owner_seq" = "r1"."owner_seq" AND "r2"."prior" = "r1"."prior" AND "r2"."revision" = "r1"."revision" AND "r2"."seq" = "r1"."seq" AND "r2"."source" = "r1"."source" AND "r2"."standing" = "r1"."standing" AND "r2"."tools_seq" = "r1"."tools_seq" AND "r2"."updated_at" = "r1"."updated_at" AND "r2"."version" = "r1"."version") INTO "__delta_news_document_change_cc5jooit32";
  SELECT "__delta_news_document_change_cc5jooit32" || COALESCE("pg_catalog"."array_agg"(("r3"."at", "r3"."created_at", "r3"."floor", "r3"."has_metadata", "r3"."has_owner", "r3"."has_tools", "r3"."identifier", "r3"."kind", "r3"."metadata_seq", "r3"."owner_seq", "r3"."prior", "r3"."revision", "r3"."seq", "r3"."source", "r3"."standing", "r3"."tools_seq", "r3"."updated_at", "r3"."version", (-1)::smallint)::"qti"."__delta_news_document_change_cc5jooit32"), '{}'::"qti"."__delta_news_document_change_cc5jooit32"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."at" = "r3"."at" AND "r4"."created_at" = "r3"."created_at" AND "r4"."has_metadata" = "r3"."has_metadata" AND "r4"."has_owner" = "r3"."has_owner" AND "r4"."has_tools" = "r3"."has_tools" AND "r4"."metadata_seq" = "r3"."metadata_seq" AND "r4"."owner_seq" = "r3"."owner_seq" AND "r4"."prior" = "r3"."prior" AND "r4"."revision" = "r3"."revision" AND "r4"."seq" = "r3"."seq" AND "r4"."source" = "r3"."source" AND "r4"."standing" = "r3"."standing" AND "r4"."tools_seq" = "r3"."tools_seq" AND "r4"."updated_at" = "r3"."updated_at" AND "r4"."version" = "r3"."version") INTO "__delta_news_document_change_cc5jooit32";
  IF "pg_catalog"."cardinality"("__delta_news_document_change_cc5jooit32") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 1266637395197952::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:TimebackKey'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."identifier"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."identifier"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."kind"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."kind"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_document_change_cc5jooit32") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 779991748620205::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d779991748620205_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_change_cc5jooit32"[] || "__delta_news_document_change_cc5jooit32")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_change_update_glrxqqocah"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_key_fee5x2m262" "qti"."__delta_news_document_key_fee5x2m262"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", (-1)::smallint)::"qti"."__delta_news_document_key_fee5x2m262"), '{}'::"qti"."__delta_news_document_key_fee5x2m262"[]) FROM "olds" AS "r1" INTO "__delta_news_document_key_fee5x2m262";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_fee5x2m262") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1043683052262471::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_key_fee5x2m262"[] || "__delta_news_document_key_fee5x2m262")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_delete_3mwrfti4e2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_key_fee5x2m262" "qti"."__delta_news_document_key_fee5x2m262"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", 1::smallint)::"qti"."__delta_news_document_key_fee5x2m262"), '{}'::"qti"."__delta_news_document_key_fee5x2m262"[]) FROM "news" AS "r1" INTO "__delta_news_document_key_fee5x2m262";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_fee5x2m262") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1043683052262471::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_key_fee5x2m262"[] || "__delta_news_document_key_fee5x2m262")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_insert_65yztfkuft"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_key_fee5x2m262" "qti"."__delta_news_document_key_fee5x2m262"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", 1::smallint)::"qti"."__delta_news_document_key_fee5x2m262"), '{}'::"qti"."__delta_news_document_key_fee5x2m262"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_document_key_fee5x2m262";
  SELECT "__delta_news_document_key_fee5x2m262" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."name", (-1)::smallint)::"qti"."__delta_news_document_key_fee5x2m262"), '{}'::"qti"."__delta_news_document_key_fee5x2m262"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_document_key_fee5x2m262";
  IF "pg_catalog"."cardinality"("__delta_news_document_key_fee5x2m262") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1043683052262471::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1043683052262471_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_key_fee5x2m262"[] || "__delta_news_document_key_fee5x2m262")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_key_update_axdjpwcffg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_metadata_delete_pzp4e3sut7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_metadata_7axn3q37wp" "qti"."__delta_news_document_metadata_7axn3q37wp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."strings", "r1"."value", (-1)::smallint)::"qti"."__delta_news_document_metadata_7axn3q37wp"), '{}'::"qti"."__delta_news_document_metadata_7axn3q37wp"[]) FROM "olds" AS "r1" INTO "__delta_news_document_metadata_7axn3q37wp";
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_7axn3q37wp") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 530435882069686::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_metadata_7axn3q37wp"[] || "__delta_news_document_metadata_7axn3q37wp")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_metadata_delete_pzp4e3sut7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_metadata_insert_jnh4u6gu7s"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_metadata_7axn3q37wp" "qti"."__delta_news_document_metadata_7axn3q37wp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."strings", "r1"."value", 1::smallint)::"qti"."__delta_news_document_metadata_7axn3q37wp"), '{}'::"qti"."__delta_news_document_metadata_7axn3q37wp"[]) FROM "news" AS "r1" INTO "__delta_news_document_metadata_7axn3q37wp";
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_7axn3q37wp") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 530435882069686::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_metadata_7axn3q37wp"[] || "__delta_news_document_metadata_7axn3q37wp")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_metadata_insert_jnh4u6gu7s"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_metadata_update_kdfoqtsjyc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_metadata_7axn3q37wp" "qti"."__delta_news_document_metadata_7axn3q37wp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."strings", "r1"."value", 1::smallint)::"qti"."__delta_news_document_metadata_7axn3q37wp"), '{}'::"qti"."__delta_news_document_metadata_7axn3q37wp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_document_metadata_7axn3q37wp";
  SELECT "__delta_news_document_metadata_7axn3q37wp" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."seq", "r3"."strings", "r3"."value", (-1)::smallint)::"qti"."__delta_news_document_metadata_7axn3q37wp"), '{}'::"qti"."__delta_news_document_metadata_7axn3q37wp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_document_metadata_7axn3q37wp";
  IF "pg_catalog"."cardinality"("__delta_news_document_metadata_7axn3q37wp") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 530435882069686::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d530435882069686_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_metadata_7axn3q37wp"[] || "__delta_news_document_metadata_7axn3q37wp")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_metadata_update_kdfoqtsjyc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_owner_delete_rxrirnddx6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_owner_4r6abw5oxx" "qti"."__delta_news_document_owner_4r6abw5oxx"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."owner", "r1"."seq", (-1)::smallint)::"qti"."__delta_news_document_owner_4r6abw5oxx"), '{}'::"qti"."__delta_news_document_owner_4r6abw5oxx"[]) FROM "olds" AS "r1" INTO "__delta_news_document_owner_4r6abw5oxx";
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_4r6abw5oxx") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 660749673754379::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_owner_4r6abw5oxx"[] || "__delta_news_document_owner_4r6abw5oxx")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_owner_delete_rxrirnddx6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_owner_insert_vkea3dcdhj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_owner_4r6abw5oxx" "qti"."__delta_news_document_owner_4r6abw5oxx"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."owner", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_owner_4r6abw5oxx"), '{}'::"qti"."__delta_news_document_owner_4r6abw5oxx"[]) FROM "news" AS "r1" INTO "__delta_news_document_owner_4r6abw5oxx";
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_4r6abw5oxx") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 660749673754379::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_owner_4r6abw5oxx"[] || "__delta_news_document_owner_4r6abw5oxx")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_owner_insert_vkea3dcdhj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_owner_update_ca5mwqlcrm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_owner_4r6abw5oxx" "qti"."__delta_news_document_owner_4r6abw5oxx"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."owner", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_owner_4r6abw5oxx"), '{}'::"qti"."__delta_news_document_owner_4r6abw5oxx"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_document_owner_4r6abw5oxx";
  SELECT "__delta_news_document_owner_4r6abw5oxx" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."owner", "r3"."seq", (-1)::smallint)::"qti"."__delta_news_document_owner_4r6abw5oxx"), '{}'::"qti"."__delta_news_document_owner_4r6abw5oxx"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_document_owner_4r6abw5oxx";
  IF "pg_catalog"."cardinality"("__delta_news_document_owner_4r6abw5oxx") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 660749673754379::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d660749673754379_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_owner_4r6abw5oxx"[] || "__delta_news_document_owner_4r6abw5oxx")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_owner_update_ca5mwqlcrm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_reference_delete_vqsw7hukz3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_reference_ulah2f6xci" "qti"."__delta_news_document_reference_ulah2f6xci"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."scope", "r1"."start", (-1)::smallint)::"qti"."__delta_news_document_reference_ulah2f6xci"), '{}'::"qti"."__delta_news_document_reference_ulah2f6xci"[]) FROM "olds" AS "r1" INTO "__delta_news_document_reference_ulah2f6xci";
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_ulah2f6xci") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 538384790845080::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_reference_ulah2f6xci"[] || "__delta_news_document_reference_ulah2f6xci")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_reference_delete_vqsw7hukz3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_reference_insert_ask5fcght4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_reference_ulah2f6xci" "qti"."__delta_news_document_reference_ulah2f6xci"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."scope", "r1"."start", 1::smallint)::"qti"."__delta_news_document_reference_ulah2f6xci"), '{}'::"qti"."__delta_news_document_reference_ulah2f6xci"[]) FROM "news" AS "r1" INTO "__delta_news_document_reference_ulah2f6xci";
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_ulah2f6xci") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 538384790845080::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_reference_ulah2f6xci"[] || "__delta_news_document_reference_ulah2f6xci")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_reference_insert_ask5fcght4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_reference_update_byqlbyb5qk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_reference_ulah2f6xci" "qti"."__delta_news_document_reference_ulah2f6xci"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."scope", "r1"."start", 1::smallint)::"qti"."__delta_news_document_reference_ulah2f6xci"), '{}'::"qti"."__delta_news_document_reference_ulah2f6xci"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."name" = "r1"."name" AND "r2"."scope" = "r1"."scope") INTO "__delta_news_document_reference_ulah2f6xci";
  SELECT "__delta_news_document_reference_ulah2f6xci" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."scope", "r3"."start", (-1)::smallint)::"qti"."__delta_news_document_reference_ulah2f6xci"), '{}'::"qti"."__delta_news_document_reference_ulah2f6xci"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."name" = "r3"."name" AND "r4"."scope" = "r3"."scope") INTO "__delta_news_document_reference_ulah2f6xci";
  IF "pg_catalog"."cardinality"("__delta_news_document_reference_ulah2f6xci") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 538384790845080::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538384790845080_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_reference_ulah2f6xci"[] || "__delta_news_document_reference_ulah2f6xci")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_reference_update_byqlbyb5qk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", (-1)::smallint)::"qti"."__delta_news_document_version_5nnadv22my"), '{}'::"qti"."__delta_news_document_version_5nnadv22my"[]) FROM "olds" AS "r1" INTO "__delta_news_document_version_5nnadv22my";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_5nnadv22my") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 705015920384622::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_version_5nnadv22my"[] || "__delta_news_document_version_5nnadv22my")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_delete_2bfabpv64h"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_version_5nnadv22my"), '{}'::"qti"."__delta_news_document_version_5nnadv22my"[]) FROM "news" AS "r1" INTO "__delta_news_document_version_5nnadv22my";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_5nnadv22my") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 705015920384622::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_version_5nnadv22my"[] || "__delta_news_document_version_5nnadv22my")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_insert_duc4tldqz3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_document_version_5nnadv22my" "qti"."__delta_news_document_version_5nnadv22my"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."content", "r1"."identifier", "r1"."kind", "r1"."number", "r1"."prior", "r1"."seq", 1::smallint)::"qti"."__delta_news_document_version_5nnadv22my"), '{}'::"qti"."__delta_news_document_version_5nnadv22my"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."content" = "r1"."content" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_document_version_5nnadv22my";
  SELECT "__delta_news_document_version_5nnadv22my" || COALESCE("pg_catalog"."array_agg"(("r3"."content", "r3"."identifier", "r3"."kind", "r3"."number", "r3"."prior", "r3"."seq", (-1)::smallint)::"qti"."__delta_news_document_version_5nnadv22my"), '{}'::"qti"."__delta_news_document_version_5nnadv22my"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."content" = "r3"."content" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_document_version_5nnadv22my";
  IF "pg_catalog"."cardinality"("__delta_news_document_version_5nnadv22my") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 705015920384622::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d705015920384622_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_document_version_5nnadv22my"[] || "__delta_news_document_version_5nnadv22my")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_document_version_update_imly7mqn2r"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", (-1)::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "olds" AS "r1" INTO "__delta_news_interaction_4dt4vp2fr6";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_4dt4vp2fr6") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_4dt4vp2fr6") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_4dt4vp2fr6"[] || "__delta_news_interaction_4dt4vp2fr6")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_delete_5mklj7tbkh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "news" AS "r1" INTO "__delta_news_interaction_4dt4vp2fr6";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_4dt4vp2fr6") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_4dt4vp2fr6") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_4dt4vp2fr6"[] || "__delta_news_interaction_4dt4vp2fr6")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_insert_fgp2zd2b33"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_interaction_4dt4vp2fr6" "qti"."__delta_news_interaction_4dt4vp2fr6"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."declaration_kind", "r1"."kind", "r1"."package", "r1"."path", "r1"."response_identifier", "r1"."start", 1::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."kind" = "r1"."kind") INTO "__delta_news_interaction_4dt4vp2fr6";
  SELECT "__delta_news_interaction_4dt4vp2fr6" || COALESCE("pg_catalog"."array_agg"(("r3"."declaration_kind", "r3"."kind", "r3"."package", "r3"."path", "r3"."response_identifier", "r3"."start", (-1)::smallint)::"qti"."__delta_news_interaction_4dt4vp2fr6"), '{}'::"qti"."__delta_news_interaction_4dt4vp2fr6"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."kind" = "r3"."kind") INTO "__delta_news_interaction_4dt4vp2fr6";
  IF "pg_catalog"."cardinality"("__delta_news_interaction_4dt4vp2fr6") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_interaction_4dt4vp2fr6") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1054476704279722::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1054476704279722_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_interaction_4dt4vp2fr6"[] || "__delta_news_interaction_4dt4vp2fr6")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_interaction_update_jzs4xt2bqm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "olds" AS "r1" INTO "__delta_news_item_mode_dtcuxxlboa";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_dtcuxxlboa") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_dtcuxxlboa"[] || "__delta_news_item_mode_dtcuxxlboa")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_delete_5qwxhlxrz6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "news" AS "r1" INTO "__delta_news_item_mode_dtcuxxlboa";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_dtcuxxlboa") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_dtcuxxlboa"[] || "__delta_news_item_mode_dtcuxxlboa")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_insert_b7kuttvq7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_mode_dtcuxxlboa" "qti"."__delta_news_item_mode_dtcuxxlboa"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."adaptive", "r1"."has_autoplay", "r1"."has_partial_credit", "r1"."has_template_processing", "r1"."package", "r1"."path", "r1"."root", "r1"."time_dependent", 1::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."adaptive" = "r1"."adaptive" AND "r2"."has_autoplay" = "r1"."has_autoplay" AND "r2"."has_partial_credit" = "r1"."has_partial_credit" AND "r2"."has_template_processing" = "r1"."has_template_processing") INTO "__delta_news_item_mode_dtcuxxlboa";
  SELECT "__delta_news_item_mode_dtcuxxlboa" || COALESCE("pg_catalog"."array_agg"(("r3"."adaptive", "r3"."has_autoplay", "r3"."has_partial_credit", "r3"."has_template_processing", "r3"."package", "r3"."path", "r3"."root", "r3"."time_dependent", (-1)::smallint)::"qti"."__delta_news_item_mode_dtcuxxlboa"), '{}'::"qti"."__delta_news_item_mode_dtcuxxlboa"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."adaptive" = "r3"."adaptive" AND "r4"."has_autoplay" = "r3"."has_autoplay" AND "r4"."has_partial_credit" = "r3"."has_partial_credit" AND "r4"."has_template_processing" = "r3"."has_template_processing") INTO "__delta_news_item_mode_dtcuxxlboa";
  IF "pg_catalog"."cardinality"("__delta_news_item_mode_dtcuxxlboa") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_mode_dtcuxxlboa") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 730753238066291::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d730753238066291_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_mode_dtcuxxlboa"[] || "__delta_news_item_mode_dtcuxxlboa")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_mode_update_piekowpt7x"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[] || "__delta_news_item_ref_trait_utb3xi4r2x")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_delete_tbf7tgluut"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[] || "__delta_news_item_ref_trait_utb3xi4r2x")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_insert_527gxgz5jx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_utb3xi4r2x" "qti"."__delta_news_item_ref_trait_utb3xi4r2x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  SELECT "__delta_news_item_ref_trait_utb3xi4r2x" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"), '{}'::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_ref_trait_utb3xi4r2x";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_utb3xi4r2x") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_utb3xi4r2x") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 163458545602022::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d163458545602022_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_utb3xi4r2x"[] || "__delta_news_item_ref_trait_utb3xi4r2x")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_update_3a4lgp4bxg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_ym6sfu2vmp" "qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"), '{}'::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) FROM "olds" AS "r1" INTO "__delta_news_item_ref_trait_item_ym6sfu2vmp";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_ym6sfu2vmp") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[] || "__delta_news_item_ref_trait_item_ym6sfu2vmp")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_delete_dptjrezrud"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_ym6sfu2vmp" "qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"), '{}'::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) FROM "news" AS "r1" INTO "__delta_news_item_ref_trait_item_ym6sfu2vmp";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_ym6sfu2vmp") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[] || "__delta_news_item_ref_trait_item_ym6sfu2vmp")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_insert_tdhhtsl74g"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_ref_trait_item_ym6sfu2vmp" "qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item_package", "r1"."package", "r1"."path", "r1"."start", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"), '{}'::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."trait" = "r1"."trait" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_item_ref_trait_item_ym6sfu2vmp";
  SELECT "__delta_news_item_ref_trait_item_ym6sfu2vmp" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item_package", "r3"."package", "r3"."path", "r3"."start", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"), '{}'::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."trait" = "r3"."trait" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_item_ref_trait_item_ym6sfu2vmp";
  IF "pg_catalog"."cardinality"("__delta_news_item_ref_trait_item_ym6sfu2vmp") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 909383404202025::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d909383404202025_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[] || "__delta_news_item_ref_trait_item_ym6sfu2vmp")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_ref_trait_item_update_xhscyxfi7k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_trait_xyfnau2x4s" "qti"."__delta_news_item_trait_xyfnau2x4s"[];
  "__delta_olds_item_trait_ilrxtdubl3" "qti"."__delta_olds_item_trait_ilrxtdubl3"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", (-1)::smallint)::"qti"."__delta_news_item_trait_xyfnau2x4s"), '{}'::"qti"."__delta_news_item_trait_xyfnau2x4s"[]) FROM "olds" AS "r1" INTO "__delta_news_item_trait_xyfnau2x4s";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."package", "r2"."path", "r2"."trait")::"qti"."__delta_olds_item_trait_ilrxtdubl3"), '{}'::"qti"."__delta_olds_item_trait_ilrxtdubl3"[]) FROM "olds" AS "r2" INTO "__delta_olds_item_trait_ilrxtdubl3";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_xyfnau2x4s") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_ilrxtdubl3") > 0 THEN SELECT "r3"."c1" FROM "qti"."__judge_prefix"() AS "r3"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_xyfnau2x4s"[] || "__delta_news_item_trait_xyfnau2x4s")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_r'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d156785010945531_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_item_trait_ilrxtdubl3"[] || "__delta_olds_item_trait_ilrxtdubl3")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_delete_xbfjt3iduh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_trait_xyfnau2x4s" "qti"."__delta_news_item_trait_xyfnau2x4s"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_trait_xyfnau2x4s"), '{}'::"qti"."__delta_news_item_trait_xyfnau2x4s"[]) FROM "news" AS "r1" INTO "__delta_news_item_trait_xyfnau2x4s";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_xyfnau2x4s") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_xyfnau2x4s"[] || "__delta_news_item_trait_xyfnau2x4s")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_insert_ql5kvtfauq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_item_trait_xyfnau2x4s" "qti"."__delta_news_item_trait_xyfnau2x4s"[];
  "__delta_olds_item_trait_ilrxtdubl3" "qti"."__delta_olds_item_trait_ilrxtdubl3"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."package", "r1"."path", "r1"."trait", 1::smallint)::"qti"."__delta_news_item_trait_xyfnau2x4s"), '{}'::"qti"."__delta_news_item_trait_xyfnau2x4s"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."trait" = "r1"."trait") INTO "__delta_news_item_trait_xyfnau2x4s";
  SELECT "__delta_news_item_trait_xyfnau2x4s" || COALESCE("pg_catalog"."array_agg"(("r3"."package", "r3"."path", "r3"."trait", (-1)::smallint)::"qti"."__delta_news_item_trait_xyfnau2x4s"), '{}'::"qti"."__delta_news_item_trait_xyfnau2x4s"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."trait" = "r3"."trait") INTO "__delta_news_item_trait_xyfnau2x4s";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."package", "r5"."path", "r5"."trait")::"qti"."__delta_olds_item_trait_ilrxtdubl3"), '{}'::"qti"."__delta_olds_item_trait_ilrxtdubl3"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."package" = "r5"."package" AND "r6"."path" = "r5"."path" AND "r6"."trait" = "r5"."trait") INTO "__delta_olds_item_trait_ilrxtdubl3";
  IF "pg_catalog"."cardinality"("__delta_news_item_trait_xyfnau2x4s") > 0 OR "pg_catalog"."cardinality"("__delta_olds_item_trait_ilrxtdubl3") > 0 THEN SELECT "r7"."c1" FROM "qti"."__judge_prefix"() AS "r7"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 156785010945531::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d156785010945531_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_item_trait_xyfnau2x4s"[] || "__delta_news_item_trait_xyfnau2x4s")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d156785010945531_r'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d156785010945531_r'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_olds_item_trait_ilrxtdubl3"[] || "__delta_olds_item_trait_ilrxtdubl3")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_item_trait_update_rclrcf6ew7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_4flbxuf4jl" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_4flbxuf4jl"), '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM "olds" AS "r1" INTO "__delta_news_json_slot_4flbxuf4jl";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_4flbxuf4jl") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 358453890063973::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_4flbxuf4jl"[] || "__delta_news_json_slot_4flbxuf4jl")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_delete_b3drhydd7k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_4flbxuf4jl" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_4flbxuf4jl"), '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM "news" AS "r1" INTO "__delta_news_json_slot_4flbxuf4jl";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_4flbxuf4jl") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 358453890063973::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_4flbxuf4jl"[] || "__delta_news_json_slot_4flbxuf4jl")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_insert_4gsdr5cv5e"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_4flbxuf4jl" "qti"."__delta_news_json_slot_4flbxuf4jl"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_4flbxuf4jl"), '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."fill" = "r1"."fill") INTO "__delta_news_json_slot_4flbxuf4jl";
  SELECT "__delta_news_json_slot_4flbxuf4jl" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_4flbxuf4jl"), '{}'::"qti"."__delta_news_json_slot_4flbxuf4jl"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."fill" = "r3"."fill") INTO "__delta_news_json_slot_4flbxuf4jl";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_4flbxuf4jl") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 358453890063973::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d358453890063973_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_4flbxuf4jl"[] || "__delta_news_json_slot_4flbxuf4jl")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_update_2benxyclf4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_media_delete_yu5l32yhrj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_media_x4habsop3b" "qti"."__delta_news_json_slot_media_x4habsop3b"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_media_x4habsop3b"), '{}'::"qti"."__delta_news_json_slot_media_x4habsop3b"[]) FROM "olds" AS "r1" INTO "__delta_news_json_slot_media_x4habsop3b";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_x4habsop3b") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 538884480365597::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_media_x4habsop3b"[] || "__delta_news_json_slot_media_x4habsop3b")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_media_delete_yu5l32yhrj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_media_insert_7ii5kkvksh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_media_x4habsop3b" "qti"."__delta_news_json_slot_media_x4habsop3b"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_media_x4habsop3b"), '{}'::"qti"."__delta_news_json_slot_media_x4habsop3b"[]) FROM "news" AS "r1" INTO "__delta_news_json_slot_media_x4habsop3b";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_x4habsop3b") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 538884480365597::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_media_x4habsop3b"[] || "__delta_news_json_slot_media_x4habsop3b")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_media_insert_7ii5kkvksh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_media_update_5v2636romz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_media_x4habsop3b" "qti"."__delta_news_json_slot_media_x4habsop3b"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_media_x4habsop3b"), '{}'::"qti"."__delta_news_json_slot_media_x4habsop3b"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_json_slot_media_x4habsop3b";
  SELECT "__delta_news_json_slot_media_x4habsop3b" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_media_x4habsop3b"), '{}'::"qti"."__delta_news_json_slot_media_x4habsop3b"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_json_slot_media_x4habsop3b";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_media_x4habsop3b") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 538884480365597::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d538884480365597_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_media_x4habsop3b"[] || "__delta_news_json_slot_media_x4habsop3b")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_media_update_5v2636romz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_reference_delete_kctewxz7kq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_reference_clhtcvsqvd" "qti"."__delta_news_json_slot_reference_clhtcvsqvd"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"), '{}'::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) FROM "olds" AS "r1" INTO "__delta_news_json_slot_reference_clhtcvsqvd";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_clhtcvsqvd") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1070823424047423::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[] || "__delta_news_json_slot_reference_clhtcvsqvd")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_reference_delete_kctewxz7kq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_reference_insert_v6szkfyydw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_reference_clhtcvsqvd" "qti"."__delta_news_json_slot_reference_clhtcvsqvd"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"), '{}'::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) FROM "news" AS "r1" INTO "__delta_news_json_slot_reference_clhtcvsqvd";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_clhtcvsqvd") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1070823424047423::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[] || "__delta_news_json_slot_reference_clhtcvsqvd")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_reference_insert_v6szkfyydw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_json_slot_reference_update_mrgm3be3yj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_json_slot_reference_clhtcvsqvd" "qti"."__delta_news_json_slot_reference_clhtcvsqvd"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"), '{}'::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."name" = "r1"."name" AND "r2"."start" = "r1"."start") INTO "__delta_news_json_slot_reference_clhtcvsqvd";
  SELECT "__delta_news_json_slot_reference_clhtcvsqvd" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"), '{}'::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."name" = "r3"."name" AND "r4"."start" = "r3"."start") INTO "__delta_news_json_slot_reference_clhtcvsqvd";
  IF "pg_catalog"."cardinality"("__delta_news_json_slot_reference_clhtcvsqvd") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1070823424047423::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1070823424047423_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_json_slot_reference_clhtcvsqvd"[] || "__delta_news_json_slot_reference_clhtcvsqvd")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_json_slot_reference_update_mrgm3be3yj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_package_bundle_delete_gww3d2blty"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_package_bundle_ojx2pbqbns" "qti"."__delta_news_package_bundle_ojx2pbqbns"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."bundle", "r1"."package", (-1)::smallint)::"qti"."__delta_news_package_bundle_ojx2pbqbns"), '{}'::"qti"."__delta_news_package_bundle_ojx2pbqbns"[]) FROM "olds" AS "r1" INTO "__delta_news_package_bundle_ojx2pbqbns";
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_ojx2pbqbns") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 290026755496193::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_package_bundle_ojx2pbqbns"[] || "__delta_news_package_bundle_ojx2pbqbns")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_package_bundle_delete_gww3d2blty"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_package_bundle_insert_wrm5r6goct"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_package_bundle_ojx2pbqbns" "qti"."__delta_news_package_bundle_ojx2pbqbns"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."bundle", "r1"."package", 1::smallint)::"qti"."__delta_news_package_bundle_ojx2pbqbns"), '{}'::"qti"."__delta_news_package_bundle_ojx2pbqbns"[]) FROM "news" AS "r1" INTO "__delta_news_package_bundle_ojx2pbqbns";
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_ojx2pbqbns") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 290026755496193::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_package_bundle_ojx2pbqbns"[] || "__delta_news_package_bundle_ojx2pbqbns")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_package_bundle_insert_wrm5r6goct"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_package_bundle_ojx2pbqbns" "qti"."__delta_news_package_bundle_ojx2pbqbns"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."bundle", "r1"."package", 1::smallint)::"qti"."__delta_news_package_bundle_ojx2pbqbns"), '{}'::"qti"."__delta_news_package_bundle_ojx2pbqbns"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package") INTO "__delta_news_package_bundle_ojx2pbqbns";
  SELECT "__delta_news_package_bundle_ojx2pbqbns" || COALESCE("pg_catalog"."array_agg"(("r3"."bundle", "r3"."package", (-1)::smallint)::"qti"."__delta_news_package_bundle_ojx2pbqbns"), '{}'::"qti"."__delta_news_package_bundle_ojx2pbqbns"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package") INTO "__delta_news_package_bundle_ojx2pbqbns";
  IF "pg_catalog"."cardinality"("__delta_news_package_bundle_ojx2pbqbns") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 290026755496193::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d290026755496193_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_package_bundle_ojx2pbqbns"[] || "__delta_news_package_bundle_ojx2pbqbns")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_package_bundle_update_u5m2cp6oiz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_reference_target_delete_k3h55if3gq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_reference_target_l22tgropod" "qti"."__delta_news_reference_target_l22tgropod"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."ref_kind", "r1"."scope", "r1"."served", "r1"."start", (-1)::smallint)::"qti"."__delta_news_reference_target_l22tgropod"), '{}'::"qti"."__delta_news_reference_target_l22tgropod"[]) FROM "olds" AS "r1" INTO "__delta_news_reference_target_l22tgropod";
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_l22tgropod") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1012675666766988::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_reference_target_l22tgropod"[] || "__delta_news_reference_target_l22tgropod")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_reference_target_delete_k3h55if3gq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_reference_target_insert_vm7dpl6j2p"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_reference_target_l22tgropod" "qti"."__delta_news_reference_target_l22tgropod"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."ref_kind", "r1"."scope", "r1"."served", "r1"."start", 1::smallint)::"qti"."__delta_news_reference_target_l22tgropod"), '{}'::"qti"."__delta_news_reference_target_l22tgropod"[]) FROM "news" AS "r1" INTO "__delta_news_reference_target_l22tgropod";
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_l22tgropod") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1012675666766988::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_reference_target_l22tgropod"[] || "__delta_news_reference_target_l22tgropod")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_reference_target_insert_vm7dpl6j2p"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_reference_target_update_hs2s5i3rl3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_reference_target_l22tgropod" "qti"."__delta_news_reference_target_l22tgropod"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."name", "r1"."package", "r1"."path", "r1"."ref_kind", "r1"."scope", "r1"."served", "r1"."start", 1::smallint)::"qti"."__delta_news_reference_target_l22tgropod"), '{}'::"qti"."__delta_news_reference_target_l22tgropod"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."name" = "r1"."name") INTO "__delta_news_reference_target_l22tgropod";
  SELECT "__delta_news_reference_target_l22tgropod" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."name", "r3"."package", "r3"."path", "r3"."ref_kind", "r3"."scope", "r3"."served", "r3"."start", (-1)::smallint)::"qti"."__delta_news_reference_target_l22tgropod"), '{}'::"qti"."__delta_news_reference_target_l22tgropod"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."name" = "r3"."name") INTO "__delta_news_reference_target_l22tgropod";
  IF "pg_catalog"."cardinality"("__delta_news_reference_target_l22tgropod") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1012675666766988::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1012675666766988_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_reference_target_l22tgropod"[] || "__delta_news_reference_target_l22tgropod")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_reference_target_update_hs2s5i3rl3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", (-1)::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "olds" AS "r1" INTO "__delta_news_test_member_jjgf3giy7m";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_jjgf3giy7m") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_jjgf3giy7m"[] || "__delta_news_test_member_jjgf3giy7m")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_delete_tjgecgt2sw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "news" AS "r1" INTO "__delta_news_test_member_jjgf3giy7m";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_jjgf3giy7m") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_jjgf3giy7m"[] || "__delta_news_test_member_jjgf3giy7m")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_insert_nguslnsx7a"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_member_jjgf3giy7m" "qti"."__delta_news_test_member_jjgf3giy7m"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."document", "r1"."item", "r1"."item_package", "r1"."k", "r1"."kind", "r1"."name", "r1"."package", "r1"."part", "r1"."path", "r1"."root", "r1"."scope_kind", "r1"."section", "r1"."start", 1::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."document" = "r1"."document" AND "r2"."item_package" = "r1"."item_package") INTO "__delta_news_test_member_jjgf3giy7m";
  SELECT "__delta_news_test_member_jjgf3giy7m" || COALESCE("pg_catalog"."array_agg"(("r3"."document", "r3"."item", "r3"."item_package", "r3"."k", "r3"."kind", "r3"."name", "r3"."package", "r3"."part", "r3"."path", "r3"."root", "r3"."scope_kind", "r3"."section", "r3"."start", (-1)::smallint)::"qti"."__delta_news_test_member_jjgf3giy7m"), '{}'::"qti"."__delta_news_test_member_jjgf3giy7m"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."document" = "r3"."document" AND "r4"."item_package" = "r3"."item_package") INTO "__delta_news_test_member_jjgf3giy7m";
  IF "pg_catalog"."cardinality"("__delta_news_test_member_jjgf3giy7m") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_test_member_jjgf3giy7m") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 1061049812056251::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d1061049812056251_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_member_jjgf3giy7m"[] || "__delta_news_test_member_jjgf3giy7m")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_member_update_nqc5ojm7af"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_tools_delete_y5taxzl7eb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_tools_heymrqnsll" "qti"."__delta_news_test_tools_heymrqnsll"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."tools", (-1)::smallint)::"qti"."__delta_news_test_tools_heymrqnsll"), '{}'::"qti"."__delta_news_test_tools_heymrqnsll"[]) FROM "olds" AS "r1" INTO "__delta_news_test_tools_heymrqnsll";
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_heymrqnsll") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 184919373935502::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_tools_heymrqnsll"[] || "__delta_news_test_tools_heymrqnsll")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_tools_delete_y5taxzl7eb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_tools_insert_m2lqpldyfx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_tools_heymrqnsll" "qti"."__delta_news_test_tools_heymrqnsll"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."tools", 1::smallint)::"qti"."__delta_news_test_tools_heymrqnsll"), '{}'::"qti"."__delta_news_test_tools_heymrqnsll"[]) FROM "news" AS "r1" INTO "__delta_news_test_tools_heymrqnsll";
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_heymrqnsll") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 184919373935502::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_tools_heymrqnsll"[] || "__delta_news_test_tools_heymrqnsll")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_tools_insert_m2lqpldyfx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_test_tools_update_qcs56qnlwn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_test_tools_heymrqnsll" "qti"."__delta_news_test_tools_heymrqnsll"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."identifier", "r1"."kind", "r1"."seq", "r1"."tools", 1::smallint)::"qti"."__delta_news_test_tools_heymrqnsll"), '{}'::"qti"."__delta_news_test_tools_heymrqnsll"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."seq" = "r1"."seq") INTO "__delta_news_test_tools_heymrqnsll";
  SELECT "__delta_news_test_tools_heymrqnsll" || COALESCE("pg_catalog"."array_agg"(("r3"."identifier", "r3"."kind", "r3"."seq", "r3"."tools", (-1)::smallint)::"qti"."__delta_news_test_tools_heymrqnsll"), '{}'::"qti"."__delta_news_test_tools_heymrqnsll"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."seq" = "r3"."seq") INTO "__delta_news_test_tools_heymrqnsll";
  IF "pg_catalog"."cardinality"("__delta_news_test_tools_heymrqnsll") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 184919373935502::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d184919373935502_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_test_tools_heymrqnsll"[] || "__delta_news_test_tools_heymrqnsll")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_test_tools_update_qcs56qnlwn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "olds" AS "r1" INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_uyblmi6kz7") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[] || "__delta_news_typed_declaration_name_uyblmi6kz7")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_delete_vrje2pmcdc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "news" AS "r1" INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_uyblmi6kz7") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[] || "__delta_news_typed_declaration_name_uyblmi6kz7")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_insert_qykgn7qo2k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_typed_declaration_name_uyblmi6kz7" "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."base_type", "r1"."cardinality", "r1"."declaration_kind", "r1"."identifier", "r1"."package", "r1"."path", "r1"."start", 1::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."start" = "r1"."start" AND "r2"."base_type" = "r1"."base_type") INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  SELECT "__delta_news_typed_declaration_name_uyblmi6kz7" || COALESCE("pg_catalog"."array_agg"(("r3"."base_type", "r3"."cardinality", "r3"."declaration_kind", "r3"."identifier", "r3"."package", "r3"."path", "r3"."start", (-1)::smallint)::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"), '{}'::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."start" = "r3"."start" AND "r4"."base_type" = "r3"."base_type") INTO "__delta_news_typed_declaration_name_uyblmi6kz7";
  IF "pg_catalog"."cardinality"("__delta_news_typed_declaration_name_uyblmi6kz7") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 703687441776640::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('7:Package'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."package"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."package"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_typed_declaration_name_uyblmi6kz7") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 838601466827351::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d838601466827351_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[] || "__delta_news_typed_declaration_name_uyblmi6kz7")::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_typed_declaration_name_update_afzpvijtjl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", "r1"."renames", "r1"."repairs", "r1"."seq", "r1"."source", (-1)::smallint)::"qti"."__delta_news_version_document_g7vg2bciuc"), '{}'::"qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM "olds" AS "r1" INTO "__delta_news_version_document_g7vg2bciuc";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 818529054341649::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_version_document_g7vg2bciuc"[] || "__delta_news_version_document_g7vg2bciuc")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_delete_kmwnhcv5ew"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", "r1"."renames", "r1"."repairs", "r1"."seq", "r1"."source", 1::smallint)::"qti"."__delta_news_version_document_g7vg2bciuc"), '{}'::"qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM "news" AS "r1" INTO "__delta_news_version_document_g7vg2bciuc";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 818529054341649::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_version_document_g7vg2bciuc"[] || "__delta_news_version_document_g7vg2bciuc")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_insert_pfct4ytnw4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_version_document_update_oab6zail22"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_version_document_g7vg2bciuc" "qti"."__delta_news_version_document_g7vg2bciuc"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."body_digest", "r1"."digest", "r1"."extractor", "r1"."identifier", "r1"."kind", "r1"."name", "r1"."number", "r1"."package", "r1"."path", "r1"."renames", "r1"."repairs", "r1"."seq", "r1"."source", 1::smallint)::"qti"."__delta_news_version_document_g7vg2bciuc"), '{}'::"qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."identifier" = "r1"."identifier" AND "r2"."kind" = "r1"."kind" AND "r2"."number" = "r1"."number" AND "r2"."body_digest" = "r1"."body_digest" AND "r2"."digest" = "r1"."digest" AND "r2"."extractor" = "r1"."extractor" AND "r2"."package" = "r1"."package" AND "r2"."path" = "r1"."path" AND "r2"."seq" = "r1"."seq" AND "r2"."source" = "r1"."source") INTO "__delta_news_version_document_g7vg2bciuc";
  SELECT "__delta_news_version_document_g7vg2bciuc" || COALESCE("pg_catalog"."array_agg"(("r3"."body_digest", "r3"."digest", "r3"."extractor", "r3"."identifier", "r3"."kind", "r3"."name", "r3"."number", "r3"."package", "r3"."path", "r3"."renames", "r3"."repairs", "r3"."seq", "r3"."source", (-1)::smallint)::"qti"."__delta_news_version_document_g7vg2bciuc"), '{}'::"qti"."__delta_news_version_document_g7vg2bciuc"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."identifier" = "r3"."identifier" AND "r4"."kind" = "r3"."kind" AND "r4"."number" = "r3"."number" AND "r4"."body_digest" = "r3"."body_digest" AND "r4"."digest" = "r3"."digest" AND "r4"."extractor" = "r3"."extractor" AND "r4"."package" = "r3"."package" AND "r4"."path" = "r3"."path" AND "r4"."seq" = "r3"."seq" AND "r4"."source" = "r3"."source") INTO "__delta_news_version_document_g7vg2bciuc";
  IF "pg_catalog"."cardinality"("__delta_news_version_document_g7vg2bciuc") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 818529054341649::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d818529054341649_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_version_document_g7vg2bciuc"[] || "__delta_news_version_document_g7vg2bciuc")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_version_document_update_oab6zail22"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_og5tptdwrd" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_og5tptdwrd"), '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[]) FROM "olds" AS "r1" INTO "__delta_news_xml_slot_og5tptdwrd";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_og5tptdwrd") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 60372717130311::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_og5tptdwrd"[] || "__delta_news_xml_slot_og5tptdwrd")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_delete_nwtz7ymual"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_og5tptdwrd" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_og5tptdwrd"), '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[]) FROM "news" AS "r1" INTO "__delta_news_xml_slot_og5tptdwrd";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_og5tptdwrd") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 60372717130311::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_og5tptdwrd"[] || "__delta_news_xml_slot_og5tptdwrd")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_insert_svudlnct4k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_og5tptdwrd" "qti"."__delta_news_xml_slot_og5tptdwrd"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."after", "r1"."encoding", "r1"."extractor", "r1"."fill", "r1"."from", "r1"."octets", "r1"."place", "r1"."slots", "r1"."to", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_og5tptdwrd"), '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."fill" = "r1"."fill") INTO "__delta_news_xml_slot_og5tptdwrd";
  SELECT "__delta_news_xml_slot_og5tptdwrd" || COALESCE("pg_catalog"."array_agg"(("r3"."after", "r3"."encoding", "r3"."extractor", "r3"."fill", "r3"."from", "r3"."octets", "r3"."place", "r3"."slots", "r3"."to", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_og5tptdwrd"), '{}'::"qti"."__delta_news_xml_slot_og5tptdwrd"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."fill" = "r3"."fill") INTO "__delta_news_xml_slot_og5tptdwrd";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_og5tptdwrd") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 60372717130311::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d60372717130311_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_og5tptdwrd"[] || "__delta_news_xml_slot_og5tptdwrd")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_update_3q2tua467v"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_media_delete_kykxsvv4ti"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_media_k4eldi564x" "qti"."__delta_news_xml_slot_media_k4eldi564x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_media_k4eldi564x"), '{}'::"qti"."__delta_news_xml_slot_media_k4eldi564x"[]) FROM "olds" AS "r1" INTO "__delta_news_xml_slot_media_k4eldi564x";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_k4eldi564x") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 960189695945496::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_media_k4eldi564x"[] || "__delta_news_xml_slot_media_k4eldi564x")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_media_delete_kykxsvv4ti"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_media_insert_tcneykjbar"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_media_k4eldi564x" "qti"."__delta_news_xml_slot_media_k4eldi564x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_media_k4eldi564x"), '{}'::"qti"."__delta_news_xml_slot_media_k4eldi564x"[]) FROM "news" AS "r1" INTO "__delta_news_xml_slot_media_k4eldi564x";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_k4eldi564x") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 960189695945496::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_media_k4eldi564x"[] || "__delta_news_xml_slot_media_k4eldi564x")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_media_insert_tcneykjbar"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_media_update_eo3wtmmv36"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_media_k4eldi564x" "qti"."__delta_news_xml_slot_media_k4eldi564x"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."place", "r1"."target", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_media_k4eldi564x"), '{}'::"qti"."__delta_news_xml_slot_media_k4eldi564x"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."target" = "r1"."target") INTO "__delta_news_xml_slot_media_k4eldi564x";
  SELECT "__delta_news_xml_slot_media_k4eldi564x" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."place", "r3"."target", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_media_k4eldi564x"), '{}'::"qti"."__delta_news_xml_slot_media_k4eldi564x"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."target" = "r3"."target") INTO "__delta_news_xml_slot_media_k4eldi564x";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_media_k4eldi564x") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 960189695945496::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d960189695945496_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_media_k4eldi564x"[] || "__delta_news_xml_slot_media_k4eldi564x")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_media_update_eo3wtmmv36"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_reference_delete_jrfrdaw3wl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_reference_bdgnjjooia" "qti"."__delta_news_xml_slot_reference_bdgnjjooia"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"), '{}'::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) FROM "olds" AS "r1" INTO "__delta_news_xml_slot_reference_bdgnjjooia";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_bdgnjjooia") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 876096551176650::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[] || "__delta_news_xml_slot_reference_bdgnjjooia")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_reference_delete_jrfrdaw3wl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_reference_insert_6x3bnv6w5u"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_reference_bdgnjjooia" "qti"."__delta_news_xml_slot_reference_bdgnjjooia"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"), '{}'::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) FROM "news" AS "r1" INTO "__delta_news_xml_slot_reference_bdgnjjooia";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_bdgnjjooia") > 0 THEN SELECT "r2"."c1" FROM "qti"."__judge_prefix"() AS "r2"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 876096551176650::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[] || "__delta_news_xml_slot_reference_bdgnjjooia")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__capture_xml_slot_reference_insert_6x3bnv6w5u"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__capture_xml_slot_reference_update_ieoj2qx3ow"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_xml_slot_reference_bdgnjjooia" "qti"."__delta_news_xml_slot_reference_bdgnjjooia"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."extractor", "r1"."fill", "r1"."name", "r1"."place", "r1"."start", "r1"."xml", 1::smallint)::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"), '{}'::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."xml" = "r1"."xml" AND "r2"."extractor" = "r1"."extractor" AND "r2"."place" = "r1"."place" AND "r2"."name" = "r1"."name" AND "r2"."start" = "r1"."start") INTO "__delta_news_xml_slot_reference_bdgnjjooia";
  SELECT "__delta_news_xml_slot_reference_bdgnjjooia" || COALESCE("pg_catalog"."array_agg"(("r3"."extractor", "r3"."fill", "r3"."name", "r3"."place", "r3"."start", "r3"."xml", (-1)::smallint)::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"), '{}'::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."xml" = "r3"."xml" AND "r4"."extractor" = "r3"."extractor" AND "r4"."place" = "r3"."place" AND "r4"."name" = "r3"."name" AND "r4"."start" = "r3"."start") INTO "__delta_news_xml_slot_reference_bdgnjjooia";
  IF "pg_catalog"."cardinality"("__delta_news_xml_slot_reference_bdgnjjooia") > 0 THEN SELECT "r5"."c1" FROM "qti"."__judge_prefix"() AS "r5"("c1") INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 876096551176650::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_d876096551176650_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"qti"."__delta_news_xml_slot_reference_bdgnjjooia"[] || "__delta_news_xml_slot_reference_bdgnjjooia")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "qti"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "qti"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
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

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptivePoolItem) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."item", OLD."item_package", OLD."package", OLD."path", OLD."section", OLD."start"), (NEW."document", NEW."item", NEW."item_package", NEW."package", NEW."path", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptivePoolItem) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_pool_item_ju22c6jrvv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRef) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."href", OLD."package", OLD."path", OLD."role", OLD."section"), (NEW."href", NEW."package", NEW."path", NEW."role", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRef) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_ref_53hpu7xll5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRefTarget) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."role", OLD."section", OLD."target"), (NEW."package", NEW."path", NEW."role", NEW."section", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveRefTarget) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_ref_target_tw7qrccff6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveSection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."engine", OLD."identifier", OLD."package", OLD."part", OLD."path", OLD."section"), (NEW."engine", NEW."identifier", NEW."package", NEW."part", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(AdaptiveSection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_adaptive_section_idch23qfff"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_body_content_tobv3y2azt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodyContent) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."body", OLD."slots", OLD."body_digest"), (NEW."body", NEW."slots", NEW."body_digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodyContent) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_body_content_tobv3y2azt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_body_slot_h6xpk22uwj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodySlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."octets", OLD."place", OLD."slots", OLD."to", OLD."body_digest", OLD."target"), (NEW."after", NEW."encoding", NEW."from", NEW."octets", NEW."place", NEW."slots", NEW."to", NEW."body_digest", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(BodySlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_body_slot_h6xpk22uwj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_choice_4dx7qxfvve"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Choice) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."interaction", OLD."package", OLD."path", OLD."response_identifier", OLD."start"), (NEW."identifier", NEW."interaction", NEW."package", NEW."path", NEW."response_identifier", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Choice) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_choice_4dx7qxfvve"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_choice_rename_4nvi2o57ir"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ChoiceRename) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."forward", OLD."fresh", OLD."number", OLD."old", OLD."response", OLD."set"), (NEW."identifier", NEW."kind", NEW."forward", NEW."fresh", NEW."number", NEW."old", NEW."response", NEW."set")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ChoiceRename) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_choice_rename_4nvi2o57ir"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_content_trjrn7kzvd"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Content) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."text", OLD."digest"), (NEW."text", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Content) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_content_trjrn7kzvd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_content_json_vnh3abfyaf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ContentJson) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."slots", OLD."text", OLD."xml", OLD."xml_place", OLD."xml_slots"), (NEW."extractor", NEW."slots", NEW."text", NEW."xml", NEW."xml_place", NEW."xml_slots")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ContentJson) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_content_json_vnh3abfyaf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorCall) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."class_name", OLD."element_children", OLD."has_open_attribute", OLD."language", OLD."package", OLD."path", OLD."start"), (NEW."class_name", NEW."element_children", NEW."has_open_attribute", NEW."language", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorCall) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_custom_operator_call_piypnnutei"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorDefinition) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."definition", OLD."package", OLD."path", OLD."start"), (NEW."definition", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorDefinition) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_custom_operator_definition_q6625nt2uf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorOperand) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."all_members_base_value", OLD."base_type", OLD."cardinality", OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank", OLD."start"), (NEW."all_members_base_value", NEW."base_type", NEW."cardinality", NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(CustomOperatorOperand) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_custom_operator_operand_cb6yunvw4m"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DeclarationName) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."cardinality", OLD."declaration_kind", OLD."identifier", OLD."package", OLD."path", OLD."start"), (NEW."cardinality", NEW."declaration_kind", NEW."identifier", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DeclarationName) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_declaration_name_on7hrafiqb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_digital_material_zirqqliv54"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DigitalMaterial) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."href", OLD."mime_type", OLD."package", OLD."path", OLD."start", OLD."target"), (NEW."href", NEW."mime_type", NEW."package", NEW."path", NEW."start", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DigitalMaterial) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_digital_material_zirqqliv54"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_noh7wufotj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Document) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."extractor", OLD."identifier", OLD."package", OLD."path", OLD."root"), (NEW."digest", NEW."extractor", NEW."identifier", NEW."package", NEW."path", NEW."root")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Document) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_noh7wufotj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentChange) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."at", OLD."created_at", OLD."floor", OLD."has_metadata", OLD."has_owner", OLD."has_tools", OLD."metadata_seq", OLD."owner_seq", OLD."revision", OLD."seq", OLD."source", OLD."standing", OLD."tools_seq", OLD."updated_at", OLD."version"), (NEW."identifier", NEW."kind", NEW."at", NEW."created_at", NEW."floor", NEW."has_metadata", NEW."has_owner", NEW."has_tools", NEW."metadata_seq", NEW."owner_seq", NEW."revision", NEW."seq", NEW."source", NEW."standing", NEW."tools_seq", NEW."updated_at", NEW."version")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentChange) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentKey) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."name"), (NEW."identifier", NEW."kind", NEW."name")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentKey) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentMetadata) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."seq", OLD."strings", OLD."value"), (NEW."identifier", NEW."kind", NEW."seq", NEW."strings", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentMetadata) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_owner_npkr7jqhkr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentOwner) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."owner", OLD."seq"), (NEW."identifier", NEW."kind", NEW."owner", NEW."seq")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentOwner) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_owner_npkr7jqhkr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."name", OLD."package", OLD."path", OLD."scope", OLD."start"), (NEW."kind", NEW."name", NEW."package", NEW."path", NEW."scope", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_reference_i4ywphjjao"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_document_version_pijoqqym56"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentVersion) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."content", OLD."number", OLD."seq"), (NEW."identifier", NEW."kind", NEW."content", NEW."number", NEW."seq")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(DocumentVersion) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_document_version_pijoqqym56"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ForeignPrefixedRead) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."identifier", OLD."item_package", OLD."member", OLD."package", OLD."path", OLD."start"), (NEW."document", NEW."identifier", NEW."item_package", NEW."member", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ForeignPrefixedRead) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_foreign_prefixed_read_dhym6cldg2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Interaction) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."kind", OLD."package", OLD."path", OLD."response_identifier", OLD."start"), (NEW."declaration_kind", NEW."kind", NEW."package", NEW."path", NEW."response_identifier", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Interaction) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_interaction_7pog3n5qgg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLength) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLength) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_interaction_expected_length_su32k7xcag"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLines) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(InteractionExpectedLines) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_interaction_expected_lines_bid2vnkchs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_item_mode_67els2w5yt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemMode) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."adaptive", OLD."has_autoplay", OLD."has_partial_credit", OLD."has_template_processing", OLD."package", OLD."path", OLD."root", OLD."time_dependent"), (NEW."adaptive", NEW."has_autoplay", NEW."has_partial_credit", NEW."has_template_processing", NEW."package", NEW."path", NEW."root", NEW."time_dependent")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemMode) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_item_mode_67els2w5yt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefSection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."package", OLD."path", OLD."section", OLD."start"), (NEW."identifier", NEW."package", NEW."path", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefSection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_item_ref_section_wrf7ymawk2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefTrait) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."trait"), (NEW."package", NEW."path", NEW."start", NEW."trait")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ItemRefTrait) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_item_ref_trait_o6iycu6iqi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_json_slot_njieucbcuj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."octets", OLD."place", OLD."slots", OLD."to", OLD."extractor", OLD."fill", OLD."xml"), (NEW."after", NEW."encoding", NEW."from", NEW."octets", NEW."place", NEW."slots", NEW."to", NEW."extractor", NEW."fill", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_json_slot_njieucbcuj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_json_slot_media_25267knbwk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotMedia) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."place", OLD."target", OLD."xml"), (NEW."extractor", NEW."fill", NEW."place", NEW."target", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotMedia) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_json_slot_media_25267knbwk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_json_slot_reference_b3lzhb4stl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."name", OLD."place", OLD."start", OLD."xml"), (NEW."extractor", NEW."fill", NEW."name", NEW."place", NEW."start", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(JsonSlotReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_json_slot_reference_b3lzhb4stl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LateSubmission) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope"), (NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(LateSubmission) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_late_submission_eypxgsmsej"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxAttempts) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."attempts", OLD."package", OLD."path", OLD."scope"), (NEW."attempts", NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxAttempts) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_max_attempts_dhoxgrn4ll"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_max_time_aldcjojqfy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxTime) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."seconds"), (NEW."package", NEW."path", NEW."scope", NEW."seconds")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MaxTime) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_max_time_aldcjojqfy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_media_7lkus7gewb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Media) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."media_digest", OLD."media_type", OLD."package", OLD."path"), (NEW."media_digest", NEW."media_type", NEW."package", NEW."path")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Media) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_media_7lkus7gewb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MediaReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."target"), (NEW."package", NEW."path", NEW."target")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MediaReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_media_reference_6lfjc4hxer"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_metadata_string_pavakedi6a"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MetadataString) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."depth", OLD."path", OLD."seq", OLD."value", OLD."value_digest"), (NEW."identifier", NEW."kind", NEW."depth", NEW."path", NEW."seq", NEW."value", NEW."value_digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MetadataString) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_metadata_string_pavakedi6a"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_min_time_mujgtgapuk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MinTime) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."seconds"), (NEW."package", NEW."path", NEW."scope", NEW."seconds")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(MinTime) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_min_time_mujgtgapuk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_normal_maximum_p3jaaco7uo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(NormalMaximum) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."start", OLD."value"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."start", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(NormalMaximum) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_normal_maximum_p3jaaco7uo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_operand_literal_gevcaervw3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandLiteral) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank", OLD."text"), (NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank", NEW."text")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandLiteral) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_operand_literal_gevcaervw3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_operand_variable_iiwvxqf3ln"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandVariable) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."operator", OLD."package", OLD."path", OLD."rank"), (NEW."identifier", NEW."kind", NEW."operator", NEW."package", NEW."path", NEW."rank")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OperandVariable) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_operand_variable_iiwvxqf3ln"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_outcome_external_scored_r3suexa4u4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeExternalScored) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."scored_by", OLD."start"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."scored_by", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeExternalScored) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_outcome_external_scored_r3suexa4u4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeHiddenFromCandidate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."declaration_kind", OLD."package", OLD."path", OLD."start"), (NEW."declaration_kind", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(OutcomeHiddenFromCandidate) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_outcome_hidden_from_candidate_jqg4agncbs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_package_ywso4xifpb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Package) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."package"), (NEW."digest", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Package) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_package_ywso4xifpb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageBundle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."bundle", OLD."package"), (NEW."bundle", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageBundle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageManifest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."package"), (NEW."digest", NEW."package")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackageManifest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_package_manifest_yjkfranoen"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackagedReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."name", OLD."package", OLD."path", OLD."scope", OLD."start", OLD."target", OLD."target_root"), (NEW."kind", NEW."name", NEW."package", NEW."path", NEW."scope", NEW."start", NEW."target", NEW."target_root")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PackagedReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_packaged_reference_aehxlwefpl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ReferenceTarget) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."name", OLD."package", OLD."path", OLD."ref_kind", OLD."scope", OLD."served", OLD."start"), (NEW."identifier", NEW."kind", NEW."name", NEW."package", NEW."path", NEW."ref_kind", NEW."scope", NEW."served", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ReferenceTarget) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_revision_floor_xq5m5jrjyn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RevisionFloor) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."floor", OLD."source"), (NEW."floor", NEW."source")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RevisionFloor) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_revision_floor_xq5m5jrjyn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RubricBlockView) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."sole_view", OLD."start", OLD."view"), (NEW."package", NEW."path", NEW."scope", NEW."sole_view", NEW."start", NEW."view")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RubricBlockView) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_rubric_block_view_cj5lc7vpf4"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_scope_lhkh74zmoc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Scope) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope_kind", OLD."start"), (NEW."package", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Scope) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_scope_lhkh74zmoc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."id", OLD."package", OLD."path", OLD."start", OLD."use", OLD."view"), (NEW."id", NEW."package", NEW."path", NEW."start", NEW."use", NEW."view")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(ScorerRubric) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_scorer_rubric_gkxtbtcjj5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_section_p2ucvywijz"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Section) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."ordinal", OLD."package", OLD."part", OLD."path", OLD."scope_kind", OLD."start"), (NEW."identifier", NEW."ordinal", NEW."package", NEW."part", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Section) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_section_p2ucvywijz"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SectionShuffle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."section"), (NEW."package", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SectionShuffle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_section_shuffle_vibrm5ocax"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_session_control_2m62sa5owr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SessionControl) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope", OLD."setting", OLD."value"), (NEW."package", NEW."path", NEW."scope", NEW."setting", NEW."value")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SessionControl) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_session_control_2m62sa5owr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_source_bytes_5lc7iapfd7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SourceBytes) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."bytes", OLD."digest"), (NEW."bytes", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SourceBytes) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_source_bytes_5lc7iapfd7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subsection) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."parent", OLD."path", OLD."section"), (NEW."package", NEW."parent", NEW."path", NEW."section")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subsection) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_subsection_3p6wp65yvh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestIdentifier) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."package", OLD."path", OLD."scope_kind", OLD."start"), (NEW."identifier", NEW."package", NEW."path", NEW."scope_kind", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestIdentifier) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_identifier_cbpyisodzu"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestMember) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."document", OLD."item", OLD."item_package", OLD."k", OLD."kind", OLD."name", OLD."package", OLD."part", OLD."path", OLD."root", OLD."scope_kind", OLD."section", OLD."start"), (NEW."document", NEW."item", NEW."item_package", NEW."k", NEW."kind", NEW."name", NEW."package", NEW."part", NEW."path", NEW."root", NEW."scope_kind", NEW."section", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestMember) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_member_qk3tkd42gp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPart) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."navigation", OLD."ordinal", OLD."package", OLD."part", OLD."parts", OLD."path", OLD."scope_kind", OLD."start", OLD."submission"), (NEW."navigation", NEW."ordinal", NEW."package", NEW."part", NEW."parts", NEW."path", NEW."scope_kind", NEW."start", NEW."submission")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPart) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_part_l6nr4dczyk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPartTitle) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."start", OLD."title"), (NEW."package", NEW."path", NEW."start", NEW."title")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestPartTitle) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_part_title_ytf2zuoxaj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestRoot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."parts", OLD."path", OLD."root", OLD."start", OLD."test"), (NEW."package", NEW."parts", NEW."path", NEW."root", NEW."start", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestRoot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_root_75pnarnmqn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_tool_h5o43by6gu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTool) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."enabled", OLD."seq", OLD."tool"), (NEW."identifier", NEW."kind", NEW."enabled", NEW."seq", NEW."tool")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTool) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_tool_h5o43by6gu"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_test_tools_6jb7kchyeq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTools) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."seq", OLD."tools"), (NEW."identifier", NEW."kind", NEW."seq", NEW."tools")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TestTools) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_test_tools_6jb7kchyeq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TypedDeclarationName) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."base_type", OLD."cardinality", OLD."declaration_kind", OLD."identifier", OLD."package", OLD."path", OLD."start"), (NEW."base_type", NEW."cardinality", NEW."declaration_kind", NEW."identifier", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(TypedDeclarationName) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_typed_declaration_name_hagbl7l3ut"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UncountingEndAttempt) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."package", OLD."path", OLD."start"), (NEW."kind", NEW."package", NEW."path", NEW."start")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UncountingEndAttempt) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_uncounting_end_attempt_imtng5h3g7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UndeliverableTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."rule"), (NEW."package", NEW."path", NEW."rule")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UndeliverableTest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_undeliverable_test_ntcqnwhiy5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UnlimitedAttempts) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."package", OLD."path", OLD."scope"), (NEW."package", NEW."path", NEW."scope")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(UnlimitedAttempts) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_unlimited_attempts_2hfx4ibslw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionDocument) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."body_digest", OLD."digest", OLD."extractor", OLD."name", OLD."number", OLD."package", OLD."path", OLD."renames", OLD."repairs", OLD."seq", OLD."source"), (NEW."identifier", NEW."kind", NEW."body_digest", NEW."digest", NEW."extractor", NEW."name", NEW."number", NEW."package", NEW."path", NEW."renames", NEW."repairs", NEW."seq", NEW."source")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionDocument) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionRepair) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."kind", OLD."number", OLD."repair"), (NEW."identifier", NEW."kind", NEW."number", NEW."repair")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(VersionRepair) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlot) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."after", OLD."encoding", OLD."from", OLD."octets", OLD."place", OLD."slots", OLD."to", OLD."extractor", OLD."fill", OLD."xml"), (NEW."after", NEW."encoding", NEW."from", NEW."octets", NEW."place", NEW."slots", NEW."to", NEW."extractor", NEW."fill", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlot) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_xml_slot_media_2erin6dvsb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotMedia) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."place", OLD."target", OLD."xml"), (NEW."extractor", NEW."fill", NEW."place", NEW."target", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotMedia) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_xml_slot_media_2erin6dvsb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__immutable_xml_slot_reference_zhhjb7o4bo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotReference) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."extractor", OLD."fill", OLD."name", OLD."place", OLD."start", OLD."xml"), (NEW."extractor", NEW."fill", NEW."name", NEW."place", NEW."start", NEW."xml")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(XmlSlotReference) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__immutable_xml_slot_reference_zhhjb7o4bo"() FROM PUBLIC;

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

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."body_content"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_body_content_tobv3y2azt"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."body_slot"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_body_slot_h6xpk22uwj"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."choice_rename"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_choice_rename_4nvi2o57ir"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."content_json"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_content_json_vnh3abfyaf"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_change"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_change_vxjaq4xw74"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_key"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_key_3y2jnvoisk"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_metadata"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_metadata_44xuq3tdsa"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_owner"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_owner_npkr7jqhkr"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."document_version"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_document_version_pijoqqym56"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."json_slot"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_json_slot_njieucbcuj"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."json_slot_media"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_json_slot_media_25267knbwk"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."json_slot_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_json_slot_reference_b3lzhb4stl"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."metadata_string"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_metadata_string_pavakedi6a"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."package_bundle"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_package_bundle_2cvbzh6l76"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."reference_target"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_reference_target_huvrk3rdpy"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."revision_floor"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_revision_floor_xq5m5jrjyn"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."source_bytes"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_source_bytes_5lc7iapfd7"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."test_tool"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_tool_h5o43by6gu"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."test_tools"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_test_tools_6jb7kchyeq"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."version_document"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_version_document_fcxgjmbarm"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."version_repair"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_version_repair_d4mf5td6sn"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."xml_slot"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_xml_slot_hvib76t7tg"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."xml_slot_media"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_xml_slot_media_2erin6dvsb"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "timeback_stored"."xml_slot_reference"
  FOR EACH ROW EXECUTE FUNCTION "qti"."__immutable_xml_slot_reference_zhhjb7o4bo"();

-- The full violation query of law __item_ref_trait_item_in_item_trait_yhhgyu2655.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."item_package", "r2"."document", "r2"."trait" FROM "qti_traits"."__stored_4nlw2ykxps" AS "r2") AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."package" FROM "qti_traits"."__stored_o6yobz577k" AS "r4" WHERE "r4"."package" = "r1"."c7" AND "r4"."path" = "r1"."c8" AND "r4"."trait" = "r1"."c9" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __item_ref_trait_item_in_item_trait_yhhgyu2655 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__item_ref_trait_item_in_item_trait_yhhgyu2655'::"pg_catalog"."text"; END IF;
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

COMMENT ON FUNCTION "qti"."__package_founding_fresh_ud6wf2fpfv"("pg_catalog"."text"[], "pg_catalog"."uuid") IS 'fresh founding of unit Package';

COMMENT ON FUNCTION "qti"."__timeback_body_founding_fresh_2ghdptqsz5"("pg_catalog"."bytea"[], "pg_catalog"."uuid") IS 'fresh founding of unit TimebackBody';

COMMENT ON FUNCTION "qti"."__timeback_text_founding_fresh_2pdvzr6k34"(smallint[], "pg_catalog"."bytea"[], "pg_catalog"."uuid") IS 'fresh founding of unit TimebackText';

COMMENT ON FUNCTION "qti"."__package_founding_judged_6klkrtfdcq"("pg_catalog"."text"[], "pg_catalog"."uuid") IS 'judged founding of unit Package';

COMMENT ON FUNCTION "qti"."__timeback_body_founding_judged_vyephr7upd"("pg_catalog"."bytea"[], "pg_catalog"."uuid") IS 'judged founding of unit TimebackBody';

COMMENT ON FUNCTION "qti"."__timeback_text_founding_judged_5mesnhopw4"(smallint[], "pg_catalog"."bytea"[], "pg_catalog"."uuid") IS 'judged founding of unit TimebackText';

COMMENT ON FUNCTION "qti"."__judge_change_step_check_loaded_before_stored_hfwolj6iut"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule check Loaded_before_stored of ChangeStep over its units';

COMMENT ON FUNCTION "qti"."__judge_change_step_check_revision_rises_bwxd6bpztg"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule check Revision_rises of ChangeStep over its units';

COMMENT ON FUNCTION "qti"."__judge_change_step_check_step_after_live_continues_j56s3gklq6"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule check Step_after_live_continues of ChangeStep over its units';

COMMENT ON FUNCTION "qti"."__judge_change_step_check_step_after_withdrawn_gyeu3m67kx"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule check Step_after_withdrawn_revives of ChangeStep over its units';

COMMENT ON FUNCTION "qti"."__judge_change_step_check_updated_never_falls_xjl4uu7txn"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule check Updated_never_falls of ChangeStep over its units';

COMMENT ON FUNCTION "qti"."__judge_change_step_check_version_never_falls_7333umhzho"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule check Version_never_falls of ChangeStep over its units';

COMMENT ON FUNCTION "qti"."__judge_version_added_check_version_within_its_xv5ronuezj"("qti"."__delta_news_document_version_5nnadv22my"[]) IS 'the rule judge''s block of rule check Version_within_its_change of VersionAdded over its units';

COMMENT ON FUNCTION "qti"."__judge_version_after_check_version_after_its_oy4bv36yoe"("qti"."__delta_news_document_change_cc5jooit32"[], "qti"."__delta_news_document_version_5nnadv22my"[]) IS 'the rule judge''s block of rule check Version_after_its_predecessor of VersionAfter over its units';

COMMENT ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_do7n5hldz3"("qti"."__delta_news_document_reference_ulah2f6xci"[]) IS 'the rule judge''s block of rule BundledExternalReference(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to DocumentReference';

COMMENT ON FUNCTION "qti"."__judge_bundled_external_reference_in_reference_zcd7ekcgve"("qti"."__delta_news_package_bundle_ojx2pbqbns"[]) IS 'the rule judge''s block of rule BundledExternalReference(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to PackageBundle';

COMMENT ON FUNCTION "qti"."__judge_choice_rename_in_version_document_vad3gs2tx2"("qti"."__delta_news_choice_rename_o55ipjxnik"[]) IS 'the rule judge''s block of rule ChoiceRename(kind, identifier, number) in VersionDocument(kind, identifier, number) where Logic.eq(kind, "item") over the rows a write adds to ChoiceRename';

COMMENT ON FUNCTION "qti"."__judge_content_json_in_json_slot_22nzhzmcrg"("qti"."__delta_news_content_json_t33i2353k3"[]) IS 'the rule judge''s block of rule ContentJson(xml, extractor, xmlPlace) in JsonSlot(xml, extractor, place) where Logic.eq(fill, "xml") over the rows a write adds to ContentJson';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_cardinality_in_typed_h4pzaj4kky"("qti"."__delta_news_declaration_name_jq2ivm2j4r"[]) IS 'the rule judge''s block of rule DeclarationName(package, path, start) where Logic.ne(cardinality, "record") in TypedDeclarationName(package, path, start) over the rows a write adds to DeclarationName';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_item_mode_mzqajqfrqy"("qti"."__delta_news_document_cndvxcubhg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "item") in ItemMode(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_root_in_test_root_tjwp2dt7zn"("qti"."__delta_news_document_cndvxcubhg"[]) IS 'the rule judge''s block of rule Document(package, path) where Logic.eq(root, "test") in TestRoot(package, path) over the rows a write adds to Document';

COMMENT ON FUNCTION "qti"."__judge_document_change_has_metadata_metadata_seq_j3phhek3dm"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule DocumentChange(kind, identifier, seq) where hasMetadata and Logic.eq(metadataSeq, seq) in DocumentMetadata(kind, identifier, seq) over the rows a write adds to DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_document_change_has_owner_owner_seq_seq_in_77knd3zt3p"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule DocumentChange(kind, identifier, seq) where hasOwner and Logic.eq(ownerSeq, seq) in DocumentOwner(kind, identifier, seq) over the rows a write adds to DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_document_change_has_tools_seq_tools_seq_in_v4ahnbh3qe"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s block of rule DocumentChange(kind, identifier, seq) where hasTools and Logic.eq(seq, toolsSeq) in TestTools(kind, identifier, seq) over the rows a write adds to DocumentChange';

COMMENT ON FUNCTION "qti"."__judge_document_key_in_current_change_grt4tp2qzd"("qti"."__delta_olds_current_change_jk73epjwdx"[], "qti"."__delta_news_document_key_fee5x2m262"[]) IS 'the rule judge''s block of rule DocumentKey(kind, identifier) in CurrentChange(kind, identifier) over its units';

COMMENT ON FUNCTION "qti"."__judge_document_metadata_in_document_change_n4civosvzv"("qti"."__delta_news_document_metadata_7axn3q37wp"[]) IS 'the rule judge''s block of rule DocumentMetadata(kind, identifier, seq) in DocumentChange(kind, identifier, seq) where hasMetadata and Logic.eq(metadataSeq, seq) over the rows a write adds to DocumentMetadata';

COMMENT ON FUNCTION "qti"."__judge_document_owner_in_document_change_gwq3iqbmam"("qti"."__delta_news_document_owner_4r6abw5oxx"[]) IS 'the rule judge''s block of rule DocumentOwner(kind, identifier, seq) in DocumentChange(kind, identifier, seq) where hasOwner and Logic.eq(ownerSeq, seq) over the rows a write adds to DocumentOwner';

COMMENT ON FUNCTION "qti"."__judge_document_version_content_in_version_x7i4abc56b"("qti"."__delta_news_document_version_5nnadv22my"[]) IS 'the rule judge''s block of rule DocumentVersion(kind, identifier, number, seq) where Logic.eq(content, "kept") in VersionDocument(kind, identifier, number, seq) over the rows a write adds to DocumentVersion';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_bh7hds4lxa"("qti"."__delta_news_item_trait_xyfnau2x4s"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_item_ref_item_trait_in_item_ref_trait_lbczvmvtrz"("qti"."__delta_news_test_member_jjgf3giy7m"[]) IS 'the rule judge''s block of rule ItemRefItemTrait(package, path, start, trait) in ItemRefTrait(package, path, start, trait) over the rows a write adds to TestMember';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_5itnvk2n2i"("qti"."__delta_news_item_ref_trait_item_ym6sfu2vmp"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write adds to ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_in_item_trait_adwtyykayh"("qti"."__delta_olds_item_trait_ilrxtdubl3"[]) IS 'the rule judge''s block of rule ItemRefTraitItem(itemPackage, document, trait) in ItemTrait(package, path, trait) over the rows a write removes from ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_media_o2rsgwafnx"("qti"."__delta_news_json_slot_4flbxuf4jl"[]) IS 'the rule judge''s block of rule JsonSlot(xml, extractor, place) where Logic.eq(fill, "media") in JsonSlotMedia(xml, extractor, place) over the rows a write adds to JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_json_slot_fill_in_json_slot_reference_kfmabkt7rs"("qti"."__delta_news_json_slot_4flbxuf4jl"[]) IS 'the rule judge''s block of rule JsonSlot(xml, extractor, place) where Logic.eq(fill, "reference") in JsonSlotReference(xml, extractor, place) over the rows a write adds to JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_json_slot_fill_in_content_json_4yzyi27pnu"("qti"."__delta_news_json_slot_4flbxuf4jl"[]) IS 'the rule judge''s block of rule JsonSlot(xml, extractor, place) where Logic.eq(fill, "xml") in ContentJson(xml, extractor, xmlPlace) over the rows a write adds to JsonSlot';

COMMENT ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_cwv2s7u7cl"("qti"."__delta_news_custom_operator_call_5mxxqd4iav"[]) IS 'the rule judge''s block of rule OutsideGradedSource(source) in SourceBytes(digest) over the rows a write adds to CustomOperatorCall';

COMMENT ON FUNCTION "qti"."__judge_outside_graded_source_in_source_bytes_ztybypcm7z"("qti"."__delta_news_version_document_g7vg2bciuc"[]) IS 'the rule judge''s block of rule OutsideGradedSource(source) in SourceBytes(digest) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_test_tools_in_document_change_haeaocuqns"("qti"."__delta_news_test_tools_heymrqnsll"[]) IS 'the rule judge''s block of rule TestTools(kind, identifier, seq) in DocumentChange(kind, identifier, seq) where hasTools and Logic.eq(seq, toolsSeq) over the rows a write adds to TestTools';

COMMENT ON FUNCTION "qti"."__judge_version_document_in_document_version_2eom2qfr2l"("qti"."__delta_news_version_document_g7vg2bciuc"[]) IS 'the rule judge''s block of rule VersionDocument(kind, identifier, number, seq) in DocumentVersion(kind, identifier, number, seq) where Logic.eq(content, "kept") over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_eiumla5j2b"("qti"."__delta_news_body_slot_xpajrotgiy"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to BodySlot';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_3ovu5wpdkr"("qti"."__delta_news_json_slot_media_x4habsop3b"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to JsonSlotMedia';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_qjteocjqmk"("qti"."__delta_news_version_document_g7vg2bciuc"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_media_in_media_reference_zbxeitygsx"("qti"."__delta_news_xml_slot_media_k4eldi564x"[]) IS 'the rule judge''s block of rule VersionMedia(package, path, target) in MediaReference(package, path, target) over the rows a write adds to XmlSlotMedia';

COMMENT ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_d4q74pos7o"("qti"."__delta_news_json_slot_reference_clhtcvsqvd"[]) IS 'the rule judge''s block of rule VersionReferenceSlot(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to JsonSlotReference';

COMMENT ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_btb6ecphoh"("qti"."__delta_news_version_document_g7vg2bciuc"[]) IS 'the rule judge''s block of rule VersionReferenceSlot(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_version_reference_slot_in_reference_target_vvwg7cx6tx"("qti"."__delta_news_xml_slot_reference_bdgnjjooia"[]) IS 'the rule judge''s block of rule VersionReferenceSlot(package, path, start, name) in ReferenceTarget(package, path, start, name) over the rows a write adds to XmlSlotReference';

COMMENT ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_2commoksxw"("qti"."__delta_news_reference_target_l22tgropod"[]) IS 'the rule judge''s block of rule VersionTarget(xml, extractor, start, name) in XmlSlotReference(xml, extractor, start, name) over the rows a write adds to ReferenceTarget';

COMMENT ON FUNCTION "qti"."__judge_version_target_in_xml_slot_reference_epcyk4pxbg"("qti"."__delta_news_version_document_g7vg2bciuc"[]) IS 'the rule judge''s block of rule VersionTarget(xml, extractor, start, name) in XmlSlotReference(xml, extractor, start, name) over the rows a write adds to VersionDocument';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_media_cf3o7g34hj"("qti"."__delta_news_xml_slot_og5tptdwrd"[]) IS 'the rule judge''s block of rule XmlSlot(xml, extractor, place) where Logic.eq(fill, "media") in XmlSlotMedia(xml, extractor, place) over the rows a write adds to XmlSlot';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_fill_in_xml_slot_reference_6llabnho5x"("qti"."__delta_news_xml_slot_og5tptdwrd"[]) IS 'the rule judge''s block of rule XmlSlot(xml, extractor, place) where Logic.eq(fill, "reference") in XmlSlotReference(xml, extractor, place) over the rows a write adds to XmlSlot';

COMMENT ON FUNCTION "qti"."__judge_document_ngp2bohp65"(bigint[]) IS 'the rule judge of the deltas of Document and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_il6ghh5bow"(bigint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_item_trait_vl6lmvgiyr"(bigint[]) IS 'the rule judge of the deltas of ItemTrait and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_body_slot_7xbj3fnaom"() IS 'the netting of the deltas of BodySlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_body_slot_altes2z3ps"(bigint[]) IS 'the rule judge of the deltas of BodySlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_canonical_232_fa_50_baa_3182_ee_4vcchrs2dr"() IS 'the netting of the deltas of __canonical_232fa50baa3182ee the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_choice_rename_dxlouje7py"() IS 'the netting of the deltas of ChoiceRename the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_choice_rename_rnqrls2g7c"(bigint[]) IS 'the rule judge of the deltas of ChoiceRename and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_content_json_irbyu5cgxv"() IS 'the netting of the deltas of ContentJson the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_content_json_4qyklmmomc"(bigint[]) IS 'the rule judge of the deltas of ContentJson and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_current_change_rm6d4ogqra"() IS 'the netting of the deltas of CurrentChange the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_custom_operator_call_z2ptg5llde"() IS 'the netting of the deltas of CustomOperatorCall the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_custom_operator_call_lij43zegsy"(bigint[]) IS 'the rule judge of the deltas of CustomOperatorCall and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_declaration_name_4awtke6p5f"() IS 'the netting of the deltas of DeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_declaration_name_2b4c2qm4yk"(bigint[]) IS 'the rule judge of the deltas of DeclarationName and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_e4wb7uo5xm"() IS 'the netting of the deltas of Document the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_document_change_k4y5lkztgl"() IS 'the netting of the deltas of DocumentChange the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_document_key_a5savbwrnj"() IS 'the netting of the deltas of DocumentKey the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_current_change_gtvwvwkkxw"(bigint[]) IS 'the rule judge of the deltas of CurrentChange and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_metadata_5p22xmt7vp"() IS 'the netting of the deltas of DocumentMetadata the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_metadata_t4r6qebp7e"(bigint[]) IS 'the rule judge of the deltas of DocumentMetadata and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_owner_alenekst6e"() IS 'the netting of the deltas of DocumentOwner the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_owner_ugu7ukjjpk"(bigint[]) IS 'the rule judge of the deltas of DocumentOwner and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_reference_bmvzsta7n6"() IS 'the netting of the deltas of DocumentReference the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_reference_gd66hedvu6"(bigint[]) IS 'the rule judge of the deltas of DocumentReference and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_document_version_2vub5yllby"() IS 'the netting of the deltas of DocumentVersion the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_document_change_qyyakuoqgj"(bigint[]) IS 'the rule judge of the deltas of DocumentChange and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_interaction_juadb34ihr"() IS 'the netting of the deltas of Interaction the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_mode_epvwkwnxrj"() IS 'the netting of the deltas of ItemMode the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_uahkd4dfwq"() IS 'the netting of the deltas of ItemRefTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_item_ref_trait_item_artx4bibsc"() IS 'the netting of the deltas of ItemRefTraitItem the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_item_dql5v473rl"(bigint[]) IS 'the rule judge of the deltas of ItemRefTraitItem and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_item_trait_rprq3edbbp"() IS 'the netting of the deltas of ItemTrait the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_json_slot_tvlpmkpe4j"() IS 'the netting of the deltas of JsonSlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_json_slot_dw44n4vfv7"(bigint[]) IS 'the rule judge of the deltas of JsonSlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_json_slot_media_sy4cmo374y"() IS 'the netting of the deltas of JsonSlotMedia the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_json_slot_media_aju6iy5uln"(bigint[]) IS 'the rule judge of the deltas of JsonSlotMedia and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_json_slot_reference_wg5xypzeso"() IS 'the netting of the deltas of JsonSlotReference the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_json_slot_reference_cpqktz5nsx"(bigint[]) IS 'the rule judge of the deltas of JsonSlotReference and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_package_bundle_wsvlwcxfkd"() IS 'the netting of the deltas of PackageBundle the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_package_bundle_h43z5dgyzi"(bigint[]) IS 'the rule judge of the deltas of PackageBundle and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_reference_target_qg7hlyotka"() IS 'the netting of the deltas of ReferenceTarget the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_reference_target_ezcma5bm7h"(bigint[]) IS 'the rule judge of the deltas of ReferenceTarget and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_test_member_uvj7es7ltw"() IS 'the netting of the deltas of TestMember the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_test_member_6ozszxmjw4"(bigint[]) IS 'the rule judge of the deltas of TestMember and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_test_tools_p2h4itssbi"() IS 'the netting of the deltas of TestTools the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_test_tools_drh4zucdaw"(bigint[]) IS 'the rule judge of the deltas of TestTools and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_typed_declaration_name_7gj7hfachr"() IS 'the netting of the deltas of TypedDeclarationName the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_net_version_document_pfwjniebt6"() IS 'the netting of the deltas of VersionDocument the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_version_document_u2wunjba3m"(bigint[]) IS 'the rule judge of the deltas of VersionDocument and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_xml_slot_4oeilzly7s"() IS 'the netting of the deltas of XmlSlot the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_pex2pggmzp"(bigint[]) IS 'the rule judge of the deltas of XmlSlot and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_xml_slot_media_dmhlmzgbu5"() IS 'the netting of the deltas of XmlSlotMedia the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_media_iuspipa4o2"(bigint[]) IS 'the rule judge of the deltas of XmlSlotMedia and the relations its rules join it to';

COMMENT ON FUNCTION "qti"."__judge_net_xml_slot_reference_q4uusgxllr"() IS 'the netting of the deltas of XmlSlotReference the rule judge''s parts read';

COMMENT ON FUNCTION "qti"."__judge_xml_slot_reference_ccsek4h75y"(bigint[]) IS 'the rule judge of the deltas of XmlSlotReference and the relations its rules join it to';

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

COMMENT ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_ppp4kepxy3"("qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) IS 'the rule judge''s upkeep of stored relation __canonical_232fa50baa3182ee: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_canonical_232_fa_50_baa_3182_ee_pnmlctpbfc"("qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) IS 'the rule judge''s upkeep of stored relation __canonical_232fa50baa3182ee';

COMMENT ON FUNCTION "qti"."__judge_typed_declaration_name_zahsrkmzyf"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of TypedDeclarationName and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_current_change_v2xocitpti"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s upkeep of stored relation CurrentChange: the facts a write gains';

COMMENT ON FUNCTION "qti"."__upkeep_current_change_4mirz4gzwf"("qti"."__delta_news_document_change_cc5jooit32"[]) IS 'the rule judge''s upkeep of stored relation CurrentChange: the facts a write withdraws';

COMMENT ON FUNCTION "qti"."__judge_document_change_73xmo2rqyn"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of DocumentChange and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_xtokwumj6l"("qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_dp4zqbcoub"("qti"."__delta_news_item_ref_trait_utb3xi4r2x"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem';

COMMENT ON FUNCTION "qti"."__judge_item_ref_trait_nxzp6mo45k"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of ItemRefTrait and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_433txoi64i"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_cndvxcubhg"[], "qti"."__delta_news_interaction_4dt4vp2fr6"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_nsyh43dhqx"("qti"."__delta_news_canonical_232_fa_50_baa_3182_ee_bdhr3g7fae"[], "qti"."__delta_olds_canonical_232_fa_50_baa_3182_ee_kf536skpd7"[], "qti"."__delta_news_document_cndvxcubhg"[], "qti"."__delta_news_interaction_4dt4vp2fr6"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_item_mode_dtcuxxlboa"[], "qti"."__delta_news_typed_declaration_name_uyblmi6kz7"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait';

COMMENT ON FUNCTION "qti"."__judge_canonical_232_fa_50_baa_3182_ee_u3ownsxoze"(bigint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_232fa50baa3182ee and the relations they read beside it';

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
