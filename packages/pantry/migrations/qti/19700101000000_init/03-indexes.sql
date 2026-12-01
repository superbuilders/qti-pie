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

CREATE INDEX "__node_ix_package_path_parent_at_3js7ucei5d" ON "qti"."node" USING btree ("package", "path", "parent", "at");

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

CREATE INDEX "__canonical_0_ac_18_d_480_eafccbc_ix_package_path_fkufap2oxc" ON "qti"."__stored_5w4k52dn4p" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_24_db_554169704927_ix_package_path_value_nhmueggxkt" ON "qti"."__stored_yv2xmm4wpj" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_27_e_4444640_afa_068_ix_package_path_cn_bzxxqkcnqy" ON "qti"."__stored_khnzlyypbf" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_28_e_6_f_9_bf_1_c_419_f_0_a_ix_package_ghx3gfshmi" ON "qti"."__stored_shokin7tqq" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__canonical_356_ba_50_f_0_d_5_fa_9_a_5_ix_assembly_cjmrcefndt" ON "qti"."__stored_skrh4bwhzk" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_3_c_6320994_cff_0_fbc_ix_package_named_yr7rigmyek" ON "qti"."__stored_c7u3an7yxi" USING btree ("package", "named", "target_path");

CREATE INDEX "__canonical_3_e_6_baaddb_4523_b_9_f_ix_package_path_lceecfr5yh" ON "qti"."__stored_qhs333qtlg" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_46_a_0_dbf_911_d_45612_ix_assembly_spdyw6muv4" ON "qti"."__stored_vhlzarcnqc" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_49_f_44_a_63_ffcacb_0_c_ix_package_yps5uyospe" ON "qti"."__stored_h2zh246oax" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_49_f_44_a_63_ffcacb_0_c_ix_package_path_v2pse4ec4k" ON "qti"."__stored_h2zh246oax" USING btree ("package", "path");

CREATE INDEX "__canonical_49_f_44_a_63_ffcacb_0_c_ix_package_site_xmd4t7ceuc" ON "qti"."__stored_h2zh246oax" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_4_b_12723_ba_84_c_9_cad_ix_assembly_wijcjuy62b" ON "qti"."__stored_crkeb5kloi" USING btree ("assembly", "package", "kind");

CREATE INDEX "__canonical_4_b_12723_ba_84_c_9_cad_ix_package_kind_hrz4ggilq5" ON "qti"."__stored_crkeb5kloi" USING btree ("package", "kind");

CREATE INDEX "__canonical_54_d_9_bc_2_f_7_dc_1_a_0_aa_ix_package_z2w2wzf5qe" ON "qti"."__stored_mwlkj24hzb" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_57913384611_e_9_ddc_ix_package_path_p7667ekmfy" ON "qti"."__stored_glxjh7zrkr" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_7_c_079064_fbb_622_be_ix_assembly_wpjpbzu37p" ON "qti"."__stored_wkv23etif4" USING btree ("assembly", "package", "identifier");

CREATE INDEX "__canonical_7_c_079064_fbb_622_be_ix_package_zwxfxdd5x7" ON "qti"."__stored_wkv23etif4" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_7_d_4_f_6_e_3_ceeb_449_fa_ix_assembly_wtcjb4avs5" ON "qti"."__stored_cr2kiakyh3" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_7_d_58_f_283_f_442_fa_54_ix_package_end_mrcl4ejkjp" ON "qti"."__stored_2ujqidklxa" USING btree ("package", "end", "owner", "path");

CREATE INDEX "__canonical_b_855784_b_3_adb_4_bea_ix_package_value_42d2pw33ux" ON "qti"."__stored_axz56kx5iz" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_ba_863_a_4_db_1_eba_24_c_ix_package_path_6odbw5fbq3" ON "qti"."__stored_3lsnowmqxb" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_dbe_8_ce_768963_aa_0_d_ix_package_path_vvxdeppdr2" ON "qti"."__stored_wk5qev6nvq" USING btree ("package", "path", "value_digest");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_zyzhunpxb3" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_bd4dljppd5" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_s3zg4bs4zy" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__assembled_replaceable_ix_assembly_package_instance_3b2kgw7fum" ON "qti_queries"."__stored_o3k4wa3ecb" USING btree ("assembly", "package", "instance", "start");

CREATE INDEX "__binding_cardinality_node_ix_package_path_attribute_jlmwzsxj7f" ON "qti_queries"."__stored_cuvs4rcfrs" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_ht3jnnbh42" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_hcemdtzx6n" ON "qti_queries"."__stored_ht3jnnbh42" USING btree ("package", "assembly", "instance", "target");

CREATE INDEX "__expression_node_ix_package_path_parent_kind_46zxe65nql" ON "qti_queries"."__stored_h5obt6lefs" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_lz6626upmw" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_lz6626upmw" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_keimsqmxbj" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_p3g7ouvhbs" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_crwox4ffpu" USING btree ("package", "path", "start", "type");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_yi55e2nstq" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_hfstjnrrae" ON "qti_queries"."__stored_adz676ankk" USING btree ("assembly", "instance", "package", "path", "operator", "base_type");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_adz676ankk" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_zwwxafwoph" ON "qti_queries"."__stored_adz676ankk" USING btree ("assembly", "instance", "package", "path", "operator_kind", "base_type", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_adz676ankk" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_pi3bi47zgw" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_amhfja77h4" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_amhfja77h4" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_u4r24otsuk" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__processing_node_ix_package_path_parent_kind_qznkyjr7k2" ON "qti_queries"."__stored_yskc362zro" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__scope_node_ix_package_path_element_children_u2pzcvuazt" ON "qti_queries"."__stored_h6bwye6q2t" USING btree ("package", "path", "element_children");

CREATE INDEX "__scope_node_ix_package_path_parent_kind_eelmnex2sn" ON "qti_queries"."__stored_h6bwye6q2t" USING btree ("package", "path", "parent_kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_fgki3gxpui" USING btree ("package", "path", "select");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_p75l63kxpp" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_p75l63kxpp" USING btree ("package", "path", "kind");

CREATE INDEX "__test_identifier_ix_package_path_kind_rxgp4jokxr" ON "qti_queries"."__stored_l6q5phpsmq" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_6jtgpwqv2n" USING btree ("package", "path", "start");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_hqkpjlee76" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_w6si33orcf" USING btree ("package", "target");

CREATE INDEX "__variable_mapping_ix_package_path_ref_target_fzalvdtinu" ON "qti_queries"."__stored_mmokmwntwu" USING btree ("package", "path", "ref", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_zofycmptzt" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_declaration_kind_q6btljrtv7" ON "qti_views"."__stored_bqrsqgboft" USING btree ("package", "declaration_kind", "cardinality");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_k2tk35sdyj" ON "qti_views"."__stored_bqrsqgboft" USING btree ("package", "path", "declaration_kind", "cardinality");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_3jew4vfrv7" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_3jew4vfrv7" USING btree ("package", "path", "admitted");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_225ghjt4ji" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_kind_haysnk5iiz" ON "qti_views"."__stored_225ghjt4ji" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_njbdnn75gj" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_tnmttf37fk" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_flzxal2oz6" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_gewthyql5g" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_1_d_4004609_b_04_be_14_ix_package_ia3znxgj2j" ON "qti_views"."__stored_7g2tufuqd7" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_1_d_4004609_b_04_be_14_ix_package_path_7youtetq5q" ON "qti_views"."__stored_7g2tufuqd7" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_38_e_32_db_39343_cc_36_ix_package_ajipeobudw" ON "qti_views"."__stored_sq3djcgpn6" USING btree ("package", "document");

CREATE INDEX "__canonical_5295366_b_94_a_59659_ix_assembly_package_55fraead3f" ON "qti_views"."__stored_wjbn3krajk" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_5_b_4188_f_4_d_8_f_872_a_4_ix_package_db2ote3s5o" ON "qti_views"."__stored_r2nzrprrlb" USING btree ("package", "variable");

CREATE INDEX "__canonical_ad_9_a_6_f_300_d_4_fd_282_ix_package_fcgghoq6m4" ON "qti_views"."__stored_sh3qqm5kmv" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_ad_9_a_6_f_300_d_4_fd_282_ix_package_bmrdyh6bji" ON "qti_views"."__stored_sh3qqm5kmv" USING btree ("package", "attribute");

CREATE INDEX "__canonical_ca_8_fed_645_aaa_254_c_ix_assembly_xhdr2ca27z" ON "qti_views"."__stored_swr4aps54j" USING btree ("assembly", "package", "instance", "start", "variable");
