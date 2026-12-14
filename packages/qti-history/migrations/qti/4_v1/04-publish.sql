SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti_content" FROM :"qti__loader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti_content" FROM :"qti__metadata_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti_content" FROM :"qti__reader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti_content" FROM :"qti__scan_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti_content" FROM :"qti__writer_app";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."text_lnwt7qfxxr"[], "qti_content"."document_root"[]) TO :"qti__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."package_founding_founded_uglgseygrj"("pg_catalog"."bytea"), "__grizzle_qti"."rubric_version_founding_founded_rd34t4necw"("pg_catalog"."text", bigint), "__grizzle_qti"."timeback_raw_xml_founding_founded_ks6dgqix4s"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_title_founding_founded_gdsfwnq5hs"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_content_founding_founded_rc7l7r3qd2"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_source_founding_founded_hbqzs6owxk"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_media_founding_founded_hkyrqmoy44"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_body_founding_founded_bcssx4icr6"("pg_catalog"."bytea") TO :"qti__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."text_lnwt7qfxxr"[], "qti_content"."document_root"[]) TO :"qti__metadata";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."text_lnwt7qfxxr"[], "qti_content"."document_root"[]) TO :"qti__writer";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."package_founding_founded_uglgseygrj"("pg_catalog"."bytea"), "__grizzle_qti"."rubric_version_founding_founded_rd34t4necw"("pg_catalog"."text", bigint), "__grizzle_qti"."timeback_raw_xml_founding_founded_ks6dgqix4s"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_title_founding_founded_gdsfwnq5hs"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_content_founding_founded_rc7l7r3qd2"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_source_founding_founded_hbqzs6owxk"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_media_founding_founded_hkyrqmoy44"("pg_catalog"."bytea"), "__grizzle_qti"."timeback_body_founding_founded_bcssx4icr6"("pg_catalog"."bytea") TO :"qti__writer";

DROP FUNCTION "qti_content"."__judge_section_vkswhfkmxy"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_structured_test_section_7hf62eh3nz"("qti_content"."__delta_news_section_cvm6djjb4d"[], "qti_content"."__delta_news_subsection_nj5fqzxaff"[], "qti_content"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_structured_test_section_ufpio7hznk"("qti_content"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_structured_test_part_qg7jiw2fh4"("qti_content"."__delta_news_test_part_ff7t7z2bdl"[], "qti_content"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_structured_test_part_hdlagaohtb"("qti_content"."__delta_news_test_structure_mzqpy7to75"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_feedback_question_xn6m3ux7ab"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_question_feedback_mrk5impbyc"("qti_content"."__delta_news_feedback_question_withdrawn_vet7nd3ktx"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_question_feedback_fveg5voiwm"("qti_content"."__delta_news_feedback_question_m7iuvpkr2t"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_owner_bdowux65gj"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_owner_eyp5eibco3"("qti_content"."__delta_olds_live_entry_pltwxx5bz6"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_owner_kmhteirmaj"("qti_content"."__delta_news_document_owner_4r6abw5oxx"[], "qti_content"."__delta_news_live_entry_mtf4yy4v45"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_feedback_kya3iwdjkg"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_feedback_4lz64t7ddz"("qti_content"."__delta_news_feedback_withdrawn_m3puyayezw"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_feedback_7miv4pffx2"("qti_content"."__delta_news_feedback_a4o5vnjoas"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_facet_h74x5vitj3"("qti_content"."__delta_olds_live_entry_pltwxx5bz6"[], "qti_content"."__delta_olds_live_entry_pltwxx5bz6"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_facet_lfxbtlrwss"("qti_content"."__delta_news_live_entry_mtf4yy4v45"[], "qti_content"."__delta_news_metadata_facet_ubsi5uhnd2"[], "qti_content"."__delta_news_metadata_facet_ubsi5uhnd2"[], "qti_content"."__delta_news_version_item_type_36hculkjbr"[], "qti_content"."__delta_news_version_test_mode_trwj2kh7e4"[], "qti_content"."__delta_news_version_test_mode_trwj2kh7e4"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_change_revision_wukdxmopk3"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_entry_nuzqlrr7d2"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_live_entry_en7owode37"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_canonical_57_db_38239_a_2_b_70_f_0_2bmrrnuvzz"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_item_trait_pir3yvlgkk"("qti_content"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks"[], "qti_content"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr"[], "qti_content"."__delta_news_document_grfc5wfno2"[], "qti_content"."__delta_news_interaction_45utnirmww"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_typed_declaration_name_onpuo25nis"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_item_trait_b77bqdoe2m"("qti_content"."__delta_news_document_grfc5wfno2"[], "qti_content"."__delta_news_interaction_45utnirmww"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_item_mode_ccnoizxnwp"[], "qti_content"."__delta_news_typed_declaration_name_onpuo25nis"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_ref_trait_b5556yh3r2"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_item_ref_trait_item_7462zuir4n"("qti_content"."__delta_news_item_ref_trait_eljrgrnr2l"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_item_ref_trait_item_f2znyrmtkh"("qti_content"."__delta_news_item_ref_trait_eljrgrnr2l"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_current_change_5fo57krmwu"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_current_change_np7bqtksvn"("qti_content"."__delta_news_change_revision_e3yl2lbp4q"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_typed_declaration_name_j5thkav7bq"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_brmpjwszkl"("qti_content"."__delta_news_typed_declaration_name_onpuo25nis"[]) RESTRICT;

DROP FUNCTION "qti_content"."__upkeep_canonical_57_db_38239_a_2_b_70_f_0_nw76mn56rf"("qti_content"."__delta_news_typed_declaration_name_onpuo25nis"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_version_test_mode_slk3qqzbux"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_prompt_rsn2kjiu43"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_version_prompt_yyt7on2scf"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_version_item_type_kjmjbfnb56"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_item_count_2vn32uzxpo"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_version_item_count_bbwnadh3od"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_document_fj7unztk2x"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_version_document_aenhffpyl3"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_typed_declaration_name_crufusg4uw"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_test_tools_drh4zucdaw"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_test_tools_p2h4itssbi"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_test_structure_ry5vepklps"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_test_part_2lgn26u2wi"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_test_member_g5kfq4d57z"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_test_member_vti2usgowk"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_subsection_rp3b3s2qug"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_structured_test_section_kim6ikhmod"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_structured_test_part_fx2xwxqalo"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_structured_test_part_pztbk2v6hw"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_section_2a76usfufa"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_structure_section_mv4kazwvo6"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_rule_qbrgmeeaqh"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_structure_rule_qfiwcbfto7"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_attribute_trmbdnofuj"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_structure_attribute_rcuthctrg4"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_section_h22ol5eh5p"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_weight_xus4ipdsxw"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_rubric_weight_lcjffgtg2t"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_version_fzkhwrtnct"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_rubric_version_bcap6xjlw5"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_role_odeztdqauv"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_rubric_role_wygk5ctlb4"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_k_of_n_gwfnwjzpp3"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_rubric_k_of_n_aluq5odyhl"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_all_any_k6n7ruplwh"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_rubric_all_any_lyvtw45qqy"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_response_value_shift_esy3chck2v"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_response_value_shift_w7yddbzvmr"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_response_shape_yzr6uqtrkq"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_response_shape_nx7mbuvz33"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_response_rename_u2qafqt2fn"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_response_rename_6y6ointd6p"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_repaired_revision_zmnp644x4q"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_repaired_revision_op75skmcva"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_reference_target_if66vihfww"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_reference_target_ncfjowip2r"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_metadata_facet_pd2rrwcpz4"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_media_url_busjpq27l4"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_media_url_5pviugmuqo"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_media_address_efi3oayak7"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_media_address_mahkgzc56i"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_media_absent_bfn7j7q3ep"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_media_absent_4skenhbagh"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_live_entry_qpkh6zz5wo"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_json_slot_r3fja4jwq4"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_json_slot_iktfgh5v7m"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_item_trait_3y5gv2yks4"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_ref_trait_item_hxditfibmp"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_item_ref_trait_item_7j7pf7m7tc"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_item_ref_trait_6fm37rkqqr"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_item_mode_wmrdnnyoo6"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_interaction_hrn76l5vrd"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_gap_rename_asf2rr3cyk"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_gap_rename_5buwosaz3h"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_feedback_withdrawn_njuirwk4jy"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_feedback_question_withdrawn_7ozzjjpah3"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_feedback_question_6xtpnslio5"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_feedback_qi6et2adkz"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_version_x534f562c6"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_document_version_2vub5yllby"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_reference_cmekvg6yqd"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_document_reference_ad2xpjafrv"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_document_owner_alenekst6e"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_metadata_t4r6qebp7e"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_document_metadata_5p22xmt7vp"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_key_bszie3tgxm"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_document_key_c7cok2fu4d"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_document_change_c7aiyfhnf2"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_document_nprfjjak7x"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_declaration_name_zzw33nurdx"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_declaration_name_pqlzkbprzm"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_current_change_tneu6vngtw"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_current_change_yzjjwkaeo5"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_content_raw_xml_w74lxyjpjz"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_content_raw_xml_djgryomkjz"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_content_json_fgtqrfgdxb"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_content_json_j6wz7vz6jd"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_choice_rename_foyyid3vf7"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_choice_rename_hlgxu54mzn"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_change_revision_xnvvlrqrm6"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_net_canonical_57_db_38239_a_2_b_70_f_0_z55dgzwwaf"() RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_test_mode_nkekjy2ehq"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_item_type_amy4eic3pd"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structured_test_section_em2tooaqlp"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_metadata_facet_agzidvh5oz"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_trait_lj6mczm5vd"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_trait_nirmpjzalg"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_feedback_withdrawn_j3kz43im4u"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_feedback_question_yacinp2wfq"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_owner_ugu7ukjjpk"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_change_kh2tkbfvpm"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_sqzas4hvkx"(bigint[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_withdrawn_question_feedback_in_feedback_zobhe3ohaw"("qti_content"."__delta_news_feedback_withdrawn_m3puyayezw"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_withdrawn_question_feedback_in_feedback_4u2rzuqh5q"("qti_content"."__delta_news_feedback_question_m7iuvpkr2t"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_test_mode_in_version_document_pugq4sjlkr"("qti_content"."__delta_news_version_test_mode_trwj2kh7e4"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_prompt_in_version_document_fi5pmombml"("qti_content"."__delta_news_version_prompt_e7jhmbgdpy"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_item_type_in_version_document_fhwhpniv6h"("qti_content"."__delta_news_version_item_type_36hculkjbr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_item_count_in_version_document_gdzg2coi3b"("qti_content"."__delta_news_version_item_count_di574pe22n"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_document_in_document_version_b7cpe7duwo"("qti_content"."__delta_news_version_document_ssljzspt5c"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_document_kind_in_version_item_count_345adnb5a5"("qti_content"."__delta_news_version_document_ssljzspt5c"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_document_kind_in_version_item_type_345g7z4v5x"("qti_content"."__delta_news_version_document_ssljzspt5c"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_document_kind_in_version_hlgbin7tui"("qti_content"."__delta_news_version_document_ssljzspt5c"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_test_tools_in_document_change_haeaocuqns"("qti_content"."__delta_news_test_tools_heymrqnsll"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structured_test_section_in_structure_oxtfmvvjv2"("qti_content"."__delta_news_structured_test_section_gd6k3engqa"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structured_test_part_in_structure_part_2ypuewi4xj"("qti_content"."__delta_news_structured_test_part_xe3wbtu7hj"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_section_in_structured_test_fwxlgvu2ej"("qti_content"."__delta_news_structure_section_pwfuhkqrt5"[], "qti_content"."__delta_olds_structured_test_section_jie322sja2"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_rule_owner_kind_in_structure_3pcs7jlc2l"("qti_content"."__delta_news_structure_rule_olopca7hln"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_rule_owner_kind_in_structure_part_epx6f64mpm"("qti_content"."__delta_news_structure_rule_olopca7hln"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_rule_owner_kind_in_structure_item_aucrdpsvk4"("qti_content"."__delta_news_structure_rule_olopca7hln"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_attribute_scope_kind_in_structure_r5yfowv3cy"("qti_content"."__delta_news_structure_attribute_hkuz2sctiw"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_attribute_scope_kind_in_structure_fqpn4wsgv3"("qti_content"."__delta_news_structure_attribute_hkuz2sctiw"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_structure_attribute_scope_kind_in_structure_7ntjx5zotm"("qti_content"."__delta_news_structure_attribute_hkuz2sctiw"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_weight_in_rubric_version_dvn4mlamqi"("qti_content"."__delta_news_rubric_weight_fffwxjzmjq"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_version_combine_in_rubric_k_of_n_gf66nkwkwj"("qti_content"."__delta_news_rubric_version_nh5xkhqdwa"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_version_combine_in_rubric_all_any_fte5bfhuqm"("qti_content"."__delta_news_rubric_version_nh5xkhqdwa"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_role_in_rubric_version_zkcmxweulw"("qti_content"."__delta_news_rubric_role_ua6y5dycvd"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_k_of_n_in_rubric_version_p2nvzhkh2c"("qti_content"."__delta_news_rubric_k_of_n_kmh4q4x5yn"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_rubric_all_any_in_rubric_version_oqm2semkg6"("qti_content"."__delta_news_rubric_all_any_bgwl62wf5c"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_response_value_shift_in_version_document_wi5r64cpef"("qti_content"."__delta_news_response_value_shift_kwyqfapi2x"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_response_shape_in_renamed_response_ot6bjwfshd"("qti_content"."__delta_news_response_shape_uldwxqyfq2"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_response_rename_copy_in_response_rename_ns3qecgyxp"("qti_content"."__delta_news_response_rename_qmo3svnsra"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_response_rename_in_version_document_dbwfg54xbn"("qti_content"."__delta_news_response_rename_qmo3svnsra"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_repaired_revision_in_document_change_su72vjxxmw"("qti_content"."__delta_news_repaired_revision_xwbqwj2vc3"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_repaired_at_floor_in_revision_floor_b7pdlkvz2r"("qti_content"."__delta_news_repaired_revision_xwbqwj2vc3"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_reference_target_kind_in_structure_item_ref_od52qu5szf"("qti_content"."__delta_news_reference_target_xcvtqyqyj4"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_metadata_facet_in_document_change_4vof7l23x3"("qti_content"."__delta_news_metadata_facet_ubsi5uhnd2"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_media_url_in_media_address_zodo6zub2p"("qti_content"."__delta_news_media_url_p6nwk5tgbb"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_media_address_verdict_in_media_url_jo5oehm6kp"("qti_content"."__delta_news_media_address_62llrxfdxj"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_media_address_verdict_in_media_absent_p6dkb2wnzw"("qti_content"."__delta_news_media_address_62llrxfdxj"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_media_absent_in_media_address_dcvo7lehmj"("qti_content"."__delta_news_media_absent_y2x3uxzdut"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_json_slot_fill_in_content_raw_xml_bpdfyh7gra"("qti_content"."__delta_news_json_slot_y72buppxyn"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_json_slot_fill_in_json_slot_media_t6npuilrej"("qti_content"."__delta_news_json_slot_y72buppxyn"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_ref_trait_item_in_item_trait_h5e7oqgdel"("qti_content"."__delta_olds_item_trait_vvsy3jbnnh"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_ref_trait_item_in_item_trait_cbogzlre2d"("qti_content"."__delta_news_item_ref_trait_item_5a63ij2j72"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_ref_item_trait_in_item_ref_trait_77qrsl7bad"("qti_content"."__delta_news_test_member_vpzirmrlr5"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_item_ref_item_trait_in_item_ref_trait_a52hmlbgta"("qti_content"."__delta_news_item_trait_vo7oncxvgj"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_gap_rename_in_version_document_royabuwn7b"("qti_content"."__delta_news_gap_rename_vc4mpg3gmr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_version_content_in_version_x7i4abc56b"("qti_content"."__delta_news_document_version_5nnadv22my"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_owner_in_document_change_gwq3iqbmam"("qti_content"."__delta_news_document_owner_4r6abw5oxx"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_metadata_in_document_change_n4civosvzv"("qti_content"."__delta_news_document_metadata_7axn3q37wp"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_key_in_document_change_na3chjl7qx"("qti_content"."__delta_news_document_key_qvkead6pya"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_change_source_in_change_revision_tud2yya3li"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_change_has_tools_seq_tools_seq_in_mb6ehdchbw"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_change_has_owner_owner_seq_seq_in_ol2s4p7ij5"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_change_has_metadata_metadata_seq_abud3xtmua"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_root_in_test_root_7dblmm24e5"("qti_content"."__delta_news_document_grfc5wfno2"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_document_root_in_item_mode_2wz3geeqnd"("qti_content"."__delta_news_document_grfc5wfno2"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_declaration_name_cardinality_in_typed_tozntemiwx"("qti_content"."__delta_news_declaration_name_3gkulzvmrz"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_current_change_in_version_json_k5kaxefft2"("qti_content"."__delta_news_current_change_i2d6nhcmb2"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_content_raw_xml_in_json_slot_rrdffj25hd"("qti_content"."__delta_news_content_raw_xml_epzxu3ibfr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_content_raw_xml_in_content_json_zzbuz6er3e"("qti_content"."__delta_news_content_raw_xml_epzxu3ibfr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_content_json_xml_slots_in_content_raw_xml_g77rpgr2kv"("qti_content"."__delta_news_content_json_vflbmwksik"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_choice_rename_in_version_document_pi2llqyygj"("qti_content"."__delta_news_choice_rename_weoaznd4cj"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_bundled_external_reference_in_reference_4qzogjismr"("qti_content"."__delta_news_version_document_ssljzspt5c"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_bundled_external_reference_in_reference_rdzf3sjbip"("qti_content"."__delta_news_document_reference_heobsauxrr"[], "qti_content"."__delta_news_document_reference_heobsauxrr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_after_check_version_after_its_valowuupst"("qti_content"."__delta_news_document_version_5nnadv22my"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_after_check_version_after_its_gc3xtjboo2"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_version_added_check_version_within_its_etwffm4dlz"("qti_content"."__delta_news_document_version_5nnadv22my"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_repaired_at_floor_check_repaired_after_the_nbnu3jtwao"("qti_content"."__delta_news_repaired_revision_xwbqwj2vc3"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_change_step_check_version_never_falls_nsmwkuxztt"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_change_step_check_updated_never_falls_mm3z3ke6vd"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_change_step_check_step_after_withdrawn_5mml7ywx4p"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_change_step_check_step_after_live_continues_aqwhjrffjy"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP FUNCTION "qti_content"."__judge_change_step_check_loaded_before_stored_53shxyicwn"("qti_content"."__delta_news_document_change_hyb4adahsr"[]) RESTRICT;

DROP TYPE "qti_content"."__judge_netted_version_prompt_xkpypudwis";

DROP TYPE "qti_content"."__judge_netted_version_item_count_3s53ylqmpw";

DROP TYPE "qti_content"."__judge_netted_version_document_5opdp44s22";

DROP TYPE "qti_content"."__judge_netted_test_tools_y2xdkwj5h6";

DROP TYPE "qti_content"."__judge_netted_test_structure_tczbjpono2";

DROP TYPE "qti_content"."__judge_netted_test_part_xhdsoq2s4q";

DROP TYPE "qti_content"."__judge_netted_test_member_xd4qqn45bq";

DROP TYPE "qti_content"."__judge_netted_subsection_dage4x5nti";

DROP TYPE "qti_content"."__judge_netted_structured_test_part_tikxieyzql";

DROP TYPE "qti_content"."__judge_netted_structure_section_ica6rv2s3o";

DROP TYPE "qti_content"."__judge_netted_structure_rule_4relutpg7t";

DROP TYPE "qti_content"."__judge_netted_structure_attribute_2nhsqnrbgf";

DROP TYPE "qti_content"."__judge_netted_section_25bw7ed2jw";

DROP TYPE "qti_content"."__judge_netted_rubric_weight_vm5fksikez";

DROP TYPE "qti_content"."__judge_netted_rubric_version_4osk72goo5";

DROP TYPE "qti_content"."__judge_netted_rubric_role_ojlof244qq";

DROP TYPE "qti_content"."__judge_netted_rubric_k_of_n_gkyechy2qz";

DROP TYPE "qti_content"."__judge_netted_rubric_all_any_lufjkw6uhg";

DROP TYPE "qti_content"."__judge_netted_response_value_shift_ykkpb55q23";

DROP TYPE "qti_content"."__judge_netted_response_shape_ixua3cr7jn";

DROP TYPE "qti_content"."__judge_netted_response_rename_cxnt36qkdm";

DROP TYPE "qti_content"."__judge_netted_repaired_revision_2gomk2x6ut";

DROP TYPE "qti_content"."__judge_netted_reference_target_qvsph7gvkj";

DROP TYPE "qti_content"."__judge_netted_media_url_es4mmrgndh";

DROP TYPE "qti_content"."__judge_netted_media_address_5rnowc7dve";

DROP TYPE "qti_content"."__judge_netted_media_absent_d7r7m6gqf7";

DROP TYPE "qti_content"."__judge_netted_live_entry_v2ykzql2kw";

DROP TYPE "qti_content"."__judge_netted_json_slot_y5qatvqljc";

DROP TYPE "qti_content"."__judge_netted_item_ref_trait_item_ltyyqjkdlk";

DROP TYPE "qti_content"."__judge_netted_item_ref_trait_fe4a2qfktv";

DROP TYPE "qti_content"."__judge_netted_item_mode_3kakgs2wdn";

DROP TYPE "qti_content"."__judge_netted_interaction_xr47wchevu";

DROP TYPE "qti_content"."__judge_netted_gap_rename_qzsygt7wjh";

DROP TYPE "qti_content"."__judge_netted_feedback_question_withdrawn_cm3bk2qoyx";

DROP TYPE "qti_content"."__judge_netted_feedback_gvcqbwje2f";

DROP TYPE "qti_content"."__judge_netted_document_version_7clg3hgmvq";

DROP TYPE "qti_content"."__judge_netted_document_reference_qdfljwmn6e";

DROP TYPE "qti_content"."__judge_netted_document_metadata_xjzlblqjku";

DROP TYPE "qti_content"."__judge_netted_document_key_wjhrov2vxs";

DROP TYPE "qti_content"."__judge_netted_declaration_name_sqvirc3hqi";

DROP TYPE "qti_content"."__judge_netted_current_change_zjmfrqwdao";

DROP TYPE "qti_content"."__judge_netted_content_raw_xml_xuctpit6qv";

DROP TYPE "qti_content"."__judge_netted_content_json_xnr5zk7bfg";

DROP TYPE "qti_content"."__judge_netted_choice_rename_4qzfoasoc6";

DROP TYPE "qti_content"."__judge_netted_change_revision_gbcxtvhc4d";

DROP TYPE "qti_content"."__judge_netted_canonical_57_db_38239_a_2_b_70_f_0_zi37qd5b7p";

DROP TYPE "qti_content"."__delta_news_version_test_mode_trwj2kh7e4";

DROP TYPE "qti_content"."__delta_news_version_prompt_e7jhmbgdpy";

DROP TYPE "qti_content"."__delta_news_version_item_type_36hculkjbr";

DROP TYPE "qti_content"."__delta_news_version_item_count_di574pe22n";

DROP TYPE "qti_content"."__delta_news_version_document_ssljzspt5c";

DROP TYPE "qti_content"."__delta_news_typed_declaration_name_onpuo25nis";

DROP TYPE "qti_content"."__delta_news_test_tools_heymrqnsll";

DROP TYPE "qti_content"."__delta_news_test_structure_mzqpy7to75";

DROP TYPE "qti_content"."__delta_news_test_part_ff7t7z2bdl";

DROP TYPE "qti_content"."__delta_news_test_member_vpzirmrlr5";

DROP TYPE "qti_content"."__delta_news_subsection_nj5fqzxaff";

DROP TYPE "qti_content"."__delta_olds_structured_test_section_jie322sja2";

DROP TYPE "qti_content"."__delta_news_structured_test_section_gd6k3engqa";

DROP TYPE "qti_content"."__delta_news_structured_test_part_xe3wbtu7hj";

DROP TYPE "qti_content"."__delta_news_structure_section_pwfuhkqrt5";

DROP TYPE "qti_content"."__delta_news_structure_rule_olopca7hln";

DROP TYPE "qti_content"."__delta_news_structure_attribute_hkuz2sctiw";

DROP TYPE "qti_content"."__delta_news_section_cvm6djjb4d";

DROP TYPE "qti_content"."__delta_news_rubric_weight_fffwxjzmjq";

DROP TYPE "qti_content"."__delta_news_rubric_version_nh5xkhqdwa";

DROP TYPE "qti_content"."__delta_news_rubric_role_ua6y5dycvd";

DROP TYPE "qti_content"."__delta_news_rubric_k_of_n_kmh4q4x5yn";

DROP TYPE "qti_content"."__delta_news_rubric_all_any_bgwl62wf5c";

DROP TYPE "qti_content"."__delta_news_response_value_shift_kwyqfapi2x";

DROP TYPE "qti_content"."__delta_news_response_shape_uldwxqyfq2";

DROP TYPE "qti_content"."__delta_news_response_rename_qmo3svnsra";

DROP TYPE "qti_content"."__delta_news_repaired_revision_xwbqwj2vc3";

DROP TYPE "qti_content"."__delta_news_reference_target_xcvtqyqyj4";

DROP TYPE "qti_content"."__delta_news_metadata_facet_ubsi5uhnd2";

DROP TYPE "qti_content"."__delta_news_media_url_p6nwk5tgbb";

DROP TYPE "qti_content"."__delta_news_media_address_62llrxfdxj";

DROP TYPE "qti_content"."__delta_news_media_absent_y2x3uxzdut";

DROP TYPE "qti_content"."__delta_olds_live_entry_pltwxx5bz6";

DROP TYPE "qti_content"."__delta_news_live_entry_mtf4yy4v45";

DROP TYPE "qti_content"."__delta_news_json_slot_y72buppxyn";

DROP TYPE "qti_content"."__delta_olds_item_trait_vvsy3jbnnh";

DROP TYPE "qti_content"."__delta_news_item_trait_vo7oncxvgj";

DROP TYPE "qti_content"."__delta_news_item_ref_trait_item_5a63ij2j72";

DROP TYPE "qti_content"."__delta_news_item_ref_trait_eljrgrnr2l";

DROP TYPE "qti_content"."__delta_news_item_mode_ccnoizxnwp";

DROP TYPE "qti_content"."__delta_news_interaction_45utnirmww";

DROP TYPE "qti_content"."__delta_news_gap_rename_vc4mpg3gmr";

DROP TYPE "qti_content"."__delta_news_feedback_withdrawn_m3puyayezw";

DROP TYPE "qti_content"."__delta_news_feedback_question_withdrawn_vet7nd3ktx";

DROP TYPE "qti_content"."__delta_news_feedback_question_m7iuvpkr2t";

DROP TYPE "qti_content"."__delta_news_feedback_a4o5vnjoas";

DROP TYPE "qti_content"."__delta_news_document_version_5nnadv22my";

DROP TYPE "qti_content"."__delta_news_document_reference_heobsauxrr";

DROP TYPE "qti_content"."__delta_news_document_owner_4r6abw5oxx";

DROP TYPE "qti_content"."__delta_news_document_metadata_7axn3q37wp";

DROP TYPE "qti_content"."__delta_news_document_key_qvkead6pya";

DROP TYPE "qti_content"."__delta_news_document_change_hyb4adahsr";

DROP TYPE "qti_content"."__delta_news_document_grfc5wfno2";

DROP TYPE "qti_content"."__delta_news_declaration_name_3gkulzvmrz";

DROP TYPE "qti_content"."__delta_news_current_change_i2d6nhcmb2";

DROP TYPE "qti_content"."__delta_news_content_raw_xml_epzxu3ibfr";

DROP TYPE "qti_content"."__delta_news_content_json_vflbmwksik";

DROP TYPE "qti_content"."__delta_news_choice_rename_weoaznd4cj";

DROP TYPE "qti_content"."__delta_news_change_revision_e3yl2lbp4q";

DROP TYPE "qti_content"."__delta_olds_canonical_57_db_38239_a_2_b_70_f_0_xc6gv5pupr";

DROP TYPE "qti_content"."__delta_news_canonical_57_db_38239_a_2_b_70_f_0_pp62imlpks";

COMMENT ON FUNCTION "__grizzle_qti"."constant_623ogtd5je"() IS 'closed constant 3d1c88ec3dda3024428643ced8b6493c345c96b866bc9dadd18f88da0e7324bd';

COMMENT ON FUNCTION "__grizzle_qti"."constant_i5lxnnqky7"() IS 'closed constant 9a44fce5b9f26582e79476da4fb870e9dfa5bad3bc1de200734f33dd1b19297d';

COMMENT ON FUNCTION "__grizzle_qti"."constant_r7o7uui5qg"() IS 'closed constant c01b4e0967c93d588912728928cf569133bc5a102a5faea050b039669177abd4';

COMMENT ON FUNCTION "__grizzle_qti"."text_digest_t4dd2q37je"("pg_catalog"."text") IS 'library function textDigest (5b799d45e1e1dfe16d79af784d61db69c85462f75c00d450340f92fd5f14b049)';

COMMENT ON FUNCTION "__grizzle_qti"."adaptive_ref_role_names_pu7hhcukfx"() IS 'names of roster AdaptiveRefRole (fd1fe5f9753b1fc2bbc1c8c6fad96942f0948e6e505967ac56b4561b5bb3cba7)';

COMMENT ON FUNCTION "__grizzle_qti"."base_type_names_ok3nu5nck4"() IS 'names of roster BaseType (457df6cdda1176578a2334d3d55d5fa83ba311b38213e6ccbfdc825bf848f5f6)';

COMMENT ON FUNCTION "__grizzle_qti"."cardinality_names_kqiairsoqa"() IS 'names of roster Cardinality (8272fabe55ffa1673abf31d53be7d3238ae1bb7ab0504a922db5252364aa1f8c)';

COMMENT ON FUNCTION "__grizzle_qti"."change_source_names_6jvri2ycko"() IS 'names of roster ChangeSource (35f7b8c1219c8e3e8475e557f102865a70fe342d9a27f056a75432060f712727)';

COMMENT ON FUNCTION "__grizzle_qti"."choice_set_names_vh62gyjx3v"() IS 'names of roster ChoiceSet (b22cf99c29b777fa21e876fb27eed4fcdb87e91dc76a16819a731d6f471ca1ac)';

COMMENT ON FUNCTION "__grizzle_qti"."choice_shape_names_uidhmopx56"() IS 'names of roster ChoiceShape (d4384bbb667841190d4dd6d93b4e9ed49c931d08cc8247a67429a539b0fd83b5)';

COMMENT ON FUNCTION "__grizzle_qti"."combine_kind_names_csqxvbvomc"() IS 'names of roster CombineKind (cfa4097959e3b8f01af155216ac132814c582f4943f88d1f92ffa6abf26d8f42)';

COMMENT ON FUNCTION "__grizzle_qti"."criterion_role_names_trnq3jskai"() IS 'names of roster CriterionRole (63ea772ea326f04baba74c5ddd148c3b072d925ec23699d3648f616e5cfac634)';

COMMENT ON FUNCTION "__grizzle_qti"."declaration_kind_names_yiwglzlg2d"() IS 'names of roster DeclarationKind (d02ee5f3458157ce100fec72a057a151eaa04ff0b4930616bc51ac17de40c0c3)';

COMMENT ON FUNCTION "__grizzle_qti"."document_root_names_jdb4rqp27x"() IS 'names of roster DocumentRoot (f8216600a299e579b21844a7a6bdb46cd536153ea53c3cb7079b3b6eb04b5453)';

COMMENT ON FUNCTION "__grizzle_qti"."expression_language_names_zioejx5qtj"() IS 'names of roster ExpressionLanguage (83b8847039a639834b2cead540295268d6924410090d9b6023137367552d7b5b)';

COMMENT ON FUNCTION "__grizzle_qti"."external_scored_names_xhglxmveve"() IS 'names of roster ExternalScored (9766f20e98c5ddd3fe859e90043995baf04334ea45491ef3754b1bcec073e79e)';

COMMENT ON FUNCTION "__grizzle_qti"."extractor_version_names_pnqcma3e4l"() IS 'names of roster ExtractorVersion (6e69fa2db91261f4428b69df0d964da45716c890b0a82250c0930b08960dc902)';

COMMENT ON FUNCTION "__grizzle_qti"."feedback_type_names_rejsqw4nki"() IS 'names of roster FeedbackType (fe9d0733be5371431fcd99e538608c665b721d368fb3cbe4c84efb01cfa8749e)';

COMMENT ON FUNCTION "__grizzle_qti"."interaction_kind_names_biernh5uq4"() IS 'names of roster InteractionKind (fd7705f53f85da4c4d85ea2c45c45c992164776c63913b944e60e08b644df7d2)';

COMMENT ON FUNCTION "__grizzle_qti"."interaction_type_names_ctnet3hbfk"() IS 'names of roster InteractionType (a13c2fa10f9f38cb1a522c8347c1beaa11398f032e91f576bd9bdc7798481674)';

COMMENT ON FUNCTION "__grizzle_qti"."item_trait_kind_names_yhb2a6fqe3"() IS 'names of roster ItemTraitKind (78a8cc81603dc636aa91f0dc83e37e168b1f41181ec42bac2c1383570a56a791)';

COMMENT ON FUNCTION "__grizzle_qti"."list_facet_names_abnd4qs7em"() IS 'names of roster ListFacet (30944a926c0663aa45b19787941e8b12426e690019cb83e04ace8b52642b1062)';

COMMENT ON FUNCTION "__grizzle_qti"."list_op_names_m372m6rkd3"() IS 'names of roster ListOp (09126282eb41d1ab674ef2435b6e38a0098df58e6671b9d07149bd4ab677ca7d)';

COMMENT ON FUNCTION "__grizzle_qti"."list_text_field_names_ryxkkee222"() IS 'names of roster ListTextField (d52119d838b7cfd42ea9dd44a8be6a22b448886b1b3e759161d15acb6ec4da8b)';

COMMENT ON FUNCTION "__grizzle_qti"."list_time_field_names_wwt7dyf6zy"() IS 'names of roster ListTimeField (b7643c233290857f5b110f9d253c2e0226dde0cfb7ec657fca98433b424a535e)';

COMMENT ON FUNCTION "__grizzle_qti"."media_absent_status_names_iqkfrdkdni"() IS 'names of roster MediaAbsentStatus (2d9e06c5363eea749bfc71f97b653dfadacdb070eef0bfdddb187ee1d6a9549d)';

COMMENT ON FUNCTION "__grizzle_qti"."media_type_names_gaxb6w3oiq"() IS 'names of roster MediaType (76644816786a0d03e446b3772c68f646d342a634c19f4aa3dc93c76743bc2937)';

COMMENT ON FUNCTION "__grizzle_qti"."media_verdict_names_4wk6rwavwu"() IS 'names of roster MediaVerdict (ea87481b831b1124f5ff9f8eb297b5797e2314b475cc7f8d0a4814d640f10635)';

COMMENT ON FUNCTION "__grizzle_qti"."metadata_facet_kind_names_utvf4tnpa7"() IS 'names of roster MetadataFacetKind (6782fd73f87b9640d4970d33c776c75703e88bb066cfff4f5955fa7c50597c71)';

COMMENT ON FUNCTION "__grizzle_qti"."navigation_mode_names_uhf5rddglr"() IS 'names of roster NavigationMode (212a6dff903123f392491c2f3ec3a31e72ad1c9ff480b4d16acd060b414c19f0)';

COMMENT ON FUNCTION "__grizzle_qti"."operand_kind_names_dn47h3wmpl"() IS 'names of roster OperandKind (4f92024f3a9d87b17a014d7d81110799d197d9009d62c95e42b192e48bdd3f1b)';

COMMENT ON FUNCTION "__grizzle_qti"."put_outcome_names_xa6y6svypk"() IS 'names of roster PutOutcome (33379f793285c42921452b4916d5beff3b6372499db417742e5e5a75ba0c1348)';

COMMENT ON FUNCTION "__grizzle_qti"."reference_attribute_names_hv7jsu36dr"() IS 'names of roster ReferenceAttribute (06e805173a08066d319c2834d0bbfa9b4ec570ff8621a5d0aaca1b92c7e5ffd2)';

COMMENT ON FUNCTION "__grizzle_qti"."reference_kind_names_yak4namoam"() IS 'names of roster ReferenceKind (bc63be9f41e8b0358fa12f56ea0f0b29407d154c25a1e1ef5e4e4b6df1007269)';

COMMENT ON FUNCTION "__grizzle_qti"."reference_scope_names_dzxv6v5p64"() IS 'names of roster ReferenceScope (f48f0d81ab39da243fd76380f71b826b254cf76e4a618cb4f2fd9ee14c351c33)';

COMMENT ON FUNCTION "__grizzle_qti"."response_rename_kind_names_vx6ngga6gj"() IS 'names of roster ResponseRenameKind (17641cac732bc9ad100781d30b74052abfecaca9e5f5844a93a7f31d35366767)';

COMMENT ON FUNCTION "__grizzle_qti"."rubric_form_names_a6d5oeeilg"() IS 'names of roster RubricForm (cc25a789795d9c2a3e79ca6cc9351fcb0471a784c56e89bc995bbde63a704f31)';

COMMENT ON FUNCTION "__grizzle_qti"."rubric_view_names_dyj7dabngc"() IS 'names of roster RubricView (8102c883254d7de5e1f64a5a70a13dfecf81ea7841fa19fc6b98e59a78cf9af1)';

COMMENT ON FUNCTION "__grizzle_qti"."scope_kind_names_bcrdohbnnq"() IS 'names of roster ScopeKind (4ca5dabcf164db3abba531d205dbf676fe23f8cf2f32d6245bd7d0c7a5e14878)';

COMMENT ON FUNCTION "__grizzle_qti"."session_setting_names_xrazri4wsi"() IS 'names of roster SessionSetting (ee57e26207e624596de9f7ad4a84662c416840ceef756cca21be846bbfa62f24)';

COMMENT ON FUNCTION "__grizzle_qti"."slot_encoding_names_givemixcvl"() IS 'names of roster SlotEncoding (a9f534f8207143e7e08c6ea3e3cb828ce96ac12f6218c417ed604710ec9b0df4)';

COMMENT ON FUNCTION "__grizzle_qti"."slot_fill_names_gpl3326ywy"() IS 'names of roster SlotFill (5a494879dca50e84f6b3d3321a2d598c2fdcd4719dc24ba92b0ce374b5fb65da)';

COMMENT ON FUNCTION "__grizzle_qti"."standing_names_dagtrpd4d3"() IS 'names of roster Standing (0755a1253e7eddcb91e26825b28ab4b37c3ddea90e7a1a8d2d0db111c0672cbf)';

COMMENT ON FUNCTION "__grizzle_qti"."structure_attribute_name_names_o5nq2vvjsy"() IS 'names of roster StructureAttributeName (8d2dad006256dd5423f49e532d483ba36986087bfbbb2f36ea40c32c2af77747)';

COMMENT ON FUNCTION "__grizzle_qti"."structure_rule_kind_names_dxzib6afnh"() IS 'names of roster StructureRuleKind (a278c9b7911d1e1f5f8e535943980f1a805dab67f3eb68be34447a80da7efeac)';

COMMENT ON FUNCTION "__grizzle_qti"."submission_mode_names_ihmg3iyv22"() IS 'names of roster SubmissionMode (055cb5dcf6ded4650f9f9e0bebd108d2a7135890205ed2890477351fafbdedf0)';

COMMENT ON FUNCTION "__grizzle_qti"."test_mode_kind_names_3sbsgkatp3"() IS 'names of roster TestModeKind (ba63b2c25ff9d1d70b79914528d88d2ac7b029ed4942441144f8f42f5bba02c8)';

COMMENT ON FUNCTION "__grizzle_qti"."undelivered_rule_names_bany6vjikt"() IS 'names of roster UndeliveredRule (cb799a706ed068d44c72bb19c0e3a2ef3c5456555ed7e1c3159b12db6261f114)';

COMMENT ON FUNCTION "__grizzle_qti"."value_base_names_5tawyqpwn3"() IS 'names of roster ValueBase (3e369ace8bdf8d900eeff28b5392541681e1f4f34c80ddf0852922c355051943)';

COMMENT ON FUNCTION "__grizzle_qti"."value_cardinality_names_3fmd3gwck2"() IS 'names of roster ValueCardinality (eb620439a8508e14eec07d5266919f6f650da8e14efae707c7a881f565d72364)';

COMMENT ON FUNCTION "__grizzle_qti"."version_content_names_fa7d4ant3t"() IS 'names of roster VersionContent (f17497e725657bf60456de372b54c57098d653a52953318ca7593617b52e2f48)';

COMMENT ON FUNCTION "__grizzle_qti"."adaptive_ref_role_live_s553yz2spr"() IS 'live codes of roster AdaptiveRefRole (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."base_type_live_y3pmvhj7zb"() IS 'live codes of roster BaseType (617f7de81d947f0a4ce972c4fa31e07b38a66854077c4b89f41efde98eae2e66)';

COMMENT ON FUNCTION "__grizzle_qti"."cardinality_live_qwvqhyiu3t"() IS 'live codes of roster Cardinality (b74579d3b64ecff081cab2731adb2464f839e99b2eed45d65b3c1547c74f2de1)';

COMMENT ON FUNCTION "__grizzle_qti"."change_source_live_veygudovff"() IS 'live codes of roster ChangeSource (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."choice_set_live_2ile3rojqi"() IS 'live codes of roster ChoiceSet (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."choice_shape_live_yklc7ovt74"() IS 'live codes of roster ChoiceShape (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."combine_kind_live_x2jxb76i5k"() IS 'live codes of roster CombineKind (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."criterion_role_live_76yqwisawv"() IS 'live codes of roster CriterionRole (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."declaration_kind_live_uyajfwbwph"() IS 'live codes of roster DeclarationKind (b74579d3b64ecff081cab2731adb2464f839e99b2eed45d65b3c1547c74f2de1)';

COMMENT ON FUNCTION "__grizzle_qti"."document_root_live_jlmhihohb4"() IS 'live codes of roster DocumentRoot (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."expression_language_live_cgevljnuwm"() IS 'live codes of roster ExpressionLanguage (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."external_scored_live_hkdona6cae"() IS 'live codes of roster ExternalScored (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."extractor_version_live_ibituntozj"() IS 'live codes of roster ExtractorVersion (d7a5edc3955cc1a7992fa761c9cc9bd7d80a48366065a6306e8b39e1ca3932ab)';

COMMENT ON FUNCTION "__grizzle_qti"."feedback_type_live_5bk24dzjkj"() IS 'live codes of roster FeedbackType (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."interaction_kind_live_fjvhygyip3"() IS 'live codes of roster InteractionKind (353c22dba0760a976c37482500f5a91050d05025dbb5573e519b977038984be1)';

COMMENT ON FUNCTION "__grizzle_qti"."interaction_type_live_tgalibqbie"() IS 'live codes of roster InteractionType (567d64af3e5bd0ad1534623c63ed4513027cb6c852ad3f72501186407adbd2d6)';

COMMENT ON FUNCTION "__grizzle_qti"."item_trait_kind_live_37qqae5kgi"() IS 'live codes of roster ItemTraitKind (81c5f5fc8ba40698944d57540929dee29893d3bf66a84aacfe8dc2be09d996e3)';

COMMENT ON FUNCTION "__grizzle_qti"."list_facet_live_7ww5pbhpp7"() IS 'live codes of roster ListFacet (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "__grizzle_qti"."list_op_live_6mt4454sk3"() IS 'live codes of roster ListOp (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "__grizzle_qti"."list_text_field_live_y2y6jruhxy"() IS 'live codes of roster ListTextField (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "__grizzle_qti"."list_time_field_live_aquzlmz2p6"() IS 'live codes of roster ListTimeField (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."media_absent_status_live_xpdgacq5cv"() IS 'live codes of roster MediaAbsentStatus (7dd596b97005ae20bb8ec7fbea313a0bc4875fee3c75d7ebac992fdb4bbb43d4)';

COMMENT ON FUNCTION "__grizzle_qti"."media_type_live_l5trs7as3x"() IS 'live codes of roster MediaType (567d64af3e5bd0ad1534623c63ed4513027cb6c852ad3f72501186407adbd2d6)';

COMMENT ON FUNCTION "__grizzle_qti"."media_verdict_live_5rrmnsexeg"() IS 'live codes of roster MediaVerdict (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."metadata_facet_kind_live_kmmyjiludq"() IS 'live codes of roster MetadataFacetKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."navigation_mode_live_6xkdepk5cz"() IS 'live codes of roster NavigationMode (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."operand_kind_live_ofyxr6g3yt"() IS 'live codes of roster OperandKind (81c5f5fc8ba40698944d57540929dee29893d3bf66a84aacfe8dc2be09d996e3)';

COMMENT ON FUNCTION "__grizzle_qti"."put_outcome_live_3sh7bbxgqs"() IS 'live codes of roster PutOutcome (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."reference_attribute_live_fsy4vanfyf"() IS 'live codes of roster ReferenceAttribute (d7a5edc3955cc1a7992fa761c9cc9bd7d80a48366065a6306e8b39e1ca3932ab)';

COMMENT ON FUNCTION "__grizzle_qti"."reference_kind_live_riz4pvnlgm"() IS 'live codes of roster ReferenceKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."reference_scope_live_no5dokh3vj"() IS 'live codes of roster ReferenceScope (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."response_rename_kind_live_fxbwep3qsl"() IS 'live codes of roster ResponseRenameKind (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."rubric_form_live_pnn3qc62xh"() IS 'live codes of roster RubricForm (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."rubric_view_live_nekyz6to46"() IS 'live codes of roster RubricView (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "__grizzle_qti"."scope_kind_live_mil5cxoaxt"() IS 'live codes of roster ScopeKind (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "__grizzle_qti"."session_setting_live_plcdv3jfbv"() IS 'live codes of roster SessionSetting (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "__grizzle_qti"."slot_encoding_live_qlmdv7lilx"() IS 'live codes of roster SlotEncoding (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "__grizzle_qti"."slot_fill_live_mzkm63ywor"() IS 'live codes of roster SlotFill (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."standing_live_6k5alp45wn"() IS 'live codes of roster Standing (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."structure_attribute_name_live_vlrqp2q2iz"() IS 'live codes of roster StructureAttributeName (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "__grizzle_qti"."structure_rule_kind_live_txeaj6dzoh"() IS 'live codes of roster StructureRuleKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."submission_mode_live_zjnwusihdh"() IS 'live codes of roster SubmissionMode (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."test_mode_kind_live_nch6w5mxl3"() IS 'live codes of roster TestModeKind (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."undelivered_rule_live_7mqzpctou7"() IS 'live codes of roster UndeliveredRule (47d64fec5c90141889bd1894c36b38a3a7d21e0cf05af630bec3a4665d8f6e48)';

COMMENT ON FUNCTION "__grizzle_qti"."value_base_live_pesuextzp2"() IS 'live codes of roster ValueBase (e79bfce2f47606d52f27e502d6c35b0c7b3674a75f45a4bd15d681032e76277f)';

COMMENT ON FUNCTION "__grizzle_qti"."value_cardinality_live_ibheqfa3cu"() IS 'live codes of roster ValueCardinality (ff25cb7ef936c9a259d64952fb881db2ec478880c026b52a90e1c8d8fa961147)';

COMMENT ON FUNCTION "__grizzle_qti"."version_content_live_6udry6z5l6"() IS 'live codes of roster VersionContent (f80b6953419f9aa8ea93323a6d5e3f06182c57018d537842383ceca681622491)';

COMMENT ON FUNCTION "__grizzle_qti"."row_ymfsx4kffq"("pg_catalog"."bytea") IS 'row function 1fe4cccec7a833e96701b8746bbaf1928c145934fdc1b1dd8940bb4eb2543b53';

COMMENT ON FUNCTION "__grizzle_qti"."row_op2fjozk55"("pg_catalog"."bytea") IS 'row function 5d8aebf8d2bab32b81196a4690577c40e7a1d3fc63a04718b6b3d9fc7ade0984';

COMMENT ON DOMAIN "__grizzle_qti"."domain_4rhue24ldm" IS 'domain of definition 61283aac928bbb8d77b28ebcd8f7209b7bcd7ae09df73f712c3056eb0104d4dd';

COMMENT ON DOMAIN "__grizzle_qti"."domain_n5ybp26a7w" IS 'domain of definition e42267b254709f740f65064650b38c97dd2e68f9abb617992a01f71f379ae7f7';

COMMENT ON DOMAIN "__grizzle_qti"."text_vg6ns7axef" IS 'text domain of definition 09bc9b4bbb99da56d3164fa3324571ff7a5f8889fc63995d9bc18a7caf4685f8';

COMMENT ON FUNCTION "__grizzle_qti"."row_kbpnlsq6rp"("__grizzle_qti"."text_vg6ns7axef") IS 'row function f1348505d8fd0fc1ac4248314d6faf4436858aa67dceb5a697b9b9d7ca223aae';

COMMENT ON DOMAIN "__grizzle_qti"."param_prompts_term_fdipgblwgh" IS 'pattern domain of parameter prompts.term of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "__grizzle_qti"."param_version_prompt_prompt_folded_h54pcjndgm" IS 'pattern domain of parameter versionPrompt.promptFolded of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "__grizzle_qti"."param_term_pg34woqklt" IS 'pattern domain of parameter term of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "__grizzle_qti"."param_title_folded_smwpxm44b7" IS 'pattern domain of parameter titleFolded of definition c8ba1a6da9e3d4eb49be40910936182cccd87345b7273210f530a82741e2e533';

COMMENT ON DOMAIN "__grizzle_qti"."text_hukpkp6zfi" IS 'text domain of definition 0b468893cbc8dc23abad5d47f1301dcf4dc3aab648d14b87e2e206334d72fdf3';

COMMENT ON DOMAIN "__grizzle_qti"."param_version_repairs_repair_szkdqqlmsi" IS 'pattern domain of parameter versionRepairs.repair of definition 80cfba118fde2cad4db95cd0d58c41659c9a2ab5b66a3cd9e7e0e6c4054b29f4';

COMMENT ON DOMAIN "__grizzle_qti"."text_tyirqatj7j" IS 'text domain of definition 101c4d80f14580e59c405d23d4e0ae4a77cd5f75f3068fbdc9c4c73add44dd22';

COMMENT ON FUNCTION "__grizzle_qti"."row_klin5ldi6k"("__grizzle_qti"."text_tyirqatj7j") IS 'row function 8c234c7efc0823a91351b90176afdc2df11250f37d19d4c212b66e18dcf1702b';

COMMENT ON DOMAIN "__grizzle_qti"."text_biufq35fez" IS 'text domain of definition 105b5ac2869397f9e1a5f73086dc3234d89816b5be76484d6fdc35fd54a27af2';

COMMENT ON DOMAIN "__grizzle_qti"."param_title_order_2behlaoffs" IS 'pattern domain of parameter titleOrder of definition 6fbb145a8f4ae2657944089caaebf5361399b716d71ee19a7470614791dd71b7';

COMMENT ON DOMAIN "__grizzle_qti"."text_r56z55hzo2" IS 'text domain of definition 1930fa46f0b33be8747ece3458ea57bd8e942b52cdc02c585f46320c8ba996d1';

COMMENT ON FUNCTION "__grizzle_qti"."row_xa7j7w2ppi"("__grizzle_qti"."text_r56z55hzo2") IS 'row function 96082baa55eeb2c39a8e3b301f1541862eb97a1426ebfc127054d78cb130dbdc';

COMMENT ON DOMAIN "__grizzle_qti"."text_4mr7cxz3mp" IS 'text domain of definition 328618a204aa2528abb7a179fde3d37a4f90b96a693c9bc8f1422d869995cd6a';

COMMENT ON DOMAIN "__grizzle_qti"."text_m67ef6lq5w" IS 'text domain of definition 3ad0d53e2b229c1b880180d0dacae036bac833494030e8f6c19336f6bb6a33c2';

COMMENT ON FUNCTION "__grizzle_qti"."row_zjpbck6bdo"("__grizzle_qti"."text_m67ef6lq5w") IS 'row function efc3702c45d5a691cc66cc3c7ab2916259821346b605218aefa2fc79f635150a';

COMMENT ON DOMAIN "__grizzle_qti"."param_name_7e7yfys22u" IS 'pattern domain of parameter name of definition fd01334011f2c8bcf8e0e4ffb311231be9d4ba0ca2db5ff8c93d38a6c8e60e14';

COMMENT ON DOMAIN "__grizzle_qti"."text_otlzqfgi2h" IS 'text domain of definition 5276a71fec0a179cd73c3268369044e4ce055e88af47ecfe30af865e13b5940b';

COMMENT ON FUNCTION "__grizzle_qti"."row_aljrpkxk2j"("__grizzle_qti"."text_otlzqfgi2h") IS 'row function 05ce3dc6e1d6f9de45185cb184723d7bda21a01cc3eddebc45fc61807b8bd777';

COMMENT ON DOMAIN "__grizzle_qti"."param_identifier_folded_5vveycpana" IS 'pattern domain of parameter identifierFolded of definition efbefc40379ee5deab6bb3892a5c82dfb957d833e33d9dc64dfd28b2a3ac0195';

COMMENT ON DOMAIN "__grizzle_qti"."text_bjfxs3mdq2" IS 'text domain of definition 5725a90b36431cd2138a38041d05f9aa7a49a19d68c4a9e94eb450596887fbee';

COMMENT ON FUNCTION "__grizzle_qti"."row_527usi4hoi"("__grizzle_qti"."text_bjfxs3mdq2") IS 'row function 93ba0e1887421f772f78517795527cc0ec22c3e725891db14f250c3eee6544bc';

COMMENT ON DOMAIN "__grizzle_qti"."text_lnwt7qfxxr" IS 'text domain of definition 579a60363ab63f656642a00655154f6cb99e3dc7ebb059faaf0797c9072151f5';

COMMENT ON FUNCTION "__grizzle_qti"."row_27ymjuxbxk"("__grizzle_qti"."text_lnwt7qfxxr") IS 'row function 197dddb8dbd2e6a10684e355167c98c72cf84d2185c7b17715bf309051acd354';

COMMENT ON DOMAIN "__grizzle_qti"."param_edits_identifier_cpb4paegsa" IS 'pattern domain of parameter edits.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "__grizzle_qti"."param_keys_identifier_7uk6zancbx" IS 'pattern domain of parameter keys.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "__grizzle_qti"."param_sent_keys_identifier_u5ric7axhd" IS 'pattern domain of parameter sentKeys.identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "__grizzle_qti"."param_identifier_dthpwtwmrz" IS 'pattern domain of parameter identifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "__grizzle_qti"."param_source_identifier_bfjevmwxwk" IS 'pattern domain of parameter sourceIdentifier of definition b62798aa2b2d5aaa933d41652860d352e0892017c7a086ed8a4df6427d251194';

COMMENT ON DOMAIN "__grizzle_qti"."text_elx76ai3a6" IS 'text domain of definition 64495cc3aa22756e3a8bfc12db4fc182cbdc902f4f08706b21fe6a29e11cb010';

COMMENT ON FUNCTION "__grizzle_qti"."row_xz2yn2yzat"("__grizzle_qti"."text_elx76ai3a6") IS 'row function 009660763f9d5c7f84def03f6b0ed82a01191925729efd5a92007a4f76aabfec';

COMMENT ON DOMAIN "__grizzle_qti"."text_r4xjke3ypi" IS 'text domain of definition 64cde2aa4685334663f8e0d794c81308d3dfb4b3b9836c2ce09556a19f7e4b9a';

COMMENT ON FUNCTION "__grizzle_qti"."row_k6nr22ncbz"("__grizzle_qti"."text_r4xjke3ypi") IS 'row function 00d266be609bc65214688dd5f3681720d149900fd608e7d0de81dd6071186cee';

COMMENT ON DOMAIN "__grizzle_qti"."text_my2el2mew7" IS 'text domain of definition 65d885eac1c6b18f0badacf9eeafeb9073df166d724dd906099f41090aa4f2b5';

COMMENT ON FUNCTION "__grizzle_qti"."row_kyvufww7gf"("__grizzle_qti"."text_my2el2mew7") IS 'row function fda5f635ed2a9e31dbb256ae87f2ef4cd21d02b970e5ff8daaee641be1aee2bf';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_all_path_nd2szxp5tc" IS 'pattern domain of parameter metaAll.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_all_ne_path_72xqqmnfu6" IS 'pattern domain of parameter metaAllNe.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_any_path_6dznzdndki" IS 'pattern domain of parameter metaAny.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_any_ne_path_yoymyvm5wn" IS 'pattern domain of parameter metaAnyNe.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_drive_path_lqbljqu7uj" IS 'pattern domain of parameter metaDrive.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_match_all_path_i2kxscumq2" IS 'pattern domain of parameter metaMatchAll.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_match_any_path_dv4xw5g7zu" IS 'pattern domain of parameter metaMatchAny.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_metadata_strings_path_2qqagrt5vt" IS 'pattern domain of parameter metadataStrings.path of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_path_6vg3t6b3dj" IS 'pattern domain of parameter metaPath of definition 1b7510d66c41c62673b8dbcbf0b6ddcbb895ca6f4c5fe4a604459bf18fb936b5';

COMMENT ON DOMAIN "__grizzle_qti"."text_viybvx6n34" IS 'text domain of definition 77c817d9c8223763d309b0620e8d1a3852de3917b6e8aa2abc621f60e2a4bbd8';

COMMENT ON FUNCTION "__grizzle_qti"."row_yn4nmfezbc"("__grizzle_qti"."text_viybvx6n34") IS 'row function 4102158a4492a8225da0fdc9b8295d596cf0d040bd02a3c30f51c92853c6742a';

COMMENT ON DOMAIN "__grizzle_qti"."param_path_zi2stbqwig" IS 'pattern domain of parameter path of definition 0071636379775024ae10e68b1ead625946dfc590d00de4bfa98c6f845da558fd';

COMMENT ON DOMAIN "__grizzle_qti"."text_gkfqs6u7lv" IS 'text domain of definition 7a8f03b5480ac7493be360d309e8a91a0a337cf7ee42d8a82bc2a4ca7f6b8b92';

COMMENT ON FUNCTION "__grizzle_qti"."row_ogzdyii7fc"("__grizzle_qti"."text_gkfqs6u7lv") IS 'row function 0cff16a233562a176678b4e44396b0e5ce6b7c822b2475525d3fd389e10256ac';

COMMENT ON DOMAIN "__grizzle_qti"."param_set_metadata_value_blsiye3hnr" IS 'pattern domain of parameter setMetadata.value of definition 0b2635d6d94817b4c9b93b634b1ce5976ae098c605509d91692568985a41c329';

COMMENT ON DOMAIN "__grizzle_qti"."text_wbzfh3hlph" IS 'text domain of definition 7c335243d4ecf7ef0ed52e91a4c8ee9cfc9805d065854b922f3adfb1e961306f';

COMMENT ON FUNCTION "__grizzle_qti"."row_umdufzhro6"("__grizzle_qti"."text_wbzfh3hlph") IS 'row function 209f803c234c0d5727b8ba330312bdba6fee46ff1772498c63949a057826e083';

COMMENT ON DOMAIN "__grizzle_qti"."text_kwnrwtclhq" IS 'text domain of definition 7d1460c641fc6c7ecebd38959ab7a29049a88af34566f786d424df74477a5366';

COMMENT ON FUNCTION "__grizzle_qti"."row_flwr7f6qmd"("__grizzle_qti"."text_kwnrwtclhq") IS 'row function f0336963ac4a46242fdb84c198e3cd95a3f52f2e62e2061d7ab7917e40ceadb9';

COMMENT ON DOMAIN "__grizzle_qti"."text_lrmd2myv2u" IS 'text domain of definition 7e3e1f1c7950ac7f23acb33583db97f2e8dae8d4f4fe654b9654946448d0d261';

COMMENT ON FUNCTION "__grizzle_qti"."row_lsejgdgypl"("__grizzle_qti"."text_lrmd2myv2u") IS 'row function 114e47eae7d8ac6124552ed8bda585de78d193c4d7ad1a588a824ac58920b8ef';

COMMENT ON DOMAIN "__grizzle_qti"."param_test_tools_tool_eucjt5jj27" IS 'pattern domain of parameter testTools.tool of definition b254c79114f3c5fac2e21faf73d51cffb240c8646a3868b427333024f6ce06ef';

COMMENT ON DOMAIN "__grizzle_qti"."text_mb4mzfzd2y" IS 'text domain of definition 873babdbfbb5e3c6f0782e3a7af57858ea74ee43e36f892d8bf7f598ac69d611';

COMMENT ON FUNCTION "__grizzle_qti"."row_mw47szc45z"("__grizzle_qti"."text_mb4mzfzd2y") IS 'row function 86ac0a48ea8d6aca8c851d756a7f771ad3e10ff44ff98a6837ed5e4387e06ff9';

COMMENT ON DOMAIN "__grizzle_qti"."text_hyov7n5kkc" IS 'text domain of definition 8d1adfe1313589a08998378de982efad8b243615de01f4b04f2f29d4ae5ece07';

COMMENT ON FUNCTION "__grizzle_qti"."row_qzrz3uplbr"("__grizzle_qti"."text_hyov7n5kkc") IS 'row function ece9aa5d9895a4d3bc0836b73c194e109f980ff49a6e0b9c0f5c4302bb18f448';

COMMENT ON DOMAIN "__grizzle_qti"."param_keys_identifier_muebfg6utc" IS 'pattern domain of parameter keys.identifier of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "__grizzle_qti"."param_questions_question_id_wmxoatjiew" IS 'pattern domain of parameter questions.questionId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "__grizzle_qti"."param_identifier_fleknwjj5i" IS 'pattern domain of parameter identifier of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "__grizzle_qti"."param_lesson_id_4grypfteav" IS 'pattern domain of parameter lessonId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "__grizzle_qti"."param_question_id_7ahb5xvb36" IS 'pattern domain of parameter questionId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "__grizzle_qti"."param_user_id_umxafpcg25" IS 'pattern domain of parameter userId of definition ddd32d73b40f820730ee8ad2ef92c5b84995dd07b17191e734d7a3885226cf30';

COMMENT ON DOMAIN "__grizzle_qti"."text_pitlhzcjbk" IS 'text domain of definition a6685111bd2b4f465eaf2a0ea7a433054aa00da6dfd84a0b94d99ca5a3061bfc';

COMMENT ON FUNCTION "__grizzle_qti"."row_n5fq2vyhfe"("__grizzle_qti"."text_pitlhzcjbk") IS 'row function 396273ca36786c7511d67332e08eb4ae3a7554f592771700cecf74479d4569e4';

COMMENT ON DOMAIN "__grizzle_qti"."param_names_content_name_dnhxfygk4m" IS 'pattern domain of parameter names.contentName of definition b99d65a256d6f758d2dcd7ea0308fafb6111539c91547444596630146f1f5ba9';

COMMENT ON DOMAIN "__grizzle_qti"."text_223td4tbse" IS 'text domain of definition ba04f095da1df4db7cd25e9d769ee58812327c7b80e2e46dab38d1125bfb0aef';

COMMENT ON FUNCTION "__grizzle_qti"."row_ff7tcfxrf7"("__grizzle_qti"."text_223td4tbse") IS 'row function f50670af5bb34f5c0e3b38915725ec6fc4ae9ce0faf47f8ac3f86ed14d5265a8';

COMMENT ON DOMAIN "__grizzle_qti"."param_choice_renames_fresh_uoxmnfyffh" IS 'pattern domain of parameter choiceRenames.fresh of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."param_choice_renames_response_bcp5yftius" IS 'pattern domain of parameter choiceRenames.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."param_gap_renames_copy_cbldegg7b5" IS 'pattern domain of parameter gapRenames.copy of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."param_gap_renames_gap_pm5vbblemh" IS 'pattern domain of parameter gapRenames.gap of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."param_gap_renames_response_6a4bp2z3mz" IS 'pattern domain of parameter gapRenames.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."param_response_renames_fresh_hfg7a7lme7" IS 'pattern domain of parameter responseRenames.fresh of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."param_response_shapes_response_6fbu7x26gh" IS 'pattern domain of parameter responseShapes.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."param_response_shifts_response_acl7btbyqs" IS 'pattern domain of parameter responseShifts.response of definition 3c233056251bbb99f7d216c76194ed13b0b21816013896d02a9eb4cf71152900';

COMMENT ON DOMAIN "__grizzle_qti"."text_sirotaokjh" IS 'text domain of definition bd28aee95c8369bdd5dabbd2cdd3f465bfa77b3ec87ec5dc44641acdbc8c7078';

COMMENT ON DOMAIN "__grizzle_qti"."param_before_vcjbkfbt7z" IS 'pattern domain of parameter before of definition d84b95d4f7913b82dd39ead8bce468f383ceeb74c5c6030448f35412376ace04';

COMMENT ON DOMAIN "__grizzle_qti"."param_from_sia7rj4gen" IS 'pattern domain of parameter from of definition d84b95d4f7913b82dd39ead8bce468f383ceeb74c5c6030448f35412376ace04';

COMMENT ON DOMAIN "__grizzle_qti"."text_avfs7tfm26" IS 'text domain of definition ce09f281495b0e33449390a6d07eaf17c8ff67e6d3ddf832e9b867c1dc5ced89';

COMMENT ON FUNCTION "__grizzle_qti"."row_ufvgqluvhw"("__grizzle_qti"."text_avfs7tfm26") IS 'row function 231285b600ae2a8ef5f2616052eaa7d7c6113514373cae6961b8bffd867bb653';

COMMENT ON DOMAIN "__grizzle_qti"."param_item_facets_value_2imbrgqkd7" IS 'pattern domain of parameter itemFacets.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_metadata_facets_value_6rojxq5dd3" IS 'pattern domain of parameter metadataFacets.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_modes_value_7hevdh6r3r" IS 'pattern domain of parameter modes.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_text_all_value_6lz6ds4nfa" IS 'pattern domain of parameter textAll.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_text_all_ne_value_zf74x4x2is" IS 'pattern domain of parameter textAllNe.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_text_any_value_5jkuxnsjpm" IS 'pattern domain of parameter textAny.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_text_any_ne_value_fqap2jhwwa" IS 'pattern domain of parameter textAnyNe.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_version_item_type_item_type_uqohdikrkk" IS 'pattern domain of parameter versionItemType.itemType of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_version_test_modes_value_vtri7l46me" IS 'pattern domain of parameter versionTestModes.value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_before_g7bjzqbpq4" IS 'pattern domain of parameter before of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_from_pcklrh7kt5" IS 'pattern domain of parameter from of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_owner_deucchhnox" IS 'pattern domain of parameter owner of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_title_mzbck3hvzp" IS 'pattern domain of parameter title of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."param_value_ki4663ewye" IS 'pattern domain of parameter value of definition 527f405739d1183fc008190e35885656a48a71f7dffc35b054e52a586f1e19e7';

COMMENT ON DOMAIN "__grizzle_qti"."text_rxh6ocower" IS 'text domain of definition cf173c761a0df3cb3f5509421e003437bfec8be6e7e41c377f02e1ad3ef22dc3';

COMMENT ON FUNCTION "__grizzle_qti"."row_4br4qpfq2v"("__grizzle_qti"."text_rxh6ocower") IS 'row function 6daf1868cb847576df6f67da74c173a10e13e7c3825e03145928f6be9a4cdbbb';

COMMENT ON DOMAIN "__grizzle_qti"."param_choice_renames_old_cr4kgtb57j" IS 'pattern domain of parameter choiceRenames.old of definition 3d0ada35a60d93be6a971d2b3fc0eb770db746575e7727ca7c92404056c08b10';

COMMENT ON DOMAIN "__grizzle_qti"."param_response_renames_old_dthhidjdhm" IS 'pattern domain of parameter responseRenames.old of definition 3d0ada35a60d93be6a971d2b3fc0eb770db746575e7727ca7c92404056c08b10';

COMMENT ON DOMAIN "__grizzle_qti"."text_jxk56jn7en" IS 'text domain of definition d5643b17ac08374ac8d2bfabb081d07c2dc77cf8a0c5fcad426a2cf0adf44347';

COMMENT ON FUNCTION "__grizzle_qti"."row_vvcq7hbmas"("__grizzle_qti"."text_jxk56jn7en") IS 'row function dc3a2a1678235ee1c2f177cde24197e4c1a63132bb07d8581da83411d35c6df4';

COMMENT ON DOMAIN "__grizzle_qti"."text_it4ljxdoa4" IS 'text domain of definition d82d9352f8d9e00688f4938432c7a2babde39c7f8f7d6a4739fa2d57a7b0d2f5';

COMMENT ON DOMAIN "__grizzle_qti"."param_match_all_clause_zxamc7xvvr" IS 'pattern domain of parameter matchAll.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "__grizzle_qti"."param_match_any_clause_zgvw667aqn" IS 'pattern domain of parameter matchAny.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_drive_clause_thqgtbm4hh" IS 'pattern domain of parameter metaDrive.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_match_all_clause_mj7xto32id" IS 'pattern domain of parameter metaMatchAll.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_match_any_clause_zhws63lv3p" IS 'pattern domain of parameter metaMatchAny.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "__grizzle_qti"."param_raw_xml_all_clause_qwip3q7euc" IS 'pattern domain of parameter rawXmlAll.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "__grizzle_qti"."param_raw_xml_any_clause_l2bylhhgcg" IS 'pattern domain of parameter rawXmlAny.clause of definition 8237e59405d1edbe81c2bbefb07871fabef296da07b52d7f5f62943edbfd49b4';

COMMENT ON DOMAIN "__grizzle_qti"."text_mcueyxbyk2" IS 'text domain of definition e41122b7169a0d23a0e0588fc700a19e7ae36ec8b916d91b711a9fd4770de2a2';

COMMENT ON DOMAIN "__grizzle_qti"."param_subject_subject_gz36mjtcx3" IS 'pattern domain of parameter subject.subject of definition 6da1a2445c3e08e7a66f053828b75ec6100a08cd38417d0c76114aaf10b94484';

COMMENT ON DOMAIN "__grizzle_qti"."text_iiclq33jga" IS 'text domain of definition ec31f3661404929541ef7c9a4dd9eb53f6d64674039a98c238c5d5bc019c032f';

COMMENT ON DOMAIN "__grizzle_qti"."param_sent_keys_key_774uqev3ef" IS 'pattern domain of parameter sentKeys.key of definition 22b09f98ebf70837a68c29b3895c1bf0bd2233346013af8d5c1c540744af71f1';

COMMENT ON DOMAIN "__grizzle_qti"."param_sent_key_2kpaiinqn6" IS 'pattern domain of parameter sentKey of definition 22b09f98ebf70837a68c29b3895c1bf0bd2233346013af8d5c1c540744af71f1';

COMMENT ON DOMAIN "__grizzle_qti"."text_rq2ysxttxs" IS 'text domain of definition f66f200010c3b5897aad6661edc0e2eba59c66f4e7f76dbc90e8881518dc6a6f';

COMMENT ON FUNCTION "__grizzle_qti"."row_yrg6mxx4xk"("__grizzle_qti"."text_rq2ysxttxs") IS 'row function 386951a3f49e262c4de41f345bee6b96dfd1723c2e6f7c1361d5e811a6d31ade';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_all_value_ul3csuoqpe" IS 'pattern domain of parameter metaAll.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_all_ne_value_f3evds2taa" IS 'pattern domain of parameter metaAllNe.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_any_value_slw66iy6lm" IS 'pattern domain of parameter metaAny.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_any_ne_value_3ptdwp542x" IS 'pattern domain of parameter metaAnyNe.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "__grizzle_qti"."param_metadata_strings_value_glkbnbzsce" IS 'pattern domain of parameter metadataStrings.value of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON DOMAIN "__grizzle_qti"."param_meta_value_xt5eflynm6" IS 'pattern domain of parameter metaValue of definition 271193ee79fd9fbe94c4b9dd7917ec2ab81c4917470445deb885de139e5fc4a0';

COMMENT ON FUNCTION "__grizzle_qti"."row_qmjnjzfxhg"("qti_content"."reference_kind", "qti_content"."document_root") IS 'row function e8988b9d0ca64a7a95ceb430e6604a62eb961f3041ce9a1c4412e0c801e69908';

COMMENT ON TABLE "__grizzle_qti"."timeback_key_head_2rcllqvhhn" IS 'head table of unit TimebackKey';

COMMENT ON TABLE "__grizzle_qti"."stored_l4acmr55xi" IS 'stored canonical relation 1bad0dfffd708bd6ad9cc010219478bfebff1be32b2ed6fb5ba9a3570d854664';

COMMENT ON TABLE "__grizzle_qti"."stored_pafa5soyjz" IS 'stored canonical relation 23e6dcb9fb73e6269485475da049fc1a5aa4a535b40c5cf0c82a6f0f13c38955';

COMMENT ON TABLE "__grizzle_qti"."stored_ub2ta2fhfi" IS 'stored canonical relation 377a68ffc86b698e2243254d17744ca92e85f97369f79d0c1ae34c3676bfd710';

COMMENT ON TABLE "__grizzle_qti"."stored_7vlqtmwgq3" IS 'stored canonical relation 4ee610a9089c363e4e64eb53943f4638ee7dd05e944ac19df3012ca62a75fcf9';

COMMENT ON TABLE "__grizzle_qti"."stored_bbka6wu3ss" IS 'stored canonical relation 5483e1d2ae2681d0619e35a4e52e6e405a5d2600c1e4fa13329cdbb08ac83ccd';

COMMENT ON TABLE "__grizzle_qti"."stored_ysotk5jeif" IS 'stored canonical relation 57db38239a2b70f01889836193e1f40df295a850f87f27f51c76ed723b8111ad';

COMMENT ON TABLE "__grizzle_qti"."stored_dqocumdrd6" IS 'stored canonical relation 6814750da93d12e5680830a7ac43d9f893c31bdccc803bcb68b2f117d505c7d5';

COMMENT ON TABLE "__grizzle_qti"."stored_kdx3oittoi" IS 'stored canonical relation 83a2d25c5113f1e18daa1dfa02890ae47e5484c02f1b5d3144de18a27cf69f10';

COMMENT ON TABLE "__grizzle_qti"."stored_pg4wshu53i" IS 'stored canonical relation 84cb05816d5f0f058f30f51e020b5ce4a130eb21c09c91b7937ead4820a6fc43';

COMMENT ON TABLE "__grizzle_qti"."stored_yn4lqvjkqo" IS 'stored canonical relation 958444c29c7a62fa54779c3360e0ddb6b647ca1374ad1282751c64452f69f45d';

COMMENT ON TABLE "__grizzle_qti"."stored_b7lpi43anj" IS 'stored canonical relation e5195ea416a396f583cb748ef2fd4f26af99988e0b269612696125637204728c';

COMMENT ON TABLE "__grizzle_qti"."package_founding_uhrajutine" IS 'founding of unit Package';

COMMENT ON TABLE "__grizzle_qti"."rubric_version_founding_wzhy7zj4ez" IS 'founding of unit RubricVersion';

COMMENT ON TABLE "__grizzle_qti"."timeback_body_founding_amwskuitir" IS 'founding of unit TimebackBody';

COMMENT ON TABLE "__grizzle_qti"."timeback_content_founding_qfj2eloc3p" IS 'founding of unit TimebackContent';

COMMENT ON TABLE "__grizzle_qti"."timeback_media_founding_n6hkmgydkf" IS 'founding of unit TimebackMedia';

COMMENT ON TABLE "__grizzle_qti"."timeback_raw_xml_founding_63gcptln57" IS 'founding of unit TimebackRawXml';

COMMENT ON TABLE "__grizzle_qti"."timeback_source_founding_muv5gvwt5k" IS 'founding of unit TimebackSource';

COMMENT ON TABLE "__grizzle_qti"."timeback_title_founding_nntyizchds" IS 'founding of unit TimebackTitle';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_adaptive_pool_item_ju22c6jrvv"() IS 'immutability guard of AdaptivePoolItem';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_adaptive_ref_53hpu7xll5"() IS 'immutability guard of AdaptiveRef';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_adaptive_ref_target_tw7qrccff6"() IS 'immutability guard of AdaptiveRefTarget';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_adaptive_section_idch23qfff"() IS 'immutability guard of AdaptiveSection';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_body_content_tobv3y2azt"() IS 'immutability guard of BodyContent';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_body_slot_h6xpk22uwj"() IS 'immutability guard of BodySlot';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_change_revision_3mq3goywvp"() IS 'immutability guard of ChangeRevision';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_choice_4dx7qxfvve"() IS 'immutability guard of Choice';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_choice_rename_4nvi2o57ir"() IS 'immutability guard of ChoiceRename';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_content_trjrn7kzvd"() IS 'immutability guard of Content';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_content_json_vnh3abfyaf"() IS 'immutability guard of ContentJson';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_content_raw_xml_y3vj3wj2qs"() IS 'immutability guard of ContentRawXml';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_custom_operator_call_piypnnutei"() IS 'immutability guard of CustomOperatorCall';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_custom_operator_definition_q6625nt2uf"() IS 'immutability guard of CustomOperatorDefinition';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_custom_operator_operand_cb6yunvw4m"() IS 'immutability guard of CustomOperatorOperand';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_declaration_name_on7hrafiqb"() IS 'immutability guard of DeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_digital_material_zirqqliv54"() IS 'immutability guard of DigitalMaterial';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_document_noh7wufotj"() IS 'immutability guard of Document';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_document_change_vxjaq4xw74"() IS 'immutability guard of DocumentChange';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_document_key_3y2jnvoisk"() IS 'immutability guard of DocumentKey';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_document_metadata_44xuq3tdsa"() IS 'immutability guard of DocumentMetadata';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_document_owner_npkr7jqhkr"() IS 'immutability guard of DocumentOwner';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_document_reference_i4ywphjjao"() IS 'immutability guard of DocumentReference';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_document_version_pijoqqym56"() IS 'immutability guard of DocumentVersion';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_feedback_dfzan5532r"() IS 'immutability guard of Feedback';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_feedback_question_wrhebfmlyl"() IS 'immutability guard of FeedbackQuestion';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_feedback_question_withdrawn_gwjgbpi4s3"() IS 'immutability guard of FeedbackQuestionWithdrawn';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_feedback_text_nwolbhgvhy"() IS 'immutability guard of FeedbackText';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_feedback_withdrawn_5oo3fxis3v"() IS 'immutability guard of FeedbackWithdrawn';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_foreign_prefixed_read_dhym6cldg2"() IS 'immutability guard of ForeignPrefixedRead';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_gap_rename_m224ccdf5m"() IS 'immutability guard of GapRename';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_interaction_7pog3n5qgg"() IS 'immutability guard of Interaction';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_interaction_expected_length_su32k7xcag"() IS 'immutability guard of InteractionExpectedLength';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_interaction_expected_lines_bid2vnkchs"() IS 'immutability guard of InteractionExpectedLines';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_item_mode_67els2w5yt"() IS 'immutability guard of ItemMode';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_item_ref_section_wrf7ymawk2"() IS 'immutability guard of ItemRefSection';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_item_ref_trait_o6iycu6iqi"() IS 'immutability guard of ItemRefTrait';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_json_slot_njieucbcuj"() IS 'immutability guard of JsonSlot';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_json_slot_media_25267knbwk"() IS 'immutability guard of JsonSlotMedia';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_late_submission_eypxgsmsej"() IS 'immutability guard of LateSubmission';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_max_attempts_dhoxgrn4ll"() IS 'immutability guard of MaxAttempts';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_max_time_aldcjojqfy"() IS 'immutability guard of MaxTime';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_media_7lkus7gewb"() IS 'immutability guard of Media';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_media_absent_rdixffno6u"() IS 'immutability guard of MediaAbsent';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_media_address_xa3qusdwwh"() IS 'immutability guard of MediaAddress';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_media_content_name_kp5oxkptr2"() IS 'immutability guard of MediaContentName';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_media_file_ggtxf26o5a"() IS 'immutability guard of MediaFile';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_media_reference_6lfjc4hxer"() IS 'immutability guard of MediaReference';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_media_url_hrldobmgyy"() IS 'immutability guard of MediaUrl';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_metadata_facet_7x6m7fgrfs"() IS 'immutability guard of MetadataFacet';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_metadata_string_pavakedi6a"() IS 'immutability guard of MetadataString';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_min_time_mujgtgapuk"() IS 'immutability guard of MinTime';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_module_path_2l7zdsvusk"() IS 'immutability guard of ModulePath';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_normal_maximum_p3jaaco7uo"() IS 'immutability guard of NormalMaximum';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_operand_literal_gevcaervw3"() IS 'immutability guard of OperandLiteral';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_operand_variable_iiwvxqf3ln"() IS 'immutability guard of OperandVariable';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_outcome_external_scored_r3suexa4u4"() IS 'immutability guard of OutcomeExternalScored';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_outcome_hidden_from_candidate_jqg4agncbs"() IS 'immutability guard of OutcomeHiddenFromCandidate';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_package_ywso4xifpb"() IS 'immutability guard of Package';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_package_manifest_yjkfranoen"() IS 'immutability guard of PackageManifest';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_packaged_reference_aehxlwefpl"() IS 'immutability guard of PackagedReference';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_put_attempt_qqst2qwdt7"() IS 'immutability guard of PutAttempt';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_raw_xml_bytes_yjuiroom7b"() IS 'immutability guard of RawXmlBytes';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_reference_target_huvrk3rdpy"() IS 'immutability guard of ReferenceTarget';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_repaired_revision_afsgjlmmdu"() IS 'immutability guard of RepairedRevision';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_response_rename_7uihx5f3ln"() IS 'immutability guard of ResponseRename';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_response_shape_bztlqapif4"() IS 'immutability guard of ResponseShape';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_response_value_shift_hdkxbytgxl"() IS 'immutability guard of ResponseValueShift';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_revision_floor_xq5m5jrjyn"() IS 'immutability guard of RevisionFloor';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_all_any_3uwl5n3etr"() IS 'immutability guard of RubricAllAny';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_applied_mwhkdarjew"() IS 'immutability guard of RubricApplied';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_block_view_cj5lc7vpf4"() IS 'immutability guard of RubricBlockView';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_cap_ggeavdymv4"() IS 'immutability guard of RubricCap';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_criterion_jobp45dhsc"() IS 'immutability guard of RubricCriterion';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_k_of_n_2tuwywrk2r"() IS 'immutability guard of RubricKOfN';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_role_gtaajcfrln"() IS 'immutability guard of RubricRole';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_use_3rmimcenza"() IS 'immutability guard of RubricUse';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_version_56dc72j7ej"() IS 'immutability guard of RubricVersion';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_rubric_weight_5bgqzzkrzb"() IS 'immutability guard of RubricWeight';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_scope_lhkh74zmoc"() IS 'immutability guard of Scope';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_scorer_rubric_gkxtbtcjj5"() IS 'immutability guard of ScorerRubric';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_section_p2ucvywijz"() IS 'immutability guard of Section';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_section_shuffle_vibrm5ocax"() IS 'immutability guard of SectionShuffle';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_session_control_2m62sa5owr"() IS 'immutability guard of SessionControl';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_source_bytes_5lc7iapfd7"() IS 'immutability guard of SourceBytes';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_source_slot_kyzjzxdxhv"() IS 'immutability guard of SourceSlot';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_structure_attribute_v44gi74quf"() IS 'immutability guard of StructureAttribute';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_structure_item_ref_fykhiodmq7"() IS 'immutability guard of StructureItemRef';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_structure_nested_ref_ex77pklp67"() IS 'immutability guard of StructureNestedRef';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_structure_outcome_7jcbwncjqe"() IS 'immutability guard of StructureOutcome';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_structure_part_xeel7ca45j"() IS 'immutability guard of StructurePart';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_structure_rule_kfaftyhimi"() IS 'immutability guard of StructureRule';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_structure_section_cokvqr2kng"() IS 'immutability guard of StructureSection';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_subsection_3p6wp65yvh"() IS 'immutability guard of Subsection';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_identifier_cbpyisodzu"() IS 'immutability guard of TestIdentifier';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_member_qk3tkd42gp"() IS 'immutability guard of TestMember';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_part_l6nr4dczyk"() IS 'immutability guard of TestPart';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_part_title_ytf2zuoxaj"() IS 'immutability guard of TestPartTitle';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_root_75pnarnmqn"() IS 'immutability guard of TestRoot';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_structure_d5i777bdy3"() IS 'immutability guard of TestStructure';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_tool_h5o43by6gu"() IS 'immutability guard of TestTool';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_test_tools_6jb7kchyeq"() IS 'immutability guard of TestTools';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_title_bytes_grjjitkox2"() IS 'immutability guard of TitleBytes';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_typed_declaration_name_hagbl7l3ut"() IS 'immutability guard of TypedDeclarationName';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_uncounting_end_attempt_imtng5h3g7"() IS 'immutability guard of UncountingEndAttempt';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_undeliverable_test_ntcqnwhiy5"() IS 'immutability guard of UndeliverableTest';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_unlimited_attempts_2hfx4ibslw"() IS 'immutability guard of UnlimitedAttempts';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_document_fcxgjmbarm"() IS 'immutability guard of VersionDocument';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_interaction_kuttjcuduo"() IS 'immutability guard of VersionInteraction';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_item_count_vjw5caiw7v"() IS 'immutability guard of VersionItemCount';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_item_type_yrlykolk4l"() IS 'immutability guard of VersionItemType';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_json_nc3cg55zoc"() IS 'immutability guard of VersionJson';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_listing_4t6dbeyvmw"() IS 'immutability guard of VersionListing';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_prompt_g3cr7z4hti"() IS 'immutability guard of VersionPrompt';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_raw_xml_luxmtf3jth"() IS 'immutability guard of VersionRawXml';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_repair_d4mf5td6sn"() IS 'immutability guard of VersionRepair';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_sent_2u7mtk2n64"() IS 'immutability guard of VersionSent';

COMMENT ON FUNCTION "__grizzle_qti"."immutable_version_test_mode_xi4tsr7lwy"() IS 'immutability guard of VersionTestMode';

COMMENT ON SCHEMA "__qti_content_t5dgld2cbq" IS 'whole views of schema qti_content';

COMMENT ON SCHEMA "__qti_current_mrtbklplqg" IS 'whole views of schema qti_current';

COMMENT ON SCHEMA "__qti_history_62vs56t6ci" IS 'whole views of schema qti_history';

COMMENT ON SCHEMA "__qti_lists_dt52clx4l4" IS 'whole views of schema qti_lists';

COMMENT ON SCHEMA "__qti_rubrics_rznul3724x" IS 'whole views of schema qti_rubrics';
