CREATE INDEX "__pull_ix_kind_store_source_niwvtyfh3q" ON "checks"."pull" USING btree ("kind", "store", "source");

CREATE INDEX "__pull_test_ix_digest_registry_test_r7csyhpbgw" ON "checks"."pull_test" USING btree ("digest", "registry", "test");

CREATE INDEX "__pull_test_ix_registry_source_store_vzhitqqv4n" ON "checks"."pull_test" USING btree ("registry", "source", "store");

CREATE INDEX "__pull_test_ix_store_test_source_p4vzsrmytn" ON "checks"."pull_test" USING btree ("store", "test", "source");

CREATE INDEX "__refused_record_ix_store_digest_source_pr42vtu6z5" ON "checks"."refused_record" USING btree ("store", "digest", "source");
