CREATE ROLE :"check_pulls__check_loader" LOGIN NOINHERIT CONNECTION LIMIT 1;

GRANT :"check_pulls__check_loader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"check_pulls__check_reader" LOGIN NOINHERIT CONNECTION LIMIT 1;

GRANT :"check_pulls__check_reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"check_pulls__loader" NOLOGIN;

GRANT :"check_pulls__loader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"check_pulls__reader" NOLOGIN;

GRANT :"check_pulls__reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE SCHEMA "__check_pulls_ixfxkvtkxn";

CREATE SCHEMA "__checks_ybs4pb5qq2";

CREATE VIEW "__check_pulls_ixfxkvtkxn"."refusal_tally" ("source", "store", "n") AS
SELECT "__STORED_WOA4TWHHCV"."source", "__STORED_WOA4TWHHCV"."store", "__STORED_WOA4TWHHCV"."n"
FROM "check_pulls"."__stored_woa4twhhcv" AS "__STORED_WOA4TWHHCV";

CREATE VIEW "__check_pulls_ixfxkvtkxn"."subject_gate_tally" ("digest", "n") AS
SELECT "__STORED_S5A2OXZ5D2"."digest", "__STORED_S5A2OXZ5D2"."n"
FROM "check_pulls"."__stored_s5a2oxz5d2" AS "__STORED_S5A2OXZ5D2";

CREATE VIEW "__check_pulls_ixfxkvtkxn"."subject_ran_tally" ("digest", "n") AS
SELECT "__STORED_ORJELFR7BU"."digest", "__STORED_ORJELFR7BU"."n"
FROM "check_pulls"."__stored_orjelfr7bu" AS "__STORED_ORJELFR7BU";

CREATE VIEW "__check_pulls_ixfxkvtkxn"."subject_refusal_tally" ("digest", "n") AS
SELECT "__STORED_RDVEE62XWF"."digest", "__STORED_RDVEE62XWF"."n"
FROM "check_pulls"."__stored_rdvee62xwf" AS "__STORED_RDVEE62XWF";

CREATE VIEW "__check_pulls_ixfxkvtkxn"."test_tally" ("source", "store", "n") AS
SELECT "__STORED_WBZIOVQXHW"."source", "__STORED_WBZIOVQXHW"."store", "__STORED_WBZIOVQXHW"."n"
FROM "check_pulls"."__stored_wbziovqxhw" AS "__STORED_WBZIOVQXHW";

CREATE VIEW "__checks_ybs4pb5qq2"."pull" ("kind", "kind_name", "registry", "source", "store") AS
SELECT "PULL"."kind", ("checks"."__pull_kind_names_flgw5ugn3g"())["PULL"."kind" + 1]::"pg_catalog"."text", "PULL"."registry", "PULL"."source", "PULL"."store"
FROM "checks"."pull" AS "PULL";

CREATE VIEW "__checks_ybs4pb5qq2"."pull_done" ("refused", "source", "store", "tests") AS
SELECT "PULL_DONE"."refused", "PULL_DONE"."source", "PULL_DONE"."store", "PULL_DONE"."tests"
FROM "checks"."pull_done" AS "PULL_DONE";

CREATE VIEW "__checks_ybs4pb5qq2"."pull_test" ("digest", "registry", "source", "store", "test") AS
SELECT "PULL_TEST"."digest", "PULL_TEST"."registry", "PULL_TEST"."source", "PULL_TEST"."store", "PULL_TEST"."test"
FROM "checks"."pull_test" AS "PULL_TEST";

CREATE VIEW "__checks_ybs4pb5qq2"."ran" ("check", "check_name", "digest") AS
SELECT "RAN"."check", ("checks"."__check_names_ketpnmcchy"())["RAN"."check" + 1]::"pg_catalog"."text", "RAN"."digest"
FROM "checks"."ran" AS "RAN";

CREATE VIEW "__checks_ybs4pb5qq2"."refusal" ("check", "check_name", "code", "code_name", "digest", "path", "why") AS
SELECT "REFUSAL"."check", ("checks"."__check_names_ketpnmcchy"())["REFUSAL"."check" + 1]::"pg_catalog"."text", "REFUSAL"."code", ("checks"."__code_names_5ccfqxygq2"())["REFUSAL"."code" + 1]::"pg_catalog"."text", "REFUSAL"."digest", "REFUSAL"."path", "REFUSAL"."why"
FROM "checks"."refusal" AS "REFUSAL";

CREATE VIEW "__checks_ybs4pb5qq2"."refused_record" ("identifier", "line", "source", "store", "digest", "reason", "reason_name") AS
SELECT "REFUSED_RECORD"."identifier", "REFUSED_RECORD"."line", "REFUSED_RECORD"."source", "REFUSED_RECORD"."store", "REFUSED_RECORD"."digest", "REFUSED_RECORD"."reason", ("checks"."__record_refusal_names_ktliqvm2le"())["REFUSED_RECORD"."reason" + 1]::"pg_catalog"."text"
FROM "checks"."refused_record" AS "REFUSED_RECORD";

CREATE VIEW "__checks_ybs4pb5qq2"."subject" ("digest", "gated", "ran", "refusals", "registry", "test") AS
SELECT "SUBJECT"."digest", "SUBJECT"."gated", "SUBJECT"."ran", "SUBJECT"."refusals", "SUBJECT"."registry", "SUBJECT"."test"
FROM "checks"."subject" AS "SUBJECT";

CREATE VIEW "__checks_ybs4pb5qq2"."subject_gate" ("digest", "grade", "grade_name") AS
SELECT "SUBJECT_GATE"."digest", "SUBJECT_GATE"."grade", ("checks"."__gate_grade_names_aptvx24adr"())["SUBJECT_GATE"."grade" + 1]::"pg_catalog"."text"
FROM "checks"."subject_gate" AS "SUBJECT_GATE";

GRANT :"check_pulls__loader" TO :"check_pulls__check_loader" WITH INHERIT FALSE, SET TRUE;

GRANT :"check_pulls__reader" TO :"check_pulls__check_reader" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks" TO :"check_pulls__check_loader";

GRANT EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text"), "checks"."__seal_session"(), "checks"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "checks"."__claims"() TO :"check_pulls__check_loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks" TO :"check_pulls__check_reader";

GRANT EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text"), "checks"."__seal_session"(), "checks"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "checks"."__claims"() TO :"check_pulls__check_reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks", "check_pulls", "__checks_ybs4pb5qq2", "__check_pulls_ixfxkvtkxn" TO :"check_pulls__loader";

GRANT SELECT ON TABLE "__checks_ybs4pb5qq2"."pull", "__checks_ybs4pb5qq2"."pull_done", "__checks_ybs4pb5qq2"."pull_test", "__checks_ybs4pb5qq2"."ran", "__checks_ybs4pb5qq2"."refusal", "__check_pulls_ixfxkvtkxn"."refusal_tally", "__checks_ybs4pb5qq2"."refused_record", "__checks_ybs4pb5qq2"."subject", "__checks_ybs4pb5qq2"."subject_gate", "__check_pulls_ixfxkvtkxn"."subject_gate_tally", "__check_pulls_ixfxkvtkxn"."subject_ran_tally", "__check_pulls_ixfxkvtkxn"."subject_refusal_tally", "__check_pulls_ixfxkvtkxn"."test_tally" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull_done" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."pull_test" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."ran" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."refusal" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."refused_record" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."subject" TO :"check_pulls__loader";

GRANT SELECT, INSERT ON TABLE "checks"."subject_gate" TO :"check_pulls__loader";

GRANT SELECT ("source", "store", "n") ON TABLE "check_pulls"."__stored_woa4twhhcv" TO :"check_pulls__loader";

GRANT SELECT ("digest", "n") ON TABLE "check_pulls"."__stored_s5a2oxz5d2" TO :"check_pulls__loader";

GRANT SELECT ("digest", "n") ON TABLE "check_pulls"."__stored_orjelfr7bu" TO :"check_pulls__loader";

GRANT SELECT ("digest", "n") ON TABLE "check_pulls"."__stored_rdvee62xwf" TO :"check_pulls__loader";

GRANT SELECT ("source", "store", "n") ON TABLE "check_pulls"."__stored_wbziovqxhw" TO :"check_pulls__loader";

GRANT SELECT ("source", "store") ON TABLE "checks"."__stored_rhlvzxu36g" TO :"check_pulls__loader";

GRANT SELECT ("source", "store") ON TABLE "checks"."__stored_x62if4urh7" TO :"check_pulls__loader";

GRANT SELECT ("check", "digest") ON TABLE "checks"."__stored_4buqg2mj2c" TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]), "checks"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "checks"."__claims"() TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_xsjpdb6j3h"(), "checks"."__constant_jkeig6pe6u"(), "checks"."__constant_gstvxrlpel"(), "checks"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_5ccfqxygq2"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_f6yp6dx7tr"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"(), "checks"."__row_2s4rcf7ifg"("pg_catalog"."text"), "checks"."__row_satmyic4tj"("pg_catalog"."text"), "checks"."__row_w2wghk2wf5"("checks"."check", "checks"."code"), "checks"."__row_ejux5no6ku"("pg_catalog"."text"), "checks"."__row_z45r5hy3ug"("checks"."__text_ugniunhv2k") TO :"check_pulls__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks", "check_pulls", "__checks_ybs4pb5qq2", "__check_pulls_ixfxkvtkxn" TO :"check_pulls__reader";

GRANT SELECT ON TABLE "__checks_ybs4pb5qq2"."pull", "__checks_ybs4pb5qq2"."pull_done", "__checks_ybs4pb5qq2"."pull_test", "__checks_ybs4pb5qq2"."ran", "__checks_ybs4pb5qq2"."refusal", "__check_pulls_ixfxkvtkxn"."refusal_tally", "__checks_ybs4pb5qq2"."refused_record", "__checks_ybs4pb5qq2"."subject", "__checks_ybs4pb5qq2"."subject_gate", "__check_pulls_ixfxkvtkxn"."subject_gate_tally", "__check_pulls_ixfxkvtkxn"."subject_ran_tally", "__check_pulls_ixfxkvtkxn"."subject_refusal_tally", "__check_pulls_ixfxkvtkxn"."test_tally" TO :"check_pulls__reader";

GRANT SELECT ("kind", "registry", "source", "store") ON TABLE "checks"."pull" TO :"check_pulls__reader";

GRANT SELECT ("refused", "source", "store", "tests") ON TABLE "checks"."pull_done" TO :"check_pulls__reader";

GRANT SELECT ("digest", "registry", "source", "store", "test") ON TABLE "checks"."pull_test" TO :"check_pulls__reader";

GRANT SELECT ("check", "digest") ON TABLE "checks"."ran" TO :"check_pulls__reader";

GRANT SELECT ("check", "code", "digest", "path", "why") ON TABLE "checks"."refusal" TO :"check_pulls__reader";

GRANT SELECT ("source", "store", "n") ON TABLE "check_pulls"."__stored_woa4twhhcv" TO :"check_pulls__reader";

GRANT SELECT ("identifier", "line", "source", "store", "digest", "reason") ON TABLE "checks"."refused_record" TO :"check_pulls__reader";

GRANT SELECT ("digest", "gated", "ran", "refusals", "registry", "test") ON TABLE "checks"."subject" TO :"check_pulls__reader";

GRANT SELECT ("digest", "grade") ON TABLE "checks"."subject_gate" TO :"check_pulls__reader";

GRANT SELECT ("digest", "n") ON TABLE "check_pulls"."__stored_s5a2oxz5d2" TO :"check_pulls__reader";

GRANT SELECT ("digest", "n") ON TABLE "check_pulls"."__stored_orjelfr7bu" TO :"check_pulls__reader";

GRANT SELECT ("digest", "n") ON TABLE "check_pulls"."__stored_rdvee62xwf" TO :"check_pulls__reader";

GRANT SELECT ("source", "store", "n") ON TABLE "check_pulls"."__stored_wbziovqxhw" TO :"check_pulls__reader";

GRANT SELECT ("source", "store") ON TABLE "checks"."__stored_rhlvzxu36g" TO :"check_pulls__reader";

GRANT SELECT ("source", "store") ON TABLE "checks"."__stored_x62if4urh7" TO :"check_pulls__reader";

GRANT SELECT ("check", "digest") ON TABLE "checks"."__stored_4buqg2mj2c" TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]), "checks"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "checks"."__claims"() TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_xsjpdb6j3h"(), "checks"."__constant_jkeig6pe6u"(), "checks"."__constant_gstvxrlpel"(), "checks"."__text_digest_t4dd2q37je"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_5ccfqxygq2"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_f6yp6dx7tr"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"() TO :"check_pulls__reader";

GRANT SELECT ON TABLE "checks"."__ledger", "checks"."__ledger_head" TO :"check_pulls__check_loader", :"check_pulls__check_reader";

ALTER ROLE :"check_pulls__check_loader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"check_pulls__check_loader" SET extra_float_digits = '1';

ALTER ROLE :"check_pulls__check_loader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"check_pulls__check_loader" SET bytea_output = 'hex';

ALTER ROLE :"check_pulls__check_loader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_loader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_loader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_loader" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"check_pulls__check_loader" SET transaction_timeout = 41234;

ALTER ROLE :"check_pulls__check_loader" SET idle_in_transaction_session_timeout = 41233;

ALTER ROLE :"check_pulls__check_reader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"check_pulls__check_reader" SET extra_float_digits = '1';

ALTER ROLE :"check_pulls__check_reader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"check_pulls__check_reader" SET bytea_output = 'hex';

ALTER ROLE :"check_pulls__check_reader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_reader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_reader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"check_pulls__check_reader" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"check_pulls__check_reader" SET transaction_timeout = 7465;

ALTER ROLE :"check_pulls__check_reader" SET idle_in_transaction_session_timeout = 7464;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "checks", "check_pulls", "__checks_ybs4pb5qq2", "__check_pulls_ixfxkvtkxn" FROM PUBLIC;

REVOKE ALL ON TABLE "checks"."pull", "checks"."pull_done", "checks"."pull_test", "checks"."ran", "checks"."refusal", "checks"."refused_record", "checks"."subject", "checks"."subject_gate", "__checks_ybs4pb5qq2"."pull", "__checks_ybs4pb5qq2"."pull_done", "__checks_ybs4pb5qq2"."pull_test", "__checks_ybs4pb5qq2"."ran", "__checks_ybs4pb5qq2"."refusal", "__check_pulls_ixfxkvtkxn"."refusal_tally", "__checks_ybs4pb5qq2"."refused_record", "__checks_ybs4pb5qq2"."subject", "__checks_ybs4pb5qq2"."subject_gate", "__check_pulls_ixfxkvtkxn"."subject_gate_tally", "__check_pulls_ixfxkvtkxn"."subject_ran_tally", "__check_pulls_ixfxkvtkxn"."subject_refusal_tally", "__check_pulls_ixfxkvtkxn"."test_tally" FROM PUBLIC;

REVOKE ALL ON DOMAIN "checks"."__domain_4rhue24ldm", "checks"."__sha256", "checks"."__text_kdbckepoph", "checks"."__text_lkuubpsre4", "checks"."__text_ugniunhv2k", "checks"."__text_xj2abuvygr", "checks"."check", "checks"."code", "checks"."gate_grade", "checks"."pull_kind", "checks"."record_refusal" FROM PUBLIC;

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

REVOKE ALL ON DOMAIN "checks"."__ledger_file_name" FROM PUBLIC;

COMMENT ON SCHEMA "__check_pulls_ixfxkvtkxn" IS 'whole views of schema check_pulls';

COMMENT ON SCHEMA "__checks_ybs4pb5qq2" IS 'whole views of schema checks';
