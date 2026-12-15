CREATE ROLE :"timeback_lists__scan" NOLOGIN;

GRANT :"timeback_lists__scan" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__timeback_scan_app" LOGIN NOINHERIT CONNECTION LIMIT 24;

GRANT :"timeback_lists__timeback_scan_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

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

GRANT :"timeback_lists__scan" TO :"timeback_lists__timeback_scan_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__loader";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."raw_xml_bytes" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_raw_xml" TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"(), "qti"."__row_xz2yn2yzat"("qti"."__text_elx76ai3a6"), "qti"."__row_ymfsx4kffq"("pg_catalog"."bytea"), "qti"."__row_op2fjozk55"("pg_catalog"."bytea"), "qti"."__row_flwr7f6qmd"("qti"."__text_kwnrwtclhq") TO :"timeback_lists__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__metadata";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__metadata";

GRANT SELECT ("bytes", "raw_xml_digest") ON TABLE "timeback_stored"."raw_xml_bytes" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "points") ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "package", "path") ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "at_most", "by", "capped", "when_by_at_most") ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "criterion", "rank", "top") ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "k") ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "criterion", "role") ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "digest", "package") ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "body", "combine", "digest", "form", "model") ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__metadata";

GRANT SELECT ("family", "version", "criterion", "weight") ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "raw_xml_digest") ON TABLE "timeback_stored"."version_raw_xml" TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"() TO :"timeback_lists__metadata";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__reader";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__reader";

GRANT SELECT ("bytes", "raw_xml_digest") ON TABLE "timeback_stored"."raw_xml_bytes" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "points") ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "package", "path") ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "at_most", "by", "capped", "when_by_at_most") ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "criterion", "rank", "top") ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "k") ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "criterion", "role") ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "digest", "package") ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "body", "combine", "digest", "form", "model") ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__reader";

GRANT SELECT ("family", "version", "criterion", "weight") ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "raw_xml_digest") ON TABLE "timeback_stored"."version_raw_xml" TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"() TO :"timeback_lists__reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_traits", "rubrics", "timeback_stored", "timeback", "timeback_lists", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf", "__qti_traits_o56tos3buk", "__timeback_lists_lj42zjwums", "__rubrics_pr2sjxmipv" TO :"timeback_lists__scan";

GRANT SELECT ON TABLE "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__timeback_stored_5mv5s6qngh"."body_content", "__timeback_stored_5mv5s6qngh"."body_slot", "__timeback_stored_5mv5s6qngh"."change_revision", "__qti_zik7jovgsm"."choice", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_zik7jovgsm"."content", "__timeback_stored_5mv5s6qngh"."content_json", "__timeback_stored_5mv5s6qngh"."content_raw_xml", "__timeback_zw7r6qzfuf"."current_change", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__qti_zik7jovgsm"."document_reference", "__timeback_stored_5mv5s6qngh"."document_version", "__timeback_stored_5mv5s6qngh"."feedback", "__timeback_stored_5mv5s6qngh"."feedback_question", "__timeback_stored_5mv5s6qngh"."feedback_question_withdrawn", "__timeback_stored_5mv5s6qngh"."feedback_text", "__timeback_stored_5mv5s6qngh"."feedback_withdrawn", "__qti_zik7jovgsm"."foreign_prefixed_read", "__timeback_stored_5mv5s6qngh"."gap_rename", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__timeback_stored_5mv5s6qngh"."json_slot", "__timeback_stored_5mv5s6qngh"."json_slot_media", "__qti_zik7jovgsm"."late_submission", "__timeback_zw7r6qzfuf"."live_entry", "__timeback_lists_lj42zjwums"."live_facet", "__timeback_zw7r6qzfuf"."live_feedback", "__timeback_lists_lj42zjwums"."live_owner", "__timeback_zw7r6qzfuf"."live_question_feedback", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__timeback_stored_5mv5s6qngh"."media_absent", "__timeback_stored_5mv5s6qngh"."media_address", "__timeback_stored_5mv5s6qngh"."media_content_name", "__timeback_stored_5mv5s6qngh"."media_file", "__qti_zik7jovgsm"."media_reference", "__timeback_stored_5mv5s6qngh"."media_url", "__timeback_stored_5mv5s6qngh"."metadata_facet", "__timeback_stored_5mv5s6qngh"."metadata_string", "__qti_zik7jovgsm"."min_time", "__timeback_stored_5mv5s6qngh"."module_path", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__timeback_stored_5mv5s6qngh"."put_attempt", "__timeback_stored_5mv5s6qngh"."raw_xml_bytes", "__timeback_stored_5mv5s6qngh"."reference_target", "__timeback_stored_5mv5s6qngh"."repaired_revision", "__timeback_stored_5mv5s6qngh"."response_rename", "__timeback_stored_5mv5s6qngh"."response_shape", "__timeback_stored_5mv5s6qngh"."response_value_shift", "__timeback_stored_5mv5s6qngh"."revision_floor", "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__qti_zik7jovgsm"."rubric_block_view", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__timeback_stored_5mv5s6qngh"."source_bytes", "__timeback_stored_5mv5s6qngh"."source_slot", "__timeback_stored_5mv5s6qngh"."structure_attribute", "__timeback_stored_5mv5s6qngh"."structure_item_ref", "__timeback_stored_5mv5s6qngh"."structure_nested_ref", "__timeback_stored_5mv5s6qngh"."structure_outcome", "__timeback_stored_5mv5s6qngh"."structure_part", "__timeback_stored_5mv5s6qngh"."structure_rule", "__timeback_stored_5mv5s6qngh"."structure_section", "__timeback_zw7r6qzfuf"."structured_test_part", "__timeback_zw7r6qzfuf"."structured_test_section", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__timeback_stored_5mv5s6qngh"."test_structure", "__timeback_stored_5mv5s6qngh"."test_tool", "__timeback_stored_5mv5s6qngh"."test_tools", "__timeback_stored_5mv5s6qngh"."title_bytes", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_interaction", "__timeback_stored_5mv5s6qngh"."version_item_count", "__timeback_stored_5mv5s6qngh"."version_item_type", "__timeback_stored_5mv5s6qngh"."version_json", "__timeback_stored_5mv5s6qngh"."version_listing", "__timeback_stored_5mv5s6qngh"."version_prompt", "__timeback_stored_5mv5s6qngh"."version_raw_xml", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_sent", "__timeback_stored_5mv5s6qngh"."version_test_mode" TO :"timeback_lists__scan";

GRANT SELECT ("document", "item", "item_package", "package", "path", "section", "start") ON TABLE "qti"."adaptive_pool_item" TO :"timeback_lists__scan";

GRANT SELECT ("href", "package", "path", "role", "section") ON TABLE "qti"."adaptive_ref" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "role", "section", "target") ON TABLE "qti"."adaptive_ref_target" TO :"timeback_lists__scan";

GRANT SELECT ("engine", "identifier", "package", "part", "path", "section") ON TABLE "qti"."adaptive_section" TO :"timeback_lists__scan";

GRANT SELECT ("body", "octets", "slots", "body_digest") ON TABLE "timeback_stored"."body_content" TO :"timeback_lists__scan";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "body_digest", "media_digest") ON TABLE "timeback_stored"."body_slot" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "floor", "revision", "seq", "source") ON TABLE "timeback_stored"."change_revision" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "interaction", "package", "path", "response_identifier", "start") ON TABLE "qti"."choice" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "forward", "fresh", "number", "old", "place", "renames", "response", "set", "shape") ON TABLE "timeback_stored"."choice_rename" TO :"timeback_lists__scan";

GRANT SELECT ("text", "digest", "octets") ON TABLE "qti"."content" TO :"timeback_lists__scan";

GRANT SELECT ("octets", "slots", "text", "xml_slots", "content_digest") ON TABLE "timeback_stored"."content_json" TO :"timeback_lists__scan";

GRANT SELECT ("content_digest", "place") ON TABLE "timeback_stored"."content_raw_xml" TO :"timeback_lists__scan";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") ON TABLE "timeback"."__stored_dqocumdrd6" TO :"timeback_lists__scan";

GRANT SELECT ("class_name", "element_children", "has_open_attribute", "language", "package", "path", "start") ON TABLE "qti"."custom_operator_call" TO :"timeback_lists__scan";

GRANT SELECT ("definition", "package", "path", "start") ON TABLE "qti"."custom_operator_definition" TO :"timeback_lists__scan";

GRANT SELECT ("all_members_base_value", "base_type", "cardinality", "kind", "operator", "package", "path", "rank", "start") ON TABLE "qti"."custom_operator_operand" TO :"timeback_lists__scan";

GRANT SELECT ("cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."declaration_name" TO :"timeback_lists__scan";

GRANT SELECT ("href", "mime_type", "package", "path", "start", "target") ON TABLE "qti"."digital_material" TO :"timeback_lists__scan";

GRANT SELECT ("digest", "extractor", "identifier", "package", "path", "root") ON TABLE "qti"."document" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "at", "created_at", "floor", "has_metadata", "has_owner", "has_tools", "metadata_seq", "owner_seq", "seq", "source", "standing", "tools_seq", "updated_at", "version", "prior") ON TABLE "timeback_stored"."document_change" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "identifier_folded", "name", "ordinal", "ordinal_floor") ON TABLE "timeback_stored"."document_key" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "seq", "strings", "value") ON TABLE "timeback_stored"."document_metadata" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "owner", "seq") ON TABLE "timeback_stored"."document_owner" TO :"timeback_lists__scan";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start") ON TABLE "qti"."document_reference" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "content", "number", "seq", "prior") ON TABLE "timeback_stored"."document_version" TO :"timeback_lists__scan";

GRANT SELECT ("created_at", "has_question", "identifier", "lesson_id", "ordinal", "ordinal_floor", "text_digest", "type", "updated_at", "user_id", "version") ON TABLE "timeback_stored"."feedback" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "ordinal", "question_id", "type") ON TABLE "timeback_stored"."feedback_question" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback_stored"."feedback_question_withdrawn" TO :"timeback_lists__scan";

GRANT SELECT ("text", "digest") ON TABLE "timeback_stored"."feedback_text" TO :"timeback_lists__scan";

GRANT SELECT ("at", "identifier", "ordinal") ON TABLE "timeback_stored"."feedback_withdrawn" TO :"timeback_lists__scan";

GRANT SELECT ("document", "identifier", "item_package", "member", "package", "path", "start") ON TABLE "qti"."foreign_prefixed_read" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "copy", "gap", "number", "place", "response") ON TABLE "timeback_stored"."gap_rename" TO :"timeback_lists__scan";

GRANT SELECT ("declaration_kind", "kind", "package", "path", "response_identifier", "start") ON TABLE "qti"."interaction" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_length" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_lines" TO :"timeback_lists__scan";

GRANT SELECT ("adaptive", "has_autoplay", "has_partial_credit", "has_template_processing", "package", "path", "root", "time_dependent") ON TABLE "qti"."item_mode" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "package", "path", "section", "start") ON TABLE "qti"."item_ref_section" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "start", "trait") ON TABLE "qti"."item_ref_trait" TO :"timeback_lists__scan";

GRANT SELECT ("document", "item_package", "package", "path", "start", "trait") ON TABLE "qti_traits"."__stored_ub2ta2fhfi" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "trait") ON TABLE "qti_traits"."__stored_b7lpi43anj" TO :"timeback_lists__scan";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "content_digest", "fill") ON TABLE "timeback_stored"."json_slot" TO :"timeback_lists__scan";

GRANT SELECT ("content_digest", "fill", "media_digest", "place") ON TABLE "timeback_stored"."json_slot_media" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."late_submission" TO :"timeback_lists__scan";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "identifier", "identifier_folded", "kind", "metadata_seq", "ordinal", "owner_seq", "title_folded", "title_order", "updated_at", "version") ON TABLE "timeback"."__stored_kdx3oittoi" TO :"timeback_lists__scan";

GRANT SELECT ("at", "created_at", "facet", "identifier", "kind", "ordinal", "title_folded", "title_order", "updated_at", "value", "value_digest") ON TABLE "timeback_lists"."__stored_pg4wshu53i" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "ordinal", "type") ON TABLE "timeback"."__stored_7vlqtmwgq3" TO :"timeback_lists__scan";

GRANT SELECT ("at", "created_at", "identifier", "kind", "ordinal", "owner", "owner_digest", "title_order", "updated_at") ON TABLE "timeback_lists"."__stored_yn4lqvjkqo" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback"."__stored_bbka6wu3ss" TO :"timeback_lists__scan";

GRANT SELECT ("attempts", "package", "path", "scope") ON TABLE "qti"."max_attempts" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."max_time" TO :"timeback_lists__scan";

GRANT SELECT ("media_digest", "media_type", "package", "path") ON TABLE "qti"."media" TO :"timeback_lists__scan";

GRANT SELECT ("status", "url_digest") ON TABLE "timeback_stored"."media_absent" TO :"timeback_lists__scan";

GRANT SELECT ("url", "verdict", "url_digest") ON TABLE "timeback_stored"."media_address" TO :"timeback_lists__scan";

GRANT SELECT ("content_name", "url_digest") ON TABLE "timeback_stored"."media_content_name" TO :"timeback_lists__scan";

GRANT SELECT ("extension", "media_digest") ON TABLE "timeback_stored"."media_file" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "target") ON TABLE "qti"."media_reference" TO :"timeback_lists__scan";

GRANT SELECT ("extension", "media_digest", "url_digest") ON TABLE "timeback_stored"."media_url" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "facet", "seq", "value") ON TABLE "timeback_stored"."metadata_facet" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "depth", "path", "place", "seq", "strings", "value", "value_digest") ON TABLE "timeback_stored"."metadata_string" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."min_time" TO :"timeback_lists__scan";

GRANT SELECT ("config_digest", "module", "path") ON TABLE "timeback_stored"."module_path" TO :"timeback_lists__scan";

GRANT SELECT ("declaration_kind", "package", "path", "start", "value") ON TABLE "qti"."normal_maximum" TO :"timeback_lists__scan";

GRANT SELECT ("kind", "operator", "package", "path", "rank", "text", "text_digest") ON TABLE "qti"."operand_literal" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "operator", "package", "path", "rank") ON TABLE "qti"."operand_variable" TO :"timeback_lists__scan";

GRANT SELECT ("declaration_kind", "package", "path", "scored_by", "start") ON TABLE "qti"."outcome_external_scored" TO :"timeback_lists__scan";

GRANT SELECT ("declaration_kind", "package", "path", "start") ON TABLE "qti"."outcome_hidden_from_candidate" TO :"timeback_lists__scan";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package" TO :"timeback_lists__scan";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package_manifest" TO :"timeback_lists__scan";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start", "target", "target_root") ON TABLE "qti"."packaged_reference" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "outcome") ON TABLE "timeback_stored"."put_attempt" TO :"timeback_lists__scan";

GRANT SELECT ("bytes", "raw_xml_digest") ON TABLE "timeback_stored"."raw_xml_bytes" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "name", "package", "path", "ref_kind", "scope", "start") ON TABLE "timeback_stored"."reference_target" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "seq") ON TABLE "timeback_stored"."repaired_revision" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "copy", "fresh", "number", "old", "place", "rename_kind", "renamed_responses") ON TABLE "timeback_stored"."response_rename" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "response", "shape") ON TABLE "timeback_stored"."response_shape" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "offset", "response") ON TABLE "timeback_stored"."response_value_shift" TO :"timeback_lists__scan";

GRANT SELECT ("feedback_ordinal", "floor", "ordinal", "source") ON TABLE "timeback_stored"."revision_floor" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "points") ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "package", "path") ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "scope", "sole_view", "start", "view") ON TABLE "qti"."rubric_block_view" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "at_most", "by", "capped", "when_by_at_most") ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "criterion", "rank", "top") ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "k") ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "criterion", "role") ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "digest", "package") ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "body", "combine", "digest", "form", "model") ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__scan";

GRANT SELECT ("family", "version", "criterion", "weight") ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "scope_kind", "start") ON TABLE "qti"."scope" TO :"timeback_lists__scan";

GRANT SELECT ("id", "package", "path", "start", "use", "view") ON TABLE "qti"."scorer_rubric" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "ordinal", "package", "part", "path", "scope_kind", "start") ON TABLE "qti"."section" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "section") ON TABLE "qti"."section_shuffle" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "scope", "setting", "value") ON TABLE "qti"."session_control" TO :"timeback_lists__scan";

GRANT SELECT ("bytes", "octets", "slots", "source") ON TABLE "timeback_stored"."source_bytes" TO :"timeback_lists__scan";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "media_digest", "source") ON TABLE "timeback_stored"."source_slot" TO :"timeback_lists__scan";

GRANT SELECT ("name", "package", "path", "scope_kind", "start", "value") ON TABLE "timeback_stored"."structure_attribute" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "name", "package", "part", "path", "place", "scope_kind", "section", "start") ON TABLE "timeback_stored"."structure_item_ref" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "section", "start") ON TABLE "timeback_stored"."structure_nested_ref" TO :"timeback_lists__scan";

GRANT SELECT ("json", "package", "path", "place", "prior") ON TABLE "timeback_stored"."structure_outcome" TO :"timeback_lists__scan";

GRANT SELECT ("package", "part", "path", "scope_kind", "start", "prior") ON TABLE "timeback_stored"."structure_part" TO :"timeback_lists__scan";

GRANT SELECT ("json", "owner", "owner_kind", "package", "path", "place", "rule", "prior") ON TABLE "timeback_stored"."structure_rule" TO :"timeback_lists__scan";

GRANT SELECT ("fixed", "ordinal", "package", "part", "part_start", "path", "required", "scope_kind", "start", "visible", "prior") ON TABLE "timeback_stored"."structure_section" TO :"timeback_lists__scan";

GRANT SELECT ("ordinal", "package", "path", "start") ON TABLE "timeback"."__stored_l4acmr55xi" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "start") ON TABLE "timeback"."__stored_pafa5soyjz" TO :"timeback_lists__scan";

GRANT SELECT ("package", "parent", "path", "section") ON TABLE "qti"."subsection" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "package", "path", "scope_kind", "start") ON TABLE "qti"."test_identifier" TO :"timeback_lists__scan";

GRANT SELECT ("document", "item", "item_package", "k", "kind", "name", "package", "part", "path", "root", "scope_kind", "section", "start") ON TABLE "qti"."test_member" TO :"timeback_lists__scan";

GRANT SELECT ("navigation", "ordinal", "package", "part", "parts", "path", "scope_kind", "start", "submission") ON TABLE "qti"."test_part" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "start", "title") ON TABLE "qti"."test_part_title" TO :"timeback_lists__scan";

GRANT SELECT ("package", "parts", "path", "root", "start", "test") ON TABLE "qti"."test_root" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "root") ON TABLE "timeback_stored"."test_structure" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "enabled", "place", "seq", "tool", "tools") ON TABLE "timeback_stored"."test_tool" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "seq", "tools") ON TABLE "timeback_stored"."test_tools" TO :"timeback_lists__scan";

GRANT SELECT ("bytes", "title_digest") ON TABLE "timeback_stored"."title_bytes" TO :"timeback_lists__scan";

GRANT SELECT ("base_type", "cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."typed_declaration_name" TO :"timeback_lists__scan";

GRANT SELECT ("kind", "package", "path", "start") ON TABLE "qti"."uncounting_end_attempt" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "rule") ON TABLE "qti"."undeliverable_test" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."unlimited_attempts" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "digest", "extractor", "name", "number", "package", "path", "renamed_responses", "renames", "repairs", "root_title_digest", "seq", "source", "source_identifier", "title_digest") ON TABLE "timeback_stored"."version_document" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "type") ON TABLE "timeback_stored"."version_interaction" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "items", "number") ON TABLE "timeback_stored"."version_item_count" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "item_type", "number") ON TABLE "timeback_stored"."version_item_type" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "body_digest", "content_digest", "number") ON TABLE "timeback_stored"."version_json" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "title_folded", "title_order") ON TABLE "timeback_stored"."version_listing" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "prompt_folded") ON TABLE "timeback_stored"."version_prompt" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "raw_xml_digest") ON TABLE "timeback_stored"."version_raw_xml" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "place", "repair", "repairs") ON TABLE "timeback_stored"."version_repair" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "number", "sent") ON TABLE "timeback_stored"."version_sent" TO :"timeback_lists__scan";

GRANT SELECT ("identifier", "kind", "mode", "number", "value") ON TABLE "timeback_stored"."version_test_mode" TO :"timeback_lists__scan";

GRANT SELECT ("package", "path") ON TABLE "qti"."__stored_ysotk5jeif" TO :"timeback_lists__scan";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback_lists__scan";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]), "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"timeback_lists__scan";

GRANT EXECUTE ON FUNCTION "qti"."__borrow_counts"(bigint[]) TO :"timeback_lists__scan";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__scan";

GRANT EXECUTE ON FUNCTION "qti"."__constant_623ogtd5je"(), "qti"."__constant_i5lxnnqky7"(), "qti"."__constant_r7o7uui5qg"(), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__change_source_names_6jvri2ycko"(), "qti"."__choice_set_names_vh62gyjx3v"(), "qti"."__choice_shape_names_uidhmopx56"(), "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__declaration_kind_names_yiwglzlg2d"(), "qti"."__document_root_names_jdb4rqp27x"(), "qti"."__expression_language_names_zioejx5qtj"(), "qti"."__external_scored_names_xhglxmveve"(), "qti"."__extractor_version_names_pnqcma3e4l"(), "qti"."__feedback_type_names_rejsqw4nki"(), "qti"."__interaction_kind_names_biernh5uq4"(), "qti"."__interaction_type_names_ctnet3hbfk"(), "qti"."__item_trait_kind_names_yhb2a6fqe3"(), "qti"."__list_facet_names_abnd4qs7em"(), "qti"."__media_absent_status_names_iqkfrdkdni"(), "qti"."__media_type_names_gaxb6w3oiq"(), "qti"."__media_verdict_names_4wk6rwavwu"(), "qti"."__metadata_facet_kind_names_utvf4tnpa7"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__operand_kind_names_dn47h3wmpl"(), "qti"."__put_outcome_names_xa6y6svypk"(), "qti"."__reference_attribute_names_hv7jsu36dr"(), "qti"."__reference_kind_names_yak4namoam"(), "qti"."__reference_scope_names_dzxv6v5p64"(), "qti"."__response_rename_kind_names_vx6ngga6gj"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__rubric_view_names_dyj7dabngc"(), "qti"."__scope_kind_names_bcrdohbnnq"(), "qti"."__session_setting_names_xrazri4wsi"(), "qti"."__slot_encoding_names_givemixcvl"(), "qti"."__slot_fill_names_gpl3326ywy"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__structure_attribute_name_names_o5nq2vvjsy"(), "qti"."__structure_rule_kind_names_dxzib6afnh"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__test_mode_kind_names_3sbsgkatp3"(), "qti"."__undelivered_rule_names_bany6vjikt"(), "qti"."__value_base_names_5tawyqpwn3"(), "qti"."__value_cardinality_names_3fmd3gwck2"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__change_source_live_veygudovff"(), "qti"."__choice_set_live_2ile3rojqi"(), "qti"."__choice_shape_live_yklc7ovt74"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_root_live_jlmhihohb4"(), "qti"."__expression_language_live_cgevljnuwm"(), "qti"."__external_scored_live_hkdona6cae"(), "qti"."__extractor_version_live_ibituntozj"(), "qti"."__feedback_type_live_5bk24dzjkj"(), "qti"."__interaction_kind_live_fjvhygyip3"(), "qti"."__interaction_type_live_tgalibqbie"(), "qti"."__item_trait_kind_live_37qqae5kgi"(), "qti"."__list_facet_live_7ww5pbhpp7"(), "qti"."__list_op_live_6mt4454sk3"(), "qti"."__list_text_field_live_y2y6jruhxy"(), "qti"."__list_time_field_live_aquzlmz2p6"(), "qti"."__media_absent_status_live_xpdgacq5cv"(), "qti"."__media_type_live_l5trs7as3x"(), "qti"."__media_verdict_live_5rrmnsexeg"(), "qti"."__metadata_facet_kind_live_kmmyjiludq"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__operand_kind_live_ofyxr6g3yt"(), "qti"."__put_outcome_live_3sh7bbxgqs"(), "qti"."__reference_attribute_live_fsy4vanfyf"(), "qti"."__reference_kind_live_riz4pvnlgm"(), "qti"."__reference_scope_live_no5dokh3vj"(), "qti"."__response_rename_kind_live_fxbwep3qsl"(), "qti"."__rubric_form_live_pnn3qc62xh"(), "qti"."__rubric_view_live_nekyz6to46"(), "qti"."__scope_kind_live_mil5cxoaxt"(), "qti"."__session_setting_live_plcdv3jfbv"(), "qti"."__slot_encoding_live_qlmdv7lilx"(), "qti"."__slot_fill_live_mzkm63ywor"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__structure_attribute_name_live_vlrqp2q2iz"(), "qti"."__structure_rule_kind_live_txeaj6dzoh"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__test_mode_kind_live_nch6w5mxl3"(), "qti"."__undelivered_rule_live_7mqzpctou7"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_ibheqfa3cu"(), "qti"."__version_content_live_6udry6z5l6"() TO :"timeback_lists__scan";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback_lists__timeback_scan_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__timeback_scan_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" TO :"timeback_lists__writer";

GRANT SELECT ON TABLE "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."raw_xml_bytes" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_all_any" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_applied" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_cap" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_criterion" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_k_of_n" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_role" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_use" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_version" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "rubrics"."rubric_weight" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_raw_xml" TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__combine_kind_names_csqxvbvomc"(), "qti"."__criterion_role_names_trnq3jskai"(), "qti"."__rubric_form_names_a6d5oeeilg"(), "qti"."__combine_kind_live_x2jxb76i5k"(), "qti"."__criterion_role_live_76yqwisawv"(), "qti"."__rubric_form_live_pnn3qc62xh"(), "qti"."__row_xz2yn2yzat"("qti"."__text_elx76ai3a6"), "qti"."__row_ymfsx4kffq"("pg_catalog"."bytea"), "qti"."__row_op2fjozk55"("pg_catalog"."bytea"), "qti"."__row_flwr7f6qmd"("qti"."__text_kwnrwtclhq") TO :"timeback_lists__writer";

GRANT SELECT ON TABLE "qti"."__ledger", "qti"."__ledger_head" TO :"timeback_lists__timeback_scan_app";

ALTER ROLE :"timeback_lists__timeback_scan_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"timeback_lists__timeback_scan_app" SET extra_float_digits = '1';

ALTER ROLE :"timeback_lists__timeback_scan_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"timeback_lists__timeback_scan_app" SET bytea_output = 'hex';

ALTER ROLE :"timeback_lists__timeback_scan_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_scan_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_scan_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_scan_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"timeback_lists__timeback_scan_app" SET transaction_timeout = 110001;

ALTER ROLE :"timeback_lists__timeback_scan_app" SET idle_in_transaction_session_timeout = 110000;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "rubrics", "__rubrics_pr2sjxmipv" FROM PUBLIC;

REVOKE ALL ON TABLE "timeback_stored"."raw_xml_bytes", "rubrics"."rubric_all_any", "rubrics"."rubric_applied", "rubrics"."rubric_cap", "rubrics"."rubric_criterion", "rubrics"."rubric_k_of_n", "rubrics"."rubric_role", "rubrics"."rubric_use", "rubrics"."rubric_version", "rubrics"."rubric_weight", "timeback_stored"."version_raw_xml", "__timeback_stored_5mv5s6qngh"."raw_xml_bytes", "__rubrics_pr2sjxmipv"."rubric_all_any", "__rubrics_pr2sjxmipv"."rubric_applied", "__rubrics_pr2sjxmipv"."rubric_cap", "__rubrics_pr2sjxmipv"."rubric_criterion", "__rubrics_pr2sjxmipv"."rubric_k_of_n", "__rubrics_pr2sjxmipv"."rubric_role", "__rubrics_pr2sjxmipv"."rubric_use", "__rubrics_pr2sjxmipv"."rubric_version", "__rubrics_pr2sjxmipv"."rubric_weight", "__timeback_stored_5mv5s6qngh"."version_raw_xml" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__param_match_all_clause_zxamc7xvvr", "qti"."__param_match_any_clause_zgvw667aqn", "qti"."__param_meta_drive_clause_thqgtbm4hh", "qti"."__param_meta_drive_path_lqbljqu7uj", "qti"."__param_meta_match_all_clause_mj7xto32id", "qti"."__param_meta_match_all_path_i2kxscumq2", "qti"."__param_meta_match_any_clause_zhws63lv3p", "qti"."__param_meta_match_any_path_dv4xw5g7zu", "qti"."__param_meta_path_6vg3t6b3dj", "qti"."__param_meta_value_xt5eflynm6", "qti"."__param_raw_xml_all_clause_qwip3q7euc", "qti"."__param_raw_xml_any_clause_l2bylhhgcg", "qti"."__param_title_mzbck3hvzp", "qti"."__text_elx76ai3a6", "qti"."__text_it4ljxdoa4", "qti"."__text_kwnrwtclhq", "rubrics"."combine_kind", "rubrics"."criterion_role", "rubrics"."rubric_form" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "rubrics" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "rubrics" REVOKE ALL ON SEQUENCES FROM PUBLIC;

DROP FUNCTION "qti"."__upkeep_structured_test_section_6lniv4trci"("qti"."__delta_news_section_cvm6djjb4d"[], "qti"."__delta_news_subsection_nj5fqzxaff"[], "qti"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti"."__upkeep_structured_test_part_2v7andysvm"("qti"."__delta_news_test_part_ff7t7z2bdl"[], "qti"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti"."__upkeep_item_trait_xoz2l4gy5k"("qti"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "qti"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "qti"."__delta_news_document_grfc5wfno2"[], "qti"."__delta_news_interaction_45utnirmww"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_item_mode_ccnoizxnwp"[], "qti"."__delta_news_typed_declaration_name_onpuo25nis"[]) RESTRICT;

DROP DOMAIN "qti"."__param_value_62vtoenbmj";

DROP DOMAIN "qti"."__param_path_4s4jbldsvw";

COMMENT ON SCHEMA "__rubrics_pr2sjxmipv" IS 'whole views of schema rubrics';
