CREATE ROLE :"timeback_lists__loader" NOLOGIN;

GRANT :"timeback_lists__loader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__metadata" NOLOGIN;

GRANT :"timeback_lists__metadata" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__reader" NOLOGIN;

GRANT :"timeback_lists__reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__timeback_loader_app" LOGIN NOINHERIT CONNECTION LIMIT 16;

GRANT :"timeback_lists__timeback_loader_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__timeback_metadata_app" LOGIN NOINHERIT CONNECTION LIMIT 24;

GRANT :"timeback_lists__timeback_metadata_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__timeback_reader_app" LOGIN NOINHERIT CONNECTION LIMIT 48;

GRANT :"timeback_lists__timeback_reader_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__timeback_writer_app" LOGIN NOINHERIT CONNECTION LIMIT 24;

GRANT :"timeback_lists__timeback_writer_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback_lists__writer" NOLOGIN;

GRANT :"timeback_lists__writer" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE SCHEMA "__qti_zik7jovgsm";

CREATE SCHEMA "__qti_traits_o56tos3buk";

CREATE SCHEMA "__timeback_zw7r6qzfuf";

CREATE SCHEMA "__timeback_lists_lj42zjwums";

CREATE SCHEMA "__timeback_stored_5mv5s6qngh";

CREATE VIEW "__qti_zik7jovgsm"."adaptive_pool_item" ("document", "item", "item_package", "package", "path", "section", "start") AS
SELECT "ADAPTIVE_POOL_ITEM"."document", "ADAPTIVE_POOL_ITEM"."item", "ADAPTIVE_POOL_ITEM"."item_package", "ADAPTIVE_POOL_ITEM"."package", "ADAPTIVE_POOL_ITEM"."path", "ADAPTIVE_POOL_ITEM"."section", "ADAPTIVE_POOL_ITEM"."start"
FROM "qti"."adaptive_pool_item" AS "ADAPTIVE_POOL_ITEM";

CREATE VIEW "__qti_zik7jovgsm"."adaptive_ref" ("href", "package", "path", "role", "role_name", "section") AS
SELECT "ADAPTIVE_REF"."href", "ADAPTIVE_REF"."package", "ADAPTIVE_REF"."path", "ADAPTIVE_REF"."role", ("qti"."__adaptive_ref_role_names_pu7hhcukfx"())["ADAPTIVE_REF"."role" + 1]::"pg_catalog"."text", "ADAPTIVE_REF"."section"
FROM "qti"."adaptive_ref" AS "ADAPTIVE_REF";

CREATE VIEW "__qti_zik7jovgsm"."adaptive_ref_target" ("package", "path", "role", "role_name", "section", "target") AS
SELECT "ADAPTIVE_REF_TARGET"."package", "ADAPTIVE_REF_TARGET"."path", "ADAPTIVE_REF_TARGET"."role", ("qti"."__adaptive_ref_role_names_pu7hhcukfx"())["ADAPTIVE_REF_TARGET"."role" + 1]::"pg_catalog"."text", "ADAPTIVE_REF_TARGET"."section", "ADAPTIVE_REF_TARGET"."target"
FROM "qti"."adaptive_ref_target" AS "ADAPTIVE_REF_TARGET";

CREATE VIEW "__qti_zik7jovgsm"."adaptive_section" ("engine", "identifier", "package", "part", "path", "section") AS
SELECT "ADAPTIVE_SECTION"."engine", "ADAPTIVE_SECTION"."identifier", "ADAPTIVE_SECTION"."package", "ADAPTIVE_SECTION"."part", "ADAPTIVE_SECTION"."path", "ADAPTIVE_SECTION"."section"
FROM "qti"."adaptive_section" AS "ADAPTIVE_SECTION";

CREATE VIEW "__qti_zik7jovgsm"."choice" ("identifier", "interaction", "package", "path", "response_identifier", "start") AS
SELECT "CHOICE"."identifier", "CHOICE"."interaction", "CHOICE"."package", "CHOICE"."path", "CHOICE"."response_identifier", "CHOICE"."start"
FROM "qti"."choice" AS "CHOICE";

CREATE VIEW "__qti_zik7jovgsm"."content" ("text", "digest", "octets") AS
SELECT "CONTENT"."text", "CONTENT"."digest", "CONTENT"."octets"
FROM "qti"."content" AS "CONTENT";

CREATE VIEW "__qti_zik7jovgsm"."custom_operator_call" ("class_name", "element_children", "has_open_attribute", "language", "language_name", "package", "path", "start") AS
SELECT "CUSTOM_OPERATOR_CALL"."class_name", "CUSTOM_OPERATOR_CALL"."element_children", "CUSTOM_OPERATOR_CALL"."has_open_attribute", "CUSTOM_OPERATOR_CALL"."language", ("qti"."__expression_language_names_zioejx5qtj"())["CUSTOM_OPERATOR_CALL"."language" + 1]::"pg_catalog"."text", "CUSTOM_OPERATOR_CALL"."package", "CUSTOM_OPERATOR_CALL"."path", "CUSTOM_OPERATOR_CALL"."start"
FROM "qti"."custom_operator_call" AS "CUSTOM_OPERATOR_CALL";

CREATE VIEW "__qti_zik7jovgsm"."custom_operator_definition" ("definition", "package", "path", "start") AS
SELECT "CUSTOM_OPERATOR_DEFINITION"."definition", "CUSTOM_OPERATOR_DEFINITION"."package", "CUSTOM_OPERATOR_DEFINITION"."path", "CUSTOM_OPERATOR_DEFINITION"."start"
FROM "qti"."custom_operator_definition" AS "CUSTOM_OPERATOR_DEFINITION";

CREATE VIEW "__qti_zik7jovgsm"."custom_operator_operand" ("all_members_base_value", "base_type", "base_type_name", "cardinality", "cardinality_name", "kind", "kind_name", "operator", "package", "path", "rank", "start") AS
SELECT "CUSTOM_OPERATOR_OPERAND"."all_members_base_value", "CUSTOM_OPERATOR_OPERAND"."base_type", ("qti"."__value_base_names_5tawyqpwn3"())["CUSTOM_OPERATOR_OPERAND"."base_type" + 1]::"pg_catalog"."text", "CUSTOM_OPERATOR_OPERAND"."cardinality", ("qti"."__value_cardinality_names_3fmd3gwck2"())["CUSTOM_OPERATOR_OPERAND"."cardinality" + 1]::"pg_catalog"."text", "CUSTOM_OPERATOR_OPERAND"."kind", ("qti"."__operand_kind_names_dn47h3wmpl"())["CUSTOM_OPERATOR_OPERAND"."kind" + 1]::"pg_catalog"."text", "CUSTOM_OPERATOR_OPERAND"."operator", "CUSTOM_OPERATOR_OPERAND"."package", "CUSTOM_OPERATOR_OPERAND"."path", "CUSTOM_OPERATOR_OPERAND"."rank", "CUSTOM_OPERATOR_OPERAND"."start"
FROM "qti"."custom_operator_operand" AS "CUSTOM_OPERATOR_OPERAND";

CREATE VIEW "__qti_zik7jovgsm"."declaration_name" ("cardinality", "cardinality_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "DECLARATION_NAME"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["DECLARATION_NAME"."cardinality" + 1]::"pg_catalog"."text", "DECLARATION_NAME"."declaration_kind", ("qti"."__declaration_kind_names_yiwglzlg2d"())["DECLARATION_NAME"."declaration_kind" + 1]::"pg_catalog"."text", "DECLARATION_NAME"."identifier", "DECLARATION_NAME"."package", "DECLARATION_NAME"."path", "DECLARATION_NAME"."start"
FROM "qti"."declaration_name" AS "DECLARATION_NAME";

CREATE VIEW "__qti_zik7jovgsm"."digital_material" ("href", "mime_type", "package", "path", "start", "target") AS
SELECT "DIGITAL_MATERIAL"."href", "DIGITAL_MATERIAL"."mime_type", "DIGITAL_MATERIAL"."package", "DIGITAL_MATERIAL"."path", "DIGITAL_MATERIAL"."start", "DIGITAL_MATERIAL"."target"
FROM "qti"."digital_material" AS "DIGITAL_MATERIAL";

CREATE VIEW "__qti_zik7jovgsm"."document" ("digest", "extractor", "extractor_name", "identifier", "package", "path", "root", "root_name") AS
SELECT "DOCUMENT"."digest", "DOCUMENT"."extractor", ("qti"."__extractor_version_names_pnqcma3e4l"())["DOCUMENT"."extractor" + 1]::"pg_catalog"."text", "DOCUMENT"."identifier", "DOCUMENT"."package", "DOCUMENT"."path", "DOCUMENT"."root", ("qti"."__document_root_names_jdb4rqp27x"())["DOCUMENT"."root" + 1]::"pg_catalog"."text"
FROM "qti"."document" AS "DOCUMENT";

CREATE VIEW "__qti_zik7jovgsm"."document_reference" ("kind", "kind_name", "name", "name_name", "package", "path", "scope", "scope_name", "start") AS
SELECT "DOCUMENT_REFERENCE"."kind", ("qti"."__reference_kind_names_yak4namoam"())["DOCUMENT_REFERENCE"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_REFERENCE"."name", ("qti"."__reference_attribute_names_hv7jsu36dr"())["DOCUMENT_REFERENCE"."name" + 1]::"pg_catalog"."text", "DOCUMENT_REFERENCE"."package", "DOCUMENT_REFERENCE"."path", "DOCUMENT_REFERENCE"."scope", ("qti"."__reference_scope_names_dzxv6v5p64"())["DOCUMENT_REFERENCE"."scope" + 1]::"pg_catalog"."text", "DOCUMENT_REFERENCE"."start"
FROM "qti"."document_reference" AS "DOCUMENT_REFERENCE";

CREATE VIEW "__qti_zik7jovgsm"."foreign_prefixed_read" ("document", "identifier", "item_package", "member", "package", "path", "start") AS
SELECT "FOREIGN_PREFIXED_READ"."document", "FOREIGN_PREFIXED_READ"."identifier", "FOREIGN_PREFIXED_READ"."item_package", "FOREIGN_PREFIXED_READ"."member", "FOREIGN_PREFIXED_READ"."package", "FOREIGN_PREFIXED_READ"."path", "FOREIGN_PREFIXED_READ"."start"
FROM "qti"."foreign_prefixed_read" AS "FOREIGN_PREFIXED_READ";

CREATE VIEW "__qti_zik7jovgsm"."interaction" ("declaration_kind", "declaration_kind_name", "kind", "kind_name", "package", "path", "response_identifier", "start") AS
SELECT "INTERACTION"."declaration_kind", ("qti"."__declaration_kind_names_yiwglzlg2d"())["INTERACTION"."declaration_kind" + 1]::"pg_catalog"."text", "INTERACTION"."kind", ("qti"."__interaction_kind_names_biernh5uq4"())["INTERACTION"."kind" + 1]::"pg_catalog"."text", "INTERACTION"."package", "INTERACTION"."path", "INTERACTION"."response_identifier", "INTERACTION"."start"
FROM "qti"."interaction" AS "INTERACTION";

CREATE VIEW "__qti_zik7jovgsm"."interaction_expected_length" ("package", "path", "start", "value") AS
SELECT "INTERACTION_EXPECTED_LENGTH"."package", "INTERACTION_EXPECTED_LENGTH"."path", "INTERACTION_EXPECTED_LENGTH"."start", "INTERACTION_EXPECTED_LENGTH"."value"
FROM "qti"."interaction_expected_length" AS "INTERACTION_EXPECTED_LENGTH";

CREATE VIEW "__qti_zik7jovgsm"."interaction_expected_lines" ("package", "path", "start", "value") AS
SELECT "INTERACTION_EXPECTED_LINES"."package", "INTERACTION_EXPECTED_LINES"."path", "INTERACTION_EXPECTED_LINES"."start", "INTERACTION_EXPECTED_LINES"."value"
FROM "qti"."interaction_expected_lines" AS "INTERACTION_EXPECTED_LINES";

CREATE VIEW "__qti_zik7jovgsm"."item_mode" ("adaptive", "has_autoplay", "has_partial_credit", "has_template_processing", "package", "path", "root", "root_name", "time_dependent") AS
SELECT "ITEM_MODE"."adaptive", "ITEM_MODE"."has_autoplay", "ITEM_MODE"."has_partial_credit", "ITEM_MODE"."has_template_processing", "ITEM_MODE"."package", "ITEM_MODE"."path", "ITEM_MODE"."root", ("qti"."__document_root_names_jdb4rqp27x"())["ITEM_MODE"."root" + 1]::"pg_catalog"."text", "ITEM_MODE"."time_dependent"
FROM "qti"."item_mode" AS "ITEM_MODE";

CREATE VIEW "__qti_zik7jovgsm"."item_ref_section" ("identifier", "package", "path", "section", "start") AS
SELECT "ITEM_REF_SECTION"."identifier", "ITEM_REF_SECTION"."package", "ITEM_REF_SECTION"."path", "ITEM_REF_SECTION"."section", "ITEM_REF_SECTION"."start"
FROM "qti"."item_ref_section" AS "ITEM_REF_SECTION";

CREATE VIEW "__qti_zik7jovgsm"."item_ref_trait" ("package", "path", "start", "trait", "trait_name") AS
SELECT "ITEM_REF_TRAIT"."package", "ITEM_REF_TRAIT"."path", "ITEM_REF_TRAIT"."start", "ITEM_REF_TRAIT"."trait", ("qti"."__item_trait_kind_names_yhb2a6fqe3"())["ITEM_REF_TRAIT"."trait" + 1]::"pg_catalog"."text"
FROM "qti"."item_ref_trait" AS "ITEM_REF_TRAIT";

CREATE VIEW "__qti_zik7jovgsm"."late_submission" ("package", "path", "scope") AS
SELECT "LATE_SUBMISSION"."package", "LATE_SUBMISSION"."path", "LATE_SUBMISSION"."scope"
FROM "qti"."late_submission" AS "LATE_SUBMISSION";

CREATE VIEW "__qti_zik7jovgsm"."max_attempts" ("attempts", "package", "path", "scope") AS
SELECT "MAX_ATTEMPTS"."attempts", "MAX_ATTEMPTS"."package", "MAX_ATTEMPTS"."path", "MAX_ATTEMPTS"."scope"
FROM "qti"."max_attempts" AS "MAX_ATTEMPTS";

CREATE VIEW "__qti_zik7jovgsm"."max_time" ("package", "path", "scope", "seconds") AS
SELECT "MAX_TIME"."package", "MAX_TIME"."path", "MAX_TIME"."scope", "MAX_TIME"."seconds"
FROM "qti"."max_time" AS "MAX_TIME";

CREATE VIEW "__qti_zik7jovgsm"."media" ("media_digest", "media_type", "media_type_name", "package", "path") AS
SELECT "MEDIA"."media_digest", "MEDIA"."media_type", ("qti"."__media_type_names_gaxb6w3oiq"())["MEDIA"."media_type" + 1]::"pg_catalog"."text", "MEDIA"."package", "MEDIA"."path"
FROM "qti"."media" AS "MEDIA";

CREATE VIEW "__qti_zik7jovgsm"."media_reference" ("package", "path", "target") AS
SELECT "MEDIA_REFERENCE"."package", "MEDIA_REFERENCE"."path", "MEDIA_REFERENCE"."target"
FROM "qti"."media_reference" AS "MEDIA_REFERENCE";

CREATE VIEW "__qti_zik7jovgsm"."min_time" ("package", "path", "scope", "seconds") AS
SELECT "MIN_TIME"."package", "MIN_TIME"."path", "MIN_TIME"."scope", "MIN_TIME"."seconds"
FROM "qti"."min_time" AS "MIN_TIME";

CREATE VIEW "__qti_zik7jovgsm"."normal_maximum" ("declaration_kind", "declaration_kind_name", "package", "path", "start", "value") AS
SELECT "NORMAL_MAXIMUM"."declaration_kind", ("qti"."__declaration_kind_names_yiwglzlg2d"())["NORMAL_MAXIMUM"."declaration_kind" + 1]::"pg_catalog"."text", "NORMAL_MAXIMUM"."package", "NORMAL_MAXIMUM"."path", "NORMAL_MAXIMUM"."start", "NORMAL_MAXIMUM"."value"
FROM "qti"."normal_maximum" AS "NORMAL_MAXIMUM";

CREATE VIEW "__qti_zik7jovgsm"."operand_literal" ("kind", "kind_name", "operator", "package", "path", "rank", "text", "text_digest") AS
SELECT "OPERAND_LITERAL"."kind", ("qti"."__operand_kind_names_dn47h3wmpl"())["OPERAND_LITERAL"."kind" + 1]::"pg_catalog"."text", "OPERAND_LITERAL"."operator", "OPERAND_LITERAL"."package", "OPERAND_LITERAL"."path", "OPERAND_LITERAL"."rank", "OPERAND_LITERAL"."text", "OPERAND_LITERAL"."text_digest"
FROM "qti"."operand_literal" AS "OPERAND_LITERAL";

CREATE VIEW "__qti_zik7jovgsm"."operand_variable" ("identifier", "kind", "kind_name", "operator", "package", "path", "rank") AS
SELECT "OPERAND_VARIABLE"."identifier", "OPERAND_VARIABLE"."kind", ("qti"."__operand_kind_names_dn47h3wmpl"())["OPERAND_VARIABLE"."kind" + 1]::"pg_catalog"."text", "OPERAND_VARIABLE"."operator", "OPERAND_VARIABLE"."package", "OPERAND_VARIABLE"."path", "OPERAND_VARIABLE"."rank"
FROM "qti"."operand_variable" AS "OPERAND_VARIABLE";

CREATE VIEW "__qti_zik7jovgsm"."outcome_external_scored" ("declaration_kind", "declaration_kind_name", "package", "path", "scored_by", "scored_by_name", "start") AS
SELECT "OUTCOME_EXTERNAL_SCORED"."declaration_kind", ("qti"."__declaration_kind_names_yiwglzlg2d"())["OUTCOME_EXTERNAL_SCORED"."declaration_kind" + 1]::"pg_catalog"."text", "OUTCOME_EXTERNAL_SCORED"."package", "OUTCOME_EXTERNAL_SCORED"."path", "OUTCOME_EXTERNAL_SCORED"."scored_by", ("qti"."__external_scored_names_xhglxmveve"())["OUTCOME_EXTERNAL_SCORED"."scored_by" + 1]::"pg_catalog"."text", "OUTCOME_EXTERNAL_SCORED"."start"
FROM "qti"."outcome_external_scored" AS "OUTCOME_EXTERNAL_SCORED";

CREATE VIEW "__qti_zik7jovgsm"."outcome_hidden_from_candidate" ("declaration_kind", "declaration_kind_name", "package", "path", "start") AS
SELECT "OUTCOME_HIDDEN_FROM_CANDIDATE"."declaration_kind", ("qti"."__declaration_kind_names_yiwglzlg2d"())["OUTCOME_HIDDEN_FROM_CANDIDATE"."declaration_kind" + 1]::"pg_catalog"."text", "OUTCOME_HIDDEN_FROM_CANDIDATE"."package", "OUTCOME_HIDDEN_FROM_CANDIDATE"."path", "OUTCOME_HIDDEN_FROM_CANDIDATE"."start"
FROM "qti"."outcome_hidden_from_candidate" AS "OUTCOME_HIDDEN_FROM_CANDIDATE";

CREATE VIEW "__qti_zik7jovgsm"."package" ("digest", "package") AS
SELECT "PACKAGE"."digest", "PACKAGE"."package"
FROM "qti"."package" AS "PACKAGE";

CREATE VIEW "__qti_zik7jovgsm"."package_manifest" ("digest", "package") AS
SELECT "PACKAGE_MANIFEST"."digest", "PACKAGE_MANIFEST"."package"
FROM "qti"."package_manifest" AS "PACKAGE_MANIFEST";

CREATE VIEW "__qti_zik7jovgsm"."packaged_reference" ("kind", "kind_name", "name", "name_name", "package", "path", "scope", "scope_name", "start", "target", "target_root", "target_root_name") AS
SELECT "PACKAGED_REFERENCE"."kind", ("qti"."__reference_kind_names_yak4namoam"())["PACKAGED_REFERENCE"."kind" + 1]::"pg_catalog"."text", "PACKAGED_REFERENCE"."name", ("qti"."__reference_attribute_names_hv7jsu36dr"())["PACKAGED_REFERENCE"."name" + 1]::"pg_catalog"."text", "PACKAGED_REFERENCE"."package", "PACKAGED_REFERENCE"."path", "PACKAGED_REFERENCE"."scope", ("qti"."__reference_scope_names_dzxv6v5p64"())["PACKAGED_REFERENCE"."scope" + 1]::"pg_catalog"."text", "PACKAGED_REFERENCE"."start", "PACKAGED_REFERENCE"."target", "PACKAGED_REFERENCE"."target_root", ("qti"."__document_root_names_jdb4rqp27x"())["PACKAGED_REFERENCE"."target_root" + 1]::"pg_catalog"."text"
FROM "qti"."packaged_reference" AS "PACKAGED_REFERENCE";

CREATE VIEW "__qti_zik7jovgsm"."rubric_block_view" ("package", "path", "scope", "sole_view", "start", "view", "view_name") AS
SELECT "RUBRIC_BLOCK_VIEW"."package", "RUBRIC_BLOCK_VIEW"."path", "RUBRIC_BLOCK_VIEW"."scope", "RUBRIC_BLOCK_VIEW"."sole_view", "RUBRIC_BLOCK_VIEW"."start", "RUBRIC_BLOCK_VIEW"."view", ("qti"."__rubric_view_names_dyj7dabngc"())["RUBRIC_BLOCK_VIEW"."view" + 1]::"pg_catalog"."text"
FROM "qti"."rubric_block_view" AS "RUBRIC_BLOCK_VIEW";

CREATE VIEW "__qti_zik7jovgsm"."scope" ("package", "path", "scope_kind", "scope_kind_name", "start") AS
SELECT "SCOPE"."package", "SCOPE"."path", "SCOPE"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["SCOPE"."scope_kind" + 1]::"pg_catalog"."text", "SCOPE"."start"
FROM "qti"."scope" AS "SCOPE";

CREATE VIEW "__qti_zik7jovgsm"."scorer_rubric" ("id", "package", "path", "start", "use", "view", "view_name") AS
SELECT "SCORER_RUBRIC"."id", "SCORER_RUBRIC"."package", "SCORER_RUBRIC"."path", "SCORER_RUBRIC"."start", "SCORER_RUBRIC"."use", "SCORER_RUBRIC"."view", ("qti"."__rubric_view_names_dyj7dabngc"())["SCORER_RUBRIC"."view" + 1]::"pg_catalog"."text"
FROM "qti"."scorer_rubric" AS "SCORER_RUBRIC";

CREATE VIEW "__qti_zik7jovgsm"."section" ("identifier", "ordinal", "package", "part", "path", "scope_kind", "scope_kind_name", "start") AS
SELECT "SECTION"."identifier", "SECTION"."ordinal", "SECTION"."package", "SECTION"."part", "SECTION"."path", "SECTION"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["SECTION"."scope_kind" + 1]::"pg_catalog"."text", "SECTION"."start"
FROM "qti"."section" AS "SECTION";

CREATE VIEW "__qti_zik7jovgsm"."section_shuffle" ("package", "path", "section") AS
SELECT "SECTION_SHUFFLE"."package", "SECTION_SHUFFLE"."path", "SECTION_SHUFFLE"."section"
FROM "qti"."section_shuffle" AS "SECTION_SHUFFLE";

CREATE VIEW "__qti_zik7jovgsm"."session_control" ("package", "path", "scope", "setting", "setting_name", "value") AS
SELECT "SESSION_CONTROL"."package", "SESSION_CONTROL"."path", "SESSION_CONTROL"."scope", "SESSION_CONTROL"."setting", ("qti"."__session_setting_names_xrazri4wsi"())["SESSION_CONTROL"."setting" + 1]::"pg_catalog"."text", "SESSION_CONTROL"."value"
FROM "qti"."session_control" AS "SESSION_CONTROL";

CREATE VIEW "__qti_zik7jovgsm"."subsection" ("package", "parent", "path", "section") AS
SELECT "SUBSECTION"."package", "SUBSECTION"."parent", "SUBSECTION"."path", "SUBSECTION"."section"
FROM "qti"."subsection" AS "SUBSECTION";

CREATE VIEW "__qti_zik7jovgsm"."test_identifier" ("identifier", "package", "path", "scope_kind", "scope_kind_name", "start") AS
SELECT "TEST_IDENTIFIER"."identifier", "TEST_IDENTIFIER"."package", "TEST_IDENTIFIER"."path", "TEST_IDENTIFIER"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["TEST_IDENTIFIER"."scope_kind" + 1]::"pg_catalog"."text", "TEST_IDENTIFIER"."start"
FROM "qti"."test_identifier" AS "TEST_IDENTIFIER";

CREATE VIEW "__qti_zik7jovgsm"."test_member" ("document", "item", "item_package", "k", "kind", "kind_name", "name", "name_name", "package", "part", "path", "root", "root_name", "scope_kind", "scope_kind_name", "section", "start") AS
SELECT "TEST_MEMBER"."document", "TEST_MEMBER"."item", "TEST_MEMBER"."item_package", "TEST_MEMBER"."k", "TEST_MEMBER"."kind", ("qti"."__reference_kind_names_yak4namoam"())["TEST_MEMBER"."kind" + 1]::"pg_catalog"."text", "TEST_MEMBER"."name", ("qti"."__reference_attribute_names_hv7jsu36dr"())["TEST_MEMBER"."name" + 1]::"pg_catalog"."text", "TEST_MEMBER"."package", "TEST_MEMBER"."part", "TEST_MEMBER"."path", "TEST_MEMBER"."root", ("qti"."__document_root_names_jdb4rqp27x"())["TEST_MEMBER"."root" + 1]::"pg_catalog"."text", "TEST_MEMBER"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["TEST_MEMBER"."scope_kind" + 1]::"pg_catalog"."text", "TEST_MEMBER"."section", "TEST_MEMBER"."start"
FROM "qti"."test_member" AS "TEST_MEMBER";

CREATE VIEW "__qti_zik7jovgsm"."test_part" ("navigation", "navigation_name", "ordinal", "package", "part", "parts", "path", "scope_kind", "scope_kind_name", "start", "submission", "submission_name") AS
SELECT "TEST_PART"."navigation", ("qti"."__navigation_mode_names_uhf5rddglr"())["TEST_PART"."navigation" + 1]::"pg_catalog"."text", "TEST_PART"."ordinal", "TEST_PART"."package", "TEST_PART"."part", "TEST_PART"."parts", "TEST_PART"."path", "TEST_PART"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["TEST_PART"."scope_kind" + 1]::"pg_catalog"."text", "TEST_PART"."start", "TEST_PART"."submission", ("qti"."__submission_mode_names_ihmg3iyv22"())["TEST_PART"."submission" + 1]::"pg_catalog"."text"
FROM "qti"."test_part" AS "TEST_PART";

CREATE VIEW "__qti_zik7jovgsm"."test_part_title" ("package", "path", "start", "title") AS
SELECT "TEST_PART_TITLE"."package", "TEST_PART_TITLE"."path", "TEST_PART_TITLE"."start", "TEST_PART_TITLE"."title"
FROM "qti"."test_part_title" AS "TEST_PART_TITLE";

CREATE VIEW "__qti_zik7jovgsm"."test_root" ("package", "parts", "path", "root", "root_name", "start", "test") AS
SELECT "TEST_ROOT"."package", "TEST_ROOT"."parts", "TEST_ROOT"."path", "TEST_ROOT"."root", ("qti"."__document_root_names_jdb4rqp27x"())["TEST_ROOT"."root" + 1]::"pg_catalog"."text", "TEST_ROOT"."start", "TEST_ROOT"."test"
FROM "qti"."test_root" AS "TEST_ROOT";

CREATE VIEW "__qti_zik7jovgsm"."typed_declaration_name" ("base_type", "base_type_name", "cardinality", "cardinality_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "TYPED_DECLARATION_NAME"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["TYPED_DECLARATION_NAME"."base_type" + 1]::"pg_catalog"."text", "TYPED_DECLARATION_NAME"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["TYPED_DECLARATION_NAME"."cardinality" + 1]::"pg_catalog"."text", "TYPED_DECLARATION_NAME"."declaration_kind", ("qti"."__declaration_kind_names_yiwglzlg2d"())["TYPED_DECLARATION_NAME"."declaration_kind" + 1]::"pg_catalog"."text", "TYPED_DECLARATION_NAME"."identifier", "TYPED_DECLARATION_NAME"."package", "TYPED_DECLARATION_NAME"."path", "TYPED_DECLARATION_NAME"."start"
FROM "qti"."typed_declaration_name" AS "TYPED_DECLARATION_NAME";

CREATE VIEW "__qti_zik7jovgsm"."uncounting_end_attempt" ("kind", "kind_name", "package", "path", "start") AS
SELECT "UNCOUNTING_END_ATTEMPT"."kind", ("qti"."__interaction_kind_names_biernh5uq4"())["UNCOUNTING_END_ATTEMPT"."kind" + 1]::"pg_catalog"."text", "UNCOUNTING_END_ATTEMPT"."package", "UNCOUNTING_END_ATTEMPT"."path", "UNCOUNTING_END_ATTEMPT"."start"
FROM "qti"."uncounting_end_attempt" AS "UNCOUNTING_END_ATTEMPT";

CREATE VIEW "__qti_zik7jovgsm"."undeliverable_test" ("package", "path", "rule", "rule_name") AS
SELECT "UNDELIVERABLE_TEST"."package", "UNDELIVERABLE_TEST"."path", "UNDELIVERABLE_TEST"."rule", ("qti"."__undelivered_rule_names_bany6vjikt"())["UNDELIVERABLE_TEST"."rule" + 1]::"pg_catalog"."text"
FROM "qti"."undeliverable_test" AS "UNDELIVERABLE_TEST";

CREATE VIEW "__qti_zik7jovgsm"."unlimited_attempts" ("package", "path", "scope") AS
SELECT "UNLIMITED_ATTEMPTS"."package", "UNLIMITED_ATTEMPTS"."path", "UNLIMITED_ATTEMPTS"."scope"
FROM "qti"."unlimited_attempts" AS "UNLIMITED_ATTEMPTS";

CREATE VIEW "__qti_traits_o56tos3buk"."item_ref_trait_item" ("document", "item_package", "package", "path", "start", "trait", "trait_name") AS
SELECT "__STORED_UB2TA2FHFI"."document", "__STORED_UB2TA2FHFI"."item_package", "__STORED_UB2TA2FHFI"."package", "__STORED_UB2TA2FHFI"."path", "__STORED_UB2TA2FHFI"."start", "__STORED_UB2TA2FHFI"."trait", ("qti"."__item_trait_kind_names_yhb2a6fqe3"())["__STORED_UB2TA2FHFI"."trait" + 1]::"pg_catalog"."text"
FROM "qti_traits"."__stored_ub2ta2fhfi" AS "__STORED_UB2TA2FHFI";

CREATE VIEW "__qti_traits_o56tos3buk"."item_trait" ("package", "path", "trait", "trait_name") AS
SELECT "__STORED_B7LPI43ANJ"."package", "__STORED_B7LPI43ANJ"."path", "__STORED_B7LPI43ANJ"."trait", ("qti"."__item_trait_kind_names_yhb2a6fqe3"())["__STORED_B7LPI43ANJ"."trait" + 1]::"pg_catalog"."text"
FROM "qti_traits"."__stored_b7lpi43anj" AS "__STORED_B7LPI43ANJ";

CREATE VIEW "__timeback_zw7r6qzfuf"."current_change" ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "kind_name", "metadata_seq", "owner_seq", "revision", "seq", "standing", "standing_name", "tools_seq", "updated_at", "version") AS
SELECT "__STORED_DQOCUMDRD6"."at", "__STORED_DQOCUMDRD6"."created_at", "__STORED_DQOCUMDRD6"."has_metadata", "__STORED_DQOCUMDRD6"."has_owner", "__STORED_DQOCUMDRD6"."has_tools", "__STORED_DQOCUMDRD6"."identifier", "__STORED_DQOCUMDRD6"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["__STORED_DQOCUMDRD6"."kind" + 1]::"pg_catalog"."text", "__STORED_DQOCUMDRD6"."metadata_seq", "__STORED_DQOCUMDRD6"."owner_seq", "__STORED_DQOCUMDRD6"."revision", "__STORED_DQOCUMDRD6"."seq", "__STORED_DQOCUMDRD6"."standing", ("qti"."__standing_names_dagtrpd4d3"())["__STORED_DQOCUMDRD6"."standing" + 1]::"pg_catalog"."text", "__STORED_DQOCUMDRD6"."tools_seq", "__STORED_DQOCUMDRD6"."updated_at", "__STORED_DQOCUMDRD6"."version"
FROM "timeback"."__stored_dqocumdrd6" AS "__STORED_DQOCUMDRD6";

CREATE VIEW "__timeback_zw7r6qzfuf"."live_entry" ("at", "created_at", "has_metadata", "has_owner", "identifier", "identifier_folded", "kind", "kind_name", "metadata_seq", "ordinal", "owner_seq", "title_folded", "title_order", "updated_at", "version") AS
SELECT "__STORED_KDX3OITTOI"."at", "__STORED_KDX3OITTOI"."created_at", "__STORED_KDX3OITTOI"."has_metadata", "__STORED_KDX3OITTOI"."has_owner", "__STORED_KDX3OITTOI"."identifier", "__STORED_KDX3OITTOI"."identifier_folded", "__STORED_KDX3OITTOI"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["__STORED_KDX3OITTOI"."kind" + 1]::"pg_catalog"."text", "__STORED_KDX3OITTOI"."metadata_seq", "__STORED_KDX3OITTOI"."ordinal", "__STORED_KDX3OITTOI"."owner_seq", "__STORED_KDX3OITTOI"."title_folded", "__STORED_KDX3OITTOI"."title_order", "__STORED_KDX3OITTOI"."updated_at", "__STORED_KDX3OITTOI"."version"
FROM "timeback"."__stored_kdx3oittoi" AS "__STORED_KDX3OITTOI";

CREATE VIEW "__timeback_zw7r6qzfuf"."live_feedback" ("identifier", "ordinal", "type", "type_name") AS
SELECT "__STORED_7VLQTMWGQ3"."identifier", "__STORED_7VLQTMWGQ3"."ordinal", "__STORED_7VLQTMWGQ3"."type", ("qti"."__feedback_type_names_rejsqw4nki"())["__STORED_7VLQTMWGQ3"."type" + 1]::"pg_catalog"."text"
FROM "timeback"."__stored_7vlqtmwgq3" AS "__STORED_7VLQTMWGQ3";

CREATE VIEW "__timeback_zw7r6qzfuf"."live_question_feedback" ("identifier", "ordinal", "question_id") AS
SELECT "__STORED_BBKA6WU3SS"."identifier", "__STORED_BBKA6WU3SS"."ordinal", "__STORED_BBKA6WU3SS"."question_id"
FROM "timeback"."__stored_bbka6wu3ss" AS "__STORED_BBKA6WU3SS";

CREATE VIEW "__timeback_zw7r6qzfuf"."structured_test_part" ("ordinal", "package", "path", "start") AS
SELECT "__STORED_L4ACMR55XI"."ordinal", "__STORED_L4ACMR55XI"."package", "__STORED_L4ACMR55XI"."path", "__STORED_L4ACMR55XI"."start"
FROM "timeback"."__stored_l4acmr55xi" AS "__STORED_L4ACMR55XI";

CREATE VIEW "__timeback_zw7r6qzfuf"."structured_test_section" ("package", "path", "start") AS
SELECT "__STORED_PAFA5SOYJZ"."package", "__STORED_PAFA5SOYJZ"."path", "__STORED_PAFA5SOYJZ"."start"
FROM "timeback"."__stored_pafa5soyjz" AS "__STORED_PAFA5SOYJZ";

CREATE VIEW "__timeback_lists_lj42zjwums"."live_facet" ("at", "created_at", "facet", "facet_name", "identifier", "kind", "kind_name", "ordinal", "title_folded", "title_order", "updated_at", "value", "value_digest") AS
SELECT "__STORED_PG4WSHU53I"."at", "__STORED_PG4WSHU53I"."created_at", "__STORED_PG4WSHU53I"."facet", ("qti"."__list_facet_names_abnd4qs7em"())["__STORED_PG4WSHU53I"."facet" + 1]::"pg_catalog"."text", "__STORED_PG4WSHU53I"."identifier", "__STORED_PG4WSHU53I"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["__STORED_PG4WSHU53I"."kind" + 1]::"pg_catalog"."text", "__STORED_PG4WSHU53I"."ordinal", "__STORED_PG4WSHU53I"."title_folded", "__STORED_PG4WSHU53I"."title_order", "__STORED_PG4WSHU53I"."updated_at", "__STORED_PG4WSHU53I"."value", "__STORED_PG4WSHU53I"."value_digest"
FROM "timeback_lists"."__stored_pg4wshu53i" AS "__STORED_PG4WSHU53I";

CREATE VIEW "__timeback_lists_lj42zjwums"."live_owner" ("at", "created_at", "identifier", "kind", "kind_name", "ordinal", "owner", "owner_digest", "title_order", "updated_at") AS
SELECT "__STORED_YN4LQVJKQO"."at", "__STORED_YN4LQVJKQO"."created_at", "__STORED_YN4LQVJKQO"."identifier", "__STORED_YN4LQVJKQO"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["__STORED_YN4LQVJKQO"."kind" + 1]::"pg_catalog"."text", "__STORED_YN4LQVJKQO"."ordinal", "__STORED_YN4LQVJKQO"."owner", "__STORED_YN4LQVJKQO"."owner_digest", "__STORED_YN4LQVJKQO"."title_order", "__STORED_YN4LQVJKQO"."updated_at"
FROM "timeback_lists"."__stored_yn4lqvjkqo" AS "__STORED_YN4LQVJKQO";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."body_content" ("body", "octets", "slots", "body_digest") AS
SELECT "BODY_CONTENT"."body", "BODY_CONTENT"."octets", "BODY_CONTENT"."slots", "BODY_CONTENT"."body_digest"
FROM "timeback_stored"."body_content" AS "BODY_CONTENT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."body_slot" ("after", "encoding", "encoding_name", "from", "octets", "place", "slots", "to", "body_digest", "media_digest") AS
SELECT "BODY_SLOT"."after", "BODY_SLOT"."encoding", ("qti"."__slot_encoding_names_givemixcvl"())["BODY_SLOT"."encoding" + 1]::"pg_catalog"."text", "BODY_SLOT"."from", "BODY_SLOT"."octets", "BODY_SLOT"."place", "BODY_SLOT"."slots", "BODY_SLOT"."to", "BODY_SLOT"."body_digest", "BODY_SLOT"."media_digest"
FROM "timeback_stored"."body_slot" AS "BODY_SLOT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."change_revision" ("identifier", "kind", "kind_name", "floor", "revision", "seq", "source", "source_name") AS
SELECT "CHANGE_REVISION"."identifier", "CHANGE_REVISION"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["CHANGE_REVISION"."kind" + 1]::"pg_catalog"."text", "CHANGE_REVISION"."floor", "CHANGE_REVISION"."revision", "CHANGE_REVISION"."seq", "CHANGE_REVISION"."source", ("qti"."__change_source_names_6jvri2ycko"())["CHANGE_REVISION"."source" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."change_revision" AS "CHANGE_REVISION";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."choice_rename" ("identifier", "kind", "kind_name", "forward", "fresh", "number", "old", "place", "renames", "response", "set", "set_name", "shape", "shape_name") AS
SELECT "CHOICE_RENAME"."identifier", "CHOICE_RENAME"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["CHOICE_RENAME"."kind" + 1]::"pg_catalog"."text", "CHOICE_RENAME"."forward", "CHOICE_RENAME"."fresh", "CHOICE_RENAME"."number", "CHOICE_RENAME"."old", "CHOICE_RENAME"."place", "CHOICE_RENAME"."renames", "CHOICE_RENAME"."response", "CHOICE_RENAME"."set", ("qti"."__choice_set_names_vh62gyjx3v"())["CHOICE_RENAME"."set" + 1]::"pg_catalog"."text", "CHOICE_RENAME"."shape", ("qti"."__choice_shape_names_uidhmopx56"())["CHOICE_RENAME"."shape" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."choice_rename" AS "CHOICE_RENAME";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."content_json" ("octets", "slots", "text", "xml_slots", "content_digest") AS
SELECT "CONTENT_JSON"."octets", "CONTENT_JSON"."slots", "CONTENT_JSON"."text", "CONTENT_JSON"."xml_slots", "CONTENT_JSON"."content_digest"
FROM "timeback_stored"."content_json" AS "CONTENT_JSON";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."content_raw_xml" ("content_digest", "place") AS
SELECT "CONTENT_RAW_XML"."content_digest", "CONTENT_RAW_XML"."place"
FROM "timeback_stored"."content_raw_xml" AS "CONTENT_RAW_XML";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_change" ("identifier", "kind", "kind_name", "at", "created_at", "floor", "has_metadata", "has_owner", "has_tools", "metadata_seq", "owner_seq", "seq", "source", "source_name", "standing", "standing_name", "tools_seq", "updated_at", "version", "prior") AS
SELECT "DOCUMENT_CHANGE"."identifier", "DOCUMENT_CHANGE"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["DOCUMENT_CHANGE"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_CHANGE"."at", "DOCUMENT_CHANGE"."created_at", "DOCUMENT_CHANGE"."floor", "DOCUMENT_CHANGE"."has_metadata", "DOCUMENT_CHANGE"."has_owner", "DOCUMENT_CHANGE"."has_tools", "DOCUMENT_CHANGE"."metadata_seq", "DOCUMENT_CHANGE"."owner_seq", "DOCUMENT_CHANGE"."seq", "DOCUMENT_CHANGE"."source", ("qti"."__change_source_names_6jvri2ycko"())["DOCUMENT_CHANGE"."source" + 1]::"pg_catalog"."text", "DOCUMENT_CHANGE"."standing", ("qti"."__standing_names_dagtrpd4d3"())["DOCUMENT_CHANGE"."standing" + 1]::"pg_catalog"."text", "DOCUMENT_CHANGE"."tools_seq", "DOCUMENT_CHANGE"."updated_at", "DOCUMENT_CHANGE"."version", "DOCUMENT_CHANGE"."prior"
FROM "timeback_stored"."document_change" AS "DOCUMENT_CHANGE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_key" ("identifier", "kind", "kind_name", "identifier_folded", "name", "ordinal", "ordinal_floor") AS
SELECT "DOCUMENT_KEY"."identifier", "DOCUMENT_KEY"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["DOCUMENT_KEY"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_KEY"."identifier_folded", "DOCUMENT_KEY"."name", "DOCUMENT_KEY"."ordinal", "DOCUMENT_KEY"."ordinal_floor"
FROM "timeback_stored"."document_key" AS "DOCUMENT_KEY";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_metadata" ("identifier", "kind", "kind_name", "seq", "strings", "value") AS
SELECT "DOCUMENT_METADATA"."identifier", "DOCUMENT_METADATA"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["DOCUMENT_METADATA"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_METADATA"."seq", "DOCUMENT_METADATA"."strings", "DOCUMENT_METADATA"."value"
FROM "timeback_stored"."document_metadata" AS "DOCUMENT_METADATA";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_owner" ("identifier", "kind", "kind_name", "owner", "seq") AS
SELECT "DOCUMENT_OWNER"."identifier", "DOCUMENT_OWNER"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["DOCUMENT_OWNER"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_OWNER"."owner", "DOCUMENT_OWNER"."seq"
FROM "timeback_stored"."document_owner" AS "DOCUMENT_OWNER";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_version" ("identifier", "kind", "kind_name", "content", "content_name", "number", "seq", "prior") AS
SELECT "DOCUMENT_VERSION"."identifier", "DOCUMENT_VERSION"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["DOCUMENT_VERSION"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_VERSION"."content", ("qti"."__version_content_names_fa7d4ant3t"())["DOCUMENT_VERSION"."content" + 1]::"pg_catalog"."text", "DOCUMENT_VERSION"."number", "DOCUMENT_VERSION"."seq", "DOCUMENT_VERSION"."prior"
FROM "timeback_stored"."document_version" AS "DOCUMENT_VERSION";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."feedback" ("created_at", "has_question", "identifier", "lesson_id", "ordinal", "ordinal_floor", "text_digest", "type", "type_name", "updated_at", "user_id", "version") AS
SELECT "FEEDBACK"."created_at", "FEEDBACK"."has_question", "FEEDBACK"."identifier", "FEEDBACK"."lesson_id", "FEEDBACK"."ordinal", "FEEDBACK"."ordinal_floor", "FEEDBACK"."text_digest", "FEEDBACK"."type", ("qti"."__feedback_type_names_rejsqw4nki"())["FEEDBACK"."type" + 1]::"pg_catalog"."text", "FEEDBACK"."updated_at", "FEEDBACK"."user_id", "FEEDBACK"."version"
FROM "timeback_stored"."feedback" AS "FEEDBACK";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."feedback_question" ("identifier", "ordinal", "question_id", "type", "type_name") AS
SELECT "FEEDBACK_QUESTION"."identifier", "FEEDBACK_QUESTION"."ordinal", "FEEDBACK_QUESTION"."question_id", "FEEDBACK_QUESTION"."type", ("qti"."__feedback_type_names_rejsqw4nki"())["FEEDBACK_QUESTION"."type" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."feedback_question" AS "FEEDBACK_QUESTION";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."feedback_question_withdrawn" ("identifier", "ordinal", "question_id") AS
SELECT "FEEDBACK_QUESTION_WITHDRAWN"."identifier", "FEEDBACK_QUESTION_WITHDRAWN"."ordinal", "FEEDBACK_QUESTION_WITHDRAWN"."question_id"
FROM "timeback_stored"."feedback_question_withdrawn" AS "FEEDBACK_QUESTION_WITHDRAWN";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."feedback_text" ("text", "digest") AS
SELECT "FEEDBACK_TEXT"."text", "FEEDBACK_TEXT"."digest"
FROM "timeback_stored"."feedback_text" AS "FEEDBACK_TEXT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."feedback_withdrawn" ("at", "identifier", "ordinal") AS
SELECT "FEEDBACK_WITHDRAWN"."at", "FEEDBACK_WITHDRAWN"."identifier", "FEEDBACK_WITHDRAWN"."ordinal"
FROM "timeback_stored"."feedback_withdrawn" AS "FEEDBACK_WITHDRAWN";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."gap_rename" ("identifier", "kind", "kind_name", "copy", "gap", "number", "place", "response") AS
SELECT "GAP_RENAME"."identifier", "GAP_RENAME"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["GAP_RENAME"."kind" + 1]::"pg_catalog"."text", "GAP_RENAME"."copy", "GAP_RENAME"."gap", "GAP_RENAME"."number", "GAP_RENAME"."place", "GAP_RENAME"."response"
FROM "timeback_stored"."gap_rename" AS "GAP_RENAME";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."json_slot" ("after", "encoding", "encoding_name", "from", "octets", "place", "slots", "to", "content_digest", "fill", "fill_name") AS
SELECT "JSON_SLOT"."after", "JSON_SLOT"."encoding", ("qti"."__slot_encoding_names_givemixcvl"())["JSON_SLOT"."encoding" + 1]::"pg_catalog"."text", "JSON_SLOT"."from", "JSON_SLOT"."octets", "JSON_SLOT"."place", "JSON_SLOT"."slots", "JSON_SLOT"."to", "JSON_SLOT"."content_digest", "JSON_SLOT"."fill", ("qti"."__slot_fill_names_gpl3326ywy"())["JSON_SLOT"."fill" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."json_slot" AS "JSON_SLOT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."json_slot_media" ("content_digest", "fill", "fill_name", "media_digest", "place") AS
SELECT "JSON_SLOT_MEDIA"."content_digest", "JSON_SLOT_MEDIA"."fill", ("qti"."__slot_fill_names_gpl3326ywy"())["JSON_SLOT_MEDIA"."fill" + 1]::"pg_catalog"."text", "JSON_SLOT_MEDIA"."media_digest", "JSON_SLOT_MEDIA"."place"
FROM "timeback_stored"."json_slot_media" AS "JSON_SLOT_MEDIA";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."media_absent" ("status", "status_name", "url_digest") AS
SELECT "MEDIA_ABSENT"."status", ("qti"."__media_absent_status_names_iqkfrdkdni"())["MEDIA_ABSENT"."status" + 1]::"pg_catalog"."text", "MEDIA_ABSENT"."url_digest"
FROM "timeback_stored"."media_absent" AS "MEDIA_ABSENT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."media_address" ("url", "verdict", "verdict_name", "url_digest") AS
SELECT "MEDIA_ADDRESS"."url", "MEDIA_ADDRESS"."verdict", ("qti"."__media_verdict_names_4wk6rwavwu"())["MEDIA_ADDRESS"."verdict" + 1]::"pg_catalog"."text", "MEDIA_ADDRESS"."url_digest"
FROM "timeback_stored"."media_address" AS "MEDIA_ADDRESS";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."media_content_name" ("content_name", "url_digest") AS
SELECT "MEDIA_CONTENT_NAME"."content_name", "MEDIA_CONTENT_NAME"."url_digest"
FROM "timeback_stored"."media_content_name" AS "MEDIA_CONTENT_NAME";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."media_file" ("extension", "media_digest") AS
SELECT "MEDIA_FILE"."extension", "MEDIA_FILE"."media_digest"
FROM "timeback_stored"."media_file" AS "MEDIA_FILE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."media_url" ("extension", "media_digest", "url_digest") AS
SELECT "MEDIA_URL"."extension", "MEDIA_URL"."media_digest", "MEDIA_URL"."url_digest"
FROM "timeback_stored"."media_url" AS "MEDIA_URL";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."metadata_facet" ("identifier", "kind", "kind_name", "facet", "facet_name", "seq", "value") AS
SELECT "METADATA_FACET"."identifier", "METADATA_FACET"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["METADATA_FACET"."kind" + 1]::"pg_catalog"."text", "METADATA_FACET"."facet", ("qti"."__metadata_facet_kind_names_utvf4tnpa7"())["METADATA_FACET"."facet" + 1]::"pg_catalog"."text", "METADATA_FACET"."seq", "METADATA_FACET"."value"
FROM "timeback_stored"."metadata_facet" AS "METADATA_FACET";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."metadata_string" ("identifier", "kind", "kind_name", "depth", "path", "place", "seq", "strings", "value", "value_digest") AS
SELECT "METADATA_STRING"."identifier", "METADATA_STRING"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["METADATA_STRING"."kind" + 1]::"pg_catalog"."text", "METADATA_STRING"."depth", "METADATA_STRING"."path", "METADATA_STRING"."place", "METADATA_STRING"."seq", "METADATA_STRING"."strings", "METADATA_STRING"."value", "METADATA_STRING"."value_digest"
FROM "timeback_stored"."metadata_string" AS "METADATA_STRING";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."module_path" ("config_digest", "module", "path") AS
SELECT "MODULE_PATH"."config_digest", "MODULE_PATH"."module", "MODULE_PATH"."path"
FROM "timeback_stored"."module_path" AS "MODULE_PATH";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."put_attempt" ("identifier", "kind", "kind_name", "outcome", "outcome_name") AS
SELECT "PUT_ATTEMPT"."identifier", "PUT_ATTEMPT"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["PUT_ATTEMPT"."kind" + 1]::"pg_catalog"."text", "PUT_ATTEMPT"."outcome", ("qti"."__put_outcome_names_xa6y6svypk"())["PUT_ATTEMPT"."outcome" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."put_attempt" AS "PUT_ATTEMPT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."reference_target" ("identifier", "kind", "kind_name", "name", "name_name", "package", "path", "ref_kind", "ref_kind_name", "scope", "scope_name", "start") AS
SELECT "REFERENCE_TARGET"."identifier", "REFERENCE_TARGET"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["REFERENCE_TARGET"."kind" + 1]::"pg_catalog"."text", "REFERENCE_TARGET"."name", ("qti"."__reference_attribute_names_hv7jsu36dr"())["REFERENCE_TARGET"."name" + 1]::"pg_catalog"."text", "REFERENCE_TARGET"."package", "REFERENCE_TARGET"."path", "REFERENCE_TARGET"."ref_kind", ("qti"."__reference_kind_names_yak4namoam"())["REFERENCE_TARGET"."ref_kind" + 1]::"pg_catalog"."text", "REFERENCE_TARGET"."scope", ("qti"."__reference_scope_names_dzxv6v5p64"())["REFERENCE_TARGET"."scope" + 1]::"pg_catalog"."text", "REFERENCE_TARGET"."start"
FROM "timeback_stored"."reference_target" AS "REFERENCE_TARGET";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."repaired_revision" ("identifier", "kind", "kind_name", "seq") AS
SELECT "REPAIRED_REVISION"."identifier", "REPAIRED_REVISION"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["REPAIRED_REVISION"."kind" + 1]::"pg_catalog"."text", "REPAIRED_REVISION"."seq"
FROM "timeback_stored"."repaired_revision" AS "REPAIRED_REVISION";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."response_rename" ("identifier", "kind", "kind_name", "copy", "fresh", "number", "old", "place", "rename_kind", "rename_kind_name", "renamed_responses") AS
SELECT "RESPONSE_RENAME"."identifier", "RESPONSE_RENAME"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["RESPONSE_RENAME"."kind" + 1]::"pg_catalog"."text", "RESPONSE_RENAME"."copy", "RESPONSE_RENAME"."fresh", "RESPONSE_RENAME"."number", "RESPONSE_RENAME"."old", "RESPONSE_RENAME"."place", "RESPONSE_RENAME"."rename_kind", ("qti"."__response_rename_kind_names_vx6ngga6gj"())["RESPONSE_RENAME"."rename_kind" + 1]::"pg_catalog"."text", "RESPONSE_RENAME"."renamed_responses"
FROM "timeback_stored"."response_rename" AS "RESPONSE_RENAME";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."response_shape" ("identifier", "kind", "kind_name", "number", "response", "shape", "shape_name") AS
SELECT "RESPONSE_SHAPE"."identifier", "RESPONSE_SHAPE"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["RESPONSE_SHAPE"."kind" + 1]::"pg_catalog"."text", "RESPONSE_SHAPE"."number", "RESPONSE_SHAPE"."response", "RESPONSE_SHAPE"."shape", ("qti"."__choice_shape_names_uidhmopx56"())["RESPONSE_SHAPE"."shape" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."response_shape" AS "RESPONSE_SHAPE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."response_value_shift" ("identifier", "kind", "kind_name", "number", "offset", "response") AS
SELECT "RESPONSE_VALUE_SHIFT"."identifier", "RESPONSE_VALUE_SHIFT"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["RESPONSE_VALUE_SHIFT"."kind" + 1]::"pg_catalog"."text", "RESPONSE_VALUE_SHIFT"."number", "RESPONSE_VALUE_SHIFT"."offset", "RESPONSE_VALUE_SHIFT"."response"
FROM "timeback_stored"."response_value_shift" AS "RESPONSE_VALUE_SHIFT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."revision_floor" ("feedback_ordinal", "floor", "ordinal", "source", "source_name") AS
SELECT "REVISION_FLOOR"."feedback_ordinal", "REVISION_FLOOR"."floor", "REVISION_FLOOR"."ordinal", "REVISION_FLOOR"."source", ("qti"."__change_source_names_6jvri2ycko"())["REVISION_FLOOR"."source" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."revision_floor" AS "REVISION_FLOOR";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."source_bytes" ("bytes", "octets", "slots", "source") AS
SELECT "SOURCE_BYTES"."bytes", "SOURCE_BYTES"."octets", "SOURCE_BYTES"."slots", "SOURCE_BYTES"."source"
FROM "timeback_stored"."source_bytes" AS "SOURCE_BYTES";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."source_slot" ("after", "encoding", "encoding_name", "from", "octets", "place", "slots", "to", "media_digest", "source") AS
SELECT "SOURCE_SLOT"."after", "SOURCE_SLOT"."encoding", ("qti"."__slot_encoding_names_givemixcvl"())["SOURCE_SLOT"."encoding" + 1]::"pg_catalog"."text", "SOURCE_SLOT"."from", "SOURCE_SLOT"."octets", "SOURCE_SLOT"."place", "SOURCE_SLOT"."slots", "SOURCE_SLOT"."to", "SOURCE_SLOT"."media_digest", "SOURCE_SLOT"."source"
FROM "timeback_stored"."source_slot" AS "SOURCE_SLOT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."structure_attribute" ("name", "name_name", "package", "path", "scope_kind", "scope_kind_name", "start", "value") AS
SELECT "STRUCTURE_ATTRIBUTE"."name", ("qti"."__structure_attribute_name_names_o5nq2vvjsy"())["STRUCTURE_ATTRIBUTE"."name" + 1]::"pg_catalog"."text", "STRUCTURE_ATTRIBUTE"."package", "STRUCTURE_ATTRIBUTE"."path", "STRUCTURE_ATTRIBUTE"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["STRUCTURE_ATTRIBUTE"."scope_kind" + 1]::"pg_catalog"."text", "STRUCTURE_ATTRIBUTE"."start", "STRUCTURE_ATTRIBUTE"."value"
FROM "timeback_stored"."structure_attribute" AS "STRUCTURE_ATTRIBUTE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."structure_item_ref" ("identifier", "kind", "kind_name", "name", "name_name", "package", "part", "path", "place", "scope_kind", "scope_kind_name", "section", "start") AS
SELECT "STRUCTURE_ITEM_REF"."identifier", "STRUCTURE_ITEM_REF"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["STRUCTURE_ITEM_REF"."kind" + 1]::"pg_catalog"."text", "STRUCTURE_ITEM_REF"."name", ("qti"."__reference_attribute_names_hv7jsu36dr"())["STRUCTURE_ITEM_REF"."name" + 1]::"pg_catalog"."text", "STRUCTURE_ITEM_REF"."package", "STRUCTURE_ITEM_REF"."part", "STRUCTURE_ITEM_REF"."path", "STRUCTURE_ITEM_REF"."place", "STRUCTURE_ITEM_REF"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["STRUCTURE_ITEM_REF"."scope_kind" + 1]::"pg_catalog"."text", "STRUCTURE_ITEM_REF"."section", "STRUCTURE_ITEM_REF"."start"
FROM "timeback_stored"."structure_item_ref" AS "STRUCTURE_ITEM_REF";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."structure_nested_ref" ("package", "path", "section", "start") AS
SELECT "STRUCTURE_NESTED_REF"."package", "STRUCTURE_NESTED_REF"."path", "STRUCTURE_NESTED_REF"."section", "STRUCTURE_NESTED_REF"."start"
FROM "timeback_stored"."structure_nested_ref" AS "STRUCTURE_NESTED_REF";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."structure_outcome" ("json", "package", "path", "place", "prior") AS
SELECT "STRUCTURE_OUTCOME"."json", "STRUCTURE_OUTCOME"."package", "STRUCTURE_OUTCOME"."path", "STRUCTURE_OUTCOME"."place", "STRUCTURE_OUTCOME"."prior"
FROM "timeback_stored"."structure_outcome" AS "STRUCTURE_OUTCOME";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."structure_part" ("package", "part", "path", "scope_kind", "scope_kind_name", "start", "prior") AS
SELECT "STRUCTURE_PART"."package", "STRUCTURE_PART"."part", "STRUCTURE_PART"."path", "STRUCTURE_PART"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["STRUCTURE_PART"."scope_kind" + 1]::"pg_catalog"."text", "STRUCTURE_PART"."start", "STRUCTURE_PART"."prior"
FROM "timeback_stored"."structure_part" AS "STRUCTURE_PART";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."structure_rule" ("json", "owner", "owner_kind", "owner_kind_name", "package", "path", "place", "rule", "rule_name", "prior") AS
SELECT "STRUCTURE_RULE"."json", "STRUCTURE_RULE"."owner", "STRUCTURE_RULE"."owner_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["STRUCTURE_RULE"."owner_kind" + 1]::"pg_catalog"."text", "STRUCTURE_RULE"."package", "STRUCTURE_RULE"."path", "STRUCTURE_RULE"."place", "STRUCTURE_RULE"."rule", ("qti"."__structure_rule_kind_names_dxzib6afnh"())["STRUCTURE_RULE"."rule" + 1]::"pg_catalog"."text", "STRUCTURE_RULE"."prior"
FROM "timeback_stored"."structure_rule" AS "STRUCTURE_RULE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."structure_section" ("fixed", "ordinal", "package", "part", "part_start", "path", "required", "scope_kind", "scope_kind_name", "start", "visible", "prior") AS
SELECT "STRUCTURE_SECTION"."fixed", "STRUCTURE_SECTION"."ordinal", "STRUCTURE_SECTION"."package", "STRUCTURE_SECTION"."part", "STRUCTURE_SECTION"."part_start", "STRUCTURE_SECTION"."path", "STRUCTURE_SECTION"."required", "STRUCTURE_SECTION"."scope_kind", ("qti"."__scope_kind_names_bcrdohbnnq"())["STRUCTURE_SECTION"."scope_kind" + 1]::"pg_catalog"."text", "STRUCTURE_SECTION"."start", "STRUCTURE_SECTION"."visible", "STRUCTURE_SECTION"."prior"
FROM "timeback_stored"."structure_section" AS "STRUCTURE_SECTION";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."test_structure" ("package", "path", "root", "root_name") AS
SELECT "TEST_STRUCTURE"."package", "TEST_STRUCTURE"."path", "TEST_STRUCTURE"."root", ("qti"."__document_root_names_jdb4rqp27x"())["TEST_STRUCTURE"."root" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."test_structure" AS "TEST_STRUCTURE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."test_tool" ("identifier", "kind", "kind_name", "enabled", "place", "seq", "tool", "tools") AS
SELECT "TEST_TOOL"."identifier", "TEST_TOOL"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["TEST_TOOL"."kind" + 1]::"pg_catalog"."text", "TEST_TOOL"."enabled", "TEST_TOOL"."place", "TEST_TOOL"."seq", "TEST_TOOL"."tool", "TEST_TOOL"."tools"
FROM "timeback_stored"."test_tool" AS "TEST_TOOL";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."test_tools" ("identifier", "kind", "kind_name", "seq", "tools") AS
SELECT "TEST_TOOLS"."identifier", "TEST_TOOLS"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["TEST_TOOLS"."kind" + 1]::"pg_catalog"."text", "TEST_TOOLS"."seq", "TEST_TOOLS"."tools"
FROM "timeback_stored"."test_tools" AS "TEST_TOOLS";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."title_bytes" ("bytes", "title_digest") AS
SELECT "TITLE_BYTES"."bytes", "TITLE_BYTES"."title_digest"
FROM "timeback_stored"."title_bytes" AS "TITLE_BYTES";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_document" ("identifier", "kind", "kind_name", "digest", "extractor", "extractor_name", "name", "number", "package", "path", "renamed_responses", "renames", "repairs", "root_title_digest", "seq", "source", "source_identifier", "title_digest") AS
SELECT "VERSION_DOCUMENT"."identifier", "VERSION_DOCUMENT"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_DOCUMENT"."kind" + 1]::"pg_catalog"."text", "VERSION_DOCUMENT"."digest", "VERSION_DOCUMENT"."extractor", ("qti"."__extractor_version_names_pnqcma3e4l"())["VERSION_DOCUMENT"."extractor" + 1]::"pg_catalog"."text", "VERSION_DOCUMENT"."name", "VERSION_DOCUMENT"."number", "VERSION_DOCUMENT"."package", "VERSION_DOCUMENT"."path", "VERSION_DOCUMENT"."renamed_responses", "VERSION_DOCUMENT"."renames", "VERSION_DOCUMENT"."repairs", "VERSION_DOCUMENT"."root_title_digest", "VERSION_DOCUMENT"."seq", "VERSION_DOCUMENT"."source", "VERSION_DOCUMENT"."source_identifier", "VERSION_DOCUMENT"."title_digest"
FROM "timeback_stored"."version_document" AS "VERSION_DOCUMENT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_interaction" ("identifier", "kind", "kind_name", "number", "type", "type_name") AS
SELECT "VERSION_INTERACTION"."identifier", "VERSION_INTERACTION"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_INTERACTION"."kind" + 1]::"pg_catalog"."text", "VERSION_INTERACTION"."number", "VERSION_INTERACTION"."type", ("qti"."__interaction_type_names_ctnet3hbfk"())["VERSION_INTERACTION"."type" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."version_interaction" AS "VERSION_INTERACTION";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_item_count" ("identifier", "kind", "kind_name", "items", "number") AS
SELECT "VERSION_ITEM_COUNT"."identifier", "VERSION_ITEM_COUNT"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_ITEM_COUNT"."kind" + 1]::"pg_catalog"."text", "VERSION_ITEM_COUNT"."items", "VERSION_ITEM_COUNT"."number"
FROM "timeback_stored"."version_item_count" AS "VERSION_ITEM_COUNT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_item_type" ("identifier", "kind", "kind_name", "item_type", "number") AS
SELECT "VERSION_ITEM_TYPE"."identifier", "VERSION_ITEM_TYPE"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_ITEM_TYPE"."kind" + 1]::"pg_catalog"."text", "VERSION_ITEM_TYPE"."item_type", "VERSION_ITEM_TYPE"."number"
FROM "timeback_stored"."version_item_type" AS "VERSION_ITEM_TYPE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_json" ("identifier", "kind", "kind_name", "body_digest", "content_digest", "number") AS
SELECT "VERSION_JSON"."identifier", "VERSION_JSON"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_JSON"."kind" + 1]::"pg_catalog"."text", "VERSION_JSON"."body_digest", "VERSION_JSON"."content_digest", "VERSION_JSON"."number"
FROM "timeback_stored"."version_json" AS "VERSION_JSON";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_listing" ("identifier", "kind", "kind_name", "number", "title_folded", "title_order") AS
SELECT "VERSION_LISTING"."identifier", "VERSION_LISTING"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_LISTING"."kind" + 1]::"pg_catalog"."text", "VERSION_LISTING"."number", "VERSION_LISTING"."title_folded", "VERSION_LISTING"."title_order"
FROM "timeback_stored"."version_listing" AS "VERSION_LISTING";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_prompt" ("identifier", "kind", "kind_name", "number", "prompt_folded") AS
SELECT "VERSION_PROMPT"."identifier", "VERSION_PROMPT"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_PROMPT"."kind" + 1]::"pg_catalog"."text", "VERSION_PROMPT"."number", "VERSION_PROMPT"."prompt_folded"
FROM "timeback_stored"."version_prompt" AS "VERSION_PROMPT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_repair" ("identifier", "kind", "kind_name", "number", "place", "repair", "repairs") AS
SELECT "VERSION_REPAIR"."identifier", "VERSION_REPAIR"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_REPAIR"."kind" + 1]::"pg_catalog"."text", "VERSION_REPAIR"."number", "VERSION_REPAIR"."place", "VERSION_REPAIR"."repair", "VERSION_REPAIR"."repairs"
FROM "timeback_stored"."version_repair" AS "VERSION_REPAIR";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_sent" ("identifier", "kind", "kind_name", "number", "sent") AS
SELECT "VERSION_SENT"."identifier", "VERSION_SENT"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_SENT"."kind" + 1]::"pg_catalog"."text", "VERSION_SENT"."number", "VERSION_SENT"."sent"
FROM "timeback_stored"."version_sent" AS "VERSION_SENT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_test_mode" ("identifier", "kind", "kind_name", "mode", "mode_name", "number", "value") AS
SELECT "VERSION_TEST_MODE"."identifier", "VERSION_TEST_MODE"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_TEST_MODE"."kind" + 1]::"pg_catalog"."text", "VERSION_TEST_MODE"."mode", ("qti"."__test_mode_kind_names_3sbsgkatp3"())["VERSION_TEST_MODE"."mode" + 1]::"pg_catalog"."text", "VERSION_TEST_MODE"."number", "VERSION_TEST_MODE"."value"
FROM "timeback_stored"."version_test_mode" AS "VERSION_TEST_MODE";

GRANT :"timeback_lists__loader" TO :"timeback_lists__timeback_loader_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"timeback_lists__metadata" TO :"timeback_lists__timeback_metadata_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"timeback_lists__reader" TO :"timeback_lists__timeback_reader_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"timeback_lists__writer" TO :"timeback_lists__timeback_writer_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_traits", "timeback_stored", "timeback", "timeback_lists", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf", "__qti_traits_o56tos3buk", "__timeback_lists_lj42zjwums" TO :"timeback_lists__loader";

GRANT SELECT ON TABLE "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__timeback_stored_5mv5s6qngh"."body_content", "__timeback_stored_5mv5s6qngh"."body_slot", "__timeback_stored_5mv5s6qngh"."change_revision", "__qti_zik7jovgsm"."choice", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_zik7jovgsm"."content", "__timeback_stored_5mv5s6qngh"."content_json", "__timeback_stored_5mv5s6qngh"."content_raw_xml", "__timeback_zw7r6qzfuf"."current_change", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__qti_zik7jovgsm"."document_reference", "__timeback_stored_5mv5s6qngh"."document_version", "__timeback_stored_5mv5s6qngh"."feedback", "__timeback_stored_5mv5s6qngh"."feedback_question", "__timeback_stored_5mv5s6qngh"."feedback_question_withdrawn", "__timeback_stored_5mv5s6qngh"."feedback_text", "__timeback_stored_5mv5s6qngh"."feedback_withdrawn", "__qti_zik7jovgsm"."foreign_prefixed_read", "__timeback_stored_5mv5s6qngh"."gap_rename", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__timeback_stored_5mv5s6qngh"."json_slot", "__timeback_stored_5mv5s6qngh"."json_slot_media", "__qti_zik7jovgsm"."late_submission", "__timeback_zw7r6qzfuf"."live_entry", "__timeback_lists_lj42zjwums"."live_facet", "__timeback_zw7r6qzfuf"."live_feedback", "__timeback_lists_lj42zjwums"."live_owner", "__timeback_zw7r6qzfuf"."live_question_feedback", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__timeback_stored_5mv5s6qngh"."media_absent", "__timeback_stored_5mv5s6qngh"."media_address", "__timeback_stored_5mv5s6qngh"."media_content_name", "__timeback_stored_5mv5s6qngh"."media_file", "__qti_zik7jovgsm"."media_reference", "__timeback_stored_5mv5s6qngh"."media_url", "__timeback_stored_5mv5s6qngh"."metadata_facet", "__timeback_stored_5mv5s6qngh"."metadata_string", "__qti_zik7jovgsm"."min_time", "__timeback_stored_5mv5s6qngh"."module_path", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__timeback_stored_5mv5s6qngh"."put_attempt", "__timeback_stored_5mv5s6qngh"."reference_target", "__timeback_stored_5mv5s6qngh"."repaired_revision", "__timeback_stored_5mv5s6qngh"."response_rename", "__timeback_stored_5mv5s6qngh"."response_shape", "__timeback_stored_5mv5s6qngh"."response_value_shift", "__timeback_stored_5mv5s6qngh"."revision_floor", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__timeback_stored_5mv5s6qngh"."source_bytes", "__timeback_stored_5mv5s6qngh"."source_slot", "__timeback_stored_5mv5s6qngh"."structure_attribute", "__timeback_stored_5mv5s6qngh"."structure_item_ref", "__timeback_stored_5mv5s6qngh"."structure_nested_ref", "__timeback_stored_5mv5s6qngh"."structure_outcome", "__timeback_stored_5mv5s6qngh"."structure_part", "__timeback_stored_5mv5s6qngh"."structure_rule", "__timeback_stored_5mv5s6qngh"."structure_section", "__timeback_zw7r6qzfuf"."structured_test_part", "__timeback_zw7r6qzfuf"."structured_test_section", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__timeback_stored_5mv5s6qngh"."test_structure", "__timeback_stored_5mv5s6qngh"."test_tool", "__timeback_stored_5mv5s6qngh"."test_tools", "__timeback_stored_5mv5s6qngh"."title_bytes", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_interaction", "__timeback_stored_5mv5s6qngh"."version_item_count", "__timeback_stored_5mv5s6qngh"."version_item_type", "__timeback_stored_5mv5s6qngh"."version_json", "__timeback_stored_5mv5s6qngh"."version_listing", "__timeback_stored_5mv5s6qngh"."version_prompt", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_sent", "__timeback_stored_5mv5s6qngh"."version_test_mode" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_pool_item" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_ref" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_ref_target" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_section" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."body_content" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."body_slot" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."change_revision" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."choice" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."choice_rename" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."content" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."content_json" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."content_raw_xml" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_call" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_definition" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_operand" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."declaration_name" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."digital_material" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."document" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_change" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_key" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_metadata" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_owner" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."document_reference" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_version" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_question" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_question_withdrawn" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_text" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_withdrawn" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."foreign_prefixed_read" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."gap_rename" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_expected_length" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_expected_lines" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."item_mode" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_section" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_trait" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."json_slot" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."json_slot_media" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."late_submission" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."max_attempts" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."max_time" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."media" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_absent" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_address" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_content_name" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_file" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."media_reference" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_url" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."metadata_facet" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."metadata_string" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."min_time" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."module_path" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."normal_maximum" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."operand_literal" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."operand_variable" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."outcome_external_scored" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."outcome_hidden_from_candidate" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."package" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."package_manifest" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."packaged_reference" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."put_attempt" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."reference_target" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."repaired_revision" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."response_rename" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."response_shape" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."response_value_shift" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."revision_floor" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."rubric_block_view" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."scope" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."scorer_rubric" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."section" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."section_shuffle" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."session_control" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."source_bytes" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."source_slot" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_attribute" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_item_ref" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_nested_ref" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_outcome" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_part" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_rule" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_section" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."subsection" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."test_identifier" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."test_member" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."test_part" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."test_part_title" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."test_root" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."test_structure" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."test_tool" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."test_tools" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."title_bytes" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."typed_declaration_name" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."uncounting_end_attempt" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."undeliverable_test" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "qti"."unlimited_attempts" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_document" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_interaction" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_item_count" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_item_type" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_json" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_listing" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_prompt" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_repair" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_sent" TO :"timeback_lists__loader";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_test_mode" TO :"timeback_lists__loader";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") ON TABLE "timeback"."__stored_dqocumdrd6" TO :"timeback_lists__loader";

GRANT SELECT ("document", "item_package", "package", "path", "start", "trait") ON TABLE "qti_traits"."__stored_ub2ta2fhfi" TO :"timeback_lists__loader";

GRANT SELECT ("package", "path", "trait") ON TABLE "qti_traits"."__stored_b7lpi43anj" TO :"timeback_lists__loader";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "identifier", "identifier_folded", "kind", "metadata_seq", "ordinal", "owner_seq", "title_folded", "title_order", "updated_at", "version") ON TABLE "timeback"."__stored_kdx3oittoi" TO :"timeback_lists__loader";

GRANT SELECT ("at", "created_at", "facet", "identifier", "kind", "ordinal", "title_folded", "title_order", "updated_at", "value", "value_digest") ON TABLE "timeback_lists"."__stored_pg4wshu53i" TO :"timeback_lists__loader";

GRANT SELECT ("identifier", "ordinal", "type") ON TABLE "timeback"."__stored_7vlqtmwgq3" TO :"timeback_lists__loader";

GRANT SELECT ("at", "created_at", "identifier", "kind", "ordinal", "owner", "owner_digest", "title_order", "updated_at") ON TABLE "timeback_lists"."__stored_yn4lqvjkqo" TO :"timeback_lists__loader";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback"."__stored_bbka6wu3ss" TO :"timeback_lists__loader";

GRANT SELECT ("ordinal", "package", "path", "start") ON TABLE "timeback"."__stored_l4acmr55xi" TO :"timeback_lists__loader";

GRANT SELECT ("package", "path", "start") ON TABLE "timeback"."__stored_pafa5soyjz" TO :"timeback_lists__loader";

GRANT SELECT ("package", "path") ON TABLE "qti"."__stored_ysotk5jeif" TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]), "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow_counts"(bigint[]) TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__constant_623ogtd5je"(), "qti"."__constant_i5lxnnqky7"(), "qti"."__constant_r7o7uui5qg"(), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__change_source_names_6jvri2ycko"(), "qti"."__choice_set_names_vh62gyjx3v"(), "qti"."__choice_shape_names_uidhmopx56"(), "qti"."__declaration_kind_names_yiwglzlg2d"(), "qti"."__document_root_names_jdb4rqp27x"(), "qti"."__expression_language_names_zioejx5qtj"(), "qti"."__external_scored_names_xhglxmveve"(), "qti"."__extractor_version_names_pnqcma3e4l"(), "qti"."__feedback_type_names_rejsqw4nki"(), "qti"."__interaction_kind_names_biernh5uq4"(), "qti"."__interaction_type_names_ctnet3hbfk"(), "qti"."__item_trait_kind_names_yhb2a6fqe3"(), "qti"."__list_facet_names_abnd4qs7em"(), "qti"."__media_absent_status_names_iqkfrdkdni"(), "qti"."__media_type_names_gaxb6w3oiq"(), "qti"."__media_verdict_names_4wk6rwavwu"(), "qti"."__metadata_facet_kind_names_utvf4tnpa7"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__operand_kind_names_dn47h3wmpl"(), "qti"."__put_outcome_names_xa6y6svypk"(), "qti"."__reference_attribute_names_hv7jsu36dr"(), "qti"."__reference_kind_names_yak4namoam"(), "qti"."__reference_scope_names_dzxv6v5p64"(), "qti"."__response_rename_kind_names_vx6ngga6gj"(), "qti"."__rubric_view_names_dyj7dabngc"(), "qti"."__scope_kind_names_bcrdohbnnq"(), "qti"."__session_setting_names_xrazri4wsi"(), "qti"."__slot_encoding_names_givemixcvl"(), "qti"."__slot_fill_names_gpl3326ywy"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__structure_attribute_name_names_o5nq2vvjsy"(), "qti"."__structure_rule_kind_names_dxzib6afnh"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__test_mode_kind_names_3sbsgkatp3"(), "qti"."__undelivered_rule_names_bany6vjikt"(), "qti"."__value_base_names_5tawyqpwn3"(), "qti"."__value_cardinality_names_3fmd3gwck2"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__change_source_live_veygudovff"(), "qti"."__choice_set_live_2ile3rojqi"(), "qti"."__choice_shape_live_yklc7ovt74"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_root_live_jlmhihohb4"(), "qti"."__expression_language_live_cgevljnuwm"(), "qti"."__external_scored_live_hkdona6cae"(), "qti"."__extractor_version_live_ibituntozj"(), "qti"."__feedback_type_live_5bk24dzjkj"(), "qti"."__interaction_kind_live_fjvhygyip3"(), "qti"."__interaction_type_live_tgalibqbie"(), "qti"."__item_trait_kind_live_37qqae5kgi"(), "qti"."__list_facet_live_7ww5pbhpp7"(), "qti"."__list_op_live_6mt4454sk3"(), "qti"."__list_text_field_live_y2y6jruhxy"(), "qti"."__list_time_field_live_aquzlmz2p6"(), "qti"."__media_absent_status_live_xpdgacq5cv"(), "qti"."__media_type_live_l5trs7as3x"(), "qti"."__media_verdict_live_5rrmnsexeg"(), "qti"."__metadata_facet_kind_live_kmmyjiludq"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__operand_kind_live_ofyxr6g3yt"(), "qti"."__put_outcome_live_3sh7bbxgqs"(), "qti"."__reference_attribute_live_fsy4vanfyf"(), "qti"."__reference_kind_live_riz4pvnlgm"(), "qti"."__reference_scope_live_no5dokh3vj"(), "qti"."__response_rename_kind_live_fxbwep3qsl"(), "qti"."__rubric_view_live_nekyz6to46"(), "qti"."__scope_kind_live_mil5cxoaxt"(), "qti"."__session_setting_live_plcdv3jfbv"(), "qti"."__slot_encoding_live_qlmdv7lilx"(), "qti"."__slot_fill_live_mzkm63ywor"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__structure_attribute_name_live_vlrqp2q2iz"(), "qti"."__structure_rule_kind_live_txeaj6dzoh"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__test_mode_kind_live_nch6w5mxl3"(), "qti"."__undelivered_rule_live_7mqzpctou7"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_ibheqfa3cu"(), "qti"."__version_content_live_6udry6z5l6"(), "qti"."__row_k6nr22ncbz"("qti"."__text_r4xjke3ypi"), "qti"."__row_aljrpkxk2j"("qti"."__text_otlzqfgi2h"), "qti"."__row_ogzdyii7fc"("qti"."__text_gkfqs6u7lv"), "qti"."__row_lsejgdgypl"("qti"."__text_lrmd2myv2u"), "qti"."__row_27ymjuxbxk"("qti"."__text_lnwt7qfxxr"), "qti"."__row_umdufzhro6"("qti"."__text_wbzfh3hlph"), "qti"."__row_ufvgqluvhw"("qti"."__text_avfs7tfm26"), "qti"."__row_yrg6mxx4xk"("qti"."__text_rq2ysxttxs"), "qti"."__row_n5fq2vyhfe"("qti"."__text_pitlhzcjbk"), "qti"."__row_yn4nmfezbc"("qti"."__text_viybvx6n34"), "qti"."__row_4br4qpfq2v"("qti"."__text_rxh6ocower"), "qti"."__row_mw47szc45z"("qti"."__text_mb4mzfzd2y"), "qti"."__row_klin5ldi6k"("qti"."__text_tyirqatj7j"), "qti"."__row_527usi4hoi"("qti"."__text_bjfxs3mdq2"), "qti"."__row_xa7j7w2ppi"("qti"."__text_r56z55hzo2"), "qti"."__row_vvcq7hbmas"("qti"."__text_jxk56jn7en"), "qti"."__row_qmjnjzfxhg"("qti"."reference_kind", "qti"."document_root"), "qti"."__row_qzrz3uplbr"("qti"."__text_hyov7n5kkc"), "qti"."__row_zjpbck6bdo"("qti"."__text_m67ef6lq5w"), "qti"."__row_kbpnlsq6rp"("qti"."__text_vg6ns7axef"), "qti"."__row_ff7tcfxrf7"("qti"."__text_223td4tbse"), "qti"."__row_kyvufww7gf"("qti"."__text_my2el2mew7") TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) TO :"timeback_lists__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_traits", "timeback_stored", "timeback", "timeback_lists", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf", "__qti_traits_o56tos3buk", "__timeback_lists_lj42zjwums" TO :"timeback_lists__metadata";

GRANT SELECT ON TABLE "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__timeback_stored_5mv5s6qngh"."body_content", "__timeback_stored_5mv5s6qngh"."body_slot", "__timeback_stored_5mv5s6qngh"."change_revision", "__qti_zik7jovgsm"."choice", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_zik7jovgsm"."content", "__timeback_stored_5mv5s6qngh"."content_json", "__timeback_stored_5mv5s6qngh"."content_raw_xml", "__timeback_zw7r6qzfuf"."current_change", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__qti_zik7jovgsm"."document_reference", "__timeback_stored_5mv5s6qngh"."document_version", "__timeback_stored_5mv5s6qngh"."feedback", "__timeback_stored_5mv5s6qngh"."feedback_question", "__timeback_stored_5mv5s6qngh"."feedback_question_withdrawn", "__timeback_stored_5mv5s6qngh"."feedback_text", "__timeback_stored_5mv5s6qngh"."feedback_withdrawn", "__qti_zik7jovgsm"."foreign_prefixed_read", "__timeback_stored_5mv5s6qngh"."gap_rename", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__timeback_stored_5mv5s6qngh"."json_slot", "__timeback_stored_5mv5s6qngh"."json_slot_media", "__qti_zik7jovgsm"."late_submission", "__timeback_zw7r6qzfuf"."live_entry", "__timeback_lists_lj42zjwums"."live_facet", "__timeback_zw7r6qzfuf"."live_feedback", "__timeback_lists_lj42zjwums"."live_owner", "__timeback_zw7r6qzfuf"."live_question_feedback", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__timeback_stored_5mv5s6qngh"."media_absent", "__timeback_stored_5mv5s6qngh"."media_address", "__timeback_stored_5mv5s6qngh"."media_content_name", "__timeback_stored_5mv5s6qngh"."media_file", "__qti_zik7jovgsm"."media_reference", "__timeback_stored_5mv5s6qngh"."media_url", "__timeback_stored_5mv5s6qngh"."metadata_facet", "__timeback_stored_5mv5s6qngh"."metadata_string", "__qti_zik7jovgsm"."min_time", "__timeback_stored_5mv5s6qngh"."module_path", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__timeback_stored_5mv5s6qngh"."put_attempt", "__timeback_stored_5mv5s6qngh"."reference_target", "__timeback_stored_5mv5s6qngh"."repaired_revision", "__timeback_stored_5mv5s6qngh"."response_rename", "__timeback_stored_5mv5s6qngh"."response_shape", "__timeback_stored_5mv5s6qngh"."response_value_shift", "__timeback_stored_5mv5s6qngh"."revision_floor", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__timeback_stored_5mv5s6qngh"."source_bytes", "__timeback_stored_5mv5s6qngh"."source_slot", "__timeback_stored_5mv5s6qngh"."structure_attribute", "__timeback_stored_5mv5s6qngh"."structure_item_ref", "__timeback_stored_5mv5s6qngh"."structure_nested_ref", "__timeback_stored_5mv5s6qngh"."structure_outcome", "__timeback_stored_5mv5s6qngh"."structure_part", "__timeback_stored_5mv5s6qngh"."structure_rule", "__timeback_stored_5mv5s6qngh"."structure_section", "__timeback_zw7r6qzfuf"."structured_test_part", "__timeback_zw7r6qzfuf"."structured_test_section", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__timeback_stored_5mv5s6qngh"."test_structure", "__timeback_stored_5mv5s6qngh"."test_tool", "__timeback_stored_5mv5s6qngh"."test_tools", "__timeback_stored_5mv5s6qngh"."title_bytes", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_interaction", "__timeback_stored_5mv5s6qngh"."version_item_count", "__timeback_stored_5mv5s6qngh"."version_item_type", "__timeback_stored_5mv5s6qngh"."version_json", "__timeback_stored_5mv5s6qngh"."version_listing", "__timeback_stored_5mv5s6qngh"."version_prompt", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_sent", "__timeback_stored_5mv5s6qngh"."version_test_mode" TO :"timeback_lists__metadata";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."change_revision" TO :"timeback_lists__metadata";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_change" TO :"timeback_lists__metadata";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_metadata" TO :"timeback_lists__metadata";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."metadata_string" TO :"timeback_lists__metadata";

GRANT SELECT ("document", "item", "item_package", "package", "path", "section", "start") ON TABLE "qti"."adaptive_pool_item" TO :"timeback_lists__metadata";

GRANT SELECT ("href", "package", "path", "role", "section") ON TABLE "qti"."adaptive_ref" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "role", "section", "target") ON TABLE "qti"."adaptive_ref_target" TO :"timeback_lists__metadata";

GRANT SELECT ("engine", "identifier", "package", "part", "path", "section") ON TABLE "qti"."adaptive_section" TO :"timeback_lists__metadata";

GRANT SELECT ("body", "octets", "slots", "body_digest") ON TABLE "timeback_stored"."body_content" TO :"timeback_lists__metadata";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "body_digest", "media_digest") ON TABLE "timeback_stored"."body_slot" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "interaction", "package", "path", "response_identifier", "start") ON TABLE "qti"."choice" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "forward", "fresh", "number", "old", "place", "renames", "response", "set", "shape") ON TABLE "timeback_stored"."choice_rename" TO :"timeback_lists__metadata";

GRANT SELECT ("text", "digest", "octets") ON TABLE "qti"."content" TO :"timeback_lists__metadata";

GRANT SELECT ("octets", "slots", "text", "xml_slots", "content_digest") ON TABLE "timeback_stored"."content_json" TO :"timeback_lists__metadata";

GRANT SELECT ("content_digest", "place") ON TABLE "timeback_stored"."content_raw_xml" TO :"timeback_lists__metadata";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") ON TABLE "timeback"."__stored_dqocumdrd6" TO :"timeback_lists__metadata";

GRANT SELECT ("class_name", "element_children", "has_open_attribute", "language", "package", "path", "start") ON TABLE "qti"."custom_operator_call" TO :"timeback_lists__metadata";

GRANT SELECT ("definition", "package", "path", "start") ON TABLE "qti"."custom_operator_definition" TO :"timeback_lists__metadata";

GRANT SELECT ("all_members_base_value", "base_type", "cardinality", "kind", "operator", "package", "path", "rank", "start") ON TABLE "qti"."custom_operator_operand" TO :"timeback_lists__metadata";

GRANT SELECT ("cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."declaration_name" TO :"timeback_lists__metadata";

GRANT SELECT ("href", "mime_type", "package", "path", "start", "target") ON TABLE "qti"."digital_material" TO :"timeback_lists__metadata";

GRANT SELECT ("digest", "extractor", "identifier", "package", "path", "root") ON TABLE "qti"."document" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "identifier_folded", "name", "ordinal", "ordinal_floor") ON TABLE "timeback_stored"."document_key" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "owner", "seq") ON TABLE "timeback_stored"."document_owner" TO :"timeback_lists__metadata";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start") ON TABLE "qti"."document_reference" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "content", "number", "seq", "prior") ON TABLE "timeback_stored"."document_version" TO :"timeback_lists__metadata";

GRANT SELECT ("created_at", "has_question", "identifier", "lesson_id", "ordinal", "ordinal_floor", "text_digest", "type", "updated_at", "user_id", "version") ON TABLE "timeback_stored"."feedback" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "ordinal", "question_id", "type") ON TABLE "timeback_stored"."feedback_question" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback_stored"."feedback_question_withdrawn" TO :"timeback_lists__metadata";

GRANT SELECT ("text", "digest") ON TABLE "timeback_stored"."feedback_text" TO :"timeback_lists__metadata";

GRANT SELECT ("at", "identifier", "ordinal") ON TABLE "timeback_stored"."feedback_withdrawn" TO :"timeback_lists__metadata";

GRANT SELECT ("document", "identifier", "item_package", "member", "package", "path", "start") ON TABLE "qti"."foreign_prefixed_read" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "copy", "gap", "number", "place", "response") ON TABLE "timeback_stored"."gap_rename" TO :"timeback_lists__metadata";

GRANT SELECT ("declaration_kind", "kind", "package", "path", "response_identifier", "start") ON TABLE "qti"."interaction" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_length" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_lines" TO :"timeback_lists__metadata";

GRANT SELECT ("adaptive", "has_autoplay", "has_partial_credit", "has_template_processing", "package", "path", "root", "time_dependent") ON TABLE "qti"."item_mode" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "package", "path", "section", "start") ON TABLE "qti"."item_ref_section" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "start", "trait") ON TABLE "qti"."item_ref_trait" TO :"timeback_lists__metadata";

GRANT SELECT ("document", "item_package", "package", "path", "start", "trait") ON TABLE "qti_traits"."__stored_ub2ta2fhfi" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "trait") ON TABLE "qti_traits"."__stored_b7lpi43anj" TO :"timeback_lists__metadata";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "content_digest", "fill") ON TABLE "timeback_stored"."json_slot" TO :"timeback_lists__metadata";

GRANT SELECT ("content_digest", "fill", "media_digest", "place") ON TABLE "timeback_stored"."json_slot_media" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."late_submission" TO :"timeback_lists__metadata";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "identifier", "identifier_folded", "kind", "metadata_seq", "ordinal", "owner_seq", "title_folded", "title_order", "updated_at", "version") ON TABLE "timeback"."__stored_kdx3oittoi" TO :"timeback_lists__metadata";

GRANT SELECT ("at", "created_at", "facet", "identifier", "kind", "ordinal", "title_folded", "title_order", "updated_at", "value", "value_digest") ON TABLE "timeback_lists"."__stored_pg4wshu53i" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "ordinal", "type") ON TABLE "timeback"."__stored_7vlqtmwgq3" TO :"timeback_lists__metadata";

GRANT SELECT ("at", "created_at", "identifier", "kind", "ordinal", "owner", "owner_digest", "title_order", "updated_at") ON TABLE "timeback_lists"."__stored_yn4lqvjkqo" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback"."__stored_bbka6wu3ss" TO :"timeback_lists__metadata";

GRANT SELECT ("attempts", "package", "path", "scope") ON TABLE "qti"."max_attempts" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."max_time" TO :"timeback_lists__metadata";

GRANT SELECT ("media_digest", "media_type", "package", "path") ON TABLE "qti"."media" TO :"timeback_lists__metadata";

GRANT SELECT ("status", "url_digest") ON TABLE "timeback_stored"."media_absent" TO :"timeback_lists__metadata";

GRANT SELECT ("url", "verdict", "url_digest") ON TABLE "timeback_stored"."media_address" TO :"timeback_lists__metadata";

GRANT SELECT ("content_name", "url_digest") ON TABLE "timeback_stored"."media_content_name" TO :"timeback_lists__metadata";

GRANT SELECT ("extension", "media_digest") ON TABLE "timeback_stored"."media_file" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "target") ON TABLE "qti"."media_reference" TO :"timeback_lists__metadata";

GRANT SELECT ("extension", "media_digest", "url_digest") ON TABLE "timeback_stored"."media_url" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "facet", "seq", "value") ON TABLE "timeback_stored"."metadata_facet" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."min_time" TO :"timeback_lists__metadata";

GRANT SELECT ("config_digest", "module", "path") ON TABLE "timeback_stored"."module_path" TO :"timeback_lists__metadata";

GRANT SELECT ("declaration_kind", "package", "path", "start", "value") ON TABLE "qti"."normal_maximum" TO :"timeback_lists__metadata";

GRANT SELECT ("kind", "operator", "package", "path", "rank", "text", "text_digest") ON TABLE "qti"."operand_literal" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "operator", "package", "path", "rank") ON TABLE "qti"."operand_variable" TO :"timeback_lists__metadata";

GRANT SELECT ("declaration_kind", "package", "path", "scored_by", "start") ON TABLE "qti"."outcome_external_scored" TO :"timeback_lists__metadata";

GRANT SELECT ("declaration_kind", "package", "path", "start") ON TABLE "qti"."outcome_hidden_from_candidate" TO :"timeback_lists__metadata";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package" TO :"timeback_lists__metadata";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package_manifest" TO :"timeback_lists__metadata";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start", "target", "target_root") ON TABLE "qti"."packaged_reference" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "outcome") ON TABLE "timeback_stored"."put_attempt" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "name", "package", "path", "ref_kind", "scope", "start") ON TABLE "timeback_stored"."reference_target" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "seq") ON TABLE "timeback_stored"."repaired_revision" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "copy", "fresh", "number", "old", "place", "rename_kind", "renamed_responses") ON TABLE "timeback_stored"."response_rename" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "response", "shape") ON TABLE "timeback_stored"."response_shape" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "offset", "response") ON TABLE "timeback_stored"."response_value_shift" TO :"timeback_lists__metadata";

GRANT SELECT ("feedback_ordinal", "floor", "ordinal", "source") ON TABLE "timeback_stored"."revision_floor" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "scope", "sole_view", "start", "view") ON TABLE "qti"."rubric_block_view" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "scope_kind", "start") ON TABLE "qti"."scope" TO :"timeback_lists__metadata";

GRANT SELECT ("id", "package", "path", "start", "use", "view") ON TABLE "qti"."scorer_rubric" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "ordinal", "package", "part", "path", "scope_kind", "start") ON TABLE "qti"."section" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "section") ON TABLE "qti"."section_shuffle" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "scope", "setting", "value") ON TABLE "qti"."session_control" TO :"timeback_lists__metadata";

GRANT SELECT ("bytes", "octets", "slots", "source") ON TABLE "timeback_stored"."source_bytes" TO :"timeback_lists__metadata";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "media_digest", "source") ON TABLE "timeback_stored"."source_slot" TO :"timeback_lists__metadata";

GRANT SELECT ("name", "package", "path", "scope_kind", "start", "value") ON TABLE "timeback_stored"."structure_attribute" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "name", "package", "part", "path", "place", "scope_kind", "section", "start") ON TABLE "timeback_stored"."structure_item_ref" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "section", "start") ON TABLE "timeback_stored"."structure_nested_ref" TO :"timeback_lists__metadata";

GRANT SELECT ("json", "package", "path", "place", "prior") ON TABLE "timeback_stored"."structure_outcome" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "part", "path", "scope_kind", "start", "prior") ON TABLE "timeback_stored"."structure_part" TO :"timeback_lists__metadata";

GRANT SELECT ("json", "owner", "owner_kind", "package", "path", "place", "rule", "prior") ON TABLE "timeback_stored"."structure_rule" TO :"timeback_lists__metadata";

GRANT SELECT ("fixed", "ordinal", "package", "part", "part_start", "path", "required", "scope_kind", "start", "visible", "prior") ON TABLE "timeback_stored"."structure_section" TO :"timeback_lists__metadata";

GRANT SELECT ("ordinal", "package", "path", "start") ON TABLE "timeback"."__stored_l4acmr55xi" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "start") ON TABLE "timeback"."__stored_pafa5soyjz" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "parent", "path", "section") ON TABLE "qti"."subsection" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "package", "path", "scope_kind", "start") ON TABLE "qti"."test_identifier" TO :"timeback_lists__metadata";

GRANT SELECT ("document", "item", "item_package", "k", "kind", "name", "package", "part", "path", "root", "scope_kind", "section", "start") ON TABLE "qti"."test_member" TO :"timeback_lists__metadata";

GRANT SELECT ("navigation", "ordinal", "package", "part", "parts", "path", "scope_kind", "start", "submission") ON TABLE "qti"."test_part" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "start", "title") ON TABLE "qti"."test_part_title" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "parts", "path", "root", "start", "test") ON TABLE "qti"."test_root" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "root") ON TABLE "timeback_stored"."test_structure" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "enabled", "place", "seq", "tool", "tools") ON TABLE "timeback_stored"."test_tool" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "seq", "tools") ON TABLE "timeback_stored"."test_tools" TO :"timeback_lists__metadata";

GRANT SELECT ("bytes", "title_digest") ON TABLE "timeback_stored"."title_bytes" TO :"timeback_lists__metadata";

GRANT SELECT ("base_type", "cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."typed_declaration_name" TO :"timeback_lists__metadata";

GRANT SELECT ("kind", "package", "path", "start") ON TABLE "qti"."uncounting_end_attempt" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "rule") ON TABLE "qti"."undeliverable_test" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."unlimited_attempts" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "digest", "extractor", "name", "number", "package", "path", "renamed_responses", "renames", "repairs", "root_title_digest", "seq", "source", "source_identifier", "title_digest") ON TABLE "timeback_stored"."version_document" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "type") ON TABLE "timeback_stored"."version_interaction" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "items", "number") ON TABLE "timeback_stored"."version_item_count" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "item_type", "number") ON TABLE "timeback_stored"."version_item_type" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "body_digest", "content_digest", "number") ON TABLE "timeback_stored"."version_json" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "title_folded", "title_order") ON TABLE "timeback_stored"."version_listing" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "prompt_folded") ON TABLE "timeback_stored"."version_prompt" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "place", "repair", "repairs") ON TABLE "timeback_stored"."version_repair" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "number", "sent") ON TABLE "timeback_stored"."version_sent" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind", "mode", "number", "value") ON TABLE "timeback_stored"."version_test_mode" TO :"timeback_lists__metadata";

GRANT SELECT ("package", "path") ON TABLE "qti"."__stored_ysotk5jeif" TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]), "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__borrow_counts"(bigint[]) TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__constant_623ogtd5je"(), "qti"."__constant_i5lxnnqky7"(), "qti"."__constant_r7o7uui5qg"(), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__change_source_names_6jvri2ycko"(), "qti"."__choice_set_names_vh62gyjx3v"(), "qti"."__choice_shape_names_uidhmopx56"(), "qti"."__declaration_kind_names_yiwglzlg2d"(), "qti"."__document_root_names_jdb4rqp27x"(), "qti"."__expression_language_names_zioejx5qtj"(), "qti"."__external_scored_names_xhglxmveve"(), "qti"."__extractor_version_names_pnqcma3e4l"(), "qti"."__feedback_type_names_rejsqw4nki"(), "qti"."__interaction_kind_names_biernh5uq4"(), "qti"."__interaction_type_names_ctnet3hbfk"(), "qti"."__item_trait_kind_names_yhb2a6fqe3"(), "qti"."__list_facet_names_abnd4qs7em"(), "qti"."__media_absent_status_names_iqkfrdkdni"(), "qti"."__media_type_names_gaxb6w3oiq"(), "qti"."__media_verdict_names_4wk6rwavwu"(), "qti"."__metadata_facet_kind_names_utvf4tnpa7"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__operand_kind_names_dn47h3wmpl"(), "qti"."__put_outcome_names_xa6y6svypk"(), "qti"."__reference_attribute_names_hv7jsu36dr"(), "qti"."__reference_kind_names_yak4namoam"(), "qti"."__reference_scope_names_dzxv6v5p64"(), "qti"."__response_rename_kind_names_vx6ngga6gj"(), "qti"."__rubric_view_names_dyj7dabngc"(), "qti"."__scope_kind_names_bcrdohbnnq"(), "qti"."__session_setting_names_xrazri4wsi"(), "qti"."__slot_encoding_names_givemixcvl"(), "qti"."__slot_fill_names_gpl3326ywy"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__structure_attribute_name_names_o5nq2vvjsy"(), "qti"."__structure_rule_kind_names_dxzib6afnh"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__test_mode_kind_names_3sbsgkatp3"(), "qti"."__undelivered_rule_names_bany6vjikt"(), "qti"."__value_base_names_5tawyqpwn3"(), "qti"."__value_cardinality_names_3fmd3gwck2"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__change_source_live_veygudovff"(), "qti"."__choice_set_live_2ile3rojqi"(), "qti"."__choice_shape_live_yklc7ovt74"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_root_live_jlmhihohb4"(), "qti"."__expression_language_live_cgevljnuwm"(), "qti"."__external_scored_live_hkdona6cae"(), "qti"."__extractor_version_live_ibituntozj"(), "qti"."__feedback_type_live_5bk24dzjkj"(), "qti"."__interaction_kind_live_fjvhygyip3"(), "qti"."__interaction_type_live_tgalibqbie"(), "qti"."__item_trait_kind_live_37qqae5kgi"(), "qti"."__list_facet_live_7ww5pbhpp7"(), "qti"."__list_op_live_6mt4454sk3"(), "qti"."__list_text_field_live_y2y6jruhxy"(), "qti"."__list_time_field_live_aquzlmz2p6"(), "qti"."__media_absent_status_live_xpdgacq5cv"(), "qti"."__media_type_live_l5trs7as3x"(), "qti"."__media_verdict_live_5rrmnsexeg"(), "qti"."__metadata_facet_kind_live_kmmyjiludq"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__operand_kind_live_ofyxr6g3yt"(), "qti"."__put_outcome_live_3sh7bbxgqs"(), "qti"."__reference_attribute_live_fsy4vanfyf"(), "qti"."__reference_kind_live_riz4pvnlgm"(), "qti"."__reference_scope_live_no5dokh3vj"(), "qti"."__response_rename_kind_live_fxbwep3qsl"(), "qti"."__rubric_view_live_nekyz6to46"(), "qti"."__scope_kind_live_mil5cxoaxt"(), "qti"."__session_setting_live_plcdv3jfbv"(), "qti"."__slot_encoding_live_qlmdv7lilx"(), "qti"."__slot_fill_live_mzkm63ywor"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__structure_attribute_name_live_vlrqp2q2iz"(), "qti"."__structure_rule_kind_live_txeaj6dzoh"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__test_mode_kind_live_nch6w5mxl3"(), "qti"."__undelivered_rule_live_7mqzpctou7"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_ibheqfa3cu"(), "qti"."__version_content_live_6udry6z5l6"(), "qti"."__row_ogzdyii7fc"("qti"."__text_gkfqs6u7lv"), "qti"."__row_27ymjuxbxk"("qti"."__text_lnwt7qfxxr"), "qti"."__row_yrg6mxx4xk"("qti"."__text_rq2ysxttxs"), "qti"."__row_kyvufww7gf"("qti"."__text_my2el2mew7") TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) TO :"timeback_lists__metadata";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_traits", "timeback_stored", "timeback", "timeback_lists", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf", "__qti_traits_o56tos3buk", "__timeback_lists_lj42zjwums" TO :"timeback_lists__reader";

GRANT SELECT ON TABLE "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__timeback_stored_5mv5s6qngh"."body_content", "__timeback_stored_5mv5s6qngh"."body_slot", "__timeback_stored_5mv5s6qngh"."change_revision", "__qti_zik7jovgsm"."choice", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_zik7jovgsm"."content", "__timeback_stored_5mv5s6qngh"."content_json", "__timeback_stored_5mv5s6qngh"."content_raw_xml", "__timeback_zw7r6qzfuf"."current_change", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__qti_zik7jovgsm"."document_reference", "__timeback_stored_5mv5s6qngh"."document_version", "__timeback_stored_5mv5s6qngh"."feedback", "__timeback_stored_5mv5s6qngh"."feedback_question", "__timeback_stored_5mv5s6qngh"."feedback_question_withdrawn", "__timeback_stored_5mv5s6qngh"."feedback_text", "__timeback_stored_5mv5s6qngh"."feedback_withdrawn", "__qti_zik7jovgsm"."foreign_prefixed_read", "__timeback_stored_5mv5s6qngh"."gap_rename", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__timeback_stored_5mv5s6qngh"."json_slot", "__timeback_stored_5mv5s6qngh"."json_slot_media", "__qti_zik7jovgsm"."late_submission", "__timeback_zw7r6qzfuf"."live_entry", "__timeback_lists_lj42zjwums"."live_facet", "__timeback_zw7r6qzfuf"."live_feedback", "__timeback_lists_lj42zjwums"."live_owner", "__timeback_zw7r6qzfuf"."live_question_feedback", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__timeback_stored_5mv5s6qngh"."media_absent", "__timeback_stored_5mv5s6qngh"."media_address", "__timeback_stored_5mv5s6qngh"."media_content_name", "__timeback_stored_5mv5s6qngh"."media_file", "__qti_zik7jovgsm"."media_reference", "__timeback_stored_5mv5s6qngh"."media_url", "__timeback_stored_5mv5s6qngh"."metadata_facet", "__timeback_stored_5mv5s6qngh"."metadata_string", "__qti_zik7jovgsm"."min_time", "__timeback_stored_5mv5s6qngh"."module_path", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__timeback_stored_5mv5s6qngh"."put_attempt", "__timeback_stored_5mv5s6qngh"."reference_target", "__timeback_stored_5mv5s6qngh"."repaired_revision", "__timeback_stored_5mv5s6qngh"."response_rename", "__timeback_stored_5mv5s6qngh"."response_shape", "__timeback_stored_5mv5s6qngh"."response_value_shift", "__timeback_stored_5mv5s6qngh"."revision_floor", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__timeback_stored_5mv5s6qngh"."source_bytes", "__timeback_stored_5mv5s6qngh"."source_slot", "__timeback_stored_5mv5s6qngh"."structure_attribute", "__timeback_stored_5mv5s6qngh"."structure_item_ref", "__timeback_stored_5mv5s6qngh"."structure_nested_ref", "__timeback_stored_5mv5s6qngh"."structure_outcome", "__timeback_stored_5mv5s6qngh"."structure_part", "__timeback_stored_5mv5s6qngh"."structure_rule", "__timeback_stored_5mv5s6qngh"."structure_section", "__timeback_zw7r6qzfuf"."structured_test_part", "__timeback_zw7r6qzfuf"."structured_test_section", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__timeback_stored_5mv5s6qngh"."test_structure", "__timeback_stored_5mv5s6qngh"."test_tool", "__timeback_stored_5mv5s6qngh"."test_tools", "__timeback_stored_5mv5s6qngh"."title_bytes", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_interaction", "__timeback_stored_5mv5s6qngh"."version_item_count", "__timeback_stored_5mv5s6qngh"."version_item_type", "__timeback_stored_5mv5s6qngh"."version_json", "__timeback_stored_5mv5s6qngh"."version_listing", "__timeback_stored_5mv5s6qngh"."version_prompt", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_sent", "__timeback_stored_5mv5s6qngh"."version_test_mode" TO :"timeback_lists__reader";

GRANT SELECT ("document", "item", "item_package", "package", "path", "section", "start") ON TABLE "qti"."adaptive_pool_item" TO :"timeback_lists__reader";

GRANT SELECT ("href", "package", "path", "role", "section") ON TABLE "qti"."adaptive_ref" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "role", "section", "target") ON TABLE "qti"."adaptive_ref_target" TO :"timeback_lists__reader";

GRANT SELECT ("engine", "identifier", "package", "part", "path", "section") ON TABLE "qti"."adaptive_section" TO :"timeback_lists__reader";

GRANT SELECT ("body", "octets", "slots", "body_digest") ON TABLE "timeback_stored"."body_content" TO :"timeback_lists__reader";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "body_digest", "media_digest") ON TABLE "timeback_stored"."body_slot" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "floor", "revision", "seq", "source") ON TABLE "timeback_stored"."change_revision" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "interaction", "package", "path", "response_identifier", "start") ON TABLE "qti"."choice" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "forward", "fresh", "number", "old", "place", "renames", "response", "set", "shape") ON TABLE "timeback_stored"."choice_rename" TO :"timeback_lists__reader";

GRANT SELECT ("text", "digest", "octets") ON TABLE "qti"."content" TO :"timeback_lists__reader";

GRANT SELECT ("octets", "slots", "text", "xml_slots", "content_digest") ON TABLE "timeback_stored"."content_json" TO :"timeback_lists__reader";

GRANT SELECT ("content_digest", "place") ON TABLE "timeback_stored"."content_raw_xml" TO :"timeback_lists__reader";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") ON TABLE "timeback"."__stored_dqocumdrd6" TO :"timeback_lists__reader";

GRANT SELECT ("class_name", "element_children", "has_open_attribute", "language", "package", "path", "start") ON TABLE "qti"."custom_operator_call" TO :"timeback_lists__reader";

GRANT SELECT ("definition", "package", "path", "start") ON TABLE "qti"."custom_operator_definition" TO :"timeback_lists__reader";

GRANT SELECT ("all_members_base_value", "base_type", "cardinality", "kind", "operator", "package", "path", "rank", "start") ON TABLE "qti"."custom_operator_operand" TO :"timeback_lists__reader";

GRANT SELECT ("cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."declaration_name" TO :"timeback_lists__reader";

GRANT SELECT ("href", "mime_type", "package", "path", "start", "target") ON TABLE "qti"."digital_material" TO :"timeback_lists__reader";

GRANT SELECT ("digest", "extractor", "identifier", "package", "path", "root") ON TABLE "qti"."document" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "at", "created_at", "floor", "has_metadata", "has_owner", "has_tools", "metadata_seq", "owner_seq", "seq", "source", "standing", "tools_seq", "updated_at", "version", "prior") ON TABLE "timeback_stored"."document_change" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "identifier_folded", "name", "ordinal", "ordinal_floor") ON TABLE "timeback_stored"."document_key" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "seq", "strings", "value") ON TABLE "timeback_stored"."document_metadata" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "owner", "seq") ON TABLE "timeback_stored"."document_owner" TO :"timeback_lists__reader";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start") ON TABLE "qti"."document_reference" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "content", "number", "seq", "prior") ON TABLE "timeback_stored"."document_version" TO :"timeback_lists__reader";

GRANT SELECT ("created_at", "has_question", "identifier", "lesson_id", "ordinal", "ordinal_floor", "text_digest", "type", "updated_at", "user_id", "version") ON TABLE "timeback_stored"."feedback" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "ordinal", "question_id", "type") ON TABLE "timeback_stored"."feedback_question" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback_stored"."feedback_question_withdrawn" TO :"timeback_lists__reader";

GRANT SELECT ("text", "digest") ON TABLE "timeback_stored"."feedback_text" TO :"timeback_lists__reader";

GRANT SELECT ("at", "identifier", "ordinal") ON TABLE "timeback_stored"."feedback_withdrawn" TO :"timeback_lists__reader";

GRANT SELECT ("document", "identifier", "item_package", "member", "package", "path", "start") ON TABLE "qti"."foreign_prefixed_read" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "copy", "gap", "number", "place", "response") ON TABLE "timeback_stored"."gap_rename" TO :"timeback_lists__reader";

GRANT SELECT ("declaration_kind", "kind", "package", "path", "response_identifier", "start") ON TABLE "qti"."interaction" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_length" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_lines" TO :"timeback_lists__reader";

GRANT SELECT ("adaptive", "has_autoplay", "has_partial_credit", "has_template_processing", "package", "path", "root", "time_dependent") ON TABLE "qti"."item_mode" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "package", "path", "section", "start") ON TABLE "qti"."item_ref_section" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "start", "trait") ON TABLE "qti"."item_ref_trait" TO :"timeback_lists__reader";

GRANT SELECT ("document", "item_package", "package", "path", "start", "trait") ON TABLE "qti_traits"."__stored_ub2ta2fhfi" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "trait") ON TABLE "qti_traits"."__stored_b7lpi43anj" TO :"timeback_lists__reader";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "content_digest", "fill") ON TABLE "timeback_stored"."json_slot" TO :"timeback_lists__reader";

GRANT SELECT ("content_digest", "fill", "media_digest", "place") ON TABLE "timeback_stored"."json_slot_media" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."late_submission" TO :"timeback_lists__reader";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "identifier", "identifier_folded", "kind", "metadata_seq", "ordinal", "owner_seq", "title_folded", "title_order", "updated_at", "version") ON TABLE "timeback"."__stored_kdx3oittoi" TO :"timeback_lists__reader";

GRANT SELECT ("at", "created_at", "facet", "identifier", "kind", "ordinal", "title_folded", "title_order", "updated_at", "value", "value_digest") ON TABLE "timeback_lists"."__stored_pg4wshu53i" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "ordinal", "type") ON TABLE "timeback"."__stored_7vlqtmwgq3" TO :"timeback_lists__reader";

GRANT SELECT ("at", "created_at", "identifier", "kind", "ordinal", "owner", "owner_digest", "title_order", "updated_at") ON TABLE "timeback_lists"."__stored_yn4lqvjkqo" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback"."__stored_bbka6wu3ss" TO :"timeback_lists__reader";

GRANT SELECT ("attempts", "package", "path", "scope") ON TABLE "qti"."max_attempts" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."max_time" TO :"timeback_lists__reader";

GRANT SELECT ("media_digest", "media_type", "package", "path") ON TABLE "qti"."media" TO :"timeback_lists__reader";

GRANT SELECT ("status", "url_digest") ON TABLE "timeback_stored"."media_absent" TO :"timeback_lists__reader";

GRANT SELECT ("url", "verdict", "url_digest") ON TABLE "timeback_stored"."media_address" TO :"timeback_lists__reader";

GRANT SELECT ("content_name", "url_digest") ON TABLE "timeback_stored"."media_content_name" TO :"timeback_lists__reader";

GRANT SELECT ("extension", "media_digest") ON TABLE "timeback_stored"."media_file" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "target") ON TABLE "qti"."media_reference" TO :"timeback_lists__reader";

GRANT SELECT ("extension", "media_digest", "url_digest") ON TABLE "timeback_stored"."media_url" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "facet", "seq", "value") ON TABLE "timeback_stored"."metadata_facet" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "depth", "path", "place", "seq", "strings", "value", "value_digest") ON TABLE "timeback_stored"."metadata_string" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."min_time" TO :"timeback_lists__reader";

GRANT SELECT ("config_digest", "module", "path") ON TABLE "timeback_stored"."module_path" TO :"timeback_lists__reader";

GRANT SELECT ("declaration_kind", "package", "path", "start", "value") ON TABLE "qti"."normal_maximum" TO :"timeback_lists__reader";

GRANT SELECT ("kind", "operator", "package", "path", "rank", "text", "text_digest") ON TABLE "qti"."operand_literal" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "operator", "package", "path", "rank") ON TABLE "qti"."operand_variable" TO :"timeback_lists__reader";

GRANT SELECT ("declaration_kind", "package", "path", "scored_by", "start") ON TABLE "qti"."outcome_external_scored" TO :"timeback_lists__reader";

GRANT SELECT ("declaration_kind", "package", "path", "start") ON TABLE "qti"."outcome_hidden_from_candidate" TO :"timeback_lists__reader";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package" TO :"timeback_lists__reader";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package_manifest" TO :"timeback_lists__reader";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start", "target", "target_root") ON TABLE "qti"."packaged_reference" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "outcome") ON TABLE "timeback_stored"."put_attempt" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "name", "package", "path", "ref_kind", "scope", "start") ON TABLE "timeback_stored"."reference_target" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "seq") ON TABLE "timeback_stored"."repaired_revision" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "copy", "fresh", "number", "old", "place", "rename_kind", "renamed_responses") ON TABLE "timeback_stored"."response_rename" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "response", "shape") ON TABLE "timeback_stored"."response_shape" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "offset", "response") ON TABLE "timeback_stored"."response_value_shift" TO :"timeback_lists__reader";

GRANT SELECT ("feedback_ordinal", "floor", "ordinal", "source") ON TABLE "timeback_stored"."revision_floor" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "scope", "sole_view", "start", "view") ON TABLE "qti"."rubric_block_view" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "scope_kind", "start") ON TABLE "qti"."scope" TO :"timeback_lists__reader";

GRANT SELECT ("id", "package", "path", "start", "use", "view") ON TABLE "qti"."scorer_rubric" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "ordinal", "package", "part", "path", "scope_kind", "start") ON TABLE "qti"."section" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "section") ON TABLE "qti"."section_shuffle" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "scope", "setting", "value") ON TABLE "qti"."session_control" TO :"timeback_lists__reader";

GRANT SELECT ("bytes", "octets", "slots", "source") ON TABLE "timeback_stored"."source_bytes" TO :"timeback_lists__reader";

GRANT SELECT ("after", "encoding", "from", "octets", "place", "slots", "to", "media_digest", "source") ON TABLE "timeback_stored"."source_slot" TO :"timeback_lists__reader";

GRANT SELECT ("name", "package", "path", "scope_kind", "start", "value") ON TABLE "timeback_stored"."structure_attribute" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "name", "package", "part", "path", "place", "scope_kind", "section", "start") ON TABLE "timeback_stored"."structure_item_ref" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "section", "start") ON TABLE "timeback_stored"."structure_nested_ref" TO :"timeback_lists__reader";

GRANT SELECT ("json", "package", "path", "place", "prior") ON TABLE "timeback_stored"."structure_outcome" TO :"timeback_lists__reader";

GRANT SELECT ("package", "part", "path", "scope_kind", "start", "prior") ON TABLE "timeback_stored"."structure_part" TO :"timeback_lists__reader";

GRANT SELECT ("json", "owner", "owner_kind", "package", "path", "place", "rule", "prior") ON TABLE "timeback_stored"."structure_rule" TO :"timeback_lists__reader";

GRANT SELECT ("fixed", "ordinal", "package", "part", "part_start", "path", "required", "scope_kind", "start", "visible", "prior") ON TABLE "timeback_stored"."structure_section" TO :"timeback_lists__reader";

GRANT SELECT ("ordinal", "package", "path", "start") ON TABLE "timeback"."__stored_l4acmr55xi" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "start") ON TABLE "timeback"."__stored_pafa5soyjz" TO :"timeback_lists__reader";

GRANT SELECT ("package", "parent", "path", "section") ON TABLE "qti"."subsection" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "package", "path", "scope_kind", "start") ON TABLE "qti"."test_identifier" TO :"timeback_lists__reader";

GRANT SELECT ("document", "item", "item_package", "k", "kind", "name", "package", "part", "path", "root", "scope_kind", "section", "start") ON TABLE "qti"."test_member" TO :"timeback_lists__reader";

GRANT SELECT ("navigation", "ordinal", "package", "part", "parts", "path", "scope_kind", "start", "submission") ON TABLE "qti"."test_part" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "start", "title") ON TABLE "qti"."test_part_title" TO :"timeback_lists__reader";

GRANT SELECT ("package", "parts", "path", "root", "start", "test") ON TABLE "qti"."test_root" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "root") ON TABLE "timeback_stored"."test_structure" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "enabled", "place", "seq", "tool", "tools") ON TABLE "timeback_stored"."test_tool" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "seq", "tools") ON TABLE "timeback_stored"."test_tools" TO :"timeback_lists__reader";

GRANT SELECT ("bytes", "title_digest") ON TABLE "timeback_stored"."title_bytes" TO :"timeback_lists__reader";

GRANT SELECT ("base_type", "cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."typed_declaration_name" TO :"timeback_lists__reader";

GRANT SELECT ("kind", "package", "path", "start") ON TABLE "qti"."uncounting_end_attempt" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "rule") ON TABLE "qti"."undeliverable_test" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."unlimited_attempts" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "digest", "extractor", "name", "number", "package", "path", "renamed_responses", "renames", "repairs", "root_title_digest", "seq", "source", "source_identifier", "title_digest") ON TABLE "timeback_stored"."version_document" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "type") ON TABLE "timeback_stored"."version_interaction" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "items", "number") ON TABLE "timeback_stored"."version_item_count" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "item_type", "number") ON TABLE "timeback_stored"."version_item_type" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "body_digest", "content_digest", "number") ON TABLE "timeback_stored"."version_json" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "title_folded", "title_order") ON TABLE "timeback_stored"."version_listing" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "prompt_folded") ON TABLE "timeback_stored"."version_prompt" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "place", "repair", "repairs") ON TABLE "timeback_stored"."version_repair" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "number", "sent") ON TABLE "timeback_stored"."version_sent" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind", "mode", "number", "value") ON TABLE "timeback_stored"."version_test_mode" TO :"timeback_lists__reader";

GRANT SELECT ("package", "path") ON TABLE "qti"."__stored_ysotk5jeif" TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]), "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow_counts"(bigint[]) TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "qti"."__constant_623ogtd5je"(), "qti"."__constant_i5lxnnqky7"(), "qti"."__constant_r7o7uui5qg"(), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__change_source_names_6jvri2ycko"(), "qti"."__choice_set_names_vh62gyjx3v"(), "qti"."__choice_shape_names_uidhmopx56"(), "qti"."__declaration_kind_names_yiwglzlg2d"(), "qti"."__document_root_names_jdb4rqp27x"(), "qti"."__expression_language_names_zioejx5qtj"(), "qti"."__external_scored_names_xhglxmveve"(), "qti"."__extractor_version_names_pnqcma3e4l"(), "qti"."__feedback_type_names_rejsqw4nki"(), "qti"."__interaction_kind_names_biernh5uq4"(), "qti"."__interaction_type_names_ctnet3hbfk"(), "qti"."__item_trait_kind_names_yhb2a6fqe3"(), "qti"."__list_facet_names_abnd4qs7em"(), "qti"."__media_absent_status_names_iqkfrdkdni"(), "qti"."__media_type_names_gaxb6w3oiq"(), "qti"."__media_verdict_names_4wk6rwavwu"(), "qti"."__metadata_facet_kind_names_utvf4tnpa7"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__operand_kind_names_dn47h3wmpl"(), "qti"."__put_outcome_names_xa6y6svypk"(), "qti"."__reference_attribute_names_hv7jsu36dr"(), "qti"."__reference_kind_names_yak4namoam"(), "qti"."__reference_scope_names_dzxv6v5p64"(), "qti"."__response_rename_kind_names_vx6ngga6gj"(), "qti"."__rubric_view_names_dyj7dabngc"(), "qti"."__scope_kind_names_bcrdohbnnq"(), "qti"."__session_setting_names_xrazri4wsi"(), "qti"."__slot_encoding_names_givemixcvl"(), "qti"."__slot_fill_names_gpl3326ywy"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__structure_attribute_name_names_o5nq2vvjsy"(), "qti"."__structure_rule_kind_names_dxzib6afnh"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__test_mode_kind_names_3sbsgkatp3"(), "qti"."__undelivered_rule_names_bany6vjikt"(), "qti"."__value_base_names_5tawyqpwn3"(), "qti"."__value_cardinality_names_3fmd3gwck2"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__change_source_live_veygudovff"(), "qti"."__choice_set_live_2ile3rojqi"(), "qti"."__choice_shape_live_yklc7ovt74"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_root_live_jlmhihohb4"(), "qti"."__expression_language_live_cgevljnuwm"(), "qti"."__external_scored_live_hkdona6cae"(), "qti"."__extractor_version_live_ibituntozj"(), "qti"."__feedback_type_live_5bk24dzjkj"(), "qti"."__interaction_kind_live_fjvhygyip3"(), "qti"."__interaction_type_live_tgalibqbie"(), "qti"."__item_trait_kind_live_37qqae5kgi"(), "qti"."__list_facet_live_7ww5pbhpp7"(), "qti"."__list_op_live_6mt4454sk3"(), "qti"."__list_text_field_live_y2y6jruhxy"(), "qti"."__list_time_field_live_aquzlmz2p6"(), "qti"."__media_absent_status_live_xpdgacq5cv"(), "qti"."__media_type_live_l5trs7as3x"(), "qti"."__media_verdict_live_5rrmnsexeg"(), "qti"."__metadata_facet_kind_live_kmmyjiludq"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__operand_kind_live_ofyxr6g3yt"(), "qti"."__put_outcome_live_3sh7bbxgqs"(), "qti"."__reference_attribute_live_fsy4vanfyf"(), "qti"."__reference_kind_live_riz4pvnlgm"(), "qti"."__reference_scope_live_no5dokh3vj"(), "qti"."__response_rename_kind_live_fxbwep3qsl"(), "qti"."__rubric_view_live_nekyz6to46"(), "qti"."__scope_kind_live_mil5cxoaxt"(), "qti"."__session_setting_live_plcdv3jfbv"(), "qti"."__slot_encoding_live_qlmdv7lilx"(), "qti"."__slot_fill_live_mzkm63ywor"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__structure_attribute_name_live_vlrqp2q2iz"(), "qti"."__structure_rule_kind_live_txeaj6dzoh"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__test_mode_kind_live_nch6w5mxl3"(), "qti"."__undelivered_rule_live_7mqzpctou7"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_ibheqfa3cu"(), "qti"."__version_content_live_6udry6z5l6"() TO :"timeback_lists__reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback_lists__timeback_loader_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__timeback_loader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback_lists__timeback_metadata_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__timeback_metadata_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback_lists__timeback_reader_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__timeback_reader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback_lists__timeback_writer_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__timeback_writer_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_traits", "timeback_stored", "timeback", "timeback_lists", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf", "__qti_traits_o56tos3buk", "__timeback_lists_lj42zjwums" TO :"timeback_lists__writer";

GRANT SELECT ON TABLE "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__timeback_stored_5mv5s6qngh"."body_content", "__timeback_stored_5mv5s6qngh"."body_slot", "__timeback_stored_5mv5s6qngh"."change_revision", "__qti_zik7jovgsm"."choice", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_zik7jovgsm"."content", "__timeback_stored_5mv5s6qngh"."content_json", "__timeback_stored_5mv5s6qngh"."content_raw_xml", "__timeback_zw7r6qzfuf"."current_change", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__qti_zik7jovgsm"."document_reference", "__timeback_stored_5mv5s6qngh"."document_version", "__timeback_stored_5mv5s6qngh"."feedback", "__timeback_stored_5mv5s6qngh"."feedback_question", "__timeback_stored_5mv5s6qngh"."feedback_question_withdrawn", "__timeback_stored_5mv5s6qngh"."feedback_text", "__timeback_stored_5mv5s6qngh"."feedback_withdrawn", "__qti_zik7jovgsm"."foreign_prefixed_read", "__timeback_stored_5mv5s6qngh"."gap_rename", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__timeback_stored_5mv5s6qngh"."json_slot", "__timeback_stored_5mv5s6qngh"."json_slot_media", "__qti_zik7jovgsm"."late_submission", "__timeback_zw7r6qzfuf"."live_entry", "__timeback_lists_lj42zjwums"."live_facet", "__timeback_zw7r6qzfuf"."live_feedback", "__timeback_lists_lj42zjwums"."live_owner", "__timeback_zw7r6qzfuf"."live_question_feedback", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__timeback_stored_5mv5s6qngh"."media_absent", "__timeback_stored_5mv5s6qngh"."media_address", "__timeback_stored_5mv5s6qngh"."media_content_name", "__timeback_stored_5mv5s6qngh"."media_file", "__qti_zik7jovgsm"."media_reference", "__timeback_stored_5mv5s6qngh"."media_url", "__timeback_stored_5mv5s6qngh"."metadata_facet", "__timeback_stored_5mv5s6qngh"."metadata_string", "__qti_zik7jovgsm"."min_time", "__timeback_stored_5mv5s6qngh"."module_path", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__timeback_stored_5mv5s6qngh"."put_attempt", "__timeback_stored_5mv5s6qngh"."reference_target", "__timeback_stored_5mv5s6qngh"."repaired_revision", "__timeback_stored_5mv5s6qngh"."response_rename", "__timeback_stored_5mv5s6qngh"."response_shape", "__timeback_stored_5mv5s6qngh"."response_value_shift", "__timeback_stored_5mv5s6qngh"."revision_floor", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__timeback_stored_5mv5s6qngh"."source_bytes", "__timeback_stored_5mv5s6qngh"."source_slot", "__timeback_stored_5mv5s6qngh"."structure_attribute", "__timeback_stored_5mv5s6qngh"."structure_item_ref", "__timeback_stored_5mv5s6qngh"."structure_nested_ref", "__timeback_stored_5mv5s6qngh"."structure_outcome", "__timeback_stored_5mv5s6qngh"."structure_part", "__timeback_stored_5mv5s6qngh"."structure_rule", "__timeback_stored_5mv5s6qngh"."structure_section", "__timeback_zw7r6qzfuf"."structured_test_part", "__timeback_zw7r6qzfuf"."structured_test_section", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__timeback_stored_5mv5s6qngh"."test_structure", "__timeback_stored_5mv5s6qngh"."test_tool", "__timeback_stored_5mv5s6qngh"."test_tools", "__timeback_stored_5mv5s6qngh"."title_bytes", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_interaction", "__timeback_stored_5mv5s6qngh"."version_item_count", "__timeback_stored_5mv5s6qngh"."version_item_type", "__timeback_stored_5mv5s6qngh"."version_json", "__timeback_stored_5mv5s6qngh"."version_listing", "__timeback_stored_5mv5s6qngh"."version_prompt", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_sent", "__timeback_stored_5mv5s6qngh"."version_test_mode" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_pool_item" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_ref" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_ref_target" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_section" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."body_content" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."body_slot" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."change_revision" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."choice" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."choice_rename" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."content" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."content_json" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."content_raw_xml" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_call" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_definition" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_operand" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."declaration_name" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."digital_material" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."document" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_change" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_key" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_metadata" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_owner" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."document_reference" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_version" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_question" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_question_withdrawn" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_text" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."feedback_withdrawn" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."foreign_prefixed_read" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."gap_rename" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."interaction" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_expected_length" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_expected_lines" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."item_mode" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_section" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_trait" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."json_slot" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."json_slot_media" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."late_submission" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."max_attempts" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."max_time" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."media" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_absent" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_address" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_content_name" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_file" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."media_reference" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_url" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."metadata_facet" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."metadata_string" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."min_time" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."module_path" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."normal_maximum" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."operand_literal" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."operand_variable" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."outcome_external_scored" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."outcome_hidden_from_candidate" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."package" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."package_manifest" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."packaged_reference" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."put_attempt" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."reference_target" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."repaired_revision" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."response_rename" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."response_shape" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."response_value_shift" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."revision_floor" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."rubric_block_view" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."scope" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."scorer_rubric" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."section" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."section_shuffle" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."session_control" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."source_bytes" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."source_slot" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_attribute" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_item_ref" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_nested_ref" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_outcome" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_part" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_rule" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."structure_section" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."subsection" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."test_identifier" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."test_member" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."test_part" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."test_part_title" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."test_root" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."test_structure" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."test_tool" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."test_tools" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."title_bytes" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."typed_declaration_name" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."uncounting_end_attempt" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."undeliverable_test" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "qti"."unlimited_attempts" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_document" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_interaction" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_item_count" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_item_type" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_json" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_listing" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_prompt" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_repair" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_sent" TO :"timeback_lists__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_test_mode" TO :"timeback_lists__writer";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "has_tools", "identifier", "kind", "metadata_seq", "owner_seq", "revision", "seq", "standing", "tools_seq", "updated_at", "version") ON TABLE "timeback"."__stored_dqocumdrd6" TO :"timeback_lists__writer";

GRANT SELECT ("document", "item_package", "package", "path", "start", "trait") ON TABLE "qti_traits"."__stored_ub2ta2fhfi" TO :"timeback_lists__writer";

GRANT SELECT ("package", "path", "trait") ON TABLE "qti_traits"."__stored_b7lpi43anj" TO :"timeback_lists__writer";

GRANT SELECT ("at", "created_at", "has_metadata", "has_owner", "identifier", "identifier_folded", "kind", "metadata_seq", "ordinal", "owner_seq", "title_folded", "title_order", "updated_at", "version") ON TABLE "timeback"."__stored_kdx3oittoi" TO :"timeback_lists__writer";

GRANT SELECT ("at", "created_at", "facet", "identifier", "kind", "ordinal", "title_folded", "title_order", "updated_at", "value", "value_digest") ON TABLE "timeback_lists"."__stored_pg4wshu53i" TO :"timeback_lists__writer";

GRANT SELECT ("identifier", "ordinal", "type") ON TABLE "timeback"."__stored_7vlqtmwgq3" TO :"timeback_lists__writer";

GRANT SELECT ("at", "created_at", "identifier", "kind", "ordinal", "owner", "owner_digest", "title_order", "updated_at") ON TABLE "timeback_lists"."__stored_yn4lqvjkqo" TO :"timeback_lists__writer";

GRANT SELECT ("identifier", "ordinal", "question_id") ON TABLE "timeback"."__stored_bbka6wu3ss" TO :"timeback_lists__writer";

GRANT SELECT ("ordinal", "package", "path", "start") ON TABLE "timeback"."__stored_l4acmr55xi" TO :"timeback_lists__writer";

GRANT SELECT ("package", "path", "start") ON TABLE "timeback"."__stored_pafa5soyjz" TO :"timeback_lists__writer";

GRANT SELECT ("package", "path") ON TABLE "qti"."__stored_ysotk5jeif" TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]), "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__borrow_counts"(bigint[]) TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__constant_623ogtd5je"(), "qti"."__constant_i5lxnnqky7"(), "qti"."__constant_r7o7uui5qg"(), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__change_source_names_6jvri2ycko"(), "qti"."__choice_set_names_vh62gyjx3v"(), "qti"."__choice_shape_names_uidhmopx56"(), "qti"."__declaration_kind_names_yiwglzlg2d"(), "qti"."__document_root_names_jdb4rqp27x"(), "qti"."__expression_language_names_zioejx5qtj"(), "qti"."__external_scored_names_xhglxmveve"(), "qti"."__extractor_version_names_pnqcma3e4l"(), "qti"."__feedback_type_names_rejsqw4nki"(), "qti"."__interaction_kind_names_biernh5uq4"(), "qti"."__interaction_type_names_ctnet3hbfk"(), "qti"."__item_trait_kind_names_yhb2a6fqe3"(), "qti"."__list_facet_names_abnd4qs7em"(), "qti"."__media_absent_status_names_iqkfrdkdni"(), "qti"."__media_type_names_gaxb6w3oiq"(), "qti"."__media_verdict_names_4wk6rwavwu"(), "qti"."__metadata_facet_kind_names_utvf4tnpa7"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__operand_kind_names_dn47h3wmpl"(), "qti"."__put_outcome_names_xa6y6svypk"(), "qti"."__reference_attribute_names_hv7jsu36dr"(), "qti"."__reference_kind_names_yak4namoam"(), "qti"."__reference_scope_names_dzxv6v5p64"(), "qti"."__response_rename_kind_names_vx6ngga6gj"(), "qti"."__rubric_view_names_dyj7dabngc"(), "qti"."__scope_kind_names_bcrdohbnnq"(), "qti"."__session_setting_names_xrazri4wsi"(), "qti"."__slot_encoding_names_givemixcvl"(), "qti"."__slot_fill_names_gpl3326ywy"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__structure_attribute_name_names_o5nq2vvjsy"(), "qti"."__structure_rule_kind_names_dxzib6afnh"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__test_mode_kind_names_3sbsgkatp3"(), "qti"."__undelivered_rule_names_bany6vjikt"(), "qti"."__value_base_names_5tawyqpwn3"(), "qti"."__value_cardinality_names_3fmd3gwck2"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__change_source_live_veygudovff"(), "qti"."__choice_set_live_2ile3rojqi"(), "qti"."__choice_shape_live_yklc7ovt74"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_root_live_jlmhihohb4"(), "qti"."__expression_language_live_cgevljnuwm"(), "qti"."__external_scored_live_hkdona6cae"(), "qti"."__extractor_version_live_ibituntozj"(), "qti"."__feedback_type_live_5bk24dzjkj"(), "qti"."__interaction_kind_live_fjvhygyip3"(), "qti"."__interaction_type_live_tgalibqbie"(), "qti"."__item_trait_kind_live_37qqae5kgi"(), "qti"."__list_facet_live_7ww5pbhpp7"(), "qti"."__list_op_live_6mt4454sk3"(), "qti"."__list_text_field_live_y2y6jruhxy"(), "qti"."__list_time_field_live_aquzlmz2p6"(), "qti"."__media_absent_status_live_xpdgacq5cv"(), "qti"."__media_type_live_l5trs7as3x"(), "qti"."__media_verdict_live_5rrmnsexeg"(), "qti"."__metadata_facet_kind_live_kmmyjiludq"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__operand_kind_live_ofyxr6g3yt"(), "qti"."__put_outcome_live_3sh7bbxgqs"(), "qti"."__reference_attribute_live_fsy4vanfyf"(), "qti"."__reference_kind_live_riz4pvnlgm"(), "qti"."__reference_scope_live_no5dokh3vj"(), "qti"."__response_rename_kind_live_fxbwep3qsl"(), "qti"."__rubric_view_live_nekyz6to46"(), "qti"."__scope_kind_live_mil5cxoaxt"(), "qti"."__session_setting_live_plcdv3jfbv"(), "qti"."__slot_encoding_live_qlmdv7lilx"(), "qti"."__slot_fill_live_mzkm63ywor"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__structure_attribute_name_live_vlrqp2q2iz"(), "qti"."__structure_rule_kind_live_txeaj6dzoh"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__test_mode_kind_live_nch6w5mxl3"(), "qti"."__undelivered_rule_live_7mqzpctou7"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_ibheqfa3cu"(), "qti"."__version_content_live_6udry6z5l6"(), "qti"."__row_k6nr22ncbz"("qti"."__text_r4xjke3ypi"), "qti"."__row_aljrpkxk2j"("qti"."__text_otlzqfgi2h"), "qti"."__row_ogzdyii7fc"("qti"."__text_gkfqs6u7lv"), "qti"."__row_lsejgdgypl"("qti"."__text_lrmd2myv2u"), "qti"."__row_27ymjuxbxk"("qti"."__text_lnwt7qfxxr"), "qti"."__row_umdufzhro6"("qti"."__text_wbzfh3hlph"), "qti"."__row_ufvgqluvhw"("qti"."__text_avfs7tfm26"), "qti"."__row_yrg6mxx4xk"("qti"."__text_rq2ysxttxs"), "qti"."__row_n5fq2vyhfe"("qti"."__text_pitlhzcjbk"), "qti"."__row_yn4nmfezbc"("qti"."__text_viybvx6n34"), "qti"."__row_4br4qpfq2v"("qti"."__text_rxh6ocower"), "qti"."__row_mw47szc45z"("qti"."__text_mb4mzfzd2y"), "qti"."__row_klin5ldi6k"("qti"."__text_tyirqatj7j"), "qti"."__row_527usi4hoi"("qti"."__text_bjfxs3mdq2"), "qti"."__row_xa7j7w2ppi"("qti"."__text_r56z55hzo2"), "qti"."__row_vvcq7hbmas"("qti"."__text_jxk56jn7en"), "qti"."__row_qmjnjzfxhg"("qti"."reference_kind", "qti"."document_root"), "qti"."__row_qzrz3uplbr"("qti"."__text_hyov7n5kkc"), "qti"."__row_zjpbck6bdo"("qti"."__text_m67ef6lq5w"), "qti"."__row_kbpnlsq6rp"("qti"."__text_vg6ns7axef"), "qti"."__row_ff7tcfxrf7"("qti"."__text_223td4tbse"), "qti"."__row_kyvufww7gf"("qti"."__text_my2el2mew7") TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) TO :"timeback_lists__writer";

GRANT SELECT ON TABLE "qti"."__ledger", "qti"."__ledger_head" TO :"timeback_lists__timeback_loader_app", :"timeback_lists__timeback_metadata_app", :"timeback_lists__timeback_reader_app", :"timeback_lists__timeback_writer_app";

ALTER ROLE :"timeback_lists__timeback_loader_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"timeback_lists__timeback_loader_app" SET extra_float_digits = '1';

ALTER ROLE :"timeback_lists__timeback_loader_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"timeback_lists__timeback_loader_app" SET bytea_output = 'hex';

ALTER ROLE :"timeback_lists__timeback_loader_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_loader_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_loader_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_loader_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"timeback_lists__timeback_loader_app" SET transaction_timeout = 48320;

ALTER ROLE :"timeback_lists__timeback_loader_app" SET idle_in_transaction_session_timeout = 48319;

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET extra_float_digits = '1';

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET bytea_output = 'hex';

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET transaction_timeout = 1617216;

ALTER ROLE :"timeback_lists__timeback_metadata_app" SET idle_in_transaction_session_timeout = 1617215;

ALTER ROLE :"timeback_lists__timeback_reader_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"timeback_lists__timeback_reader_app" SET extra_float_digits = '1';

ALTER ROLE :"timeback_lists__timeback_reader_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"timeback_lists__timeback_reader_app" SET bytea_output = 'hex';

ALTER ROLE :"timeback_lists__timeback_reader_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_reader_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_reader_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_reader_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"timeback_lists__timeback_reader_app" SET transaction_timeout = 16930;

ALTER ROLE :"timeback_lists__timeback_reader_app" SET idle_in_transaction_session_timeout = 16929;

ALTER ROLE :"timeback_lists__timeback_writer_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"timeback_lists__timeback_writer_app" SET extra_float_digits = '1';

ALTER ROLE :"timeback_lists__timeback_writer_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"timeback_lists__timeback_writer_app" SET bytea_output = 'hex';

ALTER ROLE :"timeback_lists__timeback_writer_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_writer_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_writer_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"timeback_lists__timeback_writer_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"timeback_lists__timeback_writer_app" SET transaction_timeout = 44327;

ALTER ROLE :"timeback_lists__timeback_writer_app" SET idle_in_transaction_session_timeout = 44326;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "qti", "qti_traits", "timeback_stored", "timeback", "timeback_lists", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf", "__qti_traits_o56tos3buk", "__timeback_lists_lj42zjwums" FROM PUBLIC;

REVOKE ALL ON TABLE "qti"."adaptive_pool_item", "qti"."adaptive_ref", "qti"."adaptive_ref_target", "qti"."adaptive_section", "timeback_stored"."body_content", "timeback_stored"."body_slot", "timeback_stored"."change_revision", "qti"."choice", "timeback_stored"."choice_rename", "qti"."content", "timeback_stored"."content_json", "timeback_stored"."content_raw_xml", "qti"."custom_operator_call", "qti"."custom_operator_definition", "qti"."custom_operator_operand", "qti"."declaration_name", "qti"."digital_material", "qti"."document", "timeback_stored"."document_change", "timeback_stored"."document_key", "timeback_stored"."document_metadata", "timeback_stored"."document_owner", "qti"."document_reference", "timeback_stored"."document_version", "timeback_stored"."feedback", "timeback_stored"."feedback_question", "timeback_stored"."feedback_question_withdrawn", "timeback_stored"."feedback_text", "timeback_stored"."feedback_withdrawn", "qti"."foreign_prefixed_read", "timeback_stored"."gap_rename", "qti"."interaction", "qti"."interaction_expected_length", "qti"."interaction_expected_lines", "qti"."item_mode", "qti"."item_ref_section", "qti"."item_ref_trait", "timeback_stored"."json_slot", "timeback_stored"."json_slot_media", "qti"."late_submission", "qti"."max_attempts", "qti"."max_time", "qti"."media", "timeback_stored"."media_absent", "timeback_stored"."media_address", "timeback_stored"."media_content_name", "timeback_stored"."media_file", "qti"."media_reference", "timeback_stored"."media_url", "timeback_stored"."metadata_facet", "timeback_stored"."metadata_string", "qti"."min_time", "timeback_stored"."module_path", "qti"."normal_maximum", "qti"."operand_literal", "qti"."operand_variable", "qti"."outcome_external_scored", "qti"."outcome_hidden_from_candidate", "qti"."package", "qti"."package_manifest", "qti"."packaged_reference", "timeback_stored"."put_attempt", "timeback_stored"."reference_target", "timeback_stored"."repaired_revision", "timeback_stored"."response_rename", "timeback_stored"."response_shape", "timeback_stored"."response_value_shift", "timeback_stored"."revision_floor", "qti"."rubric_block_view", "qti"."scope", "qti"."scorer_rubric", "qti"."section", "qti"."section_shuffle", "qti"."session_control", "timeback_stored"."source_bytes", "timeback_stored"."source_slot", "timeback_stored"."structure_attribute", "timeback_stored"."structure_item_ref", "timeback_stored"."structure_nested_ref", "timeback_stored"."structure_outcome", "timeback_stored"."structure_part", "timeback_stored"."structure_rule", "timeback_stored"."structure_section", "qti"."subsection", "qti"."test_identifier", "qti"."test_member", "qti"."test_part", "qti"."test_part_title", "qti"."test_root", "timeback_stored"."test_structure", "timeback_stored"."test_tool", "timeback_stored"."test_tools", "timeback_stored"."title_bytes", "qti"."typed_declaration_name", "qti"."uncounting_end_attempt", "qti"."undeliverable_test", "qti"."unlimited_attempts", "timeback_stored"."version_document", "timeback_stored"."version_interaction", "timeback_stored"."version_item_count", "timeback_stored"."version_item_type", "timeback_stored"."version_json", "timeback_stored"."version_listing", "timeback_stored"."version_prompt", "timeback_stored"."version_repair", "timeback_stored"."version_sent", "timeback_stored"."version_test_mode", "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__timeback_stored_5mv5s6qngh"."body_content", "__timeback_stored_5mv5s6qngh"."body_slot", "__timeback_stored_5mv5s6qngh"."change_revision", "__qti_zik7jovgsm"."choice", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_zik7jovgsm"."content", "__timeback_stored_5mv5s6qngh"."content_json", "__timeback_stored_5mv5s6qngh"."content_raw_xml", "__timeback_zw7r6qzfuf"."current_change", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__qti_zik7jovgsm"."document_reference", "__timeback_stored_5mv5s6qngh"."document_version", "__timeback_stored_5mv5s6qngh"."feedback", "__timeback_stored_5mv5s6qngh"."feedback_question", "__timeback_stored_5mv5s6qngh"."feedback_question_withdrawn", "__timeback_stored_5mv5s6qngh"."feedback_text", "__timeback_stored_5mv5s6qngh"."feedback_withdrawn", "__qti_zik7jovgsm"."foreign_prefixed_read", "__timeback_stored_5mv5s6qngh"."gap_rename", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__timeback_stored_5mv5s6qngh"."json_slot", "__timeback_stored_5mv5s6qngh"."json_slot_media", "__qti_zik7jovgsm"."late_submission", "__timeback_zw7r6qzfuf"."live_entry", "__timeback_lists_lj42zjwums"."live_facet", "__timeback_zw7r6qzfuf"."live_feedback", "__timeback_lists_lj42zjwums"."live_owner", "__timeback_zw7r6qzfuf"."live_question_feedback", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__timeback_stored_5mv5s6qngh"."media_absent", "__timeback_stored_5mv5s6qngh"."media_address", "__timeback_stored_5mv5s6qngh"."media_content_name", "__timeback_stored_5mv5s6qngh"."media_file", "__qti_zik7jovgsm"."media_reference", "__timeback_stored_5mv5s6qngh"."media_url", "__timeback_stored_5mv5s6qngh"."metadata_facet", "__timeback_stored_5mv5s6qngh"."metadata_string", "__qti_zik7jovgsm"."min_time", "__timeback_stored_5mv5s6qngh"."module_path", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__timeback_stored_5mv5s6qngh"."put_attempt", "__timeback_stored_5mv5s6qngh"."reference_target", "__timeback_stored_5mv5s6qngh"."repaired_revision", "__timeback_stored_5mv5s6qngh"."response_rename", "__timeback_stored_5mv5s6qngh"."response_shape", "__timeback_stored_5mv5s6qngh"."response_value_shift", "__timeback_stored_5mv5s6qngh"."revision_floor", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__timeback_stored_5mv5s6qngh"."source_bytes", "__timeback_stored_5mv5s6qngh"."source_slot", "__timeback_stored_5mv5s6qngh"."structure_attribute", "__timeback_stored_5mv5s6qngh"."structure_item_ref", "__timeback_stored_5mv5s6qngh"."structure_nested_ref", "__timeback_stored_5mv5s6qngh"."structure_outcome", "__timeback_stored_5mv5s6qngh"."structure_part", "__timeback_stored_5mv5s6qngh"."structure_rule", "__timeback_stored_5mv5s6qngh"."structure_section", "__timeback_zw7r6qzfuf"."structured_test_part", "__timeback_zw7r6qzfuf"."structured_test_section", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__timeback_stored_5mv5s6qngh"."test_structure", "__timeback_stored_5mv5s6qngh"."test_tool", "__timeback_stored_5mv5s6qngh"."test_tools", "__timeback_stored_5mv5s6qngh"."title_bytes", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_interaction", "__timeback_stored_5mv5s6qngh"."version_item_count", "__timeback_stored_5mv5s6qngh"."version_item_type", "__timeback_stored_5mv5s6qngh"."version_json", "__timeback_stored_5mv5s6qngh"."version_listing", "__timeback_stored_5mv5s6qngh"."version_prompt", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_sent", "__timeback_stored_5mv5s6qngh"."version_test_mode" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__domain_4rhue24ldm", "qti"."__domain_n5ybp26a7w", "qti"."__param_before_g7bjzqbpq4", "qti"."__param_before_vcjbkfbt7z", "qti"."__param_choice_renames_fresh_uoxmnfyffh", "qti"."__param_choice_renames_old_cr4kgtb57j", "qti"."__param_choice_renames_response_bcp5yftius", "qti"."__param_edits_identifier_cpb4paegsa", "qti"."__param_from_pcklrh7kt5", "qti"."__param_from_sia7rj4gen", "qti"."__param_gap_renames_copy_cbldegg7b5", "qti"."__param_gap_renames_gap_pm5vbblemh", "qti"."__param_gap_renames_response_6a4bp2z3mz", "qti"."__param_identifier_dthpwtwmrz", "qti"."__param_identifier_fleknwjj5i", "qti"."__param_identifier_folded_5vveycpana", "qti"."__param_item_facets_value_2imbrgqkd7", "qti"."__param_keys_identifier_7uk6zancbx", "qti"."__param_keys_identifier_muebfg6utc", "qti"."__param_lesson_id_4grypfteav", "qti"."__param_meta_all_ne_path_72xqqmnfu6", "qti"."__param_meta_all_ne_value_f3evds2taa", "qti"."__param_meta_all_path_nd2szxp5tc", "qti"."__param_meta_all_value_ul3csuoqpe", "qti"."__param_meta_any_ne_path_yoymyvm5wn", "qti"."__param_meta_any_ne_value_3ptdwp542x", "qti"."__param_meta_any_path_6dznzdndki", "qti"."__param_meta_any_value_slw66iy6lm", "qti"."__param_metadata_facets_value_6rojxq5dd3", "qti"."__param_metadata_strings_path_2qqagrt5vt", "qti"."__param_metadata_strings_value_glkbnbzsce", "qti"."__param_modes_value_7hevdh6r3r", "qti"."__param_name_7e7yfys22u", "qti"."__param_names_content_name_dnhxfygk4m", "qti"."__param_owner_deucchhnox", "qti"."__param_path_4s4jbldsvw", "qti"."__param_path_zi2stbqwig", "qti"."__param_prompts_term_fdipgblwgh", "qti"."__param_question_id_7ahb5xvb36", "qti"."__param_questions_question_id_wmxoatjiew", "qti"."__param_response_renames_fresh_hfg7a7lme7", "qti"."__param_response_renames_old_dthhidjdhm", "qti"."__param_response_shapes_response_6fbu7x26gh", "qti"."__param_response_shifts_response_acl7btbyqs", "qti"."__param_sent_key_2kpaiinqn6", "qti"."__param_sent_keys_identifier_u5ric7axhd", "qti"."__param_sent_keys_key_774uqev3ef", "qti"."__param_set_metadata_value_blsiye3hnr", "qti"."__param_source_identifier_bfjevmwxwk", "qti"."__param_subject_subject_gz36mjtcx3", "qti"."__param_term_pg34woqklt", "qti"."__param_test_tools_tool_eucjt5jj27", "qti"."__param_text_all_ne_value_zf74x4x2is", "qti"."__param_text_all_value_6lz6ds4nfa", "qti"."__param_text_any_ne_value_fqap2jhwwa", "qti"."__param_text_any_value_5jkuxnsjpm", "qti"."__param_title_folded_smwpxm44b7", "qti"."__param_title_order_2behlaoffs", "qti"."__param_user_id_umxafpcg25", "qti"."__param_value_62vtoenbmj", "qti"."__param_value_ki4663ewye", "qti"."__param_version_item_type_item_type_uqohdikrkk", "qti"."__param_version_prompt_prompt_folded_h54pcjndgm", "qti"."__param_version_repairs_repair_szkdqqlmsi", "qti"."__param_version_test_modes_value_vtri7l46me", "qti"."__sha256", "qti"."__text_223td4tbse", "qti"."__text_4mr7cxz3mp", "qti"."__text_avfs7tfm26", "qti"."__text_biufq35fez", "qti"."__text_bjfxs3mdq2", "qti"."__text_gkfqs6u7lv", "qti"."__text_hukpkp6zfi", "qti"."__text_hyov7n5kkc", "qti"."__text_iiclq33jga", "qti"."__text_jxk56jn7en", "qti"."__text_lnwt7qfxxr", "qti"."__text_lrmd2myv2u", "qti"."__text_m67ef6lq5w", "qti"."__text_mb4mzfzd2y", "qti"."__text_mcueyxbyk2", "qti"."__text_my2el2mew7", "qti"."__text_otlzqfgi2h", "qti"."__text_pitlhzcjbk", "qti"."__text_r4xjke3ypi", "qti"."__text_r56z55hzo2", "qti"."__text_rq2ysxttxs", "qti"."__text_rxh6ocower", "qti"."__text_sirotaokjh", "qti"."__text_tyirqatj7j", "qti"."__text_vg6ns7axef", "qti"."__text_viybvx6n34", "qti"."__text_wbzfh3hlph", "qti"."adaptive_ref_role", "qti"."base_type", "qti"."cardinality", "qti"."declaration_kind", "qti"."document_root", "qti"."expression_language", "qti"."external_scored", "qti"."extractor_version", "qti"."interaction_kind", "qti"."item_trait_kind", "qti"."media_type", "qti"."navigation_mode", "qti"."operand_kind", "qti"."reference_attribute", "qti"."reference_kind", "qti"."reference_scope", "qti"."rubric_view", "qti"."scope_kind", "qti"."session_setting", "qti"."submission_mode", "qti"."undelivered_rule", "qti"."value_base", "qti"."value_cardinality", "timeback_stored"."change_source", "timeback_stored"."choice_set", "timeback_stored"."choice_shape", "timeback_stored"."feedback_type", "timeback_stored"."interaction_type", "timeback_stored"."list_facet", "timeback_stored"."list_op", "timeback_stored"."list_text_field", "timeback_stored"."list_time_field", "timeback_stored"."media_absent_status", "timeback_stored"."media_verdict", "timeback_stored"."metadata_facet_kind", "timeback_stored"."put_outcome", "timeback_stored"."response_rename_kind", "timeback_stored"."slot_encoding", "timeback_stored"."slot_fill", "timeback_stored"."standing", "timeback_stored"."structure_attribute_name", "timeback_stored"."structure_rule_kind", "timeback_stored"."test_mode_kind", "timeback_stored"."version_content" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_traits" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_traits" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback_stored" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback_stored" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback_lists" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback_lists" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TYPES FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__ledger_file_name" FROM PUBLIC;

COMMENT ON SCHEMA "__qti_zik7jovgsm" IS 'whole views of schema qti';

COMMENT ON SCHEMA "__qti_traits_o56tos3buk" IS 'whole views of schema qti_traits';

COMMENT ON SCHEMA "__timeback_zw7r6qzfuf" IS 'whole views of schema timeback';

COMMENT ON SCHEMA "__timeback_lists_lj42zjwums" IS 'whole views of schema timeback_lists';

COMMENT ON SCHEMA "__timeback_stored_5mv5s6qngh" IS 'whole views of schema timeback_stored';
