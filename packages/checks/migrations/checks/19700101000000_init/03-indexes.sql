CREATE INDEX "__pull_ix_kind_store_source_niwvtyfh3q" ON "checks"."pull" USING btree ("kind", "store", "source");

CREATE INDEX "__pull_test_ix_digest_registry_test_r7csyhpbgw" ON "checks"."pull_test" USING btree ("digest", "registry", "test");

CREATE INDEX "__pull_test_ix_registry_source_store_vzhitqqv4n" ON "checks"."pull_test" USING btree ("registry", "source", "store");

CREATE INDEX "__pull_test_ix_store_test_j3pgshl3i6" ON "checks"."pull_test" USING btree ("store", "test");

CREATE INDEX "__refused_record_ix_store_digest_q6lcyimxrk" ON "checks"."refused_record" USING btree ("store", "digest");

COMMENT ON INDEX "checks"."__pull_ix_kind_store_source_niwvtyfh3q" IS 'btree index Pull(kind, store, source)';

COMMENT ON INDEX "checks"."__pull_test_ix_digest_registry_test_r7csyhpbgw" IS 'btree index PullTest(digest, registry, test)';

COMMENT ON INDEX "checks"."__pull_test_ix_registry_source_store_vzhitqqv4n" IS 'btree index PullTest(registry, source, store)';

COMMENT ON INDEX "checks"."__pull_test_ix_store_test_j3pgshl3i6" IS 'btree index PullTest(store, test)';

COMMENT ON INDEX "checks"."__refused_record_ix_store_digest_q6lcyimxrk" IS 'btree index RefusedRecord(store, digest)';
