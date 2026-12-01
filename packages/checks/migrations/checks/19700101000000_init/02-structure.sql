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

CREATE TABLE "check_pulls"."__stored_psfxe5ptkj" ("source", "store", "n") AS
SELECT "r14"."c26"::"checks"."__domain_azhscbpabj" AS "source", "r14"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r14"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r4"."c7"::bigint AS "c26", "r4"."c8"::"pg_catalog"."text" AS "c27", "r4"."c9"::bigint AS "c28" FROM (SELECT "r1"."source", "r1"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r1" GROUP BY "r1"."source", "r1"."store") AS "r4"("c7", "c8", "c9") UNION SELECT "r5"."source"::bigint AS "c26", "r5"."store"::"pg_catalog"."text" AS "c27", (0::bigint)::bigint AS "c28" FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source", "r8"."store" FROM "checks"."refused_record" AS "r8" WHERE "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" AND "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" OFFSET 0) AS "r11"("c19", "c20")))) AS "r14"("c26", "c27", "c28")
WITH NO DATA;

ALTER TABLE "check_pulls"."__stored_psfxe5ptkj" ADD CONSTRAINT "__refusal_tally_key_source_store_qhw73hij67" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "check_pulls"."__stored_psfxe5ptkj" FROM PUBLIC;

CREATE TABLE "check_pulls"."__stored_vjzuycbz6k" ("source", "store", "n") AS
SELECT "r14"."c26"::"checks"."__domain_azhscbpabj" AS "source", "r14"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r14"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r4"."c7"::bigint AS "c26", "r4"."c8"::"pg_catalog"."text" AS "c27", "r4"."c9"::bigint AS "c28" FROM (SELECT "r1"."source", "r1"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r1" GROUP BY "r1"."source", "r1"."store") AS "r4"("c7", "c8", "c9") UNION SELECT "r5"."source"::bigint AS "c26", "r5"."store"::"pg_catalog"."text" AS "c27", (0::bigint)::bigint AS "c28" FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source", "r8"."store" FROM "checks"."pull_test" AS "r8" WHERE "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" AND "r8"."source" = "r5"."source" AND "r8"."store" = "r5"."store" OFFSET 0) AS "r11"("c19", "c20")))) AS "r14"("c26", "c27", "c28")
WITH NO DATA;

ALTER TABLE "check_pulls"."__stored_vjzuycbz6k" ADD CONSTRAINT "__test_tally_key_source_store_reec7khtp5" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "check_pulls"."__stored_vjzuycbz6k" FROM PUBLIC;

CREATE TABLE "checks"."__stored_5ssib3e4s6" ("source", "store") AS
SELECT "r17"."c27"::"checks"."__domain_azhscbpabj" AS "source", "r17"."c28"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM ((SELECT "r1"."source"::bigint AS "c27", "r1"."store"::"pg_catalog"."text" AS "c28" FROM "checks"."pull_done" AS "r1" WHERE EXISTS (SELECT 1 FROM (SELECT "r4"."source", "r4"."store" FROM "checks"."pull" AS "r4" WHERE "r4"."kind" = 2::smallint AND "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" AND "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" OFFSET 0) AS "r7"("c10", "c11")) UNION SELECT "r9"."source"::bigint AS "c27", "r9"."store"::"pg_catalog"."text" AS "c28" FROM "checks"."pull_done" AS "r9" WHERE EXISTS (SELECT 1 FROM (SELECT "r12"."source", "r12"."store" FROM "checks"."pull" AS "r12" WHERE "r12"."kind" = 1::smallint AND "r12"."source" = "r9"."source" AND "r12"."store" = "r9"."store" AND "r12"."source" = "r9"."source" AND "r12"."store" = "r9"."store" OFFSET 0) AS "r15"("c23", "c24")))) AS "r17"("c27", "c28")
WITH NO DATA;

ALTER TABLE "checks"."__stored_5ssib3e4s6" ADD CONSTRAINT "__canonical_bedbaa_0792195_c_23_key_source_store_7aprp3knmo" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_5ssib3e4s6" FROM PUBLIC;

CREATE TABLE "checks"."__stored_fu7gipidsa" ("source", "store") AS
SELECT "r1"."source" AS "source", "r1"."store"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM "checks"."pull" AS "r1"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r20"."c31", "r20"."c32" FROM ((SELECT "r4"."source"::bigint AS "c31", "r4"."store"::"pg_catalog"."text" AS "c32" FROM "checks"."pull_done" AS "r4" WHERE "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" AND EXISTS (SELECT 1 FROM (SELECT "r7"."source", "r7"."store" FROM "checks"."pull" AS "r7" WHERE "r7"."kind" = 2::smallint AND "r7"."source" = "r4"."source" AND "r7"."store" = "r4"."store" AND "r7"."source" = "r4"."source" AND "r7"."store" = "r4"."store" OFFSET 0) AS "r10"("c14", "c15")) AND "r4"."source" = "r1"."source" AND "r4"."store" = "r1"."store" UNION SELECT "r12"."source"::bigint AS "c31", "r12"."store"::"pg_catalog"."text" AS "c32" FROM "checks"."pull_done" AS "r12" WHERE "r12"."source" = "r1"."source" AND "r12"."store" = "r1"."store" AND EXISTS (SELECT 1 FROM (SELECT "r15"."source", "r15"."store" FROM "checks"."pull" AS "r15" WHERE "r15"."kind" = 1::smallint AND "r15"."source" = "r12"."source" AND "r15"."store" = "r12"."store" AND "r15"."source" = "r12"."source" AND "r15"."store" = "r12"."store" OFFSET 0) AS "r18"("c27", "c28")) AND "r12"."source" = "r1"."source" AND "r12"."store" = "r1"."store")) AS "r20"("c31", "c32") WHERE "r20"."c31" = "r1"."source" AND "r20"."c32" = "r1"."store" AND "r20"."c31" = "r1"."source" AND "r20"."c32" = "r1"."store" OFFSET 0) AS "r22"("c35", "c36"))
WITH NO DATA;

ALTER TABLE "checks"."__stored_fu7gipidsa" ADD CONSTRAINT "__canonical_c_21_a_7_ebf_93259359_key_source_store_oawdp24chx" PRIMARY KEY ("store", "source");

REVOKE ALL ON TABLE "checks"."__stored_fu7gipidsa" FROM PUBLIC;

INSERT INTO "check_pulls"."__stored_psfxe5ptkj" ("source", "store", "n")
SELECT "r1"."c26"::"checks"."__domain_azhscbpabj" AS "source", "r1"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r1"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r2"."c7"::bigint AS "c26", "r2"."c8"::"pg_catalog"."text" AS "c27", "r2"."c9"::bigint AS "c28" FROM (SELECT "r3"."source", "r3"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r3" GROUP BY "r3"."source", "r3"."store") AS "r2"("c7", "c8", "c9") UNION SELECT "r4"."c1" AS "c26", "r4"."c2" AS "c27", "r4"."c3" AS "c28" FROM (SELECT "r5"."source"::bigint, "r5"."store"::"pg_catalog"."text", (0::bigint)::bigint FROM "checks"."pull" AS "r5" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r7"."source", "r7"."store" FROM "checks"."refused_record" AS "r7" WHERE "r7"."source" = "r5"."source" AND "r7"."store" = "r5"."store" OFFSET 0) AS "r6"("c19", "c20")) OFFSET 0::bigint) AS "r4"("c1", "c2", "c3"))) AS "r1"("c26", "c27", "c28");

INSERT INTO "check_pulls"."__stored_vjzuycbz6k" ("source", "store", "n")
SELECT "r8"."c26"::"checks"."__domain_azhscbpabj" AS "source", "r8"."c27"::"checks"."__text_sg6rzm6gb5" AS "store", "r8"."c28"::"checks"."__domain_azhscbpabj" AS "n"
FROM ((SELECT "r9"."c7"::bigint AS "c26", "r9"."c8"::"pg_catalog"."text" AS "c27", "r9"."c9"::bigint AS "c28" FROM (SELECT "r10"."source", "r10"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r10" GROUP BY "r10"."source", "r10"."store") AS "r9"("c7", "c8", "c9") UNION SELECT "r11"."c1" AS "c26", "r11"."c2" AS "c27", "r11"."c3" AS "c28" FROM (SELECT "r12"."source"::bigint, "r12"."store"::"pg_catalog"."text", (0::bigint)::bigint FROM "checks"."pull" AS "r12" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r14"."source", "r14"."store" FROM "checks"."pull_test" AS "r14" WHERE "r14"."source" = "r12"."source" AND "r14"."store" = "r12"."store" OFFSET 0) AS "r13"("c19", "c20")) OFFSET 0::bigint) AS "r11"("c1", "c2", "c3"))) AS "r8"("c26", "c27", "c28");

INSERT INTO "checks"."__stored_5ssib3e4s6" ("source", "store")
SELECT "r15"."c27"::"checks"."__domain_azhscbpabj" AS "source", "r15"."c28"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM ((SELECT "r16"."c1" AS "c27", "r16"."c2" AS "c28" FROM (SELECT "r17"."source"::bigint, "r17"."store"::"pg_catalog"."text" FROM "checks"."pull_done" AS "r17" WHERE EXISTS (SELECT 1 FROM (SELECT "r19"."source", "r19"."store" FROM "checks"."pull" AS "r19" WHERE "r19"."kind" = 2::smallint AND "r19"."source" = "r17"."source" AND "r19"."store" = "r17"."store" OFFSET 0) AS "r18"("c10", "c11")) OFFSET 0::bigint) AS "r16"("c1", "c2") UNION SELECT "r20"."c1" AS "c27", "r20"."c2" AS "c28" FROM (SELECT "r21"."source"::bigint, "r21"."store"::"pg_catalog"."text" FROM "checks"."pull_done" AS "r21" WHERE EXISTS (SELECT 1 FROM (SELECT "r23"."source", "r23"."store" FROM "checks"."pull" AS "r23" WHERE "r23"."kind" = 1::smallint AND "r23"."source" = "r21"."source" AND "r23"."store" = "r21"."store" OFFSET 0) AS "r22"("c23", "c24")) OFFSET 0::bigint) AS "r20"("c1", "c2"))) AS "r15"("c27", "c28");

INSERT INTO "checks"."__stored_fu7gipidsa" ("source", "store")
SELECT "r24"."source" AS "source", "r24"."store"::"checks"."__text_sg6rzm6gb5" AS "store"
FROM "checks"."pull" AS "r24"
WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r26"."c31", "r26"."c32" FROM ((SELECT "r27"."c1" AS "c31", "r27"."c2" AS "c32" FROM (SELECT "r28"."source"::bigint, "r28"."store"::"pg_catalog"."text" FROM "checks"."pull_done" AS "r28" WHERE "r28"."source" = "r24"."source" AND "r28"."store" = "r24"."store" AND (EXISTS (SELECT 1 FROM (SELECT "r30"."source", "r30"."store" FROM "checks"."pull" AS "r30" WHERE "r30"."kind" = 2::smallint AND "r30"."source" = "r28"."source" AND "r30"."store" = "r28"."store" OFFSET 0) AS "r29"("c14", "c15")) AND "r28"."source"::bigint = "r24"."source" AND "r28"."store"::"pg_catalog"."text" = "r24"."store") OFFSET 0::bigint) AS "r27"("c1", "c2") UNION SELECT "r31"."c1" AS "c31", "r31"."c2" AS "c32" FROM (SELECT "r32"."source"::bigint, "r32"."store"::"pg_catalog"."text" FROM "checks"."pull_done" AS "r32" WHERE "r32"."source" = "r24"."source" AND "r32"."store" = "r24"."store" AND (EXISTS (SELECT 1 FROM (SELECT "r34"."source", "r34"."store" FROM "checks"."pull" AS "r34" WHERE "r34"."kind" = 1::smallint AND "r34"."source" = "r32"."source" AND "r34"."store" = "r32"."store" OFFSET 0) AS "r33"("c27", "c28")) AND "r32"."source"::bigint = "r24"."source" AND "r32"."store"::"pg_catalog"."text" = "r24"."store") OFFSET 0::bigint) AS "r31"("c1", "c2"))) AS "r26"("c31", "c32") OFFSET 0) AS "r25"("c35", "c36"));

ALTER TABLE "checks"."pull_done" ADD CONSTRAINT "__pull_done_fk_store_source_ww3memeyja" FOREIGN KEY ("store", "source") REFERENCES "checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."pull_test"
  ADD CONSTRAINT "__pull_test_fk_digest_test_registry_xhablprbtk" FOREIGN KEY ("digest", "test", "registry") REFERENCES "checks"."subject" ("digest", "test", "registry") MATCH SIMPLE,
  ADD CONSTRAINT "__pull_test_fk_store_source_registry_4k74zmztks" FOREIGN KEY ("store", "source", "registry") REFERENCES "checks"."pull" ("store", "source", "registry") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."ran" ADD CONSTRAINT "__ran_fk_digest_wuf27pz7yq" FOREIGN KEY ("digest") REFERENCES "checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."refusal" ADD CONSTRAINT "__refusal_fk_digest_check_yqefmmvls2" FOREIGN KEY ("digest", "check") REFERENCES "checks"."ran" ("digest", "check") MATCH SIMPLE;

ALTER TABLE "checks"."refused_record" ADD CONSTRAINT "__refused_record_fk_store_source_j4zacjx3rl" FOREIGN KEY ("store", "source") REFERENCES "checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."subject_gate" ADD CONSTRAINT "__subject_gate_fk_digest_uphsomfkue" FOREIGN KEY ("digest") REFERENCES "checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;
