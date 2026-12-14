CREATE INDEX "__document_reference_ix_package_path_scope_6kdvux6tgh" ON "qti"."document_reference" USING btree ("package", "path", "scope");

CREATE INDEX "__interaction_ix_package_path_kind_tqw32oupgu" ON "qti"."interaction" USING btree ("package", "path", "kind");

CREATE INDEX "__test_member_ix_document_item_package_dnu2djfc5m" ON "qti"."test_member" USING btree ("document", "item_package");

CREATE INDEX "__typed_declaration_name_ix_package_path_base_type_raayld66ck" ON "qti"."typed_declaration_name" USING btree ("package", "path", "base_type");

CREATE INDEX "__item_ref_trait_item_ix_document_item_package_tsenwf24z2" ON "qti_traits"."__stored_ub2ta2fhfi" USING btree ("document", "item_package", "trait");

CREATE INDEX "__live_entry_ix_kind_created_at_ordinal_identifier_o56myqfpgk" ON "timeback"."__stored_kdx3oittoi" USING btree ("kind", "created_at", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__live_entry_ix_kind_identifier_at_g4rkv4jflj" ON "timeback"."__stored_kdx3oittoi" USING btree ("kind", "identifier", "at");

CREATE INDEX "__live_entry_ix_kind_title_order_ordinal_identifier_lmvlcjdaqw" ON "timeback"."__stored_kdx3oittoi" USING btree ("kind", "title_order", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__live_entry_ix_kind_updated_at_ordinal_identifier_3rhyqm7pwu" ON "timeback"."__stored_kdx3oittoi" USING btree ("kind", "updated_at", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__live_facet_ix_at_created_at_facet_identifier_kind_h6af6653vb" ON "timeback_lists"."__stored_pg4wshu53i" USING btree ("at", "created_at", "facet", "identifier", "kind", "ordinal", "title_order", "updated_at");

CREATE INDEX "__live_facet_ix_facet_kind_value_value_digest_5kzrk7wxun" ON "timeback_lists"."__stored_pg4wshu53i" USING btree ("facet", "kind", "value", "value_digest", "created_at", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__live_facet_ix_facet_kind_value_value_digest_7azjrpggyl" ON "timeback_lists"."__stored_pg4wshu53i" USING btree ("facet", "kind", "value", "value_digest", "identifier");

CREATE INDEX "__live_facet_ix_facet_kind_value_value_digest_3h3qgzskkb" ON "timeback_lists"."__stored_pg4wshu53i" USING btree ("facet", "kind", "value", "value_digest", "ordinal", "identifier");

CREATE INDEX "__live_facet_ix_facet_kind_value_value_digest_y5e7mvopn7" ON "timeback_lists"."__stored_pg4wshu53i" USING btree ("facet", "kind", "value", "value_digest", "updated_at", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__live_facet_ix_facet_kind_value_digest_title_order_pil7lkv5rj" ON "timeback_lists"."__stored_pg4wshu53i" USING btree ("facet", "kind", "value_digest", "title_order", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__live_owner_ix_kind_owner_owner_digest_created_at_hnvs5v7f45" ON "timeback_lists"."__stored_yn4lqvjkqo" USING btree ("kind", "owner", "owner_digest", "created_at", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__live_owner_ix_kind_owner_owner_digest_identifier_pqx4hrlt6i" ON "timeback_lists"."__stored_yn4lqvjkqo" USING btree ("kind", "owner", "owner_digest", "identifier");

CREATE INDEX "__live_owner_ix_kind_owner_owner_digest_ordinal_ftpdd32tsz" ON "timeback_lists"."__stored_yn4lqvjkqo" USING btree ("kind", "owner", "owner_digest", "ordinal", "identifier");

CREATE INDEX "__live_owner_ix_kind_owner_owner_digest_title_order_d6ikungtwk" ON "timeback_lists"."__stored_yn4lqvjkqo" USING btree ("kind", "owner", "owner_digest", "title_order", "ordinal" DESC);

CREATE INDEX "__live_owner_ix_kind_owner_owner_digest_updated_at_fjvfi3jeox" ON "timeback_lists"."__stored_yn4lqvjkqo" USING btree ("kind", "owner", "owner_digest", "updated_at", "ordinal" DESC, "identifier" DESC);

CREATE INDEX "__choice_rename_ix_identifier_kind_number_response_w3ochvm4rj" ON "timeback_stored"."choice_rename" USING btree ("identifier", "kind", "number", "response");

CREATE INDEX "__document_change_ix_identifier_kind_standing_5xasgosesq" ON "timeback_stored"."document_change" USING btree ("identifier", "kind", "standing", "version");

CREATE INDEX "__document_owner_ix_identifier_kind_owner_25eic6pg6h" ON "timeback_stored"."document_owner" USING btree ("identifier", "kind", "owner");

CREATE INDEX "__document_version_ix_identifier_kind_seq_number_zghs2ecu2d" ON "timeback_stored"."document_version" USING btree ("identifier", "kind", "seq", "number");

CREATE INDEX "__feedback_question_ix_question_id_type_fkg7fgnkrf" ON "timeback_stored"."feedback_question" USING btree ("question_id", "type");

CREATE INDEX "__metadata_facet_ix_identifier_kind_facet_value_zi3m4eyghs" ON "timeback_stored"."metadata_facet" USING btree ("identifier", "kind", "facet", "value");

CREATE INDEX "__metadata_string_ix_kind_depth_path_value_digest_hlq2mwrcac" ON "timeback_stored"."metadata_string" USING btree ("kind", "depth", "path", "value_digest", "identifier");

CREATE INDEX "__reference_target_ix_identifier_kind_ref_kind_lsibpqqv5e" ON "timeback_stored"."reference_target" USING btree ("identifier", "kind", "ref_kind");

CREATE INDEX "__reference_target_ix_kind_package_path_ref_kind_buumi57bwk" ON "timeback_stored"."reference_target" USING btree ("kind", "package", "path", "ref_kind", "identifier");

CREATE INDEX "__version_document_ix_package_path_62wmqowa63" ON "timeback_stored"."version_document" USING btree ("package", "path");

CREATE INDEX "__version_item_type_ix_identifier_kind_item_type_uda225ufqg" ON "timeback_stored"."version_item_type" USING btree ("identifier", "kind", "item_type");

COMMENT ON INDEX "qti"."__document_reference_ix_package_path_scope_6kdvux6tgh" IS 'btree index DocumentReference(package, path, scope)';

COMMENT ON INDEX "qti"."__interaction_ix_package_path_kind_tqw32oupgu" IS 'btree index Interaction(package, path, kind)';

COMMENT ON INDEX "qti"."__test_member_ix_document_item_package_dnu2djfc5m" IS 'btree index TestMember(document, itemPackage)';

COMMENT ON INDEX "qti"."__typed_declaration_name_ix_package_path_base_type_raayld66ck" IS 'btree index TypedDeclarationName(package, path, baseType)';

COMMENT ON INDEX "qti_traits"."__item_ref_trait_item_ix_document_item_package_tsenwf24z2" IS 'btree index ItemRefTraitItem(document, itemPackage, trait)';

COMMENT ON INDEX "timeback"."__live_entry_ix_kind_created_at_ordinal_identifier_o56myqfpgk" IS 'btree index LiveEntry(kind, createdAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback"."__live_entry_ix_kind_identifier_at_g4rkv4jflj" IS 'btree index LiveEntry(kind, identifier, at)';

COMMENT ON INDEX "timeback"."__live_entry_ix_kind_title_order_ordinal_identifier_lmvlcjdaqw" IS 'btree index LiveEntry(kind, titleOrder, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback"."__live_entry_ix_kind_updated_at_ordinal_identifier_3rhyqm7pwu" IS 'btree index LiveEntry(kind, updatedAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback_lists"."__live_facet_ix_at_created_at_facet_identifier_kind_h6af6653vb" IS 'btree index LiveFacet(at, createdAt, facet, identifier, kind, ordinal, titleOrder, updatedAt), titleFolded filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "timeback_lists"."__live_facet_ix_facet_kind_value_value_digest_5kzrk7wxun" IS 'btree index LiveFacet(facet, kind, value, valueDigest, createdAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback_lists"."__live_facet_ix_facet_kind_value_value_digest_7azjrpggyl" IS 'btree index LiveFacet(facet, kind, value, valueDigest, identifier)';

COMMENT ON INDEX "timeback_lists"."__live_facet_ix_facet_kind_value_value_digest_3h3qgzskkb" IS 'btree index LiveFacet(facet, kind, value, valueDigest, ordinal, identifier), titleOrder filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "timeback_lists"."__live_facet_ix_facet_kind_value_value_digest_y5e7mvopn7" IS 'btree index LiveFacet(facet, kind, value, valueDigest, updatedAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback_lists"."__live_facet_ix_facet_kind_value_digest_title_order_pil7lkv5rj" IS 'btree index LiveFacet(facet, kind, valueDigest, titleOrder, ordinal desc, identifier desc), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "timeback_lists"."__live_owner_ix_kind_owner_owner_digest_created_at_hnvs5v7f45" IS 'btree index LiveOwner(kind, owner, ownerDigest, createdAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback_lists"."__live_owner_ix_kind_owner_owner_digest_identifier_pqx4hrlt6i" IS 'btree index LiveOwner(kind, owner, ownerDigest, identifier)';

COMMENT ON INDEX "timeback_lists"."__live_owner_ix_kind_owner_owner_digest_ordinal_ftpdd32tsz" IS 'btree index LiveOwner(kind, owner, ownerDigest, ordinal, identifier), titleOrder filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "timeback_lists"."__live_owner_ix_kind_owner_owner_digest_title_order_d6ikungtwk" IS 'btree index LiveOwner(kind, owner, ownerDigest, titleOrder, ordinal desc), identifier filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "timeback_lists"."__live_owner_ix_kind_owner_owner_digest_updated_at_fjvfi3jeox" IS 'btree index LiveOwner(kind, owner, ownerDigest, updatedAt, ordinal desc, identifier desc)';

COMMENT ON INDEX "timeback_stored"."__choice_rename_ix_identifier_kind_number_response_w3ochvm4rj" IS 'btree index ChoiceRename(identifier, kind, number, response)';

COMMENT ON INDEX "timeback_stored"."__document_change_ix_identifier_kind_standing_5xasgosesq" IS 'btree index DocumentChange(identifier, kind, standing, version)';

COMMENT ON INDEX "timeback_stored"."__document_owner_ix_identifier_kind_owner_25eic6pg6h" IS 'btree index DocumentOwner(identifier, kind, owner)';

COMMENT ON INDEX "timeback_stored"."__document_version_ix_identifier_kind_seq_number_zghs2ecu2d" IS 'btree index DocumentVersion(identifier, kind, seq, number)';

COMMENT ON INDEX "timeback_stored"."__feedback_question_ix_question_id_type_fkg7fgnkrf" IS 'btree index FeedbackQuestion(questionId, type)';

COMMENT ON INDEX "timeback_stored"."__metadata_facet_ix_identifier_kind_facet_value_zi3m4eyghs" IS 'btree index MetadataFacet(identifier, kind, facet, value)';

COMMENT ON INDEX "timeback_stored"."__metadata_string_ix_kind_depth_path_value_digest_hlq2mwrcac" IS 'btree index MetadataString(kind, depth, path, valueDigest, identifier), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "timeback_stored"."__reference_target_ix_identifier_kind_ref_kind_lsibpqqv5e" IS 'btree index ReferenceTarget(identifier, kind, refKind)';

COMMENT ON INDEX "timeback_stored"."__reference_target_ix_kind_package_path_ref_kind_buumi57bwk" IS 'btree index ReferenceTarget(kind, package, path, refKind, identifier)';

COMMENT ON INDEX "timeback_stored"."__version_document_ix_package_path_62wmqowa63" IS 'btree index VersionDocument(package, path)';

COMMENT ON INDEX "timeback_stored"."__version_item_type_ix_identifier_kind_item_type_uda225ufqg" IS 'btree index VersionItemType(identifier, kind, itemType)';
