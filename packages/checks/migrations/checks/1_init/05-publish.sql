CREATE ROLE :"checks__check_loader" LOGIN NOINHERIT CONNECTION LIMIT 1;

GRANT :"checks__check_loader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"checks__check_reader" LOGIN NOINHERIT CONNECTION LIMIT 1;

GRANT :"checks__check_reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"checks__loader" NOLOGIN;

GRANT :"checks__loader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE ROLE :"checks__reader" NOLOGIN;

GRANT :"checks__reader" TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;

CREATE SCHEMA "__checks_check_pulls_p3wlhkspcv";

CREATE SCHEMA "__checks_checks_e5e35bux65";

CREATE VIEW "__checks_check_pulls_p3wlhkspcv"."refusal_tally" ("source", "store", "n") AS
SELECT "STORED_WOA4TWHHCV"."source", "STORED_WOA4TWHHCV"."store", "STORED_WOA4TWHHCV"."n"
FROM "__grizzle_checks"."stored_woa4twhhcv" AS "STORED_WOA4TWHHCV";

CREATE VIEW "__checks_check_pulls_p3wlhkspcv"."subject_gate_tally" ("digest", "n") AS
SELECT "STORED_S5A2OXZ5D2"."digest", "STORED_S5A2OXZ5D2"."n"
FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "STORED_S5A2OXZ5D2";

CREATE VIEW "__checks_check_pulls_p3wlhkspcv"."subject_ran_tally" ("digest", "n") AS
SELECT "STORED_ORJELFR7BU"."digest", "STORED_ORJELFR7BU"."n"
FROM "__grizzle_checks"."stored_orjelfr7bu" AS "STORED_ORJELFR7BU";

CREATE VIEW "__checks_check_pulls_p3wlhkspcv"."subject_refusal_tally" ("digest", "n") AS
SELECT "STORED_RDVEE62XWF"."digest", "STORED_RDVEE62XWF"."n"
FROM "__grizzle_checks"."stored_rdvee62xwf" AS "STORED_RDVEE62XWF";

CREATE VIEW "__checks_check_pulls_p3wlhkspcv"."test_tally" ("source", "store", "n") AS
SELECT "STORED_WBZIOVQXHW"."source", "STORED_WBZIOVQXHW"."store", "STORED_WBZIOVQXHW"."n"
FROM "__grizzle_checks"."stored_wbziovqxhw" AS "STORED_WBZIOVQXHW";

CREATE VIEW "__checks_checks_e5e35bux65"."pull" ("kind", "kind_name", "registry", "source", "store") AS
SELECT "PULL"."kind", ("__grizzle_checks"."pull_kind_names_flgw5ugn3g"())["PULL"."kind" + 1]::"pg_catalog"."text", "PULL"."registry", "PULL"."source", "PULL"."store"
FROM "checks_checks"."pull" AS "PULL";

CREATE VIEW "__checks_checks_e5e35bux65"."pull_done" ("refused", "source", "store", "tests") AS
SELECT "PULL_DONE"."refused", "PULL_DONE"."source", "PULL_DONE"."store", "PULL_DONE"."tests"
FROM "checks_checks"."pull_done" AS "PULL_DONE";

CREATE VIEW "__checks_checks_e5e35bux65"."pull_test" ("digest", "registry", "source", "store", "test") AS
SELECT "PULL_TEST"."digest", "PULL_TEST"."registry", "PULL_TEST"."source", "PULL_TEST"."store", "PULL_TEST"."test"
FROM "checks_checks"."pull_test" AS "PULL_TEST";

CREATE VIEW "__checks_checks_e5e35bux65"."ran" ("check", "check_name", "digest") AS
SELECT "RAN"."check", ("__grizzle_checks"."check_names_ketpnmcchy"())["RAN"."check" + 1]::"pg_catalog"."text", "RAN"."digest"
FROM "checks_checks"."ran" AS "RAN";

CREATE VIEW "__checks_checks_e5e35bux65"."refusal" ("check", "check_name", "code", "code_name", "digest", "path", "why") AS
SELECT "REFUSAL"."check", ("__grizzle_checks"."check_names_ketpnmcchy"())["REFUSAL"."check" + 1]::"pg_catalog"."text", "REFUSAL"."code", ("__grizzle_checks"."code_names_5ccfqxygq2"())["REFUSAL"."code" + 1]::"pg_catalog"."text", "REFUSAL"."digest", "REFUSAL"."path", "REFUSAL"."why"
FROM "checks_checks"."refusal" AS "REFUSAL";

CREATE VIEW "__checks_checks_e5e35bux65"."refused_record" ("identifier", "line", "source", "store", "digest", "reason", "reason_name") AS
SELECT "REFUSED_RECORD"."identifier", "REFUSED_RECORD"."line", "REFUSED_RECORD"."source", "REFUSED_RECORD"."store", "REFUSED_RECORD"."digest", "REFUSED_RECORD"."reason", ("__grizzle_checks"."record_refusal_names_ktliqvm2le"())["REFUSED_RECORD"."reason" + 1]::"pg_catalog"."text"
FROM "checks_checks"."refused_record" AS "REFUSED_RECORD";

CREATE VIEW "__checks_checks_e5e35bux65"."subject" ("digest", "gated", "ran", "refusals", "registry", "test") AS
SELECT "SUBJECT"."digest", "SUBJECT"."gated", "SUBJECT"."ran", "SUBJECT"."refusals", "SUBJECT"."registry", "SUBJECT"."test"
FROM "checks_checks"."subject" AS "SUBJECT";

CREATE VIEW "__checks_checks_e5e35bux65"."subject_gate" ("digest", "grade", "grade_name") AS
SELECT "SUBJECT_GATE"."digest", "SUBJECT_GATE"."grade", ("__grizzle_checks"."gate_grade_names_aptvx24adr"())["SUBJECT_GATE"."grade" + 1]::"pg_catalog"."text"
FROM "checks_checks"."subject_gate" AS "SUBJECT_GATE";

GRANT :"checks__loader" TO :"checks__check_loader" WITH INHERIT FALSE, SET TRUE;

GRANT :"checks__reader" TO :"checks__check_reader" WITH INHERIT FALSE, SET TRUE;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_checks" TO :"checks__check_loader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."snapshot_guard"("pg_catalog"."text"), "__grizzle_checks"."seal_session"(), "__grizzle_checks"."enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "__grizzle_checks"."claims"() TO :"checks__check_loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_checks" TO :"checks__check_reader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."snapshot_guard"("pg_catalog"."text"), "__grizzle_checks"."seal_session"(), "__grizzle_checks"."enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "__grizzle_checks"."claims"() TO :"checks__check_reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_checks", "checks_checks", "checks_check_pulls", "__checks_checks_e5e35bux65", "__checks_check_pulls_p3wlhkspcv" TO :"checks__loader";

GRANT SELECT ON TABLE "__checks_checks_e5e35bux65"."pull", "__checks_checks_e5e35bux65"."pull_done", "__checks_checks_e5e35bux65"."pull_test", "__checks_checks_e5e35bux65"."ran", "__checks_checks_e5e35bux65"."refusal", "__checks_check_pulls_p3wlhkspcv"."refusal_tally", "__checks_checks_e5e35bux65"."refused_record", "__checks_checks_e5e35bux65"."subject", "__checks_checks_e5e35bux65"."subject_gate", "__checks_check_pulls_p3wlhkspcv"."subject_gate_tally", "__checks_check_pulls_p3wlhkspcv"."subject_ran_tally", "__checks_check_pulls_p3wlhkspcv"."subject_refusal_tally", "__checks_check_pulls_p3wlhkspcv"."test_tally" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."pull" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."pull_done" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."pull_test" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."ran" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."refusal" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."refused_record" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."subject" TO :"checks__loader";

GRANT SELECT, INSERT ON TABLE "checks_checks"."subject_gate" TO :"checks__loader";

GRANT SELECT ("source", "store", "n") ON TABLE "__grizzle_checks"."stored_woa4twhhcv" TO :"checks__loader";

GRANT SELECT ("digest", "n") ON TABLE "__grizzle_checks"."stored_s5a2oxz5d2" TO :"checks__loader";

GRANT SELECT ("digest", "n") ON TABLE "__grizzle_checks"."stored_orjelfr7bu" TO :"checks__loader";

GRANT SELECT ("digest", "n") ON TABLE "__grizzle_checks"."stored_rdvee62xwf" TO :"checks__loader";

GRANT SELECT ("source", "store", "n") ON TABLE "__grizzle_checks"."stored_wbziovqxhw" TO :"checks__loader";

GRANT SELECT ("source", "store") ON TABLE "__grizzle_checks"."stored_rhlvzxu36g" TO :"checks__loader";

GRANT SELECT ("source", "store") ON TABLE "__grizzle_checks"."stored_x62if4urh7" TO :"checks__loader";

GRANT SELECT ("check", "digest") ON TABLE "__grizzle_checks"."stored_4buqg2mj2c" TO :"checks__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"checks__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."borrow"(bigint[], boolean[]), "__grizzle_checks"."borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"checks__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "__grizzle_checks"."claims"() TO :"checks__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."constant_xsjpdb6j3h"(), "__grizzle_checks"."constant_jkeig6pe6u"(), "__grizzle_checks"."constant_gstvxrlpel"(), "__grizzle_checks"."text_digest_t4dd2q37je"("pg_catalog"."text"), "__grizzle_checks"."check_names_ketpnmcchy"(), "__grizzle_checks"."code_names_5ccfqxygq2"(), "__grizzle_checks"."gate_grade_names_aptvx24adr"(), "__grizzle_checks"."pull_kind_names_flgw5ugn3g"(), "__grizzle_checks"."record_refusal_names_ktliqvm2le"(), "__grizzle_checks"."check_live_5s3pjckw3u"(), "__grizzle_checks"."code_live_f6yp6dx7tr"(), "__grizzle_checks"."gate_grade_live_ecget4gpxy"(), "__grizzle_checks"."pull_kind_live_7ukl653eoy"(), "__grizzle_checks"."record_refusal_live_anmys5y4zp"(), "__grizzle_checks"."row_2s4rcf7ifg"("pg_catalog"."text"), "__grizzle_checks"."row_satmyic4tj"("pg_catalog"."text"), "__grizzle_checks"."row_w2wghk2wf5"("checks_checks"."check", "checks_checks"."code"), "__grizzle_checks"."row_ejux5no6ku"("pg_catalog"."text"), "__grizzle_checks"."row_z45r5hy3ug"("__grizzle_checks"."text_ugniunhv2k") TO :"checks__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_checks", "checks_checks", "checks_check_pulls", "__checks_checks_e5e35bux65", "__checks_check_pulls_p3wlhkspcv" TO :"checks__reader";

GRANT SELECT ON TABLE "__checks_checks_e5e35bux65"."pull", "__checks_checks_e5e35bux65"."pull_done", "__checks_checks_e5e35bux65"."pull_test", "__checks_checks_e5e35bux65"."ran", "__checks_checks_e5e35bux65"."refusal", "__checks_check_pulls_p3wlhkspcv"."refusal_tally", "__checks_checks_e5e35bux65"."refused_record", "__checks_checks_e5e35bux65"."subject", "__checks_checks_e5e35bux65"."subject_gate", "__checks_check_pulls_p3wlhkspcv"."subject_gate_tally", "__checks_check_pulls_p3wlhkspcv"."subject_ran_tally", "__checks_check_pulls_p3wlhkspcv"."subject_refusal_tally", "__checks_check_pulls_p3wlhkspcv"."test_tally" TO :"checks__reader";

GRANT SELECT ("kind", "registry", "source", "store") ON TABLE "checks_checks"."pull" TO :"checks__reader";

GRANT SELECT ("refused", "source", "store", "tests") ON TABLE "checks_checks"."pull_done" TO :"checks__reader";

GRANT SELECT ("digest", "registry", "source", "store", "test") ON TABLE "checks_checks"."pull_test" TO :"checks__reader";

GRANT SELECT ("check", "digest") ON TABLE "checks_checks"."ran" TO :"checks__reader";

GRANT SELECT ("check", "code", "digest", "path", "why") ON TABLE "checks_checks"."refusal" TO :"checks__reader";

GRANT SELECT ("source", "store", "n") ON TABLE "__grizzle_checks"."stored_woa4twhhcv" TO :"checks__reader";

GRANT SELECT ("identifier", "line", "source", "store", "digest", "reason") ON TABLE "checks_checks"."refused_record" TO :"checks__reader";

GRANT SELECT ("digest", "gated", "ran", "refusals", "registry", "test") ON TABLE "checks_checks"."subject" TO :"checks__reader";

GRANT SELECT ("digest", "grade") ON TABLE "checks_checks"."subject_gate" TO :"checks__reader";

GRANT SELECT ("digest", "n") ON TABLE "__grizzle_checks"."stored_s5a2oxz5d2" TO :"checks__reader";

GRANT SELECT ("digest", "n") ON TABLE "__grizzle_checks"."stored_orjelfr7bu" TO :"checks__reader";

GRANT SELECT ("digest", "n") ON TABLE "__grizzle_checks"."stored_rdvee62xwf" TO :"checks__reader";

GRANT SELECT ("source", "store", "n") ON TABLE "__grizzle_checks"."stored_wbziovqxhw" TO :"checks__reader";

GRANT SELECT ("source", "store") ON TABLE "__grizzle_checks"."stored_rhlvzxu36g" TO :"checks__reader";

GRANT SELECT ("source", "store") ON TABLE "__grizzle_checks"."stored_x62if4urh7" TO :"checks__reader";

GRANT SELECT ("check", "digest") ON TABLE "__grizzle_checks"."stored_4buqg2mj2c" TO :"checks__reader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"checks__reader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."borrow"(bigint[], boolean[]), "__grizzle_checks"."borrow_escalating"(bigint[], boolean[], bigint, bigint[]) TO :"checks__reader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."enter_claims"("pg_catalog"."uuid", "pg_catalog"."text"), "__grizzle_checks"."claims"() TO :"checks__reader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."constant_xsjpdb6j3h"(), "__grizzle_checks"."constant_jkeig6pe6u"(), "__grizzle_checks"."constant_gstvxrlpel"(), "__grizzle_checks"."text_digest_t4dd2q37je"("pg_catalog"."text"), "__grizzle_checks"."check_names_ketpnmcchy"(), "__grizzle_checks"."code_names_5ccfqxygq2"(), "__grizzle_checks"."gate_grade_names_aptvx24adr"(), "__grizzle_checks"."pull_kind_names_flgw5ugn3g"(), "__grizzle_checks"."record_refusal_names_ktliqvm2le"(), "__grizzle_checks"."check_live_5s3pjckw3u"(), "__grizzle_checks"."code_live_f6yp6dx7tr"(), "__grizzle_checks"."gate_grade_live_ecget4gpxy"(), "__grizzle_checks"."pull_kind_live_7ukl653eoy"(), "__grizzle_checks"."record_refusal_live_anmys5y4zp"() TO :"checks__reader";

GRANT SELECT ON TABLE "__grizzle_checks"."ledger", "__grizzle_checks"."ledger_head" TO :"checks__check_loader", :"checks__check_reader";

ALTER ROLE :"checks__check_loader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"checks__check_loader" SET extra_float_digits = '1';

ALTER ROLE :"checks__check_loader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"checks__check_loader" SET bytea_output = 'hex';

ALTER ROLE :"checks__check_loader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"checks__check_loader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"checks__check_loader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"checks__check_loader" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"checks__check_loader" SET transaction_timeout = 41234;

ALTER ROLE :"checks__check_loader" SET idle_in_transaction_session_timeout = 41233;

ALTER ROLE :"checks__check_reader" SET search_path = "pg_catalog", "pg_temp";

ALTER ROLE :"checks__check_reader" SET extra_float_digits = '1';

ALTER ROLE :"checks__check_reader" SET DateStyle = 'ISO, YMD';

ALTER ROLE :"checks__check_reader" SET bytea_output = 'hex';

ALTER ROLE :"checks__check_reader" SET lc_monetary = 'C.UTF-8';

ALTER ROLE :"checks__check_reader" SET lc_numeric = 'C.UTF-8';

ALTER ROLE :"checks__check_reader" SET lc_time = 'C.UTF-8';

ALTER ROLE :"checks__check_reader" SET plan_cache_mode = 'force_generic_plan';

ALTER ROLE :"checks__check_reader" SET transaction_timeout = 7465;

ALTER ROLE :"checks__check_reader" SET idle_in_transaction_session_timeout = 7464;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE ALL ON SCHEMA "checks_checks", "checks_check_pulls", "__checks_checks_e5e35bux65", "__checks_check_pulls_p3wlhkspcv" FROM PUBLIC;

REVOKE ALL ON TABLE "checks_checks"."pull", "checks_checks"."pull_done", "checks_checks"."pull_test", "checks_checks"."ran", "checks_checks"."refusal", "checks_checks"."refused_record", "checks_checks"."subject", "checks_checks"."subject_gate", "__checks_checks_e5e35bux65"."pull", "__checks_checks_e5e35bux65"."pull_done", "__checks_checks_e5e35bux65"."pull_test", "__checks_checks_e5e35bux65"."ran", "__checks_checks_e5e35bux65"."refusal", "__checks_check_pulls_p3wlhkspcv"."refusal_tally", "__checks_checks_e5e35bux65"."refused_record", "__checks_checks_e5e35bux65"."subject", "__checks_checks_e5e35bux65"."subject_gate", "__checks_check_pulls_p3wlhkspcv"."subject_gate_tally", "__checks_check_pulls_p3wlhkspcv"."subject_ran_tally", "__checks_check_pulls_p3wlhkspcv"."subject_refusal_tally", "__checks_check_pulls_p3wlhkspcv"."test_tally" FROM PUBLIC;

REVOKE ALL ON DOMAIN "__grizzle_checks"."domain_4rhue24ldm", "__grizzle_checks"."sha256", "__grizzle_checks"."text_kdbckepoph", "__grizzle_checks"."text_lkuubpsre4", "__grizzle_checks"."text_ugniunhv2k", "__grizzle_checks"."text_xj2abuvygr", "checks_checks"."check", "checks_checks"."code", "checks_checks"."gate_grade", "checks_checks"."pull_kind", "checks_checks"."record_refusal" FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks_checks" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks_checks" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks_check_pulls" REVOKE ALL ON TABLES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES IN SCHEMA "checks_check_pulls" REVOKE ALL ON SEQUENCES FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC;

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TYPES FROM PUBLIC;

REVOKE ALL ON DOMAIN "__grizzle_checks"."ledger_file_name" FROM PUBLIC;

COMMENT ON SCHEMA "__checks_check_pulls_p3wlhkspcv" IS 'whole views of schema checks_check_pulls';

COMMENT ON SCHEMA "__checks_checks_e5e35bux65" IS 'whole views of schema checks_checks';
