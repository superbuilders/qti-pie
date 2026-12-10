SELECT "r1"."c1"::"qti"."__domain_4rhue24ldm" AS "value"
FROM (VALUES (63::bigint), (67::bigint), (60::bigint), (62::bigint), (61::bigint), (4::bigint), (5::bigint), (7::bigint), (0::bigint), (21::bigint), (65::bigint), (18::bigint), (19::bigint), (14::bigint), (9::bigint), (17::bigint), (108::bigint), (20::bigint), (30::bigint), (25::bigint), (48::bigint), (27::bigint), (36::bigint), (110::bigint), (34::bigint), (16::bigint), (15::bigint), (3::bigint), (6::bigint), (12::bigint), (10::bigint), (11::bigint), (69::bigint), (64::bigint), (50::bigint), (73::bigint), (70::bigint), (72::bigint), (68::bigint), (71::bigint), (66::bigint), (8::bigint), (59::bigint), (13::bigint), (1::bigint), (2::bigint), (52::bigint), (96::bigint), (41::bigint), (97::bigint), (119::bigint), (56::bigint), (33::bigint), (121::bigint), (193::bigint), (306::bigint), (181::bigint), (117::bigint), (22::bigint), (92::bigint), (45::bigint), (46::bigint), (31::bigint), (75::bigint), (74::bigint), (28::bigint), (44::bigint), (29::bigint), (32::bigint) OFFSET 0) AS "r1"("c1");

SELECT "r2"."c1"::"qti"."__text_e4spy6kqaw" AS "value"
FROM (VALUES ('http://www.imsglobal.org/xsd/imsqtiasi_v3p0'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_extensionv1p2'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscsmd_v1p1'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0drd_v1p0'::"pg_catalog"."text"), ('http://ltsc.ieee.org/xsd/LOM'::"pg_catalog"."text"), ('http://www.w3.org/1998/Math/MathML'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/imsqti_metadata_v3p0'::"pg_catalog"."text"), ('http://www.w3.org/2001/10/synthesis'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0'::"pg_catalog"."text"), ('http://www.w3.org/2001/XInclude'::"pg_catalog"."text") OFFSET 0) AS "r2"("c1");

CREATE ROLE :"timeback__reader" NOLOGIN;

GRANT :"timeback__reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback__timeback_reader_app" LOGIN NOINHERIT CONNECTION LIMIT 36;

GRANT :"timeback__timeback_reader_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback__timeback_writer_app" LOGIN NOINHERIT CONNECTION LIMIT 18;

GRANT :"timeback__timeback_writer_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback__writer" NOLOGIN;

GRANT :"timeback__writer" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE SCHEMA "__qti_zik7jovgsm";

CREATE SCHEMA "__qti_queries_lcbrjtpncg";

CREATE SCHEMA "__qti_views_ilzlefydro";

CREATE SCHEMA "__timeback_zw7r6qzfuf";

CREATE SCHEMA "__timeback_stored_5mv5s6qngh";

CREATE VIEW "__qti_zik7jovgsm"."assembled_document" ("instances", "package", "path", "sites", "targets") AS
SELECT "ASSEMBLED_DOCUMENT"."instances", "ASSEMBLED_DOCUMENT"."package", "ASSEMBLED_DOCUMENT"."path", "ASSEMBLED_DOCUMENT"."sites", "ASSEMBLED_DOCUMENT"."targets"
FROM "qti"."assembled_document" AS "ASSEMBLED_DOCUMENT";

CREATE VIEW "__qti_zik7jovgsm"."attribute" ("governor", "governor_name", "kind", "kind_name", "lexical", "name", "name_name", "package", "parent", "path", "prefix", "slot", "start", "lexical_digest", "value", "value_digest") AS
SELECT "ATTRIBUTE"."governor", ("qti"."__governor_names_5iyqoypcnh"())["ATTRIBUTE"."governor" + 1]::"pg_catalog"."text", "ATTRIBUTE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["ATTRIBUTE"."kind" + 1]::"pg_catalog"."text", "ATTRIBUTE"."lexical", "ATTRIBUTE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["ATTRIBUTE"."name" + 1]::"pg_catalog"."text", "ATTRIBUTE"."package", "ATTRIBUTE"."parent", "ATTRIBUTE"."path", "ATTRIBUTE"."prefix", "ATTRIBUTE"."slot", "ATTRIBUTE"."start", "ATTRIBUTE"."lexical_digest", "ATTRIBUTE"."value", "ATTRIBUTE"."value_digest"
FROM "qti"."attribute" AS "ATTRIBUTE";

CREATE VIEW "__qti_zik7jovgsm"."attribute_entity" ("entity", "name", "name_name", "offset", "package", "path", "start") AS
SELECT "ATTRIBUTE_ENTITY"."entity", "ATTRIBUTE_ENTITY"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["ATTRIBUTE_ENTITY"."name" + 1]::"pg_catalog"."text", "ATTRIBUTE_ENTITY"."offset", "ATTRIBUTE_ENTITY"."package", "ATTRIBUTE_ENTITY"."path", "ATTRIBUTE_ENTITY"."start"
FROM "qti"."attribute_entity" AS "ATTRIBUTE_ENTITY";

CREATE VIEW "__qti_zik7jovgsm"."binding_name" ("attribute", "attribute_name", "identifier", "package", "path", "start") AS
SELECT "BINDING_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["BINDING_NAME"."attribute" + 1]::"pg_catalog"."text", "BINDING_NAME"."identifier", "BINDING_NAME"."package", "BINDING_NAME"."path", "BINDING_NAME"."start"
FROM "qti"."binding_name" AS "BINDING_NAME";

CREATE VIEW "__qti_zik7jovgsm"."candidate_path" ("at", "package", "path", "start", "target") AS
SELECT "CANDIDATE_PATH"."at", "CANDIDATE_PATH"."package", "CANDIDATE_PATH"."path", "CANDIDATE_PATH"."start", "CANDIDATE_PATH"."target"
FROM "qti"."candidate_path" AS "CANDIDATE_PATH";

CREATE VIEW "__qti_zik7jovgsm"."choice" ("identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "CHOICE"."identifier", "CHOICE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["CHOICE"."kind" + 1]::"pg_catalog"."text", "CHOICE"."package", "CHOICE"."path", "CHOICE"."start"
FROM "qti"."choice" AS "CHOICE";

CREATE VIEW "__qti_zik7jovgsm"."comment" ("package", "path", "start", "value") AS
SELECT "COMMENT"."package", "COMMENT"."path", "COMMENT"."start", "COMMENT"."value"
FROM "qti"."comment" AS "COMMENT";

CREATE VIEW "__qti_zik7jovgsm"."data_ssml" ("package", "path", "start", "text", "text_name") AS
SELECT "DATA_SSML"."package", "DATA_SSML"."path", "DATA_SSML"."start", "DATA_SSML"."text", ("qti"."__data_ssml_text_names_7ldi4zteex"())["DATA_SSML"."text" + 1]::"pg_catalog"."text"
FROM "qti"."data_ssml" AS "DATA_SSML";

CREATE VIEW "__qti_zik7jovgsm"."data_ssml_member" ("at", "member", "package", "path", "start", "member_digest") AS
SELECT "DATA_SSML_MEMBER"."at", "DATA_SSML_MEMBER"."member", "DATA_SSML_MEMBER"."package", "DATA_SSML_MEMBER"."path", "DATA_SSML_MEMBER"."start", "DATA_SSML_MEMBER"."member_digest"
FROM "qti"."data_ssml_member" AS "DATA_SSML_MEMBER";

CREATE VIEW "__qti_zik7jovgsm"."data_ssml_property" ("at", "member", "member_name", "name", "package", "path", "start", "value", "member_name_digest", "name_digest") AS
SELECT "DATA_SSML_PROPERTY"."at", "DATA_SSML_PROPERTY"."member", "DATA_SSML_PROPERTY"."member_name", "DATA_SSML_PROPERTY"."name", "DATA_SSML_PROPERTY"."package", "DATA_SSML_PROPERTY"."path", "DATA_SSML_PROPERTY"."start", "DATA_SSML_PROPERTY"."value", "DATA_SSML_PROPERTY"."member_name_digest", "DATA_SSML_PROPERTY"."name_digest"
FROM "qti"."data_ssml_property" AS "DATA_SSML_PROPERTY";

CREATE VIEW "__qti_zik7jovgsm"."doctype" ("package", "path", "start", "value") AS
SELECT "DOCTYPE"."package", "DOCTYPE"."path", "DOCTYPE"."start", "DOCTYPE"."value"
FROM "qti"."doctype" AS "DOCTYPE";

CREATE VIEW "__qti_zik7jovgsm"."document" ("assembled", "bindings", "charset", "choices", "context", "context_nearest", "context_nearest_kind", "context_nearest_kind_name", "context_path", "document_type", "document_type_name", "export_charset", "hottexts", "ids", "node_children", "package", "path", "root_kind", "root_kind_name", "targeted_by") AS
SELECT "DOCUMENT"."assembled", "DOCUMENT"."bindings", "DOCUMENT"."charset", "DOCUMENT"."choices", "DOCUMENT"."context", "DOCUMENT"."context_nearest", "DOCUMENT"."context_nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["DOCUMENT"."context_nearest_kind" + 1]::"pg_catalog"."text", "DOCUMENT"."context_path", "DOCUMENT"."document_type", ("qti"."__document_type_names_ot37qp5org"())["DOCUMENT"."document_type" + 1]::"pg_catalog"."text", "DOCUMENT"."export_charset", "DOCUMENT"."hottexts", "DOCUMENT"."ids", "DOCUMENT"."node_children", "DOCUMENT"."package", "DOCUMENT"."path", "DOCUMENT"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["DOCUMENT"."root_kind" + 1]::"pg_catalog"."text", "DOCUMENT"."targeted_by"
FROM "qti"."document" AS "DOCUMENT";

CREATE VIEW "__qti_zik7jovgsm"."document_id" ("admitted", "owner", "package", "path", "start") AS
SELECT "DOCUMENT_ID"."admitted", "DOCUMENT_ID"."owner", "DOCUMENT_ID"."package", "DOCUMENT_ID"."path", "DOCUMENT_ID"."start"
FROM "qti"."document_id" AS "DOCUMENT_ID";

CREATE VIEW "__qti_zik7jovgsm"."element_type" ("governor", "governor_name", "kind", "kind_name", "package", "path", "start", "type", "type_name") AS
SELECT "ELEMENT_TYPE"."governor", ("qti"."__governor_names_5iyqoypcnh"())["ELEMENT_TYPE"."governor" + 1]::"pg_catalog"."text", "ELEMENT_TYPE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["ELEMENT_TYPE"."kind" + 1]::"pg_catalog"."text", "ELEMENT_TYPE"."package", "ELEMENT_TYPE"."path", "ELEMENT_TYPE"."start", "ELEMENT_TYPE"."type", ("qti"."__type_name_names_ksmacbo3df"())["ELEMENT_TYPE"."type" + 1]::"pg_catalog"."text"
FROM "qti"."element_type" AS "ELEMENT_TYPE";

CREATE VIEW "__qti_zik7jovgsm"."encoding_decl" ("encoding", "package", "path") AS
SELECT "ENCODING_DECL"."encoding", "ENCODING_DECL"."package", "ENCODING_DECL"."path"
FROM "qti"."encoding_decl" AS "ENCODING_DECL";

CREATE VIEW "__qti_zik7jovgsm"."entry" ("kind", "kind_name", "package", "path") AS
SELECT "ENTRY"."kind", ("qti"."__entry_kind_names_km5xejbmwu"())["ENTRY"."kind" + 1]::"pg_catalog"."text", "ENTRY"."package", "ENTRY"."path"
FROM "qti"."entry" AS "ENTRY";

CREATE VIEW "__qti_zik7jovgsm"."file" ("package", "path", "scope", "scope_name", "start") AS
SELECT "FILE"."package", "FILE"."path", "FILE"."scope", ("qti"."__href_scope_names_lkmetp3zpn"())["FILE"."scope" + 1]::"pg_catalog"."text", "FILE"."start"
FROM "qti"."file" AS "FILE";

CREATE VIEW "__qti_zik7jovgsm"."file_outside" ("package", "path", "start", "target", "target_digest") AS
SELECT "FILE_OUTSIDE"."package", "FILE_OUTSIDE"."path", "FILE_OUTSIDE"."start", "FILE_OUTSIDE"."target", "FILE_OUTSIDE"."target_digest"
FROM "qti"."file_outside" AS "FILE_OUTSIDE";

CREATE VIEW "__qti_zik7jovgsm"."file_path" ("package", "path", "start", "target") AS
SELECT "FILE_PATH"."package", "FILE_PATH"."path", "FILE_PATH"."start", "FILE_PATH"."target"
FROM "qti"."file_path" AS "FILE_PATH";

CREATE VIEW "__qti_zik7jovgsm"."fragment_context_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_CONTEXT_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_CONTEXT_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_NAME"."identifier", "FRAGMENT_CONTEXT_NAME"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_CONTEXT_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_NAME"."package", "FRAGMENT_CONTEXT_NAME"."path", "FRAGMENT_CONTEXT_NAME"."start"
FROM "qti"."fragment_context_name" AS "FRAGMENT_CONTEXT_NAME";

CREATE VIEW "__qti_zik7jovgsm"."fragment_context_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_CONTEXT_REF"."assembly", "FRAGMENT_CONTEXT_REF"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_CONTEXT_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_CONTEXT_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_REF"."identifier", "FRAGMENT_CONTEXT_REF"."instance", "FRAGMENT_CONTEXT_REF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_CONTEXT_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_REF"."package", "FRAGMENT_CONTEXT_REF"."path", "FRAGMENT_CONTEXT_REF"."start"
FROM "qti"."fragment_context_ref" AS "FRAGMENT_CONTEXT_REF";

CREATE VIEW "__qti_zik7jovgsm"."fragment_feedback_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_FEEDBACK_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_FEEDBACK_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_NAME"."identifier", "FRAGMENT_FEEDBACK_NAME"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_FEEDBACK_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_NAME"."package", "FRAGMENT_FEEDBACK_NAME"."path", "FRAGMENT_FEEDBACK_NAME"."start"
FROM "qti"."fragment_feedback_name" AS "FRAGMENT_FEEDBACK_NAME";

CREATE VIEW "__qti_zik7jovgsm"."fragment_feedback_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_FEEDBACK_REF"."assembly", "FRAGMENT_FEEDBACK_REF"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_FEEDBACK_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_FEEDBACK_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_REF"."identifier", "FRAGMENT_FEEDBACK_REF"."instance", "FRAGMENT_FEEDBACK_REF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_FEEDBACK_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_REF"."package", "FRAGMENT_FEEDBACK_REF"."path", "FRAGMENT_FEEDBACK_REF"."start"
FROM "qti"."fragment_feedback_ref" AS "FRAGMENT_FEEDBACK_REF";

CREATE VIEW "__qti_zik7jovgsm"."fragment_printed_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_PRINTED_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_PRINTED_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_NAME"."identifier", "FRAGMENT_PRINTED_NAME"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_PRINTED_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_NAME"."package", "FRAGMENT_PRINTED_NAME"."path", "FRAGMENT_PRINTED_NAME"."start"
FROM "qti"."fragment_printed_name" AS "FRAGMENT_PRINTED_NAME";

CREATE VIEW "__qti_zik7jovgsm"."fragment_printed_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_PRINTED_REF"."assembly", "FRAGMENT_PRINTED_REF"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_PRINTED_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_PRINTED_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_REF"."identifier", "FRAGMENT_PRINTED_REF"."instance", "FRAGMENT_PRINTED_REF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_PRINTED_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_REF"."package", "FRAGMENT_PRINTED_REF"."path", "FRAGMENT_PRINTED_REF"."start"
FROM "qti"."fragment_printed_ref" AS "FRAGMENT_PRINTED_REF";

CREATE VIEW "__qti_zik7jovgsm"."fragment_scope" ("assembly", "assembly_kind", "assembly_kind_name", "contexts", "document", "feedbacks", "instance", "package", "prints", "templates") AS
SELECT "FRAGMENT_SCOPE"."assembly", "FRAGMENT_SCOPE"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_SCOPE"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_SCOPE"."contexts", "FRAGMENT_SCOPE"."document", "FRAGMENT_SCOPE"."feedbacks", "FRAGMENT_SCOPE"."instance", "FRAGMENT_SCOPE"."package", "FRAGMENT_SCOPE"."prints", "FRAGMENT_SCOPE"."templates"
FROM "qti"."fragment_scope" AS "FRAGMENT_SCOPE";

CREATE VIEW "__qti_zik7jovgsm"."fragment_template_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_TEMPLATE_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_TEMPLATE_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_NAME"."identifier", "FRAGMENT_TEMPLATE_NAME"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_TEMPLATE_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_NAME"."package", "FRAGMENT_TEMPLATE_NAME"."path", "FRAGMENT_TEMPLATE_NAME"."start"
FROM "qti"."fragment_template_name" AS "FRAGMENT_TEMPLATE_NAME";

CREATE VIEW "__qti_zik7jovgsm"."fragment_template_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_TEMPLATE_REF"."assembly", "FRAGMENT_TEMPLATE_REF"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_TEMPLATE_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_TEMPLATE_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_REF"."identifier", "FRAGMENT_TEMPLATE_REF"."instance", "FRAGMENT_TEMPLATE_REF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["FRAGMENT_TEMPLATE_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_REF"."package", "FRAGMENT_TEMPLATE_REF"."path", "FRAGMENT_TEMPLATE_REF"."start"
FROM "qti"."fragment_template_ref" AS "FRAGMENT_TEMPLATE_REF";

CREATE VIEW "__qti_zik7jovgsm"."hottext" ("identifier", "package", "path", "start") AS
SELECT "HOTTEXT"."identifier", "HOTTEXT"."package", "HOTTEXT"."path", "HOTTEXT"."start"
FROM "qti"."hottext" AS "HOTTEXT";

CREATE VIEW "__qti_zik7jovgsm"."inclusion" ("package", "parent_kind", "parent_kind_name", "path", "placement", "placement_name", "root", "root_name", "start") AS
SELECT "INCLUSION"."package", "INCLUSION"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["INCLUSION"."parent_kind" + 1]::"pg_catalog"."text", "INCLUSION"."path", "INCLUSION"."placement", ("qti"."__site_placement_names_tpgper3fv7"())["INCLUSION"."placement" + 1]::"pg_catalog"."text", "INCLUSION"."root", ("qti"."__node_kind_names_2kjjl7j2hz"())["INCLUSION"."root" + 1]::"pg_catalog"."text", "INCLUSION"."start"
FROM "qti"."inclusion" AS "INCLUSION";

CREATE VIEW "__qti_zik7jovgsm"."instance" ("assembly", "assembly_kind", "assembly_kind_name", "at", "bindings", "children", "choices", "document", "end", "hottexts", "ids", "package", "parent", "root_kind", "root_kind_name", "site", "site_document", "start") AS
SELECT "INSTANCE"."assembly", "INSTANCE"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["INSTANCE"."assembly_kind" + 1]::"pg_catalog"."text", "INSTANCE"."at", "INSTANCE"."bindings", "INSTANCE"."children", "INSTANCE"."choices", "INSTANCE"."document", "INSTANCE"."end", "INSTANCE"."hottexts", "INSTANCE"."ids", "INSTANCE"."package", "INSTANCE"."parent", "INSTANCE"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["INSTANCE"."root_kind" + 1]::"pg_catalog"."text", "INSTANCE"."site", "INSTANCE"."site_document", "INSTANCE"."start"
FROM "qti"."instance" AS "INSTANCE";

CREATE VIEW "__qti_zik7jovgsm"."interaction" ("module_forms", "package", "path", "start") AS
SELECT "INTERACTION"."module_forms", "INTERACTION"."package", "INTERACTION"."path", "INTERACTION"."start"
FROM "qti"."interaction" AS "INTERACTION";

CREATE VIEW "__qti_zik7jovgsm"."interaction_attribute" ("kind", "kind_name", "lexical", "name", "name_name", "package", "path", "root_kind", "root_kind_name", "start", "lexical_digest", "value", "value_digest") AS
SELECT "INTERACTION_ATTRIBUTE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["INTERACTION_ATTRIBUTE"."kind" + 1]::"pg_catalog"."text", "INTERACTION_ATTRIBUTE"."lexical", "INTERACTION_ATTRIBUTE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["INTERACTION_ATTRIBUTE"."name" + 1]::"pg_catalog"."text", "INTERACTION_ATTRIBUTE"."package", "INTERACTION_ATTRIBUTE"."path", "INTERACTION_ATTRIBUTE"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["INTERACTION_ATTRIBUTE"."root_kind" + 1]::"pg_catalog"."text", "INTERACTION_ATTRIBUTE"."start", "INTERACTION_ATTRIBUTE"."lexical_digest", "INTERACTION_ATTRIBUTE"."value", "INTERACTION_ATTRIBUTE"."value_digest"
FROM "qti"."interaction_attribute" AS "INTERACTION_ATTRIBUTE";

CREATE VIEW "__qti_zik7jovgsm"."item_ref_document" ("package", "path", "start", "target") AS
SELECT "ITEM_REF_DOCUMENT"."package", "ITEM_REF_DOCUMENT"."path", "ITEM_REF_DOCUMENT"."start", "ITEM_REF_DOCUMENT"."target"
FROM "qti"."item_ref_document" AS "ITEM_REF_DOCUMENT";

CREATE VIEW "__qti_zik7jovgsm"."item_ref_href" ("package", "path", "start", "target") AS
SELECT "ITEM_REF_HREF"."package", "ITEM_REF_HREF"."path", "ITEM_REF_HREF"."start", "ITEM_REF_HREF"."target"
FROM "qti"."item_ref_href" AS "ITEM_REF_HREF";

CREATE VIEW "__qti_zik7jovgsm"."item_ref_target" ("item_package", "item_path", "package", "path", "start") AS
SELECT "ITEM_REF_TARGET"."item_package", "ITEM_REF_TARGET"."item_path", "ITEM_REF_TARGET"."package", "ITEM_REF_TARGET"."path", "ITEM_REF_TARGET"."start"
FROM "qti"."item_ref_target" AS "ITEM_REF_TARGET";

CREATE VIEW "__qti_zik7jovgsm"."item_ref_trait" ("package", "path", "start", "trait", "trait_name") AS
SELECT "ITEM_REF_TRAIT"."package", "ITEM_REF_TRAIT"."path", "ITEM_REF_TRAIT"."start", "ITEM_REF_TRAIT"."trait", ("qti"."__item_trait_kind_names_zpw6gctno4"())["ITEM_REF_TRAIT"."trait" + 1]::"pg_catalog"."text"
FROM "qti"."item_ref_trait" AS "ITEM_REF_TRAIT";

CREATE VIEW "__qti_zik7jovgsm"."literal" ("base_type", "base_type_name", "package", "path", "start", "text") AS
SELECT "LITERAL"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["LITERAL"."base_type" + 1]::"pg_catalog"."text", "LITERAL"."package", "LITERAL"."path", "LITERAL"."start", "LITERAL"."text"
FROM "qti"."literal" AS "LITERAL";

CREATE VIEW "__qti_zik7jovgsm"."literal_typed" ("package", "path", "start", "text", "type_code", "type_code_name", "base_type", "base_type_name") AS
SELECT "LITERAL_TYPED"."package", "LITERAL_TYPED"."path", "LITERAL_TYPED"."start", "LITERAL_TYPED"."text", "LITERAL_TYPED"."type_code", ("qti"."__base_type_names_ok3nu5nck4"())["LITERAL_TYPED"."type_code" + 1]::"pg_catalog"."text", "LITERAL_TYPED"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["LITERAL_TYPED"."base_type" + 1]::"pg_catalog"."text"
FROM "qti"."literal_typed" AS "LITERAL_TYPED";

CREATE VIEW "__qti_zik7jovgsm"."media" ("digest", "package", "path") AS
SELECT "MEDIA"."digest", "MEDIA"."package", "MEDIA"."path"
FROM "qti"."media" AS "MEDIA";

CREATE VIEW "__qti_zik7jovgsm"."namespace" ("at", "package", "path", "prefix", "start", "uri", "prefix_digest") AS
SELECT "NAMESPACE"."at", "NAMESPACE"."package", "NAMESPACE"."path", "NAMESPACE"."prefix", "NAMESPACE"."start", "NAMESPACE"."uri", "NAMESPACE"."prefix_digest"
FROM "qti"."namespace" AS "NAMESPACE";

CREATE VIEW "__qti_zik7jovgsm"."node" ("at", "attributes", "attrs", "barred_children", "chars", "chars_after", "chars_was", "children", "counted_children", "element_children", "elements", "elements_was", "end", "first", "governor", "governor_name", "kind", "kind_name", "last", "last_state", "last_state_name", "open_attributes", "package", "parent", "parent_ancestry", "parent_governor", "parent_governor_name", "parent_kind", "parent_kind_name", "parent_language", "parent_language_name", "parent_nearest", "parent_nearest_kind", "parent_nearest_kind_name", "parent_parent_kind", "parent_parent_kind_name", "path", "prefix", "start", "string_value", "was", "was_name", "ancestry", "chars_after_digest", "chars_was_digest", "language", "language_name", "nearest", "nearest_kind", "nearest_kind_name", "state", "state_name", "string_value_digest") AS
SELECT "NODE"."at", "NODE"."attributes", "NODE"."attrs", "NODE"."barred_children", "NODE"."chars", "NODE"."chars_after", "NODE"."chars_was", "NODE"."children", "NODE"."counted_children", "NODE"."element_children", "NODE"."elements", "NODE"."elements_was", "NODE"."end", "NODE"."first", "NODE"."governor", ("qti"."__governor_names_5iyqoypcnh"())["NODE"."governor" + 1]::"pg_catalog"."text", "NODE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["NODE"."kind" + 1]::"pg_catalog"."text", "NODE"."last", "NODE"."last_state", ("qti"."__position_names_sglcn7ygpg"())["NODE"."last_state" + 1]::"pg_catalog"."text", "NODE"."open_attributes", "NODE"."package", "NODE"."parent", "NODE"."parent_ancestry", "NODE"."parent_governor", ("qti"."__governor_names_5iyqoypcnh"())["NODE"."parent_governor" + 1]::"pg_catalog"."text", "NODE"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["NODE"."parent_kind" + 1]::"pg_catalog"."text", "NODE"."parent_language", ("qti"."__language_names_pvmtywwssv"())["NODE"."parent_language" + 1]::"pg_catalog"."text", "NODE"."parent_nearest", "NODE"."parent_nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["NODE"."parent_nearest_kind" + 1]::"pg_catalog"."text", "NODE"."parent_parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["NODE"."parent_parent_kind" + 1]::"pg_catalog"."text", "NODE"."path", "NODE"."prefix", "NODE"."start", "NODE"."string_value", "NODE"."was", ("qti"."__position_names_sglcn7ygpg"())["NODE"."was" + 1]::"pg_catalog"."text", "NODE"."ancestry", "NODE"."chars_after_digest", "NODE"."chars_was_digest", "NODE"."language", ("qti"."__language_names_pvmtywwssv"())["NODE"."language" + 1]::"pg_catalog"."text", "NODE"."nearest", "NODE"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["NODE"."nearest_kind" + 1]::"pg_catalog"."text", "NODE"."state", ("qti"."__position_names_sglcn7ygpg"())["NODE"."state" + 1]::"pg_catalog"."text", "NODE"."string_value_digest"
FROM "qti"."node" AS "NODE";

CREATE VIEW "__qti_zik7jovgsm"."open_attribute" ("at", "class", "class_name", "element_namespace", "governor", "governor_name", "kind", "kind_name", "lexical", "local", "package", "path", "prefix", "slot", "start", "uri", "local_digest", "uri_digest") AS
SELECT "OPEN_ATTRIBUTE"."at", "OPEN_ATTRIBUTE"."class", ("qti"."__attribute_name_names_q6tmzcty4e"())["OPEN_ATTRIBUTE"."class" + 1]::"pg_catalog"."text", "OPEN_ATTRIBUTE"."element_namespace", "OPEN_ATTRIBUTE"."governor", ("qti"."__governor_names_5iyqoypcnh"())["OPEN_ATTRIBUTE"."governor" + 1]::"pg_catalog"."text", "OPEN_ATTRIBUTE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["OPEN_ATTRIBUTE"."kind" + 1]::"pg_catalog"."text", "OPEN_ATTRIBUTE"."lexical", "OPEN_ATTRIBUTE"."local", "OPEN_ATTRIBUTE"."package", "OPEN_ATTRIBUTE"."path", "OPEN_ATTRIBUTE"."prefix", "OPEN_ATTRIBUTE"."slot", "OPEN_ATTRIBUTE"."start", "OPEN_ATTRIBUTE"."uri", "OPEN_ATTRIBUTE"."local_digest", "OPEN_ATTRIBUTE"."uri_digest"
FROM "qti"."open_attribute" AS "OPEN_ATTRIBUTE";

CREATE VIEW "__qti_zik7jovgsm"."open_attribute_entity" ("at", "entity", "offset", "package", "path", "start") AS
SELECT "OPEN_ATTRIBUTE_ENTITY"."at", "OPEN_ATTRIBUTE_ENTITY"."entity", "OPEN_ATTRIBUTE_ENTITY"."offset", "OPEN_ATTRIBUTE_ENTITY"."package", "OPEN_ATTRIBUTE_ENTITY"."path", "OPEN_ATTRIBUTE_ENTITY"."start"
FROM "qti"."open_attribute_entity" AS "OPEN_ATTRIBUTE_ENTITY";

CREATE VIEW "__qti_zik7jovgsm"."open_element_name" ("local", "namespace", "package", "path", "start", "expanded") AS
SELECT "OPEN_ELEMENT_NAME"."local", "OPEN_ELEMENT_NAME"."namespace", "OPEN_ELEMENT_NAME"."package", "OPEN_ELEMENT_NAME"."path", "OPEN_ELEMENT_NAME"."start", "OPEN_ELEMENT_NAME"."expanded"
FROM "qti"."open_element_name" AS "OPEN_ELEMENT_NAME";

CREATE VIEW "__qti_zik7jovgsm"."open_element_type" ("package", "path", "start", "type", "type_name") AS
SELECT "OPEN_ELEMENT_TYPE"."package", "OPEN_ELEMENT_TYPE"."path", "OPEN_ELEMENT_TYPE"."start", "OPEN_ELEMENT_TYPE"."type", ("qti"."__type_name_names_ksmacbo3df"())["OPEN_ELEMENT_TYPE"."type" + 1]::"pg_catalog"."text"
FROM "qti"."open_element_type" AS "OPEN_ELEMENT_TYPE";

CREATE VIEW "__qti_zik7jovgsm"."package" ("package") AS
SELECT "PACKAGE"."package"
FROM "qti"."package" AS "PACKAGE";

CREATE VIEW "__qti_zik7jovgsm"."package_item_ref" ("item_package", "item_path", "package", "path", "start") AS
SELECT "PACKAGE_ITEM_REF"."item_package", "PACKAGE_ITEM_REF"."item_path", "PACKAGE_ITEM_REF"."package", "PACKAGE_ITEM_REF"."path", "PACKAGE_ITEM_REF"."start"
FROM "qti"."package_item_ref" AS "PACKAGE_ITEM_REF";

CREATE VIEW "__qti_zik7jovgsm"."pci_module_form" ("package", "path", "source", "source_name", "start") AS
SELECT "PCI_MODULE_FORM"."package", "PCI_MODULE_FORM"."path", "PCI_MODULE_FORM"."source", ("qti"."__pci_module_source_names_xys3omq72w"())["PCI_MODULE_FORM"."source" + 1]::"pg_catalog"."text", "PCI_MODULE_FORM"."start"
FROM "qti"."pci_module_form" AS "PCI_MODULE_FORM";

CREATE VIEW "__qti_zik7jovgsm"."pi" ("data", "package", "path", "start", "target") AS
SELECT "PI"."data", "PI"."package", "PI"."path", "PI"."start", "PI"."target"
FROM "qti"."pi" AS "PI";

CREATE VIEW "__qti_zik7jovgsm"."placed_binding" ("adaptive", "assembly", "attribute", "attribute_name", "identifier", "instance", "package", "path", "start") AS
SELECT "PLACED_BINDING"."adaptive", "PLACED_BINDING"."assembly", "PLACED_BINDING"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["PLACED_BINDING"."attribute" + 1]::"pg_catalog"."text", "PLACED_BINDING"."identifier", "PLACED_BINDING"."instance", "PLACED_BINDING"."package", "PLACED_BINDING"."path", "PLACED_BINDING"."start"
FROM "qti"."placed_binding" AS "PLACED_BINDING";

CREATE VIEW "__qti_zik7jovgsm"."placed_choice" ("assembly", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "PLACED_CHOICE"."assembly", "PLACED_CHOICE"."identifier", "PLACED_CHOICE"."instance", "PLACED_CHOICE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["PLACED_CHOICE"."kind" + 1]::"pg_catalog"."text", "PLACED_CHOICE"."package", "PLACED_CHOICE"."path", "PLACED_CHOICE"."start"
FROM "qti"."placed_choice" AS "PLACED_CHOICE";

CREATE VIEW "__qti_zik7jovgsm"."placed_expression" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start", "base_type_bit", "cardinality_bit") AS
SELECT "PLACED_EXPRESSION"."assembly", "PLACED_EXPRESSION"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["PLACED_EXPRESSION"."base_type" + 1]::"pg_catalog"."text", "PLACED_EXPRESSION"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["PLACED_EXPRESSION"."cardinality" + 1]::"pg_catalog"."text", "PLACED_EXPRESSION"."instance", "PLACED_EXPRESSION"."package", "PLACED_EXPRESSION"."path", "PLACED_EXPRESSION"."start", "PLACED_EXPRESSION"."base_type_bit", "PLACED_EXPRESSION"."cardinality_bit"
FROM "qti"."placed_expression" AS "PLACED_EXPRESSION";

CREATE VIEW "__qti_zik7jovgsm"."placed_hottext" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "PLACED_HOTTEXT"."assembly", "PLACED_HOTTEXT"."identifier", "PLACED_HOTTEXT"."instance", "PLACED_HOTTEXT"."package", "PLACED_HOTTEXT"."path", "PLACED_HOTTEXT"."start"
FROM "qti"."placed_hottext" AS "PLACED_HOTTEXT";

CREATE VIEW "__qti_zik7jovgsm"."placed_id" ("assembly", "assembly_kind", "assembly_kind_name", "id", "instance", "owner", "package", "path", "start", "id_digest") AS
SELECT "PLACED_ID"."assembly", "PLACED_ID"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["PLACED_ID"."assembly_kind" + 1]::"pg_catalog"."text", "PLACED_ID"."id", "PLACED_ID"."instance", "PLACED_ID"."owner", "PLACED_ID"."package", "PLACED_ID"."path", "PLACED_ID"."start", "PLACED_ID"."id_digest"
FROM "qti"."placed_id" AS "PLACED_ID";

CREATE VIEW "__qti_zik7jovgsm"."placed_share_target" ("assembly", "id", "id_digest", "instance", "package", "path", "start", "target", "target_instance", "target_start") AS
SELECT "PLACED_SHARE_TARGET"."assembly", "PLACED_SHARE_TARGET"."id", "PLACED_SHARE_TARGET"."id_digest", "PLACED_SHARE_TARGET"."instance", "PLACED_SHARE_TARGET"."package", "PLACED_SHARE_TARGET"."path", "PLACED_SHARE_TARGET"."start", "PLACED_SHARE_TARGET"."target", "PLACED_SHARE_TARGET"."target_instance", "PLACED_SHARE_TARGET"."target_start"
FROM "qti"."placed_share_target" AS "PLACED_SHARE_TARGET";

CREATE VIEW "__qti_zik7jovgsm"."placed_variable_ref" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "identifier", "instance", "package", "path", "resolution", "resolution_name", "root_kind", "root_kind_name", "start") AS
SELECT "PLACED_VARIABLE_REF"."assembly", "PLACED_VARIABLE_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["PLACED_VARIABLE_REF"."attribute" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["PLACED_VARIABLE_REF"."base_type" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["PLACED_VARIABLE_REF"."cardinality" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."identifier", "PLACED_VARIABLE_REF"."instance", "PLACED_VARIABLE_REF"."package", "PLACED_VARIABLE_REF"."path", "PLACED_VARIABLE_REF"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["PLACED_VARIABLE_REF"."resolution" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["PLACED_VARIABLE_REF"."root_kind" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."start"
FROM "qti"."placed_variable_ref" AS "PLACED_VARIABLE_REF";

CREATE VIEW "__qti_zik7jovgsm"."reference" ("kind", "kind_name", "lead", "name", "name_name", "package", "params", "path", "scope", "scope_name", "start", "target", "trail") AS
SELECT "REFERENCE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["REFERENCE"."kind" + 1]::"pg_catalog"."text", "REFERENCE"."lead", "REFERENCE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["REFERENCE"."name" + 1]::"pg_catalog"."text", "REFERENCE"."package", "REFERENCE"."params", "REFERENCE"."path", "REFERENCE"."scope", ("qti"."__href_scope_names_lkmetp3zpn"())["REFERENCE"."scope" + 1]::"pg_catalog"."text", "REFERENCE"."start", "REFERENCE"."target", "REFERENCE"."trail"
FROM "qti"."reference" AS "REFERENCE";

CREATE VIEW "__qti_zik7jovgsm"."reference_path" ("kind", "kind_name", "name", "name_name", "package", "path", "start", "target") AS
SELECT "REFERENCE_PATH"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["REFERENCE_PATH"."kind" + 1]::"pg_catalog"."text", "REFERENCE_PATH"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["REFERENCE_PATH"."name" + 1]::"pg_catalog"."text", "REFERENCE_PATH"."package", "REFERENCE_PATH"."path", "REFERENCE_PATH"."start", "REFERENCE_PATH"."target"
FROM "qti"."reference_path" AS "REFERENCE_PATH";

CREATE VIEW "__qti_zik7jovgsm"."referring_document" ("contexts", "feedbacks", "package", "path", "prints", "templates") AS
SELECT "REFERRING_DOCUMENT"."contexts", "REFERRING_DOCUMENT"."feedbacks", "REFERRING_DOCUMENT"."package", "REFERRING_DOCUMENT"."path", "REFERRING_DOCUMENT"."prints", "REFERRING_DOCUMENT"."templates"
FROM "qti"."referring_document" AS "REFERRING_DOCUMENT";

CREATE VIEW "__qti_zik7jovgsm"."resource_document" ("package", "path", "root_kind", "root_kind_name", "type", "type_name", "document_type", "document_type_name") AS
SELECT "RESOURCE_DOCUMENT"."package", "RESOURCE_DOCUMENT"."path", "RESOURCE_DOCUMENT"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["RESOURCE_DOCUMENT"."root_kind" + 1]::"pg_catalog"."text", "RESOURCE_DOCUMENT"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["RESOURCE_DOCUMENT"."type" + 1]::"pg_catalog"."text", "RESOURCE_DOCUMENT"."document_type", ("qti"."__document_type_names_ot37qp5org"())["RESOURCE_DOCUMENT"."document_type" + 1]::"pg_catalog"."text"
FROM "qti"."resource_document" AS "RESOURCE_DOCUMENT";

CREATE VIEW "__qti_zik7jovgsm"."resource_href" ("package", "path", "scope", "scope_name", "start") AS
SELECT "RESOURCE_HREF"."package", "RESOURCE_HREF"."path", "RESOURCE_HREF"."scope", ("qti"."__href_scope_names_lkmetp3zpn"())["RESOURCE_HREF"."scope" + 1]::"pg_catalog"."text", "RESOURCE_HREF"."start"
FROM "qti"."resource_href" AS "RESOURCE_HREF";

CREATE VIEW "__qti_zik7jovgsm"."resource_href_outside" ("package", "path", "start", "target", "target_digest") AS
SELECT "RESOURCE_HREF_OUTSIDE"."package", "RESOURCE_HREF_OUTSIDE"."path", "RESOURCE_HREF_OUTSIDE"."start", "RESOURCE_HREF_OUTSIDE"."target", "RESOURCE_HREF_OUTSIDE"."target_digest"
FROM "qti"."resource_href_outside" AS "RESOURCE_HREF_OUTSIDE";

CREATE VIEW "__qti_zik7jovgsm"."resource_href_path" ("package", "path", "start", "target") AS
SELECT "RESOURCE_HREF_PATH"."package", "RESOURCE_HREF_PATH"."path", "RESOURCE_HREF_PATH"."start", "RESOURCE_HREF_PATH"."target"
FROM "qti"."resource_href_path" AS "RESOURCE_HREF_PATH";

CREATE VIEW "__qti_zik7jovgsm"."sd_decl" ("package", "path", "standalone", "standalone_name") AS
SELECT "SD_DECL"."package", "SD_DECL"."path", "SD_DECL"."standalone", ("qti"."__xml_standalone_names_psf7bszcug"())["SD_DECL"."standalone" + 1]::"pg_catalog"."text"
FROM "qti"."sd_decl" AS "SD_DECL";

CREATE VIEW "__qti_zik7jovgsm"."share_fragment" ("assembled", "id", "id_digest", "package", "path", "placements", "start") AS
SELECT "SHARE_FRAGMENT"."assembled", "SHARE_FRAGMENT"."id", "SHARE_FRAGMENT"."id_digest", "SHARE_FRAGMENT"."package", "SHARE_FRAGMENT"."path", "SHARE_FRAGMENT"."placements", "SHARE_FRAGMENT"."start"
FROM "qti"."share_fragment" AS "SHARE_FRAGMENT";

CREATE VIEW "__qti_zik7jovgsm"."share_target" ("id", "package", "path", "start", "target_start", "id_digest") AS
SELECT "SHARE_TARGET"."id", "SHARE_TARGET"."package", "SHARE_TARGET"."path", "SHARE_TARGET"."start", "SHARE_TARGET"."target_start", "SHARE_TARGET"."id_digest"
FROM "qti"."share_target" AS "SHARE_TARGET";

CREATE VIEW "__qti_zik7jovgsm"."site_target" ("ancestry", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent_kind", "parent_kind_name", "path", "placement", "placement_name", "start", "target", "target_nearest", "target_nearest_kind", "target_nearest_kind_name", "target_nearest_path", "target_root", "target_root_name") AS
SELECT "SITE_TARGET"."ancestry", "SITE_TARGET"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["SITE_TARGET"."kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."nearest", "SITE_TARGET"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["SITE_TARGET"."nearest_kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."package", "SITE_TARGET"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["SITE_TARGET"."parent_kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."path", "SITE_TARGET"."placement", ("qti"."__site_placement_names_tpgper3fv7"())["SITE_TARGET"."placement" + 1]::"pg_catalog"."text", "SITE_TARGET"."start", "SITE_TARGET"."target", "SITE_TARGET"."target_nearest", "SITE_TARGET"."target_nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["SITE_TARGET"."target_nearest_kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."target_nearest_path", "SITE_TARGET"."target_root", ("qti"."__node_kind_names_2kjjl7j2hz"())["SITE_TARGET"."target_root" + 1]::"pg_catalog"."text"
FROM "qti"."site_target" AS "SITE_TARGET";

CREATE VIEW "__qti_zik7jovgsm"."srcset" ("package", "path", "start", "token_text", "tokens", "trail", "token_text_digest") AS
SELECT "SRCSET"."package", "SRCSET"."path", "SRCSET"."start", "SRCSET"."token_text", "SRCSET"."tokens", "SRCSET"."trail", "SRCSET"."token_text_digest"
FROM "qti"."srcset" AS "SRCSET";

CREATE VIEW "__qti_zik7jovgsm"."srcset_candidate" ("at", "descriptor", "lead", "package", "path", "pieces_after", "pieces_was", "scope", "scope_name", "start", "url", "piece", "pieces_after_digest", "pieces_was_digest") AS
SELECT "SRCSET_CANDIDATE"."at", "SRCSET_CANDIDATE"."descriptor", "SRCSET_CANDIDATE"."lead", "SRCSET_CANDIDATE"."package", "SRCSET_CANDIDATE"."path", "SRCSET_CANDIDATE"."pieces_after", "SRCSET_CANDIDATE"."pieces_was", "SRCSET_CANDIDATE"."scope", ("qti"."__href_scope_names_lkmetp3zpn"())["SRCSET_CANDIDATE"."scope" + 1]::"pg_catalog"."text", "SRCSET_CANDIDATE"."start", "SRCSET_CANDIDATE"."url", "SRCSET_CANDIDATE"."piece", "SRCSET_CANDIDATE"."pieces_after_digest", "SRCSET_CANDIDATE"."pieces_was_digest"
FROM "qti"."srcset_candidate" AS "SRCSET_CANDIDATE";

CREATE VIEW "__qti_zik7jovgsm"."text_reference" ("kind", "kind_name", "lead", "package", "params", "path", "scope", "scope_name", "start", "target", "trail") AS
SELECT "TEXT_REFERENCE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["TEXT_REFERENCE"."kind" + 1]::"pg_catalog"."text", "TEXT_REFERENCE"."lead", "TEXT_REFERENCE"."package", "TEXT_REFERENCE"."params", "TEXT_REFERENCE"."path", "TEXT_REFERENCE"."scope", ("qti"."__href_scope_names_lkmetp3zpn"())["TEXT_REFERENCE"."scope" + 1]::"pg_catalog"."text", "TEXT_REFERENCE"."start", "TEXT_REFERENCE"."target", "TEXT_REFERENCE"."trail"
FROM "qti"."text_reference" AS "TEXT_REFERENCE";

CREATE VIEW "__qti_zik7jovgsm"."text_reference_path" ("kind", "kind_name", "package", "path", "start", "target") AS
SELECT "TEXT_REFERENCE_PATH"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["TEXT_REFERENCE_PATH"."kind" + 1]::"pg_catalog"."text", "TEXT_REFERENCE_PATH"."package", "TEXT_REFERENCE_PATH"."path", "TEXT_REFERENCE_PATH"."start", "TEXT_REFERENCE_PATH"."target"
FROM "qti"."text_reference_path" AS "TEXT_REFERENCE_PATH";

CREATE VIEW "__qti_zik7jovgsm"."variable_ref" ("after", "attribute", "attribute_name", "before", "identifier", "language", "language_name", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "VARIABLE_REF"."after", "VARIABLE_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["VARIABLE_REF"."attribute" + 1]::"pg_catalog"."text", "VARIABLE_REF"."before", "VARIABLE_REF"."identifier", "VARIABLE_REF"."language", ("qti"."__language_names_pvmtywwssv"())["VARIABLE_REF"."language" + 1]::"pg_catalog"."text", "VARIABLE_REF"."package", "VARIABLE_REF"."path", "VARIABLE_REF"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["VARIABLE_REF"."root_kind" + 1]::"pg_catalog"."text", "VARIABLE_REF"."start"
FROM "qti"."variable_ref" AS "VARIABLE_REF";

CREATE VIEW "__qti_zik7jovgsm"."xml_decl" ("package", "path", "version") AS
SELECT "XML_DECL"."package", "XML_DECL"."path", "XML_DECL"."version"
FROM "qti"."xml_decl" AS "XML_DECL";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3fiky4gm7a" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_UO7HQ5DNGW"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UO7HQ5DNGW"."kind" + 1]::"pg_catalog"."text", "__STORED_UO7HQ5DNGW"."package", "__STORED_UO7HQ5DNGW"."path", "__STORED_UO7HQ5DNGW"."start", "__STORED_UO7HQ5DNGW"."value", "__STORED_UO7HQ5DNGW"."value_digest"
FROM "qti"."__stored_uo7hq5dngw" AS "__STORED_UO7HQ5DNGW";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vdjlg4vpv3" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_LN3HRBEYKA"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LN3HRBEYKA"."kind" + 1]::"pg_catalog"."text", "__STORED_LN3HRBEYKA"."package", "__STORED_LN3HRBEYKA"."path", "__STORED_LN3HRBEYKA"."start", "__STORED_LN3HRBEYKA"."value", "__STORED_LN3HRBEYKA"."value_digest"
FROM "qti"."__stored_ln3hrbeyka" AS "__STORED_LN3HRBEYKA";

CREATE VIEW "__qti_zik7jovgsm"."__stored_qcgiil4f3d" ("at", "package", "path", "share") AS
SELECT "__STORED_T7IX677DKI"."at", "__STORED_T7IX677DKI"."package", "__STORED_T7IX677DKI"."path", "__STORED_T7IX677DKI"."share"
FROM "qti"."__stored_t7ix677dki" AS "__STORED_T7IX677DKI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_nh7a5cdz7o" ("anchor", "anchor_document", "assembly", "instance", "package") AS
SELECT "__STORED_BUMITMOZT4"."anchor", "__STORED_BUMITMOZT4"."anchor_document", "__STORED_BUMITMOZT4"."assembly", "__STORED_BUMITMOZT4"."instance", "__STORED_BUMITMOZT4"."package"
FROM "qti"."__stored_bumitmozt4" AS "__STORED_BUMITMOZT4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_qf3cptxxvh" ("package", "path", "start", "type", "type_name") AS
SELECT "__STORED_NDTPW3VERV"."package", "__STORED_NDTPW3VERV"."path", "__STORED_NDTPW3VERV"."start", "__STORED_NDTPW3VERV"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_NDTPW3VERV"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_ndtpw3verv" AS "__STORED_NDTPW3VERV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ohlpeldkpz" ("assembly", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_YEZMXLUDM4"."assembly", "__STORED_YEZMXLUDM4"."identifier", "__STORED_YEZMXLUDM4"."instance", "__STORED_YEZMXLUDM4"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_YEZMXLUDM4"."kind" + 1]::"pg_catalog"."text", "__STORED_YEZMXLUDM4"."package", "__STORED_YEZMXLUDM4"."path", "__STORED_YEZMXLUDM4"."start"
FROM "qti"."__stored_yezmxludm4" AS "__STORED_YEZMXLUDM4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_uyavzqyevt" ("assembly", "instance", "named", "package", "point", "point_end", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_REEG75HDEJ"."assembly", "__STORED_REEG75HDEJ"."instance", "__STORED_REEG75HDEJ"."named", "__STORED_REEG75HDEJ"."package", "__STORED_REEG75HDEJ"."point", "__STORED_REEG75HDEJ"."point_end", "__STORED_REEG75HDEJ"."start", "__STORED_REEG75HDEJ"."target_end", "__STORED_REEG75HDEJ"."target_instance", "__STORED_REEG75HDEJ"."target_path"
FROM "qti"."__stored_reeg75hdej" AS "__STORED_REEG75HDEJ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_mxorygp657" ("owner", "package", "path") AS
SELECT "__STORED_RWRDY2WON7"."owner", "__STORED_RWRDY2WON7"."package", "__STORED_RWRDY2WON7"."path"
FROM "qti"."__stored_rwrdy2won7" AS "__STORED_RWRDY2WON7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_pn2sih4mor" ("package", "parent", "path") AS
SELECT "__STORED_ZX2WHUIZNV"."package", "__STORED_ZX2WHUIZNV"."parent", "__STORED_ZX2WHUIZNV"."path"
FROM "qti"."__stored_zx2whuiznv" AS "__STORED_ZX2WHUIZNV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_koq3hfwawd" ("at", "package", "path", "start") AS
SELECT "__STORED_ECRL3JVOR7"."at", "__STORED_ECRL3JVOR7"."package", "__STORED_ECRL3JVOR7"."path", "__STORED_ECRL3JVOR7"."start"
FROM "qti"."__stored_ecrl3jvor7" AS "__STORED_ECRL3JVOR7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_hrhpyytjmi" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_6J5ID5BEVE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6J5ID5BEVE"."kind" + 1]::"pg_catalog"."text", "__STORED_6J5ID5BEVE"."package", "__STORED_6J5ID5BEVE"."path", "__STORED_6J5ID5BEVE"."start", "__STORED_6J5ID5BEVE"."value", "__STORED_6J5ID5BEVE"."value_digest"
FROM "qti"."__stored_6j5id5beve" AS "__STORED_6J5ID5BEVE";

CREATE VIEW "__qti_zik7jovgsm"."__stored_pgqakrpri5" ("package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_C7HSE5YK6D"."package", "__STORED_C7HSE5YK6D"."path", "__STORED_C7HSE5YK6D"."source", "__STORED_C7HSE5YK6D"."source_end", "__STORED_C7HSE5YK6D"."source_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_C7HSE5YK6D"."source_kind" + 1]::"pg_catalog"."text", "__STORED_C7HSE5YK6D"."start", "__STORED_C7HSE5YK6D"."target"
FROM "qti"."__stored_c7hse5yk6d" AS "__STORED_C7HSE5YK6D";

CREATE VIEW "__qti_zik7jovgsm"."__stored_a5vj5j7pb5" ("package", "path", "start") AS
SELECT "__STORED_24IULQZIYB"."package", "__STORED_24IULQZIYB"."path", "__STORED_24IULQZIYB"."start"
FROM "qti"."__stored_24iulqziyb" AS "__STORED_24IULQZIYB";

CREATE VIEW "__qti_zik7jovgsm"."__stored_aqh462ydes" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_AWDANKCSWH"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_AWDANKCSWH"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_AWDANKCSWH"."identifier", "__STORED_AWDANKCSWH"."package", "__STORED_AWDANKCSWH"."path", "__STORED_AWDANKCSWH"."start"
FROM "qti"."__stored_awdankcswh" AS "__STORED_AWDANKCSWH";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5dvcettgny" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_URMUHZ62LT"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_URMUHZ62LT"."kind" + 1]::"pg_catalog"."text", "__STORED_URMUHZ62LT"."package", "__STORED_URMUHZ62LT"."path", "__STORED_URMUHZ62LT"."start", "__STORED_URMUHZ62LT"."value", "__STORED_URMUHZ62LT"."value_digest"
FROM "qti"."__stored_urmuhz62lt" AS "__STORED_URMUHZ62LT";

CREATE VIEW "__qti_zik7jovgsm"."__stored_q74lsp5jzo" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NBMYWKOXWO"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NBMYWKOXWO"."kind" + 1]::"pg_catalog"."text", "__STORED_NBMYWKOXWO"."package", "__STORED_NBMYWKOXWO"."path", "__STORED_NBMYWKOXWO"."start", "__STORED_NBMYWKOXWO"."value", "__STORED_NBMYWKOXWO"."value_digest"
FROM "qti"."__stored_nbmywkoxwo" AS "__STORED_NBMYWKOXWO";

CREATE VIEW "__qti_zik7jovgsm"."__stored_idmrkf5ghq" ("package", "path", "section", "start") AS
SELECT "__STORED_XGQUD3XRG3"."package", "__STORED_XGQUD3XRG3"."path", "__STORED_XGQUD3XRG3"."section", "__STORED_XGQUD3XRG3"."start"
FROM "qti"."__stored_xgqud3xrg3" AS "__STORED_XGQUD3XRG3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_lumtejrq75" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_JVYZS7WIP2"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_JVYZS7WIP2"."code" + 1]::"pg_catalog"."text", "__STORED_JVYZS7WIP2"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JVYZS7WIP2"."kind" + 1]::"pg_catalog"."text", "__STORED_JVYZS7WIP2"."package", "__STORED_JVYZS7WIP2"."path", "__STORED_JVYZS7WIP2"."start"
FROM "qti"."__stored_jvyzs7wip2" AS "__STORED_JVYZS7WIP2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_f36bkybctw" ("owner", "package", "path") AS
SELECT "__STORED_7S23QKB6K7"."owner", "__STORED_7S23QKB6K7"."package", "__STORED_7S23QKB6K7"."path"
FROM "qti"."__stored_7s23qkb6k7" AS "__STORED_7S23QKB6K7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_k7znjcpjds" ("package", "path", "start") AS
SELECT "__STORED_V3U2CO3N5E"."package", "__STORED_V3U2CO3N5E"."path", "__STORED_V3U2CO3N5E"."start"
FROM "qti"."__stored_v3u2co3n5e" AS "__STORED_V3U2CO3N5E";

CREATE VIEW "__qti_zik7jovgsm"."__stored_f2s3khkp7r" ("instance", "package", "path") AS
SELECT "__STORED_7M7NF7UM57"."instance", "__STORED_7M7NF7UM57"."package", "__STORED_7M7NF7UM57"."path"
FROM "qti"."__stored_7m7nf7um57" AS "__STORED_7M7NF7UM57";

CREATE VIEW "__qti_zik7jovgsm"."__stored_qfhan7og7x" ("assembly", "instance", "package", "section", "start") AS
SELECT "__STORED_QQXMPMNW3S"."assembly", "__STORED_QQXMPMNW3S"."instance", "__STORED_QQXMPMNW3S"."package", "__STORED_QQXMPMNW3S"."section", "__STORED_QQXMPMNW3S"."start"
FROM "qti"."__stored_qqxmpmnw3s" AS "__STORED_QQXMPMNW3S";

CREATE VIEW "__qti_zik7jovgsm"."__stored_u2cm65cpvc" ("package", "path", "start") AS
SELECT "__STORED_AAFI27Z5MI"."package", "__STORED_AAFI27Z5MI"."path", "__STORED_AAFI27Z5MI"."start"
FROM "qti"."__stored_aafi27z5mi" AS "__STORED_AAFI27Z5MI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_gkwdduv3nu" ("assembly", "identifier", "instance", "item", "package", "path", "start") AS
SELECT "__STORED_JN2LTTZOUL"."assembly", "__STORED_JN2LTTZOUL"."identifier", "__STORED_JN2LTTZOUL"."instance", "__STORED_JN2LTTZOUL"."item", "__STORED_JN2LTTZOUL"."package", "__STORED_JN2LTTZOUL"."path", "__STORED_JN2LTTZOUL"."start"
FROM "qti"."__stored_jn2lttzoul" AS "__STORED_JN2LTTZOUL";

CREATE VIEW "__qti_zik7jovgsm"."__stored_np4i3lo5ff" ("package", "path", "start") AS
SELECT "__STORED_H4NXWELJ7G"."package", "__STORED_H4NXWELJ7G"."path", "__STORED_H4NXWELJ7G"."start"
FROM "qti"."__stored_h4nxwelj7g" AS "__STORED_H4NXWELJ7G";

CREATE VIEW "__qti_zik7jovgsm"."__stored_epiw23224k" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_PGQJGR4G37"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_PGQJGR4G37"."kind" + 1]::"pg_catalog"."text", "__STORED_PGQJGR4G37"."package", "__STORED_PGQJGR4G37"."path", "__STORED_PGQJGR4G37"."start", "__STORED_PGQJGR4G37"."value", "__STORED_PGQJGR4G37"."value_digest"
FROM "qti"."__stored_pgqjgr4g37" AS "__STORED_PGQJGR4G37";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5tuhn3hwjm" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MJYHTTPIMS"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MJYHTTPIMS"."kind" + 1]::"pg_catalog"."text", "__STORED_MJYHTTPIMS"."package", "__STORED_MJYHTTPIMS"."path", "__STORED_MJYHTTPIMS"."start", "__STORED_MJYHTTPIMS"."value", "__STORED_MJYHTTPIMS"."value_digest"
FROM "qti"."__stored_mjyhttpims" AS "__STORED_MJYHTTPIMS";

CREATE VIEW "__qti_zik7jovgsm"."__stored_sljr23ydou" ("assembly", "end", "instance", "package", "parent", "path", "site", "site_document") AS
SELECT "__STORED_DR5DPCJEWM"."assembly", "__STORED_DR5DPCJEWM"."end", "__STORED_DR5DPCJEWM"."instance", "__STORED_DR5DPCJEWM"."package", "__STORED_DR5DPCJEWM"."parent", "__STORED_DR5DPCJEWM"."path", "__STORED_DR5DPCJEWM"."site", "__STORED_DR5DPCJEWM"."site_document"
FROM "qti"."__stored_dr5dpcjewm" AS "__STORED_DR5DPCJEWM";

CREATE VIEW "__qti_zik7jovgsm"."__stored_wmtgfbeqwt" ("name", "name_name", "package", "path", "start") AS
SELECT "__STORED_MV46NOVIKG"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_MV46NOVIKG"."name" + 1]::"pg_catalog"."text", "__STORED_MV46NOVIKG"."package", "__STORED_MV46NOVIKG"."path", "__STORED_MV46NOVIKG"."start"
FROM "qti"."__stored_mv46novikg" AS "__STORED_MV46NOVIKG";

CREATE VIEW "__qti_zik7jovgsm"."__stored_hic2bxgb73" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_5G7DONTX7A"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5G7DONTX7A"."kind" + 1]::"pg_catalog"."text", "__STORED_5G7DONTX7A"."package", "__STORED_5G7DONTX7A"."path", "__STORED_5G7DONTX7A"."start", "__STORED_5G7DONTX7A"."value", "__STORED_5G7DONTX7A"."value_digest"
FROM "qti"."__stored_5g7dontx7a" AS "__STORED_5G7DONTX7A";

CREATE VIEW "__qti_zik7jovgsm"."__stored_t6kbbtymfz" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_HPGPD3QLHU"."assembly", "__STORED_HPGPD3QLHU"."instance", "__STORED_HPGPD3QLHU"."operator", "__STORED_HPGPD3QLHU"."package", "__STORED_HPGPD3QLHU"."path"
FROM "qti"."__stored_hpgpd3qlhu" AS "__STORED_HPGPD3QLHU";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5dfdxl3rgs" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_MGB6R3OMNF"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_MGB6R3OMNF"."code" + 1]::"pg_catalog"."text", "__STORED_MGB6R3OMNF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MGB6R3OMNF"."kind" + 1]::"pg_catalog"."text", "__STORED_MGB6R3OMNF"."package", "__STORED_MGB6R3OMNF"."path", "__STORED_MGB6R3OMNF"."start"
FROM "qti"."__stored_mgb6r3omnf" AS "__STORED_MGB6R3OMNF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_puivfaknh3" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_U5PECKONTZ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_U5PECKONTZ"."kind" + 1]::"pg_catalog"."text", "__STORED_U5PECKONTZ"."package", "__STORED_U5PECKONTZ"."path", "__STORED_U5PECKONTZ"."start", "__STORED_U5PECKONTZ"."value", "__STORED_U5PECKONTZ"."value_digest"
FROM "qti"."__stored_u5peckontz" AS "__STORED_U5PECKONTZ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_z6inowgpsd" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GWJWM3JQPU"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_GWJWM3JQPU"."kind" + 1]::"pg_catalog"."text", "__STORED_GWJWM3JQPU"."package", "__STORED_GWJWM3JQPU"."path", "__STORED_GWJWM3JQPU"."start", "__STORED_GWJWM3JQPU"."value", "__STORED_GWJWM3JQPU"."value_digest"
FROM "qti"."__stored_gwjwm3jqpu" AS "__STORED_GWJWM3JQPU";

CREATE VIEW "__qti_zik7jovgsm"."__stored_zz5tr5n4sc" ("assembly", "instance", "owner", "package", "path", "source", "start", "target") AS
SELECT "__STORED_VLGNZOG7T4"."assembly", "__STORED_VLGNZOG7T4"."instance", "__STORED_VLGNZOG7T4"."owner", "__STORED_VLGNZOG7T4"."package", "__STORED_VLGNZOG7T4"."path", "__STORED_VLGNZOG7T4"."source", "__STORED_VLGNZOG7T4"."start", "__STORED_VLGNZOG7T4"."target"
FROM "qti"."__stored_vlgnzog7t4" AS "__STORED_VLGNZOG7T4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jnjytnmljb" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_KODAO637BI"."assembly", "__STORED_KODAO637BI"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_KODAO637BI"."cardinality" + 1]::"pg_catalog"."text", "__STORED_KODAO637BI"."instance", "__STORED_KODAO637BI"."operator", "__STORED_KODAO637BI"."package", "__STORED_KODAO637BI"."path"
FROM "qti"."__stored_kodao637bi" AS "__STORED_KODAO637BI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_adz2fhkubw" ("assembly", "instance", "package", "part") AS
SELECT "__STORED_V3RHO6INQX"."assembly", "__STORED_V3RHO6INQX"."instance", "__STORED_V3RHO6INQX"."package", "__STORED_V3RHO6INQX"."part"
FROM "qti"."__stored_v3rho6inqx" AS "__STORED_V3RHO6INQX";

CREATE VIEW "__qti_zik7jovgsm"."__stored_v7azdzikw3" ("identifier", "package", "path", "start") AS
SELECT "__STORED_UX2XOESYLB"."identifier", "__STORED_UX2XOESYLB"."package", "__STORED_UX2XOESYLB"."path", "__STORED_UX2XOESYLB"."start"
FROM "qti"."__stored_ux2xoesylb" AS "__STORED_UX2XOESYLB";

CREATE VIEW "__qti_zik7jovgsm"."__stored_cjqjpgnsgw" ("package", "path", "section", "select", "parts") AS
SELECT "__STORED_CKADNT47NP"."package", "__STORED_CKADNT47NP"."path", "__STORED_CKADNT47NP"."section", "__STORED_CKADNT47NP"."select", "__STORED_CKADNT47NP"."parts"
FROM "qti"."__stored_ckadnt47np" AS "__STORED_CKADNT47NP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_6hjnsrhrip" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_DYLGAKTQA2"."assembly", "__STORED_DYLGAKTQA2"."identifier", "__STORED_DYLGAKTQA2"."instance", "__STORED_DYLGAKTQA2"."package", "__STORED_DYLGAKTQA2"."path", "__STORED_DYLGAKTQA2"."start"
FROM "qti"."__stored_dylgaktqa2" AS "__STORED_DYLGAKTQA2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_w3wjprfxns" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_POSHAAQLL2"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_POSHAAQLL2"."kind" + 1]::"pg_catalog"."text", "__STORED_POSHAAQLL2"."package", "__STORED_POSHAAQLL2"."path", "__STORED_POSHAAQLL2"."start", "__STORED_POSHAAQLL2"."value", "__STORED_POSHAAQLL2"."value_digest"
FROM "qti"."__stored_poshaaqll2" AS "__STORED_POSHAAQLL2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2sei67lavg" ("anchor", "anchor_document", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_MRDXR5TGHM"."anchor", "__STORED_MRDXR5TGHM"."anchor_document", "__STORED_MRDXR5TGHM"."assembly", "__STORED_MRDXR5TGHM"."id_digest", "__STORED_MRDXR5TGHM"."instance", "__STORED_MRDXR5TGHM"."owner", "__STORED_MRDXR5TGHM"."package"
FROM "qti"."__stored_mrdxr5tghm" AS "__STORED_MRDXR5TGHM";

CREATE VIEW "__qti_zik7jovgsm"."__stored_b46ioro755" ("owner", "package", "path", "first", "last") AS
SELECT "__STORED_I4PMBUBIYV"."owner", "__STORED_I4PMBUBIYV"."package", "__STORED_I4PMBUBIYV"."path", "__STORED_I4PMBUBIYV"."first", "__STORED_I4PMBUBIYV"."last"
FROM "qti"."__stored_i4pmbubiyv" AS "__STORED_I4PMBUBIYV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_odstn7sskl" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_7TSADOA43E"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_7TSADOA43E"."kind" + 1]::"pg_catalog"."text", "__STORED_7TSADOA43E"."package", "__STORED_7TSADOA43E"."path", "__STORED_7TSADOA43E"."start", "__STORED_7TSADOA43E"."value", "__STORED_7TSADOA43E"."value_digest"
FROM "qti"."__stored_7tsadoa43e" AS "__STORED_7TSADOA43E";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bomeazfkcw" ("assembly", "instance", "package") AS
SELECT "__STORED_M6OTQAOOGT"."assembly", "__STORED_M6OTQAOOGT"."instance", "__STORED_M6OTQAOOGT"."package"
FROM "qti"."__stored_m6otqaoogt" AS "__STORED_M6OTQAOOGT";

CREATE VIEW "__qti_zik7jovgsm"."__stored_lhm4wks4rb" ("assembly", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_CONAE2HQYM"."assembly", "__STORED_CONAE2HQYM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_CONAE2HQYM"."attribute" + 1]::"pg_catalog"."text", "__STORED_CONAE2HQYM"."before", "__STORED_CONAE2HQYM"."identifier", "__STORED_CONAE2HQYM"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_CONAE2HQYM"."kind" + 1]::"pg_catalog"."text", "__STORED_CONAE2HQYM"."package", "__STORED_CONAE2HQYM"."path", "__STORED_CONAE2HQYM"."start"
FROM "qti"."__stored_conae2hqym" AS "__STORED_CONAE2HQYM";

CREATE VIEW "__qti_zik7jovgsm"."__stored_cicfkxa56f" ("owner", "package", "path", "section") AS
SELECT "__STORED_VGGRPK36IO"."owner", "__STORED_VGGRPK36IO"."package", "__STORED_VGGRPK36IO"."path", "__STORED_VGGRPK36IO"."section"
FROM "qti"."__stored_vggrpk36io" AS "__STORED_VGGRPK36IO";

CREATE VIEW "__qti_zik7jovgsm"."__stored_fa4vdgfnh3" ("package", "path") AS
SELECT "__STORED_SGCMT3FIEB"."package", "__STORED_SGCMT3FIEB"."path"
FROM "qti"."__stored_sgcmt3fieb" AS "__STORED_SGCMT3FIEB";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vkanncse3r" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_MG3UEZWHG4"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_MG3UEZWHG4"."base_type" + 1]::"pg_catalog"."text", "__STORED_MG3UEZWHG4"."package", "__STORED_MG3UEZWHG4"."path", "__STORED_MG3UEZWHG4"."start"
FROM "qti"."__stored_mg3uezwhg4" AS "__STORED_MG3UEZWHG4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vkevvelwaz" ("package", "path", "ref", "start", "template") AS
SELECT "__STORED_VFP3G23F7A"."package", "__STORED_VFP3G23F7A"."path", "__STORED_VFP3G23F7A"."ref", "__STORED_VFP3G23F7A"."start", "__STORED_VFP3G23F7A"."template"
FROM "qti"."__stored_vfp3g23f7a" AS "__STORED_VFP3G23F7A";

CREATE VIEW "__qti_zik7jovgsm"."__stored_joqsbwrcsk" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NRCCF57KFQ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NRCCF57KFQ"."kind" + 1]::"pg_catalog"."text", "__STORED_NRCCF57KFQ"."package", "__STORED_NRCCF57KFQ"."path", "__STORED_NRCCF57KFQ"."start", "__STORED_NRCCF57KFQ"."value", "__STORED_NRCCF57KFQ"."value_digest"
FROM "qti"."__stored_nrccf57kfq" AS "__STORED_NRCCF57KFQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_4fksllzb7i" ("at", "cn", "package", "path") AS
SELECT "__STORED_5QUFFX3O5N"."at", "__STORED_5QUFFX3O5N"."cn", "__STORED_5QUFFX3O5N"."package", "__STORED_5QUFFX3O5N"."path"
FROM "qti"."__stored_5quffx3o5n" AS "__STORED_5QUFFX3O5N";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vxox6hnf4w" ("href", "package", "path", "role", "role_name", "section", "start") AS
SELECT "__STORED_7OIHY7QE7P"."href", "__STORED_7OIHY7QE7P"."package", "__STORED_7OIHY7QE7P"."path", "__STORED_7OIHY7QE7P"."role", ("qti"."__adaptive_ref_role_names_pu7hhcukfx"())["__STORED_7OIHY7QE7P"."role" + 1]::"pg_catalog"."text", "__STORED_7OIHY7QE7P"."section", "__STORED_7OIHY7QE7P"."start"
FROM "qti"."__stored_7oihy7qe7p" AS "__STORED_7OIHY7QE7P";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vbmttbrmbl" ("package", "path") AS
SELECT "__STORED_R3IR653Y5R"."package", "__STORED_R3IR653Y5R"."path"
FROM "qti"."__stored_r3ir653y5r" AS "__STORED_R3IR653Y5R";

CREATE VIEW "__qti_zik7jovgsm"."__stored_hv3knshf6m" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_A43HVHJQKL"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_A43HVHJQKL"."kind" + 1]::"pg_catalog"."text", "__STORED_A43HVHJQKL"."package", "__STORED_A43HVHJQKL"."path", "__STORED_A43HVHJQKL"."start", "__STORED_A43HVHJQKL"."value", "__STORED_A43HVHJQKL"."value_digest"
FROM "qti"."__stored_a43hvhjqkl" AS "__STORED_A43HVHJQKL";

CREATE VIEW "__qti_zik7jovgsm"."__stored_rglmx7wdhx" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_25JA5YLMYA"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_25JA5YLMYA"."kind" + 1]::"pg_catalog"."text", "__STORED_25JA5YLMYA"."package", "__STORED_25JA5YLMYA"."path", "__STORED_25JA5YLMYA"."start", "__STORED_25JA5YLMYA"."value", "__STORED_25JA5YLMYA"."value_digest"
FROM "qti"."__stored_25ja5ylmya" AS "__STORED_25JA5YLMYA";

CREATE VIEW "__qti_zik7jovgsm"."__stored_arazacmey4" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_MYIOM3U53Z"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_MYIOM3U53Z"."code" + 1]::"pg_catalog"."text", "__STORED_MYIOM3U53Z"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MYIOM3U53Z"."kind" + 1]::"pg_catalog"."text", "__STORED_MYIOM3U53Z"."package", "__STORED_MYIOM3U53Z"."path", "__STORED_MYIOM3U53Z"."start"
FROM "qti"."__stored_myiom3u53z" AS "__STORED_MYIOM3U53Z";

CREATE VIEW "__qti_zik7jovgsm"."__stored_7etqq4qb2s" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_X2BKNHLNGR"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_X2BKNHLNGR"."kind" + 1]::"pg_catalog"."text", "__STORED_X2BKNHLNGR"."package", "__STORED_X2BKNHLNGR"."path", "__STORED_X2BKNHLNGR"."start", "__STORED_X2BKNHLNGR"."value", "__STORED_X2BKNHLNGR"."value_digest"
FROM "qti"."__stored_x2bknhlngr" AS "__STORED_X2BKNHLNGR";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jojsdioyj2" ("package", "path", "selection", "start") AS
SELECT "__STORED_J5PHLUDGQL"."package", "__STORED_J5PHLUDGQL"."path", "__STORED_J5PHLUDGQL"."selection", "__STORED_J5PHLUDGQL"."start"
FROM "qti"."__stored_j5phludgql" AS "__STORED_J5PHLUDGQL";

CREATE VIEW "__qti_zik7jovgsm"."__stored_pa2m23rjzr" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_2JVY3GW4HB"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2JVY3GW4HB"."kind" + 1]::"pg_catalog"."text", "__STORED_2JVY3GW4HB"."package", "__STORED_2JVY3GW4HB"."path", "__STORED_2JVY3GW4HB"."start", "__STORED_2JVY3GW4HB"."value", "__STORED_2JVY3GW4HB"."value_digest"
FROM "qti"."__stored_2jvy3gw4hb" AS "__STORED_2JVY3GW4HB";

CREATE VIEW "__qti_zik7jovgsm"."__stored_iodrg62tzt" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_2BBXNZTNNB"."code", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_2BBXNZTNNB"."code" + 1]::"pg_catalog"."text", "__STORED_2BBXNZTNNB"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2BBXNZTNNB"."kind" + 1]::"pg_catalog"."text", "__STORED_2BBXNZTNNB"."package", "__STORED_2BBXNZTNNB"."path", "__STORED_2BBXNZTNNB"."start"
FROM "qti"."__stored_2bbxnztnnb" AS "__STORED_2BBXNZTNNB";

CREATE VIEW "__qti_zik7jovgsm"."__stored_q4xaxcuqet" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_54YQXHAEUN"."assembly", "__STORED_54YQXHAEUN"."instance", "__STORED_54YQXHAEUN"."operator", "__STORED_54YQXHAEUN"."package", "__STORED_54YQXHAEUN"."path"
FROM "qti"."__stored_54yqxhaeun" AS "__STORED_54YQXHAEUN";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jsjn4wf6ok" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_EMO4ESTWIG"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_EMO4ESTWIG"."kind" + 1]::"pg_catalog"."text", "__STORED_EMO4ESTWIG"."package", "__STORED_EMO4ESTWIG"."path", "__STORED_EMO4ESTWIG"."start", "__STORED_EMO4ESTWIG"."value", "__STORED_EMO4ESTWIG"."value_digest"
FROM "qti"."__stored_emo4estwig" AS "__STORED_EMO4ESTWIG";

CREATE VIEW "__qti_zik7jovgsm"."__stored_puu3yyhqhn" ("assembly", "attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_VQAKA53IPR"."assembly", "__STORED_VQAKA53IPR"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_VQAKA53IPR"."attribute" + 1]::"pg_catalog"."text", "__STORED_VQAKA53IPR"."identifier", "__STORED_VQAKA53IPR"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_VQAKA53IPR"."kind" + 1]::"pg_catalog"."text", "__STORED_VQAKA53IPR"."package", "__STORED_VQAKA53IPR"."path", "__STORED_VQAKA53IPR"."start"
FROM "qti"."__stored_vqaka53ipr" AS "__STORED_VQAKA53IPR";

CREATE VIEW "__qti_zik7jovgsm"."__stored_42w3z4t2jo" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_UEQ67DQHIP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UEQ67DQHIP"."kind" + 1]::"pg_catalog"."text", "__STORED_UEQ67DQHIP"."package", "__STORED_UEQ67DQHIP"."path", "__STORED_UEQ67DQHIP"."start", "__STORED_UEQ67DQHIP"."value", "__STORED_UEQ67DQHIP"."value_digest"
FROM "qti"."__stored_ueq67dqhip" AS "__STORED_UEQ67DQHIP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_sgu3zmcait" ("package", "path", "section", "start") AS
SELECT "__STORED_N44TIFWOF3"."package", "__STORED_N44TIFWOF3"."path", "__STORED_N44TIFWOF3"."section", "__STORED_N44TIFWOF3"."start"
FROM "qti"."__stored_n44tifwof3" AS "__STORED_N44TIFWOF3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_c6dllfmsyj" ("first", "package", "path", "start") AS
SELECT "__STORED_OD4PZPFV4N"."first", "__STORED_OD4PZPFV4N"."package", "__STORED_OD4PZPFV4N"."path", "__STORED_OD4PZPFV4N"."start"
FROM "qti"."__stored_od4pzpfv4n" AS "__STORED_OD4PZPFV4N";

CREATE VIEW "__qti_zik7jovgsm"."__stored_mjpbisa54u" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GYVYGFODMV"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_GYVYGFODMV"."kind" + 1]::"pg_catalog"."text", "__STORED_GYVYGFODMV"."package", "__STORED_GYVYGFODMV"."path", "__STORED_GYVYGFODMV"."start", "__STORED_GYVYGFODMV"."value", "__STORED_GYVYGFODMV"."value_digest"
FROM "qti"."__stored_gyvygfodmv" AS "__STORED_GYVYGFODMV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_az2gvz2stc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZZQB6RPCLK"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_ZZQB6RPCLK"."kind" + 1]::"pg_catalog"."text", "__STORED_ZZQB6RPCLK"."package", "__STORED_ZZQB6RPCLK"."path", "__STORED_ZZQB6RPCLK"."start", "__STORED_ZZQB6RPCLK"."value", "__STORED_ZZQB6RPCLK"."value_digest"
FROM "qti"."__stored_zzqb6rpclk" AS "__STORED_ZZQB6RPCLK";

CREATE VIEW "__qti_zik7jovgsm"."__stored_h3l4utpjso" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_SJCSXQRRNV"."assembly", "__STORED_SJCSXQRRNV"."instance", "__STORED_SJCSXQRRNV"."package", "__STORED_SJCSXQRRNV"."start"
FROM "qti"."__stored_sjcsxqrrnv" AS "__STORED_SJCSXQRRNV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_tq54leu3a6" ("ancestry", "children", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_X3BJUFZYXL"."ancestry", "__STORED_X3BJUFZYXL"."children", "__STORED_X3BJUFZYXL"."governor", ("qti"."__governor_names_5iyqoypcnh"())["__STORED_X3BJUFZYXL"."governor" + 1]::"pg_catalog"."text", "__STORED_X3BJUFZYXL"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_X3BJUFZYXL"."kind" + 1]::"pg_catalog"."text", "__STORED_X3BJUFZYXL"."nearest", "__STORED_X3BJUFZYXL"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_X3BJUFZYXL"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_X3BJUFZYXL"."package", "__STORED_X3BJUFZYXL"."parent", "__STORED_X3BJUFZYXL"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_X3BJUFZYXL"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_X3BJUFZYXL"."path", "__STORED_X3BJUFZYXL"."start"
FROM "qti"."__stored_x3bjufzyxl" AS "__STORED_X3BJUFZYXL";

CREATE VIEW "__qti_zik7jovgsm"."__stored_rmd3hrgsys" ("package", "path", "scope", "start") AS
SELECT "__STORED_AA4CBXF4UT"."package", "__STORED_AA4CBXF4UT"."path", "__STORED_AA4CBXF4UT"."scope", "__STORED_AA4CBXF4UT"."start"
FROM "qti"."__stored_aa4cbxf4ut" AS "__STORED_AA4CBXF4UT";

CREATE VIEW "__qti_zik7jovgsm"."__stored_m3sty2ie6y" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_UM2B2XUJIV"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UM2B2XUJIV"."kind" + 1]::"pg_catalog"."text", "__STORED_UM2B2XUJIV"."package", "__STORED_UM2B2XUJIV"."path", "__STORED_UM2B2XUJIV"."start", "__STORED_UM2B2XUJIV"."value", "__STORED_UM2B2XUJIV"."value_digest"
FROM "qti"."__stored_um2b2xujiv" AS "__STORED_UM2B2XUJIV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5w5yazkjtd" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_CMARGVZC3E"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_CMARGVZC3E"."kind" + 1]::"pg_catalog"."text", "__STORED_CMARGVZC3E"."package", "__STORED_CMARGVZC3E"."path", "__STORED_CMARGVZC3E"."start", "__STORED_CMARGVZC3E"."value", "__STORED_CMARGVZC3E"."value_digest"
FROM "qti"."__stored_cmargvzc3e" AS "__STORED_CMARGVZC3E";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ph252rfuwf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_OA3SWTM7W4"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OA3SWTM7W4"."kind" + 1]::"pg_catalog"."text", "__STORED_OA3SWTM7W4"."package", "__STORED_OA3SWTM7W4"."path", "__STORED_OA3SWTM7W4"."start", "__STORED_OA3SWTM7W4"."value", "__STORED_OA3SWTM7W4"."value_digest"
FROM "qti"."__stored_oa3swtm7w4" AS "__STORED_OA3SWTM7W4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2vdquj2w6c" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_QAWUWQTXHP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_QAWUWQTXHP"."kind" + 1]::"pg_catalog"."text", "__STORED_QAWUWQTXHP"."package", "__STORED_QAWUWQTXHP"."path", "__STORED_QAWUWQTXHP"."start", "__STORED_QAWUWQTXHP"."value", "__STORED_QAWUWQTXHP"."value_digest"
FROM "qti"."__stored_qawuwqtxhp" AS "__STORED_QAWUWQTXHP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jaijllsr3i" ("assembly", "package") AS
SELECT "__STORED_ND42JYLQLU"."assembly", "__STORED_ND42JYLQLU"."package"
FROM "qti"."__stored_nd42jylqlu" AS "__STORED_ND42JYLQLU";

CREATE VIEW "__qti_zik7jovgsm"."__stored_j62swhisrb" ("at", "cell", "package", "path") AS
SELECT "__STORED_3NMGDD33TU"."at", "__STORED_3NMGDD33TU"."cell", "__STORED_3NMGDD33TU"."package", "__STORED_3NMGDD33TU"."path"
FROM "qti"."__stored_3nmgdd33tu" AS "__STORED_3NMGDD33TU";

CREATE VIEW "__qti_zik7jovgsm"."__stored_id2ts33dsd" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_2TZYY2GHVC"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2TZYY2GHVC"."kind" + 1]::"pg_catalog"."text", "__STORED_2TZYY2GHVC"."package", "__STORED_2TZYY2GHVC"."path", "__STORED_2TZYY2GHVC"."start", "__STORED_2TZYY2GHVC"."value", "__STORED_2TZYY2GHVC"."value_digest"
FROM "qti"."__stored_2tzyy2ghvc" AS "__STORED_2TZYY2GHVC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3qzg5k4v4l" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_EGUPSGFIIH"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_EGUPSGFIIH"."direction" + 1]::"pg_catalog"."text", "__STORED_EGUPSGFIIH"."package", "__STORED_EGUPSGFIIH"."path", "__STORED_EGUPSGFIIH"."start"
FROM "qti"."__stored_egupsgfiih" AS "__STORED_EGUPSGFIIH";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2hris7xmn6" ("package", "path", "start") AS
SELECT "__STORED_IADHH5TXV3"."package", "__STORED_IADHH5TXV3"."path", "__STORED_IADHH5TXV3"."start"
FROM "qti"."__stored_iadhh5txv3" AS "__STORED_IADHH5TXV3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_4q7od6lyru" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZMBSNG65KW"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_ZMBSNG65KW"."kind" + 1]::"pg_catalog"."text", "__STORED_ZMBSNG65KW"."package", "__STORED_ZMBSNG65KW"."path", "__STORED_ZMBSNG65KW"."start", "__STORED_ZMBSNG65KW"."value", "__STORED_ZMBSNG65KW"."value_digest"
FROM "qti"."__stored_zmbsng65kw" AS "__STORED_ZMBSNG65KW";

CREATE VIEW "__qti_zik7jovgsm"."__stored_gmzfcvvmca" ("key", "package", "path", "start") AS
SELECT "__STORED_VF4TWY2ZE2"."key", "__STORED_VF4TWY2ZE2"."package", "__STORED_VF4TWY2ZE2"."path", "__STORED_VF4TWY2ZE2"."start"
FROM "qti"."__stored_vf4twy2ze2" AS "__STORED_VF4TWY2ZE2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_rsqid7kfxa" ("assembly", "at", "instance", "package", "path", "share", "share_instance") AS
SELECT "__STORED_DS2SERHCSZ"."assembly", "__STORED_DS2SERHCSZ"."at", "__STORED_DS2SERHCSZ"."instance", "__STORED_DS2SERHCSZ"."package", "__STORED_DS2SERHCSZ"."path", "__STORED_DS2SERHCSZ"."share", "__STORED_DS2SERHCSZ"."share_instance"
FROM "qti"."__stored_ds2serhcsz" AS "__STORED_DS2SERHCSZ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_cbf7syi4wf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_2XVOZGBGCJ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2XVOZGBGCJ"."kind" + 1]::"pg_catalog"."text", "__STORED_2XVOZGBGCJ"."package", "__STORED_2XVOZGBGCJ"."path", "__STORED_2XVOZGBGCJ"."start", "__STORED_2XVOZGBGCJ"."value", "__STORED_2XVOZGBGCJ"."value_digest"
FROM "qti"."__stored_2xvozgbgcj" AS "__STORED_2XVOZGBGCJ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_dazhnb5n4v" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_MTOAQEYYIM"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MTOAQEYYIM"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_MTOAQEYYIM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_MTOAQEYYIM"."attribute" + 1]::"pg_catalog"."text", "__STORED_MTOAQEYYIM"."bytes", "__STORED_MTOAQEYYIM"."identifier", "__STORED_MTOAQEYYIM"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MTOAQEYYIM"."kind" + 1]::"pg_catalog"."text", "__STORED_MTOAQEYYIM"."package", "__STORED_MTOAQEYYIM"."path", "__STORED_MTOAQEYYIM"."start"
FROM "qti"."__stored_mtoaqeyyim" AS "__STORED_MTOAQEYYIM";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bosu3vnrle" ("package", "path", "start") AS
SELECT "__STORED_QARFVJ7ZSP"."package", "__STORED_QARFVJ7ZSP"."path", "__STORED_QARFVJ7ZSP"."start"
FROM "qti"."__stored_qarfvj7zsp" AS "__STORED_QARFVJ7ZSP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bdrunrg7db" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_YHRRSDWUIP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_YHRRSDWUIP"."kind" + 1]::"pg_catalog"."text", "__STORED_YHRRSDWUIP"."package", "__STORED_YHRRSDWUIP"."path", "__STORED_YHRRSDWUIP"."start", "__STORED_YHRRSDWUIP"."value", "__STORED_YHRRSDWUIP"."value_digest"
FROM "qti"."__stored_yhrrsdwuip" AS "__STORED_YHRRSDWUIP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_j2psshzbvu" ("end", "owner", "package", "path", "start") AS
SELECT "__STORED_GO2BXC7P4Y"."end", "__STORED_GO2BXC7P4Y"."owner", "__STORED_GO2BXC7P4Y"."package", "__STORED_GO2BXC7P4Y"."path", "__STORED_GO2BXC7P4Y"."start"
FROM "qti"."__stored_go2bxc7p4y" AS "__STORED_GO2BXC7P4Y";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bctoqz3r3h" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_TMPWMV7QSY"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TMPWMV7QSY"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_TMPWMV7QSY"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TMPWMV7QSY"."attribute" + 1]::"pg_catalog"."text", "__STORED_TMPWMV7QSY"."bytes", "__STORED_TMPWMV7QSY"."identifier", "__STORED_TMPWMV7QSY"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TMPWMV7QSY"."kind" + 1]::"pg_catalog"."text", "__STORED_TMPWMV7QSY"."package", "__STORED_TMPWMV7QSY"."path", "__STORED_TMPWMV7QSY"."start"
FROM "qti"."__stored_tmpwmv7qsy" AS "__STORED_TMPWMV7QSY";

CREATE VIEW "__qti_zik7jovgsm"."__stored_dide3fsb7t" ("package", "path", "start") AS
SELECT "__STORED_J7B6IVWRDC"."package", "__STORED_J7B6IVWRDC"."path", "__STORED_J7B6IVWRDC"."start"
FROM "qti"."__stored_j7b6ivwrdc" AS "__STORED_J7B6IVWRDC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_tovywjuq6s" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_QJLYVRKX5S"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_QJLYVRKX5S"."kind" + 1]::"pg_catalog"."text", "__STORED_QJLYVRKX5S"."package", "__STORED_QJLYVRKX5S"."path", "__STORED_QJLYVRKX5S"."start", "__STORED_QJLYVRKX5S"."value", "__STORED_QJLYVRKX5S"."value_digest"
FROM "qti"."__stored_qjlyvrkx5s" AS "__STORED_QJLYVRKX5S";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bzowrte3qk" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_6Z5SKNFEV6"."assembly", "__STORED_6Z5SKNFEV6"."instance", "__STORED_6Z5SKNFEV6"."package", "__STORED_6Z5SKNFEV6"."path", "__STORED_6Z5SKNFEV6"."start"
FROM "qti"."__stored_6z5sknfev6" AS "__STORED_6Z5SKNFEV6";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2lpmun5lb2" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NXQFE3YI2M"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NXQFE3YI2M"."kind" + 1]::"pg_catalog"."text", "__STORED_NXQFE3YI2M"."package", "__STORED_NXQFE3YI2M"."path", "__STORED_NXQFE3YI2M"."start", "__STORED_NXQFE3YI2M"."value", "__STORED_NXQFE3YI2M"."value_digest"
FROM "qti"."__stored_nxqfe3yi2m" AS "__STORED_NXQFE3YI2M";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3fgx72exbo" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_X345CAOTMF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_X345CAOTMF"."kind" + 1]::"pg_catalog"."text", "__STORED_X345CAOTMF"."package", "__STORED_X345CAOTMF"."path", "__STORED_X345CAOTMF"."start", "__STORED_X345CAOTMF"."value", "__STORED_X345CAOTMF"."value_digest"
FROM "qti"."__stored_x345caotmf" AS "__STORED_X345CAOTMF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_dmlqgqm2ab" ("instance", "package", "path") AS
SELECT "__STORED_K4JY6KHAXF"."instance", "__STORED_K4JY6KHAXF"."package", "__STORED_K4JY6KHAXF"."path"
FROM "qti"."__stored_k4jy6khaxf" AS "__STORED_K4JY6KHAXF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_zzemifpnlc" ("package", "target") AS
SELECT "__STORED_EMNWEPKERQ"."package", "__STORED_EMNWEPKERQ"."target"
FROM "qti"."__stored_emnwepkerq" AS "__STORED_EMNWEPKERQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_24d624gbs6" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_D3EIX6QWWC"."assembly", "__STORED_D3EIX6QWWC"."identifier", "__STORED_D3EIX6QWWC"."instance", "__STORED_D3EIX6QWWC"."package", "__STORED_D3EIX6QWWC"."path", "__STORED_D3EIX6QWWC"."start"
FROM "qti"."__stored_d3eix6qwwc" AS "__STORED_D3EIX6QWWC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_zor625s6a5" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_FH24RVPE65"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_FH24RVPE65"."kind" + 1]::"pg_catalog"."text", "__STORED_FH24RVPE65"."package", "__STORED_FH24RVPE65"."path", "__STORED_FH24RVPE65"."start", "__STORED_FH24RVPE65"."value", "__STORED_FH24RVPE65"."value_digest"
FROM "qti"."__stored_fh24rvpe65" AS "__STORED_FH24RVPE65";

CREATE VIEW "__qti_zik7jovgsm"."__stored_h6vltv4fkj" ("at", "package", "path", "start") AS
SELECT "__STORED_I5B6YLIGGP"."at", "__STORED_I5B6YLIGGP"."package", "__STORED_I5B6YLIGGP"."path", "__STORED_I5B6YLIGGP"."start"
FROM "qti"."__stored_i5b6yliggp" AS "__STORED_I5B6YLIGGP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ajhvag4f2j" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_O3EL6I2IIY"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_O3EL6I2IIY"."kind" + 1]::"pg_catalog"."text", "__STORED_O3EL6I2IIY"."package", "__STORED_O3EL6I2IIY"."path", "__STORED_O3EL6I2IIY"."start", "__STORED_O3EL6I2IIY"."value", "__STORED_O3EL6I2IIY"."value_digest"
FROM "qti"."__stored_o3el6i2iiy" AS "__STORED_O3EL6I2IIY";

CREATE VIEW "__qti_zik7jovgsm"."__stored_os36ekvqel" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_L4WDSSSBJQ"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_L4WDSSSBJQ"."name" + 1]::"pg_catalog"."text", "__STORED_L4WDSSSBJQ"."package", "__STORED_L4WDSSSBJQ"."path", "__STORED_L4WDSSSBJQ"."start", "__STORED_L4WDSSSBJQ"."value"
FROM "qti"."__stored_l4wdsssbjq" AS "__STORED_L4WDSSSBJQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2bfyrbjgke" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_6D3QQB4ABT"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_6D3QQB4ABT"."code" + 1]::"pg_catalog"."text", "__STORED_6D3QQB4ABT"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6D3QQB4ABT"."kind" + 1]::"pg_catalog"."text", "__STORED_6D3QQB4ABT"."package", "__STORED_6D3QQB4ABT"."path", "__STORED_6D3QQB4ABT"."start", "__STORED_6D3QQB4ABT"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_6D3QQB4ABT"."value_base" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_6d3qqb4abt" AS "__STORED_6D3QQB4ABT";

CREATE VIEW "__qti_zik7jovgsm"."__stored_mtjqqbre2f" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_EWJHJTBGRJ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_EWJHJTBGRJ"."kind" + 1]::"pg_catalog"."text", "__STORED_EWJHJTBGRJ"."package", "__STORED_EWJHJTBGRJ"."path", "__STORED_EWJHJTBGRJ"."start", "__STORED_EWJHJTBGRJ"."value", "__STORED_EWJHJTBGRJ"."value_digest"
FROM "qti"."__stored_ewjhjtbgrj" AS "__STORED_EWJHJTBGRJ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5df4tith6y" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BYOCCTO447"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_BYOCCTO447"."kind" + 1]::"pg_catalog"."text", "__STORED_BYOCCTO447"."package", "__STORED_BYOCCTO447"."path", "__STORED_BYOCCTO447"."start", "__STORED_BYOCCTO447"."value", "__STORED_BYOCCTO447"."value_digest"
FROM "qti"."__stored_byoccto447" AS "__STORED_BYOCCTO447";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vwutl2gegz" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_RFZEU3R7OH"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RFZEU3R7OH"."kind" + 1]::"pg_catalog"."text", "__STORED_RFZEU3R7OH"."package", "__STORED_RFZEU3R7OH"."path", "__STORED_RFZEU3R7OH"."start", "__STORED_RFZEU3R7OH"."value", "__STORED_RFZEU3R7OH"."value_digest"
FROM "qti"."__stored_rfzeu3r7oh" AS "__STORED_RFZEU3R7OH";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3kngvfy6sq" ("assembly", "instance", "package", "part", "path", "start") AS
SELECT "__STORED_NWKZF3OMR2"."assembly", "__STORED_NWKZF3OMR2"."instance", "__STORED_NWKZF3OMR2"."package", "__STORED_NWKZF3OMR2"."part", "__STORED_NWKZF3OMR2"."path", "__STORED_NWKZF3OMR2"."start"
FROM "qti"."__stored_nwkzf3omr2" AS "__STORED_NWKZF3OMR2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ce47dukqub" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_2VHOJSNOZ5"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_2VHOJSNOZ5"."code" + 1]::"pg_catalog"."text", "__STORED_2VHOJSNOZ5"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2VHOJSNOZ5"."kind" + 1]::"pg_catalog"."text", "__STORED_2VHOJSNOZ5"."package", "__STORED_2VHOJSNOZ5"."path", "__STORED_2VHOJSNOZ5"."start"
FROM "qti"."__stored_2vhojsnoz5" AS "__STORED_2VHOJSNOZ5";

CREATE VIEW "__qti_zik7jovgsm"."__stored_fvh7hy5hyp" ("package", "path", "start", "value") AS
SELECT "__STORED_3N5H6GU2US"."package", "__STORED_3N5H6GU2US"."path", "__STORED_3N5H6GU2US"."start", "__STORED_3N5H6GU2US"."value"
FROM "qti"."__stored_3n5h6gu2us" AS "__STORED_3N5H6GU2US";

CREATE VIEW "__qti_zik7jovgsm"."__stored_s4imzhh3mb" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_UU7DPYTUA7"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UU7DPYTUA7"."kind" + 1]::"pg_catalog"."text", "__STORED_UU7DPYTUA7"."package", "__STORED_UU7DPYTUA7"."path", "__STORED_UU7DPYTUA7"."start", "__STORED_UU7DPYTUA7"."value", "__STORED_UU7DPYTUA7"."value_digest"
FROM "qti"."__stored_uu7dpytua7" AS "__STORED_UU7DPYTUA7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_puu7ctmdc7" ("package", "path", "start") AS
SELECT "__STORED_MMNUWLEDVQ"."package", "__STORED_MMNUWLEDVQ"."path", "__STORED_MMNUWLEDVQ"."start"
FROM "qti"."__stored_mmnuwledvq" AS "__STORED_MMNUWLEDVQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_fewny2k55p" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_LME34MF6DI"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LME34MF6DI"."kind" + 1]::"pg_catalog"."text", "__STORED_LME34MF6DI"."package", "__STORED_LME34MF6DI"."path", "__STORED_LME34MF6DI"."start", "__STORED_LME34MF6DI"."value", "__STORED_LME34MF6DI"."value_digest"
FROM "qti"."__stored_lme34mf6di" AS "__STORED_LME34MF6DI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_63r6mhm7hj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IMAG3PF2IF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_IMAG3PF2IF"."kind" + 1]::"pg_catalog"."text", "__STORED_IMAG3PF2IF"."package", "__STORED_IMAG3PF2IF"."path", "__STORED_IMAG3PF2IF"."start", "__STORED_IMAG3PF2IF"."value", "__STORED_IMAG3PF2IF"."value_digest"
FROM "qti"."__stored_imag3pf2if" AS "__STORED_IMAG3PF2IF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_loibagnxdd" ("base", "base_name", "package", "path", "seps", "start", "string_value", "type", "type_name") AS
SELECT "__STORED_UDKQ2A2C74"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_UDKQ2A2C74"."base" + 1]::"pg_catalog"."text", "__STORED_UDKQ2A2C74"."package", "__STORED_UDKQ2A2C74"."path", "__STORED_UDKQ2A2C74"."seps", "__STORED_UDKQ2A2C74"."start", "__STORED_UDKQ2A2C74"."string_value", "__STORED_UDKQ2A2C74"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_UDKQ2A2C74"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_udkq2a2c74" AS "__STORED_UDKQ2A2C74";

CREATE VIEW "__qti_zik7jovgsm"."__stored_pwcuhkthfd" ("package", "path") AS
SELECT "__STORED_H44RH5HTX2"."package", "__STORED_H44RH5HTX2"."path"
FROM "qti"."__stored_h44rh5htx2" AS "__STORED_H44RH5HTX2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_exqdx6ompx" ("assembly", "instance", "package", "start", "nearest") AS
SELECT "__STORED_KBTE2ELRC6"."assembly", "__STORED_KBTE2ELRC6"."instance", "__STORED_KBTE2ELRC6"."package", "__STORED_KBTE2ELRC6"."start", "__STORED_KBTE2ELRC6"."nearest"
FROM "qti"."__stored_kbte2elrc6" AS "__STORED_KBTE2ELRC6";

CREATE VIEW "__qti_zik7jovgsm"."__stored_kumt73gk3w" ("assembly", "instance", "named", "named_kind", "named_kind_name", "package", "part_instance", "part_start", "point", "point_end", "source", "source_kind", "source_kind_name", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_OFH4UF5XNS"."assembly", "__STORED_OFH4UF5XNS"."instance", "__STORED_OFH4UF5XNS"."named", "__STORED_OFH4UF5XNS"."named_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OFH4UF5XNS"."named_kind" + 1]::"pg_catalog"."text", "__STORED_OFH4UF5XNS"."package", "__STORED_OFH4UF5XNS"."part_instance", "__STORED_OFH4UF5XNS"."part_start", "__STORED_OFH4UF5XNS"."point", "__STORED_OFH4UF5XNS"."point_end", "__STORED_OFH4UF5XNS"."source", "__STORED_OFH4UF5XNS"."source_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OFH4UF5XNS"."source_kind" + 1]::"pg_catalog"."text", "__STORED_OFH4UF5XNS"."start", "__STORED_OFH4UF5XNS"."target_end", "__STORED_OFH4UF5XNS"."target_instance", "__STORED_OFH4UF5XNS"."target_path"
FROM "qti"."__stored_ofh4uf5xns" AS "__STORED_OFH4UF5XNS";

CREATE VIEW "__qti_zik7jovgsm"."__stored_qt3nju445v" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_QHMC3NVLQM"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_QHMC3NVLQM"."direction" + 1]::"pg_catalog"."text", "__STORED_QHMC3NVLQM"."package", "__STORED_QHMC3NVLQM"."path", "__STORED_QHMC3NVLQM"."start"
FROM "qti"."__stored_qhmc3nvlqm" AS "__STORED_QHMC3NVLQM";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ahfp3ns6kl" ("identifier", "package", "path", "ref", "start") AS
SELECT "__STORED_NTNEGJJ7DT"."identifier", "__STORED_NTNEGJJ7DT"."package", "__STORED_NTNEGJJ7DT"."path", "__STORED_NTNEGJJ7DT"."ref", "__STORED_NTNEGJJ7DT"."start"
FROM "qti"."__stored_ntnegjj7dt" AS "__STORED_NTNEGJJ7DT";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jukl4mnhey" ("base", "base_name", "package", "path", "start") AS
SELECT "__STORED_K7AO4ISTLB"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_K7AO4ISTLB"."base" + 1]::"pg_catalog"."text", "__STORED_K7AO4ISTLB"."package", "__STORED_K7AO4ISTLB"."path", "__STORED_K7AO4ISTLB"."start"
FROM "qti"."__stored_k7ao4istlb" AS "__STORED_K7AO4ISTLB";

CREATE VIEW "__qti_zik7jovgsm"."__stored_p3eua6wyjj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_UUQUIPMQWC"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UUQUIPMQWC"."kind" + 1]::"pg_catalog"."text", "__STORED_UUQUIPMQWC"."package", "__STORED_UUQUIPMQWC"."path", "__STORED_UUQUIPMQWC"."start", "__STORED_UUQUIPMQWC"."value", "__STORED_UUQUIPMQWC"."value_digest"
FROM "qti"."__stored_uuquipmqwc" AS "__STORED_UUQUIPMQWC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_nuzrlo5nmp" ("fragment", "package", "path", "start") AS
SELECT "__STORED_Q3NUFE463Z"."fragment", "__STORED_Q3NUFE463Z"."package", "__STORED_Q3NUFE463Z"."path", "__STORED_Q3NUFE463Z"."start"
FROM "qti"."__stored_q3nufe463z" AS "__STORED_Q3NUFE463Z";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bvsi3sugha" ("cell", "own", "own_name", "package", "passes", "passes_name", "path", "start", "state", "state_name") AS
SELECT "__STORED_XKO6EXWQY6"."cell", "__STORED_XKO6EXWQY6"."own", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_XKO6EXWQY6"."own" + 1]::"pg_catalog"."text", "__STORED_XKO6EXWQY6"."package", "__STORED_XKO6EXWQY6"."passes", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_XKO6EXWQY6"."passes" + 1]::"pg_catalog"."text", "__STORED_XKO6EXWQY6"."path", "__STORED_XKO6EXWQY6"."start", "__STORED_XKO6EXWQY6"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_XKO6EXWQY6"."state" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_xko6exwqy6" AS "__STORED_XKO6EXWQY6";

CREATE VIEW "__qti_zik7jovgsm"."__stored_xf6blrvllq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_WRVTA3T2WV"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_WRVTA3T2WV"."kind" + 1]::"pg_catalog"."text", "__STORED_WRVTA3T2WV"."package", "__STORED_WRVTA3T2WV"."path", "__STORED_WRVTA3T2WV"."start", "__STORED_WRVTA3T2WV"."value", "__STORED_WRVTA3T2WV"."value_digest"
FROM "qti"."__stored_wrvta3t2wv" AS "__STORED_WRVTA3T2WV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_gmi4tzxnum" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_EGOZUGK2BP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_EGOZUGK2BP"."kind" + 1]::"pg_catalog"."text", "__STORED_EGOZUGK2BP"."package", "__STORED_EGOZUGK2BP"."path", "__STORED_EGOZUGK2BP"."start", "__STORED_EGOZUGK2BP"."value", "__STORED_EGOZUGK2BP"."value_digest"
FROM "qti"."__stored_egozugk2bp" AS "__STORED_EGOZUGK2BP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_synqwn3jaf" ("owner", "package", "path", "start") AS
SELECT "__STORED_QV2XPPRQHW"."owner", "__STORED_QV2XPPRQHW"."package", "__STORED_QV2XPPRQHW"."path", "__STORED_QV2XPPRQHW"."start"
FROM "qti"."__stored_qv2xpprqhw" AS "__STORED_QV2XPPRQHW";

CREATE VIEW "__qti_zik7jovgsm"."__stored_md6goxhom7" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GFMSZNLJVA"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_GFMSZNLJVA"."kind" + 1]::"pg_catalog"."text", "__STORED_GFMSZNLJVA"."package", "__STORED_GFMSZNLJVA"."path", "__STORED_GFMSZNLJVA"."start", "__STORED_GFMSZNLJVA"."value", "__STORED_GFMSZNLJVA"."value_digest"
FROM "qti"."__stored_gfmsznljva" AS "__STORED_GFMSZNLJVA";

CREATE VIEW "__qti_zik7jovgsm"."__stored_4xcrb22bb6" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MIYO3AT2IK"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MIYO3AT2IK"."kind" + 1]::"pg_catalog"."text", "__STORED_MIYO3AT2IK"."package", "__STORED_MIYO3AT2IK"."path", "__STORED_MIYO3AT2IK"."start", "__STORED_MIYO3AT2IK"."value", "__STORED_MIYO3AT2IK"."value_digest"
FROM "qti"."__stored_miyo3at2ik" AS "__STORED_MIYO3AT2IK";

CREATE VIEW "__qti_zik7jovgsm"."__stored_f4xv5taxfd" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_FYO2PTY3WH"."package", "__STORED_FYO2PTY3WH"."start", "__STORED_FYO2PTY3WH"."value", "__STORED_FYO2PTY3WH"."value_digest"
FROM "qti"."__stored_fyo2pty3wh" AS "__STORED_FYO2PTY3WH";

CREATE VIEW "__qti_zik7jovgsm"."__stored_mt437mxjsu" ("at", "cell", "package", "path") AS
SELECT "__STORED_C4DZQNAUL4"."at", "__STORED_C4DZQNAUL4"."cell", "__STORED_C4DZQNAUL4"."package", "__STORED_C4DZQNAUL4"."path"
FROM "qti"."__stored_c4dzqnaul4" AS "__STORED_C4DZQNAUL4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ta6gwm27lw" ("assembly", "instance", "package", "path", "section") AS
SELECT "__STORED_ABC6WRWTOQ"."assembly", "__STORED_ABC6WRWTOQ"."instance", "__STORED_ABC6WRWTOQ"."package", "__STORED_ABC6WRWTOQ"."path", "__STORED_ABC6WRWTOQ"."section"
FROM "qti"."__stored_abc6wrwtoq" AS "__STORED_ABC6WRWTOQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_zi7rer4pcy" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TCSWFODT5A"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TCSWFODT5A"."kind" + 1]::"pg_catalog"."text", "__STORED_TCSWFODT5A"."package", "__STORED_TCSWFODT5A"."path", "__STORED_TCSWFODT5A"."start", "__STORED_TCSWFODT5A"."value", "__STORED_TCSWFODT5A"."value_digest"
FROM "qti"."__stored_tcswfodt5a" AS "__STORED_TCSWFODT5A";

CREATE VIEW "__qti_queries_lcbrjtpncg"."action_count" ("element_children", "package", "path", "selection", "start") AS
SELECT "__STORED_XK3NTJPN2K"."element_children", "__STORED_XK3NTJPN2K"."package", "__STORED_XK3NTJPN2K"."path", "__STORED_XK3NTJPN2K"."selection", "__STORED_XK3NTJPN2K"."start"
FROM "qti_queries"."__stored_xk3ntjpn2k" AS "__STORED_XK3NTJPN2K";

CREATE VIEW "__qti_queries_lcbrjtpncg"."adaptive_pool_item" ("document", "item", "item_package", "package", "path", "section", "start") AS
SELECT "__STORED_MBNTUQMQ3U"."document", "__STORED_MBNTUQMQ3U"."item", "__STORED_MBNTUQMQ3U"."item_package", "__STORED_MBNTUQMQ3U"."package", "__STORED_MBNTUQMQ3U"."path", "__STORED_MBNTUQMQ3U"."section", "__STORED_MBNTUQMQ3U"."start"
FROM "qti_queries"."__stored_mbntuqmq3u" AS "__STORED_MBNTUQMQ3U";

CREATE VIEW "__qti_queries_lcbrjtpncg"."adaptive_ref_target" ("package", "path", "role", "role_name", "section", "target") AS
SELECT "__STORED_V3AKUFA6BJ"."package", "__STORED_V3AKUFA6BJ"."path", "__STORED_V3AKUFA6BJ"."role", ("qti"."__adaptive_ref_role_names_pu7hhcukfx"())["__STORED_V3AKUFA6BJ"."role" + 1]::"pg_catalog"."text", "__STORED_V3AKUFA6BJ"."section", "__STORED_V3AKUFA6BJ"."target"
FROM "qti_queries"."__stored_v3akufa6bj" AS "__STORED_V3AKUFA6BJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."adaptive_refusal" ("cause", "cause_name", "package", "path", "section") AS
SELECT "__STORED_5I2DNDHZDP"."cause", ("qti"."__adaptive_refusal_cause_names_6wlifskqum"())["__STORED_5I2DNDHZDP"."cause" + 1]::"pg_catalog"."text", "__STORED_5I2DNDHZDP"."package", "__STORED_5I2DNDHZDP"."path", "__STORED_5I2DNDHZDP"."section"
FROM "qti_queries"."__stored_5i2dndhzdp" AS "__STORED_5I2DNDHZDP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."align_scope" ("cell", "element_children", "kind", "kind_name", "package", "path", "start", "state", "state_name") AS
SELECT "__STORED_QWMMDNCESL"."cell", "__STORED_QWMMDNCESL"."element_children", "__STORED_QWMMDNCESL"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_QWMMDNCESL"."kind" + 1]::"pg_catalog"."text", "__STORED_QWMMDNCESL"."package", "__STORED_QWMMDNCESL"."path", "__STORED_QWMMDNCESL"."start", "__STORED_QWMMDNCESL"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_QWMMDNCESL"."state" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_qwmmdncesl" AS "__STORED_QWMMDNCESL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."anchored_id" ("anchor", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_MOK4CWRHS4"."anchor", "__STORED_MOK4CWRHS4"."assembly", "__STORED_MOK4CWRHS4"."id_digest", "__STORED_MOK4CWRHS4"."instance", "__STORED_MOK4CWRHS4"."owner", "__STORED_MOK4CWRHS4"."package"
FROM "qti_queries"."__stored_mok4cwrhs4" AS "__STORED_MOK4CWRHS4";

CREATE VIEW "__qti_queries_lcbrjtpncg"."anchored_name" ("anchor", "anchor_document", "assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_C7ZUGBRWYH"."anchor", "__STORED_C7ZUGBRWYH"."anchor_document", "__STORED_C7ZUGBRWYH"."assembly", "__STORED_C7ZUGBRWYH"."identifier", "__STORED_C7ZUGBRWYH"."instance", "__STORED_C7ZUGBRWYH"."package", "__STORED_C7ZUGBRWYH"."path", "__STORED_C7ZUGBRWYH"."start"
FROM "qti_queries"."__stored_c7zugbrwyh" AS "__STORED_C7ZUGBRWYH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."apply_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_IWGKLKBZOO"."apply", "__STORED_IWGKLKBZOO"."package", "__STORED_IWGKLKBZOO"."path", "__STORED_IWGKLKBZOO"."start"
FROM "qti_queries"."__stored_iwgklkbzoo" AS "__STORED_IWGKLKBZOO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."apply_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_UGCOAYF5NR"."apply", "__STORED_UGCOAYF5NR"."first", "__STORED_UGCOAYF5NR"."package", "__STORED_UGCOAYF5NR"."path", "__STORED_UGCOAYF5NR"."second"
FROM "qti_queries"."__stored_ugcoayf5nr" AS "__STORED_UGCOAYF5NR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."area_mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_OB5DMVX4IB"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_OB5DMVX4IB"."base_type" + 1]::"pg_catalog"."text", "__STORED_OB5DMVX4IB"."package", "__STORED_OB5DMVX4IB"."path", "__STORED_OB5DMVX4IB"."start"
FROM "qti_queries"."__stored_ob5dmvx4ib" AS "__STORED_OB5DMVX4IB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."area_mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_42L6AOOAOU"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_42L6AOOAOU"."cardinality" + 1]::"pg_catalog"."text", "__STORED_42L6AOOAOU"."package", "__STORED_42L6AOOAOU"."path", "__STORED_42L6AOOAOU"."start"
FROM "qti_queries"."__stored_42l6aooaou" AS "__STORED_42L6AOOAOU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."aria_bounds" ("max", "min", "package", "path", "start") AS
SELECT "__STORED_QLVDAS7PWM"."max", "__STORED_QLVDAS7PWM"."min", "__STORED_QLVDAS7PWM"."package", "__STORED_QLVDAS7PWM"."path", "__STORED_QLVDAS7PWM"."start"
FROM "qti_queries"."__stored_qlvdas7pwm" AS "__STORED_QLVDAS7PWM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."arity_floor" ("min", "package", "path", "start") AS
SELECT "__STORED_TWFDUI6WO5"."min", "__STORED_TWFDUI6WO5"."package", "__STORED_TWFDUI6WO5"."path", "__STORED_TWFDUI6WO5"."start"
FROM "qti_queries"."__stored_twfdui6wo5" AS "__STORED_TWFDUI6WO5";

CREATE VIEW "__qti_queries_lcbrjtpncg"."assembled_catalog" ("assembly", "id_digest", "package") AS
SELECT "__STORED_ESA4CNYJZT"."assembly", "__STORED_ESA4CNYJZT"."id_digest", "__STORED_ESA4CNYJZT"."package"
FROM "qti_queries"."__stored_esa4cnyjzt" AS "__STORED_ESA4CNYJZT";

CREATE VIEW "__qti_queries_lcbrjtpncg"."assembled_id" ("assembly", "id_digest", "instance", "owner", "package", "path") AS
SELECT "__STORED_C3MSHR6X3R"."assembly", "__STORED_C3MSHR6X3R"."id_digest", "__STORED_C3MSHR6X3R"."instance", "__STORED_C3MSHR6X3R"."owner", "__STORED_C3MSHR6X3R"."package", "__STORED_C3MSHR6X3R"."path"
FROM "qti_queries"."__stored_c3mshr6x3r" AS "__STORED_C3MSHR6X3R";

CREATE VIEW "__qti_queries_lcbrjtpncg"."assembled_name" ("anchor_document", "assembly", "identifier", "package", "path", "start") AS
SELECT "__STORED_CBVC3UMVFE"."anchor_document", "__STORED_CBVC3UMVFE"."assembly", "__STORED_CBVC3UMVFE"."identifier", "__STORED_CBVC3UMVFE"."package", "__STORED_CBVC3UMVFE"."path", "__STORED_CBVC3UMVFE"."start"
FROM "qti_queries"."__stored_cbvc3umvfe" AS "__STORED_CBVC3UMVFE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bank_member" ("bank", "identifier", "item", "package") AS
SELECT "__STORED_WQ5JH74KZE"."bank", "__STORED_WQ5JH74KZE"."identifier", "__STORED_WQ5JH74KZE"."item", "__STORED_WQ5JH74KZE"."package"
FROM "qti_queries"."__stored_wq5jh74kze" AS "__STORED_WQ5JH74KZE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."base_type_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_SNDN4QNUOE"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_SNDN4QNUOE"."cardinality" + 1]::"pg_catalog"."text", "__STORED_SNDN4QNUOE"."package", "__STORED_SNDN4QNUOE"."path", "__STORED_SNDN4QNUOE"."start"
FROM "qti_queries"."__stored_sndn4qnuoe" AS "__STORED_SNDN4QNUOE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."binary_math_operator" ("package", "path", "start") AS
SELECT "__STORED_2HUZ3AZ2SE"."package", "__STORED_2HUZ3AZ2SE"."path", "__STORED_2HUZ3AZ2SE"."start"
FROM "qti_queries"."__stored_2huz3az2se" AS "__STORED_2HUZ3AZ2SE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."binding_base_type_node" ("attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_NIX7QM3RYN"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_NIX7QM3RYN"."attribute" + 1]::"pg_catalog"."text", "__STORED_NIX7QM3RYN"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_NIX7QM3RYN"."base_type" + 1]::"pg_catalog"."text", "__STORED_NIX7QM3RYN"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_NIX7QM3RYN"."cardinality" + 1]::"pg_catalog"."text", "__STORED_NIX7QM3RYN"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NIX7QM3RYN"."kind" + 1]::"pg_catalog"."text", "__STORED_NIX7QM3RYN"."package", "__STORED_NIX7QM3RYN"."path", "__STORED_NIX7QM3RYN"."start"
FROM "qti_queries"."__stored_nix7qm3ryn" AS "__STORED_NIX7QM3RYN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."binding_cardinality_node" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_65R7TZXKDM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_65R7TZXKDM"."attribute" + 1]::"pg_catalog"."text", "__STORED_65R7TZXKDM"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_65R7TZXKDM"."cardinality" + 1]::"pg_catalog"."text", "__STORED_65R7TZXKDM"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_65R7TZXKDM"."kind" + 1]::"pg_catalog"."text", "__STORED_65R7TZXKDM"."package", "__STORED_65R7TZXKDM"."path", "__STORED_65R7TZXKDM"."start"
FROM "qti_queries"."__stored_65r7tzxkdm" AS "__STORED_65R7TZXKDM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bound_range" ("kind", "kind_name", "least_value", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_34KB5QLWAW"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_34KB5QLWAW"."kind" + 1]::"pg_catalog"."text", "__STORED_34KB5QLWAW"."least_value", "__STORED_34KB5QLWAW"."min_written", "__STORED_34KB5QLWAW"."most_value", "__STORED_34KB5QLWAW"."package", "__STORED_34KB5QLWAW"."path", "__STORED_34KB5QLWAW"."start"
FROM "qti_queries"."__stored_34kb5qlwaw" AS "__STORED_34KB5QLWAW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bound_variable" ("adaptive", "attribute", "attribute_name", "bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_CNVNKST4LK"."adaptive", "__STORED_CNVNKST4LK"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_CNVNKST4LK"."attribute" + 1]::"pg_catalog"."text", "__STORED_CNVNKST4LK"."bytes", "__STORED_CNVNKST4LK"."identifier", "__STORED_CNVNKST4LK"."package", "__STORED_CNVNKST4LK"."path", "__STORED_CNVNKST4LK"."start"
FROM "qti_queries"."__stored_cnvnkst4lk" AS "__STORED_CNVNKST4LK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bounded_selection" ("package", "path", "section") AS
SELECT "__STORED_C6MLJO343G"."package", "__STORED_C6MLJO343G"."path", "__STORED_C6MLJO343G"."section"
FROM "qti_queries"."__stored_c6mljo343g" AS "__STORED_C6MLJO343G";

CREATE VIEW "__qti_queries_lcbrjtpncg"."branch_resolution" ("assembly", "instance", "package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_V7ZYE76VB4"."assembly", "__STORED_V7ZYE76VB4"."instance", "__STORED_V7ZYE76VB4"."package", "__STORED_V7ZYE76VB4"."path", "__STORED_V7ZYE76VB4"."source", "__STORED_V7ZYE76VB4"."source_end", "__STORED_V7ZYE76VB4"."source_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_V7ZYE76VB4"."source_kind" + 1]::"pg_catalog"."text", "__STORED_V7ZYE76VB4"."start", "__STORED_V7ZYE76VB4"."target"
FROM "qti_queries"."__stored_v7zye76vb4" AS "__STORED_V7ZYE76VB4";

CREATE VIEW "__qti_queries_lcbrjtpncg"."cell_token" ("package", "path", "start", "table", "token_digest") AS
SELECT "__STORED_2346W62FM6"."package", "__STORED_2346W62FM6"."path", "__STORED_2346W62FM6"."start", "__STORED_2346W62FM6"."table", "__STORED_2346W62FM6"."token_digest"
FROM "qti_queries"."__stored_2346w62fm6" AS "__STORED_2346W62FM6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_interaction" ("interaction", "interaction_path", "package", "path", "start") AS
SELECT "__STORED_SNFD6IBAJW"."interaction", "__STORED_SNFD6IBAJW"."interaction_path", "__STORED_SNFD6IBAJW"."package", "__STORED_SNFD6IBAJW"."path", "__STORED_SNFD6IBAJW"."start"
FROM "qti_queries"."__stored_snfd6ibajw" AS "__STORED_SNFD6IBAJW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_node" ("identifier", "kind", "kind_name", "nearest", "package", "path", "start") AS
SELECT "__STORED_3GKMPGSK47"."identifier", "__STORED_3GKMPGSK47"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3GKMPGSK47"."kind" + 1]::"pg_catalog"."text", "__STORED_3GKMPGSK47"."nearest", "__STORED_3GKMPGSK47"."package", "__STORED_3GKMPGSK47"."path", "__STORED_3GKMPGSK47"."start"
FROM "qti_queries"."__stored_3gkmpgsk47" AS "__STORED_3GKMPGSK47";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_or_hottext" ("identifier", "package", "path", "start") AS
SELECT "__STORED_VPQKBTVGVX"."identifier", "__STORED_VPQKBTVGVX"."package", "__STORED_VPQKBTVGVX"."path", "__STORED_VPQKBTVGVX"."start"
FROM "qti_queries"."__stored_vpqkbtvgvx" AS "__STORED_VPQKBTVGVX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_space_name" ("identifier", "package", "path", "start") AS
SELECT "__STORED_YX5CMN6BHY"."identifier", "__STORED_YX5CMN6BHY"."package", "__STORED_YX5CMN6BHY"."path", "__STORED_YX5CMN6BHY"."start"
FROM "qti_queries"."__stored_yx5cmn6bhy" AS "__STORED_YX5CMN6BHY";

CREATE VIEW "__qti_queries_lcbrjtpncg"."cn_count" ("package", "path", "start", "type", "type_name", "parts") AS
SELECT "__STORED_FTRTWAS37M"."package", "__STORED_FTRTWAS37M"."path", "__STORED_FTRTWAS37M"."start", "__STORED_FTRTWAS37M"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_FTRTWAS37M"."type" + 1]::"pg_catalog"."text", "__STORED_FTRTWAS37M"."parts"
FROM "qti_queries"."__stored_ftrtwas37m" AS "__STORED_FTRTWAS37M";

CREATE VIEW "__qti_queries_lcbrjtpncg"."context_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_3Q3AIQVO6N"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3Q3AIQVO6N"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_3Q3AIQVO6N"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_3Q3AIQVO6N"."attribute" + 1]::"pg_catalog"."text", "__STORED_3Q3AIQVO6N"."bytes", "__STORED_3Q3AIQVO6N"."identifier", "__STORED_3Q3AIQVO6N"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3Q3AIQVO6N"."kind" + 1]::"pg_catalog"."text", "__STORED_3Q3AIQVO6N"."package", "__STORED_3Q3AIQVO6N"."path", "__STORED_3Q3AIQVO6N"."start"
FROM "qti_queries"."__stored_3q3aiqvo6n" AS "__STORED_3Q3AIQVO6N";

CREATE VIEW "__qti_queries_lcbrjtpncg"."copied_id" ("anchor_document", "assembly", "id_digest", "package") AS
SELECT "__STORED_W2FDHT56GF"."anchor_document", "__STORED_W2FDHT56GF"."assembly", "__STORED_W2FDHT56GF"."id_digest", "__STORED_W2FDHT56GF"."package"
FROM "qti_queries"."__stored_w2fdht56gf" AS "__STORED_W2FDHT56GF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."count_bound" ("max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_QLAQTOCCOW"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_QLAQTOCCOW"."max_name" + 1]::"pg_catalog"."text", "__STORED_QLAQTOCCOW"."max_written", "__STORED_QLAQTOCCOW"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_QLAQTOCCOW"."min_name" + 1]::"pg_catalog"."text", "__STORED_QLAQTOCCOW"."min_written", "__STORED_QLAQTOCCOW"."package", "__STORED_QLAQTOCCOW"."path", "__STORED_QLAQTOCCOW"."start"
FROM "qti_queries"."__stored_qlaqtoccow" AS "__STORED_QLAQTOCCOW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."count_bound_node" ("kind", "kind_name", "max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_OXOX7NLVIA"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OXOX7NLVIA"."kind" + 1]::"pg_catalog"."text", "__STORED_OXOX7NLVIA"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OXOX7NLVIA"."max_name" + 1]::"pg_catalog"."text", "__STORED_OXOX7NLVIA"."max_written", "__STORED_OXOX7NLVIA"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OXOX7NLVIA"."min_name" + 1]::"pg_catalog"."text", "__STORED_OXOX7NLVIA"."min_written", "__STORED_OXOX7NLVIA"."package", "__STORED_OXOX7NLVIA"."path", "__STORED_OXOX7NLVIA"."start"
FROM "qti_queries"."__stored_oxox7nlvia" AS "__STORED_OXOX7NLVIA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."declaration_table" ("declaration", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_PRGTIDZ5MV"."declaration", "__STORED_PRGTIDZ5MV"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_PRGTIDZ5MV"."kind" + 1]::"pg_catalog"."text", "__STORED_PRGTIDZ5MV"."package", "__STORED_PRGTIDZ5MV"."path"
FROM "qti_queries"."__stored_prgtidz5mv" AS "__STORED_PRGTIDZ5MV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."declared_placement" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_2VR7PUHB37"."assembly", "__STORED_2VR7PUHB37"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2VR7PUHB37"."attribute" + 1]::"pg_catalog"."text", "__STORED_2VR7PUHB37"."instance", "__STORED_2VR7PUHB37"."package", "__STORED_2VR7PUHB37"."path", "__STORED_2VR7PUHB37"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_2VR7PUHB37"."resolution" + 1]::"pg_catalog"."text", "__STORED_2VR7PUHB37"."start"
FROM "qti_queries"."__stored_2vr7puhb37" AS "__STORED_2VR7PUHB37";

CREATE VIEW "__qti_queries_lcbrjtpncg"."deliverable_test" ("package", "path", "start", "test") AS
SELECT "__STORED_Y3PABAMC2C"."package", "__STORED_Y3PABAMC2C"."path", "__STORED_Y3PABAMC2C"."start", "__STORED_Y3PABAMC2C"."test"
FROM "qti_queries"."__stored_y3pabamc2c" AS "__STORED_Y3PABAMC2C";

CREATE VIEW "__qti_queries_lcbrjtpncg"."dependency" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_NC44HEJ3DJ"."package", "__STORED_NC44HEJ3DJ"."start", "__STORED_NC44HEJ3DJ"."value", "__STORED_NC44HEJ3DJ"."value_digest"
FROM "qti_queries"."__stored_nc44hej3dj" AS "__STORED_NC44HEJ3DJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."dependency_resolved" ("package", "resource", "start", "target") AS
SELECT "__STORED_MAYI62JUSL"."package", "__STORED_MAYI62JUSL"."resource", "__STORED_MAYI62JUSL"."start", "__STORED_MAYI62JUSL"."target"
FROM "qti_queries"."__stored_mayi62jusl" AS "__STORED_MAYI62JUSL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."described_assembled_lang" ("assembly", "form", "general", "instance", "package", "path", "value") AS
SELECT "__STORED_5IQVYOV6UZ"."assembly", "__STORED_5IQVYOV6UZ"."form", "__STORED_5IQVYOV6UZ"."general", "__STORED_5IQVYOV6UZ"."instance", "__STORED_5IQVYOV6UZ"."package", "__STORED_5IQVYOV6UZ"."path", "__STORED_5IQVYOV6UZ"."value"
FROM "qti_queries"."__stored_5iqvyov6uz" AS "__STORED_5IQVYOV6UZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."described_lang" ("document", "form", "general", "package", "path", "value") AS
SELECT "__STORED_O7GSRNFHGR"."document", "__STORED_O7GSRNFHGR"."form", "__STORED_O7GSRNFHGR"."general", "__STORED_O7GSRNFHGR"."package", "__STORED_O7GSRNFHGR"."path", "__STORED_O7GSRNFHGR"."value"
FROM "qti_queries"."__stored_o7gsrnfhgr" AS "__STORED_O7GSRNFHGR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."entry_file_target" ("package", "target") AS
SELECT "__STORED_VIZPW3KWDW"."package", "__STORED_VIZPW3KWDW"."target"
FROM "qti_queries"."__stored_vizpw3kwdw" AS "__STORED_VIZPW3KWDW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_5LADPCJ7AA"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_5LADPCJ7AA"."language" + 1]::"pg_catalog"."text", "__STORED_5LADPCJ7AA"."package", "__STORED_5LADPCJ7AA"."path", "__STORED_5LADPCJ7AA"."start"
FROM "qti_queries"."__stored_5ladpcj7aa" AS "__STORED_5LADPCJ7AA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression_attribute" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_ZVSR3QWT7K"."assembly", "__STORED_ZVSR3QWT7K"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ZVSR3QWT7K"."base_type" + 1]::"pg_catalog"."text", "__STORED_ZVSR3QWT7K"."instance", "__STORED_ZVSR3QWT7K"."package", "__STORED_ZVSR3QWT7K"."path", "__STORED_ZVSR3QWT7K"."start"
FROM "qti_queries"."__stored_zvsr3qwt7k" AS "__STORED_ZVSR3QWT7K";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression_node" ("kind", "kind_name", "language", "language_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_Y5O765TKSD"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Y5O765TKSD"."kind" + 1]::"pg_catalog"."text", "__STORED_Y5O765TKSD"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_Y5O765TKSD"."language" + 1]::"pg_catalog"."text", "__STORED_Y5O765TKSD"."package", "__STORED_Y5O765TKSD"."parent", "__STORED_Y5O765TKSD"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Y5O765TKSD"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_Y5O765TKSD"."path", "__STORED_Y5O765TKSD"."start"
FROM "qti_queries"."__stored_y5o765tksd" AS "__STORED_Y5O765TKSD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression_operand" ("operator", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_2UU4W4EAIM"."operator", "__STORED_2UU4W4EAIM"."operator_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2UU4W4EAIM"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_2UU4W4EAIM"."package", "__STORED_2UU4W4EAIM"."path", "__STORED_2UU4W4EAIM"."rank", "__STORED_2UU4W4EAIM"."start"
FROM "qti_queries"."__stored_2uu4w4eaim" AS "__STORED_2UU4W4EAIM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."feedback_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_WMUXIINUVP"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_WMUXIINUVP"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_WMUXIINUVP"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_WMUXIINUVP"."attribute" + 1]::"pg_catalog"."text", "__STORED_WMUXIINUVP"."bytes", "__STORED_WMUXIINUVP"."identifier", "__STORED_WMUXIINUVP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_WMUXIINUVP"."kind" + 1]::"pg_catalog"."text", "__STORED_WMUXIINUVP"."package", "__STORED_WMUXIINUVP"."path", "__STORED_WMUXIINUVP"."start"
FROM "qti_queries"."__stored_wmuxiinuvp" AS "__STORED_WMUXIINUVP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."feedback_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_GWFN4ZUWHN"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GWFN4ZUWHN"."attribute" + 1]::"pg_catalog"."text", "__STORED_GWFN4ZUWHN"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_GWFN4ZUWHN"."base_type" + 1]::"pg_catalog"."text", "__STORED_GWFN4ZUWHN"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_GWFN4ZUWHN"."kind" + 1]::"pg_catalog"."text", "__STORED_GWFN4ZUWHN"."package", "__STORED_GWFN4ZUWHN"."path", "__STORED_GWFN4ZUWHN"."start"
FROM "qti_queries"."__stored_gwfn4zuwhn" AS "__STORED_GWFN4ZUWHN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_72Y2DI44AF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_72Y2DI44AF"."attribute" + 1]::"pg_catalog"."text", "__STORED_72Y2DI44AF"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_72Y2DI44AF"."cardinality" + 1]::"pg_catalog"."text", "__STORED_72Y2DI44AF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_72Y2DI44AF"."kind" + 1]::"pg_catalog"."text", "__STORED_72Y2DI44AF"."package", "__STORED_72Y2DI44AF"."path", "__STORED_72Y2DI44AF"."start"
FROM "qti_queries"."__stored_72y2di44af" AS "__STORED_72Y2DI44AF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."field_identifier_bytes" ("bytes", "package", "path", "start") AS
SELECT "__STORED_67YXT7ZJA6"."bytes", "__STORED_67YXT7ZJA6"."package", "__STORED_67YXT7ZJA6"."path", "__STORED_67YXT7ZJA6"."start"
FROM "qti_queries"."__stored_67yxt7zja6" AS "__STORED_67YXT7ZJA6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."field_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_3P35FVCCEU"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_3P35FVCCEU"."base_type" + 1]::"pg_catalog"."text", "__STORED_3P35FVCCEU"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_3P35FVCCEU"."cardinality" + 1]::"pg_catalog"."text", "__STORED_3P35FVCCEU"."package", "__STORED_3P35FVCCEU"."path", "__STORED_3P35FVCCEU"."start", "__STORED_3P35FVCCEU"."text"
FROM "qti_queries"."__stored_3p35fvcceu" AS "__STORED_3P35FVCCEU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."filtered_section" ("assembly", "instance", "package", "path", "section", "section_path", "start") AS
SELECT "__STORED_YTLYQI7D7K"."assembly", "__STORED_YTLYQI7D7K"."instance", "__STORED_YTLYQI7D7K"."package", "__STORED_YTLYQI7D7K"."path", "__STORED_YTLYQI7D7K"."section", "__STORED_YTLYQI7D7K"."section_path", "__STORED_YTLYQI7D7K"."start"
FROM "qti_queries"."__stored_ytlyqi7d7k" AS "__STORED_YTLYQI7D7K";

CREATE VIEW "__qti_queries_lcbrjtpncg"."first_leaf" ("first", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_E52SCFU4JJ"."first", "__STORED_E52SCFU4JJ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_E52SCFU4JJ"."kind" + 1]::"pg_catalog"."text", "__STORED_E52SCFU4JJ"."package", "__STORED_E52SCFU4JJ"."path", "__STORED_E52SCFU4JJ"."start"
FROM "qti_queries"."__stored_e52scfu4jj" AS "__STORED_E52SCFU4JJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."forbidden_resource_type" ("package", "path", "type") AS
SELECT "__STORED_CQ3OS5PVXV"."package", "__STORED_CQ3OS5PVXV"."path", "__STORED_CQ3OS5PVXV"."type"
FROM "qti_queries"."__stored_cq3os5pvxv" AS "__STORED_CQ3OS5PVXV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."forward_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_TPCLDZ6OKE"."assembly", "__STORED_TPCLDZ6OKE"."instance", "__STORED_TPCLDZ6OKE"."package", "__STORED_TPCLDZ6OKE"."start"
FROM "qti_queries"."__stored_tpcldz6oke" AS "__STORED_TPCLDZ6OKE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."head_document" ("package", "path") AS
SELECT "__STORED_R7CDPKQIAV"."package", "__STORED_R7CDPKQIAV"."path"
FROM "qti_queries"."__stored_r7cdpkqiav" AS "__STORED_R7CDPKQIAV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."head_qualifier_pair" ("head", "head_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_Z7ZZ5XDN75"."head", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Z7ZZ5XDN75"."head" + 1]::"pg_catalog"."text", "__STORED_Z7ZZ5XDN75"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Z7ZZ5XDN75"."kind" + 1]::"pg_catalog"."text", "__STORED_Z7ZZ5XDN75"."package", "__STORED_Z7ZZ5XDN75"."path", "__STORED_Z7ZZ5XDN75"."start"
FROM "qti_queries"."__stored_z7zz5xdn75" AS "__STORED_Z7ZZ5XDN75";

CREATE VIEW "__qti_queries_lcbrjtpncg"."held_type" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "held_base", "held_base_name", "held_cardinality", "held_cardinality_name", "identifier", "instance", "kind", "kind_name", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_3G43VT4FJ7"."assembly", "__STORED_3G43VT4FJ7"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_3G43VT4FJ7"."base_type" + 1]::"pg_catalog"."text", "__STORED_3G43VT4FJ7"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_3G43VT4FJ7"."cardinality" + 1]::"pg_catalog"."text", "__STORED_3G43VT4FJ7"."held_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_3G43VT4FJ7"."held_base" + 1]::"pg_catalog"."text", "__STORED_3G43VT4FJ7"."held_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_3G43VT4FJ7"."held_cardinality" + 1]::"pg_catalog"."text", "__STORED_3G43VT4FJ7"."identifier", "__STORED_3G43VT4FJ7"."instance", "__STORED_3G43VT4FJ7"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3G43VT4FJ7"."kind" + 1]::"pg_catalog"."text", "__STORED_3G43VT4FJ7"."package", "__STORED_3G43VT4FJ7"."path", "__STORED_3G43VT4FJ7"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_3G43VT4FJ7"."resolution" + 1]::"pg_catalog"."text", "__STORED_3G43VT4FJ7"."start"
FROM "qti_queries"."__stored_3g43vt4fj7" AS "__STORED_3G43VT4FJ7";

CREATE VIEW "__qti_queries_lcbrjtpncg"."hotspot_node" ("area", "elements", "kind", "kind_name", "package", "parent_element_children", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_JJDBDJGFXB"."area", "__STORED_JJDBDJGFXB"."elements", "__STORED_JJDBDJGFXB"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JJDBDJGFXB"."kind" + 1]::"pg_catalog"."text", "__STORED_JJDBDJGFXB"."package", "__STORED_JJDBDJGFXB"."parent_element_children", "__STORED_JJDBDJGFXB"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JJDBDJGFXB"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_JJDBDJGFXB"."path", "__STORED_JJDBDJGFXB"."start"
FROM "qti_queries"."__stored_jjdbdjgfxb" AS "__STORED_JJDBDJGFXB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."hottext_node" ("nearest", "nearest_kind", "nearest_kind_name", "nearest_path", "package", "path", "start") AS
SELECT "__STORED_TMK2NCS7OH"."nearest", "__STORED_TMK2NCS7OH"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TMK2NCS7OH"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_TMK2NCS7OH"."nearest_path", "__STORED_TMK2NCS7OH"."package", "__STORED_TMK2NCS7OH"."path", "__STORED_TMK2NCS7OH"."start"
FROM "qti_queries"."__stored_tmk2ncs7oh" AS "__STORED_TMK2NCS7OH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."id_binding" ("id_digest", "owner", "package", "path") AS
SELECT "__STORED_RHVDNIUS4D"."id_digest", "__STORED_RHVDNIUS4D"."owner", "__STORED_RHVDNIUS4D"."package", "__STORED_RHVDNIUS4D"."path"
FROM "qti_queries"."__stored_rhvdnius4d" AS "__STORED_RHVDNIUS4D";

CREATE VIEW "__qti_queries_lcbrjtpncg"."idref_target" ("assembled", "id_digest", "package", "path") AS
SELECT "__STORED_EHKPXCKO75"."assembled", "__STORED_EHKPXCKO75"."id_digest", "__STORED_EHKPXCKO75"."package", "__STORED_EHKPXCKO75"."path"
FROM "qti_queries"."__stored_ehkpxcko75" AS "__STORED_EHKPXCKO75";

CREATE VIEW "__qti_queries_lcbrjtpncg"."instance_document" ("document", "package") AS
SELECT "__STORED_Q7MLR2L37K"."document", "__STORED_Q7MLR2L37K"."package"
FROM "qti_queries"."__stored_q7mlr2l37k" AS "__STORED_Q7MLR2L37K";

CREATE VIEW "__qti_queries_lcbrjtpncg"."integer_aggregate" ("assembly", "instance", "operator", "operator_base", "operator_base_name", "package", "path") AS
SELECT "__STORED_SNXYVEHEEW"."assembly", "__STORED_SNXYVEHEEW"."instance", "__STORED_SNXYVEHEEW"."operator", "__STORED_SNXYVEHEEW"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_SNXYVEHEEW"."operator_base" + 1]::"pg_catalog"."text", "__STORED_SNXYVEHEEW"."package", "__STORED_SNXYVEHEEW"."path"
FROM "qti_queries"."__stored_snxyveheew" AS "__STORED_SNXYVEHEEW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."interaction_node" ("kind", "kind_name", "module_forms", "package", "path", "start") AS
SELECT "__STORED_YBVFKZA7IB"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_YBVFKZA7IB"."kind" + 1]::"pg_catalog"."text", "__STORED_YBVFKZA7IB"."module_forms", "__STORED_YBVFKZA7IB"."package", "__STORED_YBVFKZA7IB"."path", "__STORED_YBVFKZA7IB"."start"
FROM "qti_queries"."__stored_ybvfkza7ib" AS "__STORED_YBVFKZA7IB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."interpolated_lookup" ("assembly", "declaration", "instance", "package", "path", "start") AS
SELECT "__STORED_ESYJLRQTYL"."assembly", "__STORED_ESYJLRQTYL"."declaration", "__STORED_ESYJLRQTYL"."instance", "__STORED_ESYJLRQTYL"."package", "__STORED_ESYJLRQTYL"."path", "__STORED_ESYJLRQTYL"."start"
FROM "qti_queries"."__stored_esyjlrqtyl" AS "__STORED_ESYJLRQTYL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_mapping" ("item", "item_package", "package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_DXJ3EOBPBM"."item", "__STORED_DXJ3EOBPBM"."item_package", "__STORED_DXJ3EOBPBM"."package", "__STORED_DXJ3EOBPBM"."path", "__STORED_DXJ3EOBPBM"."ref", "__STORED_DXJ3EOBPBM"."source", "__STORED_DXJ3EOBPBM"."start", "__STORED_DXJ3EOBPBM"."target"
FROM "qti_queries"."__stored_dxj3eobpbm" AS "__STORED_DXJ3EOBPBM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_mode" ("adaptive", "package", "path") AS
SELECT "__STORED_I7ZRRBHMXF"."adaptive", "__STORED_I7ZRRBHMXF"."package", "__STORED_I7ZRRBHMXF"."path"
FROM "qti_queries"."__stored_i7zrrbhmxf" AS "__STORED_I7ZRRBHMXF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start", "variable") AS
SELECT "__STORED_FIUOK7XDD6"."assembly", "__STORED_FIUOK7XDD6"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_FIUOK7XDD6"."attribute" + 1]::"pg_catalog"."text", "__STORED_FIUOK7XDD6"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_FIUOK7XDD6"."base_type" + 1]::"pg_catalog"."text", "__STORED_FIUOK7XDD6"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_FIUOK7XDD6"."cardinality" + 1]::"pg_catalog"."text", "__STORED_FIUOK7XDD6"."instance", "__STORED_FIUOK7XDD6"."package", "__STORED_FIUOK7XDD6"."path", "__STORED_FIUOK7XDD6"."start", "__STORED_FIUOK7XDD6"."variable"
FROM "qti_queries"."__stored_fiuok7xdd6" AS "__STORED_FIUOK7XDD6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_category" ("category", "package", "path", "start") AS
SELECT "__STORED_CZ5IJD3I6V"."category", "__STORED_CZ5IJD3I6V"."package", "__STORED_CZ5IJD3I6V"."path", "__STORED_CZ5IJD3I6V"."start"
FROM "qti_queries"."__stored_cz5ijd3i6v" AS "__STORED_CZ5IJD3I6V";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_resource" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_SACOQN7XSW"."package", "__STORED_SACOQN7XSW"."path", "__STORED_SACOQN7XSW"."start", "__STORED_SACOQN7XSW"."target", "__STORED_SACOQN7XSW"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_SACOQN7XSW"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_sacoqn7xsw" AS "__STORED_SACOQN7XSW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_section" ("identifier", "package", "path", "section", "start") AS
SELECT "__STORED_GJFCX56X34"."identifier", "__STORED_GJFCX56X34"."package", "__STORED_GJFCX56X34"."path", "__STORED_GJFCX56X34"."section", "__STORED_GJFCX56X34"."start"
FROM "qti_queries"."__stored_gjfcx56x34" AS "__STORED_GJFCX56X34";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_table" ("package", "path", "start", "table", "table_name", "variable") AS
SELECT "__STORED_KEPHADZQV3"."package", "__STORED_KEPHADZQV3"."path", "__STORED_KEPHADZQV3"."start", "__STORED_KEPHADZQV3"."table", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_KEPHADZQV3"."table" + 1]::"pg_catalog"."text", "__STORED_KEPHADZQV3"."variable"
FROM "qti_queries"."__stored_kephadzqv3" AS "__STORED_KEPHADZQV3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_trait_item" ("item_package", "item_path", "package", "path", "start", "trait", "trait_name") AS
SELECT "__STORED_CDSHPZD6Z2"."item_package", "__STORED_CDSHPZD6Z2"."item_path", "__STORED_CDSHPZD6Z2"."package", "__STORED_CDSHPZD6Z2"."path", "__STORED_CDSHPZD6Z2"."start", "__STORED_CDSHPZD6Z2"."trait", ("qti"."__item_trait_kind_names_zpw6gctno4"())["__STORED_CDSHPZD6Z2"."trait" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_cdshpzd6z2" AS "__STORED_CDSHPZD6Z2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_scoped_reading" ("assembly", "package", "path", "start") AS
SELECT "__STORED_D5SQWLCTIL"."assembly", "__STORED_D5SQWLCTIL"."package", "__STORED_D5SQWLCTIL"."path", "__STORED_D5SQWLCTIL"."start"
FROM "qti_queries"."__stored_d5sqwlctil" AS "__STORED_D5SQWLCTIL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_template_default" ("item", "item_package", "package", "path", "ref", "start", "template") AS
SELECT "__STORED_RDNDBEFC5R"."item", "__STORED_RDNDBEFC5R"."item_package", "__STORED_RDNDBEFC5R"."package", "__STORED_RDNDBEFC5R"."path", "__STORED_RDNDBEFC5R"."ref", "__STORED_RDNDBEFC5R"."start", "__STORED_RDNDBEFC5R"."template"
FROM "qti_queries"."__stored_rdndbefc5r" AS "__STORED_RDNDBEFC5R";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_trait" ("package", "path", "trait", "trait_name") AS
SELECT "__STORED_DMPWXMU3V2"."package", "__STORED_DMPWXMU3V2"."path", "__STORED_DMPWXMU3V2"."trait", ("qti"."__item_trait_kind_names_zpw6gctno4"())["__STORED_DMPWXMU3V2"."trait" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_dmpwxmu3v2" AS "__STORED_DMPWXMU3V2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."judged_placed_idref" ("assembly", "id_digest", "package") AS
SELECT "__STORED_RHDTKGFFJR"."assembly", "__STORED_RHDTKGFFJR"."id_digest", "__STORED_RHDTKGFFJR"."package"
FROM "qti_queries"."__stored_rhdtkgffjr" AS "__STORED_RHDTKGFFJR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."known_operand_base" ("assembly", "base_type", "base_type_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_7J6XVRVZBM"."assembly", "__STORED_7J6XVRVZBM"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_7J6XVRVZBM"."base_type" + 1]::"pg_catalog"."text", "__STORED_7J6XVRVZBM"."instance", "__STORED_7J6XVRVZBM"."operator", "__STORED_7J6XVRVZBM"."package", "__STORED_7J6XVRVZBM"."path"
FROM "qti_queries"."__stored_7j6xvrvzbm" AS "__STORED_7J6XVRVZBM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."known_operand_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_7WONTUSHSF"."assembly", "__STORED_7WONTUSHSF"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_7WONTUSHSF"."cardinality" + 1]::"pg_catalog"."text", "__STORED_7WONTUSHSF"."instance", "__STORED_7WONTUSHSF"."operator", "__STORED_7WONTUSHSF"."package", "__STORED_7WONTUSHSF"."path"
FROM "qti_queries"."__stored_7wontushsf" AS "__STORED_7WONTUSHSF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."label_use" ("package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_UKKDQQIO3K"."package", "__STORED_UKKDQQIO3K"."path", "__STORED_UKKDQQIO3K"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UKKDQQIO3K"."root_kind" + 1]::"pg_catalog"."text", "__STORED_UKKDQQIO3K"."start"
FROM "qti_queries"."__stored_ukkdqqio3k" AS "__STORED_UKKDQQIO3K";

CREATE VIEW "__qti_queries_lcbrjtpncg"."late_submission" ("package", "path", "scope") AS
SELECT "__STORED_V3KFCKZTCB"."package", "__STORED_V3KFCKZTCB"."path", "__STORED_V3KFCKZTCB"."scope"
FROM "qti_queries"."__stored_v3kfckztcb" AS "__STORED_V3KFCKZTCB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."least_choice_bound" ("choices", "kind", "kind_name", "least_value", "min_written", "package", "path", "start") AS
SELECT "__STORED_5AKV4ZELG2"."choices", "__STORED_5AKV4ZELG2"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5AKV4ZELG2"."kind" + 1]::"pg_catalog"."text", "__STORED_5AKV4ZELG2"."least_value", "__STORED_5AKV4ZELG2"."min_written", "__STORED_5AKV4ZELG2"."package", "__STORED_5AKV4ZELG2"."path", "__STORED_5AKV4ZELG2"."start"
FROM "qti_queries"."__stored_5akv4zelg2" AS "__STORED_5AKV4ZELG2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."least_one_apply" ("apply", "package", "path") AS
SELECT "__STORED_CHT3WXJFAC"."apply", "__STORED_CHT3WXJFAC"."package", "__STORED_CHT3WXJFAC"."path"
FROM "qti_queries"."__stored_cht3wxjfac" AS "__STORED_CHT3WXJFAC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."least_two_apply" ("apply", "package", "path") AS
SELECT "__STORED_U7RFPKZWGM"."apply", "__STORED_U7RFPKZWGM"."package", "__STORED_U7RFPKZWGM"."path"
FROM "qti_queries"."__stored_u7rfpkzwgm" AS "__STORED_U7RFPKZWGM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."link_reading" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_4YPHJ5RGPQ"."assembly", "__STORED_4YPHJ5RGPQ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_4YPHJ5RGPQ"."attribute" + 1]::"pg_catalog"."text", "__STORED_4YPHJ5RGPQ"."package", "__STORED_4YPHJ5RGPQ"."path", "__STORED_4YPHJ5RGPQ"."scope", "__STORED_4YPHJ5RGPQ"."scope_instance", "__STORED_4YPHJ5RGPQ"."scope_path", "__STORED_4YPHJ5RGPQ"."start", "__STORED_4YPHJ5RGPQ"."variable"
FROM "qti_queries"."__stored_4yphj5rgpq" AS "__STORED_4YPHJ5RGPQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."listed_identifier" ("package", "path", "record") AS
SELECT "__STORED_NSPYPKHVJG"."package", "__STORED_NSPYPKHVJG"."path", "__STORED_NSPYPKHVJG"."record"
FROM "qti_queries"."__stored_nspypkhvjg" AS "__STORED_NSPYPKHVJG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."listed_lang" ("general", "lang", "package", "path") AS
SELECT "__STORED_NN3QJBRP2J"."general", "__STORED_NN3QJBRP2J"."lang", "__STORED_NN3QJBRP2J"."package", "__STORED_NN3QJBRP2J"."path"
FROM "qti_queries"."__stored_nn3qjbrp2j" AS "__STORED_NN3QJBRP2J";

CREATE VIEW "__qti_queries_lcbrjtpncg"."listed_title" ("package", "path", "record") AS
SELECT "__STORED_BPWFQWH55S"."package", "__STORED_BPWFQWH55S"."path", "__STORED_BPWFQWH55S"."record"
FROM "qti_queries"."__stored_bpwfqwh55s" AS "__STORED_BPWFQWH55S";

CREATE VIEW "__qti_queries_lcbrjtpncg"."lookup_table_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_3IVB7EZZKM"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_3IVB7EZZKM"."cardinality" + 1]::"pg_catalog"."text", "__STORED_3IVB7EZZKM"."package", "__STORED_3IVB7EZZKM"."path", "__STORED_3IVB7EZZKM"."start"
FROM "qti_queries"."__stored_3ivb7ezzkm" AS "__STORED_3IVB7EZZKM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."lookup_value_type" ("base_type", "base_type_name", "package", "path", "start", "value") AS
SELECT "__STORED_PPN26C7ITX"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_PPN26C7ITX"."base_type" + 1]::"pg_catalog"."text", "__STORED_PPN26C7ITX"."package", "__STORED_PPN26C7ITX"."path", "__STORED_PPN26C7ITX"."start", "__STORED_PPN26C7ITX"."value"
FROM "qti_queries"."__stored_ppn26c7itx" AS "__STORED_PPN26C7ITX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."map_key_type" ("base_type", "base_type_name", "key", "package", "path", "start") AS
SELECT "__STORED_UYZQXD7TZC"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_UYZQXD7TZC"."base_type" + 1]::"pg_catalog"."text", "__STORED_UYZQXD7TZC"."key", "__STORED_UYZQXD7TZC"."package", "__STORED_UYZQXD7TZC"."path", "__STORED_UYZQXD7TZC"."start"
FROM "qti_queries"."__stored_uyzqxd7tzc" AS "__STORED_UYZQXD7TZC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mapped_response_declaration" ("package", "path") AS
SELECT "__STORED_YSVVNRNGOY"."package", "__STORED_YSVVNRNGOY"."path"
FROM "qti_queries"."__stored_ysvvnrngoy" AS "__STORED_YSVVNRNGOY";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_2T4ZICBBDJ"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_2T4ZICBBDJ"."base_type" + 1]::"pg_catalog"."text", "__STORED_2T4ZICBBDJ"."package", "__STORED_2T4ZICBBDJ"."path", "__STORED_2T4ZICBBDJ"."start"
FROM "qti_queries"."__stored_2t4zicbbdj" AS "__STORED_2T4ZICBBDJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_P7367LD4AZ"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_P7367LD4AZ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_P7367LD4AZ"."package", "__STORED_P7367LD4AZ"."path", "__STORED_P7367LD4AZ"."start"
FROM "qti_queries"."__stored_p7367ld4az" AS "__STORED_P7367LD4AZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mastery_ceiling" ("mastery_value", "normal_maximum", "package", "path", "start") AS
SELECT "__STORED_EW65P72RVG"."mastery_value", "__STORED_EW65P72RVG"."normal_maximum", "__STORED_EW65P72RVG"."package", "__STORED_EW65P72RVG"."path", "__STORED_EW65P72RVG"."start"
FROM "qti_queries"."__stored_ew65p72rvg" AS "__STORED_EW65P72RVG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mastery_floor" ("mastery_value", "normal_minimum", "package", "path", "start") AS
SELECT "__STORED_VR6VN2LNSX"."mastery_value", "__STORED_VR6VN2LNSX"."normal_minimum", "__STORED_VR6VN2LNSX"."package", "__STORED_VR6VN2LNSX"."path", "__STORED_VR6VN2LNSX"."start"
FROM "qti_queries"."__stored_vr6vn2lnsx" AS "__STORED_VR6VN2LNSX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."matched_identifier" ("package", "path", "record") AS
SELECT "__STORED_SD2YG4CWXA"."package", "__STORED_SD2YG4CWXA"."path", "__STORED_SD2YG4CWXA"."record"
FROM "qti_queries"."__stored_sd2yg4cwxa" AS "__STORED_SD2YG4CWXA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."matched_title" ("package", "path", "record") AS
SELECT "__STORED_3MRT2KKRFN"."package", "__STORED_3MRT2KKRFN"."path", "__STORED_3MRT2KKRFN"."record"
FROM "qti_queries"."__stored_3mrt2kkrfn" AS "__STORED_3MRT2KKRFN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."math_operand" ("name", "operator", "package", "path", "rank") AS
SELECT "__STORED_D3HMGTO2M6"."name", "__STORED_D3HMGTO2M6"."operator", "__STORED_D3HMGTO2M6"."package", "__STORED_D3HMGTO2M6"."path", "__STORED_D3HMGTO2M6"."rank"
FROM "qti_queries"."__stored_d3hmgto2m6" AS "__STORED_D3HMGTO2M6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."max_attempts" ("attempts", "package", "path", "scope") AS
SELECT "__STORED_B5EAVJNX5O"."attempts", "__STORED_B5EAVJNX5O"."package", "__STORED_B5EAVJNX5O"."path", "__STORED_B5EAVJNX5O"."scope"
FROM "qti_queries"."__stored_b5eavjnx5o" AS "__STORED_B5EAVJNX5O";

CREATE VIEW "__qti_queries_lcbrjtpncg"."max_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_KWMPARXXO3"."package", "__STORED_KWMPARXXO3"."path", "__STORED_KWMPARXXO3"."scope", "__STORED_KWMPARXXO3"."seconds"
FROM "qti_queries"."__stored_kwmparxxo3" AS "__STORED_KWMPARXXO3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."min_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_23S4SC6ZT2"."package", "__STORED_23S4SC6ZT2"."path", "__STORED_23S4SC6ZT2"."scope", "__STORED_23S4SC6ZT2"."seconds"
FROM "qti_queries"."__stored_23s4sc6zt2" AS "__STORED_23S4SC6ZT2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."most_choice_bound" ("choices", "kind", "kind_name", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_RWXUM4YIIQ"."choices", "__STORED_RWXUM4YIIQ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RWXUM4YIIQ"."kind" + 1]::"pg_catalog"."text", "__STORED_RWXUM4YIIQ"."min_written", "__STORED_RWXUM4YIIQ"."most_value", "__STORED_RWXUM4YIIQ"."package", "__STORED_RWXUM4YIIQ"."path", "__STORED_RWXUM4YIIQ"."start"
FROM "qti_queries"."__stored_rwxum4yiiq" AS "__STORED_RWXUM4YIIQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."most_one_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_ETUHEK7E6O"."apply", "__STORED_ETUHEK7E6O"."package", "__STORED_ETUHEK7E6O"."path", "__STORED_ETUHEK7E6O"."start"
FROM "qti_queries"."__stored_etuhek7e6o" AS "__STORED_ETUHEK7E6O";

CREATE VIEW "__qti_queries_lcbrjtpncg"."most_two_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_M2W3CQNTJX"."apply", "__STORED_M2W3CQNTJX"."first", "__STORED_M2W3CQNTJX"."package", "__STORED_M2W3CQNTJX"."path", "__STORED_M2W3CQNTJX"."second"
FROM "qti_queries"."__stored_m2w3cqntjx" AS "__STORED_M2W3CQNTJX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."named" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_FFDKKJIPHY"."bytes", "__STORED_FFDKKJIPHY"."identifier", "__STORED_FFDKKJIPHY"."package", "__STORED_FFDKKJIPHY"."path", "__STORED_FFDKKJIPHY"."start"
FROM "qti_queries"."__stored_ffdkkjiphy" AS "__STORED_FFDKKJIPHY";

CREATE VIEW "__qti_queries_lcbrjtpncg"."named_item_ref" ("identifier", "identifier_digest", "item", "package", "path", "start") AS
SELECT "__STORED_MXEF4WHDQ3"."identifier", "__STORED_MXEF4WHDQ3"."identifier_digest", "__STORED_MXEF4WHDQ3"."item", "__STORED_MXEF4WHDQ3"."package", "__STORED_MXEF4WHDQ3"."path", "__STORED_MXEF4WHDQ3"."start"
FROM "qti_queries"."__stored_mxef4whdq3" AS "__STORED_MXEF4WHDQ3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."naming_item_ref" ("package", "path", "start") AS
SELECT "__STORED_6WNGZAFGTX"."package", "__STORED_6WNGZAFGTX"."path", "__STORED_6WNGZAFGTX"."start"
FROM "qti_queries"."__stored_6wngzafgtx" AS "__STORED_6WNGZAFGTX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."non_container_strings" ("least_value", "package", "path", "start") AS
SELECT "__STORED_C2DI3ZSKAE"."least_value", "__STORED_C2DI3ZSKAE"."package", "__STORED_C2DI3ZSKAE"."path", "__STORED_C2DI3ZSKAE"."start"
FROM "qti_queries"."__stored_c2di3zskae" AS "__STORED_C2DI3ZSKAE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."object_identifier" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BR5HO5E5CE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_BR5HO5E5CE"."kind" + 1]::"pg_catalog"."text", "__STORED_BR5HO5E5CE"."package", "__STORED_BR5HO5E5CE"."path", "__STORED_BR5HO5E5CE"."start", "__STORED_BR5HO5E5CE"."value", "__STORED_BR5HO5E5CE"."value_digest"
FROM "qti_queries"."__stored_br5ho5e5ce" AS "__STORED_BR5HO5E5CE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."one_tail_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_RHTNRSYCTL"."assembly", "__STORED_RHTNRSYCTL"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_RHTNRSYCTL"."cardinality" + 1]::"pg_catalog"."text", "__STORED_RHTNRSYCTL"."instance", "__STORED_RHTNRSYCTL"."operator", "__STORED_RHTNRSYCTL"."package", "__STORED_RHTNRSYCTL"."path"
FROM "qti_queries"."__stored_rhtnrsyctl" AS "__STORED_RHTNRSYCTL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_name_node" ("expanded", "kind", "kind_name", "namespace", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_4IXXDQDCKN"."expanded", "__STORED_4IXXDQDCKN"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4IXXDQDCKN"."kind" + 1]::"pg_catalog"."text", "__STORED_4IXXDQDCKN"."namespace", "__STORED_4IXXDQDCKN"."package", "__STORED_4IXXDQDCKN"."parent", "__STORED_4IXXDQDCKN"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4IXXDQDCKN"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_4IXXDQDCKN"."path", "__STORED_4IXXDQDCKN"."start"
FROM "qti_queries"."__stored_4ixxdqdckn" AS "__STORED_4IXXDQDCKN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_name_under_foreign" ("kind", "kind_name", "namespace", "package", "parent_namespace", "path", "start") AS
SELECT "__STORED_AKMV2ZHBCZ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_AKMV2ZHBCZ"."kind" + 1]::"pg_catalog"."text", "__STORED_AKMV2ZHBCZ"."namespace", "__STORED_AKMV2ZHBCZ"."package", "__STORED_AKMV2ZHBCZ"."parent_namespace", "__STORED_AKMV2ZHBCZ"."path", "__STORED_AKMV2ZHBCZ"."start"
FROM "qti_queries"."__stored_akmv2zhbcz" AS "__STORED_AKMV2ZHBCZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_type_node" ("governor", "governor_name", "kind", "kind_name", "package", "parent_kind", "parent_kind_name", "path", "start", "type", "type_name") AS
SELECT "__STORED_LR7GEGK5SU"."governor", ("qti"."__governor_names_5iyqoypcnh"())["__STORED_LR7GEGK5SU"."governor" + 1]::"pg_catalog"."text", "__STORED_LR7GEGK5SU"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LR7GEGK5SU"."kind" + 1]::"pg_catalog"."text", "__STORED_LR7GEGK5SU"."package", "__STORED_LR7GEGK5SU"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LR7GEGK5SU"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_LR7GEGK5SU"."path", "__STORED_LR7GEGK5SU"."start", "__STORED_LR7GEGK5SU"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_LR7GEGK5SU"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_lr7gegk5su" AS "__STORED_LR7GEGK5SU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_type_under_foreign" ("package", "parent_namespace", "path", "start", "type", "type_name") AS
SELECT "__STORED_MLFTLAKTQL"."package", "__STORED_MLFTLAKTQL"."parent_namespace", "__STORED_MLFTLAKTQL"."path", "__STORED_MLFTLAKTQL"."start", "__STORED_MLFTLAKTQL"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_MLFTLAKTQL"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_mlftlaktql" AS "__STORED_MLFTLAKTQL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."operand_of" ("assembly", "base_type", "base_type_name", "base_type_bit", "cardinality", "cardinality_name", "cardinality_bit", "instance", "operator", "operator_base", "operator_base_name", "operator_cardinality", "operator_cardinality_name", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_HPUTLMLNYT"."assembly", "__STORED_HPUTLMLNYT"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_HPUTLMLNYT"."base_type" + 1]::"pg_catalog"."text", "__STORED_HPUTLMLNYT"."base_type_bit", "__STORED_HPUTLMLNYT"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_HPUTLMLNYT"."cardinality" + 1]::"pg_catalog"."text", "__STORED_HPUTLMLNYT"."cardinality_bit", "__STORED_HPUTLMLNYT"."instance", "__STORED_HPUTLMLNYT"."operator", "__STORED_HPUTLMLNYT"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_HPUTLMLNYT"."operator_base" + 1]::"pg_catalog"."text", "__STORED_HPUTLMLNYT"."operator_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_HPUTLMLNYT"."operator_cardinality" + 1]::"pg_catalog"."text", "__STORED_HPUTLMLNYT"."operator_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_HPUTLMLNYT"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_HPUTLMLNYT"."package", "__STORED_HPUTLMLNYT"."path", "__STORED_HPUTLMLNYT"."rank", "__STORED_HPUTLMLNYT"."start"
FROM "qti_queries"."__stored_hputlmlnyt" AS "__STORED_HPUTLMLNYT";

CREATE VIEW "__qti_queries_lcbrjtpncg"."other_vocabulary_type" ("package", "path", "type") AS
SELECT "__STORED_BUNYRPMG5N"."package", "__STORED_BUNYRPMG5N"."path", "__STORED_BUNYRPMG5N"."type"
FROM "qti_queries"."__stored_bunyrpmg5n" AS "__STORED_BUNYRPMG5N";

CREATE VIEW "__qti_queries_lcbrjtpncg"."outside_feedback" ("package", "path", "start") AS
SELECT "__STORED_RWPPLY45GM"."package", "__STORED_RWPPLY45GM"."path", "__STORED_RWPPLY45GM"."start"
FROM "qti_queries"."__stored_rwpply45gm" AS "__STORED_RWPPLY45GM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."packaged_template_default" ("package", "path", "ref", "start") AS
SELECT "__STORED_R4FXTCZMJU"."package", "__STORED_R4FXTCZMJU"."path", "__STORED_R4FXTCZMJU"."ref", "__STORED_R4FXTCZMJU"."start"
FROM "qti_queries"."__stored_r4fxtczmju" AS "__STORED_R4FXTCZMJU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "start") AS
SELECT "__STORED_2ZXBKGT3SO"."assembly", "__STORED_2ZXBKGT3SO"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2ZXBKGT3SO"."attribute" + 1]::"pg_catalog"."text", "__STORED_2ZXBKGT3SO"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_2ZXBKGT3SO"."base_type" + 1]::"pg_catalog"."text", "__STORED_2ZXBKGT3SO"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_2ZXBKGT3SO"."cardinality" + 1]::"pg_catalog"."text", "__STORED_2ZXBKGT3SO"."instance", "__STORED_2ZXBKGT3SO"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2ZXBKGT3SO"."kind" + 1]::"pg_catalog"."text", "__STORED_2ZXBKGT3SO"."package", "__STORED_2ZXBKGT3SO"."start"
FROM "qti_queries"."__stored_2zxbkgt3so" AS "__STORED_2ZXBKGT3SO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_3W2IYHVX7Z"."assembly", "__STORED_3W2IYHVX7Z"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_3W2IYHVX7Z"."attribute" + 1]::"pg_catalog"."text", "__STORED_3W2IYHVX7Z"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_3W2IYHVX7Z"."cardinality" + 1]::"pg_catalog"."text", "__STORED_3W2IYHVX7Z"."instance", "__STORED_3W2IYHVX7Z"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3W2IYHVX7Z"."kind" + 1]::"pg_catalog"."text", "__STORED_3W2IYHVX7Z"."package", "__STORED_3W2IYHVX7Z"."path", "__STORED_3W2IYHVX7Z"."start"
FROM "qti_queries"."__stored_3w2iyhvx7z" AS "__STORED_3W2IYHVX7Z";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_GAFM7UTUAR"."assembly", "__STORED_GAFM7UTUAR"."identifier", "__STORED_GAFM7UTUAR"."instance", "__STORED_GAFM7UTUAR"."package", "__STORED_GAFM7UTUAR"."path", "__STORED_GAFM7UTUAR"."start"
FROM "qti_queries"."__stored_gafm7utuar" AS "__STORED_GAFM7UTUAR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_choice_space_name" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_XXXFMQKQ5C"."assembly", "__STORED_XXXFMQKQ5C"."identifier", "__STORED_XXXFMQKQ5C"."instance", "__STORED_XXXFMQKQ5C"."package", "__STORED_XXXFMQKQ5C"."path", "__STORED_XXXFMQKQ5C"."start"
FROM "qti_queries"."__stored_xxxfmqkq5c" AS "__STORED_XXXFMQKQ5C";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_expression_node" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_LOX4JRZTAA"."assembly", "__STORED_LOX4JRZTAA"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_LOX4JRZTAA"."base_type" + 1]::"pg_catalog"."text", "__STORED_LOX4JRZTAA"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_LOX4JRZTAA"."cardinality" + 1]::"pg_catalog"."text", "__STORED_LOX4JRZTAA"."instance", "__STORED_LOX4JRZTAA"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LOX4JRZTAA"."kind" + 1]::"pg_catalog"."text", "__STORED_LOX4JRZTAA"."package", "__STORED_LOX4JRZTAA"."parent", "__STORED_LOX4JRZTAA"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LOX4JRZTAA"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_LOX4JRZTAA"."path", "__STORED_LOX4JRZTAA"."start"
FROM "qti_queries"."__stored_lox4jrztaa" AS "__STORED_LOX4JRZTAA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_expression_site" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_YH4DCLA7GK"."assembly", "__STORED_YH4DCLA7GK"."instance", "__STORED_YH4DCLA7GK"."package", "__STORED_YH4DCLA7GK"."path", "__STORED_YH4DCLA7GK"."start"
FROM "qti_queries"."__stored_yh4dcla7gk" AS "__STORED_YH4DCLA7GK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_filter" ("assembly", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_CLAP67D4ST"."assembly", "__STORED_CLAP67D4ST"."package", "__STORED_CLAP67D4ST"."path", "__STORED_CLAP67D4ST"."start", "__STORED_CLAP67D4ST"."value", "__STORED_CLAP67D4ST"."value_digest"
FROM "qti_queries"."__stored_clap67d4st" AS "__STORED_CLAP67D4ST";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_include_path" ("package", "path", "start") AS
SELECT "__STORED_MDTJSKMDID"."package", "__STORED_MDTJSKMDID"."path", "__STORED_MDTJSKMDID"."start"
FROM "qti_queries"."__stored_mdtjskmdid" AS "__STORED_MDTJSKMDID";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_reference" ("assembly", "instance", "package", "start", "token_digest") AS
SELECT "__STORED_Z7SU7VYTDR"."assembly", "__STORED_Z7SU7VYTDR"."instance", "__STORED_Z7SU7VYTDR"."package", "__STORED_Z7SU7VYTDR"."start", "__STORED_Z7SU7VYTDR"."token_digest"
FROM "qti_queries"."__stored_z7su7vytdr" AS "__STORED_Z7SU7VYTDR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_reference_site" ("assembly", "attribute", "attribute_name", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_X4M4LNFV7U"."assembly", "__STORED_X4M4LNFV7U"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_X4M4LNFV7U"."attribute" + 1]::"pg_catalog"."text", "__STORED_X4M4LNFV7U"."identifier", "__STORED_X4M4LNFV7U"."instance", "__STORED_X4M4LNFV7U"."package", "__STORED_X4M4LNFV7U"."path", "__STORED_X4M4LNFV7U"."start"
FROM "qti_queries"."__stored_x4m4lnfv7u" AS "__STORED_X4M4LNFV7U";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_share_dominator" ("assembly", "at", "instance", "package", "share", "share_instance", "target_instance", "target_start") AS
SELECT "__STORED_UB6PFRNC2Y"."assembly", "__STORED_UB6PFRNC2Y"."at", "__STORED_UB6PFRNC2Y"."instance", "__STORED_UB6PFRNC2Y"."package", "__STORED_UB6PFRNC2Y"."share", "__STORED_UB6PFRNC2Y"."share_instance", "__STORED_UB6PFRNC2Y"."target_instance", "__STORED_UB6PFRNC2Y"."target_start"
FROM "qti_queries"."__stored_ub6pfrnc2y" AS "__STORED_UB6PFRNC2Y";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_single_binding_most" ("assembly", "attribute", "attribute_name", "instance", "most_value", "package", "start") AS
SELECT "__STORED_2RMI63RWXV"."assembly", "__STORED_2RMI63RWXV"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2RMI63RWXV"."attribute" + 1]::"pg_catalog"."text", "__STORED_2RMI63RWXV"."instance", "__STORED_2RMI63RWXV"."most_value", "__STORED_2RMI63RWXV"."package", "__STORED_2RMI63RWXV"."start"
FROM "qti_queries"."__stored_2rmi63rwxv" AS "__STORED_2RMI63RWXV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_single_response_gap" ("assembly", "gap", "gap_path", "instance", "package", "start") AS
SELECT "__STORED_US6XGLK4AS"."assembly", "__STORED_US6XGLK4AS"."gap", "__STORED_US6XGLK4AS"."gap_path", "__STORED_US6XGLK4AS"."instance", "__STORED_US6XGLK4AS"."package", "__STORED_US6XGLK4AS"."start"
FROM "qti_queries"."__stored_us6xglk4as" AS "__STORED_US6XGLK4AS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_base" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "instance", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_H5QNZIJZYH"."assembly", "__STORED_H5QNZIJZYH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_H5QNZIJZYH"."attribute" + 1]::"pg_catalog"."text", "__STORED_H5QNZIJZYH"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_H5QNZIJZYH"."base_type" + 1]::"pg_catalog"."text", "__STORED_H5QNZIJZYH"."instance", "__STORED_H5QNZIJZYH"."package", "__STORED_H5QNZIJZYH"."path", "__STORED_H5QNZIJZYH"."start", "__STORED_H5QNZIJZYH"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_H5QNZIJZYH"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_h5qnzijzyh" AS "__STORED_H5QNZIJZYH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_cardinality" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "decl_cardinality", "decl_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_RNEQUDNGPU"."assembly", "__STORED_RNEQUDNGPU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RNEQUDNGPU"."attribute" + 1]::"pg_catalog"."text", "__STORED_RNEQUDNGPU"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_RNEQUDNGPU"."cardinality" + 1]::"pg_catalog"."text", "__STORED_RNEQUDNGPU"."decl_cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_RNEQUDNGPU"."decl_cardinality" + 1]::"pg_catalog"."text", "__STORED_RNEQUDNGPU"."instance", "__STORED_RNEQUDNGPU"."package", "__STORED_RNEQUDNGPU"."path", "__STORED_RNEQUDNGPU"."start"
FROM "qti_queries"."__stored_rnequdngpu" AS "__STORED_RNEQUDNGPU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_declaration" ("base_type", "base_type_name", "decl_path", "decl_start", "package") AS
SELECT "__STORED_ONCA225JDP"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ONCA225JDP"."base_type" + 1]::"pg_catalog"."text", "__STORED_ONCA225JDP"."decl_path", "__STORED_ONCA225JDP"."decl_start", "__STORED_ONCA225JDP"."package"
FROM "qti_queries"."__stored_onca225jdp" AS "__STORED_ONCA225JDP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "declaration", "declaration_kind", "declaration_kind_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "start") AS
SELECT "__STORED_FGURQQ2TJX"."assembly", "__STORED_FGURQQ2TJX"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_FGURQQ2TJX"."attribute" + 1]::"pg_catalog"."text", "__STORED_FGURQQ2TJX"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_FGURQQ2TJX"."base_type" + 1]::"pg_catalog"."text", "__STORED_FGURQQ2TJX"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_FGURQQ2TJX"."cardinality" + 1]::"pg_catalog"."text", "__STORED_FGURQQ2TJX"."declaration", "__STORED_FGURQQ2TJX"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_FGURQQ2TJX"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_FGURQQ2TJX"."identifier", "__STORED_FGURQQ2TJX"."instance", "__STORED_FGURQQ2TJX"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_FGURQQ2TJX"."kind" + 1]::"pg_catalog"."text", "__STORED_FGURQQ2TJX"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_FGURQQ2TJX"."language" + 1]::"pg_catalog"."text", "__STORED_FGURQQ2TJX"."package", "__STORED_FGURQQ2TJX"."path", "__STORED_FGURQQ2TJX"."start"
FROM "qti_queries"."__stored_fgurqq2tjx" AS "__STORED_FGURQQ2TJX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_weighted_variable" ("assembly", "package", "path", "start") AS
SELECT "__STORED_FV7X3VLGAN"."assembly", "__STORED_FV7X3VLGAN"."package", "__STORED_FV7X3VLGAN"."path", "__STORED_FV7X3VLGAN"."start"
FROM "qti_queries"."__stored_fv7x3vlgan" AS "__STORED_FV7X3VLGAN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."pointer_parse" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TGM6A77ZHO"."package", "__STORED_TGM6A77ZHO"."path", "__STORED_TGM6A77ZHO"."start", "__STORED_TGM6A77ZHO"."value", "__STORED_TGM6A77ZHO"."value_digest"
FROM "qti_queries"."__stored_tgm6a77zho" AS "__STORED_TGM6A77ZHO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."prefixed_declaration" ("assembly", "attribute", "attribute_name", "declaration_kind", "declaration_kind_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_F4AI7ZW77O"."assembly", "__STORED_F4AI7ZW77O"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_F4AI7ZW77O"."attribute" + 1]::"pg_catalog"."text", "__STORED_F4AI7ZW77O"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_F4AI7ZW77O"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_F4AI7ZW77O"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_F4AI7ZW77O"."kind" + 1]::"pg_catalog"."text", "__STORED_F4AI7ZW77O"."package", "__STORED_F4AI7ZW77O"."path", "__STORED_F4AI7ZW77O"."start"
FROM "qti_queries"."__stored_f4ai7zw77o" AS "__STORED_F4AI7ZW77O";

CREATE VIEW "__qti_queries_lcbrjtpncg"."prefixed_map_response" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_DDOU6PKGSI"."package", "__STORED_DDOU6PKGSI"."scope", "__STORED_DDOU6PKGSI"."scope_path", "__STORED_DDOU6PKGSI"."variable"
FROM "qti_queries"."__stored_ddou6pkgsi" AS "__STORED_DDOU6PKGSI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."prefixed_map_response_point" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_6SX65GLGST"."package", "__STORED_6SX65GLGST"."scope", "__STORED_6SX65GLGST"."scope_path", "__STORED_6SX65GLGST"."variable"
FROM "qti_queries"."__stored_6sx65glgst" AS "__STORED_6SX65GLGST";

CREATE VIEW "__qti_queries_lcbrjtpncg"."printed_integer_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_LQPQRZ7W57"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_LQPQRZ7W57"."attribute" + 1]::"pg_catalog"."text", "__STORED_LQPQRZ7W57"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_LQPQRZ7W57"."base_type" + 1]::"pg_catalog"."text", "__STORED_LQPQRZ7W57"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LQPQRZ7W57"."kind" + 1]::"pg_catalog"."text", "__STORED_LQPQRZ7W57"."package", "__STORED_LQPQRZ7W57"."path", "__STORED_LQPQRZ7W57"."start"
FROM "qti_queries"."__stored_lqpqrz7w57" AS "__STORED_LQPQRZ7W57";

CREATE VIEW "__qti_queries_lcbrjtpncg"."printed_integer_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_4JVS2OTRKB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_4JVS2OTRKB"."attribute" + 1]::"pg_catalog"."text", "__STORED_4JVS2OTRKB"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_4JVS2OTRKB"."cardinality" + 1]::"pg_catalog"."text", "__STORED_4JVS2OTRKB"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4JVS2OTRKB"."kind" + 1]::"pg_catalog"."text", "__STORED_4JVS2OTRKB"."package", "__STORED_4JVS2OTRKB"."path", "__STORED_4JVS2OTRKB"."start"
FROM "qti_queries"."__stored_4jvs2otrkb" AS "__STORED_4JVS2OTRKB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."printed_variable_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_Z5H2IMEYSQ"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Z5H2IMEYSQ"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_Z5H2IMEYSQ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Z5H2IMEYSQ"."attribute" + 1]::"pg_catalog"."text", "__STORED_Z5H2IMEYSQ"."bytes", "__STORED_Z5H2IMEYSQ"."identifier", "__STORED_Z5H2IMEYSQ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Z5H2IMEYSQ"."kind" + 1]::"pg_catalog"."text", "__STORED_Z5H2IMEYSQ"."package", "__STORED_Z5H2IMEYSQ"."path", "__STORED_Z5H2IMEYSQ"."start"
FROM "qti_queries"."__stored_z5h2imeysq" AS "__STORED_Z5H2IMEYSQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."processing" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_4UAWIJM6IG"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_4UAWIJM6IG"."language" + 1]::"pg_catalog"."text", "__STORED_4UAWIJM6IG"."package", "__STORED_4UAWIJM6IG"."path", "__STORED_4UAWIJM6IG"."start"
FROM "qti_queries"."__stored_4uawijm6ig" AS "__STORED_4UAWIJM6IG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."quotation_end" ("end", "package", "path", "start") AS
SELECT "__STORED_LSDN7XW25M"."end", "__STORED_LSDN7XW25M"."package", "__STORED_LSDN7XW25M"."path", "__STORED_LSDN7XW25M"."start"
FROM "qti_queries"."__stored_lsdn7xw25m" AS "__STORED_LSDN7XW25M";

CREATE VIEW "__qti_queries_lcbrjtpncg"."record_set_value" ("package", "path", "start") AS
SELECT "__STORED_W4IVAFLGHT"."package", "__STORED_W4IVAFLGHT"."path", "__STORED_W4IVAFLGHT"."start"
FROM "qti_queries"."__stored_w4ivaflght" AS "__STORED_W4IVAFLGHT";

CREATE VIEW "__qti_queries_lcbrjtpncg"."referable_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_Q5SK6OWUTI"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Q5SK6OWUTI"."attribute" + 1]::"pg_catalog"."text", "__STORED_Q5SK6OWUTI"."identifier", "__STORED_Q5SK6OWUTI"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Q5SK6OWUTI"."kind" + 1]::"pg_catalog"."text", "__STORED_Q5SK6OWUTI"."package", "__STORED_Q5SK6OWUTI"."path"
FROM "qti_queries"."__stored_q5sk6owuti" AS "__STORED_Q5SK6OWUTI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."reference_lexical" ("lead", "lexical", "name", "name_name", "package", "params", "path", "start", "target", "trail") AS
SELECT "__STORED_QMUHZVKJEE"."lead", "__STORED_QMUHZVKJEE"."lexical", "__STORED_QMUHZVKJEE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_QMUHZVKJEE"."name" + 1]::"pg_catalog"."text", "__STORED_QMUHZVKJEE"."package", "__STORED_QMUHZVKJEE"."params", "__STORED_QMUHZVKJEE"."path", "__STORED_QMUHZVKJEE"."start", "__STORED_QMUHZVKJEE"."target", "__STORED_QMUHZVKJEE"."trail"
FROM "qti_queries"."__stored_qmuhzvkjee" AS "__STORED_QMUHZVKJEE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."required_parts" ("package", "path", "section", "select", "required") AS
SELECT "__STORED_BXVFU5E5QB"."package", "__STORED_BXVFU5E5QB"."path", "__STORED_BXVFU5E5QB"."section", "__STORED_BXVFU5E5QB"."select", "__STORED_BXVFU5E5QB"."required"
FROM "qti_queries"."__stored_bxvfu5e5qb" AS "__STORED_BXVFU5E5QB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."required_ssml_property" ("member", "name_digest", "package", "path", "start") AS
SELECT "__STORED_SGNWRGYCNZ"."member", "__STORED_SGNWRGYCNZ"."name_digest", "__STORED_SGNWRGYCNZ"."package", "__STORED_SGNWRGYCNZ"."path", "__STORED_SGNWRGYCNZ"."start"
FROM "qti_queries"."__stored_sgnwrgycnz" AS "__STORED_SGNWRGYCNZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."requirement_met" ("package", "path", "section") AS
SELECT "__STORED_74YQ7ZZFSC"."package", "__STORED_74YQ7ZZFSC"."path", "__STORED_74YQ7ZZFSC"."section"
FROM "qti_queries"."__stored_74yq7zzfsc" AS "__STORED_74YQ7ZZFSC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resolved_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_EJAEE4HM24"."assembly", "__STORED_EJAEE4HM24"."instance", "__STORED_EJAEE4HM24"."package", "__STORED_EJAEE4HM24"."start"
FROM "qti_queries"."__stored_ejaee4hm24" AS "__STORED_EJAEE4HM24";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resource_file_document" ("package", "path", "resource") AS
SELECT "__STORED_IXHNJB2JTB"."package", "__STORED_IXHNJB2JTB"."path", "__STORED_IXHNJB2JTB"."resource"
FROM "qti_queries"."__stored_ixhnjb2jtb" AS "__STORED_IXHNJB2JTB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resource_file_outside" ("package", "path", "resource", "target_digest") AS
SELECT "__STORED_ZUTR3RMGN3"."package", "__STORED_ZUTR3RMGN3"."path", "__STORED_ZUTR3RMGN3"."resource", "__STORED_ZUTR3RMGN3"."target_digest"
FROM "qti_queries"."__stored_zutr3rmgn3" AS "__STORED_ZUTR3RMGN3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resource_file_path" ("package", "path", "resource", "target") AS
SELECT "__STORED_FOVQYBPVB7"."package", "__STORED_FOVQYBPVB7"."path", "__STORED_FOVQYBPVB7"."resource", "__STORED_FOVQYBPVB7"."target"
FROM "qti_queries"."__stored_fovqybpvb7" AS "__STORED_FOVQYBPVB7";

CREATE VIEW "__qti_queries_lcbrjtpncg"."rooted_declaration" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_ECLEZC6BGB"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_ECLEZC6BGB"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_ECLEZC6BGB"."identifier", "__STORED_ECLEZC6BGB"."package", "__STORED_ECLEZC6BGB"."path", "__STORED_ECLEZC6BGB"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_ECLEZC6BGB"."root_kind" + 1]::"pg_catalog"."text", "__STORED_ECLEZC6BGB"."start"
FROM "qti_queries"."__stored_eclezc6bgb" AS "__STORED_ECLEZC6BGB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."scope_duration_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_DHR2K4BP4E"."assembly", "__STORED_DHR2K4BP4E"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_DHR2K4BP4E"."attribute" + 1]::"pg_catalog"."text", "__STORED_DHR2K4BP4E"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_DHR2K4BP4E"."base_type" + 1]::"pg_catalog"."text", "__STORED_DHR2K4BP4E"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_DHR2K4BP4E"."cardinality" + 1]::"pg_catalog"."text", "__STORED_DHR2K4BP4E"."instance", "__STORED_DHR2K4BP4E"."package", "__STORED_DHR2K4BP4E"."path", "__STORED_DHR2K4BP4E"."start"
FROM "qti_queries"."__stored_dhr2k4bp4e" AS "__STORED_DHR2K4BP4E";

CREATE VIEW "__qti_queries_lcbrjtpncg"."section_replacement" ("package", "path", "section") AS
SELECT "__STORED_MDZTLFE3VQ"."package", "__STORED_MDZTLFE3VQ"."path", "__STORED_MDZTLFE3VQ"."section"
FROM "qti_queries"."__stored_mdztlfe3vq" AS "__STORED_MDZTLFE3VQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."section_selection" ("package", "path", "section", "select") AS
SELECT "__STORED_QEPILA77ID"."package", "__STORED_QEPILA77ID"."path", "__STORED_QEPILA77ID"."section", "__STORED_QEPILA77ID"."select"
FROM "qti_queries"."__stored_qepila77id" AS "__STORED_QEPILA77ID";

CREATE VIEW "__qti_queries_lcbrjtpncg"."section_shuffle" ("package", "path", "section") AS
SELECT "__STORED_KBZQCDTKZS"."package", "__STORED_KBZQCDTKZS"."path", "__STORED_KBZQCDTKZS"."section"
FROM "qti_queries"."__stored_kbzqcdtkzs" AS "__STORED_KBZQCDTKZS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."selection_without_replacement" ("package", "path", "section") AS
SELECT "__STORED_QVQJZ4YRXO"."package", "__STORED_QVQJZ4YRXO"."path", "__STORED_QVQJZ4YRXO"."section"
FROM "qti_queries"."__stored_qvqjz4yrxo" AS "__STORED_QVQJZ4YRXO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."session_control" ("package", "path", "scope", "setting", "setting_name", "value") AS
SELECT "__STORED_7PZKEVEMKD"."package", "__STORED_7PZKEVEMKD"."path", "__STORED_7PZKEVEMKD"."scope", "__STORED_7PZKEVEMKD"."setting", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7PZKEVEMKD"."setting" + 1]::"pg_catalog"."text", "__STORED_7PZKEVEMKD"."value"
FROM "qti_queries"."__stored_7pzkevemkd" AS "__STORED_7PZKEVEMKD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."set_cardinality" ("cardinality", "cardinality_name", "element_children", "package", "path", "start") AS
SELECT "__STORED_NUKITHFCRK"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_NUKITHFCRK"."cardinality" + 1]::"pg_catalog"."text", "__STORED_NUKITHFCRK"."element_children", "__STORED_NUKITHFCRK"."package", "__STORED_NUKITHFCRK"."path", "__STORED_NUKITHFCRK"."start"
FROM "qti_queries"."__stored_nukithfcrk" AS "__STORED_NUKITHFCRK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."set_field_name" ("identifier", "package", "path", "set", "start") AS
SELECT "__STORED_PTDBNKGTDG"."identifier", "__STORED_PTDBNKGTDG"."package", "__STORED_PTDBNKGTDG"."path", "__STORED_PTDBNKGTDG"."set", "__STORED_PTDBNKGTDG"."start"
FROM "qti_queries"."__stored_ptdbnkgtdg" AS "__STORED_PTDBNKGTDG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."share_dominator" ("at", "package", "path", "share", "target_start") AS
SELECT "__STORED_R6B76HUVZJ"."at", "__STORED_R6B76HUVZJ"."package", "__STORED_R6B76HUVZJ"."path", "__STORED_R6B76HUVZJ"."share", "__STORED_R6B76HUVZJ"."target_start"
FROM "qti_queries"."__stored_r6b76huvzj" AS "__STORED_R6B76HUVZJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."share_fragment_value" ("id", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_FU4TFMJDWV"."id", "__STORED_FU4TFMJDWV"."package", "__STORED_FU4TFMJDWV"."path", "__STORED_FU4TFMJDWV"."start", "__STORED_FU4TFMJDWV"."value", "__STORED_FU4TFMJDWV"."value_digest"
FROM "qti_queries"."__stored_fu4tfmjdwv" AS "__STORED_FU4TFMJDWV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."share_source" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_OY35FFE34W"."package", "__STORED_OY35FFE34W"."path", "__STORED_OY35FFE34W"."start", "__STORED_OY35FFE34W"."value", "__STORED_OY35FFE34W"."value_digest"
FROM "qti_queries"."__stored_oy35ffe34w" AS "__STORED_OY35FFE34W";

CREATE VIEW "__qti_queries_lcbrjtpncg"."single_binding_most" ("attribute", "attribute_name", "most_value", "package", "path", "start") AS
SELECT "__STORED_DFHB6OXADS"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_DFHB6OXADS"."attribute" + 1]::"pg_catalog"."text", "__STORED_DFHB6OXADS"."most_value", "__STORED_DFHB6OXADS"."package", "__STORED_DFHB6OXADS"."path", "__STORED_DFHB6OXADS"."start"
FROM "qti_queries"."__stored_dfhb6oxads" AS "__STORED_DFHB6OXADS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."single_response_gap" ("gap", "gap_path", "package", "path", "start") AS
SELECT "__STORED_6NXT6DVJLA"."gap", "__STORED_6NXT6DVJLA"."gap_path", "__STORED_6NXT6DVJLA"."package", "__STORED_6NXT6DVJLA"."path", "__STORED_6NXT6DVJLA"."start"
FROM "qti_queries"."__stored_6nxt6dvjla" AS "__STORED_6NXT6DVJLA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."site" ("ancestry", "children", "external", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_JFKOMXRLCE"."ancestry", "__STORED_JFKOMXRLCE"."children", "__STORED_JFKOMXRLCE"."external", "__STORED_JFKOMXRLCE"."governor", ("qti"."__governor_names_5iyqoypcnh"())["__STORED_JFKOMXRLCE"."governor" + 1]::"pg_catalog"."text", "__STORED_JFKOMXRLCE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JFKOMXRLCE"."kind" + 1]::"pg_catalog"."text", "__STORED_JFKOMXRLCE"."nearest", "__STORED_JFKOMXRLCE"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JFKOMXRLCE"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_JFKOMXRLCE"."package", "__STORED_JFKOMXRLCE"."parent", "__STORED_JFKOMXRLCE"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JFKOMXRLCE"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_JFKOMXRLCE"."path", "__STORED_JFKOMXRLCE"."start"
FROM "qti_queries"."__stored_jfkomxrlce" AS "__STORED_JFKOMXRLCE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."site_path" ("entry", "kind", "kind_name", "package", "path", "start", "target") AS
SELECT "__STORED_4RYCVWF7AW"."entry", "__STORED_4RYCVWF7AW"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4RYCVWF7AW"."kind" + 1]::"pg_catalog"."text", "__STORED_4RYCVWF7AW"."package", "__STORED_4RYCVWF7AW"."path", "__STORED_4RYCVWF7AW"."start", "__STORED_4RYCVWF7AW"."target"
FROM "qti_queries"."__stored_4rycvwf7aw" AS "__STORED_4RYCVWF7AW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."slider_bounds" ("lower", "package", "path", "start", "upper") AS
SELECT "__STORED_KUVXWYTFDG"."lower", "__STORED_KUVXWYTFDG"."package", "__STORED_KUVXWYTFDG"."path", "__STORED_KUVXWYTFDG"."start", "__STORED_KUVXWYTFDG"."upper"
FROM "qti_queries"."__stored_kuvxwytfdg" AS "__STORED_KUVXWYTFDG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."sole_reading" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "start") AS
SELECT "__STORED_FFQ3QNL3VH"."assembly", "__STORED_FFQ3QNL3VH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_FFQ3QNL3VH"."attribute" + 1]::"pg_catalog"."text", "__STORED_FFQ3QNL3VH"."instance", "__STORED_FFQ3QNL3VH"."package", "__STORED_FFQ3QNL3VH"."path", "__STORED_FFQ3QNL3VH"."start"
FROM "qti_queries"."__stored_ffq3qnl3vh" AS "__STORED_FFQ3QNL3VH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."srcset_form" ("kind", "kind_name", "lexical", "name", "name_name", "package", "path", "start", "token_text", "trail") AS
SELECT "__STORED_WQ3MVSX6SP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_WQ3MVSX6SP"."kind" + 1]::"pg_catalog"."text", "__STORED_WQ3MVSX6SP"."lexical", "__STORED_WQ3MVSX6SP"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_WQ3MVSX6SP"."name" + 1]::"pg_catalog"."text", "__STORED_WQ3MVSX6SP"."package", "__STORED_WQ3MVSX6SP"."path", "__STORED_WQ3MVSX6SP"."start", "__STORED_WQ3MVSX6SP"."token_text", "__STORED_WQ3MVSX6SP"."trail"
FROM "qti_queries"."__stored_wq3mvsx6sp" AS "__STORED_WQ3MVSX6SP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."stimulus_ref" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_6E3FAXT5RT"."bytes", "__STORED_6E3FAXT5RT"."identifier", "__STORED_6E3FAXT5RT"."package", "__STORED_6E3FAXT5RT"."path", "__STORED_6E3FAXT5RT"."start"
FROM "qti_queries"."__stored_6e3faxt5rt" AS "__STORED_6E3FAXT5RT";

CREATE VIEW "__qti_queries_lcbrjtpncg"."structure_node" ("end", "identifier", "kind", "kind_name", "package", "parent", "path", "start") AS
SELECT "__STORED_6AYUM5EN7B"."end", "__STORED_6AYUM5EN7B"."identifier", "__STORED_6AYUM5EN7B"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6AYUM5EN7B"."kind" + 1]::"pg_catalog"."text", "__STORED_6AYUM5EN7B"."package", "__STORED_6AYUM5EN7B"."parent", "__STORED_6AYUM5EN7B"."path", "__STORED_6AYUM5EN7B"."start"
FROM "qti_queries"."__stored_6ayum5en7b" AS "__STORED_6AYUM5EN7B";

CREATE VIEW "__qti_queries_lcbrjtpncg"."table_header" ("id", "id_digest", "package", "path", "start", "table") AS
SELECT "__STORED_EOHJWIOEST"."id", "__STORED_EOHJWIOEST"."id_digest", "__STORED_EOHJWIOEST"."package", "__STORED_EOHJWIOEST"."path", "__STORED_EOHJWIOEST"."start", "__STORED_EOHJWIOEST"."table"
FROM "qti_queries"."__stored_eohjwioest" AS "__STORED_EOHJWIOEST";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_processing" ("package", "path", "value") AS
SELECT "__STORED_KRNJ423DHI"."package", "__STORED_KRNJ423DHI"."path", "__STORED_KRNJ423DHI"."value"
FROM "qti_queries"."__stored_krnj423dhi" AS "__STORED_KRNJ423DHI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_C7XQGH4PDD"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_C7XQGH4PDD"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_C7XQGH4PDD"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_C7XQGH4PDD"."attribute" + 1]::"pg_catalog"."text", "__STORED_C7XQGH4PDD"."bytes", "__STORED_C7XQGH4PDD"."identifier", "__STORED_C7XQGH4PDD"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_C7XQGH4PDD"."kind" + 1]::"pg_catalog"."text", "__STORED_C7XQGH4PDD"."package", "__STORED_C7XQGH4PDD"."path", "__STORED_C7XQGH4PDD"."start"
FROM "qti_queries"."__stored_c7xqgh4pdd" AS "__STORED_C7XQGH4PDD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_SPEFVE35GV"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_SPEFVE35GV"."attribute" + 1]::"pg_catalog"."text", "__STORED_SPEFVE35GV"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_SPEFVE35GV"."base_type" + 1]::"pg_catalog"."text", "__STORED_SPEFVE35GV"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_SPEFVE35GV"."kind" + 1]::"pg_catalog"."text", "__STORED_SPEFVE35GV"."package", "__STORED_SPEFVE35GV"."path", "__STORED_SPEFVE35GV"."start"
FROM "qti_queries"."__stored_spefve35gv" AS "__STORED_SPEFVE35GV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_EDMDH4SR2Y"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_EDMDH4SR2Y"."attribute" + 1]::"pg_catalog"."text", "__STORED_EDMDH4SR2Y"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_EDMDH4SR2Y"."cardinality" + 1]::"pg_catalog"."text", "__STORED_EDMDH4SR2Y"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_EDMDH4SR2Y"."kind" + 1]::"pg_catalog"."text", "__STORED_EDMDH4SR2Y"."package", "__STORED_EDMDH4SR2Y"."path", "__STORED_EDMDH4SR2Y"."start"
FROM "qti_queries"."__stored_edmdh4sr2y" AS "__STORED_EDMDH4SR2Y";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_identifier_bytes" ("bytes", "package", "path", "start") AS
SELECT "__STORED_6YSYE4LOCY"."bytes", "__STORED_6YSYE4LOCY"."package", "__STORED_6YSYE4LOCY"."path", "__STORED_6YSYE4LOCY"."start"
FROM "qti_queries"."__stored_6ysye4locy" AS "__STORED_6YSYE4LOCY";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_member" ("document", "item", "item_package", "package", "part", "path", "section", "start", "test") AS
SELECT "__STORED_CYSZDVZXAG"."document", "__STORED_CYSZDVZXAG"."item", "__STORED_CYSZDVZXAG"."item_package", "__STORED_CYSZDVZXAG"."package", "__STORED_CYSZDVZXAG"."part", "__STORED_CYSZDVZXAG"."path", "__STORED_CYSZDVZXAG"."section", "__STORED_CYSZDVZXAG"."start", "__STORED_CYSZDVZXAG"."test"
FROM "qti_queries"."__stored_cyszdvzxag" AS "__STORED_CYSZDVZXAG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_part" ("navigation", "navigation_name", "package", "part", "path", "start", "submission", "submission_name", "test") AS
SELECT "__STORED_5WKZH75BIA"."navigation", ("qti"."__navigation_mode_names_uhf5rddglr"())["__STORED_5WKZH75BIA"."navigation" + 1]::"pg_catalog"."text", "__STORED_5WKZH75BIA"."package", "__STORED_5WKZH75BIA"."part", "__STORED_5WKZH75BIA"."path", "__STORED_5WKZH75BIA"."start", "__STORED_5WKZH75BIA"."submission", ("qti"."__submission_mode_names_ihmg3iyv22"())["__STORED_5WKZH75BIA"."submission" + 1]::"pg_catalog"."text", "__STORED_5WKZH75BIA"."test"
FROM "qti_queries"."__stored_5wkzh75bia" AS "__STORED_5WKZH75BIA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_root" ("package", "path", "start", "test") AS
SELECT "__STORED_DER4FGFZIL"."package", "__STORED_DER4FGFZIL"."path", "__STORED_DER4FGFZIL"."start", "__STORED_DER4FGFZIL"."test"
FROM "qti_queries"."__stored_der4fgfzil" AS "__STORED_DER4FGFZIL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."text_reference_string_value" ("lead", "package", "params", "path", "start", "string_value", "target", "trail") AS
SELECT "__STORED_TOYO5LVUJS"."lead", "__STORED_TOYO5LVUJS"."package", "__STORED_TOYO5LVUJS"."params", "__STORED_TOYO5LVUJS"."path", "__STORED_TOYO5LVUJS"."start", "__STORED_TOYO5LVUJS"."string_value", "__STORED_TOYO5LVUJS"."target", "__STORED_TOYO5LVUJS"."trail"
FROM "qti_queries"."__stored_toyo5lvujs" AS "__STORED_TOYO5LVUJS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."tolerance_token" ("at", "package", "path", "start", "token") AS
SELECT "__STORED_NJO7RBQYXF"."at", "__STORED_NJO7RBQYXF"."package", "__STORED_NJO7RBQYXF"."path", "__STORED_NJO7RBQYXF"."start", "__STORED_NJO7RBQYXF"."token"
FROM "qti_queries"."__stored_njo7rbqyxf" AS "__STORED_NJO7RBQYXF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."trimmed_mark" ("fragment", "package", "path", "start", "value_digest") AS
SELECT "__STORED_PBASTQ3HV3"."fragment", "__STORED_PBASTQ3HV3"."package", "__STORED_PBASTQ3HV3"."path", "__STORED_PBASTQ3HV3"."start", "__STORED_PBASTQ3HV3"."value_digest"
FROM "qti_queries"."__stored_pbastq3hv3" AS "__STORED_PBASTQ3HV3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."typed_href" ("package", "path", "scope", "scope_name", "start", "type", "type_name") AS
SELECT "__STORED_ZXFBOROD7P"."package", "__STORED_ZXFBOROD7P"."path", "__STORED_ZXFBOROD7P"."scope", ("qti"."__href_scope_names_lkmetp3zpn"())["__STORED_ZXFBOROD7P"."scope" + 1]::"pg_catalog"."text", "__STORED_ZXFBOROD7P"."start", "__STORED_ZXFBOROD7P"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_ZXFBOROD7P"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_zxfborod7p" AS "__STORED_ZXFBOROD7P";

CREATE VIEW "__qti_queries_lcbrjtpncg"."typed_path" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_ANZQHWOOFK"."package", "__STORED_ANZQHWOOFK"."path", "__STORED_ANZQHWOOFK"."start", "__STORED_ANZQHWOOFK"."target", "__STORED_ANZQHWOOFK"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_ANZQHWOOFK"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_anzqhwoofk" AS "__STORED_ANZQHWOOFK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."typed_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_PMRF4HP5G2"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_PMRF4HP5G2"."base_type" + 1]::"pg_catalog"."text", "__STORED_PMRF4HP5G2"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_PMRF4HP5G2"."cardinality" + 1]::"pg_catalog"."text", "__STORED_PMRF4HP5G2"."package", "__STORED_PMRF4HP5G2"."path", "__STORED_PMRF4HP5G2"."start", "__STORED_PMRF4HP5G2"."text"
FROM "qti_queries"."__stored_pmrf4hp5g2" AS "__STORED_PMRF4HP5G2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unassembled_reference" ("package", "path", "token_digest") AS
SELECT "__STORED_LPIMIVRXCE"."package", "__STORED_LPIMIVRXCE"."path", "__STORED_LPIMIVRXCE"."token_digest"
FROM "qti_queries"."__stored_lpimivrxce" AS "__STORED_LPIMIVRXCE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unclaimed_name" ("identifier", "package", "path") AS
SELECT "__STORED_VYWR45UCYC"."identifier", "__STORED_VYWR45UCYC"."package", "__STORED_VYWR45UCYC"."path"
FROM "qti_queries"."__stored_vywr45ucyc" AS "__STORED_VYWR45UCYC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unknown_operand_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_UQDAO5IYXO"."assembly", "__STORED_UQDAO5IYXO"."instance", "__STORED_UQDAO5IYXO"."operator", "__STORED_UQDAO5IYXO"."package", "__STORED_UQDAO5IYXO"."path"
FROM "qti_queries"."__stored_uqdao5iyxo" AS "__STORED_UQDAO5IYXO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unknown_tail_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_R4LUSUPSJA"."assembly", "__STORED_R4LUSUPSJA"."instance", "__STORED_R4LUSUPSJA"."operator", "__STORED_R4LUSUPSJA"."package", "__STORED_R4LUSUPSJA"."path"
FROM "qti_queries"."__stored_r4lusupsja" AS "__STORED_R4LUSUPSJA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unplaced_include" ("cause", "cause_name", "package", "path", "start") AS
SELECT "__STORED_3SWHEHMDFA"."cause", ("qti"."__unplaced_cause_names_p5tit5zgq3"())["__STORED_3SWHEHMDFA"."cause" + 1]::"pg_catalog"."text", "__STORED_3SWHEHMDFA"."package", "__STORED_3SWHEHMDFA"."path", "__STORED_3SWHEHMDFA"."start"
FROM "qti_queries"."__stored_3swhehmdfa" AS "__STORED_3SWHEHMDFA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unread_type_href" ("package", "path", "start", "target") AS
SELECT "__STORED_IV6WEOKC4Y"."package", "__STORED_IV6WEOKC4Y"."path", "__STORED_IV6WEOKC4Y"."start", "__STORED_IV6WEOKC4Y"."target"
FROM "qti_queries"."__stored_iv6weokc4y" AS "__STORED_IV6WEOKC4Y";

CREATE VIEW "__qti_queries_lcbrjtpncg"."untargeted_item_ref" ("package", "path", "start", "target") AS
SELECT "__STORED_3DSNRWDV4U"."package", "__STORED_3DSNRWDV4U"."path", "__STORED_3DSNRWDV4U"."start", "__STORED_3DSNRWDV4U"."target"
FROM "qti_queries"."__stored_3dsnrwdv4u" AS "__STORED_3DSNRWDV4U";

CREATE VIEW "__qti_queries_lcbrjtpncg"."untyped_unweighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_4UAKA4QUOO"."assembly", "__STORED_4UAKA4QUOO"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_4UAKA4QUOO"."base_type" + 1]::"pg_catalog"."text", "__STORED_4UAKA4QUOO"."instance", "__STORED_4UAKA4QUOO"."package", "__STORED_4UAKA4QUOO"."path", "__STORED_4UAKA4QUOO"."start"
FROM "qti_queries"."__stored_4uaka4quoo" AS "__STORED_4UAKA4QUOO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."untyped_weighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_64FJOJTWZ6"."assembly", "__STORED_64FJOJTWZ6"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_64FJOJTWZ6"."base_type" + 1]::"pg_catalog"."text", "__STORED_64FJOJTWZ6"."instance", "__STORED_64FJOJTWZ6"."package", "__STORED_64FJOJTWZ6"."path", "__STORED_64FJOJTWZ6"."start"
FROM "qti_queries"."__stored_64fjojtwz6" AS "__STORED_64FJOJTWZ6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unweighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_OAWPGEDY67"."assembly", "__STORED_OAWPGEDY67"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_OAWPGEDY67"."base_type" + 1]::"pg_catalog"."text", "__STORED_OAWPGEDY67"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_OAWPGEDY67"."cardinality" + 1]::"pg_catalog"."text", "__STORED_OAWPGEDY67"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_OAWPGEDY67"."element_base" + 1]::"pg_catalog"."text", "__STORED_OAWPGEDY67"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_OAWPGEDY67"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_OAWPGEDY67"."instance", "__STORED_OAWPGEDY67"."package", "__STORED_OAWPGEDY67"."path", "__STORED_OAWPGEDY67"."start"
FROM "qti_queries"."__stored_oawpgedy67" AS "__STORED_OAWPGEDY67";

CREATE VIEW "__qti_queries_lcbrjtpncg"."usage_value_base_type" ("base_type", "base_type_name", "package", "path", "start", "text") AS
SELECT "__STORED_W342ZPWMBV"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_W342ZPWMBV"."base_type" + 1]::"pg_catalog"."text", "__STORED_W342ZPWMBV"."package", "__STORED_W342ZPWMBV"."path", "__STORED_W342ZPWMBV"."start", "__STORED_W342ZPWMBV"."text"
FROM "qti_queries"."__stored_w342zpwmbv" AS "__STORED_W342ZPWMBV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."variable_mapping" ("package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_V5YMSRI3VL"."package", "__STORED_V5YMSRI3VL"."path", "__STORED_V5YMSRI3VL"."ref", "__STORED_V5YMSRI3VL"."source", "__STORED_V5YMSRI3VL"."start", "__STORED_V5YMSRI3VL"."target"
FROM "qti_queries"."__stored_v5ymsri3vl" AS "__STORED_V5YMSRI3VL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weight_value" ("identifier", "package", "path", "ref", "start", "value") AS
SELECT "__STORED_NMRL5O442A"."identifier", "__STORED_NMRL5O442A"."package", "__STORED_NMRL5O442A"."path", "__STORED_NMRL5O442A"."ref", "__STORED_NMRL5O442A"."start", "__STORED_NMRL5O442A"."value"
FROM "qti_queries"."__stored_nmrl5o442a" AS "__STORED_NMRL5O442A";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weighted_base_type" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TF3ZWDJAQA"."package", "__STORED_TF3ZWDJAQA"."path", "__STORED_TF3ZWDJAQA"."start", "__STORED_TF3ZWDJAQA"."value", "__STORED_TF3ZWDJAQA"."value_digest"
FROM "qti_queries"."__stored_tf3zwdjaqa" AS "__STORED_TF3ZWDJAQA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_5KVMR7GLDN"."assembly", "__STORED_5KVMR7GLDN"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_5KVMR7GLDN"."base_type" + 1]::"pg_catalog"."text", "__STORED_5KVMR7GLDN"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_5KVMR7GLDN"."cardinality" + 1]::"pg_catalog"."text", "__STORED_5KVMR7GLDN"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_5KVMR7GLDN"."element_base" + 1]::"pg_catalog"."text", "__STORED_5KVMR7GLDN"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_5KVMR7GLDN"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_5KVMR7GLDN"."instance", "__STORED_5KVMR7GLDN"."package", "__STORED_5KVMR7GLDN"."path", "__STORED_5KVMR7GLDN"."start"
FROM "qti_queries"."__stored_5kvmr7gldn" AS "__STORED_5KVMR7GLDN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weighted_variable" ("package", "path", "start") AS
SELECT "__STORED_QUWSDUHXZA"."package", "__STORED_QUWSDUHXZA"."path", "__STORED_QUWSDUHXZA"."start"
FROM "qti_queries"."__stored_quwsduhxza" AS "__STORED_QUWSDUHXZA";

CREATE VIEW "__qti_views_ilzlefydro"."catalog_id" ("id", "id_digest", "package", "path", "start") AS
SELECT "__STORED_GGIY4UVSJE"."id", "__STORED_GGIY4UVSJE"."id_digest", "__STORED_GGIY4UVSJE"."package", "__STORED_GGIY4UVSJE"."path", "__STORED_GGIY4UVSJE"."start"
FROM "qti_views"."__stored_ggiy4uvsje" AS "__STORED_GGIY4UVSJE";

CREATE VIEW "__qti_views_ilzlefydro"."cell_table" ("package", "path", "start", "table") AS
SELECT "__STORED_NT5DLJC4MU"."package", "__STORED_NT5DLJC4MU"."path", "__STORED_NT5DLJC4MU"."start", "__STORED_NT5DLJC4MU"."table"
FROM "qti_views"."__stored_nt5dljc4mu" AS "__STORED_NT5DLJC4MU";

CREATE VIEW "__qti_views_ilzlefydro"."declaration_base_type" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_BPSCTZSIEU"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_BPSCTZSIEU"."code" + 1]::"pg_catalog"."text", "__STORED_BPSCTZSIEU"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_BPSCTZSIEU"."kind" + 1]::"pg_catalog"."text", "__STORED_BPSCTZSIEU"."package", "__STORED_BPSCTZSIEU"."path", "__STORED_BPSCTZSIEU"."start", "__STORED_BPSCTZSIEU"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_BPSCTZSIEU"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_bpsctzsieu" AS "__STORED_BPSCTZSIEU";

CREATE VIEW "__qti_views_ilzlefydro"."declaration_cardinality" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_P5XNAIT2OU"."code", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_P5XNAIT2OU"."code" + 1]::"pg_catalog"."text", "__STORED_P5XNAIT2OU"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_P5XNAIT2OU"."kind" + 1]::"pg_catalog"."text", "__STORED_P5XNAIT2OU"."package", "__STORED_P5XNAIT2OU"."path", "__STORED_P5XNAIT2OU"."start"
FROM "qti_views"."__stored_p5xnait2ou" AS "__STORED_P5XNAIT2OU";

CREATE VIEW "__qti_views_ilzlefydro"."declaration_name" ("cardinality", "cardinality_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_GRCP6XENWS"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_GRCP6XENWS"."cardinality" + 1]::"pg_catalog"."text", "__STORED_GRCP6XENWS"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_GRCP6XENWS"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_GRCP6XENWS"."identifier", "__STORED_GRCP6XENWS"."package", "__STORED_GRCP6XENWS"."path", "__STORED_GRCP6XENWS"."start"
FROM "qti_views"."__stored_grcp6xenws" AS "__STORED_GRCP6XENWS";

CREATE VIEW "__qti_views_ilzlefydro"."header_token" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_MM4ZU7APKV"."at", "__STORED_MM4ZU7APKV"."package", "__STORED_MM4ZU7APKV"."path", "__STORED_MM4ZU7APKV"."start", "__STORED_MM4ZU7APKV"."token", "__STORED_MM4ZU7APKV"."token_digest"
FROM "qti_views"."__stored_mm4zu7apkv" AS "__STORED_MM4ZU7APKV";

CREATE VIEW "__qti_views_ilzlefydro"."id_value" ("admitted", "id_digest", "owner", "package", "path", "start") AS
SELECT "__STORED_Z3CWRKEIQ3"."admitted", "__STORED_Z3CWRKEIQ3"."id_digest", "__STORED_Z3CWRKEIQ3"."owner", "__STORED_Z3CWRKEIQ3"."package", "__STORED_Z3CWRKEIQ3"."path", "__STORED_Z3CWRKEIQ3"."start"
FROM "qti_views"."__stored_z3cwrkeiq3" AS "__STORED_Z3CWRKEIQ3";

CREATE VIEW "__qti_views_ilzlefydro"."idref" ("at", "name", "name_name", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_DI6Q4IDODT"."at", "__STORED_DI6Q4IDODT"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_DI6Q4IDODT"."name" + 1]::"pg_catalog"."text", "__STORED_DI6Q4IDODT"."package", "__STORED_DI6Q4IDODT"."path", "__STORED_DI6Q4IDODT"."start", "__STORED_DI6Q4IDODT"."token", "__STORED_DI6Q4IDODT"."token_digest"
FROM "qti_views"."__stored_di6q4idodt" AS "__STORED_DI6Q4IDODT";

CREATE VIEW "__qti_views_ilzlefydro"."lang_value" ("package", "path", "scope", "start", "value") AS
SELECT "__STORED_7BMTLEJQBC"."package", "__STORED_7BMTLEJQBC"."path", "__STORED_7BMTLEJQBC"."scope", "__STORED_7BMTLEJQBC"."start", "__STORED_7BMTLEJQBC"."value"
FROM "qti_views"."__stored_7bmtlejqbc" AS "__STORED_7BMTLEJQBC";

CREATE VIEW "__qti_views_ilzlefydro"."located_template" ("package", "path", "template") AS
SELECT "__STORED_E4TCEOAO7I"."package", "__STORED_E4TCEOAO7I"."path", "__STORED_E4TCEOAO7I"."template"
FROM "qti_views"."__stored_e4tceoao7i" AS "__STORED_E4TCEOAO7I";

CREATE VIEW "__qti_views_ilzlefydro"."lookup_value" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_7GLEGAVZMX"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7GLEGAVZMX"."name" + 1]::"pg_catalog"."text", "__STORED_7GLEGAVZMX"."package", "__STORED_7GLEGAVZMX"."path", "__STORED_7GLEGAVZMX"."start", "__STORED_7GLEGAVZMX"."value"
FROM "qti_views"."__stored_7glegavzmx" AS "__STORED_7GLEGAVZMX";

CREATE VIEW "__qti_views_ilzlefydro"."map_key" ("key", "package", "path", "start") AS
SELECT "__STORED_2QYRUV2J4D"."key", "__STORED_2QYRUV2J4D"."package", "__STORED_2QYRUV2J4D"."path", "__STORED_2QYRUV2J4D"."start"
FROM "qti_views"."__stored_2qyruv2j4d" AS "__STORED_2QYRUV2J4D";

CREATE VIEW "__qti_views_ilzlefydro"."mastery_value" ("package", "path", "start", "value") AS
SELECT "__STORED_ARXVQKVAP4"."package", "__STORED_ARXVQKVAP4"."path", "__STORED_ARXVQKVAP4"."start", "__STORED_ARXVQKVAP4"."value"
FROM "qti_views"."__stored_arxvqkvap4" AS "__STORED_ARXVQKVAP4";

CREATE VIEW "__qti_views_ilzlefydro"."normal_maximum" ("package", "path", "start", "value") AS
SELECT "__STORED_ILNM3WQCFE"."package", "__STORED_ILNM3WQCFE"."path", "__STORED_ILNM3WQCFE"."start", "__STORED_ILNM3WQCFE"."value"
FROM "qti_views"."__stored_ilnm3wqcfe" AS "__STORED_ILNM3WQCFE";

CREATE VIEW "__qti_views_ilzlefydro"."normal_minimum" ("package", "path", "start", "value") AS
SELECT "__STORED_DJZJR7QKUI"."package", "__STORED_DJZJR7QKUI"."path", "__STORED_DJZJR7QKUI"."start", "__STORED_DJZJR7QKUI"."value"
FROM "qti_views"."__stored_djzjr7qkui" AS "__STORED_DJZJR7QKUI";

CREATE VIEW "__qti_views_ilzlefydro"."placed_variable_ref_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "resolution", "resolution_name", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_3L37UNMM3A"."assembly", "__STORED_3L37UNMM3A"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_3L37UNMM3A"."attribute" + 1]::"pg_catalog"."text", "__STORED_3L37UNMM3A"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_3L37UNMM3A"."base_type" + 1]::"pg_catalog"."text", "__STORED_3L37UNMM3A"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_3L37UNMM3A"."cardinality" + 1]::"pg_catalog"."text", "__STORED_3L37UNMM3A"."identifier", "__STORED_3L37UNMM3A"."instance", "__STORED_3L37UNMM3A"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3L37UNMM3A"."kind" + 1]::"pg_catalog"."text", "__STORED_3L37UNMM3A"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_3L37UNMM3A"."language" + 1]::"pg_catalog"."text", "__STORED_3L37UNMM3A"."package", "__STORED_3L37UNMM3A"."path", "__STORED_3L37UNMM3A"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_3L37UNMM3A"."resolution" + 1]::"pg_catalog"."text", "__STORED_3L37UNMM3A"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3L37UNMM3A"."root_kind" + 1]::"pg_catalog"."text", "__STORED_3L37UNMM3A"."start"
FROM "qti_views"."__stored_3l37unmm3a" AS "__STORED_3L37UNMM3A";

CREATE VIEW "__qti_views_ilzlefydro"."record_node" ("kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start", "string_value") AS
SELECT "__STORED_32PCPDJELH"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_32PCPDJELH"."kind" + 1]::"pg_catalog"."text", "__STORED_32PCPDJELH"."package", "__STORED_32PCPDJELH"."parent", "__STORED_32PCPDJELH"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_32PCPDJELH"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_32PCPDJELH"."path", "__STORED_32PCPDJELH"."start", "__STORED_32PCPDJELH"."string_value"
FROM "qti_views"."__stored_32pcpdjelh" AS "__STORED_32PCPDJELH";

CREATE VIEW "__qti_views_ilzlefydro"."ssml_value" ("fragment", "kind", "kind_name", "package", "path", "start", "value_digest") AS
SELECT "__STORED_HSJGWV2MGH"."fragment", "__STORED_HSJGWV2MGH"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_HSJGWV2MGH"."kind" + 1]::"pg_catalog"."text", "__STORED_HSJGWV2MGH"."package", "__STORED_HSJGWV2MGH"."path", "__STORED_HSJGWV2MGH"."start", "__STORED_HSJGWV2MGH"."value_digest"
FROM "qti_views"."__stored_hsjgwv2mgh" AS "__STORED_HSJGWV2MGH";

CREATE VIEW "__qti_views_ilzlefydro"."text_idref" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_7IXZPFMXKJ"."at", "__STORED_7IXZPFMXKJ"."package", "__STORED_7IXZPFMXKJ"."path", "__STORED_7IXZPFMXKJ"."start", "__STORED_7IXZPFMXKJ"."token", "__STORED_7IXZPFMXKJ"."token_digest"
FROM "qti_views"."__stored_7ixzpfmxkj" AS "__STORED_7IXZPFMXKJ";

CREATE VIEW "__qti_views_ilzlefydro"."typed_declaration_name" ("base_type", "base_type_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_RGLPPOOAGS"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_RGLPPOOAGS"."base_type" + 1]::"pg_catalog"."text", "__STORED_RGLPPOOAGS"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_RGLPPOOAGS"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_RGLPPOOAGS"."identifier", "__STORED_RGLPPOOAGS"."package", "__STORED_RGLPPOOAGS"."path", "__STORED_RGLPPOOAGS"."start", "__STORED_RGLPPOOAGS"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_RGLPPOOAGS"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_rglppooags" AS "__STORED_RGLPPOOAGS";

CREATE VIEW "__qti_views_ilzlefydro"."variable_ref_node" ("after", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "language", "language_name", "lexical", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_C4G4TBD62O"."after", "__STORED_C4G4TBD62O"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_C4G4TBD62O"."attribute" + 1]::"pg_catalog"."text", "__STORED_C4G4TBD62O"."before", "__STORED_C4G4TBD62O"."identifier", "__STORED_C4G4TBD62O"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_C4G4TBD62O"."kind" + 1]::"pg_catalog"."text", "__STORED_C4G4TBD62O"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_C4G4TBD62O"."language" + 1]::"pg_catalog"."text", "__STORED_C4G4TBD62O"."lexical", "__STORED_C4G4TBD62O"."package", "__STORED_C4G4TBD62O"."path", "__STORED_C4G4TBD62O"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_C4G4TBD62O"."root_kind" + 1]::"pg_catalog"."text", "__STORED_C4G4TBD62O"."start"
FROM "qti_views"."__stored_c4g4tbd62o" AS "__STORED_C4G4TBD62O";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_v5nalwpm5d" ("assembly", "instance", "package", "path") AS
SELECT "__STORED_O24N5KRF6X"."assembly", "__STORED_O24N5KRF6X"."instance", "__STORED_O24N5KRF6X"."package", "__STORED_O24N5KRF6X"."path"
FROM "qti_views"."__stored_o24n5krf6x" AS "__STORED_O24N5KRF6X";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_4ty3zztp4v" ("document", "package", "path", "record") AS
SELECT "__STORED_GSNJRAQD5A"."document", "__STORED_GSNJRAQD5A"."package", "__STORED_GSNJRAQD5A"."path", "__STORED_GSNJRAQD5A"."record"
FROM "qti_views"."__stored_gsnjraqd5a" AS "__STORED_GSNJRAQD5A";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_dwuzv2t2s4" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_HKQ4RQ65MY"."assembly", "__STORED_HKQ4RQ65MY"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HKQ4RQ65MY"."attribute" + 1]::"pg_catalog"."text", "__STORED_HKQ4RQ65MY"."package", "__STORED_HKQ4RQ65MY"."path", "__STORED_HKQ4RQ65MY"."start"
FROM "qti_views"."__stored_hkq4rq65my" AS "__STORED_HKQ4RQ65MY";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_arpuyjgexo" ("document", "entry", "package", "path", "record", "text") AS
SELECT "__STORED_LI42R3GM6R"."document", "__STORED_LI42R3GM6R"."entry", "__STORED_LI42R3GM6R"."package", "__STORED_LI42R3GM6R"."path", "__STORED_LI42R3GM6R"."record", "__STORED_LI42R3GM6R"."text"
FROM "qti_views"."__stored_li42r3gm6r" AS "__STORED_LI42R3GM6R";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_nc7hag6mm4" ("document", "general", "package", "path", "record") AS
SELECT "__STORED_S2WQMMFCJO"."document", "__STORED_S2WQMMFCJO"."general", "__STORED_S2WQMMFCJO"."package", "__STORED_S2WQMMFCJO"."path", "__STORED_S2WQMMFCJO"."record"
FROM "qti_views"."__stored_s2wqmmfcjo" AS "__STORED_S2WQMMFCJO";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_upl7stcccm" ("document", "package", "path", "record", "root", "string") AS
SELECT "__STORED_MR34SV2LYY"."document", "__STORED_MR34SV2LYY"."package", "__STORED_MR34SV2LYY"."path", "__STORED_MR34SV2LYY"."record", "__STORED_MR34SV2LYY"."root", "__STORED_MR34SV2LYY"."string"
FROM "qti_views"."__stored_mr34sv2lyy" AS "__STORED_MR34SV2LYY";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_x5dymf4xlw" ("package", "path", "start", "token_digest") AS
SELECT "__STORED_4QMB762JWQ"."package", "__STORED_4QMB762JWQ"."path", "__STORED_4QMB762JWQ"."start", "__STORED_4QMB762JWQ"."token_digest"
FROM "qti_views"."__stored_4qmb762jwq" AS "__STORED_4QMB762JWQ";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_tzslpwnj2k" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_ZFWBO4BPRX"."assembly", "__STORED_ZFWBO4BPRX"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ZFWBO4BPRX"."attribute" + 1]::"pg_catalog"."text", "__STORED_ZFWBO4BPRX"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ZFWBO4BPRX"."base_type" + 1]::"pg_catalog"."text", "__STORED_ZFWBO4BPRX"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_ZFWBO4BPRX"."cardinality" + 1]::"pg_catalog"."text", "__STORED_ZFWBO4BPRX"."instance", "__STORED_ZFWBO4BPRX"."package", "__STORED_ZFWBO4BPRX"."path", "__STORED_ZFWBO4BPRX"."scope", "__STORED_ZFWBO4BPRX"."scope_instance", "__STORED_ZFWBO4BPRX"."scope_path", "__STORED_ZFWBO4BPRX"."start", "__STORED_ZFWBO4BPRX"."variable"
FROM "qti_views"."__stored_zfwbo4bprx" AS "__STORED_ZFWBO4BPRX";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_niuxmex2kr" ("choices", "package", "path", "start") AS
SELECT "__STORED_R5EV72362W"."choices", "__STORED_R5EV72362W"."package", "__STORED_R5EV72362W"."path", "__STORED_R5EV72362W"."start"
FROM "qti_views"."__stored_r5ev72362w" AS "__STORED_R5EV72362W";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_m3xkmvizwe" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_74VFHZCT4S"."assembly", "__STORED_74VFHZCT4S"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_74VFHZCT4S"."attribute" + 1]::"pg_catalog"."text", "__STORED_74VFHZCT4S"."package", "__STORED_74VFHZCT4S"."path", "__STORED_74VFHZCT4S"."scope", "__STORED_74VFHZCT4S"."scope_instance", "__STORED_74VFHZCT4S"."scope_path", "__STORED_74VFHZCT4S"."start", "__STORED_74VFHZCT4S"."variable"
FROM "qti_views"."__stored_74vfhzct4s" AS "__STORED_74VFHZCT4S";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_y2ntmbbdzx" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "start", "variable") AS
SELECT "__STORED_TT76D5ICPT"."assembly", "__STORED_TT76D5ICPT"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TT76D5ICPT"."attribute" + 1]::"pg_catalog"."text", "__STORED_TT76D5ICPT"."package", "__STORED_TT76D5ICPT"."path", "__STORED_TT76D5ICPT"."scope", "__STORED_TT76D5ICPT"."scope_instance", "__STORED_TT76D5ICPT"."start", "__STORED_TT76D5ICPT"."variable"
FROM "qti_views"."__stored_tt76d5icpt" AS "__STORED_TT76D5ICPT";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_xywtpuprtw" ("assembly", "declaration_kind", "declaration_kind_name", "instance", "package", "scope_name", "start", "variable") AS
SELECT "__STORED_NYEHS72Y7A"."assembly", "__STORED_NYEHS72Y7A"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_NYEHS72Y7A"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_NYEHS72Y7A"."instance", "__STORED_NYEHS72Y7A"."package", "__STORED_NYEHS72Y7A"."scope_name", "__STORED_NYEHS72Y7A"."start", "__STORED_NYEHS72Y7A"."variable"
FROM "qti_views"."__stored_nyehs72y7a" AS "__STORED_NYEHS72Y7A";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_avwdg7gkt6" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "decl_path", "decl_start", "instance", "package", "start") AS
SELECT "__STORED_Z6I57BSRL5"."assembly", "__STORED_Z6I57BSRL5"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Z6I57BSRL5"."attribute" + 1]::"pg_catalog"."text", "__STORED_Z6I57BSRL5"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_Z6I57BSRL5"."base_type" + 1]::"pg_catalog"."text", "__STORED_Z6I57BSRL5"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_Z6I57BSRL5"."cardinality" + 1]::"pg_catalog"."text", "__STORED_Z6I57BSRL5"."decl_path", "__STORED_Z6I57BSRL5"."decl_start", "__STORED_Z6I57BSRL5"."instance", "__STORED_Z6I57BSRL5"."package", "__STORED_Z6I57BSRL5"."start"
FROM "qti_views"."__stored_z6i57bsrl5" AS "__STORED_Z6I57BSRL5";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_manxpmmuhf" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_WUKC4E5CON"."assembly", "__STORED_WUKC4E5CON"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_WUKC4E5CON"."attribute" + 1]::"pg_catalog"."text", "__STORED_WUKC4E5CON"."package", "__STORED_WUKC4E5CON"."path", "__STORED_WUKC4E5CON"."start"
FROM "qti_views"."__stored_wukc4e5con" AS "__STORED_WUKC4E5CON";

CREATE VIEW "__timeback_zw7r6qzfuf"."current_change" ("at", "created", "identifier", "kind", "kind_name", "metadata_seq", "owner_seq", "revision", "seq", "standing", "standing_name") AS
SELECT "__STORED_RDFWMFDIQF"."at", "__STORED_RDFWMFDIQF"."created", "__STORED_RDFWMFDIQF"."identifier", "__STORED_RDFWMFDIQF"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["__STORED_RDFWMFDIQF"."kind" + 1]::"pg_catalog"."text", "__STORED_RDFWMFDIQF"."metadata_seq", "__STORED_RDFWMFDIQF"."owner_seq", "__STORED_RDFWMFDIQF"."revision", "__STORED_RDFWMFDIQF"."seq", "__STORED_RDFWMFDIQF"."standing", ("qti"."__standing_names_dagtrpd4d3"())["__STORED_RDFWMFDIQF"."standing" + 1]::"pg_catalog"."text"
FROM "timeback"."__stored_rdfwmfdiqf" AS "__STORED_RDFWMFDIQF";

CREATE VIEW "__timeback_zw7r6qzfuf"."current_version" ("identifier", "kind", "kind_name", "number") AS
SELECT "__STORED_BOTTOU3HOL"."identifier", "__STORED_BOTTOU3HOL"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["__STORED_BOTTOU3HOL"."kind" + 1]::"pg_catalog"."text", "__STORED_BOTTOU3HOL"."number"
FROM "timeback"."__stored_bottou3hol" AS "__STORED_BOTTOU3HOL";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."body_slot" ("identifier", "kind", "kind_name", "after", "digest", "encoding", "encoding_name", "from", "path", "place", "slots", "to", "units", "number", "package", "prior") AS
SELECT "BODY_SLOT"."identifier", "BODY_SLOT"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["BODY_SLOT"."kind" + 1]::"pg_catalog"."text", "BODY_SLOT"."after", "BODY_SLOT"."digest", "BODY_SLOT"."encoding", ("qti"."__slot_encoding_names_5x6shvuoao"())["BODY_SLOT"."encoding" + 1]::"pg_catalog"."text", "BODY_SLOT"."from", "BODY_SLOT"."path", "BODY_SLOT"."place", "BODY_SLOT"."slots", "BODY_SLOT"."to", "BODY_SLOT"."units", "BODY_SLOT"."number", "BODY_SLOT"."package", "BODY_SLOT"."prior"
FROM "timeback_stored"."body_slot" AS "BODY_SLOT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."choice_rename" ("identifier", "kind", "kind_name", "fresh", "number", "old", "response") AS
SELECT "CHOICE_RENAME"."identifier", "CHOICE_RENAME"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["CHOICE_RENAME"."kind" + 1]::"pg_catalog"."text", "CHOICE_RENAME"."fresh", "CHOICE_RENAME"."number", "CHOICE_RENAME"."old", "CHOICE_RENAME"."response"
FROM "timeback_stored"."choice_rename" AS "CHOICE_RENAME";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."content_slot" ("after", "digest", "encoding", "encoding_name", "from", "path", "place", "slots", "to", "units", "form", "form_name", "package", "prior") AS
SELECT "CONTENT_SLOT"."after", "CONTENT_SLOT"."digest", "CONTENT_SLOT"."encoding", ("qti"."__slot_encoding_names_5x6shvuoao"())["CONTENT_SLOT"."encoding" + 1]::"pg_catalog"."text", "CONTENT_SLOT"."from", "CONTENT_SLOT"."path", "CONTENT_SLOT"."place", "CONTENT_SLOT"."slots", "CONTENT_SLOT"."to", "CONTENT_SLOT"."units", "CONTENT_SLOT"."form", ("qti"."__content_form_names_ailwfgmnkb"())["CONTENT_SLOT"."form" + 1]::"pg_catalog"."text", "CONTENT_SLOT"."package", "CONTENT_SLOT"."prior"
FROM "timeback_stored"."content_slot" AS "CONTENT_SLOT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_change" ("identifier", "kind", "kind_name", "at", "created", "metadata_seq", "owner_seq", "revision", "seq", "standing", "standing_name", "prior") AS
SELECT "DOCUMENT_CHANGE"."identifier", "DOCUMENT_CHANGE"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["DOCUMENT_CHANGE"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_CHANGE"."at", "DOCUMENT_CHANGE"."created", "DOCUMENT_CHANGE"."metadata_seq", "DOCUMENT_CHANGE"."owner_seq", "DOCUMENT_CHANGE"."revision", "DOCUMENT_CHANGE"."seq", "DOCUMENT_CHANGE"."standing", ("qti"."__standing_names_dagtrpd4d3"())["DOCUMENT_CHANGE"."standing" + 1]::"pg_catalog"."text", "DOCUMENT_CHANGE"."prior"
FROM "timeback_stored"."document_change" AS "DOCUMENT_CHANGE";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_key" ("identifier", "kind", "kind_name", "floor", "name") AS
SELECT "DOCUMENT_KEY"."identifier", "DOCUMENT_KEY"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["DOCUMENT_KEY"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_KEY"."floor", "DOCUMENT_KEY"."name"
FROM "timeback_stored"."document_key" AS "DOCUMENT_KEY";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_metadata" ("identifier", "kind", "kind_name", "seq") AS
SELECT "DOCUMENT_METADATA"."identifier", "DOCUMENT_METADATA"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["DOCUMENT_METADATA"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_METADATA"."seq"
FROM "timeback_stored"."document_metadata" AS "DOCUMENT_METADATA";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_owner" ("identifier", "kind", "kind_name", "owner", "seq") AS
SELECT "DOCUMENT_OWNER"."identifier", "DOCUMENT_OWNER"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["DOCUMENT_OWNER"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_OWNER"."owner", "DOCUMENT_OWNER"."seq"
FROM "timeback_stored"."document_owner" AS "DOCUMENT_OWNER";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."document_version" ("identifier", "kind", "kind_name", "content", "content_name", "number", "prior") AS
SELECT "DOCUMENT_VERSION"."identifier", "DOCUMENT_VERSION"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["DOCUMENT_VERSION"."kind" + 1]::"pg_catalog"."text", "DOCUMENT_VERSION"."content", ("qti"."__version_content_names_fa7d4ant3t"())["DOCUMENT_VERSION"."content" + 1]::"pg_catalog"."text", "DOCUMENT_VERSION"."number", "DOCUMENT_VERSION"."prior"
FROM "timeback_stored"."document_version" AS "DOCUMENT_VERSION";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."reference_target" ("identifier", "kind", "kind_name", "name", "name_name", "package", "path", "start") AS
SELECT "REFERENCE_TARGET"."identifier", "REFERENCE_TARGET"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["REFERENCE_TARGET"."kind" + 1]::"pg_catalog"."text", "REFERENCE_TARGET"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["REFERENCE_TARGET"."name" + 1]::"pg_catalog"."text", "REFERENCE_TARGET"."package", "REFERENCE_TARGET"."path", "REFERENCE_TARGET"."start"
FROM "timeback_stored"."reference_target" AS "REFERENCE_TARGET";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."stored_content" ("content", "content_slots", "package", "path", "xml", "xml_slots", "content_units", "digest", "xml_units") AS
SELECT "STORED_CONTENT"."content", "STORED_CONTENT"."content_slots", "STORED_CONTENT"."package", "STORED_CONTENT"."path", "STORED_CONTENT"."xml", "STORED_CONTENT"."xml_slots", "STORED_CONTENT"."content_units", "STORED_CONTENT"."digest", "STORED_CONTENT"."xml_units"
FROM "timeback_stored"."stored_content" AS "STORED_CONTENT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_body" ("identifier", "kind", "kind_name", "body", "body_slots", "number", "body_units") AS
SELECT "VERSION_BODY"."identifier", "VERSION_BODY"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["VERSION_BODY"."kind" + 1]::"pg_catalog"."text", "VERSION_BODY"."body", "VERSION_BODY"."body_slots", "VERSION_BODY"."number", "VERSION_BODY"."body_units"
FROM "timeback_stored"."version_body" AS "VERSION_BODY";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_document" ("identifier", "kind", "kind_name", "number", "package", "path", "root", "root_name") AS
SELECT "VERSION_DOCUMENT"."identifier", "VERSION_DOCUMENT"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["VERSION_DOCUMENT"."kind" + 1]::"pg_catalog"."text", "VERSION_DOCUMENT"."number", "VERSION_DOCUMENT"."package", "VERSION_DOCUMENT"."path", "VERSION_DOCUMENT"."root", ("qti"."__node_kind_names_2kjjl7j2hz"())["VERSION_DOCUMENT"."root" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."version_document" AS "VERSION_DOCUMENT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_repair" ("identifier", "kind", "kind_name", "number", "repair") AS
SELECT "VERSION_REPAIR"."identifier", "VERSION_REPAIR"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["VERSION_REPAIR"."kind" + 1]::"pg_catalog"."text", "VERSION_REPAIR"."number", "VERSION_REPAIR"."repair"
FROM "timeback_stored"."version_repair" AS "VERSION_REPAIR";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_source" ("identifier", "kind", "kind_name", "digest", "number") AS
SELECT "VERSION_SOURCE"."identifier", "VERSION_SOURCE"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["VERSION_SOURCE"."kind" + 1]::"pg_catalog"."text", "VERSION_SOURCE"."digest", "VERSION_SOURCE"."number"
FROM "timeback_stored"."version_source" AS "VERSION_SOURCE";

GRANT :"timeback__reader" TO :"timeback__timeback_reader_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"timeback__writer" TO :"timeback__timeback_writer_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "timeback_stored", "timeback", "__qti_queries_lcbrjtpncg", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__qti_views_ilzlefydro", "__timeback_zw7r6qzfuf" TO :"timeback__reader";

GRANT SELECT ON TABLE "__qti_queries_lcbrjtpncg"."action_count", "__qti_queries_lcbrjtpncg"."adaptive_pool_item", "__qti_queries_lcbrjtpncg"."adaptive_ref_target", "__qti_queries_lcbrjtpncg"."adaptive_refusal", "__qti_queries_lcbrjtpncg"."align_scope", "__qti_queries_lcbrjtpncg"."anchored_id", "__qti_queries_lcbrjtpncg"."anchored_name", "__qti_queries_lcbrjtpncg"."apply_argument", "__qti_queries_lcbrjtpncg"."apply_argument_pair", "__qti_queries_lcbrjtpncg"."area_mapping_base_type", "__qti_queries_lcbrjtpncg"."area_mapping_cardinality", "__qti_queries_lcbrjtpncg"."aria_bounds", "__qti_queries_lcbrjtpncg"."arity_floor", "__qti_queries_lcbrjtpncg"."assembled_catalog", "__qti_zik7jovgsm"."assembled_document", "__qti_queries_lcbrjtpncg"."assembled_id", "__qti_queries_lcbrjtpncg"."assembled_name", "__qti_zik7jovgsm"."attribute", "__qti_zik7jovgsm"."attribute_entity", "__qti_queries_lcbrjtpncg"."bank_member", "__qti_queries_lcbrjtpncg"."base_type_cardinality", "__qti_queries_lcbrjtpncg"."binary_math_operator", "__qti_queries_lcbrjtpncg"."binding_base_type_node", "__qti_queries_lcbrjtpncg"."binding_cardinality_node", "__qti_zik7jovgsm"."binding_name", "__timeback_stored_5mv5s6qngh"."body_slot", "__qti_queries_lcbrjtpncg"."bound_range", "__qti_queries_lcbrjtpncg"."bound_variable", "__qti_queries_lcbrjtpncg"."bounded_selection", "__qti_queries_lcbrjtpncg"."branch_resolution", "__qti_zik7jovgsm"."candidate_path", "__qti_views_ilzlefydro"."catalog_id", "__qti_views_ilzlefydro"."cell_table", "__qti_queries_lcbrjtpncg"."cell_token", "__qti_zik7jovgsm"."choice", "__qti_queries_lcbrjtpncg"."choice_interaction", "__qti_queries_lcbrjtpncg"."choice_node", "__qti_queries_lcbrjtpncg"."choice_or_hottext", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_queries_lcbrjtpncg"."choice_space_name", "__qti_queries_lcbrjtpncg"."cn_count", "__qti_zik7jovgsm"."comment", "__timeback_stored_5mv5s6qngh"."content_slot", "__qti_queries_lcbrjtpncg"."context_ref", "__qti_queries_lcbrjtpncg"."copied_id", "__qti_queries_lcbrjtpncg"."count_bound", "__qti_queries_lcbrjtpncg"."count_bound_node", "__timeback_zw7r6qzfuf"."current_change", "__timeback_zw7r6qzfuf"."current_version", "__qti_zik7jovgsm"."data_ssml", "__qti_zik7jovgsm"."data_ssml_member", "__qti_zik7jovgsm"."data_ssml_property", "__qti_views_ilzlefydro"."declaration_base_type", "__qti_views_ilzlefydro"."declaration_cardinality", "__qti_views_ilzlefydro"."declaration_name", "__qti_queries_lcbrjtpncg"."declaration_table", "__qti_queries_lcbrjtpncg"."declared_placement", "__qti_queries_lcbrjtpncg"."deliverable_test", "__qti_queries_lcbrjtpncg"."dependency", "__qti_queries_lcbrjtpncg"."dependency_resolved", "__qti_queries_lcbrjtpncg"."described_assembled_lang", "__qti_queries_lcbrjtpncg"."described_lang", "__qti_zik7jovgsm"."doctype", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__qti_zik7jovgsm"."document_id", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__timeback_stored_5mv5s6qngh"."document_version", "__qti_zik7jovgsm"."element_type", "__qti_zik7jovgsm"."encoding_decl", "__qti_zik7jovgsm"."entry", "__qti_queries_lcbrjtpncg"."entry_file_target", "__qti_queries_lcbrjtpncg"."expression", "__qti_queries_lcbrjtpncg"."expression_attribute", "__qti_queries_lcbrjtpncg"."expression_node", "__qti_queries_lcbrjtpncg"."expression_operand", "__qti_queries_lcbrjtpncg"."feedback_ref", "__qti_queries_lcbrjtpncg"."feedback_ref_base_type", "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality", "__qti_queries_lcbrjtpncg"."field_identifier_bytes", "__qti_queries_lcbrjtpncg"."field_value_text", "__qti_zik7jovgsm"."file", "__qti_zik7jovgsm"."file_outside", "__qti_zik7jovgsm"."file_path", "__qti_queries_lcbrjtpncg"."filtered_section", "__qti_queries_lcbrjtpncg"."first_leaf", "__qti_queries_lcbrjtpncg"."forbidden_resource_type", "__qti_queries_lcbrjtpncg"."forward_branch_rule", "__qti_zik7jovgsm"."fragment_context_name", "__qti_zik7jovgsm"."fragment_context_ref", "__qti_zik7jovgsm"."fragment_feedback_name", "__qti_zik7jovgsm"."fragment_feedback_ref", "__qti_zik7jovgsm"."fragment_printed_name", "__qti_zik7jovgsm"."fragment_printed_ref", "__qti_zik7jovgsm"."fragment_scope", "__qti_zik7jovgsm"."fragment_template_name", "__qti_zik7jovgsm"."fragment_template_ref", "__qti_queries_lcbrjtpncg"."head_document", "__qti_queries_lcbrjtpncg"."head_qualifier_pair", "__qti_views_ilzlefydro"."header_token", "__qti_queries_lcbrjtpncg"."held_type", "__qti_queries_lcbrjtpncg"."hotspot_node", "__qti_zik7jovgsm"."hottext", "__qti_queries_lcbrjtpncg"."hottext_node", "__qti_queries_lcbrjtpncg"."id_binding", "__qti_views_ilzlefydro"."id_value", "__qti_views_ilzlefydro"."idref", "__qti_queries_lcbrjtpncg"."idref_target", "__qti_zik7jovgsm"."inclusion", "__qti_zik7jovgsm"."instance", "__qti_queries_lcbrjtpncg"."instance_document", "__qti_queries_lcbrjtpncg"."integer_aggregate", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_attribute", "__qti_queries_lcbrjtpncg"."interaction_node", "__qti_queries_lcbrjtpncg"."interpolated_lookup", "__qti_queries_lcbrjtpncg"."item_mapping", "__qti_queries_lcbrjtpncg"."item_mode", "__qti_queries_lcbrjtpncg"."item_read", "__qti_queries_lcbrjtpncg"."item_ref_category", "__qti_zik7jovgsm"."item_ref_document", "__qti_zik7jovgsm"."item_ref_href", "__qti_queries_lcbrjtpncg"."item_ref_resource", "__qti_queries_lcbrjtpncg"."item_ref_section", "__qti_queries_lcbrjtpncg"."item_ref_table", "__qti_zik7jovgsm"."item_ref_target", "__qti_zik7jovgsm"."item_ref_trait", "__qti_queries_lcbrjtpncg"."item_ref_trait_item", "__qti_queries_lcbrjtpncg"."item_scoped_reading", "__qti_queries_lcbrjtpncg"."item_template_default", "__qti_queries_lcbrjtpncg"."item_trait", "__qti_queries_lcbrjtpncg"."judged_placed_idref", "__qti_queries_lcbrjtpncg"."known_operand_base", "__qti_queries_lcbrjtpncg"."known_operand_cardinality", "__qti_queries_lcbrjtpncg"."label_use", "__qti_views_ilzlefydro"."lang_value", "__qti_queries_lcbrjtpncg"."late_submission", "__qti_queries_lcbrjtpncg"."least_choice_bound", "__qti_queries_lcbrjtpncg"."least_one_apply", "__qti_queries_lcbrjtpncg"."least_two_apply", "__qti_queries_lcbrjtpncg"."link_reading", "__qti_queries_lcbrjtpncg"."listed_identifier", "__qti_queries_lcbrjtpncg"."listed_lang", "__qti_queries_lcbrjtpncg"."listed_title", "__qti_zik7jovgsm"."literal", "__qti_zik7jovgsm"."literal_typed", "__qti_views_ilzlefydro"."located_template", "__qti_queries_lcbrjtpncg"."lookup_table_cardinality", "__qti_views_ilzlefydro"."lookup_value", "__qti_queries_lcbrjtpncg"."lookup_value_type", "__qti_views_ilzlefydro"."map_key", "__qti_queries_lcbrjtpncg"."map_key_type", "__qti_queries_lcbrjtpncg"."mapped_response_declaration", "__qti_queries_lcbrjtpncg"."mapping_base_type", "__qti_queries_lcbrjtpncg"."mapping_cardinality", "__qti_queries_lcbrjtpncg"."mastery_ceiling", "__qti_queries_lcbrjtpncg"."mastery_floor", "__qti_views_ilzlefydro"."mastery_value", "__qti_queries_lcbrjtpncg"."matched_identifier", "__qti_queries_lcbrjtpncg"."matched_title", "__qti_queries_lcbrjtpncg"."math_operand", "__qti_queries_lcbrjtpncg"."max_attempts", "__qti_queries_lcbrjtpncg"."max_time", "__qti_zik7jovgsm"."media", "__qti_queries_lcbrjtpncg"."min_time", "__qti_queries_lcbrjtpncg"."most_choice_bound", "__qti_queries_lcbrjtpncg"."most_one_argument", "__qti_queries_lcbrjtpncg"."most_two_argument_pair", "__qti_queries_lcbrjtpncg"."named", "__qti_queries_lcbrjtpncg"."named_item_ref", "__qti_zik7jovgsm"."namespace", "__qti_queries_lcbrjtpncg"."naming_item_ref", "__qti_zik7jovgsm"."node", "__qti_queries_lcbrjtpncg"."non_container_strings", "__qti_views_ilzlefydro"."normal_maximum", "__qti_views_ilzlefydro"."normal_minimum", "__qti_queries_lcbrjtpncg"."object_identifier", "__qti_queries_lcbrjtpncg"."one_tail_cardinality", "__qti_zik7jovgsm"."open_attribute", "__qti_zik7jovgsm"."open_attribute_entity", "__qti_zik7jovgsm"."open_element_name", "__qti_zik7jovgsm"."open_element_type", "__qti_queries_lcbrjtpncg"."open_name_node", "__qti_queries_lcbrjtpncg"."open_name_under_foreign", "__qti_queries_lcbrjtpncg"."open_type_node", "__qti_queries_lcbrjtpncg"."open_type_under_foreign", "__qti_queries_lcbrjtpncg"."operand_of", "__qti_queries_lcbrjtpncg"."other_vocabulary_type", "__qti_queries_lcbrjtpncg"."outside_feedback", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_item_ref", "__qti_queries_lcbrjtpncg"."packaged_template_default", "__qti_zik7jovgsm"."pci_module_form", "__qti_zik7jovgsm"."pi", "__qti_zik7jovgsm"."placed_binding", "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node", "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node", "__qti_zik7jovgsm"."placed_choice", "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext", "__qti_queries_lcbrjtpncg"."placed_choice_space_name", "__qti_zik7jovgsm"."placed_expression", "__qti_queries_lcbrjtpncg"."placed_expression_node", "__qti_queries_lcbrjtpncg"."placed_expression_site", "__qti_queries_lcbrjtpncg"."placed_filter", "__qti_zik7jovgsm"."placed_hottext", "__qti_zik7jovgsm"."placed_id", "__qti_queries_lcbrjtpncg"."placed_include_path", "__qti_queries_lcbrjtpncg"."placed_reference", "__qti_queries_lcbrjtpncg"."placed_reference_site", "__qti_queries_lcbrjtpncg"."placed_share_dominator", "__qti_zik7jovgsm"."placed_share_target", "__qti_queries_lcbrjtpncg"."placed_single_binding_most", "__qti_queries_lcbrjtpncg"."placed_single_response_gap", "__qti_queries_lcbrjtpncg"."placed_variable_base", "__qti_queries_lcbrjtpncg"."placed_variable_cardinality", "__qti_queries_lcbrjtpncg"."placed_variable_declaration", "__qti_zik7jovgsm"."placed_variable_ref", "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration", "__qti_views_ilzlefydro"."placed_variable_ref_node", "__qti_queries_lcbrjtpncg"."placed_weighted_variable", "__qti_queries_lcbrjtpncg"."pointer_parse", "__qti_queries_lcbrjtpncg"."prefixed_declaration", "__qti_queries_lcbrjtpncg"."prefixed_map_response", "__qti_queries_lcbrjtpncg"."prefixed_map_response_point", "__qti_queries_lcbrjtpncg"."printed_integer_base_type", "__qti_queries_lcbrjtpncg"."printed_integer_cardinality", "__qti_queries_lcbrjtpncg"."printed_variable_ref", "__qti_queries_lcbrjtpncg"."processing", "__qti_queries_lcbrjtpncg"."quotation_end", "__qti_views_ilzlefydro"."record_node", "__qti_queries_lcbrjtpncg"."record_set_value", "__qti_queries_lcbrjtpncg"."referable_name", "__qti_zik7jovgsm"."reference", "__qti_queries_lcbrjtpncg"."reference_lexical", "__qti_zik7jovgsm"."reference_path", "__timeback_stored_5mv5s6qngh"."reference_target", "__qti_zik7jovgsm"."referring_document", "__qti_queries_lcbrjtpncg"."required_parts", "__qti_queries_lcbrjtpncg"."required_ssml_property", "__qti_queries_lcbrjtpncg"."requirement_met", "__qti_queries_lcbrjtpncg"."resolved_branch_rule", "__qti_zik7jovgsm"."resource_document", "__qti_queries_lcbrjtpncg"."resource_file_document", "__qti_queries_lcbrjtpncg"."resource_file_outside", "__qti_queries_lcbrjtpncg"."resource_file_path", "__qti_zik7jovgsm"."resource_href", "__qti_zik7jovgsm"."resource_href_outside", "__qti_zik7jovgsm"."resource_href_path", "__qti_queries_lcbrjtpncg"."rooted_declaration", "__qti_queries_lcbrjtpncg"."scope_duration_read", "__qti_zik7jovgsm"."sd_decl", "__qti_queries_lcbrjtpncg"."section_replacement", "__qti_queries_lcbrjtpncg"."section_selection", "__qti_queries_lcbrjtpncg"."section_shuffle", "__qti_queries_lcbrjtpncg"."selection_without_replacement", "__qti_queries_lcbrjtpncg"."session_control", "__qti_queries_lcbrjtpncg"."set_cardinality", "__qti_queries_lcbrjtpncg"."set_field_name", "__qti_queries_lcbrjtpncg"."share_dominator", "__qti_zik7jovgsm"."share_fragment", "__qti_queries_lcbrjtpncg"."share_fragment_value", "__qti_queries_lcbrjtpncg"."share_source", "__qti_zik7jovgsm"."share_target", "__qti_queries_lcbrjtpncg"."single_binding_most", "__qti_queries_lcbrjtpncg"."single_response_gap", "__qti_queries_lcbrjtpncg"."site", "__qti_queries_lcbrjtpncg"."site_path", "__qti_zik7jovgsm"."site_target", "__qti_queries_lcbrjtpncg"."slider_bounds", "__qti_queries_lcbrjtpncg"."sole_reading", "__qti_zik7jovgsm"."srcset", "__qti_zik7jovgsm"."srcset_candidate", "__qti_queries_lcbrjtpncg"."srcset_form", "__qti_views_ilzlefydro"."ssml_value", "__qti_queries_lcbrjtpncg"."stimulus_ref", "__timeback_stored_5mv5s6qngh"."stored_content", "__qti_queries_lcbrjtpncg"."structure_node", "__qti_queries_lcbrjtpncg"."table_header", "__qti_queries_lcbrjtpncg"."template_processing", "__qti_queries_lcbrjtpncg"."template_ref", "__qti_queries_lcbrjtpncg"."template_ref_base_type", "__qti_queries_lcbrjtpncg"."template_ref_cardinality", "__qti_queries_lcbrjtpncg"."test_identifier_bytes", "__qti_queries_lcbrjtpncg"."test_member", "__qti_queries_lcbrjtpncg"."test_part", "__qti_queries_lcbrjtpncg"."test_root", "__qti_views_ilzlefydro"."text_idref", "__qti_zik7jovgsm"."text_reference", "__qti_zik7jovgsm"."text_reference_path", "__qti_queries_lcbrjtpncg"."text_reference_string_value", "__qti_queries_lcbrjtpncg"."tolerance_token", "__qti_queries_lcbrjtpncg"."trimmed_mark", "__qti_views_ilzlefydro"."typed_declaration_name", "__qti_queries_lcbrjtpncg"."typed_href", "__qti_queries_lcbrjtpncg"."typed_path", "__qti_queries_lcbrjtpncg"."typed_value_text", "__qti_queries_lcbrjtpncg"."unassembled_reference", "__qti_queries_lcbrjtpncg"."unclaimed_name", "__qti_queries_lcbrjtpncg"."unknown_operand_base", "__qti_queries_lcbrjtpncg"."unknown_tail_base", "__qti_queries_lcbrjtpncg"."unplaced_include", "__qti_queries_lcbrjtpncg"."unread_type_href", "__qti_queries_lcbrjtpncg"."untargeted_item_ref", "__qti_queries_lcbrjtpncg"."untyped_unweighted", "__qti_queries_lcbrjtpncg"."untyped_weighted", "__qti_queries_lcbrjtpncg"."unweighted_read", "__qti_queries_lcbrjtpncg"."usage_value_base_type", "__qti_queries_lcbrjtpncg"."variable_mapping", "__qti_zik7jovgsm"."variable_ref", "__qti_views_ilzlefydro"."variable_ref_node", "__timeback_stored_5mv5s6qngh"."version_body", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_source", "__qti_queries_lcbrjtpncg"."weight_value", "__qti_queries_lcbrjtpncg"."weighted_base_type", "__qti_queries_lcbrjtpncg"."weighted_read", "__qti_queries_lcbrjtpncg"."weighted_variable", "__qti_zik7jovgsm"."xml_decl", "__qti_zik7jovgsm"."__stored_jojsdioyj2", "__qti_zik7jovgsm"."__stored_2vdquj2w6c", "__qti_zik7jovgsm"."__stored_5w5yazkjtd", "__qti_zik7jovgsm"."__stored_4q7od6lyru", "__qti_zik7jovgsm"."__stored_z6inowgpsd", "__qti_zik7jovgsm"."__stored_vxox6hnf4w", "__qti_zik7jovgsm"."__stored_qt3nju445v", "__qti_zik7jovgsm"."__stored_mt437mxjsu", "__qti_zik7jovgsm"."__stored_3qzg5k4v4l", "__qti_zik7jovgsm"."__stored_bvsi3sugha", "__qti_zik7jovgsm"."__stored_nh7a5cdz7o", "__qti_zik7jovgsm"."__stored_2sei67lavg", "__qti_zik7jovgsm"."__stored_sljr23ydou", "__qti_zik7jovgsm"."__stored_42w3z4t2jo", "__qti_zik7jovgsm"."__stored_wmtgfbeqwt", "__qti_zik7jovgsm"."__stored_vbmttbrmbl", "__qti_zik7jovgsm"."__stored_epiw23224k", "__qti_zik7jovgsm"."__stored_sgu3zmcait", "__qti_zik7jovgsm"."__stored_cjqjpgnsgw", "__qti_zik7jovgsm"."__stored_cbf7syi4wf", "__qti_zik7jovgsm"."__stored_pgqakrpri5", "__qti_zik7jovgsm"."__stored_j62swhisrb", "__qti_zik7jovgsm"."__stored_v7azdzikw3", "__qti_zik7jovgsm"."__stored_qf3cptxxvh", "__qti_zik7jovgsm"."__stored_4fksllzb7i", "__qti_zik7jovgsm"."__stored_jukl4mnhey", "__qti_zik7jovgsm"."__stored_dide3fsb7t", "__qti_zik7jovgsm"."__stored_loibagnxdd", "__qti_zik7jovgsm"."__stored_tovywjuq6s", "__qti_zik7jovgsm"."__stored_arazacmey4", "__qti_zik7jovgsm"."__stored_5df4tith6y", "__qti_zik7jovgsm"."__stored_7etqq4qb2s", "__qti_zik7jovgsm"."__stored_aqh462ydes", "__qti_zik7jovgsm"."__stored_3fgx72exbo", "__qti_zik7jovgsm"."__stored_pwcuhkthfd", "__qti_zik7jovgsm"."__stored_mjpbisa54u", "__qti_zik7jovgsm"."__stored_xf6blrvllq", "__qti_zik7jovgsm"."__stored_f4xv5taxfd", "__qti_zik7jovgsm"."__stored_3fiky4gm7a", "__qti_zik7jovgsm"."__stored_hv3knshf6m", "__qti_zik7jovgsm"."__stored_c6dllfmsyj", "__qti_zik7jovgsm"."__stored_puu7ctmdc7", "__qti_zik7jovgsm"."__stored_kumt73gk3w", "__qti_zik7jovgsm"."__stored_adz2fhkubw", "__qti_zik7jovgsm"."__stored_3kngvfy6sq", "__qti_zik7jovgsm"."__stored_k7znjcpjds", "__qti_zik7jovgsm"."__stored_bomeazfkcw", "__qti_zik7jovgsm"."__stored_bzowrte3qk", "__qti_zik7jovgsm"."__stored_uyavzqyevt", "__qti_zik7jovgsm"."__stored_qfhan7og7x", "__qti_zik7jovgsm"."__stored_exqdx6ompx", "__qti_zik7jovgsm"."__stored_ajhvag4f2j", "__qti_zik7jovgsm"."__stored_ta6gwm27lw", "__qti_zik7jovgsm"."__stored_a5vj5j7pb5", "__qti_zik7jovgsm"."__stored_cicfkxa56f", "__qti_zik7jovgsm"."__stored_u2cm65cpvc", "__qti_zik7jovgsm"."__stored_f36bkybctw", "__qti_zik7jovgsm"."__stored_j2psshzbvu", "__qti_zik7jovgsm"."__stored_mxorygp657", "__qti_zik7jovgsm"."__stored_zz5tr5n4sc", "__qti_zik7jovgsm"."__stored_np4i3lo5ff", "__qti_zik7jovgsm"."__stored_synqwn3jaf", "__qti_zik7jovgsm"."__stored_b46ioro755", "__qti_zik7jovgsm"."__stored_h3l4utpjso", "__qti_zik7jovgsm"."__stored_q4xaxcuqet", "__qti_zik7jovgsm"."__stored_vwutl2gegz", "__qti_zik7jovgsm"."__stored_az2gvz2stc", "__qti_zik7jovgsm"."__stored_bdrunrg7db", "__qti_zik7jovgsm"."__stored_fa4vdgfnh3", "__qti_zik7jovgsm"."__stored_2lpmun5lb2", "__qti_zik7jovgsm"."__stored_iodrg62tzt", "__qti_zik7jovgsm"."__stored_hrhpyytjmi", "__qti_zik7jovgsm"."__stored_vkevvelwaz", "__qti_zik7jovgsm"."__stored_koq3hfwawd", "__qti_zik7jovgsm"."__stored_rmd3hrgsys", "__qti_zik7jovgsm"."__stored_w3wjprfxns", "__qti_zik7jovgsm"."__stored_pn2sih4mor", "__qti_zik7jovgsm"."__stored_lhm4wks4rb", "__qti_zik7jovgsm"."__stored_puu3yyhqhn", "__qti_zik7jovgsm"."__stored_ohlpeldkpz", "__qti_zik7jovgsm"."__stored_6hjnsrhrip", "__qti_zik7jovgsm"."__stored_os36ekvqel", "__qti_zik7jovgsm"."__stored_gmzfcvvmca", "__qti_zik7jovgsm"."__stored_mtjqqbre2f", "__qti_zik7jovgsm"."__stored_fewny2k55p", "__qti_zik7jovgsm"."__stored_s4imzhh3mb", "__qti_zik7jovgsm"."__stored_ph252rfuwf", "__qti_zik7jovgsm"."__stored_pa2m23rjzr", "__qti_zik7jovgsm"."__stored_5tuhn3hwjm", "__qti_zik7jovgsm"."__stored_fvh7hy5hyp", "__qti_zik7jovgsm"."__stored_jnjytnmljb", "__qti_zik7jovgsm"."__stored_t6kbbtymfz", "__qti_zik7jovgsm"."__stored_rglmx7wdhx", "__qti_zik7jovgsm"."__stored_md6goxhom7", "__qti_zik7jovgsm"."__stored_24d624gbs6", "__qti_zik7jovgsm"."__stored_gmi4tzxnum", "__qti_zik7jovgsm"."__stored_4xcrb22bb6", "__qti_zik7jovgsm"."__stored_2hris7xmn6", "__qti_zik7jovgsm"."__stored_tq54leu3a6", "__qti_zik7jovgsm"."__stored_bosu3vnrle", "__qti_zik7jovgsm"."__stored_rsqid7kfxa", "__qti_zik7jovgsm"."__stored_dazhnb5n4v", "__qti_zik7jovgsm"."__stored_bctoqz3r3h", "__qti_zik7jovgsm"."__stored_idmrkf5ghq", "__qti_zik7jovgsm"."__stored_63r6mhm7hj", "__qti_zik7jovgsm"."__stored_qcgiil4f3d", "__qti_zik7jovgsm"."__stored_joqsbwrcsk", "__qti_zik7jovgsm"."__stored_h6vltv4fkj", "__qti_zik7jovgsm"."__stored_nuzrlo5nmp", "__qti_zik7jovgsm"."__stored_q74lsp5jzo", "__qti_zik7jovgsm"."__stored_hic2bxgb73", "__qti_zik7jovgsm"."__stored_id2ts33dsd", "__qti_zik7jovgsm"."__stored_odstn7sskl", "__qti_zik7jovgsm"."__stored_zzemifpnlc", "__qti_zik7jovgsm"."__stored_m3sty2ie6y", "__qti_zik7jovgsm"."__stored_lumtejrq75", "__qti_zik7jovgsm"."__stored_vdjlg4vpv3", "__qti_zik7jovgsm"."__stored_ahfp3ns6kl", "__qti_zik7jovgsm"."__stored_jsjn4wf6ok", "__qti_zik7jovgsm"."__stored_zi7rer4pcy", "__qti_views_ilzlefydro"."__stored_4ty3zztp4v", "__qti_views_ilzlefydro"."__stored_nc7hag6mm4", "__qti_zik7jovgsm"."__stored_dmlqgqm2ab", "__qti_zik7jovgsm"."__stored_f2s3khkp7r", "__qti_views_ilzlefydro"."__stored_v5nalwpm5d", "__qti_zik7jovgsm"."__stored_zor625s6a5", "__qti_zik7jovgsm"."__stored_5dfdxl3rgs", "__qti_zik7jovgsm"."__stored_2bfyrbjgke", "__qti_zik7jovgsm"."__stored_vkanncse3r", "__qti_zik7jovgsm"."__stored_puivfaknh3", "__qti_zik7jovgsm"."__stored_ce47dukqub", "__qti_zik7jovgsm"."__stored_gkwdduv3nu", "__qti_views_ilzlefydro"."__stored_xywtpuprtw", "__qti_views_ilzlefydro"."__stored_y2ntmbbdzx", "__qti_views_ilzlefydro"."__stored_m3xkmvizwe", "__qti_views_ilzlefydro"."__stored_tzslpwnj2k", "__qti_zik7jovgsm"."__stored_jaijllsr3i", "__qti_views_ilzlefydro"."__stored_niuxmex2kr", "__qti_views_ilzlefydro"."__stored_arpuyjgexo", "__qti_zik7jovgsm"."__stored_p3eua6wyjj", "__qti_zik7jovgsm"."__stored_5dvcettgny", "__qti_views_ilzlefydro"."__stored_upl7stcccm", "__qti_views_ilzlefydro"."__stored_x5dymf4xlw", "__qti_views_ilzlefydro"."__stored_avwdg7gkt6", "__qti_views_ilzlefydro"."__stored_manxpmmuhf", "__qti_views_ilzlefydro"."__stored_dwuzv2t2s4" TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__constant_fspma7kjor"(), "qti"."__constant_trpwvgffy6"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_22pfg4msot"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_jteizqkkgq"(), "qti"."__constant_53og4wdoeh"(), "qti"."__constant_6gx6gcwuul"(), "qti"."__constant_j2h2t5elhc"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_fh5yhcsn75"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_kvfkadsvv5"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_wdx6epqqlp"(), "qti"."__constant_2g4sgpwv2i"(), "qti"."__constant_jv4fusw5aj"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_win267x6om"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_pdol3ziwg6"(), "qti"."__constant_oeqzszykdv"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_dpyop6smj6"(), "qti"."__constant_bb7xlbpg2k"(), "qti"."__constant_zuilw325vs"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_n4qx2ax5xv"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_2slwt4j7lv"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_forevxbml5"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_yh5a6cysr2"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_eusyyindic"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_igvh4shmb5"(), "qti"."__constant_qycodgdfi4"(), "qti"."__constant_543htrqayl"(), "qti"."__constant_xmd73wud5e"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_sidjrj66ls"(), "qti"."__constant_scgcvvxpn7"(), "qti"."__constant_i7mosij6g3"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_hn2z7puo6j"(), "qti"."__constant_kvl4h4yl47"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_rpenmcnfti"(), "qti"."__constant_ezj4n57ejh"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_3ygzvhs7a2"(), "qti"."__constant_fkgu4jftko"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_3pcx2iujwn"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_xjrqqp6lco"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_aw6uhahg2a"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_x537wyij5j"(), "qti"."__constant_sni3r7g263"(), "qti"."__constant_snx337u476"(), "qti"."__constant_humvtcfwal"(), "qti"."__constant_e2dgtibldq"(), "qti"."__constant_agwoumhkqa"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_4apwshazyj"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kx2aospul3"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_iio2s2oxtf"(), "qti"."__constant_ctlfhil6w5"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_kh77kbintf"(), "qti"."__constant_bnbimqlrn7"(), "qti"."__constant_p4pehs3lnm"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_lgnq34eeeg"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_pie4y7negz"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_xtqmwhirsp"(), "qti"."__constant_avqhrp3tsd"(), "qti"."__constant_pt22ypaxpb"(), "qti"."__constant_xqzb2ldndo"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_ehgjkayxf2"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_5a7w3apbnu"(), "qti"."__constant_t77cuvsbh2"(), "qti"."__constant_3plkl32m2z"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_iubustaomo"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_qrulmkywgg"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_2uzzffsgon"(), "qti"."__constant_u7dqlba3x5"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_tonuxussja"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_vlhdgqpvwy"(), "qti"."__constant_f3a7gfugrb"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_3gz3drgcp3"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_2l4hmuaixg"(), "qti"."__constant_mcuqhmsaiu"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_iiwn2qgufo"(), "qti"."__constant_c73rq5f7zy"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_pccbcs3nbu"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_iks6evhxz5"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_qxkua52vcw"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_zrcb6lfipl"(), "qti"."__constant_6r6tgcrdcr"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_rfuxnht7jl"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_ra3llosfw3"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_s2m5syyw5x"(), "qti"."__constant_seswjzdd5k"(), "qti"."__constant_y4nlxyjfqn"(), "qti"."__constant_bbfarfhx7c"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_rw6fq5ewkk"(), "qti"."__constant_2aupjjkjcr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_5q5w6rws7d"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_znz6qqew3n"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_sndwgisbts"(), "qti"."__constant_twtgg5ajmq"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_rn7idvpaxe"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_57doxixoan"(), "qti"."__constant_u6voorixap"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_dwucu4g63s"(), "qti"."__constant_tfev73amta"(), "qti"."__constant_s4z2cy6rcx"(), "qti"."__constant_hl4rygxb6u"(), "qti"."__constant_xe2qskbnop"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_7t65yx3744"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_eiypfetok6"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_etowh4dsyy"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_zd4aqcjuv7"(), "qti"."__constant_7mcucowbgf"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_6a2ja4jz67"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_vk7jwtic6b"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_77jznfm2fl"(), "qti"."__constant_xhehg2p5dj"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_gcotxzi7bs"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_4ubknsrpjo"(), "qti"."__constant_xoiwbe5osj"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_fvli4ntpir"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_pbgvfs6fha"(), "qti"."__constant_cgodtlziub"(), "qti"."__constant_23o2s4hxme"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_amq2iq73vz"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_6ggab26nty"(), "qti"."__constant_tzvpybzw74"(), "qti"."__constant_3bb2djhtht"(), "qti"."__constant_zbbj3jwbin"(), "qti"."__cut_before_c7bglemqxm"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_yjddz52ms5"("pg_catalog"."text"), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__adaptive_refusal_cause_names_6wlifskqum"(), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__content_form_names_ailwfgmnkb"(), "qti"."__data_ssml_text_names_7ldi4zteex"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_kind_names_vtkd2sozwy"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_5iyqoypcnh"(), "qti"."__href_scope_names_lkmetp3zpn"(), "qti"."__item_trait_kind_names_zpw6gctno4"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_2kjjl7j2hz"(), "qti"."__pci_module_source_names_xys3omq72w"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__site_placement_names_tpgper3fv7"(), "qti"."__slot_encoding_names_5x6shvuoao"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__adaptive_refusal_cause_live_fd2zhl6wc7"(), "qti"."__admission_map_live_ipqmjy6m6l"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_form_live_pvwnstncaf"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__data_ssml_text_live_a5ctruugzu"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_kind_live_ybeo3xcta6"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_vpwe4gnrfj"(), "qti"."__href_scope_live_fbto2ge3ul"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__item_trait_kind_live_len77senwg"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_3gdbb75jvi"(), "qti"."__pci_module_source_live_lt7rrjxu26"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__site_placement_live_ooljlmm2ek"(), "qti"."__slot_encoding_live_qlmdv7lilx"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_zfp775v3a6"(), "qti"."__version_content_live_6udry6z5l6"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_declaration_form_live_mpwuegcry6"(), "qti"."__xml_standalone_live_ql62ubmw6y"() TO :"timeback__reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback__timeback_reader_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__timeback_reader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback__timeback_writer_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__timeback_writer_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "timeback_stored", "timeback", "__qti_queries_lcbrjtpncg", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__qti_views_ilzlefydro", "__timeback_zw7r6qzfuf" TO :"timeback__writer";

GRANT SELECT ON TABLE "__qti_queries_lcbrjtpncg"."action_count", "__qti_queries_lcbrjtpncg"."adaptive_pool_item", "__qti_queries_lcbrjtpncg"."adaptive_ref_target", "__qti_queries_lcbrjtpncg"."adaptive_refusal", "__qti_queries_lcbrjtpncg"."align_scope", "__qti_queries_lcbrjtpncg"."anchored_id", "__qti_queries_lcbrjtpncg"."anchored_name", "__qti_queries_lcbrjtpncg"."apply_argument", "__qti_queries_lcbrjtpncg"."apply_argument_pair", "__qti_queries_lcbrjtpncg"."area_mapping_base_type", "__qti_queries_lcbrjtpncg"."area_mapping_cardinality", "__qti_queries_lcbrjtpncg"."aria_bounds", "__qti_queries_lcbrjtpncg"."arity_floor", "__qti_queries_lcbrjtpncg"."assembled_catalog", "__qti_zik7jovgsm"."assembled_document", "__qti_queries_lcbrjtpncg"."assembled_id", "__qti_queries_lcbrjtpncg"."assembled_name", "__qti_zik7jovgsm"."attribute", "__qti_zik7jovgsm"."attribute_entity", "__qti_queries_lcbrjtpncg"."bank_member", "__qti_queries_lcbrjtpncg"."base_type_cardinality", "__qti_queries_lcbrjtpncg"."binary_math_operator", "__qti_queries_lcbrjtpncg"."binding_base_type_node", "__qti_queries_lcbrjtpncg"."binding_cardinality_node", "__qti_zik7jovgsm"."binding_name", "__timeback_stored_5mv5s6qngh"."body_slot", "__qti_queries_lcbrjtpncg"."bound_range", "__qti_queries_lcbrjtpncg"."bound_variable", "__qti_queries_lcbrjtpncg"."bounded_selection", "__qti_queries_lcbrjtpncg"."branch_resolution", "__qti_zik7jovgsm"."candidate_path", "__qti_views_ilzlefydro"."catalog_id", "__qti_views_ilzlefydro"."cell_table", "__qti_queries_lcbrjtpncg"."cell_token", "__qti_zik7jovgsm"."choice", "__qti_queries_lcbrjtpncg"."choice_interaction", "__qti_queries_lcbrjtpncg"."choice_node", "__qti_queries_lcbrjtpncg"."choice_or_hottext", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_queries_lcbrjtpncg"."choice_space_name", "__qti_queries_lcbrjtpncg"."cn_count", "__qti_zik7jovgsm"."comment", "__timeback_stored_5mv5s6qngh"."content_slot", "__qti_queries_lcbrjtpncg"."context_ref", "__qti_queries_lcbrjtpncg"."copied_id", "__qti_queries_lcbrjtpncg"."count_bound", "__qti_queries_lcbrjtpncg"."count_bound_node", "__timeback_zw7r6qzfuf"."current_change", "__timeback_zw7r6qzfuf"."current_version", "__qti_zik7jovgsm"."data_ssml", "__qti_zik7jovgsm"."data_ssml_member", "__qti_zik7jovgsm"."data_ssml_property", "__qti_views_ilzlefydro"."declaration_base_type", "__qti_views_ilzlefydro"."declaration_cardinality", "__qti_views_ilzlefydro"."declaration_name", "__qti_queries_lcbrjtpncg"."declaration_table", "__qti_queries_lcbrjtpncg"."declared_placement", "__qti_queries_lcbrjtpncg"."deliverable_test", "__qti_queries_lcbrjtpncg"."dependency", "__qti_queries_lcbrjtpncg"."dependency_resolved", "__qti_queries_lcbrjtpncg"."described_assembled_lang", "__qti_queries_lcbrjtpncg"."described_lang", "__qti_zik7jovgsm"."doctype", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__qti_zik7jovgsm"."document_id", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__timeback_stored_5mv5s6qngh"."document_version", "__qti_zik7jovgsm"."element_type", "__qti_zik7jovgsm"."encoding_decl", "__qti_zik7jovgsm"."entry", "__qti_queries_lcbrjtpncg"."entry_file_target", "__qti_queries_lcbrjtpncg"."expression", "__qti_queries_lcbrjtpncg"."expression_attribute", "__qti_queries_lcbrjtpncg"."expression_node", "__qti_queries_lcbrjtpncg"."expression_operand", "__qti_queries_lcbrjtpncg"."feedback_ref", "__qti_queries_lcbrjtpncg"."feedback_ref_base_type", "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality", "__qti_queries_lcbrjtpncg"."field_identifier_bytes", "__qti_queries_lcbrjtpncg"."field_value_text", "__qti_zik7jovgsm"."file", "__qti_zik7jovgsm"."file_outside", "__qti_zik7jovgsm"."file_path", "__qti_queries_lcbrjtpncg"."filtered_section", "__qti_queries_lcbrjtpncg"."first_leaf", "__qti_queries_lcbrjtpncg"."forbidden_resource_type", "__qti_queries_lcbrjtpncg"."forward_branch_rule", "__qti_zik7jovgsm"."fragment_context_name", "__qti_zik7jovgsm"."fragment_context_ref", "__qti_zik7jovgsm"."fragment_feedback_name", "__qti_zik7jovgsm"."fragment_feedback_ref", "__qti_zik7jovgsm"."fragment_printed_name", "__qti_zik7jovgsm"."fragment_printed_ref", "__qti_zik7jovgsm"."fragment_scope", "__qti_zik7jovgsm"."fragment_template_name", "__qti_zik7jovgsm"."fragment_template_ref", "__qti_queries_lcbrjtpncg"."head_document", "__qti_queries_lcbrjtpncg"."head_qualifier_pair", "__qti_views_ilzlefydro"."header_token", "__qti_queries_lcbrjtpncg"."held_type", "__qti_queries_lcbrjtpncg"."hotspot_node", "__qti_zik7jovgsm"."hottext", "__qti_queries_lcbrjtpncg"."hottext_node", "__qti_queries_lcbrjtpncg"."id_binding", "__qti_views_ilzlefydro"."id_value", "__qti_views_ilzlefydro"."idref", "__qti_queries_lcbrjtpncg"."idref_target", "__qti_zik7jovgsm"."inclusion", "__qti_zik7jovgsm"."instance", "__qti_queries_lcbrjtpncg"."instance_document", "__qti_queries_lcbrjtpncg"."integer_aggregate", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_attribute", "__qti_queries_lcbrjtpncg"."interaction_node", "__qti_queries_lcbrjtpncg"."interpolated_lookup", "__qti_queries_lcbrjtpncg"."item_mapping", "__qti_queries_lcbrjtpncg"."item_mode", "__qti_queries_lcbrjtpncg"."item_read", "__qti_queries_lcbrjtpncg"."item_ref_category", "__qti_zik7jovgsm"."item_ref_document", "__qti_zik7jovgsm"."item_ref_href", "__qti_queries_lcbrjtpncg"."item_ref_resource", "__qti_queries_lcbrjtpncg"."item_ref_section", "__qti_queries_lcbrjtpncg"."item_ref_table", "__qti_zik7jovgsm"."item_ref_target", "__qti_zik7jovgsm"."item_ref_trait", "__qti_queries_lcbrjtpncg"."item_ref_trait_item", "__qti_queries_lcbrjtpncg"."item_scoped_reading", "__qti_queries_lcbrjtpncg"."item_template_default", "__qti_queries_lcbrjtpncg"."item_trait", "__qti_queries_lcbrjtpncg"."judged_placed_idref", "__qti_queries_lcbrjtpncg"."known_operand_base", "__qti_queries_lcbrjtpncg"."known_operand_cardinality", "__qti_queries_lcbrjtpncg"."label_use", "__qti_views_ilzlefydro"."lang_value", "__qti_queries_lcbrjtpncg"."late_submission", "__qti_queries_lcbrjtpncg"."least_choice_bound", "__qti_queries_lcbrjtpncg"."least_one_apply", "__qti_queries_lcbrjtpncg"."least_two_apply", "__qti_queries_lcbrjtpncg"."link_reading", "__qti_queries_lcbrjtpncg"."listed_identifier", "__qti_queries_lcbrjtpncg"."listed_lang", "__qti_queries_lcbrjtpncg"."listed_title", "__qti_zik7jovgsm"."literal", "__qti_zik7jovgsm"."literal_typed", "__qti_views_ilzlefydro"."located_template", "__qti_queries_lcbrjtpncg"."lookup_table_cardinality", "__qti_views_ilzlefydro"."lookup_value", "__qti_queries_lcbrjtpncg"."lookup_value_type", "__qti_views_ilzlefydro"."map_key", "__qti_queries_lcbrjtpncg"."map_key_type", "__qti_queries_lcbrjtpncg"."mapped_response_declaration", "__qti_queries_lcbrjtpncg"."mapping_base_type", "__qti_queries_lcbrjtpncg"."mapping_cardinality", "__qti_queries_lcbrjtpncg"."mastery_ceiling", "__qti_queries_lcbrjtpncg"."mastery_floor", "__qti_views_ilzlefydro"."mastery_value", "__qti_queries_lcbrjtpncg"."matched_identifier", "__qti_queries_lcbrjtpncg"."matched_title", "__qti_queries_lcbrjtpncg"."math_operand", "__qti_queries_lcbrjtpncg"."max_attempts", "__qti_queries_lcbrjtpncg"."max_time", "__qti_zik7jovgsm"."media", "__qti_queries_lcbrjtpncg"."min_time", "__qti_queries_lcbrjtpncg"."most_choice_bound", "__qti_queries_lcbrjtpncg"."most_one_argument", "__qti_queries_lcbrjtpncg"."most_two_argument_pair", "__qti_queries_lcbrjtpncg"."named", "__qti_queries_lcbrjtpncg"."named_item_ref", "__qti_zik7jovgsm"."namespace", "__qti_queries_lcbrjtpncg"."naming_item_ref", "__qti_zik7jovgsm"."node", "__qti_queries_lcbrjtpncg"."non_container_strings", "__qti_views_ilzlefydro"."normal_maximum", "__qti_views_ilzlefydro"."normal_minimum", "__qti_queries_lcbrjtpncg"."object_identifier", "__qti_queries_lcbrjtpncg"."one_tail_cardinality", "__qti_zik7jovgsm"."open_attribute", "__qti_zik7jovgsm"."open_attribute_entity", "__qti_zik7jovgsm"."open_element_name", "__qti_zik7jovgsm"."open_element_type", "__qti_queries_lcbrjtpncg"."open_name_node", "__qti_queries_lcbrjtpncg"."open_name_under_foreign", "__qti_queries_lcbrjtpncg"."open_type_node", "__qti_queries_lcbrjtpncg"."open_type_under_foreign", "__qti_queries_lcbrjtpncg"."operand_of", "__qti_queries_lcbrjtpncg"."other_vocabulary_type", "__qti_queries_lcbrjtpncg"."outside_feedback", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_item_ref", "__qti_queries_lcbrjtpncg"."packaged_template_default", "__qti_zik7jovgsm"."pci_module_form", "__qti_zik7jovgsm"."pi", "__qti_zik7jovgsm"."placed_binding", "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node", "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node", "__qti_zik7jovgsm"."placed_choice", "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext", "__qti_queries_lcbrjtpncg"."placed_choice_space_name", "__qti_zik7jovgsm"."placed_expression", "__qti_queries_lcbrjtpncg"."placed_expression_node", "__qti_queries_lcbrjtpncg"."placed_expression_site", "__qti_queries_lcbrjtpncg"."placed_filter", "__qti_zik7jovgsm"."placed_hottext", "__qti_zik7jovgsm"."placed_id", "__qti_queries_lcbrjtpncg"."placed_include_path", "__qti_queries_lcbrjtpncg"."placed_reference", "__qti_queries_lcbrjtpncg"."placed_reference_site", "__qti_queries_lcbrjtpncg"."placed_share_dominator", "__qti_zik7jovgsm"."placed_share_target", "__qti_queries_lcbrjtpncg"."placed_single_binding_most", "__qti_queries_lcbrjtpncg"."placed_single_response_gap", "__qti_queries_lcbrjtpncg"."placed_variable_base", "__qti_queries_lcbrjtpncg"."placed_variable_cardinality", "__qti_queries_lcbrjtpncg"."placed_variable_declaration", "__qti_zik7jovgsm"."placed_variable_ref", "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration", "__qti_views_ilzlefydro"."placed_variable_ref_node", "__qti_queries_lcbrjtpncg"."placed_weighted_variable", "__qti_queries_lcbrjtpncg"."pointer_parse", "__qti_queries_lcbrjtpncg"."prefixed_declaration", "__qti_queries_lcbrjtpncg"."prefixed_map_response", "__qti_queries_lcbrjtpncg"."prefixed_map_response_point", "__qti_queries_lcbrjtpncg"."printed_integer_base_type", "__qti_queries_lcbrjtpncg"."printed_integer_cardinality", "__qti_queries_lcbrjtpncg"."printed_variable_ref", "__qti_queries_lcbrjtpncg"."processing", "__qti_queries_lcbrjtpncg"."quotation_end", "__qti_views_ilzlefydro"."record_node", "__qti_queries_lcbrjtpncg"."record_set_value", "__qti_queries_lcbrjtpncg"."referable_name", "__qti_zik7jovgsm"."reference", "__qti_queries_lcbrjtpncg"."reference_lexical", "__qti_zik7jovgsm"."reference_path", "__timeback_stored_5mv5s6qngh"."reference_target", "__qti_zik7jovgsm"."referring_document", "__qti_queries_lcbrjtpncg"."required_parts", "__qti_queries_lcbrjtpncg"."required_ssml_property", "__qti_queries_lcbrjtpncg"."requirement_met", "__qti_queries_lcbrjtpncg"."resolved_branch_rule", "__qti_zik7jovgsm"."resource_document", "__qti_queries_lcbrjtpncg"."resource_file_document", "__qti_queries_lcbrjtpncg"."resource_file_outside", "__qti_queries_lcbrjtpncg"."resource_file_path", "__qti_zik7jovgsm"."resource_href", "__qti_zik7jovgsm"."resource_href_outside", "__qti_zik7jovgsm"."resource_href_path", "__qti_queries_lcbrjtpncg"."rooted_declaration", "__qti_queries_lcbrjtpncg"."scope_duration_read", "__qti_zik7jovgsm"."sd_decl", "__qti_queries_lcbrjtpncg"."section_replacement", "__qti_queries_lcbrjtpncg"."section_selection", "__qti_queries_lcbrjtpncg"."section_shuffle", "__qti_queries_lcbrjtpncg"."selection_without_replacement", "__qti_queries_lcbrjtpncg"."session_control", "__qti_queries_lcbrjtpncg"."set_cardinality", "__qti_queries_lcbrjtpncg"."set_field_name", "__qti_queries_lcbrjtpncg"."share_dominator", "__qti_zik7jovgsm"."share_fragment", "__qti_queries_lcbrjtpncg"."share_fragment_value", "__qti_queries_lcbrjtpncg"."share_source", "__qti_zik7jovgsm"."share_target", "__qti_queries_lcbrjtpncg"."single_binding_most", "__qti_queries_lcbrjtpncg"."single_response_gap", "__qti_queries_lcbrjtpncg"."site", "__qti_queries_lcbrjtpncg"."site_path", "__qti_zik7jovgsm"."site_target", "__qti_queries_lcbrjtpncg"."slider_bounds", "__qti_queries_lcbrjtpncg"."sole_reading", "__qti_zik7jovgsm"."srcset", "__qti_zik7jovgsm"."srcset_candidate", "__qti_queries_lcbrjtpncg"."srcset_form", "__qti_views_ilzlefydro"."ssml_value", "__qti_queries_lcbrjtpncg"."stimulus_ref", "__timeback_stored_5mv5s6qngh"."stored_content", "__qti_queries_lcbrjtpncg"."structure_node", "__qti_queries_lcbrjtpncg"."table_header", "__qti_queries_lcbrjtpncg"."template_processing", "__qti_queries_lcbrjtpncg"."template_ref", "__qti_queries_lcbrjtpncg"."template_ref_base_type", "__qti_queries_lcbrjtpncg"."template_ref_cardinality", "__qti_queries_lcbrjtpncg"."test_identifier_bytes", "__qti_queries_lcbrjtpncg"."test_member", "__qti_queries_lcbrjtpncg"."test_part", "__qti_queries_lcbrjtpncg"."test_root", "__qti_views_ilzlefydro"."text_idref", "__qti_zik7jovgsm"."text_reference", "__qti_zik7jovgsm"."text_reference_path", "__qti_queries_lcbrjtpncg"."text_reference_string_value", "__qti_queries_lcbrjtpncg"."tolerance_token", "__qti_queries_lcbrjtpncg"."trimmed_mark", "__qti_views_ilzlefydro"."typed_declaration_name", "__qti_queries_lcbrjtpncg"."typed_href", "__qti_queries_lcbrjtpncg"."typed_path", "__qti_queries_lcbrjtpncg"."typed_value_text", "__qti_queries_lcbrjtpncg"."unassembled_reference", "__qti_queries_lcbrjtpncg"."unclaimed_name", "__qti_queries_lcbrjtpncg"."unknown_operand_base", "__qti_queries_lcbrjtpncg"."unknown_tail_base", "__qti_queries_lcbrjtpncg"."unplaced_include", "__qti_queries_lcbrjtpncg"."unread_type_href", "__qti_queries_lcbrjtpncg"."untargeted_item_ref", "__qti_queries_lcbrjtpncg"."untyped_unweighted", "__qti_queries_lcbrjtpncg"."untyped_weighted", "__qti_queries_lcbrjtpncg"."unweighted_read", "__qti_queries_lcbrjtpncg"."usage_value_base_type", "__qti_queries_lcbrjtpncg"."variable_mapping", "__qti_zik7jovgsm"."variable_ref", "__qti_views_ilzlefydro"."variable_ref_node", "__timeback_stored_5mv5s6qngh"."version_body", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_source", "__qti_queries_lcbrjtpncg"."weight_value", "__qti_queries_lcbrjtpncg"."weighted_base_type", "__qti_queries_lcbrjtpncg"."weighted_read", "__qti_queries_lcbrjtpncg"."weighted_variable", "__qti_zik7jovgsm"."xml_decl", "__qti_zik7jovgsm"."__stored_jojsdioyj2", "__qti_zik7jovgsm"."__stored_2vdquj2w6c", "__qti_zik7jovgsm"."__stored_5w5yazkjtd", "__qti_zik7jovgsm"."__stored_4q7od6lyru", "__qti_zik7jovgsm"."__stored_z6inowgpsd", "__qti_zik7jovgsm"."__stored_vxox6hnf4w", "__qti_zik7jovgsm"."__stored_qt3nju445v", "__qti_zik7jovgsm"."__stored_mt437mxjsu", "__qti_zik7jovgsm"."__stored_3qzg5k4v4l", "__qti_zik7jovgsm"."__stored_bvsi3sugha", "__qti_zik7jovgsm"."__stored_nh7a5cdz7o", "__qti_zik7jovgsm"."__stored_2sei67lavg", "__qti_zik7jovgsm"."__stored_sljr23ydou", "__qti_zik7jovgsm"."__stored_42w3z4t2jo", "__qti_zik7jovgsm"."__stored_wmtgfbeqwt", "__qti_zik7jovgsm"."__stored_vbmttbrmbl", "__qti_zik7jovgsm"."__stored_epiw23224k", "__qti_zik7jovgsm"."__stored_sgu3zmcait", "__qti_zik7jovgsm"."__stored_cjqjpgnsgw", "__qti_zik7jovgsm"."__stored_cbf7syi4wf", "__qti_zik7jovgsm"."__stored_pgqakrpri5", "__qti_zik7jovgsm"."__stored_j62swhisrb", "__qti_zik7jovgsm"."__stored_v7azdzikw3", "__qti_zik7jovgsm"."__stored_qf3cptxxvh", "__qti_zik7jovgsm"."__stored_4fksllzb7i", "__qti_zik7jovgsm"."__stored_jukl4mnhey", "__qti_zik7jovgsm"."__stored_dide3fsb7t", "__qti_zik7jovgsm"."__stored_loibagnxdd", "__qti_zik7jovgsm"."__stored_tovywjuq6s", "__qti_zik7jovgsm"."__stored_arazacmey4", "__qti_zik7jovgsm"."__stored_5df4tith6y", "__qti_zik7jovgsm"."__stored_7etqq4qb2s", "__qti_zik7jovgsm"."__stored_aqh462ydes", "__qti_zik7jovgsm"."__stored_3fgx72exbo", "__qti_zik7jovgsm"."__stored_pwcuhkthfd", "__qti_zik7jovgsm"."__stored_mjpbisa54u", "__qti_zik7jovgsm"."__stored_xf6blrvllq", "__qti_zik7jovgsm"."__stored_f4xv5taxfd", "__qti_zik7jovgsm"."__stored_3fiky4gm7a", "__qti_zik7jovgsm"."__stored_hv3knshf6m", "__qti_zik7jovgsm"."__stored_c6dllfmsyj", "__qti_zik7jovgsm"."__stored_puu7ctmdc7", "__qti_zik7jovgsm"."__stored_kumt73gk3w", "__qti_zik7jovgsm"."__stored_adz2fhkubw", "__qti_zik7jovgsm"."__stored_3kngvfy6sq", "__qti_zik7jovgsm"."__stored_k7znjcpjds", "__qti_zik7jovgsm"."__stored_bomeazfkcw", "__qti_zik7jovgsm"."__stored_bzowrte3qk", "__qti_zik7jovgsm"."__stored_uyavzqyevt", "__qti_zik7jovgsm"."__stored_qfhan7og7x", "__qti_zik7jovgsm"."__stored_exqdx6ompx", "__qti_zik7jovgsm"."__stored_ajhvag4f2j", "__qti_zik7jovgsm"."__stored_ta6gwm27lw", "__qti_zik7jovgsm"."__stored_a5vj5j7pb5", "__qti_zik7jovgsm"."__stored_cicfkxa56f", "__qti_zik7jovgsm"."__stored_u2cm65cpvc", "__qti_zik7jovgsm"."__stored_f36bkybctw", "__qti_zik7jovgsm"."__stored_j2psshzbvu", "__qti_zik7jovgsm"."__stored_mxorygp657", "__qti_zik7jovgsm"."__stored_zz5tr5n4sc", "__qti_zik7jovgsm"."__stored_np4i3lo5ff", "__qti_zik7jovgsm"."__stored_synqwn3jaf", "__qti_zik7jovgsm"."__stored_b46ioro755", "__qti_zik7jovgsm"."__stored_h3l4utpjso", "__qti_zik7jovgsm"."__stored_q4xaxcuqet", "__qti_zik7jovgsm"."__stored_vwutl2gegz", "__qti_zik7jovgsm"."__stored_az2gvz2stc", "__qti_zik7jovgsm"."__stored_bdrunrg7db", "__qti_zik7jovgsm"."__stored_fa4vdgfnh3", "__qti_zik7jovgsm"."__stored_2lpmun5lb2", "__qti_zik7jovgsm"."__stored_iodrg62tzt", "__qti_zik7jovgsm"."__stored_hrhpyytjmi", "__qti_zik7jovgsm"."__stored_vkevvelwaz", "__qti_zik7jovgsm"."__stored_koq3hfwawd", "__qti_zik7jovgsm"."__stored_rmd3hrgsys", "__qti_zik7jovgsm"."__stored_w3wjprfxns", "__qti_zik7jovgsm"."__stored_pn2sih4mor", "__qti_zik7jovgsm"."__stored_lhm4wks4rb", "__qti_zik7jovgsm"."__stored_puu3yyhqhn", "__qti_zik7jovgsm"."__stored_ohlpeldkpz", "__qti_zik7jovgsm"."__stored_6hjnsrhrip", "__qti_zik7jovgsm"."__stored_os36ekvqel", "__qti_zik7jovgsm"."__stored_gmzfcvvmca", "__qti_zik7jovgsm"."__stored_mtjqqbre2f", "__qti_zik7jovgsm"."__stored_fewny2k55p", "__qti_zik7jovgsm"."__stored_s4imzhh3mb", "__qti_zik7jovgsm"."__stored_ph252rfuwf", "__qti_zik7jovgsm"."__stored_pa2m23rjzr", "__qti_zik7jovgsm"."__stored_5tuhn3hwjm", "__qti_zik7jovgsm"."__stored_fvh7hy5hyp", "__qti_zik7jovgsm"."__stored_jnjytnmljb", "__qti_zik7jovgsm"."__stored_t6kbbtymfz", "__qti_zik7jovgsm"."__stored_rglmx7wdhx", "__qti_zik7jovgsm"."__stored_md6goxhom7", "__qti_zik7jovgsm"."__stored_24d624gbs6", "__qti_zik7jovgsm"."__stored_gmi4tzxnum", "__qti_zik7jovgsm"."__stored_4xcrb22bb6", "__qti_zik7jovgsm"."__stored_2hris7xmn6", "__qti_zik7jovgsm"."__stored_tq54leu3a6", "__qti_zik7jovgsm"."__stored_bosu3vnrle", "__qti_zik7jovgsm"."__stored_rsqid7kfxa", "__qti_zik7jovgsm"."__stored_dazhnb5n4v", "__qti_zik7jovgsm"."__stored_bctoqz3r3h", "__qti_zik7jovgsm"."__stored_idmrkf5ghq", "__qti_zik7jovgsm"."__stored_63r6mhm7hj", "__qti_zik7jovgsm"."__stored_qcgiil4f3d", "__qti_zik7jovgsm"."__stored_joqsbwrcsk", "__qti_zik7jovgsm"."__stored_h6vltv4fkj", "__qti_zik7jovgsm"."__stored_nuzrlo5nmp", "__qti_zik7jovgsm"."__stored_q74lsp5jzo", "__qti_zik7jovgsm"."__stored_hic2bxgb73", "__qti_zik7jovgsm"."__stored_id2ts33dsd", "__qti_zik7jovgsm"."__stored_odstn7sskl", "__qti_zik7jovgsm"."__stored_zzemifpnlc", "__qti_zik7jovgsm"."__stored_m3sty2ie6y", "__qti_zik7jovgsm"."__stored_lumtejrq75", "__qti_zik7jovgsm"."__stored_vdjlg4vpv3", "__qti_zik7jovgsm"."__stored_ahfp3ns6kl", "__qti_zik7jovgsm"."__stored_jsjn4wf6ok", "__qti_zik7jovgsm"."__stored_zi7rer4pcy", "__qti_views_ilzlefydro"."__stored_4ty3zztp4v", "__qti_views_ilzlefydro"."__stored_nc7hag6mm4", "__qti_zik7jovgsm"."__stored_dmlqgqm2ab", "__qti_zik7jovgsm"."__stored_f2s3khkp7r", "__qti_views_ilzlefydro"."__stored_v5nalwpm5d", "__qti_zik7jovgsm"."__stored_zor625s6a5", "__qti_zik7jovgsm"."__stored_5dfdxl3rgs", "__qti_zik7jovgsm"."__stored_2bfyrbjgke", "__qti_zik7jovgsm"."__stored_vkanncse3r", "__qti_zik7jovgsm"."__stored_puivfaknh3", "__qti_zik7jovgsm"."__stored_ce47dukqub", "__qti_zik7jovgsm"."__stored_gkwdduv3nu", "__qti_views_ilzlefydro"."__stored_xywtpuprtw", "__qti_views_ilzlefydro"."__stored_y2ntmbbdzx", "__qti_views_ilzlefydro"."__stored_m3xkmvizwe", "__qti_views_ilzlefydro"."__stored_tzslpwnj2k", "__qti_zik7jovgsm"."__stored_jaijllsr3i", "__qti_views_ilzlefydro"."__stored_niuxmex2kr", "__qti_views_ilzlefydro"."__stored_arpuyjgexo", "__qti_zik7jovgsm"."__stored_p3eua6wyjj", "__qti_zik7jovgsm"."__stored_5dvcettgny", "__qti_views_ilzlefydro"."__stored_upl7stcccm", "__qti_views_ilzlefydro"."__stored_x5dymf4xlw", "__qti_views_ilzlefydro"."__stored_avwdg7gkt6", "__qti_views_ilzlefydro"."__stored_manxpmmuhf", "__qti_views_ilzlefydro"."__stored_dwuzv2t2s4" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."assembled_document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."attribute" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."attribute_entity" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."binding_name" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."body_slot" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."candidate_path" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."choice" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."choice_rename" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."comment" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."content_slot" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml_member" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml_property" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."doctype" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_change" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."document_id" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_key" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_metadata" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_owner" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."document_version" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."element_type" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."encoding_decl" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."entry" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."file" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."file_outside" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."file_path" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_context_name" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_context_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_feedback_name" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_feedback_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_printed_name" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_printed_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_scope" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_template_name" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_template_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."hottext" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."inclusion" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."instance" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."interaction" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_attribute" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_href" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_target" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_trait" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."literal" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."literal_typed" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."media" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."namespace" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."node" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."open_attribute" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."open_attribute_entity" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."open_element_name" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."open_element_type" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."package" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."package_item_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."pci_module_form" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."pi" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."placed_binding" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."placed_choice" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."placed_expression" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."placed_hottext" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."placed_id" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."placed_share_target" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."placed_variable_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."reference" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."reference_path" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."reference_target" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."referring_document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."resource_document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href_outside" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href_path" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."sd_decl" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."share_fragment" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."share_target" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."site_target" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."srcset" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."srcset_candidate" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."stored_content" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."text_reference" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."text_reference_path" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."variable_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_body" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_repair" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_source" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."xml_decl" TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__constant_fspma7kjor"(), "qti"."__constant_trpwvgffy6"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_22pfg4msot"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_jteizqkkgq"(), "qti"."__constant_53og4wdoeh"(), "qti"."__constant_6gx6gcwuul"(), "qti"."__constant_j2h2t5elhc"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_fh5yhcsn75"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_kvfkadsvv5"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_wdx6epqqlp"(), "qti"."__constant_2g4sgpwv2i"(), "qti"."__constant_jv4fusw5aj"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_win267x6om"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_pdol3ziwg6"(), "qti"."__constant_oeqzszykdv"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_dpyop6smj6"(), "qti"."__constant_bb7xlbpg2k"(), "qti"."__constant_zuilw325vs"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_n4qx2ax5xv"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_2slwt4j7lv"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_forevxbml5"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_yh5a6cysr2"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_eusyyindic"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_igvh4shmb5"(), "qti"."__constant_qycodgdfi4"(), "qti"."__constant_543htrqayl"(), "qti"."__constant_xmd73wud5e"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_sidjrj66ls"(), "qti"."__constant_scgcvvxpn7"(), "qti"."__constant_i7mosij6g3"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_hn2z7puo6j"(), "qti"."__constant_kvl4h4yl47"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_rpenmcnfti"(), "qti"."__constant_ezj4n57ejh"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_3ygzvhs7a2"(), "qti"."__constant_fkgu4jftko"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_3pcx2iujwn"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_xjrqqp6lco"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_aw6uhahg2a"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_x537wyij5j"(), "qti"."__constant_sni3r7g263"(), "qti"."__constant_snx337u476"(), "qti"."__constant_humvtcfwal"(), "qti"."__constant_e2dgtibldq"(), "qti"."__constant_agwoumhkqa"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_4apwshazyj"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kx2aospul3"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_iio2s2oxtf"(), "qti"."__constant_ctlfhil6w5"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_kh77kbintf"(), "qti"."__constant_bnbimqlrn7"(), "qti"."__constant_p4pehs3lnm"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_lgnq34eeeg"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_pie4y7negz"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_xtqmwhirsp"(), "qti"."__constant_avqhrp3tsd"(), "qti"."__constant_pt22ypaxpb"(), "qti"."__constant_xqzb2ldndo"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_ehgjkayxf2"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_5a7w3apbnu"(), "qti"."__constant_t77cuvsbh2"(), "qti"."__constant_3plkl32m2z"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_iubustaomo"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_qrulmkywgg"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_2uzzffsgon"(), "qti"."__constant_u7dqlba3x5"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_tonuxussja"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_vlhdgqpvwy"(), "qti"."__constant_f3a7gfugrb"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_3gz3drgcp3"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_2l4hmuaixg"(), "qti"."__constant_mcuqhmsaiu"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_iiwn2qgufo"(), "qti"."__constant_c73rq5f7zy"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_pccbcs3nbu"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_iks6evhxz5"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_qxkua52vcw"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_zrcb6lfipl"(), "qti"."__constant_6r6tgcrdcr"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_rfuxnht7jl"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_ra3llosfw3"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_s2m5syyw5x"(), "qti"."__constant_seswjzdd5k"(), "qti"."__constant_y4nlxyjfqn"(), "qti"."__constant_bbfarfhx7c"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_rw6fq5ewkk"(), "qti"."__constant_2aupjjkjcr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_5q5w6rws7d"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_znz6qqew3n"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_sndwgisbts"(), "qti"."__constant_twtgg5ajmq"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_rn7idvpaxe"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_57doxixoan"(), "qti"."__constant_u6voorixap"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_dwucu4g63s"(), "qti"."__constant_tfev73amta"(), "qti"."__constant_s4z2cy6rcx"(), "qti"."__constant_hl4rygxb6u"(), "qti"."__constant_xe2qskbnop"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_7t65yx3744"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_eiypfetok6"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_etowh4dsyy"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_zd4aqcjuv7"(), "qti"."__constant_7mcucowbgf"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_6a2ja4jz67"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_vk7jwtic6b"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_77jznfm2fl"(), "qti"."__constant_xhehg2p5dj"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_gcotxzi7bs"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_4ubknsrpjo"(), "qti"."__constant_xoiwbe5osj"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_fvli4ntpir"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_pbgvfs6fha"(), "qti"."__constant_cgodtlziub"(), "qti"."__constant_23o2s4hxme"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_amq2iq73vz"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_6ggab26nty"(), "qti"."__constant_tzvpybzw74"(), "qti"."__constant_3bb2djhtht"(), "qti"."__constant_zbbj3jwbin"(), "qti"."__cut_before_c7bglemqxm"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_yjddz52ms5"("pg_catalog"."text"), "qti"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__adaptive_refusal_cause_names_6wlifskqum"(), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__content_form_names_ailwfgmnkb"(), "qti"."__data_ssml_text_names_7ldi4zteex"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_kind_names_vtkd2sozwy"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_5iyqoypcnh"(), "qti"."__href_scope_names_lkmetp3zpn"(), "qti"."__item_trait_kind_names_zpw6gctno4"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_2kjjl7j2hz"(), "qti"."__pci_module_source_names_xys3omq72w"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__site_placement_names_tpgper3fv7"(), "qti"."__slot_encoding_names_5x6shvuoao"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__adaptive_refusal_cause_live_fd2zhl6wc7"(), "qti"."__admission_map_live_ipqmjy6m6l"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_form_live_pvwnstncaf"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__data_ssml_text_live_a5ctruugzu"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_kind_live_ybeo3xcta6"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_vpwe4gnrfj"(), "qti"."__href_scope_live_fbto2ge3ul"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__item_trait_kind_live_len77senwg"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_3gdbb75jvi"(), "qti"."__pci_module_source_live_lt7rrjxu26"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__site_placement_live_ooljlmm2ek"(), "qti"."__slot_encoding_live_qlmdv7lilx"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_zfp775v3a6"(), "qti"."__version_content_live_6udry6z5l6"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_declaration_form_live_mpwuegcry6"(), "qti"."__xml_standalone_live_ql62ubmw6y"(), "qti"."__row_7enlns5rsb"("qti"."node_kind", "qti"."node_kind", "qti"."site_placement"), "qti"."__row_2loo3nurhw"("qti"."__text_wtbjlhpzef"), "qti"."__row_r7mluypbez"("qti"."node_kind", "qti"."__text_jzxnpoi7tj", "qti"."attribute_name"), "qti"."__row_eur4rgzaod"("qti"."governor", "qti"."__text_wtbjlhpzef"), "qti"."__row_vnsz3gap3z"("qti"."node_kind", "qti"."attribute_name"), "qti"."__row_sq4w7zp57z"("qti"."node_kind", "qti"."governor", "qti"."__text_jxk56jn7en", "qti"."__text_e6y4vaj7u5", "qti"."__text_e6y4vaj7u5"), "qti"."__row_tk4bgrwepc"("qti"."governor", "qti"."attribute_name", "qti"."__text_jxk56jn7en"), "qti"."__row_byrpqe64rj"("qti"."__text_m67ef6lq5w", "qti"."node_kind", "qti"."value_base", "qti"."value_cardinality", "qti"."reference_resolution"), "qti"."__row_4q5iyew7xw"("qti"."__text_viybvx6n34"), "qti"."__row_znapgmbkhi"("qti"."position", "qti"."node_kind"), "qti"."__row_chytgv4ufm"("qti"."governor", "qti"."attribute_name", "qti"."__text_jxk56jn7en"), "qti"."__row_mhuzi5x4fi"("qti"."__text_wtbjlhpzef"), "qti"."__row_x3rjr2eyql"("qti"."__text_jxk56jn7en"), "qti"."__row_wrhli5hs5b"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_4rhue24ldm", bigint, bigint), "qti"."__row_bsfzznfxfu"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_vmkj5yzwka"("qti"."node_kind", "qti"."node_kind"), "qti"."__row_dpusyfk3hh"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_5wqwjbom7x"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_rh2ppqxcbk"("qti"."node_kind", "qti"."node_kind", "qti"."attribute_name", "qti"."__text_m67ef6lq5w"), "qti"."__row_hhkhy6p7ar"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_puuhx64fjj"("qti"."__text_s7qrhtuwjx", "qti"."href_scope", "qti"."__text_ng25qxu2f6", "qti"."__domain_4rhue24ldm"), "qti"."__row_serbiiry2t"("qti"."__domain_4rhue24ldm", "qti"."node_kind", "qti"."node_kind", "qti"."position"), "qti"."__row_7knwhpbuxp"("qti"."__text_ytt2xajlfn", "qti"."__text_ytt2xajlfn", "qti"."__text_m67ef6lq5w"), "qti"."__row_ecuaavkgqb"("pg_catalog"."text", "qti"."__text_jxk56jn7en", "qti"."__text_jxk56jn7en"), "qti"."__row_yoklmecpln"("qti"."__flag_bits_16_llpdtzgaon", "qti"."node_kind"), "qti"."__row_pb7pzrnqb6"("qti"."governor", "qti"."attribute_name", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_ywymdzibtf"("qti"."node_kind", "qti"."attribute_name", "qti"."__text_jxk56jn7en"), "qti"."__row_xtasfux4oi"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_3pytadsgxh"("qti"."governor"), "qti"."__row_dfez5j4ccb"("qti"."governor", "qti"."__text_wtbjlhpzef"), "qti"."__row_yzgmyxej2k"("qti"."__text_jxk56jn7en"), "qti"."__row_zwnigjk3ur"("qti"."node_kind", "qti"."node_kind", "qti"."language"), "qti"."__row_wu5h7gunjh"("qti"."__text_tzihyuldpd", "qti"."base_type"), "qti"."__row_2rkq6yjuzp"("qti"."__text_rq2ysxttxs"), "qti"."__row_hbpfrtsrcf"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_v5puz64in6"("qti"."value_cardinality"), "qti"."__row_a56mhihtvn"("qti"."__text_2fy5cc2ijc"), "qti"."__row_igx7abq4ml"("qti"."governor", "qti"."attribute_name", "qti"."__text_jxk56jn7en"), "qti"."__row_4pctlgqs4t"("qti"."governor", "qti"."attribute_name", "qti"."__text_jxk56jn7en"), "qti"."__row_nmkbrtqazl"("qti"."resource_type", "qti"."node_kind"), "qti"."__row_evhmwknw7z"("qti"."__text_jxk56jn7en"), "qti"."__row_uxcokrfchq"("qti"."node_kind", "qti"."type_name"), "qti"."__row_c2htzkqdus"("timeback_stored"."document_kind", "qti"."node_kind"), "qti"."__row_3mqmhgm2n3"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_4rhue24ldm", bigint, bigint), "qti"."__row_4axwpqaqnp"("qti"."governor", "qti"."attribute_name", "qti"."__text_jxk56jn7en"), "qti"."__row_xutrp3nfn3"("qti"."governor", "qti"."attribute_name"), "qti"."__row_pde3xiyi7o"("pg_catalog"."text", "qti"."href_scope"), "qti"."__row_vt7iqakam4"("qti"."resource_type"), "qti"."__row_cfwl34jvol"("qti"."governor", "qti"."__text_jzxnpoi7tj"), "qti"."__row_moz7cawngm"("pg_catalog"."text", "qti"."node_kind", "qti"."attribute_name", "qti"."href_scope"), "qti"."__row_dgmaiquwyj"("qti"."governor", "qti"."attribute_name"), "qti"."__row_s5irlvspy5"("qti"."node_kind", "qti"."__domain_4rhue24ldm", "qti"."node_kind", "qti"."position"), "qti"."__row_le327wljep"("qti"."document_type", "qti"."__text_viybvx6n34"), "qti"."__row_mwvepvjdlr"("qti"."__text_3fq3rshdx3"), "qti"."__row_4j3frxkri5"("qti"."governor", "qti"."node_kind", "qti"."type_name"), "qti"."__row_ylwir6fwkk"("qti"."node_kind", "qti"."node_kind", "qti"."governor", "qti"."__domain_4rhue24ldm", "qti"."__text_wtbjlhpzef", "qti"."__text_wtbjlhpzef", "qti"."__text_jxk56jn7en"), "qti"."__row_c23rryooho"("qti"."base_type"), "qti"."__row_3phjoftr7a"("qti"."node_kind", "qti"."__domain_4rhue24ldm"), "qti"."__row_3rkxtd2zix"("qti"."value_base"), "qti"."__row_b74lxps6aj"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_tojaybvm4a"("qti"."__text_jxk56jn7en"), "qti"."__row_4aexinoczw"("qti"."node_kind", "qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."__domain_4rhue24ldm"), "qti"."__row_5itvhbmdv7"("qti"."node_kind", "qti"."__text_fjwkv6dxzn", "qti"."attribute_name", "qti"."__text_jxk56jn7en") TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("qti"."__text_lnwt7qfxxr"[], "timeback_stored"."document_kind"[], bigint) TO :"timeback__writer";

GRANT SELECT ON TABLE "qti"."__ledger" TO :"timeback__timeback_reader_app", :"timeback__timeback_writer_app";

ALTER ROLE :"timeback__timeback_reader_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"timeback__timeback_reader_app" SET extra_float_digits = '1';

ALTER ROLE :"timeback__timeback_reader_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"timeback__timeback_reader_app" SET bytea_output = 'hex';

ALTER ROLE :"timeback__timeback_reader_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"timeback__timeback_reader_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"timeback__timeback_reader_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"timeback__timeback_reader_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"timeback__timeback_writer_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"timeback__timeback_writer_app" SET extra_float_digits = '1';

ALTER ROLE :"timeback__timeback_writer_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"timeback__timeback_writer_app" SET bytea_output = 'hex';

ALTER ROLE :"timeback__timeback_writer_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"timeback__timeback_writer_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"timeback__timeback_writer_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"timeback__timeback_writer_app" SET plan_cache_mode = 'force_generic_plan';

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "qti", "qti_views", "qti_queries", "timeback_stored", "timeback", "__qti_queries_lcbrjtpncg", "__qti_zik7jovgsm", "__timeback_stored_5mv5s6qngh", "__qti_views_ilzlefydro", "__timeback_zw7r6qzfuf" FROM PUBLIC;

REVOKE ALL ON TABLE "qti"."assembled_document", "qti"."attribute", "qti"."attribute_entity", "qti"."binding_name", "timeback_stored"."body_slot", "qti"."candidate_path", "qti"."choice", "timeback_stored"."choice_rename", "qti"."comment", "timeback_stored"."content_slot", "qti"."data_ssml", "qti"."data_ssml_member", "qti"."data_ssml_property", "qti"."doctype", "qti"."document", "timeback_stored"."document_change", "qti"."document_id", "timeback_stored"."document_key", "timeback_stored"."document_metadata", "timeback_stored"."document_owner", "timeback_stored"."document_version", "qti"."element_type", "qti"."encoding_decl", "qti"."entry", "qti"."file", "qti"."file_outside", "qti"."file_path", "qti"."fragment_context_name", "qti"."fragment_context_ref", "qti"."fragment_feedback_name", "qti"."fragment_feedback_ref", "qti"."fragment_printed_name", "qti"."fragment_printed_ref", "qti"."fragment_scope", "qti"."fragment_template_name", "qti"."fragment_template_ref", "qti"."hottext", "qti"."inclusion", "qti"."instance", "qti"."interaction", "qti"."interaction_attribute", "qti"."item_ref_document", "qti"."item_ref_href", "qti"."item_ref_target", "qti"."item_ref_trait", "qti"."literal", "qti"."literal_typed", "qti"."media", "qti"."namespace", "qti"."node", "qti"."open_attribute", "qti"."open_attribute_entity", "qti"."open_element_name", "qti"."open_element_type", "qti"."package", "qti"."package_item_ref", "qti"."pci_module_form", "qti"."pi", "qti"."placed_binding", "qti"."placed_choice", "qti"."placed_expression", "qti"."placed_hottext", "qti"."placed_id", "qti"."placed_share_target", "qti"."placed_variable_ref", "qti"."reference", "qti"."reference_path", "timeback_stored"."reference_target", "qti"."referring_document", "qti"."resource_document", "qti"."resource_href", "qti"."resource_href_outside", "qti"."resource_href_path", "qti"."sd_decl", "qti"."share_fragment", "qti"."share_target", "qti"."site_target", "qti"."srcset", "qti"."srcset_candidate", "timeback_stored"."stored_content", "qti"."text_reference", "qti"."text_reference_path", "qti"."variable_ref", "timeback_stored"."version_body", "timeback_stored"."version_document", "timeback_stored"."version_repair", "timeback_stored"."version_source", "qti"."xml_decl", "__qti_queries_lcbrjtpncg"."action_count", "__qti_queries_lcbrjtpncg"."adaptive_pool_item", "__qti_queries_lcbrjtpncg"."adaptive_ref_target", "__qti_queries_lcbrjtpncg"."adaptive_refusal", "__qti_queries_lcbrjtpncg"."align_scope", "__qti_queries_lcbrjtpncg"."anchored_id", "__qti_queries_lcbrjtpncg"."anchored_name", "__qti_queries_lcbrjtpncg"."apply_argument", "__qti_queries_lcbrjtpncg"."apply_argument_pair", "__qti_queries_lcbrjtpncg"."area_mapping_base_type", "__qti_queries_lcbrjtpncg"."area_mapping_cardinality", "__qti_queries_lcbrjtpncg"."aria_bounds", "__qti_queries_lcbrjtpncg"."arity_floor", "__qti_queries_lcbrjtpncg"."assembled_catalog", "__qti_zik7jovgsm"."assembled_document", "__qti_queries_lcbrjtpncg"."assembled_id", "__qti_queries_lcbrjtpncg"."assembled_name", "__qti_zik7jovgsm"."attribute", "__qti_zik7jovgsm"."attribute_entity", "__qti_queries_lcbrjtpncg"."bank_member", "__qti_queries_lcbrjtpncg"."base_type_cardinality", "__qti_queries_lcbrjtpncg"."binary_math_operator", "__qti_queries_lcbrjtpncg"."binding_base_type_node", "__qti_queries_lcbrjtpncg"."binding_cardinality_node", "__qti_zik7jovgsm"."binding_name", "__timeback_stored_5mv5s6qngh"."body_slot", "__qti_queries_lcbrjtpncg"."bound_range", "__qti_queries_lcbrjtpncg"."bound_variable", "__qti_queries_lcbrjtpncg"."bounded_selection", "__qti_queries_lcbrjtpncg"."branch_resolution", "__qti_zik7jovgsm"."candidate_path", "__qti_views_ilzlefydro"."catalog_id", "__qti_views_ilzlefydro"."cell_table", "__qti_queries_lcbrjtpncg"."cell_token", "__qti_zik7jovgsm"."choice", "__qti_queries_lcbrjtpncg"."choice_interaction", "__qti_queries_lcbrjtpncg"."choice_node", "__qti_queries_lcbrjtpncg"."choice_or_hottext", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_queries_lcbrjtpncg"."choice_space_name", "__qti_queries_lcbrjtpncg"."cn_count", "__qti_zik7jovgsm"."comment", "__timeback_stored_5mv5s6qngh"."content_slot", "__qti_queries_lcbrjtpncg"."context_ref", "__qti_queries_lcbrjtpncg"."copied_id", "__qti_queries_lcbrjtpncg"."count_bound", "__qti_queries_lcbrjtpncg"."count_bound_node", "__timeback_zw7r6qzfuf"."current_change", "__timeback_zw7r6qzfuf"."current_version", "__qti_zik7jovgsm"."data_ssml", "__qti_zik7jovgsm"."data_ssml_member", "__qti_zik7jovgsm"."data_ssml_property", "__qti_views_ilzlefydro"."declaration_base_type", "__qti_views_ilzlefydro"."declaration_cardinality", "__qti_views_ilzlefydro"."declaration_name", "__qti_queries_lcbrjtpncg"."declaration_table", "__qti_queries_lcbrjtpncg"."declared_placement", "__qti_queries_lcbrjtpncg"."deliverable_test", "__qti_queries_lcbrjtpncg"."dependency", "__qti_queries_lcbrjtpncg"."dependency_resolved", "__qti_queries_lcbrjtpncg"."described_assembled_lang", "__qti_queries_lcbrjtpncg"."described_lang", "__qti_zik7jovgsm"."doctype", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__qti_zik7jovgsm"."document_id", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__timeback_stored_5mv5s6qngh"."document_version", "__qti_zik7jovgsm"."element_type", "__qti_zik7jovgsm"."encoding_decl", "__qti_zik7jovgsm"."entry", "__qti_queries_lcbrjtpncg"."entry_file_target", "__qti_queries_lcbrjtpncg"."expression", "__qti_queries_lcbrjtpncg"."expression_attribute", "__qti_queries_lcbrjtpncg"."expression_node", "__qti_queries_lcbrjtpncg"."expression_operand", "__qti_queries_lcbrjtpncg"."feedback_ref", "__qti_queries_lcbrjtpncg"."feedback_ref_base_type", "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality", "__qti_queries_lcbrjtpncg"."field_identifier_bytes", "__qti_queries_lcbrjtpncg"."field_value_text", "__qti_zik7jovgsm"."file", "__qti_zik7jovgsm"."file_outside", "__qti_zik7jovgsm"."file_path", "__qti_queries_lcbrjtpncg"."filtered_section", "__qti_queries_lcbrjtpncg"."first_leaf", "__qti_queries_lcbrjtpncg"."forbidden_resource_type", "__qti_queries_lcbrjtpncg"."forward_branch_rule", "__qti_zik7jovgsm"."fragment_context_name", "__qti_zik7jovgsm"."fragment_context_ref", "__qti_zik7jovgsm"."fragment_feedback_name", "__qti_zik7jovgsm"."fragment_feedback_ref", "__qti_zik7jovgsm"."fragment_printed_name", "__qti_zik7jovgsm"."fragment_printed_ref", "__qti_zik7jovgsm"."fragment_scope", "__qti_zik7jovgsm"."fragment_template_name", "__qti_zik7jovgsm"."fragment_template_ref", "__qti_queries_lcbrjtpncg"."head_document", "__qti_queries_lcbrjtpncg"."head_qualifier_pair", "__qti_views_ilzlefydro"."header_token", "__qti_queries_lcbrjtpncg"."held_type", "__qti_queries_lcbrjtpncg"."hotspot_node", "__qti_zik7jovgsm"."hottext", "__qti_queries_lcbrjtpncg"."hottext_node", "__qti_queries_lcbrjtpncg"."id_binding", "__qti_views_ilzlefydro"."id_value", "__qti_views_ilzlefydro"."idref", "__qti_queries_lcbrjtpncg"."idref_target", "__qti_zik7jovgsm"."inclusion", "__qti_zik7jovgsm"."instance", "__qti_queries_lcbrjtpncg"."instance_document", "__qti_queries_lcbrjtpncg"."integer_aggregate", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_attribute", "__qti_queries_lcbrjtpncg"."interaction_node", "__qti_queries_lcbrjtpncg"."interpolated_lookup", "__qti_queries_lcbrjtpncg"."item_mapping", "__qti_queries_lcbrjtpncg"."item_mode", "__qti_queries_lcbrjtpncg"."item_read", "__qti_queries_lcbrjtpncg"."item_ref_category", "__qti_zik7jovgsm"."item_ref_document", "__qti_zik7jovgsm"."item_ref_href", "__qti_queries_lcbrjtpncg"."item_ref_resource", "__qti_queries_lcbrjtpncg"."item_ref_section", "__qti_queries_lcbrjtpncg"."item_ref_table", "__qti_zik7jovgsm"."item_ref_target", "__qti_zik7jovgsm"."item_ref_trait", "__qti_queries_lcbrjtpncg"."item_ref_trait_item", "__qti_queries_lcbrjtpncg"."item_scoped_reading", "__qti_queries_lcbrjtpncg"."item_template_default", "__qti_queries_lcbrjtpncg"."item_trait", "__qti_queries_lcbrjtpncg"."judged_placed_idref", "__qti_queries_lcbrjtpncg"."known_operand_base", "__qti_queries_lcbrjtpncg"."known_operand_cardinality", "__qti_queries_lcbrjtpncg"."label_use", "__qti_views_ilzlefydro"."lang_value", "__qti_queries_lcbrjtpncg"."late_submission", "__qti_queries_lcbrjtpncg"."least_choice_bound", "__qti_queries_lcbrjtpncg"."least_one_apply", "__qti_queries_lcbrjtpncg"."least_two_apply", "__qti_queries_lcbrjtpncg"."link_reading", "__qti_queries_lcbrjtpncg"."listed_identifier", "__qti_queries_lcbrjtpncg"."listed_lang", "__qti_queries_lcbrjtpncg"."listed_title", "__qti_zik7jovgsm"."literal", "__qti_zik7jovgsm"."literal_typed", "__qti_views_ilzlefydro"."located_template", "__qti_queries_lcbrjtpncg"."lookup_table_cardinality", "__qti_views_ilzlefydro"."lookup_value", "__qti_queries_lcbrjtpncg"."lookup_value_type", "__qti_views_ilzlefydro"."map_key", "__qti_queries_lcbrjtpncg"."map_key_type", "__qti_queries_lcbrjtpncg"."mapped_response_declaration", "__qti_queries_lcbrjtpncg"."mapping_base_type", "__qti_queries_lcbrjtpncg"."mapping_cardinality", "__qti_queries_lcbrjtpncg"."mastery_ceiling", "__qti_queries_lcbrjtpncg"."mastery_floor", "__qti_views_ilzlefydro"."mastery_value", "__qti_queries_lcbrjtpncg"."matched_identifier", "__qti_queries_lcbrjtpncg"."matched_title", "__qti_queries_lcbrjtpncg"."math_operand", "__qti_queries_lcbrjtpncg"."max_attempts", "__qti_queries_lcbrjtpncg"."max_time", "__qti_zik7jovgsm"."media", "__qti_queries_lcbrjtpncg"."min_time", "__qti_queries_lcbrjtpncg"."most_choice_bound", "__qti_queries_lcbrjtpncg"."most_one_argument", "__qti_queries_lcbrjtpncg"."most_two_argument_pair", "__qti_queries_lcbrjtpncg"."named", "__qti_queries_lcbrjtpncg"."named_item_ref", "__qti_zik7jovgsm"."namespace", "__qti_queries_lcbrjtpncg"."naming_item_ref", "__qti_zik7jovgsm"."node", "__qti_queries_lcbrjtpncg"."non_container_strings", "__qti_views_ilzlefydro"."normal_maximum", "__qti_views_ilzlefydro"."normal_minimum", "__qti_queries_lcbrjtpncg"."object_identifier", "__qti_queries_lcbrjtpncg"."one_tail_cardinality", "__qti_zik7jovgsm"."open_attribute", "__qti_zik7jovgsm"."open_attribute_entity", "__qti_zik7jovgsm"."open_element_name", "__qti_zik7jovgsm"."open_element_type", "__qti_queries_lcbrjtpncg"."open_name_node", "__qti_queries_lcbrjtpncg"."open_name_under_foreign", "__qti_queries_lcbrjtpncg"."open_type_node", "__qti_queries_lcbrjtpncg"."open_type_under_foreign", "__qti_queries_lcbrjtpncg"."operand_of", "__qti_queries_lcbrjtpncg"."other_vocabulary_type", "__qti_queries_lcbrjtpncg"."outside_feedback", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_item_ref", "__qti_queries_lcbrjtpncg"."packaged_template_default", "__qti_zik7jovgsm"."pci_module_form", "__qti_zik7jovgsm"."pi", "__qti_zik7jovgsm"."placed_binding", "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node", "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node", "__qti_zik7jovgsm"."placed_choice", "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext", "__qti_queries_lcbrjtpncg"."placed_choice_space_name", "__qti_zik7jovgsm"."placed_expression", "__qti_queries_lcbrjtpncg"."placed_expression_node", "__qti_queries_lcbrjtpncg"."placed_expression_site", "__qti_queries_lcbrjtpncg"."placed_filter", "__qti_zik7jovgsm"."placed_hottext", "__qti_zik7jovgsm"."placed_id", "__qti_queries_lcbrjtpncg"."placed_include_path", "__qti_queries_lcbrjtpncg"."placed_reference", "__qti_queries_lcbrjtpncg"."placed_reference_site", "__qti_queries_lcbrjtpncg"."placed_share_dominator", "__qti_zik7jovgsm"."placed_share_target", "__qti_queries_lcbrjtpncg"."placed_single_binding_most", "__qti_queries_lcbrjtpncg"."placed_single_response_gap", "__qti_queries_lcbrjtpncg"."placed_variable_base", "__qti_queries_lcbrjtpncg"."placed_variable_cardinality", "__qti_queries_lcbrjtpncg"."placed_variable_declaration", "__qti_zik7jovgsm"."placed_variable_ref", "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration", "__qti_views_ilzlefydro"."placed_variable_ref_node", "__qti_queries_lcbrjtpncg"."placed_weighted_variable", "__qti_queries_lcbrjtpncg"."pointer_parse", "__qti_queries_lcbrjtpncg"."prefixed_declaration", "__qti_queries_lcbrjtpncg"."prefixed_map_response", "__qti_queries_lcbrjtpncg"."prefixed_map_response_point", "__qti_queries_lcbrjtpncg"."printed_integer_base_type", "__qti_queries_lcbrjtpncg"."printed_integer_cardinality", "__qti_queries_lcbrjtpncg"."printed_variable_ref", "__qti_queries_lcbrjtpncg"."processing", "__qti_queries_lcbrjtpncg"."quotation_end", "__qti_views_ilzlefydro"."record_node", "__qti_queries_lcbrjtpncg"."record_set_value", "__qti_queries_lcbrjtpncg"."referable_name", "__qti_zik7jovgsm"."reference", "__qti_queries_lcbrjtpncg"."reference_lexical", "__qti_zik7jovgsm"."reference_path", "__timeback_stored_5mv5s6qngh"."reference_target", "__qti_zik7jovgsm"."referring_document", "__qti_queries_lcbrjtpncg"."required_parts", "__qti_queries_lcbrjtpncg"."required_ssml_property", "__qti_queries_lcbrjtpncg"."requirement_met", "__qti_queries_lcbrjtpncg"."resolved_branch_rule", "__qti_zik7jovgsm"."resource_document", "__qti_queries_lcbrjtpncg"."resource_file_document", "__qti_queries_lcbrjtpncg"."resource_file_outside", "__qti_queries_lcbrjtpncg"."resource_file_path", "__qti_zik7jovgsm"."resource_href", "__qti_zik7jovgsm"."resource_href_outside", "__qti_zik7jovgsm"."resource_href_path", "__qti_queries_lcbrjtpncg"."rooted_declaration", "__qti_queries_lcbrjtpncg"."scope_duration_read", "__qti_zik7jovgsm"."sd_decl", "__qti_queries_lcbrjtpncg"."section_replacement", "__qti_queries_lcbrjtpncg"."section_selection", "__qti_queries_lcbrjtpncg"."section_shuffle", "__qti_queries_lcbrjtpncg"."selection_without_replacement", "__qti_queries_lcbrjtpncg"."session_control", "__qti_queries_lcbrjtpncg"."set_cardinality", "__qti_queries_lcbrjtpncg"."set_field_name", "__qti_queries_lcbrjtpncg"."share_dominator", "__qti_zik7jovgsm"."share_fragment", "__qti_queries_lcbrjtpncg"."share_fragment_value", "__qti_queries_lcbrjtpncg"."share_source", "__qti_zik7jovgsm"."share_target", "__qti_queries_lcbrjtpncg"."single_binding_most", "__qti_queries_lcbrjtpncg"."single_response_gap", "__qti_queries_lcbrjtpncg"."site", "__qti_queries_lcbrjtpncg"."site_path", "__qti_zik7jovgsm"."site_target", "__qti_queries_lcbrjtpncg"."slider_bounds", "__qti_queries_lcbrjtpncg"."sole_reading", "__qti_zik7jovgsm"."srcset", "__qti_zik7jovgsm"."srcset_candidate", "__qti_queries_lcbrjtpncg"."srcset_form", "__qti_views_ilzlefydro"."ssml_value", "__qti_queries_lcbrjtpncg"."stimulus_ref", "__timeback_stored_5mv5s6qngh"."stored_content", "__qti_queries_lcbrjtpncg"."structure_node", "__qti_queries_lcbrjtpncg"."table_header", "__qti_queries_lcbrjtpncg"."template_processing", "__qti_queries_lcbrjtpncg"."template_ref", "__qti_queries_lcbrjtpncg"."template_ref_base_type", "__qti_queries_lcbrjtpncg"."template_ref_cardinality", "__qti_queries_lcbrjtpncg"."test_identifier_bytes", "__qti_queries_lcbrjtpncg"."test_member", "__qti_queries_lcbrjtpncg"."test_part", "__qti_queries_lcbrjtpncg"."test_root", "__qti_views_ilzlefydro"."text_idref", "__qti_zik7jovgsm"."text_reference", "__qti_zik7jovgsm"."text_reference_path", "__qti_queries_lcbrjtpncg"."text_reference_string_value", "__qti_queries_lcbrjtpncg"."tolerance_token", "__qti_queries_lcbrjtpncg"."trimmed_mark", "__qti_views_ilzlefydro"."typed_declaration_name", "__qti_queries_lcbrjtpncg"."typed_href", "__qti_queries_lcbrjtpncg"."typed_path", "__qti_queries_lcbrjtpncg"."typed_value_text", "__qti_queries_lcbrjtpncg"."unassembled_reference", "__qti_queries_lcbrjtpncg"."unclaimed_name", "__qti_queries_lcbrjtpncg"."unknown_operand_base", "__qti_queries_lcbrjtpncg"."unknown_tail_base", "__qti_queries_lcbrjtpncg"."unplaced_include", "__qti_queries_lcbrjtpncg"."unread_type_href", "__qti_queries_lcbrjtpncg"."untargeted_item_ref", "__qti_queries_lcbrjtpncg"."untyped_unweighted", "__qti_queries_lcbrjtpncg"."untyped_weighted", "__qti_queries_lcbrjtpncg"."unweighted_read", "__qti_queries_lcbrjtpncg"."usage_value_base_type", "__qti_queries_lcbrjtpncg"."variable_mapping", "__qti_zik7jovgsm"."variable_ref", "__qti_views_ilzlefydro"."variable_ref_node", "__timeback_stored_5mv5s6qngh"."version_body", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_repair", "__timeback_stored_5mv5s6qngh"."version_source", "__qti_queries_lcbrjtpncg"."weight_value", "__qti_queries_lcbrjtpncg"."weighted_base_type", "__qti_queries_lcbrjtpncg"."weighted_read", "__qti_queries_lcbrjtpncg"."weighted_variable", "__qti_zik7jovgsm"."xml_decl", "__qti_zik7jovgsm"."__stored_3fiky4gm7a", "__qti_zik7jovgsm"."__stored_vdjlg4vpv3", "__qti_zik7jovgsm"."__stored_qcgiil4f3d", "__qti_zik7jovgsm"."__stored_nh7a5cdz7o", "__qti_zik7jovgsm"."__stored_qf3cptxxvh", "__qti_zik7jovgsm"."__stored_ohlpeldkpz", "__qti_zik7jovgsm"."__stored_uyavzqyevt", "__qti_zik7jovgsm"."__stored_mxorygp657", "__qti_zik7jovgsm"."__stored_pn2sih4mor", "__qti_zik7jovgsm"."__stored_koq3hfwawd", "__qti_zik7jovgsm"."__stored_hrhpyytjmi", "__qti_zik7jovgsm"."__stored_pgqakrpri5", "__qti_zik7jovgsm"."__stored_a5vj5j7pb5", "__qti_views_ilzlefydro"."__stored_v5nalwpm5d", "__qti_zik7jovgsm"."__stored_aqh462ydes", "__qti_zik7jovgsm"."__stored_5dvcettgny", "__qti_zik7jovgsm"."__stored_q74lsp5jzo", "__qti_zik7jovgsm"."__stored_idmrkf5ghq", "__qti_zik7jovgsm"."__stored_lumtejrq75", "__qti_zik7jovgsm"."__stored_f36bkybctw", "__qti_zik7jovgsm"."__stored_k7znjcpjds", "__qti_zik7jovgsm"."__stored_f2s3khkp7r", "__qti_zik7jovgsm"."__stored_qfhan7og7x", "__qti_zik7jovgsm"."__stored_u2cm65cpvc", "__qti_zik7jovgsm"."__stored_gkwdduv3nu", "__qti_views_ilzlefydro"."__stored_4ty3zztp4v", "__qti_zik7jovgsm"."__stored_np4i3lo5ff", "__qti_zik7jovgsm"."__stored_epiw23224k", "__qti_zik7jovgsm"."__stored_5tuhn3hwjm", "__qti_zik7jovgsm"."__stored_sljr23ydou", "__qti_views_ilzlefydro"."__stored_dwuzv2t2s4", "__qti_zik7jovgsm"."__stored_wmtgfbeqwt", "__qti_zik7jovgsm"."__stored_hic2bxgb73", "__qti_zik7jovgsm"."__stored_t6kbbtymfz", "__qti_zik7jovgsm"."__stored_5dfdxl3rgs", "__qti_zik7jovgsm"."__stored_puivfaknh3", "__qti_zik7jovgsm"."__stored_z6inowgpsd", "__qti_zik7jovgsm"."__stored_zz5tr5n4sc", "__qti_zik7jovgsm"."__stored_jnjytnmljb", "__qti_zik7jovgsm"."__stored_adz2fhkubw", "__qti_zik7jovgsm"."__stored_v7azdzikw3", "__qti_zik7jovgsm"."__stored_cjqjpgnsgw", "__qti_zik7jovgsm"."__stored_6hjnsrhrip", "__qti_zik7jovgsm"."__stored_w3wjprfxns", "__qti_zik7jovgsm"."__stored_2sei67lavg", "__qti_zik7jovgsm"."__stored_b46ioro755", "__qti_views_ilzlefydro"."__stored_arpuyjgexo", "__qti_zik7jovgsm"."__stored_odstn7sskl", "__qti_zik7jovgsm"."__stored_bomeazfkcw", "__qti_zik7jovgsm"."__stored_lhm4wks4rb", "__qti_views_ilzlefydro"."__stored_nc7hag6mm4", "__qti_zik7jovgsm"."__stored_cicfkxa56f", "__qti_zik7jovgsm"."__stored_fa4vdgfnh3", "__qti_zik7jovgsm"."__stored_vkanncse3r", "__qti_zik7jovgsm"."__stored_vkevvelwaz", "__qti_zik7jovgsm"."__stored_joqsbwrcsk", "__qti_zik7jovgsm"."__stored_4fksllzb7i", "__qti_zik7jovgsm"."__stored_vxox6hnf4w", "__qti_zik7jovgsm"."__stored_vbmttbrmbl", "__qti_zik7jovgsm"."__stored_hv3knshf6m", "__qti_zik7jovgsm"."__stored_rglmx7wdhx", "__qti_zik7jovgsm"."__stored_arazacmey4", "__qti_zik7jovgsm"."__stored_7etqq4qb2s", "__qti_zik7jovgsm"."__stored_jojsdioyj2", "__qti_zik7jovgsm"."__stored_pa2m23rjzr", "__qti_zik7jovgsm"."__stored_iodrg62tzt", "__qti_zik7jovgsm"."__stored_q4xaxcuqet", "__qti_zik7jovgsm"."__stored_jsjn4wf6ok", "__qti_zik7jovgsm"."__stored_puu3yyhqhn", "__qti_zik7jovgsm"."__stored_42w3z4t2jo", "__qti_zik7jovgsm"."__stored_sgu3zmcait", "__qti_zik7jovgsm"."__stored_c6dllfmsyj", "__qti_views_ilzlefydro"."__stored_upl7stcccm", "__qti_zik7jovgsm"."__stored_mjpbisa54u", "__qti_zik7jovgsm"."__stored_az2gvz2stc", "__qti_zik7jovgsm"."__stored_h3l4utpjso", "__qti_zik7jovgsm"."__stored_tq54leu3a6", "__qti_zik7jovgsm"."__stored_rmd3hrgsys", "__qti_zik7jovgsm"."__stored_m3sty2ie6y", "__qti_zik7jovgsm"."__stored_5w5yazkjtd", "__qti_zik7jovgsm"."__stored_ph252rfuwf", "__qti_zik7jovgsm"."__stored_2vdquj2w6c", "__qti_zik7jovgsm"."__stored_jaijllsr3i", "__qti_zik7jovgsm"."__stored_j62swhisrb", "__qti_zik7jovgsm"."__stored_id2ts33dsd", "__qti_views_ilzlefydro"."__stored_x5dymf4xlw", "__qti_zik7jovgsm"."__stored_3qzg5k4v4l", "__qti_zik7jovgsm"."__stored_2hris7xmn6", "__qti_zik7jovgsm"."__stored_4q7od6lyru", "__qti_views_ilzlefydro"."__stored_tzslpwnj2k", "__qti_zik7jovgsm"."__stored_gmzfcvvmca", "__qti_zik7jovgsm"."__stored_rsqid7kfxa", "__qti_zik7jovgsm"."__stored_cbf7syi4wf", "__qti_zik7jovgsm"."__stored_dazhnb5n4v", "__qti_zik7jovgsm"."__stored_bosu3vnrle", "__qti_zik7jovgsm"."__stored_bdrunrg7db", "__qti_zik7jovgsm"."__stored_j2psshzbvu", "__qti_views_ilzlefydro"."__stored_niuxmex2kr", "__qti_views_ilzlefydro"."__stored_m3xkmvizwe", "__qti_zik7jovgsm"."__stored_bctoqz3r3h", "__qti_zik7jovgsm"."__stored_dide3fsb7t", "__qti_zik7jovgsm"."__stored_tovywjuq6s", "__qti_zik7jovgsm"."__stored_bzowrte3qk", "__qti_zik7jovgsm"."__stored_2lpmun5lb2", "__qti_zik7jovgsm"."__stored_3fgx72exbo", "__qti_zik7jovgsm"."__stored_dmlqgqm2ab", "__qti_zik7jovgsm"."__stored_zzemifpnlc", "__qti_zik7jovgsm"."__stored_24d624gbs6", "__qti_zik7jovgsm"."__stored_zor625s6a5", "__qti_zik7jovgsm"."__stored_h6vltv4fkj", "__qti_zik7jovgsm"."__stored_ajhvag4f2j", "__qti_zik7jovgsm"."__stored_os36ekvqel", "__qti_zik7jovgsm"."__stored_2bfyrbjgke", "__qti_zik7jovgsm"."__stored_mtjqqbre2f", "__qti_views_ilzlefydro"."__stored_y2ntmbbdzx", "__qti_zik7jovgsm"."__stored_5df4tith6y", "__qti_zik7jovgsm"."__stored_vwutl2gegz", "__qti_zik7jovgsm"."__stored_3kngvfy6sq", "__qti_zik7jovgsm"."__stored_ce47dukqub", "__qti_zik7jovgsm"."__stored_fvh7hy5hyp", "__qti_zik7jovgsm"."__stored_s4imzhh3mb", "__qti_views_ilzlefydro"."__stored_xywtpuprtw", "__qti_zik7jovgsm"."__stored_puu7ctmdc7", "__qti_zik7jovgsm"."__stored_fewny2k55p", "__qti_zik7jovgsm"."__stored_63r6mhm7hj", "__qti_views_ilzlefydro"."__stored_avwdg7gkt6", "__qti_zik7jovgsm"."__stored_loibagnxdd", "__qti_zik7jovgsm"."__stored_pwcuhkthfd", "__qti_zik7jovgsm"."__stored_exqdx6ompx", "__qti_zik7jovgsm"."__stored_kumt73gk3w", "__qti_zik7jovgsm"."__stored_qt3nju445v", "__qti_zik7jovgsm"."__stored_ahfp3ns6kl", "__qti_views_ilzlefydro"."__stored_manxpmmuhf", "__qti_zik7jovgsm"."__stored_jukl4mnhey", "__qti_zik7jovgsm"."__stored_p3eua6wyjj", "__qti_zik7jovgsm"."__stored_nuzrlo5nmp", "__qti_zik7jovgsm"."__stored_bvsi3sugha", "__qti_zik7jovgsm"."__stored_xf6blrvllq", "__qti_zik7jovgsm"."__stored_gmi4tzxnum", "__qti_zik7jovgsm"."__stored_synqwn3jaf", "__qti_zik7jovgsm"."__stored_md6goxhom7", "__qti_zik7jovgsm"."__stored_4xcrb22bb6", "__qti_zik7jovgsm"."__stored_f4xv5taxfd", "__qti_zik7jovgsm"."__stored_mt437mxjsu", "__qti_zik7jovgsm"."__stored_ta6gwm27lw", "__qti_zik7jovgsm"."__stored_zi7rer4pcy" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__attribute_name_bits_416_thr6i6sipt", "qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."__domain_4rhue24ldm", "qti"."__flag_bits_16_llpdtzgaon", "qti"."__node_kind_bits_648_lh43fw4nuo", "qti"."__param_identifier_dthpwtwmrz", "qti"."__param_name_hkt3umcwir", "qti"."__param_package_x2q2rnio65", "qti"."__position_bits_312_cnr3fptmz4", "qti"."__sha256", "qti"."__text_223td4tbse", "qti"."__text_2fy5cc2ijc", "qti"."__text_3fq3rshdx3", "qti"."__text_3fy6uzee3n", "qti"."__text_3sdwaf7vmb", "qti"."__text_4o7nk3jweb", "qti"."__text_7jjymam5jm", "qti"."__text_cvpaobkoz2", "qti"."__text_dajlz5hg7a", "qti"."__text_dm2l5vhgp4", "qti"."__text_dt5qikb4qs", "qti"."__text_e4spy6kqaw", "qti"."__text_e6y4vaj7u5", "qti"."__text_f5ow6cy4fx", "qti"."__text_fjwkv6dxzn", "qti"."__text_foldm32agp", "qti"."__text_ixxkfddqfd", "qti"."__text_jxk56jn7en", "qti"."__text_jzxnpoi7tj", "qti"."__text_lnwt7qfxxr", "qti"."__text_m67ef6lq5w", "qti"."__text_mcueyxbyk2", "qti"."__text_nfhpekbuuu", "qti"."__text_ng25qxu2f6", "qti"."__text_nx6255nfvy", "qti"."__text_ox4j3tam4d", "qti"."__text_rq2ysxttxs", "qti"."__text_rxh6ocower", "qti"."__text_s7qrhtuwjx", "qti"."__text_tsfpjmgf3u", "qti"."__text_tzihyuldpd", "qti"."__text_uh6g5r4ep5", "qti"."__text_up2aeveg7g", "qti"."__text_v36drrwyfb", "qti"."__text_viybvx6n34", "qti"."__text_vttzlnodyb", "qti"."__text_wtbjlhpzef", "qti"."__text_ys6ojykrnq", "qti"."__text_ytt2xajlfn", "qti"."__text_yxfg323diw", "qti"."__value_base_bits_16_7t6pwwxbsh", "qti"."__value_cardinality_bits_8_mma4mwhphy", "qti"."adaptive_ref_role", "qti"."adaptive_refusal_cause", "qti"."admission_map", "qti"."align_class", "qti"."align_direction", "qti"."align_state", "qti"."align_turn", "qti"."attribute_model", "qti"."attribute_name", "qti"."attribute_slot", "qti"."base_type", "qti"."bound_facet", "qti"."bound_zero", "qti"."built_in", "qti"."cardinality", "qti"."cn_base", "qti"."cn_part", "qti"."cn_part_form", "qti"."cn_type", "qti"."content_model", "qti"."data_ssml_text", "qti"."declaration_kind", "qti"."document_type", "qti"."domain_primitive", "qti"."entry_body", "qti"."entry_kind", "qti"."flag", "qti"."follow_set", "qti"."governor", "qti"."href_scope", "qti"."identity", "qti"."include_set", "qti"."item_trait_kind", "qti"."language", "qti"."navigation_mode", "qti"."node_kind", "qti"."pci_module_source", "qti"."position", "qti"."reference_form", "qti"."reference_resolution", "qti"."reference_spelling", "qti"."resource_type", "qti"."shared_model", "qti"."site_placement", "qti"."submission_mode", "qti"."symbol_set", "qti"."type_name", "qti"."unplaced_cause", "qti"."use", "qti"."value_base", "qti"."value_cardinality", "qti"."value_domain", "qti"."white_space", "qti"."xml_declaration", "qti"."xml_declaration_form", "qti"."xml_standalone", "timeback_stored"."content_form", "timeback_stored"."document_kind", "timeback_stored"."slot_encoding", "timeback_stored"."standing", "timeback_stored"."version_content" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_views" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_views" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_queries" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "qti_queries" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback_stored" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback_stored" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "timeback" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TYPES FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__ledger_file_name" FROM PUBLIC;

COMMENT ON SCHEMA "__qti_zik7jovgsm" IS 'whole views of schema qti';

COMMENT ON SCHEMA "__qti_queries_lcbrjtpncg" IS 'whole views of schema qti_queries';

COMMENT ON SCHEMA "__qti_views_ilzlefydro" IS 'whole views of schema qti_views';

COMMENT ON SCHEMA "__timeback_zw7r6qzfuf" IS 'whole views of schema timeback';

COMMENT ON SCHEMA "__timeback_stored_5mv5s6qngh" IS 'whole views of schema timeback_stored';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3fiky4gm7a" IS 'whole view of stored canonical relation 070de5cd49e133d092858ff2fd87efccbbc8360f1638b68bfdcdb1d7ccf1fd75';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vdjlg4vpv3" IS 'whole view of stored canonical relation 078503946206559f8f58a0091274f9bf76542e2a974802258d2a7e0d7205ee31';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_qcgiil4f3d" IS 'whole view of stored canonical relation 0a82efc8de517fc63e28d8695340334f9f682d21914ed01a15474c9e7d00f1ec';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_nh7a5cdz7o" IS 'whole view of stored canonical relation 0c51f48a4d035099670ff1f65378665dacc8d2d5c8d9bce57cf2a4d47a9e0c65';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_qf3cptxxvh" IS 'whole view of stored canonical relation 0e3f85f0d1f678d5a9a882b69be92428b462a392399825f116126ad47bd2a637';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ohlpeldkpz" IS 'whole view of stored canonical relation 0e596b5fef0a04348efde14fe5efcdaa787677812cf0afdf451defcee98c340b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_uyavzqyevt" IS 'whole view of stored canonical relation 0ed8119c200a5618d1eb4ae45cc163f24d24925c9b6b51ba46fb01385f157564';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_mxorygp657" IS 'whole view of stored canonical relation 0f1fbe01932d961e5c29a72649789b3a3be6722f6c5fe60c8ea4ee0ef83d02e3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_pn2sih4mor" IS 'whole view of stored canonical relation 1063bd7e1071091e81315b95ece484c2fa37a099e0debf237134458210f03966';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_koq3hfwawd" IS 'whole view of stored canonical relation 108abba2dc07a8173ed89843fb5c674198f1e5f1a6eaf1f01cc983df9f07d6d3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_hrhpyytjmi" IS 'whole view of stored canonical relation 10c49e18d8c0db9f05f28d2b2a953f8215e4d8cfb6099bef151b95522970b231';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_pgqakrpri5" IS 'whole view of stored canonical relation 1219c1cc169bb218095e3c5f396a1bcc7f426c1521e439acf4731cc94cb87a0c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_a5vj5j7pb5" IS 'whole view of stored canonical relation 144cfa63fd33dfbbed0f654a46cc70eebed7dd0b07395809c9b46435a54c85f9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_aqh462ydes" IS 'whole view of stored canonical relation 175d165ca80d09184a85c86f56ace53407337d8eec154fd4ce92f9d3e3df999c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5dvcettgny" IS 'whole view of stored canonical relation 17d7ec1f7db7f55fe4206b62d2e2f8a91098aee486632746dd544b23dadbf7b5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_q74lsp5jzo" IS 'whole view of stored canonical relation 1907c72bffca69e73a784302ec5755302289a9feeb13a59a655f82c24af3e708';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_idmrkf5ghq" IS 'whole view of stored canonical relation 1a462196a31f01ac3af9a894d9932b392b42ecfbaa030da7fdec24f57e8e1d2a';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_lumtejrq75" IS 'whole view of stored canonical relation 1a508d62104b15143d3eece1786511c1ae0a24c8cf9c15fe6b883c7c65726784';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_f36bkybctw" IS 'whole view of stored canonical relation 1ca7456fa98dbe32471fa3d890220e623fdee7013cdd13c61522c03171c33a05';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_k7znjcpjds" IS 'whole view of stored canonical relation 1eb7903025caa9fd609dd8e361d2f7e3a5b76c35e0a5c61a4b07a461c853cd2d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_f2s3khkp7r" IS 'whole view of stored canonical relation 23601c6a4e39543efb083dde52c064cf8eac5109cca2ac89bef684ec542e4dc8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_qfhan7og7x" IS 'whole view of stored canonical relation 28ee3d42ad63214d16afd54e673f730b7a2b16ef0b435fe93a966bd7fa83b9b3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_u2cm65cpvc" IS 'whole view of stored canonical relation 29bc417740c567e85fe281d6928c5b7060600d4cecc0287f4ccde49fdbab28c5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_gkwdduv3nu" IS 'whole view of stored canonical relation 2b2103ab8a9a0237d1190df0ce54f416dca0312eb693813b0bea51eedb285d77';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_np4i3lo5ff" IS 'whole view of stored canonical relation 2fcbceb28b4e36a5df25d2ac25b072de3f1ec86158d854954ff21856efbdc71b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_epiw23224k" IS 'whole view of stored canonical relation 32a2ad9e2ff9a5fac8140bcd53000a39e176463da70eabeb381b04cbd26a90d3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5tuhn3hwjm" IS 'whole view of stored canonical relation 351a0739ae3d1724cce0fa156887d9934255b85773db0a25af0991089082adc9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_sljr23ydou" IS 'whole view of stored canonical relation 381746e706aafc688834ea1e4ee0aae7b6818faae415cbb57c546f681cf0316d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_wmtgfbeqwt" IS 'whole view of stored canonical relation 3be6828d5b43bc7d43a5bd6020f0af64fafe4d3f54a12dc17be5163de88d5ca1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_hic2bxgb73" IS 'whole view of stored canonical relation 3c57ee70dc5025ccd69cbfab6f9950e09259ec4cda4744c5c40a8b1e07e4683f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_t6kbbtymfz" IS 'whole view of stored canonical relation 406b2cd11966caece8d27ffef33ebb3e3f1c808e26b83145dd5c88a3c67e0a89';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5dfdxl3rgs" IS 'whole view of stored canonical relation 41d7bd4722a7573f2d1e62ecfc9fe4ef134ebba49be1a70a56f1b28131eb2ff8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_puivfaknh3" IS 'whole view of stored canonical relation 42736afb1bd262086639aa14e7a71bb7b6b1e688eefefaf8f82d47180a722c80';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_z6inowgpsd" IS 'whole view of stored canonical relation 42cfbbee776e9dba8c92650d75afd3bf0b749cc5209ea3b0c4b2506ff50c7764';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_zz5tr5n4sc" IS 'whole view of stored canonical relation 4524f007bdf138d24d5079a4c0fd8e94a7203e750b1368a2211a22364cafc20c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jnjytnmljb" IS 'whole view of stored canonical relation 4526e446f009131f10d461d079f3b0c04f14d9bc87374993ab6a90245998d8a9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_adz2fhkubw" IS 'whole view of stored canonical relation 45d751f1aeed308e692d4baef626888491209984f2802b732b0bb6f8d765e07b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_v7azdzikw3" IS 'whole view of stored canonical relation 462230012a53e76bfd9c23b0c3966644749570a2402707512bf8a68672b08504';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_cjqjpgnsgw" IS 'whole view of stored canonical relation 4870b77299b31e6d2ade94355b4800b0aca33d2f388eebb1f2bc9c865f822f5c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_6hjnsrhrip" IS 'whole view of stored canonical relation 48ce4fa31898a9162fcab60ac2a1406f4eb1ee7b4966628a0aae1baccddbaecb';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_w3wjprfxns" IS 'whole view of stored canonical relation 4b6704d6dba52a6e4345321d1cb92c80998db85b015edfbe2f71677c7bed9327';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2sei67lavg" IS 'whole view of stored canonical relation 4d1c5a1a3d181a9806a95c76f47ef128f16ec757a9fbe0d559ef44fd4b03f312';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_b46ioro755" IS 'whole view of stored canonical relation 4ed06fece73805ee1fe163a57e1ed3c3ec4800d4a3526bd2d43764e35ae11206';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_odstn7sskl" IS 'whole view of stored canonical relation 54ad7308d3b6e841dbb8fe5ea0604165507ce73cb13acedb41dac6394590c9ae';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bomeazfkcw" IS 'whole view of stored canonical relation 54f472779d1e1ba3525fc0cab8b0f80caa658bdd3e041e505001a359b0ea14d7';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_lhm4wks4rb" IS 'whole view of stored canonical relation 55b57c7d6fe9d989cf3671fa06806a4e0cf45f1654029a7adcbdc959af2fef3e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_cicfkxa56f" IS 'whole view of stored canonical relation 58ee869ab4c8cec1fecb0de4a242bfb8b30decec7e3ffb7f73cc75b702b321f8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_fa4vdgfnh3" IS 'whole view of stored canonical relation 59c0203fae89dad8f234ffd8b363556f69f5a8373107688c41ec2af2c4b6b6c9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vkanncse3r" IS 'whole view of stored canonical relation 5de0144971f4221710b6c44b7bec4c128775523d244a3cbcc30870d909f572d1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vkevvelwaz" IS 'whole view of stored canonical relation 5f4db8908a62e27183a196f1dc029215c65c0e496bdc8382f5abcd98ef55e71a';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_joqsbwrcsk" IS 'whole view of stored canonical relation 620364afe09375f01a864a15a9650427ed9a22e27e93056f42bfd02dc3de7b46';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_4fksllzb7i" IS 'whole view of stored canonical relation 64ac24ac9c9c199eb6dae0ae6b7a7a6815e56df5cbd21d9b913101aa43a61cd1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vxox6hnf4w" IS 'whole view of stored canonical relation 67a4215f90fb8cf799c74dd344ba4f40e38d78f0722031707b75487fa1074b06';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vbmttbrmbl" IS 'whole view of stored canonical relation 67f3d53461f62914b267a64853d7d3f7fc8bb64171e4bf9e8268767cad65498d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_hv3knshf6m" IS 'whole view of stored canonical relation 681085fa822dfc47a0f9ef6b8ff08d76b3513088f0ebfa69b5ea8d74c9e585a8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_rglmx7wdhx" IS 'whole view of stored canonical relation 6bac12eeadef1bd0f14ae454520913164d8eac40d8298aa9c53d47be2368ddbf';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_arazacmey4" IS 'whole view of stored canonical relation 6bba186ae1c572c457986f9b41c9f1c89995c83a4e9ef94d3630feda25b76400';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_7etqq4qb2s" IS 'whole view of stored canonical relation 6f171c4180b1c940275f5dd928ba48909a553a8a11ec901b8f0db771fca09c3b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jojsdioyj2" IS 'whole view of stored canonical relation 6fdabda39ecd35f02b52a2365286ae865325267dfafe52c180e2ac58e2fc7686';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_pa2m23rjzr" IS 'whole view of stored canonical relation 72659c35d858333a6907d9392dc5f2a5ba509ea7091995be58793371d7515fdd';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_iodrg62tzt" IS 'whole view of stored canonical relation 72fb669dbe3c6c460a18087a2b8495513d7f52c9efbfa18b0d70fb0cf7baab4e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_q4xaxcuqet" IS 'whole view of stored canonical relation 735803d8b4b2364ae341a5ca93a75fb2429180ad180171555ffa8f62a3c0c796';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jsjn4wf6ok" IS 'whole view of stored canonical relation 7491ce8515385b264e9c14ed060a0efaad2cfe1e45828a4e217c4986127aa1e0';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_puu3yyhqhn" IS 'whole view of stored canonical relation 768b6dc5b41a281d2bee3987467e9bba1316d41a24e356974717438c0b9fb5e5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_42w3z4t2jo" IS 'whole view of stored canonical relation 7765447960467b34086a1567b485e201ced48a0822546bdcab315babdff57cae';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_sgu3zmcait" IS 'whole view of stored canonical relation 779810cc2041ae5b7ea1f2b3fda448b8ebbe5e02fbab646d75f4e5f84ff5f642';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_c6dllfmsyj" IS 'whole view of stored canonical relation 7b29f5c255943e7c05e91fe0ca0b074368ea7ec9e47d18c3f2d2428135881d51';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_mjpbisa54u" IS 'whole view of stored canonical relation 7f0caac233d125c5c5066d6c603285a48d452f2d28af41d41ef38aa6c7839b62';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_az2gvz2stc" IS 'whole view of stored canonical relation 805537673ec84b0cf38e1eba5eb671f6958b64b4208b9d986b38f69f3f50e42f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_h3l4utpjso" IS 'whole view of stored canonical relation 81039bfe9742adb55bae75d9c0194e0279d1af6ea049ad9994ab9bd1fafff051';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_tq54leu3a6" IS 'whole view of stored canonical relation 8335f0305967dafa4aadc60f63d5e28e68aeee7871f2545ddace68d668b7ba8c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_rmd3hrgsys" IS 'whole view of stored canonical relation 83fbbe5f4dab65a53ee096e3e55bd37f04e838d3aee7339ab827e61f95543630';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_m3sty2ie6y" IS 'whole view of stored canonical relation 84b386be6453fb895d6bf731c63698f6070f26f1d2c3cf3657a6eb735d95f0fa';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5w5yazkjtd" IS 'whole view of stored canonical relation 8a8e302278506c8aa7c46a1f46acd962cadb0490014f93168d6425c609dfe81c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ph252rfuwf" IS 'whole view of stored canonical relation 8e659ce096314106a460d55ffef21007c25ee225ca178a03b6c933835c332f48';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2vdquj2w6c" IS 'whole view of stored canonical relation 8fa2526e01b8689af87cee9b08bac7c0b5c3364b7afb394cb1b03138ff20c19f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jaijllsr3i" IS 'whole view of stored canonical relation 9051c7764729ab20ac78bb4f9f55e0ca09779ace5fa30c12cea79b8c13a78c75';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_j62swhisrb" IS 'whole view of stored canonical relation 928856d8cb3c6f518780982b5b300e3160197158745e6850be75a0670060a3c3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_id2ts33dsd" IS 'whole view of stored canonical relation 9540e39a5bcc8b9a5383cca6888467cd451d7bec7cb5a9fd7e29570f6d10a0a4';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3qzg5k4v4l" IS 'whole view of stored canonical relation 99bc59f5e111645553596df080ed8b3a3704aa82a9b8c417d67327c96a4bbfe2';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2hris7xmn6" IS 'whole view of stored canonical relation 9f9d352f9d8e0d130571c81a7214929b6d9fad7dd3dbd72fd850c6e5f62f3fa4';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_4q7od6lyru" IS 'whole view of stored canonical relation a1377ff99c1f55eb10e993360bd9aa512ca5a32d95150fc5cbf4c3c3a2b33e1b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_gmzfcvvmca" IS 'whole view of stored canonical relation a30ac70fa98c490a44581abc41b2be4f8385ab083cac59e040a420c42de27173';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_rsqid7kfxa" IS 'whole view of stored canonical relation a3fa818be096bbee8071c6e56f4de7636b19c5f50b8628369c0633decf163480';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_cbf7syi4wf" IS 'whole view of stored canonical relation a42c9d1ad1825cd1251f94dbfa7c5d03bea262b7beb70fb96ee00a3f88ab282f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_dazhnb5n4v" IS 'whole view of stored canonical relation a4a2d5c8d85acc8bfbe7e95e425d5e1427bfaf4b2251434b9eee21d47379a6f8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bosu3vnrle" IS 'whole view of stored canonical relation a5721b74b6e4a3d3a94c41701251d2cd70bb8ded4114584bbc857cfb2912783d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bdrunrg7db" IS 'whole view of stored canonical relation a5d1998afde6e1ed89aa5e235b21296a1cc23917558b72c735d4988da5bce370';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_j2psshzbvu" IS 'whole view of stored canonical relation ac3aebe28a5738bf78072aac2849eb28c1052f95f7d20f0357907737350e9b3e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bctoqz3r3h" IS 'whole view of stored canonical relation ae7c6312514a01a8863f8d19b09ff56b5898adce4028610c30fdc060640f927c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_dide3fsb7t" IS 'whole view of stored canonical relation aebf2774cdb8a65f655a50cdcfffdf4335afdf5b08343ba2aa4cabe5668d842f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_tovywjuq6s" IS 'whole view of stored canonical relation b15216e574000d0b3461fe6a67c6af86421bc37e78622a2a7db452057be41564';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bzowrte3qk" IS 'whole view of stored canonical relation b1acaef0e37971487fab9c4973e9b2ddfb2a5a20e41bf0a5bcb25ecd795473c5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2lpmun5lb2" IS 'whole view of stored canonical relation b27ab4881a632e974897a5870f3f0d934a0c59fef3f79a1b73ea8fe0e35dc3e8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3fgx72exbo" IS 'whole view of stored canonical relation b4030d67f7e59441b911ad2270b0a5167d6b66bc2510bd41a96cc23a91883d5f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_dmlqgqm2ab" IS 'whole view of stored canonical relation b4d296f705449d1993e0a45efaed31104704dbfa6dbbb73d2a2dfc021148d9d5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_zzemifpnlc" IS 'whole view of stored canonical relation b9c1e5913a4d6476314244b8b1059cfdcd269f61c6c94ebc7db43a32f1b642a1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_24d624gbs6" IS 'whole view of stored canonical relation bc5f53679eca03f240c175131b69da16e9253f0b6e49b1fa238c696727bc8508';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_zor625s6a5" IS 'whole view of stored canonical relation bc63273c36719d54e3be621a2756441f87aef67b9ccc0acf860eb020d336ab52';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_h6vltv4fkj" IS 'whole view of stored canonical relation bcc78af9b516e13a211cd597037a1f17cee1ef7295c33c78dcf24b5111d8f7fe';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ajhvag4f2j" IS 'whole view of stored canonical relation bff10aca016a883aa8f54cf4bfac1e733fb682ce9434df12218e4d8dda8b6281';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_os36ekvqel" IS 'whole view of stored canonical relation cc611767a31977d47da4957670b37a257c5565d99e593abd1aa56558394cb88f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2bfyrbjgke" IS 'whole view of stored canonical relation cd5e7dd0d7408e5caaacddb56769b9e9f15c3ef4345bc8d1511e1bd56871669d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_mtjqqbre2f" IS 'whole view of stored canonical relation ce5e862cf25cb798ccc94ae54b5bff491fb05e08ccb2c1fcac928d8bcbaf4100';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5df4tith6y" IS 'whole view of stored canonical relation cf9e37a8ddfcfa73868e75d9eeda6ebd56cf27e5507907211c10f980d82004c3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vwutl2gegz" IS 'whole view of stored canonical relation d14c58530bc0c27bc3d88d7ec4c205e7752c8762bb202cb788c2e30b67b8b843';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3kngvfy6sq" IS 'whole view of stored canonical relation d41a80ae7bd8fa14f132c97d295811d5e4a6e8d0acd14283443976169113ddd4';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ce47dukqub" IS 'whole view of stored canonical relation d5d700ae6c1a0aea3aedc058fd46847685162f3c05fceee7c57981150e6bd27c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_fvh7hy5hyp" IS 'whole view of stored canonical relation d715afbe757c3d699706c0331118202e745b52f7ff54ebb95f908d5b80537ee0';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_s4imzhh3mb" IS 'whole view of stored canonical relation d80ba521217a5ab01561ace4437bd6a8fec8009e48b18762ba5107a8ab625ac5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_puu7ctmdc7" IS 'whole view of stored canonical relation daffb3b4fe538d48f7ec8dd1e84a77dcb8d444d9ab33c1c6ead5a033fe8942e3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_fewny2k55p" IS 'whole view of stored canonical relation df427b9e50c3344febfe6a87a6158fd22b2ea0f1f0e26dd04d0fe1d64b36db4f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_63r6mhm7hj" IS 'whole view of stored canonical relation e1417346283e1d37b4c90c7d04aabe32774c82155f469d2e31bda766837b53fe';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_loibagnxdd" IS 'whole view of stored canonical relation e311bdfe3ddd75c9dfa425574dfd34c49b9d0822fd9199b571ebb882ea6b2f09';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_pwcuhkthfd" IS 'whole view of stored canonical relation e6e2d66c7c831666d9f25d8412b7a754428b13778cf4ac2557e0c8cc3d8c125e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_exqdx6ompx" IS 'whole view of stored canonical relation e8e626d49cc3ddc784d321f12e3dd0ca5a17ce72f951d3c5e3b147c12ac49675';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_kumt73gk3w" IS 'whole view of stored canonical relation ea9017f0f1e0f34e43124d35cae79786ebc33c81461498bb1dba5fce2bf72ac4';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_qt3nju445v" IS 'whole view of stored canonical relation ed4bde5432282be90ef6d9c2d1147117fdc17c6591a47de752bf772dc11bbfca';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ahfp3ns6kl" IS 'whole view of stored canonical relation ed5dc370034c1777e2cf231e35b7c3d4c2de7196f6ef08fe115df906d2c61771';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jukl4mnhey" IS 'whole view of stored canonical relation efbafd0818f86013c6af0c45a0af82fcbb09b67b3763e8da56d32381aa079e56';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_p3eua6wyjj" IS 'whole view of stored canonical relation f0114ddf5bec01b39024654a40a5bd0d76848a3defe0fcf113081f71075d58ea';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_nuzrlo5nmp" IS 'whole view of stored canonical relation f2857bd2649c79ad52bf21ff38cf85ef1da3e85c4ad2399faffa26c9fb310aed';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bvsi3sugha" IS 'whole view of stored canonical relation f30220fa2926b89c2881faf3d23f5fe7b0e09e35d243333d371e13a4aaa59ae6';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_xf6blrvllq" IS 'whole view of stored canonical relation f3d7bb74fd53751a3af6333288877d096656fb5368def069889fbed35ef76887';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_gmi4tzxnum" IS 'whole view of stored canonical relation f4b2bd11aef670fc71a008c4b8bc810112610edf0a6f79d3dc418e00a3166721';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_synqwn3jaf" IS 'whole view of stored canonical relation f606a9b2a6d37f39e53502f2a82e548ea64da36eba468d6a32817236d57ce1aa';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_md6goxhom7" IS 'whole view of stored canonical relation f7c126e73defffd779e6a5e196176e3aec20fdf281286859bcb37c98ca06de9b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_4xcrb22bb6" IS 'whole view of stored canonical relation f9068b7f4aba2289c0da7b22ffdcba7b22e968fe00d5a77c95be7552c401d0c1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_f4xv5taxfd" IS 'whole view of stored canonical relation fe19a18a8a77faaaa5fdd8e7e1042252818f4ee8ff06461f0fdf3cc92a7a7ae5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_mt437mxjsu" IS 'whole view of stored canonical relation fe3ec25b08c33dd3b6af5c647267835a09d37a57f0f6c6cc968918fa1a3d4ae3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ta6gwm27lw" IS 'whole view of stored canonical relation fe4d3ef4a3ad504cc05cd40e4c9125dcf85dc8ff4d2121a2aeb9ce2acd25ee14';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_zi7rer4pcy" IS 'whole view of stored canonical relation ff58bd27eb05f5afae0cc71ddbec3833c9e1ee5a51da3bead039450790e19fad';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_v5nalwpm5d" IS 'whole view of stored canonical relation 15a55ab4e833dd8f580ddfec59f6f3be40e4766600e150e33590fde774e88d14';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_4ty3zztp4v" IS 'whole view of stored canonical relation 2cf760f5eaf2005d6e3276922fe53d70a40c3efa1f9dc21339206567732db46f';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_dwuzv2t2s4" IS 'whole view of stored canonical relation 398947a2eb38518738faad0ac9d94f60681685b553bc529c27ed007170ae01db';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_arpuyjgexo" IS 'whole view of stored canonical relation 540969af822bedb4daceaf9c42a8236422204a8330598626ae8afa4662685387';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_nc7hag6mm4" IS 'whole view of stored canonical relation 576aa771e3e286ab453850429c682c1f826b8fd1023e3888b476ab76e955521e';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_upl7stcccm" IS 'whole view of stored canonical relation 7e06d7d313f1707d3643fec6fb78a9b1dc155e86f637eb5f8cca15bc3fb2715a';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_x5dymf4xlw" IS 'whole view of stored canonical relation 98d4761c6efd72fd88db4f8053cdd409aad8d5ec4c3562e2e005913ccc48be5d';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_tzslpwnj2k" IS 'whole view of stored canonical relation a2d1558db54e94d680b1e56f8735bacea8886e4a0c1ee12be3767730b834a963';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_niuxmex2kr" IS 'whole view of stored canonical relation ad4cf7b5bcbc275e9b9221e6a1fb99be738ad2a4741698a31d39e2eea6fddef7';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_m3xkmvizwe" IS 'whole view of stored canonical relation adbd3dc4fce05642fe49820241fd91baa21405848b12e2fabd1171177f2063d4';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_y2ntmbbdzx" IS 'whole view of stored canonical relation cf7b2bd483cc6b589b87b54564f9a64e3b8310e963fa3c4cf8139e47abc3a4f9';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_xywtpuprtw" IS 'whole view of stored canonical relation d9906c00bb4a5620ca88177d9d867a4f42b2a6c651d83da6628d57c2c8b4757b';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_avwdg7gkt6" IS 'whole view of stored canonical relation e2aa706c34f3b9d7a29cf4724ea55b6d7ff102bc76fa5a7186de4b738f404129';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_manxpmmuhf" IS 'whole view of stored canonical relation ef5bbce32f3b276888fa0483f11b4e9209000b30c76900bda16e98871cea3cea';
