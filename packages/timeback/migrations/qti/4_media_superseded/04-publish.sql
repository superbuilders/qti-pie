GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_superseded" TO :"timeback_lists__loader";

GRANT SELECT ("media_digest", "url_digest") ON TABLE "timeback_stored"."media_superseded" TO :"timeback_lists__metadata";

GRANT SELECT ("media_digest", "url_digest") ON TABLE "timeback_stored"."media_superseded" TO :"timeback_lists__reader";

GRANT SELECT ("media_digest", "url_digest") ON TABLE "timeback_stored"."media_superseded" TO :"timeback_lists__scan";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."media_superseded" TO :"timeback_lists__writer";

REVOKE ALL ON TABLE "timeback_stored"."media_superseded", "__timeback_stored_5mv5s6qngh"."media_superseded" FROM PUBLIC;

REVOKE ALL ON DOMAIN "__grizzle_qti"."__param_extension_zjracqb3er" FROM PUBLIC;
