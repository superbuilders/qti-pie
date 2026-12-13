CREATE TABLE "timeback_stored"."key_closed" (
  "identifier" "__grizzle_qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  CONSTRAINT "__key_closed_pk_bbmkxobklm" PRIMARY KEY ("identifier", "kind"),
  CONSTRAINT "__key_closed_nfc_identifier_d3cll66yom" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "__grizzle_qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."key_closed"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_qti"."__truncate_guard"();

ALTER TABLE "timeback_stored"."key_closed" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

CREATE VIEW "__timeback_stored_5mv5s6qngh"."key_closed" ("identifier", "kind", "kind_name") AS
SELECT "KEY_CLOSED"."identifier", "KEY_CLOSED"."kind", ("__grizzle_qti"."__document_root_names_jdb4rqp27x"())["KEY_CLOSED"."kind" + 1]::"pg_catalog"."text"
FROM "timeback_stored"."key_closed" AS "KEY_CLOSED";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."key_closed" TO :"timeback_lists__loader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."key_closed" TO :"timeback_lists__metadata";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."key_closed" TO :"timeback_lists__reader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."key_closed" TO :"timeback_lists__scan";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."key_closed" TO :"timeback_lists__writer";

COMMENT ON CONSTRAINT "__key_closed_pk_bbmkxobklm" ON "timeback_stored"."key_closed" IS 'primary key of KeyClosed';

COMMENT ON CONSTRAINT "__key_closed_nfc_identifier_d3cll66yom" ON "timeback_stored"."key_closed" IS 'NFC check of KeyClosed.identifier';
