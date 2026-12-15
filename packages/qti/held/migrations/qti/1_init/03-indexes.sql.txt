CREATE INDEX "__interaction_ix_package_path_kind_tqw32oupgu" ON "qti"."interaction" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_document_item_package_dnu2djfc5m" ON "qti"."test_member" USING btree ("document", "item_package");

CREATE INDEX "__typed_declaration_name_ix_package_path_base_type_raayld66ck" ON "qti"."typed_declaration_name" USING btree ("package", "path", "base_type");

CREATE INDEX "__item_ref_trait_item_ix_document_item_package_tsenwf24z2" ON "qti_traits"."__stored_ub2ta2fhfi" USING btree ("document", "item_package", "trait");

COMMENT ON INDEX "qti"."__interaction_ix_package_path_kind_tqw32oupgu" IS 'btree index Interaction(package, path, kind)';

COMMENT ON INDEX "qti"."__test_member_ix_document_item_package_dnu2djfc5m" IS 'btree index TestMember(document, itemPackage)';

COMMENT ON INDEX "qti"."__typed_declaration_name_ix_package_path_base_type_raayld66ck" IS 'btree index TypedDeclarationName(package, path, baseType)';

COMMENT ON INDEX "qti_traits"."__item_ref_trait_item_ix_document_item_package_tsenwf24z2" IS 'btree index ItemRefTraitItem(document, itemPackage, trait)';
