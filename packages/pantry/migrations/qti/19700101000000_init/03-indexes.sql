CREATE INDEX "__attribute_ix_kind_lexical_name_l32gwgvwqa" ON "qti"."attribute" USING btree ("kind", "lexical", "name");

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

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_kpjfzf4ll4" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "value", "__package_23kaj6k72g");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_u7hlup364x" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "value", "__package_mh3ihjeic4");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_2rgmzlzhgd" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "value", "__package_u66bjij63r");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_root_kind_hss4rxbdqj" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "root_kind", "start", "value", "__package_vavgyyjccm");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_zbuvxm3cv2" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "value", "__package_em5smlkv7y");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_vkltwyan5k" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "value", "__package_ml42oesjn5");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_imlfrollvl" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "value", "__package_ph3lmj2a3i");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_cb5jnjbca4" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "value", "__package_sl6clonewv");

CREATE INDEX "__interaction_attribute_ix_name_path_start_value_owdrfl3thi" ON "qti"."interaction_attribute" USING btree ("name", "path", "start", "value", "__package_py2hqgnzbf");

CREATE INDEX "__interaction_attribute_ix_name_path_start_value_tcty7i4w4b" ON "qti"."interaction_attribute" USING btree ("name", "path", "start", "value", "__package_u7v2jd53lp");

CREATE INDEX "__interaction_attribute_ix_package_path_name_xj5j2vuejh" ON "qti"."interaction_attribute" USING btree ("package", "path", "name");

CREATE INDEX "__interaction_attribute_ix_package_path_root_kind_tqpqhhqjmc" ON "qti"."interaction_attribute" USING btree ("package", "path", "root_kind");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti"."label_use" USING btree ("package", "path", "root_kind");

CREATE INDEX "__node_ix_kind_start_ozjbbzs6nh" ON "qti"."node" USING btree ("kind", "start");

CREATE INDEX "__node_ix_package_kind_element_children_parent_kind_4sdvqk7tjq" ON "qti"."node" USING btree ("package", "kind", "element_children", "parent_kind");

CREATE INDEX "__node_ix_package_path_end_kind_gynsawk5kk" ON "qti"."node" USING btree ("package", "path", "end", "kind");

CREATE INDEX "__node_ix_package_path_parent_at_3js7ucei5d" ON "qti"."node" USING btree ("package", "path", "parent", "at");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_kind_c2szrcyesl" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements", "kind", "parent");

CREATE INDEX "__placed_binding_ix_adaptive_assembly_package_7gm4mjnnud" ON "qti"."placed_binding" USING btree ("adaptive", "assembly", "package");

CREATE INDEX "__placed_binding_ix_package_attribute_identifier_j5spedbipc" ON "qti"."placed_binding" USING btree ("package", "attribute", "identifier", "path", "start");

CREATE INDEX "__placed_binding_ix_path_start_package_pyofn_3_cand_2mhddflj74" ON "qti"."placed_binding" USING btree ("path", "start", "__package_pyofn3cand");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

CREATE INDEX "__placed_expression_ix_package_assembly_base_type_thpinqczwh" ON "qti"."placed_expression" USING btree ("package", "assembly", "base_type", "cardinality", "instance", "path");

CREATE INDEX "__placed_expression_ix_package_path_start_5zxaoolb7y" ON "qti"."placed_expression" USING btree ("package", "path", "start");

CREATE INDEX "__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" ON "qti"."placed_hottext" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_id_ix_package_assembly_instance_id_digest_uxxhl63ayo" ON "qti"."placed_id" USING btree ("package", "assembly", "instance", "id_digest", "owner", "path");

CREATE INDEX "__placed_idref_ix_assembly_package_id_digest_zwaoteppxo" ON "qti"."placed_idref" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__placed_idref_ix_id_digest_package_path_ru3szdlp65" ON "qti"."placed_idref" USING btree ("id_digest", "package", "path");

CREATE INDEX "__placed_math_rank_ix_assembly_instance_package_path_sbwh2q74x2" ON "qti"."placed_math_rank" USING btree ("assembly", "instance", "package", "path");

CREATE INDEX "__placed_math_rank_ix_package_path_start_v42fxoxi7w" ON "qti"."placed_math_rank" USING btree ("package", "path", "start");

CREATE INDEX "__placed_share_target_ix_assembly_assembly_kind_aq6uuxrfxp" ON "qti"."placed_share_target" USING btree ("assembly", "assembly_kind", "instance", "package", "path");

CREATE INDEX "__placed_share_target_ix_assembly_package_target_l6gfxbsrsm" ON "qti"."placed_share_target" USING btree ("assembly", "package", "target", "target_instance");

CREATE INDEX "__placed_share_target_ix_assembly_package_target_2xc2tepmfu" ON "qti"."placed_share_target" USING btree ("assembly", "package", "target_instance", "target_start");

CREATE INDEX "__placed_variable_ref_ix_assembly_package_root_kind_56g44g5h5b" ON "qti"."placed_variable_ref" USING btree ("assembly", "package", "root_kind");

CREATE INDEX "__placed_variable_ref_ix_package_assembly_resolution_ftelzmq36e" ON "qti"."placed_variable_ref" USING btree ("package", "assembly", "resolution", "attribute", "path", "start");

CREATE INDEX "__reference_path_ix_package_target_yoy7ou3ghw" ON "qti"."reference_path" USING btree ("package", "target");

CREATE INDEX "__share_fragment_ix_assembled_package_path_ctg2qnh64x" ON "qti"."share_fragment" USING btree ("assembled", "package", "path");

CREATE INDEX "__share_fragment_ix_id_digest_package_path_jpajpi2hz2" ON "qti"."share_fragment" USING btree ("id_digest", "package", "path");

CREATE INDEX "__share_target_ix_package_path_target_start_vj2n53ubgi" ON "qti"."share_target" USING btree ("package", "path", "target_start");

CREATE INDEX "__text_idref_ix_package_path_token_digest_6rnu6d6nqb" ON "qti"."text_idref" USING btree ("package", "path", "token_digest");

CREATE INDEX "__text_reference_path_ix_package_target_zlcnodi5ns" ON "qti"."text_reference_path" USING btree ("package", "target");

CREATE INDEX "__variable_ref_ix_package_path_root_kind_merm4oeh73" ON "qti"."variable_ref" USING btree ("package", "path", "root_kind");

CREATE INDEX "__canonical_02177596_faa_8_aa_5_e_ix_package_path_uy6zkfpoco" ON "qti"."__stored_kxcds3q7ih" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_121_a_510_eaad_24_d_01_ix_package_value_i5xgzlkfno" ON "qti"."__stored_dyjq5usxij" USING btree ("package", "value");

CREATE INDEX "__canonical_140_e_768_cd_651_dc_27_ix_package_path_hhdgu2an4b" ON "qti"."__stored_kra3qlv5u3" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_2715143_db_3_a_93786_ix_assembly_5rjcvmxjdw" ON "qti"."__stored_csodt42z7f" USING btree ("assembly", "instance", "package", "start");

CREATE INDEX "__canonical_3117739_c_4_a_9_c_75_c_8_ix_package_path_mnru52xqom" ON "qti"."__stored_wecbpy3jdg" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_3_b_740_b_8795_fd_2_c_63_ix_package_gja4wcnhl3" ON "qti"."__stored_wsbzevazff" USING btree ("package", "identifier");

CREATE INDEX "__canonical_3_e_9_fbe_96_eacfbd_57_ix_package_mmz27chdp6" ON "qti"."__stored_j7jcnwy6ni" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_3_e_9_fbe_96_eacfbd_57_ix_package_path_se6cs5xl4p" ON "qti"."__stored_j7jcnwy6ni" USING btree ("package", "path", "assembly");

CREATE INDEX "__canonical_3_e_9_fbe_96_eacfbd_57_ix_package_site_yjdws2436j" ON "qti"."__stored_j7jcnwy6ni" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_42420_fc_25_c_156_c_6_b_ix_package_path_psnojtlpdr" ON "qti"."__stored_zyvj4yokby" USING btree ("package", "path", "token_digest");

CREATE INDEX "__canonical_44_d_385_b_3269529_de_ix_package_path_uaws4ttnis" ON "qti"."__stored_d6dbx6svby" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_4758988_def_08_c_1_f_5_ix_package_path_o72vy7itr7" ON "qti"."__stored_sfhf6pijcc" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_4_b_60958430_f_909_e_0_ix_package_ls4ypodh3t" ON "qti"."__stored_xcl2fzk425" USING btree ("package", "assembly", "identifier", "attribute");

CREATE INDEX "__canonical_4_b_75_b_2_c_32_b_438_ab_9_ix_package_cx25yyco2w" ON "qti"."__stored_qn7ccsgjgm" USING btree ("package", "anchor", "assembly", "instance");

CREATE INDEX "__canonical_4_b_75_b_2_c_32_b_438_ab_9_ix_package_ubmul75yzn" ON "qti"."__stored_qn7ccsgjgm" USING btree ("package", "anchor_document", "assembly");

CREATE INDEX "__canonical_59_b_12_e_5_a_05189945_ix_package_wkgd6iflfj" ON "qti"."__stored_weghmt3nmk" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__canonical_8_e_554_a_3346546_ab_1_ix_package_end_7t3pgsiuaj" ON "qti"."__stored_yplytifeo2" USING btree ("package", "end", "owner", "path");

CREATE INDEX "__canonical_a_65_d_94_d_11_a_572650_ix_package_path_7zhs44uizq" ON "qti"."__stored_cb5bslyo67" USING btree ("package", "path", "value", "value_digest");

CREATE INDEX "__canonical_c_67250_f_16764_e_48_f_ix_package_path_p2gh4ufilu" ON "qti"."__stored_be2xjb7esi" USING btree ("package", "path", "value", "value_digest");

CREATE INDEX "__canonical_d_52_e_4_cacc_0_ef_38_a_9_ix_package_c2li3rocud" ON "qti"."__stored_vt3w4bsuko" USING btree ("package", "path", "owner");

CREATE INDEX "__canonical_dfb_73_dbb_42_ea_0_a_3_e_ix_package_path_qrgpuba3bv" ON "qti"."__stored_evvgqgdx7i" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_f_185_f_136_ea_94_c_6_f_2_ix_package_ng2sisemdu" ON "qti"."__stored_gcii24ypk5" USING btree ("package", "kind", "assembly");

CREATE INDEX "__anchored_name_ix_identifier_package_anchor_5qzssniq2k" ON "qti_queries"."__stored_ggpbv2hqyw" USING btree ("identifier", "package", "anchor_document", "path", "start");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_t64mbwllwd" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_4nhmsj7xxq" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_ef2ahu6zci" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" ON "qti_queries"."__stored_nr3vb7dcty" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_r2icuiq7ar" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_hcemdtzx6n" ON "qti_queries"."__stored_r2icuiq7ar" USING btree ("package", "assembly", "instance", "target");

CREATE INDEX "__expression_node_ix_package_path_parent_kind_46zxe65nql" ON "qti_queries"."__stored_xtxeimgusz" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_vpxcfjdqtk" ON "qti_queries"."__stored_sqwbhl45yd" USING btree ("package", "path", "operator", "rank", "operator_kind");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_sqwbhl45yd" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__forward_branch_rule_ix_assembly_instance_package_uxu62dauhe" ON "qti_queries"."__stored_is4ltrkdf2" USING btree ("assembly", "instance", "package", "start");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_bhcdlywbo2" ON "qti_queries"."__stored_e4lzcgtdz3" USING btree ("assembly", "package", "kind", "resolution", "instance", "path", "start");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_zsfexb3luy" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_4xywbmp4p3" USING btree ("package", "path", "start", "type");

CREATE INDEX "__object_identifier_ix_package_path_value_pt2rsxfgph" ON "qti_queries"."__stored_46lwntpcyf" USING btree ("package", "path", "value");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_vej3smjksb" ON "qti_queries"."__stored_np6qx3go4v" USING btree ("assembly", "instance", "package", "path", "operator", "base_type", "operator_kind", "operator_base");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_mde4vreq6p" ON "qti_queries"."__stored_np6qx3go4v" USING btree ("assembly", "instance", "package", "path", "operator", "operator_kind", "cardinality", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_np6qx3go4v" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_zwwxafwoph" ON "qti_queries"."__stored_np6qx3go4v" USING btree ("assembly", "instance", "package", "path", "operator_kind", "base_type", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_np6qx3go4v" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_xscjkenut3" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_xvorjl5vy6" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_xvorjl5vy6" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_d5klkm5hsc" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__processing_node_ix_package_path_parent_kind_qznkyjr7k2" ON "qti_queries"."__stored_qk3uw6xh23" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__scope_node_ix_element_children_i7d6azfd23" ON "qti_queries"."__stored_eujazmg7ma" USING btree ("element_children");

CREATE INDEX "__scope_node_ix_package_path_element_children_u2pzcvuazt" ON "qti_queries"."__stored_eujazmg7ma" USING btree ("package", "path", "element_children");

CREATE INDEX "__scope_node_ix_package_path_parent_kind_eelmnex2sn" ON "qti_queries"."__stored_eujazmg7ma" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_ylfcsdfbyx" USING btree ("package", "path", "select");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_x4duu3epfs" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_x4duu3epfs" USING btree ("package", "path", "kind");

CREATE INDEX "__test_identifier_ix_package_path_kind_rxgp4jokxr" ON "qti_queries"."__stored_t6ss4lf67x" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_y5rqz3jwhm" USING btree ("package", "path", "start");

CREATE INDEX "__test_root_ix_package_path_test_ixbn6yzxpn" ON "qti_queries"."__stored_5hcpruyxag" USING btree ("package", "path", "test");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_my2a43f7wd" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_ommiq3l5iq" USING btree ("package", "target");

CREATE INDEX "__variable_mapping_ix_package_path_ref_target_fzalvdtinu" ON "qti_queries"."__stored_gfn3fzn3qk" USING btree ("package", "path", "ref", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_dlfs3hmfte" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_declaration_kind_q6btljrtv7" ON "qti_views"."__stored_dezkwkut2h" USING btree ("package", "declaration_kind", "cardinality");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_k2tk35sdyj" ON "qti_views"."__stored_dezkwkut2h" USING btree ("package", "path", "declaration_kind", "cardinality");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_yhcvoqgzd5" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_id_digest_owner_f2kjatj62b" ON "qti_views"."__stored_yhcvoqgzd5" USING btree ("package", "path", "admitted", "id_digest", "owner");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_kind_haysnk5iiz" ON "qti_views"."__stored_xkbafb2eat" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_aqhrzi7znf" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_3ulkrnwou4" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_ghs7zjcxnh" ON "qti_views"."__stored_zc4t6vljvz" USING btree ("package", "path", "identifier", "base_type");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_ipwodjx2mc" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_1_f_32_a_7_b_41_c_44_f_602_ix_package_5vgjtgfnbh" ON "qti_views"."__stored_2tokg42bzz" USING btree ("package", "document");

CREATE INDEX "__canonical_6613_d_3_c_822_d_6_c_4_b_8_ix_package_fp2dz5kwnp" ON "qti_views"."__stored_gxo66kfn2j" USING btree ("package", "path", "record");

CREATE INDEX "__canonical_b_4_d_01_a_079_e_531736_ix_package_oyi2ckcuyq" ON "qti_views"."__stored_xmkiugmbpm" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_b_4_d_01_a_079_e_531736_ix_package_path_tprcjty3je" ON "qti_views"."__stored_xmkiugmbpm" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_f_5_bce_1_ec_1971573_c_ix_assembly_rzmbkjf2vy" ON "qti_views"."__stored_nxb25l5wqq" USING btree ("assembly", "package", "path");
