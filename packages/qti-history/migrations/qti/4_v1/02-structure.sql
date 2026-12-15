DROP FUNCTION "__grizzle_qti"."stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."text_lnwt7qfxxr"[], "qti_content"."document_root"[]) RESTRICT;

CREATE OR REPLACE FUNCTION "__grizzle_qti"."stamp_timeback_key_ukjpa3ov2v"("__children_1" "__grizzle_qti"."text_lnwt7qfxxr"[], "__children_2" "qti_content"."document_root"[]) RETURNS TABLE("identifier" "__grizzle_qti"."text_lnwt7qfxxr", "kind" "qti_content"."document_root", "__instant" "__grizzle_qti"."domain_4rhue24ldm")
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN QUERY WITH "r1"("c1", "c2", "c3", "c4") AS ( INSERT INTO "__grizzle_qti"."timeback_key_head_2rcllqvhhn" AS "r2" ("identifier", "kind", "__instant", "__stamper") SELECT DISTINCT "r3"."c1", ("__children_2")["r3"."c2"], "__grizzle_qti"."now"(), '0'::"pg_catalog"."xid8" FROM "pg_catalog"."unnest"("__children_1") WITH ORDINALITY AS "r3"("c1", "c2") ORDER BY "r3"."c1", ("__children_2")["r3"."c2"] ON CONFLICT ON CONSTRAINT "__timeback_key_head_pk_w6r3fghaad" DO SELECT FOR NO KEY UPDATE RETURNING "r2"."identifier" AS "c1", "r2"."kind" AS "c2", "r2"."__instant" AS "c3", "r2"."__stamper" AS "c4" ) SELECT "r4"."c1" AS "c1", "r4"."c2" AS "c2", CASE WHEN "r4"."c4" = "pg_catalog"."pg_current_xact_id"() THEN "r4"."c3" WHEN "r4"."c4" = '0'::"pg_catalog"."xid8" THEN "__grizzle_qti"."now"() ELSE GREATEST("__grizzle_qti"."now"(), "r4"."c3" + 1::bigint) END::"__grizzle_qti"."domain_4rhue24ldm" AS "c3" FROM "r1" AS "r4" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_qti"."stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."text_lnwt7qfxxr"[], "qti_content"."document_root"[]) FROM PUBLIC;

COMMENT ON FUNCTION "__grizzle_qti"."stamp_timeback_key_ukjpa3ov2v"("__grizzle_qti"."text_lnwt7qfxxr"[], "qti_content"."document_root"[]) IS 'stamp function of unit TimebackKey';
