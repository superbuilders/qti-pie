CREATE SCHEMA "__rubrics_pr2sjxmipv";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_all_any" ("family", "version", "points") AS
SELECT "RUBRIC_ALL_ANY"."family", "RUBRIC_ALL_ANY"."version", "RUBRIC_ALL_ANY"."points"
FROM "rubrics"."rubric_all_any" AS "RUBRIC_ALL_ANY";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_applied" ("family", "version", "package", "path") AS
SELECT "RUBRIC_APPLIED"."family", "RUBRIC_APPLIED"."version", "RUBRIC_APPLIED"."package", "RUBRIC_APPLIED"."path"
FROM "rubrics"."rubric_applied" AS "RUBRIC_APPLIED";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_cap" ("family", "version", "at_most", "by", "capped", "when_by_at_most") AS
SELECT "RUBRIC_CAP"."family", "RUBRIC_CAP"."version", "RUBRIC_CAP"."at_most", "RUBRIC_CAP"."by", "RUBRIC_CAP"."capped", "RUBRIC_CAP"."when_by_at_most"
FROM "rubrics"."rubric_cap" AS "RUBRIC_CAP";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_criterion" ("family", "version", "criterion", "rank", "top") AS
SELECT "RUBRIC_CRITERION"."family", "RUBRIC_CRITERION"."version", "RUBRIC_CRITERION"."criterion", "RUBRIC_CRITERION"."rank", "RUBRIC_CRITERION"."top"
FROM "rubrics"."rubric_criterion" AS "RUBRIC_CRITERION";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_k_of_n" ("family", "version", "k") AS
SELECT "RUBRIC_K_OF_N"."family", "RUBRIC_K_OF_N"."version", "RUBRIC_K_OF_N"."k"
FROM "rubrics"."rubric_k_of_n" AS "RUBRIC_K_OF_N";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_role" ("family", "version", "criterion", "role", "role_name") AS
SELECT "RUBRIC_ROLE"."family", "RUBRIC_ROLE"."version", "RUBRIC_ROLE"."criterion", "RUBRIC_ROLE"."role", ("qti"."__criterion_role_names_trnq3jskai"())["RUBRIC_ROLE"."role" + 1]::"pg_catalog"."text"
FROM "rubrics"."rubric_role" AS "RUBRIC_ROLE";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_use" ("family", "version", "digest", "package") AS
SELECT "RUBRIC_USE"."family", "RUBRIC_USE"."version", "RUBRIC_USE"."digest", "RUBRIC_USE"."package"
FROM "rubrics"."rubric_use" AS "RUBRIC_USE";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_version" ("family", "version", "body", "combine", "combine_name", "digest", "form", "form_name", "model") AS
SELECT "RUBRIC_VERSION"."family", "RUBRIC_VERSION"."version", "RUBRIC_VERSION"."body", "RUBRIC_VERSION"."combine", ("qti"."__combine_kind_names_csqxvbvomc"())["RUBRIC_VERSION"."combine" + 1]::"pg_catalog"."text", "RUBRIC_VERSION"."digest", "RUBRIC_VERSION"."form", ("qti"."__rubric_form_names_a6d5oeeilg"())["RUBRIC_VERSION"."form" + 1]::"pg_catalog"."text", "RUBRIC_VERSION"."model"
FROM "rubrics"."rubric_version" AS "RUBRIC_VERSION";

CREATE VIEW "__rubrics_pr2sjxmipv"."rubric_weight" ("family", "version", "criterion", "weight") AS
SELECT "RUBRIC_WEIGHT"."family", "RUBRIC_WEIGHT"."version", "RUBRIC_WEIGHT"."criterion", "RUBRIC_WEIGHT"."weight"
FROM "rubrics"."rubric_weight" AS "RUBRIC_WEIGHT";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__loader";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"(), "qti"."__row_xz2yn2yzat"("qti"."__text_elx76ai3a6"), "qti"."__row_op2fjozk55"("pg_catalog"."bytea"), "qti"."__row_flwr7f6qmd"("qti"."__text_kwnrwtclhq") TO :"timeback_lists__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__metadata";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "points") ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "package", "path") ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "at_most", "by", "capped", "when_by_at_most") ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "criterion", "rank", "top") ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "k") ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "criterion", "role") ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "digest", "package") ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "body", "combine", "digest", "form", "model") ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "criterion", "weight") ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"() TO :"timeback_lists__metadata";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__reader";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "points") ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "package", "path") ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "at_most", "by", "capped", "when_by_at_most") ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "criterion", "rank", "top") ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "k") ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "criterion", "role") ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "digest", "package") ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "body", "combine", "digest", "form", "model") ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "criterion", "weight") ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"() TO :"timeback_lists__reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__writer";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"(), "qti"."__row_xz2yn2yzat"("qti"."__text_elx76ai3a6"), "qti"."__row_op2fjozk55"("pg_catalog"."bytea"), "qti"."__row_flwr7f6qmd"("qti"."__text_kwnrwtclhq") TO :"timeback_lists__writer";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" FROM PUBLIC;

REVOKE ALL ON TABLE "rubrics"."rubric_all_any", "rubrics"."rubric_applied", "rubrics"."rubric_cap", "rubrics"."rubric_criterion", "rubrics"."rubric_k_of_n", "rubrics"."rubric_role", "rubrics"."rubric_use", "rubrics"."rubric_version", "rubrics"."rubric_weight", "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__text_elx76ai3a6", "qti"."__text_kwnrwtclhq", "rubrics"."combine_kind", "rubrics"."criterion_role", "rubrics"."rubric_form" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "rubrics" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "rubrics" REVOKE ALL ON SEQUENCES FROM PUBLIC;

DROP FUNCTION "qti"."__upkeep_structured_test_section_6lniv4trci"("qti"."__delta_news_section_cvm6djjb4d"[], "qti"."__delta_news_subsection_nj5fqzxaff"[], "qti"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti"."__upkeep_structured_test_part_2v7andysvm"("qti"."__delta_news_test_part_ff7t7z2bdl"[], "qti"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti"."__upkeep_item_trait_xoz2l4gy5k"("qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RESTRICT;

COMMENT ON SCHEMA "__rubrics_pr2sjxmipv" IS 'whole views of schema rubrics';
