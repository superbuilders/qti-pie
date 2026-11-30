ALTER TABLE "checks"."__ledger"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "folder" SET STATISTICS 0,
  ALTER COLUMN "ordinal" SET STATISTICS 0,
  ALTER COLUMN "file" SET STATISTICS 0,
  ALTER COLUMN "source" SET STATISTICS 0,
  ALTER COLUMN "target" SET STATISTICS 0,
  ALTER COLUMN "files" SET STATISTICS 0,
  ALTER COLUMN "digest" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'folder'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'folder'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.5'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__ledger'::"pg_catalog"."text", COLUMN = 'folder'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'ordinal'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'ordinal'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__ledger'::"pg_catalog"."text", COLUMN = 'ordinal'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'file'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'file'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__ledger'::"pg_catalog"."text", COLUMN = 'file'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'source'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'source'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__ledger'::"pg_catalog"."text", COLUMN = 'source'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'target'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'target'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__ledger'::"pg_catalog"."text", COLUMN = 'target'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'files'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'files'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__ledger'::"pg_catalog"."text", COLUMN = 'files'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__ledger'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__ledger'::"pg_catalog"."text", COLUMN = 'digest'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."__drift_proofs"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "object" SET STATISTICS 0,
  ALTER COLUMN "ddl" SET STATISTICS 0,
  ALTER COLUMN "description" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__drift_proofs'::"pg_catalog"."text", 'object'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__drift_proofs'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'object'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-1'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__drift_proofs'::"pg_catalog"."text", COLUMN = 'object'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__drift_proofs'::"pg_catalog"."text", 'ddl'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__drift_proofs'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'ddl'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__drift_proofs'::"pg_catalog"."text", COLUMN = 'ddl'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", '__drift_proofs'::"pg_catalog"."text", 'description'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", '__drift_proofs'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'description'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = '__drift_proofs'::"pg_catalog"."text", COLUMN = 'description'::"pg_catalog"."text"; END IF;
END
$$;

CREATE INDEX "__pull_ix_kind_store_source_niwvtyfh3q" ON "checks"."pull" USING btree ("kind", "store", "source");

CREATE INDEX "__pull_test_ix_digest_registry_test_r7csyhpbgw" ON "checks"."pull_test" USING btree ("digest", "registry", "test");

CREATE INDEX "__pull_test_ix_registry_source_store_vzhitqqv4n" ON "checks"."pull_test" USING btree ("registry", "source", "store");

CREATE INDEX "__pull_test_ix_store_test_source_p4vzsrmytn" ON "checks"."pull_test" USING btree ("store", "test", "source");

CREATE INDEX "__refused_record_ix_store_digest_source_pr42vtu6z5" ON "checks"."refused_record" USING btree ("store", "digest", "source");

ALTER TABLE "checks"."pull"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "kind" SET STATISTICS 0,
  ALTER COLUMN "registry" SET STATISTICS 0,
  ALTER COLUMN "source" SET STATISTICS 0,
  ALTER COLUMN "store" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'kind'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'kind'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull'::"pg_catalog"."text", COLUMN = 'kind'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'registry'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'registry'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull'::"pg_catalog"."text", COLUMN = 'registry'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'source'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'source'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull'::"pg_catalog"."text", COLUMN = 'source'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'store'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'store'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.5'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull'::"pg_catalog"."text", COLUMN = 'store'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."pull_done"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "source" SET STATISTICS 0,
  ALTER COLUMN "store" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull_done'::"pg_catalog"."text", 'source'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull_done'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'source'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text", COLUMN = 'source'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull_done'::"pg_catalog"."text", 'store'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull_done'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'store'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.5'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text", COLUMN = 'store'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."pull_test"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "digest" SET STATISTICS 0,
  ALTER COLUMN "registry" SET STATISTICS 0,
  ALTER COLUMN "source" SET STATISTICS 0,
  ALTER COLUMN "store" SET STATISTICS 0,
  ALTER COLUMN "test" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.5'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_test'::"pg_catalog"."text", COLUMN = 'digest'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'registry'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'registry'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.5'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_test'::"pg_catalog"."text", COLUMN = 'registry'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'source'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'source'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_test'::"pg_catalog"."text", COLUMN = 'source'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'store'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'store'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.25'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_test'::"pg_catalog"."text", COLUMN = 'store'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'test'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'pull_test'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'test'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_test'::"pg_catalog"."text", COLUMN = 'test'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."ran"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "check" SET STATISTICS 0,
  ALTER COLUMN "digest" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'ran'::"pg_catalog"."text", 'check'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'ran'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'check'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'ran'::"pg_catalog"."text", COLUMN = 'check'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'ran'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'ran'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.5'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'ran'::"pg_catalog"."text", COLUMN = 'digest'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."refusal"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "check" SET STATISTICS 0,
  ALTER COLUMN "code" SET STATISTICS 0,
  ALTER COLUMN "digest" SET STATISTICS 0,
  ALTER COLUMN "path" SET STATISTICS 0,
  ALTER COLUMN "why" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'check'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'check'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refusal'::"pg_catalog"."text", COLUMN = 'check'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'code'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'code'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refusal'::"pg_catalog"."text", COLUMN = 'code'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.5'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refusal'::"pg_catalog"."text", COLUMN = 'digest'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'path'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'path'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refusal'::"pg_catalog"."text", COLUMN = 'path'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'why'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refusal'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'why'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refusal'::"pg_catalog"."text", COLUMN = 'why'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."refused_record"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "identifier" SET STATISTICS 0,
  ALTER COLUMN "line" SET STATISTICS 0,
  ALTER COLUMN "source" SET STATISTICS 0,
  ALTER COLUMN "store" SET STATISTICS 0,
  ALTER COLUMN "digest" SET STATISTICS 0,
  ALTER COLUMN "reason" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'identifier'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'identifier'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refused_record'::"pg_catalog"."text", COLUMN = 'identifier'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'line'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'line'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refused_record'::"pg_catalog"."text", COLUMN = 'line'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'source'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'source'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refused_record'::"pg_catalog"."text", COLUMN = 'source'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'store'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'store'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-0.25'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refused_record'::"pg_catalog"."text", COLUMN = 'store'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refused_record'::"pg_catalog"."text", COLUMN = 'digest'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'reason'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'refused_record'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'reason'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'refused_record'::"pg_catalog"."text", COLUMN = 'reason'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."subject"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "digest" SET STATISTICS 0,
  ALTER COLUMN "registry" SET STATISTICS 0,
  ALTER COLUMN "test" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'subject'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'subject'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-1'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text", COLUMN = 'digest'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'subject'::"pg_catalog"."text", 'registry'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'subject'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'registry'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text", COLUMN = 'registry'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'subject'::"pg_catalog"."text", 'test'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'subject'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'test'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text", COLUMN = 'test'::"pg_catalog"."text"; END IF;
END
$$;

ALTER TABLE "checks"."subject_gate"
  SET (autovacuum_analyze_threshold = 2147483647, autovacuum_analyze_scale_factor = 100),
  ALTER COLUMN "digest" SET STATISTICS 0,
  ALTER COLUMN "grade" SET STATISTICS 0;
DO $$
BEGIN
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'subject_gate'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'subject_gate'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'digest'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('-1'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject_gate'::"pg_catalog"."text", COLUMN = 'digest'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."pg_clear_attribute_stats"('checks'::"pg_catalog"."text", 'subject_gate'::"pg_catalog"."text", 'grade'::"pg_catalog"."text", false);
  IF NOT "pg_catalog"."pg_restore_attribute_stats"('schemaname'::"pg_catalog"."text", 'checks'::"pg_catalog"."text", 'relname'::"pg_catalog"."text", 'subject_gate'::"pg_catalog"."text", 'attname'::"pg_catalog"."text", 'grade'::"pg_catalog"."text", 'inherited'::"pg_catalog"."text", false, 'n_distinct'::"pg_catalog"."text", ('2'::"pg_catalog"."text")::real) THEN RAISE EXCEPTION 'a declared statistic was not restored' USING ERRCODE = 'internal_error'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject_gate'::"pg_catalog"."text", COLUMN = 'grade'::"pg_catalog"."text"; END IF;
END
$$;
