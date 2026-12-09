CREATE TABLE "checks"."pull" (
  "kind" "checks"."pull_kind" NOT NULL,
  "registry" "checks"."__sha256" NOT NULL,
  "source" "checks"."__domain_azhscbpabj" NOT NULL,
  "store" "checks"."__text_sg6rzm6gb5" NOT NULL,
  CONSTRAINT "__pull_pk_n7ucsbbm5f" PRIMARY KEY ("store", "source"),
  CONSTRAINT "__pull_key_store_source_registry_blpzykkl7o" UNIQUE NULLS DISTINCT ("store", "source", "registry")
);

CREATE TABLE "checks"."pull_done" (
  "refused" "checks"."__domain_azhscbpabj" NOT NULL,
  "source" "checks"."__domain_azhscbpabj" NOT NULL,
  "store" "checks"."__text_sg6rzm6gb5" NOT NULL,
  "tests" "checks"."__domain_azhscbpabj" NOT NULL,
  CONSTRAINT "__pull_done_pk_kqgpgnkvvk" PRIMARY KEY ("store", "source")
);

CREATE TABLE "checks"."pull_test" (
  "digest" "checks"."__sha256" NOT NULL,
  "registry" "checks"."__sha256" NOT NULL,
  "source" "checks"."__domain_azhscbpabj" NOT NULL,
  "store" "checks"."__text_sg6rzm6gb5" NOT NULL,
  "test" "checks"."__text_dnkyev2flm" NOT NULL,
  CONSTRAINT "__pull_test_pk_y46ake5hmw" PRIMARY KEY ("store", "source", "test")
);

CREATE TABLE "checks"."ran" (
  "check" "checks"."check" NOT NULL,
  "digest" "checks"."__sha256" NOT NULL,
  CONSTRAINT "__ran_pk_gnb3r5gpku" PRIMARY KEY ("digest", "check")
);

CREATE TABLE "checks"."refusal" (
  "check" "checks"."check" NOT NULL,
  "code" "checks"."code" NOT NULL,
  "digest" "checks"."__sha256" NOT NULL,
  "path" "checks"."__text_ptbuuwsap2" NOT NULL,
  "why" "checks"."__text_4f7z5e2bd6" NOT NULL,
  CONSTRAINT "__refusal_pk_y3oullttyc" PRIMARY KEY ("digest", "check", "code", "path"),
  CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" CHECK (("checks"."__row_mz2kenomjq"("check", "code")) IS TRUE)
);

CREATE TABLE "checks"."refused_record" (
  "identifier" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "line" "checks"."__domain_azhscbpabj" NOT NULL,
  "source" "checks"."__domain_azhscbpabj" NOT NULL,
  "store" "checks"."__text_sg6rzm6gb5" NOT NULL,
  "digest" "checks"."__sha256" GENERATED ALWAYS AS ("checks"."__text_digest_2x5x4iwe4m"("identifier")) STORED NOT NULL,
  "reason" "checks"."record_refusal" GENERATED ALWAYS AS ("checks"."__row_2qrg5vvd6w"("identifier")) STORED NOT NULL,
  CONSTRAINT "__refused_record_pk_hed257w7od" PRIMARY KEY ("store", "source", "line"),
  CONSTRAINT "refused_record_is_refused" CHECK (("identifier" = ''::"pg_catalog"."text" OR "checks"."__row_4kaaiqgyvv"("identifier")) IS TRUE)
);

CREATE TABLE "checks"."subject" (
  "digest" "checks"."__sha256" NOT NULL,
  "registry" "checks"."__sha256" NOT NULL,
  "test" "checks"."__text_dnkyev2flm" NOT NULL,
  CONSTRAINT "__subject_pk_ky5niqlnyw" PRIMARY KEY ("digest"),
  CONSTRAINT "__subject_key_digest_test_registry_zitwda4gff" UNIQUE NULLS DISTINCT ("digest", "test", "registry")
);

CREATE TABLE "checks"."subject_gate" (
  "digest" "checks"."__sha256" NOT NULL,
  "grade" "checks"."gate_grade" NOT NULL,
  CONSTRAINT "__subject_gate_pk_vknfkykevr" PRIMARY KEY ("digest")
);

CREATE TABLE "checks"."__sessions" (
  "__pid" integer NOT NULL,
  "__started" bigint NOT NULL,
  "__secret" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__sessions_pk" PRIMARY KEY ("__pid")
);

REVOKE ALL ON TABLE "checks"."__sessions" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_44zaafi6lc" ("source", "store", "n") AS
SELECT "r14"."c26" AS "source", "r14"."c27" AS "store", "r14"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r4"."c7" AS "c26", "r4"."c8" AS "c27", "r4"."c9"::bigint AS "c28" FROM (SELECT "r1"."source", "r1"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r1" GROUP BY "r1"."source", "r1"."store") AS "r4"("c7", "c8", "c9") UNION SELECT "r5"."source" AS "c26", "r5"."store" AS "c27", (0::bigint)::bigint AS "c28" FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source", "r8"."store" FROM "checks"."pull_test" AS "r8" WHERE "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" OFFSET 0) AS "r11"("c19", "c20")))) AS "r14"("c26", "c27", "c28")
WITH NO DATA;

ALTER TABLE "check_pulls"."__stored_44zaafi6lc"
  ADD CONSTRAINT "__test_tally_key_source_store_dqcucxfons" PRIMARY KEY ("store", "source"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "check_pulls"."__stored_44zaafi6lc" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_woa4twhhcv" ("source", "store", "n") AS
SELECT "r14"."c26" AS "source", "r14"."c27" AS "store", "r14"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r4"."c7" AS "c26", "r4"."c8" AS "c27", "r4"."c9"::bigint AS "c28" FROM (SELECT "r1"."source", "r1"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r1" GROUP BY "r1"."source", "r1"."store") AS "r4"("c7", "c8", "c9") UNION SELECT "r5"."source" AS "c26", "r5"."store" AS "c27", (0::bigint)::bigint AS "c28" FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source", "r8"."store" FROM "checks"."refused_record" AS "r8" WHERE "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" OFFSET 0) AS "r11"("c19", "c20")))) AS "r14"("c26", "c27", "c28")
WITH NO DATA;

ALTER TABLE "check_pulls"."__stored_woa4twhhcv"
  ADD CONSTRAINT "__refusal_tally_key_source_store_febkhgf5py" PRIMARY KEY ("store", "source"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "check_pulls"."__stored_woa4twhhcv" FROM PUBLIC;

CREATE TABLE "checks"."__stored_rhlvzxu36g" ("source", "store") AS
SELECT "r17"."c27" AS "source", "r17"."c28" AS "store"
FROM ((SELECT "r1"."source" AS "c27", "r1"."store" AS "c28" FROM "checks"."pull_done" AS "r1" WHERE EXISTS (SELECT 1 FROM (SELECT "r4"."source", "r4"."store" FROM "checks"."pull" AS "r4" WHERE "r4"."kind" = 2::smallint AND "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" OFFSET 0) AS "r7"("c10", "c11")) UNION SELECT "r9"."source" AS "c27", "r9"."store" AS "c28" FROM "checks"."pull_done" AS "r9" WHERE EXISTS (SELECT 1 FROM (SELECT "r12"."source", "r12"."store" FROM "checks"."pull" AS "r12" WHERE "r12"."kind" = 1::smallint AND "r12"."source" = "r9"."source" AND "r12"."store" = "r9"."store" OFFSET 0) AS "r15"("c23", "c24")))) AS "r17"("c27", "c28")
WITH NO DATA;

ALTER TABLE "checks"."__stored_rhlvzxu36g" ADD CONSTRAINT "__canonical_0631_b_953083033_b_5_key_source_store_l55ezte2uk" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_rhlvzxu36g" FROM PUBLIC;

CREATE TABLE "checks"."__stored_x62if4urh7" ("source", "store") AS
SELECT "r1"."source" AS "source", "r1"."store" AS "store"
FROM "checks"."pull" AS "r1"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."source", "r4"."store" FROM "checks"."__stored_rhlvzxu36g" AS "r4" WHERE "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" OFFSET 0) AS "r7"("c9", "c10"))
WITH NO DATA;

ALTER TABLE "checks"."__stored_x62if4urh7" ADD CONSTRAINT "__canonical_13_dbdca_2_da_8_f_176_d_key_source_anuwch3l62" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_x62if4urh7" FROM PUBLIC;

INSERT INTO "check_pulls"."__stored_44zaafi6lc" ("source", "store", "n")
SELECT "r1"."c26" AS "source", "r1"."c27" AS "store", "r1"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r2"."c7" AS "c26", "r2"."c8" AS "c27", "r2"."c9"::bigint AS "c28" FROM (SELECT "r3"."source", "r3"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r3" GROUP BY "r3"."source", "r3"."store") AS "r2"("c7", "c8", "c9") UNION SELECT "r4"."c1" AS "c26", "r4"."c2" AS "c27", "r4"."c3" AS "c28" FROM (SELECT "r5"."source", "r5"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r7"."source", "r7"."store" FROM "checks"."pull_test" AS "r7" WHERE "r7"."source" = "r5"."source" AND "r7"."store" = "r5"."store" OFFSET 0) AS "r6"("c19", "c20")) OFFSET 0::bigint) AS "r4"("c1", "c2", "c3"))) AS "r1"("c26", "c27", "c28");

INSERT INTO "check_pulls"."__stored_woa4twhhcv" ("source", "store", "n")
SELECT "r8"."c26" AS "source", "r8"."c27" AS "store", "r8"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r9"."c7" AS "c26", "r9"."c8" AS "c27", "r9"."c9"::bigint AS "c28" FROM (SELECT "r10"."source", "r10"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r10" GROUP BY "r10"."source", "r10"."store") AS "r9"("c7", "c8", "c9") UNION SELECT "r11"."c1" AS "c26", "r11"."c2" AS "c27", "r11"."c3" AS "c28" FROM (SELECT "r12"."source", "r12"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r12" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r14"."source", "r14"."store" FROM "checks"."refused_record" AS "r14" WHERE "r14"."source" = "r12"."source" AND "r14"."store" = "r12"."store" OFFSET 0) AS "r13"("c19", "c20")) OFFSET 0::bigint) AS "r11"("c1", "c2", "c3"))) AS "r8"("c26", "c27", "c28");

INSERT INTO "checks"."__stored_rhlvzxu36g" ("source", "store")
SELECT "r15"."c27" AS "source", "r15"."c28" AS "store"
FROM ((SELECT "r16"."c1" AS "c27", "r16"."c2" AS "c28" FROM (SELECT "r17"."source", "r17"."store" FROM "checks"."pull_done" AS "r17" WHERE EXISTS (SELECT 1 FROM (SELECT "r19"."source", "r19"."store" FROM "checks"."pull" AS "r19" WHERE "r19"."kind" = 2::smallint AND "r19"."source" = "r17"."source" AND "r19"."store" = "r17"."store" OFFSET 0) AS "r18"("c10", "c11")) OFFSET 0::bigint) AS "r16"("c1", "c2") UNION SELECT "r20"."c1" AS "c27", "r20"."c2" AS "c28" FROM (SELECT "r21"."source", "r21"."store" FROM "checks"."pull_done" AS "r21" WHERE EXISTS (SELECT 1 FROM (SELECT "r23"."source", "r23"."store" FROM "checks"."pull" AS "r23" WHERE "r23"."kind" = 1::smallint AND "r23"."source" = "r21"."source" AND "r23"."store" = "r21"."store" OFFSET 0) AS "r22"("c23", "c24")) OFFSET 0::bigint) AS "r20"("c1", "c2"))) AS "r15"("c27", "c28");

INSERT INTO "checks"."__stored_x62if4urh7" ("source", "store")
SELECT "r24"."source" AS "source", "r24"."store" AS "store"
FROM "checks"."pull" AS "r24"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r26"."source", "r26"."store" FROM "checks"."__stored_rhlvzxu36g" AS "r26" WHERE "r26"."source" = "r24"."source" AND "r26"."store" = "r24"."store" OFFSET 0) AS "r25"("c9", "c10"));

ALTER TABLE "checks"."pull_done" ADD CONSTRAINT "__pull_done_fk_store_source_ww3memeyja" FOREIGN KEY ("store", "source") REFERENCES "checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."pull_test"
  ADD CONSTRAINT "__pull_test_fk_digest_test_registry_xhablprbtk" FOREIGN KEY ("digest", "test", "registry") REFERENCES "checks"."subject" ("digest", "test", "registry") MATCH SIMPLE,
  ADD CONSTRAINT "__pull_test_fk_store_source_registry_4k74zmztks" FOREIGN KEY ("store", "source", "registry") REFERENCES "checks"."pull" ("store", "source", "registry") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."ran" ADD CONSTRAINT "__ran_fk_digest_wuf27pz7yq" FOREIGN KEY ("digest") REFERENCES "checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."refusal" ADD CONSTRAINT "__refusal_fk_digest_check_yqefmmvls2" FOREIGN KEY ("digest", "check") REFERENCES "checks"."ran" ("digest", "check") MATCH SIMPLE;

ALTER TABLE "checks"."refused_record" ADD CONSTRAINT "__refused_record_fk_store_source_j4zacjx3rl" FOREIGN KEY ("store", "source") REFERENCES "checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."subject_gate" ADD CONSTRAINT "__subject_gate_fk_digest_uphsomfkue" FOREIGN KEY ("digest") REFERENCES "checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

COMMENT ON CONSTRAINT "__pull_pk_n7ucsbbm5f" ON "checks"."pull" IS 'primary key of Pull';

COMMENT ON CONSTRAINT "__pull_key_store_source_registry_blpzykkl7o" ON "checks"."pull" IS 'key Pull(store, source, registry)';

COMMENT ON CONSTRAINT "__pull_done_pk_kqgpgnkvvk" ON "checks"."pull_done" IS 'primary key of PullDone';

COMMENT ON CONSTRAINT "__pull_test_pk_y46ake5hmw" ON "checks"."pull_test" IS 'primary key of PullTest';

COMMENT ON CONSTRAINT "__ran_pk_gnb3r5gpku" ON "checks"."ran" IS 'primary key of Ran';

COMMENT ON CONSTRAINT "__refusal_pk_y3oullttyc" ON "checks"."refusal" IS 'primary key of Refusal';

COMMENT ON CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" ON "checks"."refusal" IS 'check of Refusal for law Refusal(check, code) in CheckCode(check, code)';

COMMENT ON CONSTRAINT "__refused_record_pk_hed257w7od" ON "checks"."refused_record" IS 'primary key of RefusedRecord';

COMMENT ON CONSTRAINT "__subject_pk_ky5niqlnyw" ON "checks"."subject" IS 'primary key of Subject';

COMMENT ON CONSTRAINT "__subject_key_digest_test_registry_zitwda4gff" ON "checks"."subject" IS 'key Subject(digest, test, registry)';

COMMENT ON CONSTRAINT "__subject_gate_pk_vknfkykevr" ON "checks"."subject_gate" IS 'primary key of SubjectGate';

COMMENT ON CONSTRAINT "__pull_done_fk_store_source_ww3memeyja" ON "checks"."pull_done" IS 'foreign key PullDone(store, source) to Pull(store, source)';

COMMENT ON CONSTRAINT "__pull_test_fk_digest_test_registry_xhablprbtk" ON "checks"."pull_test" IS 'foreign key PullTest(digest, test, registry) to Subject(digest, test, registry)';

COMMENT ON CONSTRAINT "__pull_test_fk_store_source_registry_4k74zmztks" ON "checks"."pull_test" IS 'foreign key PullTest(store, source, registry) to Pull(store, source, registry)';

COMMENT ON CONSTRAINT "__ran_fk_digest_wuf27pz7yq" ON "checks"."ran" IS 'foreign key Ran(digest) to Subject(digest)';

COMMENT ON CONSTRAINT "__refusal_fk_digest_check_yqefmmvls2" ON "checks"."refusal" IS 'foreign key Refusal(digest, check) to Ran(digest, check)';

COMMENT ON CONSTRAINT "__refused_record_fk_store_source_j4zacjx3rl" ON "checks"."refused_record" IS 'foreign key RefusedRecord(store, source) to Pull(store, source)';

COMMENT ON CONSTRAINT "__subject_gate_fk_digest_uphsomfkue" ON "checks"."subject_gate" IS 'foreign key SubjectGate(digest) to Subject(digest)';

COMMENT ON TABLE "check_pulls"."__stored_44zaafi6lc" IS 'stored canonical relation 4bd3796fe689e33e19e4d019b4aced6ff8441b77336c8219c2829f5634c8f6ad';

COMMENT ON CONSTRAINT "__test_tally_key_source_store_dqcucxfons" ON "check_pulls"."__stored_44zaafi6lc" IS 'key TestTally(source, store)';

COMMENT ON TABLE "check_pulls"."__stored_woa4twhhcv" IS 'stored canonical relation e7a209945acc086d7cf1abc079ee136398831b8237afd27e211e5e4429e19309';

COMMENT ON CONSTRAINT "__refusal_tally_key_source_store_febkhgf5py" ON "check_pulls"."__stored_woa4twhhcv" IS 'key RefusalTally(source, store)';

COMMENT ON TABLE "checks"."__stored_rhlvzxu36g" IS 'stored canonical relation 0631b953083033b54b4f90b079f1acdaa1bf82d843b8730faf13ee346d210b92';

COMMENT ON CONSTRAINT "__canonical_0631_b_953083033_b_5_key_source_store_l55ezte2uk" ON "checks"."__stored_rhlvzxu36g" IS 'key __canonical_0631b953083033b5(source, store)';

COMMENT ON TABLE "checks"."__stored_x62if4urh7" IS 'stored canonical relation 13dbdca2da8f176d93925126dc1b17e91a02047cb18f718b09a4723f2383f780';

COMMENT ON CONSTRAINT "__canonical_13_dbdca_2_da_8_f_176_d_key_source_anuwch3l62" ON "checks"."__stored_x62if4urh7" IS 'key __canonical_13dbdca2da8f176d(source, store)';
