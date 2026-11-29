CREATE INDEX "__attribute_ix_name_path_start_package_a_4_p_2_u_7_hk4lma32u7" ON "qti"."attribute" USING btree ("name", "path", "start", "__package_a4p2u7pv6l");

CREATE INDEX "__bound_variable_ix_adaptive_package_path_vykdhcnses" ON "qti"."bound_variable" USING btree ("adaptive", "package", "path");

CREATE INDEX "__bound_variable_ix_package_attribute_a7jairb7iq" ON "qti"."bound_variable" USING btree ("package", "attribute");

CREATE INDEX "__bound_variable_ix_path_start_package_pyofn_3_cand_ggzllvtzhh" ON "qti"."bound_variable" USING btree ("path", "start", "__package_pyofn3cand");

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

CREATE INDEX "__node_ix_package_path_end_kind_gynsawk5kk" ON "qti"."node" USING btree ("package", "path", "end", "kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_kind_ujqd6tsti2" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements", "kind");

CREATE INDEX "__numbered_reading_ix_assembly_package_variable_nxalzy4p47" ON "qti"."numbered_reading" USING btree ("assembly", "package", "variable");

CREATE INDEX "__placed_binding_ix_adaptive_assembly_package_7gm4mjnnud" ON "qti"."placed_binding" USING btree ("adaptive", "assembly", "package");

CREATE INDEX "__placed_binding_ix_package_attribute_identifier_j5spedbipc" ON "qti"."placed_binding" USING btree ("package", "attribute", "identifier", "path", "start");

CREATE INDEX "__placed_binding_ix_path_start_package_pyofn_3_cand_2mhddflj74" ON "qti"."placed_binding" USING btree ("path", "start", "__package_pyofn3cand");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

CREATE INDEX "__placed_expression_ix_package_path_start_5zxaoolb7y" ON "qti"."placed_expression" USING btree ("package", "path", "start");

CREATE INDEX "__placed_hottext_ix_identifier_package_path_start_6mrbhc7y7h" ON "qti"."placed_hottext" USING btree ("identifier", "package", "path", "start");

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

CREATE INDEX "__canonical_01560_aee_3_c_51_d_93_a_ix_package_path_5td4czuoui" ON "qti"."__stored_cemt6mhzpu" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_2649242073_e_74_ec_5_ix_assembly_package_vvhbqz3k6n" ON "qti"."__stored_rdnj6bs7ik" USING btree ("assembly", "package", "identifier");

CREATE INDEX "__canonical_2649242073_e_74_ec_5_ix_package_ysv33e4y6a" ON "qti"."__stored_rdnj6bs7ik" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_2895_acf_5_f_2_b_2741_c_ix_package_end_m73aiv3n7g" ON "qti"."__stored_s74itr7cm6" USING btree ("package", "end", "owner", "path");

CREATE INDEX "__canonical_2_d_75_c_66_fef_65_edd_2_ix_package_path_7nc3y3disw" ON "qti"."__stored_dlbcclrixl" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_462_e_90344_d_7_dda_53_ix_package_value_y4rbnit6lr" ON "qti"."__stored_3f6wwkks5z" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_50_bd_7852_a_1_a_1_a_432_ix_package_zdhbhxo2bm" ON "qti"."__stored_ezfrcec6mq" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_50_bd_7852_a_1_a_1_a_432_ix_package_path_hy7h4ymza4" ON "qti"."__stored_ezfrcec6mq" USING btree ("package", "path");

CREATE INDEX "__canonical_50_bd_7852_a_1_a_1_a_432_ix_package_site_bqedqgwgez" ON "qti"."__stored_ezfrcec6mq" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_60_aa_79814_f_1_df_1_b_6_ix_package_path_3gmwxpailu" ON "qti"."__stored_mg3fb3tvoa" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_63_ef_54267_f_36_b_0_a_8_ix_package_path_dl7iyyidsu" ON "qti"."__stored_7dtmj75ogo" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_7_d_6_d_32_ee_348240_f_5_ix_package_path_izds2ggrcq" ON "qti"."__stored_sex4zwmlen" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_88_ae_743498_bc_981_b_ix_package_nyypamklf6" ON "qti"."__stored_ccs5izvgh6" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__canonical_a_28_f_9_ca_82_e_44_bdd_9_ix_package_gs46f7vxyo" ON "qti"."__stored_g3guoa5zio" USING btree ("package", "named", "target_path");

CREATE INDEX "__canonical_aeaa_62348_a_0_b_88_b_7_ix_package_path_qeggijmyzx" ON "qti"."__stored_52vryisd27" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_b_6_aac_89_d_257_f_3753_ix_package_path_76g7tmsjx2" ON "qti"."__stored_f5s6useuth" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_c_44350_d_0694_e_4_bab_ix_assembly_s5neb2nljk" ON "qti"."__stored_ptfl3eus7g" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_cf_2_a_7_f_64330_e_0_b_86_ix_package_gyrmgougnn" ON "qti"."__stored_5wenh2oc5i" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_df_6_f_9_bfd_5_ce_5_bc_8_a_ix_assembly_3lisotfngj" ON "qti"."__stored_xeprqkzvem" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_e_77945_f_858_ca_38_d_2_ix_assembly_vqabwysomf" ON "qti"."__stored_hiv3fmlmxl" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_f_82437_b_942_af_053_e_ix_assembly_jcdn44rdxy" ON "qti"."__stored_hkrmfy536v" USING btree ("assembly", "package", "kind");

CREATE INDEX "__canonical_f_82437_b_942_af_053_e_ix_package_kind_or67ruhsuj" ON "qti"."__stored_hkrmfy536v" USING btree ("package", "kind");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_qjyjtj5cp6" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_zvqzzs6zhd" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_jcdpp3tkuy" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__assembled_replaceable_ix_assembly_package_instance_3b2kgw7fum" ON "qti_queries"."__stored_fdbimvuorp" USING btree ("assembly", "package", "instance", "start");

CREATE INDEX "__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" ON "qti_queries"."__stored_gtmlnn5n7u" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_tawirfp7pb" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_hcemdtzx6n" ON "qti_queries"."__stored_tawirfp7pb" USING btree ("package", "assembly", "instance", "target");

CREATE INDEX "__expression_node_ix_package_path_parent_kind_46zxe65nql" ON "qti_queries"."__stored_y6sc57ycu5" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_2vpmiaww7c" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_2vpmiaww7c" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_vcspi3csyj" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_tipo27j5ux" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_6s4yclhcp5" USING btree ("package", "path", "start", "type");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_sll73n44sw" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_hfstjnrrae" ON "qti_queries"."__stored_yce5w4kvoe" USING btree ("assembly", "instance", "package", "path", "operator", "base_type");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_yce5w4kvoe" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_zwwxafwoph" ON "qti_queries"."__stored_yce5w4kvoe" USING btree ("assembly", "instance", "package", "path", "operator_kind", "base_type", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_yce5w4kvoe" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_huulbqfdcw" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_dlqhngeydb" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_dlqhngeydb" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_7wkxtv6s5f" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__processing_node_ix_package_path_parent_kind_qznkyjr7k2" ON "qti_queries"."__stored_azr5mzbs2y" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__scope_node_ix_package_path_element_children_u2pzcvuazt" ON "qti_queries"."__stored_bdn2mectaa" USING btree ("package", "path", "element_children");

CREATE INDEX "__scope_node_ix_package_path_parent_kind_eelmnex2sn" ON "qti_queries"."__stored_bdn2mectaa" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_srnw47ga7b" USING btree ("package", "path", "select");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_axmcyduewq" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_axmcyduewq" USING btree ("package", "path", "kind");

CREATE INDEX "__test_identifier_ix_package_path_kind_rxgp4jokxr" ON "qti_queries"."__stored_tz5ygjldq6" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_lbvjlkoqld" USING btree ("package", "path", "start");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_i5nxnfqjmj" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_lbzhyjc3jn" USING btree ("package", "target");

CREATE INDEX "__variable_mapping_ix_package_path_ref_target_fzalvdtinu" ON "qti_queries"."__stored_jzosir4myn" USING btree ("package", "path", "ref", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_c5jvpofwhp" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_declaration_kind_q6btljrtv7" ON "qti_views"."__stored_6al5w57bt5" USING btree ("package", "declaration_kind", "cardinality");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_k2tk35sdyj" ON "qti_views"."__stored_6al5w57bt5" USING btree ("package", "path", "declaration_kind", "cardinality");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_i2uguqezob" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_i2uguqezob" USING btree ("package", "path", "admitted");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_ignfrymk2f" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_kind_haysnk5iiz" ON "qti_views"."__stored_ignfrymk2f" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_7gkg5q27xi" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__record_node_ix_package_path_kind_parent_kind_xa6y7mea4g" ON "qti_views"."__stored_7gkg5q27xi" USING btree ("package", "path", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_d5ndzjopr3" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_u7wg7q3rmb" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_3nkztxhe46" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_2175_f_8105_fd_77_e_70_ix_package_dcwueucc4u" ON "qti_views"."__stored_my4clsf4we" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_2175_f_8105_fd_77_e_70_ix_package_path_f62zzoh5io" ON "qti_views"."__stored_my4clsf4we" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_53_b_85_a_8_d_8_dc_99_a_49_ix_package_osst3a4ubk" ON "qti_views"."__stored_2ni3xmgxku" USING btree ("package", "document");

CREATE INDEX "__canonical_58341_ee_3_d_65_b_11_e_7_ix_package_okm5q3zd6a" ON "qti_views"."__stored_xjuim26psb" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_58341_ee_3_d_65_b_11_e_7_ix_package_6xdl4kst52" ON "qti_views"."__stored_xjuim26psb" USING btree ("package", "attribute");

CREATE INDEX "__canonical_d_67_d_736_d_0_f_84_cf_69_ix_assembly_iswmwcltye" ON "qti_views"."__stored_4c7reur4nx" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_d_9_e_88_ff_6_ac_12_d_34_a_ix_package_xwbgj7rrlm" ON "qti_views"."__stored_jrqzh2z24l" USING btree ("package", "variable");

CREATE INDEX "__canonical_dceae_4_d_16_d_5_eb_71_b_ix_assembly_nm3czpxyw7" ON "qti_views"."__stored_er5wgomlc3" USING btree ("assembly", "package", "instance", "start", "variable");
