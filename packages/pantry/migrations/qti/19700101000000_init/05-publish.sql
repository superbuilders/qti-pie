CREATE PUBLICATION "__live_lxch3umxkh"
  FOR TABLE "qti"."attribute" ("package", "path", "start", "name"), "qti"."attribute_entity" ("package", "path", "start", "name", "offset"), "qti"."comment" ("package", "path", "start"), "qti"."doctype" ("package", "path", "start"), "qti"."document" ("package", "path"), "qti"."element_type" ("package", "path", "start"), "qti"."encoding_decl" ("package", "path"), "qti"."entry" ("package", "path"), "qti"."media" ("package", "path"), "qti"."namespace" ("package", "path", "start", "at"), "qti"."node" ("package", "path", "start"), "qti"."open_attribute" ("package", "path", "start", "at"), "qti"."open_attribute_entity" ("package", "path", "start", "at", "offset"), "qti"."open_element_name" ("package", "path", "start"), "qti"."open_element_type" ("package", "path", "start"), "qti"."package" ("package"), "qti"."pi" ("package", "path", "start"), "qti"."sd_decl" ("package", "path"), "qti"."xml_decl" ("package", "path"), "qti"."__ledger"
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

CREATE VIEW "__qti"."__stored_mmg6r25feu" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TOHQ327IOC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TOHQ327IOC"."kind" + 1]::"pg_catalog"."text", "__STORED_TOHQ327IOC"."package", "__STORED_TOHQ327IOC"."path", "__STORED_TOHQ327IOC"."start", "__STORED_TOHQ327IOC"."value", "__STORED_TOHQ327IOC"."value_digest"
FROM "qti"."__stored_tohq327ioc" AS "__STORED_TOHQ327IOC";

CREATE VIEW "__qti"."__stored_2ntpp7axz4" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_VUGLIZUHYM"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_VUGLIZUHYM"."direction" + 1]::"pg_catalog"."text", "__STORED_VUGLIZUHYM"."package", "__STORED_VUGLIZUHYM"."path", "__STORED_VUGLIZUHYM"."start"
FROM "qti"."__stored_vuglizuhym" AS "__STORED_VUGLIZUHYM";

CREATE VIEW "__qti"."__stored_7wb4njscb2" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_FSKD24IYCO"."package", "__STORED_FSKD24IYCO"."start", "__STORED_FSKD24IYCO"."value", "__STORED_FSKD24IYCO"."value_digest"
FROM "qti"."__stored_fskd24iyco" AS "__STORED_FSKD24IYCO";

CREATE VIEW "__qti"."__stored_qxp2m3ubpq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3GGM2LJ4RJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3GGM2LJ4RJ"."kind" + 1]::"pg_catalog"."text", "__STORED_3GGM2LJ4RJ"."package", "__STORED_3GGM2LJ4RJ"."path", "__STORED_3GGM2LJ4RJ"."start", "__STORED_3GGM2LJ4RJ"."value", "__STORED_3GGM2LJ4RJ"."value_digest"
FROM "qti"."__stored_3ggm2lj4rj" AS "__STORED_3GGM2LJ4RJ";

CREATE VIEW "__qti"."__stored_jy236rb3la" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_SM22DM44IE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_SM22DM44IE"."kind" + 1]::"pg_catalog"."text", "__STORED_SM22DM44IE"."package", "__STORED_SM22DM44IE"."path", "__STORED_SM22DM44IE"."start", "__STORED_SM22DM44IE"."value", "__STORED_SM22DM44IE"."value_digest"
FROM "qti"."__stored_sm22dm44ie" AS "__STORED_SM22DM44IE";

CREATE VIEW "__qti"."__stored_33iibbli7w" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_27XTPBKNU4"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_27XTPBKNU4"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_27XTPBKNU4"."identifier", "__STORED_27XTPBKNU4"."package", "__STORED_27XTPBKNU4"."path", "__STORED_27XTPBKNU4"."start"
FROM "qti"."__stored_27xtpbknu4" AS "__STORED_27XTPBKNU4";

CREATE VIEW "__qti"."__stored_fisnr75x7e" ("anchor", "anchor_document", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_DBJYUZBWKZ"."anchor", "__STORED_DBJYUZBWKZ"."anchor_document", "__STORED_DBJYUZBWKZ"."assembly", "__STORED_DBJYUZBWKZ"."id_digest", "__STORED_DBJYUZBWKZ"."instance", "__STORED_DBJYUZBWKZ"."owner", "__STORED_DBJYUZBWKZ"."package"
FROM "qti"."__stored_dbjyuzbwkz" AS "__STORED_DBJYUZBWKZ";

CREATE VIEW "__qti"."__stored_vrz7huirfa" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_OYROF4CGW7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OYROF4CGW7"."kind" + 1]::"pg_catalog"."text", "__STORED_OYROF4CGW7"."package", "__STORED_OYROF4CGW7"."path", "__STORED_OYROF4CGW7"."start", "__STORED_OYROF4CGW7"."value", "__STORED_OYROF4CGW7"."value_digest"
FROM "qti"."__stored_oyrof4cgw7" AS "__STORED_OYROF4CGW7";

CREATE VIEW "__qti"."__stored_gtnbcsqszr" ("owner", "package", "path", "start") AS
SELECT "__STORED_TTHBBRYPUM"."owner", "__STORED_TTHBBRYPUM"."package", "__STORED_TTHBBRYPUM"."path", "__STORED_TTHBBRYPUM"."start"
FROM "qti"."__stored_tthbbrypum" AS "__STORED_TTHBBRYPUM";

CREATE VIEW "__qti"."__stored_zrqiaux727" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_N6U4ZYFXZ7"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_N6U4ZYFXZ7"."code" + 1]::"pg_catalog"."text", "__STORED_N6U4ZYFXZ7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_N6U4ZYFXZ7"."kind" + 1]::"pg_catalog"."text", "__STORED_N6U4ZYFXZ7"."package", "__STORED_N6U4ZYFXZ7"."path", "__STORED_N6U4ZYFXZ7"."start"
FROM "qti"."__stored_n6u4zyfxz7" AS "__STORED_N6U4ZYFXZ7";

CREATE VIEW "__qti"."__stored_x6hnyt6vga" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_WTKUM7JSJQ"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_WTKUM7JSJQ"."code" + 1]::"pg_catalog"."text", "__STORED_WTKUM7JSJQ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WTKUM7JSJQ"."kind" + 1]::"pg_catalog"."text", "__STORED_WTKUM7JSJQ"."package", "__STORED_WTKUM7JSJQ"."path", "__STORED_WTKUM7JSJQ"."start", "__STORED_WTKUM7JSJQ"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_WTKUM7JSJQ"."value_base" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_wtkum7jsjq" AS "__STORED_WTKUM7JSJQ";

CREATE VIEW "__qti"."__stored_tiu7dvy3qj" ("base", "base_name", "package", "path", "seps", "start", "string_value", "type", "type_name") AS
SELECT "__STORED_HTXDLG7HTA"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_HTXDLG7HTA"."base" + 1]::"pg_catalog"."text", "__STORED_HTXDLG7HTA"."package", "__STORED_HTXDLG7HTA"."path", "__STORED_HTXDLG7HTA"."seps", "__STORED_HTXDLG7HTA"."start", "__STORED_HTXDLG7HTA"."string_value", "__STORED_HTXDLG7HTA"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_HTXDLG7HTA"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_htxdlg7hta" AS "__STORED_HTXDLG7HTA";

CREATE VIEW "__qti"."__stored_rwv33ydoui" ("ancestry", "children", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_OWWOJCKCWZ"."ancestry", "__STORED_OWWOJCKCWZ"."children", "__STORED_OWWOJCKCWZ"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_OWWOJCKCWZ"."governor" + 1]::"pg_catalog"."text", "__STORED_OWWOJCKCWZ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OWWOJCKCWZ"."kind" + 1]::"pg_catalog"."text", "__STORED_OWWOJCKCWZ"."nearest", "__STORED_OWWOJCKCWZ"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OWWOJCKCWZ"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_OWWOJCKCWZ"."package", "__STORED_OWWOJCKCWZ"."parent", "__STORED_OWWOJCKCWZ"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OWWOJCKCWZ"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_OWWOJCKCWZ"."path", "__STORED_OWWOJCKCWZ"."start"
FROM "qti"."__stored_owwojckcwz" AS "__STORED_OWWOJCKCWZ";

CREATE VIEW "__qti"."__stored_b6q7mtqo22" ("package", "path", "ref", "start", "template") AS
SELECT "__STORED_4N46DJ33ED"."package", "__STORED_4N46DJ33ED"."path", "__STORED_4N46DJ33ED"."ref", "__STORED_4N46DJ33ED"."start", "__STORED_4N46DJ33ED"."template"
FROM "qti"."__stored_4n46dj33ed" AS "__STORED_4N46DJ33ED";

CREATE VIEW "__qti"."__stored_ilu47znklj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_WQOMZV74DJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WQOMZV74DJ"."kind" + 1]::"pg_catalog"."text", "__STORED_WQOMZV74DJ"."package", "__STORED_WQOMZV74DJ"."path", "__STORED_WQOMZV74DJ"."start", "__STORED_WQOMZV74DJ"."value", "__STORED_WQOMZV74DJ"."value_digest"
FROM "qti"."__stored_wqomzv74dj" AS "__STORED_WQOMZV74DJ";

CREATE VIEW "__qti"."__stored_4riffw2i7g" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_X6CLUYO5BK"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_X6CLUYO5BK"."code" + 1]::"pg_catalog"."text", "__STORED_X6CLUYO5BK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_X6CLUYO5BK"."kind" + 1]::"pg_catalog"."text", "__STORED_X6CLUYO5BK"."package", "__STORED_X6CLUYO5BK"."path", "__STORED_X6CLUYO5BK"."start"
FROM "qti"."__stored_x6cluyo5bk" AS "__STORED_X6CLUYO5BK";

CREATE VIEW "__qti"."__stored_c3xy233dak" ("identifier", "package", "path", "start") AS
SELECT "__STORED_643X3CWWD2"."identifier", "__STORED_643X3CWWD2"."package", "__STORED_643X3CWWD2"."path", "__STORED_643X3CWWD2"."start"
FROM "qti"."__stored_643x3cwwd2" AS "__STORED_643X3CWWD2";

CREATE VIEW "__qti"."__stored_bp6us4pa2z" ("assembly", "instance", "package", "section", "start") AS
SELECT "__STORED_2KWMY6REFM"."assembly", "__STORED_2KWMY6REFM"."instance", "__STORED_2KWMY6REFM"."package", "__STORED_2KWMY6REFM"."section", "__STORED_2KWMY6REFM"."start"
FROM "qti"."__stored_2kwmy6refm" AS "__STORED_2KWMY6REFM";

CREATE VIEW "__qti"."__stored_nrcohxrlv7" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_AX7M35L6U3"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_AX7M35L6U3"."kind" + 1]::"pg_catalog"."text", "__STORED_AX7M35L6U3"."package", "__STORED_AX7M35L6U3"."path", "__STORED_AX7M35L6U3"."start", "__STORED_AX7M35L6U3"."value", "__STORED_AX7M35L6U3"."value_digest"
FROM "qti"."__stored_ax7m35l6u3" AS "__STORED_AX7M35L6U3";

CREATE VIEW "__qti"."__stored_b2cjizj5cu" ("assembly", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_7NX7R3PJDJ"."assembly", "__STORED_7NX7R3PJDJ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7NX7R3PJDJ"."attribute" + 1]::"pg_catalog"."text", "__STORED_7NX7R3PJDJ"."before", "__STORED_7NX7R3PJDJ"."identifier", "__STORED_7NX7R3PJDJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7NX7R3PJDJ"."kind" + 1]::"pg_catalog"."text", "__STORED_7NX7R3PJDJ"."package", "__STORED_7NX7R3PJDJ"."path", "__STORED_7NX7R3PJDJ"."start"
FROM "qti"."__stored_7nx7r3pjdj" AS "__STORED_7NX7R3PJDJ";

CREATE VIEW "__qti"."__stored_igjfjczrha" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_EMVF53SXOF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EMVF53SXOF"."kind" + 1]::"pg_catalog"."text", "__STORED_EMVF53SXOF"."package", "__STORED_EMVF53SXOF"."path", "__STORED_EMVF53SXOF"."start", "__STORED_EMVF53SXOF"."value", "__STORED_EMVF53SXOF"."value_digest"
FROM "qti"."__stored_emvf53sxof" AS "__STORED_EMVF53SXOF";

CREATE VIEW "__qti"."__stored_yhezcvvoc3" ("assembly", "end", "instance", "package", "parent", "path", "site", "site_document") AS
SELECT "__STORED_G5SS6XRH7C"."assembly", "__STORED_G5SS6XRH7C"."end", "__STORED_G5SS6XRH7C"."instance", "__STORED_G5SS6XRH7C"."package", "__STORED_G5SS6XRH7C"."parent", "__STORED_G5SS6XRH7C"."path", "__STORED_G5SS6XRH7C"."site", "__STORED_G5SS6XRH7C"."site_document"
FROM "qti"."__stored_g5ss6xrh7c" AS "__STORED_G5SS6XRH7C";

CREATE VIEW "__qti"."__stored_72s2ayppzt" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_VHFOY2FLRB"."assembly", "__STORED_VHFOY2FLRB"."instance", "__STORED_VHFOY2FLRB"."package", "__STORED_VHFOY2FLRB"."start"
FROM "qti"."__stored_vhfoy2flrb" AS "__STORED_VHFOY2FLRB";

CREATE VIEW "__qti"."__stored_pxpf2wrch5" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_66MELEA7LW"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_66MELEA7LW"."code" + 1]::"pg_catalog"."text", "__STORED_66MELEA7LW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_66MELEA7LW"."kind" + 1]::"pg_catalog"."text", "__STORED_66MELEA7LW"."package", "__STORED_66MELEA7LW"."path", "__STORED_66MELEA7LW"."start"
FROM "qti"."__stored_66melea7lw" AS "__STORED_66MELEA7LW";

CREATE VIEW "__qti"."__stored_3q2pyux3g5" ("identifier", "package", "path", "ref", "start") AS
SELECT "__STORED_HAOCMSI7CP"."identifier", "__STORED_HAOCMSI7CP"."package", "__STORED_HAOCMSI7CP"."path", "__STORED_HAOCMSI7CP"."ref", "__STORED_HAOCMSI7CP"."start"
FROM "qti"."__stored_haocmsi7cp" AS "__STORED_HAOCMSI7CP";

CREATE VIEW "__qti"."__stored_nocuclpwbs" ("package", "path", "start") AS
SELECT "__STORED_W5I2KHXVKX"."package", "__STORED_W5I2KHXVKX"."path", "__STORED_W5I2KHXVKX"."start"
FROM "qti"."__stored_w5i2khxvkx" AS "__STORED_W5I2KHXVKX";

CREATE VIEW "__qti"."__stored_dol62d74ge" ("package", "path", "section", "select", "parts") AS
SELECT "__STORED_UWUVXPYQ2Q"."package", "__STORED_UWUVXPYQ2Q"."path", "__STORED_UWUVXPYQ2Q"."section", "__STORED_UWUVXPYQ2Q"."select", "__STORED_UWUVXPYQ2Q"."parts"
FROM "qti"."__stored_uwuvxpyq2q" AS "__STORED_UWUVXPYQ2Q";

CREATE VIEW "__qti"."__stored_dcvldyqlke" ("cell", "own", "own_name", "package", "passes", "passes_name", "path", "start", "state", "state_name") AS
SELECT "__STORED_QOK2WWHNAZ"."cell", "__STORED_QOK2WWHNAZ"."own", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_QOK2WWHNAZ"."own" + 1]::"pg_catalog"."text", "__STORED_QOK2WWHNAZ"."package", "__STORED_QOK2WWHNAZ"."passes", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_QOK2WWHNAZ"."passes" + 1]::"pg_catalog"."text", "__STORED_QOK2WWHNAZ"."path", "__STORED_QOK2WWHNAZ"."start", "__STORED_QOK2WWHNAZ"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_QOK2WWHNAZ"."state" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_qok2wwhnaz" AS "__STORED_QOK2WWHNAZ";

CREATE VIEW "__qti"."__stored_m624khxda4" ("assembly", "instance", "package", "start", "nearest") AS
SELECT "__STORED_DBQ22PE3VP"."assembly", "__STORED_DBQ22PE3VP"."instance", "__STORED_DBQ22PE3VP"."package", "__STORED_DBQ22PE3VP"."start", "__STORED_DBQ22PE3VP"."nearest"
FROM "qti"."__stored_dbq22pe3vp" AS "__STORED_DBQ22PE3VP";

CREATE VIEW "__qti"."__stored_r2jtu4md22" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_7XCRWHOIDH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7XCRWHOIDH"."kind" + 1]::"pg_catalog"."text", "__STORED_7XCRWHOIDH"."package", "__STORED_7XCRWHOIDH"."path", "__STORED_7XCRWHOIDH"."start", "__STORED_7XCRWHOIDH"."value", "__STORED_7XCRWHOIDH"."value_digest"
FROM "qti"."__stored_7xcrwhoidh" AS "__STORED_7XCRWHOIDH";

CREATE VIEW "__qti"."__stored_iyf6veb4mc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BKUIMKBHIZ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BKUIMKBHIZ"."kind" + 1]::"pg_catalog"."text", "__STORED_BKUIMKBHIZ"."package", "__STORED_BKUIMKBHIZ"."path", "__STORED_BKUIMKBHIZ"."start", "__STORED_BKUIMKBHIZ"."value", "__STORED_BKUIMKBHIZ"."value_digest"
FROM "qti"."__stored_bkuimkbhiz" AS "__STORED_BKUIMKBHIZ";

CREATE VIEW "__qti"."__stored_4yvhpbmsf5" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_4RI3SWMBEN"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4RI3SWMBEN"."kind" + 1]::"pg_catalog"."text", "__STORED_4RI3SWMBEN"."package", "__STORED_4RI3SWMBEN"."path", "__STORED_4RI3SWMBEN"."start", "__STORED_4RI3SWMBEN"."value", "__STORED_4RI3SWMBEN"."value_digest"
FROM "qti"."__stored_4ri3swmben" AS "__STORED_4RI3SWMBEN";

CREATE VIEW "__qti"."__stored_nf4jeoajcf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JQ22GY36JI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JQ22GY36JI"."kind" + 1]::"pg_catalog"."text", "__STORED_JQ22GY36JI"."package", "__STORED_JQ22GY36JI"."path", "__STORED_JQ22GY36JI"."start", "__STORED_JQ22GY36JI"."value", "__STORED_JQ22GY36JI"."value_digest"
FROM "qti"."__stored_jq22gy36ji" AS "__STORED_JQ22GY36JI";

CREATE VIEW "__qti"."__stored_zk2lnfxk2e" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_CSE244AZD2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_CSE244AZD2"."kind" + 1]::"pg_catalog"."text", "__STORED_CSE244AZD2"."package", "__STORED_CSE244AZD2"."path", "__STORED_CSE244AZD2"."start", "__STORED_CSE244AZD2"."value", "__STORED_CSE244AZD2"."value_digest"
FROM "qti"."__stored_cse244azd2" AS "__STORED_CSE244AZD2";

CREATE VIEW "__qti"."__stored_hfse3edpid" ("package", "path", "start") AS
SELECT "__STORED_LEKHDWMNOS"."package", "__STORED_LEKHDWMNOS"."path", "__STORED_LEKHDWMNOS"."start"
FROM "qti"."__stored_lekhdwmnos" AS "__STORED_LEKHDWMNOS";

CREATE VIEW "__qti"."__stored_zlcfecj7rm" ("package", "path", "start") AS
SELECT "__STORED_AONL6BHNPX"."package", "__STORED_AONL6BHNPX"."path", "__STORED_AONL6BHNPX"."start"
FROM "qti"."__stored_aonl6bhnpx" AS "__STORED_AONL6BHNPX";

CREATE VIEW "__qti"."__stored_mb3uc4rc6g" ("package", "path", "selection", "start") AS
SELECT "__STORED_ELT5K3TQ46"."package", "__STORED_ELT5K3TQ46"."path", "__STORED_ELT5K3TQ46"."selection", "__STORED_ELT5K3TQ46"."start"
FROM "qti"."__stored_elt5k3tq46" AS "__STORED_ELT5K3TQ46";

CREATE VIEW "__qti"."__stored_ap3tllwmnh" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZPRHPDHF4Y"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZPRHPDHF4Y"."kind" + 1]::"pg_catalog"."text", "__STORED_ZPRHPDHF4Y"."package", "__STORED_ZPRHPDHF4Y"."path", "__STORED_ZPRHPDHF4Y"."start", "__STORED_ZPRHPDHF4Y"."value", "__STORED_ZPRHPDHF4Y"."value_digest"
FROM "qti"."__stored_zprhpdhf4y" AS "__STORED_ZPRHPDHF4Y";

CREATE VIEW "__qti"."__stored_igcph5mprt" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MWVC7RUPBX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MWVC7RUPBX"."kind" + 1]::"pg_catalog"."text", "__STORED_MWVC7RUPBX"."package", "__STORED_MWVC7RUPBX"."path", "__STORED_MWVC7RUPBX"."start", "__STORED_MWVC7RUPBX"."value", "__STORED_MWVC7RUPBX"."value_digest"
FROM "qti"."__stored_mwvc7rupbx" AS "__STORED_MWVC7RUPBX";

CREATE VIEW "__qti"."__stored_7bwztgu62n" ("package", "path", "start", "value") AS
SELECT "__STORED_UWQ7UQMJOM"."package", "__STORED_UWQ7UQMJOM"."path", "__STORED_UWQ7UQMJOM"."start", "__STORED_UWQ7UQMJOM"."value"
FROM "qti"."__stored_uwq7uqmjom" AS "__STORED_UWQ7UQMJOM";

CREATE VIEW "__qti"."__stored_pnhzeumxyj" ("instance", "package", "path") AS
SELECT "__STORED_37BUDUCUP7"."instance", "__STORED_37BUDUCUP7"."package", "__STORED_37BUDUCUP7"."path"
FROM "qti"."__stored_37buducup7" AS "__STORED_37BUDUCUP7";

CREATE VIEW "__qti"."__stored_iwz42q5oty" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_M7A5MNWQIH"."assembly", "__STORED_M7A5MNWQIH"."instance", "__STORED_M7A5MNWQIH"."operator", "__STORED_M7A5MNWQIH"."package", "__STORED_M7A5MNWQIH"."path"
FROM "qti"."__stored_m7a5mnwqih" AS "__STORED_M7A5MNWQIH";

CREATE VIEW "__qti"."__stored_4oy35sbw6b" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_GVEIIASZPR"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_GVEIIASZPR"."code" + 1]::"pg_catalog"."text", "__STORED_GVEIIASZPR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GVEIIASZPR"."kind" + 1]::"pg_catalog"."text", "__STORED_GVEIIASZPR"."package", "__STORED_GVEIIASZPR"."path", "__STORED_GVEIIASZPR"."start"
FROM "qti"."__stored_gveiiaszpr" AS "__STORED_GVEIIASZPR";

CREATE VIEW "__qti"."__stored_rleukjfdbm" ("fragment", "package", "path", "start") AS
SELECT "__STORED_4GTIMLYP7Y"."fragment", "__STORED_4GTIMLYP7Y"."package", "__STORED_4GTIMLYP7Y"."path", "__STORED_4GTIMLYP7Y"."start"
FROM "qti"."__stored_4gtimlyp7y" AS "__STORED_4GTIMLYP7Y";

CREATE VIEW "__qti"."__stored_huztyohj2e" ("package", "parent", "path") AS
SELECT "__STORED_3IHTP236G6"."package", "__STORED_3IHTP236G6"."parent", "__STORED_3IHTP236G6"."path"
FROM "qti"."__stored_3ihtp236g6" AS "__STORED_3IHTP236G6";

CREATE VIEW "__qti"."__stored_2ibpdo2c5u" ("package", "path", "start", "type", "type_name") AS
SELECT "__STORED_ORXE5UTYUM"."package", "__STORED_ORXE5UTYUM"."path", "__STORED_ORXE5UTYUM"."start", "__STORED_ORXE5UTYUM"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_ORXE5UTYUM"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_orxe5utyum" AS "__STORED_ORXE5UTYUM";

CREATE VIEW "__qti"."__stored_jbmmkfx6gj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_QOLOZOFBUQ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_QOLOZOFBUQ"."kind" + 1]::"pg_catalog"."text", "__STORED_QOLOZOFBUQ"."package", "__STORED_QOLOZOFBUQ"."path", "__STORED_QOLOZOFBUQ"."start", "__STORED_QOLOZOFBUQ"."value", "__STORED_QOLOZOFBUQ"."value_digest"
FROM "qti"."__stored_qolozofbuq" AS "__STORED_QOLOZOFBUQ";

CREATE VIEW "__qti"."__stored_ynwdv27qmh" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_X3Z35XC57F"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_X3Z35XC57F"."kind" + 1]::"pg_catalog"."text", "__STORED_X3Z35XC57F"."package", "__STORED_X3Z35XC57F"."path", "__STORED_X3Z35XC57F"."start", "__STORED_X3Z35XC57F"."value", "__STORED_X3Z35XC57F"."value_digest"
FROM "qti"."__stored_x3z35xc57f" AS "__STORED_X3Z35XC57F";

CREATE VIEW "__qti"."__stored_u223223wpg" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_QRAZ6CXP67"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_QRAZ6CXP67"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_QRAZ6CXP67"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_QRAZ6CXP67"."attribute" + 1]::"pg_catalog"."text", "__STORED_QRAZ6CXP67"."bytes", "__STORED_QRAZ6CXP67"."identifier", "__STORED_QRAZ6CXP67"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_QRAZ6CXP67"."kind" + 1]::"pg_catalog"."text", "__STORED_QRAZ6CXP67"."package", "__STORED_QRAZ6CXP67"."path", "__STORED_QRAZ6CXP67"."start"
FROM "qti"."__stored_qraz6cxp67" AS "__STORED_QRAZ6CXP67";

CREATE VIEW "__qti"."__stored_tl2lkq7a4j" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_OJKIXB3KI4"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OJKIXB3KI4"."kind" + 1]::"pg_catalog"."text", "__STORED_OJKIXB3KI4"."package", "__STORED_OJKIXB3KI4"."path", "__STORED_OJKIXB3KI4"."start", "__STORED_OJKIXB3KI4"."value", "__STORED_OJKIXB3KI4"."value_digest"
FROM "qti"."__stored_ojkixb3ki4" AS "__STORED_OJKIXB3KI4";

CREATE VIEW "__qti"."__stored_mkco7woofj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_RBHMSM7V4I"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_RBHMSM7V4I"."kind" + 1]::"pg_catalog"."text", "__STORED_RBHMSM7V4I"."package", "__STORED_RBHMSM7V4I"."path", "__STORED_RBHMSM7V4I"."start", "__STORED_RBHMSM7V4I"."value", "__STORED_RBHMSM7V4I"."value_digest"
FROM "qti"."__stored_rbhmsm7v4i" AS "__STORED_RBHMSM7V4I";

CREATE VIEW "__qti"."__stored_x3aucctxxw" ("at", "package", "path", "share") AS
SELECT "__STORED_VIQBBFB4HZ"."at", "__STORED_VIQBBFB4HZ"."package", "__STORED_VIQBBFB4HZ"."path", "__STORED_VIQBBFB4HZ"."share"
FROM "qti"."__stored_viqbbfb4hz" AS "__STORED_VIQBBFB4HZ";

CREATE VIEW "__qti"."__stored_gdyqtyegmv" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_UW4OVA65NG"."assembly", "__STORED_UW4OVA65NG"."instance", "__STORED_UW4OVA65NG"."operator", "__STORED_UW4OVA65NG"."package", "__STORED_UW4OVA65NG"."path"
FROM "qti"."__stored_uw4ova65ng" AS "__STORED_UW4OVA65NG";

CREATE VIEW "__qti"."__stored_nq3armcgfg" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_2AVI3XV3NB"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2AVI3XV3NB"."kind" + 1]::"pg_catalog"."text", "__STORED_2AVI3XV3NB"."package", "__STORED_2AVI3XV3NB"."path", "__STORED_2AVI3XV3NB"."start", "__STORED_2AVI3XV3NB"."value", "__STORED_2AVI3XV3NB"."value_digest"
FROM "qti"."__stored_2avi3xv3nb" AS "__STORED_2AVI3XV3NB";

CREATE VIEW "__qti"."__stored_stpvll3tbh" ("owner", "package", "path", "section") AS
SELECT "__STORED_4STAWRAQKS"."owner", "__STORED_4STAWRAQKS"."package", "__STORED_4STAWRAQKS"."path", "__STORED_4STAWRAQKS"."section"
FROM "qti"."__stored_4stawraqks" AS "__STORED_4STAWRAQKS";

CREATE VIEW "__qti"."__stored_4k2lmvmve6" ("first", "package", "path", "start") AS
SELECT "__STORED_RPK7CUS7KQ"."first", "__STORED_RPK7CUS7KQ"."package", "__STORED_RPK7CUS7KQ"."path", "__STORED_RPK7CUS7KQ"."start"
FROM "qti"."__stored_rpk7cus7kq" AS "__STORED_RPK7CUS7KQ";

CREATE VIEW "__qti"."__stored_guxpxlbnsp" ("owner", "package", "path") AS
SELECT "__STORED_7YXGZFLHHR"."owner", "__STORED_7YXGZFLHHR"."package", "__STORED_7YXGZFLHHR"."path"
FROM "qti"."__stored_7yxgzflhhr" AS "__STORED_7YXGZFLHHR";

CREATE VIEW "__qti"."__stored_tz5lmicgmw" ("assembly", "identifier", "instance", "item", "package", "path", "start") AS
SELECT "__STORED_SLYKVQFNIK"."assembly", "__STORED_SLYKVQFNIK"."identifier", "__STORED_SLYKVQFNIK"."instance", "__STORED_SLYKVQFNIK"."item", "__STORED_SLYKVQFNIK"."package", "__STORED_SLYKVQFNIK"."path", "__STORED_SLYKVQFNIK"."start"
FROM "qti"."__stored_slykvqfnik" AS "__STORED_SLYKVQFNIK";

CREATE VIEW "__qti"."__stored_hpii42dnts" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_YNBZJ6GDQG"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YNBZJ6GDQG"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_YNBZJ6GDQG"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_YNBZJ6GDQG"."attribute" + 1]::"pg_catalog"."text", "__STORED_YNBZJ6GDQG"."bytes", "__STORED_YNBZJ6GDQG"."identifier", "__STORED_YNBZJ6GDQG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YNBZJ6GDQG"."kind" + 1]::"pg_catalog"."text", "__STORED_YNBZJ6GDQG"."package", "__STORED_YNBZJ6GDQG"."path", "__STORED_YNBZJ6GDQG"."start"
FROM "qti"."__stored_ynbzj6gdqg" AS "__STORED_YNBZJ6GDQG";

CREATE VIEW "__qti"."__stored_ur2oylsj76" ("assembly", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_B6SGJJWF4W"."assembly", "__STORED_B6SGJJWF4W"."identifier", "__STORED_B6SGJJWF4W"."instance", "__STORED_B6SGJJWF4W"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_B6SGJJWF4W"."kind" + 1]::"pg_catalog"."text", "__STORED_B6SGJJWF4W"."package", "__STORED_B6SGJJWF4W"."path", "__STORED_B6SGJJWF4W"."start"
FROM "qti"."__stored_b6sgjjwf4w" AS "__STORED_B6SGJJWF4W";

CREATE VIEW "__qti"."__stored_3xbdyazba5" ("owner", "package", "path", "first", "last") AS
SELECT "__STORED_Y7YIN32OS6"."owner", "__STORED_Y7YIN32OS6"."package", "__STORED_Y7YIN32OS6"."path", "__STORED_Y7YIN32OS6"."first", "__STORED_Y7YIN32OS6"."last"
FROM "qti"."__stored_y7yin32os6" AS "__STORED_Y7YIN32OS6";

CREATE VIEW "__qti"."__stored_gboki27kk4" ("assembly", "instance", "named", "package", "point", "point_end", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_XD4CYLWZGZ"."assembly", "__STORED_XD4CYLWZGZ"."instance", "__STORED_XD4CYLWZGZ"."named", "__STORED_XD4CYLWZGZ"."package", "__STORED_XD4CYLWZGZ"."point", "__STORED_XD4CYLWZGZ"."point_end", "__STORED_XD4CYLWZGZ"."start", "__STORED_XD4CYLWZGZ"."target_end", "__STORED_XD4CYLWZGZ"."target_instance", "__STORED_XD4CYLWZGZ"."target_path"
FROM "qti"."__stored_xd4cylwzgz" AS "__STORED_XD4CYLWZGZ";

CREATE VIEW "__qti"."__stored_6v3mnq43oc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_J7H2MIAHL6"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J7H2MIAHL6"."kind" + 1]::"pg_catalog"."text", "__STORED_J7H2MIAHL6"."package", "__STORED_J7H2MIAHL6"."path", "__STORED_J7H2MIAHL6"."start", "__STORED_J7H2MIAHL6"."value", "__STORED_J7H2MIAHL6"."value_digest"
FROM "qti"."__stored_j7h2miahl6" AS "__STORED_J7H2MIAHL6";

CREATE VIEW "__qti"."__stored_fnykn6rdkb" ("assembly", "instance", "package", "part", "path", "start") AS
SELECT "__STORED_KLXHUTROIA"."assembly", "__STORED_KLXHUTROIA"."instance", "__STORED_KLXHUTROIA"."package", "__STORED_KLXHUTROIA"."part", "__STORED_KLXHUTROIA"."path", "__STORED_KLXHUTROIA"."start"
FROM "qti"."__stored_klxhutroia" AS "__STORED_KLXHUTROIA";

CREATE VIEW "__qti"."__stored_dtayf4jauk" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_3RI4D6XXY4"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_3RI4D6XXY4"."base_type" + 1]::"pg_catalog"."text", "__STORED_3RI4D6XXY4"."package", "__STORED_3RI4D6XXY4"."path", "__STORED_3RI4D6XXY4"."start"
FROM "qti"."__stored_3ri4d6xxy4" AS "__STORED_3RI4D6XXY4";

CREATE VIEW "__qti"."__stored_524vsxspk6" ("assembly", "instance", "named", "named_kind", "named_kind_name", "package", "part_instance", "part_start", "point", "point_end", "source", "source_kind", "source_kind_name", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_BYHODUHZ6X"."assembly", "__STORED_BYHODUHZ6X"."instance", "__STORED_BYHODUHZ6X"."named", "__STORED_BYHODUHZ6X"."named_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BYHODUHZ6X"."named_kind" + 1]::"pg_catalog"."text", "__STORED_BYHODUHZ6X"."package", "__STORED_BYHODUHZ6X"."part_instance", "__STORED_BYHODUHZ6X"."part_start", "__STORED_BYHODUHZ6X"."point", "__STORED_BYHODUHZ6X"."point_end", "__STORED_BYHODUHZ6X"."source", "__STORED_BYHODUHZ6X"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BYHODUHZ6X"."source_kind" + 1]::"pg_catalog"."text", "__STORED_BYHODUHZ6X"."start", "__STORED_BYHODUHZ6X"."target_end", "__STORED_BYHODUHZ6X"."target_instance", "__STORED_BYHODUHZ6X"."target_path"
FROM "qti"."__stored_byhoduhz6x" AS "__STORED_BYHODUHZ6X";

CREATE VIEW "__qti"."__stored_golfa5dsvs" ("assembly", "instance", "package", "path", "section") AS
SELECT "__STORED_ROLSJ5SZT4"."assembly", "__STORED_ROLSJ5SZT4"."instance", "__STORED_ROLSJ5SZT4"."package", "__STORED_ROLSJ5SZT4"."path", "__STORED_ROLSJ5SZT4"."section"
FROM "qti"."__stored_rolsj5szt4" AS "__STORED_ROLSJ5SZT4";

CREATE VIEW "__qti"."__stored_ahzwz4eovj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GA4M62OURB"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GA4M62OURB"."kind" + 1]::"pg_catalog"."text", "__STORED_GA4M62OURB"."package", "__STORED_GA4M62OURB"."path", "__STORED_GA4M62OURB"."start", "__STORED_GA4M62OURB"."value", "__STORED_GA4M62OURB"."value_digest"
FROM "qti"."__stored_ga4m62ourb" AS "__STORED_GA4M62OURB";

CREATE VIEW "__qti"."__stored_6xkrlstlpf" ("package", "path", "start") AS
SELECT "__STORED_DQI5BFEDR7"."package", "__STORED_DQI5BFEDR7"."path", "__STORED_DQI5BFEDR7"."start"
FROM "qti"."__stored_dqi5bfedr7" AS "__STORED_DQI5BFEDR7";

CREATE VIEW "__qti"."__stored_l6frk3b7ba" ("assembly", "instance", "package", "part") AS
SELECT "__STORED_ZDVUPG23P2"."assembly", "__STORED_ZDVUPG23P2"."instance", "__STORED_ZDVUPG23P2"."package", "__STORED_ZDVUPG23P2"."part"
FROM "qti"."__stored_zdvupg23p2" AS "__STORED_ZDVUPG23P2";

CREATE VIEW "__qti"."__stored_xgvzjqoir2" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_5TZUWU2LAZ"."assembly", "__STORED_5TZUWU2LAZ"."identifier", "__STORED_5TZUWU2LAZ"."instance", "__STORED_5TZUWU2LAZ"."package", "__STORED_5TZUWU2LAZ"."path", "__STORED_5TZUWU2LAZ"."start"
FROM "qti"."__stored_5tzuwu2laz" AS "__STORED_5TZUWU2LAZ";

CREATE VIEW "__qti"."__stored_mf37bt5fs4" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_QNKWE6DWFN"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_QNKWE6DWFN"."kind" + 1]::"pg_catalog"."text", "__STORED_QNKWE6DWFN"."package", "__STORED_QNKWE6DWFN"."path", "__STORED_QNKWE6DWFN"."start", "__STORED_QNKWE6DWFN"."value", "__STORED_QNKWE6DWFN"."value_digest"
FROM "qti"."__stored_qnkwe6dwfn" AS "__STORED_QNKWE6DWFN";

CREATE VIEW "__qti"."__stored_hwli2mrbk7" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_KAOIU3XSC2"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_KAOIU3XSC2"."direction" + 1]::"pg_catalog"."text", "__STORED_KAOIU3XSC2"."package", "__STORED_KAOIU3XSC2"."path", "__STORED_KAOIU3XSC2"."start"
FROM "qti"."__stored_kaoiu3xsc2" AS "__STORED_KAOIU3XSC2";

CREATE VIEW "__qti"."__stored_o57u2fz2zk" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_SSEEGFIIQX"."code", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_SSEEGFIIQX"."code" + 1]::"pg_catalog"."text", "__STORED_SSEEGFIIQX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_SSEEGFIIQX"."kind" + 1]::"pg_catalog"."text", "__STORED_SSEEGFIIQX"."package", "__STORED_SSEEGFIIQX"."path", "__STORED_SSEEGFIIQX"."start"
FROM "qti"."__stored_sseegfiiqx" AS "__STORED_SSEEGFIIQX";

CREATE VIEW "__qti"."__stored_itmwbzh5fb" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JYOXHQQW3K"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JYOXHQQW3K"."kind" + 1]::"pg_catalog"."text", "__STORED_JYOXHQQW3K"."package", "__STORED_JYOXHQQW3K"."path", "__STORED_JYOXHQQW3K"."start", "__STORED_JYOXHQQW3K"."value", "__STORED_JYOXHQQW3K"."value_digest"
FROM "qti"."__stored_jyoxhqqw3k" AS "__STORED_JYOXHQQW3K";

CREATE VIEW "__qti"."__stored_wsmy5lxs54" ("at", "cell", "package", "path") AS
SELECT "__STORED_YVG2VOIMYM"."at", "__STORED_YVG2VOIMYM"."cell", "__STORED_YVG2VOIMYM"."package", "__STORED_YVG2VOIMYM"."path"
FROM "qti"."__stored_yvg2voimym" AS "__STORED_YVG2VOIMYM";

CREATE VIEW "__qti"."__stored_vz6n4zyici" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_GCS2DEG42C"."assembly", "__STORED_GCS2DEG42C"."identifier", "__STORED_GCS2DEG42C"."instance", "__STORED_GCS2DEG42C"."package", "__STORED_GCS2DEG42C"."path", "__STORED_GCS2DEG42C"."start"
FROM "qti"."__stored_gcs2deg42c" AS "__STORED_GCS2DEG42C";

CREATE VIEW "__qti"."__stored_mpgqdkjteh" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_DHWLAFTF4F"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DHWLAFTF4F"."kind" + 1]::"pg_catalog"."text", "__STORED_DHWLAFTF4F"."package", "__STORED_DHWLAFTF4F"."path", "__STORED_DHWLAFTF4F"."start", "__STORED_DHWLAFTF4F"."value", "__STORED_DHWLAFTF4F"."value_digest"
FROM "qti"."__stored_dhwlaftf4f" AS "__STORED_DHWLAFTF4F";

CREATE VIEW "__qti"."__stored_ct56n3u36k" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3SZ6PCGJLZ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3SZ6PCGJLZ"."kind" + 1]::"pg_catalog"."text", "__STORED_3SZ6PCGJLZ"."package", "__STORED_3SZ6PCGJLZ"."path", "__STORED_3SZ6PCGJLZ"."start", "__STORED_3SZ6PCGJLZ"."value", "__STORED_3SZ6PCGJLZ"."value_digest"
FROM "qti"."__stored_3sz6pcgjlz" AS "__STORED_3SZ6PCGJLZ";

CREATE VIEW "__qti"."__stored_ottgibl2jw" ("at", "cn", "package", "path") AS
SELECT "__STORED_M3MI6NOWIQ"."at", "__STORED_M3MI6NOWIQ"."cn", "__STORED_M3MI6NOWIQ"."package", "__STORED_M3MI6NOWIQ"."path"
FROM "qti"."__stored_m3mi6nowiq" AS "__STORED_M3MI6NOWIQ";

CREATE VIEW "__qti"."__stored_kl4ld4m5k2" ("assembly", "attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_7AP4VFWWTU"."assembly", "__STORED_7AP4VFWWTU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7AP4VFWWTU"."attribute" + 1]::"pg_catalog"."text", "__STORED_7AP4VFWWTU"."identifier", "__STORED_7AP4VFWWTU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7AP4VFWWTU"."kind" + 1]::"pg_catalog"."text", "__STORED_7AP4VFWWTU"."package", "__STORED_7AP4VFWWTU"."path", "__STORED_7AP4VFWWTU"."start"
FROM "qti"."__stored_7ap4vfwwtu" AS "__STORED_7AP4VFWWTU";

CREATE VIEW "__qti"."__stored_7liasgqn3l" ("end", "owner", "package", "path", "start") AS
SELECT "__STORED_ARNNZ75ABG"."end", "__STORED_ARNNZ75ABG"."owner", "__STORED_ARNNZ75ABG"."package", "__STORED_ARNNZ75ABG"."path", "__STORED_ARNNZ75ABG"."start"
FROM "qti"."__stored_arnnz75abg" AS "__STORED_ARNNZ75ABG";

CREATE VIEW "__qti"."__stored_cwvfkupr5z" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_REDCZE5L25"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_REDCZE5L25"."kind" + 1]::"pg_catalog"."text", "__STORED_REDCZE5L25"."package", "__STORED_REDCZE5L25"."path", "__STORED_REDCZE5L25"."start", "__STORED_REDCZE5L25"."value", "__STORED_REDCZE5L25"."value_digest"
FROM "qti"."__stored_redcze5l25" AS "__STORED_REDCZE5L25";

CREATE VIEW "__qti"."__stored_w5n52inhdn" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_Q5HIU6OCVK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_Q5HIU6OCVK"."kind" + 1]::"pg_catalog"."text", "__STORED_Q5HIU6OCVK"."package", "__STORED_Q5HIU6OCVK"."path", "__STORED_Q5HIU6OCVK"."start", "__STORED_Q5HIU6OCVK"."value", "__STORED_Q5HIU6OCVK"."value_digest"
FROM "qti"."__stored_q5hiu6ocvk" AS "__STORED_Q5HIU6OCVK";

CREATE VIEW "__qti"."__stored_fsiwnuokuo" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_43NIGXYKTJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_43NIGXYKTJ"."kind" + 1]::"pg_catalog"."text", "__STORED_43NIGXYKTJ"."package", "__STORED_43NIGXYKTJ"."path", "__STORED_43NIGXYKTJ"."start", "__STORED_43NIGXYKTJ"."value", "__STORED_43NIGXYKTJ"."value_digest"
FROM "qti"."__stored_43nigxyktj" AS "__STORED_43NIGXYKTJ";

CREATE VIEW "__qti"."__stored_kv4us2cf6y" ("owner", "package", "path") AS
SELECT "__STORED_MMPABRUJVN"."owner", "__STORED_MMPABRUJVN"."package", "__STORED_MMPABRUJVN"."path"
FROM "qti"."__stored_mmpabrujvn" AS "__STORED_MMPABRUJVN";

CREATE VIEW "__qti"."__stored_mony75kph4" ("assembly", "at", "instance", "package", "path", "share", "share_instance") AS
SELECT "__STORED_UIAPW4KFCR"."assembly", "__STORED_UIAPW4KFCR"."at", "__STORED_UIAPW4KFCR"."instance", "__STORED_UIAPW4KFCR"."package", "__STORED_UIAPW4KFCR"."path", "__STORED_UIAPW4KFCR"."share", "__STORED_UIAPW4KFCR"."share_instance"
FROM "qti"."__stored_uiapw4kfcr" AS "__STORED_UIAPW4KFCR";

CREATE VIEW "__qti"."__stored_7xvmhjs6sn" ("package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_JNN537SFAA"."package", "__STORED_JNN537SFAA"."path", "__STORED_JNN537SFAA"."source", "__STORED_JNN537SFAA"."source_end", "__STORED_JNN537SFAA"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JNN537SFAA"."source_kind" + 1]::"pg_catalog"."text", "__STORED_JNN537SFAA"."start", "__STORED_JNN537SFAA"."target"
FROM "qti"."__stored_jnn537sfaa" AS "__STORED_JNN537SFAA";

CREATE VIEW "__qti"."__stored_dbpjl53jgd" ("package", "path", "scope", "start") AS
SELECT "__STORED_C3W7CHBLOZ"."package", "__STORED_C3W7CHBLOZ"."path", "__STORED_C3W7CHBLOZ"."scope", "__STORED_C3W7CHBLOZ"."start"
FROM "qti"."__stored_c3w7chbloz" AS "__STORED_C3W7CHBLOZ";

CREATE VIEW "__qti"."__stored_dukhnthqwz" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_2W2ND4RB5P"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2W2ND4RB5P"."kind" + 1]::"pg_catalog"."text", "__STORED_2W2ND4RB5P"."package", "__STORED_2W2ND4RB5P"."path", "__STORED_2W2ND4RB5P"."start", "__STORED_2W2ND4RB5P"."value", "__STORED_2W2ND4RB5P"."value_digest"
FROM "qti"."__stored_2w2nd4rb5p" AS "__STORED_2W2ND4RB5P";

CREATE VIEW "__qti"."__stored_5suxpq6mfj" ("package", "path", "start") AS
SELECT "__STORED_CNBZXOJPVW"."package", "__STORED_CNBZXOJPVW"."path", "__STORED_CNBZXOJPVW"."start"
FROM "qti"."__stored_cnbzxojpvw" AS "__STORED_CNBZXOJPVW";

CREATE VIEW "__qti"."__stored_u5qfo5fshz" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_C7OU4NLCNE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_C7OU4NLCNE"."kind" + 1]::"pg_catalog"."text", "__STORED_C7OU4NLCNE"."package", "__STORED_C7OU4NLCNE"."path", "__STORED_C7OU4NLCNE"."start", "__STORED_C7OU4NLCNE"."value", "__STORED_C7OU4NLCNE"."value_digest"
FROM "qti"."__stored_c7ou4nlcne" AS "__STORED_C7OU4NLCNE";

CREATE VIEW "__qti"."__stored_iotacmw5s6" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_YICRZR5KLA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YICRZR5KLA"."kind" + 1]::"pg_catalog"."text", "__STORED_YICRZR5KLA"."package", "__STORED_YICRZR5KLA"."path", "__STORED_YICRZR5KLA"."start", "__STORED_YICRZR5KLA"."value", "__STORED_YICRZR5KLA"."value_digest"
FROM "qti"."__stored_yicrzr5kla" AS "__STORED_YICRZR5KLA";

CREATE VIEW "__qti"."__stored_p7zpgo6vc5" ("anchor", "anchor_document", "assembly", "instance", "package") AS
SELECT "__STORED_GQVQLJ7RDL"."anchor", "__STORED_GQVQLJ7RDL"."anchor_document", "__STORED_GQVQLJ7RDL"."assembly", "__STORED_GQVQLJ7RDL"."instance", "__STORED_GQVQLJ7RDL"."package"
FROM "qti"."__stored_gqvqlj7rdl" AS "__STORED_GQVQLJ7RDL";

CREATE VIEW "__qti"."__stored_5ilbak6e5f" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_T4C3QAIJGW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_T4C3QAIJGW"."kind" + 1]::"pg_catalog"."text", "__STORED_T4C3QAIJGW"."package", "__STORED_T4C3QAIJGW"."path", "__STORED_T4C3QAIJGW"."start", "__STORED_T4C3QAIJGW"."value", "__STORED_T4C3QAIJGW"."value_digest"
FROM "qti"."__stored_t4c3qaijgw" AS "__STORED_T4C3QAIJGW";

CREATE VIEW "__qti"."__stored_ca3r2q4crj" ("package", "target") AS
SELECT "__STORED_ZYXFWSBNS4"."package", "__STORED_ZYXFWSBNS4"."target"
FROM "qti"."__stored_zyxfwsbns4" AS "__STORED_ZYXFWSBNS4";

CREATE VIEW "__qti"."__stored_fbxyn6lvia" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BYRKW6KAGV"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BYRKW6KAGV"."kind" + 1]::"pg_catalog"."text", "__STORED_BYRKW6KAGV"."package", "__STORED_BYRKW6KAGV"."path", "__STORED_BYRKW6KAGV"."start", "__STORED_BYRKW6KAGV"."value", "__STORED_BYRKW6KAGV"."value_digest"
FROM "qti"."__stored_byrkw6kagv" AS "__STORED_BYRKW6KAGV";

CREATE VIEW "__qti"."__stored_dtcmisai5h" ("package", "path", "section", "start") AS
SELECT "__STORED_Y5V3MSYSSS"."package", "__STORED_Y5V3MSYSSS"."path", "__STORED_Y5V3MSYSSS"."section", "__STORED_Y5V3MSYSSS"."start"
FROM "qti"."__stored_y5v3msysss" AS "__STORED_Y5V3MSYSSS";

CREATE VIEW "__qti"."__stored_usv46z4bsv" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BPJZR3H4JR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BPJZR3H4JR"."kind" + 1]::"pg_catalog"."text", "__STORED_BPJZR3H4JR"."package", "__STORED_BPJZR3H4JR"."path", "__STORED_BPJZR3H4JR"."start", "__STORED_BPJZR3H4JR"."value", "__STORED_BPJZR3H4JR"."value_digest"
FROM "qti"."__stored_bpjzr3h4jr" AS "__STORED_BPJZR3H4JR";

CREATE VIEW "__qti"."__stored_xkfwkeghap" ("assembly", "instance", "package") AS
SELECT "__STORED_Z75UP6N4BT"."assembly", "__STORED_Z75UP6N4BT"."instance", "__STORED_Z75UP6N4BT"."package"
FROM "qti"."__stored_z75up6n4bt" AS "__STORED_Z75UP6N4BT";

CREATE VIEW "__qti"."__stored_sxkbt3ust6" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TILS3S4YV3"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TILS3S4YV3"."kind" + 1]::"pg_catalog"."text", "__STORED_TILS3S4YV3"."package", "__STORED_TILS3S4YV3"."path", "__STORED_TILS3S4YV3"."start", "__STORED_TILS3S4YV3"."value", "__STORED_TILS3S4YV3"."value_digest"
FROM "qti"."__stored_tils3s4yv3" AS "__STORED_TILS3S4YV3";

CREATE VIEW "__qti"."__stored_fyyek7znqx" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KZR2GORGJU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KZR2GORGJU"."kind" + 1]::"pg_catalog"."text", "__STORED_KZR2GORGJU"."package", "__STORED_KZR2GORGJU"."path", "__STORED_KZR2GORGJU"."start", "__STORED_KZR2GORGJU"."value", "__STORED_KZR2GORGJU"."value_digest"
FROM "qti"."__stored_kzr2gorgju" AS "__STORED_KZR2GORGJU";

CREATE VIEW "__qti"."__stored_6lyxtss7ua" ("package", "path", "start") AS
SELECT "__STORED_32UIUARFIP"."package", "__STORED_32UIUARFIP"."path", "__STORED_32UIUARFIP"."start"
FROM "qti"."__stored_32uiuarfip" AS "__STORED_32UIUARFIP";

CREATE VIEW "__qti"."__stored_4kk44cblyi" ("at", "package", "path", "start") AS
SELECT "__STORED_DYP6ION3BS"."at", "__STORED_DYP6ION3BS"."package", "__STORED_DYP6ION3BS"."path", "__STORED_DYP6ION3BS"."start"
FROM "qti"."__stored_dyp6ion3bs" AS "__STORED_DYP6ION3BS";

CREATE VIEW "__qti"."__stored_ebvuny27nw" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VTAKLJ4DGD"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_VTAKLJ4DGD"."kind" + 1]::"pg_catalog"."text", "__STORED_VTAKLJ4DGD"."package", "__STORED_VTAKLJ4DGD"."path", "__STORED_VTAKLJ4DGD"."start", "__STORED_VTAKLJ4DGD"."value", "__STORED_VTAKLJ4DGD"."value_digest"
FROM "qti"."__stored_vtaklj4dgd" AS "__STORED_VTAKLJ4DGD";

CREATE VIEW "__qti"."__stored_j2vmlgj7te" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_ARS77IZC2Z"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ARS77IZC2Z"."name" + 1]::"pg_catalog"."text", "__STORED_ARS77IZC2Z"."package", "__STORED_ARS77IZC2Z"."path", "__STORED_ARS77IZC2Z"."start", "__STORED_ARS77IZC2Z"."value"
FROM "qti"."__stored_ars77izc2z" AS "__STORED_ARS77IZC2Z";

CREATE VIEW "__qti"."__stored_jtvmsysdr2" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VJVTW75V34"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_VJVTW75V34"."kind" + 1]::"pg_catalog"."text", "__STORED_VJVTW75V34"."package", "__STORED_VJVTW75V34"."path", "__STORED_VJVTW75V34"."start", "__STORED_VJVTW75V34"."value", "__STORED_VJVTW75V34"."value_digest"
FROM "qti"."__stored_vjvtw75v34" AS "__STORED_VJVTW75V34";

CREATE VIEW "__qti"."__stored_zsv2mdl6xl" ("assembly", "package") AS
SELECT "__STORED_FSC6FVBLZJ"."assembly", "__STORED_FSC6FVBLZJ"."package"
FROM "qti"."__stored_fsc6fvblzj" AS "__STORED_FSC6FVBLZJ";

CREATE VIEW "__qti"."__stored_iumvuunuqj" ("package", "path", "start") AS
SELECT "__STORED_AIL7QAQNRA"."package", "__STORED_AIL7QAQNRA"."path", "__STORED_AIL7QAQNRA"."start"
FROM "qti"."__stored_ail7qaqnra" AS "__STORED_AIL7QAQNRA";

CREATE VIEW "__qti"."__stored_2ylamefeyf" ("base", "base_name", "package", "path", "start") AS
SELECT "__STORED_QVTQD3B2RY"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_QVTQD3B2RY"."base" + 1]::"pg_catalog"."text", "__STORED_QVTQD3B2RY"."package", "__STORED_QVTQD3B2RY"."path", "__STORED_QVTQD3B2RY"."start"
FROM "qti"."__stored_qvtqd3b2ry" AS "__STORED_QVTQD3B2RY";

CREATE VIEW "__qti"."__stored_4glsngu42x" ("package", "path", "section", "start") AS
SELECT "__STORED_7R5OYLCLAT"."package", "__STORED_7R5OYLCLAT"."path", "__STORED_7R5OYLCLAT"."section", "__STORED_7R5OYLCLAT"."start"
FROM "qti"."__stored_7r5oylclat" AS "__STORED_7R5OYLCLAT";

CREATE VIEW "__qti"."__stored_7hpptahzom" ("package", "path") AS
SELECT "__STORED_N4E4GS4BOC"."package", "__STORED_N4E4GS4BOC"."path"
FROM "qti"."__stored_n4e4gs4boc" AS "__STORED_N4E4GS4BOC";

CREATE VIEW "__qti"."__stored_cgp2ecslhx" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_AWMKR2MTWC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_AWMKR2MTWC"."kind" + 1]::"pg_catalog"."text", "__STORED_AWMKR2MTWC"."package", "__STORED_AWMKR2MTWC"."path", "__STORED_AWMKR2MTWC"."start", "__STORED_AWMKR2MTWC"."value", "__STORED_AWMKR2MTWC"."value_digest"
FROM "qti"."__stored_awmkr2mtwc" AS "__STORED_AWMKR2MTWC";

CREATE VIEW "__qti"."__stored_2ezw6pf24z" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BITAMERNRL"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BITAMERNRL"."kind" + 1]::"pg_catalog"."text", "__STORED_BITAMERNRL"."package", "__STORED_BITAMERNRL"."path", "__STORED_BITAMERNRL"."start", "__STORED_BITAMERNRL"."value", "__STORED_BITAMERNRL"."value_digest"
FROM "qti"."__stored_bitamernrl" AS "__STORED_BITAMERNRL";

CREATE VIEW "__qti"."__stored_inc4iygkuq" ("assembly", "instance", "owner", "package", "path", "source", "start", "target") AS
SELECT "__STORED_DOR6FNALWB"."assembly", "__STORED_DOR6FNALWB"."instance", "__STORED_DOR6FNALWB"."owner", "__STORED_DOR6FNALWB"."package", "__STORED_DOR6FNALWB"."path", "__STORED_DOR6FNALWB"."source", "__STORED_DOR6FNALWB"."start", "__STORED_DOR6FNALWB"."target"
FROM "qti"."__stored_dor6fnalwb" AS "__STORED_DOR6FNALWB";

CREATE VIEW "__qti"."__stored_mhiu5mbsxj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_FXPWGXOYSO"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_FXPWGXOYSO"."kind" + 1]::"pg_catalog"."text", "__STORED_FXPWGXOYSO"."package", "__STORED_FXPWGXOYSO"."path", "__STORED_FXPWGXOYSO"."start", "__STORED_FXPWGXOYSO"."value", "__STORED_FXPWGXOYSO"."value_digest"
FROM "qti"."__stored_fxpwgxoyso" AS "__STORED_FXPWGXOYSO";

CREATE VIEW "__qti"."__stored_vgqgkkik5x" ("at", "cell", "package", "path") AS
SELECT "__STORED_KJJSQ5YQVI"."at", "__STORED_KJJSQ5YQVI"."cell", "__STORED_KJJSQ5YQVI"."package", "__STORED_KJJSQ5YQVI"."path"
FROM "qti"."__stored_kjjsq5yqvi" AS "__STORED_KJJSQ5YQVI";

CREATE VIEW "__qti"."__stored_cydb47qrsa" ("at", "package", "path", "start") AS
SELECT "__STORED_FW33ORCA6C"."at", "__STORED_FW33ORCA6C"."package", "__STORED_FW33ORCA6C"."path", "__STORED_FW33ORCA6C"."start"
FROM "qti"."__stored_fw33orca6c" AS "__STORED_FW33ORCA6C";

CREATE VIEW "__qti"."__stored_ojpfrvrna4" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_5Q34IKMKYJ"."assembly", "__STORED_5Q34IKMKYJ"."instance", "__STORED_5Q34IKMKYJ"."package", "__STORED_5Q34IKMKYJ"."path", "__STORED_5Q34IKMKYJ"."start"
FROM "qti"."__stored_5q34ikmkyj" AS "__STORED_5Q34IKMKYJ";

CREATE VIEW "__qti"."__stored_erzrmv7fie" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IO6V3C2OXN"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IO6V3C2OXN"."kind" + 1]::"pg_catalog"."text", "__STORED_IO6V3C2OXN"."package", "__STORED_IO6V3C2OXN"."path", "__STORED_IO6V3C2OXN"."start", "__STORED_IO6V3C2OXN"."value", "__STORED_IO6V3C2OXN"."value_digest"
FROM "qti"."__stored_io6v3c2oxn" AS "__STORED_IO6V3C2OXN";

CREATE VIEW "__qti"."__stored_72wp2ylfn3" ("package", "path") AS
SELECT "__STORED_XWZ4DIVFIC"."package", "__STORED_XWZ4DIVFIC"."path"
FROM "qti"."__stored_xwz4divfic" AS "__STORED_XWZ4DIVFIC";

CREATE VIEW "__qti"."__stored_sb67szbp5l" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_VY6OPVMKRD"."assembly", "__STORED_VY6OPVMKRD"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_VY6OPVMKRD"."cardinality" + 1]::"pg_catalog"."text", "__STORED_VY6OPVMKRD"."instance", "__STORED_VY6OPVMKRD"."operator", "__STORED_VY6OPVMKRD"."package", "__STORED_VY6OPVMKRD"."path"
FROM "qti"."__stored_vy6opvmkrd" AS "__STORED_VY6OPVMKRD";

CREATE VIEW "__qti"."__stored_3m2cwl3nik" ("package", "path", "start") AS
SELECT "__STORED_MFCVM656JU"."package", "__STORED_MFCVM656JU"."path", "__STORED_MFCVM656JU"."start"
FROM "qti"."__stored_mfcvm656ju" AS "__STORED_MFCVM656JU";

CREATE VIEW "__qti"."__stored_cxwf5s7hnx" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_PXV6XRWMAX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_PXV6XRWMAX"."kind" + 1]::"pg_catalog"."text", "__STORED_PXV6XRWMAX"."package", "__STORED_PXV6XRWMAX"."path", "__STORED_PXV6XRWMAX"."start", "__STORED_PXV6XRWMAX"."value", "__STORED_PXV6XRWMAX"."value_digest"
FROM "qti"."__stored_pxv6xrwmax" AS "__STORED_PXV6XRWMAX";

CREATE VIEW "__qti"."__stored_26knripiv6" ("key", "package", "path", "start") AS
SELECT "__STORED_S2TBJVBA6N"."key", "__STORED_S2TBJVBA6N"."package", "__STORED_S2TBJVBA6N"."path", "__STORED_S2TBJVBA6N"."start"
FROM "qti"."__stored_s2tbjvba6n" AS "__STORED_S2TBJVBA6N";

CREATE VIEW "__qti"."__stored_tcyd2x2b7m" ("instance", "package", "path") AS
SELECT "__STORED_F2WWWNUEEI"."instance", "__STORED_F2WWWNUEEI"."package", "__STORED_F2WWWNUEEI"."path"
FROM "qti"."__stored_f2wwwnueei" AS "__STORED_F2WWWNUEEI";

CREATE VIEW "__qti"."__stored_d466j2nltg" ("name", "name_name", "package", "path", "start") AS
SELECT "__STORED_DUD5OLTWVH"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_DUD5OLTWVH"."name" + 1]::"pg_catalog"."text", "__STORED_DUD5OLTWVH"."package", "__STORED_DUD5OLTWVH"."path", "__STORED_DUD5OLTWVH"."start"
FROM "qti"."__stored_dud5oltwvh" AS "__STORED_DUD5OLTWVH";

CREATE VIEW "__qti"."__stored_j2cbsubwan" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_43L7CYOYQE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_43L7CYOYQE"."kind" + 1]::"pg_catalog"."text", "__STORED_43L7CYOYQE"."package", "__STORED_43L7CYOYQE"."path", "__STORED_43L7CYOYQE"."start", "__STORED_43L7CYOYQE"."value", "__STORED_43L7CYOYQE"."value_digest"
FROM "qti"."__stored_43l7cyoyqe" AS "__STORED_43L7CYOYQE";

CREATE VIEW "__qti_queries"."action_count" ("element_children", "package", "path", "selection", "start") AS
SELECT "__STORED_TBZOWURXM4"."element_children", "__STORED_TBZOWURXM4"."package", "__STORED_TBZOWURXM4"."path", "__STORED_TBZOWURXM4"."selection", "__STORED_TBZOWURXM4"."start"
FROM "qti_queries"."__stored_tbzowurxm4" AS "__STORED_TBZOWURXM4";

CREATE VIEW "__qti_queries"."align_scope" ("cell", "element_children", "kind", "kind_name", "package", "path", "start", "state", "state_name") AS
SELECT "__STORED_V2OADYQJZQ"."cell", "__STORED_V2OADYQJZQ"."element_children", "__STORED_V2OADYQJZQ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_V2OADYQJZQ"."kind" + 1]::"pg_catalog"."text", "__STORED_V2OADYQJZQ"."package", "__STORED_V2OADYQJZQ"."path", "__STORED_V2OADYQJZQ"."start", "__STORED_V2OADYQJZQ"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_V2OADYQJZQ"."state" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_v2oadyqjzq" AS "__STORED_V2OADYQJZQ";

CREATE VIEW "__qti_queries"."anchored_id" ("anchor", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_AYEDYZLNOC"."anchor", "__STORED_AYEDYZLNOC"."assembly", "__STORED_AYEDYZLNOC"."id_digest", "__STORED_AYEDYZLNOC"."instance", "__STORED_AYEDYZLNOC"."owner", "__STORED_AYEDYZLNOC"."package"
FROM "qti_queries"."__stored_ayedyzlnoc" AS "__STORED_AYEDYZLNOC";

CREATE VIEW "__qti_queries"."anchored_name" ("anchor", "anchor_document", "assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_KBKKE6OAVY"."anchor", "__STORED_KBKKE6OAVY"."anchor_document", "__STORED_KBKKE6OAVY"."assembly", "__STORED_KBKKE6OAVY"."identifier", "__STORED_KBKKE6OAVY"."instance", "__STORED_KBKKE6OAVY"."package", "__STORED_KBKKE6OAVY"."path", "__STORED_KBKKE6OAVY"."start"
FROM "qti_queries"."__stored_kbkke6oavy" AS "__STORED_KBKKE6OAVY";

CREATE VIEW "__qti_queries"."apply_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_2FORAPPZWM"."apply", "__STORED_2FORAPPZWM"."package", "__STORED_2FORAPPZWM"."path", "__STORED_2FORAPPZWM"."start"
FROM "qti_queries"."__stored_2forappzwm" AS "__STORED_2FORAPPZWM";

CREATE VIEW "__qti_queries"."apply_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_SXL6H3ZX47"."apply", "__STORED_SXL6H3ZX47"."first", "__STORED_SXL6H3ZX47"."package", "__STORED_SXL6H3ZX47"."path", "__STORED_SXL6H3ZX47"."second"
FROM "qti_queries"."__stored_sxl6h3zx47" AS "__STORED_SXL6H3ZX47";

CREATE VIEW "__qti_queries"."area_mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_ECOA2EGQNJ"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_ECOA2EGQNJ"."base_type" + 1]::"pg_catalog"."text", "__STORED_ECOA2EGQNJ"."package", "__STORED_ECOA2EGQNJ"."path", "__STORED_ECOA2EGQNJ"."start"
FROM "qti_queries"."__stored_ecoa2egqnj" AS "__STORED_ECOA2EGQNJ";

CREATE VIEW "__qti_queries"."area_mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_ERFE42VRMQ"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_ERFE42VRMQ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_ERFE42VRMQ"."package", "__STORED_ERFE42VRMQ"."path", "__STORED_ERFE42VRMQ"."start"
FROM "qti_queries"."__stored_erfe42vrmq" AS "__STORED_ERFE42VRMQ";

CREATE VIEW "__qti_queries"."aria_bounds" ("max", "min", "package", "path", "start") AS
SELECT "__STORED_MVBVNSP7IW"."max", "__STORED_MVBVNSP7IW"."min", "__STORED_MVBVNSP7IW"."package", "__STORED_MVBVNSP7IW"."path", "__STORED_MVBVNSP7IW"."start"
FROM "qti_queries"."__stored_mvbvnsp7iw" AS "__STORED_MVBVNSP7IW";

CREATE VIEW "__qti_queries"."arity_floor" ("min", "package", "path", "start") AS
SELECT "__STORED_DBUE3GTQ7Y"."min", "__STORED_DBUE3GTQ7Y"."package", "__STORED_DBUE3GTQ7Y"."path", "__STORED_DBUE3GTQ7Y"."start"
FROM "qti_queries"."__stored_dbue3gtq7y" AS "__STORED_DBUE3GTQ7Y";

CREATE VIEW "__qti_queries"."assembled_catalog" ("assembly", "id_digest", "package") AS
SELECT "__STORED_CIFOJCZ66M"."assembly", "__STORED_CIFOJCZ66M"."id_digest", "__STORED_CIFOJCZ66M"."package"
FROM "qti_queries"."__stored_cifojcz66m" AS "__STORED_CIFOJCZ66M";

CREATE VIEW "__qti_queries"."assembled_id" ("assembly", "id_digest", "instance", "owner", "package", "path") AS
SELECT "__STORED_Y4AUHOUJMP"."assembly", "__STORED_Y4AUHOUJMP"."id_digest", "__STORED_Y4AUHOUJMP"."instance", "__STORED_Y4AUHOUJMP"."owner", "__STORED_Y4AUHOUJMP"."package", "__STORED_Y4AUHOUJMP"."path"
FROM "qti_queries"."__stored_y4auhoujmp" AS "__STORED_Y4AUHOUJMP";

CREATE VIEW "__qti_queries"."assembled_name" ("anchor_document", "assembly", "identifier", "package", "path", "start") AS
SELECT "__STORED_QN53TJQKW2"."anchor_document", "__STORED_QN53TJQKW2"."assembly", "__STORED_QN53TJQKW2"."identifier", "__STORED_QN53TJQKW2"."package", "__STORED_QN53TJQKW2"."path", "__STORED_QN53TJQKW2"."start"
FROM "qti_queries"."__stored_qn53tjqkw2" AS "__STORED_QN53TJQKW2";

CREATE VIEW "__qti_queries"."bank_member" ("bank", "identifier", "item", "package") AS
SELECT "__STORED_HABEV7OJSF"."bank", "__STORED_HABEV7OJSF"."identifier", "__STORED_HABEV7OJSF"."item", "__STORED_HABEV7OJSF"."package"
FROM "qti_queries"."__stored_habev7ojsf" AS "__STORED_HABEV7OJSF";

CREATE VIEW "__qti_queries"."base_type_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_OZNE63QZV7"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_OZNE63QZV7"."cardinality" + 1]::"pg_catalog"."text", "__STORED_OZNE63QZV7"."package", "__STORED_OZNE63QZV7"."path", "__STORED_OZNE63QZV7"."start"
FROM "qti_queries"."__stored_ozne63qzv7" AS "__STORED_OZNE63QZV7";

CREATE VIEW "__qti_queries"."binary_math_operator" ("package", "path", "start") AS
SELECT "__STORED_M6G2PJKU75"."package", "__STORED_M6G2PJKU75"."path", "__STORED_M6G2PJKU75"."start"
FROM "qti_queries"."__stored_m6g2pjku75" AS "__STORED_M6G2PJKU75";

CREATE VIEW "__qti_queries"."binding_base_type_node" ("attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_7AQZLCC7PM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7AQZLCC7PM"."attribute" + 1]::"pg_catalog"."text", "__STORED_7AQZLCC7PM"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_7AQZLCC7PM"."base_type" + 1]::"pg_catalog"."text", "__STORED_7AQZLCC7PM"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_7AQZLCC7PM"."cardinality" + 1]::"pg_catalog"."text", "__STORED_7AQZLCC7PM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7AQZLCC7PM"."kind" + 1]::"pg_catalog"."text", "__STORED_7AQZLCC7PM"."package", "__STORED_7AQZLCC7PM"."path", "__STORED_7AQZLCC7PM"."start"
FROM "qti_queries"."__stored_7aqzlcc7pm" AS "__STORED_7AQZLCC7PM";

CREATE VIEW "__qti_queries"."binding_cardinality_node" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_5JLSN6ATH4"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5JLSN6ATH4"."attribute" + 1]::"pg_catalog"."text", "__STORED_5JLSN6ATH4"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_5JLSN6ATH4"."cardinality" + 1]::"pg_catalog"."text", "__STORED_5JLSN6ATH4"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_5JLSN6ATH4"."kind" + 1]::"pg_catalog"."text", "__STORED_5JLSN6ATH4"."package", "__STORED_5JLSN6ATH4"."path", "__STORED_5JLSN6ATH4"."start"
FROM "qti_queries"."__stored_5jlsn6ath4" AS "__STORED_5JLSN6ATH4";

CREATE VIEW "__qti_queries"."bound_range" ("kind", "kind_name", "least_value", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_CNTK6HP7ID"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_CNTK6HP7ID"."kind" + 1]::"pg_catalog"."text", "__STORED_CNTK6HP7ID"."least_value", "__STORED_CNTK6HP7ID"."min_written", "__STORED_CNTK6HP7ID"."most_value", "__STORED_CNTK6HP7ID"."package", "__STORED_CNTK6HP7ID"."path", "__STORED_CNTK6HP7ID"."start"
FROM "qti_queries"."__stored_cntk6hp7id" AS "__STORED_CNTK6HP7ID";

CREATE VIEW "__qti_queries"."bound_variable" ("adaptive", "attribute", "attribute_name", "bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_GSKKU3WQ62"."adaptive", "__STORED_GSKKU3WQ62"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GSKKU3WQ62"."attribute" + 1]::"pg_catalog"."text", "__STORED_GSKKU3WQ62"."bytes", "__STORED_GSKKU3WQ62"."identifier", "__STORED_GSKKU3WQ62"."package", "__STORED_GSKKU3WQ62"."path", "__STORED_GSKKU3WQ62"."start"
FROM "qti_queries"."__stored_gskku3wq62" AS "__STORED_GSKKU3WQ62";

CREATE VIEW "__qti_queries"."bounded_selection" ("package", "path", "section") AS
SELECT "__STORED_MKM5IQFYJV"."package", "__STORED_MKM5IQFYJV"."path", "__STORED_MKM5IQFYJV"."section"
FROM "qti_queries"."__stored_mkm5iqfyjv" AS "__STORED_MKM5IQFYJV";

CREATE VIEW "__qti_queries"."branch_resolution" ("assembly", "instance", "package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_T3XLMGKILE"."assembly", "__STORED_T3XLMGKILE"."instance", "__STORED_T3XLMGKILE"."package", "__STORED_T3XLMGKILE"."path", "__STORED_T3XLMGKILE"."source", "__STORED_T3XLMGKILE"."source_end", "__STORED_T3XLMGKILE"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_T3XLMGKILE"."source_kind" + 1]::"pg_catalog"."text", "__STORED_T3XLMGKILE"."start", "__STORED_T3XLMGKILE"."target"
FROM "qti_queries"."__stored_t3xlmgkile" AS "__STORED_T3XLMGKILE";

CREATE VIEW "__qti_queries"."cell_token" ("package", "path", "start", "table", "token_digest") AS
SELECT "__STORED_Q6NIM76X54"."package", "__STORED_Q6NIM76X54"."path", "__STORED_Q6NIM76X54"."start", "__STORED_Q6NIM76X54"."table", "__STORED_Q6NIM76X54"."token_digest"
FROM "qti_queries"."__stored_q6nim76x54" AS "__STORED_Q6NIM76X54";

CREATE VIEW "__qti_queries"."choice_interaction" ("interaction", "interaction_path", "package", "path", "start") AS
SELECT "__STORED_ZKCDE2UFTU"."interaction", "__STORED_ZKCDE2UFTU"."interaction_path", "__STORED_ZKCDE2UFTU"."package", "__STORED_ZKCDE2UFTU"."path", "__STORED_ZKCDE2UFTU"."start"
FROM "qti_queries"."__stored_zkcde2uftu" AS "__STORED_ZKCDE2UFTU";

CREATE VIEW "__qti_queries"."choice_node" ("identifier", "kind", "kind_name", "nearest", "package", "path", "start") AS
SELECT "__STORED_7XBITN7NLW"."identifier", "__STORED_7XBITN7NLW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7XBITN7NLW"."kind" + 1]::"pg_catalog"."text", "__STORED_7XBITN7NLW"."nearest", "__STORED_7XBITN7NLW"."package", "__STORED_7XBITN7NLW"."path", "__STORED_7XBITN7NLW"."start"
FROM "qti_queries"."__stored_7xbitn7nlw" AS "__STORED_7XBITN7NLW";

CREATE VIEW "__qti_queries"."choice_or_hottext" ("identifier", "package", "path", "start") AS
SELECT "__STORED_JRJROHKIDN"."identifier", "__STORED_JRJROHKIDN"."package", "__STORED_JRJROHKIDN"."path", "__STORED_JRJROHKIDN"."start"
FROM "qti_queries"."__stored_jrjrohkidn" AS "__STORED_JRJROHKIDN";

CREATE VIEW "__qti_queries"."choice_space_name" ("identifier", "package", "path", "start") AS
SELECT "__STORED_RWITJZAZWV"."identifier", "__STORED_RWITJZAZWV"."package", "__STORED_RWITJZAZWV"."path", "__STORED_RWITJZAZWV"."start"
FROM "qti_queries"."__stored_rwitjzazwv" AS "__STORED_RWITJZAZWV";

CREATE VIEW "__qti_queries"."cn_count" ("package", "path", "start", "type", "type_name", "parts") AS
SELECT "__STORED_L3EKLZN6EB"."package", "__STORED_L3EKLZN6EB"."path", "__STORED_L3EKLZN6EB"."start", "__STORED_L3EKLZN6EB"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_L3EKLZN6EB"."type" + 1]::"pg_catalog"."text", "__STORED_L3EKLZN6EB"."parts"
FROM "qti_queries"."__stored_l3eklzn6eb" AS "__STORED_L3EKLZN6EB";

CREATE VIEW "__qti_queries"."context_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_GISQNNURO2"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GISQNNURO2"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_GISQNNURO2"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GISQNNURO2"."attribute" + 1]::"pg_catalog"."text", "__STORED_GISQNNURO2"."bytes", "__STORED_GISQNNURO2"."identifier", "__STORED_GISQNNURO2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GISQNNURO2"."kind" + 1]::"pg_catalog"."text", "__STORED_GISQNNURO2"."package", "__STORED_GISQNNURO2"."path", "__STORED_GISQNNURO2"."start"
FROM "qti_queries"."__stored_gisqnnuro2" AS "__STORED_GISQNNURO2";

CREATE VIEW "__qti_queries"."copied_id" ("anchor_document", "assembly", "id_digest", "package") AS
SELECT "__STORED_2ASP5ILMME"."anchor_document", "__STORED_2ASP5ILMME"."assembly", "__STORED_2ASP5ILMME"."id_digest", "__STORED_2ASP5ILMME"."package"
FROM "qti_queries"."__stored_2asp5ilmme" AS "__STORED_2ASP5ILMME";

CREATE VIEW "__qti_queries"."count_bound" ("max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_WFNDWIODRJ"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_WFNDWIODRJ"."max_name" + 1]::"pg_catalog"."text", "__STORED_WFNDWIODRJ"."max_written", "__STORED_WFNDWIODRJ"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_WFNDWIODRJ"."min_name" + 1]::"pg_catalog"."text", "__STORED_WFNDWIODRJ"."min_written", "__STORED_WFNDWIODRJ"."package", "__STORED_WFNDWIODRJ"."path", "__STORED_WFNDWIODRJ"."start"
FROM "qti_queries"."__stored_wfndwiodrj" AS "__STORED_WFNDWIODRJ";

CREATE VIEW "__qti_queries"."count_bound_node" ("kind", "kind_name", "max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_PTORTRGCWY"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_PTORTRGCWY"."kind" + 1]::"pg_catalog"."text", "__STORED_PTORTRGCWY"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_PTORTRGCWY"."max_name" + 1]::"pg_catalog"."text", "__STORED_PTORTRGCWY"."max_written", "__STORED_PTORTRGCWY"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_PTORTRGCWY"."min_name" + 1]::"pg_catalog"."text", "__STORED_PTORTRGCWY"."min_written", "__STORED_PTORTRGCWY"."package", "__STORED_PTORTRGCWY"."path", "__STORED_PTORTRGCWY"."start"
FROM "qti_queries"."__stored_ptortrgcwy" AS "__STORED_PTORTRGCWY";

CREATE VIEW "__qti_queries"."declaration_table" ("declaration", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_VPDOMSQ6WG"."declaration", "__STORED_VPDOMSQ6WG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_VPDOMSQ6WG"."kind" + 1]::"pg_catalog"."text", "__STORED_VPDOMSQ6WG"."package", "__STORED_VPDOMSQ6WG"."path"
FROM "qti_queries"."__stored_vpdomsq6wg" AS "__STORED_VPDOMSQ6WG";

CREATE VIEW "__qti_queries"."declared_placement" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_GYGHEXRLDI"."assembly", "__STORED_GYGHEXRLDI"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GYGHEXRLDI"."attribute" + 1]::"pg_catalog"."text", "__STORED_GYGHEXRLDI"."instance", "__STORED_GYGHEXRLDI"."package", "__STORED_GYGHEXRLDI"."path", "__STORED_GYGHEXRLDI"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_GYGHEXRLDI"."resolution" + 1]::"pg_catalog"."text", "__STORED_GYGHEXRLDI"."start"
FROM "qti_queries"."__stored_gyghexrldi" AS "__STORED_GYGHEXRLDI";

CREATE VIEW "__qti_queries"."deliverable_test" ("package", "path", "start", "test") AS
SELECT "__STORED_QENGECXQPG"."package", "__STORED_QENGECXQPG"."path", "__STORED_QENGECXQPG"."start", "__STORED_QENGECXQPG"."test"
FROM "qti_queries"."__stored_qengecxqpg" AS "__STORED_QENGECXQPG";

CREATE VIEW "__qti_queries"."dependency" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_UMMN63LGBK"."package", "__STORED_UMMN63LGBK"."start", "__STORED_UMMN63LGBK"."value", "__STORED_UMMN63LGBK"."value_digest"
FROM "qti_queries"."__stored_ummn63lgbk" AS "__STORED_UMMN63LGBK";

CREATE VIEW "__qti_queries"."dependency_resolved" ("package", "resource", "start", "target") AS
SELECT "__STORED_QLU4NBXX74"."package", "__STORED_QLU4NBXX74"."resource", "__STORED_QLU4NBXX74"."start", "__STORED_QLU4NBXX74"."target"
FROM "qti_queries"."__stored_qlu4nbxx74" AS "__STORED_QLU4NBXX74";

CREATE VIEW "__qti_queries"."described_assembled_lang" ("assembly", "form", "general", "instance", "package", "path", "value") AS
SELECT "__STORED_HY4WXHY6CH"."assembly", "__STORED_HY4WXHY6CH"."form", "__STORED_HY4WXHY6CH"."general", "__STORED_HY4WXHY6CH"."instance", "__STORED_HY4WXHY6CH"."package", "__STORED_HY4WXHY6CH"."path", "__STORED_HY4WXHY6CH"."value"
FROM "qti_queries"."__stored_hy4wxhy6ch" AS "__STORED_HY4WXHY6CH";

CREATE VIEW "__qti_queries"."described_lang" ("document", "form", "general", "package", "path", "value") AS
SELECT "__STORED_GBZKOBPC4L"."document", "__STORED_GBZKOBPC4L"."form", "__STORED_GBZKOBPC4L"."general", "__STORED_GBZKOBPC4L"."package", "__STORED_GBZKOBPC4L"."path", "__STORED_GBZKOBPC4L"."value"
FROM "qti_queries"."__stored_gbzkobpc4l" AS "__STORED_GBZKOBPC4L";

CREATE VIEW "__qti_queries"."entry_file_target" ("package", "target") AS
SELECT "__STORED_TGYGRIT4KH"."package", "__STORED_TGYGRIT4KH"."target"
FROM "qti_queries"."__stored_tgygrit4kh" AS "__STORED_TGYGRIT4KH";

CREATE VIEW "__qti_queries"."expression" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_MUNX65CC55"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_MUNX65CC55"."language" + 1]::"pg_catalog"."text", "__STORED_MUNX65CC55"."package", "__STORED_MUNX65CC55"."path", "__STORED_MUNX65CC55"."start"
FROM "qti_queries"."__stored_munx65cc55" AS "__STORED_MUNX65CC55";

CREATE VIEW "__qti_queries"."expression_attribute" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_PXCVUVOQZ4"."assembly", "__STORED_PXCVUVOQZ4"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_PXCVUVOQZ4"."base_type" + 1]::"pg_catalog"."text", "__STORED_PXCVUVOQZ4"."instance", "__STORED_PXCVUVOQZ4"."package", "__STORED_PXCVUVOQZ4"."path", "__STORED_PXCVUVOQZ4"."start"
FROM "qti_queries"."__stored_pxcvuvoqz4" AS "__STORED_PXCVUVOQZ4";

CREATE VIEW "__qti_queries"."expression_node" ("kind", "kind_name", "language", "language_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_MWEI5VNAR5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MWEI5VNAR5"."kind" + 1]::"pg_catalog"."text", "__STORED_MWEI5VNAR5"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_MWEI5VNAR5"."language" + 1]::"pg_catalog"."text", "__STORED_MWEI5VNAR5"."package", "__STORED_MWEI5VNAR5"."parent", "__STORED_MWEI5VNAR5"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MWEI5VNAR5"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_MWEI5VNAR5"."path", "__STORED_MWEI5VNAR5"."start"
FROM "qti_queries"."__stored_mwei5vnar5" AS "__STORED_MWEI5VNAR5";

CREATE VIEW "__qti_queries"."expression_operand" ("operator", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_AOTET57JIN"."operator", "__STORED_AOTET57JIN"."operator_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_AOTET57JIN"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_AOTET57JIN"."package", "__STORED_AOTET57JIN"."path", "__STORED_AOTET57JIN"."rank", "__STORED_AOTET57JIN"."start"
FROM "qti_queries"."__stored_aotet57jin" AS "__STORED_AOTET57JIN";

CREATE VIEW "__qti_queries"."feedback_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_2OQYGMFHJP"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2OQYGMFHJP"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_2OQYGMFHJP"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2OQYGMFHJP"."attribute" + 1]::"pg_catalog"."text", "__STORED_2OQYGMFHJP"."bytes", "__STORED_2OQYGMFHJP"."identifier", "__STORED_2OQYGMFHJP"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2OQYGMFHJP"."kind" + 1]::"pg_catalog"."text", "__STORED_2OQYGMFHJP"."package", "__STORED_2OQYGMFHJP"."path", "__STORED_2OQYGMFHJP"."start"
FROM "qti_queries"."__stored_2oqygmfhjp" AS "__STORED_2OQYGMFHJP";

CREATE VIEW "__qti_queries"."feedback_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_A73JGPC7X5"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_A73JGPC7X5"."attribute" + 1]::"pg_catalog"."text", "__STORED_A73JGPC7X5"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_A73JGPC7X5"."base_type" + 1]::"pg_catalog"."text", "__STORED_A73JGPC7X5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_A73JGPC7X5"."kind" + 1]::"pg_catalog"."text", "__STORED_A73JGPC7X5"."package", "__STORED_A73JGPC7X5"."path", "__STORED_A73JGPC7X5"."start"
FROM "qti_queries"."__stored_a73jgpc7x5" AS "__STORED_A73JGPC7X5";

CREATE VIEW "__qti_queries"."feedback_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_Q3GTNPK5A5"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Q3GTNPK5A5"."attribute" + 1]::"pg_catalog"."text", "__STORED_Q3GTNPK5A5"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_Q3GTNPK5A5"."cardinality" + 1]::"pg_catalog"."text", "__STORED_Q3GTNPK5A5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_Q3GTNPK5A5"."kind" + 1]::"pg_catalog"."text", "__STORED_Q3GTNPK5A5"."package", "__STORED_Q3GTNPK5A5"."path", "__STORED_Q3GTNPK5A5"."start"
FROM "qti_queries"."__stored_q3gtnpk5a5" AS "__STORED_Q3GTNPK5A5";

CREATE VIEW "__qti_queries"."field_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_XWGQOG24QB"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_XWGQOG24QB"."base_type" + 1]::"pg_catalog"."text", "__STORED_XWGQOG24QB"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_XWGQOG24QB"."cardinality" + 1]::"pg_catalog"."text", "__STORED_XWGQOG24QB"."package", "__STORED_XWGQOG24QB"."path", "__STORED_XWGQOG24QB"."start", "__STORED_XWGQOG24QB"."text"
FROM "qti_queries"."__stored_xwgqog24qb" AS "__STORED_XWGQOG24QB";

CREATE VIEW "__qti_queries"."filtered_section" ("assembly", "instance", "package", "path", "section", "section_path", "start") AS
SELECT "__STORED_U45FYAZTKC"."assembly", "__STORED_U45FYAZTKC"."instance", "__STORED_U45FYAZTKC"."package", "__STORED_U45FYAZTKC"."path", "__STORED_U45FYAZTKC"."section", "__STORED_U45FYAZTKC"."section_path", "__STORED_U45FYAZTKC"."start"
FROM "qti_queries"."__stored_u45fyaztkc" AS "__STORED_U45FYAZTKC";

CREATE VIEW "__qti_queries"."first_leaf" ("first", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_UHWC654V3L"."first", "__STORED_UHWC654V3L"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_UHWC654V3L"."kind" + 1]::"pg_catalog"."text", "__STORED_UHWC654V3L"."package", "__STORED_UHWC654V3L"."path", "__STORED_UHWC654V3L"."start"
FROM "qti_queries"."__stored_uhwc654v3l" AS "__STORED_UHWC654V3L";

CREATE VIEW "__qti_queries"."forbidden_resource_type" ("package", "path", "type") AS
SELECT "__STORED_EZWERRKZJD"."package", "__STORED_EZWERRKZJD"."path", "__STORED_EZWERRKZJD"."type"
FROM "qti_queries"."__stored_ezwerrkzjd" AS "__STORED_EZWERRKZJD";

CREATE VIEW "__qti_queries"."forward_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_D7T37G4OH4"."assembly", "__STORED_D7T37G4OH4"."instance", "__STORED_D7T37G4OH4"."package", "__STORED_D7T37G4OH4"."start"
FROM "qti_queries"."__stored_d7t37g4oh4" AS "__STORED_D7T37G4OH4";

CREATE VIEW "__qti_queries"."free_mapping_target" ("package", "path", "start") AS
SELECT "__STORED_VFS2QUCFUE"."package", "__STORED_VFS2QUCFUE"."path", "__STORED_VFS2QUCFUE"."start"
FROM "qti_queries"."__stored_vfs2qucfue" AS "__STORED_VFS2QUCFUE";

CREATE VIEW "__qti_queries"."head_document" ("package", "path") AS
SELECT "__STORED_75KV7J7DUQ"."package", "__STORED_75KV7J7DUQ"."path"
FROM "qti_queries"."__stored_75kv7j7duq" AS "__STORED_75KV7J7DUQ";

CREATE VIEW "__qti_queries"."head_qualifier_pair" ("head", "head_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_ZZEWLLJ4YI"."head", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZZEWLLJ4YI"."head" + 1]::"pg_catalog"."text", "__STORED_ZZEWLLJ4YI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZZEWLLJ4YI"."kind" + 1]::"pg_catalog"."text", "__STORED_ZZEWLLJ4YI"."package", "__STORED_ZZEWLLJ4YI"."path", "__STORED_ZZEWLLJ4YI"."start"
FROM "qti_queries"."__stored_zzewllj4yi" AS "__STORED_ZZEWLLJ4YI";

CREATE VIEW "__qti_queries"."held_type" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "held_base", "held_base_name", "held_cardinality", "held_cardinality_name", "identifier", "instance", "kind", "kind_name", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_U5G6VSKB3F"."assembly", "__STORED_U5G6VSKB3F"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_U5G6VSKB3F"."base_type" + 1]::"pg_catalog"."text", "__STORED_U5G6VSKB3F"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_U5G6VSKB3F"."cardinality" + 1]::"pg_catalog"."text", "__STORED_U5G6VSKB3F"."held_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_U5G6VSKB3F"."held_base" + 1]::"pg_catalog"."text", "__STORED_U5G6VSKB3F"."held_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_U5G6VSKB3F"."held_cardinality" + 1]::"pg_catalog"."text", "__STORED_U5G6VSKB3F"."identifier", "__STORED_U5G6VSKB3F"."instance", "__STORED_U5G6VSKB3F"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_U5G6VSKB3F"."kind" + 1]::"pg_catalog"."text", "__STORED_U5G6VSKB3F"."package", "__STORED_U5G6VSKB3F"."path", "__STORED_U5G6VSKB3F"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_U5G6VSKB3F"."resolution" + 1]::"pg_catalog"."text", "__STORED_U5G6VSKB3F"."start"
FROM "qti_queries"."__stored_u5g6vskb3f" AS "__STORED_U5G6VSKB3F";

CREATE VIEW "__qti_queries"."hotspot_node" ("area", "elements", "kind", "kind_name", "package", "parent_element_children", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_GBT2RHP5WM"."area", "__STORED_GBT2RHP5WM"."elements", "__STORED_GBT2RHP5WM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GBT2RHP5WM"."kind" + 1]::"pg_catalog"."text", "__STORED_GBT2RHP5WM"."package", "__STORED_GBT2RHP5WM"."parent_element_children", "__STORED_GBT2RHP5WM"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GBT2RHP5WM"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_GBT2RHP5WM"."path", "__STORED_GBT2RHP5WM"."start"
FROM "qti_queries"."__stored_gbt2rhp5wm" AS "__STORED_GBT2RHP5WM";

CREATE VIEW "__qti_queries"."hottext_node" ("nearest", "nearest_kind", "nearest_kind_name", "nearest_path", "package", "path", "start") AS
SELECT "__STORED_GSOZYADYHX"."nearest", "__STORED_GSOZYADYHX"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GSOZYADYHX"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_GSOZYADYHX"."nearest_path", "__STORED_GSOZYADYHX"."package", "__STORED_GSOZYADYHX"."path", "__STORED_GSOZYADYHX"."start"
FROM "qti_queries"."__stored_gsozyadyhx" AS "__STORED_GSOZYADYHX";

CREATE VIEW "__qti_queries"."id_binding" ("id_digest", "owner", "package", "path") AS
SELECT "__STORED_4FS2GEU74U"."id_digest", "__STORED_4FS2GEU74U"."owner", "__STORED_4FS2GEU74U"."package", "__STORED_4FS2GEU74U"."path"
FROM "qti_queries"."__stored_4fs2geu74u" AS "__STORED_4FS2GEU74U";

CREATE VIEW "__qti_queries"."idref_target" ("assembled", "id_digest", "package", "path") AS
SELECT "__STORED_6UFFRDN5UO"."assembled", "__STORED_6UFFRDN5UO"."id_digest", "__STORED_6UFFRDN5UO"."package", "__STORED_6UFFRDN5UO"."path"
FROM "qti_queries"."__stored_6uffrdn5uo" AS "__STORED_6UFFRDN5UO";

CREATE VIEW "__qti_queries"."instance_document" ("document", "package") AS
SELECT "__STORED_A67PVMMX6U"."document", "__STORED_A67PVMMX6U"."package"
FROM "qti_queries"."__stored_a67pvmmx6u" AS "__STORED_A67PVMMX6U";

CREATE VIEW "__qti_queries"."integer_aggregate" ("assembly", "instance", "operator", "operator_base", "operator_base_name", "package", "path") AS
SELECT "__STORED_7VRW4YKW77"."assembly", "__STORED_7VRW4YKW77"."instance", "__STORED_7VRW4YKW77"."operator", "__STORED_7VRW4YKW77"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_7VRW4YKW77"."operator_base" + 1]::"pg_catalog"."text", "__STORED_7VRW4YKW77"."package", "__STORED_7VRW4YKW77"."path"
FROM "qti_queries"."__stored_7vrw4ykw77" AS "__STORED_7VRW4YKW77";

CREATE VIEW "__qti_queries"."interaction_node" ("kind", "kind_name", "module_forms", "package", "path", "start") AS
SELECT "__STORED_LVADHQDTNU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LVADHQDTNU"."kind" + 1]::"pg_catalog"."text", "__STORED_LVADHQDTNU"."module_forms", "__STORED_LVADHQDTNU"."package", "__STORED_LVADHQDTNU"."path", "__STORED_LVADHQDTNU"."start"
FROM "qti_queries"."__stored_lvadhqdtnu" AS "__STORED_LVADHQDTNU";

CREATE VIEW "__qti_queries"."interpolated_lookup" ("assembly", "declaration", "instance", "package", "path", "start") AS
SELECT "__STORED_FRLLXNXHA4"."assembly", "__STORED_FRLLXNXHA4"."declaration", "__STORED_FRLLXNXHA4"."instance", "__STORED_FRLLXNXHA4"."package", "__STORED_FRLLXNXHA4"."path", "__STORED_FRLLXNXHA4"."start"
FROM "qti_queries"."__stored_frllxnxha4" AS "__STORED_FRLLXNXHA4";

CREATE VIEW "__qti_queries"."item_mapping" ("item", "package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_3CUVPTEO75"."item", "__STORED_3CUVPTEO75"."package", "__STORED_3CUVPTEO75"."path", "__STORED_3CUVPTEO75"."ref", "__STORED_3CUVPTEO75"."source", "__STORED_3CUVPTEO75"."start", "__STORED_3CUVPTEO75"."target"
FROM "qti_queries"."__stored_3cuvpteo75" AS "__STORED_3CUVPTEO75";

CREATE VIEW "__qti_queries"."item_mode" ("adaptive", "package", "path") AS
SELECT "__STORED_7IYKXK6E3U"."adaptive", "__STORED_7IYKXK6E3U"."package", "__STORED_7IYKXK6E3U"."path"
FROM "qti_queries"."__stored_7iykxk6e3u" AS "__STORED_7IYKXK6E3U";

CREATE VIEW "__qti_queries"."item_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start", "variable") AS
SELECT "__STORED_TUH73XXQTE"."assembly", "__STORED_TUH73XXQTE"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TUH73XXQTE"."attribute" + 1]::"pg_catalog"."text", "__STORED_TUH73XXQTE"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_TUH73XXQTE"."base_type" + 1]::"pg_catalog"."text", "__STORED_TUH73XXQTE"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_TUH73XXQTE"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TUH73XXQTE"."instance", "__STORED_TUH73XXQTE"."package", "__STORED_TUH73XXQTE"."path", "__STORED_TUH73XXQTE"."start", "__STORED_TUH73XXQTE"."variable"
FROM "qti_queries"."__stored_tuh73xxqte" AS "__STORED_TUH73XXQTE";

CREATE VIEW "__qti_queries"."item_ref_category" ("category", "package", "path", "start") AS
SELECT "__STORED_USRVK6VD4F"."category", "__STORED_USRVK6VD4F"."package", "__STORED_USRVK6VD4F"."path", "__STORED_USRVK6VD4F"."start"
FROM "qti_queries"."__stored_usrvk6vd4f" AS "__STORED_USRVK6VD4F";

CREATE VIEW "__qti_queries"."item_ref_section" ("identifier", "package", "path", "section", "start") AS
SELECT "__STORED_KB7EKLSBEJ"."identifier", "__STORED_KB7EKLSBEJ"."package", "__STORED_KB7EKLSBEJ"."path", "__STORED_KB7EKLSBEJ"."section", "__STORED_KB7EKLSBEJ"."start"
FROM "qti_queries"."__stored_kb7eklsbej" AS "__STORED_KB7EKLSBEJ";

CREATE VIEW "__qti_queries"."item_ref_table" ("package", "path", "start", "table", "table_name", "variable") AS
SELECT "__STORED_JCYZ37NYHR"."package", "__STORED_JCYZ37NYHR"."path", "__STORED_JCYZ37NYHR"."start", "__STORED_JCYZ37NYHR"."table", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JCYZ37NYHR"."table" + 1]::"pg_catalog"."text", "__STORED_JCYZ37NYHR"."variable"
FROM "qti_queries"."__stored_jcyz37nyhr" AS "__STORED_JCYZ37NYHR";

CREATE VIEW "__qti_queries"."item_ref_target" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_XN25C6DS5X"."package", "__STORED_XN25C6DS5X"."path", "__STORED_XN25C6DS5X"."start", "__STORED_XN25C6DS5X"."target", "__STORED_XN25C6DS5X"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_XN25C6DS5X"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_xn25c6ds5x" AS "__STORED_XN25C6DS5X";

CREATE VIEW "__qti_queries"."item_scoped_reading" ("assembly", "package", "path", "start") AS
SELECT "__STORED_E5GZ7ZT6EJ"."assembly", "__STORED_E5GZ7ZT6EJ"."package", "__STORED_E5GZ7ZT6EJ"."path", "__STORED_E5GZ7ZT6EJ"."start"
FROM "qti_queries"."__stored_e5gz7zt6ej" AS "__STORED_E5GZ7ZT6EJ";

CREATE VIEW "__qti_queries"."item_template_default" ("item", "package", "path", "ref", "start", "template") AS
SELECT "__STORED_IO5TLFRUPH"."item", "__STORED_IO5TLFRUPH"."package", "__STORED_IO5TLFRUPH"."path", "__STORED_IO5TLFRUPH"."ref", "__STORED_IO5TLFRUPH"."start", "__STORED_IO5TLFRUPH"."template"
FROM "qti_queries"."__stored_io5tlfruph" AS "__STORED_IO5TLFRUPH";

CREATE VIEW "__qti_queries"."judged_placed_idref" ("assembly", "id_digest", "package") AS
SELECT "__STORED_ZDJ4MEMGRT"."assembly", "__STORED_ZDJ4MEMGRT"."id_digest", "__STORED_ZDJ4MEMGRT"."package"
FROM "qti_queries"."__stored_zdj4memgrt" AS "__STORED_ZDJ4MEMGRT";

CREATE VIEW "__qti_queries"."known_operand_base" ("assembly", "base_type", "base_type_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_ILFSHKYAIF"."assembly", "__STORED_ILFSHKYAIF"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ILFSHKYAIF"."base_type" + 1]::"pg_catalog"."text", "__STORED_ILFSHKYAIF"."instance", "__STORED_ILFSHKYAIF"."operator", "__STORED_ILFSHKYAIF"."package", "__STORED_ILFSHKYAIF"."path"
FROM "qti_queries"."__stored_ilfshkyaif" AS "__STORED_ILFSHKYAIF";

CREATE VIEW "__qti_queries"."known_operand_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_GTC5SHTSON"."assembly", "__STORED_GTC5SHTSON"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_GTC5SHTSON"."cardinality" + 1]::"pg_catalog"."text", "__STORED_GTC5SHTSON"."instance", "__STORED_GTC5SHTSON"."operator", "__STORED_GTC5SHTSON"."package", "__STORED_GTC5SHTSON"."path"
FROM "qti_queries"."__stored_gtc5shtson" AS "__STORED_GTC5SHTSON";

CREATE VIEW "__qti_queries"."label_use" ("package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_MHY4Y5D2AY"."package", "__STORED_MHY4Y5D2AY"."path", "__STORED_MHY4Y5D2AY"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MHY4Y5D2AY"."root_kind" + 1]::"pg_catalog"."text", "__STORED_MHY4Y5D2AY"."start"
FROM "qti_queries"."__stored_mhy4y5d2ay" AS "__STORED_MHY4Y5D2AY";

CREATE VIEW "__qti_queries"."late_submission" ("package", "path", "scope") AS
SELECT "__STORED_ZFBJJEK66H"."package", "__STORED_ZFBJJEK66H"."path", "__STORED_ZFBJJEK66H"."scope"
FROM "qti_queries"."__stored_zfbjjek66h" AS "__STORED_ZFBJJEK66H";

CREATE VIEW "__qti_queries"."least_choice_bound" ("choices", "kind", "kind_name", "least_value", "min_written", "package", "path", "start") AS
SELECT "__STORED_TB25OIKEYH"."choices", "__STORED_TB25OIKEYH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TB25OIKEYH"."kind" + 1]::"pg_catalog"."text", "__STORED_TB25OIKEYH"."least_value", "__STORED_TB25OIKEYH"."min_written", "__STORED_TB25OIKEYH"."package", "__STORED_TB25OIKEYH"."path", "__STORED_TB25OIKEYH"."start"
FROM "qti_queries"."__stored_tb25oikeyh" AS "__STORED_TB25OIKEYH";

CREATE VIEW "__qti_queries"."least_one_apply" ("apply", "package", "path") AS
SELECT "__STORED_3XJVLA2R2G"."apply", "__STORED_3XJVLA2R2G"."package", "__STORED_3XJVLA2R2G"."path"
FROM "qti_queries"."__stored_3xjvla2r2g" AS "__STORED_3XJVLA2R2G";

CREATE VIEW "__qti_queries"."least_two_apply" ("apply", "package", "path") AS
SELECT "__STORED_ZCZGG2KPI4"."apply", "__STORED_ZCZGG2KPI4"."package", "__STORED_ZCZGG2KPI4"."path"
FROM "qti_queries"."__stored_zczgg2kpi4" AS "__STORED_ZCZGG2KPI4";

CREATE VIEW "__qti_queries"."link_reading" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_CIMH6RRD6Q"."assembly", "__STORED_CIMH6RRD6Q"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_CIMH6RRD6Q"."attribute" + 1]::"pg_catalog"."text", "__STORED_CIMH6RRD6Q"."package", "__STORED_CIMH6RRD6Q"."path", "__STORED_CIMH6RRD6Q"."scope", "__STORED_CIMH6RRD6Q"."scope_instance", "__STORED_CIMH6RRD6Q"."scope_path", "__STORED_CIMH6RRD6Q"."start", "__STORED_CIMH6RRD6Q"."variable"
FROM "qti_queries"."__stored_cimh6rrd6q" AS "__STORED_CIMH6RRD6Q";

CREATE VIEW "__qti_queries"."listed_identifier" ("package", "path", "record") AS
SELECT "__STORED_YGOV4VDUQN"."package", "__STORED_YGOV4VDUQN"."path", "__STORED_YGOV4VDUQN"."record"
FROM "qti_queries"."__stored_ygov4vduqn" AS "__STORED_YGOV4VDUQN";

CREATE VIEW "__qti_queries"."listed_lang" ("general", "lang", "package", "path") AS
SELECT "__STORED_EK4Z5OGZFC"."general", "__STORED_EK4Z5OGZFC"."lang", "__STORED_EK4Z5OGZFC"."package", "__STORED_EK4Z5OGZFC"."path"
FROM "qti_queries"."__stored_ek4z5ogzfc" AS "__STORED_EK4Z5OGZFC";

CREATE VIEW "__qti_queries"."listed_title" ("package", "path", "record") AS
SELECT "__STORED_66RPUG62PJ"."package", "__STORED_66RPUG62PJ"."path", "__STORED_66RPUG62PJ"."record"
FROM "qti_queries"."__stored_66rpug62pj" AS "__STORED_66RPUG62PJ";

CREATE VIEW "__qti_queries"."lookup_table_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_OKDOKO2H4Z"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_OKDOKO2H4Z"."cardinality" + 1]::"pg_catalog"."text", "__STORED_OKDOKO2H4Z"."package", "__STORED_OKDOKO2H4Z"."path", "__STORED_OKDOKO2H4Z"."start"
FROM "qti_queries"."__stored_okdoko2h4z" AS "__STORED_OKDOKO2H4Z";

CREATE VIEW "__qti_queries"."lookup_value_type" ("base_type", "base_type_name", "package", "path", "start", "value") AS
SELECT "__STORED_Q5HGBGV62X"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_Q5HGBGV62X"."base_type" + 1]::"pg_catalog"."text", "__STORED_Q5HGBGV62X"."package", "__STORED_Q5HGBGV62X"."path", "__STORED_Q5HGBGV62X"."start", "__STORED_Q5HGBGV62X"."value"
FROM "qti_queries"."__stored_q5hgbgv62x" AS "__STORED_Q5HGBGV62X";

CREATE VIEW "__qti_queries"."map_key_type" ("base_type", "base_type_name", "key", "package", "path", "start") AS
SELECT "__STORED_FQX6JV3VXB"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_FQX6JV3VXB"."base_type" + 1]::"pg_catalog"."text", "__STORED_FQX6JV3VXB"."key", "__STORED_FQX6JV3VXB"."package", "__STORED_FQX6JV3VXB"."path", "__STORED_FQX6JV3VXB"."start"
FROM "qti_queries"."__stored_fqx6jv3vxb" AS "__STORED_FQX6JV3VXB";

CREATE VIEW "__qti_queries"."mapped_response_declaration" ("package", "path") AS
SELECT "__STORED_UHOOAUGX47"."package", "__STORED_UHOOAUGX47"."path"
FROM "qti_queries"."__stored_uhooaugx47" AS "__STORED_UHOOAUGX47";

CREATE VIEW "__qti_queries"."mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_6MRHUHXWUA"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_6MRHUHXWUA"."base_type" + 1]::"pg_catalog"."text", "__STORED_6MRHUHXWUA"."package", "__STORED_6MRHUHXWUA"."path", "__STORED_6MRHUHXWUA"."start"
FROM "qti_queries"."__stored_6mrhuhxwua" AS "__STORED_6MRHUHXWUA";

CREATE VIEW "__qti_queries"."mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_6UCRJPH6DS"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_6UCRJPH6DS"."cardinality" + 1]::"pg_catalog"."text", "__STORED_6UCRJPH6DS"."package", "__STORED_6UCRJPH6DS"."path", "__STORED_6UCRJPH6DS"."start"
FROM "qti_queries"."__stored_6ucrjph6ds" AS "__STORED_6UCRJPH6DS";

CREATE VIEW "__qti_queries"."mastery_ceiling" ("mastery_value", "normal_maximum", "package", "path", "start") AS
SELECT "__STORED_BATL2EPUHR"."mastery_value", "__STORED_BATL2EPUHR"."normal_maximum", "__STORED_BATL2EPUHR"."package", "__STORED_BATL2EPUHR"."path", "__STORED_BATL2EPUHR"."start"
FROM "qti_queries"."__stored_batl2epuhr" AS "__STORED_BATL2EPUHR";

CREATE VIEW "__qti_queries"."mastery_floor" ("mastery_value", "normal_minimum", "package", "path", "start") AS
SELECT "__STORED_G4MBW6TXJQ"."mastery_value", "__STORED_G4MBW6TXJQ"."normal_minimum", "__STORED_G4MBW6TXJQ"."package", "__STORED_G4MBW6TXJQ"."path", "__STORED_G4MBW6TXJQ"."start"
FROM "qti_queries"."__stored_g4mbw6txjq" AS "__STORED_G4MBW6TXJQ";

CREATE VIEW "__qti_queries"."matched_identifier" ("package", "path", "record") AS
SELECT "__STORED_FPORI24RT3"."package", "__STORED_FPORI24RT3"."path", "__STORED_FPORI24RT3"."record"
FROM "qti_queries"."__stored_fpori24rt3" AS "__STORED_FPORI24RT3";

CREATE VIEW "__qti_queries"."matched_title" ("package", "path", "record") AS
SELECT "__STORED_UXNJUZKO54"."package", "__STORED_UXNJUZKO54"."path", "__STORED_UXNJUZKO54"."record"
FROM "qti_queries"."__stored_uxnjuzko54" AS "__STORED_UXNJUZKO54";

CREATE VIEW "__qti_queries"."math_operand" ("name", "operator", "package", "path", "rank") AS
SELECT "__STORED_FNS4SC5J3U"."name", "__STORED_FNS4SC5J3U"."operator", "__STORED_FNS4SC5J3U"."package", "__STORED_FNS4SC5J3U"."path", "__STORED_FNS4SC5J3U"."rank"
FROM "qti_queries"."__stored_fns4sc5j3u" AS "__STORED_FNS4SC5J3U";

CREATE VIEW "__qti_queries"."max_attempts" ("attempts", "package", "path", "scope") AS
SELECT "__STORED_4B3U2PGOME"."attempts", "__STORED_4B3U2PGOME"."package", "__STORED_4B3U2PGOME"."path", "__STORED_4B3U2PGOME"."scope"
FROM "qti_queries"."__stored_4b3u2pgome" AS "__STORED_4B3U2PGOME";

CREATE VIEW "__qti_queries"."max_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_OLOCXZSPR3"."package", "__STORED_OLOCXZSPR3"."path", "__STORED_OLOCXZSPR3"."scope", "__STORED_OLOCXZSPR3"."seconds"
FROM "qti_queries"."__stored_olocxzspr3" AS "__STORED_OLOCXZSPR3";

CREATE VIEW "__qti_queries"."min_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_7QN6CX3VXW"."package", "__STORED_7QN6CX3VXW"."path", "__STORED_7QN6CX3VXW"."scope", "__STORED_7QN6CX3VXW"."seconds"
FROM "qti_queries"."__stored_7qn6cx3vxw" AS "__STORED_7QN6CX3VXW";

CREATE VIEW "__qti_queries"."most_choice_bound" ("choices", "kind", "kind_name", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_JIVNTL52ZC"."choices", "__STORED_JIVNTL52ZC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JIVNTL52ZC"."kind" + 1]::"pg_catalog"."text", "__STORED_JIVNTL52ZC"."min_written", "__STORED_JIVNTL52ZC"."most_value", "__STORED_JIVNTL52ZC"."package", "__STORED_JIVNTL52ZC"."path", "__STORED_JIVNTL52ZC"."start"
FROM "qti_queries"."__stored_jivntl52zc" AS "__STORED_JIVNTL52ZC";

CREATE VIEW "__qti_queries"."most_one_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_7DM63WZBNQ"."apply", "__STORED_7DM63WZBNQ"."package", "__STORED_7DM63WZBNQ"."path", "__STORED_7DM63WZBNQ"."start"
FROM "qti_queries"."__stored_7dm63wzbnq" AS "__STORED_7DM63WZBNQ";

CREATE VIEW "__qti_queries"."most_two_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_CH7W2W4M5P"."apply", "__STORED_CH7W2W4M5P"."first", "__STORED_CH7W2W4M5P"."package", "__STORED_CH7W2W4M5P"."path", "__STORED_CH7W2W4M5P"."second"
FROM "qti_queries"."__stored_ch7w2w4m5p" AS "__STORED_CH7W2W4M5P";

CREATE VIEW "__qti_queries"."named" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_UQMZQ33OYE"."bytes", "__STORED_UQMZQ33OYE"."identifier", "__STORED_UQMZQ33OYE"."package", "__STORED_UQMZQ33OYE"."path", "__STORED_UQMZQ33OYE"."start"
FROM "qti_queries"."__stored_uqmzq33oye" AS "__STORED_UQMZQ33OYE";

CREATE VIEW "__qti_queries"."named_item_ref" ("identifier", "identifier_digest", "item", "package", "path", "start") AS
SELECT "__STORED_GSBPPPE5GD"."identifier", "__STORED_GSBPPPE5GD"."identifier_digest", "__STORED_GSBPPPE5GD"."item", "__STORED_GSBPPPE5GD"."package", "__STORED_GSBPPPE5GD"."path", "__STORED_GSBPPPE5GD"."start"
FROM "qti_queries"."__stored_gsbpppe5gd" AS "__STORED_GSBPPPE5GD";

CREATE VIEW "__qti_queries"."non_container_strings" ("least_value", "package", "path", "start") AS
SELECT "__STORED_YSILMYOJDD"."least_value", "__STORED_YSILMYOJDD"."package", "__STORED_YSILMYOJDD"."path", "__STORED_YSILMYOJDD"."start"
FROM "qti_queries"."__stored_ysilmyojdd" AS "__STORED_YSILMYOJDD";

CREATE VIEW "__qti_queries"."object_identifier" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3DNLQL76Y7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3DNLQL76Y7"."kind" + 1]::"pg_catalog"."text", "__STORED_3DNLQL76Y7"."package", "__STORED_3DNLQL76Y7"."path", "__STORED_3DNLQL76Y7"."start", "__STORED_3DNLQL76Y7"."value", "__STORED_3DNLQL76Y7"."value_digest"
FROM "qti_queries"."__stored_3dnlql76y7" AS "__STORED_3DNLQL76Y7";

CREATE VIEW "__qti_queries"."one_tail_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_GFALSJXYRS"."assembly", "__STORED_GFALSJXYRS"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_GFALSJXYRS"."cardinality" + 1]::"pg_catalog"."text", "__STORED_GFALSJXYRS"."instance", "__STORED_GFALSJXYRS"."operator", "__STORED_GFALSJXYRS"."package", "__STORED_GFALSJXYRS"."path"
FROM "qti_queries"."__stored_gfalsjxyrs" AS "__STORED_GFALSJXYRS";

CREATE VIEW "__qti_queries"."open_name_node" ("expanded", "kind", "kind_name", "namespace", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_R6RMRDX22K"."expanded", "__STORED_R6RMRDX22K"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_R6RMRDX22K"."kind" + 1]::"pg_catalog"."text", "__STORED_R6RMRDX22K"."namespace", "__STORED_R6RMRDX22K"."package", "__STORED_R6RMRDX22K"."parent", "__STORED_R6RMRDX22K"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_R6RMRDX22K"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_R6RMRDX22K"."path", "__STORED_R6RMRDX22K"."start"
FROM "qti_queries"."__stored_r6rmrdx22k" AS "__STORED_R6RMRDX22K";

CREATE VIEW "__qti_queries"."open_name_under_foreign" ("kind", "kind_name", "namespace", "package", "parent_namespace", "path", "start") AS
SELECT "__STORED_A5TK76XR4N"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_A5TK76XR4N"."kind" + 1]::"pg_catalog"."text", "__STORED_A5TK76XR4N"."namespace", "__STORED_A5TK76XR4N"."package", "__STORED_A5TK76XR4N"."parent_namespace", "__STORED_A5TK76XR4N"."path", "__STORED_A5TK76XR4N"."start"
FROM "qti_queries"."__stored_a5tk76xr4n" AS "__STORED_A5TK76XR4N";

CREATE VIEW "__qti_queries"."open_type_node" ("governor", "governor_name", "kind", "kind_name", "package", "parent_kind", "parent_kind_name", "path", "start", "type", "type_name") AS
SELECT "__STORED_ZU7AVQSH2C"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_ZU7AVQSH2C"."governor" + 1]::"pg_catalog"."text", "__STORED_ZU7AVQSH2C"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZU7AVQSH2C"."kind" + 1]::"pg_catalog"."text", "__STORED_ZU7AVQSH2C"."package", "__STORED_ZU7AVQSH2C"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZU7AVQSH2C"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_ZU7AVQSH2C"."path", "__STORED_ZU7AVQSH2C"."start", "__STORED_ZU7AVQSH2C"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_ZU7AVQSH2C"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_zu7avqsh2c" AS "__STORED_ZU7AVQSH2C";

CREATE VIEW "__qti_queries"."open_type_under_foreign" ("package", "parent_namespace", "path", "start", "type", "type_name") AS
SELECT "__STORED_AWC422N5Z4"."package", "__STORED_AWC422N5Z4"."parent_namespace", "__STORED_AWC422N5Z4"."path", "__STORED_AWC422N5Z4"."start", "__STORED_AWC422N5Z4"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_AWC422N5Z4"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_awc422n5z4" AS "__STORED_AWC422N5Z4";

CREATE VIEW "__qti_queries"."operand_of" ("assembly", "base_type", "base_type_name", "base_type_bit", "cardinality", "cardinality_name", "cardinality_bit", "instance", "operator", "operator_base", "operator_base_name", "operator_cardinality", "operator_cardinality_name", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_IVERFGEBBG"."assembly", "__STORED_IVERFGEBBG"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_IVERFGEBBG"."base_type" + 1]::"pg_catalog"."text", "__STORED_IVERFGEBBG"."base_type_bit", "__STORED_IVERFGEBBG"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_IVERFGEBBG"."cardinality" + 1]::"pg_catalog"."text", "__STORED_IVERFGEBBG"."cardinality_bit", "__STORED_IVERFGEBBG"."instance", "__STORED_IVERFGEBBG"."operator", "__STORED_IVERFGEBBG"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_IVERFGEBBG"."operator_base" + 1]::"pg_catalog"."text", "__STORED_IVERFGEBBG"."operator_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_IVERFGEBBG"."operator_cardinality" + 1]::"pg_catalog"."text", "__STORED_IVERFGEBBG"."operator_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IVERFGEBBG"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_IVERFGEBBG"."package", "__STORED_IVERFGEBBG"."path", "__STORED_IVERFGEBBG"."rank", "__STORED_IVERFGEBBG"."start"
FROM "qti_queries"."__stored_iverfgebbg" AS "__STORED_IVERFGEBBG";

CREATE VIEW "__qti_queries"."other_vocabulary_type" ("package", "path", "type") AS
SELECT "__STORED_3ZP4C46X72"."package", "__STORED_3ZP4C46X72"."path", "__STORED_3ZP4C46X72"."type"
FROM "qti_queries"."__stored_3zp4c46x72" AS "__STORED_3ZP4C46X72";

CREATE VIEW "__qti_queries"."outside_feedback" ("package", "path", "start") AS
SELECT "__STORED_6JFF7SBFNM"."package", "__STORED_6JFF7SBFNM"."path", "__STORED_6JFF7SBFNM"."start"
FROM "qti_queries"."__stored_6jff7sbfnm" AS "__STORED_6JFF7SBFNM";

CREATE VIEW "__qti_queries"."packaged_template_default" ("package", "path", "ref", "start") AS
SELECT "__STORED_GIXT2FKOCF"."package", "__STORED_GIXT2FKOCF"."path", "__STORED_GIXT2FKOCF"."ref", "__STORED_GIXT2FKOCF"."start"
FROM "qti_queries"."__stored_gixt2fkocf" AS "__STORED_GIXT2FKOCF";

CREATE VIEW "__qti_queries"."pattern_text" ("package", "path", "pattern", "start") AS
SELECT "__STORED_XJWTDLR5GX"."package", "__STORED_XJWTDLR5GX"."path", "__STORED_XJWTDLR5GX"."pattern", "__STORED_XJWTDLR5GX"."start"
FROM "qti_queries"."__stored_xjwtdlr5gx" AS "__STORED_XJWTDLR5GX";

CREATE VIEW "__qti_queries"."placed_binding_base_type_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "start") AS
SELECT "__STORED_JMFSXS7DL6"."assembly", "__STORED_JMFSXS7DL6"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JMFSXS7DL6"."attribute" + 1]::"pg_catalog"."text", "__STORED_JMFSXS7DL6"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_JMFSXS7DL6"."base_type" + 1]::"pg_catalog"."text", "__STORED_JMFSXS7DL6"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_JMFSXS7DL6"."cardinality" + 1]::"pg_catalog"."text", "__STORED_JMFSXS7DL6"."instance", "__STORED_JMFSXS7DL6"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JMFSXS7DL6"."kind" + 1]::"pg_catalog"."text", "__STORED_JMFSXS7DL6"."package", "__STORED_JMFSXS7DL6"."start"
FROM "qti_queries"."__stored_jmfsxs7dl6" AS "__STORED_JMFSXS7DL6";

CREATE VIEW "__qti_queries"."placed_binding_cardinality_node" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_MIYSOACPR5"."assembly", "__STORED_MIYSOACPR5"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_MIYSOACPR5"."attribute" + 1]::"pg_catalog"."text", "__STORED_MIYSOACPR5"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_MIYSOACPR5"."cardinality" + 1]::"pg_catalog"."text", "__STORED_MIYSOACPR5"."instance", "__STORED_MIYSOACPR5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MIYSOACPR5"."kind" + 1]::"pg_catalog"."text", "__STORED_MIYSOACPR5"."package", "__STORED_MIYSOACPR5"."path", "__STORED_MIYSOACPR5"."start"
FROM "qti_queries"."__stored_miysoacpr5" AS "__STORED_MIYSOACPR5";

CREATE VIEW "__qti_queries"."placed_choice_or_hottext" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_QSASN2GLTF"."assembly", "__STORED_QSASN2GLTF"."identifier", "__STORED_QSASN2GLTF"."instance", "__STORED_QSASN2GLTF"."package", "__STORED_QSASN2GLTF"."path", "__STORED_QSASN2GLTF"."start"
FROM "qti_queries"."__stored_qsasn2gltf" AS "__STORED_QSASN2GLTF";

CREATE VIEW "__qti_queries"."placed_choice_space_name" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_N23LNENHLC"."assembly", "__STORED_N23LNENHLC"."identifier", "__STORED_N23LNENHLC"."instance", "__STORED_N23LNENHLC"."package", "__STORED_N23LNENHLC"."path", "__STORED_N23LNENHLC"."start"
FROM "qti_queries"."__stored_n23lnenhlc" AS "__STORED_N23LNENHLC";

CREATE VIEW "__qti_queries"."placed_expression_node" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_STQ72I3I3Z"."assembly", "__STORED_STQ72I3I3Z"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_STQ72I3I3Z"."base_type" + 1]::"pg_catalog"."text", "__STORED_STQ72I3I3Z"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_STQ72I3I3Z"."cardinality" + 1]::"pg_catalog"."text", "__STORED_STQ72I3I3Z"."instance", "__STORED_STQ72I3I3Z"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_STQ72I3I3Z"."kind" + 1]::"pg_catalog"."text", "__STORED_STQ72I3I3Z"."package", "__STORED_STQ72I3I3Z"."parent", "__STORED_STQ72I3I3Z"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_STQ72I3I3Z"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_STQ72I3I3Z"."path", "__STORED_STQ72I3I3Z"."start"
FROM "qti_queries"."__stored_stq72i3i3z" AS "__STORED_STQ72I3I3Z";

CREATE VIEW "__qti_queries"."placed_expression_site" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_REGD37JA4V"."assembly", "__STORED_REGD37JA4V"."instance", "__STORED_REGD37JA4V"."package", "__STORED_REGD37JA4V"."path", "__STORED_REGD37JA4V"."start"
FROM "qti_queries"."__stored_regd37ja4v" AS "__STORED_REGD37JA4V";

CREATE VIEW "__qti_queries"."placed_filter" ("assembly", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GNKBOKRALN"."assembly", "__STORED_GNKBOKRALN"."package", "__STORED_GNKBOKRALN"."path", "__STORED_GNKBOKRALN"."start", "__STORED_GNKBOKRALN"."value", "__STORED_GNKBOKRALN"."value_digest"
FROM "qti_queries"."__stored_gnkbokraln" AS "__STORED_GNKBOKRALN";

CREATE VIEW "__qti_queries"."placed_include_path" ("package", "path", "start") AS
SELECT "__STORED_N3LMVR3VYT"."package", "__STORED_N3LMVR3VYT"."path", "__STORED_N3LMVR3VYT"."start"
FROM "qti_queries"."__stored_n3lmvr3vyt" AS "__STORED_N3LMVR3VYT";

CREATE VIEW "__qti_queries"."placed_reference" ("assembly", "instance", "package", "start", "token_digest") AS
SELECT "__STORED_UACLEIMHFV"."assembly", "__STORED_UACLEIMHFV"."instance", "__STORED_UACLEIMHFV"."package", "__STORED_UACLEIMHFV"."start", "__STORED_UACLEIMHFV"."token_digest"
FROM "qti_queries"."__stored_uacleimhfv" AS "__STORED_UACLEIMHFV";

CREATE VIEW "__qti_queries"."placed_reference_site" ("assembly", "attribute", "attribute_name", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_44FI3RVUV7"."assembly", "__STORED_44FI3RVUV7"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_44FI3RVUV7"."attribute" + 1]::"pg_catalog"."text", "__STORED_44FI3RVUV7"."identifier", "__STORED_44FI3RVUV7"."instance", "__STORED_44FI3RVUV7"."package", "__STORED_44FI3RVUV7"."path", "__STORED_44FI3RVUV7"."start"
FROM "qti_queries"."__stored_44fi3rvuv7" AS "__STORED_44FI3RVUV7";

CREATE VIEW "__qti_queries"."placed_share_dominator" ("assembly", "at", "instance", "package", "share", "share_instance", "target_instance", "target_start") AS
SELECT "__STORED_FNN4ZL5DJL"."assembly", "__STORED_FNN4ZL5DJL"."at", "__STORED_FNN4ZL5DJL"."instance", "__STORED_FNN4ZL5DJL"."package", "__STORED_FNN4ZL5DJL"."share", "__STORED_FNN4ZL5DJL"."share_instance", "__STORED_FNN4ZL5DJL"."target_instance", "__STORED_FNN4ZL5DJL"."target_start"
FROM "qti_queries"."__stored_fnn4zl5djl" AS "__STORED_FNN4ZL5DJL";

CREATE VIEW "__qti_queries"."placed_single_binding_most" ("assembly", "attribute", "attribute_name", "instance", "most_value", "package", "start") AS
SELECT "__STORED_PVGEAIN6BT"."assembly", "__STORED_PVGEAIN6BT"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_PVGEAIN6BT"."attribute" + 1]::"pg_catalog"."text", "__STORED_PVGEAIN6BT"."instance", "__STORED_PVGEAIN6BT"."most_value", "__STORED_PVGEAIN6BT"."package", "__STORED_PVGEAIN6BT"."start"
FROM "qti_queries"."__stored_pvgeain6bt" AS "__STORED_PVGEAIN6BT";

CREATE VIEW "__qti_queries"."placed_single_response_gap" ("assembly", "gap", "gap_path", "instance", "package", "start") AS
SELECT "__STORED_SHCP7ERICR"."assembly", "__STORED_SHCP7ERICR"."gap", "__STORED_SHCP7ERICR"."gap_path", "__STORED_SHCP7ERICR"."instance", "__STORED_SHCP7ERICR"."package", "__STORED_SHCP7ERICR"."start"
FROM "qti_queries"."__stored_shcp7ericr" AS "__STORED_SHCP7ERICR";

CREATE VIEW "__qti_queries"."placed_test_reference" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_OAVJYNNJG6"."assembly", "__STORED_OAVJYNNJG6"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OAVJYNNJG6"."attribute" + 1]::"pg_catalog"."text", "__STORED_OAVJYNNJG6"."package", "__STORED_OAVJYNNJG6"."path", "__STORED_OAVJYNNJG6"."start"
FROM "qti_queries"."__stored_oavjynnjg6" AS "__STORED_OAVJYNNJG6";

CREATE VIEW "__qti_queries"."placed_variable_base" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "instance", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_C7RIJ6U72R"."assembly", "__STORED_C7RIJ6U72R"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_C7RIJ6U72R"."attribute" + 1]::"pg_catalog"."text", "__STORED_C7RIJ6U72R"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_C7RIJ6U72R"."base_type" + 1]::"pg_catalog"."text", "__STORED_C7RIJ6U72R"."instance", "__STORED_C7RIJ6U72R"."package", "__STORED_C7RIJ6U72R"."path", "__STORED_C7RIJ6U72R"."start", "__STORED_C7RIJ6U72R"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_C7RIJ6U72R"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_c7rij6u72r" AS "__STORED_C7RIJ6U72R";

CREATE VIEW "__qti_queries"."placed_variable_cardinality" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "decl_cardinality", "decl_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_MLMCUWNTK3"."assembly", "__STORED_MLMCUWNTK3"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_MLMCUWNTK3"."attribute" + 1]::"pg_catalog"."text", "__STORED_MLMCUWNTK3"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_MLMCUWNTK3"."cardinality" + 1]::"pg_catalog"."text", "__STORED_MLMCUWNTK3"."decl_cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_MLMCUWNTK3"."decl_cardinality" + 1]::"pg_catalog"."text", "__STORED_MLMCUWNTK3"."instance", "__STORED_MLMCUWNTK3"."package", "__STORED_MLMCUWNTK3"."path", "__STORED_MLMCUWNTK3"."start"
FROM "qti_queries"."__stored_mlmcuwntk3" AS "__STORED_MLMCUWNTK3";

CREATE VIEW "__qti_queries"."placed_variable_declaration" ("base_type", "base_type_name", "decl_path", "decl_start", "package") AS
SELECT "__STORED_3Y37QEECHU"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_3Y37QEECHU"."base_type" + 1]::"pg_catalog"."text", "__STORED_3Y37QEECHU"."decl_path", "__STORED_3Y37QEECHU"."decl_start", "__STORED_3Y37QEECHU"."package"
FROM "qti_queries"."__stored_3y37qeechu" AS "__STORED_3Y37QEECHU";

CREATE VIEW "__qti_queries"."placed_variable_ref_declaration" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "declaration", "declaration_kind", "declaration_kind_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "start") AS
SELECT "__STORED_HDBMMG6ART"."assembly", "__STORED_HDBMMG6ART"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HDBMMG6ART"."attribute" + 1]::"pg_catalog"."text", "__STORED_HDBMMG6ART"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_HDBMMG6ART"."base_type" + 1]::"pg_catalog"."text", "__STORED_HDBMMG6ART"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_HDBMMG6ART"."cardinality" + 1]::"pg_catalog"."text", "__STORED_HDBMMG6ART"."declaration", "__STORED_HDBMMG6ART"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_HDBMMG6ART"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_HDBMMG6ART"."identifier", "__STORED_HDBMMG6ART"."instance", "__STORED_HDBMMG6ART"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HDBMMG6ART"."kind" + 1]::"pg_catalog"."text", "__STORED_HDBMMG6ART"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_HDBMMG6ART"."language" + 1]::"pg_catalog"."text", "__STORED_HDBMMG6ART"."package", "__STORED_HDBMMG6ART"."path", "__STORED_HDBMMG6ART"."start"
FROM "qti_queries"."__stored_hdbmmg6art" AS "__STORED_HDBMMG6ART";

CREATE VIEW "__qti_queries"."placed_weighted_variable" ("assembly", "package", "path", "start") AS
SELECT "__STORED_6BKLNUNQ2H"."assembly", "__STORED_6BKLNUNQ2H"."package", "__STORED_6BKLNUNQ2H"."path", "__STORED_6BKLNUNQ2H"."start"
FROM "qti_queries"."__stored_6bklnunq2h" AS "__STORED_6BKLNUNQ2H";

CREATE VIEW "__qti_queries"."pointer_parse" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BE6PIXW6UU"."package", "__STORED_BE6PIXW6UU"."path", "__STORED_BE6PIXW6UU"."start", "__STORED_BE6PIXW6UU"."value", "__STORED_BE6PIXW6UU"."value_digest"
FROM "qti_queries"."__stored_be6pixw6uu" AS "__STORED_BE6PIXW6UU";

CREATE VIEW "__qti_queries"."prefixed_declaration" ("assembly", "attribute", "attribute_name", "declaration_kind", "declaration_kind_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_OB6U5MWGQC"."assembly", "__STORED_OB6U5MWGQC"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OB6U5MWGQC"."attribute" + 1]::"pg_catalog"."text", "__STORED_OB6U5MWGQC"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_OB6U5MWGQC"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_OB6U5MWGQC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OB6U5MWGQC"."kind" + 1]::"pg_catalog"."text", "__STORED_OB6U5MWGQC"."package", "__STORED_OB6U5MWGQC"."path", "__STORED_OB6U5MWGQC"."start"
FROM "qti_queries"."__stored_ob6u5mwgqc" AS "__STORED_OB6U5MWGQC";

CREATE VIEW "__qti_queries"."prefixed_map_response" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_4MVKCSYA3Y"."package", "__STORED_4MVKCSYA3Y"."scope", "__STORED_4MVKCSYA3Y"."scope_path", "__STORED_4MVKCSYA3Y"."variable"
FROM "qti_queries"."__stored_4mvkcsya3y" AS "__STORED_4MVKCSYA3Y";

CREATE VIEW "__qti_queries"."prefixed_map_response_point" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_ULFATR4F5R"."package", "__STORED_ULFATR4F5R"."scope", "__STORED_ULFATR4F5R"."scope_path", "__STORED_ULFATR4F5R"."variable"
FROM "qti_queries"."__stored_ulfatr4f5r" AS "__STORED_ULFATR4F5R";

CREATE VIEW "__qti_queries"."printed_integer_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_5SKTQDZB3T"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5SKTQDZB3T"."attribute" + 1]::"pg_catalog"."text", "__STORED_5SKTQDZB3T"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_5SKTQDZB3T"."base_type" + 1]::"pg_catalog"."text", "__STORED_5SKTQDZB3T"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_5SKTQDZB3T"."kind" + 1]::"pg_catalog"."text", "__STORED_5SKTQDZB3T"."package", "__STORED_5SKTQDZB3T"."path", "__STORED_5SKTQDZB3T"."start"
FROM "qti_queries"."__stored_5sktqdzb3t" AS "__STORED_5SKTQDZB3T";

CREATE VIEW "__qti_queries"."printed_integer_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_SNRVFQ3UIT"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_SNRVFQ3UIT"."attribute" + 1]::"pg_catalog"."text", "__STORED_SNRVFQ3UIT"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_SNRVFQ3UIT"."cardinality" + 1]::"pg_catalog"."text", "__STORED_SNRVFQ3UIT"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_SNRVFQ3UIT"."kind" + 1]::"pg_catalog"."text", "__STORED_SNRVFQ3UIT"."package", "__STORED_SNRVFQ3UIT"."path", "__STORED_SNRVFQ3UIT"."start"
FROM "qti_queries"."__stored_snrvfq3uit" AS "__STORED_SNRVFQ3UIT";

CREATE VIEW "__qti_queries"."printed_variable_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_V3Z74VG5QN"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_V3Z74VG5QN"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_V3Z74VG5QN"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_V3Z74VG5QN"."attribute" + 1]::"pg_catalog"."text", "__STORED_V3Z74VG5QN"."bytes", "__STORED_V3Z74VG5QN"."identifier", "__STORED_V3Z74VG5QN"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_V3Z74VG5QN"."kind" + 1]::"pg_catalog"."text", "__STORED_V3Z74VG5QN"."package", "__STORED_V3Z74VG5QN"."path", "__STORED_V3Z74VG5QN"."start"
FROM "qti_queries"."__stored_v3z74vg5qn" AS "__STORED_V3Z74VG5QN";

CREATE VIEW "__qti_queries"."processing" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_IYUK6Y44BM"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_IYUK6Y44BM"."language" + 1]::"pg_catalog"."text", "__STORED_IYUK6Y44BM"."package", "__STORED_IYUK6Y44BM"."path", "__STORED_IYUK6Y44BM"."start"
FROM "qti_queries"."__stored_iyuk6y44bm" AS "__STORED_IYUK6Y44BM";

CREATE VIEW "__qti_queries"."quotation_end" ("end", "package", "path", "start") AS
SELECT "__STORED_WFPWQV7YK3"."end", "__STORED_WFPWQV7YK3"."package", "__STORED_WFPWQV7YK3"."path", "__STORED_WFPWQV7YK3"."start"
FROM "qti_queries"."__stored_wfpwqv7yk3" AS "__STORED_WFPWQV7YK3";

CREATE VIEW "__qti_queries"."record_set_value" ("package", "path", "start") AS
SELECT "__STORED_IKUNIRESZQ"."package", "__STORED_IKUNIRESZQ"."path", "__STORED_IKUNIRESZQ"."start"
FROM "qti_queries"."__stored_ikunireszq" AS "__STORED_IKUNIRESZQ";

CREATE VIEW "__qti_queries"."referable_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_HGJ4I4WNZO"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HGJ4I4WNZO"."attribute" + 1]::"pg_catalog"."text", "__STORED_HGJ4I4WNZO"."identifier", "__STORED_HGJ4I4WNZO"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HGJ4I4WNZO"."kind" + 1]::"pg_catalog"."text", "__STORED_HGJ4I4WNZO"."package", "__STORED_HGJ4I4WNZO"."path"
FROM "qti_queries"."__stored_hgj4i4wnzo" AS "__STORED_HGJ4I4WNZO";

CREATE VIEW "__qti_queries"."reference_lexical" ("lead", "lexical", "name", "name_name", "package", "params", "path", "start", "target", "trail") AS
SELECT "__STORED_JXHHSTVXDJ"."lead", "__STORED_JXHHSTVXDJ"."lexical", "__STORED_JXHHSTVXDJ"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JXHHSTVXDJ"."name" + 1]::"pg_catalog"."text", "__STORED_JXHHSTVXDJ"."package", "__STORED_JXHHSTVXDJ"."params", "__STORED_JXHHSTVXDJ"."path", "__STORED_JXHHSTVXDJ"."start", "__STORED_JXHHSTVXDJ"."target", "__STORED_JXHHSTVXDJ"."trail"
FROM "qti_queries"."__stored_jxhhstvxdj" AS "__STORED_JXHHSTVXDJ";

CREATE VIEW "__qti_queries"."required_parts" ("package", "path", "section", "select", "required") AS
SELECT "__STORED_T272UYFRCF"."package", "__STORED_T272UYFRCF"."path", "__STORED_T272UYFRCF"."section", "__STORED_T272UYFRCF"."select", "__STORED_T272UYFRCF"."required"
FROM "qti_queries"."__stored_t272uyfrcf" AS "__STORED_T272UYFRCF";

CREATE VIEW "__qti_queries"."required_ssml_property" ("member", "name_digest", "package", "path", "start") AS
SELECT "__STORED_ON6YGKHJAT"."member", "__STORED_ON6YGKHJAT"."name_digest", "__STORED_ON6YGKHJAT"."package", "__STORED_ON6YGKHJAT"."path", "__STORED_ON6YGKHJAT"."start"
FROM "qti_queries"."__stored_on6ygkhjat" AS "__STORED_ON6YGKHJAT";

CREATE VIEW "__qti_queries"."requirement_met" ("package", "path", "section") AS
SELECT "__STORED_VNDQ2ZANDI"."package", "__STORED_VNDQ2ZANDI"."path", "__STORED_VNDQ2ZANDI"."section"
FROM "qti_queries"."__stored_vndq2zandi" AS "__STORED_VNDQ2ZANDI";

CREATE VIEW "__qti_queries"."resolved_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_5NOSNLBQAK"."assembly", "__STORED_5NOSNLBQAK"."instance", "__STORED_5NOSNLBQAK"."package", "__STORED_5NOSNLBQAK"."start"
FROM "qti_queries"."__stored_5nosnlbqak" AS "__STORED_5NOSNLBQAK";

CREATE VIEW "__qti_queries"."resource_file_document" ("package", "path", "resource") AS
SELECT "__STORED_YGNRSZ7OBT"."package", "__STORED_YGNRSZ7OBT"."path", "__STORED_YGNRSZ7OBT"."resource"
FROM "qti_queries"."__stored_ygnrsz7obt" AS "__STORED_YGNRSZ7OBT";

CREATE VIEW "__qti_queries"."resource_file_outside" ("package", "path", "resource", "target_digest") AS
SELECT "__STORED_OLRRV6VWTU"."package", "__STORED_OLRRV6VWTU"."path", "__STORED_OLRRV6VWTU"."resource", "__STORED_OLRRV6VWTU"."target_digest"
FROM "qti_queries"."__stored_olrrv6vwtu" AS "__STORED_OLRRV6VWTU";

CREATE VIEW "__qti_queries"."resource_file_path" ("package", "path", "resource", "target") AS
SELECT "__STORED_VQ6Y5CM6EV"."package", "__STORED_VQ6Y5CM6EV"."path", "__STORED_VQ6Y5CM6EV"."resource", "__STORED_VQ6Y5CM6EV"."target"
FROM "qti_queries"."__stored_vq6y5cm6ev" AS "__STORED_VQ6Y5CM6EV";

CREATE VIEW "__qti_queries"."rooted_declaration" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_624XSE2IYI"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_624XSE2IYI"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_624XSE2IYI"."identifier", "__STORED_624XSE2IYI"."package", "__STORED_624XSE2IYI"."path", "__STORED_624XSE2IYI"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_624XSE2IYI"."root_kind" + 1]::"pg_catalog"."text", "__STORED_624XSE2IYI"."start"
FROM "qti_queries"."__stored_624xse2iyi" AS "__STORED_624XSE2IYI";

CREATE VIEW "__qti_queries"."scope_duration_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_UPXDRWFBIB"."assembly", "__STORED_UPXDRWFBIB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_UPXDRWFBIB"."attribute" + 1]::"pg_catalog"."text", "__STORED_UPXDRWFBIB"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_UPXDRWFBIB"."base_type" + 1]::"pg_catalog"."text", "__STORED_UPXDRWFBIB"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_UPXDRWFBIB"."cardinality" + 1]::"pg_catalog"."text", "__STORED_UPXDRWFBIB"."instance", "__STORED_UPXDRWFBIB"."package", "__STORED_UPXDRWFBIB"."path", "__STORED_UPXDRWFBIB"."start"
FROM "qti_queries"."__stored_upxdrwfbib" AS "__STORED_UPXDRWFBIB";

CREATE VIEW "__qti_queries"."section_replacement" ("package", "path", "section") AS
SELECT "__STORED_6WG5AHG7DG"."package", "__STORED_6WG5AHG7DG"."path", "__STORED_6WG5AHG7DG"."section"
FROM "qti_queries"."__stored_6wg5ahg7dg" AS "__STORED_6WG5AHG7DG";

CREATE VIEW "__qti_queries"."section_selection" ("package", "path", "section", "select") AS
SELECT "__STORED_D7PHM3ESSY"."package", "__STORED_D7PHM3ESSY"."path", "__STORED_D7PHM3ESSY"."section", "__STORED_D7PHM3ESSY"."select"
FROM "qti_queries"."__stored_d7phm3essy" AS "__STORED_D7PHM3ESSY";

CREATE VIEW "__qti_queries"."section_shuffle" ("package", "path", "section") AS
SELECT "__STORED_JGTTZ3D5NS"."package", "__STORED_JGTTZ3D5NS"."path", "__STORED_JGTTZ3D5NS"."section"
FROM "qti_queries"."__stored_jgttz3d5ns" AS "__STORED_JGTTZ3D5NS";

CREATE VIEW "__qti_queries"."selection_without_replacement" ("package", "path", "section") AS
SELECT "__STORED_MW5IQ3AJS4"."package", "__STORED_MW5IQ3AJS4"."path", "__STORED_MW5IQ3AJS4"."section"
FROM "qti_queries"."__stored_mw5iq3ajs4" AS "__STORED_MW5IQ3AJS4";

CREATE VIEW "__qti_queries"."session_control" ("package", "path", "scope", "setting", "setting_name", "value") AS
SELECT "__STORED_5ZUFCDFT7T"."package", "__STORED_5ZUFCDFT7T"."path", "__STORED_5ZUFCDFT7T"."scope", "__STORED_5ZUFCDFT7T"."setting", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5ZUFCDFT7T"."setting" + 1]::"pg_catalog"."text", "__STORED_5ZUFCDFT7T"."value"
FROM "qti_queries"."__stored_5zufcdft7t" AS "__STORED_5ZUFCDFT7T";

CREATE VIEW "__qti_queries"."set_cardinality" ("cardinality", "cardinality_name", "element_children", "package", "path", "start") AS
SELECT "__STORED_OMZDL3BAPM"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_OMZDL3BAPM"."cardinality" + 1]::"pg_catalog"."text", "__STORED_OMZDL3BAPM"."element_children", "__STORED_OMZDL3BAPM"."package", "__STORED_OMZDL3BAPM"."path", "__STORED_OMZDL3BAPM"."start"
FROM "qti_queries"."__stored_omzdl3bapm" AS "__STORED_OMZDL3BAPM";

CREATE VIEW "__qti_queries"."set_field_name" ("identifier", "package", "path", "set", "start") AS
SELECT "__STORED_5X5BCT4U4Z"."identifier", "__STORED_5X5BCT4U4Z"."package", "__STORED_5X5BCT4U4Z"."path", "__STORED_5X5BCT4U4Z"."set", "__STORED_5X5BCT4U4Z"."start"
FROM "qti_queries"."__stored_5x5bct4u4z" AS "__STORED_5X5BCT4U4Z";

CREATE VIEW "__qti_queries"."share_dominator" ("at", "package", "path", "share", "target_start") AS
SELECT "__STORED_LJRK2JWIA4"."at", "__STORED_LJRK2JWIA4"."package", "__STORED_LJRK2JWIA4"."path", "__STORED_LJRK2JWIA4"."share", "__STORED_LJRK2JWIA4"."target_start"
FROM "qti_queries"."__stored_ljrk2jwia4" AS "__STORED_LJRK2JWIA4";

CREATE VIEW "__qti_queries"."share_fragment_value" ("id", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_F23363KC6C"."id", "__STORED_F23363KC6C"."package", "__STORED_F23363KC6C"."path", "__STORED_F23363KC6C"."start", "__STORED_F23363KC6C"."value", "__STORED_F23363KC6C"."value_digest"
FROM "qti_queries"."__stored_f23363kc6c" AS "__STORED_F23363KC6C";

CREATE VIEW "__qti_queries"."share_source" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_XJOFBL2ID2"."package", "__STORED_XJOFBL2ID2"."path", "__STORED_XJOFBL2ID2"."start", "__STORED_XJOFBL2ID2"."value", "__STORED_XJOFBL2ID2"."value_digest"
FROM "qti_queries"."__stored_xjofbl2id2" AS "__STORED_XJOFBL2ID2";

CREATE VIEW "__qti_queries"."single_binding_most" ("attribute", "attribute_name", "most_value", "package", "path", "start") AS
SELECT "__STORED_CVCP4HKHAD"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_CVCP4HKHAD"."attribute" + 1]::"pg_catalog"."text", "__STORED_CVCP4HKHAD"."most_value", "__STORED_CVCP4HKHAD"."package", "__STORED_CVCP4HKHAD"."path", "__STORED_CVCP4HKHAD"."start"
FROM "qti_queries"."__stored_cvcp4hkhad" AS "__STORED_CVCP4HKHAD";

CREATE VIEW "__qti_queries"."single_response_gap" ("gap", "gap_path", "package", "path", "start") AS
SELECT "__STORED_DZ6ZPUHCNY"."gap", "__STORED_DZ6ZPUHCNY"."gap_path", "__STORED_DZ6ZPUHCNY"."package", "__STORED_DZ6ZPUHCNY"."path", "__STORED_DZ6ZPUHCNY"."start"
FROM "qti_queries"."__stored_dz6zpuhcny" AS "__STORED_DZ6ZPUHCNY";

CREATE VIEW "__qti_queries"."site" ("ancestry", "children", "external", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_EP7NIUUESR"."ancestry", "__STORED_EP7NIUUESR"."children", "__STORED_EP7NIUUESR"."external", "__STORED_EP7NIUUESR"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_EP7NIUUESR"."governor" + 1]::"pg_catalog"."text", "__STORED_EP7NIUUESR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EP7NIUUESR"."kind" + 1]::"pg_catalog"."text", "__STORED_EP7NIUUESR"."nearest", "__STORED_EP7NIUUESR"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EP7NIUUESR"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_EP7NIUUESR"."package", "__STORED_EP7NIUUESR"."parent", "__STORED_EP7NIUUESR"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EP7NIUUESR"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_EP7NIUUESR"."path", "__STORED_EP7NIUUESR"."start"
FROM "qti_queries"."__stored_ep7niuuesr" AS "__STORED_EP7NIUUESR";

CREATE VIEW "__qti_queries"."site_path" ("entry", "kind", "kind_name", "package", "path", "start", "target") AS
SELECT "__STORED_HN3VLANHJH"."entry", "__STORED_HN3VLANHJH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HN3VLANHJH"."kind" + 1]::"pg_catalog"."text", "__STORED_HN3VLANHJH"."package", "__STORED_HN3VLANHJH"."path", "__STORED_HN3VLANHJH"."start", "__STORED_HN3VLANHJH"."target"
FROM "qti_queries"."__stored_hn3vlanhjh" AS "__STORED_HN3VLANHJH";

CREATE VIEW "__qti_queries"."slider_bounds" ("lower", "package", "path", "start", "upper") AS
SELECT "__STORED_KQBPPEPMDE"."lower", "__STORED_KQBPPEPMDE"."package", "__STORED_KQBPPEPMDE"."path", "__STORED_KQBPPEPMDE"."start", "__STORED_KQBPPEPMDE"."upper"
FROM "qti_queries"."__stored_kqbppepmde" AS "__STORED_KQBPPEPMDE";

CREATE VIEW "__qti_queries"."sole_reading" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "start") AS
SELECT "__STORED_RBGFYSR2MT"."assembly", "__STORED_RBGFYSR2MT"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RBGFYSR2MT"."attribute" + 1]::"pg_catalog"."text", "__STORED_RBGFYSR2MT"."instance", "__STORED_RBGFYSR2MT"."package", "__STORED_RBGFYSR2MT"."path", "__STORED_RBGFYSR2MT"."start"
FROM "qti_queries"."__stored_rbgfysr2mt" AS "__STORED_RBGFYSR2MT";

CREATE VIEW "__qti_queries"."srcset_form" ("kind", "kind_name", "lexical", "name", "name_name", "package", "path", "start", "token_text", "trail") AS
SELECT "__STORED_HDBD3X3QJ4"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HDBD3X3QJ4"."kind" + 1]::"pg_catalog"."text", "__STORED_HDBD3X3QJ4"."lexical", "__STORED_HDBD3X3QJ4"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HDBD3X3QJ4"."name" + 1]::"pg_catalog"."text", "__STORED_HDBD3X3QJ4"."package", "__STORED_HDBD3X3QJ4"."path", "__STORED_HDBD3X3QJ4"."start", "__STORED_HDBD3X3QJ4"."token_text", "__STORED_HDBD3X3QJ4"."trail"
FROM "qti_queries"."__stored_hdbd3x3qj4" AS "__STORED_HDBD3X3QJ4";

CREATE VIEW "__qti_queries"."stimulus_ref" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_VOEF2P7QS4"."bytes", "__STORED_VOEF2P7QS4"."identifier", "__STORED_VOEF2P7QS4"."package", "__STORED_VOEF2P7QS4"."path", "__STORED_VOEF2P7QS4"."start"
FROM "qti_queries"."__stored_voef2p7qs4" AS "__STORED_VOEF2P7QS4";

CREATE VIEW "__qti_queries"."structure_node" ("end", "identifier", "kind", "kind_name", "package", "parent", "path", "start") AS
SELECT "__STORED_MWEHP4WVFE"."end", "__STORED_MWEHP4WVFE"."identifier", "__STORED_MWEHP4WVFE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MWEHP4WVFE"."kind" + 1]::"pg_catalog"."text", "__STORED_MWEHP4WVFE"."package", "__STORED_MWEHP4WVFE"."parent", "__STORED_MWEHP4WVFE"."path", "__STORED_MWEHP4WVFE"."start"
FROM "qti_queries"."__stored_mwehp4wvfe" AS "__STORED_MWEHP4WVFE";

CREATE VIEW "__qti_queries"."table_header" ("id", "id_digest", "package", "path", "start", "table") AS
SELECT "__STORED_B5ZXX4B7T3"."id", "__STORED_B5ZXX4B7T3"."id_digest", "__STORED_B5ZXX4B7T3"."package", "__STORED_B5ZXX4B7T3"."path", "__STORED_B5ZXX4B7T3"."start", "__STORED_B5ZXX4B7T3"."table"
FROM "qti_queries"."__stored_b5zxx4b7t3" AS "__STORED_B5ZXX4B7T3";

CREATE VIEW "__qti_queries"."template_processing" ("package", "path", "value") AS
SELECT "__STORED_SBX7WUSNKV"."package", "__STORED_SBX7WUSNKV"."path", "__STORED_SBX7WUSNKV"."value"
FROM "qti_queries"."__stored_sbx7wusnkv" AS "__STORED_SBX7WUSNKV";

CREATE VIEW "__qti_queries"."template_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_4GKYQMJYLG"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4GKYQMJYLG"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_4GKYQMJYLG"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_4GKYQMJYLG"."attribute" + 1]::"pg_catalog"."text", "__STORED_4GKYQMJYLG"."bytes", "__STORED_4GKYQMJYLG"."identifier", "__STORED_4GKYQMJYLG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4GKYQMJYLG"."kind" + 1]::"pg_catalog"."text", "__STORED_4GKYQMJYLG"."package", "__STORED_4GKYQMJYLG"."path", "__STORED_4GKYQMJYLG"."start"
FROM "qti_queries"."__stored_4gkyqmjylg" AS "__STORED_4GKYQMJYLG";

CREATE VIEW "__qti_queries"."template_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_4PMSXXYDZG"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_4PMSXXYDZG"."attribute" + 1]::"pg_catalog"."text", "__STORED_4PMSXXYDZG"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_4PMSXXYDZG"."base_type" + 1]::"pg_catalog"."text", "__STORED_4PMSXXYDZG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4PMSXXYDZG"."kind" + 1]::"pg_catalog"."text", "__STORED_4PMSXXYDZG"."package", "__STORED_4PMSXXYDZG"."path", "__STORED_4PMSXXYDZG"."start"
FROM "qti_queries"."__stored_4pmsxxydzg" AS "__STORED_4PMSXXYDZG";

CREATE VIEW "__qti_queries"."template_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_GLTTABKKWU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GLTTABKKWU"."attribute" + 1]::"pg_catalog"."text", "__STORED_GLTTABKKWU"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_GLTTABKKWU"."cardinality" + 1]::"pg_catalog"."text", "__STORED_GLTTABKKWU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GLTTABKKWU"."kind" + 1]::"pg_catalog"."text", "__STORED_GLTTABKKWU"."package", "__STORED_GLTTABKKWU"."path", "__STORED_GLTTABKKWU"."start"
FROM "qti_queries"."__stored_glttabkkwu" AS "__STORED_GLTTABKKWU";

CREATE VIEW "__qti_queries"."test_identifier_bytes" ("bytes", "package", "path", "start") AS
SELECT "__STORED_3XF273VECB"."bytes", "__STORED_3XF273VECB"."package", "__STORED_3XF273VECB"."path", "__STORED_3XF273VECB"."start"
FROM "qti_queries"."__stored_3xf273vecb" AS "__STORED_3XF273VECB";

CREATE VIEW "__qti_queries"."test_member" ("document", "item", "package", "part", "path", "section", "start", "test") AS
SELECT "__STORED_JQA2N2VJMW"."document", "__STORED_JQA2N2VJMW"."item", "__STORED_JQA2N2VJMW"."package", "__STORED_JQA2N2VJMW"."part", "__STORED_JQA2N2VJMW"."path", "__STORED_JQA2N2VJMW"."section", "__STORED_JQA2N2VJMW"."start", "__STORED_JQA2N2VJMW"."test"
FROM "qti_queries"."__stored_jqa2n2vjmw" AS "__STORED_JQA2N2VJMW";

CREATE VIEW "__qti_queries"."test_part" ("navigation", "navigation_name", "package", "part", "path", "start", "submission", "submission_name", "test") AS
SELECT "__STORED_2W3POQRVRI"."navigation", ("qti"."__navigation_mode_names_uhf5rddglr"())["__STORED_2W3POQRVRI"."navigation" + 1]::"pg_catalog"."text", "__STORED_2W3POQRVRI"."package", "__STORED_2W3POQRVRI"."part", "__STORED_2W3POQRVRI"."path", "__STORED_2W3POQRVRI"."start", "__STORED_2W3POQRVRI"."submission", ("qti"."__submission_mode_names_ihmg3iyv22"())["__STORED_2W3POQRVRI"."submission" + 1]::"pg_catalog"."text", "__STORED_2W3POQRVRI"."test"
FROM "qti_queries"."__stored_2w3poqrvri" AS "__STORED_2W3POQRVRI";

CREATE VIEW "__qti_queries"."test_root" ("package", "path", "start", "test") AS
SELECT "__STORED_TDSDSWEM3T"."package", "__STORED_TDSDSWEM3T"."path", "__STORED_TDSDSWEM3T"."start", "__STORED_TDSDSWEM3T"."test"
FROM "qti_queries"."__stored_tdsdswem3t" AS "__STORED_TDSDSWEM3T";

CREATE VIEW "__qti_queries"."text_reference_string_value" ("lead", "package", "params", "path", "start", "string_value", "target", "trail") AS
SELECT "__STORED_2UER27ORVR"."lead", "__STORED_2UER27ORVR"."package", "__STORED_2UER27ORVR"."params", "__STORED_2UER27ORVR"."path", "__STORED_2UER27ORVR"."start", "__STORED_2UER27ORVR"."string_value", "__STORED_2UER27ORVR"."target", "__STORED_2UER27ORVR"."trail"
FROM "qti_queries"."__stored_2uer27orvr" AS "__STORED_2UER27ORVR";

CREATE VIEW "__qti_queries"."tolerance_token" ("at", "package", "path", "start", "token") AS
SELECT "__STORED_JPEAVIWIXU"."at", "__STORED_JPEAVIWIXU"."package", "__STORED_JPEAVIWIXU"."path", "__STORED_JPEAVIWIXU"."start", "__STORED_JPEAVIWIXU"."token"
FROM "qti_queries"."__stored_jpeaviwixu" AS "__STORED_JPEAVIWIXU";

CREATE VIEW "__qti_queries"."trimmed_mark" ("fragment", "package", "path", "start", "value_digest") AS
SELECT "__STORED_2GDNJ5NHF5"."fragment", "__STORED_2GDNJ5NHF5"."package", "__STORED_2GDNJ5NHF5"."path", "__STORED_2GDNJ5NHF5"."start", "__STORED_2GDNJ5NHF5"."value_digest"
FROM "qti_queries"."__stored_2gdnj5nhf5" AS "__STORED_2GDNJ5NHF5";

CREATE VIEW "__qti_queries"."typed_href" ("package", "path", "scope", "scope_name", "start", "type", "type_name") AS
SELECT "__STORED_B3D4ZTZJMZ"."package", "__STORED_B3D4ZTZJMZ"."path", "__STORED_B3D4ZTZJMZ"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["__STORED_B3D4ZTZJMZ"."scope" + 1]::"pg_catalog"."text", "__STORED_B3D4ZTZJMZ"."start", "__STORED_B3D4ZTZJMZ"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_B3D4ZTZJMZ"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_b3d4ztzjmz" AS "__STORED_B3D4ZTZJMZ";

CREATE VIEW "__qti_queries"."typed_path" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_KQPA24OUY4"."package", "__STORED_KQPA24OUY4"."path", "__STORED_KQPA24OUY4"."start", "__STORED_KQPA24OUY4"."target", "__STORED_KQPA24OUY4"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_KQPA24OUY4"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_kqpa24ouy4" AS "__STORED_KQPA24OUY4";

CREATE VIEW "__qti_queries"."typed_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_NF5OOZCF6A"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_NF5OOZCF6A"."base_type" + 1]::"pg_catalog"."text", "__STORED_NF5OOZCF6A"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_NF5OOZCF6A"."cardinality" + 1]::"pg_catalog"."text", "__STORED_NF5OOZCF6A"."package", "__STORED_NF5OOZCF6A"."path", "__STORED_NF5OOZCF6A"."start", "__STORED_NF5OOZCF6A"."text"
FROM "qti_queries"."__stored_nf5oozcf6a" AS "__STORED_NF5OOZCF6A";

CREATE VIEW "__qti_queries"."unassembled_reference" ("package", "path", "token_digest") AS
SELECT "__STORED_ZODAGOIPSR"."package", "__STORED_ZODAGOIPSR"."path", "__STORED_ZODAGOIPSR"."token_digest"
FROM "qti_queries"."__stored_zodagoipsr" AS "__STORED_ZODAGOIPSR";

CREATE VIEW "__qti_queries"."unclaimed_name" ("identifier", "package", "path") AS
SELECT "__STORED_OJCOIOO6YX"."identifier", "__STORED_OJCOIOO6YX"."package", "__STORED_OJCOIOO6YX"."path"
FROM "qti_queries"."__stored_ojcoioo6yx" AS "__STORED_OJCOIOO6YX";

CREATE VIEW "__qti_queries"."unknown_operand_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_OM4TYSUO7G"."assembly", "__STORED_OM4TYSUO7G"."instance", "__STORED_OM4TYSUO7G"."operator", "__STORED_OM4TYSUO7G"."package", "__STORED_OM4TYSUO7G"."path"
FROM "qti_queries"."__stored_om4tysuo7g" AS "__STORED_OM4TYSUO7G";

CREATE VIEW "__qti_queries"."unknown_tail_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_DPGBD5LQ2T"."assembly", "__STORED_DPGBD5LQ2T"."instance", "__STORED_DPGBD5LQ2T"."operator", "__STORED_DPGBD5LQ2T"."package", "__STORED_DPGBD5LQ2T"."path"
FROM "qti_queries"."__stored_dpgbd5lq2t" AS "__STORED_DPGBD5LQ2T";

CREATE VIEW "__qti_queries"."unplaced_include" ("cause", "cause_name", "package", "path", "start") AS
SELECT "__STORED_FHE4V4SJE3"."cause", ("qti"."__unplaced_cause_names_p5tit5zgq3"())["__STORED_FHE4V4SJE3"."cause" + 1]::"pg_catalog"."text", "__STORED_FHE4V4SJE3"."package", "__STORED_FHE4V4SJE3"."path", "__STORED_FHE4V4SJE3"."start"
FROM "qti_queries"."__stored_fhe4v4sje3" AS "__STORED_FHE4V4SJE3";

CREATE VIEW "__qti_queries"."unread_type_href" ("package", "path", "start", "target") AS
SELECT "__STORED_2O4EKMQ4BU"."package", "__STORED_2O4EKMQ4BU"."path", "__STORED_2O4EKMQ4BU"."start", "__STORED_2O4EKMQ4BU"."target"
FROM "qti_queries"."__stored_2o4ekmq4bu" AS "__STORED_2O4EKMQ4BU";

CREATE VIEW "__qti_queries"."untargeted_item_ref" ("package", "path", "start", "target") AS
SELECT "__STORED_CU2SXWBU2B"."package", "__STORED_CU2SXWBU2B"."path", "__STORED_CU2SXWBU2B"."start", "__STORED_CU2SXWBU2B"."target"
FROM "qti_queries"."__stored_cu2sxwbu2b" AS "__STORED_CU2SXWBU2B";

CREATE VIEW "__qti_queries"."untyped_unweighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_32XQF6LNJG"."assembly", "__STORED_32XQF6LNJG"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_32XQF6LNJG"."base_type" + 1]::"pg_catalog"."text", "__STORED_32XQF6LNJG"."instance", "__STORED_32XQF6LNJG"."package", "__STORED_32XQF6LNJG"."path", "__STORED_32XQF6LNJG"."start"
FROM "qti_queries"."__stored_32xqf6lnjg" AS "__STORED_32XQF6LNJG";

CREATE VIEW "__qti_queries"."untyped_weighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_EAJ3BW2QRM"."assembly", "__STORED_EAJ3BW2QRM"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_EAJ3BW2QRM"."base_type" + 1]::"pg_catalog"."text", "__STORED_EAJ3BW2QRM"."instance", "__STORED_EAJ3BW2QRM"."package", "__STORED_EAJ3BW2QRM"."path", "__STORED_EAJ3BW2QRM"."start"
FROM "qti_queries"."__stored_eaj3bw2qrm" AS "__STORED_EAJ3BW2QRM";

CREATE VIEW "__qti_queries"."unweighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_QBYXWZUI4V"."assembly", "__STORED_QBYXWZUI4V"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_QBYXWZUI4V"."base_type" + 1]::"pg_catalog"."text", "__STORED_QBYXWZUI4V"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_QBYXWZUI4V"."cardinality" + 1]::"pg_catalog"."text", "__STORED_QBYXWZUI4V"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_QBYXWZUI4V"."element_base" + 1]::"pg_catalog"."text", "__STORED_QBYXWZUI4V"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_QBYXWZUI4V"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_QBYXWZUI4V"."instance", "__STORED_QBYXWZUI4V"."package", "__STORED_QBYXWZUI4V"."path", "__STORED_QBYXWZUI4V"."start"
FROM "qti_queries"."__stored_qbyxwzui4v" AS "__STORED_QBYXWZUI4V";

CREATE VIEW "__qti_queries"."usage_value_base_type" ("base_type", "base_type_name", "package", "path", "start", "text") AS
SELECT "__STORED_HRS3UK4VJL"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_HRS3UK4VJL"."base_type" + 1]::"pg_catalog"."text", "__STORED_HRS3UK4VJL"."package", "__STORED_HRS3UK4VJL"."path", "__STORED_HRS3UK4VJL"."start", "__STORED_HRS3UK4VJL"."text"
FROM "qti_queries"."__stored_hrs3uk4vjl" AS "__STORED_HRS3UK4VJL";

CREATE VIEW "__qti_queries"."variable_mapping" ("package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_S4EHDEHGGU"."package", "__STORED_S4EHDEHGGU"."path", "__STORED_S4EHDEHGGU"."ref", "__STORED_S4EHDEHGGU"."source", "__STORED_S4EHDEHGGU"."start", "__STORED_S4EHDEHGGU"."target"
FROM "qti_queries"."__stored_s4ehdehggu" AS "__STORED_S4EHDEHGGU";

CREATE VIEW "__qti_queries"."weight_value" ("identifier", "package", "path", "ref", "start", "value") AS
SELECT "__STORED_DZSYYBERQM"."identifier", "__STORED_DZSYYBERQM"."package", "__STORED_DZSYYBERQM"."path", "__STORED_DZSYYBERQM"."ref", "__STORED_DZSYYBERQM"."start", "__STORED_DZSYYBERQM"."value"
FROM "qti_queries"."__stored_dzsyyberqm" AS "__STORED_DZSYYBERQM";

CREATE VIEW "__qti_queries"."weighted_base_type" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_C54INRSFY7"."package", "__STORED_C54INRSFY7"."path", "__STORED_C54INRSFY7"."start", "__STORED_C54INRSFY7"."value", "__STORED_C54INRSFY7"."value_digest"
FROM "qti_queries"."__stored_c54inrsfy7" AS "__STORED_C54INRSFY7";

CREATE VIEW "__qti_queries"."weighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_7MWNU6MR4Q"."assembly", "__STORED_7MWNU6MR4Q"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_7MWNU6MR4Q"."base_type" + 1]::"pg_catalog"."text", "__STORED_7MWNU6MR4Q"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_7MWNU6MR4Q"."cardinality" + 1]::"pg_catalog"."text", "__STORED_7MWNU6MR4Q"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_7MWNU6MR4Q"."element_base" + 1]::"pg_catalog"."text", "__STORED_7MWNU6MR4Q"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_7MWNU6MR4Q"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_7MWNU6MR4Q"."instance", "__STORED_7MWNU6MR4Q"."package", "__STORED_7MWNU6MR4Q"."path", "__STORED_7MWNU6MR4Q"."start"
FROM "qti_queries"."__stored_7mwnu6mr4q" AS "__STORED_7MWNU6MR4Q";

CREATE VIEW "__qti_queries"."weighted_variable" ("package", "path", "start") AS
SELECT "__STORED_UXVLJ6C5M2"."package", "__STORED_UXVLJ6C5M2"."path", "__STORED_UXVLJ6C5M2"."start"
FROM "qti_queries"."__stored_uxvlj6c5m2" AS "__STORED_UXVLJ6C5M2";

CREATE VIEW "__qti_views"."catalog_id" ("id", "id_digest", "package", "path", "start") AS
SELECT "__STORED_TTN2CFJEAK"."id", "__STORED_TTN2CFJEAK"."id_digest", "__STORED_TTN2CFJEAK"."package", "__STORED_TTN2CFJEAK"."path", "__STORED_TTN2CFJEAK"."start"
FROM "qti_views"."__stored_ttn2cfjeak" AS "__STORED_TTN2CFJEAK";

CREATE VIEW "__qti_views"."cell_table" ("package", "path", "start", "table") AS
SELECT "__STORED_ZSQROSWS6U"."package", "__STORED_ZSQROSWS6U"."path", "__STORED_ZSQROSWS6U"."start", "__STORED_ZSQROSWS6U"."table"
FROM "qti_views"."__stored_zsqrosws6u" AS "__STORED_ZSQROSWS6U";

CREATE VIEW "__qti_views"."declaration_base_type" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_GC6ENMDW64"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_GC6ENMDW64"."code" + 1]::"pg_catalog"."text", "__STORED_GC6ENMDW64"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GC6ENMDW64"."kind" + 1]::"pg_catalog"."text", "__STORED_GC6ENMDW64"."package", "__STORED_GC6ENMDW64"."path", "__STORED_GC6ENMDW64"."start", "__STORED_GC6ENMDW64"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_GC6ENMDW64"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_gc6enmdw64" AS "__STORED_GC6ENMDW64";

CREATE VIEW "__qti_views"."declaration_cardinality" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_7WRQWVVUZT"."code", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_7WRQWVVUZT"."code" + 1]::"pg_catalog"."text", "__STORED_7WRQWVVUZT"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7WRQWVVUZT"."kind" + 1]::"pg_catalog"."text", "__STORED_7WRQWVVUZT"."package", "__STORED_7WRQWVVUZT"."path", "__STORED_7WRQWVVUZT"."start"
FROM "qti_views"."__stored_7wrqwvvuzt" AS "__STORED_7WRQWVVUZT";

CREATE VIEW "__qti_views"."declaration_name" ("cardinality", "cardinality_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_H3CB7RU3R4"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_H3CB7RU3R4"."cardinality" + 1]::"pg_catalog"."text", "__STORED_H3CB7RU3R4"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_H3CB7RU3R4"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_H3CB7RU3R4"."identifier", "__STORED_H3CB7RU3R4"."package", "__STORED_H3CB7RU3R4"."path", "__STORED_H3CB7RU3R4"."start"
FROM "qti_views"."__stored_h3cb7ru3r4" AS "__STORED_H3CB7RU3R4";

CREATE VIEW "__qti_views"."header_token" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_OJAMLSQLGT"."at", "__STORED_OJAMLSQLGT"."package", "__STORED_OJAMLSQLGT"."path", "__STORED_OJAMLSQLGT"."start", "__STORED_OJAMLSQLGT"."token", "__STORED_OJAMLSQLGT"."token_digest"
FROM "qti_views"."__stored_ojamlsqlgt" AS "__STORED_OJAMLSQLGT";

CREATE VIEW "__qti_views"."id_value" ("admitted", "id_digest", "owner", "package", "path", "start") AS
SELECT "__STORED_WHJRCKLEHW"."admitted", "__STORED_WHJRCKLEHW"."id_digest", "__STORED_WHJRCKLEHW"."owner", "__STORED_WHJRCKLEHW"."package", "__STORED_WHJRCKLEHW"."path", "__STORED_WHJRCKLEHW"."start"
FROM "qti_views"."__stored_whjrcklehw" AS "__STORED_WHJRCKLEHW";

CREATE VIEW "__qti_views"."idref" ("at", "name", "name_name", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_YL4BUM2SVS"."at", "__STORED_YL4BUM2SVS"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_YL4BUM2SVS"."name" + 1]::"pg_catalog"."text", "__STORED_YL4BUM2SVS"."package", "__STORED_YL4BUM2SVS"."path", "__STORED_YL4BUM2SVS"."start", "__STORED_YL4BUM2SVS"."token", "__STORED_YL4BUM2SVS"."token_digest"
FROM "qti_views"."__stored_yl4bum2svs" AS "__STORED_YL4BUM2SVS";

CREATE VIEW "__qti_views"."lang_value" ("package", "path", "scope", "start", "value") AS
SELECT "__STORED_55FALCRL6I"."package", "__STORED_55FALCRL6I"."path", "__STORED_55FALCRL6I"."scope", "__STORED_55FALCRL6I"."start", "__STORED_55FALCRL6I"."value"
FROM "qti_views"."__stored_55falcrl6i" AS "__STORED_55FALCRL6I";

CREATE VIEW "__qti_views"."located_template" ("package", "path", "template") AS
SELECT "__STORED_UACMN5FJ6B"."package", "__STORED_UACMN5FJ6B"."path", "__STORED_UACMN5FJ6B"."template"
FROM "qti_views"."__stored_uacmn5fj6b" AS "__STORED_UACMN5FJ6B";

CREATE VIEW "__qti_views"."lookup_value" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_QW37CEJMKP"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_QW37CEJMKP"."name" + 1]::"pg_catalog"."text", "__STORED_QW37CEJMKP"."package", "__STORED_QW37CEJMKP"."path", "__STORED_QW37CEJMKP"."start", "__STORED_QW37CEJMKP"."value"
FROM "qti_views"."__stored_qw37cejmkp" AS "__STORED_QW37CEJMKP";

CREATE VIEW "__qti_views"."map_key" ("key", "package", "path", "start") AS
SELECT "__STORED_SL4XBZRM23"."key", "__STORED_SL4XBZRM23"."package", "__STORED_SL4XBZRM23"."path", "__STORED_SL4XBZRM23"."start"
FROM "qti_views"."__stored_sl4xbzrm23" AS "__STORED_SL4XBZRM23";

CREATE VIEW "__qti_views"."mastery_value" ("package", "path", "start", "value") AS
SELECT "__STORED_TW5SUJ2NRV"."package", "__STORED_TW5SUJ2NRV"."path", "__STORED_TW5SUJ2NRV"."start", "__STORED_TW5SUJ2NRV"."value"
FROM "qti_views"."__stored_tw5suj2nrv" AS "__STORED_TW5SUJ2NRV";

CREATE VIEW "__qti_views"."normal_maximum" ("package", "path", "start", "value") AS
SELECT "__STORED_DYGTBX3PO2"."package", "__STORED_DYGTBX3PO2"."path", "__STORED_DYGTBX3PO2"."start", "__STORED_DYGTBX3PO2"."value"
FROM "qti_views"."__stored_dygtbx3po2" AS "__STORED_DYGTBX3PO2";

CREATE VIEW "__qti_views"."normal_minimum" ("package", "path", "start", "value") AS
SELECT "__STORED_BYOJJLWPU4"."package", "__STORED_BYOJJLWPU4"."path", "__STORED_BYOJJLWPU4"."start", "__STORED_BYOJJLWPU4"."value"
FROM "qti_views"."__stored_byojjlwpu4" AS "__STORED_BYOJJLWPU4";

CREATE VIEW "__qti_views"."placed_variable_ref_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "resolution", "resolution_name", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_W2TNOKXPUI"."assembly", "__STORED_W2TNOKXPUI"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_W2TNOKXPUI"."attribute" + 1]::"pg_catalog"."text", "__STORED_W2TNOKXPUI"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_W2TNOKXPUI"."base_type" + 1]::"pg_catalog"."text", "__STORED_W2TNOKXPUI"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_W2TNOKXPUI"."cardinality" + 1]::"pg_catalog"."text", "__STORED_W2TNOKXPUI"."identifier", "__STORED_W2TNOKXPUI"."instance", "__STORED_W2TNOKXPUI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_W2TNOKXPUI"."kind" + 1]::"pg_catalog"."text", "__STORED_W2TNOKXPUI"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_W2TNOKXPUI"."language" + 1]::"pg_catalog"."text", "__STORED_W2TNOKXPUI"."package", "__STORED_W2TNOKXPUI"."path", "__STORED_W2TNOKXPUI"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_W2TNOKXPUI"."resolution" + 1]::"pg_catalog"."text", "__STORED_W2TNOKXPUI"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_W2TNOKXPUI"."root_kind" + 1]::"pg_catalog"."text", "__STORED_W2TNOKXPUI"."start"
FROM "qti_views"."__stored_w2tnokxpui" AS "__STORED_W2TNOKXPUI";

CREATE VIEW "__qti_views"."record_node" ("kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start", "string_value") AS
SELECT "__STORED_IZDEJG5OQR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IZDEJG5OQR"."kind" + 1]::"pg_catalog"."text", "__STORED_IZDEJG5OQR"."package", "__STORED_IZDEJG5OQR"."parent", "__STORED_IZDEJG5OQR"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IZDEJG5OQR"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_IZDEJG5OQR"."path", "__STORED_IZDEJG5OQR"."start", "__STORED_IZDEJG5OQR"."string_value"
FROM "qti_views"."__stored_izdejg5oqr" AS "__STORED_IZDEJG5OQR";

CREATE VIEW "__qti_views"."ssml_value" ("fragment", "kind", "kind_name", "package", "path", "start", "value_digest") AS
SELECT "__STORED_JYA4QYDQ7J"."fragment", "__STORED_JYA4QYDQ7J"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JYA4QYDQ7J"."kind" + 1]::"pg_catalog"."text", "__STORED_JYA4QYDQ7J"."package", "__STORED_JYA4QYDQ7J"."path", "__STORED_JYA4QYDQ7J"."start", "__STORED_JYA4QYDQ7J"."value_digest"
FROM "qti_views"."__stored_jya4qydq7j" AS "__STORED_JYA4QYDQ7J";

CREATE VIEW "__qti_views"."text_idref" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_RB25GJJ66F"."at", "__STORED_RB25GJJ66F"."package", "__STORED_RB25GJJ66F"."path", "__STORED_RB25GJJ66F"."start", "__STORED_RB25GJJ66F"."token", "__STORED_RB25GJJ66F"."token_digest"
FROM "qti_views"."__stored_rb25gjj66f" AS "__STORED_RB25GJJ66F";

CREATE VIEW "__qti_views"."typed_declaration_name" ("base_type", "base_type_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_RTQ4CDJ62P"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_RTQ4CDJ62P"."base_type" + 1]::"pg_catalog"."text", "__STORED_RTQ4CDJ62P"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_RTQ4CDJ62P"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_RTQ4CDJ62P"."identifier", "__STORED_RTQ4CDJ62P"."package", "__STORED_RTQ4CDJ62P"."path", "__STORED_RTQ4CDJ62P"."start", "__STORED_RTQ4CDJ62P"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_RTQ4CDJ62P"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_rtq4cdj62p" AS "__STORED_RTQ4CDJ62P";

CREATE VIEW "__qti_views"."variable_ref_node" ("after", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "language", "language_name", "lexical", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_B3FKG5CHVA"."after", "__STORED_B3FKG5CHVA"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_B3FKG5CHVA"."attribute" + 1]::"pg_catalog"."text", "__STORED_B3FKG5CHVA"."before", "__STORED_B3FKG5CHVA"."identifier", "__STORED_B3FKG5CHVA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_B3FKG5CHVA"."kind" + 1]::"pg_catalog"."text", "__STORED_B3FKG5CHVA"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_B3FKG5CHVA"."language" + 1]::"pg_catalog"."text", "__STORED_B3FKG5CHVA"."lexical", "__STORED_B3FKG5CHVA"."package", "__STORED_B3FKG5CHVA"."path", "__STORED_B3FKG5CHVA"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_B3FKG5CHVA"."root_kind" + 1]::"pg_catalog"."text", "__STORED_B3FKG5CHVA"."start"
FROM "qti_views"."__stored_b3fkg5chva" AS "__STORED_B3FKG5CHVA";

CREATE VIEW "__qti_views"."__stored_7olbiagqi4" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_A5MKOTS33G"."assembly", "__STORED_A5MKOTS33G"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_A5MKOTS33G"."attribute" + 1]::"pg_catalog"."text", "__STORED_A5MKOTS33G"."package", "__STORED_A5MKOTS33G"."path", "__STORED_A5MKOTS33G"."scope", "__STORED_A5MKOTS33G"."scope_instance", "__STORED_A5MKOTS33G"."scope_path", "__STORED_A5MKOTS33G"."start", "__STORED_A5MKOTS33G"."variable"
FROM "qti_views"."__stored_a5mkots33g" AS "__STORED_A5MKOTS33G";

CREATE VIEW "__qti_views"."__stored_xydsoidkzc" ("package", "path", "start", "token_digest") AS
SELECT "__STORED_3ZF3AT5NUT"."package", "__STORED_3ZF3AT5NUT"."path", "__STORED_3ZF3AT5NUT"."start", "__STORED_3ZF3AT5NUT"."token_digest"
FROM "qti_views"."__stored_3zf3at5nut" AS "__STORED_3ZF3AT5NUT";

CREATE VIEW "__qti_views"."__stored_mccz223pe3" ("assembly", "declaration_kind", "declaration_kind_name", "instance", "package", "scope_name", "start", "variable") AS
SELECT "__STORED_XZHL66DZDB"."assembly", "__STORED_XZHL66DZDB"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_XZHL66DZDB"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_XZHL66DZDB"."instance", "__STORED_XZHL66DZDB"."package", "__STORED_XZHL66DZDB"."scope_name", "__STORED_XZHL66DZDB"."start", "__STORED_XZHL66DZDB"."variable"
FROM "qti_views"."__stored_xzhl66dzdb" AS "__STORED_XZHL66DZDB";

CREATE VIEW "__qti_views"."__stored_eaw4er2nxh" ("document", "package", "path", "record") AS
SELECT "__STORED_DSKPKK6TEM"."document", "__STORED_DSKPKK6TEM"."package", "__STORED_DSKPKK6TEM"."path", "__STORED_DSKPKK6TEM"."record"
FROM "qti_views"."__stored_dskpkk6tem" AS "__STORED_DSKPKK6TEM";

CREATE VIEW "__qti_views"."__stored_kgejn22hoa" ("assembly", "instance", "package", "path") AS
SELECT "__STORED_FOXSVCX5CS"."assembly", "__STORED_FOXSVCX5CS"."instance", "__STORED_FOXSVCX5CS"."package", "__STORED_FOXSVCX5CS"."path"
FROM "qti_views"."__stored_foxsvcx5cs" AS "__STORED_FOXSVCX5CS";

CREATE VIEW "__qti_views"."__stored_4znry2c45v" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_Q4BRLTVTPY"."assembly", "__STORED_Q4BRLTVTPY"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Q4BRLTVTPY"."attribute" + 1]::"pg_catalog"."text", "__STORED_Q4BRLTVTPY"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_Q4BRLTVTPY"."base_type" + 1]::"pg_catalog"."text", "__STORED_Q4BRLTVTPY"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_Q4BRLTVTPY"."cardinality" + 1]::"pg_catalog"."text", "__STORED_Q4BRLTVTPY"."instance", "__STORED_Q4BRLTVTPY"."package", "__STORED_Q4BRLTVTPY"."path", "__STORED_Q4BRLTVTPY"."scope", "__STORED_Q4BRLTVTPY"."scope_instance", "__STORED_Q4BRLTVTPY"."scope_path", "__STORED_Q4BRLTVTPY"."start", "__STORED_Q4BRLTVTPY"."variable"
FROM "qti_views"."__stored_q4brltvtpy" AS "__STORED_Q4BRLTVTPY";

CREATE VIEW "__qti_views"."__stored_7gtnqmsbwf" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_NXATSPYAEF"."assembly", "__STORED_NXATSPYAEF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_NXATSPYAEF"."attribute" + 1]::"pg_catalog"."text", "__STORED_NXATSPYAEF"."package", "__STORED_NXATSPYAEF"."path", "__STORED_NXATSPYAEF"."start"
FROM "qti_views"."__stored_nxatspyaef" AS "__STORED_NXATSPYAEF";

CREATE VIEW "__qti_views"."__stored_ab2wzha2x3" ("document", "package", "path", "record", "root", "string") AS
SELECT "__STORED_ALL3MHYZGB"."document", "__STORED_ALL3MHYZGB"."package", "__STORED_ALL3MHYZGB"."path", "__STORED_ALL3MHYZGB"."record", "__STORED_ALL3MHYZGB"."root", "__STORED_ALL3MHYZGB"."string"
FROM "qti_views"."__stored_all3mhyzgb" AS "__STORED_ALL3MHYZGB";

CREATE VIEW "__qti_views"."__stored_xehoftwxp7" ("document", "entry", "package", "path", "record", "text") AS
SELECT "__STORED_3EF2HHIE4T"."document", "__STORED_3EF2HHIE4T"."entry", "__STORED_3EF2HHIE4T"."package", "__STORED_3EF2HHIE4T"."path", "__STORED_3EF2HHIE4T"."record", "__STORED_3EF2HHIE4T"."text"
FROM "qti_views"."__stored_3ef2hhie4t" AS "__STORED_3EF2HHIE4T";

CREATE VIEW "__qti_views"."__stored_uynacwfgbi" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_NDQJYY5MBI"."assembly", "__STORED_NDQJYY5MBI"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_NDQJYY5MBI"."attribute" + 1]::"pg_catalog"."text", "__STORED_NDQJYY5MBI"."package", "__STORED_NDQJYY5MBI"."path", "__STORED_NDQJYY5MBI"."start"
FROM "qti_views"."__stored_ndqjyy5mbi" AS "__STORED_NDQJYY5MBI";

CREATE VIEW "__qti_views"."__stored_dhs3ywkrvc" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "decl_path", "decl_start", "instance", "package", "start") AS
SELECT "__STORED_R3KBJHFAP4"."assembly", "__STORED_R3KBJHFAP4"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_R3KBJHFAP4"."attribute" + 1]::"pg_catalog"."text", "__STORED_R3KBJHFAP4"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_R3KBJHFAP4"."base_type" + 1]::"pg_catalog"."text", "__STORED_R3KBJHFAP4"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_R3KBJHFAP4"."cardinality" + 1]::"pg_catalog"."text", "__STORED_R3KBJHFAP4"."decl_path", "__STORED_R3KBJHFAP4"."decl_start", "__STORED_R3KBJHFAP4"."instance", "__STORED_R3KBJHFAP4"."package", "__STORED_R3KBJHFAP4"."start"
FROM "qti_views"."__stored_r3kbjhfap4" AS "__STORED_R3KBJHFAP4";

CREATE VIEW "__qti_views"."__stored_7lkt65i5qr" ("document", "general", "package", "path", "record") AS
SELECT "__STORED_SCZDJW37DZ"."document", "__STORED_SCZDJW37DZ"."general", "__STORED_SCZDJW37DZ"."package", "__STORED_SCZDJW37DZ"."path", "__STORED_SCZDJW37DZ"."record"
FROM "qti_views"."__stored_sczdjw37dz" AS "__STORED_SCZDJW37DZ";

CREATE VIEW "__qti_views"."__stored_xtwuo2jheh" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "start", "variable") AS
SELECT "__STORED_XTSNOE3PCB"."assembly", "__STORED_XTSNOE3PCB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_XTSNOE3PCB"."attribute" + 1]::"pg_catalog"."text", "__STORED_XTSNOE3PCB"."package", "__STORED_XTSNOE3PCB"."path", "__STORED_XTSNOE3PCB"."scope", "__STORED_XTSNOE3PCB"."scope_instance", "__STORED_XTSNOE3PCB"."start", "__STORED_XTSNOE3PCB"."variable"
FROM "qti_views"."__stored_xtsnoe3pcb" AS "__STORED_XTSNOE3PCB";

CREATE VIEW "__qti_views"."__stored_7nhlqfktui" ("choices", "package", "path", "start") AS
SELECT "__STORED_E7JTAPUQO4"."choices", "__STORED_E7JTAPUQO4"."package", "__STORED_E7JTAPUQO4"."path", "__STORED_E7JTAPUQO4"."start"
FROM "qti_views"."__stored_e7jtapuqo4" AS "__STORED_E7JTAPUQO4";

GRANT :"qti_queries__author" TO :"qti_queries__author_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"qti_queries__uploader" TO :"qti_queries__uploader_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "__qti_queries", "__qti", "__qti_views" TO :"qti_queries__author";

GRANT SELECT ON TABLE "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_mb3uc4rc6g", "__qti"."__stored_hwli2mrbk7", "__qti"."__stored_vgqgkkik5x", "__qti"."__stored_2ntpp7axz4", "__qti"."__stored_dcvldyqlke", "__qti"."__stored_p7zpgo6vc5", "__qti"."__stored_fisnr75x7e", "__qti"."__stored_yhezcvvoc3", "__qti"."__stored_jbmmkfx6gj", "__qti"."__stored_ebvuny27nw", "__qti"."__stored_d466j2nltg", "__qti"."__stored_7hpptahzom", "__qti"."__stored_5ilbak6e5f", "__qti"."__stored_dtcmisai5h", "__qti"."__stored_dol62d74ge", "__qti"."__stored_j2cbsubwan", "__qti"."__stored_7xvmhjs6sn", "__qti"."__stored_wsmy5lxs54", "__qti"."__stored_c3xy233dak", "__qti"."__stored_2ibpdo2c5u", "__qti"."__stored_ottgibl2jw", "__qti"."__stored_2ylamefeyf", "__qti"."__stored_zlcfecj7rm", "__qti"."__stored_tiu7dvy3qj", "__qti"."__stored_ynwdv27qmh", "__qti"."__stored_pxpf2wrch5", "__qti"."__stored_erzrmv7fie", "__qti"."__stored_zk2lnfxk2e", "__qti"."__stored_33iibbli7w", "__qti"."__stored_vrz7huirfa", "__qti"."__stored_sxkbt3ust6", "__qti"."__stored_72wp2ylfn3", "__qti"."__stored_ilu47znklj", "__qti"."__stored_jtvmsysdr2", "__qti"."__stored_7wb4njscb2", "__qti"."__stored_nf4jeoajcf", "__qti"."__stored_4k2lmvmve6", "__qti"."__stored_nocuclpwbs", "__qti"."__stored_524vsxspk6", "__qti"."__stored_l6frk3b7ba", "__qti"."__stored_fnykn6rdkb", "__qti"."__stored_iumvuunuqj", "__qti"."__stored_xkfwkeghap", "__qti"."__stored_ojpfrvrna4", "__qti"."__stored_gboki27kk4", "__qti"."__stored_bp6us4pa2z", "__qti"."__stored_m624khxda4", "__qti"."__stored_r2jtu4md22", "__qti"."__stored_golfa5dsvs", "__qti"."__stored_3m2cwl3nik", "__qti"."__stored_stpvll3tbh", "__qti"."__stored_hfse3edpid", "__qti"."__stored_kv4us2cf6y", "__qti"."__stored_7liasgqn3l", "__qti"."__stored_guxpxlbnsp", "__qti"."__stored_inc4iygkuq", "__qti"."__stored_6xkrlstlpf", "__qti"."__stored_gtnbcsqszr", "__qti"."__stored_3xbdyazba5", "__qti"."__stored_72s2ayppzt", "__qti"."__stored_gdyqtyegmv", "__qti"."__stored_igjfjczrha", "__qti"."__stored_6v3mnq43oc", "__qti"."__stored_dukhnthqwz", "__qti"."__stored_nrcohxrlv7", "__qti"."__stored_o57u2fz2zk", "__qti"."__stored_mhiu5mbsxj", "__qti"."__stored_b6q7mtqo22", "__qti"."__stored_4kk44cblyi", "__qti"."__stored_dbpjl53jgd", "__qti"."__stored_usv46z4bsv", "__qti"."__stored_huztyohj2e", "__qti"."__stored_b2cjizj5cu", "__qti"."__stored_kl4ld4m5k2", "__qti"."__stored_ur2oylsj76", "__qti"."__stored_vz6n4zyici", "__qti"."__stored_j2vmlgj7te", "__qti"."__stored_26knripiv6", "__qti"."__stored_jy236rb3la", "__qti"."__stored_ct56n3u36k", "__qti"."__stored_mpgqdkjteh", "__qti"."__stored_4yvhpbmsf5", "__qti"."__stored_tl2lkq7a4j", "__qti"."__stored_mf37bt5fs4", "__qti"."__stored_7bwztgu62n", "__qti"."__stored_sb67szbp5l", "__qti"."__stored_iwz42q5oty", "__qti"."__stored_fsiwnuokuo", "__qti"."__stored_qxp2m3ubpq", "__qti"."__stored_xgvzjqoir2", "__qti"."__stored_ap3tllwmnh", "__qti"."__stored_itmwbzh5fb", "__qti"."__stored_5suxpq6mfj", "__qti"."__stored_rwv33ydoui", "__qti"."__stored_6lyxtss7ua", "__qti"."__stored_mony75kph4", "__qti"."__stored_u223223wpg", "__qti"."__stored_hpii42dnts", "__qti"."__stored_4glsngu42x", "__qti"."__stored_2ezw6pf24z", "__qti"."__stored_x3aucctxxw", "__qti"."__stored_u5qfo5fshz", "__qti"."__stored_cydb47qrsa", "__qti"."__stored_rleukjfdbm", "__qti"."__stored_fyyek7znqx", "__qti"."__stored_iotacmw5s6", "__qti"."__stored_igcph5mprt", "__qti"."__stored_fbxyn6lvia", "__qti"."__stored_ca3r2q4crj", "__qti"."__stored_mkco7woofj", "__qti"."__stored_4riffw2i7g", "__qti"."__stored_w5n52inhdn", "__qti"."__stored_3q2pyux3g5", "__qti"."__stored_cgp2ecslhx", "__qti"."__stored_cxwf5s7hnx", "__qti_views"."__stored_eaw4er2nxh", "__qti_views"."__stored_7lkt65i5qr", "__qti"."__stored_tcyd2x2b7m", "__qti"."__stored_pnhzeumxyj", "__qti_views"."__stored_kgejn22hoa", "__qti"."__stored_nq3armcgfg", "__qti"."__stored_4oy35sbw6b", "__qti"."__stored_x6hnyt6vga", "__qti"."__stored_dtayf4jauk", "__qti"."__stored_iyf6veb4mc", "__qti"."__stored_zrqiaux727", "__qti"."__stored_tz5lmicgmw", "__qti_views"."__stored_mccz223pe3", "__qti_views"."__stored_xtwuo2jheh", "__qti_views"."__stored_7olbiagqi4", "__qti_views"."__stored_4znry2c45v", "__qti"."__stored_zsv2mdl6xl", "__qti_views"."__stored_7nhlqfktui", "__qti_views"."__stored_xehoftwxp7", "__qti"."__stored_mmg6r25feu", "__qti"."__stored_cwvfkupr5z", "__qti_views"."__stored_ab2wzha2x3", "__qti_views"."__stored_xydsoidkzc", "__qti_views"."__stored_dhs3ywkrvc", "__qti"."__stored_ahzwz4eovj", "__qti_views"."__stored_7gtnqmsbwf", "__qti_views"."__stored_uynacwfgbi" TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__constant_6tq4po7nw6"(), "qti"."__constant_fspma7kjor"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_m2b6swbjpg"(), "qti"."__constant_gycrnsqroh"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_eeztpy4fi6"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_24gsp457be"(), "qti"."__constant_aboxsrcljh"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_pt2nlf5tfe"(), "qti"."__constant_ehpdwuazfp"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_ilsmlrv4rn"(), "qti"."__constant_hzp3al4znn"(), "qti"."__constant_n2z2a4uyw6"(), "qti"."__constant_lt5gyzu2ie"(), "qti"."__constant_trw5ag6vbl"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_p2lqhiaziu"(), "qti"."__constant_dfraxxfmoi"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_25xukdesgx"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_2szq2yinck"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_z2vjvne3io"(), "qti"."__constant_oveviyqvht"(), "qti"."__constant_6rnqslcfso"(), "qti"."__constant_ttedx5vn3k"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_6a44geeoht"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_6q2e63bhto"(), "qti"."__constant_g6oyyfttzw"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_rad4uhbzva"(), "qti"."__constant_qtigp7lvzc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_pcgb5latkm"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_5yil5sxoku"(), "qti"."__constant_csx3c5jera"(), "qti"."__constant_buwj6qbmap"(), "qti"."__constant_3irab4cub2"(), "qti"."__constant_ao5mbj3ukh"(), "qti"."__constant_qnicfbtyhh"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_ywprwhsg63"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_b25lkslkol"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_oqtke4h5mu"(), "qti"."__constant_zb54faapbs"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_m4hpl7rh2v"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_rxqruxgxt6"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_liilxhuqrj"(), "qti"."__constant_yg6vkuovwv"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_d4d4ej7oxh"(), "qti"."__constant_ibjzqrmu43"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_snx337u476"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kclguiw7tp"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_sywdwb244e"(), "qti"."__constant_bqoq27hf4b"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_2vjqk3ym75"(), "qti"."__constant_rnitcynfss"(), "qti"."__constant_jliv5ybd5f"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_uuv5myuxtg"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_2hc3nehvim"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_aafvty3wah"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_xji2gtxczx"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_jhgjcpnmip"(), "qti"."__constant_drya55lgvi"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_6ywqvozu2t"(), "qti"."__constant_clkl2ozih5"(), "qti"."__constant_62agn6ra2l"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_hceanuyjz4"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_t7xwxiyhvl"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_7vscd2gmr2"(), "qti"."__constant_4zzzodunil"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_woge3a7bbm"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_iogyvkhbbn"(), "qti"."__constant_erk4xz4v3d"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_b7gaby5cp5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_hnm2zjjqct"(), "qti"."__constant_24446ybvsz"(), "qti"."__constant_kfdglmgwkg"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_w6bzzekq7w"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_yzjewq3gl4"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_ck6xbijk2a"(), "qti"."__constant_f2peqlhxow"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_zei655nkpr"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_bhpjfcqwk7"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5pu6trqxqn"(), "qti"."__constant_cid7wutz6r"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_mnpfiqk3ku"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_74s5vidd2f"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_lix7a2qgpc"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_qdsptpwpdn"(), "qti"."__constant_k66yk4eyrd"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_zwpbyiat4v"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_idqixm5mfr"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_vmztpnm7jl"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_expkozj4sr"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_e4ftofy4tw"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_l6v6mdqq6b"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_o5afpvcpaj"(), "qti"."__constant_5zdvllkysr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_ougbyryzef"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_k7p3k2dldq"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_ro353pncb2"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_yuqao2rftg"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_zycshrf7wo"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_6bq3qwxfoa"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_fcliwprsfx"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_jjczpizw62"(), "qti"."__constant_mde7v5n76h"(), "qti"."__constant_ccfhqqrc2c"(), "qti"."__constant_a6kd6kpbhk"(), "qti"."__constant_luys6mkawb"(), "qti"."__constant_y24c2zah5r"(), "qti"."__constant_tjrh4tk22y"(), "qti"."__constant_r4jescan65"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_ihq7f766ro"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_nauygyylpv"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_q6mebkgasn"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_3ja5lqhbu3"(), "qti"."__constant_eltdht6njd"(), "qti"."__constant_r3cqjc4myq"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_a34dtpxh4m"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_7xudkczi5m"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_tmumagmtq2"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_sgpkb6hk7w"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_j3cmb4thc2"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_tzvpybzw74"(), "qti"."__cut_before_bayseziwsj"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_sizraxr4ih"("pg_catalog"."text"), "qti"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_d7jfyla3na"(), "qti"."__href_scope_names_y4pbuo4f5q"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_ulbko553n7"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__admission_map_live_xrc2h3fveq"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_gktrkb66r6"(), "qti"."__href_scope_live_zgj2x26s76"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_b7rifmc6m4"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_fpcln73bij"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_standalone_live_ql62ubmw6y"() TO :"qti_queries__author";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"qti_queries__author_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text") TO :"qti_queries__author_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "__qti_queries", "__qti", "__qti_views" TO :"qti_queries__uploader";

GRANT SELECT ON TABLE "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_mb3uc4rc6g", "__qti"."__stored_hwli2mrbk7", "__qti"."__stored_vgqgkkik5x", "__qti"."__stored_2ntpp7axz4", "__qti"."__stored_dcvldyqlke", "__qti"."__stored_p7zpgo6vc5", "__qti"."__stored_fisnr75x7e", "__qti"."__stored_yhezcvvoc3", "__qti"."__stored_jbmmkfx6gj", "__qti"."__stored_ebvuny27nw", "__qti"."__stored_d466j2nltg", "__qti"."__stored_7hpptahzom", "__qti"."__stored_5ilbak6e5f", "__qti"."__stored_dtcmisai5h", "__qti"."__stored_dol62d74ge", "__qti"."__stored_j2cbsubwan", "__qti"."__stored_7xvmhjs6sn", "__qti"."__stored_wsmy5lxs54", "__qti"."__stored_c3xy233dak", "__qti"."__stored_2ibpdo2c5u", "__qti"."__stored_ottgibl2jw", "__qti"."__stored_2ylamefeyf", "__qti"."__stored_zlcfecj7rm", "__qti"."__stored_tiu7dvy3qj", "__qti"."__stored_ynwdv27qmh", "__qti"."__stored_pxpf2wrch5", "__qti"."__stored_erzrmv7fie", "__qti"."__stored_zk2lnfxk2e", "__qti"."__stored_33iibbli7w", "__qti"."__stored_vrz7huirfa", "__qti"."__stored_sxkbt3ust6", "__qti"."__stored_72wp2ylfn3", "__qti"."__stored_ilu47znklj", "__qti"."__stored_jtvmsysdr2", "__qti"."__stored_7wb4njscb2", "__qti"."__stored_nf4jeoajcf", "__qti"."__stored_4k2lmvmve6", "__qti"."__stored_nocuclpwbs", "__qti"."__stored_524vsxspk6", "__qti"."__stored_l6frk3b7ba", "__qti"."__stored_fnykn6rdkb", "__qti"."__stored_iumvuunuqj", "__qti"."__stored_xkfwkeghap", "__qti"."__stored_ojpfrvrna4", "__qti"."__stored_gboki27kk4", "__qti"."__stored_bp6us4pa2z", "__qti"."__stored_m624khxda4", "__qti"."__stored_r2jtu4md22", "__qti"."__stored_golfa5dsvs", "__qti"."__stored_3m2cwl3nik", "__qti"."__stored_stpvll3tbh", "__qti"."__stored_hfse3edpid", "__qti"."__stored_kv4us2cf6y", "__qti"."__stored_7liasgqn3l", "__qti"."__stored_guxpxlbnsp", "__qti"."__stored_inc4iygkuq", "__qti"."__stored_6xkrlstlpf", "__qti"."__stored_gtnbcsqszr", "__qti"."__stored_3xbdyazba5", "__qti"."__stored_72s2ayppzt", "__qti"."__stored_gdyqtyegmv", "__qti"."__stored_igjfjczrha", "__qti"."__stored_6v3mnq43oc", "__qti"."__stored_dukhnthqwz", "__qti"."__stored_nrcohxrlv7", "__qti"."__stored_o57u2fz2zk", "__qti"."__stored_mhiu5mbsxj", "__qti"."__stored_b6q7mtqo22", "__qti"."__stored_4kk44cblyi", "__qti"."__stored_dbpjl53jgd", "__qti"."__stored_usv46z4bsv", "__qti"."__stored_huztyohj2e", "__qti"."__stored_b2cjizj5cu", "__qti"."__stored_kl4ld4m5k2", "__qti"."__stored_ur2oylsj76", "__qti"."__stored_vz6n4zyici", "__qti"."__stored_j2vmlgj7te", "__qti"."__stored_26knripiv6", "__qti"."__stored_jy236rb3la", "__qti"."__stored_ct56n3u36k", "__qti"."__stored_mpgqdkjteh", "__qti"."__stored_4yvhpbmsf5", "__qti"."__stored_tl2lkq7a4j", "__qti"."__stored_mf37bt5fs4", "__qti"."__stored_7bwztgu62n", "__qti"."__stored_sb67szbp5l", "__qti"."__stored_iwz42q5oty", "__qti"."__stored_fsiwnuokuo", "__qti"."__stored_qxp2m3ubpq", "__qti"."__stored_xgvzjqoir2", "__qti"."__stored_ap3tllwmnh", "__qti"."__stored_itmwbzh5fb", "__qti"."__stored_5suxpq6mfj", "__qti"."__stored_rwv33ydoui", "__qti"."__stored_6lyxtss7ua", "__qti"."__stored_mony75kph4", "__qti"."__stored_u223223wpg", "__qti"."__stored_hpii42dnts", "__qti"."__stored_4glsngu42x", "__qti"."__stored_2ezw6pf24z", "__qti"."__stored_x3aucctxxw", "__qti"."__stored_u5qfo5fshz", "__qti"."__stored_cydb47qrsa", "__qti"."__stored_rleukjfdbm", "__qti"."__stored_fyyek7znqx", "__qti"."__stored_iotacmw5s6", "__qti"."__stored_igcph5mprt", "__qti"."__stored_fbxyn6lvia", "__qti"."__stored_ca3r2q4crj", "__qti"."__stored_mkco7woofj", "__qti"."__stored_4riffw2i7g", "__qti"."__stored_w5n52inhdn", "__qti"."__stored_3q2pyux3g5", "__qti"."__stored_cgp2ecslhx", "__qti"."__stored_cxwf5s7hnx", "__qti_views"."__stored_eaw4er2nxh", "__qti_views"."__stored_7lkt65i5qr", "__qti"."__stored_tcyd2x2b7m", "__qti"."__stored_pnhzeumxyj", "__qti_views"."__stored_kgejn22hoa", "__qti"."__stored_nq3armcgfg", "__qti"."__stored_4oy35sbw6b", "__qti"."__stored_x6hnyt6vga", "__qti"."__stored_dtayf4jauk", "__qti"."__stored_iyf6veb4mc", "__qti"."__stored_zrqiaux727", "__qti"."__stored_tz5lmicgmw", "__qti_views"."__stored_mccz223pe3", "__qti_views"."__stored_xtwuo2jheh", "__qti_views"."__stored_7olbiagqi4", "__qti_views"."__stored_4znry2c45v", "__qti"."__stored_zsv2mdl6xl", "__qti_views"."__stored_7nhlqfktui", "__qti_views"."__stored_xehoftwxp7", "__qti"."__stored_mmg6r25feu", "__qti"."__stored_cwvfkupr5z", "__qti_views"."__stored_ab2wzha2x3", "__qti_views"."__stored_xydsoidkzc", "__qti_views"."__stored_dhs3ywkrvc", "__qti"."__stored_ahzwz4eovj", "__qti_views"."__stored_7gtnqmsbwf", "__qti_views"."__stored_uynacwfgbi" TO :"qti_queries__uploader";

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

GRANT EXECUTE ON FUNCTION "qti"."__constant_6tq4po7nw6"(), "qti"."__constant_fspma7kjor"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_m2b6swbjpg"(), "qti"."__constant_gycrnsqroh"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_eeztpy4fi6"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_24gsp457be"(), "qti"."__constant_aboxsrcljh"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_pt2nlf5tfe"(), "qti"."__constant_ehpdwuazfp"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_ilsmlrv4rn"(), "qti"."__constant_hzp3al4znn"(), "qti"."__constant_n2z2a4uyw6"(), "qti"."__constant_lt5gyzu2ie"(), "qti"."__constant_trw5ag6vbl"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_p2lqhiaziu"(), "qti"."__constant_dfraxxfmoi"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_25xukdesgx"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_2szq2yinck"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_z2vjvne3io"(), "qti"."__constant_oveviyqvht"(), "qti"."__constant_6rnqslcfso"(), "qti"."__constant_ttedx5vn3k"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_6a44geeoht"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_6q2e63bhto"(), "qti"."__constant_g6oyyfttzw"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_rad4uhbzva"(), "qti"."__constant_qtigp7lvzc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_pcgb5latkm"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_5yil5sxoku"(), "qti"."__constant_csx3c5jera"(), "qti"."__constant_buwj6qbmap"(), "qti"."__constant_3irab4cub2"(), "qti"."__constant_ao5mbj3ukh"(), "qti"."__constant_qnicfbtyhh"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_ywprwhsg63"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_b25lkslkol"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_oqtke4h5mu"(), "qti"."__constant_zb54faapbs"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_m4hpl7rh2v"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_rxqruxgxt6"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_liilxhuqrj"(), "qti"."__constant_yg6vkuovwv"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_d4d4ej7oxh"(), "qti"."__constant_ibjzqrmu43"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_snx337u476"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kclguiw7tp"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_sywdwb244e"(), "qti"."__constant_bqoq27hf4b"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_2vjqk3ym75"(), "qti"."__constant_rnitcynfss"(), "qti"."__constant_jliv5ybd5f"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_uuv5myuxtg"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_2hc3nehvim"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_aafvty3wah"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_xji2gtxczx"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_jhgjcpnmip"(), "qti"."__constant_drya55lgvi"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_6ywqvozu2t"(), "qti"."__constant_clkl2ozih5"(), "qti"."__constant_62agn6ra2l"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_hceanuyjz4"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_t7xwxiyhvl"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_7vscd2gmr2"(), "qti"."__constant_4zzzodunil"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_woge3a7bbm"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_iogyvkhbbn"(), "qti"."__constant_erk4xz4v3d"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_b7gaby5cp5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_hnm2zjjqct"(), "qti"."__constant_24446ybvsz"(), "qti"."__constant_kfdglmgwkg"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_w6bzzekq7w"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_yzjewq3gl4"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_ck6xbijk2a"(), "qti"."__constant_f2peqlhxow"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_zei655nkpr"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_bhpjfcqwk7"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5pu6trqxqn"(), "qti"."__constant_cid7wutz6r"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_mnpfiqk3ku"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_74s5vidd2f"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_lix7a2qgpc"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_qdsptpwpdn"(), "qti"."__constant_k66yk4eyrd"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_zwpbyiat4v"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_idqixm5mfr"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_vmztpnm7jl"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_expkozj4sr"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_e4ftofy4tw"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_l6v6mdqq6b"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_o5afpvcpaj"(), "qti"."__constant_5zdvllkysr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_ougbyryzef"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_k7p3k2dldq"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_ro353pncb2"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_yuqao2rftg"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_zycshrf7wo"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_6bq3qwxfoa"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_fcliwprsfx"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_jjczpizw62"(), "qti"."__constant_mde7v5n76h"(), "qti"."__constant_ccfhqqrc2c"(), "qti"."__constant_a6kd6kpbhk"(), "qti"."__constant_luys6mkawb"(), "qti"."__constant_y24c2zah5r"(), "qti"."__constant_tjrh4tk22y"(), "qti"."__constant_r4jescan65"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_ihq7f766ro"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_nauygyylpv"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_q6mebkgasn"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_3ja5lqhbu3"(), "qti"."__constant_eltdht6njd"(), "qti"."__constant_r3cqjc4myq"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_a34dtpxh4m"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_7xudkczi5m"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_tmumagmtq2"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_sgpkb6hk7w"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_j3cmb4thc2"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_tzvpybzw74"(), "qti"."__cut_before_bayseziwsj"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_sizraxr4ih"("pg_catalog"."text"), "qti"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_d7jfyla3na"(), "qti"."__href_scope_names_y4pbuo4f5q"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_ulbko553n7"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__admission_map_live_xrc2h3fveq"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_gktrkb66r6"(), "qti"."__href_scope_live_zgj2x26s76"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_b7rifmc6m4"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_fpcln73bij"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_standalone_live_ql62ubmw6y"(), "qti"."__row_ezmllpcwmt"("qti"."resource_type", "qti"."node_kind"), "qti"."__row_hdsblfua72"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_6pmcebbwvg"("qti"."node_kind", "qti"."__text_dtweupoh47", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_mf5tbjlvzq"("qti"."__text_c6iptmtj2x"), "qti"."__row_bwtlabtuhh"("qti"."__text_c6iptmtj2x"), "qti"."__row_rofht3nanc"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_a35tnn67mt"("qti"."__text_tfkvgtjblt"), "qti"."__row_t2c2gw6g7v"("qti"."node_kind", "qti"."__domain_azhscbpabj"), "qti"."__row_ogvi7mubes"("qti"."governor", "qti"."attribute_name", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_s3afufiout"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_6gbykjsh6l"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_wrff3pybdp"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_2grzda5szi"("qti"."value_base"), "qti"."__row_dlooifa33s"("qti"."node_kind", "qti"."__text_xj3zno7u3h", "qti"."attribute_name"), "qti"."__row_mdmxg7naud"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_4d4ww2urg4"("qti"."governor", "qti"."attribute_name"), "qti"."__row_yxq4cj72s6"("qti"."node_kind", "qti"."node_kind", boolean, boolean), "qti"."__row_xardh6aely"("qti"."node_kind", "qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."position"), "qti"."__row_lftvrdgqi7"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_xe3vtyex4w"("qti"."node_kind", "qti"."node_kind"), "qti"."__row_nqwzyx4q23"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_ytyit4ozsw"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_wczkl5jgfh"("qti"."document_type", "qti"."__text_tn2inwix7f"), "qti"."__row_atcormr3u4"("qti"."node_kind", "qti"."node_kind", "qti"."attribute_name", "qti"."__text_r2monji6i2"), "qti"."__row_iwi3ie324u"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_fmlidgntrw"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_h6vjucvz3t"("qti"."__text_kgtzfmq7x6"), "qti"."__row_whdasjrjsa"("pg_catalog"."text", "qti"."href_scope"), "qti"."__row_o27pkbsa73"("qti"."node_kind", "qti"."node_kind", "qti"."governor", "qti"."__domain_azhscbpabj", "qti"."__text_tfkvgtjblt", "qti"."__text_tfkvgtjblt", "qti"."__text_c6iptmtj2x"), "qti"."__row_6yvdctmyry"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_qydqwpkdxc"("qti"."node_kind", "qti"."type_name"), "qti"."__row_j7etpo5pxz"("qti"."resource_type"), "qti"."__row_7b7kgqz54i"("qti"."__text_tfkvgtjblt"), "qti"."__row_zowi3yosa3"("pg_catalog"."text", "qti"."__text_c6iptmtj2x", "qti"."__text_c6iptmtj2x"), "qti"."__row_rlmxw6tihw"("qti"."__text_c6iptmtj2x"), "qti"."__row_hmzxgkfuyc"("qti"."__text_nhrekaddjj", "qti"."base_type"), "qti"."__row_mis3yqyzxq"("qti"."__text_tn2inwix7f"), "qti"."__row_vgkxmb3zal"("qti"."node_kind", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_c47fsjaxws"("qti"."__text_3dlgl63rv6", "qti"."__text_3dlgl63rv6", "qti"."__text_r2monji6i2"), "qti"."__row_ygx6tul4ne"("qti"."value_cardinality"), "qti"."__row_qqd72edapd"("qti"."__text_k5kwygzatl"), "qti"."__row_rurcc3peff"("qti"."position", "qti"."node_kind"), "qti"."__row_w6t5diqx4y"("qti"."governor", "qti"."node_kind", "qti"."type_name"), "qti"."__row_kf2itdjs3e"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_w2gdubljff"("qti"."__text_c6iptmtj2x"), "qti"."__row_2evapfc2yw"("qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."node_kind", "qti"."position"), "qti"."__row_xe6ro2trgp"("qti"."node_kind", "qti"."governor", "qti"."__text_c6iptmtj2x", "qti"."__text_gke7uypkov", "qti"."__text_gke7uypkov"), "qti"."__row_fmew34t4np"("qti"."base_type"), "qti"."__row_k4z724kxds"("qti"."__text_c6iptmtj2x", "qti"."node_kind", "qti"."attribute_name"), "qti"."__row_ahumazpiff"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_br42lwewdv"("qti"."__text_netnsfkgs7", "qti"."href_scope", "qti"."__text_b6ykamoeho", "qti"."__domain_azhscbpabj"), "qti"."__row_ep73mj57ds"("qti"."governor", "qti"."__text_xj3zno7u3h"), "qti"."__row_4bpx7xcjar"("qti"."__text_r2monji6i2", "qti"."node_kind", "qti"."value_base", "qti"."value_cardinality", "qti"."reference_resolution"), "qti"."__row_yziipbhq62"("qti"."governor", "qti"."attribute_name"), "qti"."__row_icsg2tgrso"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_6obs446jh4"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_3q2e4a2huj"("qti"."node_kind", "qti"."node_kind", "qti"."language"), "qti"."__row_vlay6tssa5"("qti"."__flag_bits_16_llpdtzgaon", "qti"."node_kind") TO :"qti_queries__uploader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"qti_queries__uploader_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text") TO :"qti_queries__uploader_app";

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

REVOKE ALL ON TABLE "qti"."assembled_document", "qti"."attribute", "qti"."attribute_entity", "qti"."binding_name", "qti"."candidate_path", "qti"."choice", "qti"."comment", "qti"."data_ssml", "qti"."data_ssml_member", "qti"."data_ssml_property", "qti"."doctype", "qti"."document", "qti"."document_id", "qti"."element_type", "qti"."encoding_decl", "qti"."entry", "qti"."file", "qti"."file_outside", "qti"."file_path", "qti"."fragment_context_name", "qti"."fragment_context_ref", "qti"."fragment_feedback_name", "qti"."fragment_feedback_ref", "qti"."fragment_printed_name", "qti"."fragment_printed_ref", "qti"."fragment_scope", "qti"."fragment_template_name", "qti"."fragment_template_ref", "qti"."hottext", "qti"."inclusion", "qti"."instance", "qti"."interaction", "qti"."interaction_attribute", "qti"."item_ref_document", "qti"."item_ref_href", "qti"."literal", "qti"."literal_typed", "qti"."media", "qti"."namespace", "qti"."node", "qti"."open_attribute", "qti"."open_attribute_entity", "qti"."open_element_name", "qti"."open_element_type", "qti"."package", "qti"."pci_module_form", "qti"."pi", "qti"."placed_binding", "qti"."placed_choice", "qti"."placed_expression", "qti"."placed_hottext", "qti"."placed_id", "qti"."placed_share_target", "qti"."placed_variable_ref", "qti"."reference", "qti"."reference_path", "qti"."referring_document", "qti"."resource_document", "qti"."resource_href", "qti"."resource_href_outside", "qti"."resource_href_path", "qti"."sd_decl", "qti"."share_fragment", "qti"."share_target", "qti"."site_target", "qti"."srcset", "qti"."srcset_candidate", "qti"."text_reference", "qti"."text_reference_path", "qti"."variable_ref", "qti"."xml_decl", "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_mmg6r25feu", "__qti"."__stored_2ntpp7axz4", "__qti"."__stored_7wb4njscb2", "__qti"."__stored_qxp2m3ubpq", "__qti"."__stored_jy236rb3la", "__qti"."__stored_33iibbli7w", "__qti"."__stored_fisnr75x7e", "__qti"."__stored_vrz7huirfa", "__qti"."__stored_gtnbcsqszr", "__qti"."__stored_zrqiaux727", "__qti"."__stored_x6hnyt6vga", "__qti_views"."__stored_7olbiagqi4", "__qti"."__stored_tiu7dvy3qj", "__qti"."__stored_rwv33ydoui", "__qti"."__stored_b6q7mtqo22", "__qti"."__stored_ilu47znklj", "__qti"."__stored_4riffw2i7g", "__qti"."__stored_c3xy233dak", "__qti_views"."__stored_xydsoidkzc", "__qti"."__stored_bp6us4pa2z", "__qti"."__stored_nrcohxrlv7", "__qti"."__stored_b2cjizj5cu", "__qti"."__stored_igjfjczrha", "__qti"."__stored_yhezcvvoc3", "__qti"."__stored_72s2ayppzt", "__qti_views"."__stored_mccz223pe3", "__qti"."__stored_pxpf2wrch5", "__qti"."__stored_3q2pyux3g5", "__qti"."__stored_nocuclpwbs", "__qti"."__stored_dol62d74ge", "__qti"."__stored_dcvldyqlke", "__qti"."__stored_m624khxda4", "__qti"."__stored_r2jtu4md22", "__qti"."__stored_iyf6veb4mc", "__qti"."__stored_4yvhpbmsf5", "__qti"."__stored_nf4jeoajcf", "__qti"."__stored_zk2lnfxk2e", "__qti"."__stored_hfse3edpid", "__qti"."__stored_zlcfecj7rm", "__qti"."__stored_mb3uc4rc6g", "__qti"."__stored_ap3tllwmnh", "__qti"."__stored_igcph5mprt", "__qti"."__stored_7bwztgu62n", "__qti_views"."__stored_eaw4er2nxh", "__qti"."__stored_pnhzeumxyj", "__qti"."__stored_iwz42q5oty", "__qti"."__stored_4oy35sbw6b", "__qti"."__stored_rleukjfdbm", "__qti"."__stored_huztyohj2e", "__qti"."__stored_2ibpdo2c5u", "__qti"."__stored_jbmmkfx6gj", "__qti"."__stored_ynwdv27qmh", "__qti_views"."__stored_kgejn22hoa", "__qti"."__stored_u223223wpg", "__qti"."__stored_tl2lkq7a4j", "__qti"."__stored_mkco7woofj", "__qti"."__stored_x3aucctxxw", "__qti"."__stored_gdyqtyegmv", "__qti"."__stored_nq3armcgfg", "__qti_views"."__stored_4znry2c45v", "__qti"."__stored_stpvll3tbh", "__qti"."__stored_4k2lmvmve6", "__qti"."__stored_guxpxlbnsp", "__qti"."__stored_tz5lmicgmw", "__qti"."__stored_hpii42dnts", "__qti_views"."__stored_7gtnqmsbwf", "__qti"."__stored_ur2oylsj76", "__qti"."__stored_3xbdyazba5", "__qti_views"."__stored_ab2wzha2x3", "__qti_views"."__stored_xehoftwxp7", "__qti"."__stored_gboki27kk4", "__qti"."__stored_6v3mnq43oc", "__qti"."__stored_fnykn6rdkb", "__qti"."__stored_dtayf4jauk", "__qti"."__stored_524vsxspk6", "__qti"."__stored_golfa5dsvs", "__qti"."__stored_ahzwz4eovj", "__qti"."__stored_6xkrlstlpf", "__qti"."__stored_l6frk3b7ba", "__qti"."__stored_xgvzjqoir2", "__qti"."__stored_mf37bt5fs4", "__qti"."__stored_hwli2mrbk7", "__qti"."__stored_o57u2fz2zk", "__qti"."__stored_itmwbzh5fb", "__qti"."__stored_wsmy5lxs54", "__qti"."__stored_vz6n4zyici", "__qti"."__stored_mpgqdkjteh", "__qti"."__stored_ct56n3u36k", "__qti"."__stored_ottgibl2jw", "__qti"."__stored_kl4ld4m5k2", "__qti"."__stored_7liasgqn3l", "__qti_views"."__stored_uynacwfgbi", "__qti"."__stored_cwvfkupr5z", "__qti"."__stored_w5n52inhdn", "__qti_views"."__stored_dhs3ywkrvc", "__qti"."__stored_fsiwnuokuo", "__qti"."__stored_kv4us2cf6y", "__qti"."__stored_mony75kph4", "__qti"."__stored_7xvmhjs6sn", "__qti"."__stored_dbpjl53jgd", "__qti"."__stored_dukhnthqwz", "__qti"."__stored_5suxpq6mfj", "__qti"."__stored_u5qfo5fshz", "__qti"."__stored_iotacmw5s6", "__qti"."__stored_p7zpgo6vc5", "__qti"."__stored_5ilbak6e5f", "__qti"."__stored_ca3r2q4crj", "__qti"."__stored_fbxyn6lvia", "__qti"."__stored_dtcmisai5h", "__qti"."__stored_usv46z4bsv", "__qti"."__stored_xkfwkeghap", "__qti"."__stored_sxkbt3ust6", "__qti_views"."__stored_7lkt65i5qr", "__qti"."__stored_fyyek7znqx", "__qti"."__stored_6lyxtss7ua", "__qti"."__stored_4kk44cblyi", "__qti"."__stored_ebvuny27nw", "__qti"."__stored_j2vmlgj7te", "__qti"."__stored_jtvmsysdr2", "__qti"."__stored_zsv2mdl6xl", "__qti"."__stored_iumvuunuqj", "__qti"."__stored_2ylamefeyf", "__qti"."__stored_4glsngu42x", "__qti"."__stored_7hpptahzom", "__qti_views"."__stored_xtwuo2jheh", "__qti"."__stored_cgp2ecslhx", "__qti"."__stored_2ezw6pf24z", "__qti"."__stored_inc4iygkuq", "__qti"."__stored_mhiu5mbsxj", "__qti"."__stored_vgqgkkik5x", "__qti"."__stored_cydb47qrsa", "__qti"."__stored_ojpfrvrna4", "__qti"."__stored_erzrmv7fie", "__qti"."__stored_72wp2ylfn3", "__qti"."__stored_sb67szbp5l", "__qti"."__stored_3m2cwl3nik", "__qti"."__stored_cxwf5s7hnx", "__qti_views"."__stored_7nhlqfktui", "__qti"."__stored_26knripiv6", "__qti"."__stored_tcyd2x2b7m", "__qti"."__stored_d466j2nltg", "__qti"."__stored_j2cbsubwan" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__sha256", "qti"."admission_map", "qti"."align_class", "qti"."align_direction", "qti"."align_state", "qti"."align_turn", "qti"."attribute_model", "qti"."attribute_name", "qti"."__attribute_name_bits_416_thr6i6sipt", "qti"."attribute_slot", "qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."base_type", "qti"."bound_facet", "qti"."bound_zero", "qti"."built_in", "qti"."cardinality", "qti"."cn_base", "qti"."cn_part", "qti"."cn_part_form", "qti"."cn_type", "qti"."content_model", "qti"."declaration_kind", "qti"."document_type", "qti"."domain_primitive", "qti"."entry_kind", "qti"."flag", "qti"."__flag_bits_16_llpdtzgaon", "qti"."follow_set", "qti"."governor", "qti"."href_scope", "qti"."identity", "qti"."include_set", "qti"."language", "qti"."navigation_mode", "qti"."node_kind", "qti"."__node_kind_bits_648_lh43fw4nuo", "qti"."position", "qti"."__position_bits_312_cnr3fptmz4", "qti"."reference_form", "qti"."reference_resolution", "qti"."reference_spelling", "qti"."resource_type", "qti"."shared_model", "qti"."submission_mode", "qti"."symbol_set", "qti"."type_name", "qti"."unplaced_cause", "qti"."use", "qti"."value_base", "qti"."__value_base_bits_16_7t6pwwxbsh", "qti"."value_cardinality", "qti"."__value_cardinality_bits_8_mma4mwhphy", "qti"."value_domain", "qti"."white_space", "qti"."xml_standalone", "qti"."__text_aqc6inemva", "qti"."__text_tn2inwix7f", "qti"."__text_c6iptmtj2x", "qti"."__text_phcitidkqs", "qti"."__text_xj3zno7u3h", "qti"."__text_r2monji6i2", "qti"."__text_7j6kgluyjp", "qti"."__text_l7nqeazg5h", "qti"."__text_xey6ryorh5", "qti"."__text_tfkvgtjblt", "qti"."__text_sac6h6c6eh", "qti"."__text_nhrekaddjj", "qti"."__text_zij47sgley", "qti"."__text_gke7uypkov", "qti"."__text_gysgx5gkhi", "qti"."__text_dtweupoh47", "qti"."__text_lecej62lgl", "qti"."__text_iyotu5swho", "qti"."__text_kgtzfmq7x6", "qti"."__text_23rzixl3a2", "qti"."__text_3adwbksayk", "qti"."__text_7dfilirtp3", "qti"."__text_k5kwygzatl", "qti"."__text_b6ykamoeho", "qti"."__text_4s4od7s5or", "qti"."__text_netnsfkgs7", "qti"."__text_3dlgl63rv6", "qti"."__text_aezrarw5qb", "qti"."__text_mzulxrnk4x", "qti"."__text_7nkeqry66t", "qti"."__text_hj52drittj", "qti"."__text_3yyv7z62gr", "qti"."__text_r2kdc4r77d", "qti"."__text_i4qty2ywff", "qti"."__domain_azhscbpabj", "qti"."__param_package_5kbmtohnug", "qti"."__param_path_bcrdrv5any" FROM PUBLIC;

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

COMMENT ON VIEW "__qti"."__stored_mmg6r25feu" IS 'whole view of stored canonical relation 02f0e4f99446486b6080ed54bc98f52807b503700af3e4bea6c822d7c70fa265';

COMMENT ON VIEW "__qti"."__stored_2ntpp7axz4" IS 'whole view of stored canonical relation 05812198cd7ea2872a481d419bba956db5e60a8456a73129702cb5583eded015';

COMMENT ON VIEW "__qti"."__stored_7wb4njscb2" IS 'whole view of stored canonical relation 05bb9c348421bd71f02f0c7e30657fed4627f2943aa032bf95f2fe31b1c3142a';

COMMENT ON VIEW "__qti"."__stored_qxp2m3ubpq" IS 'whole view of stored canonical relation 05cdc38d7760aaa2e13c8787374dd4bd43800055a6b2c03b2388a51cc1b80564';

COMMENT ON VIEW "__qti"."__stored_jy236rb3la" IS 'whole view of stored canonical relation 072504d10fe6f58f9816ff5c23c4f449a66d836807c25e08d91fdea224e87d3a';

COMMENT ON VIEW "__qti"."__stored_33iibbli7w" IS 'whole view of stored canonical relation 090e17ed86f3e2c32916b094d2e0136f1f17fd930628eedb3e52881a96f6605a';

COMMENT ON VIEW "__qti"."__stored_fisnr75x7e" IS 'whole view of stored canonical relation 09c80c32f326bc9e119e772ec7c5771b8e4bb9d0442322a971f484cf95df8116';

COMMENT ON VIEW "__qti"."__stored_vrz7huirfa" IS 'whole view of stored canonical relation 09fec4a3392c98c1dcefbd105704b35b7050f6a41a86feb7f29c7aaa111d89bf';

COMMENT ON VIEW "__qti"."__stored_gtnbcsqszr" IS 'whole view of stored canonical relation 0b466b0a90313edb07e4d9db528d73a0e2725c45ba84438184cdaeb638da3127';

COMMENT ON VIEW "__qti"."__stored_zrqiaux727" IS 'whole view of stored canonical relation 0c1bb6fdbfff387b036fa6da2bbefb3995336547e73f7dee87fe29be707157ce';

COMMENT ON VIEW "__qti"."__stored_x6hnyt6vga" IS 'whole view of stored canonical relation 0c5160c1a2dcc1629e04a83c100e7062eb1c820cfe2a9a1dc9a87760c753018b';

COMMENT ON VIEW "__qti"."__stored_tiu7dvy3qj" IS 'whole view of stored canonical relation 0dbf3d2b18421ccf50b05aee1163698439d1d82103f0862268d6fcd9563240df';

COMMENT ON VIEW "__qti"."__stored_rwv33ydoui" IS 'whole view of stored canonical relation 16159c33ca19055589a4c2104bedf239c413a3c8763115b2b0b76546a45c6a77';

COMMENT ON VIEW "__qti"."__stored_b6q7mtqo22" IS 'whole view of stored canonical relation 169f26f3e4dc45015ef1ec6215ffd0d6427f871b320c7ae5800aa36a85171014';

COMMENT ON VIEW "__qti"."__stored_ilu47znklj" IS 'whole view of stored canonical relation 1b4f8ebeffb78fb9f45c30e63ed9e2dce72792614651dc4f46785f34f0e4df5a';

COMMENT ON VIEW "__qti"."__stored_4riffw2i7g" IS 'whole view of stored canonical relation 1b6ff39741b4350e42411bf8d443c40d59a0b8f7cabcedfe8d08c8d88deb0b90';

COMMENT ON VIEW "__qti"."__stored_c3xy233dak" IS 'whole view of stored canonical relation 1c658fcfd909d5b3ec4e93d4b97eb8953aa958a4949b39857c0af47168652ef1';

COMMENT ON VIEW "__qti"."__stored_bp6us4pa2z" IS 'whole view of stored canonical relation 1f2f1a24afdb38ae7ad24f9387b797b211d8d36b89dc9372a96604591208178c';

COMMENT ON VIEW "__qti"."__stored_nrcohxrlv7" IS 'whole view of stored canonical relation 248bb1679ebb8ebca4fb9400f1854450952e28e7a2b11a3c7529e0de503017bc';

COMMENT ON VIEW "__qti"."__stored_b2cjizj5cu" IS 'whole view of stored canonical relation 264ae6127ebcfd56de614890f862739ed602dd10517a5dc6673de1a8254ad25c';

COMMENT ON VIEW "__qti"."__stored_igjfjczrha" IS 'whole view of stored canonical relation 26ce118a1d692e965fd97cf8c469b92b4865d81a8b5d31a700fa5b525c8914a9';

COMMENT ON VIEW "__qti"."__stored_yhezcvvoc3" IS 'whole view of stored canonical relation 26ea0bbab54cd4c038791d9aba260fd6db39c04522ff8012363fda6af6924fd3';

COMMENT ON VIEW "__qti"."__stored_72s2ayppzt" IS 'whole view of stored canonical relation 2ad4efdf788bbcf78e131107e6dde2c8c7b6e804746c0e161edf2e7a957dbe6a';

COMMENT ON VIEW "__qti"."__stored_pxpf2wrch5" IS 'whole view of stored canonical relation 2c87cd475dde7dbc2ac2a28e3403ec9edca887f7fb3b3c29824a5f179e8951da';

COMMENT ON VIEW "__qti"."__stored_3q2pyux3g5" IS 'whole view of stored canonical relation 30d56c49f7e8de4330062b555987ae86608e5c3626f7b06fe5668dfb74c0a259';

COMMENT ON VIEW "__qti"."__stored_nocuclpwbs" IS 'whole view of stored canonical relation 3308fd45d0a4d66cbda21287639115010d300de43daabd75bd77daf432b2f9b7';

COMMENT ON VIEW "__qti"."__stored_dol62d74ge" IS 'whole view of stored canonical relation 3520cd6af5dcef40994943429179d0ba2386802312d43b9993c16874761373cd';

COMMENT ON VIEW "__qti"."__stored_dcvldyqlke" IS 'whole view of stored canonical relation 364364ce92d15e887a9d6970fc0f0c05a88cce58a7340c33c2441025fbd462f9';

COMMENT ON VIEW "__qti"."__stored_m624khxda4" IS 'whole view of stored canonical relation 37fc14db5d5729d69440eb512ca22c164dc0e53f906cd608e4acbd73ac7c6a5e';

COMMENT ON VIEW "__qti"."__stored_r2jtu4md22" IS 'whole view of stored canonical relation 38868d81b582275db684475c5d8ccc143354463337b6bfaa4879dac8d0bf7fe1';

COMMENT ON VIEW "__qti"."__stored_iyf6veb4mc" IS 'whole view of stored canonical relation 399baf95d66c492e92e7bdfb7d3e3434068968445a6cb5898e90c09fbf45e24f';

COMMENT ON VIEW "__qti"."__stored_4yvhpbmsf5" IS 'whole view of stored canonical relation 3c036b8713d9b17a9f04f456f9183beba04880ed4839120a878d10779cfe96dd';

COMMENT ON VIEW "__qti"."__stored_nf4jeoajcf" IS 'whole view of stored canonical relation 3cc0ae967e96489dd8a79f509ee0e72a7f317cb3ecb593449c833db8cf32380d';

COMMENT ON VIEW "__qti"."__stored_zk2lnfxk2e" IS 'whole view of stored canonical relation 3f9619a6043a5b00d7abd3cac6d9e8ddee142ba6667c2047b3284f0082c5c8ac';

COMMENT ON VIEW "__qti"."__stored_hfse3edpid" IS 'whole view of stored canonical relation 405606afbbabeb67b6ef2d31986abdfca30597b4f37d6470cc33228fb72a63c1';

COMMENT ON VIEW "__qti"."__stored_zlcfecj7rm" IS 'whole view of stored canonical relation 42e108751ccda0ec4ff18b0e4f9f0eba728373394ea3843f45df61f415f2bb77';

COMMENT ON VIEW "__qti"."__stored_mb3uc4rc6g" IS 'whole view of stored canonical relation 448680c3080bac465c388d6c140dddb368a94e1bb47e9373bae9c463a17df7d9';

COMMENT ON VIEW "__qti"."__stored_ap3tllwmnh" IS 'whole view of stored canonical relation 46a03a0a7bff347a38e4a878344a8e4b3cad16e057d0bf11d424dbd548cd2128';

COMMENT ON VIEW "__qti"."__stored_igcph5mprt" IS 'whole view of stored canonical relation 48612cd06cfca1130f3ba612f168d106652067a1712f29e23f9b2be1df8a621d';

COMMENT ON VIEW "__qti"."__stored_7bwztgu62n" IS 'whole view of stored canonical relation 4de69477c3ee30f13da4ae20a808295abf1cc8b449e5237300ecbf055c5b6f95';

COMMENT ON VIEW "__qti"."__stored_pnhzeumxyj" IS 'whole view of stored canonical relation 505735fbf947c99121dc965e4d0d4ce7d434396ec7e748b07ad48a455ba8a43c';

COMMENT ON VIEW "__qti"."__stored_iwz42q5oty" IS 'whole view of stored canonical relation 510b356aace0eff00b4fd99d53ce1a23957e85400a13ae0e675efe020103e837';

COMMENT ON VIEW "__qti"."__stored_4oy35sbw6b" IS 'whole view of stored canonical relation 516d39519cae7a7fed6937e9b07486c1469a3e1dda7db8b0a8711693a7587100';

COMMENT ON VIEW "__qti"."__stored_rleukjfdbm" IS 'whole view of stored canonical relation 55254afab40353fdcbcae61cdfed0d3d480648add5924696ce098539861edfdc';

COMMENT ON VIEW "__qti"."__stored_huztyohj2e" IS 'whole view of stored canonical relation 5569f1da1426927c03ebc96860aeadbec18979faea0d316c19327ea4b7314835';

COMMENT ON VIEW "__qti"."__stored_2ibpdo2c5u" IS 'whole view of stored canonical relation 5971ccc8595a5e3be60a8b275a797bd18826b196f527f06018181f36db639d0d';

COMMENT ON VIEW "__qti"."__stored_jbmmkfx6gj" IS 'whole view of stored canonical relation 5d6479ea38e4bf60b2ecaa41f4e150e4810dde4a4c5431d90b61f8c20176ed2d';

COMMENT ON VIEW "__qti"."__stored_ynwdv27qmh" IS 'whole view of stored canonical relation 608f7c0ca6a6e882e211751ea0a9c36e4ff0cd3356f0a9956481fada7701d715';

COMMENT ON VIEW "__qti"."__stored_u223223wpg" IS 'whole view of stored canonical relation 61f3daaec6f3184e87b71350515b04de959ac09837c8853ef3110aceba97f852';

COMMENT ON VIEW "__qti"."__stored_tl2lkq7a4j" IS 'whole view of stored canonical relation 64b6a07597597fa7dcec71992c2330a410883cf06555c167985b6b4ba00fa6e9';

COMMENT ON VIEW "__qti"."__stored_mkco7woofj" IS 'whole view of stored canonical relation 66bbe745089a85273f265833a785a59085201728db93fc4c4c3a398900b02b3d';

COMMENT ON VIEW "__qti"."__stored_x3aucctxxw" IS 'whole view of stored canonical relation 6b5fe297931d65d5a3b8a97d70b7dbeb853147af361d58db50ae718d48ff4b9a';

COMMENT ON VIEW "__qti"."__stored_gdyqtyegmv" IS 'whole view of stored canonical relation 702e6ed3f15d29825a6e8a9ee9b6e4a7002904b232214d16c0b12485ec112c29';

COMMENT ON VIEW "__qti"."__stored_nq3armcgfg" IS 'whole view of stored canonical relation 7162034084d6f33861ced1454ffb51e85d5a10075d600485c77091038b188bf2';

COMMENT ON VIEW "__qti"."__stored_stpvll3tbh" IS 'whole view of stored canonical relation 72f918ceb99e7d88f9ff1b538b2ca13643a5927e424b6952e73769eb9edcae95';

COMMENT ON VIEW "__qti"."__stored_4k2lmvmve6" IS 'whole view of stored canonical relation 73d9716656e7993f628f60604244543ab0a6bf1af76afc6c028e3ce3011a97cf';

COMMENT ON VIEW "__qti"."__stored_guxpxlbnsp" IS 'whole view of stored canonical relation 748723f6ee4e09c2ad1fb8e94ccb00a8f1b29d20b28a841c1a299eeacbde304f';

COMMENT ON VIEW "__qti"."__stored_tz5lmicgmw" IS 'whole view of stored canonical relation 77e9ddad19449a98b3fbbc6d13a97f7fb21d72017d337d551e3ebe5a25038aad';

COMMENT ON VIEW "__qti"."__stored_hpii42dnts" IS 'whole view of stored canonical relation 7da124c9e75f411c0fe2a5c489eaca90aef3c287f6217436254da049676d639a';

COMMENT ON VIEW "__qti"."__stored_ur2oylsj76" IS 'whole view of stored canonical relation 7e73829c2b79ed3d1143a9ff485496eeca65f2e4007737a08359a1e61659c1fb';

COMMENT ON VIEW "__qti"."__stored_3xbdyazba5" IS 'whole view of stored canonical relation 81a92c53743db17420fad2c6e88ab2b166e0be196ff1a9cdfa1bede1af3add0f';

COMMENT ON VIEW "__qti"."__stored_gboki27kk4" IS 'whole view of stored canonical relation 8f7f3f6962314c655bcbf81350ae4e649a5737728841f8100ea9965b056f1e32';

COMMENT ON VIEW "__qti"."__stored_6v3mnq43oc" IS 'whole view of stored canonical relation 908c297100742ef6ec8ed8209da340f3774a8eb669a9e39214183f7a25852b14';

COMMENT ON VIEW "__qti"."__stored_fnykn6rdkb" IS 'whole view of stored canonical relation 91c5f1ae5bf55395be3ee7fecdc4a37838698847e1b530d225a34cb0d23a6641';

COMMENT ON VIEW "__qti"."__stored_dtayf4jauk" IS 'whole view of stored canonical relation 95855e1196a8fcb41501c0a858fee6ca6bc1130eeeefa246a3f9e926a595d585';

COMMENT ON VIEW "__qti"."__stored_524vsxspk6" IS 'whole view of stored canonical relation 978e505ab5d2340d5b976a45e331616be23949120120dfffb8182ae38cc59e0c';

COMMENT ON VIEW "__qti"."__stored_golfa5dsvs" IS 'whole view of stored canonical relation 9c918b819c772b0fb2f638f31fd40dc09f85948f805e305c9641787f2702db4b';

COMMENT ON VIEW "__qti"."__stored_ahzwz4eovj" IS 'whole view of stored canonical relation 9e6299c0ee6364a603502511c2fe64363adacd9263bdf0f4f15ebc8c654865c7';

COMMENT ON VIEW "__qti"."__stored_6xkrlstlpf" IS 'whole view of stored canonical relation 9e8a12ccdfd83ccd5dd4abe13ccf1a99bea0a2ad283d97fa2f4fe49604e8e910';

COMMENT ON VIEW "__qti"."__stored_l6frk3b7ba" IS 'whole view of stored canonical relation a0bc22323d668f5cd86fe439b4649796e1c69699d4842930d9f52e78804f6954';

COMMENT ON VIEW "__qti"."__stored_xgvzjqoir2" IS 'whole view of stored canonical relation a10e52a53629c6d7018c7b18468fc487a33ce04b72f0931adbe041d037ebd64e';

COMMENT ON VIEW "__qti"."__stored_mf37bt5fs4" IS 'whole view of stored canonical relation a1c8d53c89b2bb2de66a30aef300fa24751be22ecaf4e87d792aaa29b7c7b5a9';

COMMENT ON VIEW "__qti"."__stored_hwli2mrbk7" IS 'whole view of stored canonical relation a2599c3c67e2927f4ff8077b913ad3d318c5c790fc594718cab86560b1088b80';

COMMENT ON VIEW "__qti"."__stored_o57u2fz2zk" IS 'whole view of stored canonical relation a49774415a5bf33fa24e167187faeeffc90f5d87c50fa1c5487d78c24a676c0c';

COMMENT ON VIEW "__qti"."__stored_itmwbzh5fb" IS 'whole view of stored canonical relation a82f8e3a208f4851827646f86acf678a4d06566e035d0bf43021c66d9113e4ba';

COMMENT ON VIEW "__qti"."__stored_wsmy5lxs54" IS 'whole view of stored canonical relation afd88c76551422ddac140c133b7bb38c87042601c2c6b2931665e309e796b7ce';

COMMENT ON VIEW "__qti"."__stored_vz6n4zyici" IS 'whole view of stored canonical relation b1856f5e6aef112f0a572a8136be5ca559b81494bd157864a81a20770818ec3f';

COMMENT ON VIEW "__qti"."__stored_mpgqdkjteh" IS 'whole view of stored canonical relation b1d3afb73f97219ecacf89fade243d007474aa19de0a6b39231370de4a9619c8';

COMMENT ON VIEW "__qti"."__stored_ct56n3u36k" IS 'whole view of stored canonical relation b2b25195230ac4fbfa80caa7154c8069b549ae722aaabfe3af28ebf699e1dc2b';

COMMENT ON VIEW "__qti"."__stored_ottgibl2jw" IS 'whole view of stored canonical relation b69ea82e274d199f3e702c896656a6e0b18d8f192d9723c49b5e4b52abf43b8f';

COMMENT ON VIEW "__qti"."__stored_kl4ld4m5k2" IS 'whole view of stored canonical relation b732efdec43f0d0c48e6e0d6f8d8cf5dd18b3711103394ff66d2dad0e65abf38';

COMMENT ON VIEW "__qti"."__stored_7liasgqn3l" IS 'whole view of stored canonical relation b740b85473d70c43f3453bc87a7debfdef37e9d90073d96e221f3355e8390eed';

COMMENT ON VIEW "__qti"."__stored_cwvfkupr5z" IS 'whole view of stored canonical relation bbc2080771fc46427539baae1859e6a12aa0035454e04a6b0a88c2f57f006af8';

COMMENT ON VIEW "__qti"."__stored_w5n52inhdn" IS 'whole view of stored canonical relation bdabee351c563a48dacae32439c11fba3d84c0ab9b85041707ae2b5127fb9e2c';

COMMENT ON VIEW "__qti"."__stored_fsiwnuokuo" IS 'whole view of stored canonical relation be6f1b4a2c69edb2e915b224bbd7dcc573689301403f0fac9d6032f1b56b5a0e';

COMMENT ON VIEW "__qti"."__stored_kv4us2cf6y" IS 'whole view of stored canonical relation be86f2a1e7e2159d6a7c2d7173435c14a04ab951114ced47f51f32489443472a';

COMMENT ON VIEW "__qti"."__stored_mony75kph4" IS 'whole view of stored canonical relation bf3a49b87e8b84f56dde5efe74cc0f38c82bc4e7467ac55455deaf837fd9487e';

COMMENT ON VIEW "__qti"."__stored_7xvmhjs6sn" IS 'whole view of stored canonical relation c137c32fbb5b3fb5c46fa771ce39cf15c1397e7a7780309a95baa042d72728ef';

COMMENT ON VIEW "__qti"."__stored_dbpjl53jgd" IS 'whole view of stored canonical relation c1cf0128c5c2f175abe6d1f0343df7d8b03a952341ec42c49f61161415ece35b';

COMMENT ON VIEW "__qti"."__stored_dukhnthqwz" IS 'whole view of stored canonical relation c2e926b031c3935b280be389e8e4d228d7ee0abec190d683a30e76403ce4aa07';

COMMENT ON VIEW "__qti"."__stored_5suxpq6mfj" IS 'whole view of stored canonical relation c3a599ccbc5a3a2bd5687dd13799b55956084d1de3321fa860252f3b77970d35';

COMMENT ON VIEW "__qti"."__stored_u5qfo5fshz" IS 'whole view of stored canonical relation c4ed144e697082b28a1a5a62113f390e5405c9bd534ebc65454ef023566cbf67';

COMMENT ON VIEW "__qti"."__stored_iotacmw5s6" IS 'whole view of stored canonical relation c62e679ab588757f9505e946cca3bed9ac99ce6dbf3a81435fdfe0de0175b91c';

COMMENT ON VIEW "__qti"."__stored_p7zpgo6vc5" IS 'whole view of stored canonical relation ce58a76d1a60dfe8c64ba595903301961803c6a8424210f041c162b83b620e38';

COMMENT ON VIEW "__qti"."__stored_5ilbak6e5f" IS 'whole view of stored canonical relation d157cc30fbcfb35b5d1ee43ae5a0d3a1f558b976f58844fa518ff1a20e74e3fb';

COMMENT ON VIEW "__qti"."__stored_ca3r2q4crj" IS 'whole view of stored canonical relation d2d6b80d9bc651cd391856a27895428d423eebe0cebe135bf6b195c36038118a';

COMMENT ON VIEW "__qti"."__stored_fbxyn6lvia" IS 'whole view of stored canonical relation d4cd83ae5a51b72e2668cbba5e4b3130d0ef931d79eae17fcee257522d2b2abf';

COMMENT ON VIEW "__qti"."__stored_dtcmisai5h" IS 'whole view of stored canonical relation d56958ceb823ea0ea55142feb4911326a2dff9c40ef64523434452b32c5f569a';

COMMENT ON VIEW "__qti"."__stored_usv46z4bsv" IS 'whole view of stored canonical relation d66823928491984d421facb6089594e3228e621442a0ee769ef7b7dcbce202ba';

COMMENT ON VIEW "__qti"."__stored_xkfwkeghap" IS 'whole view of stored canonical relation d799d23c84c9a1a14b4e0bb3e8f17689607e1d45615d8869451bc70577d9c945';

COMMENT ON VIEW "__qti"."__stored_sxkbt3ust6" IS 'whole view of stored canonical relation d7c12d8452e763378ddafb2baa8fd55ecc7ad91edff7a63f74cee800c9d2e083';

COMMENT ON VIEW "__qti"."__stored_fyyek7znqx" IS 'whole view of stored canonical relation db9e803d98c9fe2da420ae951c8b9ce256445875e1c771c58cfef9c4b836c87f';

COMMENT ON VIEW "__qti"."__stored_6lyxtss7ua" IS 'whole view of stored canonical relation dcd68b3ebf1c668d56b3844ce83c167a760cf3864b6b011122841950cb4cbbe3';

COMMENT ON VIEW "__qti"."__stored_4kk44cblyi" IS 'whole view of stored canonical relation dd567a350eb6476e852db9a46503db31c31efb490c0c2685e74d0cf9828ceaf3';

COMMENT ON VIEW "__qti"."__stored_ebvuny27nw" IS 'whole view of stored canonical relation dd7dcfd64222d69633c4f1dd7fdeac885bc260d96c79f6e64b1a9f23ae64a8f3';

COMMENT ON VIEW "__qti"."__stored_j2vmlgj7te" IS 'whole view of stored canonical relation ddaa84ed01713b5f457b55c6e23a4e0972a5b7a19996a6cea0a3dd039f19bea5';

COMMENT ON VIEW "__qti"."__stored_jtvmsysdr2" IS 'whole view of stored canonical relation ddbb09c137b5a734982b26e0787242372317fb02e8a7e51564b3d61966438611';

COMMENT ON VIEW "__qti"."__stored_zsv2mdl6xl" IS 'whole view of stored canonical relation de4084a64efaa38c0af64c74750c7672f9d9eccb4259638f7b3054ccd44502ae';

COMMENT ON VIEW "__qti"."__stored_iumvuunuqj" IS 'whole view of stored canonical relation de7cffd25183fa2540e445b0e3ab85264c9134cff68285c53ee64cffc51d4916';

COMMENT ON VIEW "__qti"."__stored_2ylamefeyf" IS 'whole view of stored canonical relation df03039335c1c71e723490731599cacb33a14f94ca823fb3a7b3fc75c12d4228';

COMMENT ON VIEW "__qti"."__stored_4glsngu42x" IS 'whole view of stored canonical relation e2050a17e1761829405d482adac3f82fdd7f00e7f8e96951d96259e42c0a7169';

COMMENT ON VIEW "__qti"."__stored_7hpptahzom" IS 'whole view of stored canonical relation e3b8d329e171a22e720b1babbb951e3414ffb49116bf575cc1e43c6e101aef19';

COMMENT ON VIEW "__qti"."__stored_cgp2ecslhx" IS 'whole view of stored canonical relation ea194243016964b6a8beded3455bc82d16f4f7e318a2ee42609f5e6386d8a343';

COMMENT ON VIEW "__qti"."__stored_2ezw6pf24z" IS 'whole view of stored canonical relation eada76594d2f83082445d80777fbc7c398c79dfc1f688da3e528c66ff84d5fb2';

COMMENT ON VIEW "__qti"."__stored_inc4iygkuq" IS 'whole view of stored canonical relation ec3c363de28463e7fa65d6b8f6c093764db18500795555579dabef6ece88214d';

COMMENT ON VIEW "__qti"."__stored_mhiu5mbsxj" IS 'whole view of stored canonical relation ec9e0989a16d1abf6f761e6037e463403fee7f859fbbe7bf8b18963d4eb8c5c2';

COMMENT ON VIEW "__qti"."__stored_vgqgkkik5x" IS 'whole view of stored canonical relation ef5460e91f93962c2d253a093b17ba78809853a5276710248ba69e18d9b9d23b';

COMMENT ON VIEW "__qti"."__stored_cydb47qrsa" IS 'whole view of stored canonical relation efc9be79a0890fd374a84865a15064a2256a17d8f830a2561871ae7fe37a61ae';

COMMENT ON VIEW "__qti"."__stored_ojpfrvrna4" IS 'whole view of stored canonical relation f0680567058e842f070905ee1bbe2719ea8404408e49eefcfc668e4362727918';

COMMENT ON VIEW "__qti"."__stored_erzrmv7fie" IS 'whole view of stored canonical relation f1818d367f99781a7572c7046df5e1d6ec93e092c9e923447f315e7ba91aa092';

COMMENT ON VIEW "__qti"."__stored_72wp2ylfn3" IS 'whole view of stored canonical relation f1c7e1bc6d322d7178cc78c674993290b42c00c17719fe4c6ca8dc9934ab316c';

COMMENT ON VIEW "__qti"."__stored_sb67szbp5l" IS 'whole view of stored canonical relation f378efe031f3cf3fe651d6d6008559a4776f97ce3f7806862a672b3815fd10b8';

COMMENT ON VIEW "__qti"."__stored_3m2cwl3nik" IS 'whole view of stored canonical relation f3a8dc42fa4cfbf75250cabb6248b31ac2f0cbffc761b11c257f60546e63fb0a';

COMMENT ON VIEW "__qti"."__stored_cxwf5s7hnx" IS 'whole view of stored canonical relation f7db442438d30df5ee84227579a72cb3faf47df21eebb2694aca1f8085b5eb35';

COMMENT ON VIEW "__qti"."__stored_26knripiv6" IS 'whole view of stored canonical relation fb5685b1c14cb2533ef8813dfa7e0b57861b5d998aaed77d5f5fedbabcd34663';

COMMENT ON VIEW "__qti"."__stored_tcyd2x2b7m" IS 'whole view of stored canonical relation fd67babc05eeb6ad27961a78f20af932f386be5cc700bba2a3b07f988a4be133';

COMMENT ON VIEW "__qti"."__stored_d466j2nltg" IS 'whole view of stored canonical relation fe54155fe95be3e02ab8a3bdc9052f8ffb71657ecaef5e1377343216cf8a2568';

COMMENT ON VIEW "__qti"."__stored_j2cbsubwan" IS 'whole view of stored canonical relation ff35c3887214760f861c0f7e471bcd94683c0434728e312292815e936983f9ec';

COMMENT ON VIEW "__qti_views"."__stored_7olbiagqi4" IS 'whole view of stored canonical relation 0ce61ec245f0b33fe983b69314b46a250efabf49d9b2024cb450e9c04a58a84f';

COMMENT ON VIEW "__qti_views"."__stored_xydsoidkzc" IS 'whole view of stored canonical relation 1d34e1ebe3734e2165b9c6f18610e0e3a61a13c6350c966459a80b9c92758d0c';

COMMENT ON VIEW "__qti_views"."__stored_mccz223pe3" IS 'whole view of stored canonical relation 2bdfbb785d9675b867e5511e4157a8a36882736fb0b27e98e742ae7a388e8a8e';

COMMENT ON VIEW "__qti_views"."__stored_eaw4er2nxh" IS 'whole view of stored canonical relation 4f8909faa700a0da4ea0ea0089cf6b9a6f7fda6cdc05cdd65596489b8cf6cbbd';

COMMENT ON VIEW "__qti_views"."__stored_kgejn22hoa" IS 'whole view of stored canonical relation 60dbed2a8828b3163a2b1d47f61fc746c076a8766fd7ee60c541a09ec8eb219d';

COMMENT ON VIEW "__qti_views"."__stored_4znry2c45v" IS 'whole view of stored canonical relation 728b8ade1004b5faee912d960b06ba9650d07062498818cb811f4d98388b5449';

COMMENT ON VIEW "__qti_views"."__stored_7gtnqmsbwf" IS 'whole view of stored canonical relation 7dc935386f2a261bdd3cf5d1f983df0acd8a0a196e6be9c6d44e752f755bf4a6';

COMMENT ON VIEW "__qti_views"."__stored_ab2wzha2x3" IS 'whole view of stored canonical relation 8990ae496448fcc2a0ef1f2bc234a25c7d2db1883e0c2d0831b4bdc7f5c6afb2';

COMMENT ON VIEW "__qti_views"."__stored_xehoftwxp7" IS 'whole view of stored canonical relation 8d07332f5c4adab3be8e52b750fe68e0abde94cab87e1b15602eabb3ccbbff16';

COMMENT ON VIEW "__qti_views"."__stored_uynacwfgbi" IS 'whole view of stored canonical relation b8998cf91642065159347f2c816407cecc20696f5b2145b965415d9e106c8b5f';

COMMENT ON VIEW "__qti_views"."__stored_dhs3ywkrvc" IS 'whole view of stored canonical relation bdd26862adc8b9ea7f1b296f8316ef96bc7613c591a75fcd73b55384fd34da51';

COMMENT ON VIEW "__qti_views"."__stored_7lkt65i5qr" IS 'whole view of stored canonical relation d94af452a7e865848106060fcfa73690bf3bf0eb81e5408064e60ba4e6f31596';

COMMENT ON VIEW "__qti_views"."__stored_xtwuo2jheh" IS 'whole view of stored canonical relation e58c80c804d76c1d1de9db338fa06f21d5613eb8c6c557fc1fd59b9b15862964';

COMMENT ON VIEW "__qti_views"."__stored_7nhlqfktui" IS 'whole view of stored canonical relation fa213afdf7af5158e9a6eccdfed2255fa7187d0b93adf1ebceebbabe7eddac20';
