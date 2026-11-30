CREATE SCHEMA "checks";

-- closed cells: 14 rows in 70 cells, content 2cdf2596441e525d83b1fc7c74b8872c913ee148d7a60ff332e4eccf38bec22e
CREATE FUNCTION "checks"."__constant_pead3fiji3"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,7,8,9,10,11,17,28,43,44,60,61,62,68,69}'::bigint[];

REVOKE ALL ON FUNCTION "checks"."__constant_pead3fiji3"() FROM PUBLIC;

CREATE FUNCTION "checks"."__closed_row_cq3qq2e2aa"("cells" bigint[], "first" bigint, "count" bigint, "empty" bit varying) RETURNS bit varying
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN (SELECT COALESCE("pg_catalog"."bit_or"("pg_catalog"."set_bit"($4::bit varying, (($1::bigint[])["r1"."c1"] - $2::bigint)::integer, 1)), $4::bit varying) AS "c2" FROM "pg_catalog"."generate_series"("pg_catalog"."width_bucket"($2::bigint - 1::bigint, $1::bigint[]) + 1, "pg_catalog"."width_bucket"($2::bigint + $3::bigint - 1::bigint, $1::bigint[])) AS "r1"("c1"));

REVOKE ALL ON FUNCTION "checks"."__closed_row_cq3qq2e2aa"(bigint[], bigint, bigint, bit varying) FROM PUBLIC;

CREATE FUNCTION "checks"."__text_digest_2x5x4iwe4m"("text" "pg_catalog"."text") RETURNS "pg_catalog"."bytea"
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN "pg_catalog"."sha256"("pg_catalog"."convert_to"($1::"pg_catalog"."text", 'UTF8'::"pg_catalog"."text"));

REVOKE ALL ON FUNCTION "checks"."__text_digest_2x5x4iwe4m"("pg_catalog"."text") FROM PUBLIC;

CREATE FUNCTION "checks"."__check_names_ketpnmcchy"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"gate-allow-review","gate-part-modes","record-no-custom-keys","record-readable","test-part-modes"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__check_names_ketpnmcchy"() FROM PUBLIC;

CREATE FUNCTION "checks"."__code_names_jqiwzuwdr7"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"custom-key-present","document-unreadable","metadata-not-object","modes-not-grade","modes-outside-subset","navigation-mode-missing","not-an-assessment-test","part-without-items","review-allowed","review-not-boolean","review-scope-disagrees","section-ref-unresolved","submission-mode-missing","test-part-missing"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__code_names_jqiwzuwdr7"() FROM PUBLIC;

CREATE FUNCTION "checks"."__gate_grade_names_aptvx24adr"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"K","1","2","3","4","5","6","7","8"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__gate_grade_names_aptvx24adr"() FROM PUBLIC;

CREATE FUNCTION "checks"."__pull_kind_names_flgw5ugn3g"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"plan","subset-reading","whole-reading"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__pull_kind_names_flgw5ugn3g"() FROM PUBLIC;

CREATE FUNCTION "checks"."__record_refusal_names_ktliqvm2le"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"identifier-characters","identifier-empty","identifier-too-long"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__record_refusal_names_ktliqvm2le"() FROM PUBLIC;

CREATE FUNCTION "checks"."__check_live_5s3pjckw3u"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'F8'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__check_live_5s3pjckw3u"() FROM PUBLIC;

CREATE FUNCTION "checks"."__code_live_hixyerazhk"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FFFC'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__code_live_hixyerazhk"() FROM PUBLIC;

CREATE FUNCTION "checks"."__gate_grade_live_ecget4gpxy"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'FF80'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__gate_grade_live_ecget4gpxy"() FROM PUBLIC;

CREATE FUNCTION "checks"."__pull_kind_live_7ukl653eoy"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__pull_kind_live_7ukl653eoy"() FROM PUBLIC;

CREATE FUNCTION "checks"."__record_refusal_live_anmys5y4zp"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'E0'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__record_refusal_live_anmys5y4zp"() FROM PUBLIC;

CREATE FUNCTION "checks"."__row_4kaaiqgyvv"("p1" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN NOT $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" OR "pg_catalog"."octet_length"($1::"pg_catalog"."text") > 256;
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_4kaaiqgyvv"("pg_catalog"."text") FROM PUBLIC;

CREATE DOMAIN "checks"."__sha256" AS "pg_catalog"."bytea" CONSTRAINT "check" CHECK (VALUE IS NULL OR ("pg_catalog"."octet_length"(VALUE) = 32) IS TRUE);

CREATE DOMAIN "checks"."check" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("checks"."__check_live_5s3pjckw3u"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks"."code" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("checks"."__code_live_hixyerazhk"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "checks"."__row_cvq7lczbzy"("p1" "checks"."check", "p2" "checks"."code") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN ("checks"."__constant_pead3fiji3"())["pg_catalog"."width_bucket"($1::"checks"."check" * 14::bigint + $2::"checks"."code", "checks"."__constant_pead3fiji3"())] = $1::"checks"."check" * 14::bigint + $2::"checks"."code";
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_cvq7lczbzy"("checks"."check", "checks"."code") FROM PUBLIC;

CREATE DOMAIN "checks"."gate_grade" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("checks"."__gate_grade_live_ecget4gpxy"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks"."pull_kind" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("checks"."__pull_kind_live_7ukl653eoy"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE DOMAIN "checks"."record_refusal" AS smallint CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 8 THEN "pg_catalog"."get_bit"("checks"."__record_refusal_live_anmys5y4zp"(), VALUE::integer) = 1 ELSE false END) IS TRUE);

CREATE FUNCTION "checks"."__row_2qrg5vvd6w"("p1" "pg_catalog"."text") RETURNS "checks"."record_refusal"
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN $1::"pg_catalog"."text" = ''::"pg_catalog"."text" THEN 1::smallint ELSE CASE WHEN $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" THEN 2::smallint ELSE 0::smallint END END;
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_2qrg5vvd6w"("pg_catalog"."text") FROM PUBLIC;

CREATE DOMAIN "checks"."__domain_gfw43vigph" AS bigint CONSTRAINT "check" CHECK (VALUE IS NULL OR (VALUE >= 0::bigint) IS TRUE);

CREATE DOMAIN "checks"."__text_4f7z5e2bd6" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR (VALUE ~ '\A[\u0001-\U0010FFFF]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "checks"."__text_dnkyev2flm" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "checks"."__text_sg6rzm6gb5" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR (VALUE ~ '\A[a-z][\-0-9a-z]{0,62}\Z'::"pg_catalog"."text") IS TRUE);

CREATE DOMAIN "checks"."__text_ptbuuwsap2" AS "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" CONSTRAINT "check" CHECK (VALUE IS NULL OR ("pg_catalog"."octet_length"(VALUE) <= 256 AND VALUE ~ '\A[\--9A-\[\]a-z]*\Z'::"pg_catalog"."text") IS TRUE);

CREATE OR REPLACE FUNCTION "checks"."__refuse"("state" "pg_catalog"."text", "constraint_name" "pg_catalog"."text", "detail" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql VOLATILE PARALLEL SAFE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RAISE EXCEPTION 'grizzle refused the statement' USING ERRCODE = "state", CONSTRAINT = "constraint_name", DETAIL = "detail";
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__borrow"("ids" bigint[], "exclusive" boolean[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
DECLARE
  "at" integer;
BEGIN
  FOR "at" IN SELECT DISTINCT "r1"."c1" FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r1"("c1") ORDER BY "r1"."c1" LOOP IF ("exclusive")["at"] THEN PERFORM "pg_catalog"."pg_advisory_xact_lock"(("ids")["at"]); ELSE PERFORM "pg_catalog"."pg_advisory_xact_lock_shared"(("ids")["at"]); END IF; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__borrow"(bigint[], boolean[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__require_serializable"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'serializable'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a write to a grizzle table requires SERIALIZABLE' USING ERRCODE = 'invalid_transaction_state'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'write at SERIALIZABLE'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__require_serializable"() FROM PUBLIC;

CREATE TABLE "checks"."__ledger" (
  "folder" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "ordinal" integer NOT NULL,
  "file" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "source" "checks"."__sha256" NOT NULL,
  "target" "checks"."__sha256" NOT NULL,
  "files" integer NOT NULL,
  "digest" "checks"."__sha256" NOT NULL,
  CONSTRAINT "__ledger_pk" PRIMARY KEY ("folder", "ordinal"),
  CONSTRAINT "__ledger_ordinal_check" CHECK (("ordinal" >= 0) IS TRUE),
  CONSTRAINT "__ledger_files_check" CHECK (("files" >= 0) IS TRUE)
);

REVOKE ALL ON TABLE "checks"."__ledger" FROM PUBLIC;

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."__ledger"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE TABLE "checks"."__drift_proofs" (
  "object" "pg_catalog"."text" COLLATE "pg_catalog"."pg_c_utf8" NOT NULL,
  "ddl" "checks"."__sha256" NOT NULL,
  "description" "checks"."__sha256" NOT NULL,
  CONSTRAINT "__drift_proofs_pk" PRIMARY KEY ("object")
);

REVOKE ALL ON TABLE "checks"."__drift_proofs" FROM PUBLIC;

CREATE TRIGGER "__isolation"
  BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON "checks"."__drift_proofs"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__require_serializable"();

CREATE OR REPLACE FUNCTION "checks"."__snapshot_guard"("fingerprint" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM "checks"."__ledger" AS "r1" WHERE "r1"."ordinal" = 0 AND "r1"."files" <> (SELECT "pg_catalog"."count"(*) FROM "checks"."__ledger" AS "r2" WHERE "r2"."folder" = "r1"."folder" AND "r2"."ordinal" <> 0)) THEN RAISE EXCEPTION 'a grizzle migration of this schema is running or stopped part-way' USING ERRCODE = '55Z02'::"pg_catalog"."text"; END IF;
  IF NOT EXISTS (SELECT 1 FROM "checks"."__ledger" AS "r3" WHERE "r3"."ordinal" = 0 AND "r3"."target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") AND NOT EXISTS (SELECT 1 FROM "checks"."__ledger" AS "r4" WHERE "r4"."ordinal" = 0 AND "r4"."folder" > "r3"."folder")) THEN RAISE EXCEPTION 'the latest grizzle migration of this schema is not the snapshot of this Db' USING ERRCODE = '55Z01'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text") FROM PUBLIC;
