CREATE TYPE "__grizzle_qti"."delta_news_canonical_57_db_38239_a_2_b_70_f_0_sgb3jqzifr" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_canonical_57_db_38239_a_2_b_70_f_0_sgb3jqzifr" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_olds_canonical_57_db_38239_a_2_b_70_f_0_u6n7orankg" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8");

REVOKE ALL ON TYPE "__grizzle_qti"."delta_olds_canonical_57_db_38239_a_2_b_70_f_0_u6n7orankg" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_change_revision_fbibfu7ck3" AS ("floor" bigint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "revision" bigint, "seq" bigint, "source" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_change_revision_fbibfu7ck3" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_choice_rename_im4xb6ngcq" AS ("forward" boolean, "fresh" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "old" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "place" bigint, "renames" bigint, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "set" smallint, "shape" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_choice_rename_im4xb6ngcq" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_content_json_znisqoxmgb" AS ("content_digest" "pg_catalog"."bytea", "octets" bigint, "slots" bigint, "text" "pg_catalog"."bytea", "xml_slots" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_content_json_znisqoxmgb" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_content_raw_xml_acirq3ifef" AS ("content_digest" "pg_catalog"."bytea", "place" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_content_raw_xml_acirq3ifef" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_current_change_exxytfssy2" AS ("at" bigint, "created_at" bigint, "has_metadata" boolean, "has_owner" boolean, "has_tools" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "owner_seq" bigint, "revision" bigint, "seq" bigint, "standing" smallint, "tools_seq" bigint, "updated_at" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_current_change_exxytfssy2" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_declaration_name_fsm3glzolq" AS ("cardinality" smallint, "declaration_kind" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_declaration_name_fsm3glzolq" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_document_kr7pkvr7gf" AS ("digest" "pg_catalog"."bytea", "extractor" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_document_kr7pkvr7gf" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_document_change_turqrnu6gn" AS ("at" bigint, "created_at" bigint, "floor" bigint, "has_metadata" boolean, "has_owner" boolean, "has_tools" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "owner_seq" bigint, "prior" bigint, "seq" bigint, "source" smallint, "standing" smallint, "tools_seq" bigint, "updated_at" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_document_change_turqrnu6gn" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_document_key_z7w736pclc" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "ordinal_floor" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_document_key_z7w736pclc" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_document_metadata_gzmohysjrp" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "strings" bigint, "value" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_document_metadata_gzmohysjrp" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_document_owner_pojwb7d3gy" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "owner" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_document_owner_pojwb7d3gy" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_document_reference_37fpeux2jm" AS ("kind" smallint, "name" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope" smallint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_document_reference_37fpeux2jm" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_document_version_7bua2xallt" AS ("content" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "prior" bigint, "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_document_version_7bua2xallt" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_feedback_xgthtizgos" AS ("created_at" bigint, "has_question" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "lesson_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "ordinal_floor" bigint, "text_digest" "pg_catalog"."bytea", "type" smallint, "updated_at" bigint, "user_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_feedback_xgthtizgos" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_feedback_question_ya4xrorntj" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "question_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "type" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_feedback_question_ya4xrorntj" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_feedback_question_withdrawn_btq2dvg6vg" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "question_id" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_feedback_question_withdrawn_btq2dvg6vg" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_feedback_withdrawn_3ljapyrymq" AS ("at" bigint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_feedback_withdrawn_3ljapyrymq" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_gap_rename_6vu25v7axg" AS ("copy" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "gap" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "place" bigint, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_gap_rename_6vu25v7axg" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_interaction_cywxf3r4tp" AS ("declaration_kind" smallint, "kind" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "response_identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_interaction_cywxf3r4tp" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_item_mode_wu6ew445fw" AS ("adaptive" boolean, "has_autoplay" boolean, "has_partial_credit" boolean, "has_template_processing" boolean, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "time_dependent" boolean, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_item_mode_wu6ew445fw" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_item_ref_trait_3ck65bj3gq" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_item_ref_trait_3ck65bj3gq" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_item_ref_trait_item_6wsqfcda2q" AS ("document" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_package" "pg_catalog"."bytea", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_item_ref_trait_item_6wsqfcda2q" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_item_trait_zgowjflk67" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "trait" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_item_trait_zgowjflk67" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_olds_item_trait_uctpze7j6g" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "trait" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_olds_item_trait_uctpze7j6g" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_json_slot_h5bycorp6l" AS ("after" bigint, "content_digest" "pg_catalog"."bytea", "encoding" smallint, "fill" smallint, "from" bigint, "octets" bigint, "place" bigint, "slots" bigint, "to" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_json_slot_h5bycorp6l" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_live_entry_k3rnk42o5z" AS ("at" bigint, "created_at" bigint, "has_metadata" boolean, "has_owner" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "ordinal" bigint, "owner_seq" bigint, "title_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "title_order" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "updated_at" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_live_entry_k3rnk42o5z" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_olds_live_entry_dqe66lx6td" AS ("at" bigint, "created_at" bigint, "has_metadata" boolean, "has_owner" boolean, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "metadata_seq" bigint, "ordinal" bigint, "owner_seq" bigint, "title_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "title_order" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "updated_at" bigint, "version" bigint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_olds_live_entry_dqe66lx6td" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_media_absent_z26e6lhvde" AS ("status" smallint, "url_digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_media_absent_z26e6lhvde" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_media_address_hd5hj2hczs" AS ("url" "pg_catalog"."bytea", "url_digest" "pg_catalog"."bytea", "verdict" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_media_address_hd5hj2hczs" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_media_url_4ihmdaya66" AS ("extension" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "media_digest" "pg_catalog"."bytea", "url_digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_media_url_4ihmdaya66" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_metadata_facet_umifmy7fz3" AS ("facet" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "value" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_metadata_facet_umifmy7fz3" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_reference_target_qjhqqqjg7k" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ref_kind" smallint, "scope" smallint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_reference_target_qjhqqqjg7k" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_repaired_revision_yuhjjlng4n" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_repaired_revision_yuhjjlng4n" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_response_rename_kvdbv7j4vh" AS ("copy" bigint, "fresh" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "old" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "place" bigint, "rename_kind" smallint, "renamed_responses" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_response_rename_kvdbv7j4vh" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_response_shape_y2jchumdtl" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "shape" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_response_shape_y2jchumdtl" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_response_value_shift_672qkx45r3" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "offset" numeric, "response" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_response_value_shift_672qkx45r3" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_rubric_all_any_co55wrjtvs" AS ("family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "points" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_rubric_all_any_co55wrjtvs" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_rubric_k_of_n_3fhar3ctdv" AS ("family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "k" bigint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_rubric_k_of_n_3fhar3ctdv" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_rubric_role_qrv5upflkm" AS ("criterion" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "role" smallint, "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_rubric_role_qrv5upflkm" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_rubric_version_klyawcclsh" AS ("body" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "combine" smallint, "digest" "pg_catalog"."bytea", "family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "form" smallint, "model" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "version" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_rubric_version_klyawcclsh" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_rubric_weight_minpfttyv7" AS ("criterion" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "family" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "version" bigint, "weight" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_rubric_weight_minpfttyv7" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_section_gv45podhlj" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "ordinal" bigint, "package" "pg_catalog"."bytea", "part" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope_kind" smallint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_section_gv45podhlj" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_structure_attribute_giaimncb23" AS ("name" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope_kind" smallint, "start" bigint, "value" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_structure_attribute_giaimncb23" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_structure_rule_oj5dvdxtcz" AS ("json" "pg_catalog"."bytea", "owner" bigint, "owner_kind" smallint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "place" bigint, "prior" bigint, "rule" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_structure_rule_oj5dvdxtcz" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_structure_section_wq2ezal5ga" AS ("fixed" boolean, "ordinal" bigint, "package" "pg_catalog"."bytea", "part" bigint, "part_start" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "prior" bigint, "required" boolean, "scope_kind" smallint, "start" bigint, "visible" boolean, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_structure_section_wq2ezal5ga" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_structured_test_part_zfdukx5f4f" AS ("ordinal" bigint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_structured_test_part_zfdukx5f4f" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_structured_test_section_zgjcwpf2jy" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_structured_test_section_zgjcwpf2jy" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_olds_structured_test_section_up2t4vxxod" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_olds_structured_test_section_up2t4vxxod" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_subsection_tp4nakpvji" AS ("package" "pg_catalog"."bytea", "parent" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "section" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_subsection_tp4nakpvji" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_test_member_meoa5uqqh5" AS ("document" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_package" "pg_catalog"."bytea", "k" bigint, "kind" smallint, "name" smallint, "package" "pg_catalog"."bytea", "part" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "scope_kind" smallint, "section" bigint, "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_test_member_meoa5uqqh5" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_test_part_ulsw55itqz" AS ("navigation" smallint, "ordinal" bigint, "package" "pg_catalog"."bytea", "part" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "parts" bigint, "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "scope_kind" smallint, "start" bigint, "submission" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_test_part_ulsw55itqz" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_test_structure_pfkxcqgoca" AS ("package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "root" smallint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_test_structure_pfkxcqgoca" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_test_tools_3kqvykt2xd" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "seq" bigint, "tools" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_test_tools_3kqvykt2xd" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_typed_declaration_name_esjuovraqs" AS ("base_type" smallint, "cardinality" smallint, "declaration_kind" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "start" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_typed_declaration_name_esjuovraqs" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_version_document_34gv4swpw5" AS ("digest" "pg_catalog"."bytea", "extractor" smallint, "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "name" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "number" bigint, "package" "pg_catalog"."bytea", "path" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "renamed_responses" bigint, "renames" bigint, "repairs" bigint, "root_title_digest" "pg_catalog"."bytea", "seq" bigint, "source" "pg_catalog"."bytea", "source_identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "title_digest" "pg_catalog"."bytea", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_version_document_34gv4swpw5" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_version_item_count_opx5zo3qmm" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "items" bigint, "kind" smallint, "number" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_version_item_count_opx5zo3qmm" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_version_item_type_qunxrgjzl7" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "item_type" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_version_item_type_qunxrgjzl7" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_version_prompt_jrablcegnp" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "number" bigint, "prompt_folded" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_version_prompt_jrablcegnp" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."delta_news_version_test_mode_klzcvebdt2" AS ("identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "kind" smallint, "mode" smallint, "number" bigint, "value" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8", "__count" smallint);

REVOKE ALL ON TYPE "__grizzle_qti"."delta_news_version_test_mode_klzcvebdt2" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_canonical_57_db_38239_a_2_b_70_f_0_shqvxcmw6m" AS ("__delta_news_canonical_57_db_38239_a_2_b_70_f_0_sgb3jqzifr" "__grizzle_qti"."delta_news_canonical_57_db_38239_a_2_b_70_f_0_sgb3jqzifr"[], "__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_u6n7orankg" "__grizzle_qti"."delta_olds_canonical_57_db_38239_a_2_b_70_f_0_u6n7orankg"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_canonical_57_db_38239_a_2_b_70_f_0_shqvxcmw6m" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_change_revision_spheqhagrj" AS ("__delta_news_change_revision_fbibfu7ck3" "__grizzle_qti"."delta_news_change_revision_fbibfu7ck3"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_change_revision_spheqhagrj" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_choice_rename_fjdbnwtljg" AS ("__delta_news_choice_rename_im4xb6ngcq" "__grizzle_qti"."delta_news_choice_rename_im4xb6ngcq"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_choice_rename_fjdbnwtljg" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_content_json_yctrjzb6md" AS ("__delta_news_content_json_znisqoxmgb" "__grizzle_qti"."delta_news_content_json_znisqoxmgb"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_content_json_yctrjzb6md" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_content_raw_xml_hdgyv2fdhw" AS ("__delta_news_content_raw_xml_acirq3ifef" "__grizzle_qti"."delta_news_content_raw_xml_acirq3ifef"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_content_raw_xml_hdgyv2fdhw" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_current_change_yjblm2xw3t" AS ("__delta_news_current_change_exxytfssy2" "__grizzle_qti"."delta_news_current_change_exxytfssy2"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_current_change_yjblm2xw3t" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_declaration_name_uqxarggk7e" AS ("__delta_news_declaration_name_fsm3glzolq" "__grizzle_qti"."delta_news_declaration_name_fsm3glzolq"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_declaration_name_uqxarggk7e" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_document_key_usi3egiktx" AS ("__delta_news_document_key_z7w736pclc" "__grizzle_qti"."delta_news_document_key_z7w736pclc"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_document_key_usi3egiktx" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_document_metadata_5v3x4owmqd" AS ("__delta_news_document_metadata_gzmohysjrp" "__grizzle_qti"."delta_news_document_metadata_gzmohysjrp"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_document_metadata_5v3x4owmqd" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_document_reference_uhewgzp2qv" AS ("__delta_news_document_reference_37fpeux2jm" "__grizzle_qti"."delta_news_document_reference_37fpeux2jm"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_document_reference_uhewgzp2qv" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_document_version_5nsqmxp5wy" AS ("__delta_news_document_version_7bua2xallt" "__grizzle_qti"."delta_news_document_version_7bua2xallt"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_document_version_5nsqmxp5wy" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_feedback_a7nmfhac5z" AS ("__delta_news_feedback_xgthtizgos" "__grizzle_qti"."delta_news_feedback_xgthtizgos"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_feedback_a7nmfhac5z" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_feedback_question_withdrawn_bc57ivt3pu" AS ("__delta_news_feedback_question_withdrawn_btq2dvg6vg" "__grizzle_qti"."delta_news_feedback_question_withdrawn_btq2dvg6vg"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_feedback_question_withdrawn_bc57ivt3pu" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_gap_rename_5bvq3heno5" AS ("__delta_news_gap_rename_6vu25v7axg" "__grizzle_qti"."delta_news_gap_rename_6vu25v7axg"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_gap_rename_5bvq3heno5" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_interaction_3ev6ksd2xc" AS ("__delta_news_interaction_cywxf3r4tp" "__grizzle_qti"."delta_news_interaction_cywxf3r4tp"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_interaction_3ev6ksd2xc" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_item_mode_ttmwdjsutt" AS ("__delta_news_item_mode_wu6ew445fw" "__grizzle_qti"."delta_news_item_mode_wu6ew445fw"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_item_mode_ttmwdjsutt" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_item_ref_trait_y534j7cxkw" AS ("__delta_news_item_ref_trait_3ck65bj3gq" "__grizzle_qti"."delta_news_item_ref_trait_3ck65bj3gq"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_item_ref_trait_y534j7cxkw" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_item_ref_trait_item_feyfej7yg6" AS ("__delta_news_item_ref_trait_item_6wsqfcda2q" "__grizzle_qti"."delta_news_item_ref_trait_item_6wsqfcda2q"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_item_ref_trait_item_feyfej7yg6" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_json_slot_kbw3aecnkl" AS ("__delta_news_json_slot_h5bycorp6l" "__grizzle_qti"."delta_news_json_slot_h5bycorp6l"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_json_slot_kbw3aecnkl" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_live_entry_rujn35ojae" AS ("__delta_news_live_entry_k3rnk42o5z" "__grizzle_qti"."delta_news_live_entry_k3rnk42o5z"[], "__delta_olds_live_entry_dqe66lx6td" "__grizzle_qti"."delta_olds_live_entry_dqe66lx6td"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_live_entry_rujn35ojae" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_media_absent_urvxccicyj" AS ("__delta_news_media_absent_z26e6lhvde" "__grizzle_qti"."delta_news_media_absent_z26e6lhvde"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_media_absent_urvxccicyj" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_media_address_iskd7eavxn" AS ("__delta_news_media_address_hd5hj2hczs" "__grizzle_qti"."delta_news_media_address_hd5hj2hczs"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_media_address_iskd7eavxn" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_media_url_7ybor4yl4z" AS ("__delta_news_media_url_4ihmdaya66" "__grizzle_qti"."delta_news_media_url_4ihmdaya66"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_media_url_7ybor4yl4z" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_reference_target_oorazvbo2d" AS ("__delta_news_reference_target_qjhqqqjg7k" "__grizzle_qti"."delta_news_reference_target_qjhqqqjg7k"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_reference_target_oorazvbo2d" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_repaired_revision_tgna7oc5qd" AS ("__delta_news_repaired_revision_yuhjjlng4n" "__grizzle_qti"."delta_news_repaired_revision_yuhjjlng4n"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_repaired_revision_tgna7oc5qd" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_response_rename_dzap5gotop" AS ("__delta_news_response_rename_kvdbv7j4vh" "__grizzle_qti"."delta_news_response_rename_kvdbv7j4vh"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_response_rename_dzap5gotop" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_response_shape_ydh2e34ifp" AS ("__delta_news_response_shape_y2jchumdtl" "__grizzle_qti"."delta_news_response_shape_y2jchumdtl"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_response_shape_ydh2e34ifp" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_response_value_shift_pnnfdo7cwd" AS ("__delta_news_response_value_shift_672qkx45r3" "__grizzle_qti"."delta_news_response_value_shift_672qkx45r3"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_response_value_shift_pnnfdo7cwd" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_rubric_all_any_mh2b4humi5" AS ("__delta_news_rubric_all_any_co55wrjtvs" "__grizzle_qti"."delta_news_rubric_all_any_co55wrjtvs"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_rubric_all_any_mh2b4humi5" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_rubric_k_of_n_dc6dnur5t4" AS ("__delta_news_rubric_k_of_n_3fhar3ctdv" "__grizzle_qti"."delta_news_rubric_k_of_n_3fhar3ctdv"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_rubric_k_of_n_dc6dnur5t4" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_rubric_role_3d2ybk6uz5" AS ("__delta_news_rubric_role_qrv5upflkm" "__grizzle_qti"."delta_news_rubric_role_qrv5upflkm"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_rubric_role_3d2ybk6uz5" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_rubric_version_hq3fmntsmt" AS ("__delta_news_rubric_version_klyawcclsh" "__grizzle_qti"."delta_news_rubric_version_klyawcclsh"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_rubric_version_hq3fmntsmt" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_rubric_weight_nppc5bnvvw" AS ("__delta_news_rubric_weight_minpfttyv7" "__grizzle_qti"."delta_news_rubric_weight_minpfttyv7"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_rubric_weight_nppc5bnvvw" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_section_afztfs45qu" AS ("__delta_news_section_gv45podhlj" "__grizzle_qti"."delta_news_section_gv45podhlj"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_section_afztfs45qu" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_structure_attribute_akya3coyz3" AS ("__delta_news_structure_attribute_giaimncb23" "__grizzle_qti"."delta_news_structure_attribute_giaimncb23"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_structure_attribute_akya3coyz3" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_structure_rule_wr6m5qaciu" AS ("__delta_news_structure_rule_oj5dvdxtcz" "__grizzle_qti"."delta_news_structure_rule_oj5dvdxtcz"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_structure_rule_wr6m5qaciu" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_structure_section_sybxspdivt" AS ("__delta_news_structure_section_wq2ezal5ga" "__grizzle_qti"."delta_news_structure_section_wq2ezal5ga"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_structure_section_sybxspdivt" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_structured_test_part_qks7hqchif" AS ("__delta_news_structured_test_part_zfdukx5f4f" "__grizzle_qti"."delta_news_structured_test_part_zfdukx5f4f"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_structured_test_part_qks7hqchif" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_subsection_ydxyppau6u" AS ("__delta_news_subsection_tp4nakpvji" "__grizzle_qti"."delta_news_subsection_tp4nakpvji"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_subsection_ydxyppau6u" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_test_member_ptnbimrvsx" AS ("__delta_news_test_member_meoa5uqqh5" "__grizzle_qti"."delta_news_test_member_meoa5uqqh5"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_test_member_ptnbimrvsx" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_test_part_4jfeovr3be" AS ("__delta_news_test_part_ulsw55itqz" "__grizzle_qti"."delta_news_test_part_ulsw55itqz"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_test_part_4jfeovr3be" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_test_structure_cutcyzgq33" AS ("__delta_news_test_structure_pfkxcqgoca" "__grizzle_qti"."delta_news_test_structure_pfkxcqgoca"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_test_structure_cutcyzgq33" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_test_tools_lx5ju6my5f" AS ("__delta_news_test_tools_3kqvykt2xd" "__grizzle_qti"."delta_news_test_tools_3kqvykt2xd"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_test_tools_lx5ju6my5f" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_version_document_mjt3hg75ed" AS ("__delta_news_version_document_34gv4swpw5" "__grizzle_qti"."delta_news_version_document_34gv4swpw5"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_version_document_mjt3hg75ed" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_version_item_count_l3l5tvvfw7" AS ("__delta_news_version_item_count_opx5zo3qmm" "__grizzle_qti"."delta_news_version_item_count_opx5zo3qmm"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_version_item_count_l3l5tvvfw7" FROM PUBLIC;

CREATE TYPE "__grizzle_qti"."judge_netted_version_prompt_45x6cjw7ca" AS ("__delta_news_version_prompt_jrablcegnp" "__grizzle_qti"."delta_news_version_prompt_jrablcegnp"[]);

REVOKE ALL ON TYPE "__grizzle_qti"."judge_netted_version_prompt_45x6cjw7ca" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."borrow_escalating"("ids" bigint[], "exclusive" boolean[], "reserve" bigint, "bulk" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "taken_id" bigint;
  "taken_exclusive" boolean;
  "taken_ids" bigint[];
  "taken_modes" boolean[];
  "taken_place" bigint;
BEGIN
  "taken_ids" := '{}'::bigint[];
  "taken_modes" := '{}'::boolean[];
  FOR "taken_id", "taken_exclusive", "taken_place" IN WITH "r1"("c1", "c2", "c3", "c4") AS (SELECT ("ids")["r3"."c3"], ("exclusive")["r3"."c3"], "r3"."c3", ("ids")["r3"."c3"] & (-281474976710656)::bigint FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r3"("c3")), "r2"("c4", "c6", "c7", "c8") AS (SELECT "r4"."c4", "r4"."c6", "r4"."c7", ("r4"."c5" + 1::bigint) * "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 1::bigint ELSE 0::bigint END) OVER () <= "pg_catalog"."current_setting"('max_locks_per_transaction'::"pg_catalog"."text")::integer - "reserve" - COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer - "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 0::bigint ELSE "r4"."c5" END) OVER () FROM (SELECT "r5"."c4", "pg_catalog"."count"(*), "pg_catalog"."min"("r5"."c3"), "r5"."c4" = ANY ("bulk") AND NOT "r5"."c4" = ANY (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]) FROM "r1" AS "r5" GROUP BY "r5"."c4") AS "r4"("c4", "c5", "c6", "c7")) SELECT DISTINCT "r6"."c1", "r6"."c2", "r6"."c3" FROM (SELECT "r7"."c1", "r7"."c2", "r7"."c3" FROM (SELECT "r8"."c1", "r8"."c2", "r8"."c3" FROM "r1" AS "r8" JOIN "r2" AS "r9" ON "r9"."c4" = "r8"."c4" WHERE NOT "r9"."c7" OR "r9"."c8" OFFSET 0) AS "r7"("c1", "c2", "c3") UNION ALL SELECT "r10"."c1", "r10"."c2", "r10"."c3" FROM (SELECT "r11"."c4", NOT "r11"."c8", "r11"."c6" FROM "r2" AS "r11" WHERE "r11"."c7" OFFSET 0) AS "r10"("c1", "c2", "c3")) AS "r6"("c1", "c2", "c3") ORDER BY "r6"."c3", "r6"."c1" LOOP PERFORM CASE WHEN "taken_id" = "taken_id" & (-281474976710656)::bigint THEN CASE WHEN "taken_exclusive" THEN "pg_catalog"."pg_advisory_xact_lock"(('"__grizzle_qti"."ledger_head"'::"pg_catalog"."regclass")::integer, ("taken_id" >> 48 & 65535::bigint)::integer) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(('"__grizzle_qti"."ledger_head"'::"pg_catalog"."regclass")::integer, ("taken_id" >> 48 & 65535::bigint)::integer) END ELSE CASE WHEN "taken_exclusive" THEN "pg_catalog"."pg_advisory_xact_lock"("taken_id") ELSE "pg_catalog"."pg_advisory_xact_lock_shared"("taken_id") END END; "taken_ids" := "taken_ids" || "taken_id"; "taken_modes" := "taken_modes" || "taken_exclusive"; END LOOP;
  PERFORM "pg_catalog"."set_config"('grizzle.__borrow_held'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + "pg_catalog"."cardinality"("taken_ids"))::"pg_catalog"."text", true), "pg_catalog"."set_config"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || ARRAY(SELECT ("taken_ids")["r12"."c1"] FROM "pg_catalog"."generate_subscripts"("taken_ids", 1) AS "r12"("c1") WHERE NOT ("taken_modes")["r12"."c1"] AND ("taken_ids")["r12"."c1"] = ("taken_ids")["r12"."c1"] & (-281474976710656)::bigint ORDER BY "r12"."c1"))::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."borrow_escalating"(bigint[], boolean[], bigint, bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."now_moved"() RETURNS bigint
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."has_function_privilege"("pg_catalog"."current_setting"('session_authorization'::"pg_catalog"."text"), '"__grizzle_qti"."now"()'::"pg_catalog"."text", 'EXECUTE'::"pg_catalog"."text") AND "pg_catalog"."current_setting"('grizzle.clock'::"pg_catalog"."text", true) <> ''::"pg_catalog"."text" THEN IF NOT "pg_catalog"."current_setting"('grizzle.clock'::"pg_catalog"."text")::bigint BETWEEN (-211813488000000000)::bigint AND 9222425352054775806::bigint THEN RAISE EXCEPTION 'the moved clock''s instant grizzle.clock is outside the instants a clock holds' USING ERRCODE = '22008'::"pg_catalog"."text"; END IF; RETURN (("pg_catalog"."current_setting"('grizzle.clock'::"pg_catalog"."text")::bigint::"pg_catalog"."numeric" + 946684800000000::numeric))::bigint; END IF;
  RETURN ("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."now_moved"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."lock_protocol"() RETURNS "pg_catalog"."text"
LANGUAGE sql IMMUTABLE PARALLEL SAFE SECURITY INVOKER
RETURN '2fb575aab85e465fedb2a0ea6ce33705b246f07e4a6135e309b76ebcc8ce902d'::"pg_catalog"."text";

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."lock_protocol"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."claims"() RETURNS "pg_catalog"."text"
LANGUAGE plpgsql VOLATILE PARALLEL RESTRICTED SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN (SELECT "r1"."c1" FROM (SELECT CASE WHEN "pg_catalog"."left"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 64) = "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("r2"."__secret") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65), 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") THEN "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65) ELSE ''::"pg_catalog"."text" END FROM "__grizzle_qti"."sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1"));
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."claims"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."enter_claims"("key" "pg_catalog"."uuid", "document" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF NOT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__secret" = "key" FROM "__grizzle_qti"."sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1")), false) THEN RAISE EXCEPTION 'these claims are refused: the key is not this session''s secret, or no seal sealed it' USING ERRCODE = '28Z01'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."set_config"('grizzle.claims'::"pg_catalog"."text", "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("key") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "document", 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") || "document", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."enter_claims"("pg_catalog"."uuid", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."borrow_counts"("tables" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "held_schema" "pg_catalog"."text";
  "held_name" "pg_catalog"."text";
  "held_oid" bigint;
  "held_key" integer;
  "held_zero" boolean;
  "held_empty" boolean;
  "held_index" "pg_catalog"."text";
BEGIN
  FOR "held_schema", "held_name", "held_oid", "held_key" IN SELECT (SELECT "r2"."c1" FROM (SELECT "r3"."nspname"::"pg_catalog"."text" FROM "pg_catalog"."pg_namespace" AS "r3" WHERE "r3"."oid" = "r1"."relnamespace" OFFSET 0) AS "r2"("c1")), "r1"."relname"::"pg_catalog"."text", "r1"."oid"::bigint, "r1"."oid"::integer FROM "pg_catalog"."pg_class" AS "r1" WHERE "r1"."oid" = ANY ("tables") ORDER BY "r1"."oid" LOOP "held_empty" := CASE WHEN "held_oid" = ('"qti_content"."adaptive_pool_item"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."adaptive_pool_item" AS "r5" OFFSET 0) AS "r4") WHEN "held_oid" = ('"qti_content"."adaptive_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."adaptive_ref" AS "r7" OFFSET 0) AS "r6") WHEN "held_oid" = ('"qti_content"."adaptive_ref_target"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."adaptive_ref_target" AS "r9" OFFSET 0) AS "r8") WHEN "held_oid" = ('"qti_content"."adaptive_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."adaptive_section" AS "r11" OFFSET 0) AS "r10") WHEN "held_oid" = ('"qti_history"."body_content"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."body_content" AS "r13" OFFSET 0) AS "r12") WHEN "held_oid" = ('"qti_history"."body_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."body_slot" AS "r15" OFFSET 0) AS "r14") WHEN "held_oid" = ('"qti_history"."change_revision"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."change_revision" AS "r17" OFFSET 0) AS "r16") WHEN "held_oid" = ('"qti_content"."choice"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."choice" AS "r19" OFFSET 0) AS "r18") WHEN "held_oid" = ('"qti_history"."choice_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."choice_rename" AS "r21" OFFSET 0) AS "r20") WHEN "held_oid" = ('"qti_content"."content"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."content" AS "r23" OFFSET 0) AS "r22") WHEN "held_oid" = ('"qti_history"."content_json"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."content_json" AS "r25" OFFSET 0) AS "r24") WHEN "held_oid" = ('"qti_history"."content_raw_xml"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."content_raw_xml" AS "r27" OFFSET 0) AS "r26") WHEN "held_oid" = ('"qti_content"."custom_operator_call"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."custom_operator_call" AS "r29" OFFSET 0) AS "r28") WHEN "held_oid" = ('"qti_content"."custom_operator_definition"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."custom_operator_definition" AS "r31" OFFSET 0) AS "r30") WHEN "held_oid" = ('"qti_content"."custom_operator_operand"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."custom_operator_operand" AS "r33" OFFSET 0) AS "r32") WHEN "held_oid" = ('"qti_content"."declaration_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."declaration_name" AS "r35" OFFSET 0) AS "r34") WHEN "held_oid" = ('"qti_content"."digital_material"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."digital_material" AS "r37" OFFSET 0) AS "r36") WHEN "held_oid" = ('"qti_content"."document"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."document" AS "r39" OFFSET 0) AS "r38") WHEN "held_oid" = ('"qti_history"."document_change"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."document_change" AS "r41" OFFSET 0) AS "r40") WHEN "held_oid" = ('"qti_history"."document_key"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."document_key" AS "r43" OFFSET 0) AS "r42") WHEN "held_oid" = ('"qti_history"."document_metadata"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."document_metadata" AS "r45" OFFSET 0) AS "r44") WHEN "held_oid" = ('"qti_history"."document_owner"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."document_owner" AS "r47" OFFSET 0) AS "r46") WHEN "held_oid" = ('"qti_content"."document_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."document_reference" AS "r49" OFFSET 0) AS "r48") WHEN "held_oid" = ('"qti_history"."document_version"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."document_version" AS "r51" OFFSET 0) AS "r50") WHEN "held_oid" = ('"qti_history"."feedback"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."feedback" AS "r53" OFFSET 0) AS "r52") WHEN "held_oid" = ('"qti_history"."feedback_question"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."feedback_question" AS "r55" OFFSET 0) AS "r54") WHEN "held_oid" = ('"qti_history"."feedback_question_withdrawn"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."feedback_question_withdrawn" AS "r57" OFFSET 0) AS "r56") WHEN "held_oid" = ('"qti_history"."feedback_text"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."feedback_text" AS "r59" OFFSET 0) AS "r58") WHEN "held_oid" = ('"qti_history"."feedback_withdrawn"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."feedback_withdrawn" AS "r61" OFFSET 0) AS "r60") WHEN "held_oid" = ('"qti_content"."foreign_prefixed_read"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."foreign_prefixed_read" AS "r63" OFFSET 0) AS "r62") WHEN "held_oid" = ('"qti_history"."gap_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."gap_rename" AS "r65" OFFSET 0) AS "r64") WHEN "held_oid" = ('"qti_content"."interaction"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."interaction" AS "r67" OFFSET 0) AS "r66") WHEN "held_oid" = ('"qti_content"."interaction_expected_length"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."interaction_expected_length" AS "r69" OFFSET 0) AS "r68") WHEN "held_oid" = ('"qti_content"."interaction_expected_lines"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."interaction_expected_lines" AS "r71" OFFSET 0) AS "r70") WHEN "held_oid" = ('"qti_content"."item_mode"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."item_mode" AS "r73" OFFSET 0) AS "r72") WHEN "held_oid" = ('"qti_content"."item_ref_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."item_ref_section" AS "r75" OFFSET 0) AS "r74") WHEN "held_oid" = ('"qti_content"."item_ref_trait"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."item_ref_trait" AS "r77" OFFSET 0) AS "r76") WHEN "held_oid" = ('"qti_history"."json_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."json_slot" AS "r79" OFFSET 0) AS "r78") WHEN "held_oid" = ('"qti_history"."json_slot_media"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."json_slot_media" AS "r81" OFFSET 0) AS "r80") WHEN "held_oid" = ('"qti_content"."late_submission"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."late_submission" AS "r83" OFFSET 0) AS "r82") WHEN "held_oid" = ('"qti_content"."max_attempts"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."max_attempts" AS "r85" OFFSET 0) AS "r84") WHEN "held_oid" = ('"qti_content"."max_time"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."max_time" AS "r87" OFFSET 0) AS "r86") WHEN "held_oid" = ('"qti_content"."media"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."media" AS "r89" OFFSET 0) AS "r88") WHEN "held_oid" = ('"qti_history"."media_absent"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."media_absent" AS "r91" OFFSET 0) AS "r90") WHEN "held_oid" = ('"qti_history"."media_address"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."media_address" AS "r93" OFFSET 0) AS "r92") WHEN "held_oid" = ('"qti_history"."media_content_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."media_content_name" AS "r95" OFFSET 0) AS "r94") WHEN "held_oid" = ('"qti_history"."media_file"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."media_file" AS "r97" OFFSET 0) AS "r96") WHEN "held_oid" = ('"qti_content"."media_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."media_reference" AS "r99" OFFSET 0) AS "r98") WHEN "held_oid" = ('"qti_history"."media_url"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."media_url" AS "r101" OFFSET 0) AS "r100") WHEN "held_oid" = ('"qti_history"."metadata_facet"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."metadata_facet" AS "r103" OFFSET 0) AS "r102") WHEN "held_oid" = ('"qti_history"."metadata_string"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."metadata_string" AS "r105" OFFSET 0) AS "r104") WHEN "held_oid" = ('"qti_content"."min_time"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."min_time" AS "r107" OFFSET 0) AS "r106") WHEN "held_oid" = ('"qti_history"."module_path"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."module_path" AS "r109" OFFSET 0) AS "r108") WHEN "held_oid" = ('"qti_content"."normal_maximum"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."normal_maximum" AS "r111" OFFSET 0) AS "r110") WHEN "held_oid" = ('"qti_content"."operand_literal"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."operand_literal" AS "r113" OFFSET 0) AS "r112") WHEN "held_oid" = ('"qti_content"."operand_variable"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."operand_variable" AS "r115" OFFSET 0) AS "r114") WHEN "held_oid" = ('"qti_content"."outcome_external_scored"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."outcome_external_scored" AS "r117" OFFSET 0) AS "r116") WHEN "held_oid" = ('"qti_content"."outcome_hidden_from_candidate"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."outcome_hidden_from_candidate" AS "r119" OFFSET 0) AS "r118") WHEN "held_oid" = ('"qti_content"."package"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."package" AS "r121" OFFSET 0) AS "r120") WHEN "held_oid" = ('"qti_content"."package_manifest"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."package_manifest" AS "r123" OFFSET 0) AS "r122") WHEN "held_oid" = ('"qti_content"."packaged_reference"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."packaged_reference" AS "r125" OFFSET 0) AS "r124") WHEN "held_oid" = ('"qti_history"."put_attempt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."put_attempt" AS "r127" OFFSET 0) AS "r126") WHEN "held_oid" = ('"qti_history"."raw_xml_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."raw_xml_bytes" AS "r129" OFFSET 0) AS "r128") WHEN "held_oid" = ('"qti_history"."reference_target"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."reference_target" AS "r131" OFFSET 0) AS "r130") WHEN "held_oid" = ('"qti_history"."repaired_revision"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."repaired_revision" AS "r133" OFFSET 0) AS "r132") WHEN "held_oid" = ('"qti_history"."response_rename"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."response_rename" AS "r135" OFFSET 0) AS "r134") WHEN "held_oid" = ('"qti_history"."response_shape"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."response_shape" AS "r137" OFFSET 0) AS "r136") WHEN "held_oid" = ('"qti_history"."response_value_shift"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."response_value_shift" AS "r139" OFFSET 0) AS "r138") WHEN "held_oid" = ('"qti_history"."revision_floor"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."revision_floor" AS "r141" OFFSET 0) AS "r140") WHEN "held_oid" = ('"qti_rubrics"."rubric_all_any"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_all_any" AS "r143" OFFSET 0) AS "r142") WHEN "held_oid" = ('"qti_rubrics"."rubric_applied"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_applied" AS "r145" OFFSET 0) AS "r144") WHEN "held_oid" = ('"qti_content"."rubric_block_view"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."rubric_block_view" AS "r147" OFFSET 0) AS "r146") WHEN "held_oid" = ('"qti_rubrics"."rubric_cap"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_cap" AS "r149" OFFSET 0) AS "r148") WHEN "held_oid" = ('"qti_rubrics"."rubric_criterion"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_criterion" AS "r151" OFFSET 0) AS "r150") WHEN "held_oid" = ('"qti_rubrics"."rubric_k_of_n"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_k_of_n" AS "r153" OFFSET 0) AS "r152") WHEN "held_oid" = ('"qti_rubrics"."rubric_role"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_role" AS "r155" OFFSET 0) AS "r154") WHEN "held_oid" = ('"qti_rubrics"."rubric_use"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_use" AS "r157" OFFSET 0) AS "r156") WHEN "held_oid" = ('"qti_rubrics"."rubric_version"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_version" AS "r159" OFFSET 0) AS "r158") WHEN "held_oid" = ('"qti_rubrics"."rubric_weight"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_rubrics"."rubric_weight" AS "r161" OFFSET 0) AS "r160") WHEN "held_oid" = ('"qti_content"."scope"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."scope" AS "r163" OFFSET 0) AS "r162") WHEN "held_oid" = ('"qti_content"."scorer_rubric"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."scorer_rubric" AS "r165" OFFSET 0) AS "r164") WHEN "held_oid" = ('"qti_content"."section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."section" AS "r167" OFFSET 0) AS "r166") WHEN "held_oid" = ('"qti_content"."section_shuffle"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."section_shuffle" AS "r169" OFFSET 0) AS "r168") WHEN "held_oid" = ('"qti_content"."session_control"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."session_control" AS "r171" OFFSET 0) AS "r170") WHEN "held_oid" = ('"qti_history"."source_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."source_bytes" AS "r173" OFFSET 0) AS "r172") WHEN "held_oid" = ('"qti_history"."source_slot"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."source_slot" AS "r175" OFFSET 0) AS "r174") WHEN "held_oid" = ('"qti_history"."structure_attribute"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."structure_attribute" AS "r177" OFFSET 0) AS "r176") WHEN "held_oid" = ('"qti_history"."structure_item_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."structure_item_ref" AS "r179" OFFSET 0) AS "r178") WHEN "held_oid" = ('"qti_history"."structure_nested_ref"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."structure_nested_ref" AS "r181" OFFSET 0) AS "r180") WHEN "held_oid" = ('"qti_history"."structure_outcome"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."structure_outcome" AS "r183" OFFSET 0) AS "r182") WHEN "held_oid" = ('"qti_history"."structure_part"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."structure_part" AS "r185" OFFSET 0) AS "r184") WHEN "held_oid" = ('"qti_history"."structure_rule"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."structure_rule" AS "r187" OFFSET 0) AS "r186") WHEN "held_oid" = ('"qti_history"."structure_section"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."structure_section" AS "r189" OFFSET 0) AS "r188") WHEN "held_oid" = ('"qti_content"."subsection"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."subsection" AS "r191" OFFSET 0) AS "r190") WHEN "held_oid" = ('"qti_content"."test_identifier"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."test_identifier" AS "r193" OFFSET 0) AS "r192") WHEN "held_oid" = ('"qti_content"."test_member"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."test_member" AS "r195" OFFSET 0) AS "r194") WHEN "held_oid" = ('"qti_content"."test_part"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."test_part" AS "r197" OFFSET 0) AS "r196") WHEN "held_oid" = ('"qti_content"."test_part_title"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."test_part_title" AS "r199" OFFSET 0) AS "r198") WHEN "held_oid" = ('"qti_content"."test_root"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."test_root" AS "r201" OFFSET 0) AS "r200") WHEN "held_oid" = ('"qti_history"."test_structure"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."test_structure" AS "r203" OFFSET 0) AS "r202") WHEN "held_oid" = ('"qti_history"."test_tool"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."test_tool" AS "r205" OFFSET 0) AS "r204") WHEN "held_oid" = ('"qti_history"."test_tools"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."test_tools" AS "r207" OFFSET 0) AS "r206") WHEN "held_oid" = ('"qti_history"."title_bytes"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."title_bytes" AS "r209" OFFSET 0) AS "r208") WHEN "held_oid" = ('"qti_content"."typed_declaration_name"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."typed_declaration_name" AS "r211" OFFSET 0) AS "r210") WHEN "held_oid" = ('"qti_content"."uncounting_end_attempt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."uncounting_end_attempt" AS "r213" OFFSET 0) AS "r212") WHEN "held_oid" = ('"qti_content"."undeliverable_test"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."undeliverable_test" AS "r215" OFFSET 0) AS "r214") WHEN "held_oid" = ('"qti_content"."unlimited_attempts"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_content"."unlimited_attempts" AS "r217" OFFSET 0) AS "r216") WHEN "held_oid" = ('"qti_history"."version_document"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_document" AS "r219" OFFSET 0) AS "r218") WHEN "held_oid" = ('"qti_history"."version_interaction"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_interaction" AS "r221" OFFSET 0) AS "r220") WHEN "held_oid" = ('"qti_history"."version_item_count"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_item_count" AS "r223" OFFSET 0) AS "r222") WHEN "held_oid" = ('"qti_history"."version_item_type"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_item_type" AS "r225" OFFSET 0) AS "r224") WHEN "held_oid" = ('"qti_history"."version_json"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_json" AS "r227" OFFSET 0) AS "r226") WHEN "held_oid" = ('"qti_history"."version_listing"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_listing" AS "r229" OFFSET 0) AS "r228") WHEN "held_oid" = ('"qti_history"."version_prompt"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_prompt" AS "r231" OFFSET 0) AS "r230") WHEN "held_oid" = ('"qti_history"."version_raw_xml"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_raw_xml" AS "r233" OFFSET 0) AS "r232") WHEN "held_oid" = ('"qti_history"."version_repair"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_repair" AS "r235" OFFSET 0) AS "r234") WHEN "held_oid" = ('"qti_history"."version_sent"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_sent" AS "r237" OFFSET 0) AS "r236") WHEN "held_oid" = ('"qti_history"."version_test_mode"'::"pg_catalog"."regclass")::bigint THEN NOT EXISTS (SELECT FROM (SELECT FROM "qti_history"."version_test_mode" AS "r239" OFFSET 0) AS "r238") ELSE false END; "held_zero" := (SELECT "r240"."c1" FROM (SELECT "r241"."reltuples" = 0::real FROM "pg_catalog"."pg_class" AS "r241" WHERE "r241"."oid" = "held_oid" OFFSET 0) AS "r240"("c1")); IF "held_zero" OR "held_empty" THEN IF "pg_catalog"."pg_try_advisory_xact_lock"(1259, "held_key") THEN PERFORM "pg_catalog"."pg_restore_relation_stats"('schemaname'::"pg_catalog"."text", "held_schema", 'relname'::"pg_catalog"."text", "held_name", 'reltuples'::"pg_catalog"."text", '-1'::real); FOR "held_index" IN SELECT "r242"."relname"::"pg_catalog"."text" FROM "pg_catalog"."pg_class" AS "r242" WHERE "r242"."reltuples" = 0::real AND EXISTS (SELECT FROM (SELECT FROM "pg_catalog"."pg_index" AS "r244" WHERE "r244"."indexrelid" = "r242"."oid" AND "r244"."indrelid" = "held_oid" AND "r244"."indpred" IS NOT NULL OFFSET 0) AS "r243") ORDER BY "r242"."oid" LOOP PERFORM "pg_catalog"."pg_restore_relation_stats"('schemaname'::"pg_catalog"."text", "held_schema", 'relname'::"pg_catalog"."text", "held_index", 'reltuples'::"pg_catalog"."text", '-1'::real); END LOOP; ELSE PERFORM "pg_catalog"."pg_advisory_lock_shared"(1259, "held_key"); PERFORM "pg_catalog"."pg_advisory_unlock_shared"(1259, "held_key"); PERFORM "__grizzle_qti"."borrow_counts"(ARRAY(SELECT "held_oid")); END IF; END IF; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."borrow_counts"(bigint[]) FROM PUBLIC;

COMMENT ON TYPE "__grizzle_qti"."delta_news_canonical_57_db_38239_a_2_b_70_f_0_sgb3jqzifr" IS 'delta of news of __canonical_57db38239a2b70f0';

COMMENT ON TYPE "__grizzle_qti"."delta_olds_canonical_57_db_38239_a_2_b_70_f_0_u6n7orankg" IS 'delta of olds of __canonical_57db38239a2b70f0';

COMMENT ON TYPE "__grizzle_qti"."delta_news_change_revision_fbibfu7ck3" IS 'delta of news of ChangeRevision';

COMMENT ON TYPE "__grizzle_qti"."delta_news_choice_rename_im4xb6ngcq" IS 'delta of news of ChoiceRename';

COMMENT ON TYPE "__grizzle_qti"."delta_news_content_json_znisqoxmgb" IS 'delta of news of ContentJson';

COMMENT ON TYPE "__grizzle_qti"."delta_news_content_raw_xml_acirq3ifef" IS 'delta of news of ContentRawXml';

COMMENT ON TYPE "__grizzle_qti"."delta_news_current_change_exxytfssy2" IS 'delta of news of CurrentChange';

COMMENT ON TYPE "__grizzle_qti"."delta_news_declaration_name_fsm3glzolq" IS 'delta of news of DeclarationName';

COMMENT ON TYPE "__grizzle_qti"."delta_news_document_kr7pkvr7gf" IS 'delta of news of Document';

COMMENT ON TYPE "__grizzle_qti"."delta_news_document_change_turqrnu6gn" IS 'delta of news of DocumentChange';

COMMENT ON TYPE "__grizzle_qti"."delta_news_document_key_z7w736pclc" IS 'delta of news of DocumentKey';

COMMENT ON TYPE "__grizzle_qti"."delta_news_document_metadata_gzmohysjrp" IS 'delta of news of DocumentMetadata';

COMMENT ON TYPE "__grizzle_qti"."delta_news_document_owner_pojwb7d3gy" IS 'delta of news of DocumentOwner';

COMMENT ON TYPE "__grizzle_qti"."delta_news_document_reference_37fpeux2jm" IS 'delta of news of DocumentReference';

COMMENT ON TYPE "__grizzle_qti"."delta_news_document_version_7bua2xallt" IS 'delta of news of DocumentVersion';

COMMENT ON TYPE "__grizzle_qti"."delta_news_feedback_xgthtizgos" IS 'delta of news of Feedback';

COMMENT ON TYPE "__grizzle_qti"."delta_news_feedback_question_ya4xrorntj" IS 'delta of news of FeedbackQuestion';

COMMENT ON TYPE "__grizzle_qti"."delta_news_feedback_question_withdrawn_btq2dvg6vg" IS 'delta of news of FeedbackQuestionWithdrawn';

COMMENT ON TYPE "__grizzle_qti"."delta_news_feedback_withdrawn_3ljapyrymq" IS 'delta of news of FeedbackWithdrawn';

COMMENT ON TYPE "__grizzle_qti"."delta_news_gap_rename_6vu25v7axg" IS 'delta of news of GapRename';

COMMENT ON TYPE "__grizzle_qti"."delta_news_interaction_cywxf3r4tp" IS 'delta of news of Interaction';

COMMENT ON TYPE "__grizzle_qti"."delta_news_item_mode_wu6ew445fw" IS 'delta of news of ItemMode';

COMMENT ON TYPE "__grizzle_qti"."delta_news_item_ref_trait_3ck65bj3gq" IS 'delta of news of ItemRefTrait';

COMMENT ON TYPE "__grizzle_qti"."delta_news_item_ref_trait_item_6wsqfcda2q" IS 'delta of news of ItemRefTraitItem';

COMMENT ON TYPE "__grizzle_qti"."delta_news_item_trait_zgowjflk67" IS 'delta of news of ItemTrait';

COMMENT ON TYPE "__grizzle_qti"."delta_olds_item_trait_uctpze7j6g" IS 'delta of olds of ItemTrait';

COMMENT ON TYPE "__grizzle_qti"."delta_news_json_slot_h5bycorp6l" IS 'delta of news of JsonSlot';

COMMENT ON TYPE "__grizzle_qti"."delta_news_live_entry_k3rnk42o5z" IS 'delta of news of LiveEntry';

COMMENT ON TYPE "__grizzle_qti"."delta_olds_live_entry_dqe66lx6td" IS 'delta of olds of LiveEntry';

COMMENT ON TYPE "__grizzle_qti"."delta_news_media_absent_z26e6lhvde" IS 'delta of news of MediaAbsent';

COMMENT ON TYPE "__grizzle_qti"."delta_news_media_address_hd5hj2hczs" IS 'delta of news of MediaAddress';

COMMENT ON TYPE "__grizzle_qti"."delta_news_media_url_4ihmdaya66" IS 'delta of news of MediaUrl';

COMMENT ON TYPE "__grizzle_qti"."delta_news_metadata_facet_umifmy7fz3" IS 'delta of news of MetadataFacet';

COMMENT ON TYPE "__grizzle_qti"."delta_news_reference_target_qjhqqqjg7k" IS 'delta of news of ReferenceTarget';

COMMENT ON TYPE "__grizzle_qti"."delta_news_repaired_revision_yuhjjlng4n" IS 'delta of news of RepairedRevision';

COMMENT ON TYPE "__grizzle_qti"."delta_news_response_rename_kvdbv7j4vh" IS 'delta of news of ResponseRename';

COMMENT ON TYPE "__grizzle_qti"."delta_news_response_shape_y2jchumdtl" IS 'delta of news of ResponseShape';

COMMENT ON TYPE "__grizzle_qti"."delta_news_response_value_shift_672qkx45r3" IS 'delta of news of ResponseValueShift';

COMMENT ON TYPE "__grizzle_qti"."delta_news_rubric_all_any_co55wrjtvs" IS 'delta of news of RubricAllAny';

COMMENT ON TYPE "__grizzle_qti"."delta_news_rubric_k_of_n_3fhar3ctdv" IS 'delta of news of RubricKOfN';

COMMENT ON TYPE "__grizzle_qti"."delta_news_rubric_role_qrv5upflkm" IS 'delta of news of RubricRole';

COMMENT ON TYPE "__grizzle_qti"."delta_news_rubric_version_klyawcclsh" IS 'delta of news of RubricVersion';

COMMENT ON TYPE "__grizzle_qti"."delta_news_rubric_weight_minpfttyv7" IS 'delta of news of RubricWeight';

COMMENT ON TYPE "__grizzle_qti"."delta_news_section_gv45podhlj" IS 'delta of news of Section';

COMMENT ON TYPE "__grizzle_qti"."delta_news_structure_attribute_giaimncb23" IS 'delta of news of StructureAttribute';

COMMENT ON TYPE "__grizzle_qti"."delta_news_structure_rule_oj5dvdxtcz" IS 'delta of news of StructureRule';

COMMENT ON TYPE "__grizzle_qti"."delta_news_structure_section_wq2ezal5ga" IS 'delta of news of StructureSection';

COMMENT ON TYPE "__grizzle_qti"."delta_news_structured_test_part_zfdukx5f4f" IS 'delta of news of StructuredTestPart';

COMMENT ON TYPE "__grizzle_qti"."delta_news_structured_test_section_zgjcwpf2jy" IS 'delta of news of StructuredTestSection';

COMMENT ON TYPE "__grizzle_qti"."delta_olds_structured_test_section_up2t4vxxod" IS 'delta of olds of StructuredTestSection';

COMMENT ON TYPE "__grizzle_qti"."delta_news_subsection_tp4nakpvji" IS 'delta of news of Subsection';

COMMENT ON TYPE "__grizzle_qti"."delta_news_test_member_meoa5uqqh5" IS 'delta of news of TestMember';

COMMENT ON TYPE "__grizzle_qti"."delta_news_test_part_ulsw55itqz" IS 'delta of news of TestPart';

COMMENT ON TYPE "__grizzle_qti"."delta_news_test_structure_pfkxcqgoca" IS 'delta of news of TestStructure';

COMMENT ON TYPE "__grizzle_qti"."delta_news_test_tools_3kqvykt2xd" IS 'delta of news of TestTools';

COMMENT ON TYPE "__grizzle_qti"."delta_news_typed_declaration_name_esjuovraqs" IS 'delta of news of TypedDeclarationName';

COMMENT ON TYPE "__grizzle_qti"."delta_news_version_document_34gv4swpw5" IS 'delta of news of VersionDocument';

COMMENT ON TYPE "__grizzle_qti"."delta_news_version_item_count_opx5zo3qmm" IS 'delta of news of VersionItemCount';

COMMENT ON TYPE "__grizzle_qti"."delta_news_version_item_type_qunxrgjzl7" IS 'delta of news of VersionItemType';

COMMENT ON TYPE "__grizzle_qti"."delta_news_version_prompt_jrablcegnp" IS 'delta of news of VersionPrompt';

COMMENT ON TYPE "__grizzle_qti"."delta_news_version_test_mode_klzcvebdt2" IS 'delta of news of VersionTestMode';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_canonical_57_db_38239_a_2_b_70_f_0_shqvxcmw6m" IS 'the netted deltas of __canonical_57db38239a2b70f0 its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_change_revision_spheqhagrj" IS 'the netted deltas of ChangeRevision its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_choice_rename_fjdbnwtljg" IS 'the netted deltas of ChoiceRename its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_content_json_yctrjzb6md" IS 'the netted deltas of ContentJson its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_content_raw_xml_hdgyv2fdhw" IS 'the netted deltas of ContentRawXml its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_current_change_yjblm2xw3t" IS 'the netted deltas of CurrentChange its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_declaration_name_uqxarggk7e" IS 'the netted deltas of DeclarationName its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_document_key_usi3egiktx" IS 'the netted deltas of DocumentKey its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_document_metadata_5v3x4owmqd" IS 'the netted deltas of DocumentMetadata its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_document_reference_uhewgzp2qv" IS 'the netted deltas of DocumentReference its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_document_version_5nsqmxp5wy" IS 'the netted deltas of DocumentVersion its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_feedback_a7nmfhac5z" IS 'the netted deltas of Feedback its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_feedback_question_withdrawn_bc57ivt3pu" IS 'the netted deltas of FeedbackQuestionWithdrawn its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_gap_rename_5bvq3heno5" IS 'the netted deltas of GapRename its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_interaction_3ev6ksd2xc" IS 'the netted deltas of Interaction its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_item_mode_ttmwdjsutt" IS 'the netted deltas of ItemMode its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_item_ref_trait_y534j7cxkw" IS 'the netted deltas of ItemRefTrait its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_item_ref_trait_item_feyfej7yg6" IS 'the netted deltas of ItemRefTraitItem its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_json_slot_kbw3aecnkl" IS 'the netted deltas of JsonSlot its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_live_entry_rujn35ojae" IS 'the netted deltas of LiveEntry its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_media_absent_urvxccicyj" IS 'the netted deltas of MediaAbsent its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_media_address_iskd7eavxn" IS 'the netted deltas of MediaAddress its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_media_url_7ybor4yl4z" IS 'the netted deltas of MediaUrl its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_reference_target_oorazvbo2d" IS 'the netted deltas of ReferenceTarget its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_repaired_revision_tgna7oc5qd" IS 'the netted deltas of RepairedRevision its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_response_rename_dzap5gotop" IS 'the netted deltas of ResponseRename its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_response_shape_ydh2e34ifp" IS 'the netted deltas of ResponseShape its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_response_value_shift_pnnfdo7cwd" IS 'the netted deltas of ResponseValueShift its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_rubric_all_any_mh2b4humi5" IS 'the netted deltas of RubricAllAny its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_rubric_k_of_n_dc6dnur5t4" IS 'the netted deltas of RubricKOfN its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_rubric_role_3d2ybk6uz5" IS 'the netted deltas of RubricRole its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_rubric_version_hq3fmntsmt" IS 'the netted deltas of RubricVersion its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_rubric_weight_nppc5bnvvw" IS 'the netted deltas of RubricWeight its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_section_afztfs45qu" IS 'the netted deltas of Section its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_structure_attribute_akya3coyz3" IS 'the netted deltas of StructureAttribute its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_structure_rule_wr6m5qaciu" IS 'the netted deltas of StructureRule its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_structure_section_sybxspdivt" IS 'the netted deltas of StructureSection its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_structured_test_part_qks7hqchif" IS 'the netted deltas of StructuredTestPart its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_subsection_ydxyppau6u" IS 'the netted deltas of Subsection its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_test_member_ptnbimrvsx" IS 'the netted deltas of TestMember its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_test_part_4jfeovr3be" IS 'the netted deltas of TestPart its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_test_structure_cutcyzgq33" IS 'the netted deltas of TestStructure its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_test_tools_lx5ju6my5f" IS 'the netted deltas of TestTools its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_version_document_mjt3hg75ed" IS 'the netted deltas of VersionDocument its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_version_item_count_l3l5tvvfw7" IS 'the netted deltas of VersionItemCount its netting returns to the one rule judge part that reads them';

COMMENT ON TYPE "__grizzle_qti"."judge_netted_version_prompt_45x6cjw7ca" IS 'the netted deltas of VersionPrompt its netting returns to the one rule judge part that reads them';
