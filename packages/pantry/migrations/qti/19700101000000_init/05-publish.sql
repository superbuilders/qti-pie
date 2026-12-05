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

CREATE VIEW "__qti"."__stored_xadkxdljwj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TBQ7Q5HLVX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TBQ7Q5HLVX"."kind" + 1]::"pg_catalog"."text", "__STORED_TBQ7Q5HLVX"."package", "__STORED_TBQ7Q5HLVX"."path", "__STORED_TBQ7Q5HLVX"."start", "__STORED_TBQ7Q5HLVX"."value", "__STORED_TBQ7Q5HLVX"."value_digest"
FROM "qti"."__stored_tbq7q5hlvx" AS "__STORED_TBQ7Q5HLVX";

CREATE VIEW "__qti"."__stored_uyvpmgmgll" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_FS3F37MQG6"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_FS3F37MQG6"."direction" + 1]::"pg_catalog"."text", "__STORED_FS3F37MQG6"."package", "__STORED_FS3F37MQG6"."path", "__STORED_FS3F37MQG6"."start"
FROM "qti"."__stored_fs3f37mqg6" AS "__STORED_FS3F37MQG6";

CREATE VIEW "__qti"."__stored_h4qbghltab" ("owner", "package", "path", "section") AS
SELECT "__STORED_EPMTBW3NBI"."owner", "__STORED_EPMTBW3NBI"."package", "__STORED_EPMTBW3NBI"."path", "__STORED_EPMTBW3NBI"."section"
FROM "qti"."__stored_epmtbw3nbi" AS "__STORED_EPMTBW3NBI";

CREATE VIEW "__qti"."__stored_yafmxvqj47" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_W2DEK5ZC6F"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_W2DEK5ZC6F"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_W2DEK5ZC6F"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_W2DEK5ZC6F"."attribute" + 1]::"pg_catalog"."text", "__STORED_W2DEK5ZC6F"."bytes", "__STORED_W2DEK5ZC6F"."identifier", "__STORED_W2DEK5ZC6F"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_W2DEK5ZC6F"."kind" + 1]::"pg_catalog"."text", "__STORED_W2DEK5ZC6F"."package", "__STORED_W2DEK5ZC6F"."path", "__STORED_W2DEK5ZC6F"."start"
FROM "qti"."__stored_w2dek5zc6f" AS "__STORED_W2DEK5ZC6F";

CREATE VIEW "__qti"."__stored_yz4sxosu4a" ("anchor", "anchor_document", "assembly", "instance", "package") AS
SELECT "__STORED_YHTCTNQ7SM"."anchor", "__STORED_YHTCTNQ7SM"."anchor_document", "__STORED_YHTCTNQ7SM"."assembly", "__STORED_YHTCTNQ7SM"."instance", "__STORED_YHTCTNQ7SM"."package"
FROM "qti"."__stored_yhtctnq7sm" AS "__STORED_YHTCTNQ7SM";

CREATE VIEW "__qti"."__stored_bmspywpib4" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_7O2L2LSAXG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7O2L2LSAXG"."kind" + 1]::"pg_catalog"."text", "__STORED_7O2L2LSAXG"."package", "__STORED_7O2L2LSAXG"."path", "__STORED_7O2L2LSAXG"."start", "__STORED_7O2L2LSAXG"."value", "__STORED_7O2L2LSAXG"."value_digest"
FROM "qti"."__stored_7o2l2lsaxg" AS "__STORED_7O2L2LSAXG";

CREATE VIEW "__qti"."__stored_2q7wgn6nfq" ("identifier", "package", "path", "ref", "start") AS
SELECT "__STORED_EXBEIAO7EC"."identifier", "__STORED_EXBEIAO7EC"."package", "__STORED_EXBEIAO7EC"."path", "__STORED_EXBEIAO7EC"."ref", "__STORED_EXBEIAO7EC"."start"
FROM "qti"."__stored_exbeiao7ec" AS "__STORED_EXBEIAO7EC";

CREATE VIEW "__qti"."__stored_hwkjqynmb2" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_PNFXHCPKVT"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_PNFXHCPKVT"."kind" + 1]::"pg_catalog"."text", "__STORED_PNFXHCPKVT"."package", "__STORED_PNFXHCPKVT"."path", "__STORED_PNFXHCPKVT"."start", "__STORED_PNFXHCPKVT"."value", "__STORED_PNFXHCPKVT"."value_digest"
FROM "qti"."__stored_pnfxhcpkvt" AS "__STORED_PNFXHCPKVT";

CREATE VIEW "__qti"."__stored_ebgbu7rnvz" ("package", "path", "start") AS
SELECT "__STORED_D5JI635RZ5"."package", "__STORED_D5JI635RZ5"."path", "__STORED_D5JI635RZ5"."start"
FROM "qti"."__stored_d5ji635rz5" AS "__STORED_D5JI635RZ5";

CREATE VIEW "__qti"."__stored_qlo4rpkk7n" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_U3QSGEYLLL"."assembly", "__STORED_U3QSGEYLLL"."instance", "__STORED_U3QSGEYLLL"."operator", "__STORED_U3QSGEYLLL"."package", "__STORED_U3QSGEYLLL"."path"
FROM "qti"."__stored_u3qsgeylll" AS "__STORED_U3QSGEYLLL";

CREATE VIEW "__qti"."__stored_ystmvx4qjr" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_XZXJKU4PWK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_XZXJKU4PWK"."kind" + 1]::"pg_catalog"."text", "__STORED_XZXJKU4PWK"."package", "__STORED_XZXJKU4PWK"."path", "__STORED_XZXJKU4PWK"."start", "__STORED_XZXJKU4PWK"."value", "__STORED_XZXJKU4PWK"."value_digest"
FROM "qti"."__stored_xzxjku4pwk" AS "__STORED_XZXJKU4PWK";

CREATE VIEW "__qti"."__stored_tagwurwaqy" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_S7J4PGY7H2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_S7J4PGY7H2"."kind" + 1]::"pg_catalog"."text", "__STORED_S7J4PGY7H2"."package", "__STORED_S7J4PGY7H2"."path", "__STORED_S7J4PGY7H2"."start", "__STORED_S7J4PGY7H2"."value", "__STORED_S7J4PGY7H2"."value_digest"
FROM "qti"."__stored_s7j4pgy7h2" AS "__STORED_S7J4PGY7H2";

CREATE VIEW "__qti"."__stored_viync54oke" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_DAJXBL7WGC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DAJXBL7WGC"."kind" + 1]::"pg_catalog"."text", "__STORED_DAJXBL7WGC"."package", "__STORED_DAJXBL7WGC"."path", "__STORED_DAJXBL7WGC"."start", "__STORED_DAJXBL7WGC"."value", "__STORED_DAJXBL7WGC"."value_digest"
FROM "qti"."__stored_dajxbl7wgc" AS "__STORED_DAJXBL7WGC";

CREATE VIEW "__qti"."__stored_iaiuhrj2zc" ("assembly", "at", "instance", "package", "path", "share", "share_instance") AS
SELECT "__STORED_LFJANJ7QKG"."assembly", "__STORED_LFJANJ7QKG"."at", "__STORED_LFJANJ7QKG"."instance", "__STORED_LFJANJ7QKG"."package", "__STORED_LFJANJ7QKG"."path", "__STORED_LFJANJ7QKG"."share", "__STORED_LFJANJ7QKG"."share_instance"
FROM "qti"."__stored_lfjanj7qkg" AS "__STORED_LFJANJ7QKG";

CREATE VIEW "__qti"."__stored_gyn6qo7kbz" ("package", "path", "section", "start") AS
SELECT "__STORED_RGOI27ZWZH"."package", "__STORED_RGOI27ZWZH"."path", "__STORED_RGOI27ZWZH"."section", "__STORED_RGOI27ZWZH"."start"
FROM "qti"."__stored_rgoi27zwzh" AS "__STORED_RGOI27ZWZH";

CREATE VIEW "__qti"."__stored_fefp3mnghw" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3WB7QHNZ7N"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3WB7QHNZ7N"."kind" + 1]::"pg_catalog"."text", "__STORED_3WB7QHNZ7N"."package", "__STORED_3WB7QHNZ7N"."path", "__STORED_3WB7QHNZ7N"."start", "__STORED_3WB7QHNZ7N"."value", "__STORED_3WB7QHNZ7N"."value_digest"
FROM "qti"."__stored_3wb7qhnz7n" AS "__STORED_3WB7QHNZ7N";

CREATE VIEW "__qti"."__stored_25gf3eftuq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KKRIK23GZ5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KKRIK23GZ5"."kind" + 1]::"pg_catalog"."text", "__STORED_KKRIK23GZ5"."package", "__STORED_KKRIK23GZ5"."path", "__STORED_KKRIK23GZ5"."start", "__STORED_KKRIK23GZ5"."value", "__STORED_KKRIK23GZ5"."value_digest"
FROM "qti"."__stored_kkrik23gz5" AS "__STORED_KKRIK23GZ5";

CREATE VIEW "__qti"."__stored_jcqvjp37gz" ("assembly", "instance", "package", "start", "nearest") AS
SELECT "__STORED_UZWUFTLLVA"."assembly", "__STORED_UZWUFTLLVA"."instance", "__STORED_UZWUFTLLVA"."package", "__STORED_UZWUFTLLVA"."start", "__STORED_UZWUFTLLVA"."nearest"
FROM "qti"."__stored_uzwuftllva" AS "__STORED_UZWUFTLLVA";

CREATE VIEW "__qti"."__stored_olgx3o2jxa" ("assembly", "instance", "named", "named_kind", "named_kind_name", "package", "part_instance", "part_start", "point", "point_end", "source", "source_kind", "source_kind_name", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_JYSEAII3BW"."assembly", "__STORED_JYSEAII3BW"."instance", "__STORED_JYSEAII3BW"."named", "__STORED_JYSEAII3BW"."named_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JYSEAII3BW"."named_kind" + 1]::"pg_catalog"."text", "__STORED_JYSEAII3BW"."package", "__STORED_JYSEAII3BW"."part_instance", "__STORED_JYSEAII3BW"."part_start", "__STORED_JYSEAII3BW"."point", "__STORED_JYSEAII3BW"."point_end", "__STORED_JYSEAII3BW"."source", "__STORED_JYSEAII3BW"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JYSEAII3BW"."source_kind" + 1]::"pg_catalog"."text", "__STORED_JYSEAII3BW"."start", "__STORED_JYSEAII3BW"."target_end", "__STORED_JYSEAII3BW"."target_instance", "__STORED_JYSEAII3BW"."target_path"
FROM "qti"."__stored_jyseaii3bw" AS "__STORED_JYSEAII3BW";

CREATE VIEW "__qti"."__stored_3f7tlp2hwq" ("ancestry", "children", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_LHKSYQQZAK"."ancestry", "__STORED_LHKSYQQZAK"."children", "__STORED_LHKSYQQZAK"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_LHKSYQQZAK"."governor" + 1]::"pg_catalog"."text", "__STORED_LHKSYQQZAK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LHKSYQQZAK"."kind" + 1]::"pg_catalog"."text", "__STORED_LHKSYQQZAK"."nearest", "__STORED_LHKSYQQZAK"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LHKSYQQZAK"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_LHKSYQQZAK"."package", "__STORED_LHKSYQQZAK"."parent", "__STORED_LHKSYQQZAK"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LHKSYQQZAK"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_LHKSYQQZAK"."path", "__STORED_LHKSYQQZAK"."start"
FROM "qti"."__stored_lhksyqqzak" AS "__STORED_LHKSYQQZAK";

CREATE VIEW "__qti"."__stored_7dedcpfe6y" ("cell", "own", "own_name", "package", "passes", "passes_name", "path", "start", "state", "state_name") AS
SELECT "__STORED_O2L3Q6DHPA"."cell", "__STORED_O2L3Q6DHPA"."own", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_O2L3Q6DHPA"."own" + 1]::"pg_catalog"."text", "__STORED_O2L3Q6DHPA"."package", "__STORED_O2L3Q6DHPA"."passes", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_O2L3Q6DHPA"."passes" + 1]::"pg_catalog"."text", "__STORED_O2L3Q6DHPA"."path", "__STORED_O2L3Q6DHPA"."start", "__STORED_O2L3Q6DHPA"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_O2L3Q6DHPA"."state" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_o2l3q6dhpa" AS "__STORED_O2L3Q6DHPA";

CREATE VIEW "__qti"."__stored_3jz45gnfz2" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MFACBYEKPY"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MFACBYEKPY"."kind" + 1]::"pg_catalog"."text", "__STORED_MFACBYEKPY"."package", "__STORED_MFACBYEKPY"."path", "__STORED_MFACBYEKPY"."start", "__STORED_MFACBYEKPY"."value", "__STORED_MFACBYEKPY"."value_digest"
FROM "qti"."__stored_mfacbyekpy" AS "__STORED_MFACBYEKPY";

CREATE VIEW "__qti"."__stored_czvw5n2use" ("package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_PH473EWUWZ"."package", "__STORED_PH473EWUWZ"."path", "__STORED_PH473EWUWZ"."source", "__STORED_PH473EWUWZ"."source_end", "__STORED_PH473EWUWZ"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_PH473EWUWZ"."source_kind" + 1]::"pg_catalog"."text", "__STORED_PH473EWUWZ"."start", "__STORED_PH473EWUWZ"."target"
FROM "qti"."__stored_ph473ewuwz" AS "__STORED_PH473EWUWZ";

CREATE VIEW "__qti"."__stored_dtefv6rrmr" ("package", "path", "start", "value") AS
SELECT "__STORED_JTJTFJLBLY"."package", "__STORED_JTJTFJLBLY"."path", "__STORED_JTJTFJLBLY"."start", "__STORED_JTJTFJLBLY"."value"
FROM "qti"."__stored_jtjtfjlbly" AS "__STORED_JTJTFJLBLY";

CREATE VIEW "__qti"."__stored_yttjmwnkr5" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KTOKOHVTTR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KTOKOHVTTR"."kind" + 1]::"pg_catalog"."text", "__STORED_KTOKOHVTTR"."package", "__STORED_KTOKOHVTTR"."path", "__STORED_KTOKOHVTTR"."start", "__STORED_KTOKOHVTTR"."value", "__STORED_KTOKOHVTTR"."value_digest"
FROM "qti"."__stored_ktokohvttr" AS "__STORED_KTOKOHVTTR";

CREATE VIEW "__qti"."__stored_acsx3dryza" ("assembly", "instance", "package") AS
SELECT "__STORED_GGMXD2U5KI"."assembly", "__STORED_GGMXD2U5KI"."instance", "__STORED_GGMXD2U5KI"."package"
FROM "qti"."__stored_ggmxd2u5ki" AS "__STORED_GGMXD2U5KI";

CREATE VIEW "__qti"."__stored_wk3gebvtqr" ("assembly", "instance", "owner", "package", "path", "source", "start", "target") AS
SELECT "__STORED_S45J2PGKZP"."assembly", "__STORED_S45J2PGKZP"."instance", "__STORED_S45J2PGKZP"."owner", "__STORED_S45J2PGKZP"."package", "__STORED_S45J2PGKZP"."path", "__STORED_S45J2PGKZP"."source", "__STORED_S45J2PGKZP"."start", "__STORED_S45J2PGKZP"."target"
FROM "qti"."__stored_s45j2pgkzp" AS "__STORED_S45J2PGKZP";

CREATE VIEW "__qti"."__stored_t6hf4vdxgr" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_LOM7SMIW4H"."assembly", "__STORED_LOM7SMIW4H"."instance", "__STORED_LOM7SMIW4H"."package", "__STORED_LOM7SMIW4H"."start"
FROM "qti"."__stored_lom7smiw4h" AS "__STORED_LOM7SMIW4H";

CREATE VIEW "__qti"."__stored_cgvz44hy3p" ("owner", "package", "path") AS
SELECT "__STORED_CNVSC56T3L"."owner", "__STORED_CNVSC56T3L"."package", "__STORED_CNVSC56T3L"."path"
FROM "qti"."__stored_cnvsc56t3l" AS "__STORED_CNVSC56T3L";

CREATE VIEW "__qti"."__stored_6yknthxfwb" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_54CN5VW7Y7"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_54CN5VW7Y7"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_54CN5VW7Y7"."identifier", "__STORED_54CN5VW7Y7"."package", "__STORED_54CN5VW7Y7"."path", "__STORED_54CN5VW7Y7"."start"
FROM "qti"."__stored_54cn5vw7y7" AS "__STORED_54CN5VW7Y7";

CREATE VIEW "__qti"."__stored_uoxaij3xkr" ("package", "path") AS
SELECT "__STORED_LFQVCONI4T"."package", "__STORED_LFQVCONI4T"."path"
FROM "qti"."__stored_lfqvconi4t" AS "__STORED_LFQVCONI4T";

CREATE VIEW "__qti"."__stored_yuygdnx6dy" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_6GS6W2JT7K"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6GS6W2JT7K"."kind" + 1]::"pg_catalog"."text", "__STORED_6GS6W2JT7K"."package", "__STORED_6GS6W2JT7K"."path", "__STORED_6GS6W2JT7K"."start", "__STORED_6GS6W2JT7K"."value", "__STORED_6GS6W2JT7K"."value_digest"
FROM "qti"."__stored_6gs6w2jt7k" AS "__STORED_6GS6W2JT7K";

CREATE VIEW "__qti"."__stored_gpicfpatap" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NHOUXHHMLH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_NHOUXHHMLH"."kind" + 1]::"pg_catalog"."text", "__STORED_NHOUXHHMLH"."package", "__STORED_NHOUXHHMLH"."path", "__STORED_NHOUXHHMLH"."start", "__STORED_NHOUXHHMLH"."value", "__STORED_NHOUXHHMLH"."value_digest"
FROM "qti"."__stored_nhouxhhmlh" AS "__STORED_NHOUXHHMLH";

CREATE VIEW "__qti"."__stored_d5i4b6yibi" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3GBFZC64LT"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3GBFZC64LT"."kind" + 1]::"pg_catalog"."text", "__STORED_3GBFZC64LT"."package", "__STORED_3GBFZC64LT"."path", "__STORED_3GBFZC64LT"."start", "__STORED_3GBFZC64LT"."value", "__STORED_3GBFZC64LT"."value_digest"
FROM "qti"."__stored_3gbfzc64lt" AS "__STORED_3GBFZC64LT";

CREATE VIEW "__qti"."__stored_jpytipycue" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_5TS3CBON2V"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_5TS3CBON2V"."kind" + 1]::"pg_catalog"."text", "__STORED_5TS3CBON2V"."package", "__STORED_5TS3CBON2V"."path", "__STORED_5TS3CBON2V"."start", "__STORED_5TS3CBON2V"."value", "__STORED_5TS3CBON2V"."value_digest"
FROM "qti"."__stored_5ts3cbon2v" AS "__STORED_5TS3CBON2V";

CREATE VIEW "__qti"."__stored_nuv7znsmmy" ("base", "base_name", "package", "path", "start") AS
SELECT "__STORED_R4CMKR7B5H"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_R4CMKR7B5H"."base" + 1]::"pg_catalog"."text", "__STORED_R4CMKR7B5H"."package", "__STORED_R4CMKR7B5H"."path", "__STORED_R4CMKR7B5H"."start"
FROM "qti"."__stored_r4cmkr7b5h" AS "__STORED_R4CMKR7B5H";

CREATE VIEW "__qti"."__stored_ix35ydk66p" ("package", "path", "start") AS
SELECT "__STORED_E73GK57RUH"."package", "__STORED_E73GK57RUH"."path", "__STORED_E73GK57RUH"."start"
FROM "qti"."__stored_e73gk57ruh" AS "__STORED_E73GK57RUH";

CREATE VIEW "__qti"."__stored_4y3afkws6x" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_EHIOGOVRFF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EHIOGOVRFF"."kind" + 1]::"pg_catalog"."text", "__STORED_EHIOGOVRFF"."package", "__STORED_EHIOGOVRFF"."path", "__STORED_EHIOGOVRFF"."start", "__STORED_EHIOGOVRFF"."value", "__STORED_EHIOGOVRFF"."value_digest"
FROM "qti"."__stored_ehiogovrff" AS "__STORED_EHIOGOVRFF";

CREATE VIEW "__qti"."__stored_56oh5su7hm" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_R5ZI5VXXS5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_R5ZI5VXXS5"."kind" + 1]::"pg_catalog"."text", "__STORED_R5ZI5VXXS5"."package", "__STORED_R5ZI5VXXS5"."path", "__STORED_R5ZI5VXXS5"."start", "__STORED_R5ZI5VXXS5"."value", "__STORED_R5ZI5VXXS5"."value_digest"
FROM "qti"."__stored_r5zi5vxxs5" AS "__STORED_R5ZI5VXXS5";

CREATE VIEW "__qti"."__stored_qf5voz5ani" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_HJRVSAURVP"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_HJRVSAURVP"."code" + 1]::"pg_catalog"."text", "__STORED_HJRVSAURVP"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HJRVSAURVP"."kind" + 1]::"pg_catalog"."text", "__STORED_HJRVSAURVP"."package", "__STORED_HJRVSAURVP"."path", "__STORED_HJRVSAURVP"."start"
FROM "qti"."__stored_hjrvsaurvp" AS "__STORED_HJRVSAURVP";

CREATE VIEW "__qti"."__stored_tq3eoqwzmq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_LP42XFK2GB"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LP42XFK2GB"."kind" + 1]::"pg_catalog"."text", "__STORED_LP42XFK2GB"."package", "__STORED_LP42XFK2GB"."path", "__STORED_LP42XFK2GB"."start", "__STORED_LP42XFK2GB"."value", "__STORED_LP42XFK2GB"."value_digest"
FROM "qti"."__stored_lp42xfk2gb" AS "__STORED_LP42XFK2GB";

CREATE VIEW "__qti"."__stored_n3felxzrpq" ("assembly", "instance", "package", "part") AS
SELECT "__STORED_F445GEWDFR"."assembly", "__STORED_F445GEWDFR"."instance", "__STORED_F445GEWDFR"."package", "__STORED_F445GEWDFR"."part"
FROM "qti"."__stored_f445gewdfr" AS "__STORED_F445GEWDFR";

CREATE VIEW "__qti"."__stored_pptrmeceo2" ("package", "path", "scope", "start") AS
SELECT "__STORED_IEBSDACKPM"."package", "__STORED_IEBSDACKPM"."path", "__STORED_IEBSDACKPM"."scope", "__STORED_IEBSDACKPM"."start"
FROM "qti"."__stored_iebsdackpm" AS "__STORED_IEBSDACKPM";

CREATE VIEW "__qti"."__stored_ru6chmpaun" ("package", "path", "start") AS
SELECT "__STORED_2YW5U6TUGF"."package", "__STORED_2YW5U6TUGF"."path", "__STORED_2YW5U6TUGF"."start"
FROM "qti"."__stored_2yw5u6tugf" AS "__STORED_2YW5U6TUGF";

CREATE VIEW "__qti"."__stored_x53k3kjcsp" ("package", "path", "start", "type", "type_name") AS
SELECT "__STORED_X7MG3WK7RF"."package", "__STORED_X7MG3WK7RF"."path", "__STORED_X7MG3WK7RF"."start", "__STORED_X7MG3WK7RF"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_X7MG3WK7RF"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_x7mg3wk7rf" AS "__STORED_X7MG3WK7RF";

CREATE VIEW "__qti"."__stored_gpy3qw2s6t" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_3PFXLA3H75"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_3PFXLA3H75"."name" + 1]::"pg_catalog"."text", "__STORED_3PFXLA3H75"."package", "__STORED_3PFXLA3H75"."path", "__STORED_3PFXLA3H75"."start", "__STORED_3PFXLA3H75"."value"
FROM "qti"."__stored_3pfxla3h75" AS "__STORED_3PFXLA3H75";

CREATE VIEW "__qti"."__stored_lwcourrqr7" ("assembly", "instance", "package", "path", "section") AS
SELECT "__STORED_V5VSFNEI53"."assembly", "__STORED_V5VSFNEI53"."instance", "__STORED_V5VSFNEI53"."package", "__STORED_V5VSFNEI53"."path", "__STORED_V5VSFNEI53"."section"
FROM "qti"."__stored_v5vsfnei53" AS "__STORED_V5VSFNEI53";

CREATE VIEW "__qti"."__stored_j3fj6mkbsz" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JQKTRWDQWF"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JQKTRWDQWF"."kind" + 1]::"pg_catalog"."text", "__STORED_JQKTRWDQWF"."package", "__STORED_JQKTRWDQWF"."path", "__STORED_JQKTRWDQWF"."start", "__STORED_JQKTRWDQWF"."value", "__STORED_JQKTRWDQWF"."value_digest"
FROM "qti"."__stored_jqktrwdqwf" AS "__STORED_JQKTRWDQWF";

CREATE VIEW "__qti"."__stored_pddtlj4ffb" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_6UGHYR7UQT"."assembly", "__STORED_6UGHYR7UQT"."instance", "__STORED_6UGHYR7UQT"."package", "__STORED_6UGHYR7UQT"."path", "__STORED_6UGHYR7UQT"."start"
FROM "qti"."__stored_6ughyr7uqt" AS "__STORED_6UGHYR7UQT";

CREATE VIEW "__qti"."__stored_br63gulogd" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_IODAN2FN6K"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_IODAN2FN6K"."code" + 1]::"pg_catalog"."text", "__STORED_IODAN2FN6K"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IODAN2FN6K"."kind" + 1]::"pg_catalog"."text", "__STORED_IODAN2FN6K"."package", "__STORED_IODAN2FN6K"."path", "__STORED_IODAN2FN6K"."start"
FROM "qti"."__stored_iodan2fn6k" AS "__STORED_IODAN2FN6K";

CREATE VIEW "__qti"."__stored_qgxbabpqyl" ("at", "package", "path", "start") AS
SELECT "__STORED_CVA5AL6KIT"."at", "__STORED_CVA5AL6KIT"."package", "__STORED_CVA5AL6KIT"."path", "__STORED_CVA5AL6KIT"."start"
FROM "qti"."__stored_cva5al6kit" AS "__STORED_CVA5AL6KIT";

CREATE VIEW "__qti"."__stored_fiar3ngphs" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3LRSFJ43R4"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_3LRSFJ43R4"."kind" + 1]::"pg_catalog"."text", "__STORED_3LRSFJ43R4"."package", "__STORED_3LRSFJ43R4"."path", "__STORED_3LRSFJ43R4"."start", "__STORED_3LRSFJ43R4"."value", "__STORED_3LRSFJ43R4"."value_digest"
FROM "qti"."__stored_3lrsfj43r4" AS "__STORED_3LRSFJ43R4";

CREATE VIEW "__qti"."__stored_acrdsyfvtu" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_GIY3VK5652"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_GIY3VK5652"."kind" + 1]::"pg_catalog"."text", "__STORED_GIY3VK5652"."package", "__STORED_GIY3VK5652"."path", "__STORED_GIY3VK5652"."start", "__STORED_GIY3VK5652"."value", "__STORED_GIY3VK5652"."value_digest"
FROM "qti"."__stored_giy3vk5652" AS "__STORED_GIY3VK5652";

CREATE VIEW "__qti"."__stored_dsmi5gzeqy" ("package", "path", "section", "start") AS
SELECT "__STORED_GTPNJ4FFFE"."package", "__STORED_GTPNJ4FFFE"."path", "__STORED_GTPNJ4FFFE"."section", "__STORED_GTPNJ4FFFE"."start"
FROM "qti"."__stored_gtpnj4fffe" AS "__STORED_GTPNJ4FFFE";

CREATE VIEW "__qti"."__stored_bsskixlud2" ("instance", "package", "path") AS
SELECT "__STORED_2FT6BFUSMV"."instance", "__STORED_2FT6BFUSMV"."package", "__STORED_2FT6BFUSMV"."path"
FROM "qti"."__stored_2ft6bfusmv" AS "__STORED_2FT6BFUSMV";

CREATE VIEW "__qti"."__stored_svdgpx2nuc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VJMSI5DR3N"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_VJMSI5DR3N"."kind" + 1]::"pg_catalog"."text", "__STORED_VJMSI5DR3N"."package", "__STORED_VJMSI5DR3N"."path", "__STORED_VJMSI5DR3N"."start", "__STORED_VJMSI5DR3N"."value", "__STORED_VJMSI5DR3N"."value_digest"
FROM "qti"."__stored_vjmsi5dr3n" AS "__STORED_VJMSI5DR3N";

CREATE VIEW "__qti"."__stored_i55fjwngos" ("assembly", "identifier", "instance", "item", "package", "path", "start") AS
SELECT "__STORED_52UVN53YMO"."assembly", "__STORED_52UVN53YMO"."identifier", "__STORED_52UVN53YMO"."instance", "__STORED_52UVN53YMO"."item", "__STORED_52UVN53YMO"."package", "__STORED_52UVN53YMO"."path", "__STORED_52UVN53YMO"."start"
FROM "qti"."__stored_52uvn53ymo" AS "__STORED_52UVN53YMO";

CREATE VIEW "__qti"."__stored_wceradkc7d" ("at", "cell", "package", "path") AS
SELECT "__STORED_WT6ZBKBLVY"."at", "__STORED_WT6ZBKBLVY"."cell", "__STORED_WT6ZBKBLVY"."package", "__STORED_WT6ZBKBLVY"."path"
FROM "qti"."__stored_wt6zbkblvy" AS "__STORED_WT6ZBKBLVY";

CREATE VIEW "__qti"."__stored_5afu6a35q2" ("name", "name_name", "package", "path", "start") AS
SELECT "__STORED_AGIJB3MFF7"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_AGIJB3MFF7"."name" + 1]::"pg_catalog"."text", "__STORED_AGIJB3MFF7"."package", "__STORED_AGIJB3MFF7"."path", "__STORED_AGIJB3MFF7"."start"
FROM "qti"."__stored_agijb3mff7" AS "__STORED_AGIJB3MFF7";

CREATE VIEW "__qti"."__stored_oqrnsx3v24" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_7V3WOJO5VY"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_7V3WOJO5VY"."kind" + 1]::"pg_catalog"."text", "__STORED_7V3WOJO5VY"."package", "__STORED_7V3WOJO5VY"."path", "__STORED_7V3WOJO5VY"."start", "__STORED_7V3WOJO5VY"."value", "__STORED_7V3WOJO5VY"."value_digest"
FROM "qti"."__stored_7v3wojo5vy" AS "__STORED_7V3WOJO5VY";

CREATE VIEW "__qti"."__stored_snozu5f6b4" ("first", "package", "path", "start") AS
SELECT "__STORED_3GAD42G43O"."first", "__STORED_3GAD42G43O"."package", "__STORED_3GAD42G43O"."path", "__STORED_3GAD42G43O"."start"
FROM "qti"."__stored_3gad42g43o" AS "__STORED_3GAD42G43O";

CREATE VIEW "__qti"."__stored_hcznpgkpye" ("assembly", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_JFLLEG3MFV"."assembly", "__STORED_JFLLEG3MFV"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JFLLEG3MFV"."attribute" + 1]::"pg_catalog"."text", "__STORED_JFLLEG3MFV"."before", "__STORED_JFLLEG3MFV"."identifier", "__STORED_JFLLEG3MFV"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JFLLEG3MFV"."kind" + 1]::"pg_catalog"."text", "__STORED_JFLLEG3MFV"."package", "__STORED_JFLLEG3MFV"."path", "__STORED_JFLLEG3MFV"."start"
FROM "qti"."__stored_jflleg3mfv" AS "__STORED_JFLLEG3MFV";

CREATE VIEW "__qti"."__stored_4i6wotgygf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_M3WZY4JB7A"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_M3WZY4JB7A"."kind" + 1]::"pg_catalog"."text", "__STORED_M3WZY4JB7A"."package", "__STORED_M3WZY4JB7A"."path", "__STORED_M3WZY4JB7A"."start", "__STORED_M3WZY4JB7A"."value", "__STORED_M3WZY4JB7A"."value_digest"
FROM "qti"."__stored_m3wzy4jb7a" AS "__STORED_M3WZY4JB7A";

CREATE VIEW "__qti"."__stored_u4ogpgjbvd" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VWSX3XF3VI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_VWSX3XF3VI"."kind" + 1]::"pg_catalog"."text", "__STORED_VWSX3XF3VI"."package", "__STORED_VWSX3XF3VI"."path", "__STORED_VWSX3XF3VI"."start", "__STORED_VWSX3XF3VI"."value", "__STORED_VWSX3XF3VI"."value_digest"
FROM "qti"."__stored_vwsx3xf3vi" AS "__STORED_VWSX3XF3VI";

CREATE VIEW "__qti"."__stored_mg6tq7gc4m" ("owner", "package", "path", "start") AS
SELECT "__STORED_RTC6WRG5XP"."owner", "__STORED_RTC6WRG5XP"."package", "__STORED_RTC6WRG5XP"."path", "__STORED_RTC6WRG5XP"."start"
FROM "qti"."__stored_rtc6wrg5xp" AS "__STORED_RTC6WRG5XP";

CREATE VIEW "__qti"."__stored_wkngvgqo6d" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_4DNJUX6DSK"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_4DNJUX6DSK"."code" + 1]::"pg_catalog"."text", "__STORED_4DNJUX6DSK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4DNJUX6DSK"."kind" + 1]::"pg_catalog"."text", "__STORED_4DNJUX6DSK"."package", "__STORED_4DNJUX6DSK"."path", "__STORED_4DNJUX6DSK"."start"
FROM "qti"."__stored_4dnjux6dsk" AS "__STORED_4DNJUX6DSK";

CREATE VIEW "__qti"."__stored_v5vpf3r2rq" ("at", "package", "path", "start") AS
SELECT "__STORED_KGROTPE5R5"."at", "__STORED_KGROTPE5R5"."package", "__STORED_KGROTPE5R5"."path", "__STORED_KGROTPE5R5"."start"
FROM "qti"."__stored_kgrotpe5r5" AS "__STORED_KGROTPE5R5";

CREATE VIEW "__qti"."__stored_3gvgoexz6b" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_KTY3PEIAZL"."assembly", "__STORED_KTY3PEIAZL"."identifier", "__STORED_KTY3PEIAZL"."instance", "__STORED_KTY3PEIAZL"."package", "__STORED_KTY3PEIAZL"."path", "__STORED_KTY3PEIAZL"."start"
FROM "qti"."__stored_kty3peiazl" AS "__STORED_KTY3PEIAZL";

CREATE VIEW "__qti"."__stored_6m6onzopqz" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_YK7APTPXMT"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YK7APTPXMT"."kind" + 1]::"pg_catalog"."text", "__STORED_YK7APTPXMT"."package", "__STORED_YK7APTPXMT"."path", "__STORED_YK7APTPXMT"."start", "__STORED_YK7APTPXMT"."value", "__STORED_YK7APTPXMT"."value_digest"
FROM "qti"."__stored_yk7aptpxmt" AS "__STORED_YK7APTPXMT";

CREATE VIEW "__qti"."__stored_o637uoawmj" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_ETS6CE6GNL"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_ETS6CE6GNL"."code" + 1]::"pg_catalog"."text", "__STORED_ETS6CE6GNL"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ETS6CE6GNL"."kind" + 1]::"pg_catalog"."text", "__STORED_ETS6CE6GNL"."package", "__STORED_ETS6CE6GNL"."path", "__STORED_ETS6CE6GNL"."start", "__STORED_ETS6CE6GNL"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_ETS6CE6GNL"."value_base" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_ets6ce6gnl" AS "__STORED_ETS6CE6GNL";

CREATE VIEW "__qti"."__stored_5amlpgfrnh" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_CZ7WW3LINI"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_CZ7WW3LINI"."kind" + 1]::"pg_catalog"."text", "__STORED_CZ7WW3LINI"."package", "__STORED_CZ7WW3LINI"."path", "__STORED_CZ7WW3LINI"."start", "__STORED_CZ7WW3LINI"."value", "__STORED_CZ7WW3LINI"."value_digest"
FROM "qti"."__stored_cz7ww3lini" AS "__STORED_CZ7WW3LINI";

CREATE VIEW "__qti"."__stored_kbrnx6jayy" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_4RM2TMM2MM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4RM2TMM2MM"."kind" + 1]::"pg_catalog"."text", "__STORED_4RM2TMM2MM"."package", "__STORED_4RM2TMM2MM"."path", "__STORED_4RM2TMM2MM"."start", "__STORED_4RM2TMM2MM"."value", "__STORED_4RM2TMM2MM"."value_digest"
FROM "qti"."__stored_4rm2tmm2mm" AS "__STORED_4RM2TMM2MM";

CREATE VIEW "__qti"."__stored_ms74ryrtk6" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_LLMAMJCCET"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LLMAMJCCET"."kind" + 1]::"pg_catalog"."text", "__STORED_LLMAMJCCET"."package", "__STORED_LLMAMJCCET"."path", "__STORED_LLMAMJCCET"."start", "__STORED_LLMAMJCCET"."value", "__STORED_LLMAMJCCET"."value_digest"
FROM "qti"."__stored_llmamjccet" AS "__STORED_LLMAMJCCET";

CREATE VIEW "__qti"."__stored_pspmw3ayhk" ("package", "path", "start") AS
SELECT "__STORED_6KKVZK4YXT"."package", "__STORED_6KKVZK4YXT"."path", "__STORED_6KKVZK4YXT"."start"
FROM "qti"."__stored_6kkvzk4yxt" AS "__STORED_6KKVZK4YXT";

CREATE VIEW "__qti"."__stored_lkbhpkka2k" ("assembly", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_HZMZJVJDZE"."assembly", "__STORED_HZMZJVJDZE"."identifier", "__STORED_HZMZJVJDZE"."instance", "__STORED_HZMZJVJDZE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HZMZJVJDZE"."kind" + 1]::"pg_catalog"."text", "__STORED_HZMZJVJDZE"."package", "__STORED_HZMZJVJDZE"."path", "__STORED_HZMZJVJDZE"."start"
FROM "qti"."__stored_hzmzjvjdze" AS "__STORED_HZMZJVJDZE";

CREATE VIEW "__qti"."__stored_kaydjc4zex" ("identifier", "package", "path", "start") AS
SELECT "__STORED_ALRS2HJC6P"."identifier", "__STORED_ALRS2HJC6P"."package", "__STORED_ALRS2HJC6P"."path", "__STORED_ALRS2HJC6P"."start"
FROM "qti"."__stored_alrs2hjc6p" AS "__STORED_ALRS2HJC6P";

CREATE VIEW "__qti"."__stored_tagznsm7du" ("assembly", "attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_ZEBXORVFV3"."assembly", "__STORED_ZEBXORVFV3"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ZEBXORVFV3"."attribute" + 1]::"pg_catalog"."text", "__STORED_ZEBXORVFV3"."identifier", "__STORED_ZEBXORVFV3"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZEBXORVFV3"."kind" + 1]::"pg_catalog"."text", "__STORED_ZEBXORVFV3"."package", "__STORED_ZEBXORVFV3"."path", "__STORED_ZEBXORVFV3"."start"
FROM "qti"."__stored_zebxorvfv3" AS "__STORED_ZEBXORVFV3";

CREATE VIEW "__qti"."__stored_diug2uyzex" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_T2QZFNMMOA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_T2QZFNMMOA"."kind" + 1]::"pg_catalog"."text", "__STORED_T2QZFNMMOA"."package", "__STORED_T2QZFNMMOA"."path", "__STORED_T2QZFNMMOA"."start", "__STORED_T2QZFNMMOA"."value", "__STORED_T2QZFNMMOA"."value_digest"
FROM "qti"."__stored_t2qzfnmmoa" AS "__STORED_T2QZFNMMOA";

CREATE VIEW "__qti"."__stored_ljhe4yc3xz" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KS4C2MFB7B"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KS4C2MFB7B"."kind" + 1]::"pg_catalog"."text", "__STORED_KS4C2MFB7B"."package", "__STORED_KS4C2MFB7B"."path", "__STORED_KS4C2MFB7B"."start", "__STORED_KS4C2MFB7B"."value", "__STORED_KS4C2MFB7B"."value_digest"
FROM "qti"."__stored_ks4c2mfb7b" AS "__STORED_KS4C2MFB7B";

CREATE VIEW "__qti"."__stored_zktk3uxfzw" ("package", "path", "start") AS
SELECT "__STORED_PHVS5SHZUL"."package", "__STORED_PHVS5SHZUL"."path", "__STORED_PHVS5SHZUL"."start"
FROM "qti"."__stored_phvs5shzul" AS "__STORED_PHVS5SHZUL";

CREATE VIEW "__qti"."__stored_dio3qso6oq" ("assembly", "instance", "package", "part", "path", "start") AS
SELECT "__STORED_TELDMAI7GD"."assembly", "__STORED_TELDMAI7GD"."instance", "__STORED_TELDMAI7GD"."package", "__STORED_TELDMAI7GD"."part", "__STORED_TELDMAI7GD"."path", "__STORED_TELDMAI7GD"."start"
FROM "qti"."__stored_teldmai7gd" AS "__STORED_TELDMAI7GD";

CREATE VIEW "__qti"."__stored_4bjhoipiv4" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_RBT7S4XAPK"."assembly", "__STORED_RBT7S4XAPK"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_RBT7S4XAPK"."cardinality" + 1]::"pg_catalog"."text", "__STORED_RBT7S4XAPK"."instance", "__STORED_RBT7S4XAPK"."operator", "__STORED_RBT7S4XAPK"."package", "__STORED_RBT7S4XAPK"."path"
FROM "qti"."__stored_rbt7s4xapk" AS "__STORED_RBT7S4XAPK";

CREATE VIEW "__qti"."__stored_q3noietddv" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_OIUD4SUUJU"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_OIUD4SUUJU"."base_type" + 1]::"pg_catalog"."text", "__STORED_OIUD4SUUJU"."package", "__STORED_OIUD4SUUJU"."path", "__STORED_OIUD4SUUJU"."start"
FROM "qti"."__stored_oiud4suuju" AS "__STORED_OIUD4SUUJU";

CREATE VIEW "__qti"."__stored_lff4rtkbml" ("instance", "package", "path") AS
SELECT "__STORED_UL4OZVUTGA"."instance", "__STORED_UL4OZVUTGA"."package", "__STORED_UL4OZVUTGA"."path"
FROM "qti"."__stored_ul4ozvutga" AS "__STORED_UL4OZVUTGA";

CREATE VIEW "__qti"."__stored_fxenjdg6pv" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_WNXHCF7CRD"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WNXHCF7CRD"."kind" + 1]::"pg_catalog"."text", "__STORED_WNXHCF7CRD"."package", "__STORED_WNXHCF7CRD"."path", "__STORED_WNXHCF7CRD"."start", "__STORED_WNXHCF7CRD"."value", "__STORED_WNXHCF7CRD"."value_digest"
FROM "qti"."__stored_wnxhcf7crd" AS "__STORED_WNXHCF7CRD";

CREATE VIEW "__qti"."__stored_bepirv6qdr" ("key", "package", "path", "start") AS
SELECT "__STORED_WLSPX2723B"."key", "__STORED_WLSPX2723B"."package", "__STORED_WLSPX2723B"."path", "__STORED_WLSPX2723B"."start"
FROM "qti"."__stored_wlspx2723b" AS "__STORED_WLSPX2723B";

CREATE VIEW "__qti"."__stored_vkgtemylpf" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_56JGW2B4A7"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_56JGW2B4A7"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_56JGW2B4A7"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_56JGW2B4A7"."attribute" + 1]::"pg_catalog"."text", "__STORED_56JGW2B4A7"."bytes", "__STORED_56JGW2B4A7"."identifier", "__STORED_56JGW2B4A7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_56JGW2B4A7"."kind" + 1]::"pg_catalog"."text", "__STORED_56JGW2B4A7"."package", "__STORED_56JGW2B4A7"."path", "__STORED_56JGW2B4A7"."start"
FROM "qti"."__stored_56jgw2b4a7" AS "__STORED_56JGW2B4A7";

CREATE VIEW "__qti"."__stored_erjulc6vio" ("assembly", "package") AS
SELECT "__STORED_CVN6VGBUXK"."assembly", "__STORED_CVN6VGBUXK"."package"
FROM "qti"."__stored_cvn6vgbuxk" AS "__STORED_CVN6VGBUXK";

CREATE VIEW "__qti"."__stored_w3ithivz2m" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_OG4BFZSHYQ"."code", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_OG4BFZSHYQ"."code" + 1]::"pg_catalog"."text", "__STORED_OG4BFZSHYQ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OG4BFZSHYQ"."kind" + 1]::"pg_catalog"."text", "__STORED_OG4BFZSHYQ"."package", "__STORED_OG4BFZSHYQ"."path", "__STORED_OG4BFZSHYQ"."start"
FROM "qti"."__stored_og4bfzshyq" AS "__STORED_OG4BFZSHYQ";

CREATE VIEW "__qti"."__stored_rwjs2k65uq" ("package", "path", "start") AS
SELECT "__STORED_4LEUATYRK6"."package", "__STORED_4LEUATYRK6"."path", "__STORED_4LEUATYRK6"."start"
FROM "qti"."__stored_4leuatyrk6" AS "__STORED_4LEUATYRK6";

CREATE VIEW "__qti"."__stored_33heww6hl3" ("package", "parent", "path") AS
SELECT "__STORED_66ZSG7IQU2"."package", "__STORED_66ZSG7IQU2"."parent", "__STORED_66ZSG7IQU2"."path"
FROM "qti"."__stored_66zsg7iqu2" AS "__STORED_66ZSG7IQU2";

CREATE VIEW "__qti"."__stored_lkgwqxyfyb" ("assembly", "end", "instance", "package", "parent", "path", "site", "site_document") AS
SELECT "__STORED_2M63KNCNFD"."assembly", "__STORED_2M63KNCNFD"."end", "__STORED_2M63KNCNFD"."instance", "__STORED_2M63KNCNFD"."package", "__STORED_2M63KNCNFD"."parent", "__STORED_2M63KNCNFD"."path", "__STORED_2M63KNCNFD"."site", "__STORED_2M63KNCNFD"."site_document"
FROM "qti"."__stored_2m63kncnfd" AS "__STORED_2M63KNCNFD";

CREATE VIEW "__qti"."__stored_byxbd5bpxn" ("owner", "package", "path") AS
SELECT "__STORED_NDO26CAE7R"."owner", "__STORED_NDO26CAE7R"."package", "__STORED_NDO26CAE7R"."path"
FROM "qti"."__stored_ndo26cae7r" AS "__STORED_NDO26CAE7R";

CREATE VIEW "__qti"."__stored_hk52agthoj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_PWIICX6P5D"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_PWIICX6P5D"."kind" + 1]::"pg_catalog"."text", "__STORED_PWIICX6P5D"."package", "__STORED_PWIICX6P5D"."path", "__STORED_PWIICX6P5D"."start", "__STORED_PWIICX6P5D"."value", "__STORED_PWIICX6P5D"."value_digest"
FROM "qti"."__stored_pwiicx6p5d" AS "__STORED_PWIICX6P5D";

CREATE VIEW "__qti"."__stored_6sd5pbqa3j" ("at", "package", "path", "share") AS
SELECT "__STORED_OQ2DAUQ6IA"."at", "__STORED_OQ2DAUQ6IA"."package", "__STORED_OQ2DAUQ6IA"."path", "__STORED_OQ2DAUQ6IA"."share"
FROM "qti"."__stored_oq2dauq6ia" AS "__STORED_OQ2DAUQ6IA";

CREATE VIEW "__qti"."__stored_glhirrj7up" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ONJDNKQC44"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ONJDNKQC44"."kind" + 1]::"pg_catalog"."text", "__STORED_ONJDNKQC44"."package", "__STORED_ONJDNKQC44"."path", "__STORED_ONJDNKQC44"."start", "__STORED_ONJDNKQC44"."value", "__STORED_ONJDNKQC44"."value_digest"
FROM "qti"."__stored_onjdnkqc44" AS "__STORED_ONJDNKQC44";

CREATE VIEW "__qti"."__stored_6pypeuahqs" ("package", "path") AS
SELECT "__STORED_OU6ECIRDGX"."package", "__STORED_OU6ECIRDGX"."path"
FROM "qti"."__stored_ou6ecirdgx" AS "__STORED_OU6ECIRDGX";

CREATE VIEW "__qti"."__stored_ejyiydndvh" ("package", "path", "start") AS
SELECT "__STORED_IUNR4PQAUA"."package", "__STORED_IUNR4PQAUA"."path", "__STORED_IUNR4PQAUA"."start"
FROM "qti"."__stored_iunr4pqaua" AS "__STORED_IUNR4PQAUA";

CREATE VIEW "__qti"."__stored_fzwr6utc2u" ("package", "path", "ref", "start", "template") AS
SELECT "__STORED_WEPFOXADTW"."package", "__STORED_WEPFOXADTW"."path", "__STORED_WEPFOXADTW"."ref", "__STORED_WEPFOXADTW"."start", "__STORED_WEPFOXADTW"."template"
FROM "qti"."__stored_wepfoxadtw" AS "__STORED_WEPFOXADTW";

CREATE VIEW "__qti"."__stored_33ryazdveu" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BGE6QOUWA7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BGE6QOUWA7"."kind" + 1]::"pg_catalog"."text", "__STORED_BGE6QOUWA7"."package", "__STORED_BGE6QOUWA7"."path", "__STORED_BGE6QOUWA7"."start", "__STORED_BGE6QOUWA7"."value", "__STORED_BGE6QOUWA7"."value_digest"
FROM "qti"."__stored_bge6qouwa7" AS "__STORED_BGE6QOUWA7";

CREATE VIEW "__qti"."__stored_j6uvmgvjle" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_ZUE7RTK7KM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ZUE7RTK7KM"."kind" + 1]::"pg_catalog"."text", "__STORED_ZUE7RTK7KM"."package", "__STORED_ZUE7RTK7KM"."path", "__STORED_ZUE7RTK7KM"."start", "__STORED_ZUE7RTK7KM"."value", "__STORED_ZUE7RTK7KM"."value_digest"
FROM "qti"."__stored_zue7rtk7km" AS "__STORED_ZUE7RTK7KM";

CREATE VIEW "__qti"."__stored_4bpjtxnsmp" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_XR7XAWY5HM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_XR7XAWY5HM"."kind" + 1]::"pg_catalog"."text", "__STORED_XR7XAWY5HM"."package", "__STORED_XR7XAWY5HM"."path", "__STORED_XR7XAWY5HM"."start", "__STORED_XR7XAWY5HM"."value", "__STORED_XR7XAWY5HM"."value_digest"
FROM "qti"."__stored_xr7xawy5hm" AS "__STORED_XR7XAWY5HM";

CREATE VIEW "__qti"."__stored_g57uvx3bq4" ("at", "cn", "package", "path") AS
SELECT "__STORED_SYOJSQZAW6"."at", "__STORED_SYOJSQZAW6"."cn", "__STORED_SYOJSQZAW6"."package", "__STORED_SYOJSQZAW6"."path"
FROM "qti"."__stored_syojsqzaw6" AS "__STORED_SYOJSQZAW6";

CREATE VIEW "__qti"."__stored_s6ltncx7h4" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JUA53RBOM5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JUA53RBOM5"."kind" + 1]::"pg_catalog"."text", "__STORED_JUA53RBOM5"."package", "__STORED_JUA53RBOM5"."path", "__STORED_JUA53RBOM5"."start", "__STORED_JUA53RBOM5"."value", "__STORED_JUA53RBOM5"."value_digest"
FROM "qti"."__stored_jua53rbom5" AS "__STORED_JUA53RBOM5";

CREATE VIEW "__qti"."__stored_xnsr2m2pkm" ("base", "base_name", "package", "path", "seps", "start", "string_value", "type", "type_name") AS
SELECT "__STORED_AR3ZPWBHE6"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_AR3ZPWBHE6"."base" + 1]::"pg_catalog"."text", "__STORED_AR3ZPWBHE6"."package", "__STORED_AR3ZPWBHE6"."path", "__STORED_AR3ZPWBHE6"."seps", "__STORED_AR3ZPWBHE6"."start", "__STORED_AR3ZPWBHE6"."string_value", "__STORED_AR3ZPWBHE6"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_AR3ZPWBHE6"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_ar3zpwbhe6" AS "__STORED_AR3ZPWBHE6";

CREATE VIEW "__qti"."__stored_tayascyihl" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_6KW3V6R7W3"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_6KW3V6R7W3"."code" + 1]::"pg_catalog"."text", "__STORED_6KW3V6R7W3"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6KW3V6R7W3"."kind" + 1]::"pg_catalog"."text", "__STORED_6KW3V6R7W3"."package", "__STORED_6KW3V6R7W3"."path", "__STORED_6KW3V6R7W3"."start"
FROM "qti"."__stored_6kw3v6r7w3" AS "__STORED_6KW3V6R7W3";

CREATE VIEW "__qti"."__stored_raazilpmci" ("owner", "package", "path", "first", "last") AS
SELECT "__STORED_ACATGPPHIG"."owner", "__STORED_ACATGPPHIG"."package", "__STORED_ACATGPPHIG"."path", "__STORED_ACATGPPHIG"."first", "__STORED_ACATGPPHIG"."last"
FROM "qti"."__stored_acatgpphig" AS "__STORED_ACATGPPHIG";

CREATE VIEW "__qti"."__stored_dsogdrysuj" ("anchor", "anchor_document", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_UNEIRXNPTI"."anchor", "__STORED_UNEIRXNPTI"."anchor_document", "__STORED_UNEIRXNPTI"."assembly", "__STORED_UNEIRXNPTI"."id_digest", "__STORED_UNEIRXNPTI"."instance", "__STORED_UNEIRXNPTI"."owner", "__STORED_UNEIRXNPTI"."package"
FROM "qti"."__stored_uneirxnpti" AS "__STORED_UNEIRXNPTI";

CREATE VIEW "__qti"."__stored_myqj25huvw" ("package", "target") AS
SELECT "__STORED_QODU45NISM"."package", "__STORED_QODU45NISM"."target"
FROM "qti"."__stored_qodu45nism" AS "__STORED_QODU45NISM";

CREATE VIEW "__qti"."__stored_lzv6vuqzi4" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_RZNJ6EA2SV"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_RZNJ6EA2SV"."direction" + 1]::"pg_catalog"."text", "__STORED_RZNJ6EA2SV"."package", "__STORED_RZNJ6EA2SV"."path", "__STORED_RZNJ6EA2SV"."start"
FROM "qti"."__stored_rznj6ea2sv" AS "__STORED_RZNJ6EA2SV";

CREATE VIEW "__qti"."__stored_2jsvckgtpu" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_DLBPUN6KNT"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DLBPUN6KNT"."kind" + 1]::"pg_catalog"."text", "__STORED_DLBPUN6KNT"."package", "__STORED_DLBPUN6KNT"."path", "__STORED_DLBPUN6KNT"."start", "__STORED_DLBPUN6KNT"."value", "__STORED_DLBPUN6KNT"."value_digest"
FROM "qti"."__stored_dlbpun6knt" AS "__STORED_DLBPUN6KNT";

CREATE VIEW "__qti"."__stored_wcrns4o5sr" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_2LXCNUIPA5"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2LXCNUIPA5"."kind" + 1]::"pg_catalog"."text", "__STORED_2LXCNUIPA5"."package", "__STORED_2LXCNUIPA5"."path", "__STORED_2LXCNUIPA5"."start", "__STORED_2LXCNUIPA5"."value", "__STORED_2LXCNUIPA5"."value_digest"
FROM "qti"."__stored_2lxcnuipa5" AS "__STORED_2LXCNUIPA5";

CREATE VIEW "__qti"."__stored_gpqylydqoq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_WYORSDMZ3D"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_WYORSDMZ3D"."kind" + 1]::"pg_catalog"."text", "__STORED_WYORSDMZ3D"."package", "__STORED_WYORSDMZ3D"."path", "__STORED_WYORSDMZ3D"."start", "__STORED_WYORSDMZ3D"."value", "__STORED_WYORSDMZ3D"."value_digest"
FROM "qti"."__stored_wyorsdmz3d" AS "__STORED_WYORSDMZ3D";

CREATE VIEW "__qti"."__stored_dkgamuax6f" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_AV4YZYUMG6"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_AV4YZYUMG6"."kind" + 1]::"pg_catalog"."text", "__STORED_AV4YZYUMG6"."package", "__STORED_AV4YZYUMG6"."path", "__STORED_AV4YZYUMG6"."start", "__STORED_AV4YZYUMG6"."value", "__STORED_AV4YZYUMG6"."value_digest"
FROM "qti"."__stored_av4yzyumg6" AS "__STORED_AV4YZYUMG6";

CREATE VIEW "__qti"."__stored_btsqglwqto" ("package", "path", "selection", "start") AS
SELECT "__STORED_UIZCSY4JHA"."package", "__STORED_UIZCSY4JHA"."path", "__STORED_UIZCSY4JHA"."selection", "__STORED_UIZCSY4JHA"."start"
FROM "qti"."__stored_uizcsy4jha" AS "__STORED_UIZCSY4JHA";

CREATE VIEW "__qti"."__stored_fetdkirxex" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_OXR73NRGPX"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_OXR73NRGPX"."kind" + 1]::"pg_catalog"."text", "__STORED_OXR73NRGPX"."package", "__STORED_OXR73NRGPX"."path", "__STORED_OXR73NRGPX"."start", "__STORED_OXR73NRGPX"."value", "__STORED_OXR73NRGPX"."value_digest"
FROM "qti"."__stored_oxr73nrgpx" AS "__STORED_OXR73NRGPX";

CREATE VIEW "__qti"."__stored_qqgg7z74qy" ("assembly", "instance", "named", "package", "point", "point_end", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_4Y2T2GQEBX"."assembly", "__STORED_4Y2T2GQEBX"."instance", "__STORED_4Y2T2GQEBX"."named", "__STORED_4Y2T2GQEBX"."package", "__STORED_4Y2T2GQEBX"."point", "__STORED_4Y2T2GQEBX"."point_end", "__STORED_4Y2T2GQEBX"."start", "__STORED_4Y2T2GQEBX"."target_end", "__STORED_4Y2T2GQEBX"."target_instance", "__STORED_4Y2T2GQEBX"."target_path"
FROM "qti"."__stored_4y2t2gqebx" AS "__STORED_4Y2T2GQEBX";

CREATE VIEW "__qti"."__stored_5rywwepjk6" ("package", "path", "start") AS
SELECT "__STORED_KU3NQCMRDD"."package", "__STORED_KU3NQCMRDD"."path", "__STORED_KU3NQCMRDD"."start"
FROM "qti"."__stored_ku3nqcmrdd" AS "__STORED_KU3NQCMRDD";

CREATE VIEW "__qti"."__stored_nlem2lw5hf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NXSNHNNL2P"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_NXSNHNNL2P"."kind" + 1]::"pg_catalog"."text", "__STORED_NXSNHNNL2P"."package", "__STORED_NXSNHNNL2P"."path", "__STORED_NXSNHNNL2P"."start", "__STORED_NXSNHNNL2P"."value", "__STORED_NXSNHNNL2P"."value_digest"
FROM "qti"."__stored_nxsnhnnl2p" AS "__STORED_NXSNHNNL2P";

CREATE VIEW "__qti"."__stored_bc5ihnjtrd" ("fragment", "package", "path", "start") AS
SELECT "__STORED_LLAUNG3ZS2"."fragment", "__STORED_LLAUNG3ZS2"."package", "__STORED_LLAUNG3ZS2"."path", "__STORED_LLAUNG3ZS2"."start"
FROM "qti"."__stored_llaung3zs2" AS "__STORED_LLAUNG3ZS2";

CREATE VIEW "__qti"."__stored_grpqap67w2" ("end", "owner", "package", "path", "start") AS
SELECT "__STORED_YRB75XVWS6"."end", "__STORED_YRB75XVWS6"."owner", "__STORED_YRB75XVWS6"."package", "__STORED_YRB75XVWS6"."path", "__STORED_YRB75XVWS6"."start"
FROM "qti"."__stored_yrb75xvws6" AS "__STORED_YRB75XVWS6";

CREATE VIEW "__qti"."__stored_kraf3ftpqm" ("package", "path", "section", "select", "parts") AS
SELECT "__STORED_ZVZEKGBBDH"."package", "__STORED_ZVZEKGBBDH"."path", "__STORED_ZVZEKGBBDH"."section", "__STORED_ZVZEKGBBDH"."select", "__STORED_ZVZEKGBBDH"."parts"
FROM "qti"."__stored_zvzekgbbdh" AS "__STORED_ZVZEKGBBDH";

CREATE VIEW "__qti"."__stored_rsf7mdnvit" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_3F65GDDBCX"."package", "__STORED_3F65GDDBCX"."start", "__STORED_3F65GDDBCX"."value", "__STORED_3F65GDDBCX"."value_digest"
FROM "qti"."__stored_3f65gddbcx" AS "__STORED_3F65GDDBCX";

CREATE VIEW "__qti"."__stored_3lkdsiwyzj" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_AH4H2JCZZU"."assembly", "__STORED_AH4H2JCZZU"."instance", "__STORED_AH4H2JCZZU"."operator", "__STORED_AH4H2JCZZU"."package", "__STORED_AH4H2JCZZU"."path"
FROM "qti"."__stored_ah4h2jczzu" AS "__STORED_AH4H2JCZZU";

CREATE VIEW "__qti"."__stored_v4oqbpvttq" ("assembly", "instance", "package", "section", "start") AS
SELECT "__STORED_EXUWVKYYTF"."assembly", "__STORED_EXUWVKYYTF"."instance", "__STORED_EXUWVKYYTF"."package", "__STORED_EXUWVKYYTF"."section", "__STORED_EXUWVKYYTF"."start"
FROM "qti"."__stored_exuwvkyytf" AS "__STORED_EXUWVKYYTF";

CREATE VIEW "__qti"."__stored_g2mvi7bek4" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TBLKJEYLOM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TBLKJEYLOM"."kind" + 1]::"pg_catalog"."text", "__STORED_TBLKJEYLOM"."package", "__STORED_TBLKJEYLOM"."path", "__STORED_TBLKJEYLOM"."start", "__STORED_TBLKJEYLOM"."value", "__STORED_TBLKJEYLOM"."value_digest"
FROM "qti"."__stored_tblkjeylom" AS "__STORED_TBLKJEYLOM";

CREATE VIEW "__qti"."__stored_i2i23h6ztm" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_INWVD7TUWJ"."assembly", "__STORED_INWVD7TUWJ"."identifier", "__STORED_INWVD7TUWJ"."instance", "__STORED_INWVD7TUWJ"."package", "__STORED_INWVD7TUWJ"."path", "__STORED_INWVD7TUWJ"."start"
FROM "qti"."__stored_inwvd7tuwj" AS "__STORED_INWVD7TUWJ";

CREATE VIEW "__qti"."__stored_bgcwvcaaed" ("at", "cell", "package", "path") AS
SELECT "__STORED_S2PTYCFMIM"."at", "__STORED_S2PTYCFMIM"."cell", "__STORED_S2PTYCFMIM"."package", "__STORED_S2PTYCFMIM"."path"
FROM "qti"."__stored_s2ptycfmim" AS "__STORED_S2PTYCFMIM";

CREATE VIEW "__qti_queries"."action_count" ("element_children", "package", "path", "selection", "start") AS
SELECT "__STORED_CG4VNN7QV4"."element_children", "__STORED_CG4VNN7QV4"."package", "__STORED_CG4VNN7QV4"."path", "__STORED_CG4VNN7QV4"."selection", "__STORED_CG4VNN7QV4"."start"
FROM "qti_queries"."__stored_cg4vnn7qv4" AS "__STORED_CG4VNN7QV4";

CREATE VIEW "__qti_queries"."align_scope" ("cell", "element_children", "kind", "kind_name", "package", "path", "start", "state", "state_name") AS
SELECT "__STORED_BNCANPN522"."cell", "__STORED_BNCANPN522"."element_children", "__STORED_BNCANPN522"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BNCANPN522"."kind" + 1]::"pg_catalog"."text", "__STORED_BNCANPN522"."package", "__STORED_BNCANPN522"."path", "__STORED_BNCANPN522"."start", "__STORED_BNCANPN522"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_BNCANPN522"."state" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_bncanpn522" AS "__STORED_BNCANPN522";

CREATE VIEW "__qti_queries"."anchored_id" ("anchor", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_I54O42GQZP"."anchor", "__STORED_I54O42GQZP"."assembly", "__STORED_I54O42GQZP"."id_digest", "__STORED_I54O42GQZP"."instance", "__STORED_I54O42GQZP"."owner", "__STORED_I54O42GQZP"."package"
FROM "qti_queries"."__stored_i54o42gqzp" AS "__STORED_I54O42GQZP";

CREATE VIEW "__qti_queries"."anchored_name" ("anchor", "anchor_document", "assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_HZCJR6VAFJ"."anchor", "__STORED_HZCJR6VAFJ"."anchor_document", "__STORED_HZCJR6VAFJ"."assembly", "__STORED_HZCJR6VAFJ"."identifier", "__STORED_HZCJR6VAFJ"."instance", "__STORED_HZCJR6VAFJ"."package", "__STORED_HZCJR6VAFJ"."path", "__STORED_HZCJR6VAFJ"."start"
FROM "qti_queries"."__stored_hzcjr6vafj" AS "__STORED_HZCJR6VAFJ";

CREATE VIEW "__qti_queries"."apply_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_WNPSGHGAYH"."apply", "__STORED_WNPSGHGAYH"."package", "__STORED_WNPSGHGAYH"."path", "__STORED_WNPSGHGAYH"."start"
FROM "qti_queries"."__stored_wnpsghgayh" AS "__STORED_WNPSGHGAYH";

CREATE VIEW "__qti_queries"."apply_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_ILGDR76F7I"."apply", "__STORED_ILGDR76F7I"."first", "__STORED_ILGDR76F7I"."package", "__STORED_ILGDR76F7I"."path", "__STORED_ILGDR76F7I"."second"
FROM "qti_queries"."__stored_ilgdr76f7i" AS "__STORED_ILGDR76F7I";

CREATE VIEW "__qti_queries"."area_mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_VM2THEWXQI"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_VM2THEWXQI"."base_type" + 1]::"pg_catalog"."text", "__STORED_VM2THEWXQI"."package", "__STORED_VM2THEWXQI"."path", "__STORED_VM2THEWXQI"."start"
FROM "qti_queries"."__stored_vm2thewxqi" AS "__STORED_VM2THEWXQI";

CREATE VIEW "__qti_queries"."area_mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_WSL7IEDFV5"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_WSL7IEDFV5"."cardinality" + 1]::"pg_catalog"."text", "__STORED_WSL7IEDFV5"."package", "__STORED_WSL7IEDFV5"."path", "__STORED_WSL7IEDFV5"."start"
FROM "qti_queries"."__stored_wsl7iedfv5" AS "__STORED_WSL7IEDFV5";

CREATE VIEW "__qti_queries"."aria_bounds" ("max", "min", "package", "path", "start") AS
SELECT "__STORED_ZRZT4IJ3LX"."max", "__STORED_ZRZT4IJ3LX"."min", "__STORED_ZRZT4IJ3LX"."package", "__STORED_ZRZT4IJ3LX"."path", "__STORED_ZRZT4IJ3LX"."start"
FROM "qti_queries"."__stored_zrzt4ij3lx" AS "__STORED_ZRZT4IJ3LX";

CREATE VIEW "__qti_queries"."arity_floor" ("min", "package", "path", "start") AS
SELECT "__STORED_E3PLYJVBPZ"."min", "__STORED_E3PLYJVBPZ"."package", "__STORED_E3PLYJVBPZ"."path", "__STORED_E3PLYJVBPZ"."start"
FROM "qti_queries"."__stored_e3plyjvbpz" AS "__STORED_E3PLYJVBPZ";

CREATE VIEW "__qti_queries"."assembled_catalog" ("assembly", "id_digest", "package") AS
SELECT "__STORED_EC5XW4OPJF"."assembly", "__STORED_EC5XW4OPJF"."id_digest", "__STORED_EC5XW4OPJF"."package"
FROM "qti_queries"."__stored_ec5xw4opjf" AS "__STORED_EC5XW4OPJF";

CREATE VIEW "__qti_queries"."assembled_id" ("assembly", "id_digest", "instance", "owner", "package", "path") AS
SELECT "__STORED_S3ZG4BS4ZY"."assembly", "__STORED_S3ZG4BS4ZY"."id_digest", "__STORED_S3ZG4BS4ZY"."instance", "__STORED_S3ZG4BS4ZY"."owner", "__STORED_S3ZG4BS4ZY"."package", "__STORED_S3ZG4BS4ZY"."path"
FROM "qti_queries"."__stored_s3zg4bs4zy" AS "__STORED_S3ZG4BS4ZY";

CREATE VIEW "__qti_queries"."assembled_name" ("anchor_document", "assembly", "identifier", "package", "path", "start") AS
SELECT "__STORED_5P3GZEOHK2"."anchor_document", "__STORED_5P3GZEOHK2"."assembly", "__STORED_5P3GZEOHK2"."identifier", "__STORED_5P3GZEOHK2"."package", "__STORED_5P3GZEOHK2"."path", "__STORED_5P3GZEOHK2"."start"
FROM "qti_queries"."__stored_5p3gzeohk2" AS "__STORED_5P3GZEOHK2";

CREATE VIEW "__qti_queries"."bank_member" ("bank", "identifier", "item", "package") AS
SELECT "__STORED_NCHI2YHXVM"."bank", "__STORED_NCHI2YHXVM"."identifier", "__STORED_NCHI2YHXVM"."item", "__STORED_NCHI2YHXVM"."package"
FROM "qti_queries"."__stored_nchi2yhxvm" AS "__STORED_NCHI2YHXVM";

CREATE VIEW "__qti_queries"."base_type_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_2JKHLVYYIX"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_2JKHLVYYIX"."cardinality" + 1]::"pg_catalog"."text", "__STORED_2JKHLVYYIX"."package", "__STORED_2JKHLVYYIX"."path", "__STORED_2JKHLVYYIX"."start"
FROM "qti_queries"."__stored_2jkhlvyyix" AS "__STORED_2JKHLVYYIX";

CREATE VIEW "__qti_queries"."binary_math_operator" ("package", "path", "start") AS
SELECT "__STORED_DECGWSPMEP"."package", "__STORED_DECGWSPMEP"."path", "__STORED_DECGWSPMEP"."start"
FROM "qti_queries"."__stored_decgwspmep" AS "__STORED_DECGWSPMEP";

CREATE VIEW "__qti_queries"."binding_base_type_node" ("attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_5IFAWW7Y6W"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5IFAWW7Y6W"."attribute" + 1]::"pg_catalog"."text", "__STORED_5IFAWW7Y6W"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_5IFAWW7Y6W"."base_type" + 1]::"pg_catalog"."text", "__STORED_5IFAWW7Y6W"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_5IFAWW7Y6W"."cardinality" + 1]::"pg_catalog"."text", "__STORED_5IFAWW7Y6W"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_5IFAWW7Y6W"."kind" + 1]::"pg_catalog"."text", "__STORED_5IFAWW7Y6W"."package", "__STORED_5IFAWW7Y6W"."path", "__STORED_5IFAWW7Y6W"."start"
FROM "qti_queries"."__stored_5ifaww7y6w" AS "__STORED_5IFAWW7Y6W";

CREATE VIEW "__qti_queries"."binding_cardinality_node" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_KTIDTFJ6VL"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_KTIDTFJ6VL"."attribute" + 1]::"pg_catalog"."text", "__STORED_KTIDTFJ6VL"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_KTIDTFJ6VL"."cardinality" + 1]::"pg_catalog"."text", "__STORED_KTIDTFJ6VL"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KTIDTFJ6VL"."kind" + 1]::"pg_catalog"."text", "__STORED_KTIDTFJ6VL"."package", "__STORED_KTIDTFJ6VL"."path", "__STORED_KTIDTFJ6VL"."start"
FROM "qti_queries"."__stored_ktidtfj6vl" AS "__STORED_KTIDTFJ6VL";

CREATE VIEW "__qti_queries"."bound_range" ("kind", "kind_name", "least_value", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_G67UJNVP6C"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_G67UJNVP6C"."kind" + 1]::"pg_catalog"."text", "__STORED_G67UJNVP6C"."least_value", "__STORED_G67UJNVP6C"."min_written", "__STORED_G67UJNVP6C"."most_value", "__STORED_G67UJNVP6C"."package", "__STORED_G67UJNVP6C"."path", "__STORED_G67UJNVP6C"."start"
FROM "qti_queries"."__stored_g67ujnvp6c" AS "__STORED_G67UJNVP6C";

CREATE VIEW "__qti_queries"."bound_variable" ("adaptive", "attribute", "attribute_name", "bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_BR4AMUCMTB"."adaptive", "__STORED_BR4AMUCMTB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_BR4AMUCMTB"."attribute" + 1]::"pg_catalog"."text", "__STORED_BR4AMUCMTB"."bytes", "__STORED_BR4AMUCMTB"."identifier", "__STORED_BR4AMUCMTB"."package", "__STORED_BR4AMUCMTB"."path", "__STORED_BR4AMUCMTB"."start"
FROM "qti_queries"."__stored_br4amucmtb" AS "__STORED_BR4AMUCMTB";

CREATE VIEW "__qti_queries"."bounded_selection" ("package", "path", "section") AS
SELECT "__STORED_BRKXH47PTW"."package", "__STORED_BRKXH47PTW"."path", "__STORED_BRKXH47PTW"."section"
FROM "qti_queries"."__stored_brkxh47ptw" AS "__STORED_BRKXH47PTW";

CREATE VIEW "__qti_queries"."branch_resolution" ("assembly", "instance", "package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_I7MCEF2GZO"."assembly", "__STORED_I7MCEF2GZO"."instance", "__STORED_I7MCEF2GZO"."package", "__STORED_I7MCEF2GZO"."path", "__STORED_I7MCEF2GZO"."source", "__STORED_I7MCEF2GZO"."source_end", "__STORED_I7MCEF2GZO"."source_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_I7MCEF2GZO"."source_kind" + 1]::"pg_catalog"."text", "__STORED_I7MCEF2GZO"."start", "__STORED_I7MCEF2GZO"."target"
FROM "qti_queries"."__stored_i7mcef2gzo" AS "__STORED_I7MCEF2GZO";

CREATE VIEW "__qti_queries"."cell_token" ("package", "path", "start", "table", "token_digest") AS
SELECT "__STORED_BEXCH3XZ42"."package", "__STORED_BEXCH3XZ42"."path", "__STORED_BEXCH3XZ42"."start", "__STORED_BEXCH3XZ42"."table", "__STORED_BEXCH3XZ42"."token_digest"
FROM "qti_queries"."__stored_bexch3xz42" AS "__STORED_BEXCH3XZ42";

CREATE VIEW "__qti_queries"."choice_interaction" ("interaction", "interaction_path", "package", "path", "start") AS
SELECT "__STORED_VKNO7SUGUT"."interaction", "__STORED_VKNO7SUGUT"."interaction_path", "__STORED_VKNO7SUGUT"."package", "__STORED_VKNO7SUGUT"."path", "__STORED_VKNO7SUGUT"."start"
FROM "qti_queries"."__stored_vkno7sugut" AS "__STORED_VKNO7SUGUT";

CREATE VIEW "__qti_queries"."choice_node" ("identifier", "kind", "kind_name", "nearest", "package", "path", "start") AS
SELECT "__STORED_DPZAEY6BMG"."identifier", "__STORED_DPZAEY6BMG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DPZAEY6BMG"."kind" + 1]::"pg_catalog"."text", "__STORED_DPZAEY6BMG"."nearest", "__STORED_DPZAEY6BMG"."package", "__STORED_DPZAEY6BMG"."path", "__STORED_DPZAEY6BMG"."start"
FROM "qti_queries"."__stored_dpzaey6bmg" AS "__STORED_DPZAEY6BMG";

CREATE VIEW "__qti_queries"."choice_or_hottext" ("identifier", "package", "path", "start") AS
SELECT "__STORED_NAFORH2FIR"."identifier", "__STORED_NAFORH2FIR"."package", "__STORED_NAFORH2FIR"."path", "__STORED_NAFORH2FIR"."start"
FROM "qti_queries"."__stored_naforh2fir" AS "__STORED_NAFORH2FIR";

CREATE VIEW "__qti_queries"."choice_space_name" ("identifier", "package", "path", "start") AS
SELECT "__STORED_3P5EFNWF4B"."identifier", "__STORED_3P5EFNWF4B"."package", "__STORED_3P5EFNWF4B"."path", "__STORED_3P5EFNWF4B"."start"
FROM "qti_queries"."__stored_3p5efnwf4b" AS "__STORED_3P5EFNWF4B";

CREATE VIEW "__qti_queries"."cn_count" ("package", "path", "start", "type", "type_name", "parts") AS
SELECT "__STORED_FJ56VM4FK6"."package", "__STORED_FJ56VM4FK6"."path", "__STORED_FJ56VM4FK6"."start", "__STORED_FJ56VM4FK6"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_FJ56VM4FK6"."type" + 1]::"pg_catalog"."text", "__STORED_FJ56VM4FK6"."parts"
FROM "qti_queries"."__stored_fj56vm4fk6" AS "__STORED_FJ56VM4FK6";

CREATE VIEW "__qti_queries"."context_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_JGQNHG4UWR"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JGQNHG4UWR"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_JGQNHG4UWR"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JGQNHG4UWR"."attribute" + 1]::"pg_catalog"."text", "__STORED_JGQNHG4UWR"."bytes", "__STORED_JGQNHG4UWR"."identifier", "__STORED_JGQNHG4UWR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_JGQNHG4UWR"."kind" + 1]::"pg_catalog"."text", "__STORED_JGQNHG4UWR"."package", "__STORED_JGQNHG4UWR"."path", "__STORED_JGQNHG4UWR"."start"
FROM "qti_queries"."__stored_jgqnhg4uwr" AS "__STORED_JGQNHG4UWR";

CREATE VIEW "__qti_queries"."copied_id" ("anchor_document", "assembly", "id_digest", "package") AS
SELECT "__STORED_3M65TTVV4B"."anchor_document", "__STORED_3M65TTVV4B"."assembly", "__STORED_3M65TTVV4B"."id_digest", "__STORED_3M65TTVV4B"."package"
FROM "qti_queries"."__stored_3m65ttvv4b" AS "__STORED_3M65TTVV4B";

CREATE VIEW "__qti_queries"."count_bound" ("max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_SKHMTB5YQH"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_SKHMTB5YQH"."max_name" + 1]::"pg_catalog"."text", "__STORED_SKHMTB5YQH"."max_written", "__STORED_SKHMTB5YQH"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_SKHMTB5YQH"."min_name" + 1]::"pg_catalog"."text", "__STORED_SKHMTB5YQH"."min_written", "__STORED_SKHMTB5YQH"."package", "__STORED_SKHMTB5YQH"."path", "__STORED_SKHMTB5YQH"."start"
FROM "qti_queries"."__stored_skhmtb5yqh" AS "__STORED_SKHMTB5YQH";

CREATE VIEW "__qti_queries"."count_bound_node" ("kind", "kind_name", "max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_52LM25SASD"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_52LM25SASD"."kind" + 1]::"pg_catalog"."text", "__STORED_52LM25SASD"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_52LM25SASD"."max_name" + 1]::"pg_catalog"."text", "__STORED_52LM25SASD"."max_written", "__STORED_52LM25SASD"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_52LM25SASD"."min_name" + 1]::"pg_catalog"."text", "__STORED_52LM25SASD"."min_written", "__STORED_52LM25SASD"."package", "__STORED_52LM25SASD"."path", "__STORED_52LM25SASD"."start"
FROM "qti_queries"."__stored_52lm25sasd" AS "__STORED_52LM25SASD";

CREATE VIEW "__qti_queries"."declaration_table" ("declaration", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_F5R346YVEZ"."declaration", "__STORED_F5R346YVEZ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_F5R346YVEZ"."kind" + 1]::"pg_catalog"."text", "__STORED_F5R346YVEZ"."package", "__STORED_F5R346YVEZ"."path"
FROM "qti_queries"."__stored_f5r346yvez" AS "__STORED_F5R346YVEZ";

CREATE VIEW "__qti_queries"."declared_placement" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_MSHCL3626P"."assembly", "__STORED_MSHCL3626P"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_MSHCL3626P"."attribute" + 1]::"pg_catalog"."text", "__STORED_MSHCL3626P"."instance", "__STORED_MSHCL3626P"."package", "__STORED_MSHCL3626P"."path", "__STORED_MSHCL3626P"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_MSHCL3626P"."resolution" + 1]::"pg_catalog"."text", "__STORED_MSHCL3626P"."start"
FROM "qti_queries"."__stored_mshcl3626p" AS "__STORED_MSHCL3626P";

CREATE VIEW "__qti_queries"."deliverable_test" ("package", "path", "start", "test") AS
SELECT "__STORED_RGIGEZZ6JK"."package", "__STORED_RGIGEZZ6JK"."path", "__STORED_RGIGEZZ6JK"."start", "__STORED_RGIGEZZ6JK"."test"
FROM "qti_queries"."__stored_rgigezz6jk" AS "__STORED_RGIGEZZ6JK";

CREATE VIEW "__qti_queries"."dependency" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_24JXPAUXLM"."package", "__STORED_24JXPAUXLM"."start", "__STORED_24JXPAUXLM"."value", "__STORED_24JXPAUXLM"."value_digest"
FROM "qti_queries"."__stored_24jxpauxlm" AS "__STORED_24JXPAUXLM";

CREATE VIEW "__qti_queries"."dependency_resolved" ("package", "resource", "start", "target") AS
SELECT "__STORED_6OPKRJ3ZCX"."package", "__STORED_6OPKRJ3ZCX"."resource", "__STORED_6OPKRJ3ZCX"."start", "__STORED_6OPKRJ3ZCX"."target"
FROM "qti_queries"."__stored_6opkrj3zcx" AS "__STORED_6OPKRJ3ZCX";

CREATE VIEW "__qti_queries"."described_assembled_lang" ("assembly", "form", "general", "instance", "package", "path", "value") AS
SELECT "__STORED_DNJ3IDBL54"."assembly", "__STORED_DNJ3IDBL54"."form", "__STORED_DNJ3IDBL54"."general", "__STORED_DNJ3IDBL54"."instance", "__STORED_DNJ3IDBL54"."package", "__STORED_DNJ3IDBL54"."path", "__STORED_DNJ3IDBL54"."value"
FROM "qti_queries"."__stored_dnj3idbl54" AS "__STORED_DNJ3IDBL54";

CREATE VIEW "__qti_queries"."described_lang" ("document", "form", "general", "package", "path", "value") AS
SELECT "__STORED_SJ4KEGNIVK"."document", "__STORED_SJ4KEGNIVK"."form", "__STORED_SJ4KEGNIVK"."general", "__STORED_SJ4KEGNIVK"."package", "__STORED_SJ4KEGNIVK"."path", "__STORED_SJ4KEGNIVK"."value"
FROM "qti_queries"."__stored_sj4kegnivk" AS "__STORED_SJ4KEGNIVK";

CREATE VIEW "__qti_queries"."entry_file_target" ("package", "target") AS
SELECT "__STORED_VGLFRQ6DCU"."package", "__STORED_VGLFRQ6DCU"."target"
FROM "qti_queries"."__stored_vglfrq6dcu" AS "__STORED_VGLFRQ6DCU";

CREATE VIEW "__qti_queries"."expression" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_W2BFFPSZWM"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_W2BFFPSZWM"."language" + 1]::"pg_catalog"."text", "__STORED_W2BFFPSZWM"."package", "__STORED_W2BFFPSZWM"."path", "__STORED_W2BFFPSZWM"."start"
FROM "qti_queries"."__stored_w2bffpszwm" AS "__STORED_W2BFFPSZWM";

CREATE VIEW "__qti_queries"."expression_attribute" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_HBWENEHK24"."assembly", "__STORED_HBWENEHK24"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_HBWENEHK24"."base_type" + 1]::"pg_catalog"."text", "__STORED_HBWENEHK24"."instance", "__STORED_HBWENEHK24"."package", "__STORED_HBWENEHK24"."path", "__STORED_HBWENEHK24"."start"
FROM "qti_queries"."__stored_hbwenehk24" AS "__STORED_HBWENEHK24";

CREATE VIEW "__qti_queries"."expression_node" ("kind", "kind_name", "language", "language_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_K55N3TJT6C"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_K55N3TJT6C"."kind" + 1]::"pg_catalog"."text", "__STORED_K55N3TJT6C"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_K55N3TJT6C"."language" + 1]::"pg_catalog"."text", "__STORED_K55N3TJT6C"."package", "__STORED_K55N3TJT6C"."parent", "__STORED_K55N3TJT6C"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_K55N3TJT6C"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_K55N3TJT6C"."path", "__STORED_K55N3TJT6C"."start"
FROM "qti_queries"."__stored_k55n3tjt6c" AS "__STORED_K55N3TJT6C";

CREATE VIEW "__qti_queries"."expression_operand" ("operator", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_XAP525LYWP"."operator", "__STORED_XAP525LYWP"."operator_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_XAP525LYWP"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_XAP525LYWP"."package", "__STORED_XAP525LYWP"."path", "__STORED_XAP525LYWP"."rank", "__STORED_XAP525LYWP"."start"
FROM "qti_queries"."__stored_xap525lywp" AS "__STORED_XAP525LYWP";

CREATE VIEW "__qti_queries"."feedback_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_J65SZFKGNC"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J65SZFKGNC"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_J65SZFKGNC"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_J65SZFKGNC"."attribute" + 1]::"pg_catalog"."text", "__STORED_J65SZFKGNC"."bytes", "__STORED_J65SZFKGNC"."identifier", "__STORED_J65SZFKGNC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_J65SZFKGNC"."kind" + 1]::"pg_catalog"."text", "__STORED_J65SZFKGNC"."package", "__STORED_J65SZFKGNC"."path", "__STORED_J65SZFKGNC"."start"
FROM "qti_queries"."__stored_j65szfkgnc" AS "__STORED_J65SZFKGNC";

CREATE VIEW "__qti_queries"."feedback_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_MWHBRPAA33"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_MWHBRPAA33"."attribute" + 1]::"pg_catalog"."text", "__STORED_MWHBRPAA33"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_MWHBRPAA33"."base_type" + 1]::"pg_catalog"."text", "__STORED_MWHBRPAA33"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MWHBRPAA33"."kind" + 1]::"pg_catalog"."text", "__STORED_MWHBRPAA33"."package", "__STORED_MWHBRPAA33"."path", "__STORED_MWHBRPAA33"."start"
FROM "qti_queries"."__stored_mwhbrpaa33" AS "__STORED_MWHBRPAA33";

CREATE VIEW "__qti_queries"."feedback_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_AD6Z772G6G"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_AD6Z772G6G"."attribute" + 1]::"pg_catalog"."text", "__STORED_AD6Z772G6G"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_AD6Z772G6G"."cardinality" + 1]::"pg_catalog"."text", "__STORED_AD6Z772G6G"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_AD6Z772G6G"."kind" + 1]::"pg_catalog"."text", "__STORED_AD6Z772G6G"."package", "__STORED_AD6Z772G6G"."path", "__STORED_AD6Z772G6G"."start"
FROM "qti_queries"."__stored_ad6z772g6g" AS "__STORED_AD6Z772G6G";

CREATE VIEW "__qti_queries"."field_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_THFF7DW2WF"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_THFF7DW2WF"."base_type" + 1]::"pg_catalog"."text", "__STORED_THFF7DW2WF"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_THFF7DW2WF"."cardinality" + 1]::"pg_catalog"."text", "__STORED_THFF7DW2WF"."package", "__STORED_THFF7DW2WF"."path", "__STORED_THFF7DW2WF"."start", "__STORED_THFF7DW2WF"."text"
FROM "qti_queries"."__stored_thff7dw2wf" AS "__STORED_THFF7DW2WF";

CREATE VIEW "__qti_queries"."filtered_section" ("assembly", "instance", "package", "path", "section", "section_path", "start") AS
SELECT "__STORED_3Z2M4JHH6Q"."assembly", "__STORED_3Z2M4JHH6Q"."instance", "__STORED_3Z2M4JHH6Q"."package", "__STORED_3Z2M4JHH6Q"."path", "__STORED_3Z2M4JHH6Q"."section", "__STORED_3Z2M4JHH6Q"."section_path", "__STORED_3Z2M4JHH6Q"."start"
FROM "qti_queries"."__stored_3z2m4jhh6q" AS "__STORED_3Z2M4JHH6Q";

CREATE VIEW "__qti_queries"."first_leaf" ("first", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_75BL2SY4DJ"."first", "__STORED_75BL2SY4DJ"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_75BL2SY4DJ"."kind" + 1]::"pg_catalog"."text", "__STORED_75BL2SY4DJ"."package", "__STORED_75BL2SY4DJ"."path", "__STORED_75BL2SY4DJ"."start"
FROM "qti_queries"."__stored_75bl2sy4dj" AS "__STORED_75BL2SY4DJ";

CREATE VIEW "__qti_queries"."forbidden_resource_type" ("package", "path", "type") AS
SELECT "__STORED_AHRZAGNE7J"."package", "__STORED_AHRZAGNE7J"."path", "__STORED_AHRZAGNE7J"."type"
FROM "qti_queries"."__stored_ahrzagne7j" AS "__STORED_AHRZAGNE7J";

CREATE VIEW "__qti_queries"."forward_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_X4L3XW55HE"."assembly", "__STORED_X4L3XW55HE"."instance", "__STORED_X4L3XW55HE"."package", "__STORED_X4L3XW55HE"."start"
FROM "qti_queries"."__stored_x4l3xw55he" AS "__STORED_X4L3XW55HE";

CREATE VIEW "__qti_queries"."free_mapping_target" ("package", "path", "start") AS
SELECT "__STORED_6KJBRQ7HAR"."package", "__STORED_6KJBRQ7HAR"."path", "__STORED_6KJBRQ7HAR"."start"
FROM "qti_queries"."__stored_6kjbrq7har" AS "__STORED_6KJBRQ7HAR";

CREATE VIEW "__qti_queries"."head_document" ("package", "path") AS
SELECT "__STORED_LLZVLWGRZR"."package", "__STORED_LLZVLWGRZR"."path"
FROM "qti_queries"."__stored_llzvlwgrzr" AS "__STORED_LLZVLWGRZR";

CREATE VIEW "__qti_queries"."head_qualifier_pair" ("head", "head_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_UZJ3U3KLDN"."head", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_UZJ3U3KLDN"."head" + 1]::"pg_catalog"."text", "__STORED_UZJ3U3KLDN"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_UZJ3U3KLDN"."kind" + 1]::"pg_catalog"."text", "__STORED_UZJ3U3KLDN"."package", "__STORED_UZJ3U3KLDN"."path", "__STORED_UZJ3U3KLDN"."start"
FROM "qti_queries"."__stored_uzj3u3kldn" AS "__STORED_UZJ3U3KLDN";

CREATE VIEW "__qti_queries"."held_type" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "held_base", "held_base_name", "held_cardinality", "held_cardinality_name", "identifier", "instance", "kind", "kind_name", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_4RKADEKH4J"."assembly", "__STORED_4RKADEKH4J"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_4RKADEKH4J"."base_type" + 1]::"pg_catalog"."text", "__STORED_4RKADEKH4J"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_4RKADEKH4J"."cardinality" + 1]::"pg_catalog"."text", "__STORED_4RKADEKH4J"."held_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_4RKADEKH4J"."held_base" + 1]::"pg_catalog"."text", "__STORED_4RKADEKH4J"."held_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_4RKADEKH4J"."held_cardinality" + 1]::"pg_catalog"."text", "__STORED_4RKADEKH4J"."identifier", "__STORED_4RKADEKH4J"."instance", "__STORED_4RKADEKH4J"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4RKADEKH4J"."kind" + 1]::"pg_catalog"."text", "__STORED_4RKADEKH4J"."package", "__STORED_4RKADEKH4J"."path", "__STORED_4RKADEKH4J"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_4RKADEKH4J"."resolution" + 1]::"pg_catalog"."text", "__STORED_4RKADEKH4J"."start"
FROM "qti_queries"."__stored_4rkadekh4j" AS "__STORED_4RKADEKH4J";

CREATE VIEW "__qti_queries"."hotspot_node" ("area", "elements", "kind", "kind_name", "package", "parent_element_children", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_TR5NRRZOM2"."area", "__STORED_TR5NRRZOM2"."elements", "__STORED_TR5NRRZOM2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TR5NRRZOM2"."kind" + 1]::"pg_catalog"."text", "__STORED_TR5NRRZOM2"."package", "__STORED_TR5NRRZOM2"."parent_element_children", "__STORED_TR5NRRZOM2"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_TR5NRRZOM2"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_TR5NRRZOM2"."path", "__STORED_TR5NRRZOM2"."start"
FROM "qti_queries"."__stored_tr5nrrzom2" AS "__STORED_TR5NRRZOM2";

CREATE VIEW "__qti_queries"."hottext_node" ("nearest", "nearest_kind", "nearest_kind_name", "nearest_path", "package", "path", "start") AS
SELECT "__STORED_42QFR3QRTC"."nearest", "__STORED_42QFR3QRTC"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_42QFR3QRTC"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_42QFR3QRTC"."nearest_path", "__STORED_42QFR3QRTC"."package", "__STORED_42QFR3QRTC"."path", "__STORED_42QFR3QRTC"."start"
FROM "qti_queries"."__stored_42qfr3qrtc" AS "__STORED_42QFR3QRTC";

CREATE VIEW "__qti_queries"."id_binding" ("id_digest", "owner", "package", "path") AS
SELECT "__STORED_3HV4YAW5HN"."id_digest", "__STORED_3HV4YAW5HN"."owner", "__STORED_3HV4YAW5HN"."package", "__STORED_3HV4YAW5HN"."path"
FROM "qti_queries"."__stored_3hv4yaw5hn" AS "__STORED_3HV4YAW5HN";

CREATE VIEW "__qti_queries"."idref_target" ("assembled", "id_digest", "package", "path") AS
SELECT "__STORED_FBZHK6KTIQ"."assembled", "__STORED_FBZHK6KTIQ"."id_digest", "__STORED_FBZHK6KTIQ"."package", "__STORED_FBZHK6KTIQ"."path"
FROM "qti_queries"."__stored_fbzhk6ktiq" AS "__STORED_FBZHK6KTIQ";

CREATE VIEW "__qti_queries"."instance_document" ("document", "package") AS
SELECT "__STORED_74TLYD4PQX"."document", "__STORED_74TLYD4PQX"."package"
FROM "qti_queries"."__stored_74tlyd4pqx" AS "__STORED_74TLYD4PQX";

CREATE VIEW "__qti_queries"."integer_aggregate" ("assembly", "instance", "operator", "operator_base", "operator_base_name", "package", "path") AS
SELECT "__STORED_PUUHVBZTS6"."assembly", "__STORED_PUUHVBZTS6"."instance", "__STORED_PUUHVBZTS6"."operator", "__STORED_PUUHVBZTS6"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_PUUHVBZTS6"."operator_base" + 1]::"pg_catalog"."text", "__STORED_PUUHVBZTS6"."package", "__STORED_PUUHVBZTS6"."path"
FROM "qti_queries"."__stored_puuhvbzts6" AS "__STORED_PUUHVBZTS6";

CREATE VIEW "__qti_queries"."interaction_node" ("kind", "kind_name", "module_forms", "package", "path", "start") AS
SELECT "__STORED_DSOVLQE3MR"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_DSOVLQE3MR"."kind" + 1]::"pg_catalog"."text", "__STORED_DSOVLQE3MR"."module_forms", "__STORED_DSOVLQE3MR"."package", "__STORED_DSOVLQE3MR"."path", "__STORED_DSOVLQE3MR"."start"
FROM "qti_queries"."__stored_dsovlqe3mr" AS "__STORED_DSOVLQE3MR";

CREATE VIEW "__qti_queries"."interpolated_lookup" ("assembly", "declaration", "instance", "package", "path", "start") AS
SELECT "__STORED_KJ2LT5YPK4"."assembly", "__STORED_KJ2LT5YPK4"."declaration", "__STORED_KJ2LT5YPK4"."instance", "__STORED_KJ2LT5YPK4"."package", "__STORED_KJ2LT5YPK4"."path", "__STORED_KJ2LT5YPK4"."start"
FROM "qti_queries"."__stored_kj2lt5ypk4" AS "__STORED_KJ2LT5YPK4";

CREATE VIEW "__qti_queries"."item_mapping" ("item", "package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_2XDXTZRQR6"."item", "__STORED_2XDXTZRQR6"."package", "__STORED_2XDXTZRQR6"."path", "__STORED_2XDXTZRQR6"."ref", "__STORED_2XDXTZRQR6"."source", "__STORED_2XDXTZRQR6"."start", "__STORED_2XDXTZRQR6"."target"
FROM "qti_queries"."__stored_2xdxtzrqr6" AS "__STORED_2XDXTZRQR6";

CREATE VIEW "__qti_queries"."item_mode" ("adaptive", "package", "path") AS
SELECT "__STORED_JY6VUAHSTR"."adaptive", "__STORED_JY6VUAHSTR"."package", "__STORED_JY6VUAHSTR"."path"
FROM "qti_queries"."__stored_jy6vuahstr" AS "__STORED_JY6VUAHSTR";

CREATE VIEW "__qti_queries"."item_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start", "variable") AS
SELECT "__STORED_KSIFGJR3PR"."assembly", "__STORED_KSIFGJR3PR"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_KSIFGJR3PR"."attribute" + 1]::"pg_catalog"."text", "__STORED_KSIFGJR3PR"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_KSIFGJR3PR"."base_type" + 1]::"pg_catalog"."text", "__STORED_KSIFGJR3PR"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_KSIFGJR3PR"."cardinality" + 1]::"pg_catalog"."text", "__STORED_KSIFGJR3PR"."instance", "__STORED_KSIFGJR3PR"."package", "__STORED_KSIFGJR3PR"."path", "__STORED_KSIFGJR3PR"."start", "__STORED_KSIFGJR3PR"."variable"
FROM "qti_queries"."__stored_ksifgjr3pr" AS "__STORED_KSIFGJR3PR";

CREATE VIEW "__qti_queries"."item_ref_category" ("category", "package", "path", "start") AS
SELECT "__STORED_AQRBVDYWKC"."category", "__STORED_AQRBVDYWKC"."package", "__STORED_AQRBVDYWKC"."path", "__STORED_AQRBVDYWKC"."start"
FROM "qti_queries"."__stored_aqrbvdywkc" AS "__STORED_AQRBVDYWKC";

CREATE VIEW "__qti_queries"."item_ref_section" ("identifier", "package", "path", "section", "start") AS
SELECT "__STORED_3ZMLKUWN2Z"."identifier", "__STORED_3ZMLKUWN2Z"."package", "__STORED_3ZMLKUWN2Z"."path", "__STORED_3ZMLKUWN2Z"."section", "__STORED_3ZMLKUWN2Z"."start"
FROM "qti_queries"."__stored_3zmlkuwn2z" AS "__STORED_3ZMLKUWN2Z";

CREATE VIEW "__qti_queries"."item_ref_table" ("package", "path", "start", "table", "table_name", "variable") AS
SELECT "__STORED_BSHVVRGRVV"."package", "__STORED_BSHVVRGRVV"."path", "__STORED_BSHVVRGRVV"."start", "__STORED_BSHVVRGRVV"."table", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BSHVVRGRVV"."table" + 1]::"pg_catalog"."text", "__STORED_BSHVVRGRVV"."variable"
FROM "qti_queries"."__stored_bshvvrgrvv" AS "__STORED_BSHVVRGRVV";

CREATE VIEW "__qti_queries"."item_ref_target" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_MS5XPU7BB2"."package", "__STORED_MS5XPU7BB2"."path", "__STORED_MS5XPU7BB2"."start", "__STORED_MS5XPU7BB2"."target", "__STORED_MS5XPU7BB2"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_MS5XPU7BB2"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_ms5xpu7bb2" AS "__STORED_MS5XPU7BB2";

CREATE VIEW "__qti_queries"."item_scoped_reading" ("assembly", "package", "path", "start") AS
SELECT "__STORED_KNUWCNTUCT"."assembly", "__STORED_KNUWCNTUCT"."package", "__STORED_KNUWCNTUCT"."path", "__STORED_KNUWCNTUCT"."start"
FROM "qti_queries"."__stored_knuwcntuct" AS "__STORED_KNUWCNTUCT";

CREATE VIEW "__qti_queries"."item_template_default" ("item", "package", "path", "ref", "start", "template") AS
SELECT "__STORED_M3KY2QE7HS"."item", "__STORED_M3KY2QE7HS"."package", "__STORED_M3KY2QE7HS"."path", "__STORED_M3KY2QE7HS"."ref", "__STORED_M3KY2QE7HS"."start", "__STORED_M3KY2QE7HS"."template"
FROM "qti_queries"."__stored_m3ky2qe7hs" AS "__STORED_M3KY2QE7HS";

CREATE VIEW "__qti_queries"."judged_placed_idref" ("assembly", "id_digest", "package") AS
SELECT "__STORED_Q5AICMREV6"."assembly", "__STORED_Q5AICMREV6"."id_digest", "__STORED_Q5AICMREV6"."package"
FROM "qti_queries"."__stored_q5aicmrev6" AS "__STORED_Q5AICMREV6";

CREATE VIEW "__qti_queries"."known_operand_base" ("assembly", "base_type", "base_type_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_M6FR3IHD7N"."assembly", "__STORED_M6FR3IHD7N"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_M6FR3IHD7N"."base_type" + 1]::"pg_catalog"."text", "__STORED_M6FR3IHD7N"."instance", "__STORED_M6FR3IHD7N"."operator", "__STORED_M6FR3IHD7N"."package", "__STORED_M6FR3IHD7N"."path"
FROM "qti_queries"."__stored_m6fr3ihd7n" AS "__STORED_M6FR3IHD7N";

CREATE VIEW "__qti_queries"."known_operand_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_4F5PXNEHM3"."assembly", "__STORED_4F5PXNEHM3"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_4F5PXNEHM3"."cardinality" + 1]::"pg_catalog"."text", "__STORED_4F5PXNEHM3"."instance", "__STORED_4F5PXNEHM3"."operator", "__STORED_4F5PXNEHM3"."package", "__STORED_4F5PXNEHM3"."path"
FROM "qti_queries"."__stored_4f5pxnehm3" AS "__STORED_4F5PXNEHM3";

CREATE VIEW "__qti_queries"."label_use" ("package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_5NDCOIVIMJ"."package", "__STORED_5NDCOIVIMJ"."path", "__STORED_5NDCOIVIMJ"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_5NDCOIVIMJ"."root_kind" + 1]::"pg_catalog"."text", "__STORED_5NDCOIVIMJ"."start"
FROM "qti_queries"."__stored_5ndcoivimj" AS "__STORED_5NDCOIVIMJ";

CREATE VIEW "__qti_queries"."late_submission" ("package", "path", "scope") AS
SELECT "__STORED_F3R4QJIRFP"."package", "__STORED_F3R4QJIRFP"."path", "__STORED_F3R4QJIRFP"."scope"
FROM "qti_queries"."__stored_f3r4qjirfp" AS "__STORED_F3R4QJIRFP";

CREATE VIEW "__qti_queries"."least_choice_bound" ("choices", "kind", "kind_name", "least_value", "min_written", "package", "path", "start") AS
SELECT "__STORED_XAGV75UMFE"."choices", "__STORED_XAGV75UMFE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_XAGV75UMFE"."kind" + 1]::"pg_catalog"."text", "__STORED_XAGV75UMFE"."least_value", "__STORED_XAGV75UMFE"."min_written", "__STORED_XAGV75UMFE"."package", "__STORED_XAGV75UMFE"."path", "__STORED_XAGV75UMFE"."start"
FROM "qti_queries"."__stored_xagv75umfe" AS "__STORED_XAGV75UMFE";

CREATE VIEW "__qti_queries"."least_one_apply" ("apply", "package", "path") AS
SELECT "__STORED_WUKTCBBJT3"."apply", "__STORED_WUKTCBBJT3"."package", "__STORED_WUKTCBBJT3"."path"
FROM "qti_queries"."__stored_wuktcbbjt3" AS "__STORED_WUKTCBBJT3";

CREATE VIEW "__qti_queries"."least_two_apply" ("apply", "package", "path") AS
SELECT "__STORED_MMIJUEGFMW"."apply", "__STORED_MMIJUEGFMW"."package", "__STORED_MMIJUEGFMW"."path"
FROM "qti_queries"."__stored_mmijuegfmw" AS "__STORED_MMIJUEGFMW";

CREATE VIEW "__qti_queries"."link_reading" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_5ZB7WMAX3W"."assembly", "__STORED_5ZB7WMAX3W"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5ZB7WMAX3W"."attribute" + 1]::"pg_catalog"."text", "__STORED_5ZB7WMAX3W"."package", "__STORED_5ZB7WMAX3W"."path", "__STORED_5ZB7WMAX3W"."scope", "__STORED_5ZB7WMAX3W"."scope_instance", "__STORED_5ZB7WMAX3W"."scope_path", "__STORED_5ZB7WMAX3W"."start", "__STORED_5ZB7WMAX3W"."variable"
FROM "qti_queries"."__stored_5zb7wmax3w" AS "__STORED_5ZB7WMAX3W";

CREATE VIEW "__qti_queries"."listed_identifier" ("package", "path", "record") AS
SELECT "__STORED_PI352LFWGX"."package", "__STORED_PI352LFWGX"."path", "__STORED_PI352LFWGX"."record"
FROM "qti_queries"."__stored_pi352lfwgx" AS "__STORED_PI352LFWGX";

CREATE VIEW "__qti_queries"."listed_lang" ("general", "lang", "package", "path") AS
SELECT "__STORED_MVVZRCZYJV"."general", "__STORED_MVVZRCZYJV"."lang", "__STORED_MVVZRCZYJV"."package", "__STORED_MVVZRCZYJV"."path"
FROM "qti_queries"."__stored_mvvzrczyjv" AS "__STORED_MVVZRCZYJV";

CREATE VIEW "__qti_queries"."listed_title" ("package", "path", "record") AS
SELECT "__STORED_OGCKUZTNJO"."package", "__STORED_OGCKUZTNJO"."path", "__STORED_OGCKUZTNJO"."record"
FROM "qti_queries"."__stored_ogckuztnjo" AS "__STORED_OGCKUZTNJO";

CREATE VIEW "__qti_queries"."lookup_table_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_WFPXJMZUQM"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_WFPXJMZUQM"."cardinality" + 1]::"pg_catalog"."text", "__STORED_WFPXJMZUQM"."package", "__STORED_WFPXJMZUQM"."path", "__STORED_WFPXJMZUQM"."start"
FROM "qti_queries"."__stored_wfpxjmzuqm" AS "__STORED_WFPXJMZUQM";

CREATE VIEW "__qti_queries"."lookup_value_type" ("base_type", "base_type_name", "package", "path", "start", "value") AS
SELECT "__STORED_SJHQ4A5R2P"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_SJHQ4A5R2P"."base_type" + 1]::"pg_catalog"."text", "__STORED_SJHQ4A5R2P"."package", "__STORED_SJHQ4A5R2P"."path", "__STORED_SJHQ4A5R2P"."start", "__STORED_SJHQ4A5R2P"."value"
FROM "qti_queries"."__stored_sjhq4a5r2p" AS "__STORED_SJHQ4A5R2P";

CREATE VIEW "__qti_queries"."map_key_type" ("base_type", "base_type_name", "key", "package", "path", "start") AS
SELECT "__STORED_X4IYPYTDVK"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_X4IYPYTDVK"."base_type" + 1]::"pg_catalog"."text", "__STORED_X4IYPYTDVK"."key", "__STORED_X4IYPYTDVK"."package", "__STORED_X4IYPYTDVK"."path", "__STORED_X4IYPYTDVK"."start"
FROM "qti_queries"."__stored_x4iypytdvk" AS "__STORED_X4IYPYTDVK";

CREATE VIEW "__qti_queries"."mapped_response_declaration" ("package", "path") AS
SELECT "__STORED_SUSWRGO34Q"."package", "__STORED_SUSWRGO34Q"."path"
FROM "qti_queries"."__stored_suswrgo34q" AS "__STORED_SUSWRGO34Q";

CREATE VIEW "__qti_queries"."mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_LTLJCEXLLB"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_LTLJCEXLLB"."base_type" + 1]::"pg_catalog"."text", "__STORED_LTLJCEXLLB"."package", "__STORED_LTLJCEXLLB"."path", "__STORED_LTLJCEXLLB"."start"
FROM "qti_queries"."__stored_ltljcexllb" AS "__STORED_LTLJCEXLLB";

CREATE VIEW "__qti_queries"."mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_5ULWWZKTJ3"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_5ULWWZKTJ3"."cardinality" + 1]::"pg_catalog"."text", "__STORED_5ULWWZKTJ3"."package", "__STORED_5ULWWZKTJ3"."path", "__STORED_5ULWWZKTJ3"."start"
FROM "qti_queries"."__stored_5ulwwzktj3" AS "__STORED_5ULWWZKTJ3";

CREATE VIEW "__qti_queries"."mastery_ceiling" ("mastery_value", "normal_maximum", "package", "path", "start") AS
SELECT "__STORED_LDFG2DEYMM"."mastery_value", "__STORED_LDFG2DEYMM"."normal_maximum", "__STORED_LDFG2DEYMM"."package", "__STORED_LDFG2DEYMM"."path", "__STORED_LDFG2DEYMM"."start"
FROM "qti_queries"."__stored_ldfg2deymm" AS "__STORED_LDFG2DEYMM";

CREATE VIEW "__qti_queries"."mastery_floor" ("mastery_value", "normal_minimum", "package", "path", "start") AS
SELECT "__STORED_56FAXCG4QJ"."mastery_value", "__STORED_56FAXCG4QJ"."normal_minimum", "__STORED_56FAXCG4QJ"."package", "__STORED_56FAXCG4QJ"."path", "__STORED_56FAXCG4QJ"."start"
FROM "qti_queries"."__stored_56faxcg4qj" AS "__STORED_56FAXCG4QJ";

CREATE VIEW "__qti_queries"."matched_identifier" ("package", "path", "record") AS
SELECT "__STORED_ZS2QPV5KXT"."package", "__STORED_ZS2QPV5KXT"."path", "__STORED_ZS2QPV5KXT"."record"
FROM "qti_queries"."__stored_zs2qpv5kxt" AS "__STORED_ZS2QPV5KXT";

CREATE VIEW "__qti_queries"."matched_title" ("package", "path", "record") AS
SELECT "__STORED_Y3UZ7EWCPY"."package", "__STORED_Y3UZ7EWCPY"."path", "__STORED_Y3UZ7EWCPY"."record"
FROM "qti_queries"."__stored_y3uz7ewcpy" AS "__STORED_Y3UZ7EWCPY";

CREATE VIEW "__qti_queries"."math_operand" ("name", "operator", "package", "path", "rank") AS
SELECT "__STORED_I4GHQ3QSO4"."name", "__STORED_I4GHQ3QSO4"."operator", "__STORED_I4GHQ3QSO4"."package", "__STORED_I4GHQ3QSO4"."path", "__STORED_I4GHQ3QSO4"."rank"
FROM "qti_queries"."__stored_i4ghq3qso4" AS "__STORED_I4GHQ3QSO4";

CREATE VIEW "__qti_queries"."max_attempts" ("attempts", "package", "path", "scope") AS
SELECT "__STORED_6CB3Q323VO"."attempts", "__STORED_6CB3Q323VO"."package", "__STORED_6CB3Q323VO"."path", "__STORED_6CB3Q323VO"."scope"
FROM "qti_queries"."__stored_6cb3q323vo" AS "__STORED_6CB3Q323VO";

CREATE VIEW "__qti_queries"."max_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_AG5PDL57CS"."package", "__STORED_AG5PDL57CS"."path", "__STORED_AG5PDL57CS"."scope", "__STORED_AG5PDL57CS"."seconds"
FROM "qti_queries"."__stored_ag5pdl57cs" AS "__STORED_AG5PDL57CS";

CREATE VIEW "__qti_queries"."min_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_EMRQCJVSUF"."package", "__STORED_EMRQCJVSUF"."path", "__STORED_EMRQCJVSUF"."scope", "__STORED_EMRQCJVSUF"."seconds"
FROM "qti_queries"."__stored_emrqcjvsuf" AS "__STORED_EMRQCJVSUF";

CREATE VIEW "__qti_queries"."most_choice_bound" ("choices", "kind", "kind_name", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_S6NZDWDYJK"."choices", "__STORED_S6NZDWDYJK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_S6NZDWDYJK"."kind" + 1]::"pg_catalog"."text", "__STORED_S6NZDWDYJK"."min_written", "__STORED_S6NZDWDYJK"."most_value", "__STORED_S6NZDWDYJK"."package", "__STORED_S6NZDWDYJK"."path", "__STORED_S6NZDWDYJK"."start"
FROM "qti_queries"."__stored_s6nzdwdyjk" AS "__STORED_S6NZDWDYJK";

CREATE VIEW "__qti_queries"."most_one_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_TFDEUOZBD5"."apply", "__STORED_TFDEUOZBD5"."package", "__STORED_TFDEUOZBD5"."path", "__STORED_TFDEUOZBD5"."start"
FROM "qti_queries"."__stored_tfdeuozbd5" AS "__STORED_TFDEUOZBD5";

CREATE VIEW "__qti_queries"."most_two_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_D4H5Z6BHO2"."apply", "__STORED_D4H5Z6BHO2"."first", "__STORED_D4H5Z6BHO2"."package", "__STORED_D4H5Z6BHO2"."path", "__STORED_D4H5Z6BHO2"."second"
FROM "qti_queries"."__stored_d4h5z6bho2" AS "__STORED_D4H5Z6BHO2";

CREATE VIEW "__qti_queries"."named" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_M2DRGRCLSK"."bytes", "__STORED_M2DRGRCLSK"."identifier", "__STORED_M2DRGRCLSK"."package", "__STORED_M2DRGRCLSK"."path", "__STORED_M2DRGRCLSK"."start"
FROM "qti_queries"."__stored_m2drgrclsk" AS "__STORED_M2DRGRCLSK";

CREATE VIEW "__qti_queries"."named_item_ref" ("identifier", "identifier_digest", "item", "package", "path", "start") AS
SELECT "__STORED_7JD3CDEJ55"."identifier", "__STORED_7JD3CDEJ55"."identifier_digest", "__STORED_7JD3CDEJ55"."item", "__STORED_7JD3CDEJ55"."package", "__STORED_7JD3CDEJ55"."path", "__STORED_7JD3CDEJ55"."start"
FROM "qti_queries"."__stored_7jd3cdej55" AS "__STORED_7JD3CDEJ55";

CREATE VIEW "__qti_queries"."non_container_strings" ("least_value", "package", "path", "start") AS
SELECT "__STORED_ER6A62ZUAS"."least_value", "__STORED_ER6A62ZUAS"."package", "__STORED_ER6A62ZUAS"."path", "__STORED_ER6A62ZUAS"."start"
FROM "qti_queries"."__stored_er6a62zuas" AS "__STORED_ER6A62ZUAS";

CREATE VIEW "__qti_queries"."object_identifier" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_H65UVVZ4PG"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_H65UVVZ4PG"."kind" + 1]::"pg_catalog"."text", "__STORED_H65UVVZ4PG"."package", "__STORED_H65UVVZ4PG"."path", "__STORED_H65UVVZ4PG"."start", "__STORED_H65UVVZ4PG"."value", "__STORED_H65UVVZ4PG"."value_digest"
FROM "qti_queries"."__stored_h65uvvz4pg" AS "__STORED_H65UVVZ4PG";

CREATE VIEW "__qti_queries"."one_tail_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_TD4DVIL2CL"."assembly", "__STORED_TD4DVIL2CL"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_TD4DVIL2CL"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TD4DVIL2CL"."instance", "__STORED_TD4DVIL2CL"."operator", "__STORED_TD4DVIL2CL"."package", "__STORED_TD4DVIL2CL"."path"
FROM "qti_queries"."__stored_td4dvil2cl" AS "__STORED_TD4DVIL2CL";

CREATE VIEW "__qti_queries"."open_name_node" ("expanded", "kind", "kind_name", "namespace", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_YBCVPCYOGW"."expanded", "__STORED_YBCVPCYOGW"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YBCVPCYOGW"."kind" + 1]::"pg_catalog"."text", "__STORED_YBCVPCYOGW"."namespace", "__STORED_YBCVPCYOGW"."package", "__STORED_YBCVPCYOGW"."parent", "__STORED_YBCVPCYOGW"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YBCVPCYOGW"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_YBCVPCYOGW"."path", "__STORED_YBCVPCYOGW"."start"
FROM "qti_queries"."__stored_ybcvpcyogw" AS "__STORED_YBCVPCYOGW";

CREATE VIEW "__qti_queries"."open_name_under_foreign" ("kind", "kind_name", "namespace", "package", "parent_namespace", "path", "start") AS
SELECT "__STORED_Q7Q5JLIHCD"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_Q7Q5JLIHCD"."kind" + 1]::"pg_catalog"."text", "__STORED_Q7Q5JLIHCD"."namespace", "__STORED_Q7Q5JLIHCD"."package", "__STORED_Q7Q5JLIHCD"."parent_namespace", "__STORED_Q7Q5JLIHCD"."path", "__STORED_Q7Q5JLIHCD"."start"
FROM "qti_queries"."__stored_q7q5jlihcd" AS "__STORED_Q7Q5JLIHCD";

CREATE VIEW "__qti_queries"."open_type_node" ("governor", "governor_name", "kind", "kind_name", "package", "parent_kind", "parent_kind_name", "path", "start", "type", "type_name") AS
SELECT "__STORED_MKM5ISHVT7"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_MKM5ISHVT7"."governor" + 1]::"pg_catalog"."text", "__STORED_MKM5ISHVT7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MKM5ISHVT7"."kind" + 1]::"pg_catalog"."text", "__STORED_MKM5ISHVT7"."package", "__STORED_MKM5ISHVT7"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MKM5ISHVT7"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_MKM5ISHVT7"."path", "__STORED_MKM5ISHVT7"."start", "__STORED_MKM5ISHVT7"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_MKM5ISHVT7"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_mkm5ishvt7" AS "__STORED_MKM5ISHVT7";

CREATE VIEW "__qti_queries"."open_type_under_foreign" ("package", "parent_namespace", "path", "start", "type", "type_name") AS
SELECT "__STORED_4YVPTDTWED"."package", "__STORED_4YVPTDTWED"."parent_namespace", "__STORED_4YVPTDTWED"."path", "__STORED_4YVPTDTWED"."start", "__STORED_4YVPTDTWED"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_4YVPTDTWED"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_4yvptdtwed" AS "__STORED_4YVPTDTWED";

CREATE VIEW "__qti_queries"."operand_of" ("assembly", "base_type", "base_type_name", "base_type_bit", "cardinality", "cardinality_name", "cardinality_bit", "instance", "operator", "operator_base", "operator_base_name", "operator_cardinality", "operator_cardinality_name", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_4TPVIKVUD7"."assembly", "__STORED_4TPVIKVUD7"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_4TPVIKVUD7"."base_type" + 1]::"pg_catalog"."text", "__STORED_4TPVIKVUD7"."base_type_bit", "__STORED_4TPVIKVUD7"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_4TPVIKVUD7"."cardinality" + 1]::"pg_catalog"."text", "__STORED_4TPVIKVUD7"."cardinality_bit", "__STORED_4TPVIKVUD7"."instance", "__STORED_4TPVIKVUD7"."operator", "__STORED_4TPVIKVUD7"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_4TPVIKVUD7"."operator_base" + 1]::"pg_catalog"."text", "__STORED_4TPVIKVUD7"."operator_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_4TPVIKVUD7"."operator_cardinality" + 1]::"pg_catalog"."text", "__STORED_4TPVIKVUD7"."operator_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4TPVIKVUD7"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_4TPVIKVUD7"."package", "__STORED_4TPVIKVUD7"."path", "__STORED_4TPVIKVUD7"."rank", "__STORED_4TPVIKVUD7"."start"
FROM "qti_queries"."__stored_4tpvikvud7" AS "__STORED_4TPVIKVUD7";

CREATE VIEW "__qti_queries"."other_vocabulary_type" ("package", "path", "type") AS
SELECT "__STORED_R6ZIRGIQ2B"."package", "__STORED_R6ZIRGIQ2B"."path", "__STORED_R6ZIRGIQ2B"."type"
FROM "qti_queries"."__stored_r6zirgiq2b" AS "__STORED_R6ZIRGIQ2B";

CREATE VIEW "__qti_queries"."outside_feedback" ("package", "path", "start") AS
SELECT "__STORED_DO6GRS22SN"."package", "__STORED_DO6GRS22SN"."path", "__STORED_DO6GRS22SN"."start"
FROM "qti_queries"."__stored_do6grs22sn" AS "__STORED_DO6GRS22SN";

CREATE VIEW "__qti_queries"."packaged_template_default" ("package", "path", "ref", "start") AS
SELECT "__STORED_3RVX67DAKX"."package", "__STORED_3RVX67DAKX"."path", "__STORED_3RVX67DAKX"."ref", "__STORED_3RVX67DAKX"."start"
FROM "qti_queries"."__stored_3rvx67dakx" AS "__STORED_3RVX67DAKX";

CREATE VIEW "__qti_queries"."pattern_text" ("package", "path", "pattern", "start") AS
SELECT "__STORED_5NSK54KLKW"."package", "__STORED_5NSK54KLKW"."path", "__STORED_5NSK54KLKW"."pattern", "__STORED_5NSK54KLKW"."start"
FROM "qti_queries"."__stored_5nsk54klkw" AS "__STORED_5NSK54KLKW";

CREATE VIEW "__qti_queries"."placed_binding_base_type_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "start") AS
SELECT "__STORED_XZ5TBDQFPA"."assembly", "__STORED_XZ5TBDQFPA"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_XZ5TBDQFPA"."attribute" + 1]::"pg_catalog"."text", "__STORED_XZ5TBDQFPA"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_XZ5TBDQFPA"."base_type" + 1]::"pg_catalog"."text", "__STORED_XZ5TBDQFPA"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_XZ5TBDQFPA"."cardinality" + 1]::"pg_catalog"."text", "__STORED_XZ5TBDQFPA"."instance", "__STORED_XZ5TBDQFPA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_XZ5TBDQFPA"."kind" + 1]::"pg_catalog"."text", "__STORED_XZ5TBDQFPA"."package", "__STORED_XZ5TBDQFPA"."start"
FROM "qti_queries"."__stored_xz5tbdqfpa" AS "__STORED_XZ5TBDQFPA";

CREATE VIEW "__qti_queries"."placed_binding_cardinality_node" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_2JCM4JXDPA"."assembly", "__STORED_2JCM4JXDPA"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2JCM4JXDPA"."attribute" + 1]::"pg_catalog"."text", "__STORED_2JCM4JXDPA"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_2JCM4JXDPA"."cardinality" + 1]::"pg_catalog"."text", "__STORED_2JCM4JXDPA"."instance", "__STORED_2JCM4JXDPA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2JCM4JXDPA"."kind" + 1]::"pg_catalog"."text", "__STORED_2JCM4JXDPA"."package", "__STORED_2JCM4JXDPA"."path", "__STORED_2JCM4JXDPA"."start"
FROM "qti_queries"."__stored_2jcm4jxdpa" AS "__STORED_2JCM4JXDPA";

CREATE VIEW "__qti_queries"."placed_choice_or_hottext" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_HEPG7MAJI5"."assembly", "__STORED_HEPG7MAJI5"."identifier", "__STORED_HEPG7MAJI5"."instance", "__STORED_HEPG7MAJI5"."package", "__STORED_HEPG7MAJI5"."path", "__STORED_HEPG7MAJI5"."start"
FROM "qti_queries"."__stored_hepg7maji5" AS "__STORED_HEPG7MAJI5";

CREATE VIEW "__qti_queries"."placed_choice_space_name" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_GYODTSWFMX"."assembly", "__STORED_GYODTSWFMX"."identifier", "__STORED_GYODTSWFMX"."instance", "__STORED_GYODTSWFMX"."package", "__STORED_GYODTSWFMX"."path", "__STORED_GYODTSWFMX"."start"
FROM "qti_queries"."__stored_gyodtswfmx" AS "__STORED_GYODTSWFMX";

CREATE VIEW "__qti_queries"."placed_expression_node" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_32HKUYNAIH"."assembly", "__STORED_32HKUYNAIH"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_32HKUYNAIH"."base_type" + 1]::"pg_catalog"."text", "__STORED_32HKUYNAIH"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_32HKUYNAIH"."cardinality" + 1]::"pg_catalog"."text", "__STORED_32HKUYNAIH"."instance", "__STORED_32HKUYNAIH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_32HKUYNAIH"."kind" + 1]::"pg_catalog"."text", "__STORED_32HKUYNAIH"."package", "__STORED_32HKUYNAIH"."parent", "__STORED_32HKUYNAIH"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_32HKUYNAIH"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_32HKUYNAIH"."path", "__STORED_32HKUYNAIH"."start"
FROM "qti_queries"."__stored_32hkuynaih" AS "__STORED_32HKUYNAIH";

CREATE VIEW "__qti_queries"."placed_expression_site" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_LRCOFS22XP"."assembly", "__STORED_LRCOFS22XP"."instance", "__STORED_LRCOFS22XP"."package", "__STORED_LRCOFS22XP"."path", "__STORED_LRCOFS22XP"."start"
FROM "qti_queries"."__stored_lrcofs22xp" AS "__STORED_LRCOFS22XP";

CREATE VIEW "__qti_queries"."placed_filter" ("assembly", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_X22OCL6BCU"."assembly", "__STORED_X22OCL6BCU"."package", "__STORED_X22OCL6BCU"."path", "__STORED_X22OCL6BCU"."start", "__STORED_X22OCL6BCU"."value", "__STORED_X22OCL6BCU"."value_digest"
FROM "qti_queries"."__stored_x22ocl6bcu" AS "__STORED_X22OCL6BCU";

CREATE VIEW "__qti_queries"."placed_include_path" ("package", "path", "start") AS
SELECT "__STORED_WDJ2Y34S46"."package", "__STORED_WDJ2Y34S46"."path", "__STORED_WDJ2Y34S46"."start"
FROM "qti_queries"."__stored_wdj2y34s46" AS "__STORED_WDJ2Y34S46";

CREATE VIEW "__qti_queries"."placed_reference" ("assembly", "instance", "package", "start", "token_digest") AS
SELECT "__STORED_YKKH4M5OYR"."assembly", "__STORED_YKKH4M5OYR"."instance", "__STORED_YKKH4M5OYR"."package", "__STORED_YKKH4M5OYR"."start", "__STORED_YKKH4M5OYR"."token_digest"
FROM "qti_queries"."__stored_ykkh4m5oyr" AS "__STORED_YKKH4M5OYR";

CREATE VIEW "__qti_queries"."placed_reference_site" ("assembly", "attribute", "attribute_name", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_ZEMRU4P6IH"."assembly", "__STORED_ZEMRU4P6IH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ZEMRU4P6IH"."attribute" + 1]::"pg_catalog"."text", "__STORED_ZEMRU4P6IH"."identifier", "__STORED_ZEMRU4P6IH"."instance", "__STORED_ZEMRU4P6IH"."package", "__STORED_ZEMRU4P6IH"."path", "__STORED_ZEMRU4P6IH"."start"
FROM "qti_queries"."__stored_zemru4p6ih" AS "__STORED_ZEMRU4P6IH";

CREATE VIEW "__qti_queries"."placed_share_dominator" ("assembly", "at", "instance", "package", "share", "share_instance", "target_instance", "target_start") AS
SELECT "__STORED_SADLEHVU2B"."assembly", "__STORED_SADLEHVU2B"."at", "__STORED_SADLEHVU2B"."instance", "__STORED_SADLEHVU2B"."package", "__STORED_SADLEHVU2B"."share", "__STORED_SADLEHVU2B"."share_instance", "__STORED_SADLEHVU2B"."target_instance", "__STORED_SADLEHVU2B"."target_start"
FROM "qti_queries"."__stored_sadlehvu2b" AS "__STORED_SADLEHVU2B";

CREATE VIEW "__qti_queries"."placed_single_binding_most" ("assembly", "attribute", "attribute_name", "instance", "most_value", "package", "start") AS
SELECT "__STORED_GT5LZY6XW4"."assembly", "__STORED_GT5LZY6XW4"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GT5LZY6XW4"."attribute" + 1]::"pg_catalog"."text", "__STORED_GT5LZY6XW4"."instance", "__STORED_GT5LZY6XW4"."most_value", "__STORED_GT5LZY6XW4"."package", "__STORED_GT5LZY6XW4"."start"
FROM "qti_queries"."__stored_gt5lzy6xw4" AS "__STORED_GT5LZY6XW4";

CREATE VIEW "__qti_queries"."placed_single_response_gap" ("assembly", "gap", "gap_path", "instance", "package", "start") AS
SELECT "__STORED_QMNTUNRZCH"."assembly", "__STORED_QMNTUNRZCH"."gap", "__STORED_QMNTUNRZCH"."gap_path", "__STORED_QMNTUNRZCH"."instance", "__STORED_QMNTUNRZCH"."package", "__STORED_QMNTUNRZCH"."start"
FROM "qti_queries"."__stored_qmntunrzch" AS "__STORED_QMNTUNRZCH";

CREATE VIEW "__qti_queries"."placed_test_reference" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_PJJTXOBJNB"."assembly", "__STORED_PJJTXOBJNB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_PJJTXOBJNB"."attribute" + 1]::"pg_catalog"."text", "__STORED_PJJTXOBJNB"."package", "__STORED_PJJTXOBJNB"."path", "__STORED_PJJTXOBJNB"."start"
FROM "qti_queries"."__stored_pjjtxobjnb" AS "__STORED_PJJTXOBJNB";

CREATE VIEW "__qti_queries"."placed_variable_base" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "instance", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_RZCVU44VSN"."assembly", "__STORED_RZCVU44VSN"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RZCVU44VSN"."attribute" + 1]::"pg_catalog"."text", "__STORED_RZCVU44VSN"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_RZCVU44VSN"."base_type" + 1]::"pg_catalog"."text", "__STORED_RZCVU44VSN"."instance", "__STORED_RZCVU44VSN"."package", "__STORED_RZCVU44VSN"."path", "__STORED_RZCVU44VSN"."start", "__STORED_RZCVU44VSN"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_RZCVU44VSN"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_rzcvu44vsn" AS "__STORED_RZCVU44VSN";

CREATE VIEW "__qti_queries"."placed_variable_cardinality" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "decl_cardinality", "decl_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_QUAWS6225Q"."assembly", "__STORED_QUAWS6225Q"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_QUAWS6225Q"."attribute" + 1]::"pg_catalog"."text", "__STORED_QUAWS6225Q"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_QUAWS6225Q"."cardinality" + 1]::"pg_catalog"."text", "__STORED_QUAWS6225Q"."decl_cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_QUAWS6225Q"."decl_cardinality" + 1]::"pg_catalog"."text", "__STORED_QUAWS6225Q"."instance", "__STORED_QUAWS6225Q"."package", "__STORED_QUAWS6225Q"."path", "__STORED_QUAWS6225Q"."start"
FROM "qti_queries"."__stored_quaws6225q" AS "__STORED_QUAWS6225Q";

CREATE VIEW "__qti_queries"."placed_variable_declaration" ("base_type", "base_type_name", "decl_path", "decl_start", "package") AS
SELECT "__STORED_FXPQFLLXNP"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_FXPQFLLXNP"."base_type" + 1]::"pg_catalog"."text", "__STORED_FXPQFLLXNP"."decl_path", "__STORED_FXPQFLLXNP"."decl_start", "__STORED_FXPQFLLXNP"."package"
FROM "qti_queries"."__stored_fxpqfllxnp" AS "__STORED_FXPQFLLXNP";

CREATE VIEW "__qti_queries"."placed_variable_ref_declaration" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "declaration", "declaration_kind", "declaration_kind_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "start") AS
SELECT "__STORED_U4R24OTSUK"."assembly", "__STORED_U4R24OTSUK"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_U4R24OTSUK"."attribute" + 1]::"pg_catalog"."text", "__STORED_U4R24OTSUK"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_U4R24OTSUK"."base_type" + 1]::"pg_catalog"."text", "__STORED_U4R24OTSUK"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_U4R24OTSUK"."cardinality" + 1]::"pg_catalog"."text", "__STORED_U4R24OTSUK"."declaration", "__STORED_U4R24OTSUK"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_U4R24OTSUK"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_U4R24OTSUK"."identifier", "__STORED_U4R24OTSUK"."instance", "__STORED_U4R24OTSUK"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_U4R24OTSUK"."kind" + 1]::"pg_catalog"."text", "__STORED_U4R24OTSUK"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_U4R24OTSUK"."language" + 1]::"pg_catalog"."text", "__STORED_U4R24OTSUK"."package", "__STORED_U4R24OTSUK"."path", "__STORED_U4R24OTSUK"."start"
FROM "qti_queries"."__stored_u4r24otsuk" AS "__STORED_U4R24OTSUK";

CREATE VIEW "__qti_queries"."placed_weighted_variable" ("assembly", "package", "path", "start") AS
SELECT "__STORED_7RCHHYO3SF"."assembly", "__STORED_7RCHHYO3SF"."package", "__STORED_7RCHHYO3SF"."path", "__STORED_7RCHHYO3SF"."start"
FROM "qti_queries"."__stored_7rchhyo3sf" AS "__STORED_7RCHHYO3SF";

CREATE VIEW "__qti_queries"."pointer_parse" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IGJ5GSNOVV"."package", "__STORED_IGJ5GSNOVV"."path", "__STORED_IGJ5GSNOVV"."start", "__STORED_IGJ5GSNOVV"."value", "__STORED_IGJ5GSNOVV"."value_digest"
FROM "qti_queries"."__stored_igj5gsnovv" AS "__STORED_IGJ5GSNOVV";

CREATE VIEW "__qti_queries"."prefixed_declaration" ("assembly", "attribute", "attribute_name", "declaration_kind", "declaration_kind_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_EDBDXW65BM"."assembly", "__STORED_EDBDXW65BM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_EDBDXW65BM"."attribute" + 1]::"pg_catalog"."text", "__STORED_EDBDXW65BM"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_EDBDXW65BM"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_EDBDXW65BM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_EDBDXW65BM"."kind" + 1]::"pg_catalog"."text", "__STORED_EDBDXW65BM"."package", "__STORED_EDBDXW65BM"."path", "__STORED_EDBDXW65BM"."start"
FROM "qti_queries"."__stored_edbdxw65bm" AS "__STORED_EDBDXW65BM";

CREATE VIEW "__qti_queries"."prefixed_map_response" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_3PDO3K32TS"."package", "__STORED_3PDO3K32TS"."scope", "__STORED_3PDO3K32TS"."scope_path", "__STORED_3PDO3K32TS"."variable"
FROM "qti_queries"."__stored_3pdo3k32ts" AS "__STORED_3PDO3K32TS";

CREATE VIEW "__qti_queries"."prefixed_map_response_point" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_F3J6PDQKLS"."package", "__STORED_F3J6PDQKLS"."scope", "__STORED_F3J6PDQKLS"."scope_path", "__STORED_F3J6PDQKLS"."variable"
FROM "qti_queries"."__stored_f3j6pdqkls" AS "__STORED_F3J6PDQKLS";

CREATE VIEW "__qti_queries"."printed_integer_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_IS6CAAWYOS"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_IS6CAAWYOS"."attribute" + 1]::"pg_catalog"."text", "__STORED_IS6CAAWYOS"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_IS6CAAWYOS"."base_type" + 1]::"pg_catalog"."text", "__STORED_IS6CAAWYOS"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_IS6CAAWYOS"."kind" + 1]::"pg_catalog"."text", "__STORED_IS6CAAWYOS"."package", "__STORED_IS6CAAWYOS"."path", "__STORED_IS6CAAWYOS"."start"
FROM "qti_queries"."__stored_is6caawyos" AS "__STORED_IS6CAAWYOS";

CREATE VIEW "__qti_queries"."printed_integer_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_YKQNKYDFVH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_YKQNKYDFVH"."attribute" + 1]::"pg_catalog"."text", "__STORED_YKQNKYDFVH"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_YKQNKYDFVH"."cardinality" + 1]::"pg_catalog"."text", "__STORED_YKQNKYDFVH"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_YKQNKYDFVH"."kind" + 1]::"pg_catalog"."text", "__STORED_YKQNKYDFVH"."package", "__STORED_YKQNKYDFVH"."path", "__STORED_YKQNKYDFVH"."start"
FROM "qti_queries"."__stored_ykqnkydfvh" AS "__STORED_YKQNKYDFVH";

CREATE VIEW "__qti_queries"."printed_variable_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_LUC6I6TSQE"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LUC6I6TSQE"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_LUC6I6TSQE"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_LUC6I6TSQE"."attribute" + 1]::"pg_catalog"."text", "__STORED_LUC6I6TSQE"."bytes", "__STORED_LUC6I6TSQE"."identifier", "__STORED_LUC6I6TSQE"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_LUC6I6TSQE"."kind" + 1]::"pg_catalog"."text", "__STORED_LUC6I6TSQE"."package", "__STORED_LUC6I6TSQE"."path", "__STORED_LUC6I6TSQE"."start"
FROM "qti_queries"."__stored_luc6i6tsqe" AS "__STORED_LUC6I6TSQE";

CREATE VIEW "__qti_queries"."processing" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_GY2FQOBQ5C"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_GY2FQOBQ5C"."language" + 1]::"pg_catalog"."text", "__STORED_GY2FQOBQ5C"."package", "__STORED_GY2FQOBQ5C"."path", "__STORED_GY2FQOBQ5C"."start"
FROM "qti_queries"."__stored_gy2fqobq5c" AS "__STORED_GY2FQOBQ5C";

CREATE VIEW "__qti_queries"."quotation_end" ("end", "package", "path", "start") AS
SELECT "__STORED_CKE3UYAR4Q"."end", "__STORED_CKE3UYAR4Q"."package", "__STORED_CKE3UYAR4Q"."path", "__STORED_CKE3UYAR4Q"."start"
FROM "qti_queries"."__stored_cke3uyar4q" AS "__STORED_CKE3UYAR4Q";

CREATE VIEW "__qti_queries"."record_set_value" ("package", "path", "start") AS
SELECT "__STORED_INFYWKBIYA"."package", "__STORED_INFYWKBIYA"."path", "__STORED_INFYWKBIYA"."start"
FROM "qti_queries"."__stored_infywkbiya" AS "__STORED_INFYWKBIYA";

CREATE VIEW "__qti_queries"."referable_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_HVMHLITBTN"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HVMHLITBTN"."attribute" + 1]::"pg_catalog"."text", "__STORED_HVMHLITBTN"."identifier", "__STORED_HVMHLITBTN"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HVMHLITBTN"."kind" + 1]::"pg_catalog"."text", "__STORED_HVMHLITBTN"."package", "__STORED_HVMHLITBTN"."path"
FROM "qti_queries"."__stored_hvmhlitbtn" AS "__STORED_HVMHLITBTN";

CREATE VIEW "__qti_queries"."reference_lexical" ("lead", "lexical", "name", "name_name", "package", "params", "path", "start", "target", "trail") AS
SELECT "__STORED_DJ45T25LSX"."lead", "__STORED_DJ45T25LSX"."lexical", "__STORED_DJ45T25LSX"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_DJ45T25LSX"."name" + 1]::"pg_catalog"."text", "__STORED_DJ45T25LSX"."package", "__STORED_DJ45T25LSX"."params", "__STORED_DJ45T25LSX"."path", "__STORED_DJ45T25LSX"."start", "__STORED_DJ45T25LSX"."target", "__STORED_DJ45T25LSX"."trail"
FROM "qti_queries"."__stored_dj45t25lsx" AS "__STORED_DJ45T25LSX";

CREATE VIEW "__qti_queries"."required_parts" ("package", "path", "section", "select", "required") AS
SELECT "__STORED_7ZNYUAY66H"."package", "__STORED_7ZNYUAY66H"."path", "__STORED_7ZNYUAY66H"."section", "__STORED_7ZNYUAY66H"."select", "__STORED_7ZNYUAY66H"."required"
FROM "qti_queries"."__stored_7znyuay66h" AS "__STORED_7ZNYUAY66H";

CREATE VIEW "__qti_queries"."required_ssml_property" ("member", "name_digest", "package", "path", "start") AS
SELECT "__STORED_HREMWC4YY5"."member", "__STORED_HREMWC4YY5"."name_digest", "__STORED_HREMWC4YY5"."package", "__STORED_HREMWC4YY5"."path", "__STORED_HREMWC4YY5"."start"
FROM "qti_queries"."__stored_hremwc4yy5" AS "__STORED_HREMWC4YY5";

CREATE VIEW "__qti_queries"."requirement_met" ("package", "path", "section") AS
SELECT "__STORED_7J2X4VVDEM"."package", "__STORED_7J2X4VVDEM"."path", "__STORED_7J2X4VVDEM"."section"
FROM "qti_queries"."__stored_7j2x4vvdem" AS "__STORED_7J2X4VVDEM";

CREATE VIEW "__qti_queries"."resolved_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_MYOCRTCZ2Q"."assembly", "__STORED_MYOCRTCZ2Q"."instance", "__STORED_MYOCRTCZ2Q"."package", "__STORED_MYOCRTCZ2Q"."start"
FROM "qti_queries"."__stored_myocrtcz2q" AS "__STORED_MYOCRTCZ2Q";

CREATE VIEW "__qti_queries"."resource_file_document" ("package", "path", "resource") AS
SELECT "__STORED_MDDGWYJZHH"."package", "__STORED_MDDGWYJZHH"."path", "__STORED_MDDGWYJZHH"."resource"
FROM "qti_queries"."__stored_mddgwyjzhh" AS "__STORED_MDDGWYJZHH";

CREATE VIEW "__qti_queries"."resource_file_outside" ("package", "path", "resource", "target_digest") AS
SELECT "__STORED_RDD5UGCA7T"."package", "__STORED_RDD5UGCA7T"."path", "__STORED_RDD5UGCA7T"."resource", "__STORED_RDD5UGCA7T"."target_digest"
FROM "qti_queries"."__stored_rdd5ugca7t" AS "__STORED_RDD5UGCA7T";

CREATE VIEW "__qti_queries"."resource_file_path" ("package", "path", "resource", "target") AS
SELECT "__STORED_OATE7TXSXZ"."package", "__STORED_OATE7TXSXZ"."path", "__STORED_OATE7TXSXZ"."resource", "__STORED_OATE7TXSXZ"."target"
FROM "qti_queries"."__stored_oate7txsxz" AS "__STORED_OATE7TXSXZ";

CREATE VIEW "__qti_queries"."rooted_declaration" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_I2EOG2AVXU"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_I2EOG2AVXU"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_I2EOG2AVXU"."identifier", "__STORED_I2EOG2AVXU"."package", "__STORED_I2EOG2AVXU"."path", "__STORED_I2EOG2AVXU"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_I2EOG2AVXU"."root_kind" + 1]::"pg_catalog"."text", "__STORED_I2EOG2AVXU"."start"
FROM "qti_queries"."__stored_i2eog2avxu" AS "__STORED_I2EOG2AVXU";

CREATE VIEW "__qti_queries"."scope_duration_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_LYA5DYME23"."assembly", "__STORED_LYA5DYME23"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_LYA5DYME23"."attribute" + 1]::"pg_catalog"."text", "__STORED_LYA5DYME23"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_LYA5DYME23"."base_type" + 1]::"pg_catalog"."text", "__STORED_LYA5DYME23"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_LYA5DYME23"."cardinality" + 1]::"pg_catalog"."text", "__STORED_LYA5DYME23"."instance", "__STORED_LYA5DYME23"."package", "__STORED_LYA5DYME23"."path", "__STORED_LYA5DYME23"."start"
FROM "qti_queries"."__stored_lya5dyme23" AS "__STORED_LYA5DYME23";

CREATE VIEW "__qti_queries"."section_replacement" ("package", "path", "section") AS
SELECT "__STORED_XO5OB4LDDG"."package", "__STORED_XO5OB4LDDG"."path", "__STORED_XO5OB4LDDG"."section"
FROM "qti_queries"."__stored_xo5ob4lddg" AS "__STORED_XO5OB4LDDG";

CREATE VIEW "__qti_queries"."section_selection" ("package", "path", "section", "select") AS
SELECT "__STORED_3OIKL2FHRR"."package", "__STORED_3OIKL2FHRR"."path", "__STORED_3OIKL2FHRR"."section", "__STORED_3OIKL2FHRR"."select"
FROM "qti_queries"."__stored_3oikl2fhrr" AS "__STORED_3OIKL2FHRR";

CREATE VIEW "__qti_queries"."section_shuffle" ("package", "path", "section") AS
SELECT "__STORED_ZXXQ4VBQQP"."package", "__STORED_ZXXQ4VBQQP"."path", "__STORED_ZXXQ4VBQQP"."section"
FROM "qti_queries"."__stored_zxxq4vbqqp" AS "__STORED_ZXXQ4VBQQP";

CREATE VIEW "__qti_queries"."selection_without_replacement" ("package", "path", "section") AS
SELECT "__STORED_C6FOIC75M6"."package", "__STORED_C6FOIC75M6"."path", "__STORED_C6FOIC75M6"."section"
FROM "qti_queries"."__stored_c6foic75m6" AS "__STORED_C6FOIC75M6";

CREATE VIEW "__qti_queries"."session_control" ("package", "path", "scope", "setting", "setting_name", "value") AS
SELECT "__STORED_EK4ZIY5E3U"."package", "__STORED_EK4ZIY5E3U"."path", "__STORED_EK4ZIY5E3U"."scope", "__STORED_EK4ZIY5E3U"."setting", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_EK4ZIY5E3U"."setting" + 1]::"pg_catalog"."text", "__STORED_EK4ZIY5E3U"."value"
FROM "qti_queries"."__stored_ek4ziy5e3u" AS "__STORED_EK4ZIY5E3U";

CREATE VIEW "__qti_queries"."set_cardinality" ("cardinality", "cardinality_name", "element_children", "package", "path", "start") AS
SELECT "__STORED_RGI4XD2YGM"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_RGI4XD2YGM"."cardinality" + 1]::"pg_catalog"."text", "__STORED_RGI4XD2YGM"."element_children", "__STORED_RGI4XD2YGM"."package", "__STORED_RGI4XD2YGM"."path", "__STORED_RGI4XD2YGM"."start"
FROM "qti_queries"."__stored_rgi4xd2ygm" AS "__STORED_RGI4XD2YGM";

CREATE VIEW "__qti_queries"."set_field_name" ("identifier", "package", "path", "set", "start") AS
SELECT "__STORED_HUJFME5Q4F"."identifier", "__STORED_HUJFME5Q4F"."package", "__STORED_HUJFME5Q4F"."path", "__STORED_HUJFME5Q4F"."set", "__STORED_HUJFME5Q4F"."start"
FROM "qti_queries"."__stored_hujfme5q4f" AS "__STORED_HUJFME5Q4F";

CREATE VIEW "__qti_queries"."share_dominator" ("at", "package", "path", "share", "target_start") AS
SELECT "__STORED_WKWVLW2YSG"."at", "__STORED_WKWVLW2YSG"."package", "__STORED_WKWVLW2YSG"."path", "__STORED_WKWVLW2YSG"."share", "__STORED_WKWVLW2YSG"."target_start"
FROM "qti_queries"."__stored_wkwvlw2ysg" AS "__STORED_WKWVLW2YSG";

CREATE VIEW "__qti_queries"."share_fragment_value" ("id", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_C26C3QSQ2W"."id", "__STORED_C26C3QSQ2W"."package", "__STORED_C26C3QSQ2W"."path", "__STORED_C26C3QSQ2W"."start", "__STORED_C26C3QSQ2W"."value", "__STORED_C26C3QSQ2W"."value_digest"
FROM "qti_queries"."__stored_c26c3qsq2w" AS "__STORED_C26C3QSQ2W";

CREATE VIEW "__qti_queries"."share_source" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NSRR725JTG"."package", "__STORED_NSRR725JTG"."path", "__STORED_NSRR725JTG"."start", "__STORED_NSRR725JTG"."value", "__STORED_NSRR725JTG"."value_digest"
FROM "qti_queries"."__stored_nsrr725jtg" AS "__STORED_NSRR725JTG";

CREATE VIEW "__qti_queries"."single_binding_most" ("attribute", "attribute_name", "most_value", "package", "path", "start") AS
SELECT "__STORED_I6T7XXQGIU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_I6T7XXQGIU"."attribute" + 1]::"pg_catalog"."text", "__STORED_I6T7XXQGIU"."most_value", "__STORED_I6T7XXQGIU"."package", "__STORED_I6T7XXQGIU"."path", "__STORED_I6T7XXQGIU"."start"
FROM "qti_queries"."__stored_i6t7xxqgiu" AS "__STORED_I6T7XXQGIU";

CREATE VIEW "__qti_queries"."single_response_gap" ("gap", "gap_path", "package", "path", "start") AS
SELECT "__STORED_SA4SY3QCQ7"."gap", "__STORED_SA4SY3QCQ7"."gap_path", "__STORED_SA4SY3QCQ7"."package", "__STORED_SA4SY3QCQ7"."path", "__STORED_SA4SY3QCQ7"."start"
FROM "qti_queries"."__stored_sa4sy3qcq7" AS "__STORED_SA4SY3QCQ7";

CREATE VIEW "__qti_queries"."site" ("ancestry", "children", "external", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_2OXNJ2PWAC"."ancestry", "__STORED_2OXNJ2PWAC"."children", "__STORED_2OXNJ2PWAC"."external", "__STORED_2OXNJ2PWAC"."governor", ("qti"."__governor_names_d7jfyla3na"())["__STORED_2OXNJ2PWAC"."governor" + 1]::"pg_catalog"."text", "__STORED_2OXNJ2PWAC"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2OXNJ2PWAC"."kind" + 1]::"pg_catalog"."text", "__STORED_2OXNJ2PWAC"."nearest", "__STORED_2OXNJ2PWAC"."nearest_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2OXNJ2PWAC"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_2OXNJ2PWAC"."package", "__STORED_2OXNJ2PWAC"."parent", "__STORED_2OXNJ2PWAC"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_2OXNJ2PWAC"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_2OXNJ2PWAC"."path", "__STORED_2OXNJ2PWAC"."start"
FROM "qti_queries"."__stored_2oxnj2pwac" AS "__STORED_2OXNJ2PWAC";

CREATE VIEW "__qti_queries"."site_path" ("entry", "kind", "kind_name", "package", "path", "start", "target") AS
SELECT "__STORED_Q3LSBIMDSV"."entry", "__STORED_Q3LSBIMDSV"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_Q3LSBIMDSV"."kind" + 1]::"pg_catalog"."text", "__STORED_Q3LSBIMDSV"."package", "__STORED_Q3LSBIMDSV"."path", "__STORED_Q3LSBIMDSV"."start", "__STORED_Q3LSBIMDSV"."target"
FROM "qti_queries"."__stored_q3lsbimdsv" AS "__STORED_Q3LSBIMDSV";

CREATE VIEW "__qti_queries"."slider_bounds" ("lower", "package", "path", "start", "upper") AS
SELECT "__STORED_UGDM54BBUK"."lower", "__STORED_UGDM54BBUK"."package", "__STORED_UGDM54BBUK"."path", "__STORED_UGDM54BBUK"."start", "__STORED_UGDM54BBUK"."upper"
FROM "qti_queries"."__stored_ugdm54bbuk" AS "__STORED_UGDM54BBUK";

CREATE VIEW "__qti_queries"."sole_reading" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "start") AS
SELECT "__STORED_7X6BEZZGJH"."assembly", "__STORED_7X6BEZZGJH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7X6BEZZGJH"."attribute" + 1]::"pg_catalog"."text", "__STORED_7X6BEZZGJH"."instance", "__STORED_7X6BEZZGJH"."package", "__STORED_7X6BEZZGJH"."path", "__STORED_7X6BEZZGJH"."start"
FROM "qti_queries"."__stored_7x6bezzgjh" AS "__STORED_7X6BEZZGJH";

CREATE VIEW "__qti_queries"."srcset_form" ("kind", "kind_name", "lexical", "name", "name_name", "package", "path", "start", "token_text", "trail") AS
SELECT "__STORED_6O2WHB7G7Q"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6O2WHB7G7Q"."kind" + 1]::"pg_catalog"."text", "__STORED_6O2WHB7G7Q"."lexical", "__STORED_6O2WHB7G7Q"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_6O2WHB7G7Q"."name" + 1]::"pg_catalog"."text", "__STORED_6O2WHB7G7Q"."package", "__STORED_6O2WHB7G7Q"."path", "__STORED_6O2WHB7G7Q"."start", "__STORED_6O2WHB7G7Q"."token_text", "__STORED_6O2WHB7G7Q"."trail"
FROM "qti_queries"."__stored_6o2whb7g7q" AS "__STORED_6O2WHB7G7Q";

CREATE VIEW "__qti_queries"."stimulus_ref" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_KIXCG4VUZE"."bytes", "__STORED_KIXCG4VUZE"."identifier", "__STORED_KIXCG4VUZE"."package", "__STORED_KIXCG4VUZE"."path", "__STORED_KIXCG4VUZE"."start"
FROM "qti_queries"."__stored_kixcg4vuze" AS "__STORED_KIXCG4VUZE";

CREATE VIEW "__qti_queries"."structure_node" ("end", "identifier", "kind", "kind_name", "package", "parent", "path", "start") AS
SELECT "__STORED_MQ62YORPU7"."end", "__STORED_MQ62YORPU7"."identifier", "__STORED_MQ62YORPU7"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MQ62YORPU7"."kind" + 1]::"pg_catalog"."text", "__STORED_MQ62YORPU7"."package", "__STORED_MQ62YORPU7"."parent", "__STORED_MQ62YORPU7"."path", "__STORED_MQ62YORPU7"."start"
FROM "qti_queries"."__stored_mq62yorpu7" AS "__STORED_MQ62YORPU7";

CREATE VIEW "__qti_queries"."table_header" ("id", "id_digest", "package", "path", "start", "table") AS
SELECT "__STORED_X63GMUISUY"."id", "__STORED_X63GMUISUY"."id_digest", "__STORED_X63GMUISUY"."package", "__STORED_X63GMUISUY"."path", "__STORED_X63GMUISUY"."start", "__STORED_X63GMUISUY"."table"
FROM "qti_queries"."__stored_x63gmuisuy" AS "__STORED_X63GMUISUY";

CREATE VIEW "__qti_queries"."template_processing" ("package", "path", "value") AS
SELECT "__STORED_RUZBRNK7JY"."package", "__STORED_RUZBRNK7JY"."path", "__STORED_RUZBRNK7JY"."value"
FROM "qti_queries"."__stored_ruzbrnk7jy" AS "__STORED_RUZBRNK7JY";

CREATE VIEW "__qti_queries"."template_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_A2H6M6VGMU"."assembly_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_A2H6M6VGMU"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_A2H6M6VGMU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_A2H6M6VGMU"."attribute" + 1]::"pg_catalog"."text", "__STORED_A2H6M6VGMU"."bytes", "__STORED_A2H6M6VGMU"."identifier", "__STORED_A2H6M6VGMU"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_A2H6M6VGMU"."kind" + 1]::"pg_catalog"."text", "__STORED_A2H6M6VGMU"."package", "__STORED_A2H6M6VGMU"."path", "__STORED_A2H6M6VGMU"."start"
FROM "qti_queries"."__stored_a2h6m6vgmu" AS "__STORED_A2H6M6VGMU";

CREATE VIEW "__qti_queries"."template_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_ESI4UNKQ3L"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ESI4UNKQ3L"."attribute" + 1]::"pg_catalog"."text", "__STORED_ESI4UNKQ3L"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_ESI4UNKQ3L"."base_type" + 1]::"pg_catalog"."text", "__STORED_ESI4UNKQ3L"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_ESI4UNKQ3L"."kind" + 1]::"pg_catalog"."text", "__STORED_ESI4UNKQ3L"."package", "__STORED_ESI4UNKQ3L"."path", "__STORED_ESI4UNKQ3L"."start"
FROM "qti_queries"."__stored_esi4unkq3l" AS "__STORED_ESI4UNKQ3L";

CREATE VIEW "__qti_queries"."template_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_BNKC7725VO"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_BNKC7725VO"."attribute" + 1]::"pg_catalog"."text", "__STORED_BNKC7725VO"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_BNKC7725VO"."cardinality" + 1]::"pg_catalog"."text", "__STORED_BNKC7725VO"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_BNKC7725VO"."kind" + 1]::"pg_catalog"."text", "__STORED_BNKC7725VO"."package", "__STORED_BNKC7725VO"."path", "__STORED_BNKC7725VO"."start"
FROM "qti_queries"."__stored_bnkc7725vo" AS "__STORED_BNKC7725VO";

CREATE VIEW "__qti_queries"."test_identifier_bytes" ("bytes", "package", "path", "start") AS
SELECT "__STORED_XEAB3YKJFA"."bytes", "__STORED_XEAB3YKJFA"."package", "__STORED_XEAB3YKJFA"."path", "__STORED_XEAB3YKJFA"."start"
FROM "qti_queries"."__stored_xeab3ykjfa" AS "__STORED_XEAB3YKJFA";

CREATE VIEW "__qti_queries"."test_member" ("document", "item", "package", "part", "path", "section", "start", "test") AS
SELECT "__STORED_WXLX5JGCCF"."document", "__STORED_WXLX5JGCCF"."item", "__STORED_WXLX5JGCCF"."package", "__STORED_WXLX5JGCCF"."part", "__STORED_WXLX5JGCCF"."path", "__STORED_WXLX5JGCCF"."section", "__STORED_WXLX5JGCCF"."start", "__STORED_WXLX5JGCCF"."test"
FROM "qti_queries"."__stored_wxlx5jgccf" AS "__STORED_WXLX5JGCCF";

CREATE VIEW "__qti_queries"."test_part" ("navigation", "navigation_name", "package", "part", "path", "start", "submission", "submission_name", "test") AS
SELECT "__STORED_KJGYKGRCKY"."navigation", ("qti"."__navigation_mode_names_uhf5rddglr"())["__STORED_KJGYKGRCKY"."navigation" + 1]::"pg_catalog"."text", "__STORED_KJGYKGRCKY"."package", "__STORED_KJGYKGRCKY"."part", "__STORED_KJGYKGRCKY"."path", "__STORED_KJGYKGRCKY"."start", "__STORED_KJGYKGRCKY"."submission", ("qti"."__submission_mode_names_ihmg3iyv22"())["__STORED_KJGYKGRCKY"."submission" + 1]::"pg_catalog"."text", "__STORED_KJGYKGRCKY"."test"
FROM "qti_queries"."__stored_kjgykgrcky" AS "__STORED_KJGYKGRCKY";

CREATE VIEW "__qti_queries"."test_root" ("package", "path", "start", "test") AS
SELECT "__STORED_QOV25QQ3NU"."package", "__STORED_QOV25QQ3NU"."path", "__STORED_QOV25QQ3NU"."start", "__STORED_QOV25QQ3NU"."test"
FROM "qti_queries"."__stored_qov25qq3nu" AS "__STORED_QOV25QQ3NU";

CREATE VIEW "__qti_queries"."text_reference_string_value" ("lead", "package", "params", "path", "start", "string_value", "target", "trail") AS
SELECT "__STORED_E6CQA6HPFN"."lead", "__STORED_E6CQA6HPFN"."package", "__STORED_E6CQA6HPFN"."params", "__STORED_E6CQA6HPFN"."path", "__STORED_E6CQA6HPFN"."start", "__STORED_E6CQA6HPFN"."string_value", "__STORED_E6CQA6HPFN"."target", "__STORED_E6CQA6HPFN"."trail"
FROM "qti_queries"."__stored_e6cqa6hpfn" AS "__STORED_E6CQA6HPFN";

CREATE VIEW "__qti_queries"."tolerance_token" ("at", "package", "path", "start", "token") AS
SELECT "__STORED_MUFIS5P4P2"."at", "__STORED_MUFIS5P4P2"."package", "__STORED_MUFIS5P4P2"."path", "__STORED_MUFIS5P4P2"."start", "__STORED_MUFIS5P4P2"."token"
FROM "qti_queries"."__stored_mufis5p4p2" AS "__STORED_MUFIS5P4P2";

CREATE VIEW "__qti_queries"."trimmed_mark" ("fragment", "package", "path", "start", "value_digest") AS
SELECT "__STORED_ELVZB33E5I"."fragment", "__STORED_ELVZB33E5I"."package", "__STORED_ELVZB33E5I"."path", "__STORED_ELVZB33E5I"."start", "__STORED_ELVZB33E5I"."value_digest"
FROM "qti_queries"."__stored_elvzb33e5i" AS "__STORED_ELVZB33E5I";

CREATE VIEW "__qti_queries"."typed_href" ("package", "path", "scope", "scope_name", "start", "type", "type_name") AS
SELECT "__STORED_RMYCJ5R7AX"."package", "__STORED_RMYCJ5R7AX"."path", "__STORED_RMYCJ5R7AX"."scope", ("qti"."__href_scope_names_y4pbuo4f5q"())["__STORED_RMYCJ5R7AX"."scope" + 1]::"pg_catalog"."text", "__STORED_RMYCJ5R7AX"."start", "__STORED_RMYCJ5R7AX"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_RMYCJ5R7AX"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_rmycj5r7ax" AS "__STORED_RMYCJ5R7AX";

CREATE VIEW "__qti_queries"."typed_path" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_IS7FONDQOY"."package", "__STORED_IS7FONDQOY"."path", "__STORED_IS7FONDQOY"."start", "__STORED_IS7FONDQOY"."target", "__STORED_IS7FONDQOY"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_IS7FONDQOY"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_is7fondqoy" AS "__STORED_IS7FONDQOY";

CREATE VIEW "__qti_queries"."typed_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_6WJSWTL2LG"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_6WJSWTL2LG"."base_type" + 1]::"pg_catalog"."text", "__STORED_6WJSWTL2LG"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_6WJSWTL2LG"."cardinality" + 1]::"pg_catalog"."text", "__STORED_6WJSWTL2LG"."package", "__STORED_6WJSWTL2LG"."path", "__STORED_6WJSWTL2LG"."start", "__STORED_6WJSWTL2LG"."text"
FROM "qti_queries"."__stored_6wjswtl2lg" AS "__STORED_6WJSWTL2LG";

CREATE VIEW "__qti_queries"."unassembled_reference" ("package", "path", "token_digest") AS
SELECT "__STORED_BVBRSQHEXY"."package", "__STORED_BVBRSQHEXY"."path", "__STORED_BVBRSQHEXY"."token_digest"
FROM "qti_queries"."__stored_bvbrsqhexy" AS "__STORED_BVBRSQHEXY";

CREATE VIEW "__qti_queries"."unclaimed_name" ("identifier", "package", "path") AS
SELECT "__STORED_HDZM6GL7P5"."identifier", "__STORED_HDZM6GL7P5"."package", "__STORED_HDZM6GL7P5"."path"
FROM "qti_queries"."__stored_hdzm6gl7p5" AS "__STORED_HDZM6GL7P5";

CREATE VIEW "__qti_queries"."unknown_operand_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_ITTZXDGT2W"."assembly", "__STORED_ITTZXDGT2W"."instance", "__STORED_ITTZXDGT2W"."operator", "__STORED_ITTZXDGT2W"."package", "__STORED_ITTZXDGT2W"."path"
FROM "qti_queries"."__stored_ittzxdgt2w" AS "__STORED_ITTZXDGT2W";

CREATE VIEW "__qti_queries"."unknown_tail_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_RM6WO5O5MH"."assembly", "__STORED_RM6WO5O5MH"."instance", "__STORED_RM6WO5O5MH"."operator", "__STORED_RM6WO5O5MH"."package", "__STORED_RM6WO5O5MH"."path"
FROM "qti_queries"."__stored_rm6wo5o5mh" AS "__STORED_RM6WO5O5MH";

CREATE VIEW "__qti_queries"."unplaced_include" ("cause", "cause_name", "package", "path", "start") AS
SELECT "__STORED_V4EQOSK26G"."cause", ("qti"."__unplaced_cause_names_p5tit5zgq3"())["__STORED_V4EQOSK26G"."cause" + 1]::"pg_catalog"."text", "__STORED_V4EQOSK26G"."package", "__STORED_V4EQOSK26G"."path", "__STORED_V4EQOSK26G"."start"
FROM "qti_queries"."__stored_v4eqosk26g" AS "__STORED_V4EQOSK26G";

CREATE VIEW "__qti_queries"."unread_type_href" ("package", "path", "start", "target") AS
SELECT "__STORED_HAJRNB5WVI"."package", "__STORED_HAJRNB5WVI"."path", "__STORED_HAJRNB5WVI"."start", "__STORED_HAJRNB5WVI"."target"
FROM "qti_queries"."__stored_hajrnb5wvi" AS "__STORED_HAJRNB5WVI";

CREATE VIEW "__qti_queries"."untargeted_item_ref" ("package", "path", "start", "target") AS
SELECT "__STORED_HJYS3UXUMC"."package", "__STORED_HJYS3UXUMC"."path", "__STORED_HJYS3UXUMC"."start", "__STORED_HJYS3UXUMC"."target"
FROM "qti_queries"."__stored_hjys3uxumc" AS "__STORED_HJYS3UXUMC";

CREATE VIEW "__qti_queries"."untyped_unweighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_UHYQM25LTZ"."assembly", "__STORED_UHYQM25LTZ"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_UHYQM25LTZ"."base_type" + 1]::"pg_catalog"."text", "__STORED_UHYQM25LTZ"."instance", "__STORED_UHYQM25LTZ"."package", "__STORED_UHYQM25LTZ"."path", "__STORED_UHYQM25LTZ"."start"
FROM "qti_queries"."__stored_uhyqm25ltz" AS "__STORED_UHYQM25LTZ";

CREATE VIEW "__qti_queries"."untyped_weighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_EXFRHEJI6J"."assembly", "__STORED_EXFRHEJI6J"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_EXFRHEJI6J"."base_type" + 1]::"pg_catalog"."text", "__STORED_EXFRHEJI6J"."instance", "__STORED_EXFRHEJI6J"."package", "__STORED_EXFRHEJI6J"."path", "__STORED_EXFRHEJI6J"."start"
FROM "qti_queries"."__stored_exfrheji6j" AS "__STORED_EXFRHEJI6J";

CREATE VIEW "__qti_queries"."unweighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_PMXETUN6TH"."assembly", "__STORED_PMXETUN6TH"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_PMXETUN6TH"."base_type" + 1]::"pg_catalog"."text", "__STORED_PMXETUN6TH"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_PMXETUN6TH"."cardinality" + 1]::"pg_catalog"."text", "__STORED_PMXETUN6TH"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_PMXETUN6TH"."element_base" + 1]::"pg_catalog"."text", "__STORED_PMXETUN6TH"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_PMXETUN6TH"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_PMXETUN6TH"."instance", "__STORED_PMXETUN6TH"."package", "__STORED_PMXETUN6TH"."path", "__STORED_PMXETUN6TH"."start"
FROM "qti_queries"."__stored_pmxetun6th" AS "__STORED_PMXETUN6TH";

CREATE VIEW "__qti_queries"."usage_value_base_type" ("base_type", "base_type_name", "package", "path", "start", "text") AS
SELECT "__STORED_7ATGOFEXMS"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_7ATGOFEXMS"."base_type" + 1]::"pg_catalog"."text", "__STORED_7ATGOFEXMS"."package", "__STORED_7ATGOFEXMS"."path", "__STORED_7ATGOFEXMS"."start", "__STORED_7ATGOFEXMS"."text"
FROM "qti_queries"."__stored_7atgofexms" AS "__STORED_7ATGOFEXMS";

CREATE VIEW "__qti_queries"."variable_mapping" ("package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_PEDXDFB4QR"."package", "__STORED_PEDXDFB4QR"."path", "__STORED_PEDXDFB4QR"."ref", "__STORED_PEDXDFB4QR"."source", "__STORED_PEDXDFB4QR"."start", "__STORED_PEDXDFB4QR"."target"
FROM "qti_queries"."__stored_pedxdfb4qr" AS "__STORED_PEDXDFB4QR";

CREATE VIEW "__qti_queries"."weight_value" ("identifier", "package", "path", "ref", "start", "value") AS
SELECT "__STORED_47G3LYOEW6"."identifier", "__STORED_47G3LYOEW6"."package", "__STORED_47G3LYOEW6"."path", "__STORED_47G3LYOEW6"."ref", "__STORED_47G3LYOEW6"."start", "__STORED_47G3LYOEW6"."value"
FROM "qti_queries"."__stored_47g3lyoew6" AS "__STORED_47G3LYOEW6";

CREATE VIEW "__qti_queries"."weighted_base_type" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_V55XN47ETJ"."package", "__STORED_V55XN47ETJ"."path", "__STORED_V55XN47ETJ"."start", "__STORED_V55XN47ETJ"."value", "__STORED_V55XN47ETJ"."value_digest"
FROM "qti_queries"."__stored_v55xn47etj" AS "__STORED_V55XN47ETJ";

CREATE VIEW "__qti_queries"."weighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_M3CYMKG4CG"."assembly", "__STORED_M3CYMKG4CG"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_M3CYMKG4CG"."base_type" + 1]::"pg_catalog"."text", "__STORED_M3CYMKG4CG"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_M3CYMKG4CG"."cardinality" + 1]::"pg_catalog"."text", "__STORED_M3CYMKG4CG"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_M3CYMKG4CG"."element_base" + 1]::"pg_catalog"."text", "__STORED_M3CYMKG4CG"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_M3CYMKG4CG"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_M3CYMKG4CG"."instance", "__STORED_M3CYMKG4CG"."package", "__STORED_M3CYMKG4CG"."path", "__STORED_M3CYMKG4CG"."start"
FROM "qti_queries"."__stored_m3cymkg4cg" AS "__STORED_M3CYMKG4CG";

CREATE VIEW "__qti_queries"."weighted_variable" ("package", "path", "start") AS
SELECT "__STORED_JBTL6TP64Z"."package", "__STORED_JBTL6TP64Z"."path", "__STORED_JBTL6TP64Z"."start"
FROM "qti_queries"."__stored_jbtl6tp64z" AS "__STORED_JBTL6TP64Z";

CREATE VIEW "__qti_views"."catalog_id" ("id", "id_digest", "package", "path", "start") AS
SELECT "__STORED_OM22ZUZEX2"."id", "__STORED_OM22ZUZEX2"."id_digest", "__STORED_OM22ZUZEX2"."package", "__STORED_OM22ZUZEX2"."path", "__STORED_OM22ZUZEX2"."start"
FROM "qti_views"."__stored_om22zuzex2" AS "__STORED_OM22ZUZEX2";

CREATE VIEW "__qti_views"."cell_table" ("package", "path", "start", "table") AS
SELECT "__STORED_NEM736SBIL"."package", "__STORED_NEM736SBIL"."path", "__STORED_NEM736SBIL"."start", "__STORED_NEM736SBIL"."table"
FROM "qti_views"."__stored_nem736sbil" AS "__STORED_NEM736SBIL";

CREATE VIEW "__qti_views"."declaration_base_type" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_MEPFNUBK36"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_MEPFNUBK36"."code" + 1]::"pg_catalog"."text", "__STORED_MEPFNUBK36"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_MEPFNUBK36"."kind" + 1]::"pg_catalog"."text", "__STORED_MEPFNUBK36"."package", "__STORED_MEPFNUBK36"."path", "__STORED_MEPFNUBK36"."start", "__STORED_MEPFNUBK36"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_MEPFNUBK36"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_mepfnubk36" AS "__STORED_MEPFNUBK36";

CREATE VIEW "__qti_views"."declaration_cardinality" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_6DQ4CAB7MM"."code", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_6DQ4CAB7MM"."code" + 1]::"pg_catalog"."text", "__STORED_6DQ4CAB7MM"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_6DQ4CAB7MM"."kind" + 1]::"pg_catalog"."text", "__STORED_6DQ4CAB7MM"."package", "__STORED_6DQ4CAB7MM"."path", "__STORED_6DQ4CAB7MM"."start"
FROM "qti_views"."__stored_6dq4cab7mm" AS "__STORED_6DQ4CAB7MM";

CREATE VIEW "__qti_views"."declaration_name" ("cardinality", "cardinality_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_BHDS6JTZJU"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_BHDS6JTZJU"."cardinality" + 1]::"pg_catalog"."text", "__STORED_BHDS6JTZJU"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_BHDS6JTZJU"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_BHDS6JTZJU"."identifier", "__STORED_BHDS6JTZJU"."package", "__STORED_BHDS6JTZJU"."path", "__STORED_BHDS6JTZJU"."start"
FROM "qti_views"."__stored_bhds6jtzju" AS "__STORED_BHDS6JTZJU";

CREATE VIEW "__qti_views"."header_token" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_V233ZSLWBS"."at", "__STORED_V233ZSLWBS"."package", "__STORED_V233ZSLWBS"."path", "__STORED_V233ZSLWBS"."start", "__STORED_V233ZSLWBS"."token", "__STORED_V233ZSLWBS"."token_digest"
FROM "qti_views"."__stored_v233zslwbs" AS "__STORED_V233ZSLWBS";

CREATE VIEW "__qti_views"."id_value" ("admitted", "id_digest", "owner", "package", "path", "start") AS
SELECT "__STORED_2CY5A3TXGF"."admitted", "__STORED_2CY5A3TXGF"."id_digest", "__STORED_2CY5A3TXGF"."owner", "__STORED_2CY5A3TXGF"."package", "__STORED_2CY5A3TXGF"."path", "__STORED_2CY5A3TXGF"."start"
FROM "qti_views"."__stored_2cy5a3txgf" AS "__STORED_2CY5A3TXGF";

CREATE VIEW "__qti_views"."idref" ("at", "name", "name_name", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_VJ6J4NNV5D"."at", "__STORED_VJ6J4NNV5D"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_VJ6J4NNV5D"."name" + 1]::"pg_catalog"."text", "__STORED_VJ6J4NNV5D"."package", "__STORED_VJ6J4NNV5D"."path", "__STORED_VJ6J4NNV5D"."start", "__STORED_VJ6J4NNV5D"."token", "__STORED_VJ6J4NNV5D"."token_digest"
FROM "qti_views"."__stored_vj6j4nnv5d" AS "__STORED_VJ6J4NNV5D";

CREATE VIEW "__qti_views"."lang_value" ("package", "path", "scope", "start", "value") AS
SELECT "__STORED_LYMF4BYMWD"."package", "__STORED_LYMF4BYMWD"."path", "__STORED_LYMF4BYMWD"."scope", "__STORED_LYMF4BYMWD"."start", "__STORED_LYMF4BYMWD"."value"
FROM "qti_views"."__stored_lymf4bymwd" AS "__STORED_LYMF4BYMWD";

CREATE VIEW "__qti_views"."located_template" ("package", "path", "template") AS
SELECT "__STORED_DN3O2WSQ6N"."package", "__STORED_DN3O2WSQ6N"."path", "__STORED_DN3O2WSQ6N"."template"
FROM "qti_views"."__stored_dn3o2wsq6n" AS "__STORED_DN3O2WSQ6N";

CREATE VIEW "__qti_views"."lookup_value" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_7P7WSM4HD4"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7P7WSM4HD4"."name" + 1]::"pg_catalog"."text", "__STORED_7P7WSM4HD4"."package", "__STORED_7P7WSM4HD4"."path", "__STORED_7P7WSM4HD4"."start", "__STORED_7P7WSM4HD4"."value"
FROM "qti_views"."__stored_7p7wsm4hd4" AS "__STORED_7P7WSM4HD4";

CREATE VIEW "__qti_views"."map_key" ("key", "package", "path", "start") AS
SELECT "__STORED_U6RHQED43N"."key", "__STORED_U6RHQED43N"."package", "__STORED_U6RHQED43N"."path", "__STORED_U6RHQED43N"."start"
FROM "qti_views"."__stored_u6rhqed43n" AS "__STORED_U6RHQED43N";

CREATE VIEW "__qti_views"."mastery_value" ("package", "path", "start", "value") AS
SELECT "__STORED_SLNFDOPCQT"."package", "__STORED_SLNFDOPCQT"."path", "__STORED_SLNFDOPCQT"."start", "__STORED_SLNFDOPCQT"."value"
FROM "qti_views"."__stored_slnfdopcqt" AS "__STORED_SLNFDOPCQT";

CREATE VIEW "__qti_views"."normal_maximum" ("package", "path", "start", "value") AS
SELECT "__STORED_QBOOZXAMZM"."package", "__STORED_QBOOZXAMZM"."path", "__STORED_QBOOZXAMZM"."start", "__STORED_QBOOZXAMZM"."value"
FROM "qti_views"."__stored_qboozxamzm" AS "__STORED_QBOOZXAMZM";

CREATE VIEW "__qti_views"."normal_minimum" ("package", "path", "start", "value") AS
SELECT "__STORED_LCBBNBO5N7"."package", "__STORED_LCBBNBO5N7"."path", "__STORED_LCBBNBO5N7"."start", "__STORED_LCBBNBO5N7"."value"
FROM "qti_views"."__stored_lcbbnbo5n7" AS "__STORED_LCBBNBO5N7";

CREATE VIEW "__qti_views"."placed_variable_ref_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "resolution", "resolution_name", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_4XCQB2NLLB"."assembly", "__STORED_4XCQB2NLLB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_4XCQB2NLLB"."attribute" + 1]::"pg_catalog"."text", "__STORED_4XCQB2NLLB"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_4XCQB2NLLB"."base_type" + 1]::"pg_catalog"."text", "__STORED_4XCQB2NLLB"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_4XCQB2NLLB"."cardinality" + 1]::"pg_catalog"."text", "__STORED_4XCQB2NLLB"."identifier", "__STORED_4XCQB2NLLB"."instance", "__STORED_4XCQB2NLLB"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4XCQB2NLLB"."kind" + 1]::"pg_catalog"."text", "__STORED_4XCQB2NLLB"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_4XCQB2NLLB"."language" + 1]::"pg_catalog"."text", "__STORED_4XCQB2NLLB"."package", "__STORED_4XCQB2NLLB"."path", "__STORED_4XCQB2NLLB"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_4XCQB2NLLB"."resolution" + 1]::"pg_catalog"."text", "__STORED_4XCQB2NLLB"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_4XCQB2NLLB"."root_kind" + 1]::"pg_catalog"."text", "__STORED_4XCQB2NLLB"."start"
FROM "qti_views"."__stored_4xcqb2nllb" AS "__STORED_4XCQB2NLLB";

CREATE VIEW "__qti_views"."record_node" ("kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start", "string_value") AS
SELECT "__STORED_RCIV2E4YS2"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_RCIV2E4YS2"."kind" + 1]::"pg_catalog"."text", "__STORED_RCIV2E4YS2"."package", "__STORED_RCIV2E4YS2"."parent", "__STORED_RCIV2E4YS2"."parent_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_RCIV2E4YS2"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_RCIV2E4YS2"."path", "__STORED_RCIV2E4YS2"."start", "__STORED_RCIV2E4YS2"."string_value"
FROM "qti_views"."__stored_rciv2e4ys2" AS "__STORED_RCIV2E4YS2";

CREATE VIEW "__qti_views"."ssml_value" ("fragment", "kind", "kind_name", "package", "path", "start", "value_digest") AS
SELECT "__STORED_KUBPBPH74P"."fragment", "__STORED_KUBPBPH74P"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_KUBPBPH74P"."kind" + 1]::"pg_catalog"."text", "__STORED_KUBPBPH74P"."package", "__STORED_KUBPBPH74P"."path", "__STORED_KUBPBPH74P"."start", "__STORED_KUBPBPH74P"."value_digest"
FROM "qti_views"."__stored_kubpbph74p" AS "__STORED_KUBPBPH74P";

CREATE VIEW "__qti_views"."text_idref" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_PF47GGSHG6"."at", "__STORED_PF47GGSHG6"."package", "__STORED_PF47GGSHG6"."path", "__STORED_PF47GGSHG6"."start", "__STORED_PF47GGSHG6"."token", "__STORED_PF47GGSHG6"."token_digest"
FROM "qti_views"."__stored_pf47ggshg6" AS "__STORED_PF47GGSHG6";

CREATE VIEW "__qti_views"."typed_declaration_name" ("base_type", "base_type_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_VVONKS6UR2"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_VVONKS6UR2"."base_type" + 1]::"pg_catalog"."text", "__STORED_VVONKS6UR2"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_VVONKS6UR2"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_VVONKS6UR2"."identifier", "__STORED_VVONKS6UR2"."package", "__STORED_VVONKS6UR2"."path", "__STORED_VVONKS6UR2"."start", "__STORED_VVONKS6UR2"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_VVONKS6UR2"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_vvonks6ur2" AS "__STORED_VVONKS6UR2";

CREATE VIEW "__qti_views"."variable_ref_node" ("after", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "language", "language_name", "lexical", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_HIKRNEETLA"."after", "__STORED_HIKRNEETLA"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HIKRNEETLA"."attribute" + 1]::"pg_catalog"."text", "__STORED_HIKRNEETLA"."before", "__STORED_HIKRNEETLA"."identifier", "__STORED_HIKRNEETLA"."kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HIKRNEETLA"."kind" + 1]::"pg_catalog"."text", "__STORED_HIKRNEETLA"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_HIKRNEETLA"."language" + 1]::"pg_catalog"."text", "__STORED_HIKRNEETLA"."lexical", "__STORED_HIKRNEETLA"."package", "__STORED_HIKRNEETLA"."path", "__STORED_HIKRNEETLA"."root_kind", ("qti"."__node_kind_names_ulbko553n7"())["__STORED_HIKRNEETLA"."root_kind" + 1]::"pg_catalog"."text", "__STORED_HIKRNEETLA"."start"
FROM "qti_views"."__stored_hikrneetla" AS "__STORED_HIKRNEETLA";

CREATE VIEW "__qti_views"."__stored_jq7rhwrcz5" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_OFIY7V5YSG"."assembly", "__STORED_OFIY7V5YSG"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OFIY7V5YSG"."attribute" + 1]::"pg_catalog"."text", "__STORED_OFIY7V5YSG"."package", "__STORED_OFIY7V5YSG"."path", "__STORED_OFIY7V5YSG"."scope", "__STORED_OFIY7V5YSG"."scope_instance", "__STORED_OFIY7V5YSG"."scope_path", "__STORED_OFIY7V5YSG"."start", "__STORED_OFIY7V5YSG"."variable"
FROM "qti_views"."__stored_ofiy7v5ysg" AS "__STORED_OFIY7V5YSG";

CREATE VIEW "__qti_views"."__stored_7xdhbjmnie" ("package", "path", "start", "token_digest") AS
SELECT "__STORED_32AP42MSCD"."package", "__STORED_32AP42MSCD"."path", "__STORED_32AP42MSCD"."start", "__STORED_32AP42MSCD"."token_digest"
FROM "qti_views"."__stored_32ap42mscd" AS "__STORED_32AP42MSCD";

CREATE VIEW "__qti_views"."__stored_lxlvuaqh7a" ("choices", "package", "path", "start") AS
SELECT "__STORED_IOGJNWG777"."choices", "__STORED_IOGJNWG777"."package", "__STORED_IOGJNWG777"."path", "__STORED_IOGJNWG777"."start"
FROM "qti_views"."__stored_iogjnwg777" AS "__STORED_IOGJNWG777";

CREATE VIEW "__qti_views"."__stored_zkbv5ml6gn" ("document", "package", "path", "record") AS
SELECT "__STORED_V6HOGTLAYG"."document", "__STORED_V6HOGTLAYG"."package", "__STORED_V6HOGTLAYG"."path", "__STORED_V6HOGTLAYG"."record"
FROM "qti_views"."__stored_v6hogtlayg" AS "__STORED_V6HOGTLAYG";

CREATE VIEW "__qti_views"."__stored_7iwbwzc2ya" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "start", "variable") AS
SELECT "__STORED_OIKT6A6CPA"."assembly", "__STORED_OIKT6A6CPA"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OIKT6A6CPA"."attribute" + 1]::"pg_catalog"."text", "__STORED_OIKT6A6CPA"."package", "__STORED_OIKT6A6CPA"."path", "__STORED_OIKT6A6CPA"."scope", "__STORED_OIKT6A6CPA"."scope_instance", "__STORED_OIKT6A6CPA"."start", "__STORED_OIKT6A6CPA"."variable"
FROM "qti_views"."__stored_oikt6a6cpa" AS "__STORED_OIKT6A6CPA";

CREATE VIEW "__qti_views"."__stored_frhwjfgssl" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_NX3KXJP4PG"."assembly", "__STORED_NX3KXJP4PG"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_NX3KXJP4PG"."attribute" + 1]::"pg_catalog"."text", "__STORED_NX3KXJP4PG"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_NX3KXJP4PG"."base_type" + 1]::"pg_catalog"."text", "__STORED_NX3KXJP4PG"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_NX3KXJP4PG"."cardinality" + 1]::"pg_catalog"."text", "__STORED_NX3KXJP4PG"."instance", "__STORED_NX3KXJP4PG"."package", "__STORED_NX3KXJP4PG"."path", "__STORED_NX3KXJP4PG"."scope", "__STORED_NX3KXJP4PG"."scope_instance", "__STORED_NX3KXJP4PG"."scope_path", "__STORED_NX3KXJP4PG"."start", "__STORED_NX3KXJP4PG"."variable"
FROM "qti_views"."__stored_nx3kxjp4pg" AS "__STORED_NX3KXJP4PG";

CREATE VIEW "__qti_views"."__stored_7eo5e4agi5" ("document", "entry", "package", "path", "record", "text") AS
SELECT "__STORED_MBVUEGCQHQ"."document", "__STORED_MBVUEGCQHQ"."entry", "__STORED_MBVUEGCQHQ"."package", "__STORED_MBVUEGCQHQ"."path", "__STORED_MBVUEGCQHQ"."record", "__STORED_MBVUEGCQHQ"."text"
FROM "qti_views"."__stored_mbvuegcqhq" AS "__STORED_MBVUEGCQHQ";

CREATE VIEW "__qti_views"."__stored_yzs3ff2zrp" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_5YNFWOQVGR"."assembly", "__STORED_5YNFWOQVGR"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5YNFWOQVGR"."attribute" + 1]::"pg_catalog"."text", "__STORED_5YNFWOQVGR"."package", "__STORED_5YNFWOQVGR"."path", "__STORED_5YNFWOQVGR"."start"
FROM "qti_views"."__stored_5ynfwoqvgr" AS "__STORED_5YNFWOQVGR";

CREATE VIEW "__qti_views"."__stored_2pwlde37hw" ("assembly", "declaration_kind", "declaration_kind_name", "instance", "package", "scope_name", "start", "variable") AS
SELECT "__STORED_BEHNB2FCVB"."assembly", "__STORED_BEHNB2FCVB"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_BEHNB2FCVB"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_BEHNB2FCVB"."instance", "__STORED_BEHNB2FCVB"."package", "__STORED_BEHNB2FCVB"."scope_name", "__STORED_BEHNB2FCVB"."start", "__STORED_BEHNB2FCVB"."variable"
FROM "qti_views"."__stored_behnb2fcvb" AS "__STORED_BEHNB2FCVB";

CREATE VIEW "__qti_views"."__stored_2q6vauzvqv" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_IBGS74DOKT"."assembly", "__STORED_IBGS74DOKT"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_IBGS74DOKT"."attribute" + 1]::"pg_catalog"."text", "__STORED_IBGS74DOKT"."package", "__STORED_IBGS74DOKT"."path", "__STORED_IBGS74DOKT"."start"
FROM "qti_views"."__stored_ibgs74dokt" AS "__STORED_IBGS74DOKT";

CREATE VIEW "__qti_views"."__stored_kbs6sdpo6k" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "decl_path", "decl_start", "instance", "package", "start") AS
SELECT "__STORED_Y7W4SCHYJB"."assembly", "__STORED_Y7W4SCHYJB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Y7W4SCHYJB"."attribute" + 1]::"pg_catalog"."text", "__STORED_Y7W4SCHYJB"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_Y7W4SCHYJB"."base_type" + 1]::"pg_catalog"."text", "__STORED_Y7W4SCHYJB"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_Y7W4SCHYJB"."cardinality" + 1]::"pg_catalog"."text", "__STORED_Y7W4SCHYJB"."decl_path", "__STORED_Y7W4SCHYJB"."decl_start", "__STORED_Y7W4SCHYJB"."instance", "__STORED_Y7W4SCHYJB"."package", "__STORED_Y7W4SCHYJB"."start"
FROM "qti_views"."__stored_y7w4schyjb" AS "__STORED_Y7W4SCHYJB";

CREATE VIEW "__qti_views"."__stored_6hhljjv4bi" ("document", "general", "package", "path", "record") AS
SELECT "__STORED_JJUSYL7YG4"."document", "__STORED_JJUSYL7YG4"."general", "__STORED_JJUSYL7YG4"."package", "__STORED_JJUSYL7YG4"."path", "__STORED_JJUSYL7YG4"."record"
FROM "qti_views"."__stored_jjusyl7yg4" AS "__STORED_JJUSYL7YG4";

CREATE VIEW "__qti_views"."__stored_rweegmwjze" ("assembly", "instance", "package", "path") AS
SELECT "__STORED_WZZAR5GGTB"."assembly", "__STORED_WZZAR5GGTB"."instance", "__STORED_WZZAR5GGTB"."package", "__STORED_WZZAR5GGTB"."path"
FROM "qti_views"."__stored_wzzar5ggtb" AS "__STORED_WZZAR5GGTB";

CREATE VIEW "__qti_views"."__stored_w5mzfzxrx2" ("document", "package", "path", "record", "root", "string") AS
SELECT "__STORED_RUDROSDBUQ"."document", "__STORED_RUDROSDBUQ"."package", "__STORED_RUDROSDBUQ"."path", "__STORED_RUDROSDBUQ"."record", "__STORED_RUDROSDBUQ"."root", "__STORED_RUDROSDBUQ"."string"
FROM "qti_views"."__stored_rudrosdbuq" AS "__STORED_RUDROSDBUQ";

GRANT :"qti_queries__author" TO :"qti_queries__author_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "__qti_queries", "__qti", "__qti_views" TO :"qti_queries__author";

GRANT SELECT ON TABLE "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_btsqglwqto", "__qti"."__stored_lzv6vuqzi4", "__qti"."__stored_wceradkc7d", "__qti"."__stored_uyvpmgmgll", "__qti"."__stored_7dedcpfe6y", "__qti"."__stored_yz4sxosu4a", "__qti"."__stored_dsogdrysuj", "__qti"."__stored_lkgwqxyfyb", "__qti"."__stored_gpicfpatap", "__qti"."__stored_glhirrj7up", "__qti"."__stored_5afu6a35q2", "__qti"."__stored_uoxaij3xkr", "__qti"."__stored_kbrnx6jayy", "__qti"."__stored_gyn6qo7kbz", "__qti"."__stored_kraf3ftpqm", "__qti"."__stored_2jsvckgtpu", "__qti"."__stored_czvw5n2use", "__qti"."__stored_bgcwvcaaed", "__qti"."__stored_kaydjc4zex", "__qti"."__stored_x53k3kjcsp", "__qti"."__stored_g57uvx3bq4", "__qti"."__stored_nuv7znsmmy", "__qti"."__stored_pspmw3ayhk", "__qti"."__stored_xnsr2m2pkm", "__qti"."__stored_4bpjtxnsmp", "__qti"."__stored_br63gulogd", "__qti"."__stored_d5i4b6yibi", "__qti"."__stored_fetdkirxex", "__qti"."__stored_6yknthxfwb", "__qti"."__stored_viync54oke", "__qti"."__stored_gpqylydqoq", "__qti"."__stored_6pypeuahqs", "__qti"."__stored_jpytipycue", "__qti"."__stored_fefp3mnghw", "__qti"."__stored_rsf7mdnvit", "__qti"."__stored_bmspywpib4", "__qti"."__stored_snozu5f6b4", "__qti"."__stored_zktk3uxfzw", "__qti"."__stored_olgx3o2jxa", "__qti"."__stored_n3felxzrpq", "__qti"."__stored_dio3qso6oq", "__qti"."__stored_rwjs2k65uq", "__qti"."__stored_acsx3dryza", "__qti"."__stored_pddtlj4ffb", "__qti"."__stored_qqgg7z74qy", "__qti"."__stored_v4oqbpvttq", "__qti"."__stored_jcqvjp37gz", "__qti"."__stored_33ryazdveu", "__qti"."__stored_lwcourrqr7", "__qti"."__stored_ru6chmpaun", "__qti"."__stored_h4qbghltab", "__qti"."__stored_5rywwepjk6", "__qti"."__stored_byxbd5bpxn", "__qti"."__stored_grpqap67w2", "__qti"."__stored_cgvz44hy3p", "__qti"."__stored_wk3gebvtqr", "__qti"."__stored_ix35ydk66p", "__qti"."__stored_mg6tq7gc4m", "__qti"."__stored_raazilpmci", "__qti"."__stored_t6hf4vdxgr", "__qti"."__stored_3lkdsiwyzj", "__qti"."__stored_j6uvmgvjle", "__qti"."__stored_6m6onzopqz", "__qti"."__stored_yttjmwnkr5", "__qti"."__stored_4i6wotgygf", "__qti"."__stored_w3ithivz2m", "__qti"."__stored_3jz45gnfz2", "__qti"."__stored_fzwr6utc2u", "__qti"."__stored_qgxbabpqyl", "__qti"."__stored_pptrmeceo2", "__qti"."__stored_tq3eoqwzmq", "__qti"."__stored_33heww6hl3", "__qti"."__stored_hcznpgkpye", "__qti"."__stored_tagznsm7du", "__qti"."__stored_lkbhpkka2k", "__qti"."__stored_3gvgoexz6b", "__qti"."__stored_gpy3qw2s6t", "__qti"."__stored_bepirv6qdr", "__qti"."__stored_ljhe4yc3xz", "__qti"."__stored_fxenjdg6pv", "__qti"."__stored_u4ogpgjbvd", "__qti"."__stored_hwkjqynmb2", "__qti"."__stored_yuygdnx6dy", "__qti"."__stored_diug2uyzex", "__qti"."__stored_dtefv6rrmr", "__qti"."__stored_4bjhoipiv4", "__qti"."__stored_qlo4rpkk7n", "__qti"."__stored_svdgpx2nuc", "__qti"."__stored_hk52agthoj", "__qti"."__stored_i2i23h6ztm", "__qti"."__stored_25gf3eftuq", "__qti"."__stored_5amlpgfrnh", "__qti"."__stored_ebgbu7rnvz", "__qti"."__stored_3f7tlp2hwq", "__qti"."__stored_ejyiydndvh", "__qti"."__stored_iaiuhrj2zc", "__qti"."__stored_vkgtemylpf", "__qti"."__stored_yafmxvqj47", "__qti"."__stored_dsmi5gzeqy", "__qti"."__stored_tagwurwaqy", "__qti"."__stored_6sd5pbqa3j", "__qti"."__stored_fiar3ngphs", "__qti"."__stored_v5vpf3r2rq", "__qti"."__stored_bc5ihnjtrd", "__qti"."__stored_xadkxdljwj", "__qti"."__stored_acrdsyfvtu", "__qti"."__stored_s6ltncx7h4", "__qti"."__stored_dkgamuax6f", "__qti"."__stored_myqj25huvw", "__qti"."__stored_wcrns4o5sr", "__qti"."__stored_wkngvgqo6d", "__qti"."__stored_56oh5su7hm", "__qti"."__stored_2q7wgn6nfq", "__qti"."__stored_oqrnsx3v24", "__qti"."__stored_g2mvi7bek4", "__qti_views"."__stored_zkbv5ml6gn", "__qti_views"."__stored_6hhljjv4bi", "__qti"."__stored_bsskixlud2", "__qti"."__stored_lff4rtkbml", "__qti_views"."__stored_rweegmwjze", "__qti"."__stored_ystmvx4qjr", "__qti"."__stored_qf5voz5ani", "__qti"."__stored_o637uoawmj", "__qti"."__stored_q3noietddv", "__qti"."__stored_nlem2lw5hf", "__qti"."__stored_tayascyihl", "__qti"."__stored_i55fjwngos", "__qti_views"."__stored_2pwlde37hw", "__qti_views"."__stored_7iwbwzc2ya", "__qti_views"."__stored_jq7rhwrcz5", "__qti_views"."__stored_frhwjfgssl", "__qti"."__stored_erjulc6vio", "__qti_views"."__stored_lxlvuaqh7a", "__qti_views"."__stored_7eo5e4agi5", "__qti"."__stored_j3fj6mkbsz", "__qti"."__stored_4y3afkws6x", "__qti_views"."__stored_w5mzfzxrx2", "__qti_views"."__stored_7xdhbjmnie", "__qti_views"."__stored_kbs6sdpo6k", "__qti"."__stored_ms74ryrtk6", "__qti_views"."__stored_yzs3ff2zrp", "__qti_views"."__stored_2q6vauzvqv" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."assembled_document" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."attribute" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."attribute_entity" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."binding_name" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."candidate_path" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."choice" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."comment" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml_member" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."data_ssml_property" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."doctype" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."document" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."document_id" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."element_type" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."encoding_decl" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."entry" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."file" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."file_outside" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."file_path" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_context_name" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_context_ref" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_feedback_name" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_feedback_ref" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_printed_name" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_printed_ref" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_scope" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_template_name" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."fragment_template_ref" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."hottext" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."inclusion" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."instance" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."interaction" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."interaction_attribute" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_document" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."item_ref_href" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."literal" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."literal_typed" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."media" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."namespace" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."node" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."open_attribute" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."open_attribute_entity" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."open_element_name" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."open_element_type" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."package" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."pci_module_form" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."pi" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."placed_binding" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."placed_choice" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."placed_expression" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."placed_hottext" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."placed_id" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."placed_share_target" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."placed_variable_ref" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."reference" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."reference_path" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."referring_document" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."resource_document" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href_outside" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."resource_href_path" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."sd_decl" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."share_fragment" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."share_target" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."site_target" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."srcset" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."srcset_candidate" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."text_reference" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."text_reference_path" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."variable_ref" TO :"qti_queries__author";

GRANT SELECT, INSERT ON TABLE "qti"."xml_decl" TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"qti_queries__author";

GRANT EXECUTE ON FUNCTION "qti"."__constant_6tq4po7nw6"(), "qti"."__constant_fspma7kjor"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_m2b6swbjpg"(), "qti"."__constant_gycrnsqroh"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_eeztpy4fi6"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_24gsp457be"(), "qti"."__constant_aboxsrcljh"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_pt2nlf5tfe"(), "qti"."__constant_ehpdwuazfp"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_ilsmlrv4rn"(), "qti"."__constant_hzp3al4znn"(), "qti"."__constant_n2z2a4uyw6"(), "qti"."__constant_lt5gyzu2ie"(), "qti"."__constant_trw5ag6vbl"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_p2lqhiaziu"(), "qti"."__constant_dfraxxfmoi"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_25xukdesgx"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_2szq2yinck"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_z2vjvne3io"(), "qti"."__constant_oveviyqvht"(), "qti"."__constant_6rnqslcfso"(), "qti"."__constant_ttedx5vn3k"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_6a44geeoht"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_6q2e63bhto"(), "qti"."__constant_g6oyyfttzw"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_rad4uhbzva"(), "qti"."__constant_qtigp7lvzc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_pcgb5latkm"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_5yil5sxoku"(), "qti"."__constant_csx3c5jera"(), "qti"."__constant_buwj6qbmap"(), "qti"."__constant_3irab4cub2"(), "qti"."__constant_ao5mbj3ukh"(), "qti"."__constant_qnicfbtyhh"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_ywprwhsg63"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_b25lkslkol"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_oqtke4h5mu"(), "qti"."__constant_zb54faapbs"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_m4hpl7rh2v"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_rxqruxgxt6"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_liilxhuqrj"(), "qti"."__constant_yg6vkuovwv"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_d4d4ej7oxh"(), "qti"."__constant_ibjzqrmu43"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_snx337u476"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kclguiw7tp"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_sywdwb244e"(), "qti"."__constant_bqoq27hf4b"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_2vjqk3ym75"(), "qti"."__constant_rnitcynfss"(), "qti"."__constant_jliv5ybd5f"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_uuv5myuxtg"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_2hc3nehvim"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_aafvty3wah"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_xji2gtxczx"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_jhgjcpnmip"(), "qti"."__constant_drya55lgvi"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_6ywqvozu2t"(), "qti"."__constant_clkl2ozih5"(), "qti"."__constant_62agn6ra2l"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_hceanuyjz4"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_t7xwxiyhvl"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_7vscd2gmr2"(), "qti"."__constant_4zzzodunil"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_woge3a7bbm"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_iogyvkhbbn"(), "qti"."__constant_erk4xz4v3d"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_b7gaby5cp5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_hnm2zjjqct"(), "qti"."__constant_24446ybvsz"(), "qti"."__constant_kfdglmgwkg"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_w6bzzekq7w"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_yzjewq3gl4"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_ck6xbijk2a"(), "qti"."__constant_f2peqlhxow"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_zei655nkpr"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_bhpjfcqwk7"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5pu6trqxqn"(), "qti"."__constant_cid7wutz6r"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_mnpfiqk3ku"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_74s5vidd2f"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_lix7a2qgpc"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_qdsptpwpdn"(), "qti"."__constant_k66yk4eyrd"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_zwpbyiat4v"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_idqixm5mfr"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_vmztpnm7jl"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_expkozj4sr"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_e4ftofy4tw"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_l6v6mdqq6b"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_o5afpvcpaj"(), "qti"."__constant_5zdvllkysr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_ougbyryzef"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_k7p3k2dldq"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_ro353pncb2"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_yuqao2rftg"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_zycshrf7wo"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_6bq3qwxfoa"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_fcliwprsfx"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_jjczpizw62"(), "qti"."__constant_mde7v5n76h"(), "qti"."__constant_ccfhqqrc2c"(), "qti"."__constant_a6kd6kpbhk"(), "qti"."__constant_luys6mkawb"(), "qti"."__constant_y24c2zah5r"(), "qti"."__constant_tjrh4tk22y"(), "qti"."__constant_r4jescan65"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_ihq7f766ro"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_nauygyylpv"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_q6mebkgasn"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_3ja5lqhbu3"(), "qti"."__constant_eltdht6njd"(), "qti"."__constant_r3cqjc4myq"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_a34dtpxh4m"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_7xudkczi5m"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_tmumagmtq2"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_sgpkb6hk7w"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_j3cmb4thc2"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_tzvpybzw74"(), "qti"."__cut_before_bayseziwsj"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_sizraxr4ih"("pg_catalog"."text"), "qti"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_d7jfyla3na"(), "qti"."__href_scope_names_y4pbuo4f5q"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_ulbko553n7"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__admission_map_live_xrc2h3fveq"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_gktrkb66r6"(), "qti"."__href_scope_live_zgj2x26s76"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_b7rifmc6m4"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_fpcln73bij"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_standalone_live_ql62ubmw6y"(), "qti"."__row_ezmllpcwmt"("qti"."resource_type", "qti"."node_kind"), "qti"."__row_hdsblfua72"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_6pmcebbwvg"("qti"."node_kind", "qti"."__text_dtweupoh47", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_mf5tbjlvzq"("qti"."__text_c6iptmtj2x"), "qti"."__row_bwtlabtuhh"("qti"."__text_c6iptmtj2x"), "qti"."__row_rofht3nanc"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_a35tnn67mt"("qti"."__text_tfkvgtjblt"), "qti"."__row_t2c2gw6g7v"("qti"."node_kind", "qti"."__domain_azhscbpabj"), "qti"."__row_ogvi7mubes"("qti"."governor", "qti"."attribute_name", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_s3afufiout"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_6gbykjsh6l"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_wrff3pybdp"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_2grzda5szi"("qti"."value_base"), "qti"."__row_dlooifa33s"("qti"."node_kind", "qti"."__text_xj3zno7u3h", "qti"."attribute_name"), "qti"."__row_mdmxg7naud"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_4d4ww2urg4"("qti"."governor", "qti"."attribute_name"), "qti"."__row_yxq4cj72s6"("qti"."node_kind", "qti"."node_kind", boolean, boolean), "qti"."__row_xardh6aely"("qti"."node_kind", "qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."position"), "qti"."__row_lftvrdgqi7"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_xe3vtyex4w"("qti"."node_kind", "qti"."node_kind"), "qti"."__row_nqwzyx4q23"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_ytyit4ozsw"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_wczkl5jgfh"("qti"."document_type", "qti"."__text_tn2inwix7f"), "qti"."__row_atcormr3u4"("qti"."node_kind", "qti"."node_kind", "qti"."attribute_name", "qti"."__text_r2monji6i2"), "qti"."__row_iwi3ie324u"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_fmlidgntrw"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_h6vjucvz3t"("qti"."__text_kgtzfmq7x6"), "qti"."__row_whdasjrjsa"("pg_catalog"."text", "qti"."href_scope"), "qti"."__row_o27pkbsa73"("qti"."node_kind", "qti"."node_kind", "qti"."governor", "qti"."__domain_azhscbpabj", "qti"."__text_tfkvgtjblt", "qti"."__text_tfkvgtjblt", "qti"."__text_c6iptmtj2x"), "qti"."__row_6yvdctmyry"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_qydqwpkdxc"("qti"."node_kind", "qti"."type_name"), "qti"."__row_j7etpo5pxz"("qti"."resource_type"), "qti"."__row_7b7kgqz54i"("qti"."__text_tfkvgtjblt"), "qti"."__row_zowi3yosa3"("pg_catalog"."text", "qti"."__text_c6iptmtj2x", "qti"."__text_c6iptmtj2x"), "qti"."__row_rlmxw6tihw"("qti"."__text_c6iptmtj2x"), "qti"."__row_hmzxgkfuyc"("qti"."__text_nhrekaddjj", "qti"."base_type"), "qti"."__row_mis3yqyzxq"("qti"."__text_tn2inwix7f"), "qti"."__row_vgkxmb3zal"("qti"."node_kind", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_c47fsjaxws"("qti"."__text_3dlgl63rv6", "qti"."__text_3dlgl63rv6", "qti"."__text_r2monji6i2"), "qti"."__row_ygx6tul4ne"("qti"."value_cardinality"), "qti"."__row_qqd72edapd"("qti"."__text_k5kwygzatl"), "qti"."__row_rurcc3peff"("qti"."position", "qti"."node_kind"), "qti"."__row_w6t5diqx4y"("qti"."governor", "qti"."node_kind", "qti"."type_name"), "qti"."__row_kf2itdjs3e"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_w2gdubljff"("qti"."__text_c6iptmtj2x"), "qti"."__row_2evapfc2yw"("qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."node_kind", "qti"."position"), "qti"."__row_xe6ro2trgp"("qti"."node_kind", "qti"."governor", "qti"."__text_c6iptmtj2x", "qti"."__text_gke7uypkov", "qti"."__text_gke7uypkov"), "qti"."__row_fmew34t4np"("qti"."base_type"), "qti"."__row_k4z724kxds"("qti"."__text_c6iptmtj2x", "qti"."node_kind", "qti"."attribute_name"), "qti"."__row_ahumazpiff"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_br42lwewdv"("qti"."__text_netnsfkgs7", "qti"."href_scope", "qti"."__text_b6ykamoeho", "qti"."__domain_azhscbpabj"), "qti"."__row_ep73mj57ds"("qti"."governor", "qti"."__text_xj3zno7u3h"), "qti"."__row_4bpx7xcjar"("qti"."__text_r2monji6i2", "qti"."node_kind", "qti"."value_base", "qti"."value_cardinality", "qti"."reference_resolution"), "qti"."__row_yziipbhq62"("qti"."governor", "qti"."attribute_name"), "qti"."__row_icsg2tgrso"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_6obs446jh4"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_3q2e4a2huj"("qti"."node_kind", "qti"."node_kind", "qti"."language"), "qti"."__row_vlay6tssa5"("qti"."__flag_bits_16_llpdtzgaon", "qti"."node_kind") TO :"qti_queries__author";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"qti_queries__author_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text") TO :"qti_queries__author_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"__live_lxch3umxkh";

GRANT SELECT ON TABLE "qti"."__live_secret" TO :"__live_lxch3umxkh";

GRANT SELECT ON TABLE "qti"."__ledger" TO :"qti_queries__author_app";

ALTER ROLE :"qti_queries__author_app" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"qti_queries__author_app" SET extra_float_digits = '1';

ALTER ROLE :"qti_queries__author_app" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"qti_queries__author_app" SET bytea_output = 'hex';

ALTER ROLE :"qti_queries__author_app" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"qti_queries__author_app" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"qti_queries__author_app" SET lc_time = 'C.UTF-8';

ALTER ROLE :"qti_queries__author_app" SET plan_cache_mode = 'force_generic_plan';

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "qti", "qti_views", "qti_queries", "__qti_queries", "__qti", "__qti_views" FROM PUBLIC;

REVOKE ALL ON TABLE "qti"."assembled_document", "qti"."attribute", "qti"."attribute_entity", "qti"."binding_name", "qti"."candidate_path", "qti"."choice", "qti"."comment", "qti"."data_ssml", "qti"."data_ssml_member", "qti"."data_ssml_property", "qti"."doctype", "qti"."document", "qti"."document_id", "qti"."element_type", "qti"."encoding_decl", "qti"."entry", "qti"."file", "qti"."file_outside", "qti"."file_path", "qti"."fragment_context_name", "qti"."fragment_context_ref", "qti"."fragment_feedback_name", "qti"."fragment_feedback_ref", "qti"."fragment_printed_name", "qti"."fragment_printed_ref", "qti"."fragment_scope", "qti"."fragment_template_name", "qti"."fragment_template_ref", "qti"."hottext", "qti"."inclusion", "qti"."instance", "qti"."interaction", "qti"."interaction_attribute", "qti"."item_ref_document", "qti"."item_ref_href", "qti"."literal", "qti"."literal_typed", "qti"."media", "qti"."namespace", "qti"."node", "qti"."open_attribute", "qti"."open_attribute_entity", "qti"."open_element_name", "qti"."open_element_type", "qti"."package", "qti"."pci_module_form", "qti"."pi", "qti"."placed_binding", "qti"."placed_choice", "qti"."placed_expression", "qti"."placed_hottext", "qti"."placed_id", "qti"."placed_share_target", "qti"."placed_variable_ref", "qti"."reference", "qti"."reference_path", "qti"."referring_document", "qti"."resource_document", "qti"."resource_href", "qti"."resource_href_outside", "qti"."resource_href_path", "qti"."sd_decl", "qti"."share_fragment", "qti"."share_target", "qti"."site_target", "qti"."srcset", "qti"."srcset_candidate", "qti"."text_reference", "qti"."text_reference_path", "qti"."variable_ref", "qti"."xml_decl", "__qti_queries"."action_count", "__qti_queries"."align_scope", "__qti_queries"."anchored_id", "__qti_queries"."anchored_name", "__qti_queries"."apply_argument", "__qti_queries"."apply_argument_pair", "__qti_queries"."area_mapping_base_type", "__qti_queries"."area_mapping_cardinality", "__qti_queries"."aria_bounds", "__qti_queries"."arity_floor", "__qti_queries"."assembled_catalog", "__qti"."assembled_document", "__qti_queries"."assembled_id", "__qti_queries"."assembled_name", "__qti"."attribute", "__qti"."attribute_entity", "__qti_queries"."bank_member", "__qti_queries"."base_type_cardinality", "__qti_queries"."binary_math_operator", "__qti_queries"."binding_base_type_node", "__qti_queries"."binding_cardinality_node", "__qti"."binding_name", "__qti_queries"."bound_range", "__qti_queries"."bound_variable", "__qti_queries"."bounded_selection", "__qti_queries"."branch_resolution", "__qti"."candidate_path", "__qti_views"."catalog_id", "__qti_views"."cell_table", "__qti_queries"."cell_token", "__qti"."choice", "__qti_queries"."choice_interaction", "__qti_queries"."choice_node", "__qti_queries"."choice_or_hottext", "__qti_queries"."choice_space_name", "__qti_queries"."cn_count", "__qti"."comment", "__qti_queries"."context_ref", "__qti_queries"."copied_id", "__qti_queries"."count_bound", "__qti_queries"."count_bound_node", "__qti"."data_ssml", "__qti"."data_ssml_member", "__qti"."data_ssml_property", "__qti_views"."declaration_base_type", "__qti_views"."declaration_cardinality", "__qti_views"."declaration_name", "__qti_queries"."declaration_table", "__qti_queries"."declared_placement", "__qti_queries"."deliverable_test", "__qti_queries"."dependency", "__qti_queries"."dependency_resolved", "__qti_queries"."described_assembled_lang", "__qti_queries"."described_lang", "__qti"."doctype", "__qti"."document", "__qti"."document_id", "__qti"."element_type", "__qti"."encoding_decl", "__qti"."entry", "__qti_queries"."entry_file_target", "__qti_queries"."expression", "__qti_queries"."expression_attribute", "__qti_queries"."expression_node", "__qti_queries"."expression_operand", "__qti_queries"."feedback_ref", "__qti_queries"."feedback_ref_base_type", "__qti_queries"."feedback_ref_cardinality", "__qti_queries"."field_value_text", "__qti"."file", "__qti"."file_outside", "__qti"."file_path", "__qti_queries"."filtered_section", "__qti_queries"."first_leaf", "__qti_queries"."forbidden_resource_type", "__qti_queries"."forward_branch_rule", "__qti"."fragment_context_name", "__qti"."fragment_context_ref", "__qti"."fragment_feedback_name", "__qti"."fragment_feedback_ref", "__qti"."fragment_printed_name", "__qti"."fragment_printed_ref", "__qti"."fragment_scope", "__qti"."fragment_template_name", "__qti"."fragment_template_ref", "__qti_queries"."free_mapping_target", "__qti_queries"."head_document", "__qti_queries"."head_qualifier_pair", "__qti_views"."header_token", "__qti_queries"."held_type", "__qti_queries"."hotspot_node", "__qti"."hottext", "__qti_queries"."hottext_node", "__qti_queries"."id_binding", "__qti_views"."id_value", "__qti_views"."idref", "__qti_queries"."idref_target", "__qti"."inclusion", "__qti"."instance", "__qti_queries"."instance_document", "__qti_queries"."integer_aggregate", "__qti"."interaction", "__qti"."interaction_attribute", "__qti_queries"."interaction_node", "__qti_queries"."interpolated_lookup", "__qti_queries"."item_mapping", "__qti_queries"."item_mode", "__qti_queries"."item_read", "__qti_queries"."item_ref_category", "__qti"."item_ref_document", "__qti"."item_ref_href", "__qti_queries"."item_ref_section", "__qti_queries"."item_ref_table", "__qti_queries"."item_ref_target", "__qti_queries"."item_scoped_reading", "__qti_queries"."item_template_default", "__qti_queries"."judged_placed_idref", "__qti_queries"."known_operand_base", "__qti_queries"."known_operand_cardinality", "__qti_queries"."label_use", "__qti_views"."lang_value", "__qti_queries"."late_submission", "__qti_queries"."least_choice_bound", "__qti_queries"."least_one_apply", "__qti_queries"."least_two_apply", "__qti_queries"."link_reading", "__qti_queries"."listed_identifier", "__qti_queries"."listed_lang", "__qti_queries"."listed_title", "__qti"."literal", "__qti"."literal_typed", "__qti_views"."located_template", "__qti_queries"."lookup_table_cardinality", "__qti_views"."lookup_value", "__qti_queries"."lookup_value_type", "__qti_views"."map_key", "__qti_queries"."map_key_type", "__qti_queries"."mapped_response_declaration", "__qti_queries"."mapping_base_type", "__qti_queries"."mapping_cardinality", "__qti_queries"."mastery_ceiling", "__qti_queries"."mastery_floor", "__qti_views"."mastery_value", "__qti_queries"."matched_identifier", "__qti_queries"."matched_title", "__qti_queries"."math_operand", "__qti_queries"."max_attempts", "__qti_queries"."max_time", "__qti"."media", "__qti_queries"."min_time", "__qti_queries"."most_choice_bound", "__qti_queries"."most_one_argument", "__qti_queries"."most_two_argument_pair", "__qti_queries"."named", "__qti_queries"."named_item_ref", "__qti"."namespace", "__qti"."node", "__qti_queries"."non_container_strings", "__qti_views"."normal_maximum", "__qti_views"."normal_minimum", "__qti_queries"."object_identifier", "__qti_queries"."one_tail_cardinality", "__qti"."open_attribute", "__qti"."open_attribute_entity", "__qti"."open_element_name", "__qti"."open_element_type", "__qti_queries"."open_name_node", "__qti_queries"."open_name_under_foreign", "__qti_queries"."open_type_node", "__qti_queries"."open_type_under_foreign", "__qti_queries"."operand_of", "__qti_queries"."other_vocabulary_type", "__qti_queries"."outside_feedback", "__qti"."package", "__qti_queries"."packaged_template_default", "__qti_queries"."pattern_text", "__qti"."pci_module_form", "__qti"."pi", "__qti"."placed_binding", "__qti_queries"."placed_binding_base_type_node", "__qti_queries"."placed_binding_cardinality_node", "__qti"."placed_choice", "__qti_queries"."placed_choice_or_hottext", "__qti_queries"."placed_choice_space_name", "__qti"."placed_expression", "__qti_queries"."placed_expression_node", "__qti_queries"."placed_expression_site", "__qti_queries"."placed_filter", "__qti"."placed_hottext", "__qti"."placed_id", "__qti_queries"."placed_include_path", "__qti_queries"."placed_reference", "__qti_queries"."placed_reference_site", "__qti_queries"."placed_share_dominator", "__qti"."placed_share_target", "__qti_queries"."placed_single_binding_most", "__qti_queries"."placed_single_response_gap", "__qti_queries"."placed_test_reference", "__qti_queries"."placed_variable_base", "__qti_queries"."placed_variable_cardinality", "__qti_queries"."placed_variable_declaration", "__qti"."placed_variable_ref", "__qti_queries"."placed_variable_ref_declaration", "__qti_views"."placed_variable_ref_node", "__qti_queries"."placed_weighted_variable", "__qti_queries"."pointer_parse", "__qti_queries"."prefixed_declaration", "__qti_queries"."prefixed_map_response", "__qti_queries"."prefixed_map_response_point", "__qti_queries"."printed_integer_base_type", "__qti_queries"."printed_integer_cardinality", "__qti_queries"."printed_variable_ref", "__qti_queries"."processing", "__qti_queries"."quotation_end", "__qti_views"."record_node", "__qti_queries"."record_set_value", "__qti_queries"."referable_name", "__qti"."reference", "__qti_queries"."reference_lexical", "__qti"."reference_path", "__qti"."referring_document", "__qti_queries"."required_parts", "__qti_queries"."required_ssml_property", "__qti_queries"."requirement_met", "__qti_queries"."resolved_branch_rule", "__qti"."resource_document", "__qti_queries"."resource_file_document", "__qti_queries"."resource_file_outside", "__qti_queries"."resource_file_path", "__qti"."resource_href", "__qti"."resource_href_outside", "__qti"."resource_href_path", "__qti_queries"."rooted_declaration", "__qti_queries"."scope_duration_read", "__qti"."sd_decl", "__qti_queries"."section_replacement", "__qti_queries"."section_selection", "__qti_queries"."section_shuffle", "__qti_queries"."selection_without_replacement", "__qti_queries"."session_control", "__qti_queries"."set_cardinality", "__qti_queries"."set_field_name", "__qti_queries"."share_dominator", "__qti"."share_fragment", "__qti_queries"."share_fragment_value", "__qti_queries"."share_source", "__qti"."share_target", "__qti_queries"."single_binding_most", "__qti_queries"."single_response_gap", "__qti_queries"."site", "__qti_queries"."site_path", "__qti"."site_target", "__qti_queries"."slider_bounds", "__qti_queries"."sole_reading", "__qti"."srcset", "__qti"."srcset_candidate", "__qti_queries"."srcset_form", "__qti_views"."ssml_value", "__qti_queries"."stimulus_ref", "__qti_queries"."structure_node", "__qti_queries"."table_header", "__qti_queries"."template_processing", "__qti_queries"."template_ref", "__qti_queries"."template_ref_base_type", "__qti_queries"."template_ref_cardinality", "__qti_queries"."test_identifier_bytes", "__qti_queries"."test_member", "__qti_queries"."test_part", "__qti_queries"."test_root", "__qti_views"."text_idref", "__qti"."text_reference", "__qti"."text_reference_path", "__qti_queries"."text_reference_string_value", "__qti_queries"."tolerance_token", "__qti_queries"."trimmed_mark", "__qti_views"."typed_declaration_name", "__qti_queries"."typed_href", "__qti_queries"."typed_path", "__qti_queries"."typed_value_text", "__qti_queries"."unassembled_reference", "__qti_queries"."unclaimed_name", "__qti_queries"."unknown_operand_base", "__qti_queries"."unknown_tail_base", "__qti_queries"."unplaced_include", "__qti_queries"."unread_type_href", "__qti_queries"."untargeted_item_ref", "__qti_queries"."untyped_unweighted", "__qti_queries"."untyped_weighted", "__qti_queries"."unweighted_read", "__qti_queries"."usage_value_base_type", "__qti_queries"."variable_mapping", "__qti"."variable_ref", "__qti_views"."variable_ref_node", "__qti_queries"."weight_value", "__qti_queries"."weighted_base_type", "__qti_queries"."weighted_read", "__qti_queries"."weighted_variable", "__qti"."xml_decl", "__qti"."__stored_xadkxdljwj", "__qti"."__stored_uyvpmgmgll", "__qti"."__stored_h4qbghltab", "__qti"."__stored_yafmxvqj47", "__qti"."__stored_yz4sxosu4a", "__qti"."__stored_bmspywpib4", "__qti"."__stored_2q7wgn6nfq", "__qti"."__stored_hwkjqynmb2", "__qti_views"."__stored_jq7rhwrcz5", "__qti_views"."__stored_7xdhbjmnie", "__qti_views"."__stored_lxlvuaqh7a", "__qti"."__stored_ebgbu7rnvz", "__qti"."__stored_qlo4rpkk7n", "__qti"."__stored_ystmvx4qjr", "__qti"."__stored_tagwurwaqy", "__qti"."__stored_viync54oke", "__qti"."__stored_iaiuhrj2zc", "__qti"."__stored_gyn6qo7kbz", "__qti"."__stored_fefp3mnghw", "__qti"."__stored_25gf3eftuq", "__qti"."__stored_jcqvjp37gz", "__qti"."__stored_olgx3o2jxa", "__qti"."__stored_3f7tlp2hwq", "__qti"."__stored_7dedcpfe6y", "__qti"."__stored_3jz45gnfz2", "__qti"."__stored_czvw5n2use", "__qti"."__stored_dtefv6rrmr", "__qti"."__stored_yttjmwnkr5", "__qti"."__stored_acsx3dryza", "__qti"."__stored_wk3gebvtqr", "__qti"."__stored_t6hf4vdxgr", "__qti"."__stored_cgvz44hy3p", "__qti_views"."__stored_zkbv5ml6gn", "__qti"."__stored_6yknthxfwb", "__qti"."__stored_uoxaij3xkr", "__qti"."__stored_yuygdnx6dy", "__qti"."__stored_gpicfpatap", "__qti"."__stored_d5i4b6yibi", "__qti"."__stored_jpytipycue", "__qti"."__stored_nuv7znsmmy", "__qti"."__stored_ix35ydk66p", "__qti"."__stored_4y3afkws6x", "__qti"."__stored_56oh5su7hm", "__qti"."__stored_qf5voz5ani", "__qti"."__stored_tq3eoqwzmq", "__qti"."__stored_n3felxzrpq", "__qti"."__stored_pptrmeceo2", "__qti"."__stored_ru6chmpaun", "__qti"."__stored_x53k3kjcsp", "__qti"."__stored_gpy3qw2s6t", "__qti"."__stored_lwcourrqr7", "__qti"."__stored_j3fj6mkbsz", "__qti"."__stored_pddtlj4ffb", "__qti"."__stored_br63gulogd", "__qti"."__stored_qgxbabpqyl", "__qti"."__stored_fiar3ngphs", "__qti"."__stored_acrdsyfvtu", "__qti"."__stored_dsmi5gzeqy", "__qti"."__stored_bsskixlud2", "__qti_views"."__stored_7iwbwzc2ya", "__qti"."__stored_svdgpx2nuc", "__qti"."__stored_i55fjwngos", "__qti"."__stored_wceradkc7d", "__qti_views"."__stored_frhwjfgssl", "__qti"."__stored_5afu6a35q2", "__qti"."__stored_oqrnsx3v24", "__qti"."__stored_snozu5f6b4", "__qti"."__stored_hcznpgkpye", "__qti"."__stored_4i6wotgygf", "__qti"."__stored_u4ogpgjbvd", "__qti_views"."__stored_7eo5e4agi5", "__qti"."__stored_mg6tq7gc4m", "__qti_views"."__stored_yzs3ff2zrp", "__qti"."__stored_wkngvgqo6d", "__qti"."__stored_v5vpf3r2rq", "__qti"."__stored_3gvgoexz6b", "__qti"."__stored_6m6onzopqz", "__qti"."__stored_o637uoawmj", "__qti"."__stored_5amlpgfrnh", "__qti"."__stored_kbrnx6jayy", "__qti"."__stored_ms74ryrtk6", "__qti"."__stored_pspmw3ayhk", "__qti"."__stored_lkbhpkka2k", "__qti"."__stored_kaydjc4zex", "__qti"."__stored_tagznsm7du", "__qti"."__stored_diug2uyzex", "__qti_views"."__stored_2pwlde37hw", "__qti_views"."__stored_2q6vauzvqv", "__qti"."__stored_ljhe4yc3xz", "__qti"."__stored_zktk3uxfzw", "__qti"."__stored_dio3qso6oq", "__qti"."__stored_4bjhoipiv4", "__qti"."__stored_q3noietddv", "__qti"."__stored_lff4rtkbml", "__qti"."__stored_fxenjdg6pv", "__qti"."__stored_bepirv6qdr", "__qti"."__stored_vkgtemylpf", "__qti"."__stored_erjulc6vio", "__qti_views"."__stored_kbs6sdpo6k", "__qti"."__stored_w3ithivz2m", "__qti"."__stored_rwjs2k65uq", "__qti"."__stored_33heww6hl3", "__qti"."__stored_lkgwqxyfyb", "__qti"."__stored_byxbd5bpxn", "__qti"."__stored_hk52agthoj", "__qti"."__stored_6sd5pbqa3j", "__qti"."__stored_glhirrj7up", "__qti_views"."__stored_6hhljjv4bi", "__qti"."__stored_6pypeuahqs", "__qti"."__stored_ejyiydndvh", "__qti"."__stored_fzwr6utc2u", "__qti"."__stored_33ryazdveu", "__qti"."__stored_j6uvmgvjle", "__qti"."__stored_4bpjtxnsmp", "__qti"."__stored_g57uvx3bq4", "__qti"."__stored_s6ltncx7h4", "__qti"."__stored_xnsr2m2pkm", "__qti"."__stored_tayascyihl", "__qti"."__stored_raazilpmci", "__qti"."__stored_dsogdrysuj", "__qti"."__stored_myqj25huvw", "__qti"."__stored_lzv6vuqzi4", "__qti"."__stored_2jsvckgtpu", "__qti"."__stored_wcrns4o5sr", "__qti_views"."__stored_rweegmwjze", "__qti"."__stored_gpqylydqoq", "__qti"."__stored_dkgamuax6f", "__qti"."__stored_btsqglwqto", "__qti"."__stored_fetdkirxex", "__qti"."__stored_qqgg7z74qy", "__qti"."__stored_5rywwepjk6", "__qti"."__stored_nlem2lw5hf", "__qti"."__stored_bc5ihnjtrd", "__qti"."__stored_grpqap67w2", "__qti"."__stored_kraf3ftpqm", "__qti"."__stored_rsf7mdnvit", "__qti"."__stored_3lkdsiwyzj", "__qti"."__stored_v4oqbpvttq", "__qti_views"."__stored_w5mzfzxrx2", "__qti"."__stored_g2mvi7bek4", "__qti"."__stored_i2i23h6ztm", "__qti"."__stored_bgcwvcaaed" FROM PUBLIC;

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

COMMENT ON ROLE :"__live_lxch3umxkh" IS 'live source of qti';

COMMENT ON VIEW "__qti"."__stored_xadkxdljwj" IS 'whole view of stored canonical relation 013f4c3f8cce8cf7de6654d0dc74f7e2e9f167b6614c0b9fdb9bc6599993f55a';

COMMENT ON VIEW "__qti"."__stored_uyvpmgmgll" IS 'whole view of stored canonical relation 01e9ff5ec1fc84bfa1118e3887dc3c3bb0be25d76790e9a679a4b6a5dd83a202';

COMMENT ON VIEW "__qti"."__stored_h4qbghltab" IS 'whole view of stored canonical relation 021f88140dc333313fbc00486a495de53be1f399aeeae9f1fb628711c00a31b1';

COMMENT ON VIEW "__qti"."__stored_yafmxvqj47" IS 'whole view of stored canonical relation 03ab0ddb96147c0e5915e91cac3d519e0465afc449541914c567ccc80d3a02ad';

COMMENT ON VIEW "__qti"."__stored_yz4sxosu4a" IS 'whole view of stored canonical relation 0625af91ae2c2d8ab420296ae11a62484e01afabd7e4b717898ea018fb0cb9e6';

COMMENT ON VIEW "__qti"."__stored_bmspywpib4" IS 'whole view of stored canonical relation 06edce4e8e40715dfa360c0af305630e6a3a64ba7cb9b7691d96fb651458ec30';

COMMENT ON VIEW "__qti"."__stored_2q7wgn6nfq" IS 'whole view of stored canonical relation 0f16e6a07d2f98ee4d3bbff8fc637fb6a71df9f2a1160c62de09bf7ef497b631';

COMMENT ON VIEW "__qti"."__stored_hwkjqynmb2" IS 'whole view of stored canonical relation 12f87b56f6f6b9dd41cc54798f607635755194e0815ea5c547408938dd8fb50a';

COMMENT ON VIEW "__qti"."__stored_ebgbu7rnvz" IS 'whole view of stored canonical relation 1bbfb69f861839e454d463f291f9ea1a5270f3f3f8d87748bdc5cce5b94464a6';

COMMENT ON VIEW "__qti"."__stored_qlo4rpkk7n" IS 'whole view of stored canonical relation 1d925233b6cd6a2e6b5f0047598f09a35bf316a6804fdc5601a461f44239bedf';

COMMENT ON VIEW "__qti"."__stored_ystmvx4qjr" IS 'whole view of stored canonical relation 215413077832795e40f73f6da713943995f5ca0f25f5a837fea9967068e37f79';

COMMENT ON VIEW "__qti"."__stored_tagwurwaqy" IS 'whole view of stored canonical relation 22150a6c10b13d9d5f4ec6406d0adb734bc845872ac6ff83cfbcbc89bc073458';

COMMENT ON VIEW "__qti"."__stored_viync54oke" IS 'whole view of stored canonical relation 26b2c3ec0355225565c75631ca8c8877e9260b776a771ecbe2907c0d8f8fe316';

COMMENT ON VIEW "__qti"."__stored_iaiuhrj2zc" IS 'whole view of stored canonical relation 2777586cb62e2c49e5a4912d095dcbf2c1e259860ae14f16b98a1d282250f23c';

COMMENT ON VIEW "__qti"."__stored_gyn6qo7kbz" IS 'whole view of stored canonical relation 2aeb325e965103f88475801e9b36ad9f7e927f8f76180f29e8c105c6830ed0b9';

COMMENT ON VIEW "__qti"."__stored_fefp3mnghw" IS 'whole view of stored canonical relation 2c3e5202a15befbc16259d0f0c01a022a81dc4665f2e07a4fa5ec26fe54f1771';

COMMENT ON VIEW "__qti"."__stored_25gf3eftuq" IS 'whole view of stored canonical relation 2ddac3b7d00307cb617a174b27e0df30c93bbd1d17ee5eb96209bc443e8fec61';

COMMENT ON VIEW "__qti"."__stored_jcqvjp37gz" IS 'whole view of stored canonical relation 321941fed95feb040929869aaa7b864629dfee5714692fb9488eb754e318bf97';

COMMENT ON VIEW "__qti"."__stored_olgx3o2jxa" IS 'whole view of stored canonical relation 32e938bc9dd988927f5cb9fe048411d4f70ae4ae786b455d8d0009da70538014';

COMMENT ON VIEW "__qti"."__stored_3f7tlp2hwq" IS 'whole view of stored canonical relation 3662e42e0d6bf27da0153b27160ae072c1303ce4c8245c34049771540e059761';

COMMENT ON VIEW "__qti"."__stored_7dedcpfe6y" IS 'whole view of stored canonical relation 3693cf8b6270e9e5039deb36835810bdac05e92cb6d68ae3045567cc5bcad01a';

COMMENT ON VIEW "__qti"."__stored_3jz45gnfz2" IS 'whole view of stored canonical relation 36c730b6bd91bdaa54623eaebb3a647ab93c0394c36623684560f7d460e5a4ea';

COMMENT ON VIEW "__qti"."__stored_czvw5n2use" IS 'whole view of stored canonical relation 38125b4d203fab97873c679cf76f578cbf7da302989522b3e2b882b44d227499';

COMMENT ON VIEW "__qti"."__stored_dtefv6rrmr" IS 'whole view of stored canonical relation 3a66ee8f2a5efd409f7a3912a8dba161b7fdd0ab1a25187b40c4cc62f1ba688a';

COMMENT ON VIEW "__qti"."__stored_yttjmwnkr5" IS 'whole view of stored canonical relation 3a7da3bccedf089e8035f14efb10b2f10c0e24279a6a68c472b4e9fe95afe51a';

COMMENT ON VIEW "__qti"."__stored_acsx3dryza" IS 'whole view of stored canonical relation 3b591f693f9e7467cacbfbc0f77a3e28fb598beabe192dcf251203cf9509867e';

COMMENT ON VIEW "__qti"."__stored_wk3gebvtqr" IS 'whole view of stored canonical relation 3c30e43c9cf04355821d58daa9b8dc1f0b8243bbfdadb3a5f9dd38d8139af7da';

COMMENT ON VIEW "__qti"."__stored_t6hf4vdxgr" IS 'whole view of stored canonical relation 3df975311219c4ef0200b03f6206b51eca72bcd0ea7c0d34d5c8a1b410b3de46';

COMMENT ON VIEW "__qti"."__stored_cgvz44hy3p" IS 'whole view of stored canonical relation 3e6cf96e2e5fcf939c5d99de12138641b8a4e987f34b2d7b9a320b429c0fae59';

COMMENT ON VIEW "__qti"."__stored_6yknthxfwb" IS 'whole view of stored canonical relation 426957ebe937a956d2fb82039ce07526cbaaf0c16dffefe6cd7ed0746a58a1a7';

COMMENT ON VIEW "__qti"."__stored_uoxaij3xkr" IS 'whole view of stored canonical relation 4344d06a850e5a667df4a83eab7c1d6d54afb28c9d91d225fbfa42a53e9b9dde';

COMMENT ON VIEW "__qti"."__stored_yuygdnx6dy" IS 'whole view of stored canonical relation 43ba29ead5da9f9b054ebeda8445b04f0c321c091c8ed204db4a761164de7fef';

COMMENT ON VIEW "__qti"."__stored_gpicfpatap" IS 'whole view of stored canonical relation 467be014f55a774b282a225e5f5fec07da594ba248f908c940e2ce3fc6988ccd';

COMMENT ON VIEW "__qti"."__stored_d5i4b6yibi" IS 'whole view of stored canonical relation 48fc604b01068878744aedbcdcf0b7879109c26689b097e1dbf0dddacd83b2d9';

COMMENT ON VIEW "__qti"."__stored_jpytipycue" IS 'whole view of stored canonical relation 49d55b2f3172252e09010499d43c3f10fb52a1ba0bf3eeb7719deb3af75abd5b';

COMMENT ON VIEW "__qti"."__stored_nuv7znsmmy" IS 'whole view of stored canonical relation 4b30ef0622f71c3c4d74bf06f6db3783d1a3eb4084f6dff764654370982813d7';

COMMENT ON VIEW "__qti"."__stored_ix35ydk66p" IS 'whole view of stored canonical relation 4b3beb45b390e03efebd001ca3f5ccf1265b73953122f5d911fd3653e72b0d05';

COMMENT ON VIEW "__qti"."__stored_4y3afkws6x" IS 'whole view of stored canonical relation 4dc17a03eba7a1009093f0700b7df1d2baa679618023c96cfb7b351e82d38d68';

COMMENT ON VIEW "__qti"."__stored_56oh5su7hm" IS 'whole view of stored canonical relation 4eb5ddb33d7c2b168a9a2a41d5f02fc95af410efaa495719383c41e4d5f9e68b';

COMMENT ON VIEW "__qti"."__stored_qf5voz5ani" IS 'whole view of stored canonical relation 5019c8a3c899b95cf756e048afd5f3be975bd4c84353df0de3ad6b975a54a32a';

COMMENT ON VIEW "__qti"."__stored_tq3eoqwzmq" IS 'whole view of stored canonical relation 5533d0df5ee6e867542ab5f9dad9ac01faf792314000335537eb2773aaf9a0b0';

COMMENT ON VIEW "__qti"."__stored_n3felxzrpq" IS 'whole view of stored canonical relation 5699c3fd2b5259dea27712fd04fb3b77af188eb90a80725b7f5abb929456ddbf';

COMMENT ON VIEW "__qti"."__stored_pptrmeceo2" IS 'whole view of stored canonical relation 58bf42d6ad626b09f6a4450363d7ed568754d4e96e8adf9f14a11d301611b071';

COMMENT ON VIEW "__qti"."__stored_ru6chmpaun" IS 'whole view of stored canonical relation 5b0f3bd3b07e545dff2863480aa6b27b49fb25321213d88c857d6d30802c5c58';

COMMENT ON VIEW "__qti"."__stored_x53k3kjcsp" IS 'whole view of stored canonical relation 5c2780ff2138fad04ffd7f596ed06e7e5c212d31e95b616810992b487f11abe5';

COMMENT ON VIEW "__qti"."__stored_gpy3qw2s6t" IS 'whole view of stored canonical relation 5c62b8eece61a4ee338ac344b77a3061d085dbc9ede12982e349fc53ade1d97a';

COMMENT ON VIEW "__qti"."__stored_lwcourrqr7" IS 'whole view of stored canonical relation 61f795fa2ffd880f13483f7a98c2bb05dd17dfa30fd048b150d856867edbde3e';

COMMENT ON VIEW "__qti"."__stored_j3fj6mkbsz" IS 'whole view of stored canonical relation 62d386bae7aba6a2777ef66087d3fd385e19686ee5f93098d610c0ac754f16de';

COMMENT ON VIEW "__qti"."__stored_pddtlj4ffb" IS 'whole view of stored canonical relation 63109060b7613d4b6234e35f5c60c482dcfe46c5755302b3817eee13772fb00c';

COMMENT ON VIEW "__qti"."__stored_br63gulogd" IS 'whole view of stored canonical relation 6393000cc611df4a2726c83fd1722f8addbad886bbdb5fb434092c34ff834fe5';

COMMENT ON VIEW "__qti"."__stored_qgxbabpqyl" IS 'whole view of stored canonical relation 65c09a5b1b7bc0ff82a72dd2d224af4c9c20fa48d8b3b0ed9e10680677a0b214';

COMMENT ON VIEW "__qti"."__stored_fiar3ngphs" IS 'whole view of stored canonical relation 6662694bdbeeeb806b0d2b4fa8ed017ed610f72fb17f0fe6257dc349e0c9b4f9';

COMMENT ON VIEW "__qti"."__stored_acrdsyfvtu" IS 'whole view of stored canonical relation 6d01082c4fa00acb4e4d3c60896f9bbea03d5689f1c18278cf3b155d87528944';

COMMENT ON VIEW "__qti"."__stored_dsmi5gzeqy" IS 'whole view of stored canonical relation 6fa46957777dba8c13cefd720ba23b81dcb7f30bbb062f48a11ec0c9190d0e55';

COMMENT ON VIEW "__qti"."__stored_bsskixlud2" IS 'whole view of stored canonical relation 70e5c5158330258db3999320983146a7fe41f988313973caa82b67aa84cf00ae';

COMMENT ON VIEW "__qti"."__stored_svdgpx2nuc" IS 'whole view of stored canonical relation 7308b4e6c618e85c9d964ceec4695a368c7c1a9fc560c42b755f447df41d38d8';

COMMENT ON VIEW "__qti"."__stored_i55fjwngos" IS 'whole view of stored canonical relation 74b01358cebfe81eb08419f6857ec43dbfc97cb469bd9f025200b60b35676008';

COMMENT ON VIEW "__qti"."__stored_wceradkc7d" IS 'whole view of stored canonical relation 7732d1c56d812dab433e8bde82cca006d19b3e942ad838faa9bbf0c3b9669222';

COMMENT ON VIEW "__qti"."__stored_5afu6a35q2" IS 'whole view of stored canonical relation 781e5b6c122c07107c0db5cac54d5f630c1649a017086f9e8af0f5143347f562';

COMMENT ON VIEW "__qti"."__stored_oqrnsx3v24" IS 'whole view of stored canonical relation 79e45c1154a83e1fa3ed27788e77e2bdad63d5482ae477df330864df6391bf68';

COMMENT ON VIEW "__qti"."__stored_snozu5f6b4" IS 'whole view of stored canonical relation 7affc07c2e7d7643c306b12da015700ac1492c5bcfba8b99c0ca7e0c16fa3222';

COMMENT ON VIEW "__qti"."__stored_hcznpgkpye" IS 'whole view of stored canonical relation 7c3a65a35e7491b3843d7d5fc02973b0d816c07ddb4ca21eb6381e14037edaaa';

COMMENT ON VIEW "__qti"."__stored_4i6wotgygf" IS 'whole view of stored canonical relation 7ce00aee43f2ad1130fe4f5ec5b24b8245d45b9cb6317c7cee908da1567cc6d1';

COMMENT ON VIEW "__qti"."__stored_u4ogpgjbvd" IS 'whole view of stored canonical relation 7ebb745a78088374e0b3dcf0fd9dabd543b1442e55778b33aa03a5109222d4e8';

COMMENT ON VIEW "__qti"."__stored_mg6tq7gc4m" IS 'whole view of stored canonical relation 80ad780eb562bc45d64200612604bab183e517d0e67d44e99f37b7d12e31abe3';

COMMENT ON VIEW "__qti"."__stored_wkngvgqo6d" IS 'whole view of stored canonical relation 836a6fbca6de385f585793d0426259a69820ad698fe3afb34c108af07ab48212';

COMMENT ON VIEW "__qti"."__stored_v5vpf3r2rq" IS 'whole view of stored canonical relation 85f681f5050819ff456660d2fabff8b012c62aecd04e2779ff00b657ccfe1577';

COMMENT ON VIEW "__qti"."__stored_3gvgoexz6b" IS 'whole view of stored canonical relation 8ee80ea4b1247a1817489af2d7cd4eaa16b14f0c014729c7542f07d5dcfc5990';

COMMENT ON VIEW "__qti"."__stored_6m6onzopqz" IS 'whole view of stored canonical relation 8f96eaa5d9c3ba9d2b6e7d322b86c46e3a7e70c6787c22ba8cc2c61b683fe38b';

COMMENT ON VIEW "__qti"."__stored_o637uoawmj" IS 'whole view of stored canonical relation 9004d407f11a96323dfcaa9e827a97dda3d3ca0b9609c8df862210cb6dedb695';

COMMENT ON VIEW "__qti"."__stored_5amlpgfrnh" IS 'whole view of stored canonical relation 95de852f4dab69f731fda0d5dc6294237425bcbf7494a4ac4e35a267edccc1e2';

COMMENT ON VIEW "__qti"."__stored_kbrnx6jayy" IS 'whole view of stored canonical relation 97a3b424ad2b28fa07c1c71873c7e34cd038b146a27fc8932c187d6c4467cb1f';

COMMENT ON VIEW "__qti"."__stored_ms74ryrtk6" IS 'whole view of stored canonical relation 9b8d67b14d7c16e7c83379c7a4656d401044d22994d1657845658aa198377938';

COMMENT ON VIEW "__qti"."__stored_pspmw3ayhk" IS 'whole view of stored canonical relation 9d15a37bae1b1e905b203c6896f91196a844be43c374344208ea2bedc5701011';

COMMENT ON VIEW "__qti"."__stored_lkbhpkka2k" IS 'whole view of stored canonical relation 9d970164394e23c2f764c818ea0bf8937d085b919ed32c9b7c4f177923fb3ccb';

COMMENT ON VIEW "__qti"."__stored_kaydjc4zex" IS 'whole view of stored canonical relation 9e935173bba36b53792f5122502bcfb8b587a8927501d9a42eceb1527d4600f2';

COMMENT ON VIEW "__qti"."__stored_tagznsm7du" IS 'whole view of stored canonical relation a1ad24030fccc2adae952351a8fc850d005cabe642ea7d2656b358b360a63262';

COMMENT ON VIEW "__qti"."__stored_diug2uyzex" IS 'whole view of stored canonical relation a48219638f0c072dee1f23e27cb72299139285c671bc0d3f69f04568a29699b7';

COMMENT ON VIEW "__qti"."__stored_ljhe4yc3xz" IS 'whole view of stored canonical relation a9a4ed63bd0577d8204ac7534180293ba83fb34a19de6450b78023be1793b524';

COMMENT ON VIEW "__qti"."__stored_zktk3uxfzw" IS 'whole view of stored canonical relation ad77afb48a3d9a148a8f14164854266869bad25969759167b4bb1cfb7c4e8dce';

COMMENT ON VIEW "__qti"."__stored_dio3qso6oq" IS 'whole view of stored canonical relation ae2ade4a8993f6e8b000269b1961678277631aa380367daf942ba886f58cfa01';

COMMENT ON VIEW "__qti"."__stored_4bjhoipiv4" IS 'whole view of stored canonical relation b051c9dde51c8fd38ceb763fdadd64b0884fa7377d31acc30a295fb3aeb37d0d';

COMMENT ON VIEW "__qti"."__stored_q3noietddv" IS 'whole view of stored canonical relation b128096612493becd72ce8e7dbc7867f185e9d2d8244d773c7d3f86ce5425f98';

COMMENT ON VIEW "__qti"."__stored_lff4rtkbml" IS 'whole view of stored canonical relation b295547da73243fad109834c883a6ccbca83c280475f04d3b2e6eac707a8ef58';

COMMENT ON VIEW "__qti"."__stored_fxenjdg6pv" IS 'whole view of stored canonical relation b6c9abfe741bdd49821e45171efc48a105d89d0caedc8930f4e17ad23a4eb447';

COMMENT ON VIEW "__qti"."__stored_bepirv6qdr" IS 'whole view of stored canonical relation b76a88d0142f243f4e60fee8075b90ee047896337bdc7bac44698010606f2fb6';

COMMENT ON VIEW "__qti"."__stored_vkgtemylpf" IS 'whole view of stored canonical relation b81d023033585f0052da2e628aef4a197222cf54f0adba083db84cda1d321bad';

COMMENT ON VIEW "__qti"."__stored_erjulc6vio" IS 'whole view of stored canonical relation b9523e2409642ef2e63b6abae0456a47a2f461888f5dc402b71e40d6acb3744c';

COMMENT ON VIEW "__qti"."__stored_w3ithivz2m" IS 'whole view of stored canonical relation ba62d629f4d62533aacd9ca71ea18055ed4572d9bc779764abda5d28dc0e0d33';

COMMENT ON VIEW "__qti"."__stored_rwjs2k65uq" IS 'whole view of stored canonical relation becaec3960b6f18ebe3ed05ab51f469561caa0f3cc1ce82138d8e7d15c6a2c11';

COMMENT ON VIEW "__qti"."__stored_33heww6hl3" IS 'whole view of stored canonical relation bf066942ff6dd99d38d4d5fd9042bf4b99950fb443d5eee5cfc7b4bdbf65a69d';

COMMENT ON VIEW "__qti"."__stored_lkgwqxyfyb" IS 'whole view of stored canonical relation bf52c5b50ba7a66bc5a4485ac25773166a5a260d9c913096625d85b216299c61';

COMMENT ON VIEW "__qti"."__stored_byxbd5bpxn" IS 'whole view of stored canonical relation bfb0f5ce41eb28098727046119f1de70c712c1ba2a81d8ac89512f84ed6205e7';

COMMENT ON VIEW "__qti"."__stored_hk52agthoj" IS 'whole view of stored canonical relation c0127b541e7a27f1d655a550d0ca6db8683acae87ac648cb362d9e4ffbb2b5d0';

COMMENT ON VIEW "__qti"."__stored_6sd5pbqa3j" IS 'whole view of stored canonical relation c0babfcc21e98d1548a07f12f2c9add43317cbf57456d7a9da441975ef541ed9';

COMMENT ON VIEW "__qti"."__stored_glhirrj7up" IS 'whole view of stored canonical relation c1c97ad632c2d856c28a5908f2c725b4e2fcab754e6dc4b82219adff48a4fe96';

COMMENT ON VIEW "__qti"."__stored_6pypeuahqs" IS 'whole view of stored canonical relation c2d0ce73089685720e3fc2b494dfef699d3b069c855e81856eae4c16eb9b3fa7';

COMMENT ON VIEW "__qti"."__stored_ejyiydndvh" IS 'whole view of stored canonical relation c3dfd20a2c8c7d49ff161b92d01f012abc7554eef3106cf8e3000652bd7a631f';

COMMENT ON VIEW "__qti"."__stored_fzwr6utc2u" IS 'whole view of stored canonical relation c4ae1eb19ea9552d2fac13e9c9a14b05213d78c708ad96774d8a157c3fd91218';

COMMENT ON VIEW "__qti"."__stored_33ryazdveu" IS 'whole view of stored canonical relation c7610b2bfa523396ffba0edaec44ba99af7a58e49447590113f6c4d34eec6d3f';

COMMENT ON VIEW "__qti"."__stored_j6uvmgvjle" IS 'whole view of stored canonical relation c8f48fc3082fb1532e3fcc1c23329a3b9376a060930269b44f94a961c338e363';

COMMENT ON VIEW "__qti"."__stored_4bpjtxnsmp" IS 'whole view of stored canonical relation cac244d7a8436e4901c00c48d1ab61687724cc77d8715d0750fde69a5b0fa1c0';

COMMENT ON VIEW "__qti"."__stored_g57uvx3bq4" IS 'whole view of stored canonical relation ce1264e2961e14fe810e03299c8926cdfe869dbaf6657e0f0f34b9acbd22ad94';

COMMENT ON VIEW "__qti"."__stored_s6ltncx7h4" IS 'whole view of stored canonical relation cfdcd91a7db9af15b5b7a3ed1aa92db8b23fd5d1c26f74e27fe4adf9da60a615';

COMMENT ON VIEW "__qti"."__stored_xnsr2m2pkm" IS 'whole view of stored canonical relation cffe81e5d77635e4930ade0cf7c6a2e3a5958719bc0671127218fc504453e429';

COMMENT ON VIEW "__qti"."__stored_tayascyihl" IS 'whole view of stored canonical relation d01f684ae29970c20c1dfe99cf0939d9108ee52b802020866921590c7491d417';

COMMENT ON VIEW "__qti"."__stored_raazilpmci" IS 'whole view of stored canonical relation d0b60d9821d3b9bd45ca2a0ca4ee50fc4406234b2b16e27f9447e8f5981f03d6';

COMMENT ON VIEW "__qti"."__stored_dsogdrysuj" IS 'whole view of stored canonical relation d2cc96de162c960d6a595e34709329a308914fda320d4ae9a7d8297aa511f0cc';

COMMENT ON VIEW "__qti"."__stored_myqj25huvw" IS 'whole view of stored canonical relation d2efc2808cd224f6660286b5ab9bc6bc90feb3abc4a332cbbd3387bf3e52e9cd';

COMMENT ON VIEW "__qti"."__stored_lzv6vuqzi4" IS 'whole view of stored canonical relation d6bb36964482df2190cd8bd8e6a1532c7d29228a1203fa94156f3c881c049758';

COMMENT ON VIEW "__qti"."__stored_2jsvckgtpu" IS 'whole view of stored canonical relation d9b73fa5f0d8cde1746b0742b2a141893019be6aa385a4611e7f3b5f79143dfe';

COMMENT ON VIEW "__qti"."__stored_wcrns4o5sr" IS 'whole view of stored canonical relation dbeb82cd91e1cc6ec221dd141272a47485abf971bd5ac4e161a285e2afdba5a8';

COMMENT ON VIEW "__qti"."__stored_gpqylydqoq" IS 'whole view of stored canonical relation dc181b704ede995609c84432e4d7708966784a1c5938dde049efe65293cdce37';

COMMENT ON VIEW "__qti"."__stored_dkgamuax6f" IS 'whole view of stored canonical relation dc1ef3b47225d7717cc877d4cdbf931afacc7af9272ca647e88a27a802b0e2df';

COMMENT ON VIEW "__qti"."__stored_btsqglwqto" IS 'whole view of stored canonical relation dcbcdc026e7513bf16a6999bc90e7d09ac4ce1ca47a34dfacd9e01bbf2417867';

COMMENT ON VIEW "__qti"."__stored_fetdkirxex" IS 'whole view of stored canonical relation dcddb45a45e05c6ffa6de5e6d550b8670d22a1265f77b6b3d544b70c3498e6d8';

COMMENT ON VIEW "__qti"."__stored_qqgg7z74qy" IS 'whole view of stored canonical relation dd68a4e92bfccda9270deec7f01f180496515d92bac0d828e39bb00927a1ccb5';

COMMENT ON VIEW "__qti"."__stored_5rywwepjk6" IS 'whole view of stored canonical relation ddf03b563cd3e4eb779615de907464a483e89a3962d86bd2342c50168213b5c6';

COMMENT ON VIEW "__qti"."__stored_nlem2lw5hf" IS 'whole view of stored canonical relation e210068216ac9240118980c234e7a8f5001b62a296d75c7ea19b1ed187c75fc2';

COMMENT ON VIEW "__qti"."__stored_bc5ihnjtrd" IS 'whole view of stored canonical relation e78f2371ee3d68c5f4ffeb87b67b717e233201a596fef53147661f0f45e6ef31';

COMMENT ON VIEW "__qti"."__stored_grpqap67w2" IS 'whole view of stored canonical relation e98d7927cfa5a0570ecfc87e183a3409c36289cb2e8330501ee2f019d7979487';

COMMENT ON VIEW "__qti"."__stored_kraf3ftpqm" IS 'whole view of stored canonical relation ea95783719040d828282ad6f9d038f1e29451302397ab5d8f4e8719bea10ddd7';

COMMENT ON VIEW "__qti"."__stored_rsf7mdnvit" IS 'whole view of stored canonical relation eba469d030468d6bf67bfeda23306c3b7cdd1326f362bb5835dcc71d0db7bd19';

COMMENT ON VIEW "__qti"."__stored_3lkdsiwyzj" IS 'whole view of stored canonical relation ec8dce2f098ce9be36b814cc9774812e50ec767c121f812a5ffdf38db4b0ee74';

COMMENT ON VIEW "__qti"."__stored_v4oqbpvttq" IS 'whole view of stored canonical relation ecdcacc8748f27acc61df11a85c82e0852b1b298f5a8df4488dabaf5fdca9a04';

COMMENT ON VIEW "__qti"."__stored_g2mvi7bek4" IS 'whole view of stored canonical relation f2d375b05d9c40507d5490aa91a8d6f833d381db4b17e65cd2be0f6dedfe5e29';

COMMENT ON VIEW "__qti"."__stored_i2i23h6ztm" IS 'whole view of stored canonical relation fa1832c3b637b02139fa7edfd84b6b7e3133a3b03494fd970c48185637b0bcfe';

COMMENT ON VIEW "__qti"."__stored_bgcwvcaaed" IS 'whole view of stored canonical relation fe30a6dac01e795019693d561b1ba4388f6c3b738cb42aa4ff880a3c87266e4e';

COMMENT ON VIEW "__qti_views"."__stored_jq7rhwrcz5" IS 'whole view of stored canonical relation 16e67755b45434208227df6c03bb8c24d2e15704cf252eef00fb6b59821bf980';

COMMENT ON VIEW "__qti_views"."__stored_7xdhbjmnie" IS 'whole view of stored canonical relation 17009d46763d34d3121092f8d938ee1ff31611902f71518352cc4b55467b082f';

COMMENT ON VIEW "__qti_views"."__stored_lxlvuaqh7a" IS 'whole view of stored canonical relation 185b9650d72ca8706d537e2eb9a1d4868ce8d1dffd8ec56c06d59b1b2ed801c4';

COMMENT ON VIEW "__qti_views"."__stored_zkbv5ml6gn" IS 'whole view of stored canonical relation 3ee618bd437f3fb376efd3dbb49bb4f7daed0c98c7702877f14bf8df57546835';

COMMENT ON VIEW "__qti_views"."__stored_7iwbwzc2ya" IS 'whole view of stored canonical relation 72b9bc7932b321487da2caf674e21d23d0410b7ed72f748d425425939f4be450';

COMMENT ON VIEW "__qti_views"."__stored_frhwjfgssl" IS 'whole view of stored canonical relation 773d17f14a3dae3a9e774e381e30fe6b67a1fbcd78126e1bcaff46d47ae11da8';

COMMENT ON VIEW "__qti_views"."__stored_7eo5e4agi5" IS 'whole view of stored canonical relation 7f308456cc8f5f7d3ab11a4a75f605390bc0cfa88e1527c0a8c4d40cb22d4245';

COMMENT ON VIEW "__qti_views"."__stored_yzs3ff2zrp" IS 'whole view of stored canonical relation 81ff2f9776fc78800e77b26fed3f62105e80345bf16c53f7fc17d78797a0c0ed';

COMMENT ON VIEW "__qti_views"."__stored_2pwlde37hw" IS 'whole view of stored canonical relation a75ecedd1e1257ee5c596b2e31bbd49bbc71f02a9be498dcafb607f3db49074e';

COMMENT ON VIEW "__qti_views"."__stored_2q6vauzvqv" IS 'whole view of stored canonical relation a80da236a84ebc376fb06c2020d68bd5fc78375babfc421191c3dff40cadf7fb';

COMMENT ON VIEW "__qti_views"."__stored_kbs6sdpo6k" IS 'whole view of stored canonical relation ba46edb6b3ab0903b245c1a72a10660e37c16c4329161cf2c4fece17952ec753';

COMMENT ON VIEW "__qti_views"."__stored_6hhljjv4bi" IS 'whole view of stored canonical relation c1fa94da8e3f5bfd4fe8bf01c253d760b8124d3a46b47eab07696489d766e420';

COMMENT ON VIEW "__qti_views"."__stored_rweegmwjze" IS 'whole view of stored canonical relation dbf8bd78c64a01201e11140c7db6fd22c04e9f9d325d15b73f7dd7f93c18f0f7';

COMMENT ON VIEW "__qti_views"."__stored_w5mzfzxrx2" IS 'whole view of stored canonical relation ee4b14d46e2abf57278d39297078a88071aa8c5c28add4dd8ca858b5a53f5343';
