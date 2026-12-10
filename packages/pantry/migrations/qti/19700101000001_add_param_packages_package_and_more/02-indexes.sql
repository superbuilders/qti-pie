-- grizzle: no-transaction

DROP INDEX CONCURRENTLY IF EXISTS "qti"."__interaction_attribute_ix_kind_name_package_value_pzuy7nfttt";

CREATE INDEX CONCURRENTLY "__interaction_attribute_ix_kind_name_package_value_pzuy7nfttt" ON "qti"."interaction_attribute" USING btree ("kind", "name", "package", "value_digest");

DROP INDEX CONCURRENTLY IF EXISTS "qti"."__package_item_ref_ix_item_package_package_ga5ljet4ev";

CREATE INDEX CONCURRENTLY "__package_item_ref_ix_item_package_package_ga5ljet4ev" ON "qti"."package_item_ref" USING btree ("item_package", "package");

COMMENT ON INDEX "qti"."__interaction_attribute_ix_kind_name_package_value_pzuy7nfttt" IS 'btree index InteractionAttribute(kind, name, package, valueDigest), value filtered beside it, not indexed: no byte bound fits the entry';

COMMENT ON INDEX "qti"."__package_item_ref_ix_item_package_package_ga5ljet4ev" IS 'btree index PackageItemRef(itemPackage, package)';
