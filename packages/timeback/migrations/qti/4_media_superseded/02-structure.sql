CREATE TABLE "timeback_stored"."media_superseded" (
  "media_digest" "__grizzle_qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "url_digest" "__grizzle_qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__media_superseded_pk_qndcr3f53y" PRIMARY KEY ("url_digest")
);

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."media_superseded"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_qti"."__truncate_guard"();

ALTER TABLE "timeback_stored"."media_superseded" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."media_superseded"
  ADD CONSTRAINT "__media_superseded_fk_media_digest_i7tan7gnwl" FOREIGN KEY ("media_digest") REFERENCES "timeback_stored"."media_file" ("media_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__media_superseded_fk_url_digest_6qwywcrxg3" FOREIGN KEY ("url_digest") REFERENCES "timeback_stored"."media_absent" ("url_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

CREATE VIEW "__timeback_stored_5mv5s6qngh"."media_superseded" ("media_digest", "url_digest") AS
SELECT "MEDIA_SUPERSEDED"."media_digest", "MEDIA_SUPERSEDED"."url_digest"
FROM "timeback_stored"."media_superseded" AS "MEDIA_SUPERSEDED";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."media_superseded" TO :"timeback_lists__loader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."media_superseded" TO :"timeback_lists__metadata";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."media_superseded" TO :"timeback_lists__reader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."media_superseded" TO :"timeback_lists__scan";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."media_superseded" TO :"timeback_lists__writer";

COMMENT ON CONSTRAINT "__media_superseded_pk_qndcr3f53y" ON "timeback_stored"."media_superseded" IS 'primary key of MediaSuperseded';

COMMENT ON CONSTRAINT "__media_superseded_fk_media_digest_i7tan7gnwl" ON "timeback_stored"."media_superseded" IS 'foreign key MediaSuperseded(mediaDigest) to MediaFile(mediaDigest)';

COMMENT ON CONSTRAINT "__media_superseded_fk_url_digest_6qwywcrxg3" ON "timeback_stored"."media_superseded" IS 'foreign key MediaSuperseded(urlDigest) to MediaAbsent(urlDigest)';
