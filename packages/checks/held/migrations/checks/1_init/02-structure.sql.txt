CREATE TABLE "checks"."pull" (
  "kind" "checks"."pull_kind" NOT NULL,
  "registry" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  "source" "checks"."__domain_4rhue24ldm" NOT NULL,
  "store" "checks"."__text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__pull_pk_n7ucsbbm5f" PRIMARY KEY ("store", "source"),
  CONSTRAINT "__pull_key_store_source_registry_blpzykkl7o" UNIQUE NULLS DISTINCT ("store", "source", "registry")
);

CREATE TABLE "checks"."pull_done" (
  "refused" "checks"."__domain_4rhue24ldm" NOT NULL,
  "source" "checks"."__domain_4rhue24ldm" NOT NULL,
  "store" "checks"."__text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  "tests" "checks"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__pull_done_pk_kqgpgnkvvk" PRIMARY KEY ("store", "source")
);

CREATE TABLE "checks"."pull_test" (
  "digest" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  "registry" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  "source" "checks"."__domain_4rhue24ldm" NOT NULL,
  "store" "checks"."__text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  "test" "checks"."__text_lkuubpsre4" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__pull_test_pk_y46ake5hmw" PRIMARY KEY ("store", "source", "test")
);

CREATE TABLE "checks"."ran" (
  "check" "checks"."check" NOT NULL,
  "digest" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__ran_pk_gnb3r5gpku" PRIMARY KEY ("digest", "check")
);

CREATE TABLE "checks"."refusal" (
  "check" "checks"."check" NOT NULL,
  "code" "checks"."code" NOT NULL,
  "digest" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "checks"."__text_kdbckepoph" COMPRESSION lz4 NOT NULL,
  "why" "checks"."__text_ugniunhv2k" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__refusal_pk_y3oullttyc" PRIMARY KEY ("digest", "check", "code", "path"),
  CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" CHECK (("checks"."__row_w2wghk2wf5"("check", "code")) IS TRUE),
  CONSTRAINT "__refusal_nfc_why_yey3egp75o" CHECK (("pg_catalog"."octet_length"("why") = "pg_catalog"."char_length"("why") OR "checks"."__row_z45r5hy3ug"("why")) IS TRUE)
);

CREATE TABLE "checks"."refused_record" (
  "identifier" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "line" "checks"."__domain_4rhue24ldm" NOT NULL,
  "source" "checks"."__domain_4rhue24ldm" NOT NULL,
  "store" "checks"."__text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  "digest" "checks"."__sha256" COMPRESSION lz4 GENERATED ALWAYS AS ("checks"."__text_digest_t4dd2q37je"("identifier")) STORED NOT NULL,
  "reason" "checks"."record_refusal" GENERATED ALWAYS AS ("checks"."__row_2s4rcf7ifg"("identifier")) STORED NOT NULL,
  CONSTRAINT "__refused_record_pk_hed257w7od" PRIMARY KEY ("store", "source", "line"),
  CONSTRAINT "refused_record_is_refused" CHECK (("identifier" = ''::"pg_catalog"."text" OR "checks"."__row_ejux5no6ku"("identifier")) IS TRUE),
  CONSTRAINT "__refused_record_nfc_identifier_hdzsaa7uxs" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "checks"."__row_satmyic4tj"("identifier")) IS TRUE)
);

CREATE TABLE "checks"."subject" (
  "digest" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  "gated" "checks"."__domain_4rhue24ldm" NOT NULL,
  "ran" "checks"."__domain_4rhue24ldm" NOT NULL,
  "refusals" "checks"."__domain_4rhue24ldm" NOT NULL,
  "registry" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  "test" "checks"."__text_lkuubpsre4" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__subject_pk_ky5niqlnyw" PRIMARY KEY ("digest"),
  CONSTRAINT "__subject_key_digest_test_registry_zitwda4gff" UNIQUE NULLS DISTINCT ("digest", "test", "registry")
);

CREATE TABLE "checks"."subject_gate" (
  "digest" "checks"."__sha256" COMPRESSION lz4 NOT NULL,
  "grade" "checks"."gate_grade" NOT NULL,
  CONSTRAINT "__subject_gate_pk_vknfkykevr" PRIMARY KEY ("digest")
);

CREATE TABLE "checks"."__judge_secret" ("secret") AS SELECT "pg_catalog"."sha256"("pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()) || "pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()));

ALTER TABLE "checks"."__judge_secret" ALTER COLUMN "secret" SET COMPRESSION lz4;

REVOKE ALL ON TABLE "checks"."__judge_secret" FROM PUBLIC;

CREATE TABLE "checks"."__sessions" (
  "__pid" integer NOT NULL,
  "__started" bigint NOT NULL,
  "__secret" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__sessions_pk" PRIMARY KEY ("__pid")
);

REVOKE ALL ON TABLE "checks"."__sessions" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."pull"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."pull_done"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."pull_test"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."ran"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."refusal"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."refused_record"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."subject"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."subject_gate"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

ALTER TABLE "checks"."pull" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks"."pull_done" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks"."pull_test" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks"."ran" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks"."refusal" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks"."refused_record" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks"."subject" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks"."subject_gate" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

CREATE TABLE "check_pulls"."__stored_s5a2oxz5d2" (
  "digest" "checks"."__sha256",
  "n" "checks"."__domain_4rhue24ldm"
);

ALTER TABLE "check_pulls"."__stored_s5a2oxz5d2" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "check_pulls"."__stored_s5a2oxz5d2"
  ADD CONSTRAINT "__subject_gate_tally_key_digest_nipma3ij67" PRIMARY KEY ("digest"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "check_pulls"."__stored_s5a2oxz5d2" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_rdvee62xwf" (
  "digest" "checks"."__sha256",
  "n" "checks"."__domain_4rhue24ldm"
);

ALTER TABLE "check_pulls"."__stored_rdvee62xwf" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "check_pulls"."__stored_rdvee62xwf"
  ADD CONSTRAINT "__subject_refusal_tally_key_digest_ilvg7onjtz" PRIMARY KEY ("digest"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "check_pulls"."__stored_rdvee62xwf" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_wbziovqxhw" (
  "source" "checks"."__domain_4rhue24ldm",
  "store" "checks"."__text_xj2abuvygr",
  "n" "checks"."__domain_4rhue24ldm"
);

ALTER TABLE "check_pulls"."__stored_wbziovqxhw" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "check_pulls"."__stored_wbziovqxhw"
  ADD CONSTRAINT "__test_tally_key_source_store_i4jm47v7g7" PRIMARY KEY ("store", "source"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "check_pulls"."__stored_wbziovqxhw" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_woa4twhhcv" (
  "source" "checks"."__domain_4rhue24ldm",
  "store" "checks"."__text_xj2abuvygr",
  "n" "checks"."__domain_4rhue24ldm"
);

ALTER TABLE "check_pulls"."__stored_woa4twhhcv" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "check_pulls"."__stored_woa4twhhcv"
  ADD CONSTRAINT "__refusal_tally_key_source_store_staifhdokc" PRIMARY KEY ("store", "source"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "check_pulls"."__stored_woa4twhhcv" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_orjelfr7bu" (
  "digest" "checks"."__sha256",
  "n" "checks"."__domain_4rhue24ldm"
);

ALTER TABLE "check_pulls"."__stored_orjelfr7bu" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "check_pulls"."__stored_orjelfr7bu"
  ADD CONSTRAINT "__subject_ran_tally_key_digest_xgsprncdsv" PRIMARY KEY ("digest"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "check_pulls"."__stored_orjelfr7bu" FROM PUBLIC;

CREATE TABLE "checks"."__stored_rhlvzxu36g" (
  "source" "checks"."__domain_4rhue24ldm",
  "store" "checks"."__text_xj2abuvygr"
);

ALTER TABLE "checks"."__stored_rhlvzxu36g" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "checks"."__stored_rhlvzxu36g" ADD CONSTRAINT "__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_rhlvzxu36g" FROM PUBLIC;

CREATE TABLE "checks"."__stored_x62if4urh7" (
  "source" "checks"."__domain_4rhue24ldm",
  "store" "checks"."__text_xj2abuvygr"
);

ALTER TABLE "checks"."__stored_x62if4urh7" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "checks"."__stored_x62if4urh7" ADD CONSTRAINT "__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_x62if4urh7" FROM PUBLIC;

CREATE TABLE "checks"."__stored_4buqg2mj2c" (
  "check" "checks"."check",
  "digest" "checks"."__sha256"
);

ALTER TABLE "checks"."__stored_4buqg2mj2c" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "checks"."__stored_4buqg2mj2c" ADD CONSTRAINT "__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5" PRIMARY KEY ("digest", "check");

REVOKE ALL ON TABLE "checks"."__stored_4buqg2mj2c" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "check_pulls"."__stored_s5a2oxz5d2"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "check_pulls"."__stored_rdvee62xwf"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "check_pulls"."__stored_wbziovqxhw"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "check_pulls"."__stored_woa4twhhcv"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "check_pulls"."__stored_orjelfr7bu"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."__stored_rhlvzxu36g"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."__stored_x62if4urh7"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks"."__stored_4buqg2mj2c"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__truncate_guard"();

INSERT INTO "check_pulls"."__stored_s5a2oxz5d2" ("digest", "n")
SELECT "r1"."c15" AS "digest", "r1"."c16"::"checks"."__domain_4rhue24ldm" AS "n"
FROM ((SELECT "r2"."c5" AS "c15", "r2"."c6"::bigint AS "c16" FROM (SELECT "r3"."digest", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."subject_gate" AS "r3" GROUP BY "r3"."digest") AS "r2"("c5", "c6") UNION SELECT "r4"."c15", "r4"."c16" FROM (SELECT "r5"."digest", (0::bigint)::bigint FROM "checks"."subject" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r7"."digest" FROM "checks"."subject_gate" AS "r7" WHERE "r7"."digest" = "r5"."digest" OFFSET 0) AS "r6"("c11")) OFFSET 0) AS "r4"("c15", "c16"))) AS "r1"("c15", "c16");

INSERT INTO "check_pulls"."__stored_rdvee62xwf" ("digest", "n")
SELECT "r8"."c22" AS "digest", "r8"."c23"::"checks"."__domain_4rhue24ldm" AS "n"
FROM ((SELECT "r9"."c9" AS "c22", "r9"."c10"::bigint AS "c23" FROM (SELECT "r10"."digest", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."refusal" AS "r10" GROUP BY "r10"."digest") AS "r9"("c9", "c10") UNION SELECT "r11"."c22", "r11"."c23" FROM (SELECT "r12"."digest", (0::bigint)::bigint FROM "checks"."subject" AS "r12" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r14"."digest" FROM "checks"."refusal" AS "r14" WHERE "r14"."digest" = "r12"."digest" OFFSET 0) AS "r13"("c18")) OFFSET 0) AS "r11"("c22", "c23"))) AS "r8"("c22", "c23");

INSERT INTO "check_pulls"."__stored_wbziovqxhw" ("source", "store", "n")
SELECT "r15"."c26" AS "source", "r15"."c27" AS "store", "r15"."c28"::"checks"."__domain_4rhue24ldm" AS "n"
FROM ((SELECT "r16"."c7" AS "c26", "r16"."c8" AS "c27", "r16"."c9"::bigint AS "c28" FROM (SELECT "r17"."source", "r17"."store", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."pull_test" AS "r17" GROUP BY "r17"."source", "r17"."store") AS "r16"("c7", "c8", "c9") UNION SELECT "r18"."c26", "r18"."c27", "r18"."c28" FROM (SELECT "r19"."source", "r19"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r19" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r21"."source" FROM "checks"."pull_test" AS "r21" WHERE "r21"."source" = "r19"."source" AND "r21"."store" = "r19"."store" OFFSET 0) AS "r20"("c19")) OFFSET 0) AS "r18"("c26", "c27", "c28"))) AS "r15"("c26", "c27", "c28");

INSERT INTO "check_pulls"."__stored_woa4twhhcv" ("source", "store", "n")
SELECT "r22"."c26" AS "source", "r22"."c27" AS "store", "r22"."c28"::"checks"."__domain_4rhue24ldm" AS "n"
FROM ((SELECT "r23"."c7" AS "c26", "r23"."c8" AS "c27", "r23"."c9"::bigint AS "c28" FROM (SELECT "r24"."source", "r24"."store", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."refused_record" AS "r24" GROUP BY "r24"."source", "r24"."store") AS "r23"("c7", "c8", "c9") UNION SELECT "r25"."c26", "r25"."c27", "r25"."c28" FROM (SELECT "r26"."source", "r26"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r26" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r28"."source" FROM "checks"."refused_record" AS "r28" WHERE "r28"."source" = "r26"."source" AND "r28"."store" = "r26"."store" OFFSET 0) AS "r27"("c19")) OFFSET 0) AS "r25"("c26", "c27", "c28"))) AS "r22"("c26", "c27", "c28");

INSERT INTO "check_pulls"."__stored_orjelfr7bu" ("digest", "n")
SELECT "r29"."c5" AS "digest", "r29"."c6" AS "n"
FROM (SELECT "r30"."digest", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."ran" AS "r30" GROUP BY "r30"."digest") AS "r29"("c5", "c6");

INSERT INTO "checks"."__stored_rhlvzxu36g" ("source", "store")
SELECT "r31"."c27" AS "source", "r31"."c28" AS "store"
FROM ((SELECT "r32"."c27", "r32"."c28" FROM (SELECT "r33"."source", "r33"."store" FROM "checks"."pull_done" AS "r33" WHERE EXISTS (SELECT 1 FROM (SELECT "r35"."source" FROM "checks"."pull" AS "r35" WHERE "r35"."kind" = 2::smallint AND "r35"."source" = "r33"."source" AND "r35"."store" = "r33"."store" OFFSET 0) AS "r34"("c10")) OFFSET 0) AS "r32"("c27", "c28") UNION SELECT "r36"."c27", "r36"."c28" FROM (SELECT "r37"."source", "r37"."store" FROM "checks"."pull_done" AS "r37" WHERE EXISTS (SELECT 1 FROM (SELECT "r39"."source" FROM "checks"."pull" AS "r39" WHERE "r39"."kind" = 1::smallint AND "r39"."source" = "r37"."source" AND "r39"."store" = "r37"."store" OFFSET 0) AS "r38"("c23")) OFFSET 0) AS "r36"("c27", "c28"))) AS "r31"("c27", "c28");

INSERT INTO "checks"."__stored_x62if4urh7" ("source", "store")
SELECT "r40"."source" AS "source", "r40"."store" AS "store"
FROM "checks"."pull" AS "r40"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r42"."source" FROM "checks"."__stored_rhlvzxu36g" AS "r42" WHERE "r42"."source" = "r40"."source" AND "r42"."store" = "r40"."store" OFFSET 0) AS "r41"("c9"));

INSERT INTO "checks"."__stored_4buqg2mj2c" ("check", "digest")
SELECT "r43"."check" AS "check", "r43"."digest" AS "digest"
FROM "checks"."ran" AS "r43"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r45"."check" FROM "checks"."refusal" AS "r45" WHERE "r45"."check" = "r43"."check" AND "r45"."digest" = "r43"."digest" OFFSET 0) AS "r44"("c11"));

ALTER TABLE "checks"."pull_done" ADD CONSTRAINT "__pull_done_fk_store_source_ww3memeyja" FOREIGN KEY ("store", "source") REFERENCES "checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."pull_test"
  ADD CONSTRAINT "__pull_test_fk_digest_test_registry_xhablprbtk" FOREIGN KEY ("digest", "test", "registry") REFERENCES "checks"."subject" ("digest", "test", "registry") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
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

COMMENT ON CONSTRAINT "__refusal_nfc_why_yey3egp75o" ON "checks"."refusal" IS 'NFC check of Refusal.why';

COMMENT ON CONSTRAINT "__refused_record_pk_hed257w7od" ON "checks"."refused_record" IS 'primary key of RefusedRecord';

COMMENT ON CONSTRAINT "__refused_record_nfc_identifier_hdzsaa7uxs" ON "checks"."refused_record" IS 'NFC check of RefusedRecord.identifier';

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

COMMENT ON TABLE "check_pulls"."__stored_s5a2oxz5d2" IS 'stored canonical relation 1670f7ac7c40ae4286eb3efad153d3309c7917505291072a4a44d711a36c0f74';

COMMENT ON CONSTRAINT "__subject_gate_tally_key_digest_nipma3ij67" ON "check_pulls"."__stored_s5a2oxz5d2" IS 'key SubjectGateTally(digest)';

COMMENT ON TABLE "check_pulls"."__stored_rdvee62xwf" IS 'stored canonical relation 3b1a55bc1f2a6c86bd157f15def8ffadb6fcc53a727a47fce7babdefba3c5fa5';

COMMENT ON CONSTRAINT "__subject_refusal_tally_key_digest_ilvg7onjtz" ON "check_pulls"."__stored_rdvee62xwf" IS 'key SubjectRefusalTally(digest)';

COMMENT ON TABLE "check_pulls"."__stored_wbziovqxhw" IS 'stored canonical relation b828ea33711ced8c21c33d667f3260087d08dec95e04a197e0a7265d374c93c8';

COMMENT ON CONSTRAINT "__test_tally_key_source_store_i4jm47v7g7" ON "check_pulls"."__stored_wbziovqxhw" IS 'key TestTally(source, store)';

COMMENT ON TABLE "check_pulls"."__stored_woa4twhhcv" IS 'stored canonical relation e7a209945acc086d7cf1abc079ee136398831b8237afd27e211e5e4429e19309';

COMMENT ON CONSTRAINT "__refusal_tally_key_source_store_staifhdokc" ON "check_pulls"."__stored_woa4twhhcv" IS 'key RefusalTally(source, store)';

COMMENT ON TABLE "check_pulls"."__stored_orjelfr7bu" IS 'stored canonical relation f82110e2236e35ed2313355a2ea47f8a71b972a4f73bbc925766f65f9c01878d';

COMMENT ON CONSTRAINT "__subject_ran_tally_key_digest_xgsprncdsv" ON "check_pulls"."__stored_orjelfr7bu" IS 'key SubjectRanTally(digest)';

COMMENT ON TABLE "checks"."__stored_rhlvzxu36g" IS 'stored canonical relation 0631b953083033b54b4f90b079f1acdaa1bf82d843b8730faf13ee346d210b92';

COMMENT ON CONSTRAINT "__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3" ON "checks"."__stored_rhlvzxu36g" IS 'key __canonical_0631b953083033b5(source, store)';

COMMENT ON TABLE "checks"."__stored_x62if4urh7" IS 'stored canonical relation 13dbdca2da8f176d93925126dc1b17e91a02047cb18f718b09a4723f2383f780';

COMMENT ON CONSTRAINT "__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay" ON "checks"."__stored_x62if4urh7" IS 'key __canonical_13dbdca2da8f176d(source, store)';

COMMENT ON TABLE "checks"."__stored_4buqg2mj2c" IS 'stored canonical relation dd56f568891855918d14d0215450952354e8000afd2e52fdbedc3d28aabb05db';

COMMENT ON CONSTRAINT "__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5" ON "checks"."__stored_4buqg2mj2c" IS 'key __canonical_dd56f56889185591(check, digest)';
