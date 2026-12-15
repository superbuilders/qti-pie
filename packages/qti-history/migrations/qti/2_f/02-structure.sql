CREATE TABLE "rubrics"."rubric_all_any" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "points" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__rubric_all_any_pk_shg7hem2vs" PRIMARY KEY ("family", "version"),
  CONSTRAINT "__rubric_all_any_nfc_family_la7qu2h4xo" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_applied" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "path" "qti"."__text_viybvx6n34" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__rubric_applied_pk_nqm5eonk4x" PRIMARY KEY ("package", "path", "family", "version"),
  CONSTRAINT "__rubric_applied_nfc_family_63aagibn2j" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE),
  CONSTRAINT "__rubric_applied_nfc_path_jjh3wjecbm" CHECK (("pg_catalog"."octet_length"("path") = "pg_catalog"."char_length"("path") OR "qti"."__row_yn4nmfezbc"("path")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_cap" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "at_most" "qti"."__domain_4rhue24ldm" NOT NULL,
  "by" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "capped" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "when_by_at_most" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__rubric_cap_pk_wcls3dmvfo" PRIMARY KEY ("family", "version", "capped", "by"),
  CONSTRAINT "__rubric_cap_nfc_family_zadpo6nhls" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE),
  CONSTRAINT "__rubric_cap_nfc_by_f32kfrybzu" CHECK (("pg_catalog"."octet_length"("by") = "pg_catalog"."char_length"("by") OR "qti"."__row_zjpbck6bdo"("by")) IS TRUE),
  CONSTRAINT "__rubric_cap_nfc_capped_dnegb2izut" CHECK (("pg_catalog"."octet_length"("capped") = "pg_catalog"."char_length"("capped") OR "qti"."__row_zjpbck6bdo"("capped")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_criterion" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "criterion" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "rank" "qti"."__domain_4rhue24ldm" NOT NULL,
  "top" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__rubric_criterion_pk_2qh3mnmvtb" PRIMARY KEY ("family", "version", "criterion"),
  CONSTRAINT "__rubric_criterion_key_family_version_rank_qfbyaqhqfn" UNIQUE NULLS DISTINCT ("rank", "family", "version"),
  CONSTRAINT "__rubric_criterion_nfc_family_onpmhu2ef4" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE),
  CONSTRAINT "__rubric_criterion_nfc_criterion_bugxzpwa7s" CHECK (("pg_catalog"."octet_length"("criterion") = "pg_catalog"."char_length"("criterion") OR "qti"."__row_zjpbck6bdo"("criterion")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_k_of_n" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "k" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__rubric_k_of_n_pk_rinh6zfpez" PRIMARY KEY ("family", "version"),
  CONSTRAINT "__rubric_k_of_n_nfc_family_7dlsqv47qd" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_role" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "criterion" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "role" "rubrics"."criterion_role" NOT NULL,
  CONSTRAINT "__rubric_role_pk_qpjgllrfys" PRIMARY KEY ("family", "version", "criterion"),
  CONSTRAINT "__rubric_role_nfc_family_erobkmq3wm" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE),
  CONSTRAINT "__rubric_role_nfc_criterion_lrivr7mfs7" CHECK (("pg_catalog"."octet_length"("criterion") = "pg_catalog"."char_length"("criterion") OR "qti"."__row_zjpbck6bdo"("criterion")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_use" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "package" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__rubric_use_pk_ibjqjbeldk" PRIMARY KEY ("package", "family", "version"),
  CONSTRAINT "__rubric_use_nfc_family_kjesyiuhya" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_version" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "body" "qti"."__text_kwnrwtclhq" COMPRESSION lz4 NOT NULL,
  "combine" "rubrics"."combine_kind" NOT NULL,
  "digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  "form" "rubrics"."rubric_form" NOT NULL,
  "model" "qti"."__text_elx76ai3a6" COMPRESSION lz4 NOT NULL,
  "__family_pqrsy4jwfi" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" GENERATED ALWAYS AS (CASE WHEN "version" >= 2::bigint THEN "family" END) STORED,
  "__pred_version_nnfr52jkvl" bigint GENERATED ALWAYS AS (CASE WHEN "version" > 0::bigint THEN "version"::numeric - (1::bigint)::numeric END) STORED,
  CONSTRAINT "__rubric_version_pk_5zbaajxnzf" PRIMARY KEY ("family", "version"),
  CONSTRAINT "__rubric_version_key_family_digest_nx5x4qo562" UNIQUE NULLS DISTINCT ("digest", "family"),
  CONSTRAINT "rubric_version_from_1" CHECK (("version" >= 1::bigint) IS TRUE),
  CONSTRAINT "__rubric_version_key_family_version_digest_5dp3zdpgrj" UNIQUE NULLS DISTINCT ("family", "version", "digest"),
  CONSTRAINT "__rubric_version_nfc_family_6cdxpfbccz" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE),
  CONSTRAINT "__rubric_version_nfc_body_wygomigiml" CHECK (("pg_catalog"."octet_length"("body") = "pg_catalog"."char_length"("body") OR "qti"."__row_flwr7f6qmd"("body")) IS TRUE),
  CONSTRAINT "__rubric_version_nfc_model_fxcuslxlgk" CHECK (("pg_catalog"."octet_length"("model") = "pg_catalog"."char_length"("model") OR "qti"."__row_xz2yn2yzat"("model")) IS TRUE)
);

CREATE TABLE "rubrics"."rubric_weight" (
  "family" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "version" "qti"."__domain_4rhue24ldm" NOT NULL,
  "criterion" "qti"."__text_m67ef6lq5w" COMPRESSION lz4 NOT NULL,
  "weight" "qti"."__domain_4rhue24ldm" NOT NULL,
  CONSTRAINT "__rubric_weight_pk_tri33yvuff" PRIMARY KEY ("family", "version", "criterion"),
  CONSTRAINT "__rubric_weight_nfc_family_6l5tkrbrwq" CHECK (("pg_catalog"."octet_length"("family") = "pg_catalog"."char_length"("family") OR "qti"."__row_zjpbck6bdo"("family")) IS TRUE),
  CONSTRAINT "__rubric_weight_nfc_criterion_l3uh2igaud" CHECK (("pg_catalog"."octet_length"("criterion") = "pg_catalog"."char_length"("criterion") OR "qti"."__row_zjpbck6bdo"("criterion")) IS TRUE)
);

CREATE TABLE "timeback_stored"."raw_xml_bytes" (
  "bytes" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "raw_xml_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__raw_xml_bytes_pk_xhn2mhbcbx" PRIMARY KEY ("raw_xml_digest"),
  CONSTRAINT "__raw_xml_bytes_check_raw_xml_bytes_pk_raw_xml_5qnit3vksa" CHECK (("raw_xml_digest" = "pg_catalog"."sha256"("bytes")) IS TRUE),
  CONSTRAINT "__raw_xml_bytes_bytea_bytes_6wde6s4wxy" CHECK (("qti"."__row_ymfsx4kffq"("bytes")) IS TRUE)
);

CREATE TABLE "timeback_stored"."version_raw_xml" (
  "identifier" "qti"."__text_lnwt7qfxxr" COMPRESSION lz4 NOT NULL,
  "kind" "qti"."document_root" NOT NULL,
  "number" "qti"."__domain_4rhue24ldm" NOT NULL,
  "raw_xml_digest" "qti"."__sha256" COMPRESSION lz4 NOT NULL,
  CONSTRAINT "__version_raw_xml_pk_rjm5v6bk6g" PRIMARY KEY ("identifier", "kind", "number"),
  CONSTRAINT "__version_raw_xml_nfc_identifier_rgrf3xid7i" CHECK (("pg_catalog"."octet_length"("identifier") = "pg_catalog"."char_length"("identifier") OR "qti"."__row_27ymjuxbxk"("identifier")) IS TRUE)
);

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_all_any"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_applied"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_cap"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_criterion"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_k_of_n"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_role"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_use"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_version"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "rubrics"."rubric_weight"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."raw_xml_bytes"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "timeback_stored"."version_raw_xml"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

ALTER TABLE "rubrics"."rubric_all_any" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_applied" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_cap" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_criterion" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_k_of_n" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_role" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_use" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_version" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "rubrics"."rubric_weight" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."raw_xml_bytes" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

ALTER TABLE "timeback_stored"."version_raw_xml" SET (autovacuum_freeze_min_age = 0, toast.autovacuum_freeze_min_age = 0);

CREATE TABLE "qti"."__rubric_version_founding_wzhy7zj4ez" (
  "family" "pg_catalog"."text" COMPRESSION lz4 COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "version" bigint NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__rubric_version_founding_pk_omafbxsbqv" PRIMARY KEY ("family", "version")
);

REVOKE ALL ON TABLE "qti"."__rubric_version_founding_wzhy7zj4ez" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__rubric_version_founding_wzhy7zj4ez"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

CREATE TABLE "qti"."__timeback_raw_xml_founding_63gcptln57" (
  "raw_xml_digest" "pg_catalog"."bytea" COMPRESSION lz4 NOT NULL,
  "__founder" "pg_catalog"."xid8" NOT NULL,
  "__judged" "pg_catalog"."uuid" NOT NULL,
  CONSTRAINT "__timeback_raw_xml_founding_pk_kn4p3a56z4" PRIMARY KEY ("raw_xml_digest")
);

REVOKE ALL ON TABLE "qti"."__timeback_raw_xml_founding_63gcptln57" FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "qti"."__timeback_raw_xml_founding_63gcptln57"
  FOR EACH STATEMENT EXECUTE FUNCTION "qti"."__truncate_guard"();

ALTER TABLE "timeback_stored"."source_bytes" ADD CONSTRAINT "__source_bytes_bytea_bytes_tjf3gzoz35" CHECK (("qti"."__row_op2fjozk55"("bytes")) IS TRUE) NOT VALID;

ALTER TABLE "rubrics"."rubric_applied"
  ADD CONSTRAINT "__rubric_applied_fk_package_family_version_bep5anv7pa" FOREIGN KEY ("package", "family", "version") REFERENCES "rubrics"."rubric_use" ("package", "family", "version") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__rubric_applied_fk_package_path_4mhk7phelk" FOREIGN KEY ("package", "path") REFERENCES "qti"."document" ("package", "path") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "rubrics"."rubric_cap"
  ADD CONSTRAINT "__rubric_cap_fk_family_version_by_z2eldbkb4y" FOREIGN KEY ("family", "version", "by") REFERENCES "rubrics"."rubric_criterion" ("family", "version", "criterion") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__rubric_cap_fk_family_version_capped_yts3azqcft" FOREIGN KEY ("family", "version", "capped") REFERENCES "rubrics"."rubric_criterion" ("family", "version", "criterion") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "rubrics"."rubric_criterion" ADD CONSTRAINT "__rubric_criterion_fk_family_version_nbeqovyknf" FOREIGN KEY ("family", "version") REFERENCES "rubrics"."rubric_version" ("family", "version") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "rubrics"."rubric_role" ADD CONSTRAINT "__rubric_role_fk_family_version_criterion_mqyu4bl6s2" FOREIGN KEY ("family", "version", "criterion") REFERENCES "rubrics"."rubric_criterion" ("family", "version", "criterion") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "rubrics"."rubric_use"
  ADD CONSTRAINT "__rubric_use_fk_family_version_digest_6drng6jm2o" FOREIGN KEY ("family", "version", "digest") REFERENCES "rubrics"."rubric_version" ("family", "version", "digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__rubric_use_fk_package_r6o6dx2yxq" FOREIGN KEY ("package") REFERENCES "qti"."package" ("package") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "rubrics"."rubric_version" ADD CONSTRAINT "__rubric_version_fk_family_pred_version_dzteaue3xo" FOREIGN KEY ("__family_pqrsy4jwfi", "__pred_version_nnfr52jkvl") REFERENCES "rubrics"."rubric_version" ("family", "version") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "rubrics"."rubric_weight" ADD CONSTRAINT "__rubric_weight_fk_family_version_criterion_xqvki3nyhm" FOREIGN KEY ("family", "version", "criterion") REFERENCES "rubrics"."rubric_criterion" ("family", "version", "criterion") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "timeback_stored"."version_raw_xml"
  ADD CONSTRAINT "__version_raw_xml_fk_kind_identifier_number_cpwlpfk5r7" FOREIGN KEY ("kind", "identifier", "number") REFERENCES "timeback_stored"."version_document" ("kind", "identifier", "number") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED,
  ADD CONSTRAINT "__version_raw_xml_fk_raw_xml_digest_civx7qkaur" FOREIGN KEY ("raw_xml_digest") REFERENCES "timeback_stored"."raw_xml_bytes" ("raw_xml_digest") MATCH SIMPLE DEFERRABLE INITIALLY DEFERRED;

CREATE VIEW "__timeback_stored_5mv5s6qngh"."raw_xml_bytes" ("bytes", "raw_xml_digest") AS
SELECT "RAW_XML_BYTES"."bytes", "RAW_XML_BYTES"."raw_xml_digest"
FROM "timeback_stored"."raw_xml_bytes" AS "RAW_XML_BYTES";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."raw_xml_bytes" TO :"timeback_lists__loader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."raw_xml_bytes" TO :"timeback_lists__metadata";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."raw_xml_bytes" TO :"timeback_lists__reader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."raw_xml_bytes" TO :"timeback_lists__writer";

CREATE VIEW "__timeback_stored_5mv5s6qngh"."version_raw_xml" ("identifier", "kind", "kind_name", "number", "raw_xml_digest") AS
SELECT "VERSION_RAW_XML"."identifier", "VERSION_RAW_XML"."kind", ("qti"."__document_root_names_jdb4rqp27x"())["VERSION_RAW_XML"."kind" + 1]::"pg_catalog"."text", "VERSION_RAW_XML"."number", "VERSION_RAW_XML"."raw_xml_digest"
FROM "timeback_stored"."version_raw_xml" AS "VERSION_RAW_XML";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."version_raw_xml" TO :"timeback_lists__loader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."version_raw_xml" TO :"timeback_lists__metadata";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."version_raw_xml" TO :"timeback_lists__reader";

GRANT SELECT ON TABLE "__timeback_stored_5mv5s6qngh"."version_raw_xml" TO :"timeback_lists__writer";

COMMENT ON CONSTRAINT "__rubric_all_any_pk_shg7hem2vs" ON "rubrics"."rubric_all_any" IS 'primary key of RubricAllAny';

COMMENT ON CONSTRAINT "__rubric_all_any_nfc_family_la7qu2h4xo" ON "rubrics"."rubric_all_any" IS 'NFC check of RubricAllAny.family';

COMMENT ON CONSTRAINT "__rubric_applied_pk_nqm5eonk4x" ON "rubrics"."rubric_applied" IS 'primary key of RubricApplied';

COMMENT ON CONSTRAINT "__rubric_applied_nfc_family_63aagibn2j" ON "rubrics"."rubric_applied" IS 'NFC check of RubricApplied.family';

COMMENT ON CONSTRAINT "__rubric_applied_nfc_path_jjh3wjecbm" ON "rubrics"."rubric_applied" IS 'NFC check of RubricApplied.path';

COMMENT ON CONSTRAINT "__rubric_cap_pk_wcls3dmvfo" ON "rubrics"."rubric_cap" IS 'primary key of RubricCap';

COMMENT ON CONSTRAINT "__rubric_cap_nfc_family_zadpo6nhls" ON "rubrics"."rubric_cap" IS 'NFC check of RubricCap.family';

COMMENT ON CONSTRAINT "__rubric_cap_nfc_by_f32kfrybzu" ON "rubrics"."rubric_cap" IS 'NFC check of RubricCap.by';

COMMENT ON CONSTRAINT "__rubric_cap_nfc_capped_dnegb2izut" ON "rubrics"."rubric_cap" IS 'NFC check of RubricCap.capped';

COMMENT ON CONSTRAINT "__rubric_criterion_pk_2qh3mnmvtb" ON "rubrics"."rubric_criterion" IS 'primary key of RubricCriterion';

COMMENT ON CONSTRAINT "__rubric_criterion_key_family_version_rank_qfbyaqhqfn" ON "rubrics"."rubric_criterion" IS 'key RubricCriterion(family, version, rank)';

COMMENT ON CONSTRAINT "__rubric_criterion_nfc_family_onpmhu2ef4" ON "rubrics"."rubric_criterion" IS 'NFC check of RubricCriterion.family';

COMMENT ON CONSTRAINT "__rubric_criterion_nfc_criterion_bugxzpwa7s" ON "rubrics"."rubric_criterion" IS 'NFC check of RubricCriterion.criterion';

COMMENT ON CONSTRAINT "__rubric_k_of_n_pk_rinh6zfpez" ON "rubrics"."rubric_k_of_n" IS 'primary key of RubricKOfN';

COMMENT ON CONSTRAINT "__rubric_k_of_n_nfc_family_7dlsqv47qd" ON "rubrics"."rubric_k_of_n" IS 'NFC check of RubricKOfN.family';

COMMENT ON CONSTRAINT "__rubric_role_pk_qpjgllrfys" ON "rubrics"."rubric_role" IS 'primary key of RubricRole';

COMMENT ON CONSTRAINT "__rubric_role_nfc_family_erobkmq3wm" ON "rubrics"."rubric_role" IS 'NFC check of RubricRole.family';

COMMENT ON CONSTRAINT "__rubric_role_nfc_criterion_lrivr7mfs7" ON "rubrics"."rubric_role" IS 'NFC check of RubricRole.criterion';

COMMENT ON CONSTRAINT "__rubric_use_pk_ibjqjbeldk" ON "rubrics"."rubric_use" IS 'primary key of RubricUse';

COMMENT ON CONSTRAINT "__rubric_use_nfc_family_kjesyiuhya" ON "rubrics"."rubric_use" IS 'NFC check of RubricUse.family';

COMMENT ON CONSTRAINT "__rubric_version_pk_5zbaajxnzf" ON "rubrics"."rubric_version" IS 'primary key of RubricVersion';

COMMENT ON CONSTRAINT "__rubric_version_key_family_digest_nx5x4qo562" ON "rubrics"."rubric_version" IS 'key RubricVersion(family, digest)';

COMMENT ON CONSTRAINT "__rubric_version_key_family_version_digest_5dp3zdpgrj" ON "rubrics"."rubric_version" IS 'key RubricVersion(family, version, digest)';

COMMENT ON CONSTRAINT "__rubric_version_nfc_family_6cdxpfbccz" ON "rubrics"."rubric_version" IS 'NFC check of RubricVersion.family';

COMMENT ON CONSTRAINT "__rubric_version_nfc_body_wygomigiml" ON "rubrics"."rubric_version" IS 'NFC check of RubricVersion.body';

COMMENT ON CONSTRAINT "__rubric_version_nfc_model_fxcuslxlgk" ON "rubrics"."rubric_version" IS 'NFC check of RubricVersion.model';

COMMENT ON CONSTRAINT "__rubric_weight_pk_tri33yvuff" ON "rubrics"."rubric_weight" IS 'primary key of RubricWeight';

COMMENT ON CONSTRAINT "__rubric_weight_nfc_family_6l5tkrbrwq" ON "rubrics"."rubric_weight" IS 'NFC check of RubricWeight.family';

COMMENT ON CONSTRAINT "__rubric_weight_nfc_criterion_l3uh2igaud" ON "rubrics"."rubric_weight" IS 'NFC check of RubricWeight.criterion';

COMMENT ON CONSTRAINT "__raw_xml_bytes_pk_xhn2mhbcbx" ON "timeback_stored"."raw_xml_bytes" IS 'primary key of RawXmlBytes';

COMMENT ON CONSTRAINT "__raw_xml_bytes_check_raw_xml_bytes_pk_raw_xml_5qnit3vksa" ON "timeback_stored"."raw_xml_bytes" IS 'check of RawXmlBytes for law primary key RawXmlBytes(rawXmlDigest)';

COMMENT ON CONSTRAINT "__raw_xml_bytes_bytea_bytes_6wde6s4wxy" ON "timeback_stored"."raw_xml_bytes" IS 'bytea refinement check of RawXmlBytes.bytes';

COMMENT ON CONSTRAINT "__source_bytes_bytea_bytes_tjf3gzoz35" ON "timeback_stored"."source_bytes" IS 'bytea refinement check of SourceBytes.bytes';

COMMENT ON CONSTRAINT "__version_raw_xml_pk_rjm5v6bk6g" ON "timeback_stored"."version_raw_xml" IS 'primary key of VersionRawXml';

COMMENT ON CONSTRAINT "__version_raw_xml_nfc_identifier_rgrf3xid7i" ON "timeback_stored"."version_raw_xml" IS 'NFC check of VersionRawXml.identifier';

COMMENT ON COLUMN "rubrics"."rubric_version"."__family_pqrsy4jwfi" IS 'family where Logic.ge(version, 2n)';

COMMENT ON COLUMN "rubrics"."rubric_version"."__pred_version_nnfr52jkvl" IS 'pred(version)';

COMMENT ON CONSTRAINT "__rubric_applied_fk_package_family_version_bep5anv7pa" ON "rubrics"."rubric_applied" IS 'foreign key RubricApplied(package, family, version) to RubricUse(package, family, version)';

COMMENT ON CONSTRAINT "__rubric_applied_fk_package_path_4mhk7phelk" ON "rubrics"."rubric_applied" IS 'foreign key RubricApplied(package, path) to Document(package, path)';

COMMENT ON CONSTRAINT "__rubric_cap_fk_family_version_by_z2eldbkb4y" ON "rubrics"."rubric_cap" IS 'foreign key RubricCap(family, version, by) to RubricCriterion(family, version, criterion)';

COMMENT ON CONSTRAINT "__rubric_cap_fk_family_version_capped_yts3azqcft" ON "rubrics"."rubric_cap" IS 'foreign key RubricCap(family, version, capped) to RubricCriterion(family, version, criterion)';

COMMENT ON CONSTRAINT "__rubric_criterion_fk_family_version_nbeqovyknf" ON "rubrics"."rubric_criterion" IS 'foreign key RubricCriterion(family, version) to RubricVersion(family, version)';

COMMENT ON CONSTRAINT "__rubric_role_fk_family_version_criterion_mqyu4bl6s2" ON "rubrics"."rubric_role" IS 'foreign key RubricRole(family, version, criterion) to RubricCriterion(family, version, criterion)';

COMMENT ON CONSTRAINT "__rubric_use_fk_family_version_digest_6drng6jm2o" ON "rubrics"."rubric_use" IS 'foreign key RubricUse(family, version, digest) to RubricVersion(family, version, digest)';

COMMENT ON CONSTRAINT "__rubric_use_fk_package_r6o6dx2yxq" ON "rubrics"."rubric_use" IS 'foreign key RubricUse(package) to Package(package)';

COMMENT ON CONSTRAINT "__rubric_version_fk_family_pred_version_dzteaue3xo" ON "rubrics"."rubric_version" IS 'foreign key RubricVersion(family where Logic.ge(version, 2n), pred(version)) to RubricVersion(family, version)';

COMMENT ON CONSTRAINT "__rubric_weight_fk_family_version_criterion_xqvki3nyhm" ON "rubrics"."rubric_weight" IS 'foreign key RubricWeight(family, version, criterion) to RubricCriterion(family, version, criterion)';

COMMENT ON CONSTRAINT "__version_raw_xml_fk_kind_identifier_number_cpwlpfk5r7" ON "timeback_stored"."version_raw_xml" IS 'foreign key VersionRawXml(kind, identifier, number) to VersionDocument(kind, identifier, number)';

COMMENT ON CONSTRAINT "__version_raw_xml_fk_raw_xml_digest_civx7qkaur" ON "timeback_stored"."version_raw_xml" IS 'foreign key VersionRawXml(rawXmlDigest) to RawXmlBytes(rawXmlDigest)';

COMMENT ON TABLE "qti"."__rubric_version_founding_wzhy7zj4ez" IS 'founding of unit RubricVersion';

COMMENT ON CONSTRAINT "__rubric_version_founding_pk_omafbxsbqv" ON "qti"."__rubric_version_founding_wzhy7zj4ez" IS 'key of the founding of unit RubricVersion';

COMMENT ON TABLE "qti"."__timeback_raw_xml_founding_63gcptln57" IS 'founding of unit TimebackRawXml';

COMMENT ON CONSTRAINT "__timeback_raw_xml_founding_pk_kn4p3a56z4" ON "qti"."__timeback_raw_xml_founding_63gcptln57" IS 'key of the founding of unit TimebackRawXml';
