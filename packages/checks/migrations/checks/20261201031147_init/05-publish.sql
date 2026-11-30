CREATE ROLE :"checks__check_loader" LOGIN NOINHERIT;

CREATE ROLE :"checks__check_reader" LOGIN NOINHERIT;

CREATE ROLE :"checks__loader" NOLOGIN;

CREATE ROLE :"checks__reader" NOLOGIN;

CREATE SCHEMA "__checks";

CREATE VIEW "__checks"."pull" ("kind", "kind_name", "registry", "source", "store") AS
SELECT "r1"."kind", ("checks"."__pull_kind_names_flgw5ugn3g"())["r1"."kind" + 1]::"pg_catalog"."text", "r1"."registry", "r1"."source", "r1"."store"
FROM "checks"."pull" AS "r1";

CREATE VIEW "__checks"."pull_done" ("source", "store") AS
SELECT "r1"."source", "r1"."store"
FROM "checks"."pull_done" AS "r1";

CREATE VIEW "__checks"."pull_test" ("digest", "registry", "source", "store", "test") AS
SELECT "r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test"
FROM "checks"."pull_test" AS "r1";

CREATE VIEW "__checks"."ran" ("check", "check_name", "digest") AS
SELECT "r1"."check", ("checks"."__check_names_ketpnmcchy"())["r1"."check" + 1]::"pg_catalog"."text", "r1"."digest"
FROM "checks"."ran" AS "r1";

CREATE VIEW "__checks"."refusal" ("check", "check_name", "code", "code_name", "digest", "path", "why") AS
SELECT "r1"."check", ("checks"."__check_names_ketpnmcchy"())["r1"."check" + 1]::"pg_catalog"."text", "r1"."code", ("checks"."__code_names_jqiwzuwdr7"())["r1"."code" + 1]::"pg_catalog"."text", "r1"."digest", "r1"."path", "r1"."why"
FROM "checks"."refusal" AS "r1";

CREATE VIEW "__checks"."refused_record" ("identifier", "line", "source", "store", "digest", "reason", "reason_name") AS
SELECT "r1"."identifier", "r1"."line", "r1"."source", "r1"."store", "r1"."digest", "r1"."reason", ("checks"."__record_refusal_names_ktliqvm2le"())["r1"."reason" + 1]::"pg_catalog"."text"
FROM "checks"."refused_record" AS "r1";

CREATE VIEW "__checks"."subject" ("digest", "registry", "test") AS
SELECT "r1"."digest", "r1"."registry", "r1"."test"
FROM "checks"."subject" AS "r1";

CREATE VIEW "__checks"."subject_gate" ("digest", "grade", "grade_name") AS
SELECT "r1"."digest", "r1"."grade", ("checks"."__gate_grade_names_aptvx24adr"())["r1"."grade" + 1]::"pg_catalog"."text"
FROM "checks"."subject_gate" AS "r1";

GRANT :"checks__loader" TO :"checks__check_loader" WITH INHERIT FALSE, SET TRUE;

GRANT :"checks__reader" TO :"checks__check_reader" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks" TO :"checks__check_loader";

GRANT EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text") TO :"checks__check_loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks" TO :"checks__check_reader";

GRANT EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text") TO :"checks__check_reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks", "__checks" TO :"checks__loader";

GRANT SELECT ON TABLE "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull_done" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull_test" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."ran" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."refusal" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."refused_record" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."subject" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks"."subject_gate" TO :"checks__loader";

GRANT EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"checks__loader";

GRANT EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]) TO :"checks__loader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_pead3fiji3"(), "checks"."__closed_row_cq3qq2e2aa"(bigint[], bigint, bigint, bit varying), "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_jqiwzuwdr7"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_hixyerazhk"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"(), "checks"."__row_2qrg5vvd6w"("pg_catalog"."text"), "checks"."__row_cvq7lczbzy"("checks"."check", "checks"."code"), "checks"."__row_4kaaiqgyvv"("pg_catalog"."text") TO :"checks__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks", "__checks" TO :"checks__reader";

GRANT SELECT ON TABLE "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate" TO :"checks__reader";

GRANT EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"checks__reader";

GRANT EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]) TO :"checks__reader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_pead3fiji3"(), "checks"."__closed_row_cq3qq2e2aa"(bigint[], bigint, bigint, bit varying), "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_jqiwzuwdr7"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_hixyerazhk"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"() TO :"checks__reader";

GRANT SELECT ON TABLE "checks"."__ledger" TO :"checks__check_loader", :"checks__check_reader";

ALTER ROLE :"checks__check_loader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"checks__check_loader" SET extra_float_digits = '1';

ALTER ROLE :"checks__check_loader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"checks__check_loader" SET bytea_output = 'hex';

ALTER ROLE :"checks__check_loader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"checks__check_loader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"checks__check_loader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"checks__check_loader" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"checks__check_reader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"checks__check_reader" SET extra_float_digits = '1';

ALTER ROLE :"checks__check_reader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"checks__check_reader" SET bytea_output = 'hex';

ALTER ROLE :"checks__check_reader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"checks__check_reader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"checks__check_reader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"checks__check_reader" SET plan_cache_mode = 'force_generic_plan';

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "checks", "__checks" FROM PUBLIC;

REVOKE ALL ON TABLE "checks"."pull", "checks"."pull_done", "checks"."pull_test", "checks"."ran", "checks"."refusal", "checks"."refused_record", "checks"."subject", "checks"."subject_gate", "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate" FROM PUBLIC;

REVOKE ALL ON DOMAIN "checks"."__sha256", "checks"."check", "checks"."code", "checks"."gate_grade", "checks"."pull_kind", "checks"."record_refusal", "checks"."__text_sg6rzm6gb5", "checks"."__text_dnkyev2flm", "checks"."__text_ptbuuwsap2", "checks"."__text_4f7z5e2bd6", "checks"."__domain_gfw43vigph" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TYPES FROM PUBLIC;

COMMENT ON FUNCTION "checks"."__constant_pead3fiji3"() IS 'closed constant 2cdf2596441e525d83b1fc7c74b8872c913ee148d7a60ff332e4eccf38bec22e';

COMMENT ON FUNCTION "checks"."__closed_row_cq3qq2e2aa"(bigint[], bigint, bigint, bit varying) IS 'library function closedRow (e0d05052ca72a16365ada509200b41a96287f5bf7828be0f6a8a8fea8f8bfa0d)';

COMMENT ON FUNCTION "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text") IS 'library function textDigest (da364432aaff69eb9ff03bb55dd710826331c1394522123ddfb92b1e3d7c5ba7)';

COMMENT ON FUNCTION "checks"."__check_names_ketpnmcchy"() IS 'names of roster Check (a684384818c45f4b1f563d748be0e18776480e090776087d231376dbd8803859)';

COMMENT ON FUNCTION "checks"."__code_names_jqiwzuwdr7"() IS 'names of roster Code (24a730dbaaeade1960226b3ed5412689dee58d39e2064f4e90922a6d83da97ea)';

COMMENT ON FUNCTION "checks"."__gate_grade_names_aptvx24adr"() IS 'names of roster GateGrade (a2a23c80d7e9b996182d4b2c999db187b9e94e1eac64d4fc747601b62d3ee002)';

COMMENT ON FUNCTION "checks"."__pull_kind_names_flgw5ugn3g"() IS 'names of roster PullKind (f758efbfc03651eff9e70ee37b6e1f4d90e9f4ed1d042ecce4a3b3a1cdf77707)';

COMMENT ON FUNCTION "checks"."__record_refusal_names_ktliqvm2le"() IS 'names of roster RecordRefusal (6f249f40e3bb1f4ab01a98300a7627249edb3b2ae659144c6ecb1c33bbb09e87)';

COMMENT ON FUNCTION "checks"."__check_live_5s3pjckw3u"() IS 'live codes of roster Check (591ae590686ec68aa03e699030fe62fdeae06b893d263428aab7d66397d0f1fe)';

COMMENT ON FUNCTION "checks"."__code_live_hixyerazhk"() IS 'live codes of roster Code (984c80a55441b00bda8b39e9a1809f2edd74837fc5a2c01260ec9c8f7220c9c8)';

COMMENT ON FUNCTION "checks"."__gate_grade_live_ecget4gpxy"() IS 'live codes of roster GateGrade (9eded03305dc3b71a9ff087d6c7dc83f77fd3ee7f4793a489bbb0b1704a87f51)';

COMMENT ON FUNCTION "checks"."__pull_kind_live_7ukl653eoy"() IS 'live codes of roster PullKind (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "checks"."__record_refusal_live_anmys5y4zp"() IS 'live codes of roster RecordRefusal (172efd8b2eef24193d3dce248edca3d8416daad89c20bd6348c3a5d0e86d4d5b)';

COMMENT ON FUNCTION "checks"."__row_4kaaiqgyvv"("pg_catalog"."text") IS 'row function ebd85bd6685341a45296d0e1bf0313159d9a696ae8ac78a12b363a711e3aaf0b';

COMMENT ON FUNCTION "checks"."__row_cvq7lczbzy"("checks"."check", "checks"."code") IS 'row function c64ae8b79e786b278ddba8c5ffb5edeb8ac6f94e0d0c5f9ee004ae7cbeb95a9e';

COMMENT ON FUNCTION "checks"."__row_2qrg5vvd6w"("pg_catalog"."text") IS 'row function 0dd0159b7686e563bb841d49811456b9abf29d1d2d54abc516c563308e61f15d';

COMMENT ON DOMAIN "checks"."__domain_gfw43vigph" IS 'domain of definition 39922592cedecf769d6df372d6df99e0b82206b0bf6dacd9722d0490f83cc782';

COMMENT ON DOMAIN "checks"."__text_4f7z5e2bd6" IS 'text domain of definition 0f9fedc090782d30b6e3be7fc8368fa4f1752c27eaba3fd84e93b77454a35c07';

COMMENT ON DOMAIN "checks"."__text_dnkyev2flm" IS 'text domain of definition 3baa06dd82d23abb9d6e7f460956960508d934110a3dc677d57744ab17b1c122';

COMMENT ON DOMAIN "checks"."__text_sg6rzm6gb5" IS 'text domain of definition 8796a4f519eea31c758b558ac227f0e23ae17fed7ca557738d408f95b7a338b6';

COMMENT ON DOMAIN "checks"."__text_ptbuuwsap2" IS 'text domain of definition ece49a89bc409a189bda33a6cb35eada597be269b9a42e9f3fc53b9120704c59';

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

COMMENT ON INDEX "checks"."__pull_ix_kind_store_source_niwvtyfh3q" IS 'btree index Pull(kind, store, source)';

COMMENT ON INDEX "checks"."__pull_test_ix_digest_registry_test_r7csyhpbgw" IS 'btree index PullTest(digest, registry, test)';

COMMENT ON INDEX "checks"."__pull_test_ix_registry_source_store_vzhitqqv4n" IS 'btree index PullTest(registry, source, store)';

COMMENT ON INDEX "checks"."__pull_test_ix_store_test_source_p4vzsrmytn" IS 'btree index PullTest(store, test, source)';

COMMENT ON INDEX "checks"."__refused_record_ix_store_digest_source_pr42vtu6z5" IS 'btree index RefusedRecord(store, digest, source)';

COMMENT ON FUNCTION "checks"."__immutable_pull_ahi7lf2aks"() IS 'immutability guard of Pull';

COMMENT ON FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"() IS 'immutability guard of PullDone';

COMMENT ON FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"() IS 'immutability guard of PullTest';

COMMENT ON FUNCTION "checks"."__immutable_ran_57buvbbo56"() IS 'immutability guard of Ran';

COMMENT ON FUNCTION "checks"."__immutable_refusal_sj56uxdaao"() IS 'immutability guard of Refusal';

COMMENT ON FUNCTION "checks"."__immutable_refused_record_mmc332er2k"() IS 'immutability guard of RefusedRecord';

COMMENT ON FUNCTION "checks"."__immutable_subject_iprmbj7rm2"() IS 'immutability guard of Subject';

COMMENT ON FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"() IS 'immutability guard of SubjectGate';
