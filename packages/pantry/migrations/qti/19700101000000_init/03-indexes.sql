CREATE INDEX "__attribute_ix_name_path_start_package_a_4_p_2_u_7_hk4lma32u7" ON "qti"."attribute" USING btree ("name", "path", "start", "__package_a4p2u7pv6l");

CREATE INDEX "__attribute_ix_package_path_start_kind_value_digest_wc6p6ontnd" ON "qti"."attribute" USING btree ("package", "path", "start", "kind", "value_digest");

CREATE INDEX "__bound_variable_ix_adaptive_package_path_vykdhcnses" ON "qti"."bound_variable" USING btree ("adaptive", "package", "path");

CREATE INDEX "__bound_variable_ix_package_attribute_a7jairb7iq" ON "qti"."bound_variable" USING btree ("package", "attribute");

CREATE INDEX "__bound_variable_ix_path_start_package_pyofn_3_cand_ggzllvtzhh" ON "qti"."bound_variable" USING btree ("path", "start", "__package_pyofn3cand");

CREATE INDEX "__candidate_path_ix_package_target_6vqzdz37df" ON "qti"."candidate_path" USING btree ("package", "target");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "member_name_digest");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "name_digest");

CREATE INDEX "__document_ix_package_assembled_ha7ljzwdc5" ON "qti"."document" USING btree ("package", "assembled");

CREATE INDEX "__file_ix_package_path_scope_7xmywfgdth" ON "qti"."file" USING btree ("package", "path", "scope");

CREATE INDEX "__file_outside_ix_package_path_target_digest_zyywxjszv4" ON "qti"."file_outside" USING btree ("package", "path", "target_digest");

CREATE INDEX "__file_path_ix_package_path_target_km6qcynmsz" ON "qti"."file_path" USING btree ("package", "path", "target");

CREATE INDEX "__file_path_ix_package_target_bcslhqdpz7" ON "qti"."file_path" USING btree ("package", "target");

CREATE INDEX "__fragment_context_ref_ix_attribute_identifier_kind_pwcxnr27km" ON "qti"."fragment_context_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_feedback_ref_ix_attribute_identifier_kind_seb6fwpevd" ON "qti"."fragment_feedback_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_printed_ref_ix_attribute_identifier_kind_rvyu6hyn5x" ON "qti"."fragment_printed_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__fragment_scope_ix_contexts_document_feedbacks_7o6ndg23f4" ON "qti"."fragment_scope" USING btree ("contexts", "document", "feedbacks", "package", "prints", "templates");

CREATE INDEX "__fragment_template_ref_ix_attribute_identifier_kind_ypbawdd6ec" ON "qti"."fragment_template_ref" USING btree ("attribute", "identifier", "kind", "package", "path", "start");

CREATE INDEX "__idref_ix_package_path_token_digest_32nufrmpv6" ON "qti"."idref" USING btree ("package", "path", "token_digest");

CREATE INDEX "__instance_ix_choices_document_hottexts_idref_5im6kvrdif" ON "qti"."instance" USING btree ("choices", "document", "hottexts", "idref_targets", "ids", "package");

CREATE INDEX "__instance_ix_document_package_root_kind_nkgaklmucx" ON "qti"."instance" USING btree ("document", "package", "root_kind");

CREATE INDEX "__instance_ix_package_assembly_kind_start_52zlp5kksp" ON "qti"."instance" USING btree ("package", "assembly_kind", "start");

CREATE INDEX "__instance_ix_package_start_document_ywontbbqhm" ON "qti"."instance" USING btree ("package", "start", "document");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_vikix6lasa" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "__package_23kaj6k72g");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_ekx7mv2pwx" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "__package_mh3ihjeic4");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_s2cghdj5s6" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "__package_u66bjij63r");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_o3a4plelvq" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "__package_vavgyyjccm");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_l2s7ywszoy" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_em5smlkv7y");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_7udfl4bz3c" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ml42oesjn5");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_v22vf6pmu6" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ph3lmj2a3i");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_6ekwrewu4j" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_sl6clonewv");

CREATE INDEX "__interaction_attribute_ix_name_path_start_package_4kzzuik4c4" ON "qti"."interaction_attribute" USING btree ("name", "path", "start", "__package_py2hqgnzbf");

CREATE INDEX "__interaction_attribute_ix_name_path_start_package_u_h45ljcxfzp" ON "qti"."interaction_attribute" USING btree ("name", "path", "start", "__package_u7v2jd53lp");

CREATE INDEX "__interaction_attribute_ix_package_path_name_xj5j2vuejh" ON "qti"."interaction_attribute" USING btree ("package", "path", "name");

CREATE INDEX "__interaction_attribute_ix_package_path_root_kind_tqpqhhqjmc" ON "qti"."interaction_attribute" USING btree ("package", "path", "root_kind");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti"."label_use" USING btree ("package", "path", "root_kind");

CREATE INDEX "__node_ix_package_kind_start_3z6dihvx43" ON "qti"."node" USING btree ("package", "kind", "start");

CREATE INDEX "__node_ix_package_path_end_kind_gynsawk5kk" ON "qti"."node" USING btree ("package", "path", "end", "kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_kind_ujqd6tsti2" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements", "kind");

CREATE INDEX "__numbered_reading_ix_assembly_package_variable_nxalzy4p47" ON "qti"."numbered_reading" USING btree ("assembly", "package", "variable");

CREATE INDEX "__placed_binding_ix_adaptive_assembly_package_7gm4mjnnud" ON "qti"."placed_binding" USING btree ("adaptive", "assembly", "package");

CREATE INDEX "__placed_binding_ix_package_attribute_identifier_j5spedbipc" ON "qti"."placed_binding" USING btree ("package", "attribute", "identifier", "path", "start");

CREATE INDEX "__placed_binding_ix_path_start_package_pyofn_3_cand_2mhddflj74" ON "qti"."placed_binding" USING btree ("path", "start", "__package_pyofn3cand");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

CREATE INDEX "__placed_expression_ix_package_assembly_base_type_thpinqczwh" ON "qti"."placed_expression" USING btree ("package", "assembly", "base_type", "cardinality", "instance", "path");

CREATE INDEX "__placed_expression_ix_package_path_start_5zxaoolb7y" ON "qti"."placed_expression" USING btree ("package", "path", "start");

CREATE INDEX "__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" ON "qti"."placed_hottext" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_id_ix_package_assembly_instance_owner_id_orpju46wak" ON "qti"."placed_id" USING btree ("package", "assembly", "instance", "owner", "id_digest", "path");

CREATE INDEX "__placed_idref_ix_assembly_package_id_digest_zwaoteppxo" ON "qti"."placed_idref" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__placed_idref_ix_id_digest_package_path_ru3szdlp65" ON "qti"."placed_idref" USING btree ("id_digest", "package", "path");

CREATE INDEX "__placed_math_rank_ix_assembly_instance_package_path_sbwh2q74x2" ON "qti"."placed_math_rank" USING btree ("assembly", "instance", "package", "path");

CREATE INDEX "__placed_math_rank_ix_package_path_start_v42fxoxi7w" ON "qti"."placed_math_rank" USING btree ("package", "path", "start");

CREATE INDEX "__placed_share_target_ix_assembly_assembly_kind_aq6uuxrfxp" ON "qti"."placed_share_target" USING btree ("assembly", "assembly_kind", "instance", "package", "path");

CREATE INDEX "__placed_share_target_ix_assembly_package_target_l6gfxbsrsm" ON "qti"."placed_share_target" USING btree ("assembly", "package", "target", "target_instance");

CREATE INDEX "__placed_share_target_ix_assembly_package_target_2xc2tepmfu" ON "qti"."placed_share_target" USING btree ("assembly", "package", "target_instance", "target_start");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_resolution_zqiqriaygp" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "root_kind");

CREATE INDEX "__reference_path_ix_package_target_yoy7ou3ghw" ON "qti"."reference_path" USING btree ("package", "target");

CREATE INDEX "__share_fragment_ix_assembled_package_path_ctg2qnh64x" ON "qti"."share_fragment" USING btree ("assembled", "package", "path");

CREATE INDEX "__share_fragment_ix_id_digest_package_path_jpajpi2hz2" ON "qti"."share_fragment" USING btree ("id_digest", "package", "path");

CREATE INDEX "__share_target_ix_package_path_target_start_vj2n53ubgi" ON "qti"."share_target" USING btree ("package", "path", "target_start");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti"."site" USING btree ("package", "external", "kind");

CREATE INDEX "__text_idref_ix_package_path_token_digest_6rnu6d6nqb" ON "qti"."text_idref" USING btree ("package", "path", "token_digest");

CREATE INDEX "__text_reference_path_ix_package_target_zlcnodi5ns" ON "qti"."text_reference_path" USING btree ("package", "target");

CREATE INDEX "__variable_ref_ix_package_path_root_kind_merm4oeh73" ON "qti"."variable_ref" USING btree ("package", "path", "root_kind");

CREATE INDEX "__canonical_1_d_35540_b_02_d_9335_d_ix_package_end_zqobftr55m" ON "qti"."__stored_mv66pyw7ib" USING btree ("package", "end", "owner", "path");

CREATE INDEX "__canonical_2_b_1_d_00_bd_03_a_4_b_8_c_1_ix_package_5kjwa7a7rb" ON "qti"."__stored_r2xx63k7rp" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_3_d_15_f_32_a_7_a_0_c_47_a_0_ix_anchor_2bpfqujjh2" ON "qti"."__stored_shgqcgdh3q" USING btree ("anchor", "assembly", "instance", "package", "id_digest", "owner");

CREATE INDEX "__canonical_3_d_15_f_32_a_7_a_0_c_47_a_0_ix_assembly_2kpcytozpb" ON "qti"."__stored_shgqcgdh3q" USING btree ("assembly", "package", "anchor_document", "id_digest");

CREATE INDEX "__canonical_3_e_9_fbe_96_eacfbd_57_ix_package_mmz27chdp6" ON "qti"."__stored_j7jcnwy6ni" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_3_e_9_fbe_96_eacfbd_57_ix_package_path_se6cs5xl4p" ON "qti"."__stored_j7jcnwy6ni" USING btree ("package", "path", "assembly");

CREATE INDEX "__canonical_3_e_9_fbe_96_eacfbd_57_ix_package_site_yjdws2436j" ON "qti"."__stored_j7jcnwy6ni" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_41_fd_7785_ec_9_eaad_8_ix_assembly_zcie33lesv" ON "qti"."__stored_gkyz3bm7ch" USING btree ("assembly", "package", "attribute", "kind", "path", "start");

CREATE INDEX "__canonical_43973_a_0_a_8_cce_4_bee_ix_package_path_hoog2zyeyc" ON "qti"."__stored_sbf6tuegvc" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_4506_b_8_e_9_c_64_ea_4_c_1_ix_package_y66a7gaii7" ON "qti"."__stored_hj4wvzs565" USING btree ("package", "path", "token_digest");

CREATE INDEX "__canonical_5743930_cdf_5180_c_9_ix_package_value_rmybij7qok" ON "qti"."__stored_tvkhyyvgaj" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_5_dc_9_dc_040236431_f_ix_assembly_pyvuv2iptm" ON "qti"."__stored_tv6x3jr4ew" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_6_b_70_a_001097_cc_909_ix_package_path_ivj4siycjv" ON "qti"."__stored_7krgtq63j6" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_6_c_66061_fee_1_e_7_bc_0_ix_package_path_w5rwfnhf2e" ON "qti"."__stored_7pmpyj2vo5" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_70_cfdcaad_3072988_ix_package_assembly_n2mzbqbvxb" ON "qti"."__stored_3hv2n2o6xv" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__canonical_82_acc_4_a_4_b_1_e_69205_ix_assembly_2ybk3xai5r" ON "qti"."__stored_hxw5tb2ssc" USING btree ("assembly", "instance", "package", "start");

CREATE INDEX "__canonical_83919_dfd_5_daaf_925_ix_assembly_package_mckk55ljht" ON "qti"."__stored_kbcpjb6ffv" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_948062_b_0814_e_796_f_ix_package_path_jjiwgpyb6x" ON "qti"."__stored_zfedrrht2k" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_a_213_c_1_ead_5_e_5_a_3_c_2_ix_package_kr65gcnv7m" ON "qti"."__stored_qoeu7pmo44" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_b_326_de_92_f_1153_c_52_ix_assembly_eewhhpswzb" ON "qti"."__stored_gjhd55ro3o" USING btree ("assembly", "package", "identifier");

CREATE INDEX "__canonical_b_326_de_92_f_1153_c_52_ix_package_fpzscpkitc" ON "qti"."__stored_gjhd55ro3o" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_d_65_ad_2_a_159_d_4_f_8_fb_ix_package_55tqevjfui" ON "qti"."__stored_3kcdz2xmcv" USING btree ("package", "path", "owner");

CREATE INDEX "__canonical_d_746_beb_103627_c_4_b_ix_assembly_e2unfulbxb" ON "qti"."__stored_sklsikbnsj" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_dfea_54_c_7_ef_05_f_095_ix_package_suj2xsuist" ON "qti"."__stored_kqzx5m2ty4" USING btree ("package", "assembly", "instance", "start", "target_path");

CREATE INDEX "__canonical_dfea_54_c_7_ef_05_f_095_ix_package_named_5chuzodtqg" ON "qti"."__stored_kqzx5m2ty4" USING btree ("package", "named", "target_path", "assembly", "instance", "start");

CREATE INDEX "__canonical_eaa_88065_dad_13_c_72_ix_assembly_xqsspllf76" ON "qti"."__stored_q2ojuaec2l" USING btree ("assembly", "package", "kind");

CREATE INDEX "__canonical_eaa_88065_dad_13_c_72_ix_package_kind_b7csmqpvlf" ON "qti"."__stored_q2ojuaec2l" USING btree ("package", "kind");

CREATE INDEX "__canonical_fa_25484_d_1_f_25_a_902_ix_package_path_zrv6i7rchv" ON "qti"."__stored_2s43n6fbqg" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_fc_1494_e_0740_ddd_8_c_ix_package_path_sk43jkcpbf" ON "qti"."__stored_wj2pf5epep" USING btree ("package", "path", "cn");

CREATE INDEX "__anchored_name_ix_identifier_package_anchor_5qzssniq2k" ON "qti_queries"."__stored_xzuqvk6f4e" USING btree ("identifier", "package", "anchor_document", "path", "start");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_5twlrgeawc" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_r4kesze2n3" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_4nf44zy5tt" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__assembled_replaceable_ix_assembly_package_instance_3b2kgw7fum" ON "qti_queries"."__stored_mydsbhvcso" USING btree ("assembly", "package", "instance", "start");

CREATE INDEX "__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" ON "qti_queries"."__stored_7nxzrytptl" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_ddjx6kkfbs" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_hcemdtzx6n" ON "qti_queries"."__stored_ddjx6kkfbs" USING btree ("package", "assembly", "instance", "target");

CREATE INDEX "__expression_node_ix_package_path_parent_kind_46zxe65nql" ON "qti_queries"."__stored_pgtucho2cp" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_vpxcfjdqtk" ON "qti_queries"."__stored_q6yyvd3q4z" USING btree ("package", "path", "operator", "rank", "operator_kind");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_q6yyvd3q4z" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_bhcdlywbo2" ON "qti_queries"."__stored_wme2f32kef" USING btree ("assembly", "package", "kind", "resolution", "instance", "path", "start");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_bhu2wiyn2x" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_urtv5ryqk4" USING btree ("package", "path", "start", "type");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_ajaded2gin" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_vej3smjksb" ON "qti_queries"."__stored_3vfsmce7cm" USING btree ("assembly", "instance", "package", "path", "operator", "base_type", "operator_kind", "operator_base");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_mde4vreq6p" ON "qti_queries"."__stored_3vfsmce7cm" USING btree ("assembly", "instance", "package", "path", "operator", "operator_kind", "cardinality", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_3vfsmce7cm" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_zwwxafwoph" ON "qti_queries"."__stored_3vfsmce7cm" USING btree ("assembly", "instance", "package", "path", "operator_kind", "base_type", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_3vfsmce7cm" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_yhjk3cqcef" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_mfctxomwic" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_mfctxomwic" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_d5klkm5hsc" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__processing_node_ix_package_path_parent_kind_qznkyjr7k2" ON "qti_queries"."__stored_sicfvr4dg2" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__scope_node_ix_package_path_element_children_u2pzcvuazt" ON "qti_queries"."__stored_5ebo5qcfxd" USING btree ("package", "path", "element_children");

CREATE INDEX "__scope_node_ix_package_path_parent_kind_eelmnex2sn" ON "qti_queries"."__stored_5ebo5qcfxd" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_2vinrtqrku" USING btree ("package", "path", "select");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_h3zaqg4fs6" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_h3zaqg4fs6" USING btree ("package", "path", "kind");

CREATE INDEX "__test_identifier_ix_package_path_kind_rxgp4jokxr" ON "qti_queries"."__stored_vvfodcoequ" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_cef6cn4iik" USING btree ("package", "path", "start");

CREATE INDEX "__test_root_ix_package_path_test_ixbn6yzxpn" ON "qti_queries"."__stored_uvsp4zbca5" USING btree ("package", "path", "test");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_n52dcinrep" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_dkh3pha5f4" USING btree ("package", "target");

CREATE INDEX "__variable_mapping_ix_package_path_ref_target_fzalvdtinu" ON "qti_queries"."__stored_gggibm2d45" USING btree ("package", "path", "ref", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_ohgwxbvhd6" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_declaration_kind_q6btljrtv7" ON "qti_views"."__stored_fqr5gpx2cy" USING btree ("package", "declaration_kind", "cardinality");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_k2tk35sdyj" ON "qti_views"."__stored_fqr5gpx2cy" USING btree ("package", "path", "declaration_kind", "cardinality");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_misfx3mhf4" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_id_digest_owner_f2kjatj62b" ON "qti_views"."__stored_misfx3mhf4" USING btree ("package", "path", "admitted", "id_digest", "owner");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_abilu2pvmd" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_kind_haysnk5iiz" ON "qti_views"."__stored_abilu2pvmd" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_rlnweaqxaz" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_y7pkepwoag" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_ghs7zjcxnh" ON "qti_views"."__stored_2sn2bfuabq" USING btree ("package", "path", "identifier", "base_type");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_hyrqk6dhlu" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_1_eac_9_b_85_c_11050_fb_ix_package_jj55pqzjk4" ON "qti_views"."__stored_f7fhrh35h6" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_1_eac_9_b_85_c_11050_fb_ix_package_path_kjlbxqjzo7" ON "qti_views"."__stored_f7fhrh35h6" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_4732_b_6_cf_2_c_9_cb_866_ix_package_gcesscqbfv" ON "qti_views"."__stored_twygd45sps" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_4732_b_6_cf_2_c_9_cb_866_ix_package_6gjix2wgio" ON "qti_views"."__stored_twygd45sps" USING btree ("package", "attribute", "path", "scope", "scope_path", "start", "variable");

CREATE INDEX "__canonical_776_c_17_ff_1184_fb_5_d_ix_package_path_4h64o67b2w" ON "qti_views"."__stored_ftbt2hs75x" USING btree ("package", "path", "record");

CREATE INDEX "__canonical_c_3_bb_3_c_368_fefcb_2_b_ix_assembly_mf32qlluu2" ON "qti_views"."__stored_fl6knd7xfk" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_c_9_eb_2188_c_8_b_7116_e_ix_assembly_qknsqrjwgf" ON "qti_views"."__stored_fhcneoigcr" USING btree ("assembly", "package", "declaration_kind");

CREATE INDEX "__canonical_c_9_eb_2188_c_8_b_7116_e_ix_assembly_7ph3wc3uhj" ON "qti_views"."__stored_fhcneoigcr" USING btree ("assembly", "package", "instance", "start", "variable");

CREATE INDEX "__canonical_d_42_d_132_c_0374_d_820_ix_package_xk7fl35dvn" ON "qti_views"."__stored_hdbtc242ub" USING btree ("package", "assembly", "attribute", "base_type", "cardinality", "instance", "path", "start", "variable");

CREATE INDEX "__canonical_d_42_d_132_c_0374_d_820_ix_package_tdhkyssxio" ON "qti_views"."__stored_hdbtc242ub" USING btree ("package", "variable");

CREATE INDEX "__canonical_fb_6_f_2_baff_5_cb_4323_ix_package_2orsvorfur" ON "qti_views"."__stored_phabviypfi" USING btree ("package", "document");
