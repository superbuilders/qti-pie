CREATE OR REPLACE FUNCTION "checks"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  DELETE FROM "pg_temp"."__sentinel_2hpcypyszs" AS "r1" ;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_ahi7lf2aks"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."registry", OLD."source", OLD."store"), (NEW."kind", NEW."registry", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_ahi7lf2aks"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."source", OLD."store"), (NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."registry", OLD."source", OLD."store", OLD."test"), (NEW."digest", NEW."registry", NEW."source", NEW."store", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_ran_57buvbbo56"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."digest"), (NEW."check", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_ran_57buvbbo56"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_refusal_sj56uxdaao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."code", OLD."digest", OLD."path", OLD."why"), (NEW."check", NEW."code", NEW."digest", NEW."path", NEW."why")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_refusal_sj56uxdaao"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_refused_record_mmc332er2k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."line", OLD."source", OLD."store"), (NEW."identifier", NEW."line", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_refused_record_mmc332er2k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_subject_iprmbj7rm2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."registry", OLD."test"), (NEW."digest", NEW."registry", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_subject_iprmbj7rm2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."grade"), (NEW."digest", NEW."grade")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules, or delete the row and insert it again'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"() FROM PUBLIC;

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."pull"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_ahi7lf2aks"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."pull_done"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."pull_test"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."ran"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_ran_57buvbbo56"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."refusal"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_refusal_sj56uxdaao"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."refused_record"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_refused_record_mmc332er2k"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."subject"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_subject_iprmbj7rm2"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE ON "checks"."subject_gate"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"();
