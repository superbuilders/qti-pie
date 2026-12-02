CREATE INDEX "__bound_variable_ix_adaptive_package_path_vykdhcnses" ON "qti"."bound_variable" USING btree ("adaptive", "package", "path");

CREATE INDEX "__bound_variable_ix_package_attribute_a7jairb7iq" ON "qti"."bound_variable" USING btree ("package", "attribute");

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

CREATE INDEX "__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" ON "qti"."node" USING btree ("package", "kind", "element_children", "parent_kind");

CREATE INDEX "__node_ix_package_path_elements_kind_tzzarhy7wa" ON "qti"."node" USING btree ("package", "path", "elements", "kind");

CREATE INDEX "__node_ix_package_path_nearest_kind_we2626dvsv" ON "qti"."node" USING btree ("package", "path", "nearest_kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_kind_ujqd6tsti2" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements", "kind");

CREATE INDEX "__placed_binding_ix_adaptive_assembly_package_7gm4mjnnud" ON "qti"."placed_binding" USING btree ("adaptive", "assembly", "package");

CREATE INDEX "__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" ON "qti"."placed_binding" USING btree ("package", "adaptive", "attribute");

CREATE INDEX "__placed_binding_ix_package_attribute_identifier_j5spedbipc" ON "qti"."placed_binding" USING btree ("package", "attribute", "identifier", "path", "start");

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

CREATE INDEX "__canonical_0075_a_85_e_0_c_216_c_8_a_ix_package_z7esbodp5o" ON "qti"."__stored_nstjbrjmeq" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_11_ff_42_f_3227979_f_3_ix_package_tkkzfrcncy" ON "qti"."__stored_frfpuishfa" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.QTI_CONTEXT'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_11_ff_42_f_3227979_f_3_ix_package_tilwhvl36v" ON "qti"."__stored_frfpuishfa" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.completionStatus'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_11_ff_42_f_3227979_f_3_ix_package_d2hictot3i" ON "qti"."__stored_frfpuishfa" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_11_ff_42_f_3227979_f_3_ix_package_5z26jalpbh" ON "qti"."__stored_frfpuishfa" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.numAttempts'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_11_ff_42_f_3227979_f_3_ix_package_nn66vd2uqw" ON "qti"."__stored_frfpuishfa" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_13_ec_8_ffc_870_a_0376_ix_package_path_u7m62esx5r" ON "qti"."__stored_se5ykwdbw2" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_1496972_fdbf_17_eda_ix_package_path_v5n775z2bn" ON "qti"."__stored_4uui43zkhs" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_1_be_93878_b_7_f_6_f_18_c_ix_assembly_5gjdgwlrjr" ON "qti"."__stored_vyekyrvf3a" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_30_ae_82_f_5_d_07713_d_2_ix_package_chmeu2i4xs" ON "qti"."__stored_r4ngmcnc3i" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_30_ae_82_f_5_d_07713_d_2_ix_package_twezawcv4d" ON "qti"."__stored_r4ngmcnc3i" USING btree ("package", "identifier");

CREATE INDEX "__canonical_37_b_27_b_61374_e_42_f_1_ix_package_path_f5de6y6q2s" ON "qti"."__stored_glkkd6v4f4" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_426957_ebe_937_a_956_ix_package_path_j73kww6f4b" ON "qti"."__stored_54cn5vw7y7" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_4_dc_17_a_03_eba_7_a_100_ix_package_path_x7mh5zldkq" ON "qti"."__stored_ehiogovrff" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_579_e_1_fa_35_c_4_d_68_de_ix_package_5covqioyjc" ON "qti"."__stored_6suw3oxr4j" USING btree ("package", "path", "seps");

CREATE INDEX "__canonical_62_d_386_bae_7_aba_6_a_2_ix_package_path_2q7xxcffsl" ON "qti"."__stored_jqktrwdqwf" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_773815_ccd_5_ac_3496_ix_package_path_cn_mkqhotlqr7" ON "qti"."__stored_rb7nfgykbp" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_7_f_65_d_9573_eef_7_be_3_ix_package_end_i24remiyzj" ON "qti"."__stored_jpyrb2qp5d" USING btree ("package", "end", "owner", "path");

CREATE INDEX "__canonical_97_c_593_eb_05887200_ix_package_path_btznm3kksx" ON "qti"."__stored_mv4b5e4tzq" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_a_4_a_87_e_61_e_2_d_63_def_ix_package_ebee2o2o6o" ON "qti"."__stored_xru2ffw7gu" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_afaafd_2988185590_ix_package_kind_prsoe6y3cv" ON "qti"."__stored_qwxabvshqv" USING btree ("package", "kind", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_b_4_cca_15_a_139_d_721_d_ix_assembly_c7jnqj5nrm" ON "qti"."__stored_gsonzbeb7j" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_b_6094_a_96_a_5_b_33_d_48_ix_package_fxb7efntku" ON "qti"."__stored_bwiyk2khml" USING btree ("package", "path", "state");

CREATE INDEX "__canonical_bc_37_ef_62_ce_8_a_1236_ix_package_path_4abiqmxgne" ON "qti"."__stored_qlpgow36qm" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_4w2kg5zgs4" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_hzwz5cgl2w" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "path");

CREATE INDEX "__canonical_bf_52_c_5_b_50_ba_7_a_66_b_ix_package_qfiz2k5gfj" ON "qti"."__stored_2m63kncnfd" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_c_4_d_57_c_0508_f_18973_ix_package_drzm6qu2s3" ON "qti"."__stored_vv4uapikg7" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__canonical_cbe_68_bc_96_f_709_a_8_b_ix_package_path_axfk5keceg" ON "qti"."__stored_nkft6vyokx" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_dc_198_df_404927084_ix_assembly_package_ygm75nzcho" ON "qti"."__stored_dleudsfpl5" USING btree ("assembly", "package", "instance", "start");

CREATE INDEX "__canonical_eba_469_d_030468_d_6_b_ix_package_value_gdwvg4ri3l" ON "qti"."__stored_3f65gddbcx" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_f_31_f_9160_d_0858780_ix_assembly_ylx4jo4izv" ON "qti"."__stored_5vzbkcy5eq" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_f_6_b_858_bda_503597_a_ix_package_named_tnyuijeyoy" ON "qti"."__stored_ktm4xfisat" USING btree ("package", "named", "target_path");

CREATE INDEX "__align_scope_ix_package_path_element_children_xg4yqn5fw3" ON "qti_queries"."__stored_g4dlymaxec" USING btree ("package", "path", "element_children");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_edjgnlpf2o" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_2cgh3b4nap" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_s3zg4bs4zy" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" ON "qti_queries"."__stored_ojetk6xqxz" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_dpc7bjrudi" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_hcemdtzx6n" ON "qti_queries"."__stored_dpc7bjrudi" USING btree ("package", "assembly", "instance", "target");

CREATE INDEX "__choice_interaction_ix_package_path_start_6s6lbj54x4" ON "qti_queries"."__stored_vkno7sugut" USING btree ("package", "path", "start");

CREATE INDEX "__expression_node_ix_package_path_parent_kind_46zxe65nql" ON "qti_queries"."__stored_zkszpeci7v" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_g4ktilw2vc" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_g4ktilw2vc" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_tw7cncxupo" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_42qfr3qrtc" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_ea7jky3opo" USING btree ("package", "path", "start", "type");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_h65uvvz4pg" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_hfstjnrrae" ON "qti_queries"."__stored_tzm4pxmvvv" USING btree ("assembly", "instance", "package", "path", "operator", "base_type");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_tzm4pxmvvv" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_zwwxafwoph" ON "qti_queries"."__stored_tzm4pxmvvv" USING btree ("assembly", "instance", "package", "path", "operator_kind", "base_type", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_tzm4pxmvvv" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_tl5d4ndvdi" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_aqa72mv2et" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_aqa72mv2et" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_u4r24otsuk" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__processing_node_ix_package_path_parent_kind_qznkyjr7k2" ON "qti_queries"."__stored_6uei3rmoor" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_bgtk6v7ew4" USING btree ("package", "path", "select");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti_queries"."__stored_d6kzugn4d2" USING btree ("package", "external", "kind");

CREATE INDEX "__site_ix_package_path_start_kind_nearest_nearest_jurlnskviu" ON "qti_queries"."__stored_d6kzugn4d2" USING btree ("package", "path", "start", "kind", "nearest", "nearest_kind", "parent_kind");

CREATE INDEX "__site_path_ix_package_path_start_kind_jvzi5gy2sk" ON "qti_queries"."__stored_pwsgyo6eqg" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__site_path_ix_package_path_start_target_7dzkwxd2iu" ON "qti_queries"."__stored_pwsgyo6eqg" USING btree ("package", "path", "start", "target");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_ztbk5yt4dj" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_ztbk5yt4dj" USING btree ("package", "path", "kind");

CREATE INDEX "__test_identifier_ix_package_path_kind_rxgp4jokxr" ON "qti_queries"."__stored_rgn2htxg5p" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_qq3pn4anrl" USING btree ("package", "path", "start");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_is7fondqoy" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_64ksuysa42" USING btree ("package", "target");

CREATE INDEX "__variable_mapping_ix_package_path_ref_target_fzalvdtinu" ON "qti_queries"."__stored_qfix2xcsyo" USING btree ("package", "path", "ref", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_6dq4cab7mm" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_declaration_kind_q6btljrtv7" ON "qti_views"."__stored_bhds6jtzju" USING btree ("package", "declaration_kind", "cardinality");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_k2tk35sdyj" ON "qti_views"."__stored_bhds6jtzju" USING btree ("package", "path", "declaration_kind", "cardinality");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_cff27hhrsn" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_cff27hhrsn" USING btree ("package", "path", "admitted");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_unrjqctfx4" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_kind_haysnk5iiz" ON "qti_views"."__stored_unrjqctfx4" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_u5riu4ffsm" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_h3p5grrdfz" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__ssml_value_ix_package_path_start_kind_dihqwydb3d" ON "qti_views"."__stored_h3p5grrdfz" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_vvonks6ur2" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_hikrneetla" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_140_ddcd_88_c_22814_a_ix_package_o22hir4pne" ON "qti_views"."__stored_clrsem7su3" USING btree ("package", "variable");

CREATE INDEX "__canonical_53743_e_8765_a_8_c_79_c_ix_package_xwrndrin4y" ON "qti_views"."__stored_ue536xlqb3" USING btree ("package", "document");

CREATE INDEX "__canonical_5_ec_37_b_318_e_784418_ix_package_2k2ziflwrp" ON "qti_views"."__stored_sb6c2tzbg3" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_5_ec_37_b_318_e_784418_ix_package_fumtfssyli" ON "qti_views"."__stored_sb6c2tzbg3" USING btree ("package", "attribute");

CREATE INDEX "__canonical_671_a_6136603_a_60_d_2_ix_assembly_l5n3tklgtd" ON "qti_views"."__stored_tqqqbtb7sx" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_bccf_100_d_8_b_19607_c_ix_package_ajytqjqauf" ON "qti_views"."__stored_jw3wvdzi5y" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"('.'::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint));

CREATE INDEX "__canonical_bccf_100_d_8_b_19607_c_ix_package_l7fxbsnyab" ON "qti_views"."__stored_jw3wvdzi5y" USING btree ("package", "assembly", "instance", "start");

CREATE INDEX "__canonical_df_9030_adcb_212_dfc_ix_package_document_pf6cgfgcec" ON "qti_views"."__stored_vzj5tbfhqe" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_df_9030_adcb_212_dfc_ix_package_path_6xkiqwtlru" ON "qti_views"."__stored_vzj5tbfhqe" USING btree ("package", "path", "string");
