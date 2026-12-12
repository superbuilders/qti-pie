CREATE OR REPLACE FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("__selection_news_typed_declaration_name_xj2ri3whnt" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "qti"."__stored_ysotk5jeif" ("package", "path") SELECT "r1"."c28", "r1"."c29" FROM (SELECT DISTINCT "r2"."c14", "r2"."c15" FROM (SELECT DISTINCT "r3"."c11", "r3"."c12", "r3"."c13" FROM (SELECT "r4"."c5", "r4"."c6", "r4"."c7" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_xj2ri3whnt") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") OFFSET 0) AS "r3"("c11", "c12", "c13")) AS "r2"("c14", "c15", "c16") CROSS JOIN LATERAL (SELECT true FROM "qti"."declaration_name" AS "r6" WHERE "r6"."cardinality" = 0::smallint AND "r6"."declaration_kind" = 3::smallint AND "r6"."identifier" = 'SCORE'::"pg_catalog"."text" AND "r6"."package" = "r2"."c14" AND "r6"."path" = "r2"."c15" AND "r6"."start" = "r2"."c16" LIMIT 1) AS "r5"("c24")) AS "r1"("c28", "c29") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("__delta_news_item_ref_trait_eljrgrnr2l" "qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_ub2ta2fhfi" ("document", "item_package", "package", "path", "start", "trait") SELECT "r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4", "r1"."c5", "r1"."c6" FROM (SELECT "r5"."c30", "r5"."c31", "r2"."c17", "r2"."c18", "r2"."c19", "r2"."c20" FROM (SELECT DISTINCT "r3"."c13", "r3"."c14", "r3"."c15", "r3"."c16" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4" FROM "pg_catalog"."unnest"("__delta_news_item_ref_trait_eljrgrnr2l") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c13", "c14", "c15", "c16")) AS "r2"("c17", "c18", "c19", "c20") CROSS JOIN LATERAL (SELECT "r6"."document", "r6"."item_package" FROM "qti"."test_member" AS "r6" WHERE "r6"."package" = "r2"."c17" AND "r6"."path" = "r2"."c18" AND "r6"."start" = "r2"."c19" OFFSET 0) AS "r5"("c30", "c31") OFFSET 0) AS "r1"("c1", "c2", "c3", "c4", "c5", "c6") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_item_trait_b77bqdoe2m"("__selection_news_document_kl5x7jx5yr" "qti"."__delta_news_document_grfc5wfno2"[], "__selection_news_interaction_ixprmnpeds" "qti"."__delta_news_interaction_45utnirmww"[], "__selection_news_item_mode_qmx3eqvnut" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_mrif3heytg" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_4kth6ixr7v" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_item_mode_ulaairptn4" "qti"."__delta_news_item_mode_ccnoizxnwp"[], "__selection_news_typed_declaration_name_3lfs4e2c3i" "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "qti_traits"."__stored_b7lpi43anj" ("package", "path", "trait") SELECT "r1"."c66", "r1"."c67", "r1"."c68" FROM ((SELECT "r2"."c5" AS "c66", "r2"."c6"::"pg_catalog"."text" AS "c67", 0::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_qmx3eqvnut") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r3"."c5" AS "c66", "r3"."c6"::"pg_catalog"."text" AS "c67", 4::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_ulaairptn4") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r4"."c5" AS "c66", "r4"."c6"::"pg_catalog"."text" AS "c67", 3::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_4kth6ixr7v") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r5"."c5" AS "c66", "r5"."c6"::"pg_catalog"."text" AS "c67", 1::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_item_mode_mrif3heytg") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") UNION SELECT "r6"."c3" AS "c66", "r6"."c4"::"pg_catalog"."text" AS "c67", 6::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_interaction_ixprmnpeds") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r7"."c5" AS "c66", "r7"."c6"::"pg_catalog"."text" AS "c67", 2::smallint AS "c68" FROM "pg_catalog"."unnest"("__selection_news_typed_declaration_name_3lfs4e2c3i") AS "r7"("c1", "c2", "c3", "c4", "c5", "c6", "c7") UNION SELECT "r8"."c66", "r8"."c67", "r8"."c68" FROM (SELECT "r9"."c4", "r9"."c5"::"pg_catalog"."text", 5::smallint FROM "pg_catalog"."unnest"("__selection_news_document_kl5x7jx5yr") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r11"."package" FROM "qti"."__stored_ysotk5jeif" AS "r11" WHERE "r11"."package" = "r9"."c4" AND "r11"."path" = "r9"."c5" OFFSET 0) AS "r10"("c61")) OFFSET 0) AS "r8"("c66", "c67", "c68"))) AS "r1"("c66", "c67", "c68") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_item_trait_b77bqdoe2m"("qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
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
  IF "__fresh1" AND ("pg_catalog"."cardinality"("__selection_news_item_mode_qmx3eqvnut") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_ulaairptn4") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_4kth6ixr7v") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_mrif3heytg") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_ixprmnpeds") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_3lfs4e2c3i") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_kl5x7jx5yr") > 0) THEN PERFORM "qti"."__upkeep_item_trait_b77bqdoe2m"("__selection_news_document_kl5x7jx5yr", "__selection_news_interaction_ixprmnpeds", "__selection_news_item_mode_qmx3eqvnut", "__selection_news_item_mode_mrif3heytg", "__selection_news_item_mode_4kth6ixr7v", "__selection_news_item_mode_ulaairptn4", "__selection_news_typed_declaration_name_3lfs4e2c3i"); END IF;
  IF NOT "__fresh1" AND ("pg_catalog"."cardinality"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr") > 0 OR "pg_catalog"."cardinality"("__selection_news_document_kl5x7jx5yr") > 0 OR "pg_catalog"."cardinality"("__selection_news_interaction_ixprmnpeds") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_qmx3eqvnut") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_mrif3heytg") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_4kth6ixr7v") > 0 OR "pg_catalog"."cardinality"("__selection_news_item_mode_ulaairptn4") > 0 OR "pg_catalog"."cardinality"("__selection_news_typed_declaration_name_3lfs4e2c3i") > 0) THEN PERFORM "qti"."__upkeep_item_trait_pir3yvlgkk"("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks", "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr", "__selection_news_document_kl5x7jx5yr", "__selection_news_interaction_ixprmnpeds", "__selection_news_item_mode_qmx3eqvnut", "__selection_news_item_mode_mrif3heytg", "__selection_news_item_mode_4kth6ixr7v", "__selection_news_item_mode_ulaairptn4", "__selection_news_typed_declaration_name_3lfs4e2c3i"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_structured_test_part_hdlagaohtb"("__delta_news_test_structure_mzqpy7to75" "qti"."__delta_news_test_structure_mzqpy7to75"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_l4acmr55xi" ("ordinal", "package", "path", "start") SELECT "r1"."c1", "r1"."c2", "r1"."c3", "r1"."c4" FROM (SELECT "r5"."c19", "r2"."c9", "r2"."c10", "r5"."c20" FROM (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c1", "r4"."c2" FROM "pg_catalog"."unnest"("__delta_news_test_structure_mzqpy7to75") AS "r4"("c1", "c2", "c3") OFFSET 0) AS "r3"("c7", "c8")) AS "r2"("c9", "c10") CROSS JOIN LATERAL (SELECT "r6"."ordinal", "r6"."start" FROM "qti"."test_part" AS "r6" WHERE "r6"."package" = "r2"."c9" AND "r6"."path" = "r2"."c10" OFFSET 0) AS "r5"("c19", "c20") OFFSET 0) AS "r1"("c1", "c2", "c3", "c4") ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_structured_test_part_hdlagaohtb"("qti"."__delta_news_test_structure_mzqpy7to75"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__upkeep_structured_test_section_ufpio7hznk"("__delta_news_test_structure_mzqpy7to75" "qti"."__delta_news_test_structure_mzqpy7to75"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  INSERT INTO "timeback"."__stored_pafa5soyjz" ("package", "path", "start") SELECT "r1"."c23", "r1"."c24", "r1"."c25" FROM (SELECT "r2"."c9", "r2"."c10", "r5"."c16" FROM (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c1", "r4"."c2" FROM "pg_catalog"."unnest"("__delta_news_test_structure_mzqpy7to75") AS "r4"("c1", "c2", "c3") OFFSET 0) AS "r3"("c7", "c8")) AS "r2"("c9", "c10") CROSS JOIN LATERAL (SELECT "r6"."start" FROM "qti"."section" AS "r6" WHERE "r6"."package" = "r2"."c9" AND "r6"."path" = "r2"."c10" OFFSET 0) AS "r5"("c16") OFFSET 0) AS "r1"("c23", "c24", "c25") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "qti"."subsection" AS "r8" WHERE "r8"."package" = "r1"."c23" AND "r8"."path" = "r1"."c24" AND "r8"."section" = "r1"."c25" LIMIT 1) AS "r7"("c33")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__upkeep_structured_test_section_ufpio7hznk"("qti"."__delta_news_test_structure_mzqpy7to75"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "qti"."__judge_section_vkswhfkmxy"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "__delta_news_section_cvm6djjb4d" "qti"."__delta_news_section_cvm6djjb4d"[];
  "__delta_news_subsection_nj5fqzxaff" "qti"."__delta_news_subsection_nj5fqzxaff"[];
  "__delta_news_test_part_ff7t7z2bdl" "qti"."__delta_news_test_part_ff7t7z2bdl"[];
  "__delta_news_test_structure_mzqpy7to75" "qti"."__delta_news_test_structure_mzqpy7to75"[];
  "__prefix" "pg_catalog"."text";
  "__run" "pg_catalog"."uuid";
  "__fresh1" boolean;
  "__keys1_1" "pg_catalog"."bytea"[];
  "__took1_1" "pg_catalog"."bytea"[];
BEGIN
  IF 504717539044401::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "qti"."__judge_net_section_h22ol5eh5p"() AS "r1"("c1") INTO "__delta_news_section_cvm6djjb4d"; ELSE "__delta_news_section_cvm6djjb4d" := '{}'::"qti"."__delta_news_section_cvm6djjb4d"[]; END IF;
  IF 80215705433300::bigint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "qti"."__judge_net_subsection_rp3b3s2qug"() AS "r2"("c1") INTO "__delta_news_subsection_nj5fqzxaff"; ELSE "__delta_news_subsection_nj5fqzxaff" := '{}'::"qti"."__delta_news_subsection_nj5fqzxaff"[]; END IF;
  IF 419095017669525::bigint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "qti"."__judge_net_test_part_2lgn26u2wi"() AS "r3"("c1") INTO "__delta_news_test_part_ff7t7z2bdl"; ELSE "__delta_news_test_part_ff7t7z2bdl" := '{}'::"qti"."__delta_news_test_part_ff7t7z2bdl"[]; END IF;
  IF 14253334775416::bigint = ANY ("__tags") THEN SELECT "r4"."c1" FROM "qti"."__judge_net_test_structure_ry5vepklps"() AS "r4"("c1") INTO "__delta_news_test_structure_mzqpy7to75"; ELSE "__delta_news_test_structure_mzqpy7to75" := '{}'::"qti"."__delta_news_test_structure_mzqpy7to75"[]; END IF;
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "qti"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "__run" := "pg_catalog"."current_setting"("__prefix" || '_run'::"pg_catalog"."text", true)::"pg_catalog"."uuid";
  "__keys1_1" := '{}'::"pg_catalog"."bytea"[];
  SELECT COALESCE("pg_catalog"."array_agg"("r6"."c3"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_section_cvm6djjb4d") AS "r6"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_subsection_nj5fqzxaff") AS "r7"("c1", "c2", "c3", "c4", "c5") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r8"."c3"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_test_part_ff7t7z2bdl") AS "r8"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  SELECT COALESCE("pg_catalog"."array_agg"("r9"."c1"), '{}'::"pg_catalog"."bytea"[]) AS "c1" FROM "pg_catalog"."unnest"("__delta_news_test_structure_mzqpy7to75") AS "r9"("c1", "c2", "c3", "c4") INTO "__took1_1";
  "__keys1_1" := "__keys1_1" || "__took1_1";
  "__fresh1" := "pg_catalog"."pg_trigger_depth"() < 2 AND "qti"."__package_founding_fresh_ud6wf2fpfv"("__keys1_1", "__run");
  IF "__fresh1" AND "pg_catalog"."cardinality"("__delta_news_test_structure_mzqpy7to75") > 0 THEN PERFORM "qti"."__upkeep_structured_test_part_hdlagaohtb"("__delta_news_test_structure_mzqpy7to75"); END IF;
  IF NOT "__fresh1" AND ("pg_catalog"."cardinality"("__delta_news_test_part_ff7t7z2bdl") > 0 OR "pg_catalog"."cardinality"("__delta_news_test_structure_mzqpy7to75") > 0) THEN PERFORM "qti"."__upkeep_structured_test_part_qg7jiw2fh4"("__delta_news_test_part_ff7t7z2bdl", "__delta_news_test_structure_mzqpy7to75"); END IF;
  IF "__fresh1" AND "pg_catalog"."cardinality"("__delta_news_test_structure_mzqpy7to75") > 0 THEN PERFORM "qti"."__upkeep_structured_test_section_ufpio7hznk"("__delta_news_test_structure_mzqpy7to75"); END IF;
  IF NOT "__fresh1" AND ("pg_catalog"."cardinality"("__delta_news_section_cvm6djjb4d") > 0 OR "pg_catalog"."cardinality"("__delta_news_subsection_nj5fqzxaff") > 0 OR "pg_catalog"."cardinality"("__delta_news_test_structure_mzqpy7to75") > 0) THEN PERFORM "qti"."__upkeep_structured_test_section_7hf62eh3nz"("__delta_news_section_cvm6djjb4d", "__delta_news_subsection_nj5fqzxaff", "__delta_news_test_structure_mzqpy7to75"); END IF;
  PERFORM "qti"."__package_founding_judged_6klkrtfdcq"("__keys1_1", "__run");
END
$$;

REVOKE EXECUTE ON FUNCTION "qti"."__judge_section_vkswhfkmxy"(bigint[]) FROM PUBLIC;

COMMENT ON FUNCTION "qti"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation __canonical_57db38239a2b70f0: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_item_ref_trait_item_f2znyrmtkh"("qti"."__delta_news_item_ref_trait_eljrgrnr2l"[]) IS 'the rule judge''s upkeep of stored relation ItemRefTraitItem: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_item_trait_b77bqdoe2m"("qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) IS 'the rule judge''s upkeep of stored relation ItemTrait: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"(bigint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_57db38239a2b70f0 and the relations they read beside it';

COMMENT ON FUNCTION "qti"."__upkeep_structured_test_part_hdlagaohtb"("qti"."__delta_news_test_structure_mzqpy7to75"[]) IS 'the rule judge''s upkeep of stored relation StructuredTestPart: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__upkeep_structured_test_section_ufpio7hznk"("qti"."__delta_news_test_structure_mzqpy7to75"[]) IS 'the rule judge''s upkeep of stored relation StructuredTestSection: the facts of the units a transaction founded';

COMMENT ON FUNCTION "qti"."__judge_section_vkswhfkmxy"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of Section and the relations they read beside it';
