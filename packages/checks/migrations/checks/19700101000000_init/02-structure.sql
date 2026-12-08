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
  CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" CHECK (("checks"."__row_krajr6bahw"("check", "code")) IS TRUE)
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

CREATE TABLE "check_pulls"."__stored_gucp5to4me" ("source", "store", "n") AS
SELECT "r14"."c26" AS "source", "r14"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r14"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r4"."c7" AS "c26", "r4"."c8" AS "c27", "r4"."c9"::bigint AS "c28" FROM (SELECT "r1"."source", "r1"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r1" GROUP BY "r1"."source", "r1"."store") AS "r4"("c7", "c8", "c9") UNION SELECT "r5"."source" AS "c26", "r5"."store" AS "c27", (0::bigint)::bigint AS "c28" FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source", "r8"."store" FROM "checks"."refused_record" AS "r8" WHERE "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" OFFSET 0) AS "r11"("c19", "c20")))) AS "r14"("c26", "c27", "c28")
WITH NO DATA;

ALTER TABLE "check_pulls"."__stored_gucp5to4me" ADD CONSTRAINT "__refusal_tally_key_source_store_ax5gsi6iys" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "check_pulls"."__stored_gucp5to4me" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_voznu3dyjc" ("source", "store", "n") AS
SELECT "r14"."c26" AS "source", "r14"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r14"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r4"."c7" AS "c26", "r4"."c8" AS "c27", "r4"."c9"::bigint AS "c28" FROM (SELECT "r1"."source", "r1"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r1" GROUP BY "r1"."source", "r1"."store") AS "r4"("c7", "c8", "c9") UNION SELECT "r5"."source" AS "c26", "r5"."store" AS "c27", (0::bigint)::bigint AS "c28" FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source", "r8"."store" FROM "checks"."pull_test" AS "r8" WHERE "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" OFFSET 0) AS "r11"("c19", "c20")))) AS "r14"("c26", "c27", "c28")
WITH NO DATA;

ALTER TABLE "check_pulls"."__stored_voznu3dyjc" ADD CONSTRAINT "__test_tally_key_source_store_xs56fflkae" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "check_pulls"."__stored_voznu3dyjc" FROM PUBLIC;

CREATE TABLE "checks"."__stored_dfijuakt53" ("source", "store") AS
SELECT "r1"."source" AS "source", "r1"."store"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM "checks"."pull" AS "r1"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r20"."c31", "r20"."c32" FROM ((SELECT "r4"."source" AS "c31", "r4"."store" AS "c32" FROM "checks"."pull_done" AS "r4" WHERE "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" AND EXISTS (SELECT 1 FROM (SELECT "r7"."source", "r7"."store" FROM "checks"."pull" AS "r7" WHERE "r7"."kind" = 2::smallint AND "r7"."source" = "r4"."source" AND "r7"."store" = "r4"."store" OFFSET 0) AS "r10"("c14", "c15")) UNION SELECT "r12"."source" AS "c31", "r12"."store" AS "c32" FROM "checks"."pull_done" AS "r12" WHERE "r12"."source" = "r1"."source" AND "r12"."store" = "r1"."store" AND EXISTS (SELECT 1 FROM (SELECT "r15"."source", "r15"."store" FROM "checks"."pull" AS "r15" WHERE "r15"."kind" = 1::smallint AND "r15"."source" = "r12"."source" AND "r15"."store" = "r12"."store" OFFSET 0) AS "r18"("c27", "c28")))) AS "r20"("c31", "c32") OFFSET 0) AS "r22"("c35", "c36"))
WITH NO DATA;

ALTER TABLE "checks"."__stored_dfijuakt53" ADD CONSTRAINT "__canonical_3667286_e_2_b_687_ce_5_key_source_store_bpuwnhvutx" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_dfijuakt53" FROM PUBLIC;

CREATE TABLE "checks"."__stored_ttza7shobl" ("source", "store") AS
SELECT "r17"."c27" AS "source", "r17"."c28"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM ((SELECT "r1"."source" AS "c27", "r1"."store" AS "c28" FROM "checks"."pull_done" AS "r1" WHERE EXISTS (SELECT 1 FROM (SELECT "r4"."source", "r4"."store" FROM "checks"."pull" AS "r4" WHERE "r4"."kind" = 2::smallint AND "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" OFFSET 0) AS "r7"("c10", "c11")) UNION SELECT "r9"."source" AS "c27", "r9"."store" AS "c28" FROM "checks"."pull_done" AS "r9" WHERE EXISTS (SELECT 1 FROM (SELECT "r12"."source", "r12"."store" FROM "checks"."pull" AS "r12" WHERE "r12"."kind" = 1::smallint AND "r12"."source" = "r9"."source" AND "r12"."store" = "r9"."store" OFFSET 0) AS "r15"("c23", "c24")))) AS "r17"("c27", "c28")
WITH NO DATA;

ALTER TABLE "checks"."__stored_ttza7shobl" ADD CONSTRAINT "__canonical_f_8_dcf_64_f_560_c_90_ea_key_source_ovzbyrvd3r" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_ttza7shobl" FROM PUBLIC;

INSERT INTO "check_pulls"."__stored_gucp5to4me" ("source", "store", "n")
SELECT "r1"."c26" AS "source", "r1"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r1"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r2"."c7" AS "c26", "r2"."c8" AS "c27", "r2"."c9"::bigint AS "c28" FROM (SELECT "r3"."source", "r3"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r3" GROUP BY "r3"."source", "r3"."store") AS "r2"("c7", "c8", "c9") UNION SELECT "r4"."c1" AS "c26", "r4"."c2" AS "c27", "r4"."c3" AS "c28" FROM (SELECT "r5"."source", "r5"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r7"."source", "r7"."store" FROM "checks"."refused_record" AS "r7" WHERE "r7"."source" = "r5"."source" AND "r7"."store" = "r5"."store" OFFSET 0) AS "r6"("c19", "c20")) OFFSET 0::bigint) AS "r4"("c1", "c2", "c3"))) AS "r1"("c26", "c27", "c28");

INSERT INTO "check_pulls"."__stored_voznu3dyjc" ("source", "store", "n")
SELECT "r8"."c26" AS "source", "r8"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r8"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r9"."c7" AS "c26", "r9"."c8" AS "c27", "r9"."c9"::bigint AS "c28" FROM (SELECT "r10"."source", "r10"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r10" GROUP BY "r10"."source", "r10"."store") AS "r9"("c7", "c8", "c9") UNION SELECT "r11"."c1" AS "c26", "r11"."c2" AS "c27", "r11"."c3" AS "c28" FROM (SELECT "r12"."source", "r12"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r12" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r14"."source", "r14"."store" FROM "checks"."pull_test" AS "r14" WHERE "r14"."source" = "r12"."source" AND "r14"."store" = "r12"."store" OFFSET 0) AS "r13"("c19", "c20")) OFFSET 0::bigint) AS "r11"("c1", "c2", "c3"))) AS "r8"("c26", "c27", "c28");

INSERT INTO "checks"."__stored_dfijuakt53" ("source", "store")
SELECT "r15"."source" AS "source", "r15"."store"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM "checks"."pull" AS "r15"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r17"."c31", "r17"."c32" FROM ((SELECT "r18"."c1" AS "c31", "r18"."c2" AS "c32" FROM (SELECT "r19"."source", "r19"."store" FROM "checks"."pull_done" AS "r19" WHERE "r19"."source" = "r15"."source" AND "r19"."store" = "r15"."store" AND EXISTS (SELECT 1 FROM (SELECT "r21"."source", "r21"."store" FROM "checks"."pull" AS "r21" WHERE "r21"."kind" = 2::smallint AND "r21"."source" = "r19"."source" AND "r21"."store" = "r19"."store" OFFSET 0) AS "r20"("c14", "c15")) OFFSET 0::bigint) AS "r18"("c1", "c2") UNION SELECT "r22"."c1" AS "c31", "r22"."c2" AS "c32" FROM (SELECT "r23"."source", "r23"."store" FROM "checks"."pull_done" AS "r23" WHERE "r23"."source" = "r15"."source" AND "r23"."store" = "r15"."store" AND EXISTS (SELECT 1 FROM (SELECT "r25"."source", "r25"."store" FROM "checks"."pull" AS "r25" WHERE "r25"."kind" = 1::smallint AND "r25"."source" = "r23"."source" AND "r25"."store" = "r23"."store" OFFSET 0) AS "r24"("c27", "c28")) OFFSET 0::bigint) AS "r22"("c1", "c2"))) AS "r17"("c31", "c32") OFFSET 0) AS "r16"("c35", "c36"));

INSERT INTO "checks"."__stored_ttza7shobl" ("source", "store")
SELECT "r26"."c27" AS "source", "r26"."c28"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM ((SELECT "r27"."c1" AS "c27", "r27"."c2" AS "c28" FROM (SELECT "r28"."source", "r28"."store" FROM "checks"."pull_done" AS "r28" WHERE EXISTS (SELECT 1 FROM (SELECT "r30"."source", "r30"."store" FROM "checks"."pull" AS "r30" WHERE "r30"."kind" = 2::smallint AND "r30"."source" = "r28"."source" AND "r30"."store" = "r28"."store" OFFSET 0) AS "r29"("c10", "c11")) OFFSET 0::bigint) AS "r27"("c1", "c2") UNION SELECT "r31"."c1" AS "c27", "r31"."c2" AS "c28" FROM (SELECT "r32"."source", "r32"."store" FROM "checks"."pull_done" AS "r32" WHERE EXISTS (SELECT 1 FROM (SELECT "r34"."source", "r34"."store" FROM "checks"."pull" AS "r34" WHERE "r34"."kind" = 1::smallint AND "r34"."source" = "r32"."source" AND "r34"."store" = "r32"."store" OFFSET 0) AS "r33"("c23", "c24")) OFFSET 0::bigint) AS "r31"("c1", "c2"))) AS "r26"("c27", "c28");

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

COMMENT ON TABLE "check_pulls"."__stored_gucp5to4me" IS 'stored canonical relation 4c19feb8640bd862ef65e8080b271c0a448cbd690cb1890fcfef831537025f42';

COMMENT ON CONSTRAINT "__refusal_tally_key_source_store_ax5gsi6iys" ON "check_pulls"."__stored_gucp5to4me" IS 'key RefusalTally(source, store)';

COMMENT ON TABLE "check_pulls"."__stored_voznu3dyjc" IS 'stored canonical relation 95659b8170020a3bdf8e6c8d02a46e36d9033cf7692099458060e8bcdbb84730';

COMMENT ON CONSTRAINT "__test_tally_key_source_store_xs56fflkae" ON "check_pulls"."__stored_voznu3dyjc" IS 'key TestTally(source, store)';

COMMENT ON TABLE "checks"."__stored_dfijuakt53" IS 'stored canonical relation 3667286e2b687ce50457a08fdfb62978f4bca35ca46e902fa49dcc806a5725d7';

COMMENT ON CONSTRAINT "__canonical_3667286_e_2_b_687_ce_5_key_source_store_bpuwnhvutx" ON "checks"."__stored_dfijuakt53" IS 'key __canonical_3667286e2b687ce5(source, store)';

COMMENT ON TABLE "checks"."__stored_ttza7shobl" IS 'stored canonical relation f8dcf64f560c90eaf62b478d74ef682d93fb616f632b6c3a3c919ea31591c556';

COMMENT ON CONSTRAINT "__canonical_f_8_dcf_64_f_560_c_90_ea_key_source_ovzbyrvd3r" ON "checks"."__stored_ttza7shobl" IS 'key __canonical_f8dcf64f560c90ea(source, store)';
