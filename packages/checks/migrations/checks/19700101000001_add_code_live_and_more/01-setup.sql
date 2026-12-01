CREATE FUNCTION "checks"."__constant_bqybmzeop3"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'0000017100000002000080000000600000000E0C0000'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__constant_bqybmzeop3"() FROM PUBLIC;

-- closed cells: 5 rows in 80 cells, content e83eb14e4f6f5758363da60ec435f05e8c8af4108fa2b051f54d0e59ae42dbce
CREATE FUNCTION "checks"."__constant_cy573zu3cy"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,0,1,16,17,32,33,48,49,64,65}'::bigint[];

REVOKE ALL ON FUNCTION "checks"."__constant_cy573zu3cy"() FROM PUBLIC;

-- closed cells: 14 rows in 80 cells, content ecb6e02d95039a0301033e32acee487dddf9a4dd9f4cc12d906b5b2076b217db
CREATE FUNCTION "checks"."__constant_5hzubnkfm7"() RETURNS bigint[] LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURN '{-1,7,8,9,10,10,11,11,12,15,16,30,31,32,33,49,50,50,51,68,69,69,70,70,71,76,77,77,78}'::bigint[];

REVOKE ALL ON FUNCTION "checks"."__constant_5hzubnkfm7"() FROM PUBLIC;

CREATE FUNCTION "checks"."__code_names_x2y7qtl22y"() RETURNS "pg_catalog"."name"[]
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN '{"custom-key-present","document-unreadable","metadata-not-object","","modes-outside-subset","navigation-mode-missing","not-an-assessment-test","part-without-items","","review-not-boolean","review-scope-disagrees","section-ref-unresolved","submission-mode-missing","test-part-missing","modes-not-normal","review-denied"}'::"pg_catalog"."name"[];

REVOKE ALL ON FUNCTION "checks"."__code_names_x2y7qtl22y"() FROM PUBLIC;

CREATE FUNCTION "checks"."__code_live_b6uqa34usj"() RETURNS bit varying
LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN X'EF7F'::bit varying;

REVOKE ALL ON FUNCTION "checks"."__code_live_b6uqa34usj"() FROM PUBLIC;

CREATE FUNCTION "checks"."__row_7zdt3uu4kb"("p1" "checks"."check", "p2" "checks"."code") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN "pg_catalog"."width_bucket"($1::"checks"."check" * 16::bigint + $2::"checks"."code", "checks"."__constant_5hzubnkfm7"()) % 2 = 0;
END
$$;

REVOKE ALL ON FUNCTION "checks"."__row_7zdt3uu4kb"("checks"."check", "checks"."code") FROM PUBLIC;
