CREATE INDEX "__candidate_path_ix_package_target_6vqzdz37df" ON "qti"."candidate_path" USING btree ("package", "target");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "member_name_digest");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "name_digest");

CREATE INDEX "__document_ix_package_assembled_ha7ljzwdc5" ON "qti"."document" USING btree ("package", "assembled");

CREATE INDEX "__file_ix_package_path_scope_7xmywfgdth" ON "qti"."file" USING btree ("package", "path", "scope");

CREATE INDEX "__file_path_ix_package_target_bcslhqdpz7" ON "qti"."file_path" USING btree ("package", "target");

CREATE INDEX "__fragment_context_ref_ix_attribute_identifier_kind_pwcxnr27km" ON "qti"."fragment_context_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_feedback_ref_ix_attribute_identifier_kind_seb6fwpevd" ON "qti"."fragment_feedback_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_printed_ref_ix_attribute_identifier_kind_rvyu6hyn5x" ON "qti"."fragment_printed_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_scope_ix_contexts_document_feedbacks_7o6ndg23f4" ON "qti"."fragment_scope" USING btree ("contexts", "document", "feedbacks", "package", "prints", "templates");

CREATE INDEX "__fragment_template_ref_ix_attribute_identifier_kind_ypbawdd6ec" ON "qti"."fragment_template_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__instance_ix_choices_document_hottexts_ids_package_6j6ghrkf46" ON "qti"."instance" USING btree ("choices", "document", "hottexts", "ids", "package");

CREATE INDEX "__instance_ix_document_package_root_kind_nkgaklmucx" ON "qti"."instance" USING btree ("document", "package", "root_kind");

CREATE INDEX "__instance_ix_package_start_document_ywontbbqhm" ON "qti"."instance" USING btree ("package", "start", "document");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_l2s7ywszoy" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_em5smlkv7y");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_7udfl4bz3c" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ml42oesjn5");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_v22vf6pmu6" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ph3lmj2a3i");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_6ekwrewu4j" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_sl6clonewv");

CREATE INDEX "__interaction_attribute_ix_name_path_start_package_4kzzuik4c4" ON "qti"."interaction_attribute" USING btree ("name", "path", "start", "__package_py2hqgnzbf");

CREATE INDEX "__interaction_attribute_ix_package_path_root_kind_jiy5thoamk" ON "qti"."interaction_attribute" USING btree ("package", "path", "root_kind", "kind", "name");

CREATE INDEX "__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" ON "qti"."node" USING btree ("package", "kind", "element_children", "parent_kind");

CREATE INDEX "__node_ix_package_path_elements_kind_tzzarhy7wa" ON "qti"."node" USING btree ("package", "path", "elements", "kind");

CREATE INDEX "__node_ix_package_path_nearest_kind_we2626dvsv" ON "qti"."node" USING btree ("package", "path", "nearest_kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_kind_ujqd6tsti2" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements", "kind");

CREATE INDEX "__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" ON "qti"."placed_binding" USING btree ("package", "adaptive", "attribute");

CREATE INDEX "__placed_binding_ix_package_attribute_path_start_v2fpmoweun" ON "qti"."placed_binding" USING btree ("package", "attribute", "path", "start", "identifier");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

CREATE INDEX "__placed_expression_ix_package_path_start_5zxaoolb7y" ON "qti"."placed_expression" USING btree ("package", "path", "start");

CREATE INDEX "__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" ON "qti"."placed_hottext" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_share_target_ix_assembly_assembly_kind_aq6uuxrfxp" ON "qti"."placed_share_target" USING btree ("assembly", "assembly_kind", "instance", "package", "path");

CREATE INDEX "__placed_share_target_ix_assembly_package_target_l6gfxbsrsm" ON "qti"."placed_share_target" USING btree ("assembly", "package", "target", "target_instance");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_resolution_zqiqriaygp" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "root_kind");

CREATE INDEX "__reference_path_ix_package_name_rgnwyvaxoc" ON "qti"."reference_path" USING btree ("package", "name");

CREATE INDEX "__reference_path_ix_package_target_yoy7ou3ghw" ON "qti"."reference_path" USING btree ("package", "target");

CREATE INDEX "__share_fragment_ix_assembled_package_path_ctg2qnh64x" ON "qti"."share_fragment" USING btree ("assembled", "package", "path");

CREATE INDEX "__text_reference_path_ix_package_target_zlcnodi5ns" ON "qti"."text_reference_path" USING btree ("package", "target");

CREATE INDEX "__variable_ref_ix_package_path_root_kind_merm4oeh73" ON "qti"."variable_ref" USING btree ("package", "path", "root_kind");

CREATE INDEX "__canonical_021_f_88140_dc_33331_ix_package_path_tubnxdeqyd" ON "qti"."__stored_epmtbw3nbi" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_190185_e_6_e_1188156_ix_package_path_rwqqtehf7u" ON "qti"."__stored_htiqriaz2f" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_2_aeb_325_e_965103_f_8_ix_package_path_b3wpy7yiwr" ON "qti"."__stored_rgoi27zwzh" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_32_e_938_bc_9_dd_98892_ix_assembly_6x2d36f3og" ON "qti"."__stored_jyseaii3bw" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_426957_ebe_937_a_956_ix_package_path_j73kww6f4b" ON "qti"."__stored_54cn5vw7y7" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_42_ee_4_b_5_d_59090_f_90_ix_package_dbhy7tga63" ON "qti"."__stored_rroa5v6z4v" USING btree ("package", "named", "target_path");

CREATE INDEX "__canonical_4_dc_17_a_03_eba_7_a_100_ix_package_path_x7mh5zldkq" ON "qti"."__stored_ehiogovrff" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_503094_fa_107_d_5_ee_4_ix_package_path_keh4kn22h6" ON "qti"."__stored_izggx7w4sd" USING btree ("package", "path", "state");

CREATE INDEX "__canonical_58_bf_42_d_6_ad_626_b_09_ix_package_path_2akohi62rp" ON "qti"."__stored_iebsdackpm" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_61_f_795_fa_2_ffd_880_f_ix_assembly_zxtouazy7r" ON "qti"."__stored_v5vsfnei53" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_62_d_386_bae_7_aba_6_a_2_ix_package_path_2q7xxcffsl" ON "qti"."__stored_jqktrwdqwf" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_63109060_b_7613_d_4_b_ix_assembly_crprtnhifp" ON "qti"."__stored_6ughyr7uqt" USING btree ("assembly", "package", "instance", "start");

CREATE INDEX "__canonical_6_fa_46957777_dba_8_c_ix_package_path_nkvegrtwi3" ON "qti"."__stored_gtpnj4fffe" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_74_b_01358_cebfe_81_e_ix_package_3ngbyg7bsz" ON "qti"."__stored_52uvn53ymo" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.QTI_CONTEXT'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_74_b_01358_cebfe_81_e_ix_package_6vg42oitpt" ON "qti"."__stored_52uvn53ymo" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.completionStatus'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_74_b_01358_cebfe_81_e_ix_package_j6nuc4ruy4" ON "qti"."__stored_52uvn53ymo" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_74_b_01358_cebfe_81_e_ix_package_alhcu33rrh" ON "qti"."__stored_52uvn53ymo" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.numAttempts'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_74_b_01358_cebfe_81_e_ix_package_dw7oy65aau" ON "qti"."__stored_52uvn53ymo" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_7_c_3_a_65_a_35_e_7491_b_3_ix_package_z577hgvcmz" ON "qti"."__stored_jflleg3mfv" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_7_c_3_a_65_a_35_e_7491_b_3_ix_package_4fbdz5777r" ON "qti"."__stored_jflleg3mfv" USING btree ("package", "identifier");

CREATE INDEX "__canonical_8_f_269_d_26037_a_95_b_0_ix_package_path_y4b575tn7w" ON "qti"."__stored_ee6likdxi5" USING btree ("package", "path", "seps");

CREATE INDEX "__canonical_9_d_970164394_e_23_c_2_ix_package_kind_qphm6mgh2g" ON "qti"."__stored_hzmzjvjdze" USING btree ("package", "kind", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_9_e_935173_bba_36_b_53_ix_package_path_7hm35wqe7i" ON "qti"."__stored_alrs2hjc6p" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_ae_2_ade_4_a_8993_f_6_e_8_ix_assembly_opuswljbi4" ON "qti"."__stored_teldmai7gd" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_4w2kg5zgs4" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_hzwz5cgl2w" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "path");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_qfiz2k5gfj" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_ce_1264_e_2961_e_14_fe_ix_package_path_72irz5twzo" ON "qti"."__stored_syojsqzaw6" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_ce_1_d_8_adf_47_d_7_a_610_ix_package_end_4dfe3xmusq" ON "qti"."__stored_b7vvmza337" USING btree ("package", "end", "owner", "path");

CREATE INDEX "__canonical_ceac_39_d_89_bfc_07_d_2_ix_package_cpgce3pd3w" ON "qti"."__stored_cdx7qlmqgg" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_e_78_f_2371_ee_3_d_68_c_5_ix_package_wdrcrz2ji4" ON "qti"."__stored_llaung3zs2" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_eba_469_d_030468_d_6_b_ix_package_value_gdwvg4ri3l" ON "qti"."__stored_3f65gddbcx" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_fa_1832_c_3_b_637_b_021_ix_package_yx2ixxjh5n" ON "qti"."__stored_inwvd7tuwj" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__align_scope_ix_package_path_element_children_xg4yqn5fw3" ON "qti_queries"."__stored_thevb4uahg" USING btree ("package", "path", "element_children");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_wnpsghgayh" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_ilgdr76f7i" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_s3zg4bs4zy" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" ON "qti_queries"."__stored_z6kyyuevbr" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" ON "qti_queries"."__stored_rsn7z7fd66" USING btree ("package", "path", "adaptive", "attribute");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_i7mcef2gzo" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_hcemdtzx6n" ON "qti_queries"."__stored_i7mcef2gzo" USING btree ("package", "assembly", "instance", "target");

CREATE INDEX "__choice_interaction_ix_package_path_start_6s6lbj54x4" ON "qti_queries"."__stored_vkno7sugut" USING btree ("package", "path", "start");

CREATE INDEX "__count_bound_ix_package_path_start_max_name_bmabuhf3nv" ON "qti_queries"."__stored_4pfhdx6f3y" USING btree ("package", "path", "start", "max_name");

CREATE INDEX "__count_bound_ix_package_path_start_min_name_slwpnadrrd" ON "qti_queries"."__stored_4pfhdx6f3y" USING btree ("package", "path", "start", "min_name");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_xap525lywp" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_xap525lywp" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_4rkadekh4j" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_42qfr3qrtc" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_ea7jky3opo" USING btree ("package", "path", "start", "type");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti_queries"."__stored_5ndcoivimj" USING btree ("package", "path", "root_kind");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_h65uvvz4pg" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_hfstjnrrae" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "operator", "base_type");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_zwwxafwoph" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "operator_kind", "base_type", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_2jcm4jxdpa" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_32hkuynaih" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_32hkuynaih" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_u4r24otsuk" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_3oikl2fhrr" USING btree ("package", "path", "select");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti_queries"."__stored_n4sgnxjemc" USING btree ("package", "external", "kind");

CREATE INDEX "__site_ix_package_path_start_kind_nearest_nearest_jurlnskviu" ON "qti_queries"."__stored_n4sgnxjemc" USING btree ("package", "path", "start", "kind", "nearest", "nearest_kind", "parent_kind");

CREATE INDEX "__site_path_ix_package_path_start_kind_jvzi5gy2sk" ON "qti_queries"."__stored_poujc7gbzy" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__site_path_ix_package_path_start_target_7dzkwxd2iu" ON "qti_queries"."__stored_poujc7gbzy" USING btree ("package", "path", "start", "target");

CREATE INDEX "__structure_node_ix_package_identifier_path_kind_nttjut4uhn" ON "qti_queries"."__stored_mq62yorpu7" USING btree ("package", "identifier", "path", "kind");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_mq62yorpu7" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_mq62yorpu7" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_wxlx5jgccf" USING btree ("package", "path", "start");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_is7fondqoy" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_64ksuysa42" USING btree ("package", "target");

CREATE INDEX "__variable_mapping_ix_package_path_ref_target_fzalvdtinu" ON "qti_queries"."__stored_pedxdfb4qr" USING btree ("package", "path", "ref", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_6dq4cab7mm" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_parn5c3dhr" ON "qti_views"."__stored_bhds6jtzju" USING btree ("package", "path", "declaration_kind");

CREATE INDEX "__declaration_name_ix_package_path_identifier_6lsz72gsqs" ON "qti_views"."__stored_bhds6jtzju" USING btree ("package", "path", "identifier", "cardinality", "declaration_kind");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_2cy5a3txgf" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_2cy5a3txgf" USING btree ("package", "path", "admitted");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_4xcqb2nllb" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_kind_haysnk5iiz" ON "qti_views"."__stored_4xcqb2nllb" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_rciv2e4ys2" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_kubpbph74p" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__ssml_value_ix_package_path_start_kind_dihqwydb3d" ON "qti_views"."__stored_kubpbph74p" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_vvonks6ur2" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_hikrneetla" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_761_ea_9_fcb_7828_cc_7_ix_package_jtcbzh3v7a" ON "qti_views"."__stored_v4g5ckgmil" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_761_ea_9_fcb_7828_cc_7_ix_package_4zv3itxafp" ON "qti_views"."__stored_v4g5ckgmil" USING btree ("package", "attribute");

CREATE INDEX "__canonical_a_75_ecedd_1_e_1257_ee_ix_package_nvfh6orbxa" ON "qti_views"."__stored_behnb2fcvb" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"('.'::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint));

CREATE INDEX "__canonical_bcce_102_c_980_ebe_1_d_ix_package_b7enkjitch" ON "qti_views"."__stored_ny6dqoh2fb" USING btree ("package", "variable");

CREATE INDEX "__canonical_c_1_fa_94_da_8_e_3_f_5_bfd_ix_package_lgpcnovjno" ON "qti_views"."__stored_jjusyl7yg4" USING btree ("package", "document");

CREATE INDEX "__canonical_d_38_df_20_a_11141_d_09_ix_assembly_bjonspytvo" ON "qti_views"."__stored_3kvi34bhp4" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_ee_4_b_14_d_46_e_2_abf_57_ix_package_w3t4ozs3gw" ON "qti_views"."__stored_rudrosdbuq" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_ee_4_b_14_d_46_e_2_abf_57_ix_package_etbgfa4tpn" ON "qti_views"."__stored_rudrosdbuq" USING btree ("package", "path", "string");
