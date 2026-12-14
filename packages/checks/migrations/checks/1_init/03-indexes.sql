CREATE INDEX "__pull_test_ix_registry_source_store_vzhitqqv4n" ON "checks_checks"."pull_test" USING btree ("registry", "source", "store");

CREATE INDEX "__pull_test_ix_store_test_source_p4vzsrmytn" ON "checks_checks"."pull_test" USING btree ("store", "test", "source");

CREATE INDEX "__refused_record_ix_store_digest_source_pr42vtu6z5" ON "checks_checks"."refused_record" USING btree ("store", "digest", "source");

COMMENT ON INDEX "checks_checks"."__pull_test_ix_registry_source_store_vzhitqqv4n" IS 'btree index PullTest(registry, source, store)';

COMMENT ON INDEX "checks_checks"."__pull_test_ix_store_test_source_p4vzsrmytn" IS 'btree index PullTest(store, test, source)';

COMMENT ON INDEX "checks_checks"."__refused_record_ix_store_digest_source_pr42vtu6z5" IS 'btree index RefusedRecord(store, digest, source)';
