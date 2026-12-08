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

CREATE INDEX "__instance_ix_choices_document_hottexts_ids_package_6j6ghrkf46" ON "qti"."instance" USING btree ("choices", "document", "hottexts", "ids", "package");

CREATE INDEX "__instance_ix_document_package_root_kind_nkgaklmucx" ON "qti"."instance" USING btree ("document", "package", "root_kind");

CREATE INDEX "__instance_ix_package_start_document_ywontbbqhm" ON "qti"."instance" USING btree ("package", "start", "document");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_l2s7ywszoy" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_em5smlkv7y");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_7udfl4bz3c" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ml42oesjn5");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_v22vf6pmu6" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_ph3lmj2a3i");

CREATE INDEX "__interaction_attribute_ix_kind_name_path_start_6ekwrewu4j" ON "qti"."interaction_attribute" USING btree ("kind", "name", "path", "start", "__package_sl6clonewv");

CREATE INDEX "__interaction_attribute_ix_name_path_start_package_4kzzuik4c4" ON "qti"."interaction_attribute" USING btree ("name", "path", "start", "__package_py2hqgnzbf");

CREATE INDEX "__node_ix_elements_kind_package_parent_path_h2akwvai7m" ON "qti"."node" USING btree ("elements", "kind", "package", "parent", "path") WHERE "elements" > 0::bigint;

CREATE INDEX "__node_ix_package_nearest_kind_kind_te7fjbqd36" ON "qti"."node" USING btree ("package", "nearest_kind", "kind");

CREATE INDEX "__node_ix_package_path_at_parent_rafmcwol76" ON "qti"."node" USING btree ("package", "path", "at", "parent");

CREATE INDEX "__node_ix_package_path_kind_parent_kind_elements_joehbu4lt4" ON "qti"."node" USING btree ("package", "path", "kind", "parent_kind", "elements");

CREATE INDEX "__node_ix_package_path_nearest_kind_we2626dvsv" ON "qti"."node" USING btree ("package", "path", "nearest_kind");

CREATE INDEX "__node_ix_package_path_parent_kind_elements_t2d3kq2wm4" ON "qti"."node" USING btree ("package", "path", "parent_kind", "elements");

CREATE INDEX "__placed_binding_ix_package_adaptive_attribute_4akdt6r3aj" ON "qti"."placed_binding" USING btree ("package", "adaptive", "attribute");

CREATE INDEX "__placed_choice_ix_identifier_package_path_start_b4qfx73qw3" ON "qti"."placed_choice" USING btree ("identifier", "package", "path", "start");

CREATE INDEX "__placed_choice_ix_kind_package_path_start_mldz5gffdb" ON "qti"."placed_choice" USING btree ("kind", "package", "path", "start");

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

CREATE INDEX "__canonical_02_f_0_e_4_f_99446486_b_ix_package_path_as7u755jzh" ON "qti"."__stored_tohq327ioc" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_05812198_cd_7_ea_287_ix_package_path_yh2hiooryk" ON "qti"."__stored_vuglizuhym" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_05_bb_9_c_348421_bd_71_ix_package_value_p2w7uvsy23" ON "qti"."__stored_fskd24iyco" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_090_e_17_ed_86_f_3_e_2_c_3_ix_package_jpc2b4iylv" ON "qti"."__stored_27xtpbknu4" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_0_dbf_3_d_2_b_18421_ccf_ix_package_path_5yvekfoer3" ON "qti"."__stored_htxdlg7hta" USING btree ("package", "path", "seps", "start");

CREATE INDEX "__canonical_0_dbf_3_d_2_b_18421_ccf_ix_package_path_aw4sura3nk" ON "qti"."__stored_htxdlg7hta" USING btree ("package", "path", "seps", "start") WHERE "seps" > 0::bigint;

CREATE INDEX "__canonical_1_c_658_fcfd_909_d_5_b_3_ix_package_tppava3gh5" ON "qti"."__stored_643x3cwwd2" USING btree ("package", "path", "identifier");

CREATE INDEX "__canonical_264_ae_6127_ebcfd_56_ix_package_v5hdus3lyw" ON "qti"."__stored_7nx7r3pjdj" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_264_ae_6127_ebcfd_56_ix_package_e3iopesv3n" ON "qti"."__stored_7nx7r3pjdj" USING btree ("package", "identifier");

CREATE INDEX "__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_5cbwflesz2" ON "qti"."__stored_g5ss6xrh7c" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_ac26ncz5s7" ON "qti"."__stored_g5ss6xrh7c" USING btree ("package", "assembly", "parent", "instance");

CREATE INDEX "__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_edlw5hba45" ON "qti"."__stored_g5ss6xrh7c" USING btree ("package", "path");

CREATE INDEX "__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_adyyy3tblj" ON "qti"."__stored_g5ss6xrh7c" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_364364_ce_92_d_15_e_88_ix_package_path_54yvnpigq6" ON "qti"."__stored_qok2wwhnaz" USING btree ("package", "path", "state");

CREATE INDEX "__canonical_55254_afab_40353_fd_ix_package_path_eeqrgl42dc" ON "qti"."__stored_4gtimlyp7y" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_72_f_918_ceb_99_e_7_d_88_ix_package_mrzo6gyuwd" ON "qti"."__stored_4stawraqks" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_77_e_9_ddad_19449_a_98_ix_package_isik4ug5mu" ON "qti"."__stored_slykvqfnik" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.QTI_CONTEXT'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_77_e_9_ddad_19449_a_98_ix_package_ypea73ejhe" ON "qti"."__stored_slykvqfnik" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.completionStatus'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_77_e_9_ddad_19449_a_98_ix_package_7h2hyyk5on" ON "qti"."__stored_slykvqfnik" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_77_e_9_ddad_19449_a_98_ix_package_ljmb34idrz" ON "qti"."__stored_slykvqfnik" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.numAttempts'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_77_e_9_ddad_19449_a_98_ix_package_ipd7pxixfa" ON "qti"."__stored_slykvqfnik" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_7_e_73829_c_2_b_79_ed_3_d_ix_package_vumza6yvz6" ON "qti"."__stored_b6sgjjwf4w" USING btree ("package", "kind", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_8_f_7_f_3_f_6962314_c_65_ix_package_kzlol665oy" ON "qti"."__stored_xd4cylwzgz" USING btree ("package", "target_path", "named");

CREATE INDEX "__canonical_91_c_5_f_1_ae_5_bf_55395_ix_assembly_gh4ia6ttpf" ON "qti"."__stored_klxhutroia" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_978_e_505_ab_5_d_2340_d_ix_assembly_t4ywt7fwnd" ON "qti"."__stored_byhoduhz6x" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_9_c_918_b_819_c_772_b_0_f_ix_assembly_s7m5t3it27" ON "qti"."__stored_rolsj5szt4" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_a_10_e_52_a_53629_c_6_d_7_ix_package_byqbut4s5q" ON "qti"."__stored_5tzuwu2laz" USING btree ("package", "assembly", "identifier");

CREATE INDEX "__canonical_b_1856_f_5_e_6_aef_112_f_ix_package_son3pp2fgi" ON "qti"."__stored_gcs2deg42c" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_b_69_ea_82_e_274_d_199_f_ix_package_gdprd7l6v5" ON "qti"."__stored_m3mi6nowiq" USING btree ("package", "path", "cn");

CREATE INDEX "__canonical_b_740_b_85473_d_70_c_43_ix_package_zmslxa5b3y" ON "qti"."__stored_arnnz75abg" USING btree ("package", "owner", "path", "end");

CREATE INDEX "__canonical_bbc_2080771_fc_4642_ix_package_path_esrm6rvqcz" ON "qti"."__stored_redcze5l25" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_c_1_cf_0128_c_5_c_2_f_175_ix_package_wkp5ilwiht" ON "qti"."__stored_c3w7chbloz" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_d_56958_ceb_823_ea_0_e_ix_package_path_xhmkvu6leo" ON "qti"."__stored_y5v3msysss" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_ddaa_84_ed_01713_b_5_f_ix_package_path_h765yfajft" ON "qti"."__stored_ars77izc2z" USING btree ("package", "path", "start", ("pg_catalog"."octet_length"("value")));

CREATE INDEX "__canonical_e_2050_a_17_e_1761829_ix_package_path_co5a2ajcbf" ON "qti"."__stored_7r5oylclat" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_f_0680567058_e_842_f_ix_assembly_teysj7uc2l" ON "qti"."__stored_5q34ikmkyj" USING btree ("assembly", "package", "instance", "start");

CREATE INDEX "__align_scope_ix_package_path_element_children_xg4yqn5fw3" ON "qti_queries"."__stored_v2oadyqjzq" USING btree ("package", "path", "element_children");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_2forappzwm" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_sxl6h3zx47" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_y4auhoujmp" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_jlmwzsxj7f" ON "qti_queries"."__stored_5jlsn6ath4" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" ON "qti_queries"."__stored_gskku3wq62" USING btree ("package", "path", "adaptive", "attribute");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_t3xlmgkile" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_target_uhmlax6am2" ON "qti_queries"."__stored_t3xlmgkile" USING btree ("package", "assembly", "target", "instance");

CREATE INDEX "__choice_interaction_ix_package_path_start_6s6lbj54x4" ON "qti_queries"."__stored_zkcde2uftu" USING btree ("package", "path", "start");

CREATE INDEX "__count_bound_ix_package_path_start_max_name_bmabuhf3nv" ON "qti_queries"."__stored_wfndwiodrj" USING btree ("package", "path", "start", "max_name");

CREATE INDEX "__count_bound_ix_package_path_start_min_name_slwpnadrrd" ON "qti_queries"."__stored_wfndwiodrj" USING btree ("package", "path", "start", "min_name");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_aotet57jin" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_aotet57jin" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_u5g6vskb3f" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_gsozyadyhx" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_ref_target_ix_package_path_start_type_mpppkahcyf" ON "qti_queries"."__stored_xn25c6ds5x" USING btree ("package", "path", "start", "type");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti_queries"."__stored_mhy4y5d2ay" USING btree ("package", "path", "root_kind");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_3dnlql76y7" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_bqj2di3a63" ON "qti_queries"."__stored_iverfgebbg" USING btree ("assembly", "instance", "package", "path", "base_type", "operator");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_hxbxbbyvsr" ON "qti_queries"."__stored_iverfgebbg" USING btree ("assembly", "instance", "package", "path", "base_type", "operator_kind", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_iverfgebbg" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_iverfgebbg" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_miysoacpr5" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_stq72i3i3z" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_stq72i3i3z" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_hdbmmg6art" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_d7phm3essy" USING btree ("package", "path", "select");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti_queries"."__stored_ep7niuuesr" USING btree ("package", "external", "kind");

CREATE INDEX "__site_ix_package_path_start_kind_nearest_nearest_jurlnskviu" ON "qti_queries"."__stored_ep7niuuesr" USING btree ("package", "path", "start", "kind", "nearest", "nearest_kind", "parent_kind");

CREATE INDEX "__site_path_ix_package_path_start_kind_jvzi5gy2sk" ON "qti_queries"."__stored_hn3vlanhjh" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__site_path_ix_package_path_start_target_7dzkwxd2iu" ON "qti_queries"."__stored_hn3vlanhjh" USING btree ("package", "path", "start", "target");

CREATE INDEX "__structure_node_ix_package_identifier_path_kind_nttjut4uhn" ON "qti_queries"."__stored_mwehp4wvfe" USING btree ("package", "identifier", "path", "kind");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_mwehp4wvfe" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_mwehp4wvfe" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_jqa2n2vjmw" USING btree ("package", "path", "start");

CREATE INDEX "__typed_path_ix_package_type_target_agpteqvglu" ON "qti_queries"."__stored_kqpa24ouy4" USING btree ("package", "type", "target");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_2o4ekmq4bu" USING btree ("package", "target");

CREATE INDEX "__variable_mapping_ix_package_path_ref_target_fzalvdtinu" ON "qti_queries"."__stored_s4ehdehggu" USING btree ("package", "path", "ref", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_7wrqwvvuzt" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_parn5c3dhr" ON "qti_views"."__stored_h3cb7ru3r4" USING btree ("package", "path", "declaration_kind");

CREATE INDEX "__declaration_name_ix_package_path_identifier_6lsz72gsqs" ON "qti_views"."__stored_h3cb7ru3r4" USING btree ("package", "path", "identifier", "cardinality", "declaration_kind");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_whjrcklehw" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_whjrcklehw" USING btree ("package", "path", "admitted");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_w2tnokxpui" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_haysnk5iiz" ON "qti_views"."__stored_w2tnokxpui" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_izdejg5oqr" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_jya4qydq7j" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__ssml_value_ix_package_path_start_kind_dihqwydb3d" ON "qti_views"."__stored_jya4qydq7j" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_rtq4cdj62p" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_b3fkg5chva" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_0_ce_61_ec_245_f_0_b_33_f_ix_package_ocb4d6m5pe" ON "qti_views"."__stored_a5mkots33g" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_0_ce_61_ec_245_f_0_b_33_f_ix_package_f7opekcrwv" ON "qti_views"."__stored_a5mkots33g" USING btree ("package", "attribute");

CREATE INDEX "__canonical_2_bdfbb_785_d_9675_b_8_ix_package_mzd27x5dfr" ON "qti_views"."__stored_xzhl66dzdb" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"('.'::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint));

CREATE INDEX "__canonical_728_b_8_ade_1004_b_5_fa_ix_package_dnas7z34se" ON "qti_views"."__stored_q4brltvtpy" USING btree ("package", "variable");

CREATE INDEX "__canonical_7_dc_935386_f_2_a_261_b_ix_assembly_a2qajst7qa" ON "qti_views"."__stored_nxatspyaef" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_8990_ae_496448_fcc_2_ix_package_fb6nsptlse" ON "qti_views"."__stored_all3mhyzgb" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_8990_ae_496448_fcc_2_ix_package_path_smzvogqccj" ON "qti_views"."__stored_all3mhyzgb" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_d_94_af_452_a_7_e_86584_ix_package_xacxgom3nw" ON "qti_views"."__stored_sczdjw37dz" USING btree ("package", "document");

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

COMMENT ON INDEX "qti"."__canonical_02_f_0_e_4_f_99446486_b_ix_package_path_as7u755jzh" IS 'btree index __canonical_02f0e4f99446486b(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_05812198_cd_7_ea_287_ix_package_path_yh2hiooryk" IS 'btree index __canonical_05812198cd7ea287(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_05_bb_9_c_348421_bd_71_ix_package_value_p2w7uvsy23" IS 'btree index __canonical_05bb9c348421bd71(package, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_090_e_17_ed_86_f_3_e_2_c_3_ix_package_jpc2b4iylv" IS 'btree index __canonical_090e17ed86f3e2c3(package, path, identifier, declarationKind)';

COMMENT ON INDEX "qti"."__canonical_0_dbf_3_d_2_b_18421_ccf_ix_package_path_5yvekfoer3" IS 'btree index __canonical_0dbf3d2b18421ccf(package, path, seps, start)';

COMMENT ON INDEX "qti"."__canonical_0_dbf_3_d_2_b_18421_ccf_ix_package_path_aw4sura3nk" IS 'btree index __canonical_0dbf3d2b18421ccf(package, path, seps, start) where "seps" > 0::bigint';

COMMENT ON INDEX "qti"."__canonical_1_c_658_fcfd_909_d_5_b_3_ix_package_tppava3gh5" IS 'btree index __canonical_1c658fcfd909d5b3(package, path, identifier)';

COMMENT ON INDEX "qti"."__canonical_264_ae_6127_ebcfd_56_ix_package_v5hdus3lyw" IS 'btree index __canonical_264ae6127ebcfd56(package, attribute, kind)';

COMMENT ON INDEX "qti"."__canonical_264_ae_6127_ebcfd_56_ix_package_e3iopesv3n" IS 'btree index __canonical_264ae6127ebcfd56(package, identifier)';

COMMENT ON INDEX "qti"."__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_5cbwflesz2" IS 'btree index __canonical_26ea0bbab54cd4c0(package, assembly, end)';

COMMENT ON INDEX "qti"."__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_ac26ncz5s7" IS 'btree index __canonical_26ea0bbab54cd4c0(package, assembly, parent, instance)';

COMMENT ON INDEX "qti"."__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_edlw5hba45" IS 'btree index __canonical_26ea0bbab54cd4c0(package, path)';

COMMENT ON INDEX "qti"."__canonical_26_ea_0_bbab_54_cd_4_c_0_ix_package_adyyy3tblj" IS 'btree index __canonical_26ea0bbab54cd4c0(package, site, siteDocument)';

COMMENT ON INDEX "qti"."__canonical_364364_ce_92_d_15_e_88_ix_package_path_54yvnpigq6" IS 'btree index __canonical_364364ce92d15e88(package, path, state)';

COMMENT ON INDEX "qti"."__canonical_55254_afab_40353_fd_ix_package_path_eeqrgl42dc" IS 'btree index __canonical_55254afab40353fd(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_72_f_918_ceb_99_e_7_d_88_ix_package_mrzo6gyuwd" IS 'btree index __canonical_72f918ceb99e7d88(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_77_e_9_ddad_19449_a_98_ix_package_isik4ug5mu" IS 'btree index __canonical_77e9ddad19449a98(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.QTI_CONTEXT''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_77_e_9_ddad_19449_a_98_ix_package_ypea73ejhe" IS 'btree index __canonical_77e9ddad19449a98(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.completionStatus''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_77_e_9_ddad_19449_a_98_ix_package_7h2hyyk5on" IS 'btree index __canonical_77e9ddad19449a98(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_77_e_9_ddad_19449_a_98_ix_package_ljmb34idrz" IS 'btree index __canonical_77e9ddad19449a98(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.numAttempts''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_77_e_9_ddad_19449_a_98_ix_package_ipd7pxixfa" IS 'btree index __canonical_77e9ddad19449a98(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_7_e_73829_c_2_b_79_ed_3_d_ix_package_vumza6yvz6" IS 'btree index __canonical_7e73829c2b79ed3d(package, kind, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_8_f_7_f_3_f_6962314_c_65_ix_package_kzlol665oy" IS 'btree index __canonical_8f7f3f6962314c65(package, targetPath, named)';

COMMENT ON INDEX "qti"."__canonical_91_c_5_f_1_ae_5_bf_55395_ix_assembly_gh4ia6ttpf" IS 'btree index __canonical_91c5f1ae5bf55395(assembly, package, instance, start, part)';

COMMENT ON INDEX "qti"."__canonical_978_e_505_ab_5_d_2340_d_ix_assembly_t4ywt7fwnd" IS 'btree index __canonical_978e505ab5d2340d(assembly, package, namedKind, sourceKind)';

COMMENT ON INDEX "qti"."__canonical_9_c_918_b_819_c_772_b_0_f_ix_assembly_s7m5t3it27" IS 'btree index __canonical_9c918b819c772b0f(assembly, package, instance, section)';

COMMENT ON INDEX "qti"."__canonical_a_10_e_52_a_53629_c_6_d_7_ix_package_byqbut4s5q" IS 'btree index __canonical_a10e52a53629c6d7(package, assembly, identifier)';

COMMENT ON INDEX "qti"."__canonical_b_1856_f_5_e_6_aef_112_f_ix_package_son3pp2fgi" IS 'btree index __canonical_b1856f5e6aef112f(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_b_69_ea_82_e_274_d_199_f_ix_package_gdprd7l6v5" IS 'btree index __canonical_b69ea82e274d199f(package, path, cn)';

COMMENT ON INDEX "qti"."__canonical_b_740_b_85473_d_70_c_43_ix_package_zmslxa5b3y" IS 'btree index __canonical_b740b85473d70c43(package, owner, path, end)';

COMMENT ON INDEX "qti"."__canonical_bbc_2080771_fc_4642_ix_package_path_esrm6rvqcz" IS 'btree index __canonical_bbc2080771fc4642(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_c_1_cf_0128_c_5_c_2_f_175_ix_package_wkp5ilwiht" IS 'btree index __canonical_c1cf0128c5c2f175(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_d_56958_ceb_823_ea_0_e_ix_package_path_xhmkvu6leo" IS 'btree index __canonical_d56958ceb823ea0e(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_ddaa_84_ed_01713_b_5_f_ix_package_path_h765yfajft" IS 'btree index __canonical_ddaa84ed01713b5f(package, path, start, ("pg_catalog"."octet_length"("value")))';

COMMENT ON INDEX "qti"."__canonical_e_2050_a_17_e_1761829_ix_package_path_co5a2ajcbf" IS 'btree index __canonical_e2050a17e1761829(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_f_0680567058_e_842_f_ix_assembly_teysj7uc2l" IS 'btree index __canonical_f0680567058e842f(assembly, package, instance, start)';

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

COMMENT ON INDEX "qti_views"."__placed_variable_ref_node_ix_package_attribute_haysnk5iiz" IS 'btree index PlacedVariableRefNode(package, attribute, kind)';

COMMENT ON INDEX "qti_views"."__record_node_ix_package_kind_parent_kind_rteol2fygo" IS 'btree index RecordNode(package, kind, parentKind)';

COMMENT ON INDEX "qti_views"."__record_node_ix_package_path_kind_parent_kind_xa6y7mea4g" IS 'btree index RecordNode(package, path, kind, parentKind)';

COMMENT ON INDEX "qti_views"."__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" IS 'btree index SsmlValue(package, path, kind, fragment, valueDigest)';

COMMENT ON INDEX "qti_views"."__ssml_value_ix_package_path_start_kind_dihqwydb3d" IS 'btree index SsmlValue(package, path, start, kind)';

COMMENT ON INDEX "qti_views"."__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" IS 'btree index TypedDeclarationName(package, path, identifier)';

COMMENT ON INDEX "qti_views"."__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" IS 'btree index VariableRefNode(package, path, start, kind)';

COMMENT ON INDEX "qti_views"."__canonical_0_ce_61_ec_245_f_0_b_33_f_ix_package_ocb4d6m5pe" IS 'btree index __canonical_0ce61ec245f0b33f(package, assembly, attribute, path, start)';

COMMENT ON INDEX "qti_views"."__canonical_0_ce_61_ec_245_f_0_b_33_f_ix_package_f7opekcrwv" IS 'btree index __canonical_0ce61ec245f0b33f(package, attribute)';

COMMENT ON INDEX "qti_views"."__canonical_2_bdfbb_785_d_9675_b_8_ix_package_mzd27x5dfr" IS 'btree index __canonical_2bdfbb785d9675b8(package, assembly, ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "scope_name" || ''.''::"pg_catalog"."text" || "variable" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti_views"."__canonical_728_b_8_ade_1004_b_5_fa_ix_package_dnas7z34se" IS 'btree index __canonical_728b8ade1004b5fa(package, variable)';

COMMENT ON INDEX "qti_views"."__canonical_7_dc_935386_f_2_a_261_b_ix_assembly_a2qajst7qa" IS 'btree index __canonical_7dc935386f2a261b(assembly, package, path)';

COMMENT ON INDEX "qti_views"."__canonical_8990_ae_496448_fcc_2_ix_package_fb6nsptlse" IS 'btree index __canonical_8990ae496448fcc2(package, document, root)';

COMMENT ON INDEX "qti_views"."__canonical_8990_ae_496448_fcc_2_ix_package_path_smzvogqccj" IS 'btree index __canonical_8990ae496448fcc2(package, path, string)';

COMMENT ON INDEX "qti_views"."__canonical_d_94_af_452_a_7_e_86584_ix_package_xacxgom3nw" IS 'btree index __canonical_d94af452a7e86584(package, document)';
