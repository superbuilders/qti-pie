CREATE INDEX "__attribute_ix_package_name_kind_u2xozvw2wa" ON "qti"."attribute" USING btree ("package", "name", "kind");

CREATE INDEX "__attribute_ix_package_path_pg_catalog_width_bucket_pd6oyjex2r" ON "qti"."attribute" USING btree ("package", "path", ("pg_catalog"."width_bucket"((NULLIF(("qti"."__constant_pt2nlf5tfe"())["pg_catalog"."width_bucket"(NULLIF(("qti"."__constant_bqoq27hf4b"())["pg_catalog"."width_bucket"("governor", "qti"."__constant_rxqruxgxt6"())], (-1)::bigint)::smallint * 413::bigint + "name", "qti"."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, "qti"."__constant_clkl2ozih5"()) % 2), (NULLIF(("qti"."__constant_knqq7teaua"())["pg_catalog"."width_bucket"((NULLIF(("qti"."__constant_pt2nlf5tfe"())["pg_catalog"."width_bucket"(NULLIF(("qti"."__constant_bqoq27hf4b"())["pg_catalog"."width_bucket"("governor", "qti"."__constant_rxqruxgxt6"())], (-1)::bigint)::smallint * 413::bigint + "name", "qti"."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, "qti"."__constant_clkl2ozih5"())], (-1)::bigint)::smallint), "start");

CREATE INDEX "__attribute_ix_package_path_name_kind_value_digest_nuvl7i75vd" ON "qti"."attribute" USING btree ("package", "path", "name", "kind", "value_digest");

CREATE INDEX "__candidate_path_ix_package_target_6vqzdz37df" ON "qti"."candidate_path" USING btree ("package", "target");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "member_name_digest");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "name_digest");

CREATE INDEX "__document_ix_package_assembled_ha7ljzwdc5" ON "qti"."document" USING btree ("package", "assembled");

CREATE INDEX "__file_ix_package_path_scope_7xmywfgdth" ON "qti"."file" USING btree ("package", "path", "scope");

CREATE INDEX "__file_path_ix_package_target_bcslhqdpz7" ON "qti"."file_path" USING btree ("package", "target");

CREATE INDEX "__fragment_context_ref_ix_attribute_identifier_kind_pwcxnr27km" ON "qti"."fragment_context_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_feedback_ref_ix_attribute_identifier_seb6fwpevd" ON "qti"."fragment_feedback_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_printed_ref_ix_attribute_identifier_kind_rvyu6hyn5x" ON "qti"."fragment_printed_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_scope_ix_contexts_document_feedbacks_7o6ndg23f4" ON "qti"."fragment_scope" USING btree ("contexts", "document", "feedbacks", "package", "prints", "templates");

CREATE INDEX "__fragment_template_ref_ix_attribute_identifier_ypbawdd6ec" ON "qti"."fragment_template_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__instance_ix_assembly_package_assembly_kind_site_n33s6nzyxf" ON "qti"."instance" USING btree ("assembly", "package", "assembly_kind", "site_document", "start");

CREATE INDEX "__instance_ix_choices_document_hottexts_ids_package_6j6ghrkf46" ON "qti"."instance" USING btree ("choices", "document", "hottexts", "ids", "package");

CREATE INDEX "__instance_ix_document_package_root_kind_nkgaklmucx" ON "qti"."instance" USING btree ("document", "package", "root_kind");

CREATE INDEX "__instance_ix_package_assembly_kind_start_52zlp5kksp" ON "qti"."instance" USING btree ("package", "assembly_kind", "start");

CREATE INDEX "__instance_ix_package_start_document_ywontbbqhm" ON "qti"."instance" USING btree ("package", "start", "document");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_l2s7ywszoy" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_em5smlkv7y");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_7udfl4bz3c" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ml42oesjn5");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_v22vf6pmu6" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ph3lmj2a3i");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_6ekwrewu4j" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_sl6clonewv");

CREATE INDEX "__interaction_attribute_ix_name_path_start_package_4kzzuik4c4" ON "qti"."interaction_attribute" USING btree ("name", "path", "start", "__package_py2hqgnzbf");

CREATE INDEX "__interaction_attribute_ix_package_path_name_kind_bvmpakgzzc" ON "qti"."interaction_attribute" USING btree ("package", "path", "name", "kind", "value_digest");

CREATE INDEX "__interaction_attribute_ix_package_path_root_kind_jiy5thoamk" ON "qti"."interaction_attribute" USING btree ("package", "path", "root_kind", "kind", "name");

CREATE INDEX "__item_ref_href_ix_package_target_6kwzgt4wre" ON "qti"."item_ref_href" USING btree ("package", "target");

CREATE INDEX "__node_ix_elements_kind_package_parent_path_h2akwvai7m" ON "qti"."node" USING btree ("elements", "kind", "package", "parent", "path") WHERE "elements" > 0::bigint;

CREATE INDEX "__node_ix_kind_package_parent_parent_kind_path_ar6egz75ui" ON "qti"."node" USING btree ("kind", "package", "parent", "parent_kind", "path");

CREATE INDEX "__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" ON "qti"."node" USING btree ("package", "kind", "element_children", "parent_kind");

CREATE INDEX "__node_ix_package_nearest_kind_kind_te7fjbqd36" ON "qti"."node" USING btree ("package", "nearest_kind", "kind");

CREATE INDEX "__node_ix_package_path_at_parent_rafmcwol76" ON "qti"."node" USING btree ("package", "path", "at", "parent");

CREATE INDEX "__node_ix_package_path_kind_end_7lds4y6b42" ON "qti"."node" USING btree ("package", "path", "kind", "end");

CREATE INDEX "__node_ix_package_path_kind_parent_kind_element_4i3tlpu47i" ON "qti"."node" USING btree ("package", "path", "kind", "parent_kind", "element_children");

CREATE INDEX "__node_ix_package_path_kind_parent_kind_elements_joehbu4lt4" ON "qti"."node" USING btree ("package", "path", "kind", "parent_kind", "elements");

CREATE INDEX "__node_ix_package_path_nearest_kind_we2626dvsv" ON "qti"."node" USING btree ("package", "path", "nearest_kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_t2d3kq2wm4" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements");

CREATE INDEX "__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" ON "qti"."placed_binding" USING btree ("package", "adaptive", "attribute");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

CREATE INDEX "__placed_expression_ix_package_path_start_5zxaoolb7y" ON "qti"."placed_expression" USING btree ("package", "path", "start");

CREATE INDEX "__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" ON "qti"."placed_hottext" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_share_target_ix_assembly_assembly_kind_aq6uuxrfxp" ON "qti"."placed_share_target" USING btree ("assembly", "assembly_kind", "instance", "package", "path");

CREATE INDEX "__placed_share_target_ix_assembly_package_target_l6gfxbsrsm" ON "qti"."placed_share_target" USING btree ("assembly", "package", "target", "target_instance");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_zqiqriaygp" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "root_kind");

CREATE INDEX "__reference_path_ix_package_name_rgnwyvaxoc" ON "qti"."reference_path" USING btree ("package", "name");

CREATE INDEX "__reference_path_ix_package_target_yoy7ou3ghw" ON "qti"."reference_path" USING btree ("package", "target");

CREATE INDEX "__share_fragment_ix_assembled_package_path_ctg2qnh64x" ON "qti"."share_fragment" USING btree ("assembled", "package", "path");

CREATE INDEX "__text_reference_path_ix_package_target_zlcnodi5ns" ON "qti"."text_reference_path" USING btree ("package", "target");

CREATE INDEX "__variable_ref_ix_package_path_root_kind_merm4oeh73" ON "qti"."variable_ref" USING btree ("package", "path", "root_kind");

CREATE INDEX "__canonical_0284_c_4_cd_887_e_7_ef_0_ix_package_qwlrz6j372" ON "qti"."__stored_7h3qh32tma" USING btree ("package", "path", "start", ("pg_catalog"."octet_length"("value")));

CREATE INDEX "__canonical_0_bb_1_a_9_c_45_daec_6_e_2_ix_package_uunsb32eu5" ON "qti"."__stored_ktszo2ex5g" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_0_e_97333_acee_9_ffa_7_ix_package_owner_beo3ncynti" ON "qti"."__stored_ubamlaztig" USING btree ("package", "owner", "path", "end");

CREATE INDEX "__canonical_38_c_17_c_66_d_4254_b_2_d_ix_package_5xykxa6tn2" ON "qti"."__stored_2n4xihnmoi" USING btree ("package", "kind", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_3947_bd_6_f_61032047_ix_package_target_ashu2moxit" ON "qti"."__stored_xe2yohhxtj" USING btree ("package", "target_path", "named");

CREATE INDEX "__canonical_5_b_5330046_d_221_e_76_ix_assembly_go4jw74dda" ON "qti"."__stored_2lr4y4i5os" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_5_d_9_a_6_cda_855485_a_8_ix_package_eha232tt3h" ON "qti"."__stored_mrnejdsecq" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_611705_f_112639_ce_7_ix_package_path_h2vqvou3n7" ON "qti"."__stored_yhk63pvndl" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_6_c_2025_bcf_1_f_7_bfa_6_ix_assembly_3eo6wdz4xt" ON "qti"."__stored_slvwgzojlu" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_qoo25cpqa7" ON "qti"."__stored_jao5c5qzpu" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_4lbp5abrbe" ON "qti"."__stored_jao5c5qzpu" USING btree ("package", "assembly", "parent", "instance");

CREATE INDEX "__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_rtmly2dgxd" ON "qti"."__stored_jao5c5qzpu" USING btree ("package", "path");

CREATE INDEX "__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_opbaul47g5" ON "qti"."__stored_jao5c5qzpu" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_79_b_44_ad_9_ac_1859_f_7_ix_package_x6ounawtaf" ON "qti"."__stored_umveagz4hd" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_808354_f_84_e_9_c_4_f_48_ix_package_icq3gboemb" ON "qti"."__stored_bu4ak4xppc" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_808354_f_84_e_9_c_4_f_48_ix_package_bfz2ssb7ez" ON "qti"."__stored_bu4ak4xppc" USING btree ("package", "identifier");

CREATE INDEX "__canonical_860_bac_384_ba_5_afb_2_ix_package_path_f7xkn76uux" ON "qti"."__stored_aqqfnughtr" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_980879_dfd_809_e_300_ix_package_value_iaaw25b2ez" ON "qti"."__stored_ylo7g4fqkt" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_a_46_e_6_ba_9438_a_430_e_ix_package_sycfkmziwd" ON "qti"."__stored_veaw74z6wq" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_ada_5_b_89_b_7_ab_36_b_48_ix_package_d6knqzngpr" ON "qti"."__stored_qgwmp3pc2x" USING btree ("package", "path", "state");

CREATE INDEX "__canonical_b_0_c_7_fb_16_bd_93_a_6_c_4_ix_package_4zdes6x6j4" ON "qti"."__stored_nn6ob5iprc" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_bc_01_a_759_a_6937620_ix_package_yfei6w3vnq" ON "qti"."__stored_lyj64prqck" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.QTI_CONTEXT'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_bc_01_a_759_a_6937620_ix_package_xbmvyro33t" ON "qti"."__stored_lyj64prqck" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.completionStatus'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_bc_01_a_759_a_6937620_ix_package_yxef66ev5d" ON "qti"."__stored_lyj64prqck" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_bc_01_a_759_a_6937620_ix_package_tm7hf4et2g" ON "qti"."__stored_lyj64prqck" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.numAttempts'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_bc_01_a_759_a_6937620_ix_package_pdho3sxn6b" ON "qti"."__stored_lyj64prqck" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_c_18_faba_3440646_b_7_ix_assembly_xomo7eofw7" ON "qti"."__stored_3z5snm4qdu" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_cc_39_fde_2_cd_00_f_1_c_8_ix_package_6ykfg7zcfe" ON "qti"."__stored_goipg23yfn" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_d_7_e_64_f_3_cdd_540140_ix_package_path_6qwoec4b52" ON "qti"."__stored_yca6rwm45j" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_fe_82_b_7_a_1_c_2758_ef_9_ix_package_ghcjxh3cbq" ON "qti"."__stored_2itemaqkw6" USING btree ("package", "path", "seps", "start");

CREATE INDEX "__canonical_fe_82_b_7_a_1_c_2758_ef_9_ix_package_47zyt7bodh" ON "qti"."__stored_2itemaqkw6" USING btree ("package", "path", "seps", "start") WHERE "seps" > 0::bigint;

CREATE INDEX "__align_scope_ix_package_path_element_children_xg4yqn5fw3" ON "qti_queries"."__stored_7yijbt3wp5" USING btree ("package", "path", "element_children");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_hfir65reze" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_4tz2fdcpox" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_kcukatmjgp" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_jlmwzsxj7f" ON "qti_queries"."__stored_xvqbjiwluk" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" ON "qti_queries"."__stored_rzfjejowx5" USING btree ("package", "path", "adaptive", "attribute");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_6evl4vbzwe" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_target_uhmlax6am2" ON "qti_queries"."__stored_6evl4vbzwe" USING btree ("package", "assembly", "target", "instance");

CREATE INDEX "__choice_interaction_ix_package_path_start_6s6lbj54x4" ON "qti_queries"."__stored_yahpdln2v3" USING btree ("package", "path", "start");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_svss7uvpuz" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_svss7uvpuz" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_zq5u76hf4r" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_mntfjmpzkr" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_rmniqgsjkf" USING btree ("package", "path", "start", "type");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti_queries"."__stored_wysni2kgnr" USING btree ("package", "path", "root_kind");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_3txlbtwpt2" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_bqj2di3a63" ON "qti_queries"."__stored_cc4zrts7mz" USING btree ("assembly", "instance", "package", "path", "base_type", "operator");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_hxbxbbyvsr" ON "qti_queries"."__stored_cc4zrts7mz" USING btree ("assembly", "instance", "package", "path", "base_type", "operator_kind", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_cc4zrts7mz" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_cc4zrts7mz" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_ozrxhljzaw" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_j47smqw4z6" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_j47smqw4z6" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_tjcb7avawh" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_b4c4mfpn2c" USING btree ("package", "path", "select");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti_queries"."__stored_7li3oz7u7u" USING btree ("package", "external", "kind");

CREATE INDEX "__site_path_ix_package_path_start_kind_jvzi5gy2sk" ON "qti_queries"."__stored_lyigyygnnk" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__site_path_ix_package_path_start_target_7dzkwxd2iu" ON "qti_queries"."__stored_lyigyygnnk" USING btree ("package", "path", "start", "target");

CREATE INDEX "__structure_node_ix_package_identifier_path_kind_nttjut4uhn" ON "qti_queries"."__stored_hxxicx7fss" USING btree ("package", "identifier", "path", "kind");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_hxxicx7fss" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_hxxicx7fss" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_qhe7dnr5a4" USING btree ("package", "path", "start");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_hzqv74s3bz" USING btree ("package", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_w5xb5xqdxe" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_parn5c3dhr" ON "qti_views"."__stored_krq47rvu3x" USING btree ("package", "path", "declaration_kind");

CREATE INDEX "__declaration_name_ix_package_path_identifier_6lsz72gsqs" ON "qti_views"."__stored_krq47rvu3x" USING btree ("package", "path", "identifier", "cardinality", "declaration_kind");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_qv3k7iolte" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_qv3k7iolte" USING btree ("package", "path", "admitted");

CREATE INDEX "__lang_value_ix_package_scope_path_vqr2n255nc" ON "qti_views"."__stored_6hn3gjpdye" USING btree ("package", "scope", "path");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_bxkjuilzct" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_haysnk5iiz" ON "qti_views"."__stored_bxkjuilzct" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_rukow3vyy5" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__record_node_ix_package_path_kind_parent_kind_op5j4vrc63" ON "qti_views"."__stored_rukow3vyy5" USING btree ("package", "path", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_6escrm7uf2" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__ssml_value_ix_package_path_start_kind_dihqwydb3d" ON "qti_views"."__stored_6escrm7uf2" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_2ts4vbtad2" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_6kjf7ssgms" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_4949_fe_27_b_79_f_6_ad_5_ix_package_2hrqi5vxvz" ON "qti_views"."__stored_ots34y5zix" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"('.'::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint));

CREATE INDEX "__canonical_54761_fcc_755_b_60_df_ix_package_ajvzcg2zr6" ON "qti_views"."__stored_z2zw6klb52" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_54761_fcc_755_b_60_df_ix_package_path_7ayflmpmef" ON "qti_views"."__stored_z2zw6klb52" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_771_bbe_2759_a_56119_ix_package_ibsttk2rgv" ON "qti_views"."__stored_7zmwdwnltd" USING btree ("package", "document");

CREATE INDEX "__canonical_86044_fa_84_a_26_ed_1_c_ix_assembly_d5fdelv5jy" ON "qti_views"."__stored_l52r5ift7r" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_bc_9_c_201_e_0_daf_57_db_ix_package_vhhiaykgrz" ON "qti_views"."__stored_g5bkwbrvtv" USING btree ("package", "variable");

CREATE INDEX "__canonical_f_76591_a_4821_b_06_b_0_ix_package_64eu5fsk3h" ON "qti_views"."__stored_7jqznw3xga" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_f_76591_a_4821_b_06_b_0_ix_package_7c7rhzwhmr" ON "qti_views"."__stored_7jqznw3xga" USING btree ("package", "attribute");

COMMENT ON INDEX "qti"."__attribute_ix_name_path_start_package_a_4_p_2_u_7_hk4lma32u7" IS 'btree index Attribute(name, path, start, __package_a4p2u7pv6l)';

COMMENT ON INDEX "qti"."__attribute_ix_package_name_kind_u2xozvw2wa" IS 'btree index Attribute(package, name, kind)';

COMMENT ON INDEX "qti"."__attribute_ix_package_path_pg_catalog_width_bucket_pd6oyjex2r" IS 'btree index Attribute(package, path, ("pg_catalog"."width_bucket"((NULLIF((""."__constant_pt2nlf5tfe"())["pg_catalog"."width_bucket"(NULLIF((""."__constant_bqoq27hf4b"())["pg_catalog"."width_bucket"("governor", ""."__constant_rxqruxgxt6"())], (-1)::bigint)::smallint * 413::bigint + "name", ""."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, ""."__constant_clkl2ozih5"()) % 2), (NULLIF((""."__constant_knqq7teaua"())["pg_catalog"."width_bucket"((NULLIF((""."__constant_pt2nlf5tfe"())["pg_catalog"."width_bucket"(NULLIF((""."__constant_bqoq27hf4b"())["pg_catalog"."width_bucket"("governor", ""."__constant_rxqruxgxt6"())], (-1)::bigint)::smallint * 413::bigint + "name", ""."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, ""."__constant_clkl2ozih5"())], (-1)::bigint)::smallint), start)';

COMMENT ON INDEX "qti"."__attribute_ix_package_path_name_kind_value_digest_nuvl7i75vd" IS 'btree index Attribute(package, path, name, kind, valueDigest), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__candidate_path_ix_package_target_6vqzdz37df" IS 'btree index CandidatePath(package, target)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" IS 'btree index DataSsmlProperty(member, package, path, start, memberNameDigest)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" IS 'btree index DataSsmlProperty(member, package, path, start, nameDigest)';

COMMENT ON INDEX "qti"."__document_ix_package_assembled_ha7ljzwdc5" IS 'btree index Document(package, assembled)';

COMMENT ON INDEX "qti"."__file_ix_package_path_scope_7xmywfgdth" IS 'btree index File(package, path, scope)';

COMMENT ON INDEX "qti"."__file_path_ix_package_target_bcslhqdpz7" IS 'btree index FilePath(package, target)';

COMMENT ON INDEX "qti"."__fragment_context_ref_ix_attribute_identifier_kind_pwcxnr27km" IS 'btree index FragmentContextRef(attribute, identifier, kind, package, path, start)';

COMMENT ON INDEX "qti"."__fragment_feedback_ref_ix_attribute_identifier_seb6fwpevd" IS 'btree index FragmentFeedbackRef(attribute, identifier, kind, package, path, start)';

COMMENT ON INDEX "qti"."__fragment_printed_ref_ix_attribute_identifier_kind_rvyu6hyn5x" IS 'btree index FragmentPrintedRef(attribute, identifier, kind, package, path, start)';

COMMENT ON INDEX "qti"."__fragment_scope_ix_contexts_document_feedbacks_7o6ndg23f4" IS 'btree index FragmentScope(contexts, document, feedbacks, package, prints, templates)';

COMMENT ON INDEX "qti"."__fragment_template_ref_ix_attribute_identifier_ypbawdd6ec" IS 'btree index FragmentTemplateRef(attribute, identifier, kind, package, path, start)';

COMMENT ON INDEX "qti"."__instance_ix_assembly_package_assembly_kind_site_n33s6nzyxf" IS 'btree index Instance(assembly, package, assemblyKind, siteDocument, start)';

COMMENT ON INDEX "qti"."__instance_ix_choices_document_hottexts_ids_package_6j6ghrkf46" IS 'btree index Instance(choices, document, hottexts, ids, package)';

COMMENT ON INDEX "qti"."__instance_ix_document_package_root_kind_nkgaklmucx" IS 'btree index Instance(document, package, rootKind)';

COMMENT ON INDEX "qti"."__instance_ix_package_assembly_parent_site_document_rhsvfhzw3v" IS 'btree index Instance(package, assembly, parent, siteDocument, start)';

COMMENT ON INDEX "qti"."__instance_ix_package_assembly_kind_start_52zlp5kksp" IS 'btree index Instance(package, assemblyKind, start)';

COMMENT ON INDEX "qti"."__instance_ix_package_start_document_ywontbbqhm" IS 'btree index Instance(package, start, document)';

COMMENT ON INDEX "qti"."__instance_ix_start_package_capwbknxpj_i3wmes3nbl" IS 'btree index Instance(start, __package_capwbknxpj)';

COMMENT ON INDEX "qti"."__interaction_attribute_ix_kind_name_path_start_l2s7ywszoy" IS 'btree index InteractionAttribute(kind, name, path, start, __package_em5smlkv7y)';

COMMENT ON INDEX "qti"."__interaction_attribute_ix_kind_name_path_start_7udfl4bz3c" IS 'btree index InteractionAttribute(kind, name, path, start, __package_ml42oesjn5)';

COMMENT ON INDEX "qti"."__interaction_attribute_ix_kind_name_path_start_v22vf6pmu6" IS 'btree index InteractionAttribute(kind, name, path, start, __package_ph3lmj2a3i)';

COMMENT ON INDEX "qti"."__interaction_attribute_ix_kind_name_path_start_6ekwrewu4j" IS 'btree index InteractionAttribute(kind, name, path, start, __package_sl6clonewv)';

COMMENT ON INDEX "qti"."__interaction_attribute_ix_name_path_start_package_4kzzuik4c4" IS 'btree index InteractionAttribute(name, path, start, __package_py2hqgnzbf)';

COMMENT ON INDEX "qti"."__interaction_attribute_ix_package_path_name_kind_bvmpakgzzc" IS 'btree index InteractionAttribute(package, path, name, kind, valueDigest), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__interaction_attribute_ix_package_path_root_kind_jiy5thoamk" IS 'btree index InteractionAttribute(package, path, rootKind, kind, name)';

COMMENT ON INDEX "qti"."__item_ref_href_ix_package_target_6kwzgt4wre" IS 'btree index ItemRefHref(package, target)';

COMMENT ON INDEX "qti"."__node_ix_elements_kind_package_parent_path_h2akwvai7m" IS 'btree index Node(elements, kind, package, parent, path) where "elements" > 0::bigint';

COMMENT ON INDEX "qti"."__node_ix_kind_package_parent_parent_kind_path_ar6egz75ui" IS 'btree index Node(kind, package, parent, parentKind, path)';

COMMENT ON INDEX "qti"."__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" IS 'btree index Node(package, kind, elementChildren, parentKind)';

COMMENT ON INDEX "qti"."__node_ix_package_nearest_kind_kind_te7fjbqd36" IS 'btree index Node(package, nearestKind, kind)';

COMMENT ON INDEX "qti"."__node_ix_package_path_at_parent_rafmcwol76" IS 'btree index Node(package, path, at, parent)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_elements_parent_oopomodnbu" IS 'btree index Node(package, path, kind, elements, parent)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_end_7lds4y6b42" IS 'btree index Node(package, path, kind, end)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_parent_elements_was_b5nx3ncjcn" IS 'btree index Node(package, path, kind, parent, elementsWas)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_parent_kind_element_4i3tlpu47i" IS 'btree index Node(package, path, kind, parentKind, elementChildren)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_parent_kind_elements_joehbu4lt4" IS 'btree index Node(package, path, kind, parentKind, elements)';

COMMENT ON INDEX "qti"."__node_ix_package_path_nearest_kind_we2626dvsv" IS 'btree index Node(package, path, nearestKind)';

COMMENT ON INDEX "qti"."__node_ix_package_path_parent_elements_ibadvh3ktx" IS 'btree index Node(package, path, parent, elements), ("at"::numeric + (1::bigint)::numeric), ("at"::numeric) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__node_ix_package_path_parent_kind_elements_t2d3kq2wm4" IS 'btree index Node(package, path, parentKind, elements)';

COMMENT ON INDEX "qti"."__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" IS 'btree index PlacedBinding(package, adaptive, attribute)';

COMMENT ON INDEX "qti"."__placed_binding_ix_package_attribute_path_start_v2fpmoweun" IS 'btree index PlacedBinding(package, attribute, path, start, identifier)';

COMMENT ON INDEX "qti"."__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" IS 'btree index PlacedChoice(identifier, package, path, start)';

COMMENT ON INDEX "qti"."__placed_choice_ix_kind_package_path_start_mldz5gffdb" IS 'btree index PlacedChoice(kind, package, path, start)';

COMMENT ON INDEX "qti"."__placed_expression_ix_package_path_start_5zxaoolb7y" IS 'btree index PlacedExpression(package, path, start)';

COMMENT ON INDEX "qti"."__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" IS 'btree index PlacedHottext(identifier, package, path, start)';

COMMENT ON INDEX "qti"."__placed_share_target_ix_assembly_assembly_kind_aq6uuxrfxp" IS 'btree index PlacedShareTarget(assembly, assemblyKind, instance, package, path)';

COMMENT ON INDEX "qti"."__placed_share_target_ix_assembly_package_target_l6gfxbsrsm" IS 'btree index PlacedShareTarget(assembly, package, target, targetInstance)';

COMMENT ON INDEX "qti"."__placed_share_target_ix_package_assembly_target_fpl23rvteo" IS 'btree index PlacedShareTarget(package, assembly, targetInstance, targetStart)';

COMMENT ON INDEX "qti"."__placed_variable_ref_ix_assembly_package_zqiqriaygp" IS 'btree index PlacedVariableRef(assembly, package, resolution)';

COMMENT ON INDEX "qti"."__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" IS 'btree index PlacedVariableRef(assembly, package, rootKind)';

COMMENT ON INDEX "qti"."__reference_path_ix_package_name_rgnwyvaxoc" IS 'btree index ReferencePath(package, name)';

COMMENT ON INDEX "qti"."__reference_path_ix_package_target_yoy7ou3ghw" IS 'btree index ReferencePath(package, target)';

COMMENT ON INDEX "qti"."__share_fragment_ix_assembled_package_path_ctg2qnh64x" IS 'btree index ShareFragment(assembled, package, path)';

COMMENT ON INDEX "qti"."__share_target_ix_package_path_target_start_vj2n53ubgi" IS 'btree index ShareTarget(package, path, targetStart)';

COMMENT ON INDEX "qti"."__site_target_ix_package_splices_target_24yg3jerix" IS 'btree index SiteTarget(package, splices, target)';

COMMENT ON INDEX "qti"."__text_reference_path_ix_package_target_zlcnodi5ns" IS 'btree index TextReferencePath(package, target)';

COMMENT ON INDEX "qti"."__variable_ref_ix_package_path_root_kind_merm4oeh73" IS 'btree index VariableRef(package, path, rootKind)';

COMMENT ON INDEX "qti"."__canonical_0284_c_4_cd_887_e_7_ef_0_ix_package_qwlrz6j372" IS 'btree index __canonical_0284c4cd887e7ef0(package, path, start, ("pg_catalog"."octet_length"("value")))';

COMMENT ON INDEX "qti"."__canonical_0_bb_1_a_9_c_45_daec_6_e_2_ix_package_uunsb32eu5" IS 'btree index __canonical_0bb1a9c45daec6e2(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_0_e_97333_acee_9_ffa_7_ix_package_owner_beo3ncynti" IS 'btree index __canonical_0e97333acee9ffa7(package, owner, path, end)';

COMMENT ON INDEX "qti"."__canonical_38_c_17_c_66_d_4254_b_2_d_ix_package_5xykxa6tn2" IS 'btree index __canonical_38c17c66d4254b2d(package, kind, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_3947_bd_6_f_61032047_ix_package_target_ashu2moxit" IS 'btree index __canonical_3947bd6f61032047(package, targetPath, named)';

COMMENT ON INDEX "qti"."__canonical_58_cab_8_dd_697_e_556_c_ix_package_ejlk7lqbja" IS 'btree index __canonical_58cab8dd697e556c(package, assembly, identifier)';

COMMENT ON INDEX "qti"."__canonical_5_b_5330046_d_221_e_76_ix_assembly_go4jw74dda" IS 'btree index __canonical_5b5330046d221e76(assembly, package, instance, start, part)';

COMMENT ON INDEX "qti"."__canonical_5_d_9_a_6_cda_855485_a_8_ix_package_eha232tt3h" IS 'btree index __canonical_5d9a6cda855485a8(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_611705_f_112639_ce_7_ix_package_path_h2vqvou3n7" IS 'btree index __canonical_611705f112639ce7(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_6_c_2025_bcf_1_f_7_bfa_6_ix_assembly_3eo6wdz4xt" IS 'btree index __canonical_6c2025bcf1f7bfa6(assembly, package, namedKind, sourceKind)';

COMMENT ON INDEX "qti"."__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_qoo25cpqa7" IS 'btree index __canonical_6e84a342dab0b44c(package, assembly, end)';

COMMENT ON INDEX "qti"."__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_4lbp5abrbe" IS 'btree index __canonical_6e84a342dab0b44c(package, assembly, parent, instance)';

COMMENT ON INDEX "qti"."__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_rtmly2dgxd" IS 'btree index __canonical_6e84a342dab0b44c(package, path)';

COMMENT ON INDEX "qti"."__canonical_6_e_84_a_342_dab_0_b_44_c_ix_package_opbaul47g5" IS 'btree index __canonical_6e84a342dab0b44c(package, site, siteDocument)';

COMMENT ON INDEX "qti"."__canonical_79_b_44_ad_9_ac_1859_f_7_ix_package_x6ounawtaf" IS 'btree index __canonical_79b44ad9ac1859f7(package, path, identifier, declarationKind)';

COMMENT ON INDEX "qti"."__canonical_808354_f_84_e_9_c_4_f_48_ix_package_icq3gboemb" IS 'btree index __canonical_808354f84e9c4f48(package, attribute, kind)';

COMMENT ON INDEX "qti"."__canonical_808354_f_84_e_9_c_4_f_48_ix_package_bfz2ssb7ez" IS 'btree index __canonical_808354f84e9c4f48(package, identifier)';

COMMENT ON INDEX "qti"."__canonical_860_bac_384_ba_5_afb_2_ix_package_path_f7xkn76uux" IS 'btree index __canonical_860bac384ba5afb2(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_980879_dfd_809_e_300_ix_package_value_iaaw25b2ez" IS 'btree index __canonical_980879dfd809e300(package, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_9_d_1_e_0_f_880_cf_06_a_5_b_ix_package_2vvfokviax" IS 'btree index __canonical_9d1e0f880cf06a5b(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_a_46_e_6_ba_9438_a_430_e_ix_package_sycfkmziwd" IS 'btree index __canonical_a46e6ba9438a430e(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_ada_5_b_89_b_7_ab_36_b_48_ix_package_d6knqzngpr" IS 'btree index __canonical_ada5b89b7ab36b48(package, path, state)';

COMMENT ON INDEX "qti"."__canonical_b_0_c_7_fb_16_bd_93_a_6_c_4_ix_package_4zdes6x6j4" IS 'btree index __canonical_b0c7fb16bd93a6c4(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_b_5_b_03_fd_70_a_8063_c_7_ix_package_5fikkbfc2t" IS 'btree index __canonical_b5b03fd70a8063c7(package, path, identifier)';

COMMENT ON INDEX "qti"."__canonical_bc_01_a_759_a_6937620_ix_package_yfei6w3vnq" IS 'btree index __canonical_bc01a759a6937620(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.QTI_CONTEXT''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_bc_01_a_759_a_6937620_ix_package_xbmvyro33t" IS 'btree index __canonical_bc01a759a6937620(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.completionStatus''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_bc_01_a_759_a_6937620_ix_package_yxef66ev5d" IS 'btree index __canonical_bc01a759a6937620(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_bc_01_a_759_a_6937620_ix_package_tm7hf4et2g" IS 'btree index __canonical_bc01a759a6937620(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.numAttempts''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_bc_01_a_759_a_6937620_ix_package_pdho3sxn6b" IS 'btree index __canonical_bc01a759a6937620(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_c_18_faba_3440646_b_7_ix_assembly_xomo7eofw7" IS 'btree index __canonical_c18faba3440646b7(assembly, package, instance, section)';

COMMENT ON INDEX "qti"."__canonical_cc_39_fde_2_cd_00_f_1_c_8_ix_package_6ykfg7zcfe" IS 'btree index __canonical_cc39fde2cd00f1c8(package, path, cn)';

COMMENT ON INDEX "qti"."__canonical_d_0_b_282_a_6_d_3_f_763_e_9_ix_assembly_v4cf646wf7" IS 'btree index __canonical_d0b282a6d3f763e9(assembly, package, instance, start)';

COMMENT ON INDEX "qti"."__canonical_d_5_aaa_7_ea_04_ac_296_c_ix_package_mlwwic6vxk" IS 'btree index __canonical_d5aaa7ea04ac296c(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_d_7_e_64_f_3_cdd_540140_ix_package_path_6qwoec4b52" IS 'btree index __canonical_d7e64f3cdd540140(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_fe_82_b_7_a_1_c_2758_ef_9_ix_package_ghcjxh3cbq" IS 'btree index __canonical_fe82b7a1c2758ef9(package, path, seps, start)';

COMMENT ON INDEX "qti"."__canonical_fe_82_b_7_a_1_c_2758_ef_9_ix_package_47zyt7bodh" IS 'btree index __canonical_fe82b7a1c2758ef9(package, path, seps, start) where "seps" > 0::bigint';

COMMENT ON INDEX "qti_queries"."__align_scope_ix_package_path_element_children_xg4yqn5fw3" IS 'btree index AlignScope(package, path, elementChildren)';

COMMENT ON INDEX "qti_queries"."__apply_argument_ix_package_path_apply_hcj67o6qdi" IS 'btree index ApplyArgument(package, path, apply)';

COMMENT ON INDEX "qti_queries"."__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" IS 'btree index ApplyArgumentPair(package, path, apply)';

COMMENT ON INDEX "qti_queries"."__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" IS 'btree index AssembledId(assembly, package, idDigest)';

COMMENT ON INDEX "qti_queries"."__binding_cardinality_node_ix_package_path_jlmwzsxj7f" IS 'btree index BindingCardinalityNode(package, path, attribute, cardinality, kind)';

COMMENT ON INDEX "qti_queries"."__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" IS 'btree index BoundVariable(package, path, adaptive, attribute)';

COMMENT ON INDEX "qti_queries"."__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" IS 'btree index BranchResolution(package, assembly, instance, path)';

COMMENT ON INDEX "qti_queries"."__branch_resolution_ix_package_assembly_target_uhmlax6am2" IS 'btree index BranchResolution(package, assembly, target, instance)';

COMMENT ON INDEX "qti_queries"."__choice_interaction_ix_package_path_start_6s6lbj54x4" IS 'btree index ChoiceInteraction(package, path, start)';

COMMENT ON INDEX "qti_queries"."__count_bound_ix_package_path_start_max_name_bmabuhf3nv" IS 'btree index CountBound(package, path, start, maxName)';

COMMENT ON INDEX "qti_queries"."__count_bound_ix_package_path_start_min_name_slwpnadrrd" IS 'btree index CountBound(package, path, start, minName)';

COMMENT ON INDEX "qti_queries"."__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" IS 'btree index ExpressionOperand(package, path, operator, rank)';

COMMENT ON INDEX "qti_queries"."__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" IS 'btree index ExpressionOperand(package, path, operatorKind)';

COMMENT ON INDEX "qti_queries"."__held_type_ix_assembly_package_kind_resolution_ilswljhk53" IS 'btree index HeldType(assembly, package, kind, resolution)';

COMMENT ON INDEX "qti_queries"."__hottext_node_ix_package_nearest_kind_bwxriu7qcl" IS 'btree index HottextNode(package, nearestKind)';

COMMENT ON INDEX "qti_queries"."__item_ref_target_ix_package_path_start_type_mpppkahcyf" IS 'btree index ItemRefTarget(package, path, start, type)';

COMMENT ON INDEX "qti_queries"."__label_use_ix_package_path_root_kind_gkglyfua6p" IS 'btree index LabelUse(package, path, rootKind)';

COMMENT ON INDEX "qti_queries"."__object_identifier_ix_package_path_value_digest_wxzptkliri" IS 'btree index ObjectIdentifier(package, path, valueDigest)';

COMMENT ON INDEX "qti_queries"."__operand_of_ix_assembly_instance_package_path_base_bqj2di3a63" IS 'btree index OperandOf(assembly, instance, package, path, baseType, operator)';

COMMENT ON INDEX "qti_queries"."__operand_of_ix_assembly_instance_package_path_base_hxbxbbyvsr" IS 'btree index OperandOf(assembly, instance, package, path, baseType, operatorKind, rank)';

COMMENT ON INDEX "qti_queries"."__operand_of_ix_assembly_instance_package_path_45rrdjiks3" IS 'btree index OperandOf(assembly, instance, package, path, operator, rank)';

COMMENT ON INDEX "qti_queries"."__operand_of_ix_assembly_instance_package_path_h57gtddez2" IS 'btree index OperandOf(assembly, instance, package, path, operatorKind, rank)';

COMMENT ON INDEX "qti_queries"."__placed_binding_cardinality_node_ix_package_uwlju5y4lb" IS 'btree index PlacedBindingCardinalityNode(package, attribute, cardinality, kind)';

COMMENT ON INDEX "qti_queries"."__placed_expression_node_ix_assembly_instance_hanqjmdr45" IS 'btree index PlacedExpressionNode(assembly, instance, package, path, kind, baseType)';

COMMENT ON INDEX "qti_queries"."__placed_expression_node_ix_package_kind_riczd2z5ah" IS 'btree index PlacedExpressionNode(package, kind)';

COMMENT ON INDEX "qti_queries"."__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" IS 'btree index PlacedVariableRefDeclaration(assembly, package, attribute, kind)';

COMMENT ON INDEX "qti_queries"."__section_selection_ix_package_path_select_nc7a35wnfu" IS 'btree index SectionSelection(package, path, select)';

COMMENT ON INDEX "qti_queries"."__site_ix_package_external_kind_cwpxvq4c67" IS 'btree index Site(package, external, kind)';

COMMENT ON INDEX "qti_queries"."__site_path_ix_package_path_start_kind_jvzi5gy2sk" IS 'btree index SitePath(package, path, start, kind)';

COMMENT ON INDEX "qti_queries"."__site_path_ix_package_path_start_target_7dzkwxd2iu" IS 'btree index SitePath(package, path, start, target)';

COMMENT ON INDEX "qti_queries"."__structure_node_ix_package_identifier_path_kind_nttjut4uhn" IS 'btree index StructureNode(package, identifier, path, kind)';

COMMENT ON INDEX "qti_queries"."__structure_node_ix_package_kind_c5yztrnnjj" IS 'btree index StructureNode(package, kind)';

COMMENT ON INDEX "qti_queries"."__structure_node_ix_package_path_kind_ziqkxxypcj" IS 'btree index StructureNode(package, path, kind)';

COMMENT ON INDEX "qti_queries"."__test_member_ix_package_path_start_gxugs5qpxx" IS 'btree index TestMember(package, path, start)';

COMMENT ON INDEX "qti_queries"."__typed_path_ix_package_type_target_agpteqvglu" IS 'btree index TypedPath(package, type, target)';

COMMENT ON INDEX "qti_queries"."__unread_type_href_ix_package_target_poe3n47uay" IS 'btree index UnreadTypeHref(package, target)';

COMMENT ON INDEX "qti_queries"."__variable_mapping_ix_package_path_ref_target_fzalvdtinu" IS 'btree index VariableMapping(package, path, ref, target)';

COMMENT ON INDEX "qti_views"."__declaration_cardinality_ix_package_path_code_gmpk2hrot4" IS 'btree index DeclarationCardinality(package, path, code)';

COMMENT ON INDEX "qti_views"."__declaration_name_ix_package_declaration_kind_5uaz2pup2r" IS 'btree index DeclarationName(package, declarationKind, cardinality, identifier, path)';

COMMENT ON INDEX "qti_views"."__declaration_name_ix_package_path_declaration_kind_parn5c3dhr" IS 'btree index DeclarationName(package, path, declarationKind)';

COMMENT ON INDEX "qti_views"."__declaration_name_ix_package_path_identifier_6lsz72gsqs" IS 'btree index DeclarationName(package, path, identifier, cardinality, declarationKind)';

COMMENT ON INDEX "qti_views"."__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" IS 'btree index IdValue(package, idDigest, owner, path, start)';

COMMENT ON INDEX "qti_views"."__id_value_ix_package_path_admitted_ppel3smtby" IS 'btree index IdValue(package, path, admitted)';

COMMENT ON INDEX "qti_views"."__lang_value_ix_package_scope_path_vqr2n255nc" IS 'btree index LangValue(package, scope, path)';

COMMENT ON INDEX "qti_views"."__placed_variable_ref_node_ix_assembly_package_3y4tavocel" IS 'btree index PlacedVariableRefNode(assembly, package, resolution)';

COMMENT ON INDEX "qti_views"."__placed_variable_ref_node_ix_package_attribute_haysnk5iiz" IS 'btree index PlacedVariableRefNode(package, attribute, kind)';

COMMENT ON INDEX "qti_views"."__record_node_ix_package_kind_parent_kind_rteol2fygo" IS 'btree index RecordNode(package, kind, parentKind)';

COMMENT ON INDEX "qti_views"."__record_node_ix_package_path_kind_parent_kind_op5j4vrc63" IS E'btree index RecordNode(package, path, kind, parentKind), ("pg_catalog"."btrim"("pg_catalog"."replace"("pg_catalog"."replace"("pg_catalog"."replace"("pg_catalog"."replace"("pg_catalog"."replace"("pg_catalog"."replace"("string_value", ''\t''::"pg_catalog"."text", '' ''::"pg_catalog"."text"), ''\n''::"pg_catalog"."text", '' ''::"pg_catalog"."text"), ''\r''::"pg_catalog"."text", '' ''::"pg_catalog"."text"), ''  ''::"pg_catalog"."text", '' \t''::"pg_catalog"."text"), ''\t ''::"pg_catalog"."text", ''\t\t''::"pg_catalog"."text"), ''\t''::"pg_catalog"."text", ''''::"pg_catalog"."text"))) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti_views"."__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" IS 'btree index SsmlValue(package, path, kind, fragment, valueDigest)';

COMMENT ON INDEX "qti_views"."__ssml_value_ix_package_path_start_kind_dihqwydb3d" IS 'btree index SsmlValue(package, path, start, kind)';

COMMENT ON INDEX "qti_views"."__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" IS 'btree index TypedDeclarationName(package, path, identifier)';

COMMENT ON INDEX "qti_views"."__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" IS 'btree index VariableRefNode(package, path, start, kind)';

COMMENT ON INDEX "qti_views"."__canonical_4949_fe_27_b_79_f_6_ad_5_ix_package_2hrqi5vxvz" IS 'btree index __canonical_4949fe27b79f6ad5(package, assembly, ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "scope_name" || ''.''::"pg_catalog"."text" || "variable" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti_views"."__canonical_54761_fcc_755_b_60_df_ix_package_ajvzcg2zr6" IS 'btree index __canonical_54761fcc755b60df(package, document, root)';

COMMENT ON INDEX "qti_views"."__canonical_54761_fcc_755_b_60_df_ix_package_path_7ayflmpmef" IS 'btree index __canonical_54761fcc755b60df(package, path, string)';

COMMENT ON INDEX "qti_views"."__canonical_771_bbe_2759_a_56119_ix_package_ibsttk2rgv" IS 'btree index __canonical_771bbe2759a56119(package, document)';

COMMENT ON INDEX "qti_views"."__canonical_86044_fa_84_a_26_ed_1_c_ix_assembly_d5fdelv5jy" IS 'btree index __canonical_86044fa84a26ed1c(assembly, package, path)';

COMMENT ON INDEX "qti_views"."__canonical_bc_9_c_201_e_0_daf_57_db_ix_package_vhhiaykgrz" IS 'btree index __canonical_bc9c201e0daf57db(package, variable)';

COMMENT ON INDEX "qti_views"."__canonical_f_76591_a_4821_b_06_b_0_ix_package_64eu5fsk3h" IS 'btree index __canonical_f76591a4821b06b0(package, assembly, attribute, path, start)';

COMMENT ON INDEX "qti_views"."__canonical_f_76591_a_4821_b_06_b_0_ix_package_7c7rhzwhmr" IS 'btree index __canonical_f76591a4821b06b0(package, attribute)';
