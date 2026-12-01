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

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."pull"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."pull_done"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."pull_test"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."ran"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."refusal"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."refused_record"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."subject"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."subject_gate"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

ALTER TABLE "checks"."pull_done" ADD CONSTRAINT "__pull_done_fk_store_source_ww3memeyja" FOREIGN KEY ("store", "source") REFERENCES "checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."pull_test"
  ADD CONSTRAINT "__pull_test_fk_digest_test_registry_xhablprbtk" FOREIGN KEY ("digest", "test", "registry") REFERENCES "checks"."subject" ("digest", "test", "registry") MATCH SIMPLE,
  ADD CONSTRAINT "__pull_test_fk_store_source_registry_4k74zmztks" FOREIGN KEY ("store", "source", "registry") REFERENCES "checks"."pull" ("store", "source", "registry") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."ran" ADD CONSTRAINT "__ran_fk_digest_wuf27pz7yq" FOREIGN KEY ("digest") REFERENCES "checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."refusal" ADD CONSTRAINT "__refusal_fk_digest_check_yqefmmvls2" FOREIGN KEY ("digest", "check") REFERENCES "checks"."ran" ("digest", "check") MATCH SIMPLE;

ALTER TABLE "checks"."refused_record" ADD CONSTRAINT "__refused_record_fk_store_source_j4zacjx3rl" FOREIGN KEY ("store", "source") REFERENCES "checks"."pull" ("store", "source") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "checks"."subject_gate" ADD CONSTRAINT "__subject_gate_fk_digest_uphsomfkue" FOREIGN KEY ("digest") REFERENCES "checks"."subject" ("digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;
