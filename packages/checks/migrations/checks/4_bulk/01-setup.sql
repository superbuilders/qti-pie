CREATE OR REPLACE FUNCTION "__grizzle_checks"."__borrow"("ids" bigint[], "exclusive" boolean[], "reserve" bigint) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "taken" "pg_catalog"."text";
  "kind" bigint;
  "kinds" bigint[];
  "counts" integer[];
  "wholes" integer[];
  "current_kind" bigint;
  "current_keys" integer;
  "current_whole" integer;
  "shared_kinds" bigint[];
  "owned_kinds" bigint[];
  "shared_now" bigint[];
  "owned_now" bigint[];
  "room" integer;
  "open_kinds" integer;
  "held" integer;
  "took" integer;
  "kind_at" integer;
  "takes_keys" boolean;
BEGIN
  "kinds" := '{}'::bigint[];
  "counts" := '{}'::integer[];
  "wholes" := '{}'::integer[];
  "current_kind" := 0::bigint;
  "current_keys" := 0;
  "current_whole" := 0;
  FOR "i" IN 1 .. "pg_catalog"."cardinality"("ids") LOOP "kind" := ("ids")["i"] & (-281474976710656)::bigint; IF "i" = 1 OR "kind" <> "current_kind" THEN IF "i" > 1 THEN "kinds" := "kinds" || "current_kind"; "counts" := "counts" || "current_keys"; "wholes" := "wholes" || "current_whole"; END IF; "current_kind" := "kind"; "current_keys" := 0; "current_whole" := 0; END IF; IF ("ids")["i"] = "kind" THEN "current_whole" := GREATEST("current_whole", CASE WHEN ("exclusive")["i"] THEN 2 ELSE 1 END); ELSE "current_keys" := "current_keys" + 1; END IF; END LOOP;
  IF "pg_catalog"."cardinality"("ids") > 0 THEN "kinds" := "kinds" || "current_kind"; "counts" := "counts" || "current_keys"; "wholes" := "wholes" || "current_whole"; END IF;
  "held" := COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer;
  "shared_kinds" := COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[];
  "owned_kinds" := COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_exclusive_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[];
  "room" := "pg_catalog"."current_setting"('max_locks_per_transaction'::"pg_catalog"."text")::integer - "reserve" - "held";
  "open_kinds" := 0;
  FOR "j" IN 1 .. "pg_catalog"."cardinality"("kinds") LOOP IF ("kinds")["j"] = ANY ("owned_kinds") OR ("wholes")["j"] = 2 THEN "room" := "room" - 1; ELSIF ("kinds")["j"] = ANY ("shared_kinds") OR ("wholes")["j"] = 1 THEN "room" := "room" - ("counts")["j"] - 1; ELSE "open_kinds" := "open_kinds" + 1; END IF; END LOOP;
  "shared_now" := '{}'::bigint[];
  "owned_now" := '{}'::bigint[];
  "took" := 0;
  "kind_at" := 0;
  "takes_keys" := false;
  FOR "i" IN 1 .. "pg_catalog"."cardinality"("ids") LOOP "kind" := ("ids")["i"] & (-281474976710656)::bigint; IF "kind_at" = 0 OR "kind" <> ("kinds")["kind_at"] THEN "kind_at" := "kind_at" + 1; IF ("kinds")["kind_at"] = ANY ("owned_kinds") OR ("wholes")["kind_at"] = 2 THEN "taken" := CASE WHEN true THEN "pg_catalog"."pg_advisory_xact_lock"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, (("kinds")["kind_at"] >> 48 & 65535::bigint)::integer) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, (("kinds")["kind_at"] >> 48 & 65535::bigint)::integer) END::"pg_catalog"."text"; "took" := "took" + 1; "owned_now" := "owned_now" || ("kinds")["kind_at"]; "takes_keys" := false; ELSIF ("kinds")["kind_at"] = ANY ("shared_kinds") OR ("wholes")["kind_at"] = 1 OR (("counts")["kind_at"] + 1) * "open_kinds" <= "room" THEN "taken" := CASE WHEN false THEN "pg_catalog"."pg_advisory_xact_lock"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, (("kinds")["kind_at"] >> 48 & 65535::bigint)::integer) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, (("kinds")["kind_at"] >> 48 & 65535::bigint)::integer) END::"pg_catalog"."text"; "took" := "took" + 1; "shared_now" := "shared_now" || ("kinds")["kind_at"]; "takes_keys" := true; ELSE "taken" := CASE WHEN true THEN "pg_catalog"."pg_advisory_xact_lock"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, (("kinds")["kind_at"] >> 48 & 65535::bigint)::integer) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, (("kinds")["kind_at"] >> 48 & 65535::bigint)::integer) END::"pg_catalog"."text"; "took" := "took" + 1; "owned_now" := "owned_now" || ("kinds")["kind_at"]; "takes_keys" := false; END IF; END IF; IF "takes_keys" AND ("ids")["i"] <> "kind" THEN "taken" := CASE WHEN ("exclusive")["i"] THEN "pg_catalog"."pg_advisory_xact_lock"(("ids")["i"]) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(("ids")["i"]) END::"pg_catalog"."text"; "took" := "took" + 1; END IF; END LOOP;
  "taken" := "pg_catalog"."set_config"('grizzle.__borrow_held'::"pg_catalog"."text", ("held" + "took")::"pg_catalog"."text", true);
  "taken" := "pg_catalog"."set_config"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", ("shared_kinds" || "shared_now")::"pg_catalog"."text", true);
  "taken" := "pg_catalog"."set_config"('grizzle.__borrow_exclusive_kinds'::"pg_catalog"."text", ("owned_kinds" || "owned_now")::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__borrow"(bigint[], boolean[], bigint) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__lock_protocol"() RETURNS "pg_catalog"."text"
LANGUAGE sql IMMUTABLE PARALLEL SAFE SECURITY INVOKER
RETURN '309f30a408e2de6f7844679a2b7f61aed71cb61f397364994f99e7b4d0817c5b'::"pg_catalog"."text";

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__lock_protocol"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__truncate_guard"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  RAISE EXCEPTION 'a TRUNCATE of a table removes its rows past every law and stored relation over them' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", CONSTRAINT = '__truncate'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'delete its rows: a DELETE is judged'::"pg_catalog"."text";
  RETURN NEW;
END
$$;
