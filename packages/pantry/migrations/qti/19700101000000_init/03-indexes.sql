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

CREATE INDEX "__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" ON "qti"."node" USING btree ("package", "kind", "element_children", "parent_kind");

CREATE INDEX "__node_ix_package_path_at_parent_rafmcwol76" ON "qti"."node" USING btree ("package", "path", "at", "parent");

CREATE INDEX "__node_ix_package_path_kind_parent_kind_elements_joehbu4lt4" ON "qti"."node" USING btree ("package", "path", "kind", "parent_kind", "elements");

CREATE INDEX "__node_ix_package_path_nearest_kind_we2626dvsv" ON "qti"."node" USING btree ("package", "path", "nearest_kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_t2d3kq2wm4" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements");

CREATE INDEX "__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" ON "qti"."placed_binding" USING btree ("package", "adaptive", "attribute");

CREATE INDEX "__placed_binding_ix_package_attribute_path_start_v2fpmoweun" ON "qti"."placed_binding" USING btree ("package", "attribute", "path", "start", "identifier");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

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

CREATE INDEX "__canonical_01_e_9_ff_5_ec_1_fc_84_bf_ix_package_bg2mo56t33" ON "qti"."__stored_fs3f37mqg6" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_021_f_88140_dc_33331_ix_package_path_tubnxdeqyd" ON "qti"."__stored_epmtbw3nbi" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_2_aeb_325_e_965103_f_8_ix_package_path_b3wpy7yiwr" ON "qti"."__stored_rgoi27zwzh" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_32_e_938_bc_9_dd_98892_ix_assembly_6x2d36f3og" ON "qti"."__stored_jyseaii3bw" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_3693_cf_8_b_6270_e_9_e_5_ix_package_path_lpur63cnr3" ON "qti"."__stored_o2l3q6dhpa" USING btree ("package", "path", "state");

CREATE INDEX "__canonical_426957_ebe_937_a_956_ix_package_path_j73kww6f4b" ON "qti"."__stored_54cn5vw7y7" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_4_dc_17_a_03_eba_7_a_100_ix_package_path_x7mh5zldkq" ON "qti"."__stored_ehiogovrff" USING btree ("package", "path", "value_digest");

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

CREATE INDEX "__canonical_8_ee_80_ea_4_b_1247_a_18_ix_package_hagutucxns" ON "qti"."__stored_kty3peiazl" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_9_d_970164394_e_23_c_2_ix_package_kind_qphm6mgh2g" ON "qti"."__stored_hzmzjvjdze" USING btree ("package", "kind", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_9_e_935173_bba_36_b_53_ix_package_path_7hm35wqe7i" ON "qti"."__stored_alrs2hjc6p" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_ae_2_ade_4_a_8993_f_6_e_8_ix_assembly_opuswljbi4" ON "qti"."__stored_teldmai7gd" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_4w2kg5zgs4" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_sle4lhmgbx" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "assembly", "parent", "instance");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_hzwz5cgl2w" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "path");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_qfiz2k5gfj" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_ce_1264_e_2961_e_14_fe_ix_package_path_72irz5twzo" ON "qti"."__stored_syojsqzaw6" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_cffe_81_e_5_d_77635_e_4_ix_package_path_h5mraeo2ko" ON "qti"."__stored_ar3zpwbhe6" USING btree ("package", "path", "seps", "start");

CREATE INDEX "__canonical_cffe_81_e_5_d_77635_e_4_ix_package_path_wunakss3br" ON "qti"."__stored_ar3zpwbhe6" USING btree ("package", "path", "seps", "start") WHERE "seps" > 0::bigint;

CREATE INDEX "__canonical_dd_68_a_4_e_92_bfccda_9_ix_package_tax45vpxng" ON "qti"."__stored_4y2t2gqebx" USING btree ("package", "target_path", "named");

CREATE INDEX "__canonical_e_78_f_2371_ee_3_d_68_c_5_ix_package_wdrcrz2ji4" ON "qti"."__stored_llaung3zs2" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_e_98_d_7927_cfa_5_a_057_ix_package_owner_buwg2px7nt" ON "qti"."__stored_yrb75xvws6" USING btree ("package", "owner", "path", "end");

CREATE INDEX "__canonical_eba_469_d_030468_d_6_b_ix_package_value_gdwvg4ri3l" ON "qti"."__stored_3f65gddbcx" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_fa_1832_c_3_b_637_b_021_ix_package_yx2ixxjh5n" ON "qti"."__stored_inwvd7tuwj" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__align_scope_ix_package_path_element_children_xg4yqn5fw3" ON "qti_queries"."__stored_bncanpn522" USING btree ("package", "path", "element_children");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_wnpsghgayh" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_ilgdr76f7i" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_s3zg4bs4zy" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" ON "qti_queries"."__stored_ktidtfj6vl" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" ON "qti_queries"."__stored_br4amucmtb" USING btree ("package", "path", "adaptive", "attribute");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_i7mcef2gzo" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_target_uhmlax6am2" ON "qti_queries"."__stored_i7mcef2gzo" USING btree ("package", "assembly", "target", "instance");

CREATE INDEX "__choice_interaction_ix_package_path_start_6s6lbj54x4" ON "qti_queries"."__stored_vkno7sugut" USING btree ("package", "path", "start");

CREATE INDEX "__count_bound_ix_package_path_start_max_name_bmabuhf3nv" ON "qti_queries"."__stored_skhmtb5yqh" USING btree ("package", "path", "start", "max_name");

CREATE INDEX "__count_bound_ix_package_path_start_min_name_slwpnadrrd" ON "qti_queries"."__stored_skhmtb5yqh" USING btree ("package", "path", "start", "min_name");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_xap525lywp" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_xap525lywp" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_4rkadekh4j" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_42qfr3qrtc" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_ms5xpu7bb2" USING btree ("package", "path", "start", "type");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti_queries"."__stored_5ndcoivimj" USING btree ("package", "path", "root_kind");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_h65uvvz4pg" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_bqj2di3a63" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "base_type", "operator");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_hxbxbbyvsr" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "base_type", "operator_kind", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_4tpvikvud7" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_2jcm4jxdpa" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_32hkuynaih" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_32hkuynaih" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_u4r24otsuk" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_3oikl2fhrr" USING btree ("package", "path", "select");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti_queries"."__stored_2oxnj2pwac" USING btree ("package", "external", "kind");

CREATE INDEX "__site_ix_package_path_start_kind_nearest_nearest_jurlnskviu" ON "qti_queries"."__stored_2oxnj2pwac" USING btree ("package", "path", "start", "kind", "nearest", "nearest_kind", "parent_kind");

CREATE INDEX "__site_path_ix_package_path_start_kind_jvzi5gy2sk" ON "qti_queries"."__stored_q3lsbimdsv" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__site_path_ix_package_path_start_target_7dzkwxd2iu" ON "qti_queries"."__stored_q3lsbimdsv" USING btree ("package", "path", "start", "target");

CREATE INDEX "__structure_node_ix_package_identifier_path_kind_nttjut4uhn" ON "qti_queries"."__stored_mq62yorpu7" USING btree ("package", "identifier", "path", "kind");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_mq62yorpu7" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_mq62yorpu7" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_wxlx5jgccf" USING btree ("package", "path", "start");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_is7fondqoy" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_hajrnb5wvi" USING btree ("package", "target");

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

CREATE INDEX "__canonical_16_e_67755_b_4543420_ix_package_assembly_jtukjjyusc" ON "qti_views"."__stored_ofiy7v5ysg" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_16_e_67755_b_4543420_ix_package_dz2lyifmun" ON "qti_views"."__stored_ofiy7v5ysg" USING btree ("package", "attribute");

CREATE INDEX "__canonical_773_d_17_f_14_a_3_dae_3_a_ix_package_mdv5hdutjt" ON "qti_views"."__stored_nx3kxjp4pg" USING btree ("package", "variable");

CREATE INDEX "__canonical_81_ff_2_f_9776_fc_7880_ix_assembly_7gog4g2ik3" ON "qti_views"."__stored_5ynfwoqvgr" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_a_75_ecedd_1_e_1257_ee_ix_package_nvfh6orbxa" ON "qti_views"."__stored_behnb2fcvb" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"('.'::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint));

CREATE INDEX "__canonical_c_1_fa_94_da_8_e_3_f_5_bfd_ix_package_lgpcnovjno" ON "qti_views"."__stored_jjusyl7yg4" USING btree ("package", "document");

CREATE INDEX "__canonical_ee_4_b_14_d_46_e_2_abf_57_ix_package_w3t4ozs3gw" ON "qti_views"."__stored_rudrosdbuq" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_ee_4_b_14_d_46_e_2_abf_57_ix_package_etbgfa4tpn" ON "qti_views"."__stored_rudrosdbuq" USING btree ("package", "path", "string");

COMMENT ON INDEX "qti"."__attribute_ix_name_path_start_package_a_4_p_2_u_7_hk4lma32u7" IS 'btree index Attribute(name, path, start, __package_a4p2u7pv6l)';

COMMENT ON INDEX "qti"."__attribute_ix_package_name_kind_u2xozvw2wa" IS 'btree index Attribute(package, name, kind)';

COMMENT ON INDEX "qti"."__attribute_ix_package_path_name_kind_value_digest_nuvl7i75vd" IS 'btree index Attribute(package, path, name, kind, valueDigest), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__candidate_path_ix_package_target_6vqzdz37df" IS 'btree index CandidatePath(package, target)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" IS 'btree index DataSsmlProperty(member, package, path, start, memberNameDigest)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" IS 'btree index DataSsmlProperty(member, package, path, start, nameDigest)';

COMMENT ON INDEX "qti"."__document_ix_package_assembled_ha7ljzwdc5" IS 'btree index Document(package, assembled)';

COMMENT ON INDEX "qti"."__file_ix_package_path_scope_7xmywfgdth" IS 'btree index File(package, path, scope)';

COMMENT ON INDEX "qti"."__file_path_ix_package_target_bcslhqdpz7" IS 'btree index FilePath(package, target)';

COMMENT ON INDEX "qti"."__fragment_context_ref_ix_attribute_identifier_kind_pwcxnr27km" IS 'btree index FragmentContextRef(attribute, identifier, kind, package, path, start)';

COMMENT ON INDEX "qti"."__fragment_feedback_ref_ix_attribute_identifier_kind_seb6fwpevd" IS 'btree index FragmentFeedbackRef(attribute, identifier, kind, package, path, start)';

COMMENT ON INDEX "qti"."__fragment_printed_ref_ix_attribute_identifier_kind_rvyu6hyn5x" IS 'btree index FragmentPrintedRef(attribute, identifier, kind, package, path, start)';

COMMENT ON INDEX "qti"."__fragment_scope_ix_contexts_document_feedbacks_7o6ndg23f4" IS 'btree index FragmentScope(contexts, document, feedbacks, package, prints, templates)';

COMMENT ON INDEX "qti"."__fragment_template_ref_ix_attribute_identifier_kind_ypbawdd6ec" IS 'btree index FragmentTemplateRef(attribute, identifier, kind, package, path, start)';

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

COMMENT ON INDEX "qti"."__node_ix_kind_package_parent_parent_kind_path_ar6egz75ui" IS 'btree index Node(kind, package, parent, parentKind, path)';

COMMENT ON INDEX "qti"."__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" IS 'btree index Node(package, kind, elementChildren, parentKind)';

COMMENT ON INDEX "qti"."__node_ix_package_nearest_kind_kind_te7fjbqd36" IS 'btree index Node(package, nearestKind, kind)';

COMMENT ON INDEX "qti"."__node_ix_package_path_at_parent_rafmcwol76" IS 'btree index Node(package, path, at, parent)';

COMMENT ON INDEX "qti"."__node_ix_package_path_elements_kind_parent_hnryvz4u22" IS 'btree index Node(package, path, elements, kind, parent)';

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

COMMENT ON INDEX "qti"."__placed_variable_ref_ix_assembly_package_resolution_zqiqriaygp" IS 'btree index PlacedVariableRef(assembly, package, resolution)';

COMMENT ON INDEX "qti"."__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" IS 'btree index PlacedVariableRef(assembly, package, rootKind)';

COMMENT ON INDEX "qti"."__reference_path_ix_package_name_rgnwyvaxoc" IS 'btree index ReferencePath(package, name)';

COMMENT ON INDEX "qti"."__reference_path_ix_package_target_yoy7ou3ghw" IS 'btree index ReferencePath(package, target)';

COMMENT ON INDEX "qti"."__share_fragment_ix_assembled_package_path_ctg2qnh64x" IS 'btree index ShareFragment(assembled, package, path)';

COMMENT ON INDEX "qti"."__share_target_ix_package_path_target_start_vj2n53ubgi" IS 'btree index ShareTarget(package, path, targetStart)';

COMMENT ON INDEX "qti"."__site_target_ix_package_splices_target_24yg3jerix" IS 'btree index SiteTarget(package, splices, target)';

COMMENT ON INDEX "qti"."__text_reference_path_ix_package_target_zlcnodi5ns" IS 'btree index TextReferencePath(package, target)';

COMMENT ON INDEX "qti"."__variable_ref_ix_package_path_root_kind_merm4oeh73" IS 'btree index VariableRef(package, path, rootKind)';

COMMENT ON INDEX "qti"."__canonical_01_e_9_ff_5_ec_1_fc_84_bf_ix_package_bg2mo56t33" IS 'btree index __canonical_01e9ff5ec1fc84bf(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_021_f_88140_dc_33331_ix_package_path_tubnxdeqyd" IS 'btree index __canonical_021f88140dc33331(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_2_aeb_325_e_965103_f_8_ix_package_path_b3wpy7yiwr" IS 'btree index __canonical_2aeb325e965103f8(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_32_e_938_bc_9_dd_98892_ix_assembly_6x2d36f3og" IS 'btree index __canonical_32e938bc9dd98892(assembly, package, namedKind, sourceKind)';

COMMENT ON INDEX "qti"."__canonical_3693_cf_8_b_6270_e_9_e_5_ix_package_path_lpur63cnr3" IS 'btree index __canonical_3693cf8b6270e9e5(package, path, state)';

COMMENT ON INDEX "qti"."__canonical_426957_ebe_937_a_956_ix_package_path_j73kww6f4b" IS 'btree index __canonical_426957ebe937a956(package, path, identifier, declarationKind)';

COMMENT ON INDEX "qti"."__canonical_4_dc_17_a_03_eba_7_a_100_ix_package_path_x7mh5zldkq" IS 'btree index __canonical_4dc17a03eba7a100(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_58_bf_42_d_6_ad_626_b_09_ix_package_path_2akohi62rp" IS 'btree index __canonical_58bf42d6ad626b09(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_61_f_795_fa_2_ffd_880_f_ix_assembly_zxtouazy7r" IS 'btree index __canonical_61f795fa2ffd880f(assembly, package, instance, section)';

COMMENT ON INDEX "qti"."__canonical_62_d_386_bae_7_aba_6_a_2_ix_package_path_2q7xxcffsl" IS 'btree index __canonical_62d386bae7aba6a2(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_63109060_b_7613_d_4_b_ix_assembly_crprtnhifp" IS 'btree index __canonical_63109060b7613d4b(assembly, package, instance, start)';

COMMENT ON INDEX "qti"."__canonical_6_fa_46957777_dba_8_c_ix_package_path_nkvegrtwi3" IS 'btree index __canonical_6fa46957777dba8c(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_74_b_01358_cebfe_81_e_ix_package_3ngbyg7bsz" IS 'btree index __canonical_74b01358cebfe81e(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.QTI_CONTEXT''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_74_b_01358_cebfe_81_e_ix_package_6vg42oitpt" IS 'btree index __canonical_74b01358cebfe81e(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.completionStatus''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_74_b_01358_cebfe_81_e_ix_package_j6nuc4ruy4" IS 'btree index __canonical_74b01358cebfe81e(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_74_b_01358_cebfe_81_e_ix_package_alhcu33rrh" IS 'btree index __canonical_74b01358cebfe81e(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.numAttempts''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_74_b_01358_cebfe_81_e_ix_package_dw7oy65aau" IS 'btree index __canonical_74b01358cebfe81e(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_7_c_3_a_65_a_35_e_7491_b_3_ix_package_z577hgvcmz" IS 'btree index __canonical_7c3a65a35e7491b3(package, attribute, kind)';

COMMENT ON INDEX "qti"."__canonical_7_c_3_a_65_a_35_e_7491_b_3_ix_package_4fbdz5777r" IS 'btree index __canonical_7c3a65a35e7491b3(package, identifier)';

COMMENT ON INDEX "qti"."__canonical_8_ee_80_ea_4_b_1247_a_18_ix_package_hagutucxns" IS 'btree index __canonical_8ee80ea4b1247a18(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_9_d_970164394_e_23_c_2_ix_package_kind_qphm6mgh2g" IS 'btree index __canonical_9d970164394e23c2(package, kind, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_9_e_935173_bba_36_b_53_ix_package_path_7hm35wqe7i" IS 'btree index __canonical_9e935173bba36b53(package, path, identifier)';

COMMENT ON INDEX "qti"."__canonical_ae_2_ade_4_a_8993_f_6_e_8_ix_assembly_opuswljbi4" IS 'btree index __canonical_ae2ade4a8993f6e8(assembly, package, instance, start, part)';

COMMENT ON INDEX "qti"."__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_4w2kg5zgs4" IS 'btree index __canonical_bf52c5b50ba7a66b(package, assembly, end)';

COMMENT ON INDEX "qti"."__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_sle4lhmgbx" IS 'btree index __canonical_bf52c5b50ba7a66b(package, assembly, parent, instance)';

COMMENT ON INDEX "qti"."__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_hzwz5cgl2w" IS 'btree index __canonical_bf52c5b50ba7a66b(package, path)';

COMMENT ON INDEX "qti"."__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_qfiz2k5gfj" IS 'btree index __canonical_bf52c5b50ba7a66b(package, site, siteDocument)';

COMMENT ON INDEX "qti"."__canonical_ce_1264_e_2961_e_14_fe_ix_package_path_72irz5twzo" IS 'btree index __canonical_ce1264e2961e14fe(package, path, cn)';

COMMENT ON INDEX "qti"."__canonical_cffe_81_e_5_d_77635_e_4_ix_package_path_h5mraeo2ko" IS 'btree index __canonical_cffe81e5d77635e4(package, path, seps, start)';

COMMENT ON INDEX "qti"."__canonical_cffe_81_e_5_d_77635_e_4_ix_package_path_wunakss3br" IS 'btree index __canonical_cffe81e5d77635e4(package, path, seps, start) where "seps" > 0::bigint';

COMMENT ON INDEX "qti"."__canonical_dd_68_a_4_e_92_bfccda_9_ix_package_tax45vpxng" IS 'btree index __canonical_dd68a4e92bfccda9(package, targetPath, named)';

COMMENT ON INDEX "qti"."__canonical_e_78_f_2371_ee_3_d_68_c_5_ix_package_wdrcrz2ji4" IS 'btree index __canonical_e78f2371ee3d68c5(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_e_98_d_7927_cfa_5_a_057_ix_package_owner_buwg2px7nt" IS 'btree index __canonical_e98d7927cfa5a057(package, owner, path, end)';

COMMENT ON INDEX "qti"."__canonical_eba_469_d_030468_d_6_b_ix_package_value_gdwvg4ri3l" IS 'btree index __canonical_eba469d030468d6b(package, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_fa_1832_c_3_b_637_b_021_ix_package_yx2ixxjh5n" IS 'btree index __canonical_fa1832c3b637b021(package, assembly, identifier)';

COMMENT ON INDEX "qti_queries"."__align_scope_ix_package_path_element_children_xg4yqn5fw3" IS 'btree index AlignScope(package, path, elementChildren)';

COMMENT ON INDEX "qti_queries"."__apply_argument_ix_package_path_apply_hcj67o6qdi" IS 'btree index ApplyArgument(package, path, apply)';

COMMENT ON INDEX "qti_queries"."__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" IS 'btree index ApplyArgumentPair(package, path, apply)';

COMMENT ON INDEX "qti_queries"."__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" IS 'btree index AssembledId(assembly, package, idDigest)';

COMMENT ON INDEX "qti_queries"."__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" IS 'btree index BindingCardinalityNode(package, path, attribute, cardinality, kind)';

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

COMMENT ON INDEX "qti_queries"."__site_ix_package_path_start_kind_nearest_nearest_jurlnskviu" IS 'btree index Site(package, path, start, kind, nearest, nearestKind, parentKind)';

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

COMMENT ON INDEX "qti_views"."__placed_variable_ref_node_ix_package_attribute_kind_haysnk5iiz" IS 'btree index PlacedVariableRefNode(package, attribute, kind)';

COMMENT ON INDEX "qti_views"."__record_node_ix_package_kind_parent_kind_rteol2fygo" IS 'btree index RecordNode(package, kind, parentKind)';

COMMENT ON INDEX "qti_views"."__record_node_ix_package_path_kind_parent_kind_xa6y7mea4g" IS 'btree index RecordNode(package, path, kind, parentKind)';

COMMENT ON INDEX "qti_views"."__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" IS 'btree index SsmlValue(package, path, kind, fragment, valueDigest)';

COMMENT ON INDEX "qti_views"."__ssml_value_ix_package_path_start_kind_dihqwydb3d" IS 'btree index SsmlValue(package, path, start, kind)';

COMMENT ON INDEX "qti_views"."__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" IS 'btree index TypedDeclarationName(package, path, identifier)';

COMMENT ON INDEX "qti_views"."__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" IS 'btree index VariableRefNode(package, path, start, kind)';

COMMENT ON INDEX "qti_views"."__canonical_16_e_67755_b_4543420_ix_package_assembly_jtukjjyusc" IS 'btree index __canonical_16e67755b4543420(package, assembly, attribute, path, start)';

COMMENT ON INDEX "qti_views"."__canonical_16_e_67755_b_4543420_ix_package_dz2lyifmun" IS 'btree index __canonical_16e67755b4543420(package, attribute)';

COMMENT ON INDEX "qti_views"."__canonical_773_d_17_f_14_a_3_dae_3_a_ix_package_mdv5hdutjt" IS 'btree index __canonical_773d17f14a3dae3a(package, variable)';

COMMENT ON INDEX "qti_views"."__canonical_81_ff_2_f_9776_fc_7880_ix_assembly_7gog4g2ik3" IS 'btree index __canonical_81ff2f9776fc7880(assembly, package, path)';

COMMENT ON INDEX "qti_views"."__canonical_a_75_ecedd_1_e_1257_ee_ix_package_nvfh6orbxa" IS 'btree index __canonical_a75ecedd1e1257ee(package, assembly, ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "scope_name" || ''.''::"pg_catalog"."text" || "variable" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti_views"."__canonical_c_1_fa_94_da_8_e_3_f_5_bfd_ix_package_lgpcnovjno" IS 'btree index __canonical_c1fa94da8e3f5bfd(package, document)';

COMMENT ON INDEX "qti_views"."__canonical_ee_4_b_14_d_46_e_2_abf_57_ix_package_w3t4ozs3gw" IS 'btree index __canonical_ee4b14d46e2abf57(package, document, root)';

COMMENT ON INDEX "qti_views"."__canonical_ee_4_b_14_d_46_e_2_abf_57_ix_package_etbgfa4tpn" IS 'btree index __canonical_ee4b14d46e2abf57(package, path, string)';
