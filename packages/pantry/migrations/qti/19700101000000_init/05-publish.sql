CREATE PUBLICATION "__live_lxch3umxkh"
  FOR TABLE "qti"."attribute" ("package", "path", "start", "name"), "qti"."attribute_entity" ("package", "path", "start", "name", "offset"), "qti"."comment" ("package", "path", "start"), "qti"."doctype" ("package", "path", "start"), "qti"."document" ("package", "path"), "qti"."element_type" ("package", "path", "start"), "qti"."encoding_decl" ("package", "path"), "qti"."entry" ("package", "path"), "qti"."media" ("package", "path"), "qti"."namespace" ("package", "path", "start", "at"), "qti"."node" ("package", "path", "start"), "qti"."open_attribute" ("package", "path", "start", "at"), "qti"."open_attribute_entity" ("package", "path", "start", "at", "offset"), "qti"."open_element_name" ("package", "path", "start"), "qti"."open_element_type" ("package", "path", "start"), "qti"."package" ("package"), "qti"."pi" ("package", "path", "start"), "qti"."sd_decl" ("package", "path"), "qti"."xml_decl" ("package", "path"), "qti"."__ledger", "qti"."__ledger_files"
  WITH (publish_generated_columns = stored);

SELECT "r1"."c1"::"qti"."__domain_azhscbpabj" AS "value"
FROM (VALUES (63::bigint), (67::bigint), (60::bigint), (62::bigint), (61::bigint), (4::bigint), (5::bigint), (7::bigint), (0::bigint), (21::bigint), (65::bigint), (18::bigint), (19::bigint), (14::bigint), (9::bigint), (17::bigint), (108::bigint), (20::bigint), (30::bigint), (25::bigint), (48::bigint), (27::bigint), (36::bigint), (110::bigint), (34::bigint), (16::bigint), (15::bigint), (3::bigint), (6::bigint), (12::bigint), (10::bigint), (11::bigint), (69::bigint), (64::bigint), (50::bigint), (73::bigint), (70::bigint), (72::bigint), (68::bigint), (71::bigint), (66::bigint), (8::bigint), (59::bigint), (13::bigint), (1::bigint), (2::bigint), (52::bigint), (96::bigint), (41::bigint), (97::bigint), (119::bigint), (56::bigint), (33::bigint), (121::bigint), (193::bigint), (306::bigint), (181::bigint), (117::bigint), (22::bigint), (92::bigint), (45::bigint), (46::bigint), (31::bigint), (75::bigint), (74::bigint), (28::bigint), (44::bigint), (29::bigint), (32::bigint) OFFSET 0) AS "r1"("c1");

SELECT "r2"."c1"::"qti"."__text_sac6h6c6eh" AS "value"
FROM (VALUES ('http://www.imsglobal.org/xsd/imsqtiasi_v3p0'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_extensionv1p2'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscsmd_v1p1'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0drd_v1p0'::"pg_catalog"."text"), ('http://ltsc.ieee.org/xsd/LOM'::"pg_catalog"."text"), ('http://www.w3.org/1998/Math/MathML'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/imsqti_metadata_v3p0'::"pg_catalog"."text"), ('http://www.w3.org/2001/10/synthesis'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0'::"pg_catalog"."text"), ('http://www.w3.org/2001/XInclude'::"pg_catalog"."text") OFFSET 0) AS "r2"("c1");

CREATE ROLE :"qti_queries__author" NOLOGIN;

GRANT :"qti_queries__author" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"qti_queries__author_app" LOGIN NOINHERIT;

GRANT :"qti_queries__author_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"qti_queries__uploader" NOLOGIN;

GRANT :"qti_queries__uploader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"qti_queries__uploader_app" LOGIN NOINHERIT;

GRANT :"qti_queries__uploader_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"__live_lxch3umxkh" LOGIN NOINHERIT;

GRANT :"__live_lxch3umxkh" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE SCHEMA "__qti";

CREATE SCHEMA "__qti_queries";

CREATE SCHEMA "__qti_views";

CREATE VIEW "__qti"."assembled_document" ("instances", "package", "path", "sites", "targets") AS
SELECT "ASSEMBLED_DOCUMENT"."instances", "ASSEMBLED_DOCUMENT"."package", "ASSEMBLED_DOCUMENT"."path", "ASSEMBLED_DOCUMENT"."sites", "ASSEMBLED_DOCUMENT"."targets"
FROM "qti"."assembled_document" AS "ASSEMBLED_DOCUMENT";

CREATE VIEW "__qti"."attribute" ("governor", "governor_name", "kind", "kind_name", "lexical", "name", "name_name", "package", "parent", "path", "prefix", "slot", "start", "lexical_digest", "value", "value_digest") AS
SELECT "ATTRIBUTE"."governor", ("qti"."__governor_names_d7jfyla3na"())["ATTRIBUTE"."governor" + 1]::"pg_catalog"."text", "ATTRIBUTE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["ATTRIBUTE"."kind" + 1]::"pg_catalog"."text", "ATTRIBUTE"."lexical", "ATTRIBUTE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["ATTRIBUTE"."name" + 1]::"pg_catalog"."text", "ATTRIBUTE"."package", "ATTRIBUTE"."parent", "ATTRIBUTE"."path", "ATTRIBUTE"."prefix", "ATTRIBUTE"."slot", "ATTRIBUTE"."start", "ATTRIBUTE"."lexical_digest", "ATTRIBUTE"."value", "ATTRIBUTE"."value_digest"
FROM "qti"."attribute" AS "ATTRIBUTE";

CREATE VIEW "__qti"."attribute_entity" ("entity", "name", "name_name", "offset", "package", "path", "start") AS
SELECT "ATTRIBUTE_ENTITY"."entity", "ATTRIBUTE_ENTITY"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["ATTRIBUTE_ENTITY"."name" + 1]::"pg_catalog"."text", "ATTRIBUTE_ENTITY"."offset", "ATTRIBUTE_ENTITY"."package", "ATTRIBUTE_ENTITY"."path", "ATTRIBUTE_ENTITY"."start"
FROM "qti"."attribute_entity" AS "ATTRIBUTE_ENTITY";

CREATE VIEW "__qti"."binding_name" ("attribute", "attribute_name", "identifier", "package", "path", "start") AS
SELECT "BINDING_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["BINDING_NAME"."attribute" + 1]::"pg_catalog"."text", "BINDING_NAME"."identifier", "BINDING_NAME"."package", "BINDING_NAME"."path", "BINDING_NAME"."start"
FROM "qti"."binding_name" AS "BINDING_NAME";

CREATE VIEW "__qti"."candidate_path" ("at", "package", "path", "start", "target") AS
SELECT "CANDIDATE_PATH"."at", "CANDIDATE_PATH"."package", "CANDIDATE_PATH"."path", "CANDIDATE_PATH"."start", "CANDIDATE_PATH"."target"
FROM "qti"."candidate_path" AS "CANDIDATE_PATH";

CREATE VIEW "__qti"."choice" ("identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "CHOICE"."identifier", "CHOICE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["CHOICE"."kind" + 1]::"pg_catalog"."text", "CHOICE"."package", "CHOICE"."path", "CHOICE"."start"
FROM "qti"."choice" AS "CHOICE";

CREATE VIEW "__qti"."comment" ("package", "path", "start", "value") AS
SELECT "COMMENT"."package", "COMMENT"."path", "COMMENT"."start", "COMMENT"."value"
FROM "qti"."comment" AS "COMMENT";

CREATE VIEW "__qti"."data_ssml" ("package", "path", "start") AS
SELECT "DATA_SSML"."package", "DATA_SSML"."path", "DATA_SSML"."start"
FROM "qti"."data_ssml" AS "DATA_SSML";

CREATE VIEW "__qti"."data_ssml_member" ("at", "member", "package", "path", "start", "member_digest") AS
SELECT "DATA_SSML_MEMBER"."at", "DATA_SSML_MEMBER"."member", "DATA_SSML_MEMBER"."package", "DATA_SSML_MEMBER"."path", "DATA_SSML_MEMBER"."start", "DATA_SSML_MEMBER"."member_digest"
FROM "qti"."data_ssml_member" AS "DATA_SSML_MEMBER";

CREATE VIEW "__qti"."data_ssml_property" ("at", "member", "member_name", "name", "package", "path", "start", "value", "member_name_digest", "name_digest") AS
SELECT "DATA_SSML_PROPERTY"."at", "DATA_SSML_PROPERTY"."member", "DATA_SSML_PROPERTY"."member_name", "DATA_SSML_PROPERTY"."name", "DATA_SSML_PROPERTY"."package", "DATA_SSML_PROPERTY"."path", "DATA_SSML_PROPERTY"."start", "DATA_SSML_PROPERTY"."value", "DATA_SSML_PROPERTY"."member_name_digest", "DATA_SSML_PROPERTY"."name_digest"
FROM "qti"."data_ssml_property" AS "DATA_SSML_PROPERTY";

CREATE VIEW "__qti"."doctype" ("package", "path", "start", "value") AS
SELECT "DOCTYPE"."package", "DOCTYPE"."path", "DOCTYPE"."start", "DOCTYPE"."value"
FROM "qti"."doctype" AS "DOCTYPE";

CREATE VIEW "__qti"."document" ("assembled", "bindings", "charset", "choices", "context", "context_nearest", "context_nearest_kind", "context_nearest_kind_name", "context_path", "document_type", "document_type_name", "export_charset", "hottexts", "ids", "node_children", "package", "path", "root_kind", "root_kind_name", "targeted_by") AS
SELECT "DOCUMENT"."assembled", "DOCUMENT"."bindings", "DOCUMENT"."charset", "DOCUMENT"."choices", "DOCUMENT"."context", "DOCUMENT"."context_nearest", "DOCUMENT"."context_nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["DOCUMENT"."context_nearest_kind" + 1]::"pg_catalog"."text", "DOCUMENT"."context_path", "DOCUMENT"."document_type", ("qti"."__document_type_names_ot37qp5org"())["DOCUMENT"."document_type" + 1]::"pg_catalog"."text", "DOCUMENT"."export_charset", "DOCUMENT"."hottexts", "DOCUMENT"."ids", "DOCUMENT"."node_children", "DOCUMENT"."package", "DOCUMENT"."path", "DOCUMENT"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["DOCUMENT"."root_kind" + 1]::"pg_catalog"."text", "DOCUMENT"."targeted_by"
FROM "qti"."document" AS "DOCUMENT";

CREATE VIEW "__qti"."document_id" ("admitted", "owner", "package", "path", "start") AS
SELECT "DOCUMENT_ID"."admitted", "DOCUMENT_ID"."owner", "DOCUMENT_ID"."package", "DOCUMENT_ID"."path", "DOCUMENT_ID"."start"
FROM "qti"."document_id" AS "DOCUMENT_ID";

CREATE VIEW "__qti"."element_type" ("governor", "governor_name", "kind", "kind_name", "package", "path", "start", "type", "type_name") AS
SELECT "ELEMENT_TYPE"."governor", ("qti"."__governor_names_d7jfyla3na"())["ELEMENT_TYPE"."governor" + 1]::"pg_catalog"."text", "ELEMENT_TYPE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["ELEMENT_TYPE"."kind" + 1]::"pg_catalog"."text", "ELEMENT_TYPE"."package", "ELEMENT_TYPE"."path", "ELEMENT_TYPE"."start", "ELEMENT_TYPE"."type", ("qti"."__type_name_names_ksmacbo3df"())["ELEMENT_TYPE"."type" + 1]::"pg_catalog"."text"
FROM "qti"."element_type" AS "ELEMENT_TYPE";

CREATE VIEW "__qti"."encoding_decl" ("encoding", "package", "path") AS
SELECT "ENCODING_DECL"."encoding", "ENCODING_DECL"."package", "ENCODING_DECL"."path"
FROM "qti"."encoding_decl" AS "ENCODING_DECL";

CREATE VIEW "__qti"."entry" ("kind", "kind_name", "package", "path") AS
SELECT "ENTRY"."kind", ("qti"."__entry_kind_names_km5xejbmwu"())["ENTRY"."kind" + 1]::"pg_catalog"."text", "ENTRY"."package", "ENTRY"."path"
FROM "qti"."entry" AS "ENTRY";

CREATE VIEW "__qti"."file" ("package", "path", "scope", "scope_name", "start") AS
SELECT "FILE"."package", "FILE"."path", "FILE"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["FILE"."scope" + 1]::"pg_catalog"."text", "FILE"."start"
FROM "qti"."file" AS "FILE";

CREATE VIEW "__qti"."file_outside" ("package", "path", "start", "target", "target_digest") AS
SELECT "FILE_OUTSIDE"."package", "FILE_OUTSIDE"."path", "FILE_OUTSIDE"."start", "FILE_OUTSIDE"."target", "FILE_OUTSIDE"."target_digest"
FROM "qti"."file_outside" AS "FILE_OUTSIDE";

CREATE VIEW "__qti"."file_path" ("package", "path", "start", "target") AS
SELECT "FILE_PATH"."package", "FILE_PATH"."path", "FILE_PATH"."start", "FILE_PATH"."target"
FROM "qti"."file_path" AS "FILE_PATH";

CREATE VIEW "__qti"."fragment_context_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_CONTEXT_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_CONTEXT_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_NAME"."identifier", "FRAGMENT_CONTEXT_NAME"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_CONTEXT_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_NAME"."package", "FRAGMENT_CONTEXT_NAME"."path", "FRAGMENT_CONTEXT_NAME"."start"
FROM "qti"."fragment_context_name" AS "FRAGMENT_CONTEXT_NAME";

CREATE VIEW "__qti"."fragment_context_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_CONTEXT_REF"."assembly", "FRAGMENT_CONTEXT_REF"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_CONTEXT_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_CONTEXT_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_REF"."identifier", "FRAGMENT_CONTEXT_REF"."instance", "FRAGMENT_CONTEXT_REF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_CONTEXT_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_CONTEXT_REF"."package", "FRAGMENT_CONTEXT_REF"."path", "FRAGMENT_CONTEXT_REF"."start"
FROM "qti"."fragment_context_ref" AS "FRAGMENT_CONTEXT_REF";

CREATE VIEW "__qti"."fragment_feedback_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_FEEDBACK_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_FEEDBACK_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_NAME"."identifier", "FRAGMENT_FEEDBACK_NAME"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_FEEDBACK_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_NAME"."package", "FRAGMENT_FEEDBACK_NAME"."path", "FRAGMENT_FEEDBACK_NAME"."start"
FROM "qti"."fragment_feedback_name" AS "FRAGMENT_FEEDBACK_NAME";

CREATE VIEW "__qti"."fragment_feedback_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_FEEDBACK_REF"."assembly", "FRAGMENT_FEEDBACK_REF"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_FEEDBACK_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_FEEDBACK_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_REF"."identifier", "FRAGMENT_FEEDBACK_REF"."instance", "FRAGMENT_FEEDBACK_REF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_FEEDBACK_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_FEEDBACK_REF"."package", "FRAGMENT_FEEDBACK_REF"."path", "FRAGMENT_FEEDBACK_REF"."start"
FROM "qti"."fragment_feedback_ref" AS "FRAGMENT_FEEDBACK_REF";

CREATE VIEW "__qti"."fragment_printed_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_PRINTED_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_PRINTED_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_NAME"."identifier", "FRAGMENT_PRINTED_NAME"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_PRINTED_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_NAME"."package", "FRAGMENT_PRINTED_NAME"."path", "FRAGMENT_PRINTED_NAME"."start"
FROM "qti"."fragment_printed_name" AS "FRAGMENT_PRINTED_NAME";

CREATE VIEW "__qti"."fragment_printed_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_PRINTED_REF"."assembly", "FRAGMENT_PRINTED_REF"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_PRINTED_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_PRINTED_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_REF"."identifier", "FRAGMENT_PRINTED_REF"."instance", "FRAGMENT_PRINTED_REF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_PRINTED_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_PRINTED_REF"."package", "FRAGMENT_PRINTED_REF"."path", "FRAGMENT_PRINTED_REF"."start"
FROM "qti"."fragment_printed_ref" AS "FRAGMENT_PRINTED_REF";

CREATE VIEW "__qti"."fragment_scope" ("assembly", "assembly_kind", "assembly_kind_name", "contexts", "document", "feedbacks", "instance", "package", "prints", "templates") AS
SELECT "FRAGMENT_SCOPE"."assembly", "FRAGMENT_SCOPE"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_SCOPE"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_SCOPE"."contexts", "FRAGMENT_SCOPE"."document", "FRAGMENT_SCOPE"."feedbacks", "FRAGMENT_SCOPE"."instance", "FRAGMENT_SCOPE"."package", "FRAGMENT_SCOPE"."prints", "FRAGMENT_SCOPE"."templates"
FROM "qti"."fragment_scope" AS "FRAGMENT_SCOPE";

CREATE VIEW "__qti"."fragment_template_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_TEMPLATE_NAME"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_TEMPLATE_NAME"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_NAME"."identifier", "FRAGMENT_TEMPLATE_NAME"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_TEMPLATE_NAME"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_NAME"."package", "FRAGMENT_TEMPLATE_NAME"."path", "FRAGMENT_TEMPLATE_NAME"."start"
FROM "qti"."fragment_template_name" AS "FRAGMENT_TEMPLATE_NAME";

CREATE VIEW "__qti"."fragment_template_ref" ("assembly", "assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "FRAGMENT_TEMPLATE_REF"."assembly", "FRAGMENT_TEMPLATE_REF"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_TEMPLATE_REF"."assembly_kind" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["FRAGMENT_TEMPLATE_REF"."attribute" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_REF"."identifier", "FRAGMENT_TEMPLATE_REF"."instance", "FRAGMENT_TEMPLATE_REF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["FRAGMENT_TEMPLATE_REF"."kind" + 1]::"pg_catalog"."text", "FRAGMENT_TEMPLATE_REF"."package", "FRAGMENT_TEMPLATE_REF"."path", "FRAGMENT_TEMPLATE_REF"."start"
FROM "qti"."fragment_template_ref" AS "FRAGMENT_TEMPLATE_REF";

CREATE VIEW "__qti"."hottext" ("identifier", "package", "path", "start") AS
SELECT "HOTTEXT"."identifier", "HOTTEXT"."package", "HOTTEXT"."path", "HOTTEXT"."start"
FROM "qti"."hottext" AS "HOTTEXT";

CREATE VIEW "__qti"."inclusion" ("package", "parent_kind", "parent_kind_name", "path", "places", "root", "root_name", "splices", "start") AS
SELECT "INCLUSION"."package", "INCLUSION"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["INCLUSION"."parent_kind" + 1]::"pg_catalog"."text", "INCLUSION"."path", "INCLUSION"."places", "INCLUSION"."root", ("qti"."__node_kind_names_ulbko553n7"())["INCLUSION"."root" + 1]::"pg_catalog"."text", "INCLUSION"."splices", "INCLUSION"."start"
FROM "qti"."inclusion" AS "INCLUSION";

CREATE VIEW "__qti"."instance" ("assembly", "assembly_kind", "assembly_kind_name", "at", "bindings", "children", "choices", "document", "end", "hottexts", "ids", "package", "parent", "root_kind", "root_kind_name", "site", "site_document", "start") AS
SELECT "INSTANCE"."assembly", "INSTANCE"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["INSTANCE"."assembly_kind" + 1]::"pg_catalog"."text", "INSTANCE"."at", "INSTANCE"."bindings", "INSTANCE"."children", "INSTANCE"."choices", "INSTANCE"."document", "INSTANCE"."end", "INSTANCE"."hottexts", "INSTANCE"."ids", "INSTANCE"."package", "INSTANCE"."parent", "INSTANCE"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["INSTANCE"."root_kind" + 1]::"pg_catalog"."text", "INSTANCE"."site", "INSTANCE"."site_document", "INSTANCE"."start"
FROM "qti"."instance" AS "INSTANCE";

CREATE VIEW "__qti"."interaction" ("module_forms", "package", "path", "start") AS
SELECT "INTERACTION"."module_forms", "INTERACTION"."package", "INTERACTION"."path", "INTERACTION"."start"
FROM "qti"."interaction" AS "INTERACTION";

CREATE VIEW "__qti"."interaction_attribute" ("kind", "kind_name", "lexical", "name", "name_name", "package", "path", "root_kind", "root_kind_name", "start", "lexical_digest", "value", "value_digest") AS
SELECT "INTERACTION_ATTRIBUTE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["INTERACTION_ATTRIBUTE"."kind" + 1]::"pg_catalog"."text", "INTERACTION_ATTRIBUTE"."lexical", "INTERACTION_ATTRIBUTE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["INTERACTION_ATTRIBUTE"."name" + 1]::"pg_catalog"."text", "INTERACTION_ATTRIBUTE"."package", "INTERACTION_ATTRIBUTE"."path", "INTERACTION_ATTRIBUTE"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["INTERACTION_ATTRIBUTE"."root_kind" + 1]::"pg_catalog"."text", "INTERACTION_ATTRIBUTE"."start", "INTERACTION_ATTRIBUTE"."lexical_digest", "INTERACTION_ATTRIBUTE"."value", "INTERACTION_ATTRIBUTE"."value_digest"
FROM "qti"."interaction_attribute" AS "INTERACTION_ATTRIBUTE";

CREATE VIEW "__qti"."item_ref_document" ("package", "path", "start", "target") AS
SELECT "ITEM_REF_DOCUMENT"."package", "ITEM_REF_DOCUMENT"."path", "ITEM_REF_DOCUMENT"."start", "ITEM_REF_DOCUMENT"."target"
FROM "qti"."item_ref_document" AS "ITEM_REF_DOCUMENT";

CREATE VIEW "__qti"."item_ref_href" ("package", "path", "start", "target") AS
SELECT "ITEM_REF_HREF"."package", "ITEM_REF_HREF"."path", "ITEM_REF_HREF"."start", "ITEM_REF_HREF"."target"
FROM "qti"."item_ref_href" AS "ITEM_REF_HREF";

CREATE VIEW "__qti"."literal" ("base_type", "base_type_name", "package", "path", "start", "text") AS
SELECT "LITERAL"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["LITERAL"."base_type" + 1]::"pg_catalog"."text", "LITERAL"."package", "LITERAL"."path", "LITERAL"."start", "LITERAL"."text"
FROM "qti"."literal" AS "LITERAL";

CREATE VIEW "__qti"."literal_typed" ("package", "path", "start", "text", "type_code", "type_code_name", "base_type", "base_type_name") AS
SELECT "LITERAL_TYPED"."package", "LITERAL_TYPED"."path", "LITERAL_TYPED"."start", "LITERAL_TYPED"."text", "LITERAL_TYPED"."type_code", ("qti"."__base_type_names_ok3nu5nck4"())["LITERAL_TYPED"."type_code" + 1]::"pg_catalog"."text", "LITERAL_TYPED"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["LITERAL_TYPED"."base_type" + 1]::"pg_catalog"."text"
FROM "qti"."literal_typed" AS "LITERAL_TYPED";

CREATE VIEW "__qti"."media" ("digest", "package", "path") AS
SELECT "MEDIA"."digest", "MEDIA"."package", "MEDIA"."path"
FROM "qti"."media" AS "MEDIA";

CREATE VIEW "__qti"."namespace" ("at", "package", "path", "prefix", "start", "uri", "prefix_digest") AS
SELECT "NAMESPACE"."at", "NAMESPACE"."package", "NAMESPACE"."path", "NAMESPACE"."prefix", "NAMESPACE"."start", "NAMESPACE"."uri", "NAMESPACE"."prefix_digest"
FROM "qti"."namespace" AS "NAMESPACE";

CREATE VIEW "__qti"."node" ("at", "attributes", "attrs", "barred_children", "chars", "chars_after", "chars_was", "children", "counted_children", "element_children", "elements", "elements_was", "end", "first", "governor", "governor_name", "kind", "kind_name", "last", "last_state", "last_state_name", "open_attributes", "package", "parent", "parent_ancestry", "parent_governor", "parent_governor_name", "parent_kind", "parent_kind_name", "parent_language", "parent_language_name", "parent_nearest", "parent_nearest_kind", "parent_nearest_kind_name", "parent_parent_kind", "parent_parent_kind_name", "path", "prefix", "start", "string_value", "was", "was_name", "ancestry", "chars_after_digest", "chars_was_digest", "language", "language_name", "nearest", "nearest_kind", "nearest_kind_name", "state", "state_name", "string_value_digest") AS
SELECT "NODE"."at", "NODE"."attributes", "NODE"."attrs", "NODE"."barred_children", "NODE"."chars", "NODE"."chars_after", "NODE"."chars_was", "NODE"."children", "NODE"."counted_children", "NODE"."element_children", "NODE"."elements", "NODE"."elements_was", "NODE"."end", "NODE"."first", "NODE"."governor", ("qti"."__governor_names_d7jfyla3na"())["NODE"."governor" + 1]::"pg_catalog"."text", "NODE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["NODE"."kind" + 1]::"pg_catalog"."text", "NODE"."last", "NODE"."last_state", ("qti"."__position_names_sglcn7ygpg"())["NODE"."last_state" + 1]::"pg_catalog"."text", "NODE"."open_attributes", "NODE"."package", "NODE"."parent", "NODE"."parent_ancestry", "NODE"."parent_governor", ("qti"."__governor_names_d7jfyla3na"())["NODE"."parent_governor" + 1]::"pg_catalog"."text", "NODE"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["NODE"."parent_kind" + 1]::"pg_catalog"."text", "NODE"."parent_language", ("qti"."__language_names_pvmtywwssv"())["NODE"."parent_language" + 1]::"pg_catalog"."text", "NODE"."parent_nearest", "NODE"."parent_nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["NODE"."parent_nearest_kind" + 1]::"pg_catalog"."text", "NODE"."parent_parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["NODE"."parent_parent_kind" + 1]::"pg_catalog"."text", "NODE"."path", "NODE"."prefix", "NODE"."start", "NODE"."string_value", "NODE"."was", ("qti"."__position_names_sglcn7ygpg"())["NODE"."was" + 1]::"pg_catalog"."text", "NODE"."ancestry", "NODE"."chars_after_digest", "NODE"."chars_was_digest", "NODE"."language", ("qti"."__language_names_pvmtywwssv"())["NODE"."language" + 1]::"pg_catalog"."text", "NODE"."nearest", "NODE"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["NODE"."nearest_kind" + 1]::"pg_catalog"."text", "NODE"."state", ("qti"."__position_names_sglcn7ygpg"())["NODE"."state" + 1]::"pg_catalog"."text", "NODE"."string_value_digest"
FROM "qti"."node" AS "NODE";

CREATE VIEW "__qti"."open_attribute" ("at", "class", "class_name", "element_namespace", "governor", "governor_name", "kind", "kind_name", "lexical", "local", "package", "path", "prefix", "slot", "start", "uri", "local_digest", "uri_digest") AS
SELECT "OPEN_ATTRIBUTE"."at", "OPEN_ATTRIBUTE"."class", ("qti"."__attribute_name_names_q6tmzcty4e"())["OPEN_ATTRIBUTE"."class" + 1]::"pg_catalog"."text", "OPEN_ATTRIBUTE"."element_namespace", "OPEN_ATTRIBUTE"."governor", ("qti"."__governor_names_d7jfyla3na"())["OPEN_ATTRIBUTE"."governor" + 1]::"pg_catalog"."text", "OPEN_ATTRIBUTE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["OPEN_ATTRIBUTE"."kind" + 1]::"pg_catalog"."text", "OPEN_ATTRIBUTE"."lexical", "OPEN_ATTRIBUTE"."local", "OPEN_ATTRIBUTE"."package", "OPEN_ATTRIBUTE"."path", "OPEN_ATTRIBUTE"."prefix", "OPEN_ATTRIBUTE"."slot", "OPEN_ATTRIBUTE"."start", "OPEN_ATTRIBUTE"."uri", "OPEN_ATTRIBUTE"."local_digest", "OPEN_ATTRIBUTE"."uri_digest"
FROM "qti"."open_attribute" AS "OPEN_ATTRIBUTE";

CREATE VIEW "__qti"."open_attribute_entity" ("at", "entity", "offset", "package", "path", "start") AS
SELECT "OPEN_ATTRIBUTE_ENTITY"."at", "OPEN_ATTRIBUTE_ENTITY"."entity", "OPEN_ATTRIBUTE_ENTITY"."offset", "OPEN_ATTRIBUTE_ENTITY"."package", "OPEN_ATTRIBUTE_ENTITY"."path", "OPEN_ATTRIBUTE_ENTITY"."start"
FROM "qti"."open_attribute_entity" AS "OPEN_ATTRIBUTE_ENTITY";

CREATE VIEW "__qti"."open_element_name" ("local", "namespace", "package", "path", "start", "expanded") AS
SELECT "OPEN_ELEMENT_NAME"."local", "OPEN_ELEMENT_NAME"."namespace", "OPEN_ELEMENT_NAME"."package", "OPEN_ELEMENT_NAME"."path", "OPEN_ELEMENT_NAME"."start", "OPEN_ELEMENT_NAME"."expanded"
FROM "qti"."open_element_name" AS "OPEN_ELEMENT_NAME";

CREATE VIEW "__qti"."open_element_type" ("package", "path", "start", "type", "type_name") AS
SELECT "OPEN_ELEMENT_TYPE"."package", "OPEN_ELEMENT_TYPE"."path", "OPEN_ELEMENT_TYPE"."start", "OPEN_ELEMENT_TYPE"."type", ("qti"."__type_name_names_ksmacbo3df"())["OPEN_ELEMENT_TYPE"."type" + 1]::"pg_catalog"."text"
FROM "qti"."open_element_type" AS "OPEN_ELEMENT_TYPE";

CREATE VIEW "__qti"."package" ("package") AS
SELECT "PACKAGE"."package"
FROM "qti"."package" AS "PACKAGE";

CREATE VIEW "__qti"."pci_module_form" ("element", "package", "path", "start") AS
SELECT "PCI_MODULE_FORM"."element", "PCI_MODULE_FORM"."package", "PCI_MODULE_FORM"."path", "PCI_MODULE_FORM"."start"
FROM "qti"."pci_module_form" AS "PCI_MODULE_FORM";

CREATE VIEW "__qti"."pi" ("data", "package", "path", "start", "target") AS
SELECT "PI"."data", "PI"."package", "PI"."path", "PI"."start", "PI"."target"
FROM "qti"."pi" AS "PI";

CREATE VIEW "__qti"."placed_binding" ("adaptive", "assembly", "attribute", "attribute_name", "identifier", "instance", "package", "path", "start") AS
SELECT "PLACED_BINDING"."adaptive", "PLACED_BINDING"."assembly", "PLACED_BINDING"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["PLACED_BINDING"."attribute" + 1]::"pg_catalog"."text", "PLACED_BINDING"."identifier", "PLACED_BINDING"."instance", "PLACED_BINDING"."package", "PLACED_BINDING"."path", "PLACED_BINDING"."start"
FROM "qti"."placed_binding" AS "PLACED_BINDING";

CREATE VIEW "__qti"."placed_choice" ("assembly", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "PLACED_CHOICE"."assembly", "PLACED_CHOICE"."identifier", "PLACED_CHOICE"."instance", "PLACED_CHOICE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["PLACED_CHOICE"."kind" + 1]::"pg_catalog"."text", "PLACED_CHOICE"."package", "PLACED_CHOICE"."path", "PLACED_CHOICE"."start"
FROM "qti"."placed_choice" AS "PLACED_CHOICE";

CREATE VIEW "__qti"."placed_expression" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start", "base_type_bit", "cardinality_bit") AS
SELECT "PLACED_EXPRESSION"."assembly", "PLACED_EXPRESSION"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["PLACED_EXPRESSION"."base_type" + 1]::"pg_catalog"."text", "PLACED_EXPRESSION"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["PLACED_EXPRESSION"."cardinality" + 1]::"pg_catalog"."text", "PLACED_EXPRESSION"."instance", "PLACED_EXPRESSION"."package", "PLACED_EXPRESSION"."path", "PLACED_EXPRESSION"."start", "PLACED_EXPRESSION"."base_type_bit", "PLACED_EXPRESSION"."cardinality_bit"
FROM "qti"."placed_expression" AS "PLACED_EXPRESSION";

CREATE VIEW "__qti"."placed_hottext" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "PLACED_HOTTEXT"."assembly", "PLACED_HOTTEXT"."identifier", "PLACED_HOTTEXT"."instance", "PLACED_HOTTEXT"."package", "PLACED_HOTTEXT"."path", "PLACED_HOTTEXT"."start"
FROM "qti"."placed_hottext" AS "PLACED_HOTTEXT";

CREATE VIEW "__qti"."placed_id" ("assembly", "assembly_kind", "assembly_kind_name", "id", "instance", "owner", "package", "path", "start", "id_digest") AS
SELECT "PLACED_ID"."assembly", "PLACED_ID"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["PLACED_ID"."assembly_kind" + 1]::"pg_catalog"."text", "PLACED_ID"."id", "PLACED_ID"."instance", "PLACED_ID"."owner", "PLACED_ID"."package", "PLACED_ID"."path", "PLACED_ID"."start", "PLACED_ID"."id_digest"
FROM "qti"."placed_id" AS "PLACED_ID";

CREATE VIEW "__qti"."placed_share_target" ("assembly", "assembly_kind", "assembly_kind_name", "id", "id_digest", "instance", "package", "path", "start", "target", "target_instance", "target_start") AS
SELECT "PLACED_SHARE_TARGET"."assembly", "PLACED_SHARE_TARGET"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["PLACED_SHARE_TARGET"."assembly_kind" + 1]::"pg_catalog"."text", "PLACED_SHARE_TARGET"."id", "PLACED_SHARE_TARGET"."id_digest", "PLACED_SHARE_TARGET"."instance", "PLACED_SHARE_TARGET"."package", "PLACED_SHARE_TARGET"."path", "PLACED_SHARE_TARGET"."start", "PLACED_SHARE_TARGET"."target", "PLACED_SHARE_TARGET"."target_instance", "PLACED_SHARE_TARGET"."target_start"
FROM "qti"."placed_share_target" AS "PLACED_SHARE_TARGET";

CREATE VIEW "__qti"."placed_variable_ref" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "identifier", "instance", "package", "path", "resolution", "resolution_name", "root_kind", "root_kind_name", "start") AS
SELECT "PLACED_VARIABLE_REF"."assembly", "PLACED_VARIABLE_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["PLACED_VARIABLE_REF"."attribute" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["PLACED_VARIABLE_REF"."base_type" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["PLACED_VARIABLE_REF"."cardinality" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."identifier", "PLACED_VARIABLE_REF"."instance", "PLACED_VARIABLE_REF"."package", "PLACED_VARIABLE_REF"."path", "PLACED_VARIABLE_REF"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["PLACED_VARIABLE_REF"."resolution" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["PLACED_VARIABLE_REF"."root_kind" + 1]::"pg_catalog"."text", "PLACED_VARIABLE_REF"."start"
FROM "qti"."placed_variable_ref" AS "PLACED_VARIABLE_REF";

CREATE VIEW "__qti"."reference" ("kind", "kind_name", "lead", "name", "name_name", "package", "params", "path", "scope", "scope_name", "start", "target", "trail") AS
SELECT "REFERENCE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["REFERENCE"."kind" + 1]::"pg_catalog"."text", "REFERENCE"."lead", "REFERENCE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["REFERENCE"."name" + 1]::"pg_catalog"."text", "REFERENCE"."package", "REFERENCE"."params", "REFERENCE"."path", "REFERENCE"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["REFERENCE"."scope" + 1]::"pg_catalog"."text", "REFERENCE"."start", "REFERENCE"."target", "REFERENCE"."trail"
FROM "qti"."reference" AS "REFERENCE";

CREATE VIEW "__qti"."reference_path" ("kind", "kind_name", "name", "name_name", "package", "path", "start", "target") AS
SELECT "REFERENCE_PATH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["REFERENCE_PATH"."kind" + 1]::"pg_catalog"."text", "REFERENCE_PATH"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["REFERENCE_PATH"."name" + 1]::"pg_catalog"."text", "REFERENCE_PATH"."package", "REFERENCE_PATH"."path", "REFERENCE_PATH"."start", "REFERENCE_PATH"."target"
FROM "qti"."reference_path" AS "REFERENCE_PATH";

CREATE VIEW "__qti"."referring_document" ("contexts", "feedbacks", "package", "path", "prints", "templates") AS
SELECT "REFERRING_DOCUMENT"."contexts", "REFERRING_DOCUMENT"."feedbacks", "REFERRING_DOCUMENT"."package", "REFERRING_DOCUMENT"."path", "REFERRING_DOCUMENT"."prints", "REFERRING_DOCUMENT"."templates"
FROM "qti"."referring_document" AS "REFERRING_DOCUMENT";

CREATE VIEW "__qti"."resource_document" ("package", "path", "root_kind", "root_kind_name", "type", "type_name", "document_type", "document_type_name") AS
SELECT "RESOURCE_DOCUMENT"."package", "RESOURCE_DOCUMENT"."path", "RESOURCE_DOCUMENT"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["RESOURCE_DOCUMENT"."root_kind" + 1]::"pg_catalog"."text", "RESOURCE_DOCUMENT"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["RESOURCE_DOCUMENT"."type" + 1]::"pg_catalog"."text", "RESOURCE_DOCUMENT"."document_type", ("qti"."__document_type_names_ot37qp5org"())["RESOURCE_DOCUMENT"."document_type" + 1]::"pg_catalog"."text"
FROM "qti"."resource_document" AS "RESOURCE_DOCUMENT";

CREATE VIEW "__qti"."resource_href" ("package", "path", "scope", "scope_name", "start") AS
SELECT "RESOURCE_HREF"."package", "RESOURCE_HREF"."path", "RESOURCE_HREF"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["RESOURCE_HREF"."scope" + 1]::"pg_catalog"."text", "RESOURCE_HREF"."start"
FROM "qti"."resource_href" AS "RESOURCE_HREF";

CREATE VIEW "__qti"."resource_href_outside" ("package", "path", "start", "target", "target_digest") AS
SELECT "RESOURCE_HREF_OUTSIDE"."package", "RESOURCE_HREF_OUTSIDE"."path", "RESOURCE_HREF_OUTSIDE"."start", "RESOURCE_HREF_OUTSIDE"."target", "RESOURCE_HREF_OUTSIDE"."target_digest"
FROM "qti"."resource_href_outside" AS "RESOURCE_HREF_OUTSIDE";

CREATE VIEW "__qti"."resource_href_path" ("package", "path", "start", "target") AS
SELECT "RESOURCE_HREF_PATH"."package", "RESOURCE_HREF_PATH"."path", "RESOURCE_HREF_PATH"."start", "RESOURCE_HREF_PATH"."target"
FROM "qti"."resource_href_path" AS "RESOURCE_HREF_PATH";

CREATE VIEW "__qti"."sd_decl" ("package", "path", "standalone", "standalone_name") AS
SELECT "SD_DECL"."package", "SD_DECL"."path", "SD_DECL"."standalone", ("qti"."__xml_standalone_names_psf7bszcug"())["SD_DECL"."standalone" + 1]::"pg_catalog"."text"
FROM "qti"."sd_decl" AS "SD_DECL";

CREATE VIEW "__qti"."share_fragment" ("assembled", "id", "id_digest", "package", "path", "placements", "start") AS
SELECT "SHARE_FRAGMENT"."assembled", "SHARE_FRAGMENT"."id", "SHARE_FRAGMENT"."id_digest", "SHARE_FRAGMENT"."package", "SHARE_FRAGMENT"."path", "SHARE_FRAGMENT"."placements", "SHARE_FRAGMENT"."start"
FROM "qti"."share_fragment" AS "SHARE_FRAGMENT";

CREATE VIEW "__qti"."share_target" ("id", "package", "path", "start", "target_start", "id_digest") AS
SELECT "SHARE_TARGET"."id", "SHARE_TARGET"."package", "SHARE_TARGET"."path", "SHARE_TARGET"."start", "SHARE_TARGET"."target_start", "SHARE_TARGET"."id_digest"
FROM "qti"."share_target" AS "SHARE_TARGET";

CREATE VIEW "__qti"."site_target" ("ancestry", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent_kind", "parent_kind_name", "path", "places", "splices", "start", "target", "target_nearest", "target_nearest_kind", "target_nearest_kind_name", "target_nearest_path", "target_root", "target_root_name") AS
SELECT "SITE_TARGET"."ancestry", "SITE_TARGET"."kind", ("qti"."__node_kind_names_ulbko553n7"())["SITE_TARGET"."kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."nearest", "SITE_TARGET"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["SITE_TARGET"."nearest_kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."package", "SITE_TARGET"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["SITE_TARGET"."parent_kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."path", "SITE_TARGET"."places", "SITE_TARGET"."splices", "SITE_TARGET"."start", "SITE_TARGET"."target", "SITE_TARGET"."target_nearest", "SITE_TARGET"."target_nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["SITE_TARGET"."target_nearest_kind" + 1]::"pg_catalog"."text", "SITE_TARGET"."target_nearest_path", "SITE_TARGET"."target_root", ("qti"."__node_kind_names_ulbko553n7"())["SITE_TARGET"."target_root" + 1]::"pg_catalog"."text"
FROM "qti"."site_target" AS "SITE_TARGET";

CREATE VIEW "__qti"."srcset" ("package", "path", "start", "token_text", "tokens", "trail", "token_text_digest") AS
SELECT "SRCSET"."package", "SRCSET"."path", "SRCSET"."start", "SRCSET"."token_text", "SRCSET"."tokens", "SRCSET"."trail", "SRCSET"."token_text_digest"
FROM "qti"."srcset" AS "SRCSET";

CREATE VIEW "__qti"."srcset_candidate" ("at", "descriptor", "lead", "package", "path", "pieces_after", "pieces_was", "scope", "scope_name", "start", "url", "piece", "pieces_after_digest", "pieces_was_digest") AS
SELECT "SRCSET_CANDIDATE"."at", "SRCSET_CANDIDATE"."descriptor", "SRCSET_CANDIDATE"."lead", "SRCSET_CANDIDATE"."package", "SRCSET_CANDIDATE"."path", "SRCSET_CANDIDATE"."pieces_after", "SRCSET_CANDIDATE"."pieces_was", "SRCSET_CANDIDATE"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["SRCSET_CANDIDATE"."scope" + 1]::"pg_catalog"."text", "SRCSET_CANDIDATE"."start", "SRCSET_CANDIDATE"."url", "SRCSET_CANDIDATE"."piece", "SRCSET_CANDIDATE"."pieces_after_digest", "SRCSET_CANDIDATE"."pieces_was_digest"
FROM "qti"."srcset_candidate" AS "SRCSET_CANDIDATE";

CREATE VIEW "__qti"."text_reference" ("kind", "kind_name", "lead", "package", "params", "path", "scope", "scope_name", "start", "target", "trail") AS
SELECT "TEXT_REFERENCE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["TEXT_REFERENCE"."kind" + 1]::"pg_catalog"."text", "TEXT_REFERENCE"."lead", "TEXT_REFERENCE"."package", "TEXT_REFERENCE"."params", "TEXT_REFERENCE"."path", "TEXT_REFERENCE"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["TEXT_REFERENCE"."scope" + 1]::"pg_catalog"."text", "TEXT_REFERENCE"."start", "TEXT_REFERENCE"."target", "TEXT_REFERENCE"."trail"
FROM "qti"."text_reference" AS "TEXT_REFERENCE";

CREATE VIEW "__qti"."text_reference_path" ("kind", "kind_name", "package", "path", "start", "target") AS
SELECT "TEXT_REFERENCE_PATH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["TEXT_REFERENCE_PATH"."kind" + 1]::"pg_catalog"."text", "TEXT_REFERENCE_PATH"."package", "TEXT_REFERENCE_PATH"."path", "TEXT_REFERENCE_PATH"."start", "TEXT_REFERENCE_PATH"."target"
FROM "qti"."text_reference_path" AS "TEXT_REFERENCE_PATH";

CREATE VIEW "__qti"."variable_ref" ("after", "attribute", "attribute_name", "before", "identifier", "language", "language_name", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "VARIABLE_REF"."after", "VARIABLE_REF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["VARIABLE_REF"."attribute" + 1]::"pg_catalog"."text", "VARIABLE_REF"."before", "VARIABLE_REF"."identifier", "VARIABLE_REF"."language", ("qti"."__language_names_pvmtywwssv"())["VARIABLE_REF"."language" + 1]::"pg_catalog"."text", "VARIABLE_REF"."package", "VARIABLE_REF"."path", "VARIABLE_REF"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["VARIABLE_REF"."root_kind" + 1]::"pg_catalog"."text", "VARIABLE_REF"."start"
FROM "qti"."variable_ref" AS "VARIABLE_REF";

CREATE VIEW "__qti"."xml_decl" ("package", "path", "version") AS
SELECT "XML_DECL"."package", "XML_DECL"."path", "XML_DECL"."version"
FROM "qti"."xml_decl" AS "XML_DECL";

CREATE VIEW "__qti"."__stored_5p7ov7asus" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_7H3QH32TMA"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7H3QH32TMA"."name" + 1]::"pg_catalog"."text", "__STORED_7H3QH32TMA"."package", "__STORED_7H3QH32TMA"."path", "__STORED_7H3QH32TMA"."start", "__STORED_7H3QH32TMA"."value"
FROM "qti"."__stored_7h3qh32tma" AS "__STORED_7H3QH32TMA";

CREATE VIEW "__qti"."__stored_v4ij5xp7ot" ("package", "path", "start") AS
SELECT "__STORED_Y5EJMQ7CL5"."package", "__STORED_Y5EJMQ7CL5"."path", "__STORED_Y5EJMQ7CL5"."start"
FROM "qti"."__stored_y5ejmq7cl5" AS "__STORED_Y5EJMQ7CL5";

CREATE VIEW "__qti"."__stored_bjucqxgbsv" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_SWEO6HQI7M"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_SWEO6HQI7M"."kind" + 1]::"pg_catalog"."text", "__STORED_SWEO6HQI7M"."package", "__STORED_SWEO6HQI7M"."path", "__STORED_SWEO6HQI7M"."start", "__STORED_SWEO6HQI7M"."value", "__STORED_SWEO6HQI7M"."value_digest"
FROM "qti"."__stored_sweo6hqi7m" AS "__STORED_SWEO6HQI7M";

CREATE VIEW "__qti"."__stored_dk5424qqw4" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_HOSLRLPJJS"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HOSLRLPJJS"."kind" + 1]::"pg_catalog"."text", "__STORED_HOSLRLPJJS"."package", "__STORED_HOSLRLPJJS"."path", "__STORED_HOSLRLPJJS"."start", "__STORED_HOSLRLPJJS"."value", "__STORED_HOSLRLPJJS"."value_digest"
FROM "qti"."__stored_hoslrlpjjs" AS "__STORED_HOSLRLPJJS";

CREATE VIEW "__qti"."__stored_35uy57l777" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KTSZO2EX5G"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KTSZO2EX5G"."kind" + 1]::"pg_catalog"."text", "__STORED_KTSZO2EX5G"."package", "__STORED_KTSZO2EX5G"."path", "__STORED_KTSZO2EX5G"."start", "__STORED_KTSZO2EX5G"."value", "__STORED_KTSZO2EX5G"."value_digest"
FROM "qti"."__stored_ktszo2ex5g" AS "__STORED_KTSZO2EX5G";

CREATE VIEW "__qti"."__stored_jn333ba553" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_JCM5QQYJFT"."assembly", "__STORED_JCM5QQYJFT"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_JCM5QQYJFT"."cardinality" + 1]::"pg_catalog"."text", "__STORED_JCM5QQYJFT"."instance", "__STORED_JCM5QQYJFT"."operator", "__STORED_JCM5QQYJFT"."package", "__STORED_JCM5QQYJFT"."path"
FROM "qti"."__stored_jcm5qqyjft" AS "__STORED_JCM5QQYJFT";

CREATE VIEW "__qti"."__stored_2krmhqk2ys" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_LESZBTIC2F"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LESZBTIC2F"."kind" + 1]::"pg_catalog"."text", "__STORED_LESZBTIC2F"."package", "__STORED_LESZBTIC2F"."path", "__STORED_LESZBTIC2F"."start", "__STORED_LESZBTIC2F"."value", "__STORED_LESZBTIC2F"."value_digest"
FROM "qti"."__stored_leszbtic2f" AS "__STORED_LESZBTIC2F";

CREATE VIEW "__qti"."__stored_rabp4ykmtc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZPAEVZS57B"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZPAEVZS57B"."kind" + 1]::"pg_catalog"."text", "__STORED_ZPAEVZS57B"."package", "__STORED_ZPAEVZS57B"."path", "__STORED_ZPAEVZS57B"."start", "__STORED_ZPAEVZS57B"."value", "__STORED_ZPAEVZS57B"."value_digest"
FROM "qti"."__stored_zpaevzs57b" AS "__STORED_ZPAEVZS57B";

CREATE VIEW "__qti"."__stored_326qfwq5um" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_DNTXJL37N5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DNTXJL37N5"."kind" + 1]::"pg_catalog"."text", "__STORED_DNTXJL37N5"."package", "__STORED_DNTXJL37N5"."path", "__STORED_DNTXJL37N5"."start", "__STORED_DNTXJL37N5"."value", "__STORED_DNTXJL37N5"."value_digest"
FROM "qti"."__stored_dntxjl37n5" AS "__STORED_DNTXJL37N5";

CREATE VIEW "__qti"."__stored_2opf4s66x6" ("end", "owner", "package", "path", "start") AS
SELECT "__STORED_UBAMLAZTIG"."end", "__STORED_UBAMLAZTIG"."owner", "__STORED_UBAMLAZTIG"."package", "__STORED_UBAMLAZTIG"."path", "__STORED_UBAMLAZTIG"."start"
FROM "qti"."__stored_ubamlaztig" AS "__STORED_UBAMLAZTIG";

CREATE VIEW "__qti"."__stored_v2ikth3ezw" ("assembly", "instance", "package", "start", "nearest") AS
SELECT "__STORED_L4MIQNLO7H"."assembly", "__STORED_L4MIQNLO7H"."instance", "__STORED_L4MIQNLO7H"."package", "__STORED_L4MIQNLO7H"."start", "__STORED_L4MIQNLO7H"."nearest"
FROM "qti"."__stored_l4miqnlo7h" AS "__STORED_L4MIQNLO7H";

CREATE VIEW "__qti"."__stored_evpsj7lpf6" ("owner", "package", "path", "start") AS
SELECT "__STORED_GPOSBHCZS3"."owner", "__STORED_GPOSBHCZS3"."package", "__STORED_GPOSBHCZS3"."path", "__STORED_GPOSBHCZS3"."start"
FROM "qti"."__stored_gposbhczs3" AS "__STORED_GPOSBHCZS3";

CREATE VIEW "__qti"."__stored_zq3tbl6t2u" ("base", "base_name", "package", "path", "start") AS
SELECT "__STORED_6TYIP2SZHD"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_6TYIP2SZHD"."base" + 1]::"pg_catalog"."text", "__STORED_6TYIP2SZHD"."package", "__STORED_6TYIP2SZHD"."path", "__STORED_6TYIP2SZHD"."start"
FROM "qti"."__stored_6tyip2szhd" AS "__STORED_6TYIP2SZHD";

CREATE VIEW "__qti"."__stored_rord3evlio" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KPGCPXUX46"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KPGCPXUX46"."kind" + 1]::"pg_catalog"."text", "__STORED_KPGCPXUX46"."package", "__STORED_KPGCPXUX46"."path", "__STORED_KPGCPXUX46"."start", "__STORED_KPGCPXUX46"."value", "__STORED_KPGCPXUX46"."value_digest"
FROM "qti"."__stored_kpgcpxux46" AS "__STORED_KPGCPXUX46";

CREATE VIEW "__qti"."__stored_mkil5dlaqe" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZXVCQY2T43"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZXVCQY2T43"."kind" + 1]::"pg_catalog"."text", "__STORED_ZXVCQY2T43"."package", "__STORED_ZXVCQY2T43"."path", "__STORED_ZXVCQY2T43"."start", "__STORED_ZXVCQY2T43"."value", "__STORED_ZXVCQY2T43"."value_digest"
FROM "qti"."__stored_zxvcqy2t43" AS "__STORED_ZXVCQY2T43";

CREATE VIEW "__qti"."__stored_4wm7mqkpng" ("package", "path") AS
SELECT "__STORED_LI3NZV4F3C"."package", "__STORED_LI3NZV4F3C"."path"
FROM "qti"."__stored_li3nzv4f3c" AS "__STORED_LI3NZV4F3C";

CREATE VIEW "__qti"."__stored_6umaon23no" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MFDL6TCQ4S"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MFDL6TCQ4S"."kind" + 1]::"pg_catalog"."text", "__STORED_MFDL6TCQ4S"."package", "__STORED_MFDL6TCQ4S"."path", "__STORED_MFDL6TCQ4S"."start", "__STORED_MFDL6TCQ4S"."value", "__STORED_MFDL6TCQ4S"."value_digest"
FROM "qti"."__stored_mfdl6tcq4s" AS "__STORED_MFDL6TCQ4S";

CREATE VIEW "__qti"."__stored_uef55n3abl" ("at", "package", "path", "start") AS
SELECT "__STORED_CEGS7WBIXA"."at", "__STORED_CEGS7WBIXA"."package", "__STORED_CEGS7WBIXA"."path", "__STORED_CEGS7WBIXA"."start"
FROM "qti"."__stored_cegs7wbixa" AS "__STORED_CEGS7WBIXA";

CREATE VIEW "__qti"."__stored_6di6emed2e" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MLN67UITSJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MLN67UITSJ"."kind" + 1]::"pg_catalog"."text", "__STORED_MLN67UITSJ"."package", "__STORED_MLN67UITSJ"."path", "__STORED_MLN67UITSJ"."start", "__STORED_MLN67UITSJ"."value", "__STORED_MLN67UITSJ"."value_digest"
FROM "qti"."__stored_mln67uitsj" AS "__STORED_MLN67UITSJ";

CREATE VIEW "__qti"."__stored_n3coqdsam3" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_4T6GME7YXM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4T6GME7YXM"."kind" + 1]::"pg_catalog"."text", "__STORED_4T6GME7YXM"."package", "__STORED_4T6GME7YXM"."path", "__STORED_4T6GME7YXM"."start", "__STORED_4T6GME7YXM"."value", "__STORED_4T6GME7YXM"."value_digest"
FROM "qti"."__stored_4t6gme7yxm" AS "__STORED_4T6GME7YXM";

CREATE VIEW "__qti"."__stored_kr5oi2qayn" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IGIYNQRZDA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IGIYNQRZDA"."kind" + 1]::"pg_catalog"."text", "__STORED_IGIYNQRZDA"."package", "__STORED_IGIYNQRZDA"."path", "__STORED_IGIYNQRZDA"."start", "__STORED_IGIYNQRZDA"."value", "__STORED_IGIYNQRZDA"."value_digest"
FROM "qti"."__stored_igiynqrzda" AS "__STORED_IGIYNQRZDA";

CREATE VIEW "__qti"."__stored_v62p6uoh3l" ("key", "package", "path", "start") AS
SELECT "__STORED_Z6NZHCJK6U"."key", "__STORED_Z6NZHCJK6U"."package", "__STORED_Z6NZHCJK6U"."path", "__STORED_Z6NZHCJK6U"."start"
FROM "qti"."__stored_z6nzhcjk6u" AS "__STORED_Z6NZHCJK6U";

CREATE VIEW "__qti"."__stored_4i7ai6dvuf" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_RM6XLLCZQR"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_RM6XLLCZQR"."code" + 1]::"pg_catalog"."text", "__STORED_RM6XLLCZQR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_RM6XLLCZQR"."kind" + 1]::"pg_catalog"."text", "__STORED_RM6XLLCZQR"."package", "__STORED_RM6XLLCZQR"."path", "__STORED_RM6XLLCZQR"."start"
FROM "qti"."__stored_rm6xllczqr" AS "__STORED_RM6XLLCZQR";

CREATE VIEW "__qti"."__stored_h5f65svjjq" ("assembly", "at", "instance", "package", "path", "share", "share_instance") AS
SELECT "__STORED_D7YHHPKBBL"."assembly", "__STORED_D7YHHPKBBL"."at", "__STORED_D7YHHPKBBL"."instance", "__STORED_D7YHHPKBBL"."package", "__STORED_D7YHHPKBBL"."path", "__STORED_D7YHHPKBBL"."share", "__STORED_D7YHHPKBBL"."share_instance"
FROM "qti"."__stored_d7yhhpkbbl" AS "__STORED_D7YHHPKBBL";

CREATE VIEW "__qti"."__stored_gcbtu5jdph" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_SZS2572FZ2"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_SZS2572FZ2"."base_type" + 1]::"pg_catalog"."text", "__STORED_SZS2572FZ2"."package", "__STORED_SZS2572FZ2"."path", "__STORED_SZS2572FZ2"."start"
FROM "qti"."__stored_szs2572fz2" AS "__STORED_SZS2572FZ2";

CREATE VIEW "__qti"."__stored_fn3tokcc2x" ("assembly", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_2N4XIHNMOI"."assembly", "__STORED_2N4XIHNMOI"."identifier", "__STORED_2N4XIHNMOI"."instance", "__STORED_2N4XIHNMOI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2N4XIHNMOI"."kind" + 1]::"pg_catalog"."text", "__STORED_2N4XIHNMOI"."package", "__STORED_2N4XIHNMOI"."path", "__STORED_2N4XIHNMOI"."start"
FROM "qti"."__stored_2n4xihnmoi" AS "__STORED_2N4XIHNMOI";

CREATE VIEW "__qti"."__stored_elzu6gv53d" ("assembly", "instance", "named", "package", "point", "point_end", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_XE2YOHHXTJ"."assembly", "__STORED_XE2YOHHXTJ"."instance", "__STORED_XE2YOHHXTJ"."named", "__STORED_XE2YOHHXTJ"."package", "__STORED_XE2YOHHXTJ"."point", "__STORED_XE2YOHHXTJ"."point_end", "__STORED_XE2YOHHXTJ"."start", "__STORED_XE2YOHHXTJ"."target_end", "__STORED_XE2YOHHXTJ"."target_instance", "__STORED_XE2YOHHXTJ"."target_path"
FROM "qti"."__stored_xe2yohhxtj" AS "__STORED_XE2YOHHXTJ";

CREATE VIEW "__qti"."__stored_kualesyebu" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_O3P3BQHP6E"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_O3P3BQHP6E"."kind" + 1]::"pg_catalog"."text", "__STORED_O3P3BQHP6E"."package", "__STORED_O3P3BQHP6E"."path", "__STORED_O3P3BQHP6E"."start", "__STORED_O3P3BQHP6E"."value", "__STORED_O3P3BQHP6E"."value_digest"
FROM "qti"."__stored_o3p3bqhp6e" AS "__STORED_O3P3BQHP6E";

CREATE VIEW "__qti"."__stored_w4u4cxxgor" ("package", "path", "start") AS
SELECT "__STORED_SHCFM2FMTY"."package", "__STORED_SHCFM2FMTY"."path", "__STORED_SHCFM2FMTY"."start"
FROM "qti"."__stored_shcfm2fmty" AS "__STORED_SHCFM2FMTY";

CREATE VIEW "__qti"."__stored_rlyfoht7s6" ("owner", "package", "path") AS
SELECT "__STORED_FCA76RUYOU"."owner", "__STORED_FCA76RUYOU"."package", "__STORED_FCA76RUYOU"."path"
FROM "qti"."__stored_fca76ruyou" AS "__STORED_FCA76RUYOU";

CREATE VIEW "__qti"."__stored_7nkho4rrkj" ("owner", "package", "path") AS
SELECT "__STORED_SKUHPHUX3S"."owner", "__STORED_SKUHPHUX3S"."package", "__STORED_SKUHPHUX3S"."path"
FROM "qti"."__stored_skuhphux3s" AS "__STORED_SKUHPHUX3S";

CREATE VIEW "__qti"."__stored_sdebj2cgm5" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_BX47DSOPA5"."assembly", "__STORED_BX47DSOPA5"."instance", "__STORED_BX47DSOPA5"."package", "__STORED_BX47DSOPA5"."start"
FROM "qti"."__stored_bx47dsopa5" AS "__STORED_BX47DSOPA5";

CREATE VIEW "__qti"."__stored_cyjtapkjbv" ("owner", "package", "path", "first", "last") AS
SELECT "__STORED_JHJVQVCQYR"."owner", "__STORED_JHJVQVCQYR"."package", "__STORED_JHJVQVCQYR"."path", "__STORED_JHJVQVCQYR"."first", "__STORED_JHJVQVCQYR"."last"
FROM "qti"."__stored_jhjvqvcqyr" AS "__STORED_JHJVQVCQYR";

CREATE VIEW "__qti"."__stored_pyqtx7k4xa" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_QABFF4ZIHJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_QABFF4ZIHJ"."kind" + 1]::"pg_catalog"."text", "__STORED_QABFF4ZIHJ"."package", "__STORED_QABFF4ZIHJ"."path", "__STORED_QABFF4ZIHJ"."start", "__STORED_QABFF4ZIHJ"."value", "__STORED_QABFF4ZIHJ"."value_digest"
FROM "qti"."__stored_qabff4zihj" AS "__STORED_QABFF4ZIHJ";

CREATE VIEW "__qti"."__stored_cw5u75cuye" ("package", "path", "selection", "start") AS
SELECT "__STORED_DOKGERSKWF"."package", "__STORED_DOKGERSKWF"."path", "__STORED_DOKGERSKWF"."selection", "__STORED_DOKGERSKWF"."start"
FROM "qti"."__stored_dokgerskwf" AS "__STORED_DOKGERSKWF";

CREATE VIEW "__qti"."__stored_cepwn233ye" ("package", "path", "start", "value") AS
SELECT "__STORED_2FKAC74XSC"."package", "__STORED_2FKAC74XSC"."path", "__STORED_2FKAC74XSC"."start", "__STORED_2FKAC74XSC"."value"
FROM "qti"."__stored_2fkac74xsc" AS "__STORED_2FKAC74XSC";

CREATE VIEW "__qti"."__stored_nfwclwoewh" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_6IJSYCZNEZ"."assembly", "__STORED_6IJSYCZNEZ"."identifier", "__STORED_6IJSYCZNEZ"."instance", "__STORED_6IJSYCZNEZ"."package", "__STORED_6IJSYCZNEZ"."path", "__STORED_6IJSYCZNEZ"."start"
FROM "qti"."__stored_6ijsycznez" AS "__STORED_6IJSYCZNEZ";

CREATE VIEW "__qti"."__stored_sszgzha45h" ("package", "path", "start") AS
SELECT "__STORED_RSOR7WQ4MO"."package", "__STORED_RSOR7WQ4MO"."path", "__STORED_RSOR7WQ4MO"."start"
FROM "qti"."__stored_rsor7wq4mo" AS "__STORED_RSOR7WQ4MO";

CREATE VIEW "__qti"."__stored_5ct5l2ixbx" ("instance", "package", "path") AS
SELECT "__STORED_CIW5IW5A2S"."instance", "__STORED_CIW5IW5A2S"."package", "__STORED_CIW5IW5A2S"."path"
FROM "qti"."__stored_ciw5iw5a2s" AS "__STORED_CIW5IW5A2S";

CREATE VIEW "__qti"."__stored_2tesjmjmvg" ("first", "package", "path", "start") AS
SELECT "__STORED_5URSA6WOXY"."first", "__STORED_5URSA6WOXY"."package", "__STORED_5URSA6WOXY"."path", "__STORED_5URSA6WOXY"."start"
FROM "qti"."__stored_5ursa6woxy" AS "__STORED_5URSA6WOXY";

CREATE VIEW "__qti"."__stored_v6lqa76zae" ("assembly", "instance", "package", "part", "path", "start") AS
SELECT "__STORED_2LR4Y4I5OS"."assembly", "__STORED_2LR4Y4I5OS"."instance", "__STORED_2LR4Y4I5OS"."package", "__STORED_2LR4Y4I5OS"."part", "__STORED_2LR4Y4I5OS"."path", "__STORED_2LR4Y4I5OS"."start"
FROM "qti"."__stored_2lr4y4i5os" AS "__STORED_2LR4Y4I5OS";

CREATE VIEW "__qti"."__stored_4q6p3jn2ql" ("package", "path", "section", "start") AS
SELECT "__STORED_MRNEJDSECQ"."package", "__STORED_MRNEJDSECQ"."path", "__STORED_MRNEJDSECQ"."section", "__STORED_MRNEJDSECQ"."start"
FROM "qti"."__stored_mrnejdsecq" AS "__STORED_MRNEJDSECQ";

CREATE VIEW "__qti"."__stored_f5sg4fwdto" ("package", "path", "start") AS
SELECT "__STORED_EJDHNTZ772"."package", "__STORED_EJDHNTZ772"."path", "__STORED_EJDHNTZ772"."start"
FROM "qti"."__stored_ejdhntz772" AS "__STORED_EJDHNTZ772";

CREATE VIEW "__qti"."__stored_faepv7f5kz" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_YHK63PVNDL"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_YHK63PVNDL"."direction" + 1]::"pg_catalog"."text", "__STORED_YHK63PVNDL"."package", "__STORED_YHK63PVNDL"."path", "__STORED_YHK63PVNDL"."start"
FROM "qti"."__stored_yhk63pvndl" AS "__STORED_YHK63PVNDL";

CREATE VIEW "__qti"."__stored_mqxygxplix" ("package", "path", "start") AS
SELECT "__STORED_NVR2TQXFOX"."package", "__STORED_NVR2TQXFOX"."path", "__STORED_NVR2TQXFOX"."start"
FROM "qti"."__stored_nvr2tqxfox" AS "__STORED_NVR2TQXFOX";

CREATE VIEW "__qti"."__stored_rzefolgmef" ("at", "cell", "package", "path") AS
SELECT "__STORED_54ECE5ICEL"."at", "__STORED_54ECE5ICEL"."cell", "__STORED_54ECE5ICEL"."package", "__STORED_54ECE5ICEL"."path"
FROM "qti"."__stored_54ece5icel" AS "__STORED_54ECE5ICEL";

CREATE VIEW "__qti"."__stored_zipbvm7n7f" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VKAD3TVZUE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_VKAD3TVZUE"."kind" + 1]::"pg_catalog"."text", "__STORED_VKAD3TVZUE"."package", "__STORED_VKAD3TVZUE"."path", "__STORED_VKAD3TVZUE"."start", "__STORED_VKAD3TVZUE"."value", "__STORED_VKAD3TVZUE"."value_digest"
FROM "qti"."__stored_vkad3tvzue" AS "__STORED_VKAD3TVZUE";

CREATE VIEW "__qti"."__stored_atpf2gex3i" ("assembly", "instance", "named", "named_kind", "named_kind_name", "package", "part_instance", "part_start", "point", "point_end", "source", "source_kind", "source_kind_name", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_SLVWGZOJLU"."assembly", "__STORED_SLVWGZOJLU"."instance", "__STORED_SLVWGZOJLU"."named", "__STORED_SLVWGZOJLU"."named_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_SLVWGZOJLU"."named_kind" + 1]::"pg_catalog"."text", "__STORED_SLVWGZOJLU"."package", "__STORED_SLVWGZOJLU"."part_instance", "__STORED_SLVWGZOJLU"."part_start", "__STORED_SLVWGZOJLU"."point", "__STORED_SLVWGZOJLU"."point_end", "__STORED_SLVWGZOJLU"."source", "__STORED_SLVWGZOJLU"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_SLVWGZOJLU"."source_kind" + 1]::"pg_catalog"."text", "__STORED_SLVWGZOJLU"."start", "__STORED_SLVWGZOJLU"."target_end", "__STORED_SLVWGZOJLU"."target_instance", "__STORED_SLVWGZOJLU"."target_path"
FROM "qti"."__stored_slvwgzojlu" AS "__STORED_SLVWGZOJLU";

CREATE VIEW "__qti"."__stored_tngwdmzglv" ("assembly", "end", "instance", "package", "parent", "path", "site", "site_document") AS
SELECT "__STORED_JAO5C5QZPU"."assembly", "__STORED_JAO5C5QZPU"."end", "__STORED_JAO5C5QZPU"."instance", "__STORED_JAO5C5QZPU"."package", "__STORED_JAO5C5QZPU"."parent", "__STORED_JAO5C5QZPU"."path", "__STORED_JAO5C5QZPU"."site", "__STORED_JAO5C5QZPU"."site_document"
FROM "qti"."__stored_jao5c5qzpu" AS "__STORED_JAO5C5QZPU";

CREATE VIEW "__qti"."__stored_jyrdfmc2zg" ("package", "target") AS
SELECT "__STORED_XZX522CEZZ"."package", "__STORED_XZX522CEZZ"."target"
FROM "qti"."__stored_xzx522cezz" AS "__STORED_XZX522CEZZ";

CREATE VIEW "__qti"."__stored_tdoi5mhse4" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_YTN6CF5HVF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YTN6CF5HVF"."kind" + 1]::"pg_catalog"."text", "__STORED_YTN6CF5HVF"."package", "__STORED_YTN6CF5HVF"."path", "__STORED_YTN6CF5HVF"."start", "__STORED_YTN6CF5HVF"."value", "__STORED_YTN6CF5HVF"."value_digest"
FROM "qti"."__stored_ytn6cf5hvf" AS "__STORED_YTN6CF5HVF";

CREATE VIEW "__qti"."__stored_u2wt2ujp2r" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_PTVAPBDZEF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_PTVAPBDZEF"."kind" + 1]::"pg_catalog"."text", "__STORED_PTVAPBDZEF"."package", "__STORED_PTVAPBDZEF"."path", "__STORED_PTVAPBDZEF"."start", "__STORED_PTVAPBDZEF"."value", "__STORED_PTVAPBDZEF"."value_digest"
FROM "qti"."__stored_ptvapbdzef" AS "__STORED_PTVAPBDZEF";

CREATE VIEW "__qti"."__stored_s4gaetluew" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_UMVEAGZ4HD"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_UMVEAGZ4HD"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_UMVEAGZ4HD"."identifier", "__STORED_UMVEAGZ4HD"."package", "__STORED_UMVEAGZ4HD"."path", "__STORED_UMVEAGZ4HD"."start"
FROM "qti"."__stored_umveagz4hd" AS "__STORED_UMVEAGZ4HD";

CREATE VIEW "__qti"."__stored_vc2vx6cmoa" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_D5H4VLRQJ6"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_D5H4VLRQJ6"."code" + 1]::"pg_catalog"."text", "__STORED_D5H4VLRQJ6"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_D5H4VLRQJ6"."kind" + 1]::"pg_catalog"."text", "__STORED_D5H4VLRQJ6"."package", "__STORED_D5H4VLRQJ6"."path", "__STORED_D5H4VLRQJ6"."start"
FROM "qti"."__stored_d5h4vlrqj6" AS "__STORED_D5H4VLRQJ6";

CREATE VIEW "__qti"."__stored_isbpgt2ie4" ("assembly", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_BU4AK4XPPC"."assembly", "__STORED_BU4AK4XPPC"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_BU4AK4XPPC"."attribute" + 1]::"pg_catalog"."text", "__STORED_BU4AK4XPPC"."before", "__STORED_BU4AK4XPPC"."identifier", "__STORED_BU4AK4XPPC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BU4AK4XPPC"."kind" + 1]::"pg_catalog"."text", "__STORED_BU4AK4XPPC"."package", "__STORED_BU4AK4XPPC"."path", "__STORED_BU4AK4XPPC"."start"
FROM "qti"."__stored_bu4ak4xppc" AS "__STORED_BU4AK4XPPC";

CREATE VIEW "__qti"."__stored_izazkxmt7e" ("package", "path", "scope", "start") AS
SELECT "__STORED_AQQFNUGHTR"."package", "__STORED_AQQFNUGHTR"."path", "__STORED_AQQFNUGHTR"."scope", "__STORED_AQQFNUGHTR"."start"
FROM "qti"."__stored_aqqfnughtr" AS "__STORED_AQQFNUGHTR";

CREATE VIEW "__qti"."__stored_nkcieym2ed" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_WRID3VB4RW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WRID3VB4RW"."kind" + 1]::"pg_catalog"."text", "__STORED_WRID3VB4RW"."package", "__STORED_WRID3VB4RW"."path", "__STORED_WRID3VB4RW"."start", "__STORED_WRID3VB4RW"."value", "__STORED_WRID3VB4RW"."value_digest"
FROM "qti"."__stored_wrid3vb4rw" AS "__STORED_WRID3VB4RW";

CREATE VIEW "__qti"."__stored_4buxswzrlp" ("assembly", "instance", "package") AS
SELECT "__STORED_GPMNZACLJG"."assembly", "__STORED_GPMNZACLJG"."instance", "__STORED_GPMNZACLJG"."package"
FROM "qti"."__stored_gpmnzacljg" AS "__STORED_GPMNZACLJG";

CREATE VIEW "__qti"."__stored_5o3p5m47wh" ("package", "parent", "path") AS
SELECT "__STORED_FV4O7GV4GU"."package", "__STORED_FV4O7GV4GU"."parent", "__STORED_FV4O7GV4GU"."path"
FROM "qti"."__stored_fv4o7gv4gu" AS "__STORED_FV4O7GV4GU";

CREATE VIEW "__qti"."__stored_tu4azk6wta" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TZSFHETHWO"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TZSFHETHWO"."kind" + 1]::"pg_catalog"."text", "__STORED_TZSFHETHWO"."package", "__STORED_TZSFHETHWO"."path", "__STORED_TZSFHETHWO"."start", "__STORED_TZSFHETHWO"."value", "__STORED_TZSFHETHWO"."value_digest"
FROM "qti"."__stored_tzsfhethwo" AS "__STORED_TZSFHETHWO";

CREATE VIEW "__qti"."__stored_e7ihkhuydf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3PDYPMDW3A"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3PDYPMDW3A"."kind" + 1]::"pg_catalog"."text", "__STORED_3PDYPMDW3A"."package", "__STORED_3PDYPMDW3A"."path", "__STORED_3PDYPMDW3A"."start", "__STORED_3PDYPMDW3A"."value", "__STORED_3PDYPMDW3A"."value_digest"
FROM "qti"."__stored_3pdypmdw3a" AS "__STORED_3PDYPMDW3A";

CREATE VIEW "__qti"."__stored_23lckjfjse" ("at", "cell", "package", "path") AS
SELECT "__STORED_LPSVUODCL3"."at", "__STORED_LPSVUODCL3"."cell", "__STORED_LPSVUODCL3"."package", "__STORED_LPSVUODCL3"."path"
FROM "qti"."__stored_lpsvuodcl3" AS "__STORED_LPSVUODCL3";

CREATE VIEW "__qti"."__stored_gdsabzw737" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_J2DL6YWYYN"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J2DL6YWYYN"."kind" + 1]::"pg_catalog"."text", "__STORED_J2DL6YWYYN"."package", "__STORED_J2DL6YWYYN"."path", "__STORED_J2DL6YWYYN"."start", "__STORED_J2DL6YWYYN"."value", "__STORED_J2DL6YWYYN"."value_digest"
FROM "qti"."__stored_j2dl6ywyyn" AS "__STORED_J2DL6YWYYN";

CREATE VIEW "__qti"."__stored_xon5czdoqe" ("at", "package", "path", "start") AS
SELECT "__STORED_C3NRFRKXTJ"."at", "__STORED_C3NRFRKXTJ"."package", "__STORED_C3NRFRKXTJ"."path", "__STORED_C3NRFRKXTJ"."start"
FROM "qti"."__stored_c3nrfrkxtj" AS "__STORED_C3NRFRKXTJ";

CREATE VIEW "__qti"."__stored_kkh2lgnsmw" ("assembly", "package") AS
SELECT "__STORED_AXE2H7PRQJ"."assembly", "__STORED_AXE2H7PRQJ"."package"
FROM "qti"."__stored_axe2h7prqj" AS "__STORED_AXE2H7PRQJ";

CREATE VIEW "__qti"."__stored_sxx5ctpsca" ("package", "path", "start", "type", "type_name") AS
SELECT "__STORED_FDLNPGCO7K"."package", "__STORED_FDLNPGCO7K"."path", "__STORED_FDLNPGCO7K"."start", "__STORED_FDLNPGCO7K"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_FDLNPGCO7K"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_fdlnpgco7k" AS "__STORED_FDLNPGCO7K";

CREATE VIEW "__qti"."__stored_ogan34ttfr" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_LSOV2CRLMI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LSOV2CRLMI"."kind" + 1]::"pg_catalog"."text", "__STORED_LSOV2CRLMI"."package", "__STORED_LSOV2CRLMI"."path", "__STORED_LSOV2CRLMI"."start", "__STORED_LSOV2CRLMI"."value", "__STORED_LSOV2CRLMI"."value_digest"
FROM "qti"."__stored_lsov2crlmi" AS "__STORED_LSOV2CRLMI";

CREATE VIEW "__qti"."__stored_n3kz7u3a5m" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_YLO7G4FQKT"."package", "__STORED_YLO7G4FQKT"."start", "__STORED_YLO7G4FQKT"."value", "__STORED_YLO7G4FQKT"."value_digest"
FROM "qti"."__stored_ylo7g4fqkt" AS "__STORED_YLO7G4FQKT";

CREATE VIEW "__qti"."__stored_lcdba3unnd" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_X7LS3Z2DGA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_X7LS3Z2DGA"."kind" + 1]::"pg_catalog"."text", "__STORED_X7LS3Z2DGA"."package", "__STORED_X7LS3Z2DGA"."path", "__STORED_X7LS3Z2DGA"."start", "__STORED_X7LS3Z2DGA"."value", "__STORED_X7LS3Z2DGA"."value_digest"
FROM "qti"."__stored_x7ls3z2dga" AS "__STORED_X7LS3Z2DGA";

CREATE VIEW "__qti"."__stored_r4ixicgcal" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_V2KVSCXDPH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_V2KVSCXDPH"."kind" + 1]::"pg_catalog"."text", "__STORED_V2KVSCXDPH"."package", "__STORED_V2KVSCXDPH"."path", "__STORED_V2KVSCXDPH"."start", "__STORED_V2KVSCXDPH"."value", "__STORED_V2KVSCXDPH"."value_digest"
FROM "qti"."__stored_v2kvscxdph" AS "__STORED_V2KVSCXDPH";

CREATE VIEW "__qti"."__stored_ihss7bgzec" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TENRDS3CYW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TENRDS3CYW"."kind" + 1]::"pg_catalog"."text", "__STORED_TENRDS3CYW"."package", "__STORED_TENRDS3CYW"."path", "__STORED_TENRDS3CYW"."start", "__STORED_TENRDS3CYW"."value", "__STORED_TENRDS3CYW"."value_digest"
FROM "qti"."__stored_tenrds3cyw" AS "__STORED_TENRDS3CYW";

CREATE VIEW "__qti"."__stored_3jk7c5wgmv" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KIO6HAGA3Y"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KIO6HAGA3Y"."kind" + 1]::"pg_catalog"."text", "__STORED_KIO6HAGA3Y"."package", "__STORED_KIO6HAGA3Y"."path", "__STORED_KIO6HAGA3Y"."start", "__STORED_KIO6HAGA3Y"."value", "__STORED_KIO6HAGA3Y"."value_digest"
FROM "qti"."__stored_kio6haga3y" AS "__STORED_KIO6HAGA3Y";

CREATE VIEW "__qti"."__stored_jhc2sqqoyc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GRI5KEDD6B"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GRI5KEDD6B"."kind" + 1]::"pg_catalog"."text", "__STORED_GRI5KEDD6B"."package", "__STORED_GRI5KEDD6B"."path", "__STORED_GRI5KEDD6B"."start", "__STORED_GRI5KEDD6B"."value", "__STORED_GRI5KEDD6B"."value_digest"
FROM "qti"."__stored_gri5kedd6b" AS "__STORED_GRI5KEDD6B";

CREATE VIEW "__qti"."__stored_n2vfa2763g" ("owner", "package", "path", "section") AS
SELECT "__STORED_VEAW74Z6WQ"."owner", "__STORED_VEAW74Z6WQ"."package", "__STORED_VEAW74Z6WQ"."path", "__STORED_VEAW74Z6WQ"."section"
FROM "qti"."__stored_veaw74z6wq" AS "__STORED_VEAW74Z6WQ";

CREATE VIEW "__qti"."__stored_22p3inmefj" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_DPUHKJAEA7"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_DPUHKJAEA7"."code" + 1]::"pg_catalog"."text", "__STORED_DPUHKJAEA7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DPUHKJAEA7"."kind" + 1]::"pg_catalog"."text", "__STORED_DPUHKJAEA7"."package", "__STORED_DPUHKJAEA7"."path", "__STORED_DPUHKJAEA7"."start", "__STORED_DPUHKJAEA7"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_DPUHKJAEA7"."value_base" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_dpuhkjaea7" AS "__STORED_DPUHKJAEA7";

CREATE VIEW "__qti"."__stored_uigwduqbve" ("package", "path", "start") AS
SELECT "__STORED_AM6RKJH6IY"."package", "__STORED_AM6RKJH6IY"."path", "__STORED_AM6RKJH6IY"."start"
FROM "qti"."__stored_am6rkjh6iy" AS "__STORED_AM6RKJH6IY";

CREATE VIEW "__qti"."__stored_coy6nbemud" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_FLLB6YXBGF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_FLLB6YXBGF"."kind" + 1]::"pg_catalog"."text", "__STORED_FLLB6YXBGF"."package", "__STORED_FLLB6YXBGF"."path", "__STORED_FLLB6YXBGF"."start", "__STORED_FLLB6YXBGF"."value", "__STORED_FLLB6YXBGF"."value_digest"
FROM "qti"."__stored_fllb6yxbgf" AS "__STORED_FLLB6YXBGF";

CREATE VIEW "__qti"."__stored_6smrfs6n24" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZLHKWNR7SH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZLHKWNR7SH"."kind" + 1]::"pg_catalog"."text", "__STORED_ZLHKWNR7SH"."package", "__STORED_ZLHKWNR7SH"."path", "__STORED_ZLHKWNR7SH"."start", "__STORED_ZLHKWNR7SH"."value", "__STORED_ZLHKWNR7SH"."value_digest"
FROM "qti"."__stored_zlhkwnr7sh" AS "__STORED_ZLHKWNR7SH";

CREATE VIEW "__qti"."__stored_4fkkcgkn6c" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_YCL2TTS2VH"."assembly", "__STORED_YCL2TTS2VH"."instance", "__STORED_YCL2TTS2VH"."operator", "__STORED_YCL2TTS2VH"."package", "__STORED_YCL2TTS2VH"."path"
FROM "qti"."__stored_ycl2tts2vh" AS "__STORED_YCL2TTS2VH";

CREATE VIEW "__qti"."__stored_dlj43aflrb" ("cell", "own", "own_name", "package", "passes", "passes_name", "path", "start", "state", "state_name") AS
SELECT "__STORED_QGWMP3PC2X"."cell", "__STORED_QGWMP3PC2X"."own", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_QGWMP3PC2X"."own" + 1]::"pg_catalog"."text", "__STORED_QGWMP3PC2X"."package", "__STORED_QGWMP3PC2X"."passes", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_QGWMP3PC2X"."passes" + 1]::"pg_catalog"."text", "__STORED_QGWMP3PC2X"."path", "__STORED_QGWMP3PC2X"."start", "__STORED_QGWMP3PC2X"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_QGWMP3PC2X"."state" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_qgwmp3pc2x" AS "__STORED_QGWMP3PC2X";

CREATE VIEW "__qti"."__stored_7o4fixxhh6" ("assembly", "instance", "package", "part") AS
SELECT "__STORED_TYJEYOMZK4"."assembly", "__STORED_TYJEYOMZK4"."instance", "__STORED_TYJEYOMZK4"."package", "__STORED_TYJEYOMZK4"."part"
FROM "qti"."__stored_tyjeyomzk4" AS "__STORED_TYJEYOMZK4";

CREATE VIEW "__qti"."__stored_oeezu727jg" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_NN6OB5IPRC"."assembly", "__STORED_NN6OB5IPRC"."identifier", "__STORED_NN6OB5IPRC"."instance", "__STORED_NN6OB5IPRC"."package", "__STORED_NN6OB5IPRC"."path", "__STORED_NN6OB5IPRC"."start"
FROM "qti"."__stored_nn6ob5iprc" AS "__STORED_NN6OB5IPRC";

CREATE VIEW "__qti"."__stored_wenj2dzjdd" ("package", "path", "section", "select", "parts") AS
SELECT "__STORED_PZLIHZQC2I"."package", "__STORED_PZLIHZQC2I"."path", "__STORED_PZLIHZQC2I"."section", "__STORED_PZLIHZQC2I"."select", "__STORED_PZLIHZQC2I"."parts"
FROM "qti"."__stored_pzlihzqc2i" AS "__STORED_PZLIHZQC2I";

CREATE VIEW "__qti"."__stored_aggiua6vng" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZLJTHTCAC5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZLJTHTCAC5"."kind" + 1]::"pg_catalog"."text", "__STORED_ZLJTHTCAC5"."package", "__STORED_ZLJTHTCAC5"."path", "__STORED_ZLJTHTCAC5"."start", "__STORED_ZLJTHTCAC5"."value", "__STORED_ZLJTHTCAC5"."value_digest"
FROM "qti"."__stored_zljthtcac5" AS "__STORED_ZLJTHTCAC5";

CREATE VIEW "__qti"."__stored_kksnaeudyv" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_WNMWYIYY3Y"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WNMWYIYY3Y"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_WNMWYIYY3Y"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_WNMWYIYY3Y"."attribute" + 1]::"pg_catalog"."text", "__STORED_WNMWYIYY3Y"."bytes", "__STORED_WNMWYIYY3Y"."identifier", "__STORED_WNMWYIYY3Y"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WNMWYIYY3Y"."kind" + 1]::"pg_catalog"."text", "__STORED_WNMWYIYY3Y"."package", "__STORED_WNMWYIYY3Y"."path", "__STORED_WNMWYIYY3Y"."start"
FROM "qti"."__stored_wnmwyiyy3y" AS "__STORED_WNMWYIYY3Y";

CREATE VIEW "__qti"."__stored_64ovsnt5of" ("identifier", "package", "path", "start") AS
SELECT "__STORED_N52NJ3XL6E"."identifier", "__STORED_N52NJ3XL6E"."package", "__STORED_N52NJ3XL6E"."path", "__STORED_N52NJ3XL6E"."start"
FROM "qti"."__stored_n52nj3xl6e" AS "__STORED_N52NJ3XL6E";

CREATE VIEW "__qti"."__stored_4khyag5e25" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_X6H7STE3OB"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_X6H7STE3OB"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_X6H7STE3OB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_X6H7STE3OB"."attribute" + 1]::"pg_catalog"."text", "__STORED_X6H7STE3OB"."bytes", "__STORED_X6H7STE3OB"."identifier", "__STORED_X6H7STE3OB"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_X6H7STE3OB"."kind" + 1]::"pg_catalog"."text", "__STORED_X6H7STE3OB"."package", "__STORED_X6H7STE3OB"."path", "__STORED_X6H7STE3OB"."start"
FROM "qti"."__stored_x6h7ste3ob" AS "__STORED_X6H7STE3OB";

CREATE VIEW "__qti"."__stored_6qp25asqjt" ("anchor", "anchor_document", "assembly", "instance", "package") AS
SELECT "__STORED_AFCQA3WYNW"."anchor", "__STORED_AFCQA3WYNW"."anchor_document", "__STORED_AFCQA3WYNW"."assembly", "__STORED_AFCQA3WYNW"."instance", "__STORED_AFCQA3WYNW"."package"
FROM "qti"."__stored_afcqa3wynw" AS "__STORED_AFCQA3WYNW";

CREATE VIEW "__qti"."__stored_fqx5wbj5mx" ("assembly", "identifier", "instance", "item", "package", "path", "start") AS
SELECT "__STORED_LYJ64PRQCK"."assembly", "__STORED_LYJ64PRQCK"."identifier", "__STORED_LYJ64PRQCK"."instance", "__STORED_LYJ64PRQCK"."item", "__STORED_LYJ64PRQCK"."package", "__STORED_LYJ64PRQCK"."path", "__STORED_LYJ64PRQCK"."start"
FROM "qti"."__stored_lyj64prqck" AS "__STORED_LYJ64PRQCK";

CREATE VIEW "__qti"."__stored_mjxzv5tqqj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_H6WSBBCPUG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_H6WSBBCPUG"."kind" + 1]::"pg_catalog"."text", "__STORED_H6WSBBCPUG"."package", "__STORED_H6WSBBCPUG"."path", "__STORED_H6WSBBCPUG"."start", "__STORED_H6WSBBCPUG"."value", "__STORED_H6WSBBCPUG"."value_digest"
FROM "qti"."__stored_h6wsbbcpug" AS "__STORED_H6WSBBCPUG";

CREATE VIEW "__qti"."__stored_fd3vjts6or" ("assembly", "instance", "package", "path", "section") AS
SELECT "__STORED_3Z5SNM4QDU"."assembly", "__STORED_3Z5SNM4QDU"."instance", "__STORED_3Z5SNM4QDU"."package", "__STORED_3Z5SNM4QDU"."path", "__STORED_3Z5SNM4QDU"."section"
FROM "qti"."__stored_3z5snm4qdu" AS "__STORED_3Z5SNM4QDU";

CREATE VIEW "__qti"."__stored_mchxdlos5x" ("package", "path", "ref", "start", "template") AS
SELECT "__STORED_PDP7W7DOZY"."package", "__STORED_PDP7W7DOZY"."path", "__STORED_PDP7W7DOZY"."ref", "__STORED_PDP7W7DOZY"."start", "__STORED_PDP7W7DOZY"."template"
FROM "qti"."__stored_pdp7w7dozy" AS "__STORED_PDP7W7DOZY";

CREATE VIEW "__qti"."__stored_paf5eo2asx" ("at", "cn", "package", "path") AS
SELECT "__STORED_GOIPG23YFN"."at", "__STORED_GOIPG23YFN"."cn", "__STORED_GOIPG23YFN"."package", "__STORED_GOIPG23YFN"."path"
FROM "qti"."__stored_goipg23yfn" AS "__STORED_GOIPG23YFN";

CREATE VIEW "__qti"."__stored_qb5jc4l7y6" ("assembly", "attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_Y3535O3TKB"."assembly", "__STORED_Y3535O3TKB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Y3535O3TKB"."attribute" + 1]::"pg_catalog"."text", "__STORED_Y3535O3TKB"."identifier", "__STORED_Y3535O3TKB"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_Y3535O3TKB"."kind" + 1]::"pg_catalog"."text", "__STORED_Y3535O3TKB"."package", "__STORED_Y3535O3TKB"."path", "__STORED_Y3535O3TKB"."start"
FROM "qti"."__stored_y3535o3tkb" AS "__STORED_Y3535O3TKB";

CREATE VIEW "__qti"."__stored_rpw4khzgwt" ("package", "path") AS
SELECT "__STORED_4MX3DOVR3C"."package", "__STORED_4MX3DOVR3C"."path"
FROM "qti"."__stored_4mx3dovr3c" AS "__STORED_4MX3DOVR3C";

CREATE VIEW "__qti"."__stored_bvdqsb5mit" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_3UVKFHTQPI"."assembly", "__STORED_3UVKFHTQPI"."instance", "__STORED_3UVKFHTQPI"."package", "__STORED_3UVKFHTQPI"."path", "__STORED_3UVKFHTQPI"."start"
FROM "qti"."__stored_3uvkfhtqpi" AS "__STORED_3UVKFHTQPI";

CREATE VIEW "__qti"."__stored_p5xy5tnnbj" ("at", "package", "path", "share") AS
SELECT "__STORED_EOUMXNAB77"."at", "__STORED_EOUMXNAB77"."package", "__STORED_EOUMXNAB77"."path", "__STORED_EOUMXNAB77"."share"
FROM "qti"."__stored_eoumxnab77" AS "__STORED_EOUMXNAB77";

CREATE VIEW "__qti"."__stored_42xcgi2iwd" ("package", "path", "start") AS
SELECT "__STORED_BX7XP3ZDFN"."package", "__STORED_BX7XP3ZDFN"."path", "__STORED_BX7XP3ZDFN"."start"
FROM "qti"."__stored_bx7xp3zdfn" AS "__STORED_BX7XP3ZDFN";

CREATE VIEW "__qti"."__stored_bncr577i6z" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_DV4ZQIOKU4"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DV4ZQIOKU4"."kind" + 1]::"pg_catalog"."text", "__STORED_DV4ZQIOKU4"."package", "__STORED_DV4ZQIOKU4"."path", "__STORED_DV4ZQIOKU4"."start", "__STORED_DV4ZQIOKU4"."value", "__STORED_DV4ZQIOKU4"."value_digest"
FROM "qti"."__stored_dv4zqioku4" AS "__STORED_DV4ZQIOKU4";

CREATE VIEW "__qti"."__stored_ihfbckcu3z" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_32ISHI4HKG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_32ISHI4HKG"."kind" + 1]::"pg_catalog"."text", "__STORED_32ISHI4HKG"."package", "__STORED_32ISHI4HKG"."path", "__STORED_32ISHI4HKG"."start", "__STORED_32ISHI4HKG"."value", "__STORED_32ISHI4HKG"."value_digest"
FROM "qti"."__stored_32ishi4hkg" AS "__STORED_32ISHI4HKG";

CREATE VIEW "__qti"."__stored_34f2jmb6c7" ("package", "path", "section", "start") AS
SELECT "__STORED_PT63DWK4KC"."package", "__STORED_PT63DWK4KC"."path", "__STORED_PT63DWK4KC"."section", "__STORED_PT63DWK4KC"."start"
FROM "qti"."__stored_pt63dwk4kc" AS "__STORED_PT63DWK4KC";

CREATE VIEW "__qti"."__stored_rfc73enjcn" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GTEQQZLFOX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GTEQQZLFOX"."kind" + 1]::"pg_catalog"."text", "__STORED_GTEQQZLFOX"."package", "__STORED_GTEQQZLFOX"."path", "__STORED_GTEQQZLFOX"."start", "__STORED_GTEQQZLFOX"."value", "__STORED_GTEQQZLFOX"."value_digest"
FROM "qti"."__stored_gteqqzlfox" AS "__STORED_GTEQQZLFOX";

CREATE VIEW "__qti"."__stored_zwynfo4h4a" ("fragment", "package", "path", "start") AS
SELECT "__STORED_YCA6RWM45J"."fragment", "__STORED_YCA6RWM45J"."package", "__STORED_YCA6RWM45J"."path", "__STORED_YCA6RWM45J"."start"
FROM "qti"."__stored_yca6rwm45j" AS "__STORED_YCA6RWM45J";

CREATE VIEW "__qti"."__stored_bjlmlkd5rl" ("ancestry", "children", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_K5F3G6A2ER"."ancestry", "__STORED_K5F3G6A2ER"."children", "__STORED_K5F3G6A2ER"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_K5F3G6A2ER"."governor" + 1]::"pg_catalog"."text", "__STORED_K5F3G6A2ER"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_K5F3G6A2ER"."kind" + 1]::"pg_catalog"."text", "__STORED_K5F3G6A2ER"."nearest", "__STORED_K5F3G6A2ER"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_K5F3G6A2ER"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_K5F3G6A2ER"."package", "__STORED_K5F3G6A2ER"."parent", "__STORED_K5F3G6A2ER"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_K5F3G6A2ER"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_K5F3G6A2ER"."path", "__STORED_K5F3G6A2ER"."start"
FROM "qti"."__stored_k5f3g6a2er" AS "__STORED_K5F3G6A2ER";

CREATE VIEW "__qti"."__stored_beowt6v7ns" ("assembly", "instance", "owner", "package", "path", "source", "start", "target") AS
SELECT "__STORED_OJOASX2FSM"."assembly", "__STORED_OJOASX2FSM"."instance", "__STORED_OJOASX2FSM"."owner", "__STORED_OJOASX2FSM"."package", "__STORED_OJOASX2FSM"."path", "__STORED_OJOASX2FSM"."source", "__STORED_OJOASX2FSM"."start", "__STORED_OJOASX2FSM"."target"
FROM "qti"."__stored_ojoasx2fsm" AS "__STORED_OJOASX2FSM";

CREATE VIEW "__qti"."__stored_otglqdwlxf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_HVAVV4MU7K"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HVAVV4MU7K"."kind" + 1]::"pg_catalog"."text", "__STORED_HVAVV4MU7K"."package", "__STORED_HVAVV4MU7K"."path", "__STORED_HVAVV4MU7K"."start", "__STORED_HVAVV4MU7K"."value", "__STORED_HVAVV4MU7K"."value_digest"
FROM "qti"."__stored_hvavv4mu7k" AS "__STORED_HVAVV4MU7K";

CREATE VIEW "__qti"."__stored_alppfszxwp" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_7K3TGJ3ZCU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7K3TGJ3ZCU"."kind" + 1]::"pg_catalog"."text", "__STORED_7K3TGJ3ZCU"."package", "__STORED_7K3TGJ3ZCU"."path", "__STORED_7K3TGJ3ZCU"."start", "__STORED_7K3TGJ3ZCU"."value", "__STORED_7K3TGJ3ZCU"."value_digest"
FROM "qti"."__stored_7k3tgj3zcu" AS "__STORED_7K3TGJ3ZCU";

CREATE VIEW "__qti"."__stored_7uqcr6zwex" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_U4IS3HRSXU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_U4IS3HRSXU"."kind" + 1]::"pg_catalog"."text", "__STORED_U4IS3HRSXU"."package", "__STORED_U4IS3HRSXU"."path", "__STORED_U4IS3HRSXU"."start", "__STORED_U4IS3HRSXU"."value", "__STORED_U4IS3HRSXU"."value_digest"
FROM "qti"."__stored_u4is3hrsxu" AS "__STORED_U4IS3HRSXU";

CREATE VIEW "__qti"."__stored_cumo36kqb7" ("package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_PMXP3M5Z44"."package", "__STORED_PMXP3M5Z44"."path", "__STORED_PMXP3M5Z44"."source", "__STORED_PMXP3M5Z44"."source_end", "__STORED_PMXP3M5Z44"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_PMXP3M5Z44"."source_kind" + 1]::"pg_catalog"."text", "__STORED_PMXP3M5Z44"."start", "__STORED_PMXP3M5Z44"."target"
FROM "qti"."__stored_pmxp3m5z44" AS "__STORED_PMXP3M5Z44";

CREATE VIEW "__qti"."__stored_2kgclkkhcq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_5NUPBRNQRX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_5NUPBRNQRX"."kind" + 1]::"pg_catalog"."text", "__STORED_5NUPBRNQRX"."package", "__STORED_5NUPBRNQRX"."path", "__STORED_5NUPBRNQRX"."start", "__STORED_5NUPBRNQRX"."value", "__STORED_5NUPBRNQRX"."value_digest"
FROM "qti"."__stored_5nupbrnqrx" AS "__STORED_5NUPBRNQRX";

CREATE VIEW "__qti"."__stored_rt2gemmifx" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BHUYS74LQA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BHUYS74LQA"."kind" + 1]::"pg_catalog"."text", "__STORED_BHUYS74LQA"."package", "__STORED_BHUYS74LQA"."path", "__STORED_BHUYS74LQA"."start", "__STORED_BHUYS74LQA"."value", "__STORED_BHUYS74LQA"."value_digest"
FROM "qti"."__stored_bhuys74lqa" AS "__STORED_BHUYS74LQA";

CREATE VIEW "__qti"."__stored_ifcpx4q7wt" ("anchor", "anchor_document", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_ORRISSOWPC"."anchor", "__STORED_ORRISSOWPC"."anchor_document", "__STORED_ORRISSOWPC"."assembly", "__STORED_ORRISSOWPC"."id_digest", "__STORED_ORRISSOWPC"."instance", "__STORED_ORRISSOWPC"."owner", "__STORED_ORRISSOWPC"."package"
FROM "qti"."__stored_orrissowpc" AS "__STORED_ORRISSOWPC";

CREATE VIEW "__qti"."__stored_bpixyiksjj" ("assembly", "instance", "package", "section", "start") AS
SELECT "__STORED_GAKBJT2DRX"."assembly", "__STORED_GAKBJT2DRX"."instance", "__STORED_GAKBJT2DRX"."package", "__STORED_GAKBJT2DRX"."section", "__STORED_GAKBJT2DRX"."start"
FROM "qti"."__stored_gakbjt2drx" AS "__STORED_GAKBJT2DRX";

CREATE VIEW "__qti"."__stored_cmpq2qfkpv" ("package", "path", "start") AS
SELECT "__STORED_63YYYHTK6Z"."package", "__STORED_63YYYHTK6Z"."path", "__STORED_63YYYHTK6Z"."start"
FROM "qti"."__stored_63yyyhtk6z" AS "__STORED_63YYYHTK6Z";

CREATE VIEW "__qti"."__stored_lsmp7kvv2w" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_J7AYHOPGL6"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J7AYHOPGL6"."kind" + 1]::"pg_catalog"."text", "__STORED_J7AYHOPGL6"."package", "__STORED_J7AYHOPGL6"."path", "__STORED_J7AYHOPGL6"."start", "__STORED_J7AYHOPGL6"."value", "__STORED_J7AYHOPGL6"."value_digest"
FROM "qti"."__stored_j7ayhopgl6" AS "__STORED_J7AYHOPGL6";

CREATE VIEW "__qti"."__stored_s3t2nizl5p" ("instance", "package", "path") AS
SELECT "__STORED_TTOKL33V6G"."instance", "__STORED_TTOKL33V6G"."package", "__STORED_TTOKL33V6G"."path"
FROM "qti"."__stored_ttokl33v6g" AS "__STORED_TTOKL33V6G";

CREATE VIEW "__qti"."__stored_tf4sl5tvn3" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_5PTFIO4ZGB"."assembly", "__STORED_5PTFIO4ZGB"."instance", "__STORED_5PTFIO4ZGB"."operator", "__STORED_5PTFIO4ZGB"."package", "__STORED_5PTFIO4ZGB"."path"
FROM "qti"."__stored_5ptfio4zgb" AS "__STORED_5PTFIO4ZGB";

CREATE VIEW "__qti"."__stored_ymm2urqic5" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3RID7O4QBG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3RID7O4QBG"."kind" + 1]::"pg_catalog"."text", "__STORED_3RID7O4QBG"."package", "__STORED_3RID7O4QBG"."path", "__STORED_3RID7O4QBG"."start", "__STORED_3RID7O4QBG"."value", "__STORED_3RID7O4QBG"."value_digest"
FROM "qti"."__stored_3rid7o4qbg" AS "__STORED_3RID7O4QBG";

CREATE VIEW "__qti"."__stored_jkyctc3kqz" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_XIICZL4EQF"."code", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_XIICZL4EQF"."code" + 1]::"pg_catalog"."text", "__STORED_XIICZL4EQF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_XIICZL4EQF"."kind" + 1]::"pg_catalog"."text", "__STORED_XIICZL4EQF"."package", "__STORED_XIICZL4EQF"."path", "__STORED_XIICZL4EQF"."start"
FROM "qti"."__stored_xiiczl4eqf" AS "__STORED_XIICZL4EQF";

CREATE VIEW "__qti"."__stored_jcmbhv3wt2" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_Y64EXRAIZH"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_Y64EXRAIZH"."code" + 1]::"pg_catalog"."text", "__STORED_Y64EXRAIZH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_Y64EXRAIZH"."kind" + 1]::"pg_catalog"."text", "__STORED_Y64EXRAIZH"."package", "__STORED_Y64EXRAIZH"."path", "__STORED_Y64EXRAIZH"."start"
FROM "qti"."__stored_y64exraizh" AS "__STORED_Y64EXRAIZH";

CREATE VIEW "__qti"."__stored_buolziujmr" ("identifier", "package", "path", "ref", "start") AS
SELECT "__STORED_XGNZ6RGERW"."identifier", "__STORED_XGNZ6RGERW"."package", "__STORED_XGNZ6RGERW"."path", "__STORED_XGNZ6RGERW"."ref", "__STORED_XGNZ6RGERW"."start"
FROM "qti"."__stored_xgnz6rgerw" AS "__STORED_XGNZ6RGERW";

CREATE VIEW "__qti"."__stored_kg7lwcv3ps" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_J6HBV5TB7J"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J6HBV5TB7J"."kind" + 1]::"pg_catalog"."text", "__STORED_J6HBV5TB7J"."package", "__STORED_J6HBV5TB7J"."path", "__STORED_J6HBV5TB7J"."start", "__STORED_J6HBV5TB7J"."value", "__STORED_J6HBV5TB7J"."value_digest"
FROM "qti"."__stored_j6hbv5tb7j" AS "__STORED_J6HBV5TB7J";

CREATE VIEW "__qti"."__stored_m2ryy3edpe" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_3FWEDFGYKM"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_3FWEDFGYKM"."direction" + 1]::"pg_catalog"."text", "__STORED_3FWEDFGYKM"."package", "__STORED_3FWEDFGYKM"."path", "__STORED_3FWEDFGYKM"."start"
FROM "qti"."__stored_3fwedfgykm" AS "__STORED_3FWEDFGYKM";

CREATE VIEW "__qti"."__stored_ksqroot3la" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IVH5PONTLX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IVH5PONTLX"."kind" + 1]::"pg_catalog"."text", "__STORED_IVH5PONTLX"."package", "__STORED_IVH5PONTLX"."path", "__STORED_IVH5PONTLX"."start", "__STORED_IVH5PONTLX"."value", "__STORED_IVH5PONTLX"."value_digest"
FROM "qti"."__stored_ivh5pontlx" AS "__STORED_IVH5PONTLX";

CREATE VIEW "__qti"."__stored_oqam56pcao" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_UCZBCNBX5X"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_UCZBCNBX5X"."code" + 1]::"pg_catalog"."text", "__STORED_UCZBCNBX5X"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_UCZBCNBX5X"."kind" + 1]::"pg_catalog"."text", "__STORED_UCZBCNBX5X"."package", "__STORED_UCZBCNBX5X"."path", "__STORED_UCZBCNBX5X"."start"
FROM "qti"."__stored_uczbcnbx5x" AS "__STORED_UCZBCNBX5X";

CREATE VIEW "__qti"."__stored_fzh7pw3kkj" ("name", "name_name", "package", "path", "start") AS
SELECT "__STORED_CEP725DGYE"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_CEP725DGYE"."name" + 1]::"pg_catalog"."text", "__STORED_CEP725DGYE"."package", "__STORED_CEP725DGYE"."path", "__STORED_CEP725DGYE"."start"
FROM "qti"."__stored_cep725dgye" AS "__STORED_CEP725DGYE";

CREATE VIEW "__qti"."__stored_ptq5rzzngm" ("base", "base_name", "package", "path", "seps", "start", "string_value", "type", "type_name") AS
SELECT "__STORED_2ITEMAQKW6"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_2ITEMAQKW6"."base" + 1]::"pg_catalog"."text", "__STORED_2ITEMAQKW6"."package", "__STORED_2ITEMAQKW6"."path", "__STORED_2ITEMAQKW6"."seps", "__STORED_2ITEMAQKW6"."start", "__STORED_2ITEMAQKW6"."string_value", "__STORED_2ITEMAQKW6"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_2ITEMAQKW6"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_2itemaqkw6" AS "__STORED_2ITEMAQKW6";

CREATE VIEW "__qti"."__stored_t73cjksvcp" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_QENYHAPFBB"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_QENYHAPFBB"."kind" + 1]::"pg_catalog"."text", "__STORED_QENYHAPFBB"."package", "__STORED_QENYHAPFBB"."path", "__STORED_QENYHAPFBB"."start", "__STORED_QENYHAPFBB"."value", "__STORED_QENYHAPFBB"."value_digest"
FROM "qti"."__stored_qenyhapfbb" AS "__STORED_QENYHAPFBB";

CREATE VIEW "__qti_queries"."action_count" ("element_children", "package", "path", "selection", "start") AS
SELECT "__STORED_TK36ANSLBO"."element_children", "__STORED_TK36ANSLBO"."package", "__STORED_TK36ANSLBO"."path", "__STORED_TK36ANSLBO"."selection", "__STORED_TK36ANSLBO"."start"
FROM "qti_queries"."__stored_tk36anslbo" AS "__STORED_TK36ANSLBO";

CREATE VIEW "__qti_queries"."align_scope" ("cell", "element_children", "kind", "kind_name", "package", "path", "start", "state", "state_name") AS
SELECT "__STORED_7YIJBT3WP5"."cell", "__STORED_7YIJBT3WP5"."element_children", "__STORED_7YIJBT3WP5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7YIJBT3WP5"."kind" + 1]::"pg_catalog"."text", "__STORED_7YIJBT3WP5"."package", "__STORED_7YIJBT3WP5"."path", "__STORED_7YIJBT3WP5"."start", "__STORED_7YIJBT3WP5"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_7YIJBT3WP5"."state" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_7yijbt3wp5" AS "__STORED_7YIJBT3WP5";

CREATE VIEW "__qti_queries"."anchored_id" ("anchor", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_MMEKFEN4TO"."anchor", "__STORED_MMEKFEN4TO"."assembly", "__STORED_MMEKFEN4TO"."id_digest", "__STORED_MMEKFEN4TO"."instance", "__STORED_MMEKFEN4TO"."owner", "__STORED_MMEKFEN4TO"."package"
FROM "qti_queries"."__stored_mmekfen4to" AS "__STORED_MMEKFEN4TO";

CREATE VIEW "__qti_queries"."anchored_name" ("anchor", "anchor_document", "assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_WHOLRIBJ53"."anchor", "__STORED_WHOLRIBJ53"."anchor_document", "__STORED_WHOLRIBJ53"."assembly", "__STORED_WHOLRIBJ53"."identifier", "__STORED_WHOLRIBJ53"."instance", "__STORED_WHOLRIBJ53"."package", "__STORED_WHOLRIBJ53"."path", "__STORED_WHOLRIBJ53"."start"
FROM "qti_queries"."__stored_wholribj53" AS "__STORED_WHOLRIBJ53";

CREATE VIEW "__qti_queries"."apply_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_HFIR65REZE"."apply", "__STORED_HFIR65REZE"."package", "__STORED_HFIR65REZE"."path", "__STORED_HFIR65REZE"."start"
FROM "qti_queries"."__stored_hfir65reze" AS "__STORED_HFIR65REZE";

CREATE VIEW "__qti_queries"."apply_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_4TZ2FDCPOX"."apply", "__STORED_4TZ2FDCPOX"."first", "__STORED_4TZ2FDCPOX"."package", "__STORED_4TZ2FDCPOX"."path", "__STORED_4TZ2FDCPOX"."second"
FROM "qti_queries"."__stored_4tz2fdcpox" AS "__STORED_4TZ2FDCPOX";

CREATE VIEW "__qti_queries"."area_mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_7LP7IWY3KM"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_7LP7IWY3KM"."base_type" + 1]::"pg_catalog"."text", "__STORED_7LP7IWY3KM"."package", "__STORED_7LP7IWY3KM"."path", "__STORED_7LP7IWY3KM"."start"
FROM "qti_queries"."__stored_7lp7iwy3km" AS "__STORED_7LP7IWY3KM";

CREATE VIEW "__qti_queries"."area_mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_KANUBQIIWE"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_KANUBQIIWE"."cardinality" + 1]::"pg_catalog"."text", "__STORED_KANUBQIIWE"."package", "__STORED_KANUBQIIWE"."path", "__STORED_KANUBQIIWE"."start"
FROM "qti_queries"."__stored_kanubqiiwe" AS "__STORED_KANUBQIIWE";

CREATE VIEW "__qti_queries"."aria_bounds" ("max", "min", "package", "path", "start") AS
SELECT "__STORED_SW2CWEK4RC"."max", "__STORED_SW2CWEK4RC"."min", "__STORED_SW2CWEK4RC"."package", "__STORED_SW2CWEK4RC"."path", "__STORED_SW2CWEK4RC"."start"
FROM "qti_queries"."__stored_sw2cwek4rc" AS "__STORED_SW2CWEK4RC";

CREATE VIEW "__qti_queries"."arity_floor" ("min", "package", "path", "start") AS
SELECT "__STORED_WSZKIP5KK6"."min", "__STORED_WSZKIP5KK6"."package", "__STORED_WSZKIP5KK6"."path", "__STORED_WSZKIP5KK6"."start"
FROM "qti_queries"."__stored_wszkip5kk6" AS "__STORED_WSZKIP5KK6";

CREATE VIEW "__qti_queries"."assembled_catalog" ("assembly", "id_digest", "package") AS
SELECT "__STORED_P7SRFWQGY5"."assembly", "__STORED_P7SRFWQGY5"."id_digest", "__STORED_P7SRFWQGY5"."package"
FROM "qti_queries"."__stored_p7srfwqgy5" AS "__STORED_P7SRFWQGY5";

CREATE VIEW "__qti_queries"."assembled_id" ("assembly", "id_digest", "instance", "owner", "package", "path") AS
SELECT "__STORED_KCUKATMJGP"."assembly", "__STORED_KCUKATMJGP"."id_digest", "__STORED_KCUKATMJGP"."instance", "__STORED_KCUKATMJGP"."owner", "__STORED_KCUKATMJGP"."package", "__STORED_KCUKATMJGP"."path"
FROM "qti_queries"."__stored_kcukatmjgp" AS "__STORED_KCUKATMJGP";

CREATE VIEW "__qti_queries"."assembled_name" ("anchor_document", "assembly", "identifier", "package", "path", "start") AS
SELECT "__STORED_TEAQ4CHX75"."anchor_document", "__STORED_TEAQ4CHX75"."assembly", "__STORED_TEAQ4CHX75"."identifier", "__STORED_TEAQ4CHX75"."package", "__STORED_TEAQ4CHX75"."path", "__STORED_TEAQ4CHX75"."start"
FROM "qti_queries"."__stored_teaq4chx75" AS "__STORED_TEAQ4CHX75";

CREATE VIEW "__qti_queries"."bank_member" ("bank", "identifier", "item", "package") AS
SELECT "__STORED_BHATFGZ2WS"."bank", "__STORED_BHATFGZ2WS"."identifier", "__STORED_BHATFGZ2WS"."item", "__STORED_BHATFGZ2WS"."package"
FROM "qti_queries"."__stored_bhatfgz2ws" AS "__STORED_BHATFGZ2WS";

CREATE VIEW "__qti_queries"."base_type_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_NFC4P3VCEQ"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_NFC4P3VCEQ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_NFC4P3VCEQ"."package", "__STORED_NFC4P3VCEQ"."path", "__STORED_NFC4P3VCEQ"."start"
FROM "qti_queries"."__stored_nfc4p3vceq" AS "__STORED_NFC4P3VCEQ";

CREATE VIEW "__qti_queries"."binary_math_operator" ("package", "path", "start") AS
SELECT "__STORED_W7OSA5PYZ2"."package", "__STORED_W7OSA5PYZ2"."path", "__STORED_W7OSA5PYZ2"."start"
FROM "qti_queries"."__stored_w7osa5pyz2" AS "__STORED_W7OSA5PYZ2";

CREATE VIEW "__qti_queries"."binding_base_type_node" ("attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_ZRSTIJHZCF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ZRSTIJHZCF"."attribute" + 1]::"pg_catalog"."text", "__STORED_ZRSTIJHZCF"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_ZRSTIJHZCF"."base_type" + 1]::"pg_catalog"."text", "__STORED_ZRSTIJHZCF"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_ZRSTIJHZCF"."cardinality" + 1]::"pg_catalog"."text", "__STORED_ZRSTIJHZCF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZRSTIJHZCF"."kind" + 1]::"pg_catalog"."text", "__STORED_ZRSTIJHZCF"."package", "__STORED_ZRSTIJHZCF"."path", "__STORED_ZRSTIJHZCF"."start"
FROM "qti_queries"."__stored_zrstijhzcf" AS "__STORED_ZRSTIJHZCF";

CREATE VIEW "__qti_queries"."binding_cardinality_node" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_XVQBJIWLUK"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_XVQBJIWLUK"."attribute" + 1]::"pg_catalog"."text", "__STORED_XVQBJIWLUK"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_XVQBJIWLUK"."cardinality" + 1]::"pg_catalog"."text", "__STORED_XVQBJIWLUK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_XVQBJIWLUK"."kind" + 1]::"pg_catalog"."text", "__STORED_XVQBJIWLUK"."package", "__STORED_XVQBJIWLUK"."path", "__STORED_XVQBJIWLUK"."start"
FROM "qti_queries"."__stored_xvqbjiwluk" AS "__STORED_XVQBJIWLUK";

CREATE VIEW "__qti_queries"."bound_range" ("kind", "kind_name", "least_value", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_2KWSDEPBJJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2KWSDEPBJJ"."kind" + 1]::"pg_catalog"."text", "__STORED_2KWSDEPBJJ"."least_value", "__STORED_2KWSDEPBJJ"."min_written", "__STORED_2KWSDEPBJJ"."most_value", "__STORED_2KWSDEPBJJ"."package", "__STORED_2KWSDEPBJJ"."path", "__STORED_2KWSDEPBJJ"."start"
FROM "qti_queries"."__stored_2kwsdepbjj" AS "__STORED_2KWSDEPBJJ";

CREATE VIEW "__qti_queries"."bound_variable" ("adaptive", "attribute", "attribute_name", "bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_RZFJEJOWX5"."adaptive", "__STORED_RZFJEJOWX5"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RZFJEJOWX5"."attribute" + 1]::"pg_catalog"."text", "__STORED_RZFJEJOWX5"."bytes", "__STORED_RZFJEJOWX5"."identifier", "__STORED_RZFJEJOWX5"."package", "__STORED_RZFJEJOWX5"."path", "__STORED_RZFJEJOWX5"."start"
FROM "qti_queries"."__stored_rzfjejowx5" AS "__STORED_RZFJEJOWX5";

CREATE VIEW "__qti_queries"."bounded_selection" ("package", "path", "section") AS
SELECT "__STORED_TT7ZCIEUJT"."package", "__STORED_TT7ZCIEUJT"."path", "__STORED_TT7ZCIEUJT"."section"
FROM "qti_queries"."__stored_tt7zcieujt" AS "__STORED_TT7ZCIEUJT";

CREATE VIEW "__qti_queries"."branch_resolution" ("assembly", "instance", "package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_6EVL4VBZWE"."assembly", "__STORED_6EVL4VBZWE"."instance", "__STORED_6EVL4VBZWE"."package", "__STORED_6EVL4VBZWE"."path", "__STORED_6EVL4VBZWE"."source", "__STORED_6EVL4VBZWE"."source_end", "__STORED_6EVL4VBZWE"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6EVL4VBZWE"."source_kind" + 1]::"pg_catalog"."text", "__STORED_6EVL4VBZWE"."start", "__STORED_6EVL4VBZWE"."target"
FROM "qti_queries"."__stored_6evl4vbzwe" AS "__STORED_6EVL4VBZWE";

CREATE VIEW "__qti_queries"."cell_token" ("package", "path", "start", "table", "token_digest") AS
SELECT "__STORED_7MPR4PBBMX"."package", "__STORED_7MPR4PBBMX"."path", "__STORED_7MPR4PBBMX"."start", "__STORED_7MPR4PBBMX"."table", "__STORED_7MPR4PBBMX"."token_digest"
FROM "qti_queries"."__stored_7mpr4pbbmx" AS "__STORED_7MPR4PBBMX";

CREATE VIEW "__qti_queries"."choice_interaction" ("interaction", "interaction_path", "package", "path", "start") AS
SELECT "__STORED_YAHPDLN2V3"."interaction", "__STORED_YAHPDLN2V3"."interaction_path", "__STORED_YAHPDLN2V3"."package", "__STORED_YAHPDLN2V3"."path", "__STORED_YAHPDLN2V3"."start"
FROM "qti_queries"."__stored_yahpdln2v3" AS "__STORED_YAHPDLN2V3";

CREATE VIEW "__qti_queries"."choice_node" ("identifier", "kind", "kind_name", "nearest", "package", "path", "start") AS
SELECT "__STORED_FTVV227LFM"."identifier", "__STORED_FTVV227LFM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_FTVV227LFM"."kind" + 1]::"pg_catalog"."text", "__STORED_FTVV227LFM"."nearest", "__STORED_FTVV227LFM"."package", "__STORED_FTVV227LFM"."path", "__STORED_FTVV227LFM"."start"
FROM "qti_queries"."__stored_ftvv227lfm" AS "__STORED_FTVV227LFM";

CREATE VIEW "__qti_queries"."choice_or_hottext" ("identifier", "package", "path", "start") AS
SELECT "__STORED_C5X6GLW3SI"."identifier", "__STORED_C5X6GLW3SI"."package", "__STORED_C5X6GLW3SI"."path", "__STORED_C5X6GLW3SI"."start"
FROM "qti_queries"."__stored_c5x6glw3si" AS "__STORED_C5X6GLW3SI";

CREATE VIEW "__qti_queries"."choice_space_name" ("identifier", "package", "path", "start") AS
SELECT "__STORED_U3BGKYHWCN"."identifier", "__STORED_U3BGKYHWCN"."package", "__STORED_U3BGKYHWCN"."path", "__STORED_U3BGKYHWCN"."start"
FROM "qti_queries"."__stored_u3bgkyhwcn" AS "__STORED_U3BGKYHWCN";

CREATE VIEW "__qti_queries"."cn_count" ("package", "path", "start", "type", "type_name", "parts") AS
SELECT "__STORED_GREIBPGSMI"."package", "__STORED_GREIBPGSMI"."path", "__STORED_GREIBPGSMI"."start", "__STORED_GREIBPGSMI"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_GREIBPGSMI"."type" + 1]::"pg_catalog"."text", "__STORED_GREIBPGSMI"."parts"
FROM "qti_queries"."__stored_greibpgsmi" AS "__STORED_GREIBPGSMI";

CREATE VIEW "__qti_queries"."context_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_2XCEEIUQF2"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2XCEEIUQF2"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_2XCEEIUQF2"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2XCEEIUQF2"."attribute" + 1]::"pg_catalog"."text", "__STORED_2XCEEIUQF2"."bytes", "__STORED_2XCEEIUQF2"."identifier", "__STORED_2XCEEIUQF2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2XCEEIUQF2"."kind" + 1]::"pg_catalog"."text", "__STORED_2XCEEIUQF2"."package", "__STORED_2XCEEIUQF2"."path", "__STORED_2XCEEIUQF2"."start"
FROM "qti_queries"."__stored_2xceeiuqf2" AS "__STORED_2XCEEIUQF2";

CREATE VIEW "__qti_queries"."copied_id" ("anchor_document", "assembly", "id_digest", "package") AS
SELECT "__STORED_YHQTEX5QF3"."anchor_document", "__STORED_YHQTEX5QF3"."assembly", "__STORED_YHQTEX5QF3"."id_digest", "__STORED_YHQTEX5QF3"."package"
FROM "qti_queries"."__stored_yhqtex5qf3" AS "__STORED_YHQTEX5QF3";

CREATE VIEW "__qti_queries"."count_bound" ("max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_RWVQ7WGD5P"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RWVQ7WGD5P"."max_name" + 1]::"pg_catalog"."text", "__STORED_RWVQ7WGD5P"."max_written", "__STORED_RWVQ7WGD5P"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RWVQ7WGD5P"."min_name" + 1]::"pg_catalog"."text", "__STORED_RWVQ7WGD5P"."min_written", "__STORED_RWVQ7WGD5P"."package", "__STORED_RWVQ7WGD5P"."path", "__STORED_RWVQ7WGD5P"."start"
FROM "qti_queries"."__stored_rwvq7wgd5p" AS "__STORED_RWVQ7WGD5P";

CREATE VIEW "__qti_queries"."count_bound_node" ("kind", "kind_name", "max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_U3K4RJHNLU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_U3K4RJHNLU"."kind" + 1]::"pg_catalog"."text", "__STORED_U3K4RJHNLU"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_U3K4RJHNLU"."max_name" + 1]::"pg_catalog"."text", "__STORED_U3K4RJHNLU"."max_written", "__STORED_U3K4RJHNLU"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_U3K4RJHNLU"."min_name" + 1]::"pg_catalog"."text", "__STORED_U3K4RJHNLU"."min_written", "__STORED_U3K4RJHNLU"."package", "__STORED_U3K4RJHNLU"."path", "__STORED_U3K4RJHNLU"."start"
FROM "qti_queries"."__stored_u3k4rjhnlu" AS "__STORED_U3K4RJHNLU";

CREATE VIEW "__qti_queries"."declaration_table" ("declaration", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_YNQT6HPY4L"."declaration", "__STORED_YNQT6HPY4L"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YNQT6HPY4L"."kind" + 1]::"pg_catalog"."text", "__STORED_YNQT6HPY4L"."package", "__STORED_YNQT6HPY4L"."path"
FROM "qti_queries"."__stored_ynqt6hpy4l" AS "__STORED_YNQT6HPY4L";

CREATE VIEW "__qti_queries"."declared_placement" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_HGZOAL652D"."assembly", "__STORED_HGZOAL652D"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HGZOAL652D"."attribute" + 1]::"pg_catalog"."text", "__STORED_HGZOAL652D"."instance", "__STORED_HGZOAL652D"."package", "__STORED_HGZOAL652D"."path", "__STORED_HGZOAL652D"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_HGZOAL652D"."resolution" + 1]::"pg_catalog"."text", "__STORED_HGZOAL652D"."start"
FROM "qti_queries"."__stored_hgzoal652d" AS "__STORED_HGZOAL652D";

CREATE VIEW "__qti_queries"."deliverable_test" ("package", "path", "start", "test") AS
SELECT "__STORED_7WPVRHYEC4"."package", "__STORED_7WPVRHYEC4"."path", "__STORED_7WPVRHYEC4"."start", "__STORED_7WPVRHYEC4"."test"
FROM "qti_queries"."__stored_7wpvrhyec4" AS "__STORED_7WPVRHYEC4";

CREATE VIEW "__qti_queries"."dependency" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_U476IDXQ2D"."package", "__STORED_U476IDXQ2D"."start", "__STORED_U476IDXQ2D"."value", "__STORED_U476IDXQ2D"."value_digest"
FROM "qti_queries"."__stored_u476idxq2d" AS "__STORED_U476IDXQ2D";

CREATE VIEW "__qti_queries"."dependency_resolved" ("package", "resource", "start", "target") AS
SELECT "__STORED_VKDGS4DSQT"."package", "__STORED_VKDGS4DSQT"."resource", "__STORED_VKDGS4DSQT"."start", "__STORED_VKDGS4DSQT"."target"
FROM "qti_queries"."__stored_vkdgs4dsqt" AS "__STORED_VKDGS4DSQT";

CREATE VIEW "__qti_queries"."described_assembled_lang" ("assembly", "form", "general", "instance", "package", "path", "value") AS
SELECT "__STORED_W5VI6SLNUZ"."assembly", "__STORED_W5VI6SLNUZ"."form", "__STORED_W5VI6SLNUZ"."general", "__STORED_W5VI6SLNUZ"."instance", "__STORED_W5VI6SLNUZ"."package", "__STORED_W5VI6SLNUZ"."path", "__STORED_W5VI6SLNUZ"."value"
FROM "qti_queries"."__stored_w5vi6slnuz" AS "__STORED_W5VI6SLNUZ";

CREATE VIEW "__qti_queries"."described_lang" ("document", "form", "general", "package", "path", "value") AS
SELECT "__STORED_GTF2YV44YF"."document", "__STORED_GTF2YV44YF"."form", "__STORED_GTF2YV44YF"."general", "__STORED_GTF2YV44YF"."package", "__STORED_GTF2YV44YF"."path", "__STORED_GTF2YV44YF"."value"
FROM "qti_queries"."__stored_gtf2yv44yf" AS "__STORED_GTF2YV44YF";

CREATE VIEW "__qti_queries"."entry_file_target" ("package", "target") AS
SELECT "__STORED_ZG4WPRS2YP"."package", "__STORED_ZG4WPRS2YP"."target"
FROM "qti_queries"."__stored_zg4wprs2yp" AS "__STORED_ZG4WPRS2YP";

CREATE VIEW "__qti_queries"."expression" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_FAUB77VUXT"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_FAUB77VUXT"."language" + 1]::"pg_catalog"."text", "__STORED_FAUB77VUXT"."package", "__STORED_FAUB77VUXT"."path", "__STORED_FAUB77VUXT"."start"
FROM "qti_queries"."__stored_faub77vuxt" AS "__STORED_FAUB77VUXT";

CREATE VIEW "__qti_queries"."expression_attribute" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_UCQHTNLJIL"."assembly", "__STORED_UCQHTNLJIL"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_UCQHTNLJIL"."base_type" + 1]::"pg_catalog"."text", "__STORED_UCQHTNLJIL"."instance", "__STORED_UCQHTNLJIL"."package", "__STORED_UCQHTNLJIL"."path", "__STORED_UCQHTNLJIL"."start"
FROM "qti_queries"."__stored_ucqhtnljil" AS "__STORED_UCQHTNLJIL";

CREATE VIEW "__qti_queries"."expression_node" ("kind", "kind_name", "language", "language_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_CSFNTHGPOU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_CSFNTHGPOU"."kind" + 1]::"pg_catalog"."text", "__STORED_CSFNTHGPOU"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_CSFNTHGPOU"."language" + 1]::"pg_catalog"."text", "__STORED_CSFNTHGPOU"."package", "__STORED_CSFNTHGPOU"."parent", "__STORED_CSFNTHGPOU"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_CSFNTHGPOU"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_CSFNTHGPOU"."path", "__STORED_CSFNTHGPOU"."start"
FROM "qti_queries"."__stored_csfnthgpou" AS "__STORED_CSFNTHGPOU";

CREATE VIEW "__qti_queries"."expression_operand" ("operator", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_SVSS7UVPUZ"."operator", "__STORED_SVSS7UVPUZ"."operator_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_SVSS7UVPUZ"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_SVSS7UVPUZ"."package", "__STORED_SVSS7UVPUZ"."path", "__STORED_SVSS7UVPUZ"."rank", "__STORED_SVSS7UVPUZ"."start"
FROM "qti_queries"."__stored_svss7uvpuz" AS "__STORED_SVSS7UVPUZ";

CREATE VIEW "__qti_queries"."feedback_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_S5COFGLANM"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_S5COFGLANM"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_S5COFGLANM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_S5COFGLANM"."attribute" + 1]::"pg_catalog"."text", "__STORED_S5COFGLANM"."bytes", "__STORED_S5COFGLANM"."identifier", "__STORED_S5COFGLANM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_S5COFGLANM"."kind" + 1]::"pg_catalog"."text", "__STORED_S5COFGLANM"."package", "__STORED_S5COFGLANM"."path", "__STORED_S5COFGLANM"."start"
FROM "qti_queries"."__stored_s5cofglanm" AS "__STORED_S5COFGLANM";

CREATE VIEW "__qti_queries"."feedback_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_HUMCJAZFKU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HUMCJAZFKU"."attribute" + 1]::"pg_catalog"."text", "__STORED_HUMCJAZFKU"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_HUMCJAZFKU"."base_type" + 1]::"pg_catalog"."text", "__STORED_HUMCJAZFKU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HUMCJAZFKU"."kind" + 1]::"pg_catalog"."text", "__STORED_HUMCJAZFKU"."package", "__STORED_HUMCJAZFKU"."path", "__STORED_HUMCJAZFKU"."start"
FROM "qti_queries"."__stored_humcjazfku" AS "__STORED_HUMCJAZFKU";

CREATE VIEW "__qti_queries"."feedback_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_OOYLMMUQVI"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OOYLMMUQVI"."attribute" + 1]::"pg_catalog"."text", "__STORED_OOYLMMUQVI"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_OOYLMMUQVI"."cardinality" + 1]::"pg_catalog"."text", "__STORED_OOYLMMUQVI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OOYLMMUQVI"."kind" + 1]::"pg_catalog"."text", "__STORED_OOYLMMUQVI"."package", "__STORED_OOYLMMUQVI"."path", "__STORED_OOYLMMUQVI"."start"
FROM "qti_queries"."__stored_ooylmmuqvi" AS "__STORED_OOYLMMUQVI";

CREATE VIEW "__qti_queries"."field_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_B6CKUJXTNI"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_B6CKUJXTNI"."base_type" + 1]::"pg_catalog"."text", "__STORED_B6CKUJXTNI"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_B6CKUJXTNI"."cardinality" + 1]::"pg_catalog"."text", "__STORED_B6CKUJXTNI"."package", "__STORED_B6CKUJXTNI"."path", "__STORED_B6CKUJXTNI"."start", "__STORED_B6CKUJXTNI"."text"
FROM "qti_queries"."__stored_b6ckujxtni" AS "__STORED_B6CKUJXTNI";

CREATE VIEW "__qti_queries"."filtered_section" ("assembly", "instance", "package", "path", "section", "section_path", "start") AS
SELECT "__STORED_YBYSCP4WB7"."assembly", "__STORED_YBYSCP4WB7"."instance", "__STORED_YBYSCP4WB7"."package", "__STORED_YBYSCP4WB7"."path", "__STORED_YBYSCP4WB7"."section", "__STORED_YBYSCP4WB7"."section_path", "__STORED_YBYSCP4WB7"."start"
FROM "qti_queries"."__stored_ybyscp4wb7" AS "__STORED_YBYSCP4WB7";

CREATE VIEW "__qti_queries"."first_leaf" ("first", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_EFMDQ5OQ6A"."first", "__STORED_EFMDQ5OQ6A"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EFMDQ5OQ6A"."kind" + 1]::"pg_catalog"."text", "__STORED_EFMDQ5OQ6A"."package", "__STORED_EFMDQ5OQ6A"."path", "__STORED_EFMDQ5OQ6A"."start"
FROM "qti_queries"."__stored_efmdq5oq6a" AS "__STORED_EFMDQ5OQ6A";

CREATE VIEW "__qti_queries"."forbidden_resource_type" ("package", "path", "type") AS
SELECT "__STORED_ZNPCI54F6N"."package", "__STORED_ZNPCI54F6N"."path", "__STORED_ZNPCI54F6N"."type"
FROM "qti_queries"."__stored_znpci54f6n" AS "__STORED_ZNPCI54F6N";

CREATE VIEW "__qti_queries"."forward_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_3OO24C5LZT"."assembly", "__STORED_3OO24C5LZT"."instance", "__STORED_3OO24C5LZT"."package", "__STORED_3OO24C5LZT"."start"
FROM "qti_queries"."__stored_3oo24c5lzt" AS "__STORED_3OO24C5LZT";

CREATE VIEW "__qti_queries"."free_mapping_target" ("package", "path", "start") AS
SELECT "__STORED_3M5BTFQ7UD"."package", "__STORED_3M5BTFQ7UD"."path", "__STORED_3M5BTFQ7UD"."start"
FROM "qti_queries"."__stored_3m5btfq7ud" AS "__STORED_3M5BTFQ7UD";

CREATE VIEW "__qti_queries"."head_document" ("package", "path") AS
SELECT "__STORED_24HJX3Q4XO"."package", "__STORED_24HJX3Q4XO"."path"
FROM "qti_queries"."__stored_24hjx3q4xo" AS "__STORED_24HJX3Q4XO";

CREATE VIEW "__qti_queries"."head_qualifier_pair" ("head", "head_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_N6GXTJYK63"."head", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_N6GXTJYK63"."head" + 1]::"pg_catalog"."text", "__STORED_N6GXTJYK63"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_N6GXTJYK63"."kind" + 1]::"pg_catalog"."text", "__STORED_N6GXTJYK63"."package", "__STORED_N6GXTJYK63"."path", "__STORED_N6GXTJYK63"."start"
FROM "qti_queries"."__stored_n6gxtjyk63" AS "__STORED_N6GXTJYK63";

CREATE VIEW "__qti_queries"."held_type" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "held_base", "held_base_name", "held_cardinality", "held_cardinality_name", "identifier", "instance", "kind", "kind_name", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_ZQ5U76HF4R"."assembly", "__STORED_ZQ5U76HF4R"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ZQ5U76HF4R"."base_type" + 1]::"pg_catalog"."text", "__STORED_ZQ5U76HF4R"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_ZQ5U76HF4R"."cardinality" + 1]::"pg_catalog"."text", "__STORED_ZQ5U76HF4R"."held_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ZQ5U76HF4R"."held_base" + 1]::"pg_catalog"."text", "__STORED_ZQ5U76HF4R"."held_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_ZQ5U76HF4R"."held_cardinality" + 1]::"pg_catalog"."text", "__STORED_ZQ5U76HF4R"."identifier", "__STORED_ZQ5U76HF4R"."instance", "__STORED_ZQ5U76HF4R"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZQ5U76HF4R"."kind" + 1]::"pg_catalog"."text", "__STORED_ZQ5U76HF4R"."package", "__STORED_ZQ5U76HF4R"."path", "__STORED_ZQ5U76HF4R"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_ZQ5U76HF4R"."resolution" + 1]::"pg_catalog"."text", "__STORED_ZQ5U76HF4R"."start"
FROM "qti_queries"."__stored_zq5u76hf4r" AS "__STORED_ZQ5U76HF4R";

CREATE VIEW "__qti_queries"."hotspot_node" ("area", "elements", "kind", "kind_name", "package", "parent_element_children", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_TLQ4UVZLAG"."area", "__STORED_TLQ4UVZLAG"."elements", "__STORED_TLQ4UVZLAG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TLQ4UVZLAG"."kind" + 1]::"pg_catalog"."text", "__STORED_TLQ4UVZLAG"."package", "__STORED_TLQ4UVZLAG"."parent_element_children", "__STORED_TLQ4UVZLAG"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TLQ4UVZLAG"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_TLQ4UVZLAG"."path", "__STORED_TLQ4UVZLAG"."start"
FROM "qti_queries"."__stored_tlq4uvzlag" AS "__STORED_TLQ4UVZLAG";

CREATE VIEW "__qti_queries"."hottext_node" ("nearest", "nearest_kind", "nearest_kind_name", "nearest_path", "package", "path", "start") AS
SELECT "__STORED_MNTFJMPZKR"."nearest", "__STORED_MNTFJMPZKR"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MNTFJMPZKR"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_MNTFJMPZKR"."nearest_path", "__STORED_MNTFJMPZKR"."package", "__STORED_MNTFJMPZKR"."path", "__STORED_MNTFJMPZKR"."start"
FROM "qti_queries"."__stored_mntfjmpzkr" AS "__STORED_MNTFJMPZKR";

CREATE VIEW "__qti_queries"."id_binding" ("id_digest", "owner", "package", "path") AS
SELECT "__STORED_6WISTSLRAW"."id_digest", "__STORED_6WISTSLRAW"."owner", "__STORED_6WISTSLRAW"."package", "__STORED_6WISTSLRAW"."path"
FROM "qti_queries"."__stored_6wistslraw" AS "__STORED_6WISTSLRAW";

CREATE VIEW "__qti_queries"."idref_target" ("assembled", "id_digest", "package", "path") AS
SELECT "__STORED_TSHW7EEO6U"."assembled", "__STORED_TSHW7EEO6U"."id_digest", "__STORED_TSHW7EEO6U"."package", "__STORED_TSHW7EEO6U"."path"
FROM "qti_queries"."__stored_tshw7eeo6u" AS "__STORED_TSHW7EEO6U";

CREATE VIEW "__qti_queries"."instance_document" ("document", "package") AS
SELECT "__STORED_DASKTPQ7AJ"."document", "__STORED_DASKTPQ7AJ"."package"
FROM "qti_queries"."__stored_dasktpq7aj" AS "__STORED_DASKTPQ7AJ";

CREATE VIEW "__qti_queries"."integer_aggregate" ("assembly", "instance", "operator", "operator_base", "operator_base_name", "package", "path") AS
SELECT "__STORED_EOGWEPU74T"."assembly", "__STORED_EOGWEPU74T"."instance", "__STORED_EOGWEPU74T"."operator", "__STORED_EOGWEPU74T"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_EOGWEPU74T"."operator_base" + 1]::"pg_catalog"."text", "__STORED_EOGWEPU74T"."package", "__STORED_EOGWEPU74T"."path"
FROM "qti_queries"."__stored_eogwepu74t" AS "__STORED_EOGWEPU74T";

CREATE VIEW "__qti_queries"."interaction_node" ("kind", "kind_name", "module_forms", "package", "path", "start") AS
SELECT "__STORED_LRCPOJEAUC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LRCPOJEAUC"."kind" + 1]::"pg_catalog"."text", "__STORED_LRCPOJEAUC"."module_forms", "__STORED_LRCPOJEAUC"."package", "__STORED_LRCPOJEAUC"."path", "__STORED_LRCPOJEAUC"."start"
FROM "qti_queries"."__stored_lrcpojeauc" AS "__STORED_LRCPOJEAUC";

CREATE VIEW "__qti_queries"."interpolated_lookup" ("assembly", "declaration", "instance", "package", "path", "start") AS
SELECT "__STORED_WBQZWM6B2F"."assembly", "__STORED_WBQZWM6B2F"."declaration", "__STORED_WBQZWM6B2F"."instance", "__STORED_WBQZWM6B2F"."package", "__STORED_WBQZWM6B2F"."path", "__STORED_WBQZWM6B2F"."start"
FROM "qti_queries"."__stored_wbqzwm6b2f" AS "__STORED_WBQZWM6B2F";

CREATE VIEW "__qti_queries"."item_mapping" ("item", "package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_HBTOUWLB2B"."item", "__STORED_HBTOUWLB2B"."package", "__STORED_HBTOUWLB2B"."path", "__STORED_HBTOUWLB2B"."ref", "__STORED_HBTOUWLB2B"."source", "__STORED_HBTOUWLB2B"."start", "__STORED_HBTOUWLB2B"."target"
FROM "qti_queries"."__stored_hbtouwlb2b" AS "__STORED_HBTOUWLB2B";

CREATE VIEW "__qti_queries"."item_mode" ("adaptive", "package", "path") AS
SELECT "__STORED_BIIVVZ4SEM"."adaptive", "__STORED_BIIVVZ4SEM"."package", "__STORED_BIIVVZ4SEM"."path"
FROM "qti_queries"."__stored_biivvz4sem" AS "__STORED_BIIVVZ4SEM";

CREATE VIEW "__qti_queries"."item_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start", "variable") AS
SELECT "__STORED_TBWP2N3GG2"."assembly", "__STORED_TBWP2N3GG2"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TBWP2N3GG2"."attribute" + 1]::"pg_catalog"."text", "__STORED_TBWP2N3GG2"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_TBWP2N3GG2"."base_type" + 1]::"pg_catalog"."text", "__STORED_TBWP2N3GG2"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_TBWP2N3GG2"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TBWP2N3GG2"."instance", "__STORED_TBWP2N3GG2"."package", "__STORED_TBWP2N3GG2"."path", "__STORED_TBWP2N3GG2"."start", "__STORED_TBWP2N3GG2"."variable"
FROM "qti_queries"."__stored_tbwp2n3gg2" AS "__STORED_TBWP2N3GG2";

CREATE VIEW "__qti_queries"."item_ref_category" ("category", "package", "path", "start") AS
SELECT "__STORED_XF5BX7VD7D"."category", "__STORED_XF5BX7VD7D"."package", "__STORED_XF5BX7VD7D"."path", "__STORED_XF5BX7VD7D"."start"
FROM "qti_queries"."__stored_xf5bx7vd7d" AS "__STORED_XF5BX7VD7D";

CREATE VIEW "__qti_queries"."item_ref_section" ("identifier", "package", "path", "section", "start") AS
SELECT "__STORED_VN6QHRM5XB"."identifier", "__STORED_VN6QHRM5XB"."package", "__STORED_VN6QHRM5XB"."path", "__STORED_VN6QHRM5XB"."section", "__STORED_VN6QHRM5XB"."start"
FROM "qti_queries"."__stored_vn6qhrm5xb" AS "__STORED_VN6QHRM5XB";

CREATE VIEW "__qti_queries"."item_ref_table" ("package", "path", "start", "table", "table_name", "variable") AS
SELECT "__STORED_2KRKICFB5M"."package", "__STORED_2KRKICFB5M"."path", "__STORED_2KRKICFB5M"."start", "__STORED_2KRKICFB5M"."table", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2KRKICFB5M"."table" + 1]::"pg_catalog"."text", "__STORED_2KRKICFB5M"."variable"
FROM "qti_queries"."__stored_2krkicfb5m" AS "__STORED_2KRKICFB5M";

CREATE VIEW "__qti_queries"."item_ref_target" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_RMNIQGSJKF"."package", "__STORED_RMNIQGSJKF"."path", "__STORED_RMNIQGSJKF"."start", "__STORED_RMNIQGSJKF"."target", "__STORED_RMNIQGSJKF"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_RMNIQGSJKF"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_rmniqgsjkf" AS "__STORED_RMNIQGSJKF";

CREATE VIEW "__qti_queries"."item_scoped_reading" ("assembly", "package", "path", "start") AS
SELECT "__STORED_TYDKSCOM52"."assembly", "__STORED_TYDKSCOM52"."package", "__STORED_TYDKSCOM52"."path", "__STORED_TYDKSCOM52"."start"
FROM "qti_queries"."__stored_tydkscom52" AS "__STORED_TYDKSCOM52";

CREATE VIEW "__qti_queries"."item_template_default" ("item", "package", "path", "ref", "start", "template") AS
SELECT "__STORED_NJGV6DEBQL"."item", "__STORED_NJGV6DEBQL"."package", "__STORED_NJGV6DEBQL"."path", "__STORED_NJGV6DEBQL"."ref", "__STORED_NJGV6DEBQL"."start", "__STORED_NJGV6DEBQL"."template"
FROM "qti_queries"."__stored_njgv6debql" AS "__STORED_NJGV6DEBQL";

CREATE VIEW "__qti_queries"."judged_placed_idref" ("assembly", "id_digest", "package") AS
SELECT "__STORED_ZMB3H5CI67"."assembly", "__STORED_ZMB3H5CI67"."id_digest", "__STORED_ZMB3H5CI67"."package"
FROM "qti_queries"."__stored_zmb3h5ci67" AS "__STORED_ZMB3H5CI67";

CREATE VIEW "__qti_queries"."known_operand_base" ("assembly", "base_type", "base_type_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_T2LWAM2O5H"."assembly", "__STORED_T2LWAM2O5H"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_T2LWAM2O5H"."base_type" + 1]::"pg_catalog"."text", "__STORED_T2LWAM2O5H"."instance", "__STORED_T2LWAM2O5H"."operator", "__STORED_T2LWAM2O5H"."package", "__STORED_T2LWAM2O5H"."path"
FROM "qti_queries"."__stored_t2lwam2o5h" AS "__STORED_T2LWAM2O5H";

CREATE VIEW "__qti_queries"."known_operand_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_L3FCLNAXWE"."assembly", "__STORED_L3FCLNAXWE"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_L3FCLNAXWE"."cardinality" + 1]::"pg_catalog"."text", "__STORED_L3FCLNAXWE"."instance", "__STORED_L3FCLNAXWE"."operator", "__STORED_L3FCLNAXWE"."package", "__STORED_L3FCLNAXWE"."path"
FROM "qti_queries"."__stored_l3fclnaxwe" AS "__STORED_L3FCLNAXWE";

CREATE VIEW "__qti_queries"."label_use" ("package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_WYSNI2KGNR"."package", "__STORED_WYSNI2KGNR"."path", "__STORED_WYSNI2KGNR"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WYSNI2KGNR"."root_kind" + 1]::"pg_catalog"."text", "__STORED_WYSNI2KGNR"."start"
FROM "qti_queries"."__stored_wysni2kgnr" AS "__STORED_WYSNI2KGNR";

CREATE VIEW "__qti_queries"."late_submission" ("package", "path", "scope") AS
SELECT "__STORED_UNCTFQ6KKX"."package", "__STORED_UNCTFQ6KKX"."path", "__STORED_UNCTFQ6KKX"."scope"
FROM "qti_queries"."__stored_unctfq6kkx" AS "__STORED_UNCTFQ6KKX";

CREATE VIEW "__qti_queries"."least_choice_bound" ("choices", "kind", "kind_name", "least_value", "min_written", "package", "path", "start") AS
SELECT "__STORED_2TYZZVAYSK"."choices", "__STORED_2TYZZVAYSK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2TYZZVAYSK"."kind" + 1]::"pg_catalog"."text", "__STORED_2TYZZVAYSK"."least_value", "__STORED_2TYZZVAYSK"."min_written", "__STORED_2TYZZVAYSK"."package", "__STORED_2TYZZVAYSK"."path", "__STORED_2TYZZVAYSK"."start"
FROM "qti_queries"."__stored_2tyzzvaysk" AS "__STORED_2TYZZVAYSK";

CREATE VIEW "__qti_queries"."least_one_apply" ("apply", "package", "path") AS
SELECT "__STORED_KINUVWLPV6"."apply", "__STORED_KINUVWLPV6"."package", "__STORED_KINUVWLPV6"."path"
FROM "qti_queries"."__stored_kinuvwlpv6" AS "__STORED_KINUVWLPV6";

CREATE VIEW "__qti_queries"."least_two_apply" ("apply", "package", "path") AS
SELECT "__STORED_RND5HDOQLF"."apply", "__STORED_RND5HDOQLF"."package", "__STORED_RND5HDOQLF"."path"
FROM "qti_queries"."__stored_rnd5hdoqlf" AS "__STORED_RND5HDOQLF";

CREATE VIEW "__qti_queries"."link_reading" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_AE7JLS66ZP"."assembly", "__STORED_AE7JLS66ZP"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_AE7JLS66ZP"."attribute" + 1]::"pg_catalog"."text", "__STORED_AE7JLS66ZP"."package", "__STORED_AE7JLS66ZP"."path", "__STORED_AE7JLS66ZP"."scope", "__STORED_AE7JLS66ZP"."scope_instance", "__STORED_AE7JLS66ZP"."scope_path", "__STORED_AE7JLS66ZP"."start", "__STORED_AE7JLS66ZP"."variable"
FROM "qti_queries"."__stored_ae7jls66zp" AS "__STORED_AE7JLS66ZP";

CREATE VIEW "__qti_queries"."listed_identifier" ("package", "path", "record") AS
SELECT "__STORED_I4OIY26GUB"."package", "__STORED_I4OIY26GUB"."path", "__STORED_I4OIY26GUB"."record"
FROM "qti_queries"."__stored_i4oiy26gub" AS "__STORED_I4OIY26GUB";

CREATE VIEW "__qti_queries"."listed_lang" ("general", "lang", "package", "path") AS
SELECT "__STORED_3O3GLJHLSA"."general", "__STORED_3O3GLJHLSA"."lang", "__STORED_3O3GLJHLSA"."package", "__STORED_3O3GLJHLSA"."path"
FROM "qti_queries"."__stored_3o3gljhlsa" AS "__STORED_3O3GLJHLSA";

CREATE VIEW "__qti_queries"."listed_title" ("package", "path", "record") AS
SELECT "__STORED_RW3IMTE4J4"."package", "__STORED_RW3IMTE4J4"."path", "__STORED_RW3IMTE4J4"."record"
FROM "qti_queries"."__stored_rw3imte4j4" AS "__STORED_RW3IMTE4J4";

CREATE VIEW "__qti_queries"."lookup_table_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_67JSKD7WBZ"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_67JSKD7WBZ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_67JSKD7WBZ"."package", "__STORED_67JSKD7WBZ"."path", "__STORED_67JSKD7WBZ"."start"
FROM "qti_queries"."__stored_67jskd7wbz" AS "__STORED_67JSKD7WBZ";

CREATE VIEW "__qti_queries"."lookup_value_type" ("base_type", "base_type_name", "package", "path", "start", "value") AS
SELECT "__STORED_TH6MMIPWN5"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_TH6MMIPWN5"."base_type" + 1]::"pg_catalog"."text", "__STORED_TH6MMIPWN5"."package", "__STORED_TH6MMIPWN5"."path", "__STORED_TH6MMIPWN5"."start", "__STORED_TH6MMIPWN5"."value"
FROM "qti_queries"."__stored_th6mmipwn5" AS "__STORED_TH6MMIPWN5";

CREATE VIEW "__qti_queries"."map_key_type" ("base_type", "base_type_name", "key", "package", "path", "start") AS
SELECT "__STORED_EDI6JYL32T"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_EDI6JYL32T"."base_type" + 1]::"pg_catalog"."text", "__STORED_EDI6JYL32T"."key", "__STORED_EDI6JYL32T"."package", "__STORED_EDI6JYL32T"."path", "__STORED_EDI6JYL32T"."start"
FROM "qti_queries"."__stored_edi6jyl32t" AS "__STORED_EDI6JYL32T";

CREATE VIEW "__qti_queries"."mapped_response_declaration" ("package", "path") AS
SELECT "__STORED_MOAAGUCXZP"."package", "__STORED_MOAAGUCXZP"."path"
FROM "qti_queries"."__stored_moaagucxzp" AS "__STORED_MOAAGUCXZP";

CREATE VIEW "__qti_queries"."mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_HTPJLWVOL5"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_HTPJLWVOL5"."base_type" + 1]::"pg_catalog"."text", "__STORED_HTPJLWVOL5"."package", "__STORED_HTPJLWVOL5"."path", "__STORED_HTPJLWVOL5"."start"
FROM "qti_queries"."__stored_htpjlwvol5" AS "__STORED_HTPJLWVOL5";

CREATE VIEW "__qti_queries"."mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_2L3DBDJL3N"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_2L3DBDJL3N"."cardinality" + 1]::"pg_catalog"."text", "__STORED_2L3DBDJL3N"."package", "__STORED_2L3DBDJL3N"."path", "__STORED_2L3DBDJL3N"."start"
FROM "qti_queries"."__stored_2l3dbdjl3n" AS "__STORED_2L3DBDJL3N";

CREATE VIEW "__qti_queries"."mastery_ceiling" ("mastery_value", "normal_maximum", "package", "path", "start") AS
SELECT "__STORED_IB4PKTCLHX"."mastery_value", "__STORED_IB4PKTCLHX"."normal_maximum", "__STORED_IB4PKTCLHX"."package", "__STORED_IB4PKTCLHX"."path", "__STORED_IB4PKTCLHX"."start"
FROM "qti_queries"."__stored_ib4pktclhx" AS "__STORED_IB4PKTCLHX";

CREATE VIEW "__qti_queries"."mastery_floor" ("mastery_value", "normal_minimum", "package", "path", "start") AS
SELECT "__STORED_W4ISMADFOE"."mastery_value", "__STORED_W4ISMADFOE"."normal_minimum", "__STORED_W4ISMADFOE"."package", "__STORED_W4ISMADFOE"."path", "__STORED_W4ISMADFOE"."start"
FROM "qti_queries"."__stored_w4ismadfoe" AS "__STORED_W4ISMADFOE";

CREATE VIEW "__qti_queries"."matched_identifier" ("package", "path", "record") AS
SELECT "__STORED_7OR4RX5KMC"."package", "__STORED_7OR4RX5KMC"."path", "__STORED_7OR4RX5KMC"."record"
FROM "qti_queries"."__stored_7or4rx5kmc" AS "__STORED_7OR4RX5KMC";

CREATE VIEW "__qti_queries"."matched_title" ("package", "path", "record") AS
SELECT "__STORED_SB6OSGY2HS"."package", "__STORED_SB6OSGY2HS"."path", "__STORED_SB6OSGY2HS"."record"
FROM "qti_queries"."__stored_sb6osgy2hs" AS "__STORED_SB6OSGY2HS";

CREATE VIEW "__qti_queries"."math_operand" ("name", "operator", "package", "path", "rank") AS
SELECT "__STORED_JLTOPWCEGA"."name", "__STORED_JLTOPWCEGA"."operator", "__STORED_JLTOPWCEGA"."package", "__STORED_JLTOPWCEGA"."path", "__STORED_JLTOPWCEGA"."rank"
FROM "qti_queries"."__stored_jltopwcega" AS "__STORED_JLTOPWCEGA";

CREATE VIEW "__qti_queries"."max_attempts" ("attempts", "package", "path", "scope") AS
SELECT "__STORED_CI3Z3ZLPX3"."attempts", "__STORED_CI3Z3ZLPX3"."package", "__STORED_CI3Z3ZLPX3"."path", "__STORED_CI3Z3ZLPX3"."scope"
FROM "qti_queries"."__stored_ci3z3zlpx3" AS "__STORED_CI3Z3ZLPX3";

CREATE VIEW "__qti_queries"."max_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_4L4BZNXN7D"."package", "__STORED_4L4BZNXN7D"."path", "__STORED_4L4BZNXN7D"."scope", "__STORED_4L4BZNXN7D"."seconds"
FROM "qti_queries"."__stored_4l4bznxn7d" AS "__STORED_4L4BZNXN7D";

CREATE VIEW "__qti_queries"."min_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_WTEBRCBLQV"."package", "__STORED_WTEBRCBLQV"."path", "__STORED_WTEBRCBLQV"."scope", "__STORED_WTEBRCBLQV"."seconds"
FROM "qti_queries"."__stored_wtebrcblqv" AS "__STORED_WTEBRCBLQV";

CREATE VIEW "__qti_queries"."most_choice_bound" ("choices", "kind", "kind_name", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_5MXFNLE7E3"."choices", "__STORED_5MXFNLE7E3"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_5MXFNLE7E3"."kind" + 1]::"pg_catalog"."text", "__STORED_5MXFNLE7E3"."min_written", "__STORED_5MXFNLE7E3"."most_value", "__STORED_5MXFNLE7E3"."package", "__STORED_5MXFNLE7E3"."path", "__STORED_5MXFNLE7E3"."start"
FROM "qti_queries"."__stored_5mxfnle7e3" AS "__STORED_5MXFNLE7E3";

CREATE VIEW "__qti_queries"."most_one_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_DGJWVNYGJH"."apply", "__STORED_DGJWVNYGJH"."package", "__STORED_DGJWVNYGJH"."path", "__STORED_DGJWVNYGJH"."start"
FROM "qti_queries"."__stored_dgjwvnygjh" AS "__STORED_DGJWVNYGJH";

CREATE VIEW "__qti_queries"."most_two_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_Y6WBPZ5DJ5"."apply", "__STORED_Y6WBPZ5DJ5"."first", "__STORED_Y6WBPZ5DJ5"."package", "__STORED_Y6WBPZ5DJ5"."path", "__STORED_Y6WBPZ5DJ5"."second"
FROM "qti_queries"."__stored_y6wbpz5dj5" AS "__STORED_Y6WBPZ5DJ5";

CREATE VIEW "__qti_queries"."named" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_5SSLSDZFCO"."bytes", "__STORED_5SSLSDZFCO"."identifier", "__STORED_5SSLSDZFCO"."package", "__STORED_5SSLSDZFCO"."path", "__STORED_5SSLSDZFCO"."start"
FROM "qti_queries"."__stored_5sslsdzfco" AS "__STORED_5SSLSDZFCO";

CREATE VIEW "__qti_queries"."named_item_ref" ("identifier", "identifier_digest", "item", "package", "path", "start") AS
SELECT "__STORED_USZVPC2VXZ"."identifier", "__STORED_USZVPC2VXZ"."identifier_digest", "__STORED_USZVPC2VXZ"."item", "__STORED_USZVPC2VXZ"."package", "__STORED_USZVPC2VXZ"."path", "__STORED_USZVPC2VXZ"."start"
FROM "qti_queries"."__stored_uszvpc2vxz" AS "__STORED_USZVPC2VXZ";

CREATE VIEW "__qti_queries"."non_container_strings" ("least_value", "package", "path", "start") AS
SELECT "__STORED_DBJZS5CZKY"."least_value", "__STORED_DBJZS5CZKY"."package", "__STORED_DBJZS5CZKY"."path", "__STORED_DBJZS5CZKY"."start"
FROM "qti_queries"."__stored_dbjzs5czky" AS "__STORED_DBJZS5CZKY";

CREATE VIEW "__qti_queries"."object_identifier" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3TXLBTWPT2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3TXLBTWPT2"."kind" + 1]::"pg_catalog"."text", "__STORED_3TXLBTWPT2"."package", "__STORED_3TXLBTWPT2"."path", "__STORED_3TXLBTWPT2"."start", "__STORED_3TXLBTWPT2"."value", "__STORED_3TXLBTWPT2"."value_digest"
FROM "qti_queries"."__stored_3txlbtwpt2" AS "__STORED_3TXLBTWPT2";

CREATE VIEW "__qti_queries"."one_tail_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_TMRL74YRLW"."assembly", "__STORED_TMRL74YRLW"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_TMRL74YRLW"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TMRL74YRLW"."instance", "__STORED_TMRL74YRLW"."operator", "__STORED_TMRL74YRLW"."package", "__STORED_TMRL74YRLW"."path"
FROM "qti_queries"."__stored_tmrl74yrlw" AS "__STORED_TMRL74YRLW";

CREATE VIEW "__qti_queries"."open_name_node" ("expanded", "kind", "kind_name", "namespace", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_ZZA7L5LSNH"."expanded", "__STORED_ZZA7L5LSNH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZZA7L5LSNH"."kind" + 1]::"pg_catalog"."text", "__STORED_ZZA7L5LSNH"."namespace", "__STORED_ZZA7L5LSNH"."package", "__STORED_ZZA7L5LSNH"."parent", "__STORED_ZZA7L5LSNH"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZZA7L5LSNH"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_ZZA7L5LSNH"."path", "__STORED_ZZA7L5LSNH"."start"
FROM "qti_queries"."__stored_zza7l5lsnh" AS "__STORED_ZZA7L5LSNH";

CREATE VIEW "__qti_queries"."open_name_under_foreign" ("kind", "kind_name", "namespace", "package", "parent_namespace", "path", "start") AS
SELECT "__STORED_EKVTW4Y3AF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EKVTW4Y3AF"."kind" + 1]::"pg_catalog"."text", "__STORED_EKVTW4Y3AF"."namespace", "__STORED_EKVTW4Y3AF"."package", "__STORED_EKVTW4Y3AF"."parent_namespace", "__STORED_EKVTW4Y3AF"."path", "__STORED_EKVTW4Y3AF"."start"
FROM "qti_queries"."__stored_ekvtw4y3af" AS "__STORED_EKVTW4Y3AF";

CREATE VIEW "__qti_queries"."open_type_node" ("governor", "governor_name", "kind", "kind_name", "package", "parent_kind", "parent_kind_name", "path", "start", "type", "type_name") AS
SELECT "__STORED_HXETOEFYCW"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_HXETOEFYCW"."governor" + 1]::"pg_catalog"."text", "__STORED_HXETOEFYCW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HXETOEFYCW"."kind" + 1]::"pg_catalog"."text", "__STORED_HXETOEFYCW"."package", "__STORED_HXETOEFYCW"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HXETOEFYCW"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_HXETOEFYCW"."path", "__STORED_HXETOEFYCW"."start", "__STORED_HXETOEFYCW"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_HXETOEFYCW"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_hxetoefycw" AS "__STORED_HXETOEFYCW";

CREATE VIEW "__qti_queries"."open_type_under_foreign" ("package", "parent_namespace", "path", "start", "type", "type_name") AS
SELECT "__STORED_45REU6FJHQ"."package", "__STORED_45REU6FJHQ"."parent_namespace", "__STORED_45REU6FJHQ"."path", "__STORED_45REU6FJHQ"."start", "__STORED_45REU6FJHQ"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_45REU6FJHQ"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_45reu6fjhq" AS "__STORED_45REU6FJHQ";

CREATE VIEW "__qti_queries"."operand_of" ("assembly", "base_type", "base_type_name", "base_type_bit", "cardinality", "cardinality_name", "cardinality_bit", "instance", "operator", "operator_base", "operator_base_name", "operator_cardinality", "operator_cardinality_name", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_CC4ZRTS7MZ"."assembly", "__STORED_CC4ZRTS7MZ"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_CC4ZRTS7MZ"."base_type" + 1]::"pg_catalog"."text", "__STORED_CC4ZRTS7MZ"."base_type_bit", "__STORED_CC4ZRTS7MZ"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_CC4ZRTS7MZ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_CC4ZRTS7MZ"."cardinality_bit", "__STORED_CC4ZRTS7MZ"."instance", "__STORED_CC4ZRTS7MZ"."operator", "__STORED_CC4ZRTS7MZ"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_CC4ZRTS7MZ"."operator_base" + 1]::"pg_catalog"."text", "__STORED_CC4ZRTS7MZ"."operator_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_CC4ZRTS7MZ"."operator_cardinality" + 1]::"pg_catalog"."text", "__STORED_CC4ZRTS7MZ"."operator_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_CC4ZRTS7MZ"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_CC4ZRTS7MZ"."package", "__STORED_CC4ZRTS7MZ"."path", "__STORED_CC4ZRTS7MZ"."rank", "__STORED_CC4ZRTS7MZ"."start"
FROM "qti_queries"."__stored_cc4zrts7mz" AS "__STORED_CC4ZRTS7MZ";

CREATE VIEW "__qti_queries"."other_vocabulary_type" ("package", "path", "type") AS
SELECT "__STORED_LJMKW4GLA4"."package", "__STORED_LJMKW4GLA4"."path", "__STORED_LJMKW4GLA4"."type"
FROM "qti_queries"."__stored_ljmkw4gla4" AS "__STORED_LJMKW4GLA4";

CREATE VIEW "__qti_queries"."outside_feedback" ("package", "path", "start") AS
SELECT "__STORED_R6BXT56A7L"."package", "__STORED_R6BXT56A7L"."path", "__STORED_R6BXT56A7L"."start"
FROM "qti_queries"."__stored_r6bxt56a7l" AS "__STORED_R6BXT56A7L";

CREATE VIEW "__qti_queries"."packaged_template_default" ("package", "path", "ref", "start") AS
SELECT "__STORED_FJ2WNS4DNY"."package", "__STORED_FJ2WNS4DNY"."path", "__STORED_FJ2WNS4DNY"."ref", "__STORED_FJ2WNS4DNY"."start"
FROM "qti_queries"."__stored_fj2wns4dny" AS "__STORED_FJ2WNS4DNY";

CREATE VIEW "__qti_queries"."pattern_text" ("package", "path", "pattern", "start") AS
SELECT "__STORED_BNVC4EHMDI"."package", "__STORED_BNVC4EHMDI"."path", "__STORED_BNVC4EHMDI"."pattern", "__STORED_BNVC4EHMDI"."start"
FROM "qti_queries"."__stored_bnvc4ehmdi" AS "__STORED_BNVC4EHMDI";

CREATE VIEW "__qti_queries"."placed_binding_base_type_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "start") AS
SELECT "__STORED_UL3J2X3HFR"."assembly", "__STORED_UL3J2X3HFR"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_UL3J2X3HFR"."attribute" + 1]::"pg_catalog"."text", "__STORED_UL3J2X3HFR"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_UL3J2X3HFR"."base_type" + 1]::"pg_catalog"."text", "__STORED_UL3J2X3HFR"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_UL3J2X3HFR"."cardinality" + 1]::"pg_catalog"."text", "__STORED_UL3J2X3HFR"."instance", "__STORED_UL3J2X3HFR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_UL3J2X3HFR"."kind" + 1]::"pg_catalog"."text", "__STORED_UL3J2X3HFR"."package", "__STORED_UL3J2X3HFR"."start"
FROM "qti_queries"."__stored_ul3j2x3hfr" AS "__STORED_UL3J2X3HFR";

CREATE VIEW "__qti_queries"."placed_binding_cardinality_node" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_OZRXHLJZAW"."assembly", "__STORED_OZRXHLJZAW"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OZRXHLJZAW"."attribute" + 1]::"pg_catalog"."text", "__STORED_OZRXHLJZAW"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_OZRXHLJZAW"."cardinality" + 1]::"pg_catalog"."text", "__STORED_OZRXHLJZAW"."instance", "__STORED_OZRXHLJZAW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OZRXHLJZAW"."kind" + 1]::"pg_catalog"."text", "__STORED_OZRXHLJZAW"."package", "__STORED_OZRXHLJZAW"."path", "__STORED_OZRXHLJZAW"."start"
FROM "qti_queries"."__stored_ozrxhljzaw" AS "__STORED_OZRXHLJZAW";

CREATE VIEW "__qti_queries"."placed_choice_or_hottext" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_7S7MLQQCWQ"."assembly", "__STORED_7S7MLQQCWQ"."identifier", "__STORED_7S7MLQQCWQ"."instance", "__STORED_7S7MLQQCWQ"."package", "__STORED_7S7MLQQCWQ"."path", "__STORED_7S7MLQQCWQ"."start"
FROM "qti_queries"."__stored_7s7mlqqcwq" AS "__STORED_7S7MLQQCWQ";

CREATE VIEW "__qti_queries"."placed_choice_space_name" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_YPRM5KCTJR"."assembly", "__STORED_YPRM5KCTJR"."identifier", "__STORED_YPRM5KCTJR"."instance", "__STORED_YPRM5KCTJR"."package", "__STORED_YPRM5KCTJR"."path", "__STORED_YPRM5KCTJR"."start"
FROM "qti_queries"."__stored_yprm5kctjr" AS "__STORED_YPRM5KCTJR";

CREATE VIEW "__qti_queries"."placed_expression_node" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_J47SMQW4Z6"."assembly", "__STORED_J47SMQW4Z6"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_J47SMQW4Z6"."base_type" + 1]::"pg_catalog"."text", "__STORED_J47SMQW4Z6"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_J47SMQW4Z6"."cardinality" + 1]::"pg_catalog"."text", "__STORED_J47SMQW4Z6"."instance", "__STORED_J47SMQW4Z6"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J47SMQW4Z6"."kind" + 1]::"pg_catalog"."text", "__STORED_J47SMQW4Z6"."package", "__STORED_J47SMQW4Z6"."parent", "__STORED_J47SMQW4Z6"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J47SMQW4Z6"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_J47SMQW4Z6"."path", "__STORED_J47SMQW4Z6"."start"
FROM "qti_queries"."__stored_j47smqw4z6" AS "__STORED_J47SMQW4Z6";

CREATE VIEW "__qti_queries"."placed_expression_site" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_ZJZCJ23QHE"."assembly", "__STORED_ZJZCJ23QHE"."instance", "__STORED_ZJZCJ23QHE"."package", "__STORED_ZJZCJ23QHE"."path", "__STORED_ZJZCJ23QHE"."start"
FROM "qti_queries"."__stored_zjzcj23qhe" AS "__STORED_ZJZCJ23QHE";

CREATE VIEW "__qti_queries"."placed_filter" ("assembly", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MAXSFTBX76"."assembly", "__STORED_MAXSFTBX76"."package", "__STORED_MAXSFTBX76"."path", "__STORED_MAXSFTBX76"."start", "__STORED_MAXSFTBX76"."value", "__STORED_MAXSFTBX76"."value_digest"
FROM "qti_queries"."__stored_maxsftbx76" AS "__STORED_MAXSFTBX76";

CREATE VIEW "__qti_queries"."placed_include_path" ("package", "path", "start") AS
SELECT "__STORED_WAVRH5OE5T"."package", "__STORED_WAVRH5OE5T"."path", "__STORED_WAVRH5OE5T"."start"
FROM "qti_queries"."__stored_wavrh5oe5t" AS "__STORED_WAVRH5OE5T";

CREATE VIEW "__qti_queries"."placed_reference" ("assembly", "instance", "package", "start", "token_digest") AS
SELECT "__STORED_GFURAMAYTA"."assembly", "__STORED_GFURAMAYTA"."instance", "__STORED_GFURAMAYTA"."package", "__STORED_GFURAMAYTA"."start", "__STORED_GFURAMAYTA"."token_digest"
FROM "qti_queries"."__stored_gfuramayta" AS "__STORED_GFURAMAYTA";

CREATE VIEW "__qti_queries"."placed_reference_site" ("assembly", "attribute", "attribute_name", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_FGMLCBYO76"."assembly", "__STORED_FGMLCBYO76"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_FGMLCBYO76"."attribute" + 1]::"pg_catalog"."text", "__STORED_FGMLCBYO76"."identifier", "__STORED_FGMLCBYO76"."instance", "__STORED_FGMLCBYO76"."package", "__STORED_FGMLCBYO76"."path", "__STORED_FGMLCBYO76"."start"
FROM "qti_queries"."__stored_fgmlcbyo76" AS "__STORED_FGMLCBYO76";

CREATE VIEW "__qti_queries"."placed_share_dominator" ("assembly", "at", "instance", "package", "share", "share_instance", "target_instance", "target_start") AS
SELECT "__STORED_GDOZY4Q6UK"."assembly", "__STORED_GDOZY4Q6UK"."at", "__STORED_GDOZY4Q6UK"."instance", "__STORED_GDOZY4Q6UK"."package", "__STORED_GDOZY4Q6UK"."share", "__STORED_GDOZY4Q6UK"."share_instance", "__STORED_GDOZY4Q6UK"."target_instance", "__STORED_GDOZY4Q6UK"."target_start"
FROM "qti_queries"."__stored_gdozy4q6uk" AS "__STORED_GDOZY4Q6UK";

CREATE VIEW "__qti_queries"."placed_single_binding_most" ("assembly", "attribute", "attribute_name", "instance", "most_value", "package", "start") AS
SELECT "__STORED_DY4IADQYTA"."assembly", "__STORED_DY4IADQYTA"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_DY4IADQYTA"."attribute" + 1]::"pg_catalog"."text", "__STORED_DY4IADQYTA"."instance", "__STORED_DY4IADQYTA"."most_value", "__STORED_DY4IADQYTA"."package", "__STORED_DY4IADQYTA"."start"
FROM "qti_queries"."__stored_dy4iadqyta" AS "__STORED_DY4IADQYTA";

CREATE VIEW "__qti_queries"."placed_single_response_gap" ("assembly", "gap", "gap_path", "instance", "package", "start") AS
SELECT "__STORED_JTHJRD5VNU"."assembly", "__STORED_JTHJRD5VNU"."gap", "__STORED_JTHJRD5VNU"."gap_path", "__STORED_JTHJRD5VNU"."instance", "__STORED_JTHJRD5VNU"."package", "__STORED_JTHJRD5VNU"."start"
FROM "qti_queries"."__stored_jthjrd5vnu" AS "__STORED_JTHJRD5VNU";

CREATE VIEW "__qti_queries"."placed_test_reference" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_UDVA6S7KLQ"."assembly", "__STORED_UDVA6S7KLQ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_UDVA6S7KLQ"."attribute" + 1]::"pg_catalog"."text", "__STORED_UDVA6S7KLQ"."package", "__STORED_UDVA6S7KLQ"."path", "__STORED_UDVA6S7KLQ"."start"
FROM "qti_queries"."__stored_udva6s7klq" AS "__STORED_UDVA6S7KLQ";

CREATE VIEW "__qti_queries"."placed_variable_base" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "instance", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_ZO5NKO6Y5M"."assembly", "__STORED_ZO5NKO6Y5M"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ZO5NKO6Y5M"."attribute" + 1]::"pg_catalog"."text", "__STORED_ZO5NKO6Y5M"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ZO5NKO6Y5M"."base_type" + 1]::"pg_catalog"."text", "__STORED_ZO5NKO6Y5M"."instance", "__STORED_ZO5NKO6Y5M"."package", "__STORED_ZO5NKO6Y5M"."path", "__STORED_ZO5NKO6Y5M"."start", "__STORED_ZO5NKO6Y5M"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ZO5NKO6Y5M"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_zo5nko6y5m" AS "__STORED_ZO5NKO6Y5M";

CREATE VIEW "__qti_queries"."placed_variable_cardinality" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "decl_cardinality", "decl_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_TZT3BOSFIC"."assembly", "__STORED_TZT3BOSFIC"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TZT3BOSFIC"."attribute" + 1]::"pg_catalog"."text", "__STORED_TZT3BOSFIC"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_TZT3BOSFIC"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TZT3BOSFIC"."decl_cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_TZT3BOSFIC"."decl_cardinality" + 1]::"pg_catalog"."text", "__STORED_TZT3BOSFIC"."instance", "__STORED_TZT3BOSFIC"."package", "__STORED_TZT3BOSFIC"."path", "__STORED_TZT3BOSFIC"."start"
FROM "qti_queries"."__stored_tzt3bosfic" AS "__STORED_TZT3BOSFIC";

CREATE VIEW "__qti_queries"."placed_variable_declaration" ("base_type", "base_type_name", "decl_path", "decl_start", "package") AS
SELECT "__STORED_3I5QT7FBHC"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_3I5QT7FBHC"."base_type" + 1]::"pg_catalog"."text", "__STORED_3I5QT7FBHC"."decl_path", "__STORED_3I5QT7FBHC"."decl_start", "__STORED_3I5QT7FBHC"."package"
FROM "qti_queries"."__stored_3i5qt7fbhc" AS "__STORED_3I5QT7FBHC";

CREATE VIEW "__qti_queries"."placed_variable_ref_declaration" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "declaration", "declaration_kind", "declaration_kind_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "start") AS
SELECT "__STORED_TJCB7AVAWH"."assembly", "__STORED_TJCB7AVAWH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TJCB7AVAWH"."attribute" + 1]::"pg_catalog"."text", "__STORED_TJCB7AVAWH"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_TJCB7AVAWH"."base_type" + 1]::"pg_catalog"."text", "__STORED_TJCB7AVAWH"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_TJCB7AVAWH"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TJCB7AVAWH"."declaration", "__STORED_TJCB7AVAWH"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_TJCB7AVAWH"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_TJCB7AVAWH"."identifier", "__STORED_TJCB7AVAWH"."instance", "__STORED_TJCB7AVAWH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TJCB7AVAWH"."kind" + 1]::"pg_catalog"."text", "__STORED_TJCB7AVAWH"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_TJCB7AVAWH"."language" + 1]::"pg_catalog"."text", "__STORED_TJCB7AVAWH"."package", "__STORED_TJCB7AVAWH"."path", "__STORED_TJCB7AVAWH"."start"
FROM "qti_queries"."__stored_tjcb7avawh" AS "__STORED_TJCB7AVAWH";

CREATE VIEW "__qti_queries"."placed_weighted_variable" ("assembly", "package", "path", "start") AS
SELECT "__STORED_GXJUUYE5D7"."assembly", "__STORED_GXJUUYE5D7"."package", "__STORED_GXJUUYE5D7"."path", "__STORED_GXJUUYE5D7"."start"
FROM "qti_queries"."__stored_gxjuuye5d7" AS "__STORED_GXJUUYE5D7";

CREATE VIEW "__qti_queries"."pointer_parse" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JQUXSVUMVC"."package", "__STORED_JQUXSVUMVC"."path", "__STORED_JQUXSVUMVC"."start", "__STORED_JQUXSVUMVC"."value", "__STORED_JQUXSVUMVC"."value_digest"
FROM "qti_queries"."__stored_jquxsvumvc" AS "__STORED_JQUXSVUMVC";

CREATE VIEW "__qti_queries"."prefixed_declaration" ("assembly", "attribute", "attribute_name", "declaration_kind", "declaration_kind_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_FMWCZNIXFE"."assembly", "__STORED_FMWCZNIXFE"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_FMWCZNIXFE"."attribute" + 1]::"pg_catalog"."text", "__STORED_FMWCZNIXFE"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_FMWCZNIXFE"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_FMWCZNIXFE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_FMWCZNIXFE"."kind" + 1]::"pg_catalog"."text", "__STORED_FMWCZNIXFE"."package", "__STORED_FMWCZNIXFE"."path", "__STORED_FMWCZNIXFE"."start"
FROM "qti_queries"."__stored_fmwcznixfe" AS "__STORED_FMWCZNIXFE";

CREATE VIEW "__qti_queries"."prefixed_map_response" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_TEFPFCLEHF"."package", "__STORED_TEFPFCLEHF"."scope", "__STORED_TEFPFCLEHF"."scope_path", "__STORED_TEFPFCLEHF"."variable"
FROM "qti_queries"."__stored_tefpfclehf" AS "__STORED_TEFPFCLEHF";

CREATE VIEW "__qti_queries"."prefixed_map_response_point" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_K7CURVW5MQ"."package", "__STORED_K7CURVW5MQ"."scope", "__STORED_K7CURVW5MQ"."scope_path", "__STORED_K7CURVW5MQ"."variable"
FROM "qti_queries"."__stored_k7curvw5mq" AS "__STORED_K7CURVW5MQ";

CREATE VIEW "__qti_queries"."printed_integer_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_JG425M732Z"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JG425M732Z"."attribute" + 1]::"pg_catalog"."text", "__STORED_JG425M732Z"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_JG425M732Z"."base_type" + 1]::"pg_catalog"."text", "__STORED_JG425M732Z"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JG425M732Z"."kind" + 1]::"pg_catalog"."text", "__STORED_JG425M732Z"."package", "__STORED_JG425M732Z"."path", "__STORED_JG425M732Z"."start"
FROM "qti_queries"."__stored_jg425m732z" AS "__STORED_JG425M732Z";

CREATE VIEW "__qti_queries"."printed_integer_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_VTMZZUT7T3"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_VTMZZUT7T3"."attribute" + 1]::"pg_catalog"."text", "__STORED_VTMZZUT7T3"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_VTMZZUT7T3"."cardinality" + 1]::"pg_catalog"."text", "__STORED_VTMZZUT7T3"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_VTMZZUT7T3"."kind" + 1]::"pg_catalog"."text", "__STORED_VTMZZUT7T3"."package", "__STORED_VTMZZUT7T3"."path", "__STORED_VTMZZUT7T3"."start"
FROM "qti_queries"."__stored_vtmzzut7t3" AS "__STORED_VTMZZUT7T3";

CREATE VIEW "__qti_queries"."printed_variable_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_FBTG6AY6QW"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_FBTG6AY6QW"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_FBTG6AY6QW"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_FBTG6AY6QW"."attribute" + 1]::"pg_catalog"."text", "__STORED_FBTG6AY6QW"."bytes", "__STORED_FBTG6AY6QW"."identifier", "__STORED_FBTG6AY6QW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_FBTG6AY6QW"."kind" + 1]::"pg_catalog"."text", "__STORED_FBTG6AY6QW"."package", "__STORED_FBTG6AY6QW"."path", "__STORED_FBTG6AY6QW"."start"
FROM "qti_queries"."__stored_fbtg6ay6qw" AS "__STORED_FBTG6AY6QW";

CREATE VIEW "__qti_queries"."processing" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_YGCF6HSTCX"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_YGCF6HSTCX"."language" + 1]::"pg_catalog"."text", "__STORED_YGCF6HSTCX"."package", "__STORED_YGCF6HSTCX"."path", "__STORED_YGCF6HSTCX"."start"
FROM "qti_queries"."__stored_ygcf6hstcx" AS "__STORED_YGCF6HSTCX";

CREATE VIEW "__qti_queries"."quotation_end" ("end", "package", "path", "start") AS
SELECT "__STORED_PNOSPN46KC"."end", "__STORED_PNOSPN46KC"."package", "__STORED_PNOSPN46KC"."path", "__STORED_PNOSPN46KC"."start"
FROM "qti_queries"."__stored_pnospn46kc" AS "__STORED_PNOSPN46KC";

CREATE VIEW "__qti_queries"."record_set_value" ("package", "path", "start") AS
SELECT "__STORED_TUCLQEZURL"."package", "__STORED_TUCLQEZURL"."path", "__STORED_TUCLQEZURL"."start"
FROM "qti_queries"."__stored_tuclqezurl" AS "__STORED_TUCLQEZURL";

CREATE VIEW "__qti_queries"."referable_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_YKY46IWLVF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_YKY46IWLVF"."attribute" + 1]::"pg_catalog"."text", "__STORED_YKY46IWLVF"."identifier", "__STORED_YKY46IWLVF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YKY46IWLVF"."kind" + 1]::"pg_catalog"."text", "__STORED_YKY46IWLVF"."package", "__STORED_YKY46IWLVF"."path"
FROM "qti_queries"."__stored_yky46iwlvf" AS "__STORED_YKY46IWLVF";

CREATE VIEW "__qti_queries"."reference_lexical" ("lead", "lexical", "name", "name_name", "package", "params", "path", "start", "target", "trail") AS
SELECT "__STORED_GJ2SBLSSMG"."lead", "__STORED_GJ2SBLSSMG"."lexical", "__STORED_GJ2SBLSSMG"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GJ2SBLSSMG"."name" + 1]::"pg_catalog"."text", "__STORED_GJ2SBLSSMG"."package", "__STORED_GJ2SBLSSMG"."params", "__STORED_GJ2SBLSSMG"."path", "__STORED_GJ2SBLSSMG"."start", "__STORED_GJ2SBLSSMG"."target", "__STORED_GJ2SBLSSMG"."trail"
FROM "qti_queries"."__stored_gj2sblssmg" AS "__STORED_GJ2SBLSSMG";

CREATE VIEW "__qti_queries"."required_parts" ("package", "path", "section", "select", "required") AS
SELECT "__STORED_UEY4ONSDII"."package", "__STORED_UEY4ONSDII"."path", "__STORED_UEY4ONSDII"."section", "__STORED_UEY4ONSDII"."select", "__STORED_UEY4ONSDII"."required"
FROM "qti_queries"."__stored_uey4onsdii" AS "__STORED_UEY4ONSDII";

CREATE VIEW "__qti_queries"."required_ssml_property" ("member", "name_digest", "package", "path", "start") AS
SELECT "__STORED_RI73Q2HJ54"."member", "__STORED_RI73Q2HJ54"."name_digest", "__STORED_RI73Q2HJ54"."package", "__STORED_RI73Q2HJ54"."path", "__STORED_RI73Q2HJ54"."start"
FROM "qti_queries"."__stored_ri73q2hj54" AS "__STORED_RI73Q2HJ54";

CREATE VIEW "__qti_queries"."requirement_met" ("package", "path", "section") AS
SELECT "__STORED_WUTFIEY764"."package", "__STORED_WUTFIEY764"."path", "__STORED_WUTFIEY764"."section"
FROM "qti_queries"."__stored_wutfiey764" AS "__STORED_WUTFIEY764";

CREATE VIEW "__qti_queries"."resolved_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_J6C6BR6K4V"."assembly", "__STORED_J6C6BR6K4V"."instance", "__STORED_J6C6BR6K4V"."package", "__STORED_J6C6BR6K4V"."start"
FROM "qti_queries"."__stored_j6c6br6k4v" AS "__STORED_J6C6BR6K4V";

CREATE VIEW "__qti_queries"."resource_file_document" ("package", "path", "resource") AS
SELECT "__STORED_XXPVWESV7K"."package", "__STORED_XXPVWESV7K"."path", "__STORED_XXPVWESV7K"."resource"
FROM "qti_queries"."__stored_xxpvwesv7k" AS "__STORED_XXPVWESV7K";

CREATE VIEW "__qti_queries"."resource_file_outside" ("package", "path", "resource", "target_digest") AS
SELECT "__STORED_DXQXELRBJU"."package", "__STORED_DXQXELRBJU"."path", "__STORED_DXQXELRBJU"."resource", "__STORED_DXQXELRBJU"."target_digest"
FROM "qti_queries"."__stored_dxqxelrbju" AS "__STORED_DXQXELRBJU";

CREATE VIEW "__qti_queries"."resource_file_path" ("package", "path", "resource", "target") AS
SELECT "__STORED_C43LUHDDND"."package", "__STORED_C43LUHDDND"."path", "__STORED_C43LUHDDND"."resource", "__STORED_C43LUHDDND"."target"
FROM "qti_queries"."__stored_c43luhddnd" AS "__STORED_C43LUHDDND";

CREATE VIEW "__qti_queries"."rooted_declaration" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_Y3IRV4523I"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_Y3IRV4523I"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_Y3IRV4523I"."identifier", "__STORED_Y3IRV4523I"."package", "__STORED_Y3IRV4523I"."path", "__STORED_Y3IRV4523I"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_Y3IRV4523I"."root_kind" + 1]::"pg_catalog"."text", "__STORED_Y3IRV4523I"."start"
FROM "qti_queries"."__stored_y3irv4523i" AS "__STORED_Y3IRV4523I";

CREATE VIEW "__qti_queries"."scope_duration_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_6M22WWSMYB"."assembly", "__STORED_6M22WWSMYB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_6M22WWSMYB"."attribute" + 1]::"pg_catalog"."text", "__STORED_6M22WWSMYB"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_6M22WWSMYB"."base_type" + 1]::"pg_catalog"."text", "__STORED_6M22WWSMYB"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_6M22WWSMYB"."cardinality" + 1]::"pg_catalog"."text", "__STORED_6M22WWSMYB"."instance", "__STORED_6M22WWSMYB"."package", "__STORED_6M22WWSMYB"."path", "__STORED_6M22WWSMYB"."start"
FROM "qti_queries"."__stored_6m22wwsmyb" AS "__STORED_6M22WWSMYB";

CREATE VIEW "__qti_queries"."section_replacement" ("package", "path", "section") AS
SELECT "__STORED_CI2KZBM3IF"."package", "__STORED_CI2KZBM3IF"."path", "__STORED_CI2KZBM3IF"."section"
FROM "qti_queries"."__stored_ci2kzbm3if" AS "__STORED_CI2KZBM3IF";

CREATE VIEW "__qti_queries"."section_selection" ("package", "path", "section", "select") AS
SELECT "__STORED_B4C4MFPN2C"."package", "__STORED_B4C4MFPN2C"."path", "__STORED_B4C4MFPN2C"."section", "__STORED_B4C4MFPN2C"."select"
FROM "qti_queries"."__stored_b4c4mfpn2c" AS "__STORED_B4C4MFPN2C";

CREATE VIEW "__qti_queries"."section_shuffle" ("package", "path", "section") AS
SELECT "__STORED_RRWRLCZKN7"."package", "__STORED_RRWRLCZKN7"."path", "__STORED_RRWRLCZKN7"."section"
FROM "qti_queries"."__stored_rrwrlczkn7" AS "__STORED_RRWRLCZKN7";

CREATE VIEW "__qti_queries"."selection_without_replacement" ("package", "path", "section") AS
SELECT "__STORED_Q4NGLLYD5W"."package", "__STORED_Q4NGLLYD5W"."path", "__STORED_Q4NGLLYD5W"."section"
FROM "qti_queries"."__stored_q4ngllyd5w" AS "__STORED_Q4NGLLYD5W";

CREATE VIEW "__qti_queries"."session_control" ("package", "path", "scope", "setting", "setting_name", "value") AS
SELECT "__STORED_2DBGTAHIBW"."package", "__STORED_2DBGTAHIBW"."path", "__STORED_2DBGTAHIBW"."scope", "__STORED_2DBGTAHIBW"."setting", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2DBGTAHIBW"."setting" + 1]::"pg_catalog"."text", "__STORED_2DBGTAHIBW"."value"
FROM "qti_queries"."__stored_2dbgtahibw" AS "__STORED_2DBGTAHIBW";

CREATE VIEW "__qti_queries"."set_cardinality" ("cardinality", "cardinality_name", "element_children", "package", "path", "start") AS
SELECT "__STORED_G34D74S4PU"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_G34D74S4PU"."cardinality" + 1]::"pg_catalog"."text", "__STORED_G34D74S4PU"."element_children", "__STORED_G34D74S4PU"."package", "__STORED_G34D74S4PU"."path", "__STORED_G34D74S4PU"."start"
FROM "qti_queries"."__stored_g34d74s4pu" AS "__STORED_G34D74S4PU";

CREATE VIEW "__qti_queries"."set_field_name" ("identifier", "package", "path", "set", "start") AS
SELECT "__STORED_IJ6TRDWUCN"."identifier", "__STORED_IJ6TRDWUCN"."package", "__STORED_IJ6TRDWUCN"."path", "__STORED_IJ6TRDWUCN"."set", "__STORED_IJ6TRDWUCN"."start"
FROM "qti_queries"."__stored_ij6trdwucn" AS "__STORED_IJ6TRDWUCN";

CREATE VIEW "__qti_queries"."share_dominator" ("at", "package", "path", "share", "target_start") AS
SELECT "__STORED_IQO27BUA7D"."at", "__STORED_IQO27BUA7D"."package", "__STORED_IQO27BUA7D"."path", "__STORED_IQO27BUA7D"."share", "__STORED_IQO27BUA7D"."target_start"
FROM "qti_queries"."__stored_iqo27bua7d" AS "__STORED_IQO27BUA7D";

CREATE VIEW "__qti_queries"."share_fragment_value" ("id", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IFQDNTA4CT"."id", "__STORED_IFQDNTA4CT"."package", "__STORED_IFQDNTA4CT"."path", "__STORED_IFQDNTA4CT"."start", "__STORED_IFQDNTA4CT"."value", "__STORED_IFQDNTA4CT"."value_digest"
FROM "qti_queries"."__stored_ifqdnta4ct" AS "__STORED_IFQDNTA4CT";

CREATE VIEW "__qti_queries"."share_source" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_WJV5L4W4JV"."package", "__STORED_WJV5L4W4JV"."path", "__STORED_WJV5L4W4JV"."start", "__STORED_WJV5L4W4JV"."value", "__STORED_WJV5L4W4JV"."value_digest"
FROM "qti_queries"."__stored_wjv5l4w4jv" AS "__STORED_WJV5L4W4JV";

CREATE VIEW "__qti_queries"."single_binding_most" ("attribute", "attribute_name", "most_value", "package", "path", "start") AS
SELECT "__STORED_XT2L2ZTC6D"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_XT2L2ZTC6D"."attribute" + 1]::"pg_catalog"."text", "__STORED_XT2L2ZTC6D"."most_value", "__STORED_XT2L2ZTC6D"."package", "__STORED_XT2L2ZTC6D"."path", "__STORED_XT2L2ZTC6D"."start"
FROM "qti_queries"."__stored_xt2l2ztc6d" AS "__STORED_XT2L2ZTC6D";

CREATE VIEW "__qti_queries"."single_response_gap" ("gap", "gap_path", "package", "path", "start") AS
SELECT "__STORED_QBOEYHGFRK"."gap", "__STORED_QBOEYHGFRK"."gap_path", "__STORED_QBOEYHGFRK"."package", "__STORED_QBOEYHGFRK"."path", "__STORED_QBOEYHGFRK"."start"
FROM "qti_queries"."__stored_qboeyhgfrk" AS "__STORED_QBOEYHGFRK";

CREATE VIEW "__qti_queries"."site" ("ancestry", "children", "external", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_7LI3OZ7U7U"."ancestry", "__STORED_7LI3OZ7U7U"."children", "__STORED_7LI3OZ7U7U"."external", "__STORED_7LI3OZ7U7U"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_7LI3OZ7U7U"."governor" + 1]::"pg_catalog"."text", "__STORED_7LI3OZ7U7U"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7LI3OZ7U7U"."kind" + 1]::"pg_catalog"."text", "__STORED_7LI3OZ7U7U"."nearest", "__STORED_7LI3OZ7U7U"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7LI3OZ7U7U"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_7LI3OZ7U7U"."package", "__STORED_7LI3OZ7U7U"."parent", "__STORED_7LI3OZ7U7U"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7LI3OZ7U7U"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_7LI3OZ7U7U"."path", "__STORED_7LI3OZ7U7U"."start"
FROM "qti_queries"."__stored_7li3oz7u7u" AS "__STORED_7LI3OZ7U7U";

CREATE VIEW "__qti_queries"."site_path" ("entry", "kind", "kind_name", "package", "path", "start", "target") AS
SELECT "__STORED_LYIGYYGNNK"."entry", "__STORED_LYIGYYGNNK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LYIGYYGNNK"."kind" + 1]::"pg_catalog"."text", "__STORED_LYIGYYGNNK"."package", "__STORED_LYIGYYGNNK"."path", "__STORED_LYIGYYGNNK"."start", "__STORED_LYIGYYGNNK"."target"
FROM "qti_queries"."__stored_lyigyygnnk" AS "__STORED_LYIGYYGNNK";

CREATE VIEW "__qti_queries"."slider_bounds" ("lower", "package", "path", "start", "upper") AS
SELECT "__STORED_R2OWMEVKNE"."lower", "__STORED_R2OWMEVKNE"."package", "__STORED_R2OWMEVKNE"."path", "__STORED_R2OWMEVKNE"."start", "__STORED_R2OWMEVKNE"."upper"
FROM "qti_queries"."__stored_r2owmevkne" AS "__STORED_R2OWMEVKNE";

CREATE VIEW "__qti_queries"."sole_reading" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "start") AS
SELECT "__STORED_XGRL6S46GW"."assembly", "__STORED_XGRL6S46GW"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_XGRL6S46GW"."attribute" + 1]::"pg_catalog"."text", "__STORED_XGRL6S46GW"."instance", "__STORED_XGRL6S46GW"."package", "__STORED_XGRL6S46GW"."path", "__STORED_XGRL6S46GW"."start"
FROM "qti_queries"."__stored_xgrl6s46gw" AS "__STORED_XGRL6S46GW";

CREATE VIEW "__qti_queries"."srcset_form" ("kind", "kind_name", "lexical", "name", "name_name", "package", "path", "start", "token_text", "trail") AS
SELECT "__STORED_AQVIKDEJME"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_AQVIKDEJME"."kind" + 1]::"pg_catalog"."text", "__STORED_AQVIKDEJME"."lexical", "__STORED_AQVIKDEJME"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_AQVIKDEJME"."name" + 1]::"pg_catalog"."text", "__STORED_AQVIKDEJME"."package", "__STORED_AQVIKDEJME"."path", "__STORED_AQVIKDEJME"."start", "__STORED_AQVIKDEJME"."token_text", "__STORED_AQVIKDEJME"."trail"
FROM "qti_queries"."__stored_aqvikdejme" AS "__STORED_AQVIKDEJME";

CREATE VIEW "__qti_queries"."stimulus_ref" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_7L5HYSQQ7M"."bytes", "__STORED_7L5HYSQQ7M"."identifier", "__STORED_7L5HYSQQ7M"."package", "__STORED_7L5HYSQQ7M"."path", "__STORED_7L5HYSQQ7M"."start"
FROM "qti_queries"."__stored_7l5hysqq7m" AS "__STORED_7L5HYSQQ7M";

CREATE VIEW "__qti_queries"."structure_node" ("end", "identifier", "kind", "kind_name", "package", "parent", "path", "start") AS
SELECT "__STORED_HXXICX7FSS"."end", "__STORED_HXXICX7FSS"."identifier", "__STORED_HXXICX7FSS"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HXXICX7FSS"."kind" + 1]::"pg_catalog"."text", "__STORED_HXXICX7FSS"."package", "__STORED_HXXICX7FSS"."parent", "__STORED_HXXICX7FSS"."path", "__STORED_HXXICX7FSS"."start"
FROM "qti_queries"."__stored_hxxicx7fss" AS "__STORED_HXXICX7FSS";

CREATE VIEW "__qti_queries"."table_header" ("id", "id_digest", "package", "path", "start", "table") AS
SELECT "__STORED_RPLMPBSU4F"."id", "__STORED_RPLMPBSU4F"."id_digest", "__STORED_RPLMPBSU4F"."package", "__STORED_RPLMPBSU4F"."path", "__STORED_RPLMPBSU4F"."start", "__STORED_RPLMPBSU4F"."table"
FROM "qti_queries"."__stored_rplmpbsu4f" AS "__STORED_RPLMPBSU4F";

CREATE VIEW "__qti_queries"."template_processing" ("package", "path", "value") AS
SELECT "__STORED_DBOIU2ZREC"."package", "__STORED_DBOIU2ZREC"."path", "__STORED_DBOIU2ZREC"."value"
FROM "qti_queries"."__stored_dboiu2zrec" AS "__STORED_DBOIU2ZREC";

CREATE VIEW "__qti_queries"."template_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_7FRMBSDYGH"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7FRMBSDYGH"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_7FRMBSDYGH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7FRMBSDYGH"."attribute" + 1]::"pg_catalog"."text", "__STORED_7FRMBSDYGH"."bytes", "__STORED_7FRMBSDYGH"."identifier", "__STORED_7FRMBSDYGH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7FRMBSDYGH"."kind" + 1]::"pg_catalog"."text", "__STORED_7FRMBSDYGH"."package", "__STORED_7FRMBSDYGH"."path", "__STORED_7FRMBSDYGH"."start"
FROM "qti_queries"."__stored_7frmbsdygh" AS "__STORED_7FRMBSDYGH";

CREATE VIEW "__qti_queries"."template_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_ZCMAZ7W3SO"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ZCMAZ7W3SO"."attribute" + 1]::"pg_catalog"."text", "__STORED_ZCMAZ7W3SO"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_ZCMAZ7W3SO"."base_type" + 1]::"pg_catalog"."text", "__STORED_ZCMAZ7W3SO"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZCMAZ7W3SO"."kind" + 1]::"pg_catalog"."text", "__STORED_ZCMAZ7W3SO"."package", "__STORED_ZCMAZ7W3SO"."path", "__STORED_ZCMAZ7W3SO"."start"
FROM "qti_queries"."__stored_zcmaz7w3so" AS "__STORED_ZCMAZ7W3SO";

CREATE VIEW "__qti_queries"."template_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_TQ4DP7BCBE"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TQ4DP7BCBE"."attribute" + 1]::"pg_catalog"."text", "__STORED_TQ4DP7BCBE"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_TQ4DP7BCBE"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TQ4DP7BCBE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TQ4DP7BCBE"."kind" + 1]::"pg_catalog"."text", "__STORED_TQ4DP7BCBE"."package", "__STORED_TQ4DP7BCBE"."path", "__STORED_TQ4DP7BCBE"."start"
FROM "qti_queries"."__stored_tq4dp7bcbe" AS "__STORED_TQ4DP7BCBE";

CREATE VIEW "__qti_queries"."test_identifier_bytes" ("bytes", "package", "path", "start") AS
SELECT "__STORED_B7OPIUDK5I"."bytes", "__STORED_B7OPIUDK5I"."package", "__STORED_B7OPIUDK5I"."path", "__STORED_B7OPIUDK5I"."start"
FROM "qti_queries"."__stored_b7opiudk5i" AS "__STORED_B7OPIUDK5I";

CREATE VIEW "__qti_queries"."test_member" ("document", "item", "package", "part", "path", "section", "start", "test") AS
SELECT "__STORED_QHE7DNR5A4"."document", "__STORED_QHE7DNR5A4"."item", "__STORED_QHE7DNR5A4"."package", "__STORED_QHE7DNR5A4"."part", "__STORED_QHE7DNR5A4"."path", "__STORED_QHE7DNR5A4"."section", "__STORED_QHE7DNR5A4"."start", "__STORED_QHE7DNR5A4"."test"
FROM "qti_queries"."__stored_qhe7dnr5a4" AS "__STORED_QHE7DNR5A4";

CREATE VIEW "__qti_queries"."test_part" ("navigation", "navigation_name", "package", "part", "path", "start", "submission", "submission_name", "test") AS
SELECT "__STORED_MJPNWUGOVC"."navigation", ("qti"."__navigation_mode_names_uhf5rddglr"())["__STORED_MJPNWUGOVC"."navigation" + 1]::"pg_catalog"."text", "__STORED_MJPNWUGOVC"."package", "__STORED_MJPNWUGOVC"."part", "__STORED_MJPNWUGOVC"."path", "__STORED_MJPNWUGOVC"."start", "__STORED_MJPNWUGOVC"."submission", ("qti"."__submission_mode_names_ihmg3iyv22"())["__STORED_MJPNWUGOVC"."submission" + 1]::"pg_catalog"."text", "__STORED_MJPNWUGOVC"."test"
FROM "qti_queries"."__stored_mjpnwugovc" AS "__STORED_MJPNWUGOVC";

CREATE VIEW "__qti_queries"."test_root" ("package", "path", "start", "test") AS
SELECT "__STORED_IPB2UQY3DY"."package", "__STORED_IPB2UQY3DY"."path", "__STORED_IPB2UQY3DY"."start", "__STORED_IPB2UQY3DY"."test"
FROM "qti_queries"."__stored_ipb2uqy3dy" AS "__STORED_IPB2UQY3DY";

CREATE VIEW "__qti_queries"."text_reference_string_value" ("lead", "package", "params", "path", "start", "string_value", "target", "trail") AS
SELECT "__STORED_UTDSBUS5YN"."lead", "__STORED_UTDSBUS5YN"."package", "__STORED_UTDSBUS5YN"."params", "__STORED_UTDSBUS5YN"."path", "__STORED_UTDSBUS5YN"."start", "__STORED_UTDSBUS5YN"."string_value", "__STORED_UTDSBUS5YN"."target", "__STORED_UTDSBUS5YN"."trail"
FROM "qti_queries"."__stored_utdsbus5yn" AS "__STORED_UTDSBUS5YN";

CREATE VIEW "__qti_queries"."tolerance_token" ("at", "package", "path", "start", "token") AS
SELECT "__STORED_TJ4T2I6J7T"."at", "__STORED_TJ4T2I6J7T"."package", "__STORED_TJ4T2I6J7T"."path", "__STORED_TJ4T2I6J7T"."start", "__STORED_TJ4T2I6J7T"."token"
FROM "qti_queries"."__stored_tj4t2i6j7t" AS "__STORED_TJ4T2I6J7T";

CREATE VIEW "__qti_queries"."trimmed_mark" ("fragment", "package", "path", "start", "value_digest") AS
SELECT "__STORED_SUUP4UZV6X"."fragment", "__STORED_SUUP4UZV6X"."package", "__STORED_SUUP4UZV6X"."path", "__STORED_SUUP4UZV6X"."start", "__STORED_SUUP4UZV6X"."value_digest"
FROM "qti_queries"."__stored_suup4uzv6x" AS "__STORED_SUUP4UZV6X";

CREATE VIEW "__qti_queries"."typed_href" ("package", "path", "scope", "scope_name", "start", "type", "type_name") AS
SELECT "__STORED_WUMRABKQH5"."package", "__STORED_WUMRABKQH5"."path", "__STORED_WUMRABKQH5"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["__STORED_WUMRABKQH5"."scope" + 1]::"pg_catalog"."text", "__STORED_WUMRABKQH5"."start", "__STORED_WUMRABKQH5"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_WUMRABKQH5"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_wumrabkqh5" AS "__STORED_WUMRABKQH5";

CREATE VIEW "__qti_queries"."typed_path" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_COSBD4Z53Q"."package", "__STORED_COSBD4Z53Q"."path", "__STORED_COSBD4Z53Q"."start", "__STORED_COSBD4Z53Q"."target", "__STORED_COSBD4Z53Q"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_COSBD4Z53Q"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_cosbd4z53q" AS "__STORED_COSBD4Z53Q";

CREATE VIEW "__qti_queries"."typed_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_CX4VUYG63T"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_CX4VUYG63T"."base_type" + 1]::"pg_catalog"."text", "__STORED_CX4VUYG63T"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_CX4VUYG63T"."cardinality" + 1]::"pg_catalog"."text", "__STORED_CX4VUYG63T"."package", "__STORED_CX4VUYG63T"."path", "__STORED_CX4VUYG63T"."start", "__STORED_CX4VUYG63T"."text"
FROM "qti_queries"."__stored_cx4vuyg63t" AS "__STORED_CX4VUYG63T";

CREATE VIEW "__qti_queries"."unassembled_reference" ("package", "path", "token_digest") AS
SELECT "__STORED_FRCY63LT3I"."package", "__STORED_FRCY63LT3I"."path", "__STORED_FRCY63LT3I"."token_digest"
FROM "qti_queries"."__stored_frcy63lt3i" AS "__STORED_FRCY63LT3I";

CREATE VIEW "__qti_queries"."unclaimed_name" ("identifier", "package", "path") AS
SELECT "__STORED_I6ME2LKDSC"."identifier", "__STORED_I6ME2LKDSC"."package", "__STORED_I6ME2LKDSC"."path"
FROM "qti_queries"."__stored_i6me2lkdsc" AS "__STORED_I6ME2LKDSC";

CREATE VIEW "__qti_queries"."unknown_operand_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_XXKYKCEHJH"."assembly", "__STORED_XXKYKCEHJH"."instance", "__STORED_XXKYKCEHJH"."operator", "__STORED_XXKYKCEHJH"."package", "__STORED_XXKYKCEHJH"."path"
FROM "qti_queries"."__stored_xxkykcehjh" AS "__STORED_XXKYKCEHJH";

CREATE VIEW "__qti_queries"."unknown_tail_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_7RE3KZGATT"."assembly", "__STORED_7RE3KZGATT"."instance", "__STORED_7RE3KZGATT"."operator", "__STORED_7RE3KZGATT"."package", "__STORED_7RE3KZGATT"."path"
FROM "qti_queries"."__stored_7re3kzgatt" AS "__STORED_7RE3KZGATT";

CREATE VIEW "__qti_queries"."unplaced_include" ("cause", "cause_name", "package", "path", "start") AS
SELECT "__STORED_BWQ4P43L7B"."cause", ("qti"."__unplaced_cause_names_p5tit5zgq3"())["__STORED_BWQ4P43L7B"."cause" + 1]::"pg_catalog"."text", "__STORED_BWQ4P43L7B"."package", "__STORED_BWQ4P43L7B"."path", "__STORED_BWQ4P43L7B"."start"
FROM "qti_queries"."__stored_bwq4p43l7b" AS "__STORED_BWQ4P43L7B";

CREATE VIEW "__qti_queries"."unread_type_href" ("package", "path", "start", "target") AS
SELECT "__STORED_HZQV74S3BZ"."package", "__STORED_HZQV74S3BZ"."path", "__STORED_HZQV74S3BZ"."start", "__STORED_HZQV74S3BZ"."target"
FROM "qti_queries"."__stored_hzqv74s3bz" AS "__STORED_HZQV74S3BZ";

CREATE VIEW "__qti_queries"."untargeted_item_ref" ("package", "path", "start", "target") AS
SELECT "__STORED_KXKDI2XGRX"."package", "__STORED_KXKDI2XGRX"."path", "__STORED_KXKDI2XGRX"."start", "__STORED_KXKDI2XGRX"."target"
FROM "qti_queries"."__stored_kxkdi2xgrx" AS "__STORED_KXKDI2XGRX";

CREATE VIEW "__qti_queries"."untyped_unweighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_JJ5H7Q6XUC"."assembly", "__STORED_JJ5H7Q6XUC"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_JJ5H7Q6XUC"."base_type" + 1]::"pg_catalog"."text", "__STORED_JJ5H7Q6XUC"."instance", "__STORED_JJ5H7Q6XUC"."package", "__STORED_JJ5H7Q6XUC"."path", "__STORED_JJ5H7Q6XUC"."start"
FROM "qti_queries"."__stored_jj5h7q6xuc" AS "__STORED_JJ5H7Q6XUC";

CREATE VIEW "__qti_queries"."untyped_weighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_VG4Y3ZJL33"."assembly", "__STORED_VG4Y3ZJL33"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_VG4Y3ZJL33"."base_type" + 1]::"pg_catalog"."text", "__STORED_VG4Y3ZJL33"."instance", "__STORED_VG4Y3ZJL33"."package", "__STORED_VG4Y3ZJL33"."path", "__STORED_VG4Y3ZJL33"."start"
FROM "qti_queries"."__stored_vg4y3zjl33" AS "__STORED_VG4Y3ZJL33";

CREATE VIEW "__qti_queries"."unweighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_LQDAYD63KP"."assembly", "__STORED_LQDAYD63KP"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_LQDAYD63KP"."base_type" + 1]::"pg_catalog"."text", "__STORED_LQDAYD63KP"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_LQDAYD63KP"."cardinality" + 1]::"pg_catalog"."text", "__STORED_LQDAYD63KP"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_LQDAYD63KP"."element_base" + 1]::"pg_catalog"."text", "__STORED_LQDAYD63KP"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_LQDAYD63KP"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_LQDAYD63KP"."instance", "__STORED_LQDAYD63KP"."package", "__STORED_LQDAYD63KP"."path", "__STORED_LQDAYD63KP"."start"
FROM "qti_queries"."__stored_lqdayd63kp" AS "__STORED_LQDAYD63KP";

CREATE VIEW "__qti_queries"."usage_value_base_type" ("base_type", "base_type_name", "package", "path", "start", "text") AS
SELECT "__STORED_SJL6G3OWQG"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_SJL6G3OWQG"."base_type" + 1]::"pg_catalog"."text", "__STORED_SJL6G3OWQG"."package", "__STORED_SJL6G3OWQG"."path", "__STORED_SJL6G3OWQG"."start", "__STORED_SJL6G3OWQG"."text"
FROM "qti_queries"."__stored_sjl6g3owqg" AS "__STORED_SJL6G3OWQG";

CREATE VIEW "__qti_queries"."variable_mapping" ("package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_YKHHJ7CDJ2"."package", "__STORED_YKHHJ7CDJ2"."path", "__STORED_YKHHJ7CDJ2"."ref", "__STORED_YKHHJ7CDJ2"."source", "__STORED_YKHHJ7CDJ2"."start", "__STORED_YKHHJ7CDJ2"."target"
FROM "qti_queries"."__stored_ykhhj7cdj2" AS "__STORED_YKHHJ7CDJ2";

CREATE VIEW "__qti_queries"."weight_value" ("identifier", "package", "path", "ref", "start", "value") AS
SELECT "__STORED_BJFCV4446W"."identifier", "__STORED_BJFCV4446W"."package", "__STORED_BJFCV4446W"."path", "__STORED_BJFCV4446W"."ref", "__STORED_BJFCV4446W"."start", "__STORED_BJFCV4446W"."value"
FROM "qti_queries"."__stored_bjfcv4446w" AS "__STORED_BJFCV4446W";

CREATE VIEW "__qti_queries"."weighted_base_type" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IOVHCZWW37"."package", "__STORED_IOVHCZWW37"."path", "__STORED_IOVHCZWW37"."start", "__STORED_IOVHCZWW37"."value", "__STORED_IOVHCZWW37"."value_digest"
FROM "qti_queries"."__stored_iovhczww37" AS "__STORED_IOVHCZWW37";

CREATE VIEW "__qti_queries"."weighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_JU6ZIPSNPO"."assembly", "__STORED_JU6ZIPSNPO"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_JU6ZIPSNPO"."base_type" + 1]::"pg_catalog"."text", "__STORED_JU6ZIPSNPO"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_JU6ZIPSNPO"."cardinality" + 1]::"pg_catalog"."text", "__STORED_JU6ZIPSNPO"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_JU6ZIPSNPO"."element_base" + 1]::"pg_catalog"."text", "__STORED_JU6ZIPSNPO"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_JU6ZIPSNPO"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_JU6ZIPSNPO"."instance", "__STORED_JU6ZIPSNPO"."package", "__STORED_JU6ZIPSNPO"."path", "__STORED_JU6ZIPSNPO"."start"
FROM "qti_queries"."__stored_ju6zipsnpo" AS "__STORED_JU6ZIPSNPO";

CREATE VIEW "__qti_queries"."weighted_variable" ("package", "path", "start") AS
SELECT "__STORED_OQ4ITK2NQV"."package", "__STORED_OQ4ITK2NQV"."path", "__STORED_OQ4ITK2NQV"."start"
FROM "qti_queries"."__stored_oq4itk2nqv" AS "__STORED_OQ4ITK2NQV";

CREATE VIEW "__qti_views"."catalog_id" ("id", "id_digest", "package", "path", "start") AS
SELECT "__STORED_6EFGHND5SH"."id", "__STORED_6EFGHND5SH"."id_digest", "__STORED_6EFGHND5SH"."package", "__STORED_6EFGHND5SH"."path", "__STORED_6EFGHND5SH"."start"
FROM "qti_views"."__stored_6efghnd5sh" AS "__STORED_6EFGHND5SH";

CREATE VIEW "__qti_views"."cell_table" ("package", "path", "start", "table") AS
SELECT "__STORED_MY45L7QF64"."package", "__STORED_MY45L7QF64"."path", "__STORED_MY45L7QF64"."start", "__STORED_MY45L7QF64"."table"
FROM "qti_views"."__stored_my45l7qf64" AS "__STORED_MY45L7QF64";

CREATE VIEW "__qti_views"."declaration_base_type" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_MQRU3ASDCX"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_MQRU3ASDCX"."code" + 1]::"pg_catalog"."text", "__STORED_MQRU3ASDCX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MQRU3ASDCX"."kind" + 1]::"pg_catalog"."text", "__STORED_MQRU3ASDCX"."package", "__STORED_MQRU3ASDCX"."path", "__STORED_MQRU3ASDCX"."start", "__STORED_MQRU3ASDCX"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_MQRU3ASDCX"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_mqru3asdcx" AS "__STORED_MQRU3ASDCX";

CREATE VIEW "__qti_views"."declaration_cardinality" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_W5XB5XQDXE"."code", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_W5XB5XQDXE"."code" + 1]::"pg_catalog"."text", "__STORED_W5XB5XQDXE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_W5XB5XQDXE"."kind" + 1]::"pg_catalog"."text", "__STORED_W5XB5XQDXE"."package", "__STORED_W5XB5XQDXE"."path", "__STORED_W5XB5XQDXE"."start"
FROM "qti_views"."__stored_w5xb5xqdxe" AS "__STORED_W5XB5XQDXE";

CREATE VIEW "__qti_views"."declaration_name" ("cardinality", "cardinality_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_KRQ47RVU3X"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_KRQ47RVU3X"."cardinality" + 1]::"pg_catalog"."text", "__STORED_KRQ47RVU3X"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_KRQ47RVU3X"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_KRQ47RVU3X"."identifier", "__STORED_KRQ47RVU3X"."package", "__STORED_KRQ47RVU3X"."path", "__STORED_KRQ47RVU3X"."start"
FROM "qti_views"."__stored_krq47rvu3x" AS "__STORED_KRQ47RVU3X";

CREATE VIEW "__qti_views"."header_token" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_VXKAEUYY7A"."at", "__STORED_VXKAEUYY7A"."package", "__STORED_VXKAEUYY7A"."path", "__STORED_VXKAEUYY7A"."start", "__STORED_VXKAEUYY7A"."token", "__STORED_VXKAEUYY7A"."token_digest"
FROM "qti_views"."__stored_vxkaeuyy7a" AS "__STORED_VXKAEUYY7A";

CREATE VIEW "__qti_views"."id_value" ("admitted", "id_digest", "owner", "package", "path", "start") AS
SELECT "__STORED_QV3K7IOLTE"."admitted", "__STORED_QV3K7IOLTE"."id_digest", "__STORED_QV3K7IOLTE"."owner", "__STORED_QV3K7IOLTE"."package", "__STORED_QV3K7IOLTE"."path", "__STORED_QV3K7IOLTE"."start"
FROM "qti_views"."__stored_qv3k7iolte" AS "__STORED_QV3K7IOLTE";

CREATE VIEW "__qti_views"."idref" ("at", "name", "name_name", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_5SC63CYDZU"."at", "__STORED_5SC63CYDZU"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5SC63CYDZU"."name" + 1]::"pg_catalog"."text", "__STORED_5SC63CYDZU"."package", "__STORED_5SC63CYDZU"."path", "__STORED_5SC63CYDZU"."start", "__STORED_5SC63CYDZU"."token", "__STORED_5SC63CYDZU"."token_digest"
FROM "qti_views"."__stored_5sc63cydzu" AS "__STORED_5SC63CYDZU";

CREATE VIEW "__qti_views"."lang_value" ("package", "path", "scope", "start", "value") AS
SELECT "__STORED_6HN3GJPDYE"."package", "__STORED_6HN3GJPDYE"."path", "__STORED_6HN3GJPDYE"."scope", "__STORED_6HN3GJPDYE"."start", "__STORED_6HN3GJPDYE"."value"
FROM "qti_views"."__stored_6hn3gjpdye" AS "__STORED_6HN3GJPDYE";

CREATE VIEW "__qti_views"."located_template" ("package", "path", "template") AS
SELECT "__STORED_QODUW4EEBP"."package", "__STORED_QODUW4EEBP"."path", "__STORED_QODUW4EEBP"."template"
FROM "qti_views"."__stored_qoduw4eebp" AS "__STORED_QODUW4EEBP";

CREATE VIEW "__qti_views"."lookup_value" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_W5XTRD3TVH"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_W5XTRD3TVH"."name" + 1]::"pg_catalog"."text", "__STORED_W5XTRD3TVH"."package", "__STORED_W5XTRD3TVH"."path", "__STORED_W5XTRD3TVH"."start", "__STORED_W5XTRD3TVH"."value"
FROM "qti_views"."__stored_w5xtrd3tvh" AS "__STORED_W5XTRD3TVH";

CREATE VIEW "__qti_views"."map_key" ("key", "package", "path", "start") AS
SELECT "__STORED_U2NANE3CQV"."key", "__STORED_U2NANE3CQV"."package", "__STORED_U2NANE3CQV"."path", "__STORED_U2NANE3CQV"."start"
FROM "qti_views"."__stored_u2nane3cqv" AS "__STORED_U2NANE3CQV";

CREATE VIEW "__qti_views"."mastery_value" ("package", "path", "start", "value") AS
SELECT "__STORED_EYBVQXM7AA"."package", "__STORED_EYBVQXM7AA"."path", "__STORED_EYBVQXM7AA"."start", "__STORED_EYBVQXM7AA"."value"
FROM "qti_views"."__stored_eybvqxm7aa" AS "__STORED_EYBVQXM7AA";

CREATE VIEW "__qti_views"."normal_maximum" ("package", "path", "start", "value") AS
SELECT "__STORED_YDVIZ3TLYG"."package", "__STORED_YDVIZ3TLYG"."path", "__STORED_YDVIZ3TLYG"."start", "__STORED_YDVIZ3TLYG"."value"
FROM "qti_views"."__stored_ydviz3tlyg" AS "__STORED_YDVIZ3TLYG";

CREATE VIEW "__qti_views"."normal_minimum" ("package", "path", "start", "value") AS
SELECT "__STORED_BKUKRTZPJ6"."package", "__STORED_BKUKRTZPJ6"."path", "__STORED_BKUKRTZPJ6"."start", "__STORED_BKUKRTZPJ6"."value"
FROM "qti_views"."__stored_bkukrtzpj6" AS "__STORED_BKUKRTZPJ6";

CREATE VIEW "__qti_views"."placed_variable_ref_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "resolution", "resolution_name", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_BXKJUILZCT"."assembly", "__STORED_BXKJUILZCT"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_BXKJUILZCT"."attribute" + 1]::"pg_catalog"."text", "__STORED_BXKJUILZCT"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_BXKJUILZCT"."base_type" + 1]::"pg_catalog"."text", "__STORED_BXKJUILZCT"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_BXKJUILZCT"."cardinality" + 1]::"pg_catalog"."text", "__STORED_BXKJUILZCT"."identifier", "__STORED_BXKJUILZCT"."instance", "__STORED_BXKJUILZCT"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BXKJUILZCT"."kind" + 1]::"pg_catalog"."text", "__STORED_BXKJUILZCT"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_BXKJUILZCT"."language" + 1]::"pg_catalog"."text", "__STORED_BXKJUILZCT"."package", "__STORED_BXKJUILZCT"."path", "__STORED_BXKJUILZCT"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_BXKJUILZCT"."resolution" + 1]::"pg_catalog"."text", "__STORED_BXKJUILZCT"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BXKJUILZCT"."root_kind" + 1]::"pg_catalog"."text", "__STORED_BXKJUILZCT"."start"
FROM "qti_views"."__stored_bxkjuilzct" AS "__STORED_BXKJUILZCT";

CREATE VIEW "__qti_views"."record_node" ("kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start", "string_value") AS
SELECT "__STORED_RUKOW3VYY5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_RUKOW3VYY5"."kind" + 1]::"pg_catalog"."text", "__STORED_RUKOW3VYY5"."package", "__STORED_RUKOW3VYY5"."parent", "__STORED_RUKOW3VYY5"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_RUKOW3VYY5"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_RUKOW3VYY5"."path", "__STORED_RUKOW3VYY5"."start", "__STORED_RUKOW3VYY5"."string_value"
FROM "qti_views"."__stored_rukow3vyy5" AS "__STORED_RUKOW3VYY5";

CREATE VIEW "__qti_views"."ssml_value" ("fragment", "kind", "kind_name", "package", "path", "start", "value_digest") AS
SELECT "__STORED_6ESCRM7UF2"."fragment", "__STORED_6ESCRM7UF2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6ESCRM7UF2"."kind" + 1]::"pg_catalog"."text", "__STORED_6ESCRM7UF2"."package", "__STORED_6ESCRM7UF2"."path", "__STORED_6ESCRM7UF2"."start", "__STORED_6ESCRM7UF2"."value_digest"
FROM "qti_views"."__stored_6escrm7uf2" AS "__STORED_6ESCRM7UF2";

CREATE VIEW "__qti_views"."text_idref" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_WNTWUACM6J"."at", "__STORED_WNTWUACM6J"."package", "__STORED_WNTWUACM6J"."path", "__STORED_WNTWUACM6J"."start", "__STORED_WNTWUACM6J"."token", "__STORED_WNTWUACM6J"."token_digest"
FROM "qti_views"."__stored_wntwuacm6j" AS "__STORED_WNTWUACM6J";

CREATE VIEW "__qti_views"."typed_declaration_name" ("base_type", "base_type_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_2TS4VBTAD2"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_2TS4VBTAD2"."base_type" + 1]::"pg_catalog"."text", "__STORED_2TS4VBTAD2"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_2TS4VBTAD2"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_2TS4VBTAD2"."identifier", "__STORED_2TS4VBTAD2"."package", "__STORED_2TS4VBTAD2"."path", "__STORED_2TS4VBTAD2"."start", "__STORED_2TS4VBTAD2"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_2TS4VBTAD2"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_2ts4vbtad2" AS "__STORED_2TS4VBTAD2";

CREATE VIEW "__qti_views"."variable_ref_node" ("after", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "language", "language_name", "lexical", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_6KJF7SSGMS"."after", "__STORED_6KJF7SSGMS"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_6KJF7SSGMS"."attribute" + 1]::"pg_catalog"."text", "__STORED_6KJF7SSGMS"."before", "__STORED_6KJF7SSGMS"."identifier", "__STORED_6KJF7SSGMS"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6KJF7SSGMS"."kind" + 1]::"pg_catalog"."text", "__STORED_6KJF7SSGMS"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_6KJF7SSGMS"."language" + 1]::"pg_catalog"."text", "__STORED_6KJF7SSGMS"."lexical", "__STORED_6KJF7SSGMS"."package", "__STORED_6KJF7SSGMS"."path", "__STORED_6KJF7SSGMS"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6KJF7SSGMS"."root_kind" + 1]::"pg_catalog"."text", "__STORED_6KJF7SSGMS"."start"
FROM "qti_views"."__stored_6kjf7ssgms" AS "__STORED_6KJF7SSGMS";

CREATE VIEW "__qti_views"."__stored_trm7xicfue" ("assembly", "instance", "package", "path") AS
SELECT "__STORED_SSDICERZGW"."assembly", "__STORED_SSDICERZGW"."instance", "__STORED_SSDICERZGW"."package", "__STORED_SSDICERZGW"."path"
FROM "qti_views"."__stored_ssdicerzgw" AS "__STORED_SSDICERZGW";

CREATE VIEW "__qti_views"."__stored_3ubczetthf" ("assembly", "declaration_kind", "declaration_kind_name", "instance", "package", "scope_name", "start", "variable") AS
SELECT "__STORED_OTS34Y5ZIX"."assembly", "__STORED_OTS34Y5ZIX"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_OTS34Y5ZIX"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_OTS34Y5ZIX"."instance", "__STORED_OTS34Y5ZIX"."package", "__STORED_OTS34Y5ZIX"."scope_name", "__STORED_OTS34Y5ZIX"."start", "__STORED_OTS34Y5ZIX"."variable"
FROM "qti_views"."__stored_ots34y5zix" AS "__STORED_OTS34Y5ZIX";

CREATE VIEW "__qti_views"."__stored_3id6wj2zms" ("document", "package", "path", "record", "root", "string") AS
SELECT "__STORED_Z2ZW6KLB52"."document", "__STORED_Z2ZW6KLB52"."package", "__STORED_Z2ZW6KLB52"."path", "__STORED_Z2ZW6KLB52"."record", "__STORED_Z2ZW6KLB52"."root", "__STORED_Z2ZW6KLB52"."string"
FROM "qti_views"."__stored_z2zw6klb52" AS "__STORED_Z2ZW6KLB52";

CREATE VIEW "__qti_views"."__stored_7d2ux6wzpi" ("document", "entry", "package", "path", "record", "text") AS
SELECT "__STORED_XS55NQ6PR3"."document", "__STORED_XS55NQ6PR3"."entry", "__STORED_XS55NQ6PR3"."package", "__STORED_XS55NQ6PR3"."path", "__STORED_XS55NQ6PR3"."record", "__STORED_XS55NQ6PR3"."text"
FROM "qti_views"."__stored_xs55nq6pr3" AS "__STORED_XS55NQ6PR3";

CREATE VIEW "__qti_views"."__stored_zldbl7efby" ("document", "general", "package", "path", "record") AS
SELECT "__STORED_7ZMWDWNLTD"."document", "__STORED_7ZMWDWNLTD"."general", "__STORED_7ZMWDWNLTD"."package", "__STORED_7ZMWDWNLTD"."path", "__STORED_7ZMWDWNLTD"."record"
FROM "qti_views"."__stored_7zmwdwnltd" AS "__STORED_7ZMWDWNLTD";

CREATE VIEW "__qti_views"."__stored_k6356jbtr5" ("package", "path", "start", "token_digest") AS
SELECT "__STORED_WXPSL5YT2R"."package", "__STORED_WXPSL5YT2R"."path", "__STORED_WXPSL5YT2R"."start", "__STORED_WXPSL5YT2R"."token_digest"
FROM "qti_views"."__stored_wxpsl5yt2r" AS "__STORED_WXPSL5YT2R";

CREATE VIEW "__qti_views"."__stored_qmtgju6kbc" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_L52R5IFT7R"."assembly", "__STORED_L52R5IFT7R"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_L52R5IFT7R"."attribute" + 1]::"pg_catalog"."text", "__STORED_L52R5IFT7R"."package", "__STORED_L52R5IFT7R"."path", "__STORED_L52R5IFT7R"."start"
FROM "qti_views"."__stored_l52r5ift7r" AS "__STORED_L52R5IFT7R";

CREATE VIEW "__qti_views"."__stored_jwqwiegiee" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "decl_path", "decl_start", "instance", "package", "start") AS
SELECT "__STORED_Z66H5LBGAL"."assembly", "__STORED_Z66H5LBGAL"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Z66H5LBGAL"."attribute" + 1]::"pg_catalog"."text", "__STORED_Z66H5LBGAL"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_Z66H5LBGAL"."base_type" + 1]::"pg_catalog"."text", "__STORED_Z66H5LBGAL"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_Z66H5LBGAL"."cardinality" + 1]::"pg_catalog"."text", "__STORED_Z66H5LBGAL"."decl_path", "__STORED_Z66H5LBGAL"."decl_start", "__STORED_Z66H5LBGAL"."instance", "__STORED_Z66H5LBGAL"."package", "__STORED_Z66H5LBGAL"."start"
FROM "qti_views"."__stored_z66h5lbgal" AS "__STORED_Z66H5LBGAL";

CREATE VIEW "__qti_views"."__stored_pgpdx6hna4" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_G5BKWBRVTV"."assembly", "__STORED_G5BKWBRVTV"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_G5BKWBRVTV"."attribute" + 1]::"pg_catalog"."text", "__STORED_G5BKWBRVTV"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_G5BKWBRVTV"."base_type" + 1]::"pg_catalog"."text", "__STORED_G5BKWBRVTV"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_G5BKWBRVTV"."cardinality" + 1]::"pg_catalog"."text", "__STORED_G5BKWBRVTV"."instance", "__STORED_G5BKWBRVTV"."package", "__STORED_G5BKWBRVTV"."path", "__STORED_G5BKWBRVTV"."scope", "__STORED_G5BKWBRVTV"."scope_instance", "__STORED_G5BKWBRVTV"."scope_path", "__STORED_G5BKWBRVTV"."start", "__STORED_G5BKWBRVTV"."variable"
FROM "qti_views"."__stored_g5bkwbrvtv" AS "__STORED_G5BKWBRVTV";

CREATE VIEW "__qti_views"."__stored_kfjfifqqyt" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_UKGI2SIV43"."assembly", "__STORED_UKGI2SIV43"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_UKGI2SIV43"."attribute" + 1]::"pg_catalog"."text", "__STORED_UKGI2SIV43"."package", "__STORED_UKGI2SIV43"."path", "__STORED_UKGI2SIV43"."start"
FROM "qti_views"."__stored_ukgi2siv43" AS "__STORED_UKGI2SIV43";

CREATE VIEW "__qti_views"."__stored_zexbmh3nfr" ("choices", "package", "path", "start") AS
SELECT "__STORED_OG5GZNEFOE"."choices", "__STORED_OG5GZNEFOE"."package", "__STORED_OG5GZNEFOE"."path", "__STORED_OG5GZNEFOE"."start"
FROM "qti_views"."__stored_og5gznefoe" AS "__STORED_OG5GZNEFOE";

CREATE VIEW "__qti_views"."__stored_dpfvcqxz5f" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "start", "variable") AS
SELECT "__STORED_RRT5EQ3QBE"."assembly", "__STORED_RRT5EQ3QBE"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RRT5EQ3QBE"."attribute" + 1]::"pg_catalog"."text", "__STORED_RRT5EQ3QBE"."package", "__STORED_RRT5EQ3QBE"."path", "__STORED_RRT5EQ3QBE"."scope", "__STORED_RRT5EQ3QBE"."scope_instance", "__STORED_RRT5EQ3QBE"."start", "__STORED_RRT5EQ3QBE"."variable"
FROM "qti_views"."__stored_rrt5eq3qbe" AS "__STORED_RRT5EQ3QBE";

CREATE VIEW "__qti_views"."__stored_udqley4hq2" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_7JQZNW3XGA"."assembly", "__STORED_7JQZNW3XGA"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7JQZNW3XGA"."attribute" + 1]::"pg_catalog"."text", "__STORED_7JQZNW3XGA"."package", "__STORED_7JQZNW3XGA"."path", "__STORED_7JQZNW3XGA"."scope", "__STORED_7JQZNW3XGA"."scope_instance", "__STORED_7JQZNW3XGA"."scope_path", "__STORED_7JQZNW3XGA"."start", "__STORED_7JQZNW3XGA"."variable"
FROM "qti_views"."__stored_7jqznw3xga" AS "__STORED_7JQZNW3XGA";

CREATE VIEW "__qti_views"."__stored_jeicmmkbbj" ("document", "package", "path", "record") AS
SELECT "__STORED_EOANW3OA47"."document", "__STORED_EOANW3OA47"."package", "__STORED_EOANW3OA47"."path", "__STORED_EOANW3OA47"."record"
FROM "qti_views"."__stored_eoanw3oa47" AS "__STORED_EOANW3OA47";

GRANT :"qti_queries__author" TO :"qti_queries__author_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"qti_queries__uploader" TO :"qti_queries__uploader_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "__qti_queries", "__qti", "__qti_views" TO :"qti_queries__author";

GRANT SELECT ON TABLE "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_cw5u75cuye", "__qti"."__stored_m2ryy3edpe", "__qti"."__stored_rzefolgmef", "__qti"."__stored_faepv7f5kz", "__qti"."__stored_dlj43aflrb", "__qti"."__stored_6qp25asqjt", "__qti"."__stored_ifcpx4q7wt", "__qti"."__stored_tngwdmzglv", "__qti"."__stored_coy6nbemud", "__qti"."__stored_ihss7bgzec", "__qti"."__stored_fzh7pw3kkj", "__qti"."__stored_rpw4khzgwt", "__qti"."__stored_3jk7c5wgmv", "__qti"."__stored_34f2jmb6c7", "__qti"."__stored_wenj2dzjdd", "__qti"."__stored_rfc73enjcn", "__qti"."__stored_cumo36kqb7", "__qti"."__stored_23lckjfjse", "__qti"."__stored_64ovsnt5of", "__qti"."__stored_sxx5ctpsca", "__qti"."__stored_paf5eo2asx", "__qti"."__stored_zq3tbl6t2u", "__qti"."__stored_42xcgi2iwd", "__qti"."__stored_ptq5rzzngm", "__qti"."__stored_lcdba3unnd", "__qti"."__stored_jcmbhv3wt2", "__qti"."__stored_dk5424qqw4", "__qti"."__stored_ogan34ttfr", "__qti"."__stored_s4gaetluew", "__qti"."__stored_6smrfs6n24", "__qti"."__stored_gdsabzw737", "__qti"."__stored_4wm7mqkpng", "__qti"."__stored_zipbvm7n7f", "__qti"."__stored_kualesyebu", "__qti"."__stored_n3kz7u3a5m", "__qti"."__stored_bncr577i6z", "__qti"."__stored_2tesjmjmvg", "__qti"."__stored_w4u4cxxgor", "__qti"."__stored_atpf2gex3i", "__qti"."__stored_7o4fixxhh6", "__qti"."__stored_v6lqa76zae", "__qti"."__stored_uigwduqbve", "__qti"."__stored_4buxswzrlp", "__qti"."__stored_bvdqsb5mit", "__qti"."__stored_elzu6gv53d", "__qti"."__stored_bpixyiksjj", "__qti"."__stored_v2ikth3ezw", "__qti"."__stored_6di6emed2e", "__qti"."__stored_fd3vjts6or", "__qti"."__stored_mqxygxplix", "__qti"."__stored_n2vfa2763g", "__qti"."__stored_cmpq2qfkpv", "__qti"."__stored_rlyfoht7s6", "__qti"."__stored_2opf4s66x6", "__qti"."__stored_7nkho4rrkj", "__qti"."__stored_beowt6v7ns", "__qti"."__stored_f5sg4fwdto", "__qti"."__stored_evpsj7lpf6", "__qti"."__stored_cyjtapkjbv", "__qti"."__stored_sdebj2cgm5", "__qti"."__stored_tf4sl5tvn3", "__qti"."__stored_bjucqxgbsv", "__qti"."__stored_ihfbckcu3z", "__qti"."__stored_lsmp7kvv2w", "__qti"."__stored_u2wt2ujp2r", "__qti"."__stored_jkyctc3kqz", "__qti"."__stored_mkil5dlaqe", "__qti"."__stored_mchxdlos5x", "__qti"."__stored_uef55n3abl", "__qti"."__stored_izazkxmt7e", "__qti"."__stored_kg7lwcv3ps", "__qti"."__stored_5o3p5m47wh", "__qti"."__stored_isbpgt2ie4", "__qti"."__stored_qb5jc4l7y6", "__qti"."__stored_fn3tokcc2x", "__qti"."__stored_oeezu727jg", "__qti"."__stored_5p7ov7asus", "__qti"."__stored_v62p6uoh3l", "__qti"."__stored_ksqroot3la", "__qti"."__stored_6umaon23no", "__qti"."__stored_nkcieym2ed", "__qti"."__stored_tu4azk6wta", "__qti"."__stored_ymm2urqic5", "__qti"."__stored_aggiua6vng", "__qti"."__stored_cepwn233ye", "__qti"."__stored_jn333ba553", "__qti"."__stored_4fkkcgkn6c", "__qti"."__stored_2kgclkkhcq", "__qti"."__stored_alppfszxwp", "__qti"."__stored_nfwclwoewh", "__qti"."__stored_rabp4ykmtc", "__qti"."__stored_otglqdwlxf", "__qti"."__stored_v4ij5xp7ot", "__qti"."__stored_bjlmlkd5rl", "__qti"."__stored_sszgzha45h", "__qti"."__stored_h5f65svjjq", "__qti"."__stored_kksnaeudyv", "__qti"."__stored_4khyag5e25", "__qti"."__stored_4q6p3jn2ql", "__qti"."__stored_jhc2sqqoyc", "__qti"."__stored_p5xy5tnnbj", "__qti"."__stored_tdoi5mhse4", "__qti"."__stored_xon5czdoqe", "__qti"."__stored_zwynfo4h4a", "__qti"."__stored_kr5oi2qayn", "__qti"."__stored_326qfwq5um", "__qti"."__stored_rord3evlio", "__qti"."__stored_2krmhqk2ys", "__qti"."__stored_jyrdfmc2zg", "__qti"."__stored_t73cjksvcp", "__qti"."__stored_4i7ai6dvuf", "__qti"."__stored_7uqcr6zwex", "__qti"."__stored_buolziujmr", "__qti"."__stored_pyqtx7k4xa", "__qti"."__stored_n3coqdsam3", "__qti_views"."__stored_jeicmmkbbj", "__qti_views"."__stored_zldbl7efby", "__qti"."__stored_s3t2nizl5p", "__qti"."__stored_5ct5l2ixbx", "__qti_views"."__stored_trm7xicfue", "__qti"."__stored_e7ihkhuydf", "__qti"."__stored_oqam56pcao", "__qti"."__stored_22p3inmefj", "__qti"."__stored_gcbtu5jdph", "__qti"."__stored_mjxzv5tqqj", "__qti"."__stored_vc2vx6cmoa", "__qti"."__stored_fqx5wbj5mx", "__qti_views"."__stored_3ubczetthf", "__qti_views"."__stored_dpfvcqxz5f", "__qti_views"."__stored_udqley4hq2", "__qti_views"."__stored_pgpdx6hna4", "__qti"."__stored_kkh2lgnsmw", "__qti_views"."__stored_zexbmh3nfr", "__qti_views"."__stored_7d2ux6wzpi", "__qti"."__stored_r4ixicgcal", "__qti"."__stored_35uy57l777", "__qti_views"."__stored_3id6wj2zms", "__qti_views"."__stored_k6356jbtr5", "__qti_views"."__stored_jwqwiegiee", "__qti"."__stored_rt2gemmifx", "__qti_views"."__stored_qmtgju6kbc", "__qti_views"."__stored_kfjfifqqyt" TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__constant_6tq4po7nw6"(), "qti"."__constant_fspma7kjor"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_m2b6swbjpg"(), "qti"."__constant_gycrnsqroh"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_eeztpy4fi6"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_24gsp457be"(), "qti"."__constant_aboxsrcljh"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_pt2nlf5tfe"(), "qti"."__constant_ehpdwuazfp"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_ilsmlrv4rn"(), "qti"."__constant_hzp3al4znn"(), "qti"."__constant_n2z2a4uyw6"(), "qti"."__constant_lt5gyzu2ie"(), "qti"."__constant_trw5ag6vbl"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_p2lqhiaziu"(), "qti"."__constant_dfraxxfmoi"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_25xukdesgx"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_2szq2yinck"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_z2vjvne3io"(), "qti"."__constant_oveviyqvht"(), "qti"."__constant_6rnqslcfso"(), "qti"."__constant_ttedx5vn3k"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_6a44geeoht"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_6q2e63bhto"(), "qti"."__constant_g6oyyfttzw"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_rad4uhbzva"(), "qti"."__constant_qtigp7lvzc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_pcgb5latkm"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_5yil5sxoku"(), "qti"."__constant_csx3c5jera"(), "qti"."__constant_buwj6qbmap"(), "qti"."__constant_3irab4cub2"(), "qti"."__constant_ao5mbj3ukh"(), "qti"."__constant_qnicfbtyhh"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_ywprwhsg63"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_b25lkslkol"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_oqtke4h5mu"(), "qti"."__constant_zb54faapbs"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_m4hpl7rh2v"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_rxqruxgxt6"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_liilxhuqrj"(), "qti"."__constant_yg6vkuovwv"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_d4d4ej7oxh"(), "qti"."__constant_ibjzqrmu43"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_snx337u476"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kclguiw7tp"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_sywdwb244e"(), "qti"."__constant_bqoq27hf4b"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_2vjqk3ym75"(), "qti"."__constant_rnitcynfss"(), "qti"."__constant_jliv5ybd5f"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_uuv5myuxtg"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_2hc3nehvim"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_aafvty3wah"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_xji2gtxczx"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_jhgjcpnmip"(), "qti"."__constant_drya55lgvi"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_6ywqvozu2t"(), "qti"."__constant_clkl2ozih5"(), "qti"."__constant_62agn6ra2l"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_hceanuyjz4"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_t7xwxiyhvl"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_7vscd2gmr2"(), "qti"."__constant_4zzzodunil"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_woge3a7bbm"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_iogyvkhbbn"(), "qti"."__constant_erk4xz4v3d"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_b7gaby5cp5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_hnm2zjjqct"(), "qti"."__constant_24446ybvsz"(), "qti"."__constant_kfdglmgwkg"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_w6bzzekq7w"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_yzjewq3gl4"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_ck6xbijk2a"(), "qti"."__constant_f2peqlhxow"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_zei655nkpr"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_bhpjfcqwk7"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5pu6trqxqn"(), "qti"."__constant_cid7wutz6r"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_mnpfiqk3ku"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_74s5vidd2f"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_lix7a2qgpc"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_qdsptpwpdn"(), "qti"."__constant_k66yk4eyrd"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_zwpbyiat4v"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_idqixm5mfr"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_vmztpnm7jl"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_expkozj4sr"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_e4ftofy4tw"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_l6v6mdqq6b"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_o5afpvcpaj"(), "qti"."__constant_5zdvllkysr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_ougbyryzef"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_k7p3k2dldq"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_ro353pncb2"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_yuqao2rftg"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_zycshrf7wo"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_6bq3qwxfoa"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_fcliwprsfx"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_jjczpizw62"(), "qti"."__constant_mde7v5n76h"(), "qti"."__constant_ccfhqqrc2c"(), "qti"."__constant_a6kd6kpbhk"(), "qti"."__constant_luys6mkawb"(), "qti"."__constant_y24c2zah5r"(), "qti"."__constant_tjrh4tk22y"(), "qti"."__constant_r4jescan65"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_ihq7f766ro"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_nauygyylpv"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_q6mebkgasn"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_3ja5lqhbu3"(), "qti"."__constant_eltdht6njd"(), "qti"."__constant_r3cqjc4myq"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_a34dtpxh4m"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_7xudkczi5m"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_tmumagmtq2"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_sgpkb6hk7w"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_j3cmb4thc2"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_tzvpybzw74"(), "qti"."__cut_before_2g6hhdtaqy"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_buhl4bscpl"("pg_catalog"."text"), "qti"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_d7jfyla3na"(), "qti"."__href_scope_names_y4pbuo4f5q"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_ulbko553n7"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__admission_map_live_xrc2h3fveq"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_gktrkb66r6"(), "qti"."__href_scope_live_zgj2x26s76"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_b7rifmc6m4"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_fpcln73bij"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_standalone_live_ql62ubmw6y"() TO :"qti_queries__author";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"qti_queries__author_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_queries__author_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "__qti_queries", "__qti", "__qti_views" TO :"qti_queries__uploader";

GRANT SELECT ON TABLE "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_cw5u75cuye", "__qti"."__stored_m2ryy3edpe", "__qti"."__stored_rzefolgmef", "__qti"."__stored_faepv7f5kz", "__qti"."__stored_dlj43aflrb", "__qti"."__stored_6qp25asqjt", "__qti"."__stored_ifcpx4q7wt", "__qti"."__stored_tngwdmzglv", "__qti"."__stored_coy6nbemud", "__qti"."__stored_ihss7bgzec", "__qti"."__stored_fzh7pw3kkj", "__qti"."__stored_rpw4khzgwt", "__qti"."__stored_3jk7c5wgmv", "__qti"."__stored_34f2jmb6c7", "__qti"."__stored_wenj2dzjdd", "__qti"."__stored_rfc73enjcn", "__qti"."__stored_cumo36kqb7", "__qti"."__stored_23lckjfjse", "__qti"."__stored_64ovsnt5of", "__qti"."__stored_sxx5ctpsca", "__qti"."__stored_paf5eo2asx", "__qti"."__stored_zq3tbl6t2u", "__qti"."__stored_42xcgi2iwd", "__qti"."__stored_ptq5rzzngm", "__qti"."__stored_lcdba3unnd", "__qti"."__stored_jcmbhv3wt2", "__qti"."__stored_dk5424qqw4", "__qti"."__stored_ogan34ttfr", "__qti"."__stored_s4gaetluew", "__qti"."__stored_6smrfs6n24", "__qti"."__stored_gdsabzw737", "__qti"."__stored_4wm7mqkpng", "__qti"."__stored_zipbvm7n7f", "__qti"."__stored_kualesyebu", "__qti"."__stored_n3kz7u3a5m", "__qti"."__stored_bncr577i6z", "__qti"."__stored_2tesjmjmvg", "__qti"."__stored_w4u4cxxgor", "__qti"."__stored_atpf2gex3i", "__qti"."__stored_7o4fixxhh6", "__qti"."__stored_v6lqa76zae", "__qti"."__stored_uigwduqbve", "__qti"."__stored_4buxswzrlp", "__qti"."__stored_bvdqsb5mit", "__qti"."__stored_elzu6gv53d", "__qti"."__stored_bpixyiksjj", "__qti"."__stored_v2ikth3ezw", "__qti"."__stored_6di6emed2e", "__qti"."__stored_fd3vjts6or", "__qti"."__stored_mqxygxplix", "__qti"."__stored_n2vfa2763g", "__qti"."__stored_cmpq2qfkpv", "__qti"."__stored_rlyfoht7s6", "__qti"."__stored_2opf4s66x6", "__qti"."__stored_7nkho4rrkj", "__qti"."__stored_beowt6v7ns", "__qti"."__stored_f5sg4fwdto", "__qti"."__stored_evpsj7lpf6", "__qti"."__stored_cyjtapkjbv", "__qti"."__stored_sdebj2cgm5", "__qti"."__stored_tf4sl5tvn3", "__qti"."__stored_bjucqxgbsv", "__qti"."__stored_ihfbckcu3z", "__qti"."__stored_lsmp7kvv2w", "__qti"."__stored_u2wt2ujp2r", "__qti"."__stored_jkyctc3kqz", "__qti"."__stored_mkil5dlaqe", "__qti"."__stored_mchxdlos5x", "__qti"."__stored_uef55n3abl", "__qti"."__stored_izazkxmt7e", "__qti"."__stored_kg7lwcv3ps", "__qti"."__stored_5o3p5m47wh", "__qti"."__stored_isbpgt2ie4", "__qti"."__stored_qb5jc4l7y6", "__qti"."__stored_fn3tokcc2x", "__qti"."__stored_oeezu727jg", "__qti"."__stored_5p7ov7asus", "__qti"."__stored_v62p6uoh3l", "__qti"."__stored_ksqroot3la", "__qti"."__stored_6umaon23no", "__qti"."__stored_nkcieym2ed", "__qti"."__stored_tu4azk6wta", "__qti"."__stored_ymm2urqic5", "__qti"."__stored_aggiua6vng", "__qti"."__stored_cepwn233ye", "__qti"."__stored_jn333ba553", "__qti"."__stored_4fkkcgkn6c", "__qti"."__stored_2kgclkkhcq", "__qti"."__stored_alppfszxwp", "__qti"."__stored_nfwclwoewh", "__qti"."__stored_rabp4ykmtc", "__qti"."__stored_otglqdwlxf", "__qti"."__stored_v4ij5xp7ot", "__qti"."__stored_bjlmlkd5rl", "__qti"."__stored_sszgzha45h", "__qti"."__stored_h5f65svjjq", "__qti"."__stored_kksnaeudyv", "__qti"."__stored_4khyag5e25", "__qti"."__stored_4q6p3jn2ql", "__qti"."__stored_jhc2sqqoyc", "__qti"."__stored_p5xy5tnnbj", "__qti"."__stored_tdoi5mhse4", "__qti"."__stored_xon5czdoqe", "__qti"."__stored_zwynfo4h4a", "__qti"."__stored_kr5oi2qayn", "__qti"."__stored_326qfwq5um", "__qti"."__stored_rord3evlio", "__qti"."__stored_2krmhqk2ys", "__qti"."__stored_jyrdfmc2zg", "__qti"."__stored_t73cjksvcp", "__qti"."__stored_4i7ai6dvuf", "__qti"."__stored_7uqcr6zwex", "__qti"."__stored_buolziujmr", "__qti"."__stored_pyqtx7k4xa", "__qti"."__stored_n3coqdsam3", "__qti_views"."__stored_jeicmmkbbj", "__qti_views"."__stored_zldbl7efby", "__qti"."__stored_s3t2nizl5p", "__qti"."__stored_5ct5l2ixbx", "__qti_views"."__stored_trm7xicfue", "__qti"."__stored_e7ihkhuydf", "__qti"."__stored_oqam56pcao", "__qti"."__stored_22p3inmefj", "__qti"."__stored_gcbtu5jdph", "__qti"."__stored_mjxzv5tqqj", "__qti"."__stored_vc2vx6cmoa", "__qti"."__stored_fqx5wbj5mx", "__qti_views"."__stored_3ubczetthf", "__qti_views"."__stored_dpfvcqxz5f", "__qti_views"."__stored_udqley4hq2", "__qti_views"."__stored_pgpdx6hna4", "__qti"."__stored_kkh2lgnsmw", "__qti_views"."__stored_zexbmh3nfr", "__qti_views"."__stored_7d2ux6wzpi", "__qti"."__stored_r4ixicgcal", "__qti"."__stored_35uy57l777", "__qti_views"."__stored_3id6wj2zms", "__qti_views"."__stored_k6356jbtr5", "__qti_views"."__stored_jwqwiegiee", "__qti"."__stored_rt2gemmifx", "__qti_views"."__stored_qmtgju6kbc", "__qti_views"."__stored_kfjfifqqyt" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."assembled_document" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."attribute" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."attribute_entity" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."binding_name" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."candidate_path" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."choice" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."comment" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml_member" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml_property" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."doctype" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."document" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."document_id" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."element_type" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."encoding_decl" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."entry" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."file" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."file_outside" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."file_path" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_context_name" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_context_ref" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_feedback_name" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_feedback_ref" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_printed_name" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_printed_ref" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_scope" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_template_name" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_template_ref" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."hottext" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."inclusion" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."instance" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_attribute" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_document" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_href" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."literal" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."literal_typed" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."media" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."namespace" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."node" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."open_attribute" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."open_attribute_entity" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."open_element_name" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."open_element_type" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."package" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."pci_module_form" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."pi" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."placed_binding" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."placed_choice" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."placed_expression" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."placed_hottext" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."placed_id" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."placed_share_target" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."placed_variable_ref" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."reference" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."reference_path" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."referring_document" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."resource_document" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href_outside" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href_path" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."sd_decl" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."share_fragment" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."share_target" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."site_target" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."srcset" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."srcset_candidate" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."text_reference" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."text_reference_path" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."variable_ref" TO :"qti_queries__uploader";

GRANT SELECT, INSERT ON TABLE "qti"."xml_decl" TO :"qti_queries__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"qti_queries__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"qti_queries__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_queries__uploader";

GRANT EXECUTE ON FUNCTION "qti"."__constant_6tq4po7nw6"(), "qti"."__constant_fspma7kjor"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_m2b6swbjpg"(), "qti"."__constant_gycrnsqroh"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_eeztpy4fi6"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_24gsp457be"(), "qti"."__constant_aboxsrcljh"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_pt2nlf5tfe"(), "qti"."__constant_ehpdwuazfp"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_ilsmlrv4rn"(), "qti"."__constant_hzp3al4znn"(), "qti"."__constant_n2z2a4uyw6"(), "qti"."__constant_lt5gyzu2ie"(), "qti"."__constant_trw5ag6vbl"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_p2lqhiaziu"(), "qti"."__constant_dfraxxfmoi"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_25xukdesgx"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_2szq2yinck"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_z2vjvne3io"(), "qti"."__constant_oveviyqvht"(), "qti"."__constant_6rnqslcfso"(), "qti"."__constant_ttedx5vn3k"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_6a44geeoht"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_6q2e63bhto"(), "qti"."__constant_g6oyyfttzw"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_rad4uhbzva"(), "qti"."__constant_qtigp7lvzc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_pcgb5latkm"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_5yil5sxoku"(), "qti"."__constant_csx3c5jera"(), "qti"."__constant_buwj6qbmap"(), "qti"."__constant_3irab4cub2"(), "qti"."__constant_ao5mbj3ukh"(), "qti"."__constant_qnicfbtyhh"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_ywprwhsg63"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_b25lkslkol"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_oqtke4h5mu"(), "qti"."__constant_zb54faapbs"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_m4hpl7rh2v"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_rxqruxgxt6"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_liilxhuqrj"(), "qti"."__constant_yg6vkuovwv"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_d4d4ej7oxh"(), "qti"."__constant_ibjzqrmu43"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_snx337u476"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kclguiw7tp"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_sywdwb244e"(), "qti"."__constant_bqoq27hf4b"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_2vjqk3ym75"(), "qti"."__constant_rnitcynfss"(), "qti"."__constant_jliv5ybd5f"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_uuv5myuxtg"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_2hc3nehvim"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_aafvty3wah"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_xji2gtxczx"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_jhgjcpnmip"(), "qti"."__constant_drya55lgvi"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_6ywqvozu2t"(), "qti"."__constant_clkl2ozih5"(), "qti"."__constant_62agn6ra2l"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_hceanuyjz4"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_t7xwxiyhvl"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_7vscd2gmr2"(), "qti"."__constant_4zzzodunil"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_woge3a7bbm"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_iogyvkhbbn"(), "qti"."__constant_erk4xz4v3d"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_b7gaby5cp5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_hnm2zjjqct"(), "qti"."__constant_24446ybvsz"(), "qti"."__constant_kfdglmgwkg"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_w6bzzekq7w"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_yzjewq3gl4"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_ck6xbijk2a"(), "qti"."__constant_f2peqlhxow"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_zei655nkpr"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_bhpjfcqwk7"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5pu6trqxqn"(), "qti"."__constant_cid7wutz6r"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_mnpfiqk3ku"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_74s5vidd2f"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_lix7a2qgpc"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_qdsptpwpdn"(), "qti"."__constant_k66yk4eyrd"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_zwpbyiat4v"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_idqixm5mfr"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_vmztpnm7jl"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_expkozj4sr"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_e4ftofy4tw"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_l6v6mdqq6b"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_o5afpvcpaj"(), "qti"."__constant_5zdvllkysr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_ougbyryzef"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_k7p3k2dldq"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_ro353pncb2"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_yuqao2rftg"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_zycshrf7wo"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_6bq3qwxfoa"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_fcliwprsfx"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_jjczpizw62"(), "qti"."__constant_mde7v5n76h"(), "qti"."__constant_ccfhqqrc2c"(), "qti"."__constant_a6kd6kpbhk"(), "qti"."__constant_luys6mkawb"(), "qti"."__constant_y24c2zah5r"(), "qti"."__constant_tjrh4tk22y"(), "qti"."__constant_r4jescan65"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_ihq7f766ro"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_nauygyylpv"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_q6mebkgasn"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_3ja5lqhbu3"(), "qti"."__constant_eltdht6njd"(), "qti"."__constant_r3cqjc4myq"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_a34dtpxh4m"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_7xudkczi5m"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_tmumagmtq2"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_sgpkb6hk7w"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_j3cmb4thc2"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_tzvpybzw74"(), "qti"."__cut_before_2g6hhdtaqy"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_buhl4bscpl"("pg_catalog"."text"), "qti"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_d7jfyla3na"(), "qti"."__href_scope_names_y4pbuo4f5q"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_ulbko553n7"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__admission_map_live_xrc2h3fveq"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_gktrkb66r6"(), "qti"."__href_scope_live_zgj2x26s76"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_b7rifmc6m4"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_fpcln73bij"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_standalone_live_ql62ubmw6y"(), "qti"."__row_ezmllpcwmt"("qti"."resource_type", "qti"."node_kind"), "qti"."__row_hdsblfua72"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_6pmcebbwvg"("qti"."node_kind", "qti"."__text_dtweupoh47", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_mf5tbjlvzq"("qti"."__text_c6iptmtj2x"), "qti"."__row_bwtlabtuhh"("qti"."__text_c6iptmtj2x"), "qti"."__row_rofht3nanc"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_a35tnn67mt"("qti"."__text_tfkvgtjblt"), "qti"."__row_t2c2gw6g7v"("qti"."node_kind", "qti"."__domain_azhscbpabj"), "qti"."__row_ogvi7mubes"("qti"."governor", "qti"."attribute_name", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_s3afufiout"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_6gbykjsh6l"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_wrff3pybdp"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_2grzda5szi"("qti"."value_base"), "qti"."__row_dlooifa33s"("qti"."node_kind", "qti"."__text_xj3zno7u3h", "qti"."attribute_name"), "qti"."__row_mdmxg7naud"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_4d4ww2urg4"("qti"."governor", "qti"."attribute_name"), "qti"."__row_yxq4cj72s6"("qti"."node_kind", "qti"."node_kind", boolean, boolean), "qti"."__row_xardh6aely"("qti"."node_kind", "qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."position"), "qti"."__row_lftvrdgqi7"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_xe3vtyex4w"("qti"."node_kind", "qti"."node_kind"), "qti"."__row_nqwzyx4q23"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_ytyit4ozsw"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_wczkl5jgfh"("qti"."document_type", "qti"."__text_tn2inwix7f"), "qti"."__row_atcormr3u4"("qti"."node_kind", "qti"."node_kind", "qti"."attribute_name", "qti"."__text_r2monji6i2"), "qti"."__row_iwi3ie324u"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_fmlidgntrw"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_h6vjucvz3t"("qti"."__text_kgtzfmq7x6"), "qti"."__row_whdasjrjsa"("pg_catalog"."text", "qti"."href_scope"), "qti"."__row_o27pkbsa73"("qti"."node_kind", "qti"."node_kind", "qti"."governor", "qti"."__domain_azhscbpabj", "qti"."__text_tfkvgtjblt", "qti"."__text_tfkvgtjblt", "qti"."__text_c6iptmtj2x"), "qti"."__row_6yvdctmyry"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_qydqwpkdxc"("qti"."node_kind", "qti"."type_name"), "qti"."__row_j7etpo5pxz"("qti"."resource_type"), "qti"."__row_7b7kgqz54i"("qti"."__text_tfkvgtjblt"), "qti"."__row_zowi3yosa3"("pg_catalog"."text", "qti"."__text_c6iptmtj2x", "qti"."__text_c6iptmtj2x"), "qti"."__row_rlmxw6tihw"("qti"."__text_c6iptmtj2x"), "qti"."__row_hmzxgkfuyc"("qti"."__text_nhrekaddjj", "qti"."base_type"), "qti"."__row_mis3yqyzxq"("qti"."__text_tn2inwix7f"), "qti"."__row_vgkxmb3zal"("qti"."node_kind", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_c47fsjaxws"("qti"."__text_3dlgl63rv6", "qti"."__text_3dlgl63rv6", "qti"."__text_r2monji6i2"), "qti"."__row_ygx6tul4ne"("qti"."value_cardinality"), "qti"."__row_qqd72edapd"("qti"."__text_k5kwygzatl"), "qti"."__row_rurcc3peff"("qti"."position", "qti"."node_kind"), "qti"."__row_w6t5diqx4y"("qti"."governor", "qti"."node_kind", "qti"."type_name"), "qti"."__row_kf2itdjs3e"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_w2gdubljff"("qti"."__text_c6iptmtj2x"), "qti"."__row_2evapfc2yw"("qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."node_kind", "qti"."position"), "qti"."__row_xe6ro2trgp"("qti"."node_kind", "qti"."governor", "qti"."__text_c6iptmtj2x", "qti"."__text_gke7uypkov", "qti"."__text_gke7uypkov"), "qti"."__row_fmew34t4np"("qti"."base_type"), "qti"."__row_k4z724kxds"("qti"."__text_c6iptmtj2x", "qti"."node_kind", "qti"."attribute_name"), "qti"."__row_ahumazpiff"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_br42lwewdv"("qti"."__text_netnsfkgs7", "qti"."href_scope", "qti"."__text_b6ykamoeho", "qti"."__domain_azhscbpabj"), "qti"."__row_ep73mj57ds"("qti"."governor", "qti"."__text_xj3zno7u3h"), "qti"."__row_4bpx7xcjar"("qti"."__text_r2monji6i2", "qti"."node_kind", "qti"."value_base", "qti"."value_cardinality", "qti"."reference_resolution"), "qti"."__row_yziipbhq62"("qti"."governor", "qti"."attribute_name"), "qti"."__row_icsg2tgrso"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_6obs446jh4"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_3q2e4a2huj"("qti"."node_kind", "qti"."node_kind", "qti"."language"), "qti"."__row_vlay6tssa5"("qti"."__flag_bits_16_llpdtzgaon", "qti"."node_kind") TO :"qti_queries__uploader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"qti_queries__uploader_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"qti_queries__uploader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"__live_lxch3umxkh";

GRANT SELECT ON TABLE "qti"."__live_secret" TO :"__live_lxch3umxkh";

GRANT SELECT ON TABLE "qti"."__ledger" TO :"qti_queries__author_app", :"qti_queries__uploader_app";

ALTER ROLE :"qti_queries__author_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"qti_queries__author_app" SET extra_float_digits = '1';

ALTER ROLE :"qti_queries__author_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"qti_queries__author_app" SET bytea_output = 'hex';

ALTER ROLE :"qti_queries__author_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"qti_queries__author_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"qti_queries__author_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"qti_queries__author_app" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"qti_queries__uploader_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"qti_queries__uploader_app" SET extra_float_digits = '1';

ALTER ROLE :"qti_queries__uploader_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"qti_queries__uploader_app" SET bytea_output = 'hex';

ALTER ROLE :"qti_queries__uploader_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"qti_queries__uploader_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"qti_queries__uploader_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"qti_queries__uploader_app" SET plan_cache_mode = 'force_generic_plan';

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "qti", "qti_views", "qti_queries", "__qti_queries", "__qti", "__qti_views" FROM PUBLIC;

REVOKE ALL ON TABLE "qti"."assembled_document", "qti"."attribute", "qti"."attribute_entity", "qti"."binding_name", "qti"."candidate_path", "qti"."choice", "qti"."comment", "qti"."data_ssml", "qti"."data_ssml_member", "qti"."data_ssml_property", "qti"."doctype", "qti"."document", "qti"."document_id", "qti"."element_type", "qti"."encoding_decl", "qti"."entry", "qti"."file", "qti"."file_outside", "qti"."file_path", "qti"."fragment_context_name", "qti"."fragment_context_ref", "qti"."fragment_feedback_name", "qti"."fragment_feedback_ref", "qti"."fragment_printed_name", "qti"."fragment_printed_ref", "qti"."fragment_scope", "qti"."fragment_template_name", "qti"."fragment_template_ref", "qti"."hottext", "qti"."inclusion", "qti"."instance", "qti"."interaction", "qti"."interaction_attribute", "qti"."item_ref_document", "qti"."item_ref_href", "qti"."literal", "qti"."literal_typed", "qti"."media", "qti"."namespace", "qti"."node", "qti"."open_attribute", "qti"."open_attribute_entity", "qti"."open_element_name", "qti"."open_element_type", "qti"."package", "qti"."pci_module_form", "qti"."pi", "qti"."placed_binding", "qti"."placed_choice", "qti"."placed_expression", "qti"."placed_hottext", "qti"."placed_id", "qti"."placed_share_target", "qti"."placed_variable_ref", "qti"."reference", "qti"."reference_path", "qti"."referring_document", "qti"."resource_document", "qti"."resource_href", "qti"."resource_href_outside", "qti"."resource_href_path", "qti"."sd_decl", "qti"."share_fragment", "qti"."share_target", "qti"."site_target", "qti"."srcset", "qti"."srcset_candidate", "qti"."text_reference", "qti"."text_reference_path", "qti"."variable_ref", "qti"."xml_decl", "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_5p7ov7asus", "__qti"."__stored_v4ij5xp7ot", "__qti"."__stored_bjucqxgbsv", "__qti"."__stored_dk5424qqw4", "__qti"."__stored_35uy57l777", "__qti"."__stored_jn333ba553", "__qti"."__stored_2krmhqk2ys", "__qti"."__stored_rabp4ykmtc", "__qti"."__stored_326qfwq5um", "__qti"."__stored_2opf4s66x6", "__qti"."__stored_v2ikth3ezw", "__qti"."__stored_evpsj7lpf6", "__qti"."__stored_zq3tbl6t2u", "__qti"."__stored_rord3evlio", "__qti_views"."__stored_trm7xicfue", "__qti"."__stored_mkil5dlaqe", "__qti"."__stored_4wm7mqkpng", "__qti"."__stored_6umaon23no", "__qti"."__stored_uef55n3abl", "__qti"."__stored_6di6emed2e", "__qti"."__stored_n3coqdsam3", "__qti"."__stored_kr5oi2qayn", "__qti"."__stored_v62p6uoh3l", "__qti"."__stored_4i7ai6dvuf", "__qti"."__stored_h5f65svjjq", "__qti"."__stored_gcbtu5jdph", "__qti"."__stored_fn3tokcc2x", "__qti"."__stored_elzu6gv53d", "__qti"."__stored_kualesyebu", "__qti"."__stored_w4u4cxxgor", "__qti"."__stored_rlyfoht7s6", "__qti"."__stored_7nkho4rrkj", "__qti"."__stored_sdebj2cgm5", "__qti_views"."__stored_3ubczetthf", "__qti"."__stored_cyjtapkjbv", "__qti"."__stored_pyqtx7k4xa", "__qti"."__stored_cw5u75cuye", "__qti"."__stored_cepwn233ye", "__qti_views"."__stored_3id6wj2zms", "__qti"."__stored_nfwclwoewh", "__qti"."__stored_sszgzha45h", "__qti"."__stored_5ct5l2ixbx", "__qti"."__stored_2tesjmjmvg", "__qti"."__stored_v6lqa76zae", "__qti"."__stored_4q6p3jn2ql", "__qti"."__stored_f5sg4fwdto", "__qti"."__stored_faepv7f5kz", "__qti"."__stored_mqxygxplix", "__qti"."__stored_rzefolgmef", "__qti"."__stored_zipbvm7n7f", "__qti"."__stored_atpf2gex3i", "__qti"."__stored_tngwdmzglv", "__qti"."__stored_jyrdfmc2zg", "__qti"."__stored_tdoi5mhse4", "__qti_views"."__stored_7d2ux6wzpi", "__qti"."__stored_u2wt2ujp2r", "__qti_views"."__stored_zldbl7efby", "__qti"."__stored_s4gaetluew", "__qti"."__stored_vc2vx6cmoa", "__qti"."__stored_isbpgt2ie4", "__qti_views"."__stored_k6356jbtr5", "__qti_views"."__stored_qmtgju6kbc", "__qti"."__stored_izazkxmt7e", "__qti"."__stored_nkcieym2ed", "__qti"."__stored_4buxswzrlp", "__qti"."__stored_5o3p5m47wh", "__qti"."__stored_tu4azk6wta", "__qti"."__stored_e7ihkhuydf", "__qti"."__stored_23lckjfjse", "__qti"."__stored_gdsabzw737", "__qti"."__stored_xon5czdoqe", "__qti"."__stored_kkh2lgnsmw", "__qti"."__stored_sxx5ctpsca", "__qti"."__stored_ogan34ttfr", "__qti"."__stored_n3kz7u3a5m", "__qti_views"."__stored_jwqwiegiee", "__qti"."__stored_lcdba3unnd", "__qti"."__stored_r4ixicgcal", "__qti"."__stored_ihss7bgzec", "__qti"."__stored_3jk7c5wgmv", "__qti"."__stored_jhc2sqqoyc", "__qti"."__stored_n2vfa2763g", "__qti"."__stored_22p3inmefj", "__qti"."__stored_uigwduqbve", "__qti"."__stored_coy6nbemud", "__qti"."__stored_6smrfs6n24", "__qti"."__stored_4fkkcgkn6c", "__qti"."__stored_dlj43aflrb", "__qti"."__stored_7o4fixxhh6", "__qti"."__stored_oeezu727jg", "__qti"."__stored_wenj2dzjdd", "__qti"."__stored_aggiua6vng", "__qti"."__stored_kksnaeudyv", "__qti"."__stored_64ovsnt5of", "__qti"."__stored_4khyag5e25", "__qti"."__stored_6qp25asqjt", "__qti"."__stored_fqx5wbj5mx", "__qti_views"."__stored_pgpdx6hna4", "__qti"."__stored_mjxzv5tqqj", "__qti"."__stored_fd3vjts6or", "__qti_views"."__stored_kfjfifqqyt", "__qti_views"."__stored_zexbmh3nfr", "__qti"."__stored_mchxdlos5x", "__qti"."__stored_paf5eo2asx", "__qti"."__stored_qb5jc4l7y6", "__qti"."__stored_rpw4khzgwt", "__qti"."__stored_bvdqsb5mit", "__qti"."__stored_p5xy5tnnbj", "__qti"."__stored_42xcgi2iwd", "__qti"."__stored_bncr577i6z", "__qti"."__stored_ihfbckcu3z", "__qti"."__stored_34f2jmb6c7", "__qti"."__stored_rfc73enjcn", "__qti"."__stored_zwynfo4h4a", "__qti"."__stored_bjlmlkd5rl", "__qti"."__stored_beowt6v7ns", "__qti"."__stored_otglqdwlxf", "__qti"."__stored_alppfszxwp", "__qti"."__stored_7uqcr6zwex", "__qti"."__stored_cumo36kqb7", "__qti"."__stored_2kgclkkhcq", "__qti"."__stored_rt2gemmifx", "__qti"."__stored_ifcpx4q7wt", "__qti"."__stored_bpixyiksjj", "__qti_views"."__stored_dpfvcqxz5f", "__qti"."__stored_cmpq2qfkpv", "__qti"."__stored_lsmp7kvv2w", "__qti"."__stored_s3t2nizl5p", "__qti"."__stored_tf4sl5tvn3", "__qti"."__stored_ymm2urqic5", "__qti"."__stored_jkyctc3kqz", "__qti"."__stored_jcmbhv3wt2", "__qti"."__stored_buolziujmr", "__qti_views"."__stored_udqley4hq2", "__qti"."__stored_kg7lwcv3ps", "__qti"."__stored_m2ryy3edpe", "__qti_views"."__stored_jeicmmkbbj", "__qti"."__stored_ksqroot3la", "__qti"."__stored_oqam56pcao", "__qti"."__stored_fzh7pw3kkj", "__qti"."__stored_ptq5rzzngm", "__qti"."__stored_t73cjksvcp" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__attribute_name_bits_416_thr6i6sipt", "qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."__domain_azhscbpabj", "qti"."__flag_bits_16_llpdtzgaon", "qti"."__node_kind_bits_648_lh43fw4nuo", "qti"."__param_package_5kbmtohnug", "qti"."__param_path_bcrdrv5any", "qti"."__position_bits_312_cnr3fptmz4", "qti"."__sha256", "qti"."__text_23rzixl3a2", "qti"."__text_3adwbksayk", "qti"."__text_3dlgl63rv6", "qti"."__text_3yyv7z62gr", "qti"."__text_4s4od7s5or", "qti"."__text_7dfilirtp3", "qti"."__text_7j6kgluyjp", "qti"."__text_7nkeqry66t", "qti"."__text_aezrarw5qb", "qti"."__text_aqc6inemva", "qti"."__text_b6ykamoeho", "qti"."__text_c6iptmtj2x", "qti"."__text_dtweupoh47", "qti"."__text_gke7uypkov", "qti"."__text_gysgx5gkhi", "qti"."__text_hj52drittj", "qti"."__text_i4qty2ywff", "qti"."__text_iyotu5swho", "qti"."__text_k5kwygzatl", "qti"."__text_kgtzfmq7x6", "qti"."__text_l7nqeazg5h", "qti"."__text_lecej62lgl", "qti"."__text_mzulxrnk4x", "qti"."__text_netnsfkgs7", "qti"."__text_nhrekaddjj", "qti"."__text_phcitidkqs", "qti"."__text_r2kdc4r77d", "qti"."__text_r2monji6i2", "qti"."__text_sac6h6c6eh", "qti"."__text_tfkvgtjblt", "qti"."__text_tn2inwix7f", "qti"."__text_xey6ryorh5", "qti"."__text_xj3zno7u3h", "qti"."__text_zij47sgley", "qti"."__value_base_bits_16_7t6pwwxbsh", "qti"."__value_cardinality_bits_8_mma4mwhphy", "qti"."admission_map", "qti"."align_class", "qti"."align_direction", "qti"."align_state", "qti"."align_turn", "qti"."attribute_model", "qti"."attribute_name", "qti"."attribute_slot", "qti"."base_type", "qti"."bound_facet", "qti"."bound_zero", "qti"."built_in", "qti"."cardinality", "qti"."cn_base", "qti"."cn_part", "qti"."cn_part_form", "qti"."cn_type", "qti"."content_model", "qti"."declaration_kind", "qti"."document_type", "qti"."domain_primitive", "qti"."entry_kind", "qti"."flag", "qti"."follow_set", "qti"."governor", "qti"."href_scope", "qti"."identity", "qti"."include_set", "qti"."language", "qti"."navigation_mode", "qti"."node_kind", "qti"."position", "qti"."reference_form", "qti"."reference_resolution", "qti"."reference_spelling", "qti"."resource_type", "qti"."shared_model", "qti"."submission_mode", "qti"."symbol_set", "qti"."type_name", "qti"."unplaced_cause", "qti"."use", "qti"."value_base", "qti"."value_cardinality", "qti"."value_domain", "qti"."white_space", "qti"."xml_standalone" FROM PUBLIC;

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
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TYPES FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__ledger_file_name" FROM PUBLIC;

COMMENT ON ROLE :"__live_lxch3umxkh" IS 'live source of qti';

COMMENT ON VIEW "__qti"."__stored_5p7ov7asus" IS 'whole view of stored canonical relation 0284c4cd887e7ef05ca074df2e8fae0c15abbb2d4b1f22d073c852ab39cc8484';

COMMENT ON VIEW "__qti"."__stored_v4ij5xp7ot" IS 'whole view of stored canonical relation 072f618b4196f0284c7dff52ecd5875aa1cd3223acb54279a47279440e60c2a8';

COMMENT ON VIEW "__qti"."__stored_bjucqxgbsv" IS 'whole view of stored canonical relation 0a365e1d736ddc93ae7dec63ac004f35bf00a2f6a842babfacdc9a60b5caa4e1';

COMMENT ON VIEW "__qti"."__stored_dk5424qqw4" IS 'whole view of stored canonical relation 0ba14c0274adaf9899536f197fcab8f72d36b9ed590335ef2e9419780a7c0466';

COMMENT ON VIEW "__qti"."__stored_35uy57l777" IS 'whole view of stored canonical relation 0bb1a9c45daec6e283b271e1ae6f5ba0dba6b59b75c2de4767054ac9c085d78a';

COMMENT ON VIEW "__qti"."__stored_jn333ba553" IS 'whole view of stored canonical relation 0bc33dc59038830e2cbe279ea6a4c51c3fc65a670979348e015ba51e8684a467';

COMMENT ON VIEW "__qti"."__stored_2krmhqk2ys" IS 'whole view of stored canonical relation 0c13f33b9e983add99b7b7aafa1271231538c201dab120b78edf03ef130624eb';

COMMENT ON VIEW "__qti"."__stored_rabp4ykmtc" IS 'whole view of stored canonical relation 0d21cbdb3489989c618806f5974f31bf65ae4f1bd1844a3bb29c8443f1aa541d';

COMMENT ON VIEW "__qti"."__stored_326qfwq5um" IS 'whole view of stored canonical relation 0d8f204e598b5244210d8069d1e606433d6c9bb7d3c1d98d8e34d69c25cfa2e1';

COMMENT ON VIEW "__qti"."__stored_2opf4s66x6" IS 'whole view of stored canonical relation 0e97333acee9ffa7fdefa83c52e1c96b62ce530c636deae580723a1a3aa0778a';

COMMENT ON VIEW "__qti"."__stored_v2ikth3ezw" IS 'whole view of stored canonical relation 11f10206483d184c35efaffd271400ca91546c4ceb424e1b1ea43344ca40da4d';

COMMENT ON VIEW "__qti"."__stored_evpsj7lpf6" IS 'whole view of stored canonical relation 14a7791b4b09e151a8e251c17fc95a0e7e1b6a78f85c1581d9f5052a12b645b3';

COMMENT ON VIEW "__qti"."__stored_zq3tbl6t2u" IS 'whole view of stored canonical relation 14e27fc0bbddc662ca13e6603c1913d17b8446df16765305fe1b8f795e430121';

COMMENT ON VIEW "__qti"."__stored_rord3evlio" IS 'whole view of stored canonical relation 173d265f7c787f701c5f8f6a32a03377f6c8418db81c5e73b31adeec19b14fdc';

COMMENT ON VIEW "__qti"."__stored_mkil5dlaqe" IS 'whole view of stored canonical relation 1c1afcf2fdb48e3bd8fbbadf8a6c76dd6ba6e4394e93fe7c018cc979ebcd2759';

COMMENT ON VIEW "__qti"."__stored_4wm7mqkpng" IS 'whole view of stored canonical relation 1ea18a34b5e721fb151488cc619d36c9dee6b306198b40cd1226939f6f5eea88';

COMMENT ON VIEW "__qti"."__stored_6umaon23no" IS 'whole view of stored canonical relation 226a4730d2ae3ccdbe69c0d38a3c938c4eefc477a2b7b287ce6e2217fe41272a';

COMMENT ON VIEW "__qti"."__stored_uef55n3abl" IS 'whole view of stored canonical relation 23c6fbbcace88409b2315e98a3bd79b17c0110457be0acb070807c535a3c90fd';

COMMENT ON VIEW "__qti"."__stored_6di6emed2e" IS 'whole view of stored canonical relation 244034e1a6dc151cf68bf971a8ff3272996aae8df40bd7798831beaae6cc24b3';

COMMENT ON VIEW "__qti"."__stored_n3coqdsam3" IS 'whole view of stored canonical relation 247992c4cb4aa6299ca15ddd6d9e91c0fdabf2eebb5d161de9531fa429b6e779';

COMMENT ON VIEW "__qti"."__stored_kr5oi2qayn" IS 'whole view of stored canonical relation 25408d5c830912cd73e4d851f38314aacdd75b7c35f95c1f6f18965aa67e2c70';

COMMENT ON VIEW "__qti"."__stored_v62p6uoh3l" IS 'whole view of stored canonical relation 280a144080ba3a61993dc7d108d193afbfbda45f2de79c593973fe92eafe6ac6';

COMMENT ON VIEW "__qti"."__stored_4i7ai6dvuf" IS 'whole view of stored canonical relation 2f31ff4b78ea098972361301871612c3f3ce6a648805e278e64ff989e55589f1';

COMMENT ON VIEW "__qti"."__stored_h5f65svjjq" IS 'whole view of stored canonical relation 33169c7b875b8b48cf7e39e6cc0e606e0492febd928cc9572189cb6ed4f58e26';

COMMENT ON VIEW "__qti"."__stored_gcbtu5jdph" IS 'whole view of stored canonical relation 356df59f3ce8731a7fc530207bcfbbd25535c325db74b82dbac5cc7a24b7dd87';

COMMENT ON VIEW "__qti"."__stored_fn3tokcc2x" IS 'whole view of stored canonical relation 38c17c66d4254b2df665be22d59518c350074db8d503dbec1bda6ba4df5547b4';

COMMENT ON VIEW "__qti"."__stored_elzu6gv53d" IS 'whole view of stored canonical relation 3947bd6f6103204782c91f12f4fc1439b4eb958e43f88fa1b5118763c2491dda';

COMMENT ON VIEW "__qti"."__stored_kualesyebu" IS 'whole view of stored canonical relation 3ceb7a19caa97f0ac487e7a691506b0142ad02026977f141ad1e0d8f4f87f0be';

COMMENT ON VIEW "__qti"."__stored_w4u4cxxgor" IS 'whole view of stored canonical relation 405a50799b05629f4a1995227fd6cfef9858881c0853e4ee3ed349bb46bd275c';

COMMENT ON VIEW "__qti"."__stored_rlyfoht7s6" IS 'whole view of stored canonical relation 41d4725f44dc6a4020fc2dc48c3570a1e2109942834bebfb6d87b1203de64614';

COMMENT ON VIEW "__qti"."__stored_7nkho4rrkj" IS 'whole view of stored canonical relation 47c71f1188fbf44f4d358a7ca06e272d70f782976afa626a85769e31f0384fa1';

COMMENT ON VIEW "__qti"."__stored_sdebj2cgm5" IS 'whole view of stored canonical relation 4917a6c062fab147ab136b43c1b30ed9c3fc6433071238e8429fe4d6ac9043f0';

COMMENT ON VIEW "__qti"."__stored_cyjtapkjbv" IS 'whole view of stored canonical relation 4a0a2a812e1ae2f039d3cef4233f3c7caa6d4e90a9615f10475d141096b0dfc9';

COMMENT ON VIEW "__qti"."__stored_pyqtx7k4xa" IS 'whole view of stored canonical relation 4de6b43151f977308688b3c29086f8bc817bea404f281d52ca1fec506c0f6e70';

COMMENT ON VIEW "__qti"."__stored_cw5u75cuye" IS 'whole view of stored canonical relation 51109bd453299c90b3c49b2025ca8ad1960f46fa1f9eded9fe50501265d7f871';

COMMENT ON VIEW "__qti"."__stored_cepwn233ye" IS 'whole view of stored canonical relation 53bd6b2874d517cdcb2654725e22160366805799a198c7968b4862f1915264be';

COMMENT ON VIEW "__qti"."__stored_nfwclwoewh" IS 'whole view of stored canonical relation 58cab8dd697e556c9695916e4cccb91124c711e577c7d11a5f8c916c3d974800';

COMMENT ON VIEW "__qti"."__stored_sszgzha45h" IS 'whole view of stored canonical relation 5916160e4c767f73ec6fb4edf1bc44fbd8900e44c47462108dcd30da02888814';

COMMENT ON VIEW "__qti"."__stored_5ct5l2ixbx" IS 'whole view of stored canonical relation 59a481061fefcf5748cb0cdf672f5b72085c4e37691985699696d2b48e790141';

COMMENT ON VIEW "__qti"."__stored_2tesjmjmvg" IS 'whole view of stored canonical relation 5ad5d4218260eb91b773d31bda7f6d02a04e20829227008067231b3a3a7c598d';

COMMENT ON VIEW "__qti"."__stored_v6lqa76zae" IS 'whole view of stored canonical relation 5b5330046d221e766a64acca289a43e4495cdf446ba5f3462332366029ad6f93';

COMMENT ON VIEW "__qti"."__stored_4q6p3jn2ql" IS 'whole view of stored canonical relation 5d9a6cda855485a8884245e4ad801c1064ad926320a942e121b781e2ef55b46f';

COMMENT ON VIEW "__qti"."__stored_f5sg4fwdto" IS 'whole view of stored canonical relation 5e6b4c591f074ba21cf53c24485ee5530f635422736bb02d546b7bdabd2f1e6c';

COMMENT ON VIEW "__qti"."__stored_faepv7f5kz" IS 'whole view of stored canonical relation 611705f112639ce7186a6ff2af218e4d6526948fac37592e5d404ebdf63df69a';

COMMENT ON VIEW "__qti"."__stored_mqxygxplix" IS 'whole view of stored canonical relation 6488af4c5f23d9b96fcf242859839278c99ceb870769d4eabdd65550345e6586';

COMMENT ON VIEW "__qti"."__stored_rzefolgmef" IS 'whole view of stored canonical relation 64941382dca237ed85b7c5b967e585ce42c8986a765d3992fa2d987504891109';

COMMENT ON VIEW "__qti"."__stored_zipbvm7n7f" IS 'whole view of stored canonical relation 66b21d4a725929e091f24b665fd373f6ac37a24891fa33ce33fe94da5e60ac4f';

COMMENT ON VIEW "__qti"."__stored_atpf2gex3i" IS 'whole view of stored canonical relation 6c2025bcf1f7bfa692afa3c1126560beaf2e2b0b172018517b499f3fd6859063';

COMMENT ON VIEW "__qti"."__stored_tngwdmzglv" IS 'whole view of stored canonical relation 6e84a342dab0b44cdbc7ceeba479c059d819c3de6d17b0cc3c9026d765ce8a5a';

COMMENT ON VIEW "__qti"."__stored_jyrdfmc2zg" IS 'whole view of stored canonical relation 6ee8bff23a717690ebb17bf67954fcbc7c1a10786380972893836bb8ab4453e5';

COMMENT ON VIEW "__qti"."__stored_tdoi5mhse4" IS 'whole view of stored canonical relation 734471d58efe6b24927f52798e106d9a243b6778077e4c7d5f1c3b15909dada9';

COMMENT ON VIEW "__qti"."__stored_u2wt2ujp2r" IS 'whole view of stored canonical relation 756677deb1327ece6bc068e56569e0483b74e01028fa82f76141e4477fcf8b9c';

COMMENT ON VIEW "__qti"."__stored_s4gaetluew" IS 'whole view of stored canonical relation 79b44ad9ac1859f7cf561778cf152af3bc0be4b26a7b4ecf6f7a1a5e2d33f4c8';

COMMENT ON VIEW "__qti"."__stored_vc2vx6cmoa" IS 'whole view of stored canonical relation 7e6bf9312b58775ee0487501935ab40e2d9f1ee03e7f657c6e96edb07d1e2d2e';

COMMENT ON VIEW "__qti"."__stored_isbpgt2ie4" IS 'whole view of stored canonical relation 808354f84e9c4f488e4919892ef9970dfe002d3244142eaf4b6dbecbd49b8cf7';

COMMENT ON VIEW "__qti"."__stored_izazkxmt7e" IS 'whole view of stored canonical relation 860bac384ba5afb20d881e12890b42bb42f571c838b557c6b66a1799161d714b';

COMMENT ON VIEW "__qti"."__stored_nkcieym2ed" IS 'whole view of stored canonical relation 877dd81b193935c2fbe4037ff22af2b944d7802df13572ac8674bbde16f2c3c7';

COMMENT ON VIEW "__qti"."__stored_4buxswzrlp" IS 'whole view of stored canonical relation 87da83e5e933841fa316dbc2e009fa9d967d4d1212b7b3b07e6270bf869f4bf3';

COMMENT ON VIEW "__qti"."__stored_5o3p5m47wh" IS 'whole view of stored canonical relation 87e370b2c507a54b5ccd193aae5ac807aaf4502bd1bd6cdca7f744916449630e';

COMMENT ON VIEW "__qti"."__stored_tu4azk6wta" IS 'whole view of stored canonical relation 896ad006607d401565b08f74e443cd285f2ccc14084ccdc5f7cdcd34ba9449ff';

COMMENT ON VIEW "__qti"."__stored_e7ihkhuydf" IS 'whole view of stored canonical relation 8b728773f9e477f6e1faf0072f0959f32919d8b05cb928d9e5a5f0d1dfd5a6b7';

COMMENT ON VIEW "__qti"."__stored_23lckjfjse" IS 'whole view of stored canonical relation 8c38e499a8d0cff131fb4e59b187feccd4b768e3ef143cf4114cfb70d51e2fa4';

COMMENT ON VIEW "__qti"."__stored_gdsabzw737" IS 'whole view of stored canonical relation 8dba8be1f54ee6399ca0d590d5fa8cbd608b7b2c5fbc0e92784d93587c4d9c09';

COMMENT ON VIEW "__qti"."__stored_xon5czdoqe" IS 'whole view of stored canonical relation 8e0513c259f364d1569b8352df0475419e7c13cde71c0acb6b745c0851a5029e';

COMMENT ON VIEW "__qti"."__stored_kkh2lgnsmw" IS 'whole view of stored canonical relation 8f2dac32d42ead3c5398fc2b30891830736b5253c0ace7420142568440ec5d82';

COMMENT ON VIEW "__qti"."__stored_sxx5ctpsca" IS 'whole view of stored canonical relation 944f53f682623b4f09d83fe099776f452deddae0a4c95901144722c7f4dfb0b3';

COMMENT ON VIEW "__qti"."__stored_ogan34ttfr" IS 'whole view of stored canonical relation 96c4192ba8b2c8384d8b25c2008b408f7c76b98c9aa8dae568dc356994494a42';

COMMENT ON VIEW "__qti"."__stored_n3kz7u3a5m" IS 'whole view of stored canonical relation 980879dfd809e3009e84dd8291bc366200e96e936e570e8df7bdfdc5edbf430b';

COMMENT ON VIEW "__qti"."__stored_lcdba3unnd" IS 'whole view of stored canonical relation 9c9c6b35c7745769332a6da044898f42e99a466e9a4d34bf08e61bf652e0f02e';

COMMENT ON VIEW "__qti"."__stored_r4ixicgcal" IS 'whole view of stored canonical relation 9d1e0f880cf06a5bf9e6aa8186f2cdcd09598055f601780f42cfd71523b47fe2';

COMMENT ON VIEW "__qti"."__stored_ihss7bgzec" IS 'whole view of stored canonical relation 9d8890913658d76bf7cc6aae584ad4fcb9010aac92b918e86cd4f85c107331a1';

COMMENT ON VIEW "__qti"."__stored_3jk7c5wgmv" IS 'whole view of stored canonical relation 9f578e61809953c8b3235add77af85cfcaad05a127405ca29c3009bc904f3a9c';

COMMENT ON VIEW "__qti"."__stored_jhc2sqqoyc" IS 'whole view of stored canonical relation a27286c559dfe23fc7a05361f8ff2b459583efa7e8bb4c741895341237536738';

COMMENT ON VIEW "__qti"."__stored_n2vfa2763g" IS 'whole view of stored canonical relation a46e6ba9438a430e5b8a0ed752269e244a6f4a64c51d17f4a3d61885f9191350';

COMMENT ON VIEW "__qti"."__stored_22p3inmefj" IS 'whole view of stored canonical relation a610565b2ff65d2f43255bdbed62f1b41af809054633ac5417cbc36094a8abe3';

COMMENT ON VIEW "__qti"."__stored_uigwduqbve" IS 'whole view of stored canonical relation a7ca2045d22471f8d29b96d639ba3273e8a573ec9735e4c27efb6f4a75e3a395';

COMMENT ON VIEW "__qti"."__stored_coy6nbemud" IS 'whole view of stored canonical relation abc02931b85335106452a72ee03bcfa5b81991fcbdf2e06c9ceaeccca229d85c';

COMMENT ON VIEW "__qti"."__stored_6smrfs6n24" IS 'whole view of stored canonical relation ac29d270bb97b2d4500d1f83161d4c748a1f0e57a3a79c5a83c2138ffa887c12';

COMMENT ON VIEW "__qti"."__stored_4fkkcgkn6c" IS 'whole view of stored canonical relation ac612fad652fd94df889163c85537221837117847ad07373ea95eea30d8b0b4f';

COMMENT ON VIEW "__qti"."__stored_dlj43aflrb" IS 'whole view of stored canonical relation ada5b89b7ab36b48c5539592ddcc4cd214007dbe12678723584da3b45b313b3c';

COMMENT ON VIEW "__qti"."__stored_7o4fixxhh6" IS 'whole view of stored canonical relation af78f0efeec2e09cee6f3857c8229d0b108765b3d72ca195ec471cc49590757a';

COMMENT ON VIEW "__qti"."__stored_oeezu727jg" IS 'whole view of stored canonical relation b0c7fb16bd93a6c410a03caa17d04c555b79d9765685eab003c49ec4931bef3f';

COMMENT ON VIEW "__qti"."__stored_wenj2dzjdd" IS 'whole view of stored canonical relation b0f419d55e10f9ac07349c7c7d4f75da9e8eabb172fd855a367233b5f2fc3880';

COMMENT ON VIEW "__qti"."__stored_aggiua6vng" IS 'whole view of stored canonical relation b1441a7e28d694841f4441e0d1ab43aa18b313480ae4098386593d36fbffb941';

COMMENT ON VIEW "__qti"."__stored_kksnaeudyv" IS 'whole view of stored canonical relation b4799a44c84ce852b2b7315e2cfdf9eefabb6433fa88dd03dfbde807b0dcf42e';

COMMENT ON VIEW "__qti"."__stored_64ovsnt5of" IS 'whole view of stored canonical relation b5b03fd70a8063c79199077cb8a04caf3a83fe318a8e6baea66aac23216576c8';

COMMENT ON VIEW "__qti"."__stored_4khyag5e25" IS 'whole view of stored canonical relation b77ccc9d1285f4647272b70bdb75e87490216f11371124ca79d52874f5422d64';

COMMENT ON VIEW "__qti"."__stored_6qp25asqjt" IS 'whole view of stored canonical relation b826e13e437e0c2e82709269961b2edaddfb1a8ebedac770df4fe394f15f3a4a';

COMMENT ON VIEW "__qti"."__stored_fqx5wbj5mx" IS 'whole view of stored canonical relation bc01a759a69376205cd5405a1b0de58602ead8548d5f46901fbf0970b13b881d';

COMMENT ON VIEW "__qti"."__stored_mjxzv5tqqj" IS 'whole view of stored canonical relation be66859d28a2351044ee52aa46644cff31b854c51f546990475c1e6585ebf0e3';

COMMENT ON VIEW "__qti"."__stored_fd3vjts6or" IS 'whole view of stored canonical relation c18faba3440646b7e8a9f32526e34fb6dbb0cf82fb2be1fec084437b781071b3';

COMMENT ON VIEW "__qti"."__stored_mchxdlos5x" IS 'whole view of stored canonical relation c8699d6d7da8b2d6e9eaff6dd1bbf12363d882ea7b3c3159a1f3ea9e1d373abc';

COMMENT ON VIEW "__qti"."__stored_paf5eo2asx" IS 'whole view of stored canonical relation cc39fde2cd00f1c8b7cbf0085ee67a48069a0b57da31370a805b40595ae4ee7d';

COMMENT ON VIEW "__qti"."__stored_qb5jc4l7y6" IS 'whole view of stored canonical relation ce39204c2bba0e02e2f8455391348586085745e89e280622c5977003893ae51b';

COMMENT ON VIEW "__qti"."__stored_rpw4khzgwt" IS 'whole view of stored canonical relation cf001e98b3577b31b781f3e608682a475c608a9df56cc79f7f52f70bba623b8f';

COMMENT ON VIEW "__qti"."__stored_bvdqsb5mit" IS 'whole view of stored canonical relation d0b282a6d3f763e924c54682900d80c7f87ef8b7d4fe92b2f2dc00c71b317aed';

COMMENT ON VIEW "__qti"."__stored_p5xy5tnnbj" IS 'whole view of stored canonical relation d24043392d6c571ff385a541da19089738949c3463c0e678a48ed895ce733488';

COMMENT ON VIEW "__qti"."__stored_42xcgi2iwd" IS 'whole view of stored canonical relation d3a466c6234065347ebaf1625ce49775d6d2107e3c7457aeb14f3d5c0bb72010';

COMMENT ON VIEW "__qti"."__stored_bncr577i6z" IS 'whole view of stored canonical relation d435dffac8f74ae78333f9b7910c8cfb8c81cd29ac5b68346ee548c738488935';

COMMENT ON VIEW "__qti"."__stored_ihfbckcu3z" IS 'whole view of stored canonical relation d43e6ded4aedf09252c0744bd8e88717d478ad69c392a9373758daf6279066a6';

COMMENT ON VIEW "__qti"."__stored_34f2jmb6c7" IS 'whole view of stored canonical relation d5aaa7ea04ac296cf5536be2ceebea08ef9503d667d40dc4d9daf608de619993';

COMMENT ON VIEW "__qti"."__stored_rfc73enjcn" IS 'whole view of stored canonical relation d6cbc456c011ce6948747948d15d20cb34b67f0fe1e9d5411e9d796f2f0fe355';

COMMENT ON VIEW "__qti"."__stored_zwynfo4h4a" IS 'whole view of stored canonical relation d7e64f3cdd540140fe12d712cfac9c80a1a61c36202a59bf781097869a8d5d20';

COMMENT ON VIEW "__qti"."__stored_bjlmlkd5rl" IS 'whole view of stored canonical relation da2ae35a4b5b27a72173e36eacc737c97b9d40351e67426e86362746dcd13f5d';

COMMENT ON VIEW "__qti"."__stored_beowt6v7ns" IS 'whole view of stored canonical relation dc65b267975e0a8a8603e403a35e2921ba904a0b6c6280f463fa90eccb7af71e';

COMMENT ON VIEW "__qti"."__stored_otglqdwlxf" IS 'whole view of stored canonical relation dd0b5c93173c63e2e798b634a36b046a321fd503681f962a2a7df3a1e4ac10d4';

COMMENT ON VIEW "__qti"."__stored_alppfszxwp" IS 'whole view of stored canonical relation ddff15ae6e9736944c87257912365ee5d9a105611387920da2af41d0b65b69ba';

COMMENT ON VIEW "__qti"."__stored_7uqcr6zwex" IS 'whole view of stored canonical relation de65546c1f2608c5dc9c3b32472e27a9841778253dd8923e407cf8377a650744';

COMMENT ON VIEW "__qti"."__stored_cumo36kqb7" IS 'whole view of stored canonical relation e1d850e1638a5b60a1ad8e0dd7ec204c9b2e58945b9fdf5eb3af1e2faf97dd9e';

COMMENT ON VIEW "__qti"."__stored_2kgclkkhcq" IS 'whole view of stored canonical relation e2d4ce5fd4b1e29fbefca945530e2dadd1690de1a248770b7f339d3241f09b69';

COMMENT ON VIEW "__qti"."__stored_rt2gemmifx" IS 'whole view of stored canonical relation e31aee6718969ae20c516be9cf832042ef0b1b3a5b6b941e24d83fbd49ae3c90';

COMMENT ON VIEW "__qti"."__stored_ifcpx4q7wt" IS 'whole view of stored canonical relation e6d2d644f6ac59f4224288aee16573fd97d88ea9cc11f62ab03147dbf32b063f';

COMMENT ON VIEW "__qti"."__stored_bpixyiksjj" IS 'whole view of stored canonical relation ea1041af83b3b52c01f3538e9adf2a8fd90e29cdf8373d18084540107678d8f8';

COMMENT ON VIEW "__qti"."__stored_cmpq2qfkpv" IS 'whole view of stored canonical relation ed243404d213477c4cd4162e1944fb1a3a821a41bc74d4f896ce4fb69c5b7034';

COMMENT ON VIEW "__qti"."__stored_lsmp7kvv2w" IS 'whole view of stored canonical relation efe6f2801ac555ae90fd1280fdddf21ea4e6159bf04de5e17afb37b6443d1514';

COMMENT ON VIEW "__qti"."__stored_s3t2nizl5p" IS 'whole view of stored canonical relation efea959233f7dabb1718e9c8c6a2dbdada9456ac90d46858e77cfe6b66f22919';

COMMENT ON VIEW "__qti"."__stored_tf4sl5tvn3" IS 'whole view of stored canonical relation f01a7d2faa8e72ae07c8852d2514de73556227525027adfe00923810d6f564bb';

COMMENT ON VIEW "__qti"."__stored_ymm2urqic5" IS 'whole view of stored canonical relation f09b71a80a703a10cbc832b26f8eac521273be86da2d6ff27753f6c26e8437f1';

COMMENT ON VIEW "__qti"."__stored_jkyctc3kqz" IS 'whole view of stored canonical relation f2a085f2a801c8a0a64ee74d30ca0dda916e55f11d8a97b90b0d067a47f73aba';

COMMENT ON VIEW "__qti"."__stored_jcmbhv3wt2" IS 'whole view of stored canonical relation f2cff05311d70dca12e40881848b688077fff7dc7269ae50249f88b184186635';

COMMENT ON VIEW "__qti"."__stored_buolziujmr" IS 'whole view of stored canonical relation f5db5e3b3aa7f4fee08ea3023f3c7f3c24cc3e88ce26da9b3fff7ec9b0701f13';

COMMENT ON VIEW "__qti"."__stored_kg7lwcv3ps" IS 'whole view of stored canonical relation f95d437f2ff9fc42884279a42b3430738ace597ab9a1e360cdb7b1b70c672ce0';

COMMENT ON VIEW "__qti"."__stored_m2ryy3edpe" IS 'whole view of stored canonical relation fafca0293cb471bf99ee26fa0706bd757320cfb406ba663ad1c0b22c917dccff';

COMMENT ON VIEW "__qti"."__stored_ksqroot3la" IS 'whole view of stored canonical relation fbfaa2a3f685894d98e716606132fb08ae9effbf57664722048e22bbdd9228ee';

COMMENT ON VIEW "__qti"."__stored_oqam56pcao" IS 'whole view of stored canonical relation fd471abfaa1abb873a8a508118777316e7e70f7458b8a44fa6ddd259e3b8c3ab';

COMMENT ON VIEW "__qti"."__stored_fzh7pw3kkj" IS 'whole view of stored canonical relation fd7bf77f545295716808c71a70942b16a6045c3ce916af935d5c0e5c82ee89fe';

COMMENT ON VIEW "__qti"."__stored_ptq5rzzngm" IS 'whole view of stored canonical relation fe82b7a1c2758ef95a6aa2f586e3c0514f1d06aafd7870f6d87afd0a880eb60a';

COMMENT ON VIEW "__qti"."__stored_t73cjksvcp" IS 'whole view of stored canonical relation fef1ff54dff0648ba0ebc23879b6ef6458ecbf0fe93ca31123309e862abe0518';

COMMENT ON VIEW "__qti_views"."__stored_trm7xicfue" IS 'whole view of stored canonical relation 1b016693b87f92e450ea66327a77479dd6de1925955355114b865b4182e62e5f';

COMMENT ON VIEW "__qti_views"."__stored_3ubczetthf" IS 'whole view of stored canonical relation 4949fe27b79f6ad5c470fe07f78828443ddebeb017529e12616205ac3ff5b926';

COMMENT ON VIEW "__qti_views"."__stored_3id6wj2zms" IS 'whole view of stored canonical relation 54761fcc755b60dfae6b8cd9c7a538e3a5af96b07b4de36b0f2977146c7b07e9';

COMMENT ON VIEW "__qti_views"."__stored_7d2ux6wzpi" IS 'whole view of stored canonical relation 744899f583bd7507d2c2298ea8e9d7f8dcffdbda19a3a7fbae5ae875e1c382e1';

COMMENT ON VIEW "__qti_views"."__stored_zldbl7efby" IS 'whole view of stored canonical relation 771bbe2759a56119f14239f52fb7abf4af38a83394359f1dd972bf746c14a0d8';

COMMENT ON VIEW "__qti_views"."__stored_k6356jbtr5" IS 'whole view of stored canonical relation 83fff8961bea97a714af07174dcef0da1356a3f577ae42f0ebd1b0dbbae973d4';

COMMENT ON VIEW "__qti_views"."__stored_qmtgju6kbc" IS 'whole view of stored canonical relation 86044fa84a26ed1cbd778913d508b466663debc3667a2901c673f5c8ec6e51d2';

COMMENT ON VIEW "__qti_views"."__stored_jwqwiegiee" IS 'whole view of stored canonical relation 9c916b2094cc00bfecbb0ed98c0822e8d24ab78b39aa4ff4f812a9399f054aa7';

COMMENT ON VIEW "__qti_views"."__stored_pgpdx6hna4" IS 'whole view of stored canonical relation bc9c201e0daf57dba01cafffb5c9737079de8bfb0dfdeccc86cec742d76762b2';

COMMENT ON VIEW "__qti_views"."__stored_kfjfifqqyt" IS 'whole view of stored canonical relation c253acb065e008361e81680893f8780f99a8cf716f02bad986050b1c6d42fd1f';

COMMENT ON VIEW "__qti_views"."__stored_zexbmh3nfr" IS 'whole view of stored canonical relation c8326b5332c8278d9fc9808396770842c2d968d796786c5d021f9b806369427d';

COMMENT ON VIEW "__qti_views"."__stored_dpfvcqxz5f" IS 'whole view of stored canonical relation ec60cb30c39d64080e64831aefe065dedd25161b6be2d0ed22f406a5cac78b9d';

COMMENT ON VIEW "__qti_views"."__stored_udqley4hq2" IS 'whole view of stored canonical relation f76591a4821b06b05ec32e29c4e66f78c59805bc769d4f3d07d72a4e9141fae1';

COMMENT ON VIEW "__qti_views"."__stored_jeicmmkbbj" IS 'whole view of stored canonical relation fb0b0a682bd595abdab747d817568cdf307ead073458e163ab9c985f11cd3c33';
