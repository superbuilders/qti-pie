CREATE INDEX "__pull_test_ix_digest_registry_test_r7csyhpbgw" ON "checks"."pull_test" USING btree ("digest", "registry", "test");

CREATE INDEX "__pull_test_ix_registry_source_store_vzhitqqv4n" ON "checks"."pull_test" USING btree ("registry", "source", "store");

CREATE INDEX "__pull_test_ix_store_test_source_p4vzsrmytn" ON "checks"."pull_test" USING btree ("store", "test", "source");

CREATE INDEX "__refused_record_ix_store_digest_source_pr42vtu6z5" ON "checks"."refused_record" USING btree ("store", "digest", "source");

COMMENT ON INDEX "checks"."__pull_test_ix_digest_registry_test_r7csyhpbgw" IS 'btree index PullTest(digest, registry, test)';

COMMENT ON INDEX "checks"."__pull_test_ix_registry_source_store_vzhitqqv4n" IS 'btree index PullTest(registry, source, store)';

COMMENT ON INDEX "checks"."__pull_test_ix_store_test_source_p4vzsrmytn" IS 'btree index PullTest(store, test, source)';

COMMENT ON INDEX "checks"."__refused_record_ix_store_digest_source_pr42vtu6z5" IS 'btree index RefusedRecord(store, digest, source)';
