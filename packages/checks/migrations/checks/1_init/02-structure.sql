CREATE TABLE "checks_checks"."pull" (
  "kind" "checks_checks"."pull_kind" NOT NULL,
  "registry" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  "source" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "store" "__grizzle_checks"."text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__pull_pk_n7ucsbbm5f" PRIMARY KEY ("store", "source"),
  CONSTRAINT "__pull_key_store_source_registry_blpzykkl7o" UNIQUE NULLS DISTINCT ("store", "source", "registry")
);

CREATE TABLE "checks_checks"."pull_done" (
  "refused" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "source" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "store" "__grizzle_checks"."text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  "tests" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__pull_done_pk_kqgpgnkvvk" PRIMARY KEY ("store", "source")
);

CREATE TABLE "checks_checks"."pull_test" (
  "digest" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  "registry" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  "source" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "store" "__grizzle_checks"."text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  "test" "__grizzle_checks"."text_lkuubpsre4" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__pull_test_pk_y46ake5hmw" PRIMARY KEY ("store", "source", "test")
);

CREATE TABLE "checks_checks"."ran" (
  "check" "checks_checks"."check" NOT NULL,
  "digest" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__ran_pk_gnb3r5gpku" PRIMARY KEY ("digest", "check")
);

CREATE TABLE "checks_checks"."refusal" (
  "check" "checks_checks"."check" NOT NULL,
  "code" "checks_checks"."code" NOT NULL,
  "digest" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  "path" "__grizzle_checks"."text_kdbckepoph" COMPRESSION lz4 NOT NULL,
  "why" "__grizzle_checks"."text_ugniunhv2k" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__refusal_pk_y3oullttyc" PRIMARY KEY ("digest", "check", "code", "path"),
  CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" CHECK (("__grizzle_checks"."row_w2wghk2wf5"("check", "code")) IS TRUE),
  CONSTRAINT "__refusal_nfc_why_yey3egp75o" CHECK (("pg_catalog"."octet_length"("why") = "pg_catalog"."char_length"("why") OR "__grizzle_checks"."row_z45r5hy3ug"("why")) IS TRUE)
);

CREATE TABLE "checks_checks"."refused_record" (
  "identifier" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "line" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "source" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "store" "__grizzle_checks"."text_xj2abuvygr" COMPRESSION lz4 NOT NULL,
  "digest" "__grizzle_checks"."sha256" COMPRESSION lz4 GENERATED ALWAYS AS ("__grizzle_checks"."text_digest_t4dd2q37je"("identifier")) STORED NOT NULL,
  "reason" "checks_checks"."record_refusal" GENERATED ALWAYS AS ("__grizzle_checks"."row_2s4rcf7ifg"("identifier")) STORED NOT NULL,
  CONSTRAINT "__refused_record_pk_hed257w7od" PRIMARY KEY ("store", "source", "line"),
  CONSTRAINT "refused_record_is_refused" CHECK (("identifier" = ''::"pg_catalog"."text" OR "__grizzle_checks"."row_ejux5no6ku"("identifier")) IS TRUE),
  CONSTRAINT "__refused_record_nfc_identifier_hdzsaa7uxs" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "__grizzle_checks"."row_satmyic4tj"("identifier")) IS TRUE)
);

CREATE TABLE "checks_checks"."subject" (
  "digest" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  "gated" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "ran" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "refusals" "__grizzle_checks"."domain_4rhue24ldm" NOT NULL,
  "registry" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  "test" "__grizzle_checks"."text_lkuubpsre4" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__subject_pk_ky5niqlnyw" PRIMARY KEY ("digest"),
  CONSTRAINT "__subject_key_digest_test_registry_zitwda4gff" UNIQUE NULLS DISTINCT ("digest", "test", "registry")
);

CREATE TABLE "checks_checks"."subject_gate" (
  "digest" "__grizzle_checks"."sha256" COMPRESSION lz4 NOT NULL,
  "grade" "checks_checks"."gate_grade" NOT NULL,
  CONSTRAINT "__subject_gate_pk_vknfkykevr" PRIMARY KEY ("digest")
);

CREATE TABLE "__grizzle_checks"."judge_secret" ("secret") AS SELECT "pg_catalog"."sha256"("pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()) || "pg_catalog"."uuid_send"("pg_catalog"."gen_random_uuid"()));

ALTER TABLE "__grizzle_checks"."judge_secret" ALTER COLUMN "secret" SET COMPRESSION lz4;

REVOKE ALL ON TABLE "__grizzle_checks"."judge_secret" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."sessions" (
  "__pid" integer NOT NULL,
  "__started" bigint NOT NULL,
  "__secret" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__sessions_pk" PRIMARY KEY ("__pid")
);

REVOKE ALL ON TABLE "__grizzle_checks"."sessions" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."pull"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."pull_done"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."pull_test"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."ran"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."refusal"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."refused_record"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."subject"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "checks_checks"."subject_gate"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

ALTER TABLE "checks_checks"."pull" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks_checks"."pull_done" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks_checks"."pull_test" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks_checks"."ran" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks_checks"."refusal" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks_checks"."refused_record" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks_checks"."subject" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "checks_checks"."subject_gate" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

CREATE TABLE "__grizzle_checks"."stored_rhlvzxu36g" (
  "source" "__grizzle_checks"."domain_4rhue24ldm",
  "store" "__grizzle_checks"."text_xj2abuvygr"
);

ALTER TABLE "__grizzle_checks"."stored_rhlvzxu36g" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_rhlvzxu36g" ADD CONSTRAINT "__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "__grizzle_checks"."stored_rhlvzxu36g" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."stored_x62if4urh7" (
  "source" "__grizzle_checks"."domain_4rhue24ldm",
  "store" "__grizzle_checks"."text_xj2abuvygr"
);

ALTER TABLE "__grizzle_checks"."stored_x62if4urh7" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_x62if4urh7" ADD CONSTRAINT "__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "__grizzle_checks"."stored_x62if4urh7" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."stored_s5a2oxz5d2" (
  "digest" "__grizzle_checks"."sha256",
  "n" "__grizzle_checks"."domain_4rhue24ldm"
);

ALTER TABLE "__grizzle_checks"."stored_s5a2oxz5d2" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_s5a2oxz5d2"
  ADD CONSTRAINT "__subject_gate_tally_key_digest_nipma3ij67" PRIMARY KEY ("digest"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "__grizzle_checks"."stored_s5a2oxz5d2" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."stored_rdvee62xwf" (
  "digest" "__grizzle_checks"."sha256",
  "n" "__grizzle_checks"."domain_4rhue24ldm"
);

ALTER TABLE "__grizzle_checks"."stored_rdvee62xwf" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_rdvee62xwf"
  ADD CONSTRAINT "__subject_refusal_tally_key_digest_ilvg7onjtz" PRIMARY KEY ("digest"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "__grizzle_checks"."stored_rdvee62xwf" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."stored_wbziovqxhw" (
  "source" "__grizzle_checks"."domain_4rhue24ldm",
  "store" "__grizzle_checks"."text_xj2abuvygr",
  "n" "__grizzle_checks"."domain_4rhue24ldm"
);

ALTER TABLE "__grizzle_checks"."stored_wbziovqxhw" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_wbziovqxhw"
  ADD CONSTRAINT "__test_tally_key_source_store_i4jm47v7g7" PRIMARY KEY ("store", "source"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "__grizzle_checks"."stored_wbziovqxhw" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."stored_4buqg2mj2c" (
  "check" "checks_checks"."check",
  "digest" "__grizzle_checks"."sha256"
);

ALTER TABLE "__grizzle_checks"."stored_4buqg2mj2c" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_4buqg2mj2c" ADD CONSTRAINT "__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5" PRIMARY KEY ("digest", "check");

REVOKE ALL ON TABLE "__grizzle_checks"."stored_4buqg2mj2c" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."stored_woa4twhhcv" (
  "source" "__grizzle_checks"."domain_4rhue24ldm",
  "store" "__grizzle_checks"."text_xj2abuvygr",
  "n" "__grizzle_checks"."domain_4rhue24ldm"
);

ALTER TABLE "__grizzle_checks"."stored_woa4twhhcv" ALTER COLUMN "store" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_woa4twhhcv"
  ADD CONSTRAINT "__refusal_tally_key_source_store_staifhdokc" PRIMARY KEY ("store", "source"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "__grizzle_checks"."stored_woa4twhhcv" FROM PUBLIC;

CREATE TABLE "__grizzle_checks"."stored_orjelfr7bu" (
  "digest" "__grizzle_checks"."sha256",
  "n" "__grizzle_checks"."domain_4rhue24ldm"
);

ALTER TABLE "__grizzle_checks"."stored_orjelfr7bu" ALTER COLUMN "digest" SET COMPRESSION lz4;

ALTER TABLE "__grizzle_checks"."stored_orjelfr7bu"
  ADD CONSTRAINT "__subject_ran_tally_key_digest_xgsprncdsv" PRIMARY KEY ("digest"),
  ALTER COLUMN "n" SET NOT NULL;

REVOKE ALL ON TABLE "__grizzle_checks"."stored_orjelfr7bu" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_rhlvzxu36g"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_x62if4urh7"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_s5a2oxz5d2"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_rdvee62xwf"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_wbziovqxhw"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_4buqg2mj2c"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_woa4twhhcv"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."stored_orjelfr7bu"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

INSERT INTO "__grizzle_checks"."stored_rhlvzxu36g" ("source", "store")
SELECT "r1"."c27" AS "source", "r1"."c28" AS "store"
FROM ((SELECT "r2"."c27", "r2"."c28" FROM (SELECT "r3"."source", "r3"."store" FROM "checks_checks"."pull_done" AS "r3" WHERE EXISTS (SELECT 1 FROM (SELECT "r5"."source" FROM "checks_checks"."pull" AS "r5" WHERE "r5"."kind" = 2::smallint AND "r5"."source" = "r3"."source" AND "r5"."store" = "r3"."store" OFFSET 0) AS "r4"("c10")) OFFSET 0) AS "r2"("c27", "c28") UNION SELECT "r6"."c27", "r6"."c28" FROM (SELECT "r7"."source", "r7"."store" FROM "checks_checks"."pull_done" AS "r7" WHERE EXISTS (SELECT 1 FROM (SELECT "r9"."source" FROM "checks_checks"."pull" AS "r9" WHERE "r9"."kind" = 1::smallint AND "r9"."source" = "r7"."source" AND "r9"."store" = "r7"."store" OFFSET 0) AS "r8"("c23")) OFFSET 0) AS "r6"("c27", "c28"))) AS "r1"("c27", "c28");

INSERT INTO "__grizzle_checks"."stored_x62if4urh7" ("source", "store")
SELECT "r10"."source" AS "source", "r10"."store" AS "store"
FROM "checks_checks"."pull" AS "r10"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r12"."source" FROM "__grizzle_checks"."stored_rhlvzxu36g" AS "r12" WHERE "r12"."source" = "r10"."source" AND "r12"."store" = "r10"."store" OFFSET 0) AS "r11"("c9"));

INSERT INTO "__grizzle_checks"."stored_s5a2oxz5d2" ("digest", "n")
SELECT "r13"."c15" AS "digest", "r13"."c16"::"__grizzle_checks"."domain_4rhue24ldm" AS "n"
FROM ((SELECT "r14"."c5", "r14"."c6"::bigint FROM (SELECT "r15"."digest", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."subject_gate" AS "r15" GROUP BY "r15"."digest") AS "r14"("c5", "c6") UNION SELECT "r16"."c15", "r16"."c16" FROM (SELECT "r17"."digest", (0::bigint)::bigint FROM "checks_checks"."subject" AS "r17" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r19"."digest" FROM "checks_checks"."subject_gate" AS "r19" WHERE "r19"."digest" = "r17"."digest" OFFSET 0) AS "r18"("c11")) OFFSET 0) AS "r16"("c15", "c16"))) AS "r13"("c15", "c16");

INSERT INTO "__grizzle_checks"."stored_rdvee62xwf" ("digest", "n")
SELECT "r20"."c22" AS "digest", "r20"."c23"::"__grizzle_checks"."domain_4rhue24ldm" AS "n"
FROM ((SELECT "r21"."c9", "r21"."c10"::bigint FROM (SELECT "r22"."digest", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."refusal" AS "r22" GROUP BY "r22"."digest") AS "r21"("c9", "c10") UNION SELECT "r23"."c22", "r23"."c23" FROM (SELECT "r24"."digest", (0::bigint)::bigint FROM "checks_checks"."subject" AS "r24" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r26"."digest" FROM "checks_checks"."refusal" AS "r26" WHERE "r26"."digest" = "r24"."digest" OFFSET 0) AS "r25"("c18")) OFFSET 0) AS "r23"("c22", "c23"))) AS "r20"("c22", "c23");

INSERT INTO "__grizzle_checks"."stored_wbziovqxhw" ("source", "store", "n")
SELECT "r27"."c26" AS "source", "r27"."c27" AS "store", "r27"."c28"::"__grizzle_checks"."domain_4rhue24ldm" AS "n"
FROM ((SELECT "r28"."c7", "r28"."c8", "r28"."c9"::bigint FROM (SELECT "r29"."source", "r29"."store", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."pull_test" AS "r29" GROUP BY "r29"."source", "r29"."store") AS "r28"("c7", "c8", "c9") UNION SELECT "r30"."c26", "r30"."c27", "r30"."c28" FROM (SELECT "r31"."source", "r31"."store", (0::bigint)::bigint FROM "checks_checks"."pull" AS "r31" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r33"."source" FROM "checks_checks"."pull_test" AS "r33" WHERE "r33"."source" = "r31"."source" AND "r33"."store" = "r31"."store" OFFSET 0) AS "r32"("c19")) OFFSET 0) AS "r30"("c26", "c27", "c28"))) AS "r27"("c26", "c27", "c28");

INSERT INTO "__grizzle_checks"."stored_4buqg2mj2c" ("check", "digest")
SELECT "r34"."check" AS "check", "r34"."digest" AS "digest"
FROM "checks_checks"."ran" AS "r34"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r36"."check" FROM "checks_checks"."refusal" AS "r36" WHERE "r36"."check" = "r34"."check" AND "r36"."digest" = "r34"."digest" OFFSET 0) AS "r35"("c11"));

INSERT INTO "__grizzle_checks"."stored_woa4twhhcv" ("source", "store", "n")
SELECT "r37"."c26" AS "source", "r37"."c27" AS "store", "r37"."c28"::"__grizzle_checks"."domain_4rhue24ldm" AS "n"
FROM ((SELECT "r38"."c7", "r38"."c8", "r38"."c9"::bigint FROM (SELECT "r39"."source", "r39"."store", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."refused_record" AS "r39" GROUP BY "r39"."source", "r39"."store") AS "r38"("c7", "c8", "c9") UNION SELECT "r40"."c26", "r40"."c27", "r40"."c28" FROM (SELECT "r41"."source", "r41"."store", (0::bigint)::bigint FROM "checks_checks"."pull" AS "r41" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r43"."source" FROM "checks_checks"."refused_record" AS "r43" WHERE "r43"."source" = "r41"."source" AND "r43"."store" = "r41"."store" OFFSET 0) AS "r42"("c19")) OFFSET 0) AS "r40"("c26", "c27", "c28"))) AS "r37"("c26", "c27", "c28");

INSERT INTO "__grizzle_checks"."stored_orjelfr7bu" ("digest", "n")
SELECT "r44"."c5" AS "digest", "r44"."c6" AS "n"
FROM (SELECT "r45"."digest", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."ran" AS "r45" GROUP BY "r45"."digest") AS "r44"("c5", "c6");

ALTER TABLE "checks_checks"."pull_done" ADD CONSTRAINT "__pull_done_fk_store_source_ww3memeyja" FOREIGN KEY ("store", "source") REFERENCES "checks_checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks_checks"."pull_test"
  ADD CONSTRAINT "__pull_test_fk_digest_test_registry_xhablprbtk" FOREIGN KEY ("digest", "test", "registry") REFERENCES "checks_checks"."subject" ("digest", "test", "registry") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__pull_test_fk_store_source_registry_4k74zmztks" FOREIGN KEY ("store", "source", "registry") REFERENCES "checks_checks"."pull" ("store", "source", "registry") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks_checks"."ran" ADD CONSTRAINT "__ran_fk_digest_wuf27pz7yq" FOREIGN KEY ("digest") REFERENCES "checks_checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks_checks"."refusal" ADD CONSTRAINT "__refusal_fk_digest_check_yqefmmvls2" FOREIGN KEY ("digest", "check") REFERENCES "checks_checks"."ran" ("digest", "check") MATCH SIMPLE;

ALTER TABLE "checks_checks"."refused_record" ADD CONSTRAINT "__refused_record_fk_store_source_j4zacjx3rl" FOREIGN KEY ("store", "source") REFERENCES "checks_checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks_checks"."subject_gate" ADD CONSTRAINT "__subject_gate_fk_digest_uphsomfkue" FOREIGN KEY ("digest") REFERENCES "checks_checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

COMMENT ON CONSTRAINT "__pull_pk_n7ucsbbm5f" ON "checks_checks"."pull" IS 'primary key of Pull';

COMMENT ON CONSTRAINT "__pull_key_store_source_registry_blpzykkl7o" ON "checks_checks"."pull" IS 'key Pull(store, source, registry)';

COMMENT ON CONSTRAINT "__pull_done_pk_kqgpgnkvvk" ON "checks_checks"."pull_done" IS 'primary key of PullDone';

COMMENT ON CONSTRAINT "__pull_test_pk_y46ake5hmw" ON "checks_checks"."pull_test" IS 'primary key of PullTest';

COMMENT ON CONSTRAINT "__ran_pk_gnb3r5gpku" ON "checks_checks"."ran" IS 'primary key of Ran';

COMMENT ON CONSTRAINT "__refusal_pk_y3oullttyc" ON "checks_checks"."refusal" IS 'primary key of Refusal';

COMMENT ON CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" ON "checks_checks"."refusal" IS 'check of Refusal for law Refusal(check, code) in CheckCode(check, code)';

COMMENT ON CONSTRAINT "__refusal_nfc_why_yey3egp75o" ON "checks_checks"."refusal" IS 'NFC check of Refusal.why';

COMMENT ON CONSTRAINT "__refused_record_pk_hed257w7od" ON "checks_checks"."refused_record" IS 'primary key of RefusedRecord';

COMMENT ON CONSTRAINT "__refused_record_nfc_identifier_hdzsaa7uxs" ON "checks_checks"."refused_record" IS 'NFC check of RefusedRecord.identifier';

COMMENT ON CONSTRAINT "__subject_pk_ky5niqlnyw" ON "checks_checks"."subject" IS 'primary key of Subject';

COMMENT ON CONSTRAINT "__subject_key_digest_test_registry_zitwda4gff" ON "checks_checks"."subject" IS 'key Subject(digest, test, registry)';

COMMENT ON CONSTRAINT "__subject_gate_pk_vknfkykevr" ON "checks_checks"."subject_gate" IS 'primary key of SubjectGate';

COMMENT ON CONSTRAINT "__pull_done_fk_store_source_ww3memeyja" ON "checks_checks"."pull_done" IS 'foreign key PullDone(store, source) to Pull(store, source)';

COMMENT ON CONSTRAINT "__pull_test_fk_digest_test_registry_xhablprbtk" ON "checks_checks"."pull_test" IS 'foreign key PullTest(digest, test, registry) to Subject(digest, test, registry)';

COMMENT ON CONSTRAINT "__pull_test_fk_store_source_registry_4k74zmztks" ON "checks_checks"."pull_test" IS 'foreign key PullTest(store, source, registry) to Pull(store, source, registry)';

COMMENT ON CONSTRAINT "__ran_fk_digest_wuf27pz7yq" ON "checks_checks"."ran" IS 'foreign key Ran(digest) to Subject(digest)';

COMMENT ON CONSTRAINT "__refusal_fk_digest_check_yqefmmvls2" ON "checks_checks"."refusal" IS 'foreign key Refusal(digest, check) to Ran(digest, check)';

COMMENT ON CONSTRAINT "__refused_record_fk_store_source_j4zacjx3rl" ON "checks_checks"."refused_record" IS 'foreign key RefusedRecord(store, source) to Pull(store, source)';

COMMENT ON CONSTRAINT "__subject_gate_fk_digest_uphsomfkue" ON "checks_checks"."subject_gate" IS 'foreign key SubjectGate(digest) to Subject(digest)';

COMMENT ON TABLE "__grizzle_checks"."stored_rhlvzxu36g" IS 'stored canonical relation 0631b953083033b54b4f90b079f1acdaa1bf82d843b8730faf13ee346d210b92';

COMMENT ON CONSTRAINT "__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3" ON "__grizzle_checks"."stored_rhlvzxu36g" IS 'key __canonical_0631b953083033b5(source, store)';

COMMENT ON TABLE "__grizzle_checks"."stored_x62if4urh7" IS 'stored canonical relation 13dbdca2da8f176d93925126dc1b17e91a02047cb18f718b09a4723f2383f780';

COMMENT ON CONSTRAINT "__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay" ON "__grizzle_checks"."stored_x62if4urh7" IS 'key __canonical_13dbdca2da8f176d(source, store)';

COMMENT ON TABLE "__grizzle_checks"."stored_s5a2oxz5d2" IS 'stored canonical relation 1670f7ac7c40ae4286eb3efad153d3309c7917505291072a4a44d711a36c0f74';

COMMENT ON CONSTRAINT "__subject_gate_tally_key_digest_nipma3ij67" ON "__grizzle_checks"."stored_s5a2oxz5d2" IS 'key SubjectGateTally(digest)';

COMMENT ON TABLE "__grizzle_checks"."stored_rdvee62xwf" IS 'stored canonical relation 3b1a55bc1f2a6c86bd157f15def8ffadb6fcc53a727a47fce7babdefba3c5fa5';

COMMENT ON CONSTRAINT "__subject_refusal_tally_key_digest_ilvg7onjtz" ON "__grizzle_checks"."stored_rdvee62xwf" IS 'key SubjectRefusalTally(digest)';

COMMENT ON TABLE "__grizzle_checks"."stored_wbziovqxhw" IS 'stored canonical relation b828ea33711ced8c21c33d667f3260087d08dec95e04a197e0a7265d374c93c8';

COMMENT ON CONSTRAINT "__test_tally_key_source_store_i4jm47v7g7" ON "__grizzle_checks"."stored_wbziovqxhw" IS 'key TestTally(source, store)';

COMMENT ON TABLE "__grizzle_checks"."stored_4buqg2mj2c" IS 'stored canonical relation dd56f568891855918d14d0215450952354e8000afd2e52fdbedc3d28aabb05db';

COMMENT ON CONSTRAINT "__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5" ON "__grizzle_checks"."stored_4buqg2mj2c" IS 'key __canonical_dd56f56889185591(check, digest)';

COMMENT ON TABLE "__grizzle_checks"."stored_woa4twhhcv" IS 'stored canonical relation e7a209945acc086d7cf1abc079ee136398831b8237afd27e211e5e4429e19309';

COMMENT ON CONSTRAINT "__refusal_tally_key_source_store_staifhdokc" ON "__grizzle_checks"."stored_woa4twhhcv" IS 'key RefusalTally(source, store)';

COMMENT ON TABLE "__grizzle_checks"."stored_orjelfr7bu" IS 'stored canonical relation f82110e2236e35ed2313355a2ea47f8a71b972a4f73bbc925766f65f9c01878d';

COMMENT ON CONSTRAINT "__subject_ran_tally_key_digest_xgsprncdsv" ON "__grizzle_checks"."stored_orjelfr7bu" IS 'key SubjectRanTally(digest)';
