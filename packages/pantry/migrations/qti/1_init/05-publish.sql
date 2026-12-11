CREATE PUBLICATION "__live_lxch3umxkh"
  FOR TABLE "qti"."package" ("package"), "qti"."__ledger", "qti"."__ledger_files"
  WITH (publish_generated_columns = stored);

CREATE ROLE :"qti_traits__author" NOLOGIN;

GRANT :"qti_traits__author" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"qti_traits__author_app" LOGIN NOINHERIT CONNECTION LIMIT 10;

GRANT :"qti_traits__author_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"qti_traits__uploader" NOLOGIN;

GRANT :"qti_traits__uploader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"qti_traits__uploader_app" LOGIN NOINHERIT CONNECTION LIMIT 18;

GRANT :"qti_traits__uploader_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"__live_lxch3umxkh" LOGIN NOINHERIT CONNECTION LIMIT -1;

GRANT :"__live_lxch3umxkh" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE SCHEMA "__qti_zik7jovgsm";

CREATE SCHEMA "__qti_traits_o56tos3buk";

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
SELECT "__STORED_4NLW2YKXPS"."document", "__STORED_4NLW2YKXPS"."item_package", "__STORED_4NLW2YKXPS"."package", "__STORED_4NLW2YKXPS"."path", "__STORED_4NLW2YKXPS"."start", "__STORED_4NLW2YKXPS"."trait", ("qti"."__item_trait_kind_names_yhb2a6fqe3"())["__STORED_4NLW2YKXPS"."trait" + 1]::"pg_catalog"."text"
FROM "qti_traits"."__stored_4nlw2ykxps" AS "__STORED_4NLW2YKXPS";

CREATE VIEW "__qti_traits_o56tos3buk"."item_trait" ("package", "path", "trait", "trait_name") AS
SELECT "__STORED_O6YOBZ577K"."package", "__STORED_O6YOBZ577K"."path", "__STORED_O6YOBZ577K"."trait", ("qti"."__item_trait_kind_names_yhb2a6fqe3"())["__STORED_O6YOBZ577K"."trait" + 1]::"pg_catalog"."text"
FROM "qti_traits"."__stored_o6yobz577k" AS "__STORED_O6YOBZ577K";

GRANT :"qti_traits__author" TO :"qti_traits__author_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"qti_traits__uploader" TO :"qti_traits__uploader_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_traits", "__qti_zik7jovgsm", "__qti_traits_o56tos3buk" TO :"qti_traits__author";

GRANT SELECT ON TABLE "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__qti_zik7jovgsm"."choice", "__qti_zik7jovgsm"."content", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__qti_zik7jovgsm"."document_reference", "__qti_zik7jovgsm"."foreign_prefixed_read", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__qti_zik7jovgsm"."late_submission", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__qti_zik7jovgsm"."media_reference", "__qti_zik7jovgsm"."min_time", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts" TO :"qti_traits__author";

GRANT SELECT ("document", "item", "item_package", "package", "path", "section", "start") ON TABLE "qti"."adaptive_pool_item" TO :"qti_traits__author";

GRANT SELECT ("href", "package", "path", "role", "section") ON TABLE "qti"."adaptive_ref" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "role", "section", "target") ON TABLE "qti"."adaptive_ref_target" TO :"qti_traits__author";

GRANT SELECT ("engine", "identifier", "package", "part", "path", "section") ON TABLE "qti"."adaptive_section" TO :"qti_traits__author";

GRANT SELECT ("identifier", "interaction", "package", "path", "response_identifier", "start") ON TABLE "qti"."choice" TO :"qti_traits__author";

GRANT SELECT ("text", "digest", "octets") ON TABLE "qti"."content" TO :"qti_traits__author";

GRANT SELECT ("class_name", "element_children", "has_open_attribute", "language", "package", "path", "start") ON TABLE "qti"."custom_operator_call" TO :"qti_traits__author";

GRANT SELECT ("definition", "package", "path", "start") ON TABLE "qti"."custom_operator_definition" TO :"qti_traits__author";

GRANT SELECT ("all_members_base_value", "base_type", "cardinality", "kind", "operator", "package", "path", "rank", "start") ON TABLE "qti"."custom_operator_operand" TO :"qti_traits__author";

GRANT SELECT ("cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."declaration_name" TO :"qti_traits__author";

GRANT SELECT ("href", "mime_type", "package", "path", "start", "target") ON TABLE "qti"."digital_material" TO :"qti_traits__author";

GRANT SELECT ("digest", "extractor", "identifier", "package", "path", "root") ON TABLE "qti"."document" TO :"qti_traits__author";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start") ON TABLE "qti"."document_reference" TO :"qti_traits__author";

GRANT SELECT ("document", "identifier", "item_package", "member", "package", "path", "start") ON TABLE "qti"."foreign_prefixed_read" TO :"qti_traits__author";

GRANT SELECT ("declaration_kind", "kind", "package", "path", "response_identifier", "start") ON TABLE "qti"."interaction" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_length" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "start", "value") ON TABLE "qti"."interaction_expected_lines" TO :"qti_traits__author";

GRANT SELECT ("adaptive", "has_autoplay", "has_partial_credit", "has_template_processing", "package", "path", "root", "time_dependent") ON TABLE "qti"."item_mode" TO :"qti_traits__author";

GRANT SELECT ("identifier", "package", "path", "section", "start") ON TABLE "qti"."item_ref_section" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "start", "trait") ON TABLE "qti"."item_ref_trait" TO :"qti_traits__author";

GRANT SELECT ("document", "item_package", "package", "path", "start", "trait") ON TABLE "qti_traits"."__stored_4nlw2ykxps" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "trait") ON TABLE "qti_traits"."__stored_o6yobz577k" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."late_submission" TO :"qti_traits__author";

GRANT SELECT ("attempts", "package", "path", "scope") ON TABLE "qti"."max_attempts" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."max_time" TO :"qti_traits__author";

GRANT SELECT ("media_digest", "media_type", "package", "path") ON TABLE "qti"."media" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "target") ON TABLE "qti"."media_reference" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "scope", "seconds") ON TABLE "qti"."min_time" TO :"qti_traits__author";

GRANT SELECT ("declaration_kind", "package", "path", "start", "value") ON TABLE "qti"."normal_maximum" TO :"qti_traits__author";

GRANT SELECT ("kind", "operator", "package", "path", "rank", "text", "text_digest") ON TABLE "qti"."operand_literal" TO :"qti_traits__author";

GRANT SELECT ("identifier", "kind", "operator", "package", "path", "rank") ON TABLE "qti"."operand_variable" TO :"qti_traits__author";

GRANT SELECT ("declaration_kind", "package", "path", "scored_by", "start") ON TABLE "qti"."outcome_external_scored" TO :"qti_traits__author";

GRANT SELECT ("declaration_kind", "package", "path", "start") ON TABLE "qti"."outcome_hidden_from_candidate" TO :"qti_traits__author";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package" TO :"qti_traits__author";

GRANT SELECT ("digest", "package") ON TABLE "qti"."package_manifest" TO :"qti_traits__author";

GRANT SELECT ("kind", "name", "package", "path", "scope", "start", "target", "target_root") ON TABLE "qti"."packaged_reference" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "scope", "sole_view", "start", "view") ON TABLE "qti"."rubric_block_view" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "scope_kind", "start") ON TABLE "qti"."scope" TO :"qti_traits__author";

GRANT SELECT ("id", "package", "path", "start", "use", "view") ON TABLE "qti"."scorer_rubric" TO :"qti_traits__author";

GRANT SELECT ("identifier", "ordinal", "package", "part", "path", "scope_kind", "start") ON TABLE "qti"."section" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "section") ON TABLE "qti"."section_shuffle" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "scope", "setting", "value") ON TABLE "qti"."session_control" TO :"qti_traits__author";

GRANT SELECT ("package", "parent", "path", "section") ON TABLE "qti"."subsection" TO :"qti_traits__author";

GRANT SELECT ("identifier", "package", "path", "scope_kind", "start") ON TABLE "qti"."test_identifier" TO :"qti_traits__author";

GRANT SELECT ("document", "item", "item_package", "k", "kind", "name", "package", "part", "path", "root", "scope_kind", "section", "start") ON TABLE "qti"."test_member" TO :"qti_traits__author";

GRANT SELECT ("navigation", "ordinal", "package", "part", "parts", "path", "scope_kind", "start", "submission") ON TABLE "qti"."test_part" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "start", "title") ON TABLE "qti"."test_part_title" TO :"qti_traits__author";

GRANT SELECT ("package", "parts", "path", "root", "start", "test") ON TABLE "qti"."test_root" TO :"qti_traits__author";

GRANT SELECT ("base_type", "cardinality", "declaration_kind", "identifier", "package", "path", "start") ON TABLE "qti"."typed_declaration_name" TO :"qti_traits__author";

GRANT SELECT ("kind", "package", "path", "start") ON TABLE "qti"."uncounting_end_attempt" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "rule") ON TABLE "qti"."undeliverable_test" TO :"qti_traits__author";

GRANT SELECT ("package", "path", "scope") ON TABLE "qti"."unlimited_attempts" TO :"qti_traits__author";

GRANT SELECT ("package", "path") ON TABLE "qti"."__stored_wyciv4xk6w" TO :"qti_traits__author";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"qti_traits__author";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]), "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"qti_traits__author";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_traits__author";

GRANT EXECUTE ON FUNCTION "qti"."__constant_623ogtd5je"(), "qti"."__constant_i5lxnnqky7"(), "qti"."__constant_r7o7uui5qg"(), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__declaration_kind_names_yiwglzlg2d"(), "qti"."__document_root_names_jdb4rqp27x"(), "qti"."__expression_language_names_zioejx5qtj"(), "qti"."__external_scored_names_xhglxmveve"(), "qti"."__extractor_version_names_pnqcma3e4l"(), "qti"."__interaction_kind_names_biernh5uq4"(), "qti"."__item_trait_kind_names_yhb2a6fqe3"(), "qti"."__media_type_names_gaxb6w3oiq"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__operand_kind_names_dn47h3wmpl"(), "qti"."__reference_attribute_names_hv7jsu36dr"(), "qti"."__reference_kind_names_yak4namoam"(), "qti"."__reference_scope_names_dzxv6v5p64"(), "qti"."__rubric_view_names_dyj7dabngc"(), "qti"."__scope_kind_names_bcrdohbnnq"(), "qti"."__session_setting_names_xrazri4wsi"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__undelivered_rule_names_bany6vjikt"(), "qti"."__value_base_names_5tawyqpwn3"(), "qti"."__value_cardinality_names_3fmd3gwck2"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_root_live_jlmhihohb4"(), "qti"."__expression_language_live_cgevljnuwm"(), "qti"."__external_scored_live_hkdona6cae"(), "qti"."__extractor_version_live_ibituntozj"(), "qti"."__interaction_kind_live_fjvhygyip3"(), "qti"."__item_trait_kind_live_37qqae5kgi"(), "qti"."__media_type_live_l5trs7as3x"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__operand_kind_live_ofyxr6g3yt"(), "qti"."__reference_attribute_live_fsy4vanfyf"(), "qti"."__reference_kind_live_riz4pvnlgm"(), "qti"."__reference_scope_live_no5dokh3vj"(), "qti"."__rubric_view_live_nekyz6to46"(), "qti"."__scope_kind_live_mil5cxoaxt"(), "qti"."__session_setting_live_plcdv3jfbv"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__undelivered_rule_live_7mqzpctou7"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_ibheqfa3cu"() TO :"qti_traits__author";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"qti_traits__author_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_traits__author_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_traits", "__qti_zik7jovgsm", "__qti_traits_o56tos3buk" TO :"qti_traits__uploader";

GRANT SELECT ON TABLE "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__qti_zik7jovgsm"."choice", "__qti_zik7jovgsm"."content", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__qti_zik7jovgsm"."document_reference", "__qti_zik7jovgsm"."foreign_prefixed_read", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__qti_zik7jovgsm"."late_submission", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__qti_zik7jovgsm"."media_reference", "__qti_zik7jovgsm"."min_time", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_pool_item" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_ref" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_ref_target" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."adaptive_section" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."choice" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."content" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_call" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_definition" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."custom_operator_operand" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."declaration_name" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."digital_material" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."document" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."document_reference" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."foreign_prefixed_read" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_expected_length" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_expected_lines" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."item_mode" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_section" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_trait" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."late_submission" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."max_attempts" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."max_time" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."media" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."media_reference" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."min_time" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."normal_maximum" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."operand_literal" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."operand_variable" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."outcome_external_scored" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."outcome_hidden_from_candidate" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."package" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."package_manifest" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."packaged_reference" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."rubric_block_view" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."scope" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."scorer_rubric" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."section" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."section_shuffle" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."session_control" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."subsection" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."test_identifier" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."test_member" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."test_part" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."test_part_title" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."test_root" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."typed_declaration_name" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."uncounting_end_attempt" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."undeliverable_test" TO :"qti_traits__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."unlimited_attempts" TO :"qti_traits__uploader";

GRANT SELECT ("document", "item_package", "package", "path", "start", "trait") ON TABLE "qti_traits"."__stored_4nlw2ykxps" TO :"qti_traits__uploader";

GRANT SELECT ("package", "path", "trait") ON TABLE "qti_traits"."__stored_o6yobz577k" TO :"qti_traits__uploader";

GRANT SELECT ("package", "path") ON TABLE "qti"."__stored_wyciv4xk6w" TO :"qti_traits__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"qti_traits__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]), "qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"qti_traits__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_traits__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__constant_623ogtd5je"(), "qti"."__constant_i5lxnnqky7"(), "qti"."__constant_r7o7uui5qg"(), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__declaration_kind_names_yiwglzlg2d"(), "qti"."__document_root_names_jdb4rqp27x"(), "qti"."__expression_language_names_zioejx5qtj"(), "qti"."__external_scored_names_xhglxmveve"(), "qti"."__extractor_version_names_pnqcma3e4l"(), "qti"."__interaction_kind_names_biernh5uq4"(), "qti"."__item_trait_kind_names_yhb2a6fqe3"(), "qti"."__media_type_names_gaxb6w3oiq"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__operand_kind_names_dn47h3wmpl"(), "qti"."__reference_attribute_names_hv7jsu36dr"(), "qti"."__reference_kind_names_yak4namoam"(), "qti"."__reference_scope_names_dzxv6v5p64"(), "qti"."__rubric_view_names_dyj7dabngc"(), "qti"."__scope_kind_names_bcrdohbnnq"(), "qti"."__session_setting_names_xrazri4wsi"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__undelivered_rule_names_bany6vjikt"(), "qti"."__value_base_names_5tawyqpwn3"(), "qti"."__value_cardinality_names_3fmd3gwck2"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_root_live_jlmhihohb4"(), "qti"."__expression_language_live_cgevljnuwm"(), "qti"."__external_scored_live_hkdona6cae"(), "qti"."__extractor_version_live_ibituntozj"(), "qti"."__interaction_kind_live_fjvhygyip3"(), "qti"."__item_trait_kind_live_37qqae5kgi"(), "qti"."__media_type_live_l5trs7as3x"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__operand_kind_live_ofyxr6g3yt"(), "qti"."__reference_attribute_live_fsy4vanfyf"(), "qti"."__reference_kind_live_riz4pvnlgm"(), "qti"."__reference_scope_live_no5dokh3vj"(), "qti"."__rubric_view_live_nekyz6to46"(), "qti"."__scope_kind_live_mil5cxoaxt"(), "qti"."__session_setting_live_plcdv3jfbv"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__undelivered_rule_live_7mqzpctou7"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_ibheqfa3cu"(), "qti"."__row_k6nr22ncbz"("qti"."__text_r4xjke3ypi"), "qti"."__row_umdufzhro6"("qti"."__text_wbzfh3hlph"), "qti"."__row_yn4nmfezbc"("qti"."__text_viybvx6n34"), "qti"."__row_klin5ldi6k"("qti"."__text_tyirqatj7j"), "qti"."__row_527usi4hoi"("qti"."__text_bjfxs3mdq2"), "qti"."__row_xa7j7w2ppi"("qti"."__text_r56z55hzo2"), "qti"."__row_vvcq7hbmas"("qti"."__text_jxk56jn7en"), "qti"."__row_qmjnjzfxhg"("qti"."reference_kind", "qti"."document_root"), "qti"."__row_zjpbck6bdo"("qti"."__text_m67ef6lq5w"), "qti"."__row_ff7tcfxrf7"("qti"."__text_223td4tbse") TO :"qti_traits__uploader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"qti_traits__uploader_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_traits__uploader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"__live_lxch3umxkh";

GRANT SELECT ON TABLE "qti"."__live_secret" TO :"__live_lxch3umxkh";

GRANT SELECT ON TABLE "qti"."__ledger", "qti"."__ledger_head" TO :"qti_traits__author_app", :"qti_traits__uploader_app";

ALTER ROLE :"qti_traits__author_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"qti_traits__author_app" SET extra_float_digits = '1';

ALTER ROLE :"qti_traits__author_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"qti_traits__author_app" SET bytea_output = 'hex';

ALTER ROLE :"qti_traits__author_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"qti_traits__author_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"qti_traits__author_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"qti_traits__author_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"qti_traits__author_app" SET transaction_timeout = 117;

ALTER ROLE :"qti_traits__author_app" SET idle_in_transaction_session_timeout = 116;

ALTER ROLE :"qti_traits__uploader_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"qti_traits__uploader_app" SET extra_float_digits = '1';

ALTER ROLE :"qti_traits__uploader_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"qti_traits__uploader_app" SET bytea_output = 'hex';

ALTER ROLE :"qti_traits__uploader_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"qti_traits__uploader_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"qti_traits__uploader_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"qti_traits__uploader_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"qti_traits__uploader_app" SET transaction_timeout = 49789;

ALTER ROLE :"qti_traits__uploader_app" SET idle_in_transaction_session_timeout = 49788;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "qti", "qti_traits", "__qti_zik7jovgsm", "__qti_traits_o56tos3buk" FROM PUBLIC;

REVOKE ALL ON TABLE "qti"."adaptive_pool_item", "qti"."adaptive_ref", "qti"."adaptive_ref_target", "qti"."adaptive_section", "qti"."choice", "qti"."content", "qti"."custom_operator_call", "qti"."custom_operator_definition", "qti"."custom_operator_operand", "qti"."declaration_name", "qti"."digital_material", "qti"."document", "qti"."document_reference", "qti"."foreign_prefixed_read", "qti"."interaction", "qti"."interaction_expected_length", "qti"."interaction_expected_lines", "qti"."item_mode", "qti"."item_ref_section", "qti"."item_ref_trait", "qti"."late_submission", "qti"."max_attempts", "qti"."max_time", "qti"."media", "qti"."media_reference", "qti"."min_time", "qti"."normal_maximum", "qti"."operand_literal", "qti"."operand_variable", "qti"."outcome_external_scored", "qti"."outcome_hidden_from_candidate", "qti"."package", "qti"."package_manifest", "qti"."packaged_reference", "qti"."rubric_block_view", "qti"."scope", "qti"."scorer_rubric", "qti"."section", "qti"."section_shuffle", "qti"."session_control", "qti"."subsection", "qti"."test_identifier", "qti"."test_member", "qti"."test_part", "qti"."test_part_title", "qti"."test_root", "qti"."typed_declaration_name", "qti"."uncounting_end_attempt", "qti"."undeliverable_test", "qti"."unlimited_attempts", "__qti_zik7jovgsm"."adaptive_pool_item", "__qti_zik7jovgsm"."adaptive_ref", "__qti_zik7jovgsm"."adaptive_ref_target", "__qti_zik7jovgsm"."adaptive_section", "__qti_zik7jovgsm"."choice", "__qti_zik7jovgsm"."content", "__qti_zik7jovgsm"."custom_operator_call", "__qti_zik7jovgsm"."custom_operator_definition", "__qti_zik7jovgsm"."custom_operator_operand", "__qti_zik7jovgsm"."declaration_name", "__qti_zik7jovgsm"."digital_material", "__qti_zik7jovgsm"."document", "__qti_zik7jovgsm"."document_reference", "__qti_zik7jovgsm"."foreign_prefixed_read", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_expected_length", "__qti_zik7jovgsm"."interaction_expected_lines", "__qti_zik7jovgsm"."item_mode", "__qti_zik7jovgsm"."item_ref_section", "__qti_zik7jovgsm"."item_ref_trait", "__qti_traits_o56tos3buk"."item_ref_trait_item", "__qti_traits_o56tos3buk"."item_trait", "__qti_zik7jovgsm"."late_submission", "__qti_zik7jovgsm"."max_attempts", "__qti_zik7jovgsm"."max_time", "__qti_zik7jovgsm"."media", "__qti_zik7jovgsm"."media_reference", "__qti_zik7jovgsm"."min_time", "__qti_zik7jovgsm"."normal_maximum", "__qti_zik7jovgsm"."operand_literal", "__qti_zik7jovgsm"."operand_variable", "__qti_zik7jovgsm"."outcome_external_scored", "__qti_zik7jovgsm"."outcome_hidden_from_candidate", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_manifest", "__qti_zik7jovgsm"."packaged_reference", "__qti_zik7jovgsm"."rubric_block_view", "__qti_zik7jovgsm"."scope", "__qti_zik7jovgsm"."scorer_rubric", "__qti_zik7jovgsm"."section", "__qti_zik7jovgsm"."section_shuffle", "__qti_zik7jovgsm"."session_control", "__qti_zik7jovgsm"."subsection", "__qti_zik7jovgsm"."test_identifier", "__qti_zik7jovgsm"."test_member", "__qti_zik7jovgsm"."test_part", "__qti_zik7jovgsm"."test_part_title", "__qti_zik7jovgsm"."test_root", "__qti_zik7jovgsm"."typed_declaration_name", "__qti_zik7jovgsm"."uncounting_end_attempt", "__qti_zik7jovgsm"."undeliverable_test", "__qti_zik7jovgsm"."unlimited_attempts" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__domain_4rhue24ldm", "qti"."__param_package_x2q2rnio65", "qti"."__param_packages_package_7wuhnwttlx", "qti"."__param_path_zi2stbqwig", "qti"."__sha256", "qti"."__text_223td4tbse", "qti"."__text_bjfxs3mdq2", "qti"."__text_jxk56jn7en", "qti"."__text_m67ef6lq5w", "qti"."__text_r4xjke3ypi", "qti"."__text_r56z55hzo2", "qti"."__text_tyirqatj7j", "qti"."__text_viybvx6n34", "qti"."__text_wbzfh3hlph", "qti"."adaptive_ref_role", "qti"."base_type", "qti"."cardinality", "qti"."declaration_kind", "qti"."document_root", "qti"."expression_language", "qti"."external_scored", "qti"."extractor_version", "qti"."interaction_kind", "qti"."item_trait_kind", "qti"."media_type", "qti"."navigation_mode", "qti"."operand_kind", "qti"."reference_attribute", "qti"."reference_kind", "qti"."reference_scope", "qti"."rubric_view", "qti"."scope_kind", "qti"."session_setting", "qti"."submission_mode", "qti"."undelivered_rule", "qti"."value_base", "qti"."value_cardinality" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_traits" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_traits" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TYPES FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__ledger_file_name" FROM PUBLIC;

COMMENT ON ROLE :"__live_lxch3umxkh" IS 'live source of qti';

COMMENT ON SCHEMA "__qti_zik7jovgsm" IS 'whole views of schema qti';

COMMENT ON SCHEMA "__qti_traits_o56tos3buk" IS 'whole views of schema qti_traits';
