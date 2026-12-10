CREATE INDEX "__attribute_ix_package_name_kind_u2xozvw2wa" ON "qti"."attribute" USING btree ("package", "name", "kind");

CREATE INDEX "__attribute_ix_package_path_name_kind_value_digest_nuvl7i75vd" ON "qti"."attribute" USING btree ("package", "path", "name", "kind", "value_digest");

CREATE INDEX "__attribute_ix_package_path_start_pg_catalog_width_mnsci6lkua" ON "qti"."attribute" USING btree ("package", "path", "start", ("pg_catalog"."width_bucket"((NULLIF(("qti"."__constant_avqhrp3tsd"())["pg_catalog"."width_bucket"(NULLIF(("qti"."__constant_6gx6gcwuul"())["pg_catalog"."width_bucket"("governor", "qti"."__constant_2uzzffsgon"())], (-1)::bigint)::smallint * 413::bigint + "name", "qti"."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, "qti"."__constant_hl4rygxb6u"()) % 2), (NULLIF(("qti"."__constant_knqq7teaua"())["pg_catalog"."width_bucket"((NULLIF(("qti"."__constant_avqhrp3tsd"())["pg_catalog"."width_bucket"(NULLIF(("qti"."__constant_6gx6gcwuul"())["pg_catalog"."width_bucket"("governor", "qti"."__constant_2uzzffsgon"())], (-1)::bigint)::smallint * 413::bigint + "name", "qti"."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, "qti"."__constant_hl4rygxb6u"())], (-1)::bigint)::smallint));

CREATE INDEX "__candidate_path_ix_package_target_6vqzdz37df" ON "qti"."candidate_path" USING btree ("package", "target");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "member_name_digest");

CREATE INDEX "__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" ON "qti"."data_ssml_property" USING btree ("member", "package", "path", "start", "name_digest");

CREATE INDEX "__document_ix_package_assembled_ha7ljzwdc5" ON "qti"."document" USING btree ("package", "assembled");

CREATE INDEX "__entry_ix_kind_package_yhdhuojqmy" ON "qti"."entry" USING btree ("kind", "package");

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

CREATE INDEX "__node_ix_elements_kind_package_parent_path_h2akwvai7m" ON "qti"."node" USING btree ("elements", "kind", "package", "parent", "path") WHERE "elements" > 0::bigint;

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

CREATE INDEX "__canonical_0_a_2617079_b_9_fc_844_ix_package_owner_qzuduxrnoe" ON "qti"."__stored_pk6hn7uw3o" USING btree ("package", "owner", "path", "end");

CREATE INDEX "__canonical_1358_dc_7_fa_77_c_2_f_12_ix_package_phdb25cvaw" ON "qti"."__stored_otolwwv67p" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_2_ab_71_f_8_da_5_cdfa_9_b_ix_package_7u46cf32nu" ON "qti"."__stored_d43pu4gzvc" USING btree ("package", "path", "state");

CREATE INDEX "__canonical_2_bc_89925068_fbd_14_ix_package_xzxhpjvuvd" ON "qti"."__stored_xrcf4zd43a" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_41_f_752_d_7_ac_620166_ix_package_6qg4xga46q" ON "qti"."__stored_k5zrfayujs" USING btree ("package", "attribute", "kind");

CREATE INDEX "__canonical_41_f_752_d_7_ac_620166_ix_package_e4la76v3vk" ON "qti"."__stored_k5zrfayujs" USING btree ("package", "identifier");

CREATE INDEX "__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_cdodwnb7vu" ON "qti"."__stored_4jzr2evyag" USING btree ("package", "assembly", "end");

CREATE INDEX "__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_jhww3sx6bj" ON "qti"."__stored_4jzr2evyag" USING btree ("package", "assembly", "parent", "instance");

CREATE INDEX "__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_xsp4of2rzx" ON "qti"."__stored_4jzr2evyag" USING btree ("package", "path");

CREATE INDEX "__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_kgdxylduhu" ON "qti"."__stored_4jzr2evyag" USING btree ("package", "site", "site_document");

CREATE INDEX "__canonical_4_e_772535_e_02595_f_7_ix_package_hfjjynhuco" ON "qti"."__stored_kep5hnh2ic" USING btree ("package", "target_path", "named");

CREATE INDEX "__canonical_5328_df_764_c_5_ac_3_d_8_ix_assembly_oswqwmvp7v" ON "qti"."__stored_k3qnpfocqt" USING btree ("assembly", "package", "instance", "section");

CREATE INDEX "__canonical_59493_f_1416758_ef_6_ix_package_path_4hmexxxr7s" ON "qti"."__stored_5u7b7hsarf" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_6_eeca_28_ee_8_eb_9709_ix_package_path_nrbufagmj2" ON "qti"."__stored_jdcf75bbvh" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_87_f_408_bdfe_42_d_9_c_6_ix_package_dptml4e4v3" ON "qti"."__stored_2ri3uajlyu" USING btree ("package", "path", "name");

CREATE INDEX "__canonical_87_f_408_bdfe_42_d_9_c_6_ix_package_mvxmtfii3j" ON "qti"."__stored_2ri3uajlyu" USING btree ("package", "path", "start", ("pg_catalog"."octet_length"("value")));

CREATE INDEX "__canonical_8_ecf_5_fbf_78_c_79_c_0_c_ix_package_jfber4tdlx" ON "qti"."__stored_kb455w5jp2" USING btree ("package", "path", "section");

CREATE INDEX "__canonical_a_019_e_474619_b_3_cd_1_ix_package_u6nfmra3fu" ON "qti"."__stored_ihbdfqvuiz" USING btree ("package", "value_digest");

CREATE INDEX "__canonical_a_64357_d_598_fde_902_ix_package_kind_bauj6tdepq" ON "qti"."__stored_vwcpvstf7u" USING btree ("package", "kind", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_b_0308_b_4_e_9_a_96_fffe_ix_package_rckogb6ro7" ON "qti"."__stored_kkofq47on6" USING btree ("package", "path", "identifier", "declaration_kind");

CREATE INDEX "__canonical_b_6608616028711_a_6_ix_package_path_q47poy6s4a" ON "qti"."__stored_3o4dv2qmn3" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_c_0_dd_0842568953_c_6_ix_item_package_fjrpoem4ly" ON "qti"."__stored_xhrwgducuy" USING btree ("item_package", "item_path");

CREATE INDEX "__canonical_c_0_dd_0842568953_c_6_ix_package_path_kcmnmgtg4i" ON "qti"."__stored_xhrwgducuy" USING btree ("package", "path", "start");

CREATE INDEX "__canonical_e_5_d_38_d_2_b_24_b_7_b_315_ix_package_uzy3gyyo3a" ON "qti"."__stored_iyuhvi77lj" USING btree ("package", "path", "value_digest");

CREATE INDEX "__canonical_e_93896_a_5_fdd_581_f_7_ix_package_n3ddlzsdf4" ON "qti"."__stored_qckb3epsfw" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.QTI_CONTEXT'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_e_93896_a_5_fdd_581_f_7_ix_package_kgxjiu72nb" ON "qti"."__stored_qckb3epsfw" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.completionStatus'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_e_93896_a_5_fdd_581_f_7_ix_package_fn2lfmpczj" ON "qti"."__stored_qckb3epsfw" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.duration'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_e_93896_a_5_fdd_581_f_7_ix_package_v3zwofehyr" ON "qti"."__stored_qckb3epsfw" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"('.numAttempts'::"pg_catalog"."text")::bigint));

CREATE INDEX "__canonical_e_93896_a_5_fdd_581_f_7_ix_package_i2laevklhz" ON "qti"."__stored_qckb3epsfw" USING btree ("package", "assembly", "path", "start");

CREATE INDEX "__canonical_ecdb_429_a_81591_cef_ix_assembly_likftrtfru" ON "qti"."__stored_ocpgwebzbq" USING btree ("assembly", "package", "named_kind", "source_kind");

CREATE INDEX "__canonical_ef_66_a_91_fe_7_c_4_e_691_ix_package_ia5qa5wdbb" ON "qti"."__stored_tzwlrzappi" USING btree ("package", "path", "seps", "start");

CREATE INDEX "__canonical_ef_66_a_91_fe_7_c_4_e_691_ix_package_fnfofr76nt" ON "qti"."__stored_tzwlrzappi" USING btree ("package", "path", "seps", "start") WHERE "seps" > 0::bigint;

CREATE INDEX "__canonical_f_1_ad_44_ed_747_b_57_cf_ix_assembly_agj6dh5kjw" ON "qti"."__stored_xm6w56aax7" USING btree ("assembly", "package", "instance", "start", "part");

CREATE INDEX "__canonical_fbfac_45909_aea_175_ix_assembly_pg_rcg5oomyff" ON "qti"."__stored_pacnxikngz" USING btree ("assembly", ("pg_catalog"."octet_length"("identifier")), "identifier", "package", "attribute", "path", "start");

CREATE INDEX "__canonical_fdd_9_a_0_aebd_1_fd_9_dc_ix_package_x7gpxro5sp" ON "qti"."__stored_lxxfadqrtn" USING btree ("package", "path", "cn");

CREATE INDEX "__adaptive_ref_target_ix_package_role_wlmawlljwk" ON "qti_queries"."__stored_5iueddxczw" USING btree ("package", "role");

CREATE INDEX "__align_scope_ix_package_path_element_children_xg4yqn5fw3" ON "qti_queries"."__stored_phtoah5kap" USING btree ("package", "path", "element_children");

CREATE INDEX "__apply_argument_ix_package_path_apply_hcj67o6qdi" ON "qti_queries"."__stored_jdkvydlqxs" USING btree ("package", "path", "apply");

CREATE INDEX "__apply_argument_pair_ix_package_path_apply_4rxx5lh4fp" ON "qti_queries"."__stored_mfaayyaaa3" USING btree ("package", "path", "apply");

CREATE INDEX "__assembled_id_ix_assembly_package_id_digest_g7itlruxrs" ON "qti_queries"."__stored_4r2rhlst4g" USING btree ("assembly", "package", "id_digest");

CREATE INDEX "__binding_cardinality_node_ix_package_path_jlmwzsxj7f" ON "qti_queries"."__stored_bnvc5r4bhv" USING btree ("package", "path", "attribute", "cardinality", "kind");

CREATE INDEX "__bound_variable_ix_package_path_adaptive_attribute_ndxlrtscbx" ON "qti_queries"."__stored_u7ixhqcaql" USING btree ("package", "path", "adaptive", "attribute");

CREATE INDEX "__branch_resolution_ix_package_assembly_instance_lu6qdzh2z2" ON "qti_queries"."__stored_ndedw3la4y" USING btree ("package", "assembly", "instance", "path");

CREATE INDEX "__branch_resolution_ix_package_assembly_target_uhmlax6am2" ON "qti_queries"."__stored_ndedw3la4y" USING btree ("package", "assembly", "target", "instance");

CREATE INDEX "__choice_interaction_ix_package_path_start_6s6lbj54x4" ON "qti_queries"."__stored_2t6udkkskg" USING btree ("package", "path", "start");

CREATE INDEX "__expression_operand_ix_package_path_operator_rank_5dcd54jhzg" ON "qti_queries"."__stored_3z2swe72pc" USING btree ("package", "path", "operator", "rank");

CREATE INDEX "__expression_operand_ix_package_path_operator_kind_q4fpxbjhkb" ON "qti_queries"."__stored_3z2swe72pc" USING btree ("package", "path", "operator_kind");

CREATE INDEX "__held_type_ix_assembly_package_kind_resolution_ilswljhk53" ON "qti_queries"."__stored_hjomxl6jbd" USING btree ("assembly", "package", "kind", "resolution");

CREATE INDEX "__hottext_node_ix_package_nearest_kind_bwxriu7qcl" ON "qti_queries"."__stored_unchdp32lx" USING btree ("package", "nearest_kind");

CREATE INDEX "__item_mapping_ix_item_item_package_source_cn2bkrl7bt" ON "qti_queries"."__stored_tcdfms7dqi" USING btree ("item", "item_package", "source");

CREATE INDEX "__item_mapping_ix_item_item_package_target_eokrivqypt" ON "qti_queries"."__stored_tcdfms7dqi" USING btree ("item", "item_package", "target");

CREATE INDEX "__item_ref_resource_ix_package_path_start_type_tzkkkvmfdt" ON "qti_queries"."__stored_qhwkyrfaz3" USING btree ("package", "path", "start", "type");

CREATE INDEX "__item_ref_trait_item_ix_item_package_item_path_u6m45sr6hh" ON "qti_queries"."__stored_cf2iot75sz" USING btree ("item_package", "item_path", "trait");

CREATE INDEX "__item_template_default_ix_item_item_package_dpyd7cm6sq" ON "qti_queries"."__stored_jrezyct4di" USING btree ("item", "item_package", "template");

CREATE INDEX "__label_use_ix_package_path_root_kind_gkglyfua6p" ON "qti_queries"."__stored_hdnvy46ywj" USING btree ("package", "path", "root_kind");

CREATE INDEX "__object_identifier_ix_package_path_value_digest_wxzptkliri" ON "qti_queries"."__stored_jlolpr4e2i" USING btree ("package", "path", "value_digest");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_bqj2di3a63" ON "qti_queries"."__stored_2f6zguzz64" USING btree ("assembly", "instance", "package", "path", "base_type", "operator");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_base_hxbxbbyvsr" ON "qti_queries"."__stored_2f6zguzz64" USING btree ("assembly", "instance", "package", "path", "base_type", "operator_kind", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_45rrdjiks3" ON "qti_queries"."__stored_2f6zguzz64" USING btree ("assembly", "instance", "package", "path", "operator", "rank");

CREATE INDEX "__operand_of_ix_assembly_instance_package_path_h57gtddez2" ON "qti_queries"."__stored_2f6zguzz64" USING btree ("assembly", "instance", "package", "path", "operator_kind", "rank");

CREATE INDEX "__placed_binding_cardinality_node_ix_package_uwlju5y4lb" ON "qti_queries"."__stored_tlm2pzwsob" USING btree ("package", "attribute", "cardinality", "kind");

CREATE INDEX "__placed_expression_node_ix_assembly_instance_hanqjmdr45" ON "qti_queries"."__stored_lax5odjmtg" USING btree ("assembly", "instance", "package", "path", "kind", "base_type");

CREATE INDEX "__placed_expression_node_ix_package_kind_riczd2z5ah" ON "qti_queries"."__stored_lax5odjmtg" USING btree ("package", "kind");

CREATE INDEX "__placed_variable_ref_declaration_ix_assembly_pjytxhyagh" ON "qti_queries"."__stored_vbgrpghnhm" USING btree ("assembly", "package", "attribute", "kind");

CREATE INDEX "__section_selection_ix_package_path_select_nc7a35wnfu" ON "qti_queries"."__stored_q5aqzim3o6" USING btree ("package", "path", "select");

CREATE INDEX "__site_ix_package_external_kind_cwpxvq4c67" ON "qti_queries"."__stored_r5s2ygt4u7" USING btree ("package", "external", "kind");

CREATE INDEX "__structure_node_ix_package_identifier_path_kind_nttjut4uhn" ON "qti_queries"."__stored_2ko2oizrhd" USING btree ("package", "identifier", "path", "kind");

CREATE INDEX "__structure_node_ix_package_kind_c5yztrnnjj" ON "qti_queries"."__stored_2ko2oizrhd" USING btree ("package", "kind");

CREATE INDEX "__structure_node_ix_package_path_kind_ziqkxxypcj" ON "qti_queries"."__stored_2ko2oizrhd" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_package_path_section_kjtnrpxnkq" ON "qti_queries"."__stored_i7bff6mazw" USING btree ("package", "path", "section");

CREATE INDEX "__test_member_ix_package_path_start_gxugs5qpxx" ON "qti_queries"."__stored_i7bff6mazw" USING btree ("package", "path", "start");

CREATE INDEX "__unread_type_href_ix_package_target_poe3n47uay" ON "qti_queries"."__stored_kjszmp2pgy" USING btree ("package", "target");

CREATE INDEX "__declaration_cardinality_ix_package_path_code_gmpk2hrot4" ON "qti_views"."__stored_md4krb5lqn" USING btree ("package", "path", "code");

CREATE INDEX "__declaration_name_ix_package_path_declaration_kind_parn5c3dhr" ON "qti_views"."__stored_iityc5r5ny" USING btree ("package", "path", "declaration_kind");

CREATE INDEX "__declaration_name_ix_package_path_identifier_6lsz72gsqs" ON "qti_views"."__stored_iityc5r5ny" USING btree ("package", "path", "identifier", "cardinality", "declaration_kind");

CREATE INDEX "__id_value_ix_package_id_digest_owner_path_start_t4p5ii5cos" ON "qti_views"."__stored_fvcygkc4xy" USING btree ("package", "id_digest", "owner", "path", "start");

CREATE INDEX "__id_value_ix_package_path_admitted_ppel3smtby" ON "qti_views"."__stored_fvcygkc4xy" USING btree ("package", "path", "admitted");

CREATE INDEX "__lang_value_ix_package_scope_path_vqr2n255nc" ON "qti_views"."__stored_td635cg77k" USING btree ("package", "scope", "path");

CREATE INDEX "__placed_variable_ref_node_ix_assembly_package_3y4tavocel" ON "qti_views"."__stored_jce6wuhbtl" USING btree ("assembly", "package", "resolution");

CREATE INDEX "__placed_variable_ref_node_ix_package_attribute_haysnk5iiz" ON "qti_views"."__stored_jce6wuhbtl" USING btree ("package", "attribute", "kind");

CREATE INDEX "__record_node_ix_package_kind_parent_kind_rteol2fygo" ON "qti_views"."__stored_4qh5qnpp4b" USING btree ("package", "kind", "parent_kind");

CREATE INDEX "__record_node_ix_package_path_kind_parent_kind_op5j4vrc63" ON "qti_views"."__stored_4qh5qnpp4b" USING btree ("package", "path", "kind", "parent_kind");

CREATE INDEX "__ssml_value_ix_package_path_kind_fragment_value_ud2yipei5r" ON "qti_views"."__stored_wuheah3ara" USING btree ("package", "path", "kind", "fragment", "value_digest");

CREATE INDEX "__ssml_value_ix_package_path_start_kind_dihqwydb3d" ON "qti_views"."__stored_wuheah3ara" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__typed_declaration_name_ix_package_path_identifier_kvwjcn37f3" ON "qti_views"."__stored_m7xijjrloy" USING btree ("package", "path", "identifier");

CREATE INDEX "__variable_ref_node_ix_package_path_start_kind_65nvh4eg5c" ON "qti_views"."__stored_ucddmmitgx" USING btree ("package", "path", "start", "kind");

CREATE INDEX "__canonical_159_fd_0_c_090_bf_6_c_11_ix_package_chcs3eddbp" ON "qti_views"."__stored_kpdwje4g74" USING btree ("package", "assembly", ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"('.'::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint));

CREATE INDEX "__canonical_38686004_e_2_dd_82_ca_ix_assembly_d6sry3jdio" ON "qti_views"."__stored_bme4rts45b" USING btree ("assembly", "package", "path");

CREATE INDEX "__canonical_3_ea_1_b_3558425_a_145_ix_package_qgmzwztr3j" ON "qti_views"."__stored_u73qhupelr" USING btree ("package", "document");

CREATE INDEX "__canonical_884_ebd_162_cd_0_f_433_ix_package_c37a52xy3x" ON "qti_views"."__stored_hyxexqw4lr" USING btree ("package", "variable");

CREATE INDEX "__canonical_931425_c_4_a_0_ee_0_a_80_ix_package_nlhrkv6mcd" ON "qti_views"."__stored_4jjvzhhvxv" USING btree ("package", "document", "root");

CREATE INDEX "__canonical_931425_c_4_a_0_ee_0_a_80_ix_package_z5aekjvumf" ON "qti_views"."__stored_4jjvzhhvxv" USING btree ("package", "path", "string");

CREATE INDEX "__canonical_f_861_ff_98_aa_7_e_6124_ix_package_ptg2f3so24" ON "qti_views"."__stored_knwehpldm5" USING btree ("package", "assembly", "attribute", "path", "start");

CREATE INDEX "__canonical_f_861_ff_98_aa_7_e_6124_ix_package_j2hs6ukugs" ON "qti_views"."__stored_knwehpldm5" USING btree ("package", "attribute");

COMMENT ON INDEX "qti"."__attribute_ix_name_path_start_package_a_4_p_2_u_7_hk4lma32u7" IS 'btree index Attribute(name, path, start, __package_a4p2u7pv6l)';

COMMENT ON INDEX "qti"."__attribute_ix_package_name_kind_u2xozvw2wa" IS 'btree index Attribute(package, name, kind)';

COMMENT ON INDEX "qti"."__attribute_ix_package_path_name_kind_value_digest_nuvl7i75vd" IS 'btree index Attribute(package, path, name, kind, valueDigest), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__attribute_ix_package_path_start_pg_catalog_width_mnsci6lkua" IS 'btree index Attribute(package, path, start, ("pg_catalog"."width_bucket"((NULLIF((""."__constant_avqhrp3tsd"())["pg_catalog"."width_bucket"(NULLIF((""."__constant_6gx6gcwuul"())["pg_catalog"."width_bucket"("governor", ""."__constant_2uzzffsgon"())], (-1)::bigint)::smallint * 413::bigint + "name", ""."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, ""."__constant_hl4rygxb6u"()) % 2), (NULLIF((""."__constant_knqq7teaua"())["pg_catalog"."width_bucket"((NULLIF((""."__constant_avqhrp3tsd"())["pg_catalog"."width_bucket"(NULLIF((""."__constant_6gx6gcwuul"())["pg_catalog"."width_bucket"("governor", ""."__constant_2uzzffsgon"())], (-1)::bigint)::smallint * 413::bigint + "name", ""."__constant_jcrhrb7n2a"())], (-1)::bigint) / 220::bigint)::smallint, ""."__constant_hl4rygxb6u"())], (-1)::bigint)::smallint))';

COMMENT ON INDEX "qti"."__candidate_path_ix_package_target_6vqzdz37df" IS 'btree index CandidatePath(package, target)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_yctyt4mr3r" IS 'btree index DataSsmlProperty(member, package, path, start, memberNameDigest)';

COMMENT ON INDEX "qti"."__data_ssml_property_ix_member_package_path_start_3ibi7dhxxr" IS 'btree index DataSsmlProperty(member, package, path, start, nameDigest)';

COMMENT ON INDEX "qti"."__document_ix_package_assembled_ha7ljzwdc5" IS 'btree index Document(package, assembled)';

COMMENT ON INDEX "qti"."__entry_ix_kind_package_yhdhuojqmy" IS 'btree index Entry(kind, package)';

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

COMMENT ON INDEX "qti"."__node_ix_elements_kind_package_parent_path_h2akwvai7m" IS 'btree index Node(elements, kind, package, parent, path) where "elements" > 0::bigint';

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

COMMENT ON INDEX "qti"."__canonical_0_a_2617079_b_9_fc_844_ix_package_owner_qzuduxrnoe" IS 'btree index __canonical_0a2617079b9fc844(package, owner, path, end)';

COMMENT ON INDEX "qti"."__canonical_1358_dc_7_fa_77_c_2_f_12_ix_package_phdb25cvaw" IS 'btree index __canonical_1358dc7fa77c2f12(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_1_eb_62_e_46_d_2_d_50661_ix_assembly_qzjekbtgv3" IS 'btree index __canonical_1eb62e46d2d50661(assembly, package, instance, start)';

COMMENT ON INDEX "qti"."__canonical_1_eb_62_e_46_d_2_d_50661_ix_package_sf4ll44ulx" IS 'btree index __canonical_1eb62e46d2d50661(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_2_ab_71_f_8_da_5_cdfa_9_b_ix_package_7u46cf32nu" IS 'btree index __canonical_2ab71f8da5cdfa9b(package, path, state)';

COMMENT ON INDEX "qti"."__canonical_2_bc_89925068_fbd_14_ix_package_xzxhpjvuvd" IS 'btree index __canonical_2bc89925068fbd14(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_30_b_912_b_29_f_3_f_3_faa_ix_package_ijtjavmwpg" IS 'btree index __canonical_30b912b29f3f3faa(package, path, identifier)';

COMMENT ON INDEX "qti"."__canonical_41_f_752_d_7_ac_620166_ix_package_6qg4xga46q" IS 'btree index __canonical_41f752d7ac620166(package, attribute, kind)';

COMMENT ON INDEX "qti"."__canonical_41_f_752_d_7_ac_620166_ix_package_e4la76v3vk" IS 'btree index __canonical_41f752d7ac620166(package, identifier)';

COMMENT ON INDEX "qti"."__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_cdodwnb7vu" IS 'btree index __canonical_4bedaf5c3d9f7da3(package, assembly, end)';

COMMENT ON INDEX "qti"."__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_jhww3sx6bj" IS 'btree index __canonical_4bedaf5c3d9f7da3(package, assembly, parent, instance)';

COMMENT ON INDEX "qti"."__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_xsp4of2rzx" IS 'btree index __canonical_4bedaf5c3d9f7da3(package, path)';

COMMENT ON INDEX "qti"."__canonical_4_bedaf_5_c_3_d_9_f_7_da_3_ix_package_kgdxylduhu" IS 'btree index __canonical_4bedaf5c3d9f7da3(package, site, siteDocument)';

COMMENT ON INDEX "qti"."__canonical_4_e_772535_e_02595_f_7_ix_package_hfjjynhuco" IS 'btree index __canonical_4e772535e02595f7(package, targetPath, named)';

COMMENT ON INDEX "qti"."__canonical_5328_df_764_c_5_ac_3_d_8_ix_assembly_oswqwmvp7v" IS 'btree index __canonical_5328df764c5ac3d8(assembly, package, instance, section)';

COMMENT ON INDEX "qti"."__canonical_59493_f_1416758_ef_6_ix_package_path_4hmexxxr7s" IS 'btree index __canonical_59493f1416758ef6(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_6_eeca_28_ee_8_eb_9709_ix_package_path_nrbufagmj2" IS 'btree index __canonical_6eeca28ee8eb9709(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_7129043_d_57781_d_9_a_ix_package_path_qmpsadwk2j" IS 'btree index __canonical_7129043d57781d9a(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_85_d_3058_b_833_c_5_f_9_d_ix_package_tf63l3aiuq" IS 'btree index __canonical_85d3058b833c5f9d(package, assembly, identifier)';

COMMENT ON INDEX "qti"."__canonical_87_f_408_bdfe_42_d_9_c_6_ix_package_dptml4e4v3" IS 'btree index __canonical_87f408bdfe42d9c6(package, path, name)';

COMMENT ON INDEX "qti"."__canonical_87_f_408_bdfe_42_d_9_c_6_ix_package_mvxmtfii3j" IS 'btree index __canonical_87f408bdfe42d9c6(package, path, start, ("pg_catalog"."octet_length"("value")))';

COMMENT ON INDEX "qti"."__canonical_8_ecf_5_fbf_78_c_79_c_0_c_ix_package_jfber4tdlx" IS 'btree index __canonical_8ecf5fbf78c79c0c(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_a_019_e_474619_b_3_cd_1_ix_package_u6nfmra3fu" IS 'btree index __canonical_a019e474619b3cd1(package, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_a_4_fe_3_b_4969_d_2_b_36_b_ix_package_jnqq5yetqx" IS 'btree index __canonical_a4fe3b4969d2b36b(package, path, role, section)';

COMMENT ON INDEX "qti"."__canonical_a_64357_d_598_fde_902_ix_package_kind_bauj6tdepq" IS 'btree index __canonical_a64357d598fde902(package, kind, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_b_0308_b_4_e_9_a_96_fffe_ix_package_rckogb6ro7" IS 'btree index __canonical_b0308b4e9a96fffe(package, path, identifier, declarationKind)';

COMMENT ON INDEX "qti"."__canonical_b_6608616028711_a_6_ix_package_path_q47poy6s4a" IS 'btree index __canonical_b6608616028711a6(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_c_0_dd_0842568953_c_6_ix_item_package_fjrpoem4ly" IS 'btree index __canonical_c0dd0842568953c6(itemPackage, itemPath)';

COMMENT ON INDEX "qti"."__canonical_c_0_dd_0842568953_c_6_ix_package_path_kcmnmgtg4i" IS 'btree index __canonical_c0dd0842568953c6(package, path, start)';

COMMENT ON INDEX "qti"."__canonical_d_00817_f_75_d_69_d_45_b_ix_package_nmizn35ey6" IS 'btree index __canonical_d00817f75d69d45b(package, path, section)';

COMMENT ON INDEX "qti"."__canonical_e_5_d_38_d_2_b_24_b_7_b_315_ix_package_uzy3gyyo3a" IS 'btree index __canonical_e5d38d2b24b7b315(package, path, valueDigest)';

COMMENT ON INDEX "qti"."__canonical_e_93896_a_5_fdd_581_f_7_ix_package_n3ddlzsdf4" IS 'btree index __canonical_e93896a5fdd581f7(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.QTI_CONTEXT''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.QTI_CONTEXT''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_e_93896_a_5_fdd_581_f_7_ix_package_kgxjiu72nb" IS 'btree index __canonical_e93896a5fdd581f7(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.completionStatus''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.completionStatus''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_e_93896_a_5_fdd_581_f_7_ix_package_fn2lfmpczj" IS 'btree index __canonical_e93896a5fdd581f7(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.duration''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.duration''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_e_93896_a_5_fdd_581_f_7_ix_package_v3zwofehyr" IS 'btree index __canonical_e93896a5fdd581f7(package, assembly, ("pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("identifier")::bigint + "pg_catalog"."octet_length"(''.numAttempts''::"pg_catalog"."text")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "identifier" || ''.numAttempts''::"pg_catalog"."text" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__canonical_e_93896_a_5_fdd_581_f_7_ix_package_i2laevklhz" IS 'btree index __canonical_e93896a5fdd581f7(package, assembly, path, start)';

COMMENT ON INDEX "qti"."__canonical_ecdb_429_a_81591_cef_ix_assembly_likftrtfru" IS 'btree index __canonical_ecdb429a81591cef(assembly, package, namedKind, sourceKind)';

COMMENT ON INDEX "qti"."__canonical_ef_66_a_91_fe_7_c_4_e_691_ix_package_ia5qa5wdbb" IS 'btree index __canonical_ef66a91fe7c4e691(package, path, seps, start)';

COMMENT ON INDEX "qti"."__canonical_ef_66_a_91_fe_7_c_4_e_691_ix_package_fnfofr76nt" IS 'btree index __canonical_ef66a91fe7c4e691(package, path, seps, start) where "seps" > 0::bigint';

COMMENT ON INDEX "qti"."__canonical_f_1_ad_44_ed_747_b_57_cf_ix_assembly_agj6dh5kjw" IS 'btree index __canonical_f1ad44ed747b57cf(assembly, package, instance, start, part)';

COMMENT ON INDEX "qti"."__canonical_fbfac_45909_aea_175_ix_assembly_pg_rcg5oomyff" IS 'btree index __canonical_fbfac45909aea175(assembly, ("pg_catalog"."octet_length"("identifier")), identifier, package, attribute, path, start)';

COMMENT ON INDEX "qti"."__canonical_fdd_9_a_0_aebd_1_fd_9_dc_ix_package_x7gpxro5sp" IS 'btree index __canonical_fdd9a0aebd1fd9dc(package, path, cn)';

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

COMMENT ON INDEX "qti_views"."__canonical_159_fd_0_c_090_bf_6_c_11_ix_package_chcs3eddbp" IS 'btree index __canonical_159fd0c090bf6c11(package, assembly, ("pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint)), (CASE WHEN "pg_catalog"."octet_length"("scope_name")::bigint + "pg_catalog"."octet_length"(''.''::"pg_catalog"."text")::bigint + "pg_catalog"."octet_length"("variable")::bigint > 1073741819 THEN ''''::"pg_catalog"."text" ELSE "scope_name" || ''.''::"pg_catalog"."text" || "variable" END) filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti_views"."__canonical_38686004_e_2_dd_82_ca_ix_assembly_d6sry3jdio" IS 'btree index __canonical_38686004e2dd82ca(assembly, package, path)';

COMMENT ON INDEX "qti_views"."__canonical_3_ea_1_b_3558425_a_145_ix_package_qgmzwztr3j" IS 'btree index __canonical_3ea1b3558425a145(package, document)';

COMMENT ON INDEX "qti_views"."__canonical_884_ebd_162_cd_0_f_433_ix_package_c37a52xy3x" IS 'btree index __canonical_884ebd162cd0f433(package, variable)';

COMMENT ON INDEX "qti_views"."__canonical_931425_c_4_a_0_ee_0_a_80_ix_package_nlhrkv6mcd" IS 'btree index __canonical_931425c4a0ee0a80(package, document, root)';

COMMENT ON INDEX "qti_views"."__canonical_931425_c_4_a_0_ee_0_a_80_ix_package_z5aekjvumf" IS 'btree index __canonical_931425c4a0ee0a80(package, path, string)';

COMMENT ON INDEX "qti_views"."__canonical_f_861_ff_98_aa_7_e_6124_ix_package_ptg2f3so24" IS 'btree index __canonical_f861ff98aa7e6124(package, assembly, attribute, path, start)';

COMMENT ON INDEX "qti_views"."__canonical_f_861_ff_98_aa_7_e_6124_ix_package_j2hs6ukugs" IS 'btree index __canonical_f861ff98aa7e6124(package, attribute)';
