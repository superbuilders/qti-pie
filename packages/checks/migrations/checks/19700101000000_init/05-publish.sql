CREATE ROLE :"check_pulls__check_loader" LOGIN NOINHERIT;

GRANT :"check_pulls__check_loader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"check_pulls__check_reader" LOGIN NOINHERIT;

GRANT :"check_pulls__check_reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"check_pulls__loader" NOLOGIN;

GRANT :"check_pulls__loader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"check_pulls__reader" NOLOGIN;

GRANT :"check_pulls__reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE SCHEMA "__check_pulls";

CREATE SCHEMA "__checks";

CREATE VIEW "__check_pulls"."refusal_tally" ("source", "store", "n") AS
SELECT "v9"."source", "v9"."store", "v9"."n"
FROM "check_pulls"."__stored_psfxe5ptkj" AS "v9";

CREATE VIEW "__check_pulls"."test_tally" ("source", "store", "n") AS
SELECT "v10"."source", "v10"."store", "v10"."n"
FROM "check_pulls"."__stored_vjzuycbz6k" AS "v10";

CREATE VIEW "__checks"."pull" ("kind", "kind_name", "registry", "source", "store") AS
SELECT "v1"."kind", ("checks"."__pull_kind_names_flgw5ugn3g"())["v1"."kind" + 1]::"pg_catalog"."text", "v1"."registry", "v1"."source", "v1"."store"
FROM "checks"."pull" AS "v1";

CREATE VIEW "__checks"."pull_done" ("refused", "source", "store", "tests") AS
SELECT "v2"."refused", "v2"."source", "v2"."store", "v2"."tests"
FROM "checks"."pull_done" AS "v2";

CREATE VIEW "__checks"."pull_test" ("digest", "registry", "source", "store", "test") AS
SELECT "v3"."digest", "v3"."registry", "v3"."source", "v3"."store", "v3"."test"
FROM "checks"."pull_test" AS "v3";

CREATE VIEW "__checks"."ran" ("check", "check_name", "digest") AS
SELECT "v4"."check", ("checks"."__check_names_ketpnmcchy"())["v4"."check" + 1]::"pg_catalog"."text", "v4"."digest"
FROM "checks"."ran" AS "v4";

CREATE VIEW "__checks"."refusal" ("check", "check_name", "code", "code_name", "digest", "path", "why") AS
SELECT "v5"."check", ("checks"."__check_names_ketpnmcchy"())["v5"."check" + 1]::"pg_catalog"."text", "v5"."code", ("checks"."__code_names_jqiwzuwdr7"())["v5"."code" + 1]::"pg_catalog"."text", "v5"."digest", "v5"."path", "v5"."why"
FROM "checks"."refusal" AS "v5";

CREATE VIEW "__checks"."refused_record" ("identifier", "line", "source", "store", "digest", "reason", "reason_name") AS
SELECT "v6"."identifier", "v6"."line", "v6"."source", "v6"."store", "v6"."digest", "v6"."reason", ("checks"."__record_refusal_names_ktliqvm2le"())["v6"."reason" + 1]::"pg_catalog"."text"
FROM "checks"."refused_record" AS "v6";

CREATE VIEW "__checks"."subject" ("digest", "registry", "test") AS
SELECT "v7"."digest", "v7"."registry", "v7"."test"
FROM "checks"."subject" AS "v7";

CREATE VIEW "__checks"."subject_gate" ("digest", "grade", "grade_name") AS
SELECT "v8"."digest", "v8"."grade", ("checks"."__gate_grade_names_aptvx24adr"())["v8"."grade" + 1]::"pg_catalog"."text"
FROM "checks"."subject_gate" AS "v8";

CREATE VIEW "__checks"."__stored_sc77z6tcqu" ("source", "store") AS
SELECT "v11"."source", "v11"."store"
FROM "checks"."__stored_5ssib3e4s6" AS "v11";

CREATE VIEW "__checks"."__stored_rirkhokz5i" ("source", "store") AS
SELECT "v12"."source", "v12"."store"
FROM "checks"."__stored_fu7gipidsa" AS "v12";

GRANT :"check_pulls__loader" TO :"check_pulls__check_loader" WITH INHERIT FALSE, SET TRUE;

GRANT :"check_pulls__reader" TO :"check_pulls__check_reader" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks" TO :"check_pulls__check_loader";

GRANT EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text") TO :"check_pulls__check_loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks" TO :"check_pulls__check_reader";

GRANT EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text") TO :"check_pulls__check_reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks", "check_pulls", "__checks", "__check_pulls" TO :"check_pulls__loader";

GRANT SELECT ON TABLE "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__check_pulls"."refusal_tally", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate", "__check_pulls"."test_tally", "__checks"."__stored_sc77z6tcqu", "__checks"."__stored_rirkhokz5i" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull_done" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull_test" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."ran" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."refusal" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."refused_record" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."subject" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."subject_gate" TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]) TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_lsatdepoob"(), "checks"."__constant_pead3fiji3"(), "checks"."__constant_6nmxnxxdrw"(), "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_jqiwzuwdr7"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_hixyerazhk"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"(), "checks"."__row_2qrg5vvd6w"("pg_catalog"."text"), "checks"."__row_krajr6bahw"("checks"."check", "checks"."code"), "checks"."__row_4kaaiqgyvv"("pg_catalog"."text") TO :"check_pulls__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks", "check_pulls", "__checks", "__check_pulls" TO :"check_pulls__reader";

GRANT SELECT ON TABLE "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__check_pulls"."refusal_tally", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate", "__check_pulls"."test_tally", "__checks"."__stored_sc77z6tcqu", "__checks"."__stored_rirkhokz5i" TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]) TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_lsatdepoob"(), "checks"."__constant_pead3fiji3"(), "checks"."__constant_6nmxnxxdrw"(), "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_jqiwzuwdr7"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_hixyerazhk"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"() TO :"check_pulls__reader";

GRANT SELECT ON TABLE "checks"."__ledger" TO :"check_pulls__check_loader", :"check_pulls__check_reader";

ALTER ROLE :"check_pulls__check_loader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"check_pulls__check_loader" SET extra_float_digits = '1';

ALTER ROLE :"check_pulls__check_loader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"check_pulls__check_loader" SET bytea_output = 'hex';

ALTER ROLE :"check_pulls__check_loader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_loader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_loader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_loader" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"check_pulls__check_reader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"check_pulls__check_reader" SET extra_float_digits = '1';

ALTER ROLE :"check_pulls__check_reader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"check_pulls__check_reader" SET bytea_output = 'hex';

ALTER ROLE :"check_pulls__check_reader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_reader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_reader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_reader" SET plan_cache_mode = 'force_generic_plan';

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "checks", "check_pulls", "__checks", "__check_pulls" FROM PUBLIC;

REVOKE ALL ON TABLE "checks"."pull", "checks"."pull_done", "checks"."pull_test", "checks"."ran", "checks"."refusal", "checks"."refused_record", "checks"."subject", "checks"."subject_gate", "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__check_pulls"."refusal_tally", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate", "__check_pulls"."test_tally", "__checks"."__stored_sc77z6tcqu", "__checks"."__stored_rirkhokz5i" FROM PUBLIC;

REVOKE ALL ON DOMAIN "checks"."__sha256", "checks"."check", "checks"."code", "checks"."gate_grade", "checks"."pull_kind", "checks"."record_refusal", "checks"."__text_sg6rzm6gb5", "checks"."__text_dnkyev2flm", "checks"."__text_ptbuuwsap2", "checks"."__text_4f7z5e2bd6", "checks"."__domain_azhscbpabj" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "check_pulls" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "check_pulls" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TYPES FROM PUBLIC;

COMMENT ON FUNCTION "checks"."__constant_lsatdepoob"() IS 'closed constant 1b49e215eac1a3be69cd919f8b4f54556dfeb1e93655dfe12a1c9bd903aa7ef0';

COMMENT ON FUNCTION "checks"."__constant_pead3fiji3"() IS 'closed constant 2cdf2596441e525d83b1fc7c74b8872c913ee148d7a60ff332e4eccf38bec22e';

COMMENT ON FUNCTION "checks"."__constant_6nmxnxxdrw"() IS 'closed constant a585ba40d56d3b447f49507daa57edab3b56b97843ade4ef985abd2e1ee71853';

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

COMMENT ON FUNCTION "checks"."__row_krajr6bahw"("checks"."check", "checks"."code") IS 'row function 72a065b3de825ebed1cf9986f2edc0ad4c7e584ae3f69f176ceb9e2a9234afc0';

COMMENT ON FUNCTION "checks"."__row_2qrg5vvd6w"("pg_catalog"."text") IS 'row function 0dd0159b7686e563bb841d49811456b9abf29d1d2d54abc516c563308e61f15d';

COMMENT ON DOMAIN "checks"."__domain_azhscbpabj" IS 'domain of definition 39922592cedecf769d6df372d6df99e0b82206b0bf6dacd9722d0490f83cc782';

COMMENT ON DOMAIN "checks"."__text_4f7z5e2bd6" IS 'text domain of definition 0f9fedc090782d30b6e3be7fc8368fa4f1752c27eaba3fd84e93b77454a35c07';

COMMENT ON DOMAIN "checks"."__text_dnkyev2flm" IS 'text domain of definition 3baa06dd82d23abb9d6e7f460956960508d934110a3dc677d57744ab17b1c122';

COMMENT ON DOMAIN "checks"."__text_sg6rzm6gb5" IS 'text domain of definition 8796a4f519eea31c758b558ac227f0e23ae17fed7ca557738d408f95b7a338b6';

COMMENT ON DOMAIN "checks"."__text_ptbuuwsap2" IS 'text domain of definition ece49a89bc409a189bda33a6cb35eada597be269b9a42e9f3fc53b9120704c59';

COMMENT ON TYPE "checks"."__delta_news_pull_cm3zdeusge" IS 'delta of news of Pull';

COMMENT ON TYPE "checks"."__delta_news_pull_done_xmz5haq4bg" IS 'delta of news of PullDone';

COMMENT ON TYPE "checks"."__delta_news_pull_test_tiglot3yc4" IS 'delta of news of PullTest';

COMMENT ON TYPE "checks"."__delta_olds_refusal_tally_75ef4vvuv5" IS 'delta of olds of RefusalTally';

COMMENT ON TYPE "checks"."__delta_news_refused_record_npdgxuztij" IS 'delta of news of RefusedRecord';

COMMENT ON TYPE "checks"."__delta_olds_test_tally_dua4bttqym" IS 'delta of olds of TestTally';

COMMENT ON TYPE "checks"."__delta_news_canonical_bedbaa_0792195_c_23_k6slijgwek" IS 'delta of news of __canonical_bedbaa0792195c23';

COMMENT ON TYPE "checks"."__delta_olds_canonical_bedbaa_0792195_c_23_xlstbyfs4s" IS 'delta of olds of __canonical_bedbaa0792195c23';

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

COMMENT ON TABLE "check_pulls"."__stored_psfxe5ptkj" IS 'stored canonical relation 890cb9b8be99cddfd586be2627ed4d2e97eeabb51b25e059cc9d54f7f97e65cd';

COMMENT ON CONSTRAINT "__refusal_tally_key_source_store_qhw73hij67" ON "check_pulls"."__stored_psfxe5ptkj" IS 'key RefusalTally(source, store)';

COMMENT ON TABLE "check_pulls"."__stored_vjzuycbz6k" IS 'stored canonical relation ab0dec21fd8f6dab506a970b4777139b16fdcfaea4e36de44b0a2d204cc90b43';

COMMENT ON CONSTRAINT "__test_tally_key_source_store_reec7khtp5" ON "check_pulls"."__stored_vjzuycbz6k" IS 'key TestTally(source, store)';

COMMENT ON TABLE "checks"."__stored_5ssib3e4s6" IS 'stored canonical relation bedbaa0792195c232dac81e551423c2e8e6eab8681966bba8d7e014c18f66656';

COMMENT ON CONSTRAINT "__canonical_bedbaa_0792195_c_23_key_source_store_7aprp3knmo" ON "checks"."__stored_5ssib3e4s6" IS 'key __canonical_bedbaa0792195c23(source, store)';

COMMENT ON TABLE "checks"."__stored_fu7gipidsa" IS 'stored canonical relation c21a7ebf9325935926c2573db6fb0eaa6329e4dd881427f2bafa9374c9c6ba9e';

COMMENT ON CONSTRAINT "__canonical_c_21_a_7_ebf_93259359_key_source_store_oawdp24chx" ON "checks"."__stored_fu7gipidsa" IS 'key __canonical_c21a7ebf93259359(source, store)';

COMMENT ON INDEX "checks"."__pull_ix_kind_store_source_niwvtyfh3q" IS 'btree index Pull(kind, store, source)';

COMMENT ON INDEX "checks"."__pull_test_ix_digest_registry_test_r7csyhpbgw" IS 'btree index PullTest(digest, registry, test)';

COMMENT ON INDEX "checks"."__pull_test_ix_registry_source_store_vzhitqqv4n" IS 'btree index PullTest(registry, source, store)';

COMMENT ON INDEX "checks"."__pull_test_ix_store_test_source_p4vzsrmytn" IS 'btree index PullTest(store, test, source)';

COMMENT ON INDEX "checks"."__refused_record_ix_store_digest_source_pr42vtu6z5" IS 'btree index RefusedRecord(store, digest, source)';

COMMENT ON FUNCTION "checks"."__judge_pull_done_in_refusal_tally_dqe73ga5wg"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]) IS 'the rule judge''s block of rule PullDone(store, source, refused) in RefusalTally(store, source, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_pull_done_in_test_tally_h2thz43ha6"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_olds_test_tally_dua4bttqym"[]) IS 'the rule judge''s block of rule PullDone(store, source, tests) in TestTally(store, source, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_pull_done_xvmyrx6k3l"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of PullDone and the relations its rules join it to';

COMMENT ON FUNCTION "checks"."__judge_net_pull_3wmsavcrqq"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Pull the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_pull_done_7yorvc7qc5"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of PullDone the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__upkeep_refusal_tally_czsppbxg33"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_news_refused_record_npdgxuztij"[]) IS 'the rule judge''s upkeep of stored relation RefusalTally';

COMMENT ON FUNCTION "checks"."__upkeep_test_tally_2oscimxthy"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_news_pull_test_tiglot3yc4"[]) IS 'the rule judge''s upkeep of stored relation TestTally';

COMMENT ON FUNCTION "checks"."__judge_pull_orkg5ggswc"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of Pull and the relations they read beside it';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_bedbaa_0792195_c_23_vqyw7j37mv"("checks"."__delta_news_pull_done_xmz5haq4bg"[]) IS 'the rule judge''s upkeep of stored relation __canonical_bedbaa0792195c23: the facts a write gains';

COMMENT ON FUNCTION "checks"."__judge_pull_done_okxnv2ohdd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of PullDone and the relations they read beside it';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_c_21_a_7_ebf_93259359_ozjxlx3kqv"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_olds_canonical_bedbaa_0792195_c_23_xlstbyfs4s"[]) IS 'the rule judge''s upkeep of stored relation __canonical_c21a7ebf93259359: the facts a write gains';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_c_21_a_7_ebf_93259359_ed4mrywcx6"("checks"."__delta_news_canonical_bedbaa_0792195_c_23_k6slijgwek"[]) IS 'the rule judge''s upkeep of stored relation __canonical_c21a7ebf93259359: the facts a write withdraws';

COMMENT ON FUNCTION "checks"."__judge_pull_5jixpaj2au"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of Pull and the relations they read beside it';

COMMENT ON TABLE "checks"."__judge_log_qq44cakm4v" IS 'the rule judge''s log of schema Checks';

COMMENT ON CONSTRAINT "__judge_slot_ywqfnc5bnl" ON "checks"."__judge_log_qq44cakm4v" IS 'the slot of the rule judge''s log of schema Checks';

COMMENT ON FUNCTION "checks"."__capture_pull_urc7ifqg55"() IS 'rule capture of Pull';

COMMENT ON FUNCTION "checks"."__capture_pull_done_mevwshopam"() IS 'rule capture of PullDone';

COMMENT ON FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"() IS 'rule capture of PullTest';

COMMENT ON FUNCTION "checks"."__capture_refusal_tally_k4vu7kwnn3"() IS 'rule capture of RefusalTally';

COMMENT ON FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"() IS 'rule capture of RefusedRecord';

COMMENT ON FUNCTION "checks"."__capture_test_tally_jssznuwx6p"() IS 'rule capture of TestTally';

COMMENT ON FUNCTION "checks"."__capture_canonical_bedbaa_0792195_c_23_hpl53fwi3i"() IS 'rule capture of __canonical_bedbaa0792195c23';

COMMENT ON FUNCTION "checks"."__immutable_pull_ahi7lf2aks"() IS 'immutability guard of Pull';

COMMENT ON FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"() IS 'immutability guard of PullDone';

COMMENT ON FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"() IS 'immutability guard of PullTest';

COMMENT ON FUNCTION "checks"."__immutable_ran_57buvbbo56"() IS 'immutability guard of Ran';

COMMENT ON FUNCTION "checks"."__immutable_refusal_sj56uxdaao"() IS 'immutability guard of Refusal';

COMMENT ON FUNCTION "checks"."__immutable_refused_record_mmc332er2k"() IS 'immutability guard of RefusedRecord';

COMMENT ON FUNCTION "checks"."__immutable_subject_iprmbj7rm2"() IS 'immutability guard of Subject';

COMMENT ON FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"() IS 'immutability guard of SubjectGate';

COMMENT ON VIEW "__checks"."__stored_sc77z6tcqu" IS 'whole view of stored canonical relation bedbaa0792195c232dac81e551423c2e8e6eab8681966bba8d7e014c18f66656';

COMMENT ON VIEW "__checks"."__stored_rirkhokz5i" IS 'whole view of stored canonical relation c21a7ebf9325935926c2573db6fb0eaa6329e4dd881427f2bafa9374c9c6ba9e';
