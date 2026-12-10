CREATE PUBLICATION "__live_lxch3umxkh"
  FOR TABLE "timeback_stored"."document_metadata" ("kind", "identifier", "seq"), "timeback_stored"."document_owner" ("kind", "identifier", "seq"), "qti"."package" ("package"), "qti"."__ledger", "qti"."__ledger_files"
  WITH (publish_generated_columns = stored);

SELECT "r1"."c1"::"qti"."__domain_azhscbpabj" AS "value"
FROM (VALUES (63::bigint), (67::bigint), (60::bigint), (62::bigint), (61::bigint), (4::bigint), (5::bigint), (7::bigint), (0::bigint), (21::bigint), (65::bigint), (18::bigint), (19::bigint), (14::bigint), (9::bigint), (17::bigint), (108::bigint), (20::bigint), (30::bigint), (25::bigint), (48::bigint), (27::bigint), (36::bigint), (110::bigint), (34::bigint), (16::bigint), (15::bigint), (3::bigint), (6::bigint), (12::bigint), (10::bigint), (11::bigint), (69::bigint), (64::bigint), (50::bigint), (73::bigint), (70::bigint), (72::bigint), (68::bigint), (71::bigint), (66::bigint), (8::bigint), (59::bigint), (13::bigint), (1::bigint), (2::bigint), (52::bigint), (96::bigint), (41::bigint), (97::bigint), (119::bigint), (56::bigint), (33::bigint), (121::bigint), (193::bigint), (306::bigint), (181::bigint), (117::bigint), (22::bigint), (92::bigint), (45::bigint), (46::bigint), (31::bigint), (75::bigint), (74::bigint), (28::bigint), (44::bigint), (29::bigint), (32::bigint) OFFSET 0) AS "r1"("c1");

SELECT "r2"."c1"::"qti"."__text_sac6h6c6eh" AS "value"
FROM (VALUES ('http://www.imsglobal.org/xsd/imsqtiasi_v3p0'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_extensionv1p2'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imscsmd_v1p1'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0drd_v1p0'::"pg_catalog"."text"), ('http://ltsc.ieee.org/xsd/LOM'::"pg_catalog"."text"), ('http://www.w3.org/1998/Math/MathML'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/imsqti_metadata_v3p0'::"pg_catalog"."text"), ('http://www.w3.org/2001/10/synthesis'::"pg_catalog"."text"), ('http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0'::"pg_catalog"."text"), ('http://www.w3.org/2001/XInclude'::"pg_catalog"."text") OFFSET 0) AS "r2"("c1");

CREATE ROLE :"timeback__reader" NOLOGIN;

GRANT :"timeback__reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback__timeback_reader_app" LOGIN NOINHERIT;

GRANT :"timeback__timeback_reader_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback__timeback_writer_app" LOGIN NOINHERIT;

GRANT :"timeback__timeback_writer_app" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"timeback__writer" NOLOGIN;

GRANT :"timeback__writer" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"__live_lxch3umxkh" LOGIN NOINHERIT;

GRANT :"__live_lxch3umxkh" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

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

CREATE VIEW "__qti_zik7jovgsm"."__stored_etqbv7tftq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_XTNY7QXYE4"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_XTNY7QXYE4"."kind" + 1]::"pg_catalog"."text", "__STORED_XTNY7QXYE4"."package", "__STORED_XTNY7QXYE4"."path", "__STORED_XTNY7QXYE4"."start", "__STORED_XTNY7QXYE4"."value", "__STORED_XTNY7QXYE4"."value_digest"
FROM "qti"."__stored_xtny7qxye4" AS "__STORED_XTNY7QXYE4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_47te7pgump" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_7ZNT2XIQOR"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_7ZNT2XIQOR"."kind" + 1]::"pg_catalog"."text", "__STORED_7ZNT2XIQOR"."package", "__STORED_7ZNT2XIQOR"."path", "__STORED_7ZNT2XIQOR"."start", "__STORED_7ZNT2XIQOR"."value", "__STORED_7ZNT2XIQOR"."value_digest"
FROM "qti"."__stored_7znt2xiqor" AS "__STORED_7ZNT2XIQOR";

CREATE VIEW "__qti_zik7jovgsm"."__stored_b2r2wzcz5e" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_5LZ5UNY75B"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5LZ5UNY75B"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_5LZ5UNY75B"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5LZ5UNY75B"."attribute" + 1]::"pg_catalog"."text", "__STORED_5LZ5UNY75B"."bytes", "__STORED_5LZ5UNY75B"."identifier", "__STORED_5LZ5UNY75B"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5LZ5UNY75B"."kind" + 1]::"pg_catalog"."text", "__STORED_5LZ5UNY75B"."package", "__STORED_5LZ5UNY75B"."path", "__STORED_5LZ5UNY75B"."start"
FROM "qti"."__stored_5lz5uny75b" AS "__STORED_5LZ5UNY75B";

CREATE VIEW "__qti_zik7jovgsm"."__stored_i6b2ux33ux" ("assembly", "instance", "owner", "package", "path", "source", "start", "target") AS
SELECT "__STORED_WXHV7FKDJH"."assembly", "__STORED_WXHV7FKDJH"."instance", "__STORED_WXHV7FKDJH"."owner", "__STORED_WXHV7FKDJH"."package", "__STORED_WXHV7FKDJH"."path", "__STORED_WXHV7FKDJH"."source", "__STORED_WXHV7FKDJH"."start", "__STORED_WXHV7FKDJH"."target"
FROM "qti"."__stored_wxhv7fkdjh" AS "__STORED_WXHV7FKDJH";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vy5ojmskre" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_6PSP6T6PYJ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6PSP6T6PYJ"."kind" + 1]::"pg_catalog"."text", "__STORED_6PSP6T6PYJ"."package", "__STORED_6PSP6T6PYJ"."path", "__STORED_6PSP6T6PYJ"."start", "__STORED_6PSP6T6PYJ"."value", "__STORED_6PSP6T6PYJ"."value_digest"
FROM "qti"."__stored_6psp6t6pyj" AS "__STORED_6PSP6T6PYJ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_dqpjtyaitp" ("end", "owner", "package", "path", "start") AS
SELECT "__STORED_PK6HN7UW3O"."end", "__STORED_PK6HN7UW3O"."owner", "__STORED_PK6HN7UW3O"."package", "__STORED_PK6HN7UW3O"."path", "__STORED_PK6HN7UW3O"."start"
FROM "qti"."__stored_pk6hn7uw3o" AS "__STORED_PK6HN7UW3O";

CREATE VIEW "__qti_zik7jovgsm"."__stored_wvykvb3c4p" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_6M2327AIQC"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6M2327AIQC"."kind" + 1]::"pg_catalog"."text", "__STORED_6M2327AIQC"."package", "__STORED_6M2327AIQC"."path", "__STORED_6M2327AIQC"."start", "__STORED_6M2327AIQC"."value", "__STORED_6M2327AIQC"."value_digest"
FROM "qti"."__stored_6m2327aiqc" AS "__STORED_6M2327AIQC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_fnq4btm2pb" ("package", "path") AS
SELECT "__STORED_ZYCOAFOYCH"."package", "__STORED_ZYCOAFOYCH"."path"
FROM "qti"."__stored_zycoafoych" AS "__STORED_ZYCOAFOYCH";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jptrzen7ku" ("package", "path", "start") AS
SELECT "__STORED_MWAWQRXHG4"."package", "__STORED_MWAWQRXHG4"."path", "__STORED_MWAWQRXHG4"."start"
FROM "qti"."__stored_mwawqrxhg4" AS "__STORED_MWAWQRXHG4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_35giqn62ev" ("key", "package", "path", "start") AS
SELECT "__STORED_RRLFTQQ5A3"."key", "__STORED_RRLFTQQ5A3"."package", "__STORED_RRLFTQQ5A3"."path", "__STORED_RRLFTQQ5A3"."start"
FROM "qti"."__stored_rrlftqq5a3" AS "__STORED_RRLFTQQ5A3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_pm2mcvnnfr" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_YTKKZ7D2ND"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_YTKKZ7D2ND"."kind" + 1]::"pg_catalog"."text", "__STORED_YTKKZ7D2ND"."package", "__STORED_YTKKZ7D2ND"."path", "__STORED_YTKKZ7D2ND"."start", "__STORED_YTKKZ7D2ND"."value", "__STORED_YTKKZ7D2ND"."value_digest"
FROM "qti"."__stored_ytkkz7d2nd" AS "__STORED_YTKKZ7D2ND";

CREATE VIEW "__qti_zik7jovgsm"."__stored_honhn6kygw" ("fragment", "package", "path", "start") AS
SELECT "__STORED_OTOLWWV67P"."fragment", "__STORED_OTOLWWV67P"."package", "__STORED_OTOLWWV67P"."path", "__STORED_OTOLWWV67P"."start"
FROM "qti"."__stored_otolwwv67p" AS "__STORED_OTOLWWV67P";

CREATE VIEW "__qti_zik7jovgsm"."__stored_nbmkm645oz" ("owner", "package", "path", "first", "last") AS
SELECT "__STORED_VWLZXZQB6F"."owner", "__STORED_VWLZXZQB6F"."package", "__STORED_VWLZXZQB6F"."path", "__STORED_VWLZXZQB6F"."first", "__STORED_VWLZXZQB6F"."last"
FROM "qti"."__stored_vwlzxzqb6f" AS "__STORED_VWLZXZQB6F";

CREATE VIEW "__qti_zik7jovgsm"."__stored_gnautfi5sc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_PJ4M6NXJUZ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_PJ4M6NXJUZ"."kind" + 1]::"pg_catalog"."text", "__STORED_PJ4M6NXJUZ"."package", "__STORED_PJ4M6NXJUZ"."path", "__STORED_PJ4M6NXJUZ"."start", "__STORED_PJ4M6NXJUZ"."value", "__STORED_PJ4M6NXJUZ"."value_digest"
FROM "qti"."__stored_pj4m6nxjuz" AS "__STORED_PJ4M6NXJUZ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_q4q6hujvd2" ("package", "path", "selection", "start") AS
SELECT "__STORED_4ZRWY2SARR"."package", "__STORED_4ZRWY2SARR"."path", "__STORED_4ZRWY2SARR"."selection", "__STORED_4ZRWY2SARR"."start"
FROM "qti"."__stored_4zrwy2sarr" AS "__STORED_4ZRWY2SARR";

CREATE VIEW "__qti_zik7jovgsm"."__stored_aaygjcaaub" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_6IHQUS2MDF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6IHQUS2MDF"."kind" + 1]::"pg_catalog"."text", "__STORED_6IHQUS2MDF"."package", "__STORED_6IHQUS2MDF"."path", "__STORED_6IHQUS2MDF"."start", "__STORED_6IHQUS2MDF"."value", "__STORED_6IHQUS2MDF"."value_digest"
FROM "qti"."__stored_6ihqus2mdf" AS "__STORED_6IHQUS2MDF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_twyt2eedca" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_CWXJDEUTAL"."assembly", "__STORED_CWXJDEUTAL"."instance", "__STORED_CWXJDEUTAL"."package", "__STORED_CWXJDEUTAL"."path", "__STORED_CWXJDEUTAL"."start"
FROM "qti"."__stored_cwxjdeutal" AS "__STORED_CWXJDEUTAL";

CREATE VIEW "__qti_zik7jovgsm"."__stored_cwjnfzmlkt" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_K3IHF2Z5BP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_K3IHF2Z5BP"."kind" + 1]::"pg_catalog"."text", "__STORED_K3IHF2Z5BP"."package", "__STORED_K3IHF2Z5BP"."path", "__STORED_K3IHF2Z5BP"."start", "__STORED_K3IHF2Z5BP"."value", "__STORED_K3IHF2Z5BP"."value_digest"
FROM "qti"."__stored_k3ihf2z5bp" AS "__STORED_K3IHF2Z5BP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_dpmyxkokpd" ("at", "package", "path", "start") AS
SELECT "__STORED_AJWEL2F7I7"."at", "__STORED_AJWEL2F7I7"."package", "__STORED_AJWEL2F7I7"."path", "__STORED_AJWEL2F7I7"."start"
FROM "qti"."__stored_ajwel2f7i7" AS "__STORED_AJWEL2F7I7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_qv2ke7em6v" ("package", "parent", "path") AS
SELECT "__STORED_QGB3ID476Q"."package", "__STORED_QGB3ID476Q"."parent", "__STORED_QGB3ID476Q"."path"
FROM "qti"."__stored_qgb3id476q" AS "__STORED_QGB3ID476Q";

CREATE VIEW "__qti_zik7jovgsm"."__stored_c2heunxjyu" ("cell", "own", "own_name", "package", "passes", "passes_name", "path", "start", "state", "state_name") AS
SELECT "__STORED_D43PU4GZVC"."cell", "__STORED_D43PU4GZVC"."own", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_D43PU4GZVC"."own" + 1]::"pg_catalog"."text", "__STORED_D43PU4GZVC"."package", "__STORED_D43PU4GZVC"."passes", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_D43PU4GZVC"."passes" + 1]::"pg_catalog"."text", "__STORED_D43PU4GZVC"."path", "__STORED_D43PU4GZVC"."start", "__STORED_D43PU4GZVC"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_D43PU4GZVC"."state" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_d43pu4gzvc" AS "__STORED_D43PU4GZVC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ddv4jczmi7" ("assembly", "instance", "package", "part") AS
SELECT "__STORED_XEPTAGZTJ4"."assembly", "__STORED_XEPTAGZTJ4"."instance", "__STORED_XEPTAGZTJ4"."package", "__STORED_XEPTAGZTJ4"."part"
FROM "qti"."__stored_xeptagztj4" AS "__STORED_XEPTAGZTJ4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_cjxgesq7kl" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_T6P36S4C3M"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_T6P36S4C3M"."kind" + 1]::"pg_catalog"."text", "__STORED_T6P36S4C3M"."package", "__STORED_T6P36S4C3M"."path", "__STORED_T6P36S4C3M"."start", "__STORED_T6P36S4C3M"."value", "__STORED_T6P36S4C3M"."value_digest"
FROM "qti"."__stored_t6p36s4c3m" AS "__STORED_T6P36S4C3M";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bp57rtnmr6" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_XRCF4ZD43A"."assembly", "__STORED_XRCF4ZD43A"."identifier", "__STORED_XRCF4ZD43A"."instance", "__STORED_XRCF4ZD43A"."package", "__STORED_XRCF4ZD43A"."path", "__STORED_XRCF4ZD43A"."start"
FROM "qti"."__stored_xrcf4zd43a" AS "__STORED_XRCF4ZD43A";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2tq4ofq6ss" ("package", "path", "ref", "start", "template") AS
SELECT "__STORED_ORG2QWBTNC"."package", "__STORED_ORG2QWBTNC"."path", "__STORED_ORG2QWBTNC"."ref", "__STORED_ORG2QWBTNC"."start", "__STORED_ORG2QWBTNC"."template"
FROM "qti"."__stored_org2qwbtnc" AS "__STORED_ORG2QWBTNC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2jua37qxhu" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_BFPUIWTBRA"."assembly", "__STORED_BFPUIWTBRA"."instance", "__STORED_BFPUIWTBRA"."operator", "__STORED_BFPUIWTBRA"."package", "__STORED_BFPUIWTBRA"."path"
FROM "qti"."__stored_bfpuiwtbra" AS "__STORED_BFPUIWTBRA";

CREATE VIEW "__qti_zik7jovgsm"."__stored_4szzgzy3yy" ("identifier", "package", "path", "start") AS
SELECT "__STORED_MRCPU7EQKC"."identifier", "__STORED_MRCPU7EQKC"."package", "__STORED_MRCPU7EQKC"."path", "__STORED_MRCPU7EQKC"."start"
FROM "qti"."__stored_mrcpu7eqkc" AS "__STORED_MRCPU7EQKC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_e5yolpmgrq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_5WWZZ4N7JQ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5WWZZ4N7JQ"."kind" + 1]::"pg_catalog"."text", "__STORED_5WWZZ4N7JQ"."package", "__STORED_5WWZZ4N7JQ"."path", "__STORED_5WWZZ4N7JQ"."start", "__STORED_5WWZZ4N7JQ"."value", "__STORED_5WWZZ4N7JQ"."value_digest"
FROM "qti"."__stored_5wwzz4n7jq" AS "__STORED_5WWZZ4N7JQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_tjpzoj23sh" ("instance", "package", "path") AS
SELECT "__STORED_WFSWC2Y34Y"."instance", "__STORED_WFSWC2Y34Y"."package", "__STORED_WFSWC2Y34Y"."path"
FROM "qti"."__stored_wfswc2y34y" AS "__STORED_WFSWC2Y34Y";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jkouokks4g" ("identifier", "package", "path", "ref", "start") AS
SELECT "__STORED_EL2B7S5442"."identifier", "__STORED_EL2B7S5442"."package", "__STORED_EL2B7S5442"."path", "__STORED_EL2B7S5442"."ref", "__STORED_EL2B7S5442"."start"
FROM "qti"."__stored_el2b7s5442" AS "__STORED_EL2B7S5442";

CREATE VIEW "__qti_zik7jovgsm"."__stored_mcxp4bj5re" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VIEKLKCTNN"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_VIEKLKCTNN"."kind" + 1]::"pg_catalog"."text", "__STORED_VIEKLKCTNN"."package", "__STORED_VIEKLKCTNN"."path", "__STORED_VIEKLKCTNN"."start", "__STORED_VIEKLKCTNN"."value", "__STORED_VIEKLKCTNN"."value_digest"
FROM "qti"."__stored_vieklkctnn" AS "__STORED_VIEKLKCTNN";

CREATE VIEW "__qti_zik7jovgsm"."__stored_tzdmrqr7ae" ("package", "path", "start") AS
SELECT "__STORED_X3YE4FSXXP"."package", "__STORED_X3YE4FSXXP"."path", "__STORED_X3YE4FSXXP"."start"
FROM "qti"."__stored_x3ye4fsxxp" AS "__STORED_X3YE4FSXXP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_twh2jdd6lc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_2J3JXQRMB6"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2J3JXQRMB6"."kind" + 1]::"pg_catalog"."text", "__STORED_2J3JXQRMB6"."package", "__STORED_2J3JXQRMB6"."path", "__STORED_2J3JXQRMB6"."start", "__STORED_2J3JXQRMB6"."value", "__STORED_2J3JXQRMB6"."value_digest"
FROM "qti"."__stored_2j3jxqrmb6" AS "__STORED_2J3JXQRMB6";

CREATE VIEW "__qti_zik7jovgsm"."__stored_332gy6eruc" ("at", "cell", "package", "path") AS
SELECT "__STORED_RLNSOA2TQQ"."at", "__STORED_RLNSOA2TQQ"."cell", "__STORED_RLNSOA2TQQ"."package", "__STORED_RLNSOA2TQQ"."path"
FROM "qti"."__stored_rlnsoa2tqq" AS "__STORED_RLNSOA2TQQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_h4fu4b6rot" ("assembly", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_K5ZRFAYUJS"."assembly", "__STORED_K5ZRFAYUJS"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_K5ZRFAYUJS"."attribute" + 1]::"pg_catalog"."text", "__STORED_K5ZRFAYUJS"."before", "__STORED_K5ZRFAYUJS"."identifier", "__STORED_K5ZRFAYUJS"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_K5ZRFAYUJS"."kind" + 1]::"pg_catalog"."text", "__STORED_K5ZRFAYUJS"."package", "__STORED_K5ZRFAYUJS"."path", "__STORED_K5ZRFAYUJS"."start"
FROM "qti"."__stored_k5zrfayujs" AS "__STORED_K5ZRFAYUJS";

CREATE VIEW "__qti_zik7jovgsm"."__stored_zlgspvuhwq" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_3VWKIHVLWI"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3VWKIHVLWI"."kind" + 1]::"pg_catalog"."text", "__STORED_3VWKIHVLWI"."package", "__STORED_3VWKIHVLWI"."path", "__STORED_3VWKIHVLWI"."start", "__STORED_3VWKIHVLWI"."value", "__STORED_3VWKIHVLWI"."value_digest"
FROM "qti"."__stored_3vwkihvlwi" AS "__STORED_3VWKIHVLWI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_nrufwdm4me" ("package", "path", "start", "value") AS
SELECT "__STORED_4C7LVMUDOM"."package", "__STORED_4C7LVMUDOM"."path", "__STORED_4C7LVMUDOM"."start", "__STORED_4C7LVMUDOM"."value"
FROM "qti"."__stored_4c7lvmudom" AS "__STORED_4C7LVMUDOM";

CREATE VIEW "__qti_zik7jovgsm"."__stored_gw4676jhp6" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_EM75QBIRO2"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_EM75QBIRO2"."kind" + 1]::"pg_catalog"."text", "__STORED_EM75QBIRO2"."package", "__STORED_EM75QBIRO2"."path", "__STORED_EM75QBIRO2"."start", "__STORED_EM75QBIRO2"."value", "__STORED_EM75QBIRO2"."value_digest"
FROM "qti"."__stored_em75qbiro2" AS "__STORED_EM75QBIRO2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_7xyks4stac" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_BUYPJVPB45"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_BUYPJVPB45"."kind" + 1]::"pg_catalog"."text", "__STORED_BUYPJVPB45"."package", "__STORED_BUYPJVPB45"."path", "__STORED_BUYPJVPB45"."start", "__STORED_BUYPJVPB45"."value", "__STORED_BUYPJVPB45"."value_digest"
FROM "qti"."__stored_buypjvpb45" AS "__STORED_BUYPJVPB45";

CREATE VIEW "__qti_zik7jovgsm"."__stored_lszp3xls7d" ("package", "path", "start") AS
SELECT "__STORED_HF2GNPDV7A"."package", "__STORED_HF2GNPDV7A"."path", "__STORED_HF2GNPDV7A"."start"
FROM "qti"."__stored_hf2gnpdv7a" AS "__STORED_HF2GNPDV7A";

CREATE VIEW "__qti_zik7jovgsm"."__stored_hvlygqp3ct" ("package", "path", "start") AS
SELECT "__STORED_3UHJNHDQGB"."package", "__STORED_3UHJNHDQGB"."path", "__STORED_3UHJNHDQGB"."start"
FROM "qti"."__stored_3uhjnhdqgb" AS "__STORED_3UHJNHDQGB";

CREATE VIEW "__qti_zik7jovgsm"."__stored_c5syodv3de" ("assembly", "end", "instance", "package", "parent", "path", "site", "site_document") AS
SELECT "__STORED_4JZR2EVYAG"."assembly", "__STORED_4JZR2EVYAG"."end", "__STORED_4JZR2EVYAG"."instance", "__STORED_4JZR2EVYAG"."package", "__STORED_4JZR2EVYAG"."parent", "__STORED_4JZR2EVYAG"."path", "__STORED_4JZR2EVYAG"."site", "__STORED_4JZR2EVYAG"."site_document"
FROM "qti"."__stored_4jzr2evyag" AS "__STORED_4JZR2EVYAG";

CREATE VIEW "__qti_zik7jovgsm"."__stored_e7pzbuhl63" ("package", "path", "start") AS
SELECT "__STORED_JET6ELR6XE"."package", "__STORED_JET6ELR6XE"."path", "__STORED_JET6ELR6XE"."start"
FROM "qti"."__stored_jet6elr6xe" AS "__STORED_JET6ELR6XE";

CREATE VIEW "__qti_zik7jovgsm"."__stored_lxxde5gnfm" ("assembly", "instance", "named", "package", "point", "point_end", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_KEP5HNH2IC"."assembly", "__STORED_KEP5HNH2IC"."instance", "__STORED_KEP5HNH2IC"."named", "__STORED_KEP5HNH2IC"."package", "__STORED_KEP5HNH2IC"."point", "__STORED_KEP5HNH2IC"."point_end", "__STORED_KEP5HNH2IC"."start", "__STORED_KEP5HNH2IC"."target_end", "__STORED_KEP5HNH2IC"."target_instance", "__STORED_KEP5HNH2IC"."target_path"
FROM "qti"."__stored_kep5hnh2ic" AS "__STORED_KEP5HNH2IC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_y2dkltfj2o" ("owner", "package", "path") AS
SELECT "__STORED_7UOIBGDQXJ"."owner", "__STORED_7UOIBGDQXJ"."package", "__STORED_7UOIBGDQXJ"."path"
FROM "qti"."__stored_7uoibgdqxj" AS "__STORED_7UOIBGDQXJ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2eg5dkz7vh" ("assembly", "instance", "package", "path", "section") AS
SELECT "__STORED_K3QNPFOCQT"."assembly", "__STORED_K3QNPFOCQT"."instance", "__STORED_K3QNPFOCQT"."package", "__STORED_K3QNPFOCQT"."path", "__STORED_K3QNPFOCQT"."section"
FROM "qti"."__stored_k3qnpfocqt" AS "__STORED_K3QNPFOCQT";

CREATE VIEW "__qti_zik7jovgsm"."__stored_eqpinrs72y" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VNJJTWKSX5"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_VNJJTWKSX5"."kind" + 1]::"pg_catalog"."text", "__STORED_VNJJTWKSX5"."package", "__STORED_VNJJTWKSX5"."path", "__STORED_VNJJTWKSX5"."start", "__STORED_VNJJTWKSX5"."value", "__STORED_VNJJTWKSX5"."value_digest"
FROM "qti"."__stored_vnjjtwksx5" AS "__STORED_VNJJTWKSX5";

CREATE VIEW "__qti_zik7jovgsm"."__stored_wdgljm4rty" ("package", "path", "section", "start") AS
SELECT "__STORED_5U7B7HSARF"."package", "__STORED_5U7B7HSARF"."path", "__STORED_5U7B7HSARF"."section", "__STORED_5U7B7HSARF"."start"
FROM "qti"."__stored_5u7b7hsarf" AS "__STORED_5U7B7HSARF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_7hw2wgye42" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_SSEWQGWKMK"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_SSEWQGWKMK"."kind" + 1]::"pg_catalog"."text", "__STORED_SSEWQGWKMK"."package", "__STORED_SSEWQGWKMK"."path", "__STORED_SSEWQGWKMK"."start", "__STORED_SSEWQGWKMK"."value", "__STORED_SSEWQGWKMK"."value_digest"
FROM "qti"."__stored_ssewqgwkmk" AS "__STORED_SSEWQGWKMK";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2typq2frud" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_DWZ3THHRM3"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_DWZ3THHRM3"."kind" + 1]::"pg_catalog"."text", "__STORED_DWZ3THHRM3"."package", "__STORED_DWZ3THHRM3"."path", "__STORED_DWZ3THHRM3"."start", "__STORED_DWZ3THHRM3"."value", "__STORED_DWZ3THHRM3"."value_digest"
FROM "qti"."__stored_dwz3thhrm3" AS "__STORED_DWZ3THHRM3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_nifgky3bsi" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_5NABACV4ZX"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5NABACV4ZX"."kind" + 1]::"pg_catalog"."text", "__STORED_5NABACV4ZX"."package", "__STORED_5NABACV4ZX"."path", "__STORED_5NABACV4ZX"."start", "__STORED_5NABACV4ZX"."value", "__STORED_5NABACV4ZX"."value_digest"
FROM "qti"."__stored_5nabacv4zx" AS "__STORED_5NABACV4ZX";

CREATE VIEW "__qti_zik7jovgsm"."__stored_6rjojnf5rf" ("at", "package", "path", "share") AS
SELECT "__STORED_MDK4BDJLDV"."at", "__STORED_MDK4BDJLDV"."package", "__STORED_MDK4BDJLDV"."path", "__STORED_MDK4BDJLDV"."share"
FROM "qti"."__stored_mdk4bdjldv" AS "__STORED_MDK4BDJLDV";

CREATE VIEW "__qti_zik7jovgsm"."__stored_yvmxaxgue7" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_I7QSELOZB5"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_I7QSELOZB5"."kind" + 1]::"pg_catalog"."text", "__STORED_I7QSELOZB5"."package", "__STORED_I7QSELOZB5"."path", "__STORED_I7QSELOZB5"."start", "__STORED_I7QSELOZB5"."value", "__STORED_I7QSELOZB5"."value_digest"
FROM "qti"."__stored_i7qselozb5" AS "__STORED_I7QSELOZB5";

CREATE VIEW "__qti_zik7jovgsm"."__stored_kv64eb7sxc" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_7SINDSUY2E"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_7SINDSUY2E"."code" + 1]::"pg_catalog"."text", "__STORED_7SINDSUY2E"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_7SINDSUY2E"."kind" + 1]::"pg_catalog"."text", "__STORED_7SINDSUY2E"."package", "__STORED_7SINDSUY2E"."path", "__STORED_7SINDSUY2E"."start", "__STORED_7SINDSUY2E"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_7SINDSUY2E"."value_base" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_7sindsuy2e" AS "__STORED_7SINDSUY2E";

CREATE VIEW "__qti_zik7jovgsm"."__stored_p4ep52gjlt" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_TMZWE22QPQ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TMZWE22QPQ"."kind" + 1]::"pg_catalog"."text", "__STORED_TMZWE22QPQ"."package", "__STORED_TMZWE22QPQ"."path", "__STORED_TMZWE22QPQ"."start", "__STORED_TMZWE22QPQ"."value", "__STORED_TMZWE22QPQ"."value_digest"
FROM "qti"."__stored_tmzwe22qpq" AS "__STORED_TMZWE22QPQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_gavh5ilken" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_TKSTNYT5BU"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TKSTNYT5BU"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_TKSTNYT5BU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TKSTNYT5BU"."attribute" + 1]::"pg_catalog"."text", "__STORED_TKSTNYT5BU"."bytes", "__STORED_TKSTNYT5BU"."identifier", "__STORED_TKSTNYT5BU"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TKSTNYT5BU"."kind" + 1]::"pg_catalog"."text", "__STORED_TKSTNYT5BU"."package", "__STORED_TKSTNYT5BU"."path", "__STORED_TKSTNYT5BU"."start"
FROM "qti"."__stored_tkstnyt5bu" AS "__STORED_TKSTNYT5BU";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2nbujuod32" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_JDCF75BBVH"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_JDCF75BBVH"."direction" + 1]::"pg_catalog"."text", "__STORED_JDCF75BBVH"."package", "__STORED_JDCF75BBVH"."path", "__STORED_JDCF75BBVH"."start"
FROM "qti"."__stored_jdcf75bbvh" AS "__STORED_JDCF75BBVH";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ubdafqer7r" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_CKG5OGXQXC"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_CKG5OGXQXC"."kind" + 1]::"pg_catalog"."text", "__STORED_CKG5OGXQXC"."package", "__STORED_CKG5OGXQXC"."path", "__STORED_CKG5OGXQXC"."start", "__STORED_CKG5OGXQXC"."value", "__STORED_CKG5OGXQXC"."value_digest"
FROM "qti"."__stored_ckg5ogxqxc" AS "__STORED_CKG5OGXQXC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_76dqjv6nq7" ("at", "cell", "package", "path") AS
SELECT "__STORED_APCTI3RFNI"."at", "__STORED_APCTI3RFNI"."cell", "__STORED_APCTI3RFNI"."package", "__STORED_APCTI3RFNI"."path"
FROM "qti"."__stored_apcti3rfni" AS "__STORED_APCTI3RFNI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_kqcci63by6" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_4YRWBP27QO"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4YRWBP27QO"."kind" + 1]::"pg_catalog"."text", "__STORED_4YRWBP27QO"."package", "__STORED_4YRWBP27QO"."path", "__STORED_4YRWBP27QO"."start", "__STORED_4YRWBP27QO"."value", "__STORED_4YRWBP27QO"."value_digest"
FROM "qti"."__stored_4yrwbp27qo" AS "__STORED_4YRWBP27QO";

CREATE VIEW "__qti_zik7jovgsm"."__stored_j2mdslcftj" ("assembly", "instance", "package", "start", "nearest") AS
SELECT "__STORED_OPNXMP4XEF"."assembly", "__STORED_OPNXMP4XEF"."instance", "__STORED_OPNXMP4XEF"."package", "__STORED_OPNXMP4XEF"."start", "__STORED_OPNXMP4XEF"."nearest"
FROM "qti"."__stored_opnxmp4xef" AS "__STORED_OPNXMP4XEF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ykairpc32p" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_QKZ4JWPAKS"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_QKZ4JWPAKS"."kind" + 1]::"pg_catalog"."text", "__STORED_QKZ4JWPAKS"."package", "__STORED_QKZ4JWPAKS"."path", "__STORED_QKZ4JWPAKS"."start", "__STORED_QKZ4JWPAKS"."value", "__STORED_QKZ4JWPAKS"."value_digest"
FROM "qti"."__stored_qkz4jwpaks" AS "__STORED_QKZ4JWPAKS";

CREATE VIEW "__qti_zik7jovgsm"."__stored_fdgl734yrb" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_PXYFF7WK7Y"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_PXYFF7WK7Y"."kind" + 1]::"pg_catalog"."text", "__STORED_PXYFF7WK7Y"."package", "__STORED_PXYFF7WK7Y"."path", "__STORED_PXYFF7WK7Y"."start", "__STORED_PXYFF7WK7Y"."value", "__STORED_PXYFF7WK7Y"."value_digest"
FROM "qti"."__stored_pxyff7wk7y" AS "__STORED_PXYFF7WK7Y";

CREATE VIEW "__qti_zik7jovgsm"."__stored_lnfhfda7lr" ("assembly", "instance", "package", "section", "start") AS
SELECT "__STORED_LU3NPAKTZR"."assembly", "__STORED_LU3NPAKTZR"."instance", "__STORED_LU3NPAKTZR"."package", "__STORED_LU3NPAKTZR"."section", "__STORED_LU3NPAKTZR"."start"
FROM "qti"."__stored_lu3npaktzr" AS "__STORED_LU3NPAKTZR";

CREATE VIEW "__qti_zik7jovgsm"."__stored_73fgrdfmgo" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_672BOAIVAI"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_672BOAIVAI"."kind" + 1]::"pg_catalog"."text", "__STORED_672BOAIVAI"."package", "__STORED_672BOAIVAI"."path", "__STORED_672BOAIVAI"."start", "__STORED_672BOAIVAI"."value", "__STORED_672BOAIVAI"."value_digest"
FROM "qti"."__stored_672boaivai" AS "__STORED_672BOAIVAI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2yvhfdtiaf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_UNAUKAIJ3P"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UNAUKAIJ3P"."kind" + 1]::"pg_catalog"."text", "__STORED_UNAUKAIJ3P"."package", "__STORED_UNAUKAIJ3P"."path", "__STORED_UNAUKAIJ3P"."start", "__STORED_UNAUKAIJ3P"."value", "__STORED_UNAUKAIJ3P"."value_digest"
FROM "qti"."__stored_unaukaij3p" AS "__STORED_UNAUKAIJ3P";

CREATE VIEW "__qti_zik7jovgsm"."__stored_pzcuusc7d2" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_ZIZCXVTVFR"."assembly", "__STORED_ZIZCXVTVFR"."identifier", "__STORED_ZIZCXVTVFR"."instance", "__STORED_ZIZCXVTVFR"."package", "__STORED_ZIZCXVTVFR"."path", "__STORED_ZIZCXVTVFR"."start"
FROM "qti"."__stored_zizcxvtvfr" AS "__STORED_ZIZCXVTVFR";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2avzcjjzz2" ("anchor", "anchor_document", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_EO6SJK7XMA"."anchor", "__STORED_EO6SJK7XMA"."anchor_document", "__STORED_EO6SJK7XMA"."assembly", "__STORED_EO6SJK7XMA"."id_digest", "__STORED_EO6SJK7XMA"."instance", "__STORED_EO6SJK7XMA"."owner", "__STORED_EO6SJK7XMA"."package"
FROM "qti"."__stored_eo6sjk7xma" AS "__STORED_EO6SJK7XMA";

CREATE VIEW "__qti_zik7jovgsm"."__stored_27vk6dhwt4" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_2RI3UAJLYU"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_2RI3UAJLYU"."name" + 1]::"pg_catalog"."text", "__STORED_2RI3UAJLYU"."package", "__STORED_2RI3UAJLYU"."path", "__STORED_2RI3UAJLYU"."start", "__STORED_2RI3UAJLYU"."value"
FROM "qti"."__stored_2ri3uajlyu" AS "__STORED_2RI3UAJLYU";

CREATE VIEW "__qti_zik7jovgsm"."__stored_u3rhngkj6o" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_R77Z7GVEI5"."code", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_R77Z7GVEI5"."code" + 1]::"pg_catalog"."text", "__STORED_R77Z7GVEI5"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_R77Z7GVEI5"."kind" + 1]::"pg_catalog"."text", "__STORED_R77Z7GVEI5"."package", "__STORED_R77Z7GVEI5"."path", "__STORED_R77Z7GVEI5"."start"
FROM "qti"."__stored_r77z7gvei5" AS "__STORED_R77Z7GVEI5";

CREATE VIEW "__qti_zik7jovgsm"."__stored_msshcwayak" ("package", "path", "start") AS
SELECT "__STORED_47KA34DCRI"."package", "__STORED_47KA34DCRI"."path", "__STORED_47KA34DCRI"."start"
FROM "qti"."__stored_47ka34dcri" AS "__STORED_47KA34DCRI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_eynsmwypeh" ("owner", "package", "path", "section") AS
SELECT "__STORED_KB455W5JP2"."owner", "__STORED_KB455W5JP2"."package", "__STORED_KB455W5JP2"."path", "__STORED_KB455W5JP2"."section"
FROM "qti"."__stored_kb455w5jp2" AS "__STORED_KB455W5JP2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3tzt3godal" ("first", "package", "path", "start") AS
SELECT "__STORED_64YSAP5GV3"."first", "__STORED_64YSAP5GV3"."package", "__STORED_64YSAP5GV3"."path", "__STORED_64YSAP5GV3"."start"
FROM "qti"."__stored_64ysap5gv3" AS "__STORED_64YSAP5GV3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_o4lgdnhe7w" ("package", "target") AS
SELECT "__STORED_T4Z6K6E4B7"."package", "__STORED_T4Z6K6E4B7"."target"
FROM "qti"."__stored_t4z6k6e4b7" AS "__STORED_T4Z6K6E4B7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_hemwdhminu" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NRDCNIKEV2"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NRDCNIKEV2"."kind" + 1]::"pg_catalog"."text", "__STORED_NRDCNIKEV2"."package", "__STORED_NRDCNIKEV2"."path", "__STORED_NRDCNIKEV2"."start", "__STORED_NRDCNIKEV2"."value", "__STORED_NRDCNIKEV2"."value_digest"
FROM "qti"."__stored_nrdcnikev2" AS "__STORED_NRDCNIKEV2";

CREATE VIEW "__qti_zik7jovgsm"."__stored_q6mqt2fud7" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MWWEQOOY4J"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MWWEQOOY4J"."kind" + 1]::"pg_catalog"."text", "__STORED_MWWEQOOY4J"."package", "__STORED_MWWEQOOY4J"."path", "__STORED_MWWEQOOY4J"."start", "__STORED_MWWEQOOY4J"."value", "__STORED_MWWEQOOY4J"."value_digest"
FROM "qti"."__stored_mwweqooy4j" AS "__STORED_MWWEQOOY4J";

CREATE VIEW "__qti_zik7jovgsm"."__stored_y7udkgry65" ("at", "package", "path", "start") AS
SELECT "__STORED_RJI3ORYX3X"."at", "__STORED_RJI3ORYX3X"."package", "__STORED_RJI3ORYX3X"."path", "__STORED_RJI3ORYX3X"."start"
FROM "qti"."__stored_rji3oryx3x" AS "__STORED_RJI3ORYX3X";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5uatirmhsf" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_RTJG4HUO7H"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RTJG4HUO7H"."kind" + 1]::"pg_catalog"."text", "__STORED_RTJG4HUO7H"."package", "__STORED_RTJG4HUO7H"."path", "__STORED_RTJG4HUO7H"."start", "__STORED_RTJG4HUO7H"."value", "__STORED_RTJG4HUO7H"."value_digest"
FROM "qti"."__stored_rtjg4huo7h" AS "__STORED_RTJG4HUO7H";

CREATE VIEW "__qti_zik7jovgsm"."__stored_kmdwkxflbb" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KOAZUTI6Q4"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_KOAZUTI6Q4"."kind" + 1]::"pg_catalog"."text", "__STORED_KOAZUTI6Q4"."package", "__STORED_KOAZUTI6Q4"."path", "__STORED_KOAZUTI6Q4"."start", "__STORED_KOAZUTI6Q4"."value", "__STORED_KOAZUTI6Q4"."value_digest"
FROM "qti"."__stored_koazuti6q4" AS "__STORED_KOAZUTI6Q4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_46pyqsbhxe" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_HOQKHUMBMF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_HOQKHUMBMF"."kind" + 1]::"pg_catalog"."text", "__STORED_HOQKHUMBMF"."package", "__STORED_HOQKHUMBMF"."path", "__STORED_HOQKHUMBMF"."start", "__STORED_HOQKHUMBMF"."value", "__STORED_HOQKHUMBMF"."value_digest"
FROM "qti"."__stored_hoqkhumbmf" AS "__STORED_HOQKHUMBMF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_sutdxtfquy" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_IHBDFQVUIZ"."package", "__STORED_IHBDFQVUIZ"."start", "__STORED_IHBDFQVUIZ"."value", "__STORED_IHBDFQVUIZ"."value_digest"
FROM "qti"."__stored_ihbdfqvuiz" AS "__STORED_IHBDFQVUIZ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_wmai3wupts" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VW27R4PAGL"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_VW27R4PAGL"."kind" + 1]::"pg_catalog"."text", "__STORED_VW27R4PAGL"."package", "__STORED_VW27R4PAGL"."path", "__STORED_VW27R4PAGL"."start", "__STORED_VW27R4PAGL"."value", "__STORED_VW27R4PAGL"."value_digest"
FROM "qti"."__stored_vw27r4pagl" AS "__STORED_VW27R4PAGL";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jxmrmsjqio" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JC7SRTUN4H"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JC7SRTUN4H"."kind" + 1]::"pg_catalog"."text", "__STORED_JC7SRTUN4H"."package", "__STORED_JC7SRTUN4H"."path", "__STORED_JC7SRTUN4H"."start", "__STORED_JC7SRTUN4H"."value", "__STORED_JC7SRTUN4H"."value_digest"
FROM "qti"."__stored_jc7srtun4h" AS "__STORED_JC7SRTUN4H";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5bhokwfegq" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_RZ7NQNOPVC"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_RZ7NQNOPVC"."code" + 1]::"pg_catalog"."text", "__STORED_RZ7NQNOPVC"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RZ7NQNOPVC"."kind" + 1]::"pg_catalog"."text", "__STORED_RZ7NQNOPVC"."package", "__STORED_RZ7NQNOPVC"."path", "__STORED_RZ7NQNOPVC"."start"
FROM "qti"."__stored_rz7nqnopvc" AS "__STORED_RZ7NQNOPVC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ubujecuei6" ("href", "package", "path", "role", "role_name", "section", "start") AS
SELECT "__STORED_JCPQLWXHU7"."href", "__STORED_JCPQLWXHU7"."package", "__STORED_JCPQLWXHU7"."path", "__STORED_JCPQLWXHU7"."role", ("qti"."__adaptive_ref_role_names_pu7hhcukfx"())["__STORED_JCPQLWXHU7"."role" + 1]::"pg_catalog"."text", "__STORED_JCPQLWXHU7"."section", "__STORED_JCPQLWXHU7"."start"
FROM "qti"."__stored_jcpqlwxhu7" AS "__STORED_JCPQLWXHU7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ftobuojpc3" ("assembly", "identifier", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_VWCPVSTF7U"."assembly", "__STORED_VWCPVSTF7U"."identifier", "__STORED_VWCPVSTF7U"."instance", "__STORED_VWCPVSTF7U"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_VWCPVSTF7U"."kind" + 1]::"pg_catalog"."text", "__STORED_VWCPVSTF7U"."package", "__STORED_VWCPVSTF7U"."path", "__STORED_VWCPVSTF7U"."start"
FROM "qti"."__stored_vwcpvstf7u" AS "__STORED_VWCPVSTF7U";

CREATE VIEW "__qti_zik7jovgsm"."__stored_yuqmvaer4k" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_HZE7UT3L4K"."assembly", "__STORED_HZE7UT3L4K"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_HZE7UT3L4K"."cardinality" + 1]::"pg_catalog"."text", "__STORED_HZE7UT3L4K"."instance", "__STORED_HZE7UT3L4K"."operator", "__STORED_HZE7UT3L4K"."package", "__STORED_HZE7UT3L4K"."path"
FROM "qti"."__stored_hze7ut3l4k" AS "__STORED_HZE7UT3L4K";

CREATE VIEW "__qti_zik7jovgsm"."__stored_isagulqkjw" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_KKOFQ47ON6"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_KKOFQ47ON6"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_KKOFQ47ON6"."identifier", "__STORED_KKOFQ47ON6"."package", "__STORED_KKOFQ47ON6"."path", "__STORED_KKOFQ47ON6"."start"
FROM "qti"."__stored_kkofq47on6" AS "__STORED_KKOFQ47ON6";

CREATE VIEW "__qti_zik7jovgsm"."__stored_g4fbpfv6xv" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_RRYTJEMH5P"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RRYTJEMH5P"."kind" + 1]::"pg_catalog"."text", "__STORED_RRYTJEMH5P"."package", "__STORED_RRYTJEMH5P"."path", "__STORED_RRYTJEMH5P"."start", "__STORED_RRYTJEMH5P"."value", "__STORED_RRYTJEMH5P"."value_digest"
FROM "qti"."__stored_rrytjemh5p" AS "__STORED_RRYTJEMH5P";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2ouk7ietgg" ("name", "name_name", "package", "path", "start") AS
SELECT "__STORED_QURRUHVFWR"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_QURRUHVFWR"."name" + 1]::"pg_catalog"."text", "__STORED_QURRUHVFWR"."package", "__STORED_QURRUHVFWR"."path", "__STORED_QURRUHVFWR"."start"
FROM "qti"."__stored_qurruhvfwr" AS "__STORED_QURRUHVFWR";

CREATE VIEW "__qti_zik7jovgsm"."__stored_t2rehdkyxu" ("package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_W2UB3KUE5V"."package", "__STORED_W2UB3KUE5V"."path", "__STORED_W2UB3KUE5V"."source", "__STORED_W2UB3KUE5V"."source_end", "__STORED_W2UB3KUE5V"."source_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_W2UB3KUE5V"."source_kind" + 1]::"pg_catalog"."text", "__STORED_W2UB3KUE5V"."start", "__STORED_W2UB3KUE5V"."target"
FROM "qti"."__stored_w2ub3kue5v" AS "__STORED_W2UB3KUE5V";

CREATE VIEW "__qti_zik7jovgsm"."__stored_2ssbplnf7y" ("package", "path", "scope", "start") AS
SELECT "__STORED_3O4DV2QMN3"."package", "__STORED_3O4DV2QMN3"."path", "__STORED_3O4DV2QMN3"."scope", "__STORED_3O4DV2QMN3"."start"
FROM "qti"."__stored_3o4dv2qmn3" AS "__STORED_3O4DV2QMN3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3kdqrq63lv" ("owner", "package", "path", "start") AS
SELECT "__STORED_FTQOYJWV4J"."owner", "__STORED_FTQOYJWV4J"."package", "__STORED_FTQOYJWV4J"."path", "__STORED_FTQOYJWV4J"."start"
FROM "qti"."__stored_ftqoyjwv4j" AS "__STORED_FTQOYJWV4J";

CREATE VIEW "__qti_zik7jovgsm"."__stored_orl7iv5jvc" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_BKNP4GUXNM"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_BKNP4GUXNM"."code" + 1]::"pg_catalog"."text", "__STORED_BKNP4GUXNM"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_BKNP4GUXNM"."kind" + 1]::"pg_catalog"."text", "__STORED_BKNP4GUXNM"."package", "__STORED_BKNP4GUXNM"."path", "__STORED_BKNP4GUXNM"."start"
FROM "qti"."__stored_bknp4guxnm" AS "__STORED_BKNP4GUXNM";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bwa4jd27ae" ("assembly", "package") AS
SELECT "__STORED_ML2MHCU2V5"."assembly", "__STORED_ML2MHCU2V5"."package"
FROM "qti"."__stored_ml2mhcu2v5" AS "__STORED_ML2MHCU2V5";

CREATE VIEW "__qti_zik7jovgsm"."__stored_lnp2jmvkrm" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_IVI3JIUY2B"."assembly", "__STORED_IVI3JIUY2B"."instance", "__STORED_IVI3JIUY2B"."operator", "__STORED_IVI3JIUY2B"."package", "__STORED_IVI3JIUY2B"."path"
FROM "qti"."__stored_ivi3jiuy2b" AS "__STORED_IVI3JIUY2B";

CREATE VIEW "__qti_zik7jovgsm"."__stored_qgpx4l3gzm" ("package", "path", "start") AS
SELECT "__STORED_UKJLG53A5P"."package", "__STORED_UKJLG53A5P"."path", "__STORED_UKJLG53A5P"."start"
FROM "qti"."__stored_ukjlg53a5p" AS "__STORED_UKJLG53A5P";

CREATE VIEW "__qti_zik7jovgsm"."__stored_drpeg2n64o" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JC4ER25MA5"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JC4ER25MA5"."kind" + 1]::"pg_catalog"."text", "__STORED_JC4ER25MA5"."package", "__STORED_JC4ER25MA5"."path", "__STORED_JC4ER25MA5"."start", "__STORED_JC4ER25MA5"."value", "__STORED_JC4ER25MA5"."value_digest"
FROM "qti"."__stored_jc4er25ma5" AS "__STORED_JC4ER25MA5";

CREATE VIEW "__qti_zik7jovgsm"."__stored_yvebmh4lwb" ("anchor", "anchor_document", "assembly", "instance", "package") AS
SELECT "__STORED_4653A7ZT3B"."anchor", "__STORED_4653A7ZT3B"."anchor_document", "__STORED_4653A7ZT3B"."assembly", "__STORED_4653A7ZT3B"."instance", "__STORED_4653A7ZT3B"."package"
FROM "qti"."__stored_4653a7zt3b" AS "__STORED_4653A7ZT3B";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ufyghlnwnc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_OI67VC3VT3"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OI67VC3VT3"."kind" + 1]::"pg_catalog"."text", "__STORED_OI67VC3VT3"."package", "__STORED_OI67VC3VT3"."path", "__STORED_OI67VC3VT3"."start", "__STORED_OI67VC3VT3"."value", "__STORED_OI67VC3VT3"."value_digest"
FROM "qti"."__stored_oi67vc3vt3" AS "__STORED_OI67VC3VT3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_crvjsmm4ry" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_UK7ZQL2KUN"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UK7ZQL2KUN"."kind" + 1]::"pg_catalog"."text", "__STORED_UK7ZQL2KUN"."package", "__STORED_UK7ZQL2KUN"."path", "__STORED_UK7ZQL2KUN"."start", "__STORED_UK7ZQL2KUN"."value", "__STORED_UK7ZQL2KUN"."value_digest"
FROM "qti"."__stored_uk7zql2kun" AS "__STORED_UK7ZQL2KUN";

CREATE VIEW "__qti_zik7jovgsm"."__stored_6wb6jazgwi" ("direction", "direction_name", "package", "path", "start") AS
SELECT "__STORED_32OLZK2WXC"."direction", ("qti"."__align_direction_names_vluq7iazdg"())["__STORED_32OLZK2WXC"."direction" + 1]::"pg_catalog"."text", "__STORED_32OLZK2WXC"."package", "__STORED_32OLZK2WXC"."path", "__STORED_32OLZK2WXC"."start"
FROM "qti"."__stored_32olzk2wxc" AS "__STORED_32OLZK2WXC";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jtmtcsgi5j" ("instance", "package", "path") AS
SELECT "__STORED_TG2YN5V5RE"."instance", "__STORED_TG2YN5V5RE"."package", "__STORED_TG2YN5V5RE"."path"
FROM "qti"."__stored_tg2yn5v5re" AS "__STORED_TG2YN5V5RE";

CREATE VIEW "__qti_zik7jovgsm"."__stored_emopijf3vr" ("package", "path", "section", "start") AS
SELECT "__STORED_2BM775Q6ME"."package", "__STORED_2BM775Q6ME"."path", "__STORED_2BM775Q6ME"."section", "__STORED_2BM775Q6ME"."start"
FROM "qti"."__stored_2bm775q6me" AS "__STORED_2BM775Q6ME";

CREATE VIEW "__qti_zik7jovgsm"."__stored_isastr42fe" ("assembly", "instance", "package") AS
SELECT "__STORED_Z7F2GO6GC4"."assembly", "__STORED_Z7F2GO6GC4"."instance", "__STORED_Z7F2GO6GC4"."package"
FROM "qti"."__stored_z7f2go6gc4" AS "__STORED_Z7F2GO6GC4";

CREATE VIEW "__qti_zik7jovgsm"."__stored_x622fkmqy2" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_U3WZ76A652"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_U3WZ76A652"."kind" + 1]::"pg_catalog"."text", "__STORED_U3WZ76A652"."package", "__STORED_U3WZ76A652"."path", "__STORED_U3WZ76A652"."start", "__STORED_U3WZ76A652"."value", "__STORED_U3WZ76A652"."value_digest"
FROM "qti"."__stored_u3wz76a652" AS "__STORED_U3WZ76A652";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ppg6raiod5" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_JNQVHIXOJA"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_JNQVHIXOJA"."code" + 1]::"pg_catalog"."text", "__STORED_JNQVHIXOJA"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JNQVHIXOJA"."kind" + 1]::"pg_catalog"."text", "__STORED_JNQVHIXOJA"."package", "__STORED_JNQVHIXOJA"."path", "__STORED_JNQVHIXOJA"."start"
FROM "qti"."__stored_jnqvhixoja" AS "__STORED_JNQVHIXOJA";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3362dkwpxg" ("package", "path", "section", "select", "parts") AS
SELECT "__STORED_FE5VK6TVPN"."package", "__STORED_FE5VK6TVPN"."path", "__STORED_FE5VK6TVPN"."section", "__STORED_FE5VK6TVPN"."select", "__STORED_FE5VK6TVPN"."parts"
FROM "qti"."__stored_fe5vk6tvpn" AS "__STORED_FE5VK6TVPN";

CREATE VIEW "__qti_zik7jovgsm"."__stored_vyyww5qwe7" ("package", "path") AS
SELECT "__STORED_GOMYJXAL5C"."package", "__STORED_GOMYJXAL5C"."path"
FROM "qti"."__stored_gomyjxal5c" AS "__STORED_GOMYJXAL5C";

CREATE VIEW "__qti_zik7jovgsm"."__stored_csksrhzd6y" ("owner", "package", "path") AS
SELECT "__STORED_GDQR7HLT5K"."owner", "__STORED_GDQR7HLT5K"."package", "__STORED_GDQR7HLT5K"."path"
FROM "qti"."__stored_gdqr7hlt5k" AS "__STORED_GDQR7HLT5K";

CREATE VIEW "__qti_zik7jovgsm"."__stored_4yamnbmzyc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_MOTSNEVAHD"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MOTSNEVAHD"."kind" + 1]::"pg_catalog"."text", "__STORED_MOTSNEVAHD"."package", "__STORED_MOTSNEVAHD"."path", "__STORED_MOTSNEVAHD"."start", "__STORED_MOTSNEVAHD"."value", "__STORED_MOTSNEVAHD"."value_digest"
FROM "qti"."__stored_motsnevahd" AS "__STORED_MOTSNEVAHD";

CREATE VIEW "__qti_zik7jovgsm"."__stored_bmkt7xv5db" ("ancestry", "children", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_LFCZHLEI4D"."ancestry", "__STORED_LFCZHLEI4D"."children", "__STORED_LFCZHLEI4D"."governor", ("qti"."__governor_names_5iyqoypcnh"())["__STORED_LFCZHLEI4D"."governor" + 1]::"pg_catalog"."text", "__STORED_LFCZHLEI4D"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LFCZHLEI4D"."kind" + 1]::"pg_catalog"."text", "__STORED_LFCZHLEI4D"."nearest", "__STORED_LFCZHLEI4D"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LFCZHLEI4D"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_LFCZHLEI4D"."package", "__STORED_LFCZHLEI4D"."parent", "__STORED_LFCZHLEI4D"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LFCZHLEI4D"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_LFCZHLEI4D"."path", "__STORED_LFCZHLEI4D"."start"
FROM "qti"."__stored_lfczhlei4d" AS "__STORED_LFCZHLEI4D";

CREATE VIEW "__qti_zik7jovgsm"."__stored_zcp5vx6ucc" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_6XQF3XP7DK"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6XQF3XP7DK"."kind" + 1]::"pg_catalog"."text", "__STORED_6XQF3XP7DK"."package", "__STORED_6XQF3XP7DK"."path", "__STORED_6XQF3XP7DK"."start", "__STORED_6XQF3XP7DK"."value", "__STORED_6XQF3XP7DK"."value_digest"
FROM "qti"."__stored_6xqf3xp7dk" AS "__STORED_6XQF3XP7DK";

CREATE VIEW "__qti_zik7jovgsm"."__stored_pxmor4lckm" ("package", "path", "start") AS
SELECT "__STORED_MCEY5MAHA7"."package", "__STORED_MCEY5MAHA7"."path", "__STORED_MCEY5MAHA7"."start"
FROM "qti"."__stored_mcey5maha7" AS "__STORED_MCEY5MAHA7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_3uuao23mez" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_IYUHVI77LJ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_IYUHVI77LJ"."kind" + 1]::"pg_catalog"."text", "__STORED_IYUHVI77LJ"."package", "__STORED_IYUHVI77LJ"."path", "__STORED_IYUHVI77LJ"."start", "__STORED_IYUHVI77LJ"."value", "__STORED_IYUHVI77LJ"."value_digest"
FROM "qti"."__stored_iyuhvi77lj" AS "__STORED_IYUHVI77LJ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_6h2wzme5s3" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_NVG7I4Y4QF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NVG7I4Y4QF"."kind" + 1]::"pg_catalog"."text", "__STORED_NVG7I4Y4QF"."package", "__STORED_NVG7I4Y4QF"."path", "__STORED_NVG7I4Y4QF"."start", "__STORED_NVG7I4Y4QF"."value", "__STORED_NVG7I4Y4QF"."value_digest"
FROM "qti"."__stored_nvg7i4y4qf" AS "__STORED_NVG7I4Y4QF";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ox26fwejby" ("base", "base_name", "package", "path", "start") AS
SELECT "__STORED_2SI6WMVTU6"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_2SI6WMVTU6"."base" + 1]::"pg_catalog"."text", "__STORED_2SI6WMVTU6"."package", "__STORED_2SI6WMVTU6"."path", "__STORED_2SI6WMVTU6"."start"
FROM "qti"."__stored_2si6wmvtu6" AS "__STORED_2SI6WMVTU6";

CREATE VIEW "__qti_zik7jovgsm"."__stored_das4ngplj2" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_6KEAUS4NI5"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6KEAUS4NI5"."kind" + 1]::"pg_catalog"."text", "__STORED_6KEAUS4NI5"."package", "__STORED_6KEAUS4NI5"."path", "__STORED_6KEAUS4NI5"."start", "__STORED_6KEAUS4NI5"."value", "__STORED_6KEAUS4NI5"."value_digest"
FROM "qti"."__stored_6keaus4ni5" AS "__STORED_6KEAUS4NI5";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jo6jskgtuz" ("assembly", "identifier", "instance", "item", "package", "path", "start") AS
SELECT "__STORED_QCKB3EPSFW"."assembly", "__STORED_QCKB3EPSFW"."identifier", "__STORED_QCKB3EPSFW"."instance", "__STORED_QCKB3EPSFW"."item", "__STORED_QCKB3EPSFW"."package", "__STORED_QCKB3EPSFW"."path", "__STORED_QCKB3EPSFW"."start"
FROM "qti"."__stored_qckb3epsfw" AS "__STORED_QCKB3EPSFW";

CREATE VIEW "__qti_zik7jovgsm"."__stored_yfb4atyn75" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_P7JKHV6CES"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_P7JKHV6CES"."kind" + 1]::"pg_catalog"."text", "__STORED_P7JKHV6CES"."package", "__STORED_P7JKHV6CES"."path", "__STORED_P7JKHV6CES"."start", "__STORED_P7JKHV6CES"."value", "__STORED_P7JKHV6CES"."value_digest"
FROM "qti"."__stored_p7jkhv6ces" AS "__STORED_P7JKHV6CES";

CREATE VIEW "__qti_zik7jovgsm"."__stored_yls5thuipj" ("package", "path", "start", "type", "type_name") AS
SELECT "__STORED_Z3KFVZBADQ"."package", "__STORED_Z3KFVZBADQ"."path", "__STORED_Z3KFVZBADQ"."start", "__STORED_Z3KFVZBADQ"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_Z3KFVZBADQ"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_z3kfvzbadq" AS "__STORED_Z3KFVZBADQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_uq2sgfuh4j" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_4YRJL6KPQW"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_4YRJL6KPQW"."code" + 1]::"pg_catalog"."text", "__STORED_4YRJL6KPQW"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4YRJL6KPQW"."kind" + 1]::"pg_catalog"."text", "__STORED_4YRJL6KPQW"."package", "__STORED_4YRJL6KPQW"."path", "__STORED_4YRJL6KPQW"."start"
FROM "qti"."__stored_4yrjl6kpqw" AS "__STORED_4YRJL6KPQW";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5xsdxr4zvp" ("assembly", "instance", "named", "named_kind", "named_kind_name", "package", "part_instance", "part_start", "point", "point_end", "source", "source_kind", "source_kind_name", "start", "target_end", "target_instance", "target_path") AS
SELECT "__STORED_OCPGWEBZBQ"."assembly", "__STORED_OCPGWEBZBQ"."instance", "__STORED_OCPGWEBZBQ"."named", "__STORED_OCPGWEBZBQ"."named_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OCPGWEBZBQ"."named_kind" + 1]::"pg_catalog"."text", "__STORED_OCPGWEBZBQ"."package", "__STORED_OCPGWEBZBQ"."part_instance", "__STORED_OCPGWEBZBQ"."part_start", "__STORED_OCPGWEBZBQ"."point", "__STORED_OCPGWEBZBQ"."point_end", "__STORED_OCPGWEBZBQ"."source", "__STORED_OCPGWEBZBQ"."source_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OCPGWEBZBQ"."source_kind" + 1]::"pg_catalog"."text", "__STORED_OCPGWEBZBQ"."start", "__STORED_OCPGWEBZBQ"."target_end", "__STORED_OCPGWEBZBQ"."target_instance", "__STORED_OCPGWEBZBQ"."target_path"
FROM "qti"."__stored_ocpgwebzbq" AS "__STORED_OCPGWEBZBQ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ckw2qfc4zf" ("assembly", "at", "instance", "package", "path", "share", "share_instance") AS
SELECT "__STORED_Y72WC2NUHP"."assembly", "__STORED_Y72WC2NUHP"."at", "__STORED_Y72WC2NUHP"."instance", "__STORED_Y72WC2NUHP"."package", "__STORED_Y72WC2NUHP"."path", "__STORED_Y72WC2NUHP"."share", "__STORED_Y72WC2NUHP"."share_instance"
FROM "qti"."__stored_y72wc2nuhp" AS "__STORED_Y72WC2NUHP";

CREATE VIEW "__qti_zik7jovgsm"."__stored_5sgl3dxkcj" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_VLRQQ22EPX"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_VLRQQ22EPX"."kind" + 1]::"pg_catalog"."text", "__STORED_VLRQQ22EPX"."package", "__STORED_VLRQQ22EPX"."path", "__STORED_VLRQQ22EPX"."start", "__STORED_VLRQQ22EPX"."value", "__STORED_VLRQQ22EPX"."value_digest"
FROM "qti"."__stored_vlrqq22epx" AS "__STORED_VLRQQ22EPX";

CREATE VIEW "__qti_zik7jovgsm"."__stored_23ci5c7sfs" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_CL2KR7Q26I"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_CL2KR7Q26I"."base_type" + 1]::"pg_catalog"."text", "__STORED_CL2KR7Q26I"."package", "__STORED_CL2KR7Q26I"."path", "__STORED_CL2KR7Q26I"."start"
FROM "qti"."__stored_cl2kr7q26i" AS "__STORED_CL2KR7Q26I";

CREATE VIEW "__qti_zik7jovgsm"."__stored_eci4v5mmyw" ("base", "base_name", "package", "path", "seps", "start", "string_value", "type", "type_name") AS
SELECT "__STORED_TZWLRZAPPI"."base", ("qti"."__cn_base_names_2wtzhyubck"())["__STORED_TZWLRZAPPI"."base" + 1]::"pg_catalog"."text", "__STORED_TZWLRZAPPI"."package", "__STORED_TZWLRZAPPI"."path", "__STORED_TZWLRZAPPI"."seps", "__STORED_TZWLRZAPPI"."start", "__STORED_TZWLRZAPPI"."string_value", "__STORED_TZWLRZAPPI"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_TZWLRZAPPI"."type" + 1]::"pg_catalog"."text"
FROM "qti"."__stored_tzwlrzappi" AS "__STORED_TZWLRZAPPI";

CREATE VIEW "__qti_zik7jovgsm"."__stored_ptjccy6235" ("assembly", "instance", "package", "part", "path", "start") AS
SELECT "__STORED_XM6W56AAX7"."assembly", "__STORED_XM6W56AAX7"."instance", "__STORED_XM6W56AAX7"."package", "__STORED_XM6W56AAX7"."part", "__STORED_XM6W56AAX7"."path", "__STORED_XM6W56AAX7"."start"
FROM "qti"."__stored_xm6w56aax7" AS "__STORED_XM6W56AAX7";

CREATE VIEW "__qti_zik7jovgsm"."__stored_dzp2l4aufg" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_O53HYBP4R3"."assembly", "__STORED_O53HYBP4R3"."instance", "__STORED_O53HYBP4R3"."package", "__STORED_O53HYBP4R3"."start"
FROM "qti"."__stored_o53hybp4r3" AS "__STORED_O53HYBP4R3";

CREATE VIEW "__qti_zik7jovgsm"."__stored_4v5fckbcao" ("package", "path") AS
SELECT "__STORED_PLG3OG4P2E"."package", "__STORED_PLG3OG4P2E"."path"
FROM "qti"."__stored_plg3og4p2e" AS "__STORED_PLG3OG4P2E";

CREATE VIEW "__qti_zik7jovgsm"."__stored_jmmpqffke2" ("assembly", "attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_PACNXIKNGZ"."assembly", "__STORED_PACNXIKNGZ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_PACNXIKNGZ"."attribute" + 1]::"pg_catalog"."text", "__STORED_PACNXIKNGZ"."identifier", "__STORED_PACNXIKNGZ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_PACNXIKNGZ"."kind" + 1]::"pg_catalog"."text", "__STORED_PACNXIKNGZ"."package", "__STORED_PACNXIKNGZ"."path", "__STORED_PACNXIKNGZ"."start"
FROM "qti"."__stored_pacnxikngz" AS "__STORED_PACNXIKNGZ";

CREATE VIEW "__qti_zik7jovgsm"."__stored_66vj7ynqo6" ("at", "cn", "package", "path") AS
SELECT "__STORED_LXXFADQRTN"."at", "__STORED_LXXFADQRTN"."cn", "__STORED_LXXFADQRTN"."package", "__STORED_LXXFADQRTN"."path"
FROM "qti"."__stored_lxxfadqrtn" AS "__STORED_LXXFADQRTN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."action_count" ("element_children", "package", "path", "selection", "start") AS
SELECT "__STORED_7AZSWRCF5F"."element_children", "__STORED_7AZSWRCF5F"."package", "__STORED_7AZSWRCF5F"."path", "__STORED_7AZSWRCF5F"."selection", "__STORED_7AZSWRCF5F"."start"
FROM "qti_queries"."__stored_7azswrcf5f" AS "__STORED_7AZSWRCF5F";

CREATE VIEW "__qti_queries_lcbrjtpncg"."adaptive_pool_item" ("document", "item", "item_package", "package", "path", "section", "start") AS
SELECT "__STORED_XZ3TZWLDU2"."document", "__STORED_XZ3TZWLDU2"."item", "__STORED_XZ3TZWLDU2"."item_package", "__STORED_XZ3TZWLDU2"."package", "__STORED_XZ3TZWLDU2"."path", "__STORED_XZ3TZWLDU2"."section", "__STORED_XZ3TZWLDU2"."start"
FROM "qti_queries"."__stored_xz3tzwldu2" AS "__STORED_XZ3TZWLDU2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."adaptive_ref_target" ("package", "path", "role", "role_name", "section", "target") AS
SELECT "__STORED_5IUEDDXCZW"."package", "__STORED_5IUEDDXCZW"."path", "__STORED_5IUEDDXCZW"."role", ("qti"."__adaptive_ref_role_names_pu7hhcukfx"())["__STORED_5IUEDDXCZW"."role" + 1]::"pg_catalog"."text", "__STORED_5IUEDDXCZW"."section", "__STORED_5IUEDDXCZW"."target"
FROM "qti_queries"."__stored_5iueddxczw" AS "__STORED_5IUEDDXCZW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."adaptive_refusal" ("cause", "cause_name", "package", "path", "section") AS
SELECT "__STORED_QQIR4POJSD"."cause", ("qti"."__adaptive_refusal_cause_names_6wlifskqum"())["__STORED_QQIR4POJSD"."cause" + 1]::"pg_catalog"."text", "__STORED_QQIR4POJSD"."package", "__STORED_QQIR4POJSD"."path", "__STORED_QQIR4POJSD"."section"
FROM "qti_queries"."__stored_qqir4pojsd" AS "__STORED_QQIR4POJSD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."align_scope" ("cell", "element_children", "kind", "kind_name", "package", "path", "start", "state", "state_name") AS
SELECT "__STORED_PHTOAH5KAP"."cell", "__STORED_PHTOAH5KAP"."element_children", "__STORED_PHTOAH5KAP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_PHTOAH5KAP"."kind" + 1]::"pg_catalog"."text", "__STORED_PHTOAH5KAP"."package", "__STORED_PHTOAH5KAP"."path", "__STORED_PHTOAH5KAP"."start", "__STORED_PHTOAH5KAP"."state", ("qti"."__align_state_names_ffk37slxn3"())["__STORED_PHTOAH5KAP"."state" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_phtoah5kap" AS "__STORED_PHTOAH5KAP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."anchored_id" ("anchor", "assembly", "id_digest", "instance", "owner", "package") AS
SELECT "__STORED_F32JVXIQ6E"."anchor", "__STORED_F32JVXIQ6E"."assembly", "__STORED_F32JVXIQ6E"."id_digest", "__STORED_F32JVXIQ6E"."instance", "__STORED_F32JVXIQ6E"."owner", "__STORED_F32JVXIQ6E"."package"
FROM "qti_queries"."__stored_f32jvxiq6e" AS "__STORED_F32JVXIQ6E";

CREATE VIEW "__qti_queries_lcbrjtpncg"."anchored_name" ("anchor", "anchor_document", "assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_BZ75AFCXRB"."anchor", "__STORED_BZ75AFCXRB"."anchor_document", "__STORED_BZ75AFCXRB"."assembly", "__STORED_BZ75AFCXRB"."identifier", "__STORED_BZ75AFCXRB"."instance", "__STORED_BZ75AFCXRB"."package", "__STORED_BZ75AFCXRB"."path", "__STORED_BZ75AFCXRB"."start"
FROM "qti_queries"."__stored_bz75afcxrb" AS "__STORED_BZ75AFCXRB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."apply_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_JDKVYDLQXS"."apply", "__STORED_JDKVYDLQXS"."package", "__STORED_JDKVYDLQXS"."path", "__STORED_JDKVYDLQXS"."start"
FROM "qti_queries"."__stored_jdkvydlqxs" AS "__STORED_JDKVYDLQXS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."apply_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_MFAAYYAAA3"."apply", "__STORED_MFAAYYAAA3"."first", "__STORED_MFAAYYAAA3"."package", "__STORED_MFAAYYAAA3"."path", "__STORED_MFAAYYAAA3"."second"
FROM "qti_queries"."__stored_mfaayyaaa3" AS "__STORED_MFAAYYAAA3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."area_mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_GKHWWWBOVR"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_GKHWWWBOVR"."base_type" + 1]::"pg_catalog"."text", "__STORED_GKHWWWBOVR"."package", "__STORED_GKHWWWBOVR"."path", "__STORED_GKHWWWBOVR"."start"
FROM "qti_queries"."__stored_gkhwwwbovr" AS "__STORED_GKHWWWBOVR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."area_mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_R3T5M2CJBI"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_R3T5M2CJBI"."cardinality" + 1]::"pg_catalog"."text", "__STORED_R3T5M2CJBI"."package", "__STORED_R3T5M2CJBI"."path", "__STORED_R3T5M2CJBI"."start"
FROM "qti_queries"."__stored_r3t5m2cjbi" AS "__STORED_R3T5M2CJBI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."aria_bounds" ("max", "min", "package", "path", "start") AS
SELECT "__STORED_SJP7OJMQ52"."max", "__STORED_SJP7OJMQ52"."min", "__STORED_SJP7OJMQ52"."package", "__STORED_SJP7OJMQ52"."path", "__STORED_SJP7OJMQ52"."start"
FROM "qti_queries"."__stored_sjp7ojmq52" AS "__STORED_SJP7OJMQ52";

CREATE VIEW "__qti_queries_lcbrjtpncg"."arity_floor" ("min", "package", "path", "start") AS
SELECT "__STORED_7RS4GQOLLF"."min", "__STORED_7RS4GQOLLF"."package", "__STORED_7RS4GQOLLF"."path", "__STORED_7RS4GQOLLF"."start"
FROM "qti_queries"."__stored_7rs4gqollf" AS "__STORED_7RS4GQOLLF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."assembled_catalog" ("assembly", "id_digest", "package") AS
SELECT "__STORED_Y6XS3YGZXK"."assembly", "__STORED_Y6XS3YGZXK"."id_digest", "__STORED_Y6XS3YGZXK"."package"
FROM "qti_queries"."__stored_y6xs3ygzxk" AS "__STORED_Y6XS3YGZXK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."assembled_id" ("assembly", "id_digest", "instance", "owner", "package", "path") AS
SELECT "__STORED_4R2RHLST4G"."assembly", "__STORED_4R2RHLST4G"."id_digest", "__STORED_4R2RHLST4G"."instance", "__STORED_4R2RHLST4G"."owner", "__STORED_4R2RHLST4G"."package", "__STORED_4R2RHLST4G"."path"
FROM "qti_queries"."__stored_4r2rhlst4g" AS "__STORED_4R2RHLST4G";

CREATE VIEW "__qti_queries_lcbrjtpncg"."assembled_name" ("anchor_document", "assembly", "identifier", "package", "path", "start") AS
SELECT "__STORED_4BEUWWWDVK"."anchor_document", "__STORED_4BEUWWWDVK"."assembly", "__STORED_4BEUWWWDVK"."identifier", "__STORED_4BEUWWWDVK"."package", "__STORED_4BEUWWWDVK"."path", "__STORED_4BEUWWWDVK"."start"
FROM "qti_queries"."__stored_4beuwwwdvk" AS "__STORED_4BEUWWWDVK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bank_member" ("bank", "identifier", "item", "package") AS
SELECT "__STORED_LMV4QJNEOS"."bank", "__STORED_LMV4QJNEOS"."identifier", "__STORED_LMV4QJNEOS"."item", "__STORED_LMV4QJNEOS"."package"
FROM "qti_queries"."__stored_lmv4qjneos" AS "__STORED_LMV4QJNEOS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."base_type_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_OUX2WF7T6J"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_OUX2WF7T6J"."cardinality" + 1]::"pg_catalog"."text", "__STORED_OUX2WF7T6J"."package", "__STORED_OUX2WF7T6J"."path", "__STORED_OUX2WF7T6J"."start"
FROM "qti_queries"."__stored_oux2wf7t6j" AS "__STORED_OUX2WF7T6J";

CREATE VIEW "__qti_queries_lcbrjtpncg"."binary_math_operator" ("package", "path", "start") AS
SELECT "__STORED_NKQHOR72ZF"."package", "__STORED_NKQHOR72ZF"."path", "__STORED_NKQHOR72ZF"."start"
FROM "qti_queries"."__stored_nkqhor72zf" AS "__STORED_NKQHOR72ZF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."binding_base_type_node" ("attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_D7QZ6FKYPD"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_D7QZ6FKYPD"."attribute" + 1]::"pg_catalog"."text", "__STORED_D7QZ6FKYPD"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_D7QZ6FKYPD"."base_type" + 1]::"pg_catalog"."text", "__STORED_D7QZ6FKYPD"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_D7QZ6FKYPD"."cardinality" + 1]::"pg_catalog"."text", "__STORED_D7QZ6FKYPD"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_D7QZ6FKYPD"."kind" + 1]::"pg_catalog"."text", "__STORED_D7QZ6FKYPD"."package", "__STORED_D7QZ6FKYPD"."path", "__STORED_D7QZ6FKYPD"."start"
FROM "qti_queries"."__stored_d7qz6fkypd" AS "__STORED_D7QZ6FKYPD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."binding_cardinality_node" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_BNVC5R4BHV"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_BNVC5R4BHV"."attribute" + 1]::"pg_catalog"."text", "__STORED_BNVC5R4BHV"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_BNVC5R4BHV"."cardinality" + 1]::"pg_catalog"."text", "__STORED_BNVC5R4BHV"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_BNVC5R4BHV"."kind" + 1]::"pg_catalog"."text", "__STORED_BNVC5R4BHV"."package", "__STORED_BNVC5R4BHV"."path", "__STORED_BNVC5R4BHV"."start"
FROM "qti_queries"."__stored_bnvc5r4bhv" AS "__STORED_BNVC5R4BHV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bound_range" ("kind", "kind_name", "least_value", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_FFWNE6A3WN"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_FFWNE6A3WN"."kind" + 1]::"pg_catalog"."text", "__STORED_FFWNE6A3WN"."least_value", "__STORED_FFWNE6A3WN"."min_written", "__STORED_FFWNE6A3WN"."most_value", "__STORED_FFWNE6A3WN"."package", "__STORED_FFWNE6A3WN"."path", "__STORED_FFWNE6A3WN"."start"
FROM "qti_queries"."__stored_ffwne6a3wn" AS "__STORED_FFWNE6A3WN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bound_variable" ("adaptive", "attribute", "attribute_name", "bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_U7IXHQCAQL"."adaptive", "__STORED_U7IXHQCAQL"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_U7IXHQCAQL"."attribute" + 1]::"pg_catalog"."text", "__STORED_U7IXHQCAQL"."bytes", "__STORED_U7IXHQCAQL"."identifier", "__STORED_U7IXHQCAQL"."package", "__STORED_U7IXHQCAQL"."path", "__STORED_U7IXHQCAQL"."start"
FROM "qti_queries"."__stored_u7ixhqcaql" AS "__STORED_U7IXHQCAQL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."bounded_selection" ("package", "path", "section") AS
SELECT "__STORED_LXCI2FUBLP"."package", "__STORED_LXCI2FUBLP"."path", "__STORED_LXCI2FUBLP"."section"
FROM "qti_queries"."__stored_lxci2fublp" AS "__STORED_LXCI2FUBLP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."branch_resolution" ("assembly", "instance", "package", "path", "source", "source_end", "source_kind", "source_kind_name", "start", "target") AS
SELECT "__STORED_NDEDW3LA4Y"."assembly", "__STORED_NDEDW3LA4Y"."instance", "__STORED_NDEDW3LA4Y"."package", "__STORED_NDEDW3LA4Y"."path", "__STORED_NDEDW3LA4Y"."source", "__STORED_NDEDW3LA4Y"."source_end", "__STORED_NDEDW3LA4Y"."source_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NDEDW3LA4Y"."source_kind" + 1]::"pg_catalog"."text", "__STORED_NDEDW3LA4Y"."start", "__STORED_NDEDW3LA4Y"."target"
FROM "qti_queries"."__stored_ndedw3la4y" AS "__STORED_NDEDW3LA4Y";

CREATE VIEW "__qti_queries_lcbrjtpncg"."cell_token" ("package", "path", "start", "table", "token_digest") AS
SELECT "__STORED_YGXVOQZ37Y"."package", "__STORED_YGXVOQZ37Y"."path", "__STORED_YGXVOQZ37Y"."start", "__STORED_YGXVOQZ37Y"."table", "__STORED_YGXVOQZ37Y"."token_digest"
FROM "qti_queries"."__stored_ygxvoqz37y" AS "__STORED_YGXVOQZ37Y";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_interaction" ("interaction", "interaction_path", "package", "path", "start") AS
SELECT "__STORED_2T6UDKKSKG"."interaction", "__STORED_2T6UDKKSKG"."interaction_path", "__STORED_2T6UDKKSKG"."package", "__STORED_2T6UDKKSKG"."path", "__STORED_2T6UDKKSKG"."start"
FROM "qti_queries"."__stored_2t6udkkskg" AS "__STORED_2T6UDKKSKG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_node" ("identifier", "kind", "kind_name", "nearest", "package", "path", "start") AS
SELECT "__STORED_XJR2L7YR6A"."identifier", "__STORED_XJR2L7YR6A"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_XJR2L7YR6A"."kind" + 1]::"pg_catalog"."text", "__STORED_XJR2L7YR6A"."nearest", "__STORED_XJR2L7YR6A"."package", "__STORED_XJR2L7YR6A"."path", "__STORED_XJR2L7YR6A"."start"
FROM "qti_queries"."__stored_xjr2l7yr6a" AS "__STORED_XJR2L7YR6A";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_or_hottext" ("identifier", "package", "path", "start") AS
SELECT "__STORED_VSEOP4FQBR"."identifier", "__STORED_VSEOP4FQBR"."package", "__STORED_VSEOP4FQBR"."path", "__STORED_VSEOP4FQBR"."start"
FROM "qti_queries"."__stored_vseop4fqbr" AS "__STORED_VSEOP4FQBR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."choice_space_name" ("identifier", "package", "path", "start") AS
SELECT "__STORED_4LOZQ27R32"."identifier", "__STORED_4LOZQ27R32"."package", "__STORED_4LOZQ27R32"."path", "__STORED_4LOZQ27R32"."start"
FROM "qti_queries"."__stored_4lozq27r32" AS "__STORED_4LOZQ27R32";

CREATE VIEW "__qti_queries_lcbrjtpncg"."cn_count" ("package", "path", "start", "type", "type_name", "parts") AS
SELECT "__STORED_HD4SU4VR2X"."package", "__STORED_HD4SU4VR2X"."path", "__STORED_HD4SU4VR2X"."start", "__STORED_HD4SU4VR2X"."type", ("qti"."__cn_type_names_wmjelllvhg"())["__STORED_HD4SU4VR2X"."type" + 1]::"pg_catalog"."text", "__STORED_HD4SU4VR2X"."parts"
FROM "qti_queries"."__stored_hd4su4vr2x" AS "__STORED_HD4SU4VR2X";

CREATE VIEW "__qti_queries_lcbrjtpncg"."context_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_RMP4TFSPDX"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RMP4TFSPDX"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_RMP4TFSPDX"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RMP4TFSPDX"."attribute" + 1]::"pg_catalog"."text", "__STORED_RMP4TFSPDX"."bytes", "__STORED_RMP4TFSPDX"."identifier", "__STORED_RMP4TFSPDX"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RMP4TFSPDX"."kind" + 1]::"pg_catalog"."text", "__STORED_RMP4TFSPDX"."package", "__STORED_RMP4TFSPDX"."path", "__STORED_RMP4TFSPDX"."start"
FROM "qti_queries"."__stored_rmp4tfspdx" AS "__STORED_RMP4TFSPDX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."copied_id" ("anchor_document", "assembly", "id_digest", "package") AS
SELECT "__STORED_6KYNQYV4XZ"."anchor_document", "__STORED_6KYNQYV4XZ"."assembly", "__STORED_6KYNQYV4XZ"."id_digest", "__STORED_6KYNQYV4XZ"."package"
FROM "qti_queries"."__stored_6kynqyv4xz" AS "__STORED_6KYNQYV4XZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."count_bound" ("max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_LCOSLKDORW"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_LCOSLKDORW"."max_name" + 1]::"pg_catalog"."text", "__STORED_LCOSLKDORW"."max_written", "__STORED_LCOSLKDORW"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_LCOSLKDORW"."min_name" + 1]::"pg_catalog"."text", "__STORED_LCOSLKDORW"."min_written", "__STORED_LCOSLKDORW"."package", "__STORED_LCOSLKDORW"."path", "__STORED_LCOSLKDORW"."start"
FROM "qti_queries"."__stored_lcoslkdorw" AS "__STORED_LCOSLKDORW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."count_bound_node" ("kind", "kind_name", "max_name", "max_name_name", "max_written", "min_name", "min_name_name", "min_written", "package", "path", "start") AS
SELECT "__STORED_5CLPIO7ZOQ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5CLPIO7ZOQ"."kind" + 1]::"pg_catalog"."text", "__STORED_5CLPIO7ZOQ"."max_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5CLPIO7ZOQ"."max_name" + 1]::"pg_catalog"."text", "__STORED_5CLPIO7ZOQ"."max_written", "__STORED_5CLPIO7ZOQ"."min_name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5CLPIO7ZOQ"."min_name" + 1]::"pg_catalog"."text", "__STORED_5CLPIO7ZOQ"."min_written", "__STORED_5CLPIO7ZOQ"."package", "__STORED_5CLPIO7ZOQ"."path", "__STORED_5CLPIO7ZOQ"."start"
FROM "qti_queries"."__stored_5clpio7zoq" AS "__STORED_5CLPIO7ZOQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."declaration_table" ("declaration", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_XLC6VRN3YH"."declaration", "__STORED_XLC6VRN3YH"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_XLC6VRN3YH"."kind" + 1]::"pg_catalog"."text", "__STORED_XLC6VRN3YH"."package", "__STORED_XLC6VRN3YH"."path"
FROM "qti_queries"."__stored_xlc6vrn3yh" AS "__STORED_XLC6VRN3YH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."declared_placement" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_OA4C7KMVKR"."assembly", "__STORED_OA4C7KMVKR"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_OA4C7KMVKR"."attribute" + 1]::"pg_catalog"."text", "__STORED_OA4C7KMVKR"."instance", "__STORED_OA4C7KMVKR"."package", "__STORED_OA4C7KMVKR"."path", "__STORED_OA4C7KMVKR"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_OA4C7KMVKR"."resolution" + 1]::"pg_catalog"."text", "__STORED_OA4C7KMVKR"."start"
FROM "qti_queries"."__stored_oa4c7kmvkr" AS "__STORED_OA4C7KMVKR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."deliverable_test" ("package", "path", "start", "test") AS
SELECT "__STORED_R3WSW5GVP5"."package", "__STORED_R3WSW5GVP5"."path", "__STORED_R3WSW5GVP5"."start", "__STORED_R3WSW5GVP5"."test"
FROM "qti_queries"."__stored_r3wsw5gvp5" AS "__STORED_R3WSW5GVP5";

CREATE VIEW "__qti_queries_lcbrjtpncg"."dependency" ("package", "start", "value", "value_digest") AS
SELECT "__STORED_IZTUDXYGZD"."package", "__STORED_IZTUDXYGZD"."start", "__STORED_IZTUDXYGZD"."value", "__STORED_IZTUDXYGZD"."value_digest"
FROM "qti_queries"."__stored_iztudxygzd" AS "__STORED_IZTUDXYGZD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."dependency_resolved" ("package", "resource", "start", "target") AS
SELECT "__STORED_CQPIFE7GNL"."package", "__STORED_CQPIFE7GNL"."resource", "__STORED_CQPIFE7GNL"."start", "__STORED_CQPIFE7GNL"."target"
FROM "qti_queries"."__stored_cqpife7gnl" AS "__STORED_CQPIFE7GNL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."described_assembled_lang" ("assembly", "form", "general", "instance", "package", "path", "value") AS
SELECT "__STORED_DKDJZUWMFB"."assembly", "__STORED_DKDJZUWMFB"."form", "__STORED_DKDJZUWMFB"."general", "__STORED_DKDJZUWMFB"."instance", "__STORED_DKDJZUWMFB"."package", "__STORED_DKDJZUWMFB"."path", "__STORED_DKDJZUWMFB"."value"
FROM "qti_queries"."__stored_dkdjzuwmfb" AS "__STORED_DKDJZUWMFB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."described_lang" ("document", "form", "general", "package", "path", "value") AS
SELECT "__STORED_4M4LSBW47G"."document", "__STORED_4M4LSBW47G"."form", "__STORED_4M4LSBW47G"."general", "__STORED_4M4LSBW47G"."package", "__STORED_4M4LSBW47G"."path", "__STORED_4M4LSBW47G"."value"
FROM "qti_queries"."__stored_4m4lsbw47g" AS "__STORED_4M4LSBW47G";

CREATE VIEW "__qti_queries_lcbrjtpncg"."entry_file_target" ("package", "target") AS
SELECT "__STORED_RVIJCVZPJK"."package", "__STORED_RVIJCVZPJK"."target"
FROM "qti_queries"."__stored_rvijcvzpjk" AS "__STORED_RVIJCVZPJK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_RF6TVETSW5"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_RF6TVETSW5"."language" + 1]::"pg_catalog"."text", "__STORED_RF6TVETSW5"."package", "__STORED_RF6TVETSW5"."path", "__STORED_RF6TVETSW5"."start"
FROM "qti_queries"."__stored_rf6tvetsw5" AS "__STORED_RF6TVETSW5";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression_attribute" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_GSL7GDQ3XW"."assembly", "__STORED_GSL7GDQ3XW"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_GSL7GDQ3XW"."base_type" + 1]::"pg_catalog"."text", "__STORED_GSL7GDQ3XW"."instance", "__STORED_GSL7GDQ3XW"."package", "__STORED_GSL7GDQ3XW"."path", "__STORED_GSL7GDQ3XW"."start"
FROM "qti_queries"."__stored_gsl7gdq3xw" AS "__STORED_GSL7GDQ3XW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression_node" ("kind", "kind_name", "language", "language_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_TEB3JO26TL"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TEB3JO26TL"."kind" + 1]::"pg_catalog"."text", "__STORED_TEB3JO26TL"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_TEB3JO26TL"."language" + 1]::"pg_catalog"."text", "__STORED_TEB3JO26TL"."package", "__STORED_TEB3JO26TL"."parent", "__STORED_TEB3JO26TL"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TEB3JO26TL"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_TEB3JO26TL"."path", "__STORED_TEB3JO26TL"."start"
FROM "qti_queries"."__stored_teb3jo26tl" AS "__STORED_TEB3JO26TL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."expression_operand" ("operator", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_3Z2SWE72PC"."operator", "__STORED_3Z2SWE72PC"."operator_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_3Z2SWE72PC"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_3Z2SWE72PC"."package", "__STORED_3Z2SWE72PC"."path", "__STORED_3Z2SWE72PC"."rank", "__STORED_3Z2SWE72PC"."start"
FROM "qti_queries"."__stored_3z2swe72pc" AS "__STORED_3Z2SWE72PC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."feedback_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_JGW7LZLHZM"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JGW7LZLHZM"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_JGW7LZLHZM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JGW7LZLHZM"."attribute" + 1]::"pg_catalog"."text", "__STORED_JGW7LZLHZM"."bytes", "__STORED_JGW7LZLHZM"."identifier", "__STORED_JGW7LZLHZM"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JGW7LZLHZM"."kind" + 1]::"pg_catalog"."text", "__STORED_JGW7LZLHZM"."package", "__STORED_JGW7LZLHZM"."path", "__STORED_JGW7LZLHZM"."start"
FROM "qti_queries"."__stored_jgw7lzlhzm" AS "__STORED_JGW7LZLHZM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."feedback_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_7O2HRQ7UVU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_7O2HRQ7UVU"."attribute" + 1]::"pg_catalog"."text", "__STORED_7O2HRQ7UVU"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_7O2HRQ7UVU"."base_type" + 1]::"pg_catalog"."text", "__STORED_7O2HRQ7UVU"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_7O2HRQ7UVU"."kind" + 1]::"pg_catalog"."text", "__STORED_7O2HRQ7UVU"."package", "__STORED_7O2HRQ7UVU"."path", "__STORED_7O2HRQ7UVU"."start"
FROM "qti_queries"."__stored_7o2hrq7uvu" AS "__STORED_7O2HRQ7UVU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_W2WYQUPGIE"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_W2WYQUPGIE"."attribute" + 1]::"pg_catalog"."text", "__STORED_W2WYQUPGIE"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_W2WYQUPGIE"."cardinality" + 1]::"pg_catalog"."text", "__STORED_W2WYQUPGIE"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_W2WYQUPGIE"."kind" + 1]::"pg_catalog"."text", "__STORED_W2WYQUPGIE"."package", "__STORED_W2WYQUPGIE"."path", "__STORED_W2WYQUPGIE"."start"
FROM "qti_queries"."__stored_w2wyqupgie" AS "__STORED_W2WYQUPGIE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."field_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_REXXU4VVSJ"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_REXXU4VVSJ"."base_type" + 1]::"pg_catalog"."text", "__STORED_REXXU4VVSJ"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_REXXU4VVSJ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_REXXU4VVSJ"."package", "__STORED_REXXU4VVSJ"."path", "__STORED_REXXU4VVSJ"."start", "__STORED_REXXU4VVSJ"."text"
FROM "qti_queries"."__stored_rexxu4vvsj" AS "__STORED_REXXU4VVSJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."filtered_section" ("assembly", "instance", "package", "path", "section", "section_path", "start") AS
SELECT "__STORED_VEBJQPXXHV"."assembly", "__STORED_VEBJQPXXHV"."instance", "__STORED_VEBJQPXXHV"."package", "__STORED_VEBJQPXXHV"."path", "__STORED_VEBJQPXXHV"."section", "__STORED_VEBJQPXXHV"."section_path", "__STORED_VEBJQPXXHV"."start"
FROM "qti_queries"."__stored_vebjqpxxhv" AS "__STORED_VEBJQPXXHV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."first_leaf" ("first", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_E3VC2BFLFX"."first", "__STORED_E3VC2BFLFX"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_E3VC2BFLFX"."kind" + 1]::"pg_catalog"."text", "__STORED_E3VC2BFLFX"."package", "__STORED_E3VC2BFLFX"."path", "__STORED_E3VC2BFLFX"."start"
FROM "qti_queries"."__stored_e3vc2bflfx" AS "__STORED_E3VC2BFLFX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."forbidden_resource_type" ("package", "path", "type") AS
SELECT "__STORED_C5YKKIK74S"."package", "__STORED_C5YKKIK74S"."path", "__STORED_C5YKKIK74S"."type"
FROM "qti_queries"."__stored_c5ykkik74s" AS "__STORED_C5YKKIK74S";

CREATE VIEW "__qti_queries_lcbrjtpncg"."forward_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_VP7DJJFAYV"."assembly", "__STORED_VP7DJJFAYV"."instance", "__STORED_VP7DJJFAYV"."package", "__STORED_VP7DJJFAYV"."start"
FROM "qti_queries"."__stored_vp7djjfayv" AS "__STORED_VP7DJJFAYV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."free_mapping_target" ("package", "path", "start") AS
SELECT "__STORED_LLSK3VLTE6"."package", "__STORED_LLSK3VLTE6"."path", "__STORED_LLSK3VLTE6"."start"
FROM "qti_queries"."__stored_llsk3vlte6" AS "__STORED_LLSK3VLTE6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."head_document" ("package", "path") AS
SELECT "__STORED_4UWSTGGEAT"."package", "__STORED_4UWSTGGEAT"."path"
FROM "qti_queries"."__stored_4uwstggeat" AS "__STORED_4UWSTGGEAT";

CREATE VIEW "__qti_queries_lcbrjtpncg"."head_qualifier_pair" ("head", "head_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_OIRQ2BP5AR"."head", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OIRQ2BP5AR"."head" + 1]::"pg_catalog"."text", "__STORED_OIRQ2BP5AR"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OIRQ2BP5AR"."kind" + 1]::"pg_catalog"."text", "__STORED_OIRQ2BP5AR"."package", "__STORED_OIRQ2BP5AR"."path", "__STORED_OIRQ2BP5AR"."start"
FROM "qti_queries"."__stored_oirq2bp5ar" AS "__STORED_OIRQ2BP5AR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."held_type" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "held_base", "held_base_name", "held_cardinality", "held_cardinality_name", "identifier", "instance", "kind", "kind_name", "package", "path", "resolution", "resolution_name", "start") AS
SELECT "__STORED_HJOMXL6JBD"."assembly", "__STORED_HJOMXL6JBD"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_HJOMXL6JBD"."base_type" + 1]::"pg_catalog"."text", "__STORED_HJOMXL6JBD"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_HJOMXL6JBD"."cardinality" + 1]::"pg_catalog"."text", "__STORED_HJOMXL6JBD"."held_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_HJOMXL6JBD"."held_base" + 1]::"pg_catalog"."text", "__STORED_HJOMXL6JBD"."held_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_HJOMXL6JBD"."held_cardinality" + 1]::"pg_catalog"."text", "__STORED_HJOMXL6JBD"."identifier", "__STORED_HJOMXL6JBD"."instance", "__STORED_HJOMXL6JBD"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_HJOMXL6JBD"."kind" + 1]::"pg_catalog"."text", "__STORED_HJOMXL6JBD"."package", "__STORED_HJOMXL6JBD"."path", "__STORED_HJOMXL6JBD"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_HJOMXL6JBD"."resolution" + 1]::"pg_catalog"."text", "__STORED_HJOMXL6JBD"."start"
FROM "qti_queries"."__stored_hjomxl6jbd" AS "__STORED_HJOMXL6JBD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."hotspot_node" ("area", "elements", "kind", "kind_name", "package", "parent_element_children", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_2ZB7T5VLXT"."area", "__STORED_2ZB7T5VLXT"."elements", "__STORED_2ZB7T5VLXT"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2ZB7T5VLXT"."kind" + 1]::"pg_catalog"."text", "__STORED_2ZB7T5VLXT"."package", "__STORED_2ZB7T5VLXT"."parent_element_children", "__STORED_2ZB7T5VLXT"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2ZB7T5VLXT"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_2ZB7T5VLXT"."path", "__STORED_2ZB7T5VLXT"."start"
FROM "qti_queries"."__stored_2zb7t5vlxt" AS "__STORED_2ZB7T5VLXT";

CREATE VIEW "__qti_queries_lcbrjtpncg"."hottext_node" ("nearest", "nearest_kind", "nearest_kind_name", "nearest_path", "package", "path", "start") AS
SELECT "__STORED_UNCHDP32LX"."nearest", "__STORED_UNCHDP32LX"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UNCHDP32LX"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_UNCHDP32LX"."nearest_path", "__STORED_UNCHDP32LX"."package", "__STORED_UNCHDP32LX"."path", "__STORED_UNCHDP32LX"."start"
FROM "qti_queries"."__stored_unchdp32lx" AS "__STORED_UNCHDP32LX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."id_binding" ("id_digest", "owner", "package", "path") AS
SELECT "__STORED_WCAYW3X5YD"."id_digest", "__STORED_WCAYW3X5YD"."owner", "__STORED_WCAYW3X5YD"."package", "__STORED_WCAYW3X5YD"."path"
FROM "qti_queries"."__stored_wcayw3x5yd" AS "__STORED_WCAYW3X5YD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."idref_target" ("assembled", "id_digest", "package", "path") AS
SELECT "__STORED_AWO4RMLB5D"."assembled", "__STORED_AWO4RMLB5D"."id_digest", "__STORED_AWO4RMLB5D"."package", "__STORED_AWO4RMLB5D"."path"
FROM "qti_queries"."__stored_awo4rmlb5d" AS "__STORED_AWO4RMLB5D";

CREATE VIEW "__qti_queries_lcbrjtpncg"."instance_document" ("document", "package") AS
SELECT "__STORED_4TXA5KVYIR"."document", "__STORED_4TXA5KVYIR"."package"
FROM "qti_queries"."__stored_4txa5kvyir" AS "__STORED_4TXA5KVYIR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."integer_aggregate" ("assembly", "instance", "operator", "operator_base", "operator_base_name", "package", "path") AS
SELECT "__STORED_Y52GFHSLEI"."assembly", "__STORED_Y52GFHSLEI"."instance", "__STORED_Y52GFHSLEI"."operator", "__STORED_Y52GFHSLEI"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_Y52GFHSLEI"."operator_base" + 1]::"pg_catalog"."text", "__STORED_Y52GFHSLEI"."package", "__STORED_Y52GFHSLEI"."path"
FROM "qti_queries"."__stored_y52gfhslei" AS "__STORED_Y52GFHSLEI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."interaction_node" ("kind", "kind_name", "module_forms", "package", "path", "start") AS
SELECT "__STORED_OVVLZGGMLI"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_OVVLZGGMLI"."kind" + 1]::"pg_catalog"."text", "__STORED_OVVLZGGMLI"."module_forms", "__STORED_OVVLZGGMLI"."package", "__STORED_OVVLZGGMLI"."path", "__STORED_OVVLZGGMLI"."start"
FROM "qti_queries"."__stored_ovvlzggmli" AS "__STORED_OVVLZGGMLI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."interpolated_lookup" ("assembly", "declaration", "instance", "package", "path", "start") AS
SELECT "__STORED_T6URFIRZZX"."assembly", "__STORED_T6URFIRZZX"."declaration", "__STORED_T6URFIRZZX"."instance", "__STORED_T6URFIRZZX"."package", "__STORED_T6URFIRZZX"."path", "__STORED_T6URFIRZZX"."start"
FROM "qti_queries"."__stored_t6urfirzzx" AS "__STORED_T6URFIRZZX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_mapping" ("item", "package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_C6UMMSDDKB"."item", "__STORED_C6UMMSDDKB"."package", "__STORED_C6UMMSDDKB"."path", "__STORED_C6UMMSDDKB"."ref", "__STORED_C6UMMSDDKB"."source", "__STORED_C6UMMSDDKB"."start", "__STORED_C6UMMSDDKB"."target"
FROM "qti_queries"."__stored_c6ummsddkb" AS "__STORED_C6UMMSDDKB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_mode" ("adaptive", "package", "path") AS
SELECT "__STORED_ECM5SE363A"."adaptive", "__STORED_ECM5SE363A"."package", "__STORED_ECM5SE363A"."path"
FROM "qti_queries"."__stored_ecm5se363a" AS "__STORED_ECM5SE363A";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start", "variable") AS
SELECT "__STORED_D5SC4NUTRT"."assembly", "__STORED_D5SC4NUTRT"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_D5SC4NUTRT"."attribute" + 1]::"pg_catalog"."text", "__STORED_D5SC4NUTRT"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_D5SC4NUTRT"."base_type" + 1]::"pg_catalog"."text", "__STORED_D5SC4NUTRT"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_D5SC4NUTRT"."cardinality" + 1]::"pg_catalog"."text", "__STORED_D5SC4NUTRT"."instance", "__STORED_D5SC4NUTRT"."package", "__STORED_D5SC4NUTRT"."path", "__STORED_D5SC4NUTRT"."start", "__STORED_D5SC4NUTRT"."variable"
FROM "qti_queries"."__stored_d5sc4nutrt" AS "__STORED_D5SC4NUTRT";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_category" ("category", "package", "path", "start") AS
SELECT "__STORED_KW336V4AVF"."category", "__STORED_KW336V4AVF"."package", "__STORED_KW336V4AVF"."path", "__STORED_KW336V4AVF"."start"
FROM "qti_queries"."__stored_kw336v4avf" AS "__STORED_KW336V4AVF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_resource" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_QHWKYRFAZ3"."package", "__STORED_QHWKYRFAZ3"."path", "__STORED_QHWKYRFAZ3"."start", "__STORED_QHWKYRFAZ3"."target", "__STORED_QHWKYRFAZ3"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_QHWKYRFAZ3"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_qhwkyrfaz3" AS "__STORED_QHWKYRFAZ3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_section" ("identifier", "package", "path", "section", "start") AS
SELECT "__STORED_UVSQZ2725S"."identifier", "__STORED_UVSQZ2725S"."package", "__STORED_UVSQZ2725S"."path", "__STORED_UVSQZ2725S"."section", "__STORED_UVSQZ2725S"."start"
FROM "qti_queries"."__stored_uvsqz2725s" AS "__STORED_UVSQZ2725S";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_table" ("package", "path", "start", "table", "table_name", "variable") AS
SELECT "__STORED_6CTEPO2RXU"."package", "__STORED_6CTEPO2RXU"."path", "__STORED_6CTEPO2RXU"."start", "__STORED_6CTEPO2RXU"."table", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6CTEPO2RXU"."table" + 1]::"pg_catalog"."text", "__STORED_6CTEPO2RXU"."variable"
FROM "qti_queries"."__stored_6ctepo2rxu" AS "__STORED_6CTEPO2RXU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_ref_trait_item" ("item_package", "item_path", "package", "path", "start", "trait", "trait_name") AS
SELECT "__STORED_CF2IOT75SZ"."item_package", "__STORED_CF2IOT75SZ"."item_path", "__STORED_CF2IOT75SZ"."package", "__STORED_CF2IOT75SZ"."path", "__STORED_CF2IOT75SZ"."start", "__STORED_CF2IOT75SZ"."trait", ("qti"."__item_trait_kind_names_zpw6gctno4"())["__STORED_CF2IOT75SZ"."trait" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_cf2iot75sz" AS "__STORED_CF2IOT75SZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_scoped_reading" ("assembly", "package", "path", "start") AS
SELECT "__STORED_U7SICTJVNI"."assembly", "__STORED_U7SICTJVNI"."package", "__STORED_U7SICTJVNI"."path", "__STORED_U7SICTJVNI"."start"
FROM "qti_queries"."__stored_u7sictjvni" AS "__STORED_U7SICTJVNI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_template_default" ("item", "package", "path", "ref", "start", "template") AS
SELECT "__STORED_ZJLND2Q3H4"."item", "__STORED_ZJLND2Q3H4"."package", "__STORED_ZJLND2Q3H4"."path", "__STORED_ZJLND2Q3H4"."ref", "__STORED_ZJLND2Q3H4"."start", "__STORED_ZJLND2Q3H4"."template"
FROM "qti_queries"."__stored_zjlnd2q3h4" AS "__STORED_ZJLND2Q3H4";

CREATE VIEW "__qti_queries_lcbrjtpncg"."item_trait" ("package", "path", "trait", "trait_name") AS
SELECT "__STORED_CQM4F5AROI"."package", "__STORED_CQM4F5AROI"."path", "__STORED_CQM4F5AROI"."trait", ("qti"."__item_trait_kind_names_zpw6gctno4"())["__STORED_CQM4F5AROI"."trait" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_cqm4f5aroi" AS "__STORED_CQM4F5AROI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."judged_placed_idref" ("assembly", "id_digest", "package") AS
SELECT "__STORED_HNZ72TOKXJ"."assembly", "__STORED_HNZ72TOKXJ"."id_digest", "__STORED_HNZ72TOKXJ"."package"
FROM "qti_queries"."__stored_hnz72tokxj" AS "__STORED_HNZ72TOKXJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."known_operand_base" ("assembly", "base_type", "base_type_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_2IITG4YUU5"."assembly", "__STORED_2IITG4YUU5"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_2IITG4YUU5"."base_type" + 1]::"pg_catalog"."text", "__STORED_2IITG4YUU5"."instance", "__STORED_2IITG4YUU5"."operator", "__STORED_2IITG4YUU5"."package", "__STORED_2IITG4YUU5"."path"
FROM "qti_queries"."__stored_2iitg4yuu5" AS "__STORED_2IITG4YUU5";

CREATE VIEW "__qti_queries_lcbrjtpncg"."known_operand_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_GVI2HWWCEO"."assembly", "__STORED_GVI2HWWCEO"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_GVI2HWWCEO"."cardinality" + 1]::"pg_catalog"."text", "__STORED_GVI2HWWCEO"."instance", "__STORED_GVI2HWWCEO"."operator", "__STORED_GVI2HWWCEO"."package", "__STORED_GVI2HWWCEO"."path"
FROM "qti_queries"."__stored_gvi2hwwceo" AS "__STORED_GVI2HWWCEO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."label_use" ("package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_HDNVY46YWJ"."package", "__STORED_HDNVY46YWJ"."path", "__STORED_HDNVY46YWJ"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_HDNVY46YWJ"."root_kind" + 1]::"pg_catalog"."text", "__STORED_HDNVY46YWJ"."start"
FROM "qti_queries"."__stored_hdnvy46ywj" AS "__STORED_HDNVY46YWJ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."late_submission" ("package", "path", "scope") AS
SELECT "__STORED_E5XQGYHNT6"."package", "__STORED_E5XQGYHNT6"."path", "__STORED_E5XQGYHNT6"."scope"
FROM "qti_queries"."__stored_e5xqgyhnt6" AS "__STORED_E5XQGYHNT6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."least_choice_bound" ("choices", "kind", "kind_name", "least_value", "min_written", "package", "path", "start") AS
SELECT "__STORED_R3S6FTT3RV"."choices", "__STORED_R3S6FTT3RV"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_R3S6FTT3RV"."kind" + 1]::"pg_catalog"."text", "__STORED_R3S6FTT3RV"."least_value", "__STORED_R3S6FTT3RV"."min_written", "__STORED_R3S6FTT3RV"."package", "__STORED_R3S6FTT3RV"."path", "__STORED_R3S6FTT3RV"."start"
FROM "qti_queries"."__stored_r3s6ftt3rv" AS "__STORED_R3S6FTT3RV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."least_one_apply" ("apply", "package", "path") AS
SELECT "__STORED_QRHCWKYJ3K"."apply", "__STORED_QRHCWKYJ3K"."package", "__STORED_QRHCWKYJ3K"."path"
FROM "qti_queries"."__stored_qrhcwkyj3k" AS "__STORED_QRHCWKYJ3K";

CREATE VIEW "__qti_queries_lcbrjtpncg"."least_two_apply" ("apply", "package", "path") AS
SELECT "__STORED_6MXSMSEKNR"."apply", "__STORED_6MXSMSEKNR"."package", "__STORED_6MXSMSEKNR"."path"
FROM "qti_queries"."__stored_6mxsmseknr" AS "__STORED_6MXSMSEKNR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."link_reading" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_277PTT77IC"."assembly", "__STORED_277PTT77IC"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_277PTT77IC"."attribute" + 1]::"pg_catalog"."text", "__STORED_277PTT77IC"."package", "__STORED_277PTT77IC"."path", "__STORED_277PTT77IC"."scope", "__STORED_277PTT77IC"."scope_instance", "__STORED_277PTT77IC"."scope_path", "__STORED_277PTT77IC"."start", "__STORED_277PTT77IC"."variable"
FROM "qti_queries"."__stored_277ptt77ic" AS "__STORED_277PTT77IC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."listed_identifier" ("package", "path", "record") AS
SELECT "__STORED_P77BWCQYAR"."package", "__STORED_P77BWCQYAR"."path", "__STORED_P77BWCQYAR"."record"
FROM "qti_queries"."__stored_p77bwcqyar" AS "__STORED_P77BWCQYAR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."listed_lang" ("general", "lang", "package", "path") AS
SELECT "__STORED_65UPVIJI3N"."general", "__STORED_65UPVIJI3N"."lang", "__STORED_65UPVIJI3N"."package", "__STORED_65UPVIJI3N"."path"
FROM "qti_queries"."__stored_65upviji3n" AS "__STORED_65UPVIJI3N";

CREATE VIEW "__qti_queries_lcbrjtpncg"."listed_title" ("package", "path", "record") AS
SELECT "__STORED_I2UPUUY2YM"."package", "__STORED_I2UPUUY2YM"."path", "__STORED_I2UPUUY2YM"."record"
FROM "qti_queries"."__stored_i2upuuy2ym" AS "__STORED_I2UPUUY2YM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."lookup_table_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_MQG46TYSKO"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_MQG46TYSKO"."cardinality" + 1]::"pg_catalog"."text", "__STORED_MQG46TYSKO"."package", "__STORED_MQG46TYSKO"."path", "__STORED_MQG46TYSKO"."start"
FROM "qti_queries"."__stored_mqg46tysko" AS "__STORED_MQG46TYSKO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."lookup_value_type" ("base_type", "base_type_name", "package", "path", "start", "value") AS
SELECT "__STORED_DLMA3QSO74"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_DLMA3QSO74"."base_type" + 1]::"pg_catalog"."text", "__STORED_DLMA3QSO74"."package", "__STORED_DLMA3QSO74"."path", "__STORED_DLMA3QSO74"."start", "__STORED_DLMA3QSO74"."value"
FROM "qti_queries"."__stored_dlma3qso74" AS "__STORED_DLMA3QSO74";

CREATE VIEW "__qti_queries_lcbrjtpncg"."map_key_type" ("base_type", "base_type_name", "key", "package", "path", "start") AS
SELECT "__STORED_WY3XAKFGT2"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_WY3XAKFGT2"."base_type" + 1]::"pg_catalog"."text", "__STORED_WY3XAKFGT2"."key", "__STORED_WY3XAKFGT2"."package", "__STORED_WY3XAKFGT2"."path", "__STORED_WY3XAKFGT2"."start"
FROM "qti_queries"."__stored_wy3xakfgt2" AS "__STORED_WY3XAKFGT2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mapped_response_declaration" ("package", "path") AS
SELECT "__STORED_KMO7FFR3CO"."package", "__STORED_KMO7FFR3CO"."path"
FROM "qti_queries"."__stored_kmo7ffr3co" AS "__STORED_KMO7FFR3CO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mapping_base_type" ("base_type", "base_type_name", "package", "path", "start") AS
SELECT "__STORED_OMYLESW5UE"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_OMYLESW5UE"."base_type" + 1]::"pg_catalog"."text", "__STORED_OMYLESW5UE"."package", "__STORED_OMYLESW5UE"."path", "__STORED_OMYLESW5UE"."start"
FROM "qti_queries"."__stored_omylesw5ue" AS "__STORED_OMYLESW5UE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mapping_cardinality" ("cardinality", "cardinality_name", "package", "path", "start") AS
SELECT "__STORED_6PKGAIWUVS"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_6PKGAIWUVS"."cardinality" + 1]::"pg_catalog"."text", "__STORED_6PKGAIWUVS"."package", "__STORED_6PKGAIWUVS"."path", "__STORED_6PKGAIWUVS"."start"
FROM "qti_queries"."__stored_6pkgaiwuvs" AS "__STORED_6PKGAIWUVS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mastery_ceiling" ("mastery_value", "normal_maximum", "package", "path", "start") AS
SELECT "__STORED_LETOPJXQUN"."mastery_value", "__STORED_LETOPJXQUN"."normal_maximum", "__STORED_LETOPJXQUN"."package", "__STORED_LETOPJXQUN"."path", "__STORED_LETOPJXQUN"."start"
FROM "qti_queries"."__stored_letopjxqun" AS "__STORED_LETOPJXQUN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."mastery_floor" ("mastery_value", "normal_minimum", "package", "path", "start") AS
SELECT "__STORED_5YLP55YIOV"."mastery_value", "__STORED_5YLP55YIOV"."normal_minimum", "__STORED_5YLP55YIOV"."package", "__STORED_5YLP55YIOV"."path", "__STORED_5YLP55YIOV"."start"
FROM "qti_queries"."__stored_5ylp55yiov" AS "__STORED_5YLP55YIOV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."matched_identifier" ("package", "path", "record") AS
SELECT "__STORED_S532VDEDKC"."package", "__STORED_S532VDEDKC"."path", "__STORED_S532VDEDKC"."record"
FROM "qti_queries"."__stored_s532vdedkc" AS "__STORED_S532VDEDKC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."matched_title" ("package", "path", "record") AS
SELECT "__STORED_5WZURTXKMV"."package", "__STORED_5WZURTXKMV"."path", "__STORED_5WZURTXKMV"."record"
FROM "qti_queries"."__stored_5wzurtxkmv" AS "__STORED_5WZURTXKMV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."math_operand" ("name", "operator", "package", "path", "rank") AS
SELECT "__STORED_O3D3U7CY5O"."name", "__STORED_O3D3U7CY5O"."operator", "__STORED_O3D3U7CY5O"."package", "__STORED_O3D3U7CY5O"."path", "__STORED_O3D3U7CY5O"."rank"
FROM "qti_queries"."__stored_o3d3u7cy5o" AS "__STORED_O3D3U7CY5O";

CREATE VIEW "__qti_queries_lcbrjtpncg"."max_attempts" ("attempts", "package", "path", "scope") AS
SELECT "__STORED_ELJRDYZUYM"."attempts", "__STORED_ELJRDYZUYM"."package", "__STORED_ELJRDYZUYM"."path", "__STORED_ELJRDYZUYM"."scope"
FROM "qti_queries"."__stored_eljrdyzuym" AS "__STORED_ELJRDYZUYM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."max_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_JBRLRFPHRR"."package", "__STORED_JBRLRFPHRR"."path", "__STORED_JBRLRFPHRR"."scope", "__STORED_JBRLRFPHRR"."seconds"
FROM "qti_queries"."__stored_jbrlrfphrr" AS "__STORED_JBRLRFPHRR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."min_time" ("package", "path", "scope", "seconds") AS
SELECT "__STORED_UGH7T7RENW"."package", "__STORED_UGH7T7RENW"."path", "__STORED_UGH7T7RENW"."scope", "__STORED_UGH7T7RENW"."seconds"
FROM "qti_queries"."__stored_ugh7t7renw" AS "__STORED_UGH7T7RENW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."most_choice_bound" ("choices", "kind", "kind_name", "min_written", "most_value", "package", "path", "start") AS
SELECT "__STORED_F4H6XRIYHL"."choices", "__STORED_F4H6XRIYHL"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_F4H6XRIYHL"."kind" + 1]::"pg_catalog"."text", "__STORED_F4H6XRIYHL"."min_written", "__STORED_F4H6XRIYHL"."most_value", "__STORED_F4H6XRIYHL"."package", "__STORED_F4H6XRIYHL"."path", "__STORED_F4H6XRIYHL"."start"
FROM "qti_queries"."__stored_f4h6xriyhl" AS "__STORED_F4H6XRIYHL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."most_one_argument" ("apply", "package", "path", "start") AS
SELECT "__STORED_4X7HJD2MAR"."apply", "__STORED_4X7HJD2MAR"."package", "__STORED_4X7HJD2MAR"."path", "__STORED_4X7HJD2MAR"."start"
FROM "qti_queries"."__stored_4x7hjd2mar" AS "__STORED_4X7HJD2MAR";

CREATE VIEW "__qti_queries_lcbrjtpncg"."most_two_argument_pair" ("apply", "first", "package", "path", "second") AS
SELECT "__STORED_O5PK72JGXB"."apply", "__STORED_O5PK72JGXB"."first", "__STORED_O5PK72JGXB"."package", "__STORED_O5PK72JGXB"."path", "__STORED_O5PK72JGXB"."second"
FROM "qti_queries"."__stored_o5pk72jgxb" AS "__STORED_O5PK72JGXB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."named" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_RZZSWMKCHG"."bytes", "__STORED_RZZSWMKCHG"."identifier", "__STORED_RZZSWMKCHG"."package", "__STORED_RZZSWMKCHG"."path", "__STORED_RZZSWMKCHG"."start"
FROM "qti_queries"."__stored_rzzswmkchg" AS "__STORED_RZZSWMKCHG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."named_item_ref" ("identifier", "identifier_digest", "item", "package", "path", "start") AS
SELECT "__STORED_4NPLQ7URET"."identifier", "__STORED_4NPLQ7URET"."identifier_digest", "__STORED_4NPLQ7URET"."item", "__STORED_4NPLQ7URET"."package", "__STORED_4NPLQ7URET"."path", "__STORED_4NPLQ7URET"."start"
FROM "qti_queries"."__stored_4nplq7uret" AS "__STORED_4NPLQ7URET";

CREATE VIEW "__qti_queries_lcbrjtpncg"."naming_item_ref" ("package", "path", "start") AS
SELECT "__STORED_FCG3DMLJKP"."package", "__STORED_FCG3DMLJKP"."path", "__STORED_FCG3DMLJKP"."start"
FROM "qti_queries"."__stored_fcg3dmljkp" AS "__STORED_FCG3DMLJKP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."non_container_strings" ("least_value", "package", "path", "start") AS
SELECT "__STORED_6MZV2QFHVC"."least_value", "__STORED_6MZV2QFHVC"."package", "__STORED_6MZV2QFHVC"."path", "__STORED_6MZV2QFHVC"."start"
FROM "qti_queries"."__stored_6mzv2qfhvc" AS "__STORED_6MZV2QFHVC";

CREATE VIEW "__qti_queries_lcbrjtpncg"."object_identifier" ("kind", "kind_name", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JLOLPR4E2I"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JLOLPR4E2I"."kind" + 1]::"pg_catalog"."text", "__STORED_JLOLPR4E2I"."package", "__STORED_JLOLPR4E2I"."path", "__STORED_JLOLPR4E2I"."start", "__STORED_JLOLPR4E2I"."value", "__STORED_JLOLPR4E2I"."value_digest"
FROM "qti_queries"."__stored_jlolpr4e2i" AS "__STORED_JLOLPR4E2I";

CREATE VIEW "__qti_queries_lcbrjtpncg"."one_tail_cardinality" ("assembly", "cardinality", "cardinality_name", "instance", "operator", "package", "path") AS
SELECT "__STORED_HPGWPQRFZH"."assembly", "__STORED_HPGWPQRFZH"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_HPGWPQRFZH"."cardinality" + 1]::"pg_catalog"."text", "__STORED_HPGWPQRFZH"."instance", "__STORED_HPGWPQRFZH"."operator", "__STORED_HPGWPQRFZH"."package", "__STORED_HPGWPQRFZH"."path"
FROM "qti_queries"."__stored_hpgwpqrfzh" AS "__STORED_HPGWPQRFZH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_name_node" ("expanded", "kind", "kind_name", "namespace", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_WFQV5UYR7S"."expanded", "__STORED_WFQV5UYR7S"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_WFQV5UYR7S"."kind" + 1]::"pg_catalog"."text", "__STORED_WFQV5UYR7S"."namespace", "__STORED_WFQV5UYR7S"."package", "__STORED_WFQV5UYR7S"."parent", "__STORED_WFQV5UYR7S"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_WFQV5UYR7S"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_WFQV5UYR7S"."path", "__STORED_WFQV5UYR7S"."start"
FROM "qti_queries"."__stored_wfqv5uyr7s" AS "__STORED_WFQV5UYR7S";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_name_under_foreign" ("kind", "kind_name", "namespace", "package", "parent_namespace", "path", "start") AS
SELECT "__STORED_RQTUAOHDI3"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_RQTUAOHDI3"."kind" + 1]::"pg_catalog"."text", "__STORED_RQTUAOHDI3"."namespace", "__STORED_RQTUAOHDI3"."package", "__STORED_RQTUAOHDI3"."parent_namespace", "__STORED_RQTUAOHDI3"."path", "__STORED_RQTUAOHDI3"."start"
FROM "qti_queries"."__stored_rqtuaohdi3" AS "__STORED_RQTUAOHDI3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_type_node" ("governor", "governor_name", "kind", "kind_name", "package", "parent_kind", "parent_kind_name", "path", "start", "type", "type_name") AS
SELECT "__STORED_FBV3USY4TG"."governor", ("qti"."__governor_names_5iyqoypcnh"())["__STORED_FBV3USY4TG"."governor" + 1]::"pg_catalog"."text", "__STORED_FBV3USY4TG"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_FBV3USY4TG"."kind" + 1]::"pg_catalog"."text", "__STORED_FBV3USY4TG"."package", "__STORED_FBV3USY4TG"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_FBV3USY4TG"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_FBV3USY4TG"."path", "__STORED_FBV3USY4TG"."start", "__STORED_FBV3USY4TG"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_FBV3USY4TG"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_fbv3usy4tg" AS "__STORED_FBV3USY4TG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."open_type_under_foreign" ("package", "parent_namespace", "path", "start", "type", "type_name") AS
SELECT "__STORED_XGSLUKTEQB"."package", "__STORED_XGSLUKTEQB"."parent_namespace", "__STORED_XGSLUKTEQB"."path", "__STORED_XGSLUKTEQB"."start", "__STORED_XGSLUKTEQB"."type", ("qti"."__type_name_names_ksmacbo3df"())["__STORED_XGSLUKTEQB"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_xgslukteqb" AS "__STORED_XGSLUKTEQB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."operand_of" ("assembly", "base_type", "base_type_name", "base_type_bit", "cardinality", "cardinality_name", "cardinality_bit", "instance", "operator", "operator_base", "operator_base_name", "operator_cardinality", "operator_cardinality_name", "operator_kind", "operator_kind_name", "package", "path", "rank", "start") AS
SELECT "__STORED_2F6ZGUZZ64"."assembly", "__STORED_2F6ZGUZZ64"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_2F6ZGUZZ64"."base_type" + 1]::"pg_catalog"."text", "__STORED_2F6ZGUZZ64"."base_type_bit", "__STORED_2F6ZGUZZ64"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_2F6ZGUZZ64"."cardinality" + 1]::"pg_catalog"."text", "__STORED_2F6ZGUZZ64"."cardinality_bit", "__STORED_2F6ZGUZZ64"."instance", "__STORED_2F6ZGUZZ64"."operator", "__STORED_2F6ZGUZZ64"."operator_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_2F6ZGUZZ64"."operator_base" + 1]::"pg_catalog"."text", "__STORED_2F6ZGUZZ64"."operator_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_2F6ZGUZZ64"."operator_cardinality" + 1]::"pg_catalog"."text", "__STORED_2F6ZGUZZ64"."operator_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2F6ZGUZZ64"."operator_kind" + 1]::"pg_catalog"."text", "__STORED_2F6ZGUZZ64"."package", "__STORED_2F6ZGUZZ64"."path", "__STORED_2F6ZGUZZ64"."rank", "__STORED_2F6ZGUZZ64"."start"
FROM "qti_queries"."__stored_2f6zguzz64" AS "__STORED_2F6ZGUZZ64";

CREATE VIEW "__qti_queries_lcbrjtpncg"."other_vocabulary_type" ("package", "path", "type") AS
SELECT "__STORED_327WEP26ML"."package", "__STORED_327WEP26ML"."path", "__STORED_327WEP26ML"."type"
FROM "qti_queries"."__stored_327wep26ml" AS "__STORED_327WEP26ML";

CREATE VIEW "__qti_queries_lcbrjtpncg"."outside_feedback" ("package", "path", "start") AS
SELECT "__STORED_YKCNKESSS2"."package", "__STORED_YKCNKESSS2"."path", "__STORED_YKCNKESSS2"."start"
FROM "qti_queries"."__stored_ykcnkesss2" AS "__STORED_YKCNKESSS2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."packaged_template_default" ("package", "path", "ref", "start") AS
SELECT "__STORED_OKBM3ZFGFX"."package", "__STORED_OKBM3ZFGFX"."path", "__STORED_OKBM3ZFGFX"."ref", "__STORED_OKBM3ZFGFX"."start"
FROM "qti_queries"."__stored_okbm3zfgfx" AS "__STORED_OKBM3ZFGFX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "start") AS
SELECT "__STORED_JLTYISSFBZ"."assembly", "__STORED_JLTYISSFBZ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JLTYISSFBZ"."attribute" + 1]::"pg_catalog"."text", "__STORED_JLTYISSFBZ"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_JLTYISSFBZ"."base_type" + 1]::"pg_catalog"."text", "__STORED_JLTYISSFBZ"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_JLTYISSFBZ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_JLTYISSFBZ"."instance", "__STORED_JLTYISSFBZ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JLTYISSFBZ"."kind" + 1]::"pg_catalog"."text", "__STORED_JLTYISSFBZ"."package", "__STORED_JLTYISSFBZ"."start"
FROM "qti_queries"."__stored_jltyissfbz" AS "__STORED_JLTYISSFBZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_TLM2PZWSOB"."assembly", "__STORED_TLM2PZWSOB"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_TLM2PZWSOB"."attribute" + 1]::"pg_catalog"."text", "__STORED_TLM2PZWSOB"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_TLM2PZWSOB"."cardinality" + 1]::"pg_catalog"."text", "__STORED_TLM2PZWSOB"."instance", "__STORED_TLM2PZWSOB"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_TLM2PZWSOB"."kind" + 1]::"pg_catalog"."text", "__STORED_TLM2PZWSOB"."package", "__STORED_TLM2PZWSOB"."path", "__STORED_TLM2PZWSOB"."start"
FROM "qti_queries"."__stored_tlm2pzwsob" AS "__STORED_TLM2PZWSOB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_F7FOSIXUTP"."assembly", "__STORED_F7FOSIXUTP"."identifier", "__STORED_F7FOSIXUTP"."instance", "__STORED_F7FOSIXUTP"."package", "__STORED_F7FOSIXUTP"."path", "__STORED_F7FOSIXUTP"."start"
FROM "qti_queries"."__stored_f7fosixutp" AS "__STORED_F7FOSIXUTP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_choice_space_name" ("assembly", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_77WRFD3W5E"."assembly", "__STORED_77WRFD3W5E"."identifier", "__STORED_77WRFD3W5E"."instance", "__STORED_77WRFD3W5E"."package", "__STORED_77WRFD3W5E"."path", "__STORED_77WRFD3W5E"."start"
FROM "qti_queries"."__stored_77wrfd3w5e" AS "__STORED_77WRFD3W5E";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_expression_node" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_LAX5ODJMTG"."assembly", "__STORED_LAX5ODJMTG"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_LAX5ODJMTG"."base_type" + 1]::"pg_catalog"."text", "__STORED_LAX5ODJMTG"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_LAX5ODJMTG"."cardinality" + 1]::"pg_catalog"."text", "__STORED_LAX5ODJMTG"."instance", "__STORED_LAX5ODJMTG"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LAX5ODJMTG"."kind" + 1]::"pg_catalog"."text", "__STORED_LAX5ODJMTG"."package", "__STORED_LAX5ODJMTG"."parent", "__STORED_LAX5ODJMTG"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_LAX5ODJMTG"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_LAX5ODJMTG"."path", "__STORED_LAX5ODJMTG"."start"
FROM "qti_queries"."__stored_lax5odjmtg" AS "__STORED_LAX5ODJMTG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_expression_site" ("assembly", "instance", "package", "path", "start") AS
SELECT "__STORED_LEHCHGHF4O"."assembly", "__STORED_LEHCHGHF4O"."instance", "__STORED_LEHCHGHF4O"."package", "__STORED_LEHCHGHF4O"."path", "__STORED_LEHCHGHF4O"."start"
FROM "qti_queries"."__stored_lehchghf4o" AS "__STORED_LEHCHGHF4O";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_filter" ("assembly", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_KT5HGANSME"."assembly", "__STORED_KT5HGANSME"."package", "__STORED_KT5HGANSME"."path", "__STORED_KT5HGANSME"."start", "__STORED_KT5HGANSME"."value", "__STORED_KT5HGANSME"."value_digest"
FROM "qti_queries"."__stored_kt5hgansme" AS "__STORED_KT5HGANSME";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_include_path" ("package", "path", "start") AS
SELECT "__STORED_EZ435THQI4"."package", "__STORED_EZ435THQI4"."path", "__STORED_EZ435THQI4"."start"
FROM "qti_queries"."__stored_ez435thqi4" AS "__STORED_EZ435THQI4";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_reference" ("assembly", "instance", "package", "start", "token_digest") AS
SELECT "__STORED_HQFK226AJH"."assembly", "__STORED_HQFK226AJH"."instance", "__STORED_HQFK226AJH"."package", "__STORED_HQFK226AJH"."start", "__STORED_HQFK226AJH"."token_digest"
FROM "qti_queries"."__stored_hqfk226ajh" AS "__STORED_HQFK226AJH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_reference_site" ("assembly", "attribute", "attribute_name", "identifier", "instance", "package", "path", "start") AS
SELECT "__STORED_LDXELLFAJO"."assembly", "__STORED_LDXELLFAJO"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_LDXELLFAJO"."attribute" + 1]::"pg_catalog"."text", "__STORED_LDXELLFAJO"."identifier", "__STORED_LDXELLFAJO"."instance", "__STORED_LDXELLFAJO"."package", "__STORED_LDXELLFAJO"."path", "__STORED_LDXELLFAJO"."start"
FROM "qti_queries"."__stored_ldxellfajo" AS "__STORED_LDXELLFAJO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_share_dominator" ("assembly", "at", "instance", "package", "share", "share_instance", "target_instance", "target_start") AS
SELECT "__STORED_X2OXDGNHI4"."assembly", "__STORED_X2OXDGNHI4"."at", "__STORED_X2OXDGNHI4"."instance", "__STORED_X2OXDGNHI4"."package", "__STORED_X2OXDGNHI4"."share", "__STORED_X2OXDGNHI4"."share_instance", "__STORED_X2OXDGNHI4"."target_instance", "__STORED_X2OXDGNHI4"."target_start"
FROM "qti_queries"."__stored_x2oxdgnhi4" AS "__STORED_X2OXDGNHI4";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_single_binding_most" ("assembly", "attribute", "attribute_name", "instance", "most_value", "package", "start") AS
SELECT "__STORED_T6A6ZR7R4D"."assembly", "__STORED_T6A6ZR7R4D"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_T6A6ZR7R4D"."attribute" + 1]::"pg_catalog"."text", "__STORED_T6A6ZR7R4D"."instance", "__STORED_T6A6ZR7R4D"."most_value", "__STORED_T6A6ZR7R4D"."package", "__STORED_T6A6ZR7R4D"."start"
FROM "qti_queries"."__stored_t6a6zr7r4d" AS "__STORED_T6A6ZR7R4D";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_single_response_gap" ("assembly", "gap", "gap_path", "instance", "package", "start") AS
SELECT "__STORED_K2C3NDKUI3"."assembly", "__STORED_K2C3NDKUI3"."gap", "__STORED_K2C3NDKUI3"."gap_path", "__STORED_K2C3NDKUI3"."instance", "__STORED_K2C3NDKUI3"."package", "__STORED_K2C3NDKUI3"."start"
FROM "qti_queries"."__stored_k2c3ndkui3" AS "__STORED_K2C3NDKUI3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_test_reference" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_T4FJX2P76N"."assembly", "__STORED_T4FJX2P76N"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_T4FJX2P76N"."attribute" + 1]::"pg_catalog"."text", "__STORED_T4FJX2P76N"."package", "__STORED_T4FJX2P76N"."path", "__STORED_T4FJX2P76N"."start"
FROM "qti_queries"."__stored_t4fjx2p76n" AS "__STORED_T4FJX2P76N";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_base" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "instance", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_6RHE4LPASS"."assembly", "__STORED_6RHE4LPASS"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_6RHE4LPASS"."attribute" + 1]::"pg_catalog"."text", "__STORED_6RHE4LPASS"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_6RHE4LPASS"."base_type" + 1]::"pg_catalog"."text", "__STORED_6RHE4LPASS"."instance", "__STORED_6RHE4LPASS"."package", "__STORED_6RHE4LPASS"."path", "__STORED_6RHE4LPASS"."start", "__STORED_6RHE4LPASS"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_6RHE4LPASS"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_6rhe4lpass" AS "__STORED_6RHE4LPASS";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_cardinality" ("assembly", "attribute", "attribute_name", "cardinality", "cardinality_name", "decl_cardinality", "decl_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_GFTD7NOTQU"."assembly", "__STORED_GFTD7NOTQU"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_GFTD7NOTQU"."attribute" + 1]::"pg_catalog"."text", "__STORED_GFTD7NOTQU"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_GFTD7NOTQU"."cardinality" + 1]::"pg_catalog"."text", "__STORED_GFTD7NOTQU"."decl_cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_GFTD7NOTQU"."decl_cardinality" + 1]::"pg_catalog"."text", "__STORED_GFTD7NOTQU"."instance", "__STORED_GFTD7NOTQU"."package", "__STORED_GFTD7NOTQU"."path", "__STORED_GFTD7NOTQU"."start"
FROM "qti_queries"."__stored_gftd7notqu" AS "__STORED_GFTD7NOTQU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_declaration" ("base_type", "base_type_name", "decl_path", "decl_start", "package") AS
SELECT "__STORED_S6KVPJWGD7"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_S6KVPJWGD7"."base_type" + 1]::"pg_catalog"."text", "__STORED_S6KVPJWGD7"."decl_path", "__STORED_S6KVPJWGD7"."decl_start", "__STORED_S6KVPJWGD7"."package"
FROM "qti_queries"."__stored_s6kvpjwgd7" AS "__STORED_S6KVPJWGD7";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "declaration", "declaration_kind", "declaration_kind_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "start") AS
SELECT "__STORED_VBGRPGHNHM"."assembly", "__STORED_VBGRPGHNHM"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_VBGRPGHNHM"."attribute" + 1]::"pg_catalog"."text", "__STORED_VBGRPGHNHM"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_VBGRPGHNHM"."base_type" + 1]::"pg_catalog"."text", "__STORED_VBGRPGHNHM"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_VBGRPGHNHM"."cardinality" + 1]::"pg_catalog"."text", "__STORED_VBGRPGHNHM"."declaration", "__STORED_VBGRPGHNHM"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_VBGRPGHNHM"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_VBGRPGHNHM"."identifier", "__STORED_VBGRPGHNHM"."instance", "__STORED_VBGRPGHNHM"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_VBGRPGHNHM"."kind" + 1]::"pg_catalog"."text", "__STORED_VBGRPGHNHM"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_VBGRPGHNHM"."language" + 1]::"pg_catalog"."text", "__STORED_VBGRPGHNHM"."package", "__STORED_VBGRPGHNHM"."path", "__STORED_VBGRPGHNHM"."start"
FROM "qti_queries"."__stored_vbgrpghnhm" AS "__STORED_VBGRPGHNHM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."placed_weighted_variable" ("assembly", "package", "path", "start") AS
SELECT "__STORED_A6DQM3RDHZ"."assembly", "__STORED_A6DQM3RDHZ"."package", "__STORED_A6DQM3RDHZ"."path", "__STORED_A6DQM3RDHZ"."start"
FROM "qti_queries"."__stored_a6dqm3rdhz" AS "__STORED_A6DQM3RDHZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."pointer_parse" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_LG7MYMHXBG"."package", "__STORED_LG7MYMHXBG"."path", "__STORED_LG7MYMHXBG"."start", "__STORED_LG7MYMHXBG"."value", "__STORED_LG7MYMHXBG"."value_digest"
FROM "qti_queries"."__stored_lg7mymhxbg" AS "__STORED_LG7MYMHXBG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."prefixed_declaration" ("assembly", "attribute", "attribute_name", "declaration_kind", "declaration_kind_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_BMHFM4KH4M"."assembly", "__STORED_BMHFM4KH4M"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_BMHFM4KH4M"."attribute" + 1]::"pg_catalog"."text", "__STORED_BMHFM4KH4M"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_BMHFM4KH4M"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_BMHFM4KH4M"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_BMHFM4KH4M"."kind" + 1]::"pg_catalog"."text", "__STORED_BMHFM4KH4M"."package", "__STORED_BMHFM4KH4M"."path", "__STORED_BMHFM4KH4M"."start"
FROM "qti_queries"."__stored_bmhfm4kh4m" AS "__STORED_BMHFM4KH4M";

CREATE VIEW "__qti_queries_lcbrjtpncg"."prefixed_map_response" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_VSS2VW6BGU"."package", "__STORED_VSS2VW6BGU"."scope", "__STORED_VSS2VW6BGU"."scope_path", "__STORED_VSS2VW6BGU"."variable"
FROM "qti_queries"."__stored_vss2vw6bgu" AS "__STORED_VSS2VW6BGU";

CREATE VIEW "__qti_queries_lcbrjtpncg"."prefixed_map_response_point" ("package", "scope", "scope_path", "variable") AS
SELECT "__STORED_5X67EVX2MM"."package", "__STORED_5X67EVX2MM"."scope", "__STORED_5X67EVX2MM"."scope_path", "__STORED_5X67EVX2MM"."variable"
FROM "qti_queries"."__stored_5x67evx2mm" AS "__STORED_5X67EVX2MM";

CREATE VIEW "__qti_queries_lcbrjtpncg"."printed_integer_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_NIAT2SETOP"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_NIAT2SETOP"."attribute" + 1]::"pg_catalog"."text", "__STORED_NIAT2SETOP"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_NIAT2SETOP"."base_type" + 1]::"pg_catalog"."text", "__STORED_NIAT2SETOP"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_NIAT2SETOP"."kind" + 1]::"pg_catalog"."text", "__STORED_NIAT2SETOP"."package", "__STORED_NIAT2SETOP"."path", "__STORED_NIAT2SETOP"."start"
FROM "qti_queries"."__stored_niat2setop" AS "__STORED_NIAT2SETOP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."printed_integer_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_FJZAMQJOM7"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_FJZAMQJOM7"."attribute" + 1]::"pg_catalog"."text", "__STORED_FJZAMQJOM7"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_FJZAMQJOM7"."cardinality" + 1]::"pg_catalog"."text", "__STORED_FJZAMQJOM7"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_FJZAMQJOM7"."kind" + 1]::"pg_catalog"."text", "__STORED_FJZAMQJOM7"."package", "__STORED_FJZAMQJOM7"."path", "__STORED_FJZAMQJOM7"."start"
FROM "qti_queries"."__stored_fjzamqjom7" AS "__STORED_FJZAMQJOM7";

CREATE VIEW "__qti_queries_lcbrjtpncg"."printed_variable_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_T24OADHMAF"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_T24OADHMAF"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_T24OADHMAF"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_T24OADHMAF"."attribute" + 1]::"pg_catalog"."text", "__STORED_T24OADHMAF"."bytes", "__STORED_T24OADHMAF"."identifier", "__STORED_T24OADHMAF"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_T24OADHMAF"."kind" + 1]::"pg_catalog"."text", "__STORED_T24OADHMAF"."package", "__STORED_T24OADHMAF"."path", "__STORED_T24OADHMAF"."start"
FROM "qti_queries"."__stored_t24oadhmaf" AS "__STORED_T24OADHMAF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."processing" ("language", "language_name", "package", "path", "start") AS
SELECT "__STORED_CVUEUBFDMI"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_CVUEUBFDMI"."language" + 1]::"pg_catalog"."text", "__STORED_CVUEUBFDMI"."package", "__STORED_CVUEUBFDMI"."path", "__STORED_CVUEUBFDMI"."start"
FROM "qti_queries"."__stored_cvueubfdmi" AS "__STORED_CVUEUBFDMI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."quotation_end" ("end", "package", "path", "start") AS
SELECT "__STORED_F3CJIBXEJ2"."end", "__STORED_F3CJIBXEJ2"."package", "__STORED_F3CJIBXEJ2"."path", "__STORED_F3CJIBXEJ2"."start"
FROM "qti_queries"."__stored_f3cjibxej2" AS "__STORED_F3CJIBXEJ2";

CREATE VIEW "__qti_queries_lcbrjtpncg"."record_set_value" ("package", "path", "start") AS
SELECT "__STORED_BCCD5O4BSG"."package", "__STORED_BCCD5O4BSG"."path", "__STORED_BCCD5O4BSG"."start"
FROM "qti_queries"."__stored_bccd5o4bsg" AS "__STORED_BCCD5O4BSG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."referable_name" ("attribute", "attribute_name", "identifier", "kind", "kind_name", "package", "path") AS
SELECT "__STORED_5ULTI5DKTY"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_5ULTI5DKTY"."attribute" + 1]::"pg_catalog"."text", "__STORED_5ULTI5DKTY"."identifier", "__STORED_5ULTI5DKTY"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_5ULTI5DKTY"."kind" + 1]::"pg_catalog"."text", "__STORED_5ULTI5DKTY"."package", "__STORED_5ULTI5DKTY"."path"
FROM "qti_queries"."__stored_5ulti5dkty" AS "__STORED_5ULTI5DKTY";

CREATE VIEW "__qti_queries_lcbrjtpncg"."reference_lexical" ("lead", "lexical", "name", "name_name", "package", "params", "path", "start", "target", "trail") AS
SELECT "__STORED_RP5DNWFG6H"."lead", "__STORED_RP5DNWFG6H"."lexical", "__STORED_RP5DNWFG6H"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_RP5DNWFG6H"."name" + 1]::"pg_catalog"."text", "__STORED_RP5DNWFG6H"."package", "__STORED_RP5DNWFG6H"."params", "__STORED_RP5DNWFG6H"."path", "__STORED_RP5DNWFG6H"."start", "__STORED_RP5DNWFG6H"."target", "__STORED_RP5DNWFG6H"."trail"
FROM "qti_queries"."__stored_rp5dnwfg6h" AS "__STORED_RP5DNWFG6H";

CREATE VIEW "__qti_queries_lcbrjtpncg"."required_parts" ("package", "path", "section", "select", "required") AS
SELECT "__STORED_RWEK2FUDTB"."package", "__STORED_RWEK2FUDTB"."path", "__STORED_RWEK2FUDTB"."section", "__STORED_RWEK2FUDTB"."select", "__STORED_RWEK2FUDTB"."required"
FROM "qti_queries"."__stored_rwek2fudtb" AS "__STORED_RWEK2FUDTB";

CREATE VIEW "__qti_queries_lcbrjtpncg"."required_ssml_property" ("member", "name_digest", "package", "path", "start") AS
SELECT "__STORED_WSHRJKSUOG"."member", "__STORED_WSHRJKSUOG"."name_digest", "__STORED_WSHRJKSUOG"."package", "__STORED_WSHRJKSUOG"."path", "__STORED_WSHRJKSUOG"."start"
FROM "qti_queries"."__stored_wshrjksuog" AS "__STORED_WSHRJKSUOG";

CREATE VIEW "__qti_queries_lcbrjtpncg"."requirement_met" ("package", "path", "section") AS
SELECT "__STORED_TCKFSX5BGI"."package", "__STORED_TCKFSX5BGI"."path", "__STORED_TCKFSX5BGI"."section"
FROM "qti_queries"."__stored_tckfsx5bgi" AS "__STORED_TCKFSX5BGI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resolved_branch_rule" ("assembly", "instance", "package", "start") AS
SELECT "__STORED_ELL6PCMHX4"."assembly", "__STORED_ELL6PCMHX4"."instance", "__STORED_ELL6PCMHX4"."package", "__STORED_ELL6PCMHX4"."start"
FROM "qti_queries"."__stored_ell6pcmhx4" AS "__STORED_ELL6PCMHX4";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resource_file_document" ("package", "path", "resource") AS
SELECT "__STORED_2INUGEORXE"."package", "__STORED_2INUGEORXE"."path", "__STORED_2INUGEORXE"."resource"
FROM "qti_queries"."__stored_2inugeorxe" AS "__STORED_2INUGEORXE";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resource_file_outside" ("package", "path", "resource", "target_digest") AS
SELECT "__STORED_YSAZUAJGQQ"."package", "__STORED_YSAZUAJGQQ"."path", "__STORED_YSAZUAJGQQ"."resource", "__STORED_YSAZUAJGQQ"."target_digest"
FROM "qti_queries"."__stored_ysazuajgqq" AS "__STORED_YSAZUAJGQQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."resource_file_path" ("package", "path", "resource", "target") AS
SELECT "__STORED_QJC2EZZMNO"."package", "__STORED_QJC2EZZMNO"."path", "__STORED_QJC2EZZMNO"."resource", "__STORED_QJC2EZZMNO"."target"
FROM "qti_queries"."__stored_qjc2ezzmno" AS "__STORED_QJC2EZZMNO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."rooted_declaration" ("declaration_kind", "declaration_kind_name", "identifier", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_Q5CR6VEQVF"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_Q5CR6VEQVF"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_Q5CR6VEQVF"."identifier", "__STORED_Q5CR6VEQVF"."package", "__STORED_Q5CR6VEQVF"."path", "__STORED_Q5CR6VEQVF"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Q5CR6VEQVF"."root_kind" + 1]::"pg_catalog"."text", "__STORED_Q5CR6VEQVF"."start"
FROM "qti_queries"."__stored_q5cr6veqvf" AS "__STORED_Q5CR6VEQVF";

CREATE VIEW "__qti_queries_lcbrjtpncg"."scope_duration_read" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_B3SB7M7MKH"."assembly", "__STORED_B3SB7M7MKH"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_B3SB7M7MKH"."attribute" + 1]::"pg_catalog"."text", "__STORED_B3SB7M7MKH"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_B3SB7M7MKH"."base_type" + 1]::"pg_catalog"."text", "__STORED_B3SB7M7MKH"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_B3SB7M7MKH"."cardinality" + 1]::"pg_catalog"."text", "__STORED_B3SB7M7MKH"."instance", "__STORED_B3SB7M7MKH"."package", "__STORED_B3SB7M7MKH"."path", "__STORED_B3SB7M7MKH"."start"
FROM "qti_queries"."__stored_b3sb7m7mkh" AS "__STORED_B3SB7M7MKH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."section_replacement" ("package", "path", "section") AS
SELECT "__STORED_7ZUSO35RKH"."package", "__STORED_7ZUSO35RKH"."path", "__STORED_7ZUSO35RKH"."section"
FROM "qti_queries"."__stored_7zuso35rkh" AS "__STORED_7ZUSO35RKH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."section_selection" ("package", "path", "section", "select") AS
SELECT "__STORED_Q5AQZIM3O6"."package", "__STORED_Q5AQZIM3O6"."path", "__STORED_Q5AQZIM3O6"."section", "__STORED_Q5AQZIM3O6"."select"
FROM "qti_queries"."__stored_q5aqzim3o6" AS "__STORED_Q5AQZIM3O6";

CREATE VIEW "__qti_queries_lcbrjtpncg"."section_shuffle" ("package", "path", "section") AS
SELECT "__STORED_GNDNB2OT75"."package", "__STORED_GNDNB2OT75"."path", "__STORED_GNDNB2OT75"."section"
FROM "qti_queries"."__stored_gndnb2ot75" AS "__STORED_GNDNB2OT75";

CREATE VIEW "__qti_queries_lcbrjtpncg"."selection_without_replacement" ("package", "path", "section") AS
SELECT "__STORED_CPFMHFNG7P"."package", "__STORED_CPFMHFNG7P"."path", "__STORED_CPFMHFNG7P"."section"
FROM "qti_queries"."__stored_cpfmhfng7p" AS "__STORED_CPFMHFNG7P";

CREATE VIEW "__qti_queries_lcbrjtpncg"."session_control" ("package", "path", "scope", "setting", "setting_name", "value") AS
SELECT "__STORED_6FMJM7FGNK"."package", "__STORED_6FMJM7FGNK"."path", "__STORED_6FMJM7FGNK"."scope", "__STORED_6FMJM7FGNK"."setting", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_6FMJM7FGNK"."setting" + 1]::"pg_catalog"."text", "__STORED_6FMJM7FGNK"."value"
FROM "qti_queries"."__stored_6fmjm7fgnk" AS "__STORED_6FMJM7FGNK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."set_cardinality" ("cardinality", "cardinality_name", "element_children", "package", "path", "start") AS
SELECT "__STORED_LYT4HWSA2H"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_LYT4HWSA2H"."cardinality" + 1]::"pg_catalog"."text", "__STORED_LYT4HWSA2H"."element_children", "__STORED_LYT4HWSA2H"."package", "__STORED_LYT4HWSA2H"."path", "__STORED_LYT4HWSA2H"."start"
FROM "qti_queries"."__stored_lyt4hwsa2h" AS "__STORED_LYT4HWSA2H";

CREATE VIEW "__qti_queries_lcbrjtpncg"."set_field_name" ("identifier", "package", "path", "set", "start") AS
SELECT "__STORED_ZZN2PZ7LCZ"."identifier", "__STORED_ZZN2PZ7LCZ"."package", "__STORED_ZZN2PZ7LCZ"."path", "__STORED_ZZN2PZ7LCZ"."set", "__STORED_ZZN2PZ7LCZ"."start"
FROM "qti_queries"."__stored_zzn2pz7lcz" AS "__STORED_ZZN2PZ7LCZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."share_dominator" ("at", "package", "path", "share", "target_start") AS
SELECT "__STORED_NIFBCZNQMK"."at", "__STORED_NIFBCZNQMK"."package", "__STORED_NIFBCZNQMK"."path", "__STORED_NIFBCZNQMK"."share", "__STORED_NIFBCZNQMK"."target_start"
FROM "qti_queries"."__stored_nifbcznqmk" AS "__STORED_NIFBCZNQMK";

CREATE VIEW "__qti_queries_lcbrjtpncg"."share_fragment_value" ("id", "package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_R7PUYBBC7V"."id", "__STORED_R7PUYBBC7V"."package", "__STORED_R7PUYBBC7V"."path", "__STORED_R7PUYBBC7V"."start", "__STORED_R7PUYBBC7V"."value", "__STORED_R7PUYBBC7V"."value_digest"
FROM "qti_queries"."__stored_r7puybbc7v" AS "__STORED_R7PUYBBC7V";

CREATE VIEW "__qti_queries_lcbrjtpncg"."share_source" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_RJWSUOZQ3D"."package", "__STORED_RJWSUOZQ3D"."path", "__STORED_RJWSUOZQ3D"."start", "__STORED_RJWSUOZQ3D"."value", "__STORED_RJWSUOZQ3D"."value_digest"
FROM "qti_queries"."__stored_rjwsuozq3d" AS "__STORED_RJWSUOZQ3D";

CREATE VIEW "__qti_queries_lcbrjtpncg"."single_binding_most" ("attribute", "attribute_name", "most_value", "package", "path", "start") AS
SELECT "__STORED_WBNF7XPXLZ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_WBNF7XPXLZ"."attribute" + 1]::"pg_catalog"."text", "__STORED_WBNF7XPXLZ"."most_value", "__STORED_WBNF7XPXLZ"."package", "__STORED_WBNF7XPXLZ"."path", "__STORED_WBNF7XPXLZ"."start"
FROM "qti_queries"."__stored_wbnf7xpxlz" AS "__STORED_WBNF7XPXLZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."single_response_gap" ("gap", "gap_path", "package", "path", "start") AS
SELECT "__STORED_BQ25OOK7ML"."gap", "__STORED_BQ25OOK7ML"."gap_path", "__STORED_BQ25OOK7ML"."package", "__STORED_BQ25OOK7ML"."path", "__STORED_BQ25OOK7ML"."start"
FROM "qti_queries"."__stored_bq25ook7ml" AS "__STORED_BQ25OOK7ML";

CREATE VIEW "__qti_queries_lcbrjtpncg"."site" ("ancestry", "children", "external", "governor", "governor_name", "kind", "kind_name", "nearest", "nearest_kind", "nearest_kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start") AS
SELECT "__STORED_R5S2YGT4U7"."ancestry", "__STORED_R5S2YGT4U7"."children", "__STORED_R5S2YGT4U7"."external", "__STORED_R5S2YGT4U7"."governor", ("qti"."__governor_names_5iyqoypcnh"())["__STORED_R5S2YGT4U7"."governor" + 1]::"pg_catalog"."text", "__STORED_R5S2YGT4U7"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_R5S2YGT4U7"."kind" + 1]::"pg_catalog"."text", "__STORED_R5S2YGT4U7"."nearest", "__STORED_R5S2YGT4U7"."nearest_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_R5S2YGT4U7"."nearest_kind" + 1]::"pg_catalog"."text", "__STORED_R5S2YGT4U7"."package", "__STORED_R5S2YGT4U7"."parent", "__STORED_R5S2YGT4U7"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_R5S2YGT4U7"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_R5S2YGT4U7"."path", "__STORED_R5S2YGT4U7"."start"
FROM "qti_queries"."__stored_r5s2ygt4u7" AS "__STORED_R5S2YGT4U7";

CREATE VIEW "__qti_queries_lcbrjtpncg"."site_path" ("entry", "kind", "kind_name", "package", "path", "start", "target") AS
SELECT "__STORED_EYH4PDJGC5"."entry", "__STORED_EYH4PDJGC5"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_EYH4PDJGC5"."kind" + 1]::"pg_catalog"."text", "__STORED_EYH4PDJGC5"."package", "__STORED_EYH4PDJGC5"."path", "__STORED_EYH4PDJGC5"."start", "__STORED_EYH4PDJGC5"."target"
FROM "qti_queries"."__stored_eyh4pdjgc5" AS "__STORED_EYH4PDJGC5";

CREATE VIEW "__qti_queries_lcbrjtpncg"."slider_bounds" ("lower", "package", "path", "start", "upper") AS
SELECT "__STORED_BGFXGLQBCZ"."lower", "__STORED_BGFXGLQBCZ"."package", "__STORED_BGFXGLQBCZ"."path", "__STORED_BGFXGLQBCZ"."start", "__STORED_BGFXGLQBCZ"."upper"
FROM "qti_queries"."__stored_bgfxglqbcz" AS "__STORED_BGFXGLQBCZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."sole_reading" ("assembly", "attribute", "attribute_name", "instance", "package", "path", "start") AS
SELECT "__STORED_PXD434LGY5"."assembly", "__STORED_PXD434LGY5"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_PXD434LGY5"."attribute" + 1]::"pg_catalog"."text", "__STORED_PXD434LGY5"."instance", "__STORED_PXD434LGY5"."package", "__STORED_PXD434LGY5"."path", "__STORED_PXD434LGY5"."start"
FROM "qti_queries"."__stored_pxd434lgy5" AS "__STORED_PXD434LGY5";

CREATE VIEW "__qti_queries_lcbrjtpncg"."srcset_form" ("kind", "kind_name", "lexical", "name", "name_name", "package", "path", "start", "token_text", "trail") AS
SELECT "__STORED_DFSDYB6P7D"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_DFSDYB6P7D"."kind" + 1]::"pg_catalog"."text", "__STORED_DFSDYB6P7D"."lexical", "__STORED_DFSDYB6P7D"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_DFSDYB6P7D"."name" + 1]::"pg_catalog"."text", "__STORED_DFSDYB6P7D"."package", "__STORED_DFSDYB6P7D"."path", "__STORED_DFSDYB6P7D"."start", "__STORED_DFSDYB6P7D"."token_text", "__STORED_DFSDYB6P7D"."trail"
FROM "qti_queries"."__stored_dfsdyb6p7d" AS "__STORED_DFSDYB6P7D";

CREATE VIEW "__qti_queries_lcbrjtpncg"."stimulus_ref" ("bytes", "identifier", "package", "path", "start") AS
SELECT "__STORED_NQQXNMUPBP"."bytes", "__STORED_NQQXNMUPBP"."identifier", "__STORED_NQQXNMUPBP"."package", "__STORED_NQQXNMUPBP"."path", "__STORED_NQQXNMUPBP"."start"
FROM "qti_queries"."__stored_nqqxnmupbp" AS "__STORED_NQQXNMUPBP";

CREATE VIEW "__qti_queries_lcbrjtpncg"."structure_node" ("end", "identifier", "kind", "kind_name", "package", "parent", "path", "start") AS
SELECT "__STORED_2KO2OIZRHD"."end", "__STORED_2KO2OIZRHD"."identifier", "__STORED_2KO2OIZRHD"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_2KO2OIZRHD"."kind" + 1]::"pg_catalog"."text", "__STORED_2KO2OIZRHD"."package", "__STORED_2KO2OIZRHD"."parent", "__STORED_2KO2OIZRHD"."path", "__STORED_2KO2OIZRHD"."start"
FROM "qti_queries"."__stored_2ko2oizrhd" AS "__STORED_2KO2OIZRHD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."table_header" ("id", "id_digest", "package", "path", "start", "table") AS
SELECT "__STORED_GBVQJN6333"."id", "__STORED_GBVQJN6333"."id_digest", "__STORED_GBVQJN6333"."package", "__STORED_GBVQJN6333"."path", "__STORED_GBVQJN6333"."start", "__STORED_GBVQJN6333"."table"
FROM "qti_queries"."__stored_gbvqjn6333" AS "__STORED_GBVQJN6333";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_processing" ("package", "path", "value") AS
SELECT "__STORED_4HHLQ544AH"."package", "__STORED_4HHLQ544AH"."path", "__STORED_4HHLQ544AH"."value"
FROM "qti_queries"."__stored_4hhlq544ah" AS "__STORED_4HHLQ544AH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_ref" ("assembly_kind", "assembly_kind_name", "attribute", "attribute_name", "bytes", "identifier", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_SUMAGMVSAZ"."assembly_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_SUMAGMVSAZ"."assembly_kind" + 1]::"pg_catalog"."text", "__STORED_SUMAGMVSAZ"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_SUMAGMVSAZ"."attribute" + 1]::"pg_catalog"."text", "__STORED_SUMAGMVSAZ"."bytes", "__STORED_SUMAGMVSAZ"."identifier", "__STORED_SUMAGMVSAZ"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_SUMAGMVSAZ"."kind" + 1]::"pg_catalog"."text", "__STORED_SUMAGMVSAZ"."package", "__STORED_SUMAGMVSAZ"."path", "__STORED_SUMAGMVSAZ"."start"
FROM "qti_queries"."__stored_sumagmvsaz" AS "__STORED_SUMAGMVSAZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_ref_base_type" ("attribute", "attribute_name", "base_type", "base_type_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_Y5VYXMF4YD"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_Y5VYXMF4YD"."attribute" + 1]::"pg_catalog"."text", "__STORED_Y5VYXMF4YD"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_Y5VYXMF4YD"."base_type" + 1]::"pg_catalog"."text", "__STORED_Y5VYXMF4YD"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_Y5VYXMF4YD"."kind" + 1]::"pg_catalog"."text", "__STORED_Y5VYXMF4YD"."package", "__STORED_Y5VYXMF4YD"."path", "__STORED_Y5VYXMF4YD"."start"
FROM "qti_queries"."__stored_y5vyxmf4yd" AS "__STORED_Y5VYXMF4YD";

CREATE VIEW "__qti_queries_lcbrjtpncg"."template_ref_cardinality" ("attribute", "attribute_name", "cardinality", "cardinality_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_H2JNUEOKRX"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_H2JNUEOKRX"."attribute" + 1]::"pg_catalog"."text", "__STORED_H2JNUEOKRX"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_H2JNUEOKRX"."cardinality" + 1]::"pg_catalog"."text", "__STORED_H2JNUEOKRX"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_H2JNUEOKRX"."kind" + 1]::"pg_catalog"."text", "__STORED_H2JNUEOKRX"."package", "__STORED_H2JNUEOKRX"."path", "__STORED_H2JNUEOKRX"."start"
FROM "qti_queries"."__stored_h2jnueokrx" AS "__STORED_H2JNUEOKRX";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_identifier_bytes" ("bytes", "package", "path", "start") AS
SELECT "__STORED_DQXIYZDVB7"."bytes", "__STORED_DQXIYZDVB7"."package", "__STORED_DQXIYZDVB7"."path", "__STORED_DQXIYZDVB7"."start"
FROM "qti_queries"."__stored_dqxiyzdvb7" AS "__STORED_DQXIYZDVB7";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_member" ("document", "item", "item_package", "package", "part", "path", "section", "start", "test") AS
SELECT "__STORED_I7BFF6MAZW"."document", "__STORED_I7BFF6MAZW"."item", "__STORED_I7BFF6MAZW"."item_package", "__STORED_I7BFF6MAZW"."package", "__STORED_I7BFF6MAZW"."part", "__STORED_I7BFF6MAZW"."path", "__STORED_I7BFF6MAZW"."section", "__STORED_I7BFF6MAZW"."start", "__STORED_I7BFF6MAZW"."test"
FROM "qti_queries"."__stored_i7bff6mazw" AS "__STORED_I7BFF6MAZW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_part" ("navigation", "navigation_name", "package", "part", "path", "start", "submission", "submission_name", "test") AS
SELECT "__STORED_QUZKTN4JLH"."navigation", ("qti"."__navigation_mode_names_uhf5rddglr"())["__STORED_QUZKTN4JLH"."navigation" + 1]::"pg_catalog"."text", "__STORED_QUZKTN4JLH"."package", "__STORED_QUZKTN4JLH"."part", "__STORED_QUZKTN4JLH"."path", "__STORED_QUZKTN4JLH"."start", "__STORED_QUZKTN4JLH"."submission", ("qti"."__submission_mode_names_ihmg3iyv22"())["__STORED_QUZKTN4JLH"."submission" + 1]::"pg_catalog"."text", "__STORED_QUZKTN4JLH"."test"
FROM "qti_queries"."__stored_quzktn4jlh" AS "__STORED_QUZKTN4JLH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."test_root" ("package", "path", "start", "test") AS
SELECT "__STORED_DIYQGAIGQZ"."package", "__STORED_DIYQGAIGQZ"."path", "__STORED_DIYQGAIGQZ"."start", "__STORED_DIYQGAIGQZ"."test"
FROM "qti_queries"."__stored_diyqgaigqz" AS "__STORED_DIYQGAIGQZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."text_reference_string_value" ("lead", "package", "params", "path", "start", "string_value", "target", "trail") AS
SELECT "__STORED_M4SXHE45ZH"."lead", "__STORED_M4SXHE45ZH"."package", "__STORED_M4SXHE45ZH"."params", "__STORED_M4SXHE45ZH"."path", "__STORED_M4SXHE45ZH"."start", "__STORED_M4SXHE45ZH"."string_value", "__STORED_M4SXHE45ZH"."target", "__STORED_M4SXHE45ZH"."trail"
FROM "qti_queries"."__stored_m4sxhe45zh" AS "__STORED_M4SXHE45ZH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."tolerance_token" ("at", "package", "path", "start", "token") AS
SELECT "__STORED_RZBGGJZM55"."at", "__STORED_RZBGGJZM55"."package", "__STORED_RZBGGJZM55"."path", "__STORED_RZBGGJZM55"."start", "__STORED_RZBGGJZM55"."token"
FROM "qti_queries"."__stored_rzbggjzm55" AS "__STORED_RZBGGJZM55";

CREATE VIEW "__qti_queries_lcbrjtpncg"."trimmed_mark" ("fragment", "package", "path", "start", "value_digest") AS
SELECT "__STORED_DJ32IVBQFO"."fragment", "__STORED_DJ32IVBQFO"."package", "__STORED_DJ32IVBQFO"."path", "__STORED_DJ32IVBQFO"."start", "__STORED_DJ32IVBQFO"."value_digest"
FROM "qti_queries"."__stored_dj32ivbqfo" AS "__STORED_DJ32IVBQFO";

CREATE VIEW "__qti_queries_lcbrjtpncg"."typed_href" ("package", "path", "scope", "scope_name", "start", "type", "type_name") AS
SELECT "__STORED_BOSAI6KU5C"."package", "__STORED_BOSAI6KU5C"."path", "__STORED_BOSAI6KU5C"."scope", ("qti"."__href_scope_names_lkmetp3zpn"())["__STORED_BOSAI6KU5C"."scope" + 1]::"pg_catalog"."text", "__STORED_BOSAI6KU5C"."start", "__STORED_BOSAI6KU5C"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_BOSAI6KU5C"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_bosai6ku5c" AS "__STORED_BOSAI6KU5C";

CREATE VIEW "__qti_queries_lcbrjtpncg"."typed_path" ("package", "path", "start", "target", "type", "type_name") AS
SELECT "__STORED_6S4RTC2VBW"."package", "__STORED_6S4RTC2VBW"."path", "__STORED_6S4RTC2VBW"."start", "__STORED_6S4RTC2VBW"."target", "__STORED_6S4RTC2VBW"."type", ("qti"."__resource_type_names_2tbbvn3ion"())["__STORED_6S4RTC2VBW"."type" + 1]::"pg_catalog"."text"
FROM "qti_queries"."__stored_6s4rtc2vbw" AS "__STORED_6S4RTC2VBW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."typed_value_text" ("base_type", "base_type_name", "cardinality", "cardinality_name", "package", "path", "start", "text") AS
SELECT "__STORED_3ELX2CN3BZ"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_3ELX2CN3BZ"."base_type" + 1]::"pg_catalog"."text", "__STORED_3ELX2CN3BZ"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_3ELX2CN3BZ"."cardinality" + 1]::"pg_catalog"."text", "__STORED_3ELX2CN3BZ"."package", "__STORED_3ELX2CN3BZ"."path", "__STORED_3ELX2CN3BZ"."start", "__STORED_3ELX2CN3BZ"."text"
FROM "qti_queries"."__stored_3elx2cn3bz" AS "__STORED_3ELX2CN3BZ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unassembled_reference" ("package", "path", "token_digest") AS
SELECT "__STORED_4UYZRBAWAL"."package", "__STORED_4UYZRBAWAL"."path", "__STORED_4UYZRBAWAL"."token_digest"
FROM "qti_queries"."__stored_4uyzrbawal" AS "__STORED_4UYZRBAWAL";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unclaimed_name" ("identifier", "package", "path") AS
SELECT "__STORED_VOSN35NTJH"."identifier", "__STORED_VOSN35NTJH"."package", "__STORED_VOSN35NTJH"."path"
FROM "qti_queries"."__stored_vosn35ntjh" AS "__STORED_VOSN35NTJH";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unknown_operand_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_EVA5RYDMAA"."assembly", "__STORED_EVA5RYDMAA"."instance", "__STORED_EVA5RYDMAA"."operator", "__STORED_EVA5RYDMAA"."package", "__STORED_EVA5RYDMAA"."path"
FROM "qti_queries"."__stored_eva5rydmaa" AS "__STORED_EVA5RYDMAA";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unknown_tail_base" ("assembly", "instance", "operator", "package", "path") AS
SELECT "__STORED_RXBBVJFT2H"."assembly", "__STORED_RXBBVJFT2H"."instance", "__STORED_RXBBVJFT2H"."operator", "__STORED_RXBBVJFT2H"."package", "__STORED_RXBBVJFT2H"."path"
FROM "qti_queries"."__stored_rxbbvjft2h" AS "__STORED_RXBBVJFT2H";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unplaced_include" ("cause", "cause_name", "package", "path", "start") AS
SELECT "__STORED_SWEZV7V5QN"."cause", ("qti"."__unplaced_cause_names_p5tit5zgq3"())["__STORED_SWEZV7V5QN"."cause" + 1]::"pg_catalog"."text", "__STORED_SWEZV7V5QN"."package", "__STORED_SWEZV7V5QN"."path", "__STORED_SWEZV7V5QN"."start"
FROM "qti_queries"."__stored_swezv7v5qn" AS "__STORED_SWEZV7V5QN";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unread_type_href" ("package", "path", "start", "target") AS
SELECT "__STORED_KJSZMP2PGY"."package", "__STORED_KJSZMP2PGY"."path", "__STORED_KJSZMP2PGY"."start", "__STORED_KJSZMP2PGY"."target"
FROM "qti_queries"."__stored_kjszmp2pgy" AS "__STORED_KJSZMP2PGY";

CREATE VIEW "__qti_queries_lcbrjtpncg"."untargeted_item_ref" ("package", "path", "start", "target") AS
SELECT "__STORED_GNE5G3NZ3M"."package", "__STORED_GNE5G3NZ3M"."path", "__STORED_GNE5G3NZ3M"."start", "__STORED_GNE5G3NZ3M"."target"
FROM "qti_queries"."__stored_gne5g3nz3m" AS "__STORED_GNE5G3NZ3M";

CREATE VIEW "__qti_queries_lcbrjtpncg"."untyped_unweighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_L5O3G3XW7O"."assembly", "__STORED_L5O3G3XW7O"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_L5O3G3XW7O"."base_type" + 1]::"pg_catalog"."text", "__STORED_L5O3G3XW7O"."instance", "__STORED_L5O3G3XW7O"."package", "__STORED_L5O3G3XW7O"."path", "__STORED_L5O3G3XW7O"."start"
FROM "qti_queries"."__stored_l5o3g3xw7o" AS "__STORED_L5O3G3XW7O";

CREATE VIEW "__qti_queries_lcbrjtpncg"."untyped_weighted" ("assembly", "base_type", "base_type_name", "instance", "package", "path", "start") AS
SELECT "__STORED_CLB7GHYIOQ"."assembly", "__STORED_CLB7GHYIOQ"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_CLB7GHYIOQ"."base_type" + 1]::"pg_catalog"."text", "__STORED_CLB7GHYIOQ"."instance", "__STORED_CLB7GHYIOQ"."package", "__STORED_CLB7GHYIOQ"."path", "__STORED_CLB7GHYIOQ"."start"
FROM "qti_queries"."__stored_clb7ghyioq" AS "__STORED_CLB7GHYIOQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."unweighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_5I47L2EBL3"."assembly", "__STORED_5I47L2EBL3"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_5I47L2EBL3"."base_type" + 1]::"pg_catalog"."text", "__STORED_5I47L2EBL3"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_5I47L2EBL3"."cardinality" + 1]::"pg_catalog"."text", "__STORED_5I47L2EBL3"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_5I47L2EBL3"."element_base" + 1]::"pg_catalog"."text", "__STORED_5I47L2EBL3"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_5I47L2EBL3"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_5I47L2EBL3"."instance", "__STORED_5I47L2EBL3"."package", "__STORED_5I47L2EBL3"."path", "__STORED_5I47L2EBL3"."start"
FROM "qti_queries"."__stored_5i47l2ebl3" AS "__STORED_5I47L2EBL3";

CREATE VIEW "__qti_queries_lcbrjtpncg"."usage_value_base_type" ("base_type", "base_type_name", "package", "path", "start", "text") AS
SELECT "__STORED_IOQFG7QKHI"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_IOQFG7QKHI"."base_type" + 1]::"pg_catalog"."text", "__STORED_IOQFG7QKHI"."package", "__STORED_IOQFG7QKHI"."path", "__STORED_IOQFG7QKHI"."start", "__STORED_IOQFG7QKHI"."text"
FROM "qti_queries"."__stored_ioqfg7qkhi" AS "__STORED_IOQFG7QKHI";

CREATE VIEW "__qti_queries_lcbrjtpncg"."variable_mapping" ("package", "path", "ref", "source", "start", "target") AS
SELECT "__STORED_OTM7SY7GNW"."package", "__STORED_OTM7SY7GNW"."path", "__STORED_OTM7SY7GNW"."ref", "__STORED_OTM7SY7GNW"."source", "__STORED_OTM7SY7GNW"."start", "__STORED_OTM7SY7GNW"."target"
FROM "qti_queries"."__stored_otm7sy7gnw" AS "__STORED_OTM7SY7GNW";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weight_value" ("identifier", "package", "path", "ref", "start", "value") AS
SELECT "__STORED_QMLK3E2RVQ"."identifier", "__STORED_QMLK3E2RVQ"."package", "__STORED_QMLK3E2RVQ"."path", "__STORED_QMLK3E2RVQ"."ref", "__STORED_QMLK3E2RVQ"."start", "__STORED_QMLK3E2RVQ"."value"
FROM "qti_queries"."__stored_qmlk3e2rvq" AS "__STORED_QMLK3E2RVQ";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weighted_base_type" ("package", "path", "start", "value", "value_digest") AS
SELECT "__STORED_JBTGYENGSV"."package", "__STORED_JBTGYENGSV"."path", "__STORED_JBTGYENGSV"."start", "__STORED_JBTGYENGSV"."value", "__STORED_JBTGYENGSV"."value_digest"
FROM "qti_queries"."__stored_jbtgyengsv" AS "__STORED_JBTGYENGSV";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weighted_read" ("assembly", "base_type", "base_type_name", "cardinality", "cardinality_name", "element_base", "element_base_name", "element_cardinality", "element_cardinality_name", "instance", "package", "path", "start") AS
SELECT "__STORED_G2AMBCKY3V"."assembly", "__STORED_G2AMBCKY3V"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_G2AMBCKY3V"."base_type" + 1]::"pg_catalog"."text", "__STORED_G2AMBCKY3V"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_G2AMBCKY3V"."cardinality" + 1]::"pg_catalog"."text", "__STORED_G2AMBCKY3V"."element_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_G2AMBCKY3V"."element_base" + 1]::"pg_catalog"."text", "__STORED_G2AMBCKY3V"."element_cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_G2AMBCKY3V"."element_cardinality" + 1]::"pg_catalog"."text", "__STORED_G2AMBCKY3V"."instance", "__STORED_G2AMBCKY3V"."package", "__STORED_G2AMBCKY3V"."path", "__STORED_G2AMBCKY3V"."start"
FROM "qti_queries"."__stored_g2ambcky3v" AS "__STORED_G2AMBCKY3V";

CREATE VIEW "__qti_queries_lcbrjtpncg"."weighted_variable" ("package", "path", "start") AS
SELECT "__STORED_7UAEFV37RG"."package", "__STORED_7UAEFV37RG"."path", "__STORED_7UAEFV37RG"."start"
FROM "qti_queries"."__stored_7uaefv37rg" AS "__STORED_7UAEFV37RG";

CREATE VIEW "__qti_views_ilzlefydro"."catalog_id" ("id", "id_digest", "package", "path", "start") AS
SELECT "__STORED_TKO4K45QOA"."id", "__STORED_TKO4K45QOA"."id_digest", "__STORED_TKO4K45QOA"."package", "__STORED_TKO4K45QOA"."path", "__STORED_TKO4K45QOA"."start"
FROM "qti_views"."__stored_tko4k45qoa" AS "__STORED_TKO4K45QOA";

CREATE VIEW "__qti_views_ilzlefydro"."cell_table" ("package", "path", "start", "table") AS
SELECT "__STORED_BD2SWCYOSE"."package", "__STORED_BD2SWCYOSE"."path", "__STORED_BD2SWCYOSE"."start", "__STORED_BD2SWCYOSE"."table"
FROM "qti_views"."__stored_bd2swcyose" AS "__STORED_BD2SWCYOSE";

CREATE VIEW "__qti_views_ilzlefydro"."declaration_base_type" ("code", "code_name", "kind", "kind_name", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_6U42TT45PR"."code", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_6U42TT45PR"."code" + 1]::"pg_catalog"."text", "__STORED_6U42TT45PR"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_6U42TT45PR"."kind" + 1]::"pg_catalog"."text", "__STORED_6U42TT45PR"."package", "__STORED_6U42TT45PR"."path", "__STORED_6U42TT45PR"."start", "__STORED_6U42TT45PR"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_6U42TT45PR"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_6u42tt45pr" AS "__STORED_6U42TT45PR";

CREATE VIEW "__qti_views_ilzlefydro"."declaration_cardinality" ("code", "code_name", "kind", "kind_name", "package", "path", "start") AS
SELECT "__STORED_MD4KRB5LQN"."code", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_MD4KRB5LQN"."code" + 1]::"pg_catalog"."text", "__STORED_MD4KRB5LQN"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_MD4KRB5LQN"."kind" + 1]::"pg_catalog"."text", "__STORED_MD4KRB5LQN"."package", "__STORED_MD4KRB5LQN"."path", "__STORED_MD4KRB5LQN"."start"
FROM "qti_views"."__stored_md4krb5lqn" AS "__STORED_MD4KRB5LQN";

CREATE VIEW "__qti_views_ilzlefydro"."declaration_name" ("cardinality", "cardinality_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start") AS
SELECT "__STORED_IITYC5R5NY"."cardinality", ("qti"."__cardinality_names_kqiairsoqa"())["__STORED_IITYC5R5NY"."cardinality" + 1]::"pg_catalog"."text", "__STORED_IITYC5R5NY"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_IITYC5R5NY"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_IITYC5R5NY"."identifier", "__STORED_IITYC5R5NY"."package", "__STORED_IITYC5R5NY"."path", "__STORED_IITYC5R5NY"."start"
FROM "qti_views"."__stored_iityc5r5ny" AS "__STORED_IITYC5R5NY";

CREATE VIEW "__qti_views_ilzlefydro"."header_token" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_X6PRMNZA37"."at", "__STORED_X6PRMNZA37"."package", "__STORED_X6PRMNZA37"."path", "__STORED_X6PRMNZA37"."start", "__STORED_X6PRMNZA37"."token", "__STORED_X6PRMNZA37"."token_digest"
FROM "qti_views"."__stored_x6prmnza37" AS "__STORED_X6PRMNZA37";

CREATE VIEW "__qti_views_ilzlefydro"."id_value" ("admitted", "id_digest", "owner", "package", "path", "start") AS
SELECT "__STORED_FVCYGKC4XY"."admitted", "__STORED_FVCYGKC4XY"."id_digest", "__STORED_FVCYGKC4XY"."owner", "__STORED_FVCYGKC4XY"."package", "__STORED_FVCYGKC4XY"."path", "__STORED_FVCYGKC4XY"."start"
FROM "qti_views"."__stored_fvcygkc4xy" AS "__STORED_FVCYGKC4XY";

CREATE VIEW "__qti_views_ilzlefydro"."idref" ("at", "name", "name_name", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_YYI6SGBYWO"."at", "__STORED_YYI6SGBYWO"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_YYI6SGBYWO"."name" + 1]::"pg_catalog"."text", "__STORED_YYI6SGBYWO"."package", "__STORED_YYI6SGBYWO"."path", "__STORED_YYI6SGBYWO"."start", "__STORED_YYI6SGBYWO"."token", "__STORED_YYI6SGBYWO"."token_digest"
FROM "qti_views"."__stored_yyi6sgbywo" AS "__STORED_YYI6SGBYWO";

CREATE VIEW "__qti_views_ilzlefydro"."lang_value" ("package", "path", "scope", "start", "value") AS
SELECT "__STORED_TD635CG77K"."package", "__STORED_TD635CG77K"."path", "__STORED_TD635CG77K"."scope", "__STORED_TD635CG77K"."start", "__STORED_TD635CG77K"."value"
FROM "qti_views"."__stored_td635cg77k" AS "__STORED_TD635CG77K";

CREATE VIEW "__qti_views_ilzlefydro"."located_template" ("package", "path", "template") AS
SELECT "__STORED_MMDUES5XNU"."package", "__STORED_MMDUES5XNU"."path", "__STORED_MMDUES5XNU"."template"
FROM "qti_views"."__stored_mmdues5xnu" AS "__STORED_MMDUES5XNU";

CREATE VIEW "__qti_views_ilzlefydro"."lookup_value" ("name", "name_name", "package", "path", "start", "value") AS
SELECT "__STORED_MRXQW4B3XO"."name", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_MRXQW4B3XO"."name" + 1]::"pg_catalog"."text", "__STORED_MRXQW4B3XO"."package", "__STORED_MRXQW4B3XO"."path", "__STORED_MRXQW4B3XO"."start", "__STORED_MRXQW4B3XO"."value"
FROM "qti_views"."__stored_mrxqw4b3xo" AS "__STORED_MRXQW4B3XO";

CREATE VIEW "__qti_views_ilzlefydro"."map_key" ("key", "package", "path", "start") AS
SELECT "__STORED_YY66TSMKVR"."key", "__STORED_YY66TSMKVR"."package", "__STORED_YY66TSMKVR"."path", "__STORED_YY66TSMKVR"."start"
FROM "qti_views"."__stored_yy66tsmkvr" AS "__STORED_YY66TSMKVR";

CREATE VIEW "__qti_views_ilzlefydro"."mastery_value" ("package", "path", "start", "value") AS
SELECT "__STORED_ESOYMW3ZAP"."package", "__STORED_ESOYMW3ZAP"."path", "__STORED_ESOYMW3ZAP"."start", "__STORED_ESOYMW3ZAP"."value"
FROM "qti_views"."__stored_esoymw3zap" AS "__STORED_ESOYMW3ZAP";

CREATE VIEW "__qti_views_ilzlefydro"."normal_maximum" ("package", "path", "start", "value") AS
SELECT "__STORED_VXHKCDT3QI"."package", "__STORED_VXHKCDT3QI"."path", "__STORED_VXHKCDT3QI"."start", "__STORED_VXHKCDT3QI"."value"
FROM "qti_views"."__stored_vxhkcdt3qi" AS "__STORED_VXHKCDT3QI";

CREATE VIEW "__qti_views_ilzlefydro"."normal_minimum" ("package", "path", "start", "value") AS
SELECT "__STORED_AJFQ7X7ZQG"."package", "__STORED_AJFQ7X7ZQG"."path", "__STORED_AJFQ7X7ZQG"."start", "__STORED_AJFQ7X7ZQG"."value"
FROM "qti_views"."__stored_ajfq7x7zqg" AS "__STORED_AJFQ7X7ZQG";

CREATE VIEW "__qti_views_ilzlefydro"."placed_variable_ref_node" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "identifier", "instance", "kind", "kind_name", "language", "language_name", "package", "path", "resolution", "resolution_name", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_JCE6WUHBTL"."assembly", "__STORED_JCE6WUHBTL"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_JCE6WUHBTL"."attribute" + 1]::"pg_catalog"."text", "__STORED_JCE6WUHBTL"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_JCE6WUHBTL"."base_type" + 1]::"pg_catalog"."text", "__STORED_JCE6WUHBTL"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_JCE6WUHBTL"."cardinality" + 1]::"pg_catalog"."text", "__STORED_JCE6WUHBTL"."identifier", "__STORED_JCE6WUHBTL"."instance", "__STORED_JCE6WUHBTL"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JCE6WUHBTL"."kind" + 1]::"pg_catalog"."text", "__STORED_JCE6WUHBTL"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_JCE6WUHBTL"."language" + 1]::"pg_catalog"."text", "__STORED_JCE6WUHBTL"."package", "__STORED_JCE6WUHBTL"."path", "__STORED_JCE6WUHBTL"."resolution", ("qti"."__reference_resolution_names_zfbhfhou4v"())["__STORED_JCE6WUHBTL"."resolution" + 1]::"pg_catalog"."text", "__STORED_JCE6WUHBTL"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_JCE6WUHBTL"."root_kind" + 1]::"pg_catalog"."text", "__STORED_JCE6WUHBTL"."start"
FROM "qti_views"."__stored_jce6wuhbtl" AS "__STORED_JCE6WUHBTL";

CREATE VIEW "__qti_views_ilzlefydro"."record_node" ("kind", "kind_name", "package", "parent", "parent_kind", "parent_kind_name", "path", "start", "string_value") AS
SELECT "__STORED_4QH5QNPP4B"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4QH5QNPP4B"."kind" + 1]::"pg_catalog"."text", "__STORED_4QH5QNPP4B"."package", "__STORED_4QH5QNPP4B"."parent", "__STORED_4QH5QNPP4B"."parent_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_4QH5QNPP4B"."parent_kind" + 1]::"pg_catalog"."text", "__STORED_4QH5QNPP4B"."path", "__STORED_4QH5QNPP4B"."start", "__STORED_4QH5QNPP4B"."string_value"
FROM "qti_views"."__stored_4qh5qnpp4b" AS "__STORED_4QH5QNPP4B";

CREATE VIEW "__qti_views_ilzlefydro"."ssml_value" ("fragment", "kind", "kind_name", "package", "path", "start", "value_digest") AS
SELECT "__STORED_WUHEAH3ARA"."fragment", "__STORED_WUHEAH3ARA"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_WUHEAH3ARA"."kind" + 1]::"pg_catalog"."text", "__STORED_WUHEAH3ARA"."package", "__STORED_WUHEAH3ARA"."path", "__STORED_WUHEAH3ARA"."start", "__STORED_WUHEAH3ARA"."value_digest"
FROM "qti_views"."__stored_wuheah3ara" AS "__STORED_WUHEAH3ARA";

CREATE VIEW "__qti_views_ilzlefydro"."text_idref" ("at", "package", "path", "start", "token", "token_digest") AS
SELECT "__STORED_QBEDVCBWR3"."at", "__STORED_QBEDVCBWR3"."package", "__STORED_QBEDVCBWR3"."path", "__STORED_QBEDVCBWR3"."start", "__STORED_QBEDVCBWR3"."token", "__STORED_QBEDVCBWR3"."token_digest"
FROM "qti_views"."__stored_qbedvcbwr3" AS "__STORED_QBEDVCBWR3";

CREATE VIEW "__qti_views_ilzlefydro"."typed_declaration_name" ("base_type", "base_type_name", "declaration_kind", "declaration_kind_name", "identifier", "package", "path", "start", "value_base", "value_base_name") AS
SELECT "__STORED_M7XIJJRLOY"."base_type", ("qti"."__base_type_names_ok3nu5nck4"())["__STORED_M7XIJJRLOY"."base_type" + 1]::"pg_catalog"."text", "__STORED_M7XIJJRLOY"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_M7XIJJRLOY"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_M7XIJJRLOY"."identifier", "__STORED_M7XIJJRLOY"."package", "__STORED_M7XIJJRLOY"."path", "__STORED_M7XIJJRLOY"."start", "__STORED_M7XIJJRLOY"."value_base", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_M7XIJJRLOY"."value_base" + 1]::"pg_catalog"."text"
FROM "qti_views"."__stored_m7xijjrloy" AS "__STORED_M7XIJJRLOY";

CREATE VIEW "__qti_views_ilzlefydro"."variable_ref_node" ("after", "attribute", "attribute_name", "before", "identifier", "kind", "kind_name", "language", "language_name", "lexical", "package", "path", "root_kind", "root_kind_name", "start") AS
SELECT "__STORED_UCDDMMITGX"."after", "__STORED_UCDDMMITGX"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_UCDDMMITGX"."attribute" + 1]::"pg_catalog"."text", "__STORED_UCDDMMITGX"."before", "__STORED_UCDDMMITGX"."identifier", "__STORED_UCDDMMITGX"."kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UCDDMMITGX"."kind" + 1]::"pg_catalog"."text", "__STORED_UCDDMMITGX"."language", ("qti"."__language_names_pvmtywwssv"())["__STORED_UCDDMMITGX"."language" + 1]::"pg_catalog"."text", "__STORED_UCDDMMITGX"."lexical", "__STORED_UCDDMMITGX"."package", "__STORED_UCDDMMITGX"."path", "__STORED_UCDDMMITGX"."root_kind", ("qti"."__node_kind_names_2kjjl7j2hz"())["__STORED_UCDDMMITGX"."root_kind" + 1]::"pg_catalog"."text", "__STORED_UCDDMMITGX"."start"
FROM "qti_views"."__stored_ucddmmitgx" AS "__STORED_UCDDMMITGX";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_lvndtm4n72" ("document", "entry", "package", "path", "record", "text") AS
SELECT "__STORED_6IIFKPOXAA"."document", "__STORED_6IIFKPOXAA"."entry", "__STORED_6IIFKPOXAA"."package", "__STORED_6IIFKPOXAA"."path", "__STORED_6IIFKPOXAA"."record", "__STORED_6IIFKPOXAA"."text"
FROM "qti_views"."__stored_6iifkpoxaa" AS "__STORED_6IIFKPOXAA";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_uipmbozmfw" ("choices", "package", "path", "start") AS
SELECT "__STORED_6UXWNAEN2D"."choices", "__STORED_6UXWNAEN2D"."package", "__STORED_6UXWNAEN2D"."path", "__STORED_6UXWNAEN2D"."start"
FROM "qti_views"."__stored_6uxwnaen2d" AS "__STORED_6UXWNAEN2D";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_qvdjy47xh5" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "start", "variable") AS
SELECT "__STORED_ZCOVPH2HB7"."assembly", "__STORED_ZCOVPH2HB7"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_ZCOVPH2HB7"."attribute" + 1]::"pg_catalog"."text", "__STORED_ZCOVPH2HB7"."package", "__STORED_ZCOVPH2HB7"."path", "__STORED_ZCOVPH2HB7"."scope", "__STORED_ZCOVPH2HB7"."scope_instance", "__STORED_ZCOVPH2HB7"."start", "__STORED_ZCOVPH2HB7"."variable"
FROM "qti_views"."__stored_zcovph2hb7" AS "__STORED_ZCOVPH2HB7";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_r6vrqnnklo" ("document", "general", "package", "path", "record") AS
SELECT "__STORED_U73QHUPELR"."document", "__STORED_U73QHUPELR"."general", "__STORED_U73QHUPELR"."package", "__STORED_U73QHUPELR"."path", "__STORED_U73QHUPELR"."record"
FROM "qti_views"."__stored_u73qhupelr" AS "__STORED_U73QHUPELR";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_sgxcrdjojo" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "decl_path", "decl_start", "instance", "package", "start") AS
SELECT "__STORED_NL4RPPUKQN"."assembly", "__STORED_NL4RPPUKQN"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_NL4RPPUKQN"."attribute" + 1]::"pg_catalog"."text", "__STORED_NL4RPPUKQN"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_NL4RPPUKQN"."base_type" + 1]::"pg_catalog"."text", "__STORED_NL4RPPUKQN"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_NL4RPPUKQN"."cardinality" + 1]::"pg_catalog"."text", "__STORED_NL4RPPUKQN"."decl_path", "__STORED_NL4RPPUKQN"."decl_start", "__STORED_NL4RPPUKQN"."instance", "__STORED_NL4RPPUKQN"."package", "__STORED_NL4RPPUKQN"."start"
FROM "qti_views"."__stored_nl4rppukqn" AS "__STORED_NL4RPPUKQN";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_pmtwwa4iy4" ("assembly", "attribute", "attribute_name", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_HW467KNI5V"."assembly", "__STORED_HW467KNI5V"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_HW467KNI5V"."attribute" + 1]::"pg_catalog"."text", "__STORED_HW467KNI5V"."package", "__STORED_HW467KNI5V"."path", "__STORED_HW467KNI5V"."scope", "__STORED_HW467KNI5V"."scope_instance", "__STORED_HW467KNI5V"."scope_path", "__STORED_HW467KNI5V"."start", "__STORED_HW467KNI5V"."variable"
FROM "qti_views"."__stored_hw467kni5v" AS "__STORED_HW467KNI5V";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_qcgwt43k7u" ("document", "package", "path", "record") AS
SELECT "__STORED_FZV5G4N7WK"."document", "__STORED_FZV5G4N7WK"."package", "__STORED_FZV5G4N7WK"."path", "__STORED_FZV5G4N7WK"."record"
FROM "qti_views"."__stored_fzv5g4n7wk" AS "__STORED_FZV5G4N7WK";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_7ztqaonfma" ("package", "path", "start", "token_digest") AS
SELECT "__STORED_APSC6ZECSV"."package", "__STORED_APSC6ZECSV"."path", "__STORED_APSC6ZECSV"."start", "__STORED_APSC6ZECSV"."token_digest"
FROM "qti_views"."__stored_apsc6zecsv" AS "__STORED_APSC6ZECSV";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_v6g6wycrzs" ("document", "package", "path", "record", "root", "string") AS
SELECT "__STORED_4JJVZHHVXV"."document", "__STORED_4JJVZHHVXV"."package", "__STORED_4JJVZHHVXV"."path", "__STORED_4JJVZHHVXV"."record", "__STORED_4JJVZHHVXV"."root", "__STORED_4JJVZHHVXV"."string"
FROM "qti_views"."__stored_4jjvzhhvxv" AS "__STORED_4JJVZHHVXV";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_36fvnlvctg" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_SFU6X7434P"."assembly", "__STORED_SFU6X7434P"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_SFU6X7434P"."attribute" + 1]::"pg_catalog"."text", "__STORED_SFU6X7434P"."package", "__STORED_SFU6X7434P"."path", "__STORED_SFU6X7434P"."start"
FROM "qti_views"."__stored_sfu6x7434p" AS "__STORED_SFU6X7434P";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_63fvf4gnjf" ("assembly", "attribute", "attribute_name", "package", "path", "start") AS
SELECT "__STORED_6RADDKNOFG"."assembly", "__STORED_6RADDKNOFG"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_6RADDKNOFG"."attribute" + 1]::"pg_catalog"."text", "__STORED_6RADDKNOFG"."package", "__STORED_6RADDKNOFG"."path", "__STORED_6RADDKNOFG"."start"
FROM "qti_views"."__stored_6raddknofg" AS "__STORED_6RADDKNOFG";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_i2yfvtlw2b" ("assembly", "instance", "package", "path") AS
SELECT "__STORED_5GTOZN6D7O"."assembly", "__STORED_5GTOZN6D7O"."instance", "__STORED_5GTOZN6D7O"."package", "__STORED_5GTOZN6D7O"."path"
FROM "qti_views"."__stored_5gtozn6d7o" AS "__STORED_5GTOZN6D7O";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_e3bo2irulh" ("assembly", "declaration_kind", "declaration_kind_name", "instance", "package", "scope_name", "start", "variable") AS
SELECT "__STORED_IPREMNQJB6"."assembly", "__STORED_IPREMNQJB6"."declaration_kind", ("qti"."__declaration_kind_names_o62wpad2p7"())["__STORED_IPREMNQJB6"."declaration_kind" + 1]::"pg_catalog"."text", "__STORED_IPREMNQJB6"."instance", "__STORED_IPREMNQJB6"."package", "__STORED_IPREMNQJB6"."scope_name", "__STORED_IPREMNQJB6"."start", "__STORED_IPREMNQJB6"."variable"
FROM "qti_views"."__stored_ipremnqjb6" AS "__STORED_IPREMNQJB6";

CREATE VIEW "__qti_views_ilzlefydro"."__stored_vhefc7tw5z" ("assembly", "attribute", "attribute_name", "base_type", "base_type_name", "cardinality", "cardinality_name", "instance", "package", "path", "scope", "scope_instance", "scope_path", "start", "variable") AS
SELECT "__STORED_KIWQXC5F36"."assembly", "__STORED_KIWQXC5F36"."attribute", ("qti"."__attribute_name_names_q6tmzcty4e"())["__STORED_KIWQXC5F36"."attribute" + 1]::"pg_catalog"."text", "__STORED_KIWQXC5F36"."base_type", ("qti"."__value_base_names_pjzlcpdwvv"())["__STORED_KIWQXC5F36"."base_type" + 1]::"pg_catalog"."text", "__STORED_KIWQXC5F36"."cardinality", ("qti"."__value_cardinality_names_wzwznoycgf"())["__STORED_KIWQXC5F36"."cardinality" + 1]::"pg_catalog"."text", "__STORED_KIWQXC5F36"."instance", "__STORED_KIWQXC5F36"."package", "__STORED_KIWQXC5F36"."path", "__STORED_KIWQXC5F36"."scope", "__STORED_KIWQXC5F36"."scope_instance", "__STORED_KIWQXC5F36"."scope_path", "__STORED_KIWQXC5F36"."start", "__STORED_KIWQXC5F36"."variable"
FROM "qti_views"."__stored_kiwqxc5f36" AS "__STORED_KIWQXC5F36";

CREATE VIEW "__timeback_zw7r6qzfuf"."current_change" ("at", "identifier", "kind", "kind_name", "seq") AS
SELECT "__STORED_V7LJSJWL6L"."at", "__STORED_V7LJSJWL6L"."identifier", "__STORED_V7LJSJWL6L"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["__STORED_V7LJSJWL6L"."kind" + 1]::"pg_catalog"."text", "__STORED_V7LJSJWL6L"."seq"
FROM "timeback"."__stored_v7ljsjwl6l" AS "__STORED_V7LJSJWL6L";

CREATE VIEW "__timeback_zw7r6qzfuf"."current_version" ("identifier", "kind", "kind_name", "number") AS
SELECT "__STORED_MEELVSGBOI"."identifier", "__STORED_MEELVSGBOI"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["__STORED_MEELVSGBOI"."kind" + 1]::"pg_catalog"."text", "__STORED_MEELVSGBOI"."number"
FROM "timeback"."__stored_meelvsgboi" AS "__STORED_MEELVSGBOI";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."choice_rename" ("identifier", "kind", "kind_name", "fresh", "number", "old", "response") AS
SELECT "CHOICE_RENAME"."identifier", "CHOICE_RENAME"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["CHOICE_RENAME"."kind" + 1]::"pg_catalog"."text", "CHOICE_RENAME"."fresh", "CHOICE_RENAME"."number", "CHOICE_RENAME"."old", "CHOICE_RENAME"."response"
FROM "timeback_stored"."choice_rename" AS "CHOICE_RENAME";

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

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_document" ("identifier", "kind", "kind_name", "number", "package", "path", "root", "root_name") AS
SELECT "VERSION_DOCUMENT"."identifier", "VERSION_DOCUMENT"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["VERSION_DOCUMENT"."kind" + 1]::"pg_catalog"."text", "VERSION_DOCUMENT"."number", "VERSION_DOCUMENT"."package", "VERSION_DOCUMENT"."path", "VERSION_DOCUMENT"."root", ("qti"."__node_kind_names_2kjjl7j2hz"())["VERSION_DOCUMENT"."root" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."version_document" AS "VERSION_DOCUMENT";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_repair" ("identifier", "kind", "kind_name", "number", "repair") AS
SELECT "VERSION_REPAIR"."identifier", "VERSION_REPAIR"."kind", ("qti"."__document_kind_names_vtkd2sozwy"())["VERSION_REPAIR"."kind" + 1]::"pg_catalog"."text", "VERSION_REPAIR"."number", "VERSION_REPAIR"."repair"
FROM "timeback_stored"."version_repair" AS "VERSION_REPAIR";

GRANT :"timeback__reader" TO :"timeback__timeback_reader_app" WITH INHERIT FALSE, SET TRUE;

GRANT :"timeback__writer" TO :"timeback__timeback_writer_app" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "timeback_stored", "timeback", "__qti_queries_lcbrjtpncg", "__qti_zik7jovgsm", "__qti_views_ilzlefydro", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf" TO :"timeback__reader";

GRANT SELECT ON TABLE "__qti_queries_lcbrjtpncg"."action_count", "__qti_queries_lcbrjtpncg"."adaptive_pool_item", "__qti_queries_lcbrjtpncg"."adaptive_ref_target", "__qti_queries_lcbrjtpncg"."adaptive_refusal", "__qti_queries_lcbrjtpncg"."align_scope", "__qti_queries_lcbrjtpncg"."anchored_id", "__qti_queries_lcbrjtpncg"."anchored_name", "__qti_queries_lcbrjtpncg"."apply_argument", "__qti_queries_lcbrjtpncg"."apply_argument_pair", "__qti_queries_lcbrjtpncg"."area_mapping_base_type", "__qti_queries_lcbrjtpncg"."area_mapping_cardinality", "__qti_queries_lcbrjtpncg"."aria_bounds", "__qti_queries_lcbrjtpncg"."arity_floor", "__qti_queries_lcbrjtpncg"."assembled_catalog", "__qti_zik7jovgsm"."assembled_document", "__qti_queries_lcbrjtpncg"."assembled_id", "__qti_queries_lcbrjtpncg"."assembled_name", "__qti_zik7jovgsm"."attribute", "__qti_zik7jovgsm"."attribute_entity", "__qti_queries_lcbrjtpncg"."bank_member", "__qti_queries_lcbrjtpncg"."base_type_cardinality", "__qti_queries_lcbrjtpncg"."binary_math_operator", "__qti_queries_lcbrjtpncg"."binding_base_type_node", "__qti_queries_lcbrjtpncg"."binding_cardinality_node", "__qti_zik7jovgsm"."binding_name", "__qti_queries_lcbrjtpncg"."bound_range", "__qti_queries_lcbrjtpncg"."bound_variable", "__qti_queries_lcbrjtpncg"."bounded_selection", "__qti_queries_lcbrjtpncg"."branch_resolution", "__qti_zik7jovgsm"."candidate_path", "__qti_views_ilzlefydro"."catalog_id", "__qti_views_ilzlefydro"."cell_table", "__qti_queries_lcbrjtpncg"."cell_token", "__qti_zik7jovgsm"."choice", "__qti_queries_lcbrjtpncg"."choice_interaction", "__qti_queries_lcbrjtpncg"."choice_node", "__qti_queries_lcbrjtpncg"."choice_or_hottext", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_queries_lcbrjtpncg"."choice_space_name", "__qti_queries_lcbrjtpncg"."cn_count", "__qti_zik7jovgsm"."comment", "__qti_queries_lcbrjtpncg"."context_ref", "__qti_queries_lcbrjtpncg"."copied_id", "__qti_queries_lcbrjtpncg"."count_bound", "__qti_queries_lcbrjtpncg"."count_bound_node", "__timeback_zw7r6qzfuf"."current_change", "__timeback_zw7r6qzfuf"."current_version", "__qti_zik7jovgsm"."data_ssml", "__qti_zik7jovgsm"."data_ssml_member", "__qti_zik7jovgsm"."data_ssml_property", "__qti_views_ilzlefydro"."declaration_base_type", "__qti_views_ilzlefydro"."declaration_cardinality", "__qti_views_ilzlefydro"."declaration_name", "__qti_queries_lcbrjtpncg"."declaration_table", "__qti_queries_lcbrjtpncg"."declared_placement", "__qti_queries_lcbrjtpncg"."deliverable_test", "__qti_queries_lcbrjtpncg"."dependency", "__qti_queries_lcbrjtpncg"."dependency_resolved", "__qti_queries_lcbrjtpncg"."described_assembled_lang", "__qti_queries_lcbrjtpncg"."described_lang", "__qti_zik7jovgsm"."doctype", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__qti_zik7jovgsm"."document_id", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__timeback_stored_5mv5s6qngh"."document_version", "__qti_zik7jovgsm"."element_type", "__qti_zik7jovgsm"."encoding_decl", "__qti_zik7jovgsm"."entry", "__qti_queries_lcbrjtpncg"."entry_file_target", "__qti_queries_lcbrjtpncg"."expression", "__qti_queries_lcbrjtpncg"."expression_attribute", "__qti_queries_lcbrjtpncg"."expression_node", "__qti_queries_lcbrjtpncg"."expression_operand", "__qti_queries_lcbrjtpncg"."feedback_ref", "__qti_queries_lcbrjtpncg"."feedback_ref_base_type", "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality", "__qti_queries_lcbrjtpncg"."field_value_text", "__qti_zik7jovgsm"."file", "__qti_zik7jovgsm"."file_outside", "__qti_zik7jovgsm"."file_path", "__qti_queries_lcbrjtpncg"."filtered_section", "__qti_queries_lcbrjtpncg"."first_leaf", "__qti_queries_lcbrjtpncg"."forbidden_resource_type", "__qti_queries_lcbrjtpncg"."forward_branch_rule", "__qti_zik7jovgsm"."fragment_context_name", "__qti_zik7jovgsm"."fragment_context_ref", "__qti_zik7jovgsm"."fragment_feedback_name", "__qti_zik7jovgsm"."fragment_feedback_ref", "__qti_zik7jovgsm"."fragment_printed_name", "__qti_zik7jovgsm"."fragment_printed_ref", "__qti_zik7jovgsm"."fragment_scope", "__qti_zik7jovgsm"."fragment_template_name", "__qti_zik7jovgsm"."fragment_template_ref", "__qti_queries_lcbrjtpncg"."free_mapping_target", "__qti_queries_lcbrjtpncg"."head_document", "__qti_queries_lcbrjtpncg"."head_qualifier_pair", "__qti_views_ilzlefydro"."header_token", "__qti_queries_lcbrjtpncg"."held_type", "__qti_queries_lcbrjtpncg"."hotspot_node", "__qti_zik7jovgsm"."hottext", "__qti_queries_lcbrjtpncg"."hottext_node", "__qti_queries_lcbrjtpncg"."id_binding", "__qti_views_ilzlefydro"."id_value", "__qti_views_ilzlefydro"."idref", "__qti_queries_lcbrjtpncg"."idref_target", "__qti_zik7jovgsm"."inclusion", "__qti_zik7jovgsm"."instance", "__qti_queries_lcbrjtpncg"."instance_document", "__qti_queries_lcbrjtpncg"."integer_aggregate", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_attribute", "__qti_queries_lcbrjtpncg"."interaction_node", "__qti_queries_lcbrjtpncg"."interpolated_lookup", "__qti_queries_lcbrjtpncg"."item_mapping", "__qti_queries_lcbrjtpncg"."item_mode", "__qti_queries_lcbrjtpncg"."item_read", "__qti_queries_lcbrjtpncg"."item_ref_category", "__qti_zik7jovgsm"."item_ref_document", "__qti_zik7jovgsm"."item_ref_href", "__qti_queries_lcbrjtpncg"."item_ref_resource", "__qti_queries_lcbrjtpncg"."item_ref_section", "__qti_queries_lcbrjtpncg"."item_ref_table", "__qti_zik7jovgsm"."item_ref_target", "__qti_zik7jovgsm"."item_ref_trait", "__qti_queries_lcbrjtpncg"."item_ref_trait_item", "__qti_queries_lcbrjtpncg"."item_scoped_reading", "__qti_queries_lcbrjtpncg"."item_template_default", "__qti_queries_lcbrjtpncg"."item_trait", "__qti_queries_lcbrjtpncg"."judged_placed_idref", "__qti_queries_lcbrjtpncg"."known_operand_base", "__qti_queries_lcbrjtpncg"."known_operand_cardinality", "__qti_queries_lcbrjtpncg"."label_use", "__qti_views_ilzlefydro"."lang_value", "__qti_queries_lcbrjtpncg"."late_submission", "__qti_queries_lcbrjtpncg"."least_choice_bound", "__qti_queries_lcbrjtpncg"."least_one_apply", "__qti_queries_lcbrjtpncg"."least_two_apply", "__qti_queries_lcbrjtpncg"."link_reading", "__qti_queries_lcbrjtpncg"."listed_identifier", "__qti_queries_lcbrjtpncg"."listed_lang", "__qti_queries_lcbrjtpncg"."listed_title", "__qti_zik7jovgsm"."literal", "__qti_zik7jovgsm"."literal_typed", "__qti_views_ilzlefydro"."located_template", "__qti_queries_lcbrjtpncg"."lookup_table_cardinality", "__qti_views_ilzlefydro"."lookup_value", "__qti_queries_lcbrjtpncg"."lookup_value_type", "__qti_views_ilzlefydro"."map_key", "__qti_queries_lcbrjtpncg"."map_key_type", "__qti_queries_lcbrjtpncg"."mapped_response_declaration", "__qti_queries_lcbrjtpncg"."mapping_base_type", "__qti_queries_lcbrjtpncg"."mapping_cardinality", "__qti_queries_lcbrjtpncg"."mastery_ceiling", "__qti_queries_lcbrjtpncg"."mastery_floor", "__qti_views_ilzlefydro"."mastery_value", "__qti_queries_lcbrjtpncg"."matched_identifier", "__qti_queries_lcbrjtpncg"."matched_title", "__qti_queries_lcbrjtpncg"."math_operand", "__qti_queries_lcbrjtpncg"."max_attempts", "__qti_queries_lcbrjtpncg"."max_time", "__qti_zik7jovgsm"."media", "__qti_queries_lcbrjtpncg"."min_time", "__qti_queries_lcbrjtpncg"."most_choice_bound", "__qti_queries_lcbrjtpncg"."most_one_argument", "__qti_queries_lcbrjtpncg"."most_two_argument_pair", "__qti_queries_lcbrjtpncg"."named", "__qti_queries_lcbrjtpncg"."named_item_ref", "__qti_zik7jovgsm"."namespace", "__qti_queries_lcbrjtpncg"."naming_item_ref", "__qti_zik7jovgsm"."node", "__qti_queries_lcbrjtpncg"."non_container_strings", "__qti_views_ilzlefydro"."normal_maximum", "__qti_views_ilzlefydro"."normal_minimum", "__qti_queries_lcbrjtpncg"."object_identifier", "__qti_queries_lcbrjtpncg"."one_tail_cardinality", "__qti_zik7jovgsm"."open_attribute", "__qti_zik7jovgsm"."open_attribute_entity", "__qti_zik7jovgsm"."open_element_name", "__qti_zik7jovgsm"."open_element_type", "__qti_queries_lcbrjtpncg"."open_name_node", "__qti_queries_lcbrjtpncg"."open_name_under_foreign", "__qti_queries_lcbrjtpncg"."open_type_node", "__qti_queries_lcbrjtpncg"."open_type_under_foreign", "__qti_queries_lcbrjtpncg"."operand_of", "__qti_queries_lcbrjtpncg"."other_vocabulary_type", "__qti_queries_lcbrjtpncg"."outside_feedback", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_item_ref", "__qti_queries_lcbrjtpncg"."packaged_template_default", "__qti_zik7jovgsm"."pci_module_form", "__qti_zik7jovgsm"."pi", "__qti_zik7jovgsm"."placed_binding", "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node", "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node", "__qti_zik7jovgsm"."placed_choice", "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext", "__qti_queries_lcbrjtpncg"."placed_choice_space_name", "__qti_zik7jovgsm"."placed_expression", "__qti_queries_lcbrjtpncg"."placed_expression_node", "__qti_queries_lcbrjtpncg"."placed_expression_site", "__qti_queries_lcbrjtpncg"."placed_filter", "__qti_zik7jovgsm"."placed_hottext", "__qti_zik7jovgsm"."placed_id", "__qti_queries_lcbrjtpncg"."placed_include_path", "__qti_queries_lcbrjtpncg"."placed_reference", "__qti_queries_lcbrjtpncg"."placed_reference_site", "__qti_queries_lcbrjtpncg"."placed_share_dominator", "__qti_zik7jovgsm"."placed_share_target", "__qti_queries_lcbrjtpncg"."placed_single_binding_most", "__qti_queries_lcbrjtpncg"."placed_single_response_gap", "__qti_queries_lcbrjtpncg"."placed_test_reference", "__qti_queries_lcbrjtpncg"."placed_variable_base", "__qti_queries_lcbrjtpncg"."placed_variable_cardinality", "__qti_queries_lcbrjtpncg"."placed_variable_declaration", "__qti_zik7jovgsm"."placed_variable_ref", "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration", "__qti_views_ilzlefydro"."placed_variable_ref_node", "__qti_queries_lcbrjtpncg"."placed_weighted_variable", "__qti_queries_lcbrjtpncg"."pointer_parse", "__qti_queries_lcbrjtpncg"."prefixed_declaration", "__qti_queries_lcbrjtpncg"."prefixed_map_response", "__qti_queries_lcbrjtpncg"."prefixed_map_response_point", "__qti_queries_lcbrjtpncg"."printed_integer_base_type", "__qti_queries_lcbrjtpncg"."printed_integer_cardinality", "__qti_queries_lcbrjtpncg"."printed_variable_ref", "__qti_queries_lcbrjtpncg"."processing", "__qti_queries_lcbrjtpncg"."quotation_end", "__qti_views_ilzlefydro"."record_node", "__qti_queries_lcbrjtpncg"."record_set_value", "__qti_queries_lcbrjtpncg"."referable_name", "__qti_zik7jovgsm"."reference", "__qti_queries_lcbrjtpncg"."reference_lexical", "__qti_zik7jovgsm"."reference_path", "__timeback_stored_5mv5s6qngh"."reference_target", "__qti_zik7jovgsm"."referring_document", "__qti_queries_lcbrjtpncg"."required_parts", "__qti_queries_lcbrjtpncg"."required_ssml_property", "__qti_queries_lcbrjtpncg"."requirement_met", "__qti_queries_lcbrjtpncg"."resolved_branch_rule", "__qti_zik7jovgsm"."resource_document", "__qti_queries_lcbrjtpncg"."resource_file_document", "__qti_queries_lcbrjtpncg"."resource_file_outside", "__qti_queries_lcbrjtpncg"."resource_file_path", "__qti_zik7jovgsm"."resource_href", "__qti_zik7jovgsm"."resource_href_outside", "__qti_zik7jovgsm"."resource_href_path", "__qti_queries_lcbrjtpncg"."rooted_declaration", "__qti_queries_lcbrjtpncg"."scope_duration_read", "__qti_zik7jovgsm"."sd_decl", "__qti_queries_lcbrjtpncg"."section_replacement", "__qti_queries_lcbrjtpncg"."section_selection", "__qti_queries_lcbrjtpncg"."section_shuffle", "__qti_queries_lcbrjtpncg"."selection_without_replacement", "__qti_queries_lcbrjtpncg"."session_control", "__qti_queries_lcbrjtpncg"."set_cardinality", "__qti_queries_lcbrjtpncg"."set_field_name", "__qti_queries_lcbrjtpncg"."share_dominator", "__qti_zik7jovgsm"."share_fragment", "__qti_queries_lcbrjtpncg"."share_fragment_value", "__qti_queries_lcbrjtpncg"."share_source", "__qti_zik7jovgsm"."share_target", "__qti_queries_lcbrjtpncg"."single_binding_most", "__qti_queries_lcbrjtpncg"."single_response_gap", "__qti_queries_lcbrjtpncg"."site", "__qti_queries_lcbrjtpncg"."site_path", "__qti_zik7jovgsm"."site_target", "__qti_queries_lcbrjtpncg"."slider_bounds", "__qti_queries_lcbrjtpncg"."sole_reading", "__qti_zik7jovgsm"."srcset", "__qti_zik7jovgsm"."srcset_candidate", "__qti_queries_lcbrjtpncg"."srcset_form", "__qti_views_ilzlefydro"."ssml_value", "__qti_queries_lcbrjtpncg"."stimulus_ref", "__qti_queries_lcbrjtpncg"."structure_node", "__qti_queries_lcbrjtpncg"."table_header", "__qti_queries_lcbrjtpncg"."template_processing", "__qti_queries_lcbrjtpncg"."template_ref", "__qti_queries_lcbrjtpncg"."template_ref_base_type", "__qti_queries_lcbrjtpncg"."template_ref_cardinality", "__qti_queries_lcbrjtpncg"."test_identifier_bytes", "__qti_queries_lcbrjtpncg"."test_member", "__qti_queries_lcbrjtpncg"."test_part", "__qti_queries_lcbrjtpncg"."test_root", "__qti_views_ilzlefydro"."text_idref", "__qti_zik7jovgsm"."text_reference", "__qti_zik7jovgsm"."text_reference_path", "__qti_queries_lcbrjtpncg"."text_reference_string_value", "__qti_queries_lcbrjtpncg"."tolerance_token", "__qti_queries_lcbrjtpncg"."trimmed_mark", "__qti_views_ilzlefydro"."typed_declaration_name", "__qti_queries_lcbrjtpncg"."typed_href", "__qti_queries_lcbrjtpncg"."typed_path", "__qti_queries_lcbrjtpncg"."typed_value_text", "__qti_queries_lcbrjtpncg"."unassembled_reference", "__qti_queries_lcbrjtpncg"."unclaimed_name", "__qti_queries_lcbrjtpncg"."unknown_operand_base", "__qti_queries_lcbrjtpncg"."unknown_tail_base", "__qti_queries_lcbrjtpncg"."unplaced_include", "__qti_queries_lcbrjtpncg"."unread_type_href", "__qti_queries_lcbrjtpncg"."untargeted_item_ref", "__qti_queries_lcbrjtpncg"."untyped_unweighted", "__qti_queries_lcbrjtpncg"."untyped_weighted", "__qti_queries_lcbrjtpncg"."unweighted_read", "__qti_queries_lcbrjtpncg"."usage_value_base_type", "__qti_queries_lcbrjtpncg"."variable_mapping", "__qti_zik7jovgsm"."variable_ref", "__qti_views_ilzlefydro"."variable_ref_node", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_repair", "__qti_queries_lcbrjtpncg"."weight_value", "__qti_queries_lcbrjtpncg"."weighted_base_type", "__qti_queries_lcbrjtpncg"."weighted_read", "__qti_queries_lcbrjtpncg"."weighted_variable", "__qti_zik7jovgsm"."xml_decl", "__qti_zik7jovgsm"."__stored_q4q6hujvd2", "__qti_zik7jovgsm"."__stored_mcxp4bj5re", "__qti_zik7jovgsm"."__stored_2typq2frud", "__qti_zik7jovgsm"."__stored_7hw2wgye42", "__qti_zik7jovgsm"."__stored_gnautfi5sc", "__qti_zik7jovgsm"."__stored_ubujecuei6", "__qti_zik7jovgsm"."__stored_6wb6jazgwi", "__qti_zik7jovgsm"."__stored_76dqjv6nq7", "__qti_zik7jovgsm"."__stored_2nbujuod32", "__qti_zik7jovgsm"."__stored_c2heunxjyu", "__qti_zik7jovgsm"."__stored_yvebmh4lwb", "__qti_zik7jovgsm"."__stored_2avzcjjzz2", "__qti_zik7jovgsm"."__stored_c5syodv3de", "__qti_zik7jovgsm"."__stored_7xyks4stac", "__qti_zik7jovgsm"."__stored_2ouk7ietgg", "__qti_zik7jovgsm"."__stored_4v5fckbcao", "__qti_zik7jovgsm"."__stored_e5yolpmgrq", "__qti_zik7jovgsm"."__stored_emopijf3vr", "__qti_zik7jovgsm"."__stored_3362dkwpxg", "__qti_zik7jovgsm"."__stored_hemwdhminu", "__qti_zik7jovgsm"."__stored_t2rehdkyxu", "__qti_zik7jovgsm"."__stored_332gy6eruc", "__qti_zik7jovgsm"."__stored_4szzgzy3yy", "__qti_zik7jovgsm"."__stored_yls5thuipj", "__qti_zik7jovgsm"."__stored_66vj7ynqo6", "__qti_zik7jovgsm"."__stored_ox26fwejby", "__qti_zik7jovgsm"."__stored_tzdmrqr7ae", "__qti_zik7jovgsm"."__stored_eci4v5mmyw", "__qti_zik7jovgsm"."__stored_ufyghlnwnc", "__qti_zik7jovgsm"."__stored_orl7iv5jvc", "__qti_zik7jovgsm"."__stored_kmdwkxflbb", "__qti_zik7jovgsm"."__stored_etqbv7tftq", "__qti_zik7jovgsm"."__stored_isagulqkjw", "__qti_zik7jovgsm"."__stored_73fgrdfmgo", "__qti_zik7jovgsm"."__stored_vyyww5qwe7", "__qti_zik7jovgsm"."__stored_kqcci63by6", "__qti_zik7jovgsm"."__stored_gw4676jhp6", "__qti_zik7jovgsm"."__stored_sutdxtfquy", "__qti_zik7jovgsm"."__stored_2yvhfdtiaf", "__qti_zik7jovgsm"."__stored_3tzt3godal", "__qti_zik7jovgsm"."__stored_qgpx4l3gzm", "__qti_zik7jovgsm"."__stored_5xsdxr4zvp", "__qti_zik7jovgsm"."__stored_ddv4jczmi7", "__qti_zik7jovgsm"."__stored_ptjccy6235", "__qti_zik7jovgsm"."__stored_pxmor4lckm", "__qti_zik7jovgsm"."__stored_isastr42fe", "__qti_zik7jovgsm"."__stored_twyt2eedca", "__qti_zik7jovgsm"."__stored_lxxde5gnfm", "__qti_zik7jovgsm"."__stored_lnfhfda7lr", "__qti_zik7jovgsm"."__stored_j2mdslcftj", "__qti_zik7jovgsm"."__stored_nifgky3bsi", "__qti_zik7jovgsm"."__stored_2eg5dkz7vh", "__qti_zik7jovgsm"."__stored_jptrzen7ku", "__qti_zik7jovgsm"."__stored_eynsmwypeh", "__qti_zik7jovgsm"."__stored_hvlygqp3ct", "__qti_zik7jovgsm"."__stored_y2dkltfj2o", "__qti_zik7jovgsm"."__stored_dqpjtyaitp", "__qti_zik7jovgsm"."__stored_csksrhzd6y", "__qti_zik7jovgsm"."__stored_i6b2ux33ux", "__qti_zik7jovgsm"."__stored_msshcwayak", "__qti_zik7jovgsm"."__stored_3kdqrq63lv", "__qti_zik7jovgsm"."__stored_nbmkm645oz", "__qti_zik7jovgsm"."__stored_dzp2l4aufg", "__qti_zik7jovgsm"."__stored_lnp2jmvkrm", "__qti_zik7jovgsm"."__stored_x622fkmqy2", "__qti_zik7jovgsm"."__stored_g4fbpfv6xv", "__qti_zik7jovgsm"."__stored_fdgl734yrb", "__qti_zik7jovgsm"."__stored_fnq4btm2pb", "__qti_zik7jovgsm"."__stored_4yamnbmzyc", "__qti_zik7jovgsm"."__stored_u3rhngkj6o", "__qti_zik7jovgsm"."__stored_cjxgesq7kl", "__qti_zik7jovgsm"."__stored_2tq4ofq6ss", "__qti_zik7jovgsm"."__stored_y7udkgry65", "__qti_zik7jovgsm"."__stored_2ssbplnf7y", "__qti_zik7jovgsm"."__stored_pm2mcvnnfr", "__qti_zik7jovgsm"."__stored_qv2ke7em6v", "__qti_zik7jovgsm"."__stored_h4fu4b6rot", "__qti_zik7jovgsm"."__stored_jmmpqffke2", "__qti_zik7jovgsm"."__stored_ftobuojpc3", "__qti_zik7jovgsm"."__stored_bp57rtnmr6", "__qti_zik7jovgsm"."__stored_27vk6dhwt4", "__qti_zik7jovgsm"."__stored_35giqn62ev", "__qti_zik7jovgsm"."__stored_eqpinrs72y", "__qti_zik7jovgsm"."__stored_vy5ojmskre", "__qti_zik7jovgsm"."__stored_5uatirmhsf", "__qti_zik7jovgsm"."__stored_5sgl3dxkcj", "__qti_zik7jovgsm"."__stored_p4ep52gjlt", "__qti_zik7jovgsm"."__stored_ykairpc32p", "__qti_zik7jovgsm"."__stored_nrufwdm4me", "__qti_zik7jovgsm"."__stored_yuqmvaer4k", "__qti_zik7jovgsm"."__stored_2jua37qxhu", "__qti_zik7jovgsm"."__stored_47te7pgump", "__qti_zik7jovgsm"."__stored_cwjnfzmlkt", "__qti_zik7jovgsm"."__stored_pzcuusc7d2", "__qti_zik7jovgsm"."__stored_wmai3wupts", "__qti_zik7jovgsm"."__stored_6h2wzme5s3", "__qti_zik7jovgsm"."__stored_lszp3xls7d", "__qti_zik7jovgsm"."__stored_bmkt7xv5db", "__qti_zik7jovgsm"."__stored_e7pzbuhl63", "__qti_zik7jovgsm"."__stored_ckw2qfc4zf", "__qti_zik7jovgsm"."__stored_b2r2wzcz5e", "__qti_zik7jovgsm"."__stored_gavh5ilken", "__qti_zik7jovgsm"."__stored_wdgljm4rty", "__qti_zik7jovgsm"."__stored_aaygjcaaub", "__qti_zik7jovgsm"."__stored_6rjojnf5rf", "__qti_zik7jovgsm"."__stored_wvykvb3c4p", "__qti_zik7jovgsm"."__stored_dpmyxkokpd", "__qti_zik7jovgsm"."__stored_honhn6kygw", "__qti_zik7jovgsm"."__stored_yfb4atyn75", "__qti_zik7jovgsm"."__stored_zcp5vx6ucc", "__qti_zik7jovgsm"."__stored_zlgspvuhwq", "__qti_zik7jovgsm"."__stored_drpeg2n64o", "__qti_zik7jovgsm"."__stored_o4lgdnhe7w", "__qti_zik7jovgsm"."__stored_jxmrmsjqio", "__qti_zik7jovgsm"."__stored_uq2sgfuh4j", "__qti_zik7jovgsm"."__stored_twh2jdd6lc", "__qti_zik7jovgsm"."__stored_jkouokks4g", "__qti_zik7jovgsm"."__stored_yvmxaxgue7", "__qti_zik7jovgsm"."__stored_das4ngplj2", "__qti_views_ilzlefydro"."__stored_qcgwt43k7u", "__qti_views_ilzlefydro"."__stored_r6vrqnnklo", "__qti_zik7jovgsm"."__stored_tjpzoj23sh", "__qti_zik7jovgsm"."__stored_jtmtcsgi5j", "__qti_views_ilzlefydro"."__stored_i2yfvtlw2b", "__qti_zik7jovgsm"."__stored_crvjsmm4ry", "__qti_zik7jovgsm"."__stored_ppg6raiod5", "__qti_zik7jovgsm"."__stored_kv64eb7sxc", "__qti_zik7jovgsm"."__stored_23ci5c7sfs", "__qti_zik7jovgsm"."__stored_q6mqt2fud7", "__qti_zik7jovgsm"."__stored_5bhokwfegq", "__qti_zik7jovgsm"."__stored_jo6jskgtuz", "__qti_views_ilzlefydro"."__stored_e3bo2irulh", "__qti_views_ilzlefydro"."__stored_qvdjy47xh5", "__qti_views_ilzlefydro"."__stored_pmtwwa4iy4", "__qti_views_ilzlefydro"."__stored_vhefc7tw5z", "__qti_zik7jovgsm"."__stored_bwa4jd27ae", "__qti_views_ilzlefydro"."__stored_uipmbozmfw", "__qti_views_ilzlefydro"."__stored_lvndtm4n72", "__qti_zik7jovgsm"."__stored_ubdafqer7r", "__qti_zik7jovgsm"."__stored_3uuao23mez", "__qti_views_ilzlefydro"."__stored_v6g6wycrzs", "__qti_views_ilzlefydro"."__stored_7ztqaonfma", "__qti_views_ilzlefydro"."__stored_sgxcrdjojo", "__qti_zik7jovgsm"."__stored_46pyqsbhxe", "__qti_views_ilzlefydro"."__stored_36fvnlvctg", "__qti_views_ilzlefydro"."__stored_63fvf4gnjf" TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__reader";

GRANT EXECUTE ON FUNCTION "qti"."__constant_fspma7kjor"(), "qti"."__constant_trpwvgffy6"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_22pfg4msot"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_jteizqkkgq"(), "qti"."__constant_53og4wdoeh"(), "qti"."__constant_6gx6gcwuul"(), "qti"."__constant_j2h2t5elhc"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_fh5yhcsn75"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_kvfkadsvv5"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_wdx6epqqlp"(), "qti"."__constant_2g4sgpwv2i"(), "qti"."__constant_jv4fusw5aj"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_win267x6om"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_pdol3ziwg6"(), "qti"."__constant_oeqzszykdv"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_dpyop6smj6"(), "qti"."__constant_bb7xlbpg2k"(), "qti"."__constant_zuilw325vs"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_n4qx2ax5xv"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_2slwt4j7lv"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_forevxbml5"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_yh5a6cysr2"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_eusyyindic"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_igvh4shmb5"(), "qti"."__constant_qycodgdfi4"(), "qti"."__constant_543htrqayl"(), "qti"."__constant_xmd73wud5e"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_sidjrj66ls"(), "qti"."__constant_scgcvvxpn7"(), "qti"."__constant_i7mosij6g3"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_hn2z7puo6j"(), "qti"."__constant_kvl4h4yl47"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_rpenmcnfti"(), "qti"."__constant_ezj4n57ejh"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_3ygzvhs7a2"(), "qti"."__constant_fkgu4jftko"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_3pcx2iujwn"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_qrebm4wz23"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_xjrqqp6lco"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_aw6uhahg2a"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_x537wyij5j"(), "qti"."__constant_sni3r7g263"(), "qti"."__constant_snx337u476"(), "qti"."__constant_humvtcfwal"(), "qti"."__constant_e2dgtibldq"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_4apwshazyj"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kx2aospul3"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_iio2s2oxtf"(), "qti"."__constant_ctlfhil6w5"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_kh77kbintf"(), "qti"."__constant_bnbimqlrn7"(), "qti"."__constant_p4pehs3lnm"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_lgnq34eeeg"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_pie4y7negz"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_xtqmwhirsp"(), "qti"."__constant_avqhrp3tsd"(), "qti"."__constant_pt22ypaxpb"(), "qti"."__constant_xqzb2ldndo"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_ehgjkayxf2"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_5a7w3apbnu"(), "qti"."__constant_t77cuvsbh2"(), "qti"."__constant_3plkl32m2z"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_iubustaomo"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_qrulmkywgg"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_2uzzffsgon"(), "qti"."__constant_u7dqlba3x5"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_tonuxussja"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_vlhdgqpvwy"(), "qti"."__constant_f3a7gfugrb"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_3gz3drgcp3"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_2l4hmuaixg"(), "qti"."__constant_mcuqhmsaiu"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_iiwn2qgufo"(), "qti"."__constant_c73rq5f7zy"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_pccbcs3nbu"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_iks6evhxz5"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_qxkua52vcw"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_zrcb6lfipl"(), "qti"."__constant_6r6tgcrdcr"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_rfuxnht7jl"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_ra3llosfw3"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_s2m5syyw5x"(), "qti"."__constant_seswjzdd5k"(), "qti"."__constant_y4nlxyjfqn"(), "qti"."__constant_bbfarfhx7c"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_rw6fq5ewkk"(), "qti"."__constant_2aupjjkjcr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_5q5w6rws7d"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_znz6qqew3n"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_sndwgisbts"(), "qti"."__constant_twtgg5ajmq"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_rn7idvpaxe"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_57doxixoan"(), "qti"."__constant_u6voorixap"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_dwucu4g63s"(), "qti"."__constant_tfev73amta"(), "qti"."__constant_s4z2cy6rcx"(), "qti"."__constant_hl4rygxb6u"(), "qti"."__constant_xe2qskbnop"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_7t65yx3744"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_eiypfetok6"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_etowh4dsyy"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_zd4aqcjuv7"(), "qti"."__constant_7mcucowbgf"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_6a2ja4jz67"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_vk7jwtic6b"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_77jznfm2fl"(), "qti"."__constant_xhehg2p5dj"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_gcotxzi7bs"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_4ubknsrpjo"(), "qti"."__constant_xoiwbe5osj"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_fvli4ntpir"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_pbgvfs6fha"(), "qti"."__constant_cgodtlziub"(), "qti"."__constant_23o2s4hxme"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_amq2iq73vz"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_6ggab26nty"(), "qti"."__constant_tzvpybzw74"(), "qti"."__constant_3bb2djhtht"(), "qti"."__constant_zbbj3jwbin"(), "qti"."__cut_before_2g6hhdtaqy"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_buhl4bscpl"("pg_catalog"."text"), "qti"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__adaptive_refusal_cause_names_6wlifskqum"(), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__data_ssml_text_names_7ldi4zteex"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_kind_names_vtkd2sozwy"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_5iyqoypcnh"(), "qti"."__href_scope_names_lkmetp3zpn"(), "qti"."__item_trait_kind_names_zpw6gctno4"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_2kjjl7j2hz"(), "qti"."__pci_module_source_names_xys3omq72w"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__site_placement_names_tpgper3fv7"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__adaptive_refusal_cause_live_fd2zhl6wc7"(), "qti"."__admission_map_live_ipqmjy6m6l"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__data_ssml_text_live_a5ctruugzu"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_kind_live_ybeo3xcta6"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_vpwe4gnrfj"(), "qti"."__href_scope_live_fbto2ge3ul"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__item_trait_kind_live_len77senwg"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_3gdbb75jvi"(), "qti"."__pci_module_source_live_lt7rrjxu26"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__site_placement_live_ooljlmm2ek"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_zfp775v3a6"(), "qti"."__version_content_live_6udry6z5l6"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_declaration_form_live_mpwuegcry6"(), "qti"."__xml_standalone_live_ql62ubmw6y"() TO :"timeback__reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback__timeback_reader_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__timeback_reader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"timeback__timeback_writer_app";

GRANT EXECUTE ON FUNCTION "qti"."__snapshot_guard"("pg_catalog"."text"), "qti"."__seal_session"(), "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__timeback_writer_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti", "qti_views", "qti_queries", "timeback_stored", "timeback", "__qti_queries_lcbrjtpncg", "__qti_zik7jovgsm", "__qti_views_ilzlefydro", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf" TO :"timeback__writer";

GRANT SELECT ON TABLE "__qti_queries_lcbrjtpncg"."action_count", "__qti_queries_lcbrjtpncg"."adaptive_pool_item", "__qti_queries_lcbrjtpncg"."adaptive_ref_target", "__qti_queries_lcbrjtpncg"."adaptive_refusal", "__qti_queries_lcbrjtpncg"."align_scope", "__qti_queries_lcbrjtpncg"."anchored_id", "__qti_queries_lcbrjtpncg"."anchored_name", "__qti_queries_lcbrjtpncg"."apply_argument", "__qti_queries_lcbrjtpncg"."apply_argument_pair", "__qti_queries_lcbrjtpncg"."area_mapping_base_type", "__qti_queries_lcbrjtpncg"."area_mapping_cardinality", "__qti_queries_lcbrjtpncg"."aria_bounds", "__qti_queries_lcbrjtpncg"."arity_floor", "__qti_queries_lcbrjtpncg"."assembled_catalog", "__qti_zik7jovgsm"."assembled_document", "__qti_queries_lcbrjtpncg"."assembled_id", "__qti_queries_lcbrjtpncg"."assembled_name", "__qti_zik7jovgsm"."attribute", "__qti_zik7jovgsm"."attribute_entity", "__qti_queries_lcbrjtpncg"."bank_member", "__qti_queries_lcbrjtpncg"."base_type_cardinality", "__qti_queries_lcbrjtpncg"."binary_math_operator", "__qti_queries_lcbrjtpncg"."binding_base_type_node", "__qti_queries_lcbrjtpncg"."binding_cardinality_node", "__qti_zik7jovgsm"."binding_name", "__qti_queries_lcbrjtpncg"."bound_range", "__qti_queries_lcbrjtpncg"."bound_variable", "__qti_queries_lcbrjtpncg"."bounded_selection", "__qti_queries_lcbrjtpncg"."branch_resolution", "__qti_zik7jovgsm"."candidate_path", "__qti_views_ilzlefydro"."catalog_id", "__qti_views_ilzlefydro"."cell_table", "__qti_queries_lcbrjtpncg"."cell_token", "__qti_zik7jovgsm"."choice", "__qti_queries_lcbrjtpncg"."choice_interaction", "__qti_queries_lcbrjtpncg"."choice_node", "__qti_queries_lcbrjtpncg"."choice_or_hottext", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_queries_lcbrjtpncg"."choice_space_name", "__qti_queries_lcbrjtpncg"."cn_count", "__qti_zik7jovgsm"."comment", "__qti_queries_lcbrjtpncg"."context_ref", "__qti_queries_lcbrjtpncg"."copied_id", "__qti_queries_lcbrjtpncg"."count_bound", "__qti_queries_lcbrjtpncg"."count_bound_node", "__timeback_zw7r6qzfuf"."current_change", "__timeback_zw7r6qzfuf"."current_version", "__qti_zik7jovgsm"."data_ssml", "__qti_zik7jovgsm"."data_ssml_member", "__qti_zik7jovgsm"."data_ssml_property", "__qti_views_ilzlefydro"."declaration_base_type", "__qti_views_ilzlefydro"."declaration_cardinality", "__qti_views_ilzlefydro"."declaration_name", "__qti_queries_lcbrjtpncg"."declaration_table", "__qti_queries_lcbrjtpncg"."declared_placement", "__qti_queries_lcbrjtpncg"."deliverable_test", "__qti_queries_lcbrjtpncg"."dependency", "__qti_queries_lcbrjtpncg"."dependency_resolved", "__qti_queries_lcbrjtpncg"."described_assembled_lang", "__qti_queries_lcbrjtpncg"."described_lang", "__qti_zik7jovgsm"."doctype", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__qti_zik7jovgsm"."document_id", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__timeback_stored_5mv5s6qngh"."document_version", "__qti_zik7jovgsm"."element_type", "__qti_zik7jovgsm"."encoding_decl", "__qti_zik7jovgsm"."entry", "__qti_queries_lcbrjtpncg"."entry_file_target", "__qti_queries_lcbrjtpncg"."expression", "__qti_queries_lcbrjtpncg"."expression_attribute", "__qti_queries_lcbrjtpncg"."expression_node", "__qti_queries_lcbrjtpncg"."expression_operand", "__qti_queries_lcbrjtpncg"."feedback_ref", "__qti_queries_lcbrjtpncg"."feedback_ref_base_type", "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality", "__qti_queries_lcbrjtpncg"."field_value_text", "__qti_zik7jovgsm"."file", "__qti_zik7jovgsm"."file_outside", "__qti_zik7jovgsm"."file_path", "__qti_queries_lcbrjtpncg"."filtered_section", "__qti_queries_lcbrjtpncg"."first_leaf", "__qti_queries_lcbrjtpncg"."forbidden_resource_type", "__qti_queries_lcbrjtpncg"."forward_branch_rule", "__qti_zik7jovgsm"."fragment_context_name", "__qti_zik7jovgsm"."fragment_context_ref", "__qti_zik7jovgsm"."fragment_feedback_name", "__qti_zik7jovgsm"."fragment_feedback_ref", "__qti_zik7jovgsm"."fragment_printed_name", "__qti_zik7jovgsm"."fragment_printed_ref", "__qti_zik7jovgsm"."fragment_scope", "__qti_zik7jovgsm"."fragment_template_name", "__qti_zik7jovgsm"."fragment_template_ref", "__qti_queries_lcbrjtpncg"."free_mapping_target", "__qti_queries_lcbrjtpncg"."head_document", "__qti_queries_lcbrjtpncg"."head_qualifier_pair", "__qti_views_ilzlefydro"."header_token", "__qti_queries_lcbrjtpncg"."held_type", "__qti_queries_lcbrjtpncg"."hotspot_node", "__qti_zik7jovgsm"."hottext", "__qti_queries_lcbrjtpncg"."hottext_node", "__qti_queries_lcbrjtpncg"."id_binding", "__qti_views_ilzlefydro"."id_value", "__qti_views_ilzlefydro"."idref", "__qti_queries_lcbrjtpncg"."idref_target", "__qti_zik7jovgsm"."inclusion", "__qti_zik7jovgsm"."instance", "__qti_queries_lcbrjtpncg"."instance_document", "__qti_queries_lcbrjtpncg"."integer_aggregate", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_attribute", "__qti_queries_lcbrjtpncg"."interaction_node", "__qti_queries_lcbrjtpncg"."interpolated_lookup", "__qti_queries_lcbrjtpncg"."item_mapping", "__qti_queries_lcbrjtpncg"."item_mode", "__qti_queries_lcbrjtpncg"."item_read", "__qti_queries_lcbrjtpncg"."item_ref_category", "__qti_zik7jovgsm"."item_ref_document", "__qti_zik7jovgsm"."item_ref_href", "__qti_queries_lcbrjtpncg"."item_ref_resource", "__qti_queries_lcbrjtpncg"."item_ref_section", "__qti_queries_lcbrjtpncg"."item_ref_table", "__qti_zik7jovgsm"."item_ref_target", "__qti_zik7jovgsm"."item_ref_trait", "__qti_queries_lcbrjtpncg"."item_ref_trait_item", "__qti_queries_lcbrjtpncg"."item_scoped_reading", "__qti_queries_lcbrjtpncg"."item_template_default", "__qti_queries_lcbrjtpncg"."item_trait", "__qti_queries_lcbrjtpncg"."judged_placed_idref", "__qti_queries_lcbrjtpncg"."known_operand_base", "__qti_queries_lcbrjtpncg"."known_operand_cardinality", "__qti_queries_lcbrjtpncg"."label_use", "__qti_views_ilzlefydro"."lang_value", "__qti_queries_lcbrjtpncg"."late_submission", "__qti_queries_lcbrjtpncg"."least_choice_bound", "__qti_queries_lcbrjtpncg"."least_one_apply", "__qti_queries_lcbrjtpncg"."least_two_apply", "__qti_queries_lcbrjtpncg"."link_reading", "__qti_queries_lcbrjtpncg"."listed_identifier", "__qti_queries_lcbrjtpncg"."listed_lang", "__qti_queries_lcbrjtpncg"."listed_title", "__qti_zik7jovgsm"."literal", "__qti_zik7jovgsm"."literal_typed", "__qti_views_ilzlefydro"."located_template", "__qti_queries_lcbrjtpncg"."lookup_table_cardinality", "__qti_views_ilzlefydro"."lookup_value", "__qti_queries_lcbrjtpncg"."lookup_value_type", "__qti_views_ilzlefydro"."map_key", "__qti_queries_lcbrjtpncg"."map_key_type", "__qti_queries_lcbrjtpncg"."mapped_response_declaration", "__qti_queries_lcbrjtpncg"."mapping_base_type", "__qti_queries_lcbrjtpncg"."mapping_cardinality", "__qti_queries_lcbrjtpncg"."mastery_ceiling", "__qti_queries_lcbrjtpncg"."mastery_floor", "__qti_views_ilzlefydro"."mastery_value", "__qti_queries_lcbrjtpncg"."matched_identifier", "__qti_queries_lcbrjtpncg"."matched_title", "__qti_queries_lcbrjtpncg"."math_operand", "__qti_queries_lcbrjtpncg"."max_attempts", "__qti_queries_lcbrjtpncg"."max_time", "__qti_zik7jovgsm"."media", "__qti_queries_lcbrjtpncg"."min_time", "__qti_queries_lcbrjtpncg"."most_choice_bound", "__qti_queries_lcbrjtpncg"."most_one_argument", "__qti_queries_lcbrjtpncg"."most_two_argument_pair", "__qti_queries_lcbrjtpncg"."named", "__qti_queries_lcbrjtpncg"."named_item_ref", "__qti_zik7jovgsm"."namespace", "__qti_queries_lcbrjtpncg"."naming_item_ref", "__qti_zik7jovgsm"."node", "__qti_queries_lcbrjtpncg"."non_container_strings", "__qti_views_ilzlefydro"."normal_maximum", "__qti_views_ilzlefydro"."normal_minimum", "__qti_queries_lcbrjtpncg"."object_identifier", "__qti_queries_lcbrjtpncg"."one_tail_cardinality", "__qti_zik7jovgsm"."open_attribute", "__qti_zik7jovgsm"."open_attribute_entity", "__qti_zik7jovgsm"."open_element_name", "__qti_zik7jovgsm"."open_element_type", "__qti_queries_lcbrjtpncg"."open_name_node", "__qti_queries_lcbrjtpncg"."open_name_under_foreign", "__qti_queries_lcbrjtpncg"."open_type_node", "__qti_queries_lcbrjtpncg"."open_type_under_foreign", "__qti_queries_lcbrjtpncg"."operand_of", "__qti_queries_lcbrjtpncg"."other_vocabulary_type", "__qti_queries_lcbrjtpncg"."outside_feedback", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_item_ref", "__qti_queries_lcbrjtpncg"."packaged_template_default", "__qti_zik7jovgsm"."pci_module_form", "__qti_zik7jovgsm"."pi", "__qti_zik7jovgsm"."placed_binding", "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node", "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node", "__qti_zik7jovgsm"."placed_choice", "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext", "__qti_queries_lcbrjtpncg"."placed_choice_space_name", "__qti_zik7jovgsm"."placed_expression", "__qti_queries_lcbrjtpncg"."placed_expression_node", "__qti_queries_lcbrjtpncg"."placed_expression_site", "__qti_queries_lcbrjtpncg"."placed_filter", "__qti_zik7jovgsm"."placed_hottext", "__qti_zik7jovgsm"."placed_id", "__qti_queries_lcbrjtpncg"."placed_include_path", "__qti_queries_lcbrjtpncg"."placed_reference", "__qti_queries_lcbrjtpncg"."placed_reference_site", "__qti_queries_lcbrjtpncg"."placed_share_dominator", "__qti_zik7jovgsm"."placed_share_target", "__qti_queries_lcbrjtpncg"."placed_single_binding_most", "__qti_queries_lcbrjtpncg"."placed_single_response_gap", "__qti_queries_lcbrjtpncg"."placed_test_reference", "__qti_queries_lcbrjtpncg"."placed_variable_base", "__qti_queries_lcbrjtpncg"."placed_variable_cardinality", "__qti_queries_lcbrjtpncg"."placed_variable_declaration", "__qti_zik7jovgsm"."placed_variable_ref", "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration", "__qti_views_ilzlefydro"."placed_variable_ref_node", "__qti_queries_lcbrjtpncg"."placed_weighted_variable", "__qti_queries_lcbrjtpncg"."pointer_parse", "__qti_queries_lcbrjtpncg"."prefixed_declaration", "__qti_queries_lcbrjtpncg"."prefixed_map_response", "__qti_queries_lcbrjtpncg"."prefixed_map_response_point", "__qti_queries_lcbrjtpncg"."printed_integer_base_type", "__qti_queries_lcbrjtpncg"."printed_integer_cardinality", "__qti_queries_lcbrjtpncg"."printed_variable_ref", "__qti_queries_lcbrjtpncg"."processing", "__qti_queries_lcbrjtpncg"."quotation_end", "__qti_views_ilzlefydro"."record_node", "__qti_queries_lcbrjtpncg"."record_set_value", "__qti_queries_lcbrjtpncg"."referable_name", "__qti_zik7jovgsm"."reference", "__qti_queries_lcbrjtpncg"."reference_lexical", "__qti_zik7jovgsm"."reference_path", "__timeback_stored_5mv5s6qngh"."reference_target", "__qti_zik7jovgsm"."referring_document", "__qti_queries_lcbrjtpncg"."required_parts", "__qti_queries_lcbrjtpncg"."required_ssml_property", "__qti_queries_lcbrjtpncg"."requirement_met", "__qti_queries_lcbrjtpncg"."resolved_branch_rule", "__qti_zik7jovgsm"."resource_document", "__qti_queries_lcbrjtpncg"."resource_file_document", "__qti_queries_lcbrjtpncg"."resource_file_outside", "__qti_queries_lcbrjtpncg"."resource_file_path", "__qti_zik7jovgsm"."resource_href", "__qti_zik7jovgsm"."resource_href_outside", "__qti_zik7jovgsm"."resource_href_path", "__qti_queries_lcbrjtpncg"."rooted_declaration", "__qti_queries_lcbrjtpncg"."scope_duration_read", "__qti_zik7jovgsm"."sd_decl", "__qti_queries_lcbrjtpncg"."section_replacement", "__qti_queries_lcbrjtpncg"."section_selection", "__qti_queries_lcbrjtpncg"."section_shuffle", "__qti_queries_lcbrjtpncg"."selection_without_replacement", "__qti_queries_lcbrjtpncg"."session_control", "__qti_queries_lcbrjtpncg"."set_cardinality", "__qti_queries_lcbrjtpncg"."set_field_name", "__qti_queries_lcbrjtpncg"."share_dominator", "__qti_zik7jovgsm"."share_fragment", "__qti_queries_lcbrjtpncg"."share_fragment_value", "__qti_queries_lcbrjtpncg"."share_source", "__qti_zik7jovgsm"."share_target", "__qti_queries_lcbrjtpncg"."single_binding_most", "__qti_queries_lcbrjtpncg"."single_response_gap", "__qti_queries_lcbrjtpncg"."site", "__qti_queries_lcbrjtpncg"."site_path", "__qti_zik7jovgsm"."site_target", "__qti_queries_lcbrjtpncg"."slider_bounds", "__qti_queries_lcbrjtpncg"."sole_reading", "__qti_zik7jovgsm"."srcset", "__qti_zik7jovgsm"."srcset_candidate", "__qti_queries_lcbrjtpncg"."srcset_form", "__qti_views_ilzlefydro"."ssml_value", "__qti_queries_lcbrjtpncg"."stimulus_ref", "__qti_queries_lcbrjtpncg"."structure_node", "__qti_queries_lcbrjtpncg"."table_header", "__qti_queries_lcbrjtpncg"."template_processing", "__qti_queries_lcbrjtpncg"."template_ref", "__qti_queries_lcbrjtpncg"."template_ref_base_type", "__qti_queries_lcbrjtpncg"."template_ref_cardinality", "__qti_queries_lcbrjtpncg"."test_identifier_bytes", "__qti_queries_lcbrjtpncg"."test_member", "__qti_queries_lcbrjtpncg"."test_part", "__qti_queries_lcbrjtpncg"."test_root", "__qti_views_ilzlefydro"."text_idref", "__qti_zik7jovgsm"."text_reference", "__qti_zik7jovgsm"."text_reference_path", "__qti_queries_lcbrjtpncg"."text_reference_string_value", "__qti_queries_lcbrjtpncg"."tolerance_token", "__qti_queries_lcbrjtpncg"."trimmed_mark", "__qti_views_ilzlefydro"."typed_declaration_name", "__qti_queries_lcbrjtpncg"."typed_href", "__qti_queries_lcbrjtpncg"."typed_path", "__qti_queries_lcbrjtpncg"."typed_value_text", "__qti_queries_lcbrjtpncg"."unassembled_reference", "__qti_queries_lcbrjtpncg"."unclaimed_name", "__qti_queries_lcbrjtpncg"."unknown_operand_base", "__qti_queries_lcbrjtpncg"."unknown_tail_base", "__qti_queries_lcbrjtpncg"."unplaced_include", "__qti_queries_lcbrjtpncg"."unread_type_href", "__qti_queries_lcbrjtpncg"."untargeted_item_ref", "__qti_queries_lcbrjtpncg"."untyped_unweighted", "__qti_queries_lcbrjtpncg"."untyped_weighted", "__qti_queries_lcbrjtpncg"."unweighted_read", "__qti_queries_lcbrjtpncg"."usage_value_base_type", "__qti_queries_lcbrjtpncg"."variable_mapping", "__qti_zik7jovgsm"."variable_ref", "__qti_views_ilzlefydro"."variable_ref_node", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_repair", "__qti_queries_lcbrjtpncg"."weight_value", "__qti_queries_lcbrjtpncg"."weighted_base_type", "__qti_queries_lcbrjtpncg"."weighted_read", "__qti_queries_lcbrjtpncg"."weighted_variable", "__qti_zik7jovgsm"."xml_decl", "__qti_zik7jovgsm"."__stored_q4q6hujvd2", "__qti_zik7jovgsm"."__stored_mcxp4bj5re", "__qti_zik7jovgsm"."__stored_2typq2frud", "__qti_zik7jovgsm"."__stored_7hw2wgye42", "__qti_zik7jovgsm"."__stored_gnautfi5sc", "__qti_zik7jovgsm"."__stored_ubujecuei6", "__qti_zik7jovgsm"."__stored_6wb6jazgwi", "__qti_zik7jovgsm"."__stored_76dqjv6nq7", "__qti_zik7jovgsm"."__stored_2nbujuod32", "__qti_zik7jovgsm"."__stored_c2heunxjyu", "__qti_zik7jovgsm"."__stored_yvebmh4lwb", "__qti_zik7jovgsm"."__stored_2avzcjjzz2", "__qti_zik7jovgsm"."__stored_c5syodv3de", "__qti_zik7jovgsm"."__stored_7xyks4stac", "__qti_zik7jovgsm"."__stored_2ouk7ietgg", "__qti_zik7jovgsm"."__stored_4v5fckbcao", "__qti_zik7jovgsm"."__stored_e5yolpmgrq", "__qti_zik7jovgsm"."__stored_emopijf3vr", "__qti_zik7jovgsm"."__stored_3362dkwpxg", "__qti_zik7jovgsm"."__stored_hemwdhminu", "__qti_zik7jovgsm"."__stored_t2rehdkyxu", "__qti_zik7jovgsm"."__stored_332gy6eruc", "__qti_zik7jovgsm"."__stored_4szzgzy3yy", "__qti_zik7jovgsm"."__stored_yls5thuipj", "__qti_zik7jovgsm"."__stored_66vj7ynqo6", "__qti_zik7jovgsm"."__stored_ox26fwejby", "__qti_zik7jovgsm"."__stored_tzdmrqr7ae", "__qti_zik7jovgsm"."__stored_eci4v5mmyw", "__qti_zik7jovgsm"."__stored_ufyghlnwnc", "__qti_zik7jovgsm"."__stored_orl7iv5jvc", "__qti_zik7jovgsm"."__stored_kmdwkxflbb", "__qti_zik7jovgsm"."__stored_etqbv7tftq", "__qti_zik7jovgsm"."__stored_isagulqkjw", "__qti_zik7jovgsm"."__stored_73fgrdfmgo", "__qti_zik7jovgsm"."__stored_vyyww5qwe7", "__qti_zik7jovgsm"."__stored_kqcci63by6", "__qti_zik7jovgsm"."__stored_gw4676jhp6", "__qti_zik7jovgsm"."__stored_sutdxtfquy", "__qti_zik7jovgsm"."__stored_2yvhfdtiaf", "__qti_zik7jovgsm"."__stored_3tzt3godal", "__qti_zik7jovgsm"."__stored_qgpx4l3gzm", "__qti_zik7jovgsm"."__stored_5xsdxr4zvp", "__qti_zik7jovgsm"."__stored_ddv4jczmi7", "__qti_zik7jovgsm"."__stored_ptjccy6235", "__qti_zik7jovgsm"."__stored_pxmor4lckm", "__qti_zik7jovgsm"."__stored_isastr42fe", "__qti_zik7jovgsm"."__stored_twyt2eedca", "__qti_zik7jovgsm"."__stored_lxxde5gnfm", "__qti_zik7jovgsm"."__stored_lnfhfda7lr", "__qti_zik7jovgsm"."__stored_j2mdslcftj", "__qti_zik7jovgsm"."__stored_nifgky3bsi", "__qti_zik7jovgsm"."__stored_2eg5dkz7vh", "__qti_zik7jovgsm"."__stored_jptrzen7ku", "__qti_zik7jovgsm"."__stored_eynsmwypeh", "__qti_zik7jovgsm"."__stored_hvlygqp3ct", "__qti_zik7jovgsm"."__stored_y2dkltfj2o", "__qti_zik7jovgsm"."__stored_dqpjtyaitp", "__qti_zik7jovgsm"."__stored_csksrhzd6y", "__qti_zik7jovgsm"."__stored_i6b2ux33ux", "__qti_zik7jovgsm"."__stored_msshcwayak", "__qti_zik7jovgsm"."__stored_3kdqrq63lv", "__qti_zik7jovgsm"."__stored_nbmkm645oz", "__qti_zik7jovgsm"."__stored_dzp2l4aufg", "__qti_zik7jovgsm"."__stored_lnp2jmvkrm", "__qti_zik7jovgsm"."__stored_x622fkmqy2", "__qti_zik7jovgsm"."__stored_g4fbpfv6xv", "__qti_zik7jovgsm"."__stored_fdgl734yrb", "__qti_zik7jovgsm"."__stored_fnq4btm2pb", "__qti_zik7jovgsm"."__stored_4yamnbmzyc", "__qti_zik7jovgsm"."__stored_u3rhngkj6o", "__qti_zik7jovgsm"."__stored_cjxgesq7kl", "__qti_zik7jovgsm"."__stored_2tq4ofq6ss", "__qti_zik7jovgsm"."__stored_y7udkgry65", "__qti_zik7jovgsm"."__stored_2ssbplnf7y", "__qti_zik7jovgsm"."__stored_pm2mcvnnfr", "__qti_zik7jovgsm"."__stored_qv2ke7em6v", "__qti_zik7jovgsm"."__stored_h4fu4b6rot", "__qti_zik7jovgsm"."__stored_jmmpqffke2", "__qti_zik7jovgsm"."__stored_ftobuojpc3", "__qti_zik7jovgsm"."__stored_bp57rtnmr6", "__qti_zik7jovgsm"."__stored_27vk6dhwt4", "__qti_zik7jovgsm"."__stored_35giqn62ev", "__qti_zik7jovgsm"."__stored_eqpinrs72y", "__qti_zik7jovgsm"."__stored_vy5ojmskre", "__qti_zik7jovgsm"."__stored_5uatirmhsf", "__qti_zik7jovgsm"."__stored_5sgl3dxkcj", "__qti_zik7jovgsm"."__stored_p4ep52gjlt", "__qti_zik7jovgsm"."__stored_ykairpc32p", "__qti_zik7jovgsm"."__stored_nrufwdm4me", "__qti_zik7jovgsm"."__stored_yuqmvaer4k", "__qti_zik7jovgsm"."__stored_2jua37qxhu", "__qti_zik7jovgsm"."__stored_47te7pgump", "__qti_zik7jovgsm"."__stored_cwjnfzmlkt", "__qti_zik7jovgsm"."__stored_pzcuusc7d2", "__qti_zik7jovgsm"."__stored_wmai3wupts", "__qti_zik7jovgsm"."__stored_6h2wzme5s3", "__qti_zik7jovgsm"."__stored_lszp3xls7d", "__qti_zik7jovgsm"."__stored_bmkt7xv5db", "__qti_zik7jovgsm"."__stored_e7pzbuhl63", "__qti_zik7jovgsm"."__stored_ckw2qfc4zf", "__qti_zik7jovgsm"."__stored_b2r2wzcz5e", "__qti_zik7jovgsm"."__stored_gavh5ilken", "__qti_zik7jovgsm"."__stored_wdgljm4rty", "__qti_zik7jovgsm"."__stored_aaygjcaaub", "__qti_zik7jovgsm"."__stored_6rjojnf5rf", "__qti_zik7jovgsm"."__stored_wvykvb3c4p", "__qti_zik7jovgsm"."__stored_dpmyxkokpd", "__qti_zik7jovgsm"."__stored_honhn6kygw", "__qti_zik7jovgsm"."__stored_yfb4atyn75", "__qti_zik7jovgsm"."__stored_zcp5vx6ucc", "__qti_zik7jovgsm"."__stored_zlgspvuhwq", "__qti_zik7jovgsm"."__stored_drpeg2n64o", "__qti_zik7jovgsm"."__stored_o4lgdnhe7w", "__qti_zik7jovgsm"."__stored_jxmrmsjqio", "__qti_zik7jovgsm"."__stored_uq2sgfuh4j", "__qti_zik7jovgsm"."__stored_twh2jdd6lc", "__qti_zik7jovgsm"."__stored_jkouokks4g", "__qti_zik7jovgsm"."__stored_yvmxaxgue7", "__qti_zik7jovgsm"."__stored_das4ngplj2", "__qti_views_ilzlefydro"."__stored_qcgwt43k7u", "__qti_views_ilzlefydro"."__stored_r6vrqnnklo", "__qti_zik7jovgsm"."__stored_tjpzoj23sh", "__qti_zik7jovgsm"."__stored_jtmtcsgi5j", "__qti_views_ilzlefydro"."__stored_i2yfvtlw2b", "__qti_zik7jovgsm"."__stored_crvjsmm4ry", "__qti_zik7jovgsm"."__stored_ppg6raiod5", "__qti_zik7jovgsm"."__stored_kv64eb7sxc", "__qti_zik7jovgsm"."__stored_23ci5c7sfs", "__qti_zik7jovgsm"."__stored_q6mqt2fud7", "__qti_zik7jovgsm"."__stored_5bhokwfegq", "__qti_zik7jovgsm"."__stored_jo6jskgtuz", "__qti_views_ilzlefydro"."__stored_e3bo2irulh", "__qti_views_ilzlefydro"."__stored_qvdjy47xh5", "__qti_views_ilzlefydro"."__stored_pmtwwa4iy4", "__qti_views_ilzlefydro"."__stored_vhefc7tw5z", "__qti_zik7jovgsm"."__stored_bwa4jd27ae", "__qti_views_ilzlefydro"."__stored_uipmbozmfw", "__qti_views_ilzlefydro"."__stored_lvndtm4n72", "__qti_zik7jovgsm"."__stored_ubdafqer7r", "__qti_zik7jovgsm"."__stored_3uuao23mez", "__qti_views_ilzlefydro"."__stored_v6g6wycrzs", "__qti_views_ilzlefydro"."__stored_7ztqaonfma", "__qti_views_ilzlefydro"."__stored_sgxcrdjojo", "__qti_zik7jovgsm"."__stored_46pyqsbhxe", "__qti_views_ilzlefydro"."__stored_36fvnlvctg", "__qti_views_ilzlefydro"."__stored_63fvf4gnjf" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."assembled_document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."attribute" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."attribute_entity" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."binding_name" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."candidate_path" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."choice" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."choice_rename" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."comment" TO :"timeback__writer";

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

GRANT SELECT, INSERT ON TABLE "qti"."text_reference" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."text_reference_path" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."variable_ref" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_document" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."version_repair" TO :"timeback__writer";

GRANT SELECT, INSERT ON TABLE "qti"."xml_decl" TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__borrow"(bigint[], boolean[]) TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "qti"."__claims"() TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__constant_fspma7kjor"(), "qti"."__constant_trpwvgffy6"(), "qti"."__constant_zfalcdwksx"(), "qti"."__constant_22pfg4msot"(), "qti"."__constant_hrwg562psi"(), "qti"."__constant_jteizqkkgq"(), "qti"."__constant_53og4wdoeh"(), "qti"."__constant_6gx6gcwuul"(), "qti"."__constant_j2h2t5elhc"(), "qti"."__constant_6zxej4abb2"(), "qti"."__constant_may5uqr3ss"(), "qti"."__constant_ypukpkuwst"(), "qti"."__constant_3mfj3bq2z2"(), "qti"."__constant_czzmxo3l4u"(), "qti"."__constant_cwrnerdt7h"(), "qti"."__constant_a25vjoggqy"(), "qti"."__constant_fh5yhcsn75"(), "qti"."__constant_cq3wms627n"(), "qti"."__constant_p4v6vym4j6"(), "qti"."__constant_ibiapjhixk"(), "qti"."__constant_7tmsl2ayle"(), "qti"."__constant_6zgacro2aw"(), "qti"."__constant_bxnkl4gomg"(), "qti"."__constant_kvfkadsvv5"(), "qti"."__constant_v77lj2qb66"(), "qti"."__constant_wdx6epqqlp"(), "qti"."__constant_2g4sgpwv2i"(), "qti"."__constant_jv4fusw5aj"(), "qti"."__constant_32tqzwwja4"(), "qti"."__constant_ydtlbwfdiw"(), "qti"."__constant_win267x6om"(), "qti"."__constant_bdwwwf3twj"(), "qti"."__constant_hmibfx5gyk"(), "qti"."__constant_w2bmfwxe2w"(), "qti"."__constant_fdpedxdpft"(), "qti"."__constant_hzkon4sbpv"(), "qti"."__constant_pdol3ziwg6"(), "qti"."__constant_oeqzszykdv"(), "qti"."__constant_o22zavrrtl"(), "qti"."__constant_6elmo3tsbj"(), "qti"."__constant_ryr7pz77db"(), "qti"."__constant_oqkq7bbbtf"(), "qti"."__constant_nsmyq4mnhf"(), "qti"."__constant_d6bhyrgd4z"(), "qti"."__constant_dpyop6smj6"(), "qti"."__constant_bb7xlbpg2k"(), "qti"."__constant_zuilw325vs"(), "qti"."__constant_e57j2hz554"(), "qti"."__constant_n4qx2ax5xv"(), "qti"."__constant_2dcoyzngxn"(), "qti"."__constant_kojijao67k"(), "qti"."__constant_3ywjb7g7br"(), "qti"."__constant_2slwt4j7lv"(), "qti"."__constant_kzeitfadmd"(), "qti"."__constant_jcrhrb7n2a"(), "qti"."__constant_forevxbml5"(), "qti"."__constant_gpsojklyfc"(), "qti"."__constant_he7vjbyzvg"(), "qti"."__constant_yh5a6cysr2"(), "qti"."__constant_wfzm5kdfvy"(), "qti"."__constant_h2qpvtptao"(), "qti"."__constant_eusyyindic"(), "qti"."__constant_w2xzlqaryb"(), "qti"."__constant_hpbvdvltrj"(), "qti"."__constant_igvh4shmb5"(), "qti"."__constant_qycodgdfi4"(), "qti"."__constant_543htrqayl"(), "qti"."__constant_xmd73wud5e"(), "qti"."__constant_vtbrc6k2yj"(), "qti"."__constant_gdmtc75ijr"(), "qti"."__constant_lpypj2d64u"(), "qti"."__constant_sidjrj66ls"(), "qti"."__constant_scgcvvxpn7"(), "qti"."__constant_i7mosij6g3"(), "qti"."__constant_cvrzwozguy"(), "qti"."__constant_fngs4h3ixs"(), "qti"."__constant_ciuqwbhuta"(), "qti"."__constant_hn2z7puo6j"(), "qti"."__constant_kvl4h4yl47"(), "qti"."__constant_n6uqvbpfj2"(), "qti"."__constant_5ial6gg2p2"(), "qti"."__constant_rpenmcnfti"(), "qti"."__constant_ezj4n57ejh"(), "qti"."__constant_lne3msqp5v"(), "qti"."__constant_arhuab2szk"(), "qti"."__constant_3ygzvhs7a2"(), "qti"."__constant_fkgu4jftko"(), "qti"."__constant_cz5a2jxuz5"(), "qti"."__constant_3pcx2iujwn"(), "qti"."__constant_454uuzhqfx"(), "qti"."__constant_qrebm4wz23"(), "qti"."__constant_2qqn5wzl7u"(), "qti"."__constant_tq43p2kwpb"(), "qti"."__constant_xjrqqp6lco"(), "qti"."__constant_eufobqzn7j"(), "qti"."__constant_ctookwgtko"(), "qti"."__constant_4rkhabvc5a"(), "qti"."__constant_qrpsoa4uqr"(), "qti"."__constant_aw6uhahg2a"(), "qti"."__constant_yjclr7thoo"(), "qti"."__constant_shomjwl4tt"(), "qti"."__constant_kxfbda5drm"(), "qti"."__constant_jgqhkpdznu"(), "qti"."__constant_2xctpszff4"(), "qti"."__constant_x537wyij5j"(), "qti"."__constant_sni3r7g263"(), "qti"."__constant_snx337u476"(), "qti"."__constant_humvtcfwal"(), "qti"."__constant_e2dgtibldq"(), "qti"."__constant_doz75uci5k"(), "qti"."__constant_4apwshazyj"(), "qti"."__constant_3ib5hbkhrb"(), "qti"."__constant_kx2aospul3"(), "qti"."__constant_zkoyt4vrk5"(), "qti"."__constant_iio2s2oxtf"(), "qti"."__constant_ctlfhil6w5"(), "qti"."__constant_dzjfphbnei"(), "qti"."__constant_472hkwciij"(), "qti"."__constant_omoipacrlm"(), "qti"."__constant_kh77kbintf"(), "qti"."__constant_bnbimqlrn7"(), "qti"."__constant_p4pehs3lnm"(), "qti"."__constant_wrlwssqvsp"(), "qti"."__constant_54b5b3nnri"(), "qti"."__constant_msqqdwhuf4"(), "qti"."__constant_lgnq34eeeg"(), "qti"."__constant_rxjvzlwkdt"(), "qti"."__constant_5vczbwx7y7"(), "qti"."__constant_ou2t6op6bu"(), "qti"."__constant_l2aceonlkt"(), "qti"."__constant_wonzfgfwnl"(), "qti"."__constant_dmmfgwkprx"(), "qti"."__constant_e66hiikbrr"(), "qti"."__constant_evyd7rljhw"(), "qti"."__constant_o5olztrwj3"(), "qti"."__constant_pie4y7negz"(), "qti"."__constant_ctyalchk7x"(), "qti"."__constant_xtqmwhirsp"(), "qti"."__constant_avqhrp3tsd"(), "qti"."__constant_pt22ypaxpb"(), "qti"."__constant_xqzb2ldndo"(), "qti"."__constant_xsnkv3y3un"(), "qti"."__constant_q5ajkrbrf7"(), "qti"."__constant_54utv6s4qy"(), "qti"."__constant_f7lymtowh6"(), "qti"."__constant_2q2jviefor"(), "qti"."__constant_egcx32lva7"(), "qti"."__constant_ehgjkayxf2"(), "qti"."__constant_4ggxr2vr3y"(), "qti"."__constant_hqc3ipkjwz"(), "qti"."__constant_gkrzvuqpdw"(), "qti"."__constant_wlajmt22p5"(), "qti"."__constant_gozslv44zu"(), "qti"."__constant_xem42aq3by"(), "qti"."__constant_racgfj3nz5"(), "qti"."__constant_pabas4pfzw"(), "qti"."__constant_5a7w3apbnu"(), "qti"."__constant_t77cuvsbh2"(), "qti"."__constant_3plkl32m2z"(), "qti"."__constant_iuohhkid6z"(), "qti"."__constant_xb3a33rh5k"(), "qti"."__constant_iubustaomo"(), "qti"."__constant_rqvbxnl6v4"(), "qti"."__constant_qrulmkywgg"(), "qti"."__constant_2r4zqfiheb"(), "qti"."__constant_2uzzffsgon"(), "qti"."__constant_u7dqlba3x5"(), "qti"."__constant_g5qxmyz64e"(), "qti"."__constant_mxw7giz7vv"(), "qti"."__constant_gtvuz4tloe"(), "qti"."__constant_tonuxussja"(), "qti"."__constant_msdavlzjqv"(), "qti"."__constant_vlhdgqpvwy"(), "qti"."__constant_f3a7gfugrb"(), "qti"."__constant_2ex4hz4oaz"(), "qti"."__constant_7tung7crtg"(), "qti"."__constant_3gz3drgcp3"(), "qti"."__constant_u74ar6arnc"(), "qti"."__constant_ftubahix5w"(), "qti"."__constant_tviujcq2wb"(), "qti"."__constant_fhvqv42slo"(), "qti"."__constant_e7rabbxzuy"(), "qti"."__constant_5g4tvuqimr"(), "qti"."__constant_ekoivjlftu"(), "qti"."__constant_2l4hmuaixg"(), "qti"."__constant_mcuqhmsaiu"(), "qti"."__constant_6zbcs7botq"(), "qti"."__constant_zld7kjwz77"(), "qti"."__constant_iiwn2qgufo"(), "qti"."__constant_c73rq5f7zy"(), "qti"."__constant_tjbel3wcju"(), "qti"."__constant_gnxxbneumx"(), "qti"."__constant_5kzn662i2t"(), "qti"."__constant_3uqy4xcccq"(), "qti"."__constant_uy64nowtfb"(), "qti"."__constant_gj4ty3mmm6"(), "qti"."__constant_pccbcs3nbu"(), "qti"."__constant_qpndjmgaqe"(), "qti"."__constant_iks6evhxz5"(), "qti"."__constant_oyqkv5o3xh"(), "qti"."__constant_vynzho76eo"(), "qti"."__constant_qxkua52vcw"(), "qti"."__constant_dtpe37jvdn"(), "qti"."__constant_dqbnkda3gg"(), "qti"."__constant_ngdvq5lgha"(), "qti"."__constant_ki7x6htob4"(), "qti"."__constant_c42qtoa3qs"(), "qti"."__constant_zrcb6lfipl"(), "qti"."__constant_6r6tgcrdcr"(), "qti"."__constant_knqq7teaua"(), "qti"."__constant_dykzwsteev"(), "qti"."__constant_on7irbswfh"(), "qti"."__constant_rfuxnht7jl"(), "qti"."__constant_wvuca46fcu"(), "qti"."__constant_ra3llosfw3"(), "qti"."__constant_5rxec3s5g5"(), "qti"."__constant_s2m5syyw5x"(), "qti"."__constant_seswjzdd5k"(), "qti"."__constant_y4nlxyjfqn"(), "qti"."__constant_bbfarfhx7c"(), "qti"."__constant_sym4zzy6vg"(), "qti"."__constant_gydd4di5kl"(), "qti"."__constant_7ilvs6qhbv"(), "qti"."__constant_tuwm6sw62r"(), "qti"."__constant_7n2gpfboh6"(), "qti"."__constant_4b3axqnm46"(), "qti"."__constant_ejkw66w2je"(), "qti"."__constant_rw6fq5ewkk"(), "qti"."__constant_2aupjjkjcr"(), "qti"."__constant_ffxdkzkmyq"(), "qti"."__constant_42kxi6hxdk"(), "qti"."__constant_5q5w6rws7d"(), "qti"."__constant_syf46bbkfx"(), "qti"."__constant_w6ooxfv4ym"(), "qti"."__constant_znz6qqew3n"(), "qti"."__constant_nugza34qyx"(), "qti"."__constant_gn6nsh5ucn"(), "qti"."__constant_sndwgisbts"(), "qti"."__constant_twtgg5ajmq"(), "qti"."__constant_w4a7lakdwi"(), "qti"."__constant_gzxma3xr5x"(), "qti"."__constant_isjwka4zqg"(), "qti"."__constant_kpa2zm6rkt"(), "qti"."__constant_rn7idvpaxe"(), "qti"."__constant_2kq4algrsr"(), "qti"."__constant_57doxixoan"(), "qti"."__constant_u6voorixap"(), "qti"."__constant_77ioalgfn3"(), "qti"."__constant_x546qcecyg"(), "qti"."__constant_26ueli7lyi"(), "qti"."__constant_zyvz7ew5kw"(), "qti"."__constant_abnivfsahd"(), "qti"."__constant_k6jwhkzeju"(), "qti"."__constant_dwucu4g63s"(), "qti"."__constant_tfev73amta"(), "qti"."__constant_s4z2cy6rcx"(), "qti"."__constant_hl4rygxb6u"(), "qti"."__constant_xe2qskbnop"(), "qti"."__constant_ecaceietsh"(), "qti"."__constant_wuqtd2dywh"(), "qti"."__constant_7t65yx3744"(), "qti"."__constant_okfqkrtnqs"(), "qti"."__constant_eiypfetok6"(), "qti"."__constant_hczbxpm5lv"(), "qti"."__constant_omna7jx3ps"(), "qti"."__constant_6dinz7u2yi"(), "qti"."__constant_etowh4dsyy"(), "qti"."__constant_kk3tbfzgkz"(), "qti"."__constant_zd4aqcjuv7"(), "qti"."__constant_7mcucowbgf"(), "qti"."__constant_74sws3a536"(), "qti"."__constant_6a2ja4jz67"(), "qti"."__constant_cmomvytsjq"(), "qti"."__constant_xiozcacx4r"(), "qti"."__constant_vk7jwtic6b"(), "qti"."__constant_6hurgiidw6"(), "qti"."__constant_kbcclzgdsq"(), "qti"."__constant_hu224vehvh"(), "qti"."__constant_xqtuffyay5"(), "qti"."__constant_77jznfm2fl"(), "qti"."__constant_xhehg2p5dj"(), "qti"."__constant_eh2p6pjltu"(), "qti"."__constant_gcotxzi7bs"(), "qti"."__constant_obvdrq3725"(), "qti"."__constant_akedz6pilr"(), "qti"."__constant_taww2a5tgr"(), "qti"."__constant_4ubknsrpjo"(), "qti"."__constant_xoiwbe5osj"(), "qti"."__constant_vcywkp22lq"(), "qti"."__constant_gqyrbuxeym"(), "qti"."__constant_qpctxv7wrc"(), "qti"."__constant_t7fktrlslv"(), "qti"."__constant_fvli4ntpir"(), "qti"."__constant_v6gm457u65"(), "qti"."__constant_pbgvfs6fha"(), "qti"."__constant_cgodtlziub"(), "qti"."__constant_23o2s4hxme"(), "qti"."__constant_hygd7nfdcf"(), "qti"."__constant_amq2iq73vz"(), "qti"."__constant_4hs7fzokws"(), "qti"."__constant_6ggab26nty"(), "qti"."__constant_tzvpybzw74"(), "qti"."__constant_3bb2djhtht"(), "qti"."__constant_zbbj3jwbin"(), "qti"."__cut_before_2g6hhdtaqy"("pg_catalog"."text", "pg_catalog"."text"), "qti"."__is_xsd_pattern_buhl4bscpl"("pg_catalog"."text"), "qti"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "qti"."__adaptive_ref_role_names_pu7hhcukfx"(), "qti"."__adaptive_refusal_cause_names_6wlifskqum"(), "qti"."__align_direction_names_vluq7iazdg"(), "qti"."__align_state_names_ffk37slxn3"(), "qti"."__attribute_name_names_q6tmzcty4e"(), "qti"."__base_type_names_ok3nu5nck4"(), "qti"."__cardinality_names_kqiairsoqa"(), "qti"."__cn_base_names_2wtzhyubck"(), "qti"."__cn_type_names_wmjelllvhg"(), "qti"."__data_ssml_text_names_7ldi4zteex"(), "qti"."__declaration_kind_names_o62wpad2p7"(), "qti"."__document_kind_names_vtkd2sozwy"(), "qti"."__document_type_names_ot37qp5org"(), "qti"."__entry_kind_names_km5xejbmwu"(), "qti"."__governor_names_5iyqoypcnh"(), "qti"."__href_scope_names_lkmetp3zpn"(), "qti"."__item_trait_kind_names_zpw6gctno4"(), "qti"."__language_names_pvmtywwssv"(), "qti"."__navigation_mode_names_uhf5rddglr"(), "qti"."__node_kind_names_2kjjl7j2hz"(), "qti"."__pci_module_source_names_xys3omq72w"(), "qti"."__position_names_sglcn7ygpg"(), "qti"."__reference_resolution_names_zfbhfhou4v"(), "qti"."__resource_type_names_2tbbvn3ion"(), "qti"."__site_placement_names_tpgper3fv7"(), "qti"."__standing_names_dagtrpd4d3"(), "qti"."__submission_mode_names_ihmg3iyv22"(), "qti"."__type_name_names_ksmacbo3df"(), "qti"."__unplaced_cause_names_p5tit5zgq3"(), "qti"."__value_base_names_pjzlcpdwvv"(), "qti"."__value_cardinality_names_wzwznoycgf"(), "qti"."__version_content_names_fa7d4ant3t"(), "qti"."__xml_standalone_names_psf7bszcug"(), "qti"."__adaptive_ref_role_live_s553yz2spr"(), "qti"."__adaptive_refusal_cause_live_fd2zhl6wc7"(), "qti"."__admission_map_live_ipqmjy6m6l"(), "qti"."__align_class_live_rifv4fyovm"(), "qti"."__align_direction_live_2lezvj35h2"(), "qti"."__align_state_live_lhmmdyh7ap"(), "qti"."__align_turn_live_n5oysncyez"(), "qti"."__attribute_model_live_4rpyw2wqfh"(), "qti"."__attribute_name_live_mghzolknn3"(), "qti"."__attribute_slot_live_3plwjx3sjc"(), "qti"."__base_type_live_y3pmvhj7zb"(), "qti"."__bound_facet_live_kux6fr53gv"(), "qti"."__bound_zero_live_5rlfzns3wq"(), "qti"."__built_in_live_f6bja7a4kg"(), "qti"."__cardinality_live_qwvqhyiu3t"(), "qti"."__cn_base_live_46ek53retw"(), "qti"."__cn_part_live_d7vk6cnszc"(), "qti"."__cn_part_form_live_hivm5ovjjn"(), "qti"."__cn_type_live_mftnyibli4"(), "qti"."__content_model_live_36z72epzkf"(), "qti"."__data_ssml_text_live_a5ctruugzu"(), "qti"."__declaration_kind_live_uyajfwbwph"(), "qti"."__document_kind_live_ybeo3xcta6"(), "qti"."__document_type_live_5oxlw6me3c"(), "qti"."__domain_primitive_live_7z4e7dri7p"(), "qti"."__entry_kind_live_iwotf6s2yf"(), "qti"."__flag_live_skpa5hsl6r"(), "qti"."__follow_set_live_ym66qqil5n"(), "qti"."__governor_live_vpwe4gnrfj"(), "qti"."__href_scope_live_fbto2ge3ul"(), "qti"."__identity_live_z64zgxl2uo"(), "qti"."__include_set_live_mtgrllg3lw"(), "qti"."__item_trait_kind_live_len77senwg"(), "qti"."__language_live_y2rauuuzos"(), "qti"."__navigation_mode_live_6xkdepk5cz"(), "qti"."__node_kind_live_3gdbb75jvi"(), "qti"."__pci_module_source_live_lt7rrjxu26"(), "qti"."__position_live_pi53civw33"(), "qti"."__reference_form_live_sckdmazr47"(), "qti"."__reference_resolution_live_6hzgo5pknw"(), "qti"."__reference_spelling_live_ke2xl66eo4"(), "qti"."__resource_type_live_m5qnrkbzgq"(), "qti"."__shared_model_live_37zbpyitfj"(), "qti"."__site_placement_live_ooljlmm2ek"(), "qti"."__standing_live_6k5alp45wn"(), "qti"."__submission_mode_live_zjnwusihdh"(), "qti"."__symbol_set_live_3wo3lzfzqb"(), "qti"."__type_name_live_dizeay3gzc"(), "qti"."__unplaced_cause_live_7eeinprrjn"(), "qti"."__use_live_qqc6fbn3jc"(), "qti"."__value_base_live_pesuextzp2"(), "qti"."__value_cardinality_live_img3c6yzn6"(), "qti"."__value_domain_live_zfp775v3a6"(), "qti"."__version_content_live_6udry6z5l6"(), "qti"."__white_space_live_ywok3yue3q"(), "qti"."__xml_declaration_form_live_mpwuegcry6"(), "qti"."__xml_standalone_live_ql62ubmw6y"(), "qti"."__row_z4f6vcn453"("qti"."__text_sun55obwbp", "qti"."href_scope", "qti"."__text_d4hinzyrcc", "qti"."__domain_azhscbpabj"), "qti"."__row_flsmnkohve"("qti"."document_type", "qti"."__text_fcefjjlxtl"), "qti"."__row_l2hgvv4ze3"("qti"."node_kind", "qti"."node_kind", "qti"."governor", "qti"."__domain_azhscbpabj", "qti"."__text_tfkvgtjblt", "qti"."__text_tfkvgtjblt", "qti"."__text_c6iptmtj2x"), "qti"."__row_h2tleavmzp"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_pzzppa7qvk"("qti"."node_kind", "qti"."__domain_azhscbpabj"), "qti"."__row_mf5tbjlvzq"("qti"."__text_c6iptmtj2x"), "qti"."__row_bwtlabtuhh"("qti"."__text_c6iptmtj2x"), "qti"."__row_a35tnn67mt"("qti"."__text_tfkvgtjblt"), "qti"."__row_2grzda5szi"("qti"."value_base"), "qti"."__row_glv7ufleom"("qti"."node_kind", "qti"."node_kind", "qti"."site_placement"), "qti"."__row_n52q6x5ecm"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_2soujj5r5l"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_dlooifa33s"("qti"."node_kind", "qti"."__text_xj3zno7u3h", "qti"."attribute_name"), "qti"."__row_aisarc3xwf"("qti"."node_kind", "qti"."governor", "qti"."__text_c6iptmtj2x", "qti"."__text_gke7uypkov", "qti"."__text_gke7uypkov"), "qti"."__row_pfbgs3zzly"("qti"."node_kind", "qti"."type_name"), "qti"."__row_rqvzpeqin3"("qti"."governor", "qti"."attribute_name"), "qti"."__row_amwbx6wypp"("qti"."governor", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_amywh733yc"("qti"."node_kind", "qti"."__text_dtweupoh47", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_4dia2mgsom"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."__domain_azhscbpabj", bigint, bigint), "qti"."__row_xtq7uuphl6"("qti"."node_kind", "qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."position"), "qti"."__row_atcormr3u4"("qti"."node_kind", "qti"."node_kind", "qti"."attribute_name", "qti"."__text_r2monji6i2"), "qti"."__row_uxsdfsbpbl"("qti"."node_kind", "qti"."node_kind", "qti"."position", "qti"."position"), "qti"."__row_twd2gqr64q"("qti"."governor", "qti"."node_kind", "qti"."type_name"), "qti"."__row_3sualnoyb3"("qti"."governor", "qti"."__text_xj3zno7u3h"), "qti"."__row_h6vjucvz3t"("qti"."__text_kgtzfmq7x6"), "qti"."__row_k6bszkuixj"("pg_catalog"."text", "qti"."node_kind", "qti"."attribute_name", "qti"."href_scope"), "qti"."__row_whdasjrjsa"("pg_catalog"."text", "qti"."href_scope"), "qti"."__row_upx4cc2lyg"("qti"."node_kind", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_66oqr7ltbb"("qti"."position", "qti"."node_kind"), "qti"."__row_mhoycmokiq"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_gxjip4c4bs"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_xuwum4ocmp"("qti"."__domain_azhscbpabj", "qti"."node_kind", "qti"."node_kind", "qti"."position"), "qti"."__row_j7etpo5pxz"("qti"."resource_type"), "qti"."__row_7b7kgqz54i"("qti"."__text_tfkvgtjblt"), "qti"."__row_p6dqwz5eb6"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_zowi3yosa3"("pg_catalog"."text", "qti"."__text_c6iptmtj2x", "qti"."__text_c6iptmtj2x"), "qti"."__row_rlmxw6tihw"("qti"."__text_c6iptmtj2x"), "qti"."__row_hmzxgkfuyc"("qti"."__text_nhrekaddjj", "qti"."base_type"), "qti"."__row_c47fsjaxws"("qti"."__text_3dlgl63rv6", "qti"."__text_3dlgl63rv6", "qti"."__text_r2monji6i2"), "qti"."__row_ygx6tul4ne"("qti"."value_cardinality"), "qti"."__row_qqd72edapd"("qti"."__text_k5kwygzatl"), "qti"."__row_4hhcn4co4u"("qti"."governor", "qti"."attribute_name"), "qti"."__row_rsehqexxoz"("qti"."governor", "qti"."__text_tfkvgtjblt"), "qti"."__row_5fey446ln6"("qti"."node_kind", "qti"."node_kind", "qti"."language"), "qti"."__row_xmr6kpy3dm"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_w2gdubljff"("qti"."__text_c6iptmtj2x"), "qti"."__row_w4j4fuqcs4"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_gqszs24rxu"("qti"."node_kind", "qti"."node_kind"), "qti"."__row_apg4r2rhdt"("timeback_stored"."document_kind", "qti"."node_kind"), "qti"."__row_fmew34t4np"("qti"."base_type"), "qti"."__row_tluw4bisj7"("qti"."__text_c6iptmtj2x", "qti"."node_kind", "qti"."attribute_name"), "qti"."__row_ikaqy5lxbe"("qti"."__text_fcefjjlxtl"), "qti"."__row_zrwk6e45b7"("qti"."resource_type", "qti"."node_kind"), "qti"."__row_4bpx7xcjar"("qti"."__text_r2monji6i2", "qti"."node_kind", "qti"."value_base", "qti"."value_cardinality", "qti"."reference_resolution"), "qti"."__row_powgspfyml"("qti"."__flag_bits_16_llpdtzgaon", "qti"."node_kind"), "qti"."__row_gthni2d5aq"("qti"."governor", "qti"."attribute_name", "qti"."__attribute_slot_bits_112_aecznthxg5"), "qti"."__row_4zvmua5j6k"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_jnjc4ue3eu"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x"), "qti"."__row_dlrgwcuhe6"("qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."governor"), "qti"."__row_k3ecwukivi"("qti"."governor", "qti"."attribute_name", "qti"."__text_c6iptmtj2x") TO :"timeback__writer";

GRANT EXECUTE ON FUNCTION "qti"."__stamp_timeback_key_ukjpa3ov2v"("timeback_stored"."document_kind"[], "qti"."__text_gn5qhl6zrz"[], bigint) TO :"timeback__writer";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "qti" TO :"__live_lxch3umxkh";

GRANT SELECT ON TABLE "qti"."__live_secret" TO :"__live_lxch3umxkh";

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
REVOKE ALL ON SCHEMA "qti", "qti_views", "qti_queries", "timeback_stored", "timeback", "__qti_queries_lcbrjtpncg", "__qti_zik7jovgsm", "__qti_views_ilzlefydro", "__timeback_stored_5mv5s6qngh", "__timeback_zw7r6qzfuf" FROM PUBLIC;

REVOKE ALL ON TABLE "qti"."assembled_document", "qti"."attribute", "qti"."attribute_entity", "qti"."binding_name", "qti"."candidate_path", "qti"."choice", "timeback_stored"."choice_rename", "qti"."comment", "qti"."data_ssml", "qti"."data_ssml_member", "qti"."data_ssml_property", "qti"."doctype", "qti"."document", "timeback_stored"."document_change", "qti"."document_id", "timeback_stored"."document_key", "timeback_stored"."document_metadata", "timeback_stored"."document_owner", "timeback_stored"."document_version", "qti"."element_type", "qti"."encoding_decl", "qti"."entry", "qti"."file", "qti"."file_outside", "qti"."file_path", "qti"."fragment_context_name", "qti"."fragment_context_ref", "qti"."fragment_feedback_name", "qti"."fragment_feedback_ref", "qti"."fragment_printed_name", "qti"."fragment_printed_ref", "qti"."fragment_scope", "qti"."fragment_template_name", "qti"."fragment_template_ref", "qti"."hottext", "qti"."inclusion", "qti"."instance", "qti"."interaction", "qti"."interaction_attribute", "qti"."item_ref_document", "qti"."item_ref_href", "qti"."item_ref_target", "qti"."item_ref_trait", "qti"."literal", "qti"."literal_typed", "qti"."media", "qti"."namespace", "qti"."node", "qti"."open_attribute", "qti"."open_attribute_entity", "qti"."open_element_name", "qti"."open_element_type", "qti"."package", "qti"."package_item_ref", "qti"."pci_module_form", "qti"."pi", "qti"."placed_binding", "qti"."placed_choice", "qti"."placed_expression", "qti"."placed_hottext", "qti"."placed_id", "qti"."placed_share_target", "qti"."placed_variable_ref", "qti"."reference", "qti"."reference_path", "timeback_stored"."reference_target", "qti"."referring_document", "qti"."resource_document", "qti"."resource_href", "qti"."resource_href_outside", "qti"."resource_href_path", "qti"."sd_decl", "qti"."share_fragment", "qti"."share_target", "qti"."site_target", "qti"."srcset", "qti"."srcset_candidate", "qti"."text_reference", "qti"."text_reference_path", "qti"."variable_ref", "timeback_stored"."version_document", "timeback_stored"."version_repair", "qti"."xml_decl", "__qti_queries_lcbrjtpncg"."action_count", "__qti_queries_lcbrjtpncg"."adaptive_pool_item", "__qti_queries_lcbrjtpncg"."adaptive_ref_target", "__qti_queries_lcbrjtpncg"."adaptive_refusal", "__qti_queries_lcbrjtpncg"."align_scope", "__qti_queries_lcbrjtpncg"."anchored_id", "__qti_queries_lcbrjtpncg"."anchored_name", "__qti_queries_lcbrjtpncg"."apply_argument", "__qti_queries_lcbrjtpncg"."apply_argument_pair", "__qti_queries_lcbrjtpncg"."area_mapping_base_type", "__qti_queries_lcbrjtpncg"."area_mapping_cardinality", "__qti_queries_lcbrjtpncg"."aria_bounds", "__qti_queries_lcbrjtpncg"."arity_floor", "__qti_queries_lcbrjtpncg"."assembled_catalog", "__qti_zik7jovgsm"."assembled_document", "__qti_queries_lcbrjtpncg"."assembled_id", "__qti_queries_lcbrjtpncg"."assembled_name", "__qti_zik7jovgsm"."attribute", "__qti_zik7jovgsm"."attribute_entity", "__qti_queries_lcbrjtpncg"."bank_member", "__qti_queries_lcbrjtpncg"."base_type_cardinality", "__qti_queries_lcbrjtpncg"."binary_math_operator", "__qti_queries_lcbrjtpncg"."binding_base_type_node", "__qti_queries_lcbrjtpncg"."binding_cardinality_node", "__qti_zik7jovgsm"."binding_name", "__qti_queries_lcbrjtpncg"."bound_range", "__qti_queries_lcbrjtpncg"."bound_variable", "__qti_queries_lcbrjtpncg"."bounded_selection", "__qti_queries_lcbrjtpncg"."branch_resolution", "__qti_zik7jovgsm"."candidate_path", "__qti_views_ilzlefydro"."catalog_id", "__qti_views_ilzlefydro"."cell_table", "__qti_queries_lcbrjtpncg"."cell_token", "__qti_zik7jovgsm"."choice", "__qti_queries_lcbrjtpncg"."choice_interaction", "__qti_queries_lcbrjtpncg"."choice_node", "__qti_queries_lcbrjtpncg"."choice_or_hottext", "__timeback_stored_5mv5s6qngh"."choice_rename", "__qti_queries_lcbrjtpncg"."choice_space_name", "__qti_queries_lcbrjtpncg"."cn_count", "__qti_zik7jovgsm"."comment", "__qti_queries_lcbrjtpncg"."context_ref", "__qti_queries_lcbrjtpncg"."copied_id", "__qti_queries_lcbrjtpncg"."count_bound", "__qti_queries_lcbrjtpncg"."count_bound_node", "__timeback_zw7r6qzfuf"."current_change", "__timeback_zw7r6qzfuf"."current_version", "__qti_zik7jovgsm"."data_ssml", "__qti_zik7jovgsm"."data_ssml_member", "__qti_zik7jovgsm"."data_ssml_property", "__qti_views_ilzlefydro"."declaration_base_type", "__qti_views_ilzlefydro"."declaration_cardinality", "__qti_views_ilzlefydro"."declaration_name", "__qti_queries_lcbrjtpncg"."declaration_table", "__qti_queries_lcbrjtpncg"."declared_placement", "__qti_queries_lcbrjtpncg"."deliverable_test", "__qti_queries_lcbrjtpncg"."dependency", "__qti_queries_lcbrjtpncg"."dependency_resolved", "__qti_queries_lcbrjtpncg"."described_assembled_lang", "__qti_queries_lcbrjtpncg"."described_lang", "__qti_zik7jovgsm"."doctype", "__qti_zik7jovgsm"."document", "__timeback_stored_5mv5s6qngh"."document_change", "__qti_zik7jovgsm"."document_id", "__timeback_stored_5mv5s6qngh"."document_key", "__timeback_stored_5mv5s6qngh"."document_metadata", "__timeback_stored_5mv5s6qngh"."document_owner", "__timeback_stored_5mv5s6qngh"."document_version", "__qti_zik7jovgsm"."element_type", "__qti_zik7jovgsm"."encoding_decl", "__qti_zik7jovgsm"."entry", "__qti_queries_lcbrjtpncg"."entry_file_target", "__qti_queries_lcbrjtpncg"."expression", "__qti_queries_lcbrjtpncg"."expression_attribute", "__qti_queries_lcbrjtpncg"."expression_node", "__qti_queries_lcbrjtpncg"."expression_operand", "__qti_queries_lcbrjtpncg"."feedback_ref", "__qti_queries_lcbrjtpncg"."feedback_ref_base_type", "__qti_queries_lcbrjtpncg"."feedback_ref_cardinality", "__qti_queries_lcbrjtpncg"."field_value_text", "__qti_zik7jovgsm"."file", "__qti_zik7jovgsm"."file_outside", "__qti_zik7jovgsm"."file_path", "__qti_queries_lcbrjtpncg"."filtered_section", "__qti_queries_lcbrjtpncg"."first_leaf", "__qti_queries_lcbrjtpncg"."forbidden_resource_type", "__qti_queries_lcbrjtpncg"."forward_branch_rule", "__qti_zik7jovgsm"."fragment_context_name", "__qti_zik7jovgsm"."fragment_context_ref", "__qti_zik7jovgsm"."fragment_feedback_name", "__qti_zik7jovgsm"."fragment_feedback_ref", "__qti_zik7jovgsm"."fragment_printed_name", "__qti_zik7jovgsm"."fragment_printed_ref", "__qti_zik7jovgsm"."fragment_scope", "__qti_zik7jovgsm"."fragment_template_name", "__qti_zik7jovgsm"."fragment_template_ref", "__qti_queries_lcbrjtpncg"."free_mapping_target", "__qti_queries_lcbrjtpncg"."head_document", "__qti_queries_lcbrjtpncg"."head_qualifier_pair", "__qti_views_ilzlefydro"."header_token", "__qti_queries_lcbrjtpncg"."held_type", "__qti_queries_lcbrjtpncg"."hotspot_node", "__qti_zik7jovgsm"."hottext", "__qti_queries_lcbrjtpncg"."hottext_node", "__qti_queries_lcbrjtpncg"."id_binding", "__qti_views_ilzlefydro"."id_value", "__qti_views_ilzlefydro"."idref", "__qti_queries_lcbrjtpncg"."idref_target", "__qti_zik7jovgsm"."inclusion", "__qti_zik7jovgsm"."instance", "__qti_queries_lcbrjtpncg"."instance_document", "__qti_queries_lcbrjtpncg"."integer_aggregate", "__qti_zik7jovgsm"."interaction", "__qti_zik7jovgsm"."interaction_attribute", "__qti_queries_lcbrjtpncg"."interaction_node", "__qti_queries_lcbrjtpncg"."interpolated_lookup", "__qti_queries_lcbrjtpncg"."item_mapping", "__qti_queries_lcbrjtpncg"."item_mode", "__qti_queries_lcbrjtpncg"."item_read", "__qti_queries_lcbrjtpncg"."item_ref_category", "__qti_zik7jovgsm"."item_ref_document", "__qti_zik7jovgsm"."item_ref_href", "__qti_queries_lcbrjtpncg"."item_ref_resource", "__qti_queries_lcbrjtpncg"."item_ref_section", "__qti_queries_lcbrjtpncg"."item_ref_table", "__qti_zik7jovgsm"."item_ref_target", "__qti_zik7jovgsm"."item_ref_trait", "__qti_queries_lcbrjtpncg"."item_ref_trait_item", "__qti_queries_lcbrjtpncg"."item_scoped_reading", "__qti_queries_lcbrjtpncg"."item_template_default", "__qti_queries_lcbrjtpncg"."item_trait", "__qti_queries_lcbrjtpncg"."judged_placed_idref", "__qti_queries_lcbrjtpncg"."known_operand_base", "__qti_queries_lcbrjtpncg"."known_operand_cardinality", "__qti_queries_lcbrjtpncg"."label_use", "__qti_views_ilzlefydro"."lang_value", "__qti_queries_lcbrjtpncg"."late_submission", "__qti_queries_lcbrjtpncg"."least_choice_bound", "__qti_queries_lcbrjtpncg"."least_one_apply", "__qti_queries_lcbrjtpncg"."least_two_apply", "__qti_queries_lcbrjtpncg"."link_reading", "__qti_queries_lcbrjtpncg"."listed_identifier", "__qti_queries_lcbrjtpncg"."listed_lang", "__qti_queries_lcbrjtpncg"."listed_title", "__qti_zik7jovgsm"."literal", "__qti_zik7jovgsm"."literal_typed", "__qti_views_ilzlefydro"."located_template", "__qti_queries_lcbrjtpncg"."lookup_table_cardinality", "__qti_views_ilzlefydro"."lookup_value", "__qti_queries_lcbrjtpncg"."lookup_value_type", "__qti_views_ilzlefydro"."map_key", "__qti_queries_lcbrjtpncg"."map_key_type", "__qti_queries_lcbrjtpncg"."mapped_response_declaration", "__qti_queries_lcbrjtpncg"."mapping_base_type", "__qti_queries_lcbrjtpncg"."mapping_cardinality", "__qti_queries_lcbrjtpncg"."mastery_ceiling", "__qti_queries_lcbrjtpncg"."mastery_floor", "__qti_views_ilzlefydro"."mastery_value", "__qti_queries_lcbrjtpncg"."matched_identifier", "__qti_queries_lcbrjtpncg"."matched_title", "__qti_queries_lcbrjtpncg"."math_operand", "__qti_queries_lcbrjtpncg"."max_attempts", "__qti_queries_lcbrjtpncg"."max_time", "__qti_zik7jovgsm"."media", "__qti_queries_lcbrjtpncg"."min_time", "__qti_queries_lcbrjtpncg"."most_choice_bound", "__qti_queries_lcbrjtpncg"."most_one_argument", "__qti_queries_lcbrjtpncg"."most_two_argument_pair", "__qti_queries_lcbrjtpncg"."named", "__qti_queries_lcbrjtpncg"."named_item_ref", "__qti_zik7jovgsm"."namespace", "__qti_queries_lcbrjtpncg"."naming_item_ref", "__qti_zik7jovgsm"."node", "__qti_queries_lcbrjtpncg"."non_container_strings", "__qti_views_ilzlefydro"."normal_maximum", "__qti_views_ilzlefydro"."normal_minimum", "__qti_queries_lcbrjtpncg"."object_identifier", "__qti_queries_lcbrjtpncg"."one_tail_cardinality", "__qti_zik7jovgsm"."open_attribute", "__qti_zik7jovgsm"."open_attribute_entity", "__qti_zik7jovgsm"."open_element_name", "__qti_zik7jovgsm"."open_element_type", "__qti_queries_lcbrjtpncg"."open_name_node", "__qti_queries_lcbrjtpncg"."open_name_under_foreign", "__qti_queries_lcbrjtpncg"."open_type_node", "__qti_queries_lcbrjtpncg"."open_type_under_foreign", "__qti_queries_lcbrjtpncg"."operand_of", "__qti_queries_lcbrjtpncg"."other_vocabulary_type", "__qti_queries_lcbrjtpncg"."outside_feedback", "__qti_zik7jovgsm"."package", "__qti_zik7jovgsm"."package_item_ref", "__qti_queries_lcbrjtpncg"."packaged_template_default", "__qti_zik7jovgsm"."pci_module_form", "__qti_zik7jovgsm"."pi", "__qti_zik7jovgsm"."placed_binding", "__qti_queries_lcbrjtpncg"."placed_binding_base_type_node", "__qti_queries_lcbrjtpncg"."placed_binding_cardinality_node", "__qti_zik7jovgsm"."placed_choice", "__qti_queries_lcbrjtpncg"."placed_choice_or_hottext", "__qti_queries_lcbrjtpncg"."placed_choice_space_name", "__qti_zik7jovgsm"."placed_expression", "__qti_queries_lcbrjtpncg"."placed_expression_node", "__qti_queries_lcbrjtpncg"."placed_expression_site", "__qti_queries_lcbrjtpncg"."placed_filter", "__qti_zik7jovgsm"."placed_hottext", "__qti_zik7jovgsm"."placed_id", "__qti_queries_lcbrjtpncg"."placed_include_path", "__qti_queries_lcbrjtpncg"."placed_reference", "__qti_queries_lcbrjtpncg"."placed_reference_site", "__qti_queries_lcbrjtpncg"."placed_share_dominator", "__qti_zik7jovgsm"."placed_share_target", "__qti_queries_lcbrjtpncg"."placed_single_binding_most", "__qti_queries_lcbrjtpncg"."placed_single_response_gap", "__qti_queries_lcbrjtpncg"."placed_test_reference", "__qti_queries_lcbrjtpncg"."placed_variable_base", "__qti_queries_lcbrjtpncg"."placed_variable_cardinality", "__qti_queries_lcbrjtpncg"."placed_variable_declaration", "__qti_zik7jovgsm"."placed_variable_ref", "__qti_queries_lcbrjtpncg"."placed_variable_ref_declaration", "__qti_views_ilzlefydro"."placed_variable_ref_node", "__qti_queries_lcbrjtpncg"."placed_weighted_variable", "__qti_queries_lcbrjtpncg"."pointer_parse", "__qti_queries_lcbrjtpncg"."prefixed_declaration", "__qti_queries_lcbrjtpncg"."prefixed_map_response", "__qti_queries_lcbrjtpncg"."prefixed_map_response_point", "__qti_queries_lcbrjtpncg"."printed_integer_base_type", "__qti_queries_lcbrjtpncg"."printed_integer_cardinality", "__qti_queries_lcbrjtpncg"."printed_variable_ref", "__qti_queries_lcbrjtpncg"."processing", "__qti_queries_lcbrjtpncg"."quotation_end", "__qti_views_ilzlefydro"."record_node", "__qti_queries_lcbrjtpncg"."record_set_value", "__qti_queries_lcbrjtpncg"."referable_name", "__qti_zik7jovgsm"."reference", "__qti_queries_lcbrjtpncg"."reference_lexical", "__qti_zik7jovgsm"."reference_path", "__timeback_stored_5mv5s6qngh"."reference_target", "__qti_zik7jovgsm"."referring_document", "__qti_queries_lcbrjtpncg"."required_parts", "__qti_queries_lcbrjtpncg"."required_ssml_property", "__qti_queries_lcbrjtpncg"."requirement_met", "__qti_queries_lcbrjtpncg"."resolved_branch_rule", "__qti_zik7jovgsm"."resource_document", "__qti_queries_lcbrjtpncg"."resource_file_document", "__qti_queries_lcbrjtpncg"."resource_file_outside", "__qti_queries_lcbrjtpncg"."resource_file_path", "__qti_zik7jovgsm"."resource_href", "__qti_zik7jovgsm"."resource_href_outside", "__qti_zik7jovgsm"."resource_href_path", "__qti_queries_lcbrjtpncg"."rooted_declaration", "__qti_queries_lcbrjtpncg"."scope_duration_read", "__qti_zik7jovgsm"."sd_decl", "__qti_queries_lcbrjtpncg"."section_replacement", "__qti_queries_lcbrjtpncg"."section_selection", "__qti_queries_lcbrjtpncg"."section_shuffle", "__qti_queries_lcbrjtpncg"."selection_without_replacement", "__qti_queries_lcbrjtpncg"."session_control", "__qti_queries_lcbrjtpncg"."set_cardinality", "__qti_queries_lcbrjtpncg"."set_field_name", "__qti_queries_lcbrjtpncg"."share_dominator", "__qti_zik7jovgsm"."share_fragment", "__qti_queries_lcbrjtpncg"."share_fragment_value", "__qti_queries_lcbrjtpncg"."share_source", "__qti_zik7jovgsm"."share_target", "__qti_queries_lcbrjtpncg"."single_binding_most", "__qti_queries_lcbrjtpncg"."single_response_gap", "__qti_queries_lcbrjtpncg"."site", "__qti_queries_lcbrjtpncg"."site_path", "__qti_zik7jovgsm"."site_target", "__qti_queries_lcbrjtpncg"."slider_bounds", "__qti_queries_lcbrjtpncg"."sole_reading", "__qti_zik7jovgsm"."srcset", "__qti_zik7jovgsm"."srcset_candidate", "__qti_queries_lcbrjtpncg"."srcset_form", "__qti_views_ilzlefydro"."ssml_value", "__qti_queries_lcbrjtpncg"."stimulus_ref", "__qti_queries_lcbrjtpncg"."structure_node", "__qti_queries_lcbrjtpncg"."table_header", "__qti_queries_lcbrjtpncg"."template_processing", "__qti_queries_lcbrjtpncg"."template_ref", "__qti_queries_lcbrjtpncg"."template_ref_base_type", "__qti_queries_lcbrjtpncg"."template_ref_cardinality", "__qti_queries_lcbrjtpncg"."test_identifier_bytes", "__qti_queries_lcbrjtpncg"."test_member", "__qti_queries_lcbrjtpncg"."test_part", "__qti_queries_lcbrjtpncg"."test_root", "__qti_views_ilzlefydro"."text_idref", "__qti_zik7jovgsm"."text_reference", "__qti_zik7jovgsm"."text_reference_path", "__qti_queries_lcbrjtpncg"."text_reference_string_value", "__qti_queries_lcbrjtpncg"."tolerance_token", "__qti_queries_lcbrjtpncg"."trimmed_mark", "__qti_views_ilzlefydro"."typed_declaration_name", "__qti_queries_lcbrjtpncg"."typed_href", "__qti_queries_lcbrjtpncg"."typed_path", "__qti_queries_lcbrjtpncg"."typed_value_text", "__qti_queries_lcbrjtpncg"."unassembled_reference", "__qti_queries_lcbrjtpncg"."unclaimed_name", "__qti_queries_lcbrjtpncg"."unknown_operand_base", "__qti_queries_lcbrjtpncg"."unknown_tail_base", "__qti_queries_lcbrjtpncg"."unplaced_include", "__qti_queries_lcbrjtpncg"."unread_type_href", "__qti_queries_lcbrjtpncg"."untargeted_item_ref", "__qti_queries_lcbrjtpncg"."untyped_unweighted", "__qti_queries_lcbrjtpncg"."untyped_weighted", "__qti_queries_lcbrjtpncg"."unweighted_read", "__qti_queries_lcbrjtpncg"."usage_value_base_type", "__qti_queries_lcbrjtpncg"."variable_mapping", "__qti_zik7jovgsm"."variable_ref", "__qti_views_ilzlefydro"."variable_ref_node", "__timeback_stored_5mv5s6qngh"."version_document", "__timeback_stored_5mv5s6qngh"."version_repair", "__qti_queries_lcbrjtpncg"."weight_value", "__qti_queries_lcbrjtpncg"."weighted_base_type", "__qti_queries_lcbrjtpncg"."weighted_read", "__qti_queries_lcbrjtpncg"."weighted_variable", "__qti_zik7jovgsm"."xml_decl", "__qti_zik7jovgsm"."__stored_etqbv7tftq", "__qti_zik7jovgsm"."__stored_47te7pgump", "__qti_zik7jovgsm"."__stored_b2r2wzcz5e", "__qti_zik7jovgsm"."__stored_i6b2ux33ux", "__qti_zik7jovgsm"."__stored_vy5ojmskre", "__qti_zik7jovgsm"."__stored_dqpjtyaitp", "__qti_zik7jovgsm"."__stored_wvykvb3c4p", "__qti_zik7jovgsm"."__stored_fnq4btm2pb", "__qti_zik7jovgsm"."__stored_jptrzen7ku", "__qti_zik7jovgsm"."__stored_35giqn62ev", "__qti_zik7jovgsm"."__stored_pm2mcvnnfr", "__qti_zik7jovgsm"."__stored_honhn6kygw", "__qti_zik7jovgsm"."__stored_nbmkm645oz", "__qti_zik7jovgsm"."__stored_gnautfi5sc", "__qti_views_ilzlefydro"."__stored_lvndtm4n72", "__qti_zik7jovgsm"."__stored_q4q6hujvd2", "__qti_zik7jovgsm"."__stored_aaygjcaaub", "__qti_zik7jovgsm"."__stored_twyt2eedca", "__qti_zik7jovgsm"."__stored_cwjnfzmlkt", "__qti_zik7jovgsm"."__stored_dpmyxkokpd", "__qti_zik7jovgsm"."__stored_qv2ke7em6v", "__qti_zik7jovgsm"."__stored_c2heunxjyu", "__qti_views_ilzlefydro"."__stored_uipmbozmfw", "__qti_zik7jovgsm"."__stored_ddv4jczmi7", "__qti_zik7jovgsm"."__stored_cjxgesq7kl", "__qti_zik7jovgsm"."__stored_bp57rtnmr6", "__qti_zik7jovgsm"."__stored_2tq4ofq6ss", "__qti_zik7jovgsm"."__stored_2jua37qxhu", "__qti_zik7jovgsm"."__stored_4szzgzy3yy", "__qti_zik7jovgsm"."__stored_e5yolpmgrq", "__qti_zik7jovgsm"."__stored_tjpzoj23sh", "__qti_zik7jovgsm"."__stored_jkouokks4g", "__qti_views_ilzlefydro"."__stored_qvdjy47xh5", "__qti_zik7jovgsm"."__stored_mcxp4bj5re", "__qti_zik7jovgsm"."__stored_tzdmrqr7ae", "__qti_zik7jovgsm"."__stored_twh2jdd6lc", "__qti_zik7jovgsm"."__stored_332gy6eruc", "__qti_views_ilzlefydro"."__stored_r6vrqnnklo", "__qti_zik7jovgsm"."__stored_h4fu4b6rot", "__qti_zik7jovgsm"."__stored_zlgspvuhwq", "__qti_views_ilzlefydro"."__stored_sgxcrdjojo", "__qti_zik7jovgsm"."__stored_nrufwdm4me", "__qti_zik7jovgsm"."__stored_gw4676jhp6", "__qti_zik7jovgsm"."__stored_7xyks4stac", "__qti_views_ilzlefydro"."__stored_pmtwwa4iy4", "__qti_zik7jovgsm"."__stored_lszp3xls7d", "__qti_zik7jovgsm"."__stored_hvlygqp3ct", "__qti_zik7jovgsm"."__stored_c5syodv3de", "__qti_zik7jovgsm"."__stored_e7pzbuhl63", "__qti_zik7jovgsm"."__stored_lxxde5gnfm", "__qti_zik7jovgsm"."__stored_y2dkltfj2o", "__qti_zik7jovgsm"."__stored_2eg5dkz7vh", "__qti_views_ilzlefydro"."__stored_qcgwt43k7u", "__qti_zik7jovgsm"."__stored_eqpinrs72y", "__qti_zik7jovgsm"."__stored_wdgljm4rty", "__qti_zik7jovgsm"."__stored_7hw2wgye42", "__qti_zik7jovgsm"."__stored_2typq2frud", "__qti_zik7jovgsm"."__stored_nifgky3bsi", "__qti_zik7jovgsm"."__stored_6rjojnf5rf", "__qti_zik7jovgsm"."__stored_yvmxaxgue7", "__qti_zik7jovgsm"."__stored_kv64eb7sxc", "__qti_zik7jovgsm"."__stored_p4ep52gjlt", "__qti_zik7jovgsm"."__stored_gavh5ilken", "__qti_zik7jovgsm"."__stored_2nbujuod32", "__qti_zik7jovgsm"."__stored_ubdafqer7r", "__qti_zik7jovgsm"."__stored_76dqjv6nq7", "__qti_zik7jovgsm"."__stored_kqcci63by6", "__qti_zik7jovgsm"."__stored_j2mdslcftj", "__qti_zik7jovgsm"."__stored_ykairpc32p", "__qti_zik7jovgsm"."__stored_fdgl734yrb", "__qti_zik7jovgsm"."__stored_lnfhfda7lr", "__qti_zik7jovgsm"."__stored_73fgrdfmgo", "__qti_zik7jovgsm"."__stored_2yvhfdtiaf", "__qti_zik7jovgsm"."__stored_pzcuusc7d2", "__qti_zik7jovgsm"."__stored_2avzcjjzz2", "__qti_zik7jovgsm"."__stored_27vk6dhwt4", "__qti_zik7jovgsm"."__stored_u3rhngkj6o", "__qti_zik7jovgsm"."__stored_msshcwayak", "__qti_views_ilzlefydro"."__stored_7ztqaonfma", "__qti_zik7jovgsm"."__stored_eynsmwypeh", "__qti_zik7jovgsm"."__stored_3tzt3godal", "__qti_zik7jovgsm"."__stored_o4lgdnhe7w", "__qti_views_ilzlefydro"."__stored_v6g6wycrzs", "__qti_zik7jovgsm"."__stored_hemwdhminu", "__qti_zik7jovgsm"."__stored_q6mqt2fud7", "__qti_zik7jovgsm"."__stored_y7udkgry65", "__qti_zik7jovgsm"."__stored_5uatirmhsf", "__qti_zik7jovgsm"."__stored_kmdwkxflbb", "__qti_zik7jovgsm"."__stored_46pyqsbhxe", "__qti_zik7jovgsm"."__stored_sutdxtfquy", "__qti_zik7jovgsm"."__stored_wmai3wupts", "__qti_zik7jovgsm"."__stored_jxmrmsjqio", "__qti_zik7jovgsm"."__stored_5bhokwfegq", "__qti_zik7jovgsm"."__stored_ubujecuei6", "__qti_zik7jovgsm"."__stored_ftobuojpc3", "__qti_zik7jovgsm"."__stored_yuqmvaer4k", "__qti_views_ilzlefydro"."__stored_36fvnlvctg", "__qti_zik7jovgsm"."__stored_isagulqkjw", "__qti_zik7jovgsm"."__stored_g4fbpfv6xv", "__qti_zik7jovgsm"."__stored_2ouk7ietgg", "__qti_zik7jovgsm"."__stored_t2rehdkyxu", "__qti_zik7jovgsm"."__stored_2ssbplnf7y", "__qti_zik7jovgsm"."__stored_3kdqrq63lv", "__qti_zik7jovgsm"."__stored_orl7iv5jvc", "__qti_zik7jovgsm"."__stored_bwa4jd27ae", "__qti_zik7jovgsm"."__stored_lnp2jmvkrm", "__qti_zik7jovgsm"."__stored_qgpx4l3gzm", "__qti_zik7jovgsm"."__stored_drpeg2n64o", "__qti_zik7jovgsm"."__stored_yvebmh4lwb", "__qti_zik7jovgsm"."__stored_ufyghlnwnc", "__qti_zik7jovgsm"."__stored_crvjsmm4ry", "__qti_zik7jovgsm"."__stored_6wb6jazgwi", "__qti_views_ilzlefydro"."__stored_63fvf4gnjf", "__qti_zik7jovgsm"."__stored_jtmtcsgi5j", "__qti_zik7jovgsm"."__stored_emopijf3vr", "__qti_zik7jovgsm"."__stored_isastr42fe", "__qti_zik7jovgsm"."__stored_x622fkmqy2", "__qti_views_ilzlefydro"."__stored_i2yfvtlw2b", "__qti_zik7jovgsm"."__stored_ppg6raiod5", "__qti_views_ilzlefydro"."__stored_e3bo2irulh", "__qti_zik7jovgsm"."__stored_3362dkwpxg", "__qti_zik7jovgsm"."__stored_vyyww5qwe7", "__qti_zik7jovgsm"."__stored_csksrhzd6y", "__qti_zik7jovgsm"."__stored_4yamnbmzyc", "__qti_zik7jovgsm"."__stored_bmkt7xv5db", "__qti_zik7jovgsm"."__stored_zcp5vx6ucc", "__qti_zik7jovgsm"."__stored_pxmor4lckm", "__qti_zik7jovgsm"."__stored_3uuao23mez", "__qti_zik7jovgsm"."__stored_6h2wzme5s3", "__qti_zik7jovgsm"."__stored_ox26fwejby", "__qti_zik7jovgsm"."__stored_das4ngplj2", "__qti_zik7jovgsm"."__stored_jo6jskgtuz", "__qti_views_ilzlefydro"."__stored_vhefc7tw5z", "__qti_zik7jovgsm"."__stored_yfb4atyn75", "__qti_zik7jovgsm"."__stored_yls5thuipj", "__qti_zik7jovgsm"."__stored_uq2sgfuh4j", "__qti_zik7jovgsm"."__stored_5xsdxr4zvp", "__qti_zik7jovgsm"."__stored_ckw2qfc4zf", "__qti_zik7jovgsm"."__stored_5sgl3dxkcj", "__qti_zik7jovgsm"."__stored_23ci5c7sfs", "__qti_zik7jovgsm"."__stored_eci4v5mmyw", "__qti_zik7jovgsm"."__stored_ptjccy6235", "__qti_zik7jovgsm"."__stored_dzp2l4aufg", "__qti_zik7jovgsm"."__stored_4v5fckbcao", "__qti_zik7jovgsm"."__stored_jmmpqffke2", "__qti_zik7jovgsm"."__stored_66vj7ynqo6" FROM PUBLIC;

REVOKE ALL ON DOMAIN "qti"."__attribute_name_bits_416_thr6i6sipt", "qti"."__attribute_slot_bits_112_aecznthxg5", "qti"."__domain_azhscbpabj", "qti"."__flag_bits_16_llpdtzgaon", "qti"."__node_kind_bits_648_lh43fw4nuo", "qti"."__param_identifier_pjheydd34e", "qti"."__param_name_egrjlzfiwu", "qti"."__param_package_5kbmtohnug", "qti"."__position_bits_312_cnr3fptmz4", "qti"."__sha256", "qti"."__text_23rzixl3a2", "qti"."__text_3adwbksayk", "qti"."__text_3dlgl63rv6", "qti"."__text_3yyv7z62gr", "qti"."__text_7dfilirtp3", "qti"."__text_7j6kgluyjp", "qti"."__text_7nkeqry66t", "qti"."__text_7o7zdsysyt", "qti"."__text_7sdipld2yb", "qti"."__text_aezrarw5qb", "qti"."__text_aqc6inemva", "qti"."__text_c6iptmtj2x", "qti"."__text_d4hinzyrcc", "qti"."__text_dtweupoh47", "qti"."__text_fcefjjlxtl", "qti"."__text_gke7uypkov", "qti"."__text_gn5qhl6zrz", "qti"."__text_gysgx5gkhi", "qti"."__text_hffychv7an", "qti"."__text_hj52drittj", "qti"."__text_i4qty2ywff", "qti"."__text_iyotu5swho", "qti"."__text_k5kwygzatl", "qti"."__text_kgtzfmq7x6", "qti"."__text_l7nqeazg5h", "qti"."__text_lecej62lgl", "qti"."__text_mzulxrnk4x", "qti"."__text_nhrekaddjj", "qti"."__text_phcitidkqs", "qti"."__text_r2kdc4r77d", "qti"."__text_r2monji6i2", "qti"."__text_sac6h6c6eh", "qti"."__text_sun55obwbp", "qti"."__text_tfkvgtjblt", "qti"."__text_vdsiktwfqi", "qti"."__text_xey6ryorh5", "qti"."__text_xj3zno7u3h", "qti"."__text_zij47sgley", "qti"."__value_base_bits_16_7t6pwwxbsh", "qti"."__value_cardinality_bits_8_mma4mwhphy", "qti"."adaptive_ref_role", "qti"."adaptive_refusal_cause", "qti"."admission_map", "qti"."align_class", "qti"."align_direction", "qti"."align_state", "qti"."align_turn", "qti"."attribute_model", "qti"."attribute_name", "qti"."attribute_slot", "qti"."base_type", "qti"."bound_facet", "qti"."bound_zero", "qti"."built_in", "qti"."cardinality", "qti"."cn_base", "qti"."cn_part", "qti"."cn_part_form", "qti"."cn_type", "qti"."content_model", "qti"."data_ssml_text", "qti"."declaration_kind", "qti"."document_type", "qti"."domain_primitive", "qti"."entry_body", "qti"."entry_kind", "qti"."flag", "qti"."follow_set", "qti"."governor", "qti"."href_scope", "qti"."identity", "qti"."include_set", "qti"."item_trait_kind", "qti"."language", "qti"."navigation_mode", "qti"."node_kind", "qti"."pci_module_source", "qti"."position", "qti"."reference_form", "qti"."reference_resolution", "qti"."reference_spelling", "qti"."resource_type", "qti"."shared_model", "qti"."site_placement", "qti"."submission_mode", "qti"."symbol_set", "qti"."type_name", "qti"."unplaced_cause", "qti"."use", "qti"."value_base", "qti"."value_cardinality", "qti"."value_domain", "qti"."white_space", "qti"."xml_declaration", "qti"."xml_declaration_form", "qti"."xml_standalone", "timeback_stored"."document_kind", "timeback_stored"."standing", "timeback_stored"."version_content" FROM PUBLIC;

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

COMMENT ON ROLE :"__live_lxch3umxkh" IS 'live source of qti';

COMMENT ON SCHEMA "__qti_zik7jovgsm" IS 'whole views of schema qti';

COMMENT ON SCHEMA "__qti_queries_lcbrjtpncg" IS 'whole views of schema qti_queries';

COMMENT ON SCHEMA "__qti_views_ilzlefydro" IS 'whole views of schema qti_views';

COMMENT ON SCHEMA "__timeback_zw7r6qzfuf" IS 'whole views of schema timeback';

COMMENT ON SCHEMA "__timeback_stored_5mv5s6qngh" IS 'whole views of schema timeback_stored';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_etqbv7tftq" IS 'whole view of stored canonical relation 0001c1cca79e9fc1fa5a57b11f9657aa720fc622f338a1c907e84a5650b12305';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_47te7pgump" IS 'whole view of stored canonical relation 0584c9273e459306203c63561eb6bdde964b1714bab5ff3eb045e4d4e15703a9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_b2r2wzcz5e" IS 'whole view of stored canonical relation 059dd8215ff354d463682686a28372470572423053d1f37f346174f230cfeec8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_i6b2ux33ux" IS 'whole view of stored canonical relation 05c73dac4c93c71338a388645c8ac5d047e00e0580dfbef71abcd3855f05f2cc';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vy5ojmskre" IS 'whole view of stored canonical relation 094826405de0538b77d5d0b1ecc0dc49bd1e5c663da80c54e2d441cf9f65a745';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_dqpjtyaitp" IS 'whole view of stored canonical relation 0a2617079b9fc844c72c7073974126e51bdae8d9332a8b50744e9c5ab95d9465';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_wvykvb3c4p" IS 'whole view of stored canonical relation 0d54b03edd6fecfe939945735a1584136770992683219cb152bac050de2835d8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_fnq4btm2pb" IS 'whole view of stored canonical relation 10773d2f567f52edcb7479cc38ea37ce481707997de9738774a54b046ae81dcb';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jptrzen7ku" IS 'whole view of stored canonical relation 10f2f04de663196e99cc79b7586e7d044824b502df9784da95e34f154e338dcf';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_35giqn62ev" IS 'whole view of stored canonical relation 10ff72cdd584ecf0176770120d5ad5254138fa6040bd656bd5ba38b66b978d0a';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_pm2mcvnnfr" IS 'whole view of stored canonical relation 1303d9e54175fa5bd70b382203b90331d792de439610744ee4b12f1512d96c9f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_honhn6kygw" IS 'whole view of stored canonical relation 1358dc7fa77c2f1268bb191805f42d176d6803d2281eaaf359e151d89bcc9728';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_nbmkm645oz" IS 'whole view of stored canonical relation 144e4b53a3c7c9a5867564c0a42097dcdba9199f000b698e9bf34f12c5600093';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_gnautfi5sc" IS 'whole view of stored canonical relation 148b1ece5ebbdde89ca573c14b2cf5b490d34222a0e42ca9b0e07e4f8bac1445';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_q4q6hujvd2" IS 'whole view of stored canonical relation 19f342b569abb8f06b3109f3f5e68029eeb7cc241501b5486375cd19bf91af66';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_aaygjcaaub" IS 'whole view of stored canonical relation 1e6fe54af4e619e3fb183160eea4886c9b935b33fda8935086407820cb804dc9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_twyt2eedca" IS 'whole view of stored canonical relation 1eb62e46d2d50661cddc75eec1ac245bb648a8a0660c3afc7ff5aaf737e564d0';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_cwjnfzmlkt" IS 'whole view of stored canonical relation 26578017369838c5a3339b3346b75452bceeb5d9957064d24baaa1b78b68ad1b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_dpmyxkokpd" IS 'whole view of stored canonical relation 282318fec915a46bf1c15bd6953929de6e57371a571a4bb601d11dade02398c9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_qv2ke7em6v" IS 'whole view of stored canonical relation 290a7b7a45105717548c36498d4ebed2d794f11d827717af0842d2a2ba5efe53';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_c2heunxjyu" IS 'whole view of stored canonical relation 2ab71f8da5cdfa9b366980c8f6816c58a266e029245312a3154f419b3c041c5f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ddv4jczmi7" IS 'whole view of stored canonical relation 2b51e8a0b8d1da81dcc6151d1d61dd9f21f7532fc1d514a60c83941c3c26552c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_cjxgesq7kl" IS 'whole view of stored canonical relation 2b9f96e3e47c2fb59077428ec6376b8bda60d8dc9b6cad45425307144bd4f9b3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bp57rtnmr6" IS 'whole view of stored canonical relation 2bc89925068fbd145e46df72cb62596606782d413d2045820905fea5c64fcb18';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2tq4ofq6ss" IS 'whole view of stored canonical relation 2bf16e9b0e30415424ee582055add7068c36014f026cefc3613f790b494bf1cd';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2jua37qxhu" IS 'whole view of stored canonical relation 3081aece771aeba6679b6bc20e1a412af3d8f80692dbe2c1fac8445c59beb88d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_4szzgzy3yy" IS 'whole view of stored canonical relation 30b912b29f3f3faa41fcdd501a5a4059c36bddcacd0265f8db266454b44c7d6b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_e5yolpmgrq" IS 'whole view of stored canonical relation 31e981ee4b18cbfdb0a096ca965f849e4fa322b1a07aa06e6dafe06c3a354bcb';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_tjpzoj23sh" IS 'whole view of stored canonical relation 37964eaa8a0c579322ac8f708ff87808003a2a94cda7ff434d75cd7e2aa57a59';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jkouokks4g" IS 'whole view of stored canonical relation 39baac0949498f3d6550c87164633b0ae1908339f6bf66c818ed800782f359f1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_mcxp4bj5re" IS 'whole view of stored canonical relation 3a5d7a710d1ed017770bf406287a496956ba8efcfc6b254735c5d847d488d711';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_tzdmrqr7ae" IS 'whole view of stored canonical relation 3a725665341f245f7cc69f54dc310276639a74d6f6fbe926cb101ffeabba6b3f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_twh2jdd6lc" IS 'whole view of stored canonical relation 3af9fefdbd015ae53869c40cb1c1493cbecca67978bee778e6227d51e9b98cf7';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_332gy6eruc" IS 'whole view of stored canonical relation 3b0879be91711b819a52f817d240f2868a69f13c0d4908ea006748b56a1c1f17';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_h4fu4b6rot" IS 'whole view of stored canonical relation 41f752d7ac620166ed83c2e8836043227cd681a8bcecb20826bdc50e72fe1686';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_zlgspvuhwq" IS 'whole view of stored canonical relation 41fb2bc6d4efffb8638470ff59a41ad3f7ca7f798614b6cb33abc9a2be497e96';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_nrufwdm4me" IS 'whole view of stored canonical relation 46a10a26abeb9d2ff90a98c13fe70b766d58ad92f5e18251206d872d4d0564cf';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_gw4676jhp6" IS 'whole view of stored canonical relation 4735ca42903fbd70b94ac65825abcd4a23e4da53d1b5e0b9b98b8430e4e66d27';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_7xyks4stac" IS 'whole view of stored canonical relation 474b2d69738ac6c00c18ea789d6a4ba64ce02ce8a7abe45e82d2d35ce6ec42d1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_lszp3xls7d" IS 'whole view of stored canonical relation 48bd1379c76c3d751eee7541dc6758214fecdb5a6f2fa9a94b7a4903682ea759';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_hvlygqp3ct" IS 'whole view of stored canonical relation 4a6ddaaf894be0a25a9133ae9056e8895691b439ebb13d6f2fa025ae60083674';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_c5syodv3de" IS 'whole view of stored canonical relation 4bedaf5c3d9f7da31c3c1ec475ea6e969172db19a93b13a088c4e0dfcbe46b9e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_e7pzbuhl63" IS 'whole view of stored canonical relation 4c2e9c5de5a653c7bf31898f6977a396ce28deb2c4fd8b1c4bcd88254a97a0a4';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_lxxde5gnfm" IS 'whole view of stored canonical relation 4e772535e02595f7d4fbceedaae7279512a2de46fe90e34fdb4b3cf1713cdae9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_y2dkltfj2o" IS 'whole view of stored canonical relation 4f5fbcf5b7d28c391da62dedf16ad7e70eea56225ca4e8e7c20646f13ab6621b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2eg5dkz7vh" IS 'whole view of stored canonical relation 5328df764c5ac3d8b0df64afbee8498da348e0435d39dc71d93de1e3f0e8be84';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_eqpinrs72y" IS 'whole view of stored canonical relation 56eface958032235b936bc7ac9909eb608a53b1214ad32a3b18effffd4213196';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_wdgljm4rty" IS 'whole view of stored canonical relation 59493f1416758ef629e09239328e1428210b6f71cf55b61b642831b24956588e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_7hw2wgye42" IS 'whole view of stored canonical relation 5fe29ffb33755336f74bf682c3ab53007d9b6a40c01e63006db46ff2cc55930d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2typq2frud" IS 'whole view of stored canonical relation 611b22d8c53f6c87056bd32bdb37ca763ea5e6c102db1dcdecbd2db629f0f8ad';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_nifgky3bsi" IS 'whole view of stored canonical relation 62d39c96bc34b7aff0aaad23a691ffc6a7b9383e5ecd275c3ed032971ac07175';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_6rjojnf5rf" IS 'whole view of stored canonical relation 68550303e5c98e6a6dc20b6b03c4d2ca2095f9bbcbd320ed6d1ee6dc8e33e609';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_yvmxaxgue7" IS 'whole view of stored canonical relation 6877f920863d00eacead139865f300ff8dc8748427fb112a0692cb6f857bf3ee';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_kv64eb7sxc" IS 'whole view of stored canonical relation 688fdda93a993432b81d90574c0c26bb5e46e106d1d59fcc74856246c967badf';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_p4ep52gjlt" IS 'whole view of stored canonical relation 6a536c29ba1349719c29b363889085ce0c950b42c3613ce43e4897b71e83799e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_gavh5ilken" IS 'whole view of stored canonical relation 6ad56113bbe31b24042483783ea503d6d16c47e79bc8e5d9dcc2746aeffb32da';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2nbujuod32" IS 'whole view of stored canonical relation 6eeca28ee8eb97093a53563e4acb7527bf5edcb8acf8a7097f9c194c00a3dccd';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ubdafqer7r" IS 'whole view of stored canonical relation 7129043d57781d9a051dc00eb4227ca6a4a44538387bc7eac4d072bec1b997bf';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_76dqjv6nq7" IS 'whole view of stored canonical relation 71ba53189ecdc88b31f5f71e9c7f231bfda41a3b60cf9ab7459b2b0eb1165e17';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_kqcci63by6" IS 'whole view of stored canonical relation 754a42c5d9d6fd0c7f702433fa91eacdd991785c1937f165b74ca5d3fc45d0e3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_j2mdslcftj" IS 'whole view of stored canonical relation 79d94d11f138a9611cc0760c656d4476a38586341938b7322bf1a60cb5338236';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ykairpc32p" IS 'whole view of stored canonical relation 7b8c076a0d32910ac77f475131eb8032436d4c47cccfee5e69ea7a254b2c98ad';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_fdgl734yrb" IS 'whole view of stored canonical relation 7cf084d1f232e952bd401e5da9ef70999817f4492718b04722d84a523c628886';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_lnfhfda7lr" IS 'whole view of stored canonical relation 7dd1689beb32dd031099bc53d44ed711fd9f932bfb3d184cb377a87c2fe813c3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_73fgrdfmgo" IS 'whole view of stored canonical relation 7f91d3a567b8a47aca303f936bb7cdc6d6e2f8eb31d53daad3c1d2f2648d2749';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2yvhfdtiaf" IS 'whole view of stored canonical relation 81ccbe1346e30a353b6dda2ccda7dca9c8f4dcaeb5cccb7f655ca8902177704c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_pzcuusc7d2" IS 'whole view of stored canonical relation 85d3058b833c5f9d656f3cb3bb63504f9ac95daca1c928d88f98d83a196fdefe';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2avzcjjzz2" IS 'whole view of stored canonical relation 86e383d1ed62b0b6464ae732b7c42b020fc7c760f8cb5f64c91f2b6c78db45a1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_27vk6dhwt4" IS 'whole view of stored canonical relation 87f408bdfe42d9c66ce077613b488b3aeee8cfa89a8bef02bacf5370c86dfadc';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_u3rhngkj6o" IS 'whole view of stored canonical relation 8ab30d321279525b98c0556167918033cc4a62fdd52e4ab3b8c7413963ba34bb';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_msshcwayak" IS 'whole view of stored canonical relation 8ae3e36857bea4b5b0a01f4da395b0e3d2012db5740f579e6bdf3d07938de822';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_eynsmwypeh" IS 'whole view of stored canonical relation 8ecf5fbf78c79c0c81fd88974fad01c79cce529779579f175721113e2b42e16b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3tzt3godal" IS 'whole view of stored canonical relation 911ab2b646852d0fc92bd9800163b9372db953a44d677e0e9725105896b760bc';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_o4lgdnhe7w" IS 'whole view of stored canonical relation 9264dec1202c2b663e995126030be8c42660b4720fc01f33549f9a22d54beaf1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_hemwdhminu" IS 'whole view of stored canonical relation 9713b6475767243a3a5c82bf4fa9fa3182235dcb1bbf91fe0586d5b51301fe0c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_q6mqt2fud7" IS 'whole view of stored canonical relation 99d0d53e927bf2eedff5cdeab63114bc1b7cf2b2588a7a16e0a6de5ff8f4f895';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_y7udkgry65" IS 'whole view of stored canonical relation 99e0a9938784e84aba6fcfe17a3932ca755b747fa3b8ff89926bd19b99867473';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5uatirmhsf" IS 'whole view of stored canonical relation 9c6cb9516532e53b520dcd1a6d558d80a50721d34fff44e9cdffa8a0db600591';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_kmdwkxflbb" IS 'whole view of stored canonical relation 9d7f17e5f0d598c4ffb70ef5813d3ab84a8bc137d03bcf39dd6f05186800fd66';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_46pyqsbhxe" IS 'whole view of stored canonical relation 9fb3def514470ddd12f9dbcc66f57000a3a498cc10629e07a375bb18dd048a5b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_sutdxtfquy" IS 'whole view of stored canonical relation a019e474619b3cd1c26ccc9d63da43d9dd501ae25412de8230fd8c0c97e28726';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_wmai3wupts" IS 'whole view of stored canonical relation a059a6004fdaa4008366870e1a90cb093a55b5bb0aec797f108f0842091931dd';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jxmrmsjqio" IS 'whole view of stored canonical relation a1fc22a825e1840852526c2239115b4e55027ba9ecb96b39395684d261edc204';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5bhokwfegq" IS 'whole view of stored canonical relation a4dd2aa3e03b6790e607fa388443de5d10d1158b4c34ce5facd2f60e0747c94e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ubujecuei6" IS 'whole view of stored canonical relation a4fe3b4969d2b36bae0945012ab8dca8502b3a1e52da0724395882141f744ee2';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ftobuojpc3" IS 'whole view of stored canonical relation a64357d598fde902a4885b769ca2e275c832857b75ce3109cf0e5bfb18028b72';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_yuqmvaer4k" IS 'whole view of stored canonical relation a9bcb9465a3a06d42a03daedebd0ecd9ccb1978391559bd7cc4338d974c4f7a3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_isagulqkjw" IS 'whole view of stored canonical relation b0308b4e9a96fffe97b043050e438525b4b574b8abcff805f5481e3b4c941ebd';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_g4fbpfv6xv" IS 'whole view of stored canonical relation b17b166b803d8e3f883879173998c8e173948b212758f5f24a059d307280ec0c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2ouk7ietgg" IS 'whole view of stored canonical relation b210d65b02688dfa711fdca99975a2e621803652beb942bdaf76802062e0abf6';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_t2rehdkyxu" IS 'whole view of stored canonical relation b44c10ecbe41f4a96653d55a9835f98b6388bccba6a741b2b090c8d25a81dc11';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_2ssbplnf7y" IS 'whole view of stored canonical relation b6608616028711a6ec82ecbc894f5e8cdda5fcfb3885831b8d108e144aea7fd0';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3kdqrq63lv" IS 'whole view of stored canonical relation b7a72099d8168a387073bc0fb6ab930595d645bcae09964454e11fbd9fc503d5';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_orl7iv5jvc" IS 'whole view of stored canonical relation b7d48536c5ded52f6351293b68d5a80e327088b3c1ef5f7f9b572deb0812ff96';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bwa4jd27ae" IS 'whole view of stored canonical relation ba481cf625d81b5395a812ff66f897348aaa05ad3bbb2c94a10842fdbd4c1adc';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_lnp2jmvkrm" IS 'whole view of stored canonical relation bfee492b9cb836eb2f34fccec65d3e9a2f51de6108cd41e86cf53cc6eafec986';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_qgpx4l3gzm" IS 'whole view of stored canonical relation c06a0763213eb9f2a7b8994c3ac92fc2fad5652553293869cc3e061cb998a71e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_drpeg2n64o" IS 'whole view of stored canonical relation c0ff6c51a310a535e71d4edec85865f2b412f90c44a07c4c7069e73a580261de';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_yvebmh4lwb" IS 'whole view of stored canonical relation c225fce7362d0aa45c6b2848c8e3ab1443b3747bddcd834779e50e47ed87c80a';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ufyghlnwnc" IS 'whole view of stored canonical relation c4b2321e21f98b39b6753120809f2f8da474dda0112aaa2bc772af89c99f7d52';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_crvjsmm4ry" IS 'whole view of stored canonical relation c4fd5129f610cdbf316e697fdffcf4668f6e80de0ce099c03110babba2b5a32e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_6wb6jazgwi" IS 'whole view of stored canonical relation c4ff5bc364614253502fb26dc55550ea164292fc98f47eb2df4e2dfea47753b0';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jtmtcsgi5j" IS 'whole view of stored canonical relation cf40cde04a9e29bf7f9fb0b3b25fbb32fe75307cefbf15f90d34a826b01bac20';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_emopijf3vr" IS 'whole view of stored canonical relation d00817f75d69d45b426a05756821e1401f65c47d4d54680be6335ccfa7b483bd';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_isastr42fe" IS 'whole view of stored canonical relation d0fdf9f19d50ae6e15ce33faa2e0016909c531f92f6a1ca2dc5f7aaffe4003c2';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_x622fkmqy2" IS 'whole view of stored canonical relation d36f24c3e959b25a7d574150ecdc944fa4fe1a678e9ee0b087194575acac453f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ppg6raiod5" IS 'whole view of stored canonical relation da8c12c7fba18199d8eb20f2d1b9c27b1d58649b7a7bc29f951c11b1bf524ba7';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3362dkwpxg" IS 'whole view of stored canonical relation e0bf7e3b1cbfde71c0fac0223e19fb380dad87677bbcf49c953ac8dba0df4ab9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_vyyww5qwe7" IS 'whole view of stored canonical relation e126152d926fd1f8a2e38fd8ce5b7f2a339c66ccbf085525f2fa7f1d54d9489f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_csksrhzd6y" IS 'whole view of stored canonical relation e18667511e94eb2e8211b8e8af6df34d5c0edd0ced0159d0bdfe01f483c1a364';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_4yamnbmzyc" IS 'whole view of stored canonical relation e1e9c4ab2e2060cd3d1aac59c19362fba1be518e61a87c36c5062c3fafe329ac';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_bmkt7xv5db" IS 'whole view of stored canonical relation e2f4ec53fbdf08268970ad9f7dad24373281af9fb19dc8edc589c5706942d404';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_zcp5vx6ucc" IS 'whole view of stored canonical relation e3f7b126fd37e9c697839e130b2da9b43bc856636594f5795d7438853c7b1ecf';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_pxmor4lckm" IS 'whole view of stored canonical relation e53472f448e4426c27b4e4067a63927a23afb41e5d76c38641440be74fbf8d0f';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_3uuao23mez" IS 'whole view of stored canonical relation e5d38d2b24b7b315ce76a486f236dd2d26fe1e5118a72e0bc87769b5678ee647';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_6h2wzme5s3" IS 'whole view of stored canonical relation e678de7925311d978bca9b8d4e3bcf3269d19826d5af5c048bef0703ae5b1e78';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ox26fwejby" IS 'whole view of stored canonical relation e68957d8cd4ee0fb964177cb19b73f97c829777e4b0dc0ef8227a13ae6441cb3';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_das4ngplj2" IS 'whole view of stored canonical relation e7c529349c1bea16299782c9c64072feb204a83f141380e012fc9b2f648e4d4c';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jo6jskgtuz" IS 'whole view of stored canonical relation e93896a5fdd581f7dc35654d53371eccaf046d71b97fc75c3478ab9127f88fb1';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_yfb4atyn75" IS 'whole view of stored canonical relation eb20e6967a636feda6884a21ae3ca9b5e49e32bc570bf9a574596ab0b8a5446b';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_yls5thuipj" IS 'whole view of stored canonical relation ebb9377a2380fb2083db20b32e9f6202ccfb743e00502aea34f2955fc75609a2';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_uq2sgfuh4j" IS 'whole view of stored canonical relation ebed13521f42ce1d54bb01f4422bd25ad8a8e00e10399a4b356c775965b2bdc9';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5xsdxr4zvp" IS 'whole view of stored canonical relation ecdb429a81591cef6f414f01edfd5f31f5b1b780e75b676591dd85248c28a93d';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ckw2qfc4zf" IS 'whole view of stored canonical relation ede0e60ef48f4b1e5940d9559fe7ea90b3dbd5c06ca3dde6e8c574662983c41a';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_5sgl3dxkcj" IS 'whole view of stored canonical relation ee2b54e9aad88e95eb2331490324b9d67ac54cb66959dd23390fad5adae0e89e';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_23ci5c7sfs" IS 'whole view of stored canonical relation ef657a7f7b48812d1559ccb2b70b98caa15635b5bce7d0a6c16a36ecd032b284';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_eci4v5mmyw" IS 'whole view of stored canonical relation ef66a91fe7c4e6916b82694b763147a2c106f6aecc9ac540c31b5e64b7df39f8';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_ptjccy6235" IS 'whole view of stored canonical relation f1ad44ed747b57cfa3eb27ca318db98a49402227816a3ddeff5de94a0a1aef83';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_dzp2l4aufg" IS 'whole view of stored canonical relation f473106c09c53aedac804f4834b6597b576457b4a1aff1b7605d3c26ea4d6d27';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_4v5fckbcao" IS 'whole view of stored canonical relation f843759f1b8503cf377466b27c9e9c74637132290d83260b2d037fe0ecf1f139';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_jmmpqffke2" IS 'whole view of stored canonical relation fbfac45909aea17544d32a42ca0e2fb15dc68bfd2cca3ec56e574642298328c7';

COMMENT ON VIEW "__qti_zik7jovgsm"."__stored_66vj7ynqo6" IS 'whole view of stored canonical relation fdd9a0aebd1fd9dcba67a48513cdc2c1e8423410d29066ce4694fa05e83afae8';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_lvndtm4n72" IS 'whole view of stored canonical relation 1507835ce92c61e3b91f31ca94429e3341b517c5c631db7c389e139c9b3c55ad';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_uipmbozmfw" IS 'whole view of stored canonical relation 2b3966f7a455583f973e5220744b942da9417c89f5527c70881b3cafefd7025c';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_qvdjy47xh5" IS 'whole view of stored canonical relation 39e6c732589cf1362d5201e6881995d0ce8dc38d7a9004099bae0ef99dc43bc2';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_r6vrqnnklo" IS 'whole view of stored canonical relation 3ea1b3558425a14530a580649a6bec922a2b642a162f06be109bfe0e17f7b1b3';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_sgxcrdjojo" IS 'whole view of stored canonical relation 4620d0652a17bba79d434d715d9f039e254a1796457cf7ab0762284c01876101';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_pmtwwa4iy4" IS 'whole view of stored canonical relation 4851a64fe8a3694c0f113977a26ebb349711fd4122ab32b74cb4565501796c62';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_qcgwt43k7u" IS 'whole view of stored canonical relation 549f963562fab6805e26381735d9b78213c4ffcaa978cad0a34a136f1bf2e44b';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_7ztqaonfma" IS 'whole view of stored canonical relation 8dcbacf0c5c4c58c9094f6f1c9ed15dbb5cefa4f0920e9dfee0d6b500516b726';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_v6g6wycrzs" IS 'whole view of stored canonical relation 931425c4a0ee0a80dc100fbe4b92c32eb5dc7817933b786c9d7dc9ec4dcf6c39';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_36fvnlvctg" IS 'whole view of stored canonical relation abe9a06fc752d6c8c18a708898b5e3b710c4ea01e8a9027e8995a1aeda31c086';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_63fvf4gnjf" IS 'whole view of stored canonical relation c6a9a087489363e549f9737b21b7abaa2e46a6e5fbb59491cd5d89f84ef8629a';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_i2yfvtlw2b" IS 'whole view of stored canonical relation d9b7fe6f697ae370e6f40f6f2760a7972a108165c18d831e737c466ba43f8642';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_e3bo2irulh" IS 'whole view of stored canonical relation deea5584bb59f67ae0c8dbff132b8e63e4a94f568fad7b8aa3c037f53fe11bf3';

COMMENT ON VIEW "__qti_views_ilzlefydro"."__stored_vhefc7tw5z" IS 'whole view of stored canonical relation e9c31e94789655cf3ab95a810661af31acb0a2997e9bc3e5424341f1dffd6098';
