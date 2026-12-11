CREATE INDEX "__adaptive_pool_item_ix_package_path_section_qjl4n45qfj" ON "qti"."adaptive_pool_item" USING btree ("package", "path", "section");

CREATE INDEX "__choice_ix_interaction_package_path_response_rtzr62szj6" ON "qti"."choice" USING btree ("interaction", "package", "path", "response_identifier");

CREATE INDEX "__custom_operator_operand_ix_operator_path_package_ycxymuhsef" ON "qti"."custom_operator_operand" USING btree ("operator", "path", "__package_mfjfdqwktg", "__pred_rank_4vfdvfjxwp");

CREATE INDEX "__digital_material_ix_package_target_fxf3q5gqi3" ON "qti"."digital_material" USING btree ("package", "target");

CREATE INDEX "__document_ix_digest_haxseklww4" ON "qti"."document" USING btree ("digest");

CREATE INDEX "__document_reference_ix_package_scope_hdnul6vryw" ON "qti"."document_reference" USING btree ("package", "scope");

CREATE INDEX "__foreign_prefixed_read_ix_document_identifier_item_vzee5bobhc" ON "qti"."foreign_prefixed_read" USING btree ("document", "identifier", "item_package");

CREATE INDEX "__foreign_prefixed_read_ix_document_item_package_4ytjebp7kb" ON "qti"."foreign_prefixed_read" USING btree ("document", "item_package", "member", "package", "path");

CREATE INDEX "__interaction_ix_package_path_kind_tqw32oupgu" ON "qti"."interaction" USING btree ("package", "path", "kind");

CREATE INDEX "__item_ref_section_ix_identifier_package_path_o7tkgw5o2e" ON "qti"."item_ref_section" USING btree ("identifier", "package", "path", "section");

CREATE INDEX "__media_reference_ix_package_target_t7qbxgsvfz" ON "qti"."media_reference" USING btree ("package", "target");

CREATE INDEX "__package_manifest_ix_digest_dy6ktwxraf" ON "qti"."package_manifest" USING btree ("digest");

CREATE INDEX "__packaged_reference_ix_package_target_target_root_d6o7xuvc6z" ON "qti"."packaged_reference" USING btree ("package", "target", "target_root");

CREATE INDEX "__rubric_block_view_ix_package_path_scope_aujsqjmnic" ON "qti"."rubric_block_view" USING btree ("package", "path", "scope");

CREATE INDEX "__section_ix_package_part_path_nbzxkdrpoe" ON "qti"."section" USING btree ("package", "part", "path");

CREATE INDEX "__subsection_ix_package_parent_path_rff2i7ozkp" ON "qti"."subsection" USING btree ("package", "parent", "path");

CREATE INDEX "__test_member_ix_document_item_package_root_kmuzhfjuf7" ON "qti"."test_member" USING btree ("document", "item_package", "root");

CREATE INDEX "__test_member_ix_package_part_path_section_57n3wvsv3w" ON "qti"."test_member" USING btree ("package", "part", "path", "section");

CREATE INDEX "__test_member_ix_path_package_4_niaq_2_gkuk_pred_k_vrhynt3ijh" ON "qti"."test_member" USING btree ("path", "__package_4niaq2gkuk", "__pred_k_og7hj4mata");

CREATE INDEX "__test_part_ix_path_package_d_76_bdvvcwx_pred_wawwmr6nbr" ON "qti"."test_part" USING btree ("path", "__package_d76bdvvcwx", "__pred_ordinal_e545zctcav");

CREATE INDEX "__typed_declaration_name_ix_package_path_base_type_raayld66ck" ON "qti"."typed_declaration_name" USING btree ("package", "path", "base_type");

CREATE INDEX "__item_ref_trait_item_ix_document_item_package_tsenwf24z2" ON "qti_traits"."__stored_4nlw2ykxps" USING btree ("document", "item_package", "trait");

CREATE INDEX "__body_slot_ix_after_body_digest_pred_place_py_3_ks_xltimif3um" ON "timeback_stored"."body_slot" USING btree ("after", "body_digest", "__pred_place_py3ks2odc7");

CREATE INDEX "__body_slot_ix_slots_units_body_digest_wifin4fb45" ON "timeback_stored"."body_slot" USING btree ("slots", "units", "body_digest");

CREATE INDEX "__document_change_ix_identifier_kind_pred_seq_jrs_f4q3uirwbl" ON "timeback_stored"."document_change" USING btree ("identifier", "kind", "__pred_seq_jrs27cqvku");

CREATE INDEX "__document_change_ix_identifier_kind_version_csk355milm" ON "timeback_stored"."document_change" USING btree ("identifier", "kind", "version");

CREATE INDEX "__document_change_ix_source_floor_7_r_5_lu_6_i_4_m_4k2gfejzzt" ON "timeback_stored"."document_change" USING btree ("source", "__floor_7r5lu6i4m5");

CREATE INDEX "__document_version_ix_identifier_kind_pred_number_alpdhpbycb" ON "timeback_stored"."document_version" USING btree ("identifier", "kind", "__pred_number_paviinjjsj");

CREATE INDEX "__document_version_ix_identifier_kind_seq_ak6y7al6il" ON "timeback_stored"."document_version" USING btree ("identifier", "kind", "seq");

CREATE INDEX "__json_ref_slot_ix_after_extractor_xml_pred_place_qurv2dgowl" ON "timeback_stored"."json_ref_slot" USING btree ("after", "extractor", "xml", "__pred_place_py3ks2odc7");

CREATE INDEX "__json_ref_slot_ix_slots_units_extractor_xml_jpg3564cjn" ON "timeback_stored"."json_ref_slot" USING btree ("slots", "units", "extractor", "xml");

CREATE INDEX "__json_slot_ix_after_extractor_xml_pred_place_py_3_muxwwevlez" ON "timeback_stored"."json_slot" USING btree ("after", "extractor", "xml", "__pred_place_py3ks2odc7");

CREATE INDEX "__json_slot_ix_slots_units_extractor_xml_7vxpvodoz4" ON "timeback_stored"."json_slot" USING btree ("slots", "units", "extractor", "xml");

CREATE INDEX "__json_slot_ix_target_extractor_xml_73cdc7fdho" ON "timeback_stored"."json_slot" USING btree ("target", "extractor", "xml");

CREATE INDEX "__metadata_string_ix_kind_depth_path_value_digest_bnwfhod5ce" ON "timeback_stored"."metadata_string" USING btree ("kind", "depth", "path", "value_digest");

CREATE INDEX "__reference_target_ix_kind_package_path_iova4aa3jj" ON "timeback_stored"."reference_target" USING btree ("kind", "package", "path");

CREATE INDEX "__version_body_ix_body_digest_6tbrvs6cx2" ON "timeback_stored"."version_body" USING btree ("body_digest");

CREATE INDEX "__version_document_ix_digest_extractor_kind_name_h7t7kksnwz" ON "timeback_stored"."version_document" USING btree ("digest", "extractor", "kind", "name", "package", "path");

CREATE INDEX "__version_document_ix_identifier_kind_name_khgrvtygor" ON "timeback_stored"."version_document" USING btree ("identifier", "kind", "name");

CREATE INDEX "__version_document_ix_package_path_62wmqowa63" ON "timeback_stored"."version_document" USING btree ("package", "path");

CREATE INDEX "__xml_ref_slot_ix_after_extractor_xml_pred_place_py_krvkrvwpds" ON "timeback_stored"."xml_ref_slot" USING btree ("after", "extractor", "xml", "__pred_place_py3ks2odc7");

CREATE INDEX "__xml_ref_slot_ix_slots_extractor_xml_notadpvvye" ON "timeback_stored"."xml_ref_slot" USING btree ("slots", "extractor", "xml");

CREATE INDEX "__xml_ref_slot_ix_units_xml_x76mezb2eb" ON "timeback_stored"."xml_ref_slot" USING btree ("units", "xml");

CREATE INDEX "__xml_slot_ix_after_extractor_xml_pred_place_py_3_tcldgi5mlt" ON "timeback_stored"."xml_slot" USING btree ("after", "extractor", "xml", "__pred_place_py3ks2odc7");

CREATE INDEX "__xml_slot_ix_slots_extractor_xml_y2yjmk7vfb" ON "timeback_stored"."xml_slot" USING btree ("slots", "extractor", "xml");

CREATE INDEX "__xml_slot_ix_target_extractor_xml_keqh4w7i33" ON "timeback_stored"."xml_slot" USING btree ("target", "extractor", "xml");

CREATE INDEX "__xml_slot_ix_units_xml_wtyz5ltlf7" ON "timeback_stored"."xml_slot" USING btree ("units", "xml");

COMMENT ON INDEX "qti"."__adaptive_pool_item_ix_package_path_section_qjl4n45qfj" IS 'btree index AdaptivePoolItem(package, path, section)';

COMMENT ON INDEX "qti"."__choice_ix_interaction_package_path_response_rtzr62szj6" IS 'btree index Choice(interaction, package, path, responseIdentifier)';

COMMENT ON INDEX "qti"."__custom_operator_operand_ix_operator_path_package_ycxymuhsef" IS 'btree index CustomOperatorOperand(operator, path, __package_mfjfdqwktg, __pred_rank_4vfdvfjxwp)';

COMMENT ON INDEX "qti"."__digital_material_ix_package_target_fxf3q5gqi3" IS 'btree index DigitalMaterial(package, target)';

COMMENT ON INDEX "qti"."__document_ix_digest_haxseklww4" IS 'btree index Document(digest)';

COMMENT ON INDEX "qti"."__document_reference_ix_package_scope_hdnul6vryw" IS 'btree index DocumentReference(package, scope)';

COMMENT ON INDEX "qti"."__foreign_prefixed_read_ix_document_identifier_item_vzee5bobhc" IS 'btree index ForeignPrefixedRead(document, identifier, itemPackage)';

COMMENT ON INDEX "qti"."__foreign_prefixed_read_ix_document_item_package_4ytjebp7kb" IS 'btree index ForeignPrefixedRead(document, itemPackage, member, package, path)';

COMMENT ON INDEX "qti"."__interaction_ix_package_path_kind_tqw32oupgu" IS 'btree index Interaction(package, path, kind)';

COMMENT ON INDEX "qti"."__item_ref_section_ix_identifier_package_path_o7tkgw5o2e" IS 'btree index ItemRefSection(identifier, package, path, section)';

COMMENT ON INDEX "qti"."__media_reference_ix_package_target_t7qbxgsvfz" IS 'btree index MediaReference(package, target)';

COMMENT ON INDEX "qti"."__package_manifest_ix_digest_dy6ktwxraf" IS 'btree index PackageManifest(digest)';

COMMENT ON INDEX "qti"."__packaged_reference_ix_package_target_target_root_d6o7xuvc6z" IS 'btree index PackagedReference(package, target, targetRoot)';

COMMENT ON INDEX "qti"."__rubric_block_view_ix_package_path_scope_aujsqjmnic" IS 'btree index RubricBlockView(package, path, scope)';

COMMENT ON INDEX "qti"."__section_ix_package_part_path_nbzxkdrpoe" IS 'btree index Section(package, part, path)';

COMMENT ON INDEX "qti"."__subsection_ix_package_parent_path_rff2i7ozkp" IS 'btree index Subsection(package, parent, path)';

COMMENT ON INDEX "qti"."__test_member_ix_document_item_package_root_kmuzhfjuf7" IS 'btree index TestMember(document, itemPackage, root)';

COMMENT ON INDEX "qti"."__test_member_ix_package_part_path_section_57n3wvsv3w" IS 'btree index TestMember(package, part, path, section)';

COMMENT ON INDEX "qti"."__test_member_ix_path_package_4_niaq_2_gkuk_pred_k_vrhynt3ijh" IS 'btree index TestMember(path, __package_4niaq2gkuk, __pred_k_og7hj4mata)';

COMMENT ON INDEX "qti"."__test_part_ix_path_package_d_76_bdvvcwx_pred_wawwmr6nbr" IS 'btree index TestPart(path, __package_d76bdvvcwx, __pred_ordinal_e545zctcav)';

COMMENT ON INDEX "qti"."__typed_declaration_name_ix_package_path_base_type_raayld66ck" IS 'btree index TypedDeclarationName(package, path, baseType)';

COMMENT ON INDEX "qti_traits"."__item_ref_trait_item_ix_document_item_package_tsenwf24z2" IS 'btree index ItemRefTraitItem(document, itemPackage, trait)';

COMMENT ON INDEX "timeback_stored"."__body_slot_ix_after_body_digest_pred_place_py_3_ks_xltimif3um" IS 'btree index BodySlot(after, bodyDigest, __pred_place_py3ks2odc7)';

COMMENT ON INDEX "timeback_stored"."__body_slot_ix_slots_units_body_digest_wifin4fb45" IS 'btree index BodySlot(slots, units, bodyDigest)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_pred_seq_jrs_f4q3uirwbl" IS 'btree index DocumentChange(identifier, kind, __pred_seq_jrs27cqvku)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_prior_5e23kd4khf" IS 'btree index DocumentChange(identifier, kind, prior)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_version_csk355milm" IS 'btree index DocumentChange(identifier, kind, version)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_source_floor_7_r_5_lu_6_i_4_m_4k2gfejzzt" IS 'btree index DocumentChange(source, __floor_7r5lu6i4m5)';

COMMENT ON INDEX "timeback_stored"."__document_version_ix_identifier_kind_pred_number_alpdhpbycb" IS 'btree index DocumentVersion(identifier, kind, __pred_number_paviinjjsj)';

COMMENT ON INDEX "timeback_stored"."__document_version_ix_identifier_kind_seq_ak6y7al6il" IS 'btree index DocumentVersion(identifier, kind, seq)';

COMMENT ON INDEX "timeback_stored"."__json_ref_slot_ix_after_extractor_xml_pred_place_qurv2dgowl" IS 'btree index JsonRefSlot(after, extractor, xml, __pred_place_py3ks2odc7)';

COMMENT ON INDEX "timeback_stored"."__json_ref_slot_ix_slots_units_extractor_xml_jpg3564cjn" IS 'btree index JsonRefSlot(slots, units, extractor, xml)';

COMMENT ON INDEX "timeback_stored"."__json_slot_ix_after_extractor_xml_pred_place_py_3_muxwwevlez" IS 'btree index JsonSlot(after, extractor, xml, __pred_place_py3ks2odc7)';

COMMENT ON INDEX "timeback_stored"."__json_slot_ix_slots_units_extractor_xml_7vxpvodoz4" IS 'btree index JsonSlot(slots, units, extractor, xml)';

COMMENT ON INDEX "timeback_stored"."__json_slot_ix_target_extractor_xml_73cdc7fdho" IS 'btree index JsonSlot(target, extractor, xml)';

COMMENT ON INDEX "timeback_stored"."__metadata_string_ix_kind_depth_path_value_digest_bnwfhod5ce" IS 'btree index MetadataString(kind, depth, path, valueDigest)';

COMMENT ON INDEX "timeback_stored"."__reference_target_ix_kind_package_path_iova4aa3jj" IS 'btree index ReferenceTarget(kind, package, path)';

COMMENT ON INDEX "timeback_stored"."__version_body_ix_body_digest_6tbrvs6cx2" IS 'btree index VersionBody(bodyDigest)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_digest_extractor_kind_name_h7t7kksnwz" IS 'btree index VersionDocument(digest, extractor, kind, name, package, path)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_identifier_kind_name_khgrvtygor" IS 'btree index VersionDocument(identifier, kind, name)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_package_path_62wmqowa63" IS 'btree index VersionDocument(package, path)';

COMMENT ON INDEX "timeback_stored"."__xml_ref_slot_ix_after_extractor_xml_pred_place_py_krvkrvwpds" IS 'btree index XmlRefSlot(after, extractor, xml, __pred_place_py3ks2odc7)';

COMMENT ON INDEX "timeback_stored"."__xml_ref_slot_ix_slots_extractor_xml_notadpvvye" IS 'btree index XmlRefSlot(slots, extractor, xml)';

COMMENT ON INDEX "timeback_stored"."__xml_ref_slot_ix_units_xml_x76mezb2eb" IS 'btree index XmlRefSlot(units, xml)';

COMMENT ON INDEX "timeback_stored"."__xml_slot_ix_after_extractor_xml_pred_place_py_3_tcldgi5mlt" IS 'btree index XmlSlot(after, extractor, xml, __pred_place_py3ks2odc7)';

COMMENT ON INDEX "timeback_stored"."__xml_slot_ix_slots_extractor_xml_y2yjmk7vfb" IS 'btree index XmlSlot(slots, extractor, xml)';

COMMENT ON INDEX "timeback_stored"."__xml_slot_ix_target_extractor_xml_keqh4w7i33" IS 'btree index XmlSlot(target, extractor, xml)';

COMMENT ON INDEX "timeback_stored"."__xml_slot_ix_units_xml_wtyz5ltlf7" IS 'btree index XmlSlot(units, xml)';
