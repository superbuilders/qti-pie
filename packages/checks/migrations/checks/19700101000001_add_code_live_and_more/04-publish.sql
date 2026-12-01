GRANT EXECUTE ON FUNCTION "checks"."__constant_bqybmzeop3"(), "checks"."__constant_cy573zu3cy"(), "checks"."__constant_5hzubnkfm7"(), "checks"."__code_names_x2y7qtl22y"(), "checks"."__code_live_b6uqa34usj"(), "checks"."__row_7zdt3uu4kb"("checks"."check", "checks"."code") TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "checks"."__constant_bqybmzeop3"(), "checks"."__constant_cy573zu3cy"(), "checks"."__constant_5hzubnkfm7"(), "checks"."__code_names_x2y7qtl22y"(), "checks"."__code_live_b6uqa34usj"() TO :"check_pulls__reader";

DROP FUNCTION "checks"."__row_krajr6bahw"("checks"."check", "checks"."code") RESTRICT;

DROP FUNCTION "checks"."__code_live_hixyerazhk"() RESTRICT;

DROP FUNCTION "checks"."__code_names_jqiwzuwdr7"() RESTRICT;

DROP FUNCTION "checks"."__constant_6nmxnxxdrw"() RESTRICT;

DROP FUNCTION "checks"."__constant_pead3fiji3"() RESTRICT;

DROP FUNCTION "checks"."__constant_lsatdepoob"() RESTRICT;

ALTER DOMAIN "checks"."code" VALIDATE CONSTRAINT "check";

COMMENT ON FUNCTION "checks"."__constant_bqybmzeop3"() IS 'closed constant 4a47d2bc757e36ace5886787cd0cb8242043c7f24160dd5b35688a353a92868d';

COMMENT ON FUNCTION "checks"."__constant_cy573zu3cy"() IS 'closed constant e83eb14e4f6f5758363da60ec435f05e8c8af4108fa2b051f54d0e59ae42dbce';

COMMENT ON FUNCTION "checks"."__constant_5hzubnkfm7"() IS 'closed constant ecb6e02d95039a0301033e32acee487dddf9a4dd9f4cc12d906b5b2076b217db';

COMMENT ON FUNCTION "checks"."__code_names_x2y7qtl22y"() IS 'names of roster Code (613c4cf082901ce665331ad80d495ea25ecfe52def7bf70de02175bee6bdad9a)';

COMMENT ON FUNCTION "checks"."__code_live_b6uqa34usj"() IS 'live codes of roster Code (cb2e0c20bec5a1f6bed713e071840a63571d8b82acddd7e6d889346af48340ee)';

COMMENT ON FUNCTION "checks"."__row_7zdt3uu4kb"("checks"."check", "checks"."code") IS 'row function 79fa2bd006132192dee63dcaec686a37e38c776898fd92a229171cc402849db1';

COMMENT ON CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" ON "checks"."refusal" IS 'check of Refusal for law Refusal(check, code) in CheckCode(check, code)';
