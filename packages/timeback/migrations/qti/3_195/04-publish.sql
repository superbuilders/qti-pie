SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti" FROM :"timeback_lists__timeback_loader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti" FROM :"timeback_lists__timeback_metadata_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti" FROM :"timeback_lists__timeback_reader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti" FROM :"timeback_lists__timeback_scan_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
REVOKE USAGE ON SCHEMA "qti" FROM :"timeback_lists__timeback_writer_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) TO :"timeback_lists__loader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) TO :"timeback_lists__metadata";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__reader";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__scan";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__timeback_loader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__timeback_metadata_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__timeback_reader_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__timeback_scan_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__timeback_writer_app";

SELECT "pg_catalog"."pg_advisory_xact_lock"(5448515225636816524::bigint);
GRANT USAGE ON SCHEMA "__grizzle_qti" TO :"timeback_lists__writer";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."__text_lnwt7qfxxr"[], "qti"."document_root"[]) TO :"timeback_lists__writer";
