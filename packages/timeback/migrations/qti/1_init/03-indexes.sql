CREATE INDEX "__attribute_ix_package_name_kind_u2xozvw2wa" ON "qti"."attribute" USING btree ("package", "name", "kind");

CREATE INDEX "__attribute_ix_package_path_name_kind_value_digest_nuvl7i75vd" ON "qti"."attribute" USING btree ("package", "path", "name", "kind", "value_digest");

CREATE INDEX "__candidate_path_ix_package_target_6vqzdz37df" ON "qti"."candidate_path" USING btree ("package", "target");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "member_name_digest");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "name_digest");

CREATE INDEX "__document_ix_package_assembled_ha7ljzwdc5" ON "qti"."document" USING btree ("package", "assembled");

CREATE INDEX "__document_ix_path_package_6_guspwsifd_3v4s64bhzo" ON "qti"."document" USING btree ("path", "__package_6guspwsifd");

CREATE INDEX "__document_id_ix_path_start_package_3_skzd_7_oggn_jsgpf6jhx4" ON "qti"."document_id" USING btree ("path", "start", "__package_3skzd7oggn");

CREATE INDEX "__document_id_ix_path_start_package_g_5_t_3_qs_22_itd5f4uuve" ON "qti"."document_id" USING btree ("path", "start", "__package_g5t3qs22xj");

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

CREATE INDEX "__item_ref_target_ix_item_package_item_path_e64mgevtct" ON "qti"."item_ref_target" USING btree ("item_package", "item_path");

CREATE INDEX "__item_ref_trait_ix_package_trait_5zaayb7pwp" ON "qti"."item_ref_trait" USING btree ("package", "trait");

CREATE INDEX "__node_ix_kind_package_parent_parent_kind_path_ar6egz75ui" ON "qti"."node" USING btree ("kind", "package", "parent", "parent_kind", "path");

CREATE INDEX "__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" ON "qti"."node" USING btree ("package", "kind", "element_children", "parent_kind");

CREATE INDEX "__node_ix_package_path_at_parent_rafmcwol76" ON "qti"."node" USING btree ("package", "path", "at", "parent");

CREATE INDEX "__node_ix_package_path_kind_parent_kind_element_4i3tlpu47i" ON "qti"."node" USING btree ("package", "path", "kind", "parent_kind", "element_children");

CREATE INDEX "__node_ix_package_path_kind_parent_kind_elements_joehbu4lt4" ON "qti"."node" USING btree ("package", "path", "kind", "parent_kind", "elements");

CREATE INDEX "__node_ix_package_path_nearest_kind_kind_7ikpcpnn4d" ON "qti"."node" USING btree ("package", "path", "nearest_kind", "kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_t2d3kq2wm4" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements");

CREATE INDEX "__package_item_ref_ix_item_package_item_path_qskr2ugxdi" ON "qti"."package_item_ref" USING btree ("item_package", "item_path");

CREATE INDEX "__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" ON "qti"."placed_binding" USING btree ("package", "adaptive", "attribute");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

CREATE INDEX "__placed_expression_ix_package_path_start_5zxaoolb7y" ON "qti"."placed_expression" USING btree ("package", "path", "start");

CREATE INDEX "__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" ON "qti"."placed_hottext" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_share_target_ix_assembly_instance_package_d4p3i7alej" ON "qti"."placed_share_target" USING btree ("assembly", "instance", "package", "path");

CREATE INDEX "__placed_share_target_ix_assembly_package_target_l6gfxbsrsm" ON "qti"."placed_share_target" USING btree ("assembly", "package", "target", "target_instance");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_zqiqriaygp" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "root_kind");

CREATE INDEX "__reference_path_ix_package_name_rgnwyvaxoc" ON "qti"."reference_path" USING btree ("package", "name");

CREATE INDEX "__reference_path_ix_package_path_name_wivwylsm5n" ON "qti"."reference_path" USING btree ("package", "path", "name");

CREATE INDEX "__reference_path_ix_package_target_yoy7ou3ghw" ON "qti"."reference_path" USING btree ("package", "target");

CREATE INDEX "__share_fragment_ix_assembled_package_path_ctg2qnh64x" ON "qti"."share_fragment" USING btree ("assembled", "package", "path");

CREATE INDEX "__text_reference_path_ix_package_target_zlcnodi5ns" ON "qti"."text_reference_path" USING btree ("package", "target");

CREATE INDEX "__variable_ref_ix_package_path_root_kind_merm4oeh73" ON "qti"."variable_ref" USING btree ("package", "path", "root_kind");

CREATE INDEX "__canonical_0_e_596_b_5_fef_0_a_0434_ix_package_akjfx7elhy" ON "qti"."__stored_yezmxludm4" USING btree ("package", "kind", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_0_ed_8119_c_200_a_5618_ix_package_uxb3jmcjgu" ON "qti"."__stored_reeg75hdej" USING btree ("package", "target_path", "named");

CREATE INDEX "__canonical_175_d_165_ca_80_d_0918_ix_package_path_5vlgtdcopo" ON "qti"."__stored_awdankcswh" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_17_d_7_ec_1_f_7_db_7_f_55_f_ix_package_j5q2txwnxc" ON "qti"."__stored_urmuhz62lt" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_1_a_462196_a_31_f_01_ac_ix_package_path_6ikjfttujh" ON "qti"."__stored_xgqud3xrg3" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_ci4rvdwpwb" ON "qti"."__stored_jn2lttzoul" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.QTI_CONTEXT'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_k3jlac77p3" ON "qti"."__stored_jn2lttzoul" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.completionStatus'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_4gvc3qr4r6" ON "qti"."__stored_jn2lttzoul" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_wg2jcpvtsu" ON "qti"."__stored_jn2lttzoul" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.numAttempts'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_f5dnraauaw" ON "qti"."__stored_jn2lttzoul" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_381746_e_706_aafc_68_ix_package_eediol462l" ON "qti"."__stored_dr5dpcjewm" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_381746_e_706_aafc_68_ix_package_x5fw6zw5ed" ON "qti"."__stored_dr5dpcjewm" USING btree ("package", "assembly", "parent", "instance");

CREATE INDEX "__canonical_381746_e_706_aafc_68_ix_package_path_mt7m3wtouw" ON "qti"."__stored_dr5dpcjewm" USING btree ("package", "path");

CREATE INDEX "__canonical_381746_e_706_aafc_68_ix_package_site_bpgl6zov7k" ON "qti"."__stored_dr5dpcjewm" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_48_ce_4_fa_31898_a_916_ix_package_yjytkzufat" ON "qti"."__stored_dylgaktqa2" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_55_b_57_c_7_d_6_fe_9_d_989_ix_package_urkqmwsqu7" ON "qti"."__stored_conae2hqym" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_55_b_57_c_7_d_6_fe_9_d_989_ix_package_u7s3tgfz6l" ON "qti"."__stored_conae2hqym" USING btree ("package", "identifier");

CREATE INDEX "__canonical_58_ee_869_ab_4_c_8_cec_1_ix_package_fusaeuncrl" ON "qti"."__stored_vggrpk36io" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_64_ac_24_ac_9_c_9_c_199_e_ix_package_r664exdhjr" ON "qti"."__stored_5quffx3o5n" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_83_fbbe_5_f_4_dab_65_a_5_ix_package_4brotpb2ub" ON "qti"."__stored_aa4cbxf4ut" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_99_bc_59_f_5_e_1116455_ix_package_path_vsswfmudbu" ON "qti"."__stored_egupsgfiih" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_ac_3_aebe_28_a_5738_bf_ix_package_owner_27psonzmhn" ON "qti"."__stored_go2bxc7p4y" USING btree ("package", "owner", "path", "end");

CREATE INDEX "__canonical_cc_611767_a_31977_d_4_ix_package_path_jow5llrqkf" ON "qti"."__stored_l4wdsssbjq" USING btree ("package", "path", "name");

CREATE INDEX "__canonical_cc_611767_a_31977_d_4_ix_package_path_6ofm33t7ia" ON "qti"."__stored_l4wdsssbjq" USING btree ("package", "path", "start", ("pg_catalog"."octet_length"("value")));

CREATE INDEX "__canonical_d_41_a_80_ae_7_bd_8_fa_14_ix_assembly_bjaambxpx7" ON "qti"."__stored_nwkzf3omr2" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_e_311_bdfe_3_ddd_75_c_9_ix_package_path_nkxgxtwhkg" ON "qti"."__stored_udkq2a2c74" USING btree ("package", "path", "seps");

CREATE INDEX "__canonical_ea_9017_f_0_f_1_e_0_f_34_e_ix_assembly_3vzsufjcp4" ON "qti"."__stored_ofh4uf5xns" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_f_2857_bd_2649_c_79_ad_ix_package_path_m4bbfrcjwa" ON "qti"."__stored_q3nufe463z" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_f_30220_fa_2926_b_89_c_ix_package_path_ibapoqpzx6" ON "qti"."__stored_xko6exwqy6" USING btree ("package", "path", "state");

CREATE INDEX "__canonical_fe_19_a_18_a_8_a_77_faaa_ix_package_ubfcieuhpf" ON "qti"."__stored_fyo2pty3wh" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_fe_4_d_3_ef_4_a_3_ad_504_c_ix_assembly_fykhm5jxqv" ON "qti"."__stored_abc6wrwtoq" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__adaptive_ref_target_ix_package_role_wlmawlljwk" ON "qti_queries"."__stored_v3akufa6bj" USING btree ("package", "role");

CREATE INDEX "__align_scope_ix_package_path_element_children_xg4yqn5fw3" ON "qti_queries"."__stored_qwmmdncesl" USING btree ("package", "path", "element_children");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_iwgklkbzoo" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_ugcoayf5nr" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_c3mshr6x3r" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_jlmwzsxj7f" ON "qti_queries"."__stored_65r7tzxkdm" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" ON "qti_queries"."__stored_cnvnkst4lk" USING btree ("package", "path", "adaptive", "attribute");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_v7zye76vb4" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_target_uhmlax6am2" ON "qti_queries"."__stored_v7zye76vb4" USING btree ("package", "assembly", "target", "instance");

CREATE INDEX "__choice_interaction_ix_package_path_start_6s6lbj54x4" ON "qti_queries"."__stored_snfd6ibajw" USING btree ("package", "path", "start");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_2uu4w4eaim" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_2uu4w4eaim" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_3g43vt4fj7" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_tmk2ncs7oh" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_mapping_ix_item_item_package_source_cn2bkrl7bt" ON "qti_queries"."__stored_dxj3eobpbm" USING btree ("item", "item_package", "source");

CREATE INDEX "__item_mapping_ix_item_item_package_target_eokrivqypt" ON "qti_queries"."__stored_dxj3eobpbm" USING btree ("item", "item_package", "target");

CREATE INDEX "__item_ref_resource_ix_package_path_start_type_tzkkkvmfdt" ON "qti_queries"."__stored_sacoqn7xsw" USING btree ("package", "path", "start", "type");

CREATE INDEX "__item_ref_trait_item_ix_item_package_item_path_u6m45sr6hh" ON "qti_queries"."__stored_cdshpzd6z2" USING btree ("item_package", "item_path", "trait");

CREATE INDEX "__item_template_default_ix_item_item_package_dpyd7cm6sq" ON "qti_queries"."__stored_rdndbefc5r" USING btree ("item", "item_package", "template");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti_queries"."__stored_ukkdqqio3k" USING btree ("package", "path", "root_kind");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_br5ho5e5ce" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_bqj2di3a63" ON "qti_queries"."__stored_hputlmlnyt" USING btree ("assembly", "instance", "package", "path", "base_type", "operator");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_hxbxbbyvsr" ON "qti_queries"."__stored_hputlmlnyt" USING btree ("assembly", "instance", "package", "path", "base_type", "operator_kind", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_hputlmlnyt" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_hputlmlnyt" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_3w2iyhvx7z" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_lox4jrztaa" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_lox4jrztaa" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_fgurqq2tjx" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_qepila77id" USING btree ("package", "path", "select");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti_queries"."__stored_jfkomxrlce" USING btree ("package", "external", "kind");

CREATE INDEX "__structure_node_ix_package_identifier_path_kind_nttjut4uhn" ON "qti_queries"."__stored_6ayum5en7b" USING btree ("package", "identifier", "path", "kind");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_6ayum5en7b" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_6ayum5en7b" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_section_kjtnrpxnkq" ON "qti_queries"."__stored_cyszdvzxag" USING btree ("package", "path", "section");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_cyszdvzxag" USING btree ("package", "path", "start");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_iv6weokc4y" USING btree ("package", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_p5xnait2ou" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_parn5c3dhr" ON "qti_views"."__stored_grcp6xenws" USING btree ("package", "path", "declaration_kind");

CREATE INDEX "__declaration_name_ix_package_path_identifier_6lsz72gsqs" ON "qti_views"."__stored_grcp6xenws" USING btree ("package", "path", "identifier", "cardinality", "declaration_kind");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_z3cwrkeiq3" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_z3cwrkeiq3" USING btree ("package", "path", "admitted");

CREATE INDEX "__lang_value_ix_package_scope_path_vqr2n255nc" ON "qti_views"."__stored_7bmtlejqbc" USING btree ("package", "scope", "path");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_3l37unmm3a" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_haysnk5iiz" ON "qti_views"."__stored_3l37unmm3a" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_32pcpdjelh" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__record_node_ix_package_path_kind_parent_kind_op5j4vrc63" ON "qti_views"."__stored_32pcpdjelh" USING btree ("package", "path", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_hsjgwv2mgh" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__ssml_value_ix_package_path_start_kind_dihqwydb3d" ON "qti_views"."__stored_hsjgwv2mgh" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_rglppooags" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_c4g4tbd62o" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_576_aa_771_e_3_e_286_ab_ix_package_je7gtflvtn" ON "qti_views"."__stored_s2wqmmfcjo" USING btree ("package", "document");

CREATE INDEX "__canonical_7_e_06_d_7_d_313_f_1707_d_ix_package_pqopmtleuo" ON "qti_views"."__stored_mr34sv2lyy" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_7_e_06_d_7_d_313_f_1707_d_ix_package_faigppqvwv" ON "qti_views"."__stored_mr34sv2lyy" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_a_2_d_1558_db_54_e_94_d_6_ix_package_lnpocegjfd" ON "qti_views"."__stored_zfwbo4bprx" USING btree ("package", "variable");

CREATE INDEX "__canonical_adbd_3_dc_4_fce_05642_ix_package_4mj5zcgfgm" ON "qti_views"."__stored_74vfhzct4s" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_adbd_3_dc_4_fce_05642_ix_package_lre635b6uq" ON "qti_views"."__stored_74vfhzct4s" USING btree ("package", "attribute");

CREATE INDEX "__canonical_d_9906_c_00_bb_4_a_5620_ix_package_ppu4ri22si" ON "qti_views"."__stored_nyehs72y7a" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"('.'::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint));

CREATE INDEX "__canonical_ef_5_bbce_32_f_3_b_2768_ix_assembly_hkq5rst2rt" ON "qti_views"."__stored_wukc4e5con" USING btree ("assembly", "package", "path");

CREATE INDEX "__body_slot_ix_digest_path_package_pdfrqsduy6" ON "timeback_stored"."body_slot" USING btree ("digest", "path", "package");

CREATE INDEX "__body_slot_ix_identifier_after_number_kind_jiiifp2v2b" ON "timeback_stored"."body_slot" USING btree ("identifier", "after", "number", "__kind_faquwshqts", "__pred_place_py3ks2odc7");

CREATE INDEX "__body_slot_ix_identifier_kind_number_package_3gfrax6vw2" ON "timeback_stored"."body_slot" USING btree ("identifier", "kind", "number", "package");

CREATE INDEX "__body_slot_ix_identifier_kind_slots_units_number_2qcwwuauae" ON "timeback_stored"."body_slot" USING btree ("identifier", "kind", "slots", "units", "number");

CREATE INDEX "__content_slot_ix_after_form_package_rd_2_gqtakxd_btdlc2ixy2" ON "timeback_stored"."content_slot" USING btree ("after", "form", "__package_rd2gqtakxd", "__pred_place_py3ks2odc7");

CREATE INDEX "__content_slot_ix_digest_path_package_vms3kamajy" ON "timeback_stored"."content_slot" USING btree ("digest", "path", "package");

CREATE INDEX "__document_change_ix_identifier_kind_3_wovybxzhh_xxrmruw2pk" ON "timeback_stored"."document_change" USING btree ("identifier", "__kind_3wovybxzhh", "__pred_seq_jrs27cqvku");

CREATE INDEX "__document_change_ix_identifier_kind_created_bams3dratj" ON "timeback_stored"."document_change" USING btree ("identifier", "kind", "created");

CREATE INDEX "__document_change_ix_identifier_kind_metadata_seq_vn3t6lii5s" ON "timeback_stored"."document_change" USING btree ("identifier", "kind", "metadata_seq");

CREATE INDEX "__document_change_ix_identifier_kind_owner_seq_bxlebjvfkh" ON "timeback_stored"."document_change" USING btree ("identifier", "kind", "owner_seq");

CREATE INDEX "__document_version_ix_identifier_kind_6_vhk_4_vfunz_zvkuiqxgfy" ON "timeback_stored"."document_version" USING btree ("identifier", "__kind_6vhk4vfunz", "__pred_number_paviinjjsj");

CREATE INDEX "__reference_target_ix_identifier_kind_42e6mmayxa" ON "timeback_stored"."reference_target" USING btree ("identifier", "kind");

CREATE INDEX "__stored_content_ix_package_5_e_7_fkxst_7_q_pred_zfxhjlxrw6" ON "timeback_stored"."stored_content" USING btree ("__package_5e7fkxst7q", "__pred_xml_slots_gfxzgcev5s");

CREATE INDEX "__stored_content_ix_package_aefwbxkckr_pred_content_heq32krya3" ON "timeback_stored"."stored_content" USING btree ("__package_aefwbxkckr", "__pred_content_slots_t56dwuvc2q");

CREATE INDEX "__stored_content_ix_digest_e35czzyx2s" ON "timeback_stored"."stored_content" USING btree ("digest");

CREATE INDEX "__version_body_ix_identifier_number_kind_sxgypx_5_i_5vhy2onh56" ON "timeback_stored"."version_body" USING btree ("identifier", "number", "__kind_sxgypx5i5h", "__pred_body_slots_ict43an6xt");

CREATE INDEX "__version_document_ix_package_path_root_7g5yj74wcw" ON "timeback_stored"."version_document" USING btree ("package", "path", "root");

COMMENT ON INDEX "qti"."__attribute_ix_name_path_start_package_egw_7_aykcyd_aw6ehs4j6n" IS 'btree index Attribute(name, path, start, __package_egw7aykcyd)';

COMMENT ON INDEX "qti"."__attribute_ix_package_name_kind_u2xozvw2wa" IS 'btree index Attribute(package, name, kind)';

COMMENT ON INDEX "qti"."__attribute_ix_package_path_name_kind_value_digest_nuvl7i75vd" IS 'btree index Attribute(package, path, name, kind, valueDigest), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__candidate_path_ix_package_target_6vqzdz37df" IS 'btree index CandidatePath(package, target)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" IS 'btree index DataSsmlProperty(member, package, path, start, memberNameDigest)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" IS 'btree index DataSsmlProperty(member, package, path, start, nameDigest)';

COMMENT ON INDEX "qti"."__document_ix_package_assembled_ha7ljzwdc5" IS 'btree index Document(package, assembled)';

COMMENT ON INDEX "qti"."__document_ix_path_package_6_guspwsifd_3v4s64bhzo" IS 'btree index Document(path, __package_6guspwsifd)';

COMMENT ON INDEX "qti"."__document_id_ix_path_start_package_3_skzd_7_oggn_jsgpf6jhx4" IS 'btree index DocumentId(path, start, __package_3skzd7oggn)';

COMMENT ON INDEX "qti"."__document_id_ix_path_start_package_g_5_t_3_qs_22_itd5f4uuve" IS 'btree index DocumentId(path, start, __package_g5t3qs22xj)';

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

COMMENT ON INDEX "qti"."__item_ref_target_ix_item_package_item_path_e64mgevtct" IS 'btree index ItemRefTarget(itemPackage, itemPath)';

COMMENT ON INDEX "qti"."__item_ref_trait_ix_package_trait_5zaayb7pwp" IS 'btree index ItemRefTrait(package, trait)';

COMMENT ON INDEX "qti"."__node_ix_kind_package_parent_parent_kind_path_ar6egz75ui" IS 'btree index Node(kind, package, parent, parentKind, path)';

COMMENT ON INDEX "qti"."__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" IS 'btree index Node(package, kind, elementChildren, parentKind)';

COMMENT ON INDEX "qti"."__node_ix_package_path_at_parent_rafmcwol76" IS 'btree index Node(package, path, at, parent)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_elements_parent_oopomodnbu" IS 'btree index Node(package, path, kind, elements, parent)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_end_7lds4y6b42" IS 'btree index Node(package, path, kind, end)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_parent_elements_was_b5nx3ncjcn" IS 'btree index Node(package, path, kind, parent, elementsWas)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_parent_kind_element_4i3tlpu47i" IS 'btree index Node(package, path, kind, parentKind, elementChildren)';

COMMENT ON INDEX "qti"."__node_ix_package_path_kind_parent_kind_elements_joehbu4lt4" IS 'btree index Node(package, path, kind, parentKind, elements)';

COMMENT ON INDEX "qti"."__node_ix_package_path_nearest_kind_kind_7ikpcpnn4d" IS 'btree index Node(package, path, nearestKind, kind)';

COMMENT ON INDEX "qti"."__node_ix_package_path_parent_elements_ibadvh3ktx" IS 'btree index Node(package, path, parent, elements), ("at"::numeric + (1::bigint)::numeric), ("at"::numeric) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__node_ix_package_path_parent_kind_elements_t2d3kq2wm4" IS 'btree index Node(package, path, parentKind, elements)';

COMMENT ON INDEX "qti"."__package_item_ref_ix_item_package_item_path_qskr2ugxdi" IS 'btree index PackageItemRef(itemPackage, itemPath)';

COMMENT ON INDEX "qti"."__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" IS 'btree index PlacedBinding(package, adaptive, attribute)';

COMMENT ON INDEX "qti"."__placed_binding_ix_package_attribute_path_start_v2fpmoweun" IS 'btree index PlacedBinding(package, attribute, path, start, identifier)';

COMMENT ON INDEX "qti"."__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" IS 'btree index PlacedChoice(identifier, package, path, start)';

COMMENT ON INDEX "qti"."__placed_choice_ix_kind_package_path_start_mldz5gffdb" IS 'btree index PlacedChoice(kind, package, path, start)';

COMMENT ON INDEX "qti"."__placed_expression_ix_package_path_start_5zxaoolb7y" IS 'btree index PlacedExpression(package, path, start)';

COMMENT ON INDEX "qti"."__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" IS 'btree index PlacedHottext(identifier, package, path, start)';

COMMENT ON INDEX "qti"."__placed_share_target_ix_assembly_instance_package_d4p3i7alej" IS 'btree index PlacedShareTarget(assembly, instance, package, path)';

COMMENT ON INDEX "qti"."__placed_share_target_ix_assembly_package_target_l6gfxbsrsm" IS 'btree index PlacedShareTarget(assembly, package, target, targetInstance)';

COMMENT ON INDEX "qti"."__placed_share_target_ix_package_assembly_target_fpl23rvteo" IS 'btree index PlacedShareTarget(package, assembly, targetInstance, targetStart)';

COMMENT ON INDEX "qti"."__placed_variable_ref_ix_assembly_package_zqiqriaygp" IS 'btree index PlacedVariableRef(assembly, package, resolution)';

COMMENT ON INDEX "qti"."__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" IS 'btree index PlacedVariableRef(assembly, package, rootKind)';

COMMENT ON INDEX "qti"."__reference_path_ix_package_name_rgnwyvaxoc" IS 'btree index ReferencePath(package, name)';

COMMENT ON INDEX "qti"."__reference_path_ix_package_path_name_wivwylsm5n" IS 'btree index ReferencePath(package, path, name)';

COMMENT ON INDEX "qti"."__reference_path_ix_package_target_yoy7ou3ghw" IS 'btree index ReferencePath(package, target)';

COMMENT ON INDEX "qti"."__share_fragment_ix_assembled_package_path_ctg2qnh64x" IS 'btree index ShareFragment(assembled, package, path)';

COMMENT ON INDEX "qti"."__share_target_ix_package_path_target_start_vj2n53ubgi" IS 'btree index ShareTarget(package, path, targetStart)';

COMMENT ON INDEX "qti"."__site_target_ix_package_placement_target_pstoxyiara" IS 'btree index SiteTarget(package, placement, target)';

COMMENT ON INDEX "qti"."__text_reference_path_ix_package_target_zlcnodi5ns" IS 'btree index TextReferencePath(package, target)';

COMMENT ON INDEX "qti"."__variable_ref_ix_package_path_root_kind_merm4oeh73" IS 'btree index VariableRef(package, path, rootKind)';

COMMENT ON INDEX "qti"."__canonical_0_e_596_b_5_fef_0_a_0434_ix_package_akjfx7elhy" IS 'btree index __canonical_0e596b5fef0a0434(package, kind, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_0_ed_8119_c_200_a_5618_ix_package_uxb3jmcjgu" IS 'btree index __canonical_0ed8119c200a5618(package, targetPath, named)';

COMMENT ON INDEX "qti"."__canonical_175_d_165_ca_80_d_0918_ix_package_path_5vlgtdcopo" IS 'btree index __canonical_175d165ca80d0918(package, path, identifier, declarationKind)';

COMMENT ON INDEX "qti"."__canonical_17_d_7_ec_1_f_7_db_7_f_55_f_ix_package_j5q2txwnxc" IS 'btree index __canonical_17d7ec1f7db7f55f(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_1_a_462196_a_31_f_01_ac_ix_package_path_6ikjfttujh" IS 'btree index __canonical_1a462196a31f01ac(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_ci4rvdwpwb" IS 'btree index __canonical_2b2103ab8a9a0237(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.QTI_CONTEXT''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_k3jlac77p3" IS 'btree index __canonical_2b2103ab8a9a0237(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.completionStatus''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_4gvc3qr4r6" IS 'btree index __canonical_2b2103ab8a9a0237(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_wg2jcpvtsu" IS 'btree index __canonical_2b2103ab8a9a0237(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.numAttempts''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_2_b_2103_ab_8_a_9_a_0237_ix_package_f5dnraauaw" IS 'btree index __canonical_2b2103ab8a9a0237(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_381746_e_706_aafc_68_ix_package_eediol462l" IS 'btree index __canonical_381746e706aafc68(package, assembly, end)';

COMMENT ON INDEX "qti"."__canonical_381746_e_706_aafc_68_ix_package_x5fw6zw5ed" IS 'btree index __canonical_381746e706aafc68(package, assembly, parent, instance)';

COMMENT ON INDEX "qti"."__canonical_381746_e_706_aafc_68_ix_package_path_mt7m3wtouw" IS 'btree index __canonical_381746e706aafc68(package, path)';

COMMENT ON INDEX "qti"."__canonical_381746_e_706_aafc_68_ix_package_site_bpgl6zov7k" IS 'btree index __canonical_381746e706aafc68(package, site, siteDocument)';

COMMENT ON INDEX "qti"."__canonical_462230012_a_53_e_76_b_ix_package_path_6agvuphsnf" IS 'btree index __canonical_462230012a53e76b(package, path, identifier)';

COMMENT ON INDEX "qti"."__canonical_48_ce_4_fa_31898_a_916_ix_package_yjytkzufat" IS 'btree index __canonical_48ce4fa31898a916(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_55_b_57_c_7_d_6_fe_9_d_989_ix_package_urkqmwsqu7" IS 'btree index __canonical_55b57c7d6fe9d989(package, attribute, kind)';

COMMENT ON INDEX "qti"."__canonical_55_b_57_c_7_d_6_fe_9_d_989_ix_package_u7s3tgfz6l" IS 'btree index __canonical_55b57c7d6fe9d989(package, identifier)';

COMMENT ON INDEX "qti"."__canonical_58_ee_869_ab_4_c_8_cec_1_ix_package_fusaeuncrl" IS 'btree index __canonical_58ee869ab4c8cec1(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_64_ac_24_ac_9_c_9_c_199_e_ix_package_r664exdhjr" IS 'btree index __canonical_64ac24ac9c9c199e(package, path, cn)';

COMMENT ON INDEX "qti"."__canonical_67_a_4215_f_90_fb_8_cf_7_ix_package_wcgjfjjz7i" IS 'btree index __canonical_67a4215f90fb8cf7(package, path, role, section)';

COMMENT ON INDEX "qti"."__canonical_779810_cc_2041_ae_5_b_ix_package_path_4jg76drugd" IS 'btree index __canonical_779810cc2041ae5b(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_83_fbbe_5_f_4_dab_65_a_5_ix_package_4brotpb2ub" IS 'btree index __canonical_83fbbe5f4dab65a5(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_99_bc_59_f_5_e_1116455_ix_package_path_vsswfmudbu" IS 'btree index __canonical_99bc59f5e1116455(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_ac_3_aebe_28_a_5738_bf_ix_package_owner_27psonzmhn" IS 'btree index __canonical_ac3aebe28a5738bf(package, owner, path, end)';

COMMENT ON INDEX "qti"."__canonical_b_1_acaef_0_e_3797148_ix_assembly_xfakr4q56n" IS 'btree index __canonical_b1acaef0e3797148(assembly, package, instance, start)';

COMMENT ON INDEX "qti"."__canonical_bc_5_f_53679_eca_03_f_2_ix_package_smeiggkbil" IS 'btree index __canonical_bc5f53679eca03f2(package, assembly, identifier)';

COMMENT ON INDEX "qti"."__canonical_cc_611767_a_31977_d_4_ix_package_path_jow5llrqkf" IS 'btree index __canonical_cc611767a31977d4(package, path, name)';

COMMENT ON INDEX "qti"."__canonical_cc_611767_a_31977_d_4_ix_package_path_6ofm33t7ia" IS 'btree index __canonical_cc611767a31977d4(package, path, start, ("pg_catalog"."octet_length"("value")))';

COMMENT ON INDEX "qti"."__canonical_d_41_a_80_ae_7_bd_8_fa_14_ix_assembly_bjaambxpx7" IS 'btree index __canonical_d41a80ae7bd8fa14(assembly, package, instance, start, part)';

COMMENT ON INDEX "qti"."__canonical_e_311_bdfe_3_ddd_75_c_9_ix_package_path_nkxgxtwhkg" IS 'btree index __canonical_e311bdfe3ddd75c9(package, path, seps)';

COMMENT ON INDEX "qti"."__canonical_ea_9017_f_0_f_1_e_0_f_34_e_ix_assembly_3vzsufjcp4" IS 'btree index __canonical_ea9017f0f1e0f34e(assembly, package, namedKind, sourceKind)';

COMMENT ON INDEX "qti"."__canonical_f_0114_ddf_5_bec_01_b_3_ix_package_path_g54ymybhdq" IS 'btree index __canonical_f0114ddf5bec01b3(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_f_2857_bd_2649_c_79_ad_ix_package_path_m4bbfrcjwa" IS 'btree index __canonical_f2857bd2649c79ad(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_f_30220_fa_2926_b_89_c_ix_package_path_ibapoqpzx6" IS 'btree index __canonical_f30220fa2926b89c(package, path, state)';

COMMENT ON INDEX "qti"."__canonical_fe_19_a_18_a_8_a_77_faaa_ix_package_ubfcieuhpf" IS 'btree index __canonical_fe19a18a8a77faaa(package, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_fe_4_d_3_ef_4_a_3_ad_504_c_ix_assembly_fykhm5jxqv" IS 'btree index __canonical_fe4d3ef4a3ad504c(assembly, package, instance, section)';

COMMENT ON INDEX "qti_queries"."__adaptive_ref_target_ix_package_role_wlmawlljwk" IS 'btree index AdaptiveRefTarget(package, role)';

COMMENT ON INDEX "qti_queries"."__align_scope_ix_package_path_element_children_xg4yqn5fw3" IS 'btree index AlignScope(package, path, elementChildren)';

COMMENT ON INDEX "qti_queries"."__apply_argument_ix_package_path_apply_hcj67o6qdi" IS 'btree index ApplyArgument(package, path, apply)';

COMMENT ON INDEX "qti_queries"."__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" IS 'btree index ApplyArgumentPair(package, path, apply)';

COMMENT ON INDEX "qti_queries"."__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" IS 'btree index AssembledId(assembly, package, idDigest)';

COMMENT ON INDEX "qti_queries"."__binding_cardinality_node_ix_package_path_jlmwzsxj7f" IS 'btree index BindingCardinalityNode(package, path, attribute, cardinality, kind)';

COMMENT ON INDEX "qti_queries"."__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" IS 'btree index BoundVariable(package, path, adaptive, attribute)';

COMMENT ON INDEX "qti_queries"."__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" IS 'btree index BranchResolution(package, assembly, instance, path)';

COMMENT ON INDEX "qti_queries"."__branch_resolution_ix_package_assembly_target_uhmlax6am2" IS 'btree index BranchResolution(package, assembly, target, instance)';

COMMENT ON INDEX "qti_queries"."__choice_interaction_ix_package_interaction_sfyshep6dr" IS 'btree index ChoiceInteraction(package, interaction, interactionPath)';

COMMENT ON INDEX "qti_queries"."__choice_interaction_ix_package_path_start_6s6lbj54x4" IS 'btree index ChoiceInteraction(package, path, start)';

COMMENT ON INDEX "qti_queries"."__count_bound_ix_package_path_start_max_name_bmabuhf3nv" IS 'btree index CountBound(package, path, start, maxName)';

COMMENT ON INDEX "qti_queries"."__count_bound_ix_package_path_start_min_name_slwpnadrrd" IS 'btree index CountBound(package, path, start, minName)';

COMMENT ON INDEX "qti_queries"."__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" IS 'btree index ExpressionOperand(package, path, operator, rank)';

COMMENT ON INDEX "qti_queries"."__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" IS 'btree index ExpressionOperand(package, path, operatorKind)';

COMMENT ON INDEX "qti_queries"."__held_type_ix_assembly_package_kind_resolution_ilswljhk53" IS 'btree index HeldType(assembly, package, kind, resolution)';

COMMENT ON INDEX "qti_queries"."__hottext_node_ix_package_nearest_kind_bwxriu7qcl" IS 'btree index HottextNode(package, nearestKind)';

COMMENT ON INDEX "qti_queries"."__item_mapping_ix_item_item_package_source_cn2bkrl7bt" IS 'btree index ItemMapping(item, itemPackage, source)';

COMMENT ON INDEX "qti_queries"."__item_mapping_ix_item_item_package_target_eokrivqypt" IS 'btree index ItemMapping(item, itemPackage, target)';

COMMENT ON INDEX "qti_queries"."__item_ref_resource_ix_package_path_start_type_tzkkkvmfdt" IS 'btree index ItemRefResource(package, path, start, type)';

COMMENT ON INDEX "qti_queries"."__item_ref_trait_item_ix_item_package_item_path_u6m45sr6hh" IS 'btree index ItemRefTraitItem(itemPackage, itemPath, trait)';

COMMENT ON INDEX "qti_queries"."__item_template_default_ix_item_item_package_dpyd7cm6sq" IS 'btree index ItemTemplateDefault(item, itemPackage, template)';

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

COMMENT ON INDEX "qti_queries"."__structure_node_ix_package_identifier_path_kind_nttjut4uhn" IS 'btree index StructureNode(package, identifier, path, kind)';

COMMENT ON INDEX "qti_queries"."__structure_node_ix_package_kind_c5yztrnnjj" IS 'btree index StructureNode(package, kind)';

COMMENT ON INDEX "qti_queries"."__structure_node_ix_package_path_kind_ziqkxxypcj" IS 'btree index StructureNode(package, path, kind)';

COMMENT ON INDEX "qti_queries"."__test_member_ix_package_path_section_kjtnrpxnkq" IS 'btree index TestMember(package, path, section)';

COMMENT ON INDEX "qti_queries"."__test_member_ix_package_path_start_gxugs5qpxx" IS 'btree index TestMember(package, path, start)';

COMMENT ON INDEX "qti_queries"."__typed_path_ix_package_type_target_agpteqvglu" IS 'btree index TypedPath(package, type, target)';

COMMENT ON INDEX "qti_queries"."__unread_type_href_ix_package_target_poe3n47uay" IS 'btree index UnreadTypeHref(package, target)';

COMMENT ON INDEX "qti_queries"."__variable_mapping_ix_package_path_ref_target_fzalvdtinu" IS 'btree index VariableMapping(package, path, ref, target)';

COMMENT ON INDEX "qti_views"."__declaration_base_type_ix_package_path_code_wcglgbsc3a" IS 'btree index DeclarationBaseType(package, path, code)';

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

COMMENT ON INDEX "qti_views"."__canonical_576_aa_771_e_3_e_286_ab_ix_package_je7gtflvtn" IS 'btree index __canonical_576aa771e3e286ab(package, document)';

COMMENT ON INDEX "qti_views"."__canonical_7_e_06_d_7_d_313_f_1707_d_ix_package_pqopmtleuo" IS 'btree index __canonical_7e06d7d313f1707d(package, document, root)';

COMMENT ON INDEX "qti_views"."__canonical_7_e_06_d_7_d_313_f_1707_d_ix_package_faigppqvwv" IS 'btree index __canonical_7e06d7d313f1707d(package, path, string)';

COMMENT ON INDEX "qti_views"."__canonical_a_2_d_1558_db_54_e_94_d_6_ix_package_lnpocegjfd" IS 'btree index __canonical_a2d1558db54e94d6(package, variable)';

COMMENT ON INDEX "qti_views"."__canonical_adbd_3_dc_4_fce_05642_ix_package_4mj5zcgfgm" IS 'btree index __canonical_adbd3dc4fce05642(package, assembly, attribute, path, start)';

COMMENT ON INDEX "qti_views"."__canonical_adbd_3_dc_4_fce_05642_ix_package_lre635b6uq" IS 'btree index __canonical_adbd3dc4fce05642(package, attribute)';

COMMENT ON INDEX "qti_views"."__canonical_d_9906_c_00_bb_4_a_5620_ix_package_ppu4ri22si" IS 'btree index __canonical_d9906c00bb4a5620(package, assembly, ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "scope_name" || ''.''::"pg_catalog"."text" || "variable" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti_views"."__canonical_ef_5_bbce_32_f_3_b_2768_ix_assembly_hkq5rst2rt" IS 'btree index __canonical_ef5bbce32f3b2768(assembly, package, path)';

COMMENT ON INDEX "timeback_stored"."__body_slot_ix_digest_path_package_pdfrqsduy6" IS 'btree index BodySlot(digest, path, package)';

COMMENT ON INDEX "timeback_stored"."__body_slot_ix_identifier_after_number_kind_jiiifp2v2b" IS 'btree index BodySlot(identifier, after, number, __kind_faquwshqts, __pred_place_py3ks2odc7)';

COMMENT ON INDEX "timeback_stored"."__body_slot_ix_identifier_kind_number_package_3gfrax6vw2" IS 'btree index BodySlot(identifier, kind, number, package)';

COMMENT ON INDEX "timeback_stored"."__body_slot_ix_identifier_kind_slots_units_number_2qcwwuauae" IS 'btree index BodySlot(identifier, kind, slots, units, number)';

COMMENT ON INDEX "timeback_stored"."__content_slot_ix_after_form_package_rd_2_gqtakxd_btdlc2ixy2" IS 'btree index ContentSlot(after, form, __package_rd2gqtakxd, __pred_place_py3ks2odc7)';

COMMENT ON INDEX "timeback_stored"."__content_slot_ix_digest_path_package_vms3kamajy" IS 'btree index ContentSlot(digest, path, package)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_3_wovybxzhh_xxrmruw2pk" IS 'btree index DocumentChange(identifier, __kind_3wovybxzhh, __pred_seq_jrs27cqvku)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_created_bams3dratj" IS 'btree index DocumentChange(identifier, kind, created)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_metadata_seq_vn3t6lii5s" IS 'btree index DocumentChange(identifier, kind, metadataSeq)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_owner_seq_bxlebjvfkh" IS 'btree index DocumentChange(identifier, kind, ownerSeq)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_prior_5e23kd4khf" IS 'btree index DocumentChange(identifier, kind, prior)';

COMMENT ON INDEX "timeback_stored"."__document_version_ix_identifier_kind_6_vhk_4_vfunz_zvkuiqxgfy" IS 'btree index DocumentVersion(identifier, __kind_6vhk4vfunz, __pred_number_paviinjjsj)';

COMMENT ON INDEX "timeback_stored"."__document_version_ix_identifier_kind_prior_eqpzgltfby" IS 'btree index DocumentVersion(identifier, kind, prior)';

COMMENT ON INDEX "timeback_stored"."__reference_target_ix_identifier_kind_42e6mmayxa" IS 'btree index ReferenceTarget(identifier, kind)';

COMMENT ON INDEX "timeback_stored"."__stored_content_ix_package_5_e_7_fkxst_7_q_pred_zfxhjlxrw6" IS 'btree index StoredContent(__package_5e7fkxst7q, __pred_xml_slots_gfxzgcev5s)';

COMMENT ON INDEX "timeback_stored"."__stored_content_ix_package_aefwbxkckr_pred_content_heq32krya3" IS 'btree index StoredContent(__package_aefwbxkckr, __pred_content_slots_t56dwuvc2q)';

COMMENT ON INDEX "timeback_stored"."__stored_content_ix_digest_e35czzyx2s" IS 'btree index StoredContent(digest)';

COMMENT ON INDEX "timeback_stored"."__version_body_ix_identifier_number_kind_sxgypx_5_i_5vhy2onh56" IS 'btree index VersionBody(identifier, number, __kind_sxgypx5i5h, __pred_body_slots_ict43an6xt)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_package_path_root_7g5yj74wcw" IS 'btree index VersionDocument(package, path, root)';
