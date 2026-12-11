CREATE INDEX "__custom_operator_call_ix_class_name_package_path_xlnsrrykv5" ON "qti"."custom_operator_call" USING btree ("class_name", "package", "path");

CREATE INDEX "__document_reference_ix_package_scope_hdnul6vryw" ON "qti"."document_reference" USING btree ("package", "scope");

CREATE INDEX "__interaction_ix_package_path_kind_tqw32oupgu" ON "qti"."interaction" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_document_item_package_dnu2djfc5m" ON "qti"."test_member" USING btree ("document", "item_package");

CREATE INDEX "__typed_declaration_name_ix_package_path_base_type_raayld66ck" ON "qti"."typed_declaration_name" USING btree ("package", "path", "base_type");

CREATE INDEX "__item_ref_trait_item_ix_document_item_package_tsenwf24z2" ON "qti_traits"."__stored_4nlw2ykxps" USING btree ("document", "item_package", "trait");

CREATE INDEX "__json_slot_ix_extractor_fill_xml_xtmf2xv7r7" ON "timeback_stored"."json_slot" USING btree ("extractor", "fill", "xml");

CREATE INDEX "__metadata_string_ix_kind_depth_path_value_digest_bnwfhod5ce" ON "timeback_stored"."metadata_string" USING btree ("kind", "depth", "path", "value_digest");

CREATE INDEX "__reference_target_ix_kind_package_path_iova4aa3jj" ON "timeback_stored"."reference_target" USING btree ("kind", "package", "path");

CREATE INDEX "__version_document_ix_body_digest_dvx4ngimha" ON "timeback_stored"."version_document" USING btree ("body_digest");

CREATE INDEX "__version_document_ix_digest_extractor_heqkl5pmbo" ON "timeback_stored"."version_document" USING btree ("digest", "extractor");

CREATE INDEX "__version_document_ix_package_path_62wmqowa63" ON "timeback_stored"."version_document" USING btree ("package", "path");

CREATE INDEX "__xml_slot_ix_extractor_fill_xml_6gq5octfkw" ON "timeback_stored"."xml_slot" USING btree ("extractor", "fill", "xml");

COMMENT ON INDEX "qti"."__custom_operator_call_ix_class_name_package_path_xlnsrrykv5" IS 'btree index CustomOperatorCall(className, package, path)';

COMMENT ON INDEX "qti"."__document_reference_ix_package_scope_hdnul6vryw" IS 'btree index DocumentReference(package, scope)';

COMMENT ON INDEX "qti"."__interaction_ix_package_path_kind_tqw32oupgu" IS 'btree index Interaction(package, path, kind)';

COMMENT ON INDEX "qti"."__test_member_ix_document_item_package_dnu2djfc5m" IS 'btree index TestMember(document, itemPackage)';

COMMENT ON INDEX "qti"."__typed_declaration_name_ix_package_path_base_type_raayld66ck" IS 'btree index TypedDeclarationName(package, path, baseType)';

COMMENT ON INDEX "qti_traits"."__item_ref_trait_item_ix_document_item_package_tsenwf24z2" IS 'btree index ItemRefTraitItem(document, itemPackage, trait)';

COMMENT ON INDEX "timeback_stored"."__json_slot_ix_extractor_fill_xml_xtmf2xv7r7" IS 'btree index JsonSlot(extractor, fill, xml)';

COMMENT ON INDEX "timeback_stored"."__metadata_string_ix_kind_depth_path_value_digest_bnwfhod5ce" IS 'btree index MetadataString(kind, depth, path, valueDigest)';

COMMENT ON INDEX "timeback_stored"."__reference_target_ix_kind_package_path_iova4aa3jj" IS 'btree index ReferenceTarget(kind, package, path)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_body_digest_dvx4ngimha" IS 'btree index VersionDocument(bodyDigest)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_digest_extractor_heqkl5pmbo" IS 'btree index VersionDocument(digest, extractor)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_package_path_62wmqowa63" IS 'btree index VersionDocument(package, path)';

COMMENT ON INDEX "timeback_stored"."__xml_slot_ix_extractor_fill_xml_6gq5octfkw" IS 'btree index XmlSlot(extractor, fill, xml)';
