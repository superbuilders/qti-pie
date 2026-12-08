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
SELECT "__STORED_GUCP5TO4ME"."source", "__STORED_GUCP5TO4ME"."store", "__STORED_GUCP5TO4ME"."n"
FROM "check_pulls"."__stored_gucp5to4me" AS "__STORED_GUCP5TO4ME";

CREATE VIEW "__check_pulls"."test_tally" ("source", "store", "n") AS
SELECT "__STORED_VOZNU3DYJC"."source", "__STORED_VOZNU3DYJC"."store", "__STORED_VOZNU3DYJC"."n"
FROM "check_pulls"."__stored_voznu3dyjc" AS "__STORED_VOZNU3DYJC";

CREATE VIEW "__checks"."pull" ("kind", "kind_name", "registry", "source", "store") AS
SELECT "PULL"."kind", ("checks"."__pull_kind_names_flgw5ugn3g"())["PULL"."kind" + 1]::"pg_catalog"."text", "PULL"."registry", "PULL"."source", "PULL"."store"
FROM "checks"."pull" AS "PULL";

CREATE VIEW "__checks"."pull_done" ("refused", "source", "store", "tests") AS
SELECT "PULL_DONE"."refused", "PULL_DONE"."source", "PULL_DONE"."store", "PULL_DONE"."tests"
FROM "checks"."pull_done" AS "PULL_DONE";

CREATE VIEW "__checks"."pull_test" ("digest", "registry", "source", "store", "test") AS
SELECT "PULL_TEST"."digest", "PULL_TEST"."registry", "PULL_TEST"."source", "PULL_TEST"."store", "PULL_TEST"."test"
FROM "checks"."pull_test" AS "PULL_TEST";

CREATE VIEW "__checks"."ran" ("check", "check_name", "digest") AS
SELECT "RAN"."check", ("checks"."__check_names_ketpnmcchy"())["RAN"."check" + 1]::"pg_catalog"."text", "RAN"."digest"
FROM "checks"."ran" AS "RAN";

CREATE VIEW "__checks"."refusal" ("check", "check_name", "code", "code_name", "digest", "path", "why") AS
SELECT "REFUSAL"."check", ("checks"."__check_names_ketpnmcchy"())["REFUSAL"."check" + 1]::"pg_catalog"."text", "REFUSAL"."code", ("checks"."__code_names_xq3p5dlm2j"())["REFUSAL"."code" + 1]::"pg_catalog"."text", "REFUSAL"."digest", "REFUSAL"."path", "REFUSAL"."why"
FROM "checks"."refusal" AS "REFUSAL";

CREATE VIEW "__checks"."refused_record" ("identifier", "line", "source", "store", "digest", "reason", "reason_name") AS
SELECT "REFUSED_RECORD"."identifier", "REFUSED_RECORD"."line", "REFUSED_RECORD"."source", "REFUSED_RECORD"."store", "REFUSED_RECORD"."digest", "REFUSED_RECORD"."reason", ("checks"."__record_refusal_names_ktliqvm2le"())["REFUSED_RECORD"."reason" + 1]::"pg_catalog"."text"
FROM "checks"."refused_record" AS "REFUSED_RECORD";

CREATE VIEW "__checks"."subject" ("digest", "registry", "test") AS
SELECT "SUBJECT"."digest", "SUBJECT"."registry", "SUBJECT"."test"
FROM "checks"."subject" AS "SUBJECT";

CREATE VIEW "__checks"."subject_gate" ("digest", "grade", "grade_name") AS
SELECT "SUBJECT_GATE"."digest", "SUBJECT_GATE"."grade", ("checks"."__gate_grade_names_aptvx24adr"())["SUBJECT_GATE"."grade" + 1]::"pg_catalog"."text"
FROM "checks"."subject_gate" AS "SUBJECT_GATE";

CREATE VIEW "__checks"."__stored_xekqu67fnp" ("source", "store") AS
SELECT "__STORED_DFIJUAKT53"."source", "__STORED_DFIJUAKT53"."store"
FROM "checks"."__stored_dfijuakt53" AS "__STORED_DFIJUAKT53";

CREATE VIEW "__checks"."__stored_qbnampyzg4" ("source", "store") AS
SELECT "__STORED_TTZA7SHOBL"."source", "__STORED_TTZA7SHOBL"."store"
FROM "checks"."__stored_ttza7shobl" AS "__STORED_TTZA7SHOBL";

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

GRANT SELECT ON TABLE "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__check_pulls"."refusal_tally", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate", "__check_pulls"."test_tally", "__checks"."__stored_qbnampyzg4", "__checks"."__stored_xekqu67fnp" TO :"check_pulls__loader";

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

GRANT EXECUTE ON FUNCTION "checks"."__constant_lsatdepoob"(), "checks"."__constant_pead3fiji3"(), "checks"."__constant_6nmxnxxdrw"(), "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_xq3p5dlm2j"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_hixyerazhk"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"(), "checks"."__row_2qrg5vvd6w"("pg_catalog"."text"), "checks"."__row_krajr6bahw"("checks"."check", "checks"."code"), "checks"."__row_4kaaiqgyvv"("pg_catalog"."text") TO :"check_pulls__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "checks", "check_pulls", "__checks", "__check_pulls" TO :"check_pulls__reader";

GRANT SELECT ON TABLE "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__check_pulls"."refusal_tally", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate", "__check_pulls"."test_tally", "__checks"."__stored_qbnampyzg4", "__checks"."__stored_xekqu67fnp" TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]) TO :"check_pulls__reader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_lsatdepoob"(), "checks"."__constant_pead3fiji3"(), "checks"."__constant_6nmxnxxdrw"(), "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text"), "checks"."__check_names_ketpnmcchy"(), "checks"."__code_names_xq3p5dlm2j"(), "checks"."__gate_grade_names_aptvx24adr"(), "checks"."__pull_kind_names_flgw5ugn3g"(), "checks"."__record_refusal_names_ktliqvm2le"(), "checks"."__check_live_5s3pjckw3u"(), "checks"."__code_live_hixyerazhk"(), "checks"."__gate_grade_live_ecget4gpxy"(), "checks"."__pull_kind_live_7ukl653eoy"(), "checks"."__record_refusal_live_anmys5y4zp"() TO :"check_pulls__reader";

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

REVOKE ALL ON TABLE "checks"."pull", "checks"."pull_done", "checks"."pull_test", "checks"."ran", "checks"."refusal", "checks"."refused_record", "checks"."subject", "checks"."subject_gate", "__checks"."pull", "__checks"."pull_done", "__checks"."pull_test", "__checks"."ran", "__checks"."refusal", "__check_pulls"."refusal_tally", "__checks"."refused_record", "__checks"."subject", "__checks"."subject_gate", "__check_pulls"."test_tally", "__checks"."__stored_xekqu67fnp", "__checks"."__stored_qbnampyzg4" FROM PUBLIC;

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

REVOKE ALL ON DOMAIN "checks"."__ledger_file_name" FROM PUBLIC;

COMMENT ON VIEW "__checks"."__stored_xekqu67fnp" IS 'whole view of stored canonical relation 3667286e2b687ce50457a08fdfb62978f4bca35ca46e902fa49dcc806a5725d7';

COMMENT ON VIEW "__checks"."__stored_qbnampyzg4" IS 'whole view of stored canonical relation f8dcf64f560c90eaf62b478d74ef682d93fb616f632b6c3a3c919ea31591c556';
