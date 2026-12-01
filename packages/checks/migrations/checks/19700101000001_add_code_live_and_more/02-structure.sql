DROP VIEW "__checks"."refusal";

ALTER DOMAIN "checks"."code" DROP CONSTRAINT "check";

ALTER DOMAIN "checks"."code" ADD CONSTRAINT "check" CHECK (VALUE IS NULL OR (CASE WHEN VALUE >= 0 AND VALUE < 16 THEN "pg_catalog"."get_bit"("checks"."__code_live_b6uqa34usj"(), VALUE::integer) = 1 ELSE false END) IS TRUE) NOT VALID;

ALTER TABLE "checks"."refusal"
  DROP CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s",
  ADD CONSTRAINT "__refusal_check_refusal_in_check_code_2bb4sov64s" CHECK (("checks"."__row_7zdt3uu4kb"("check", "code")) IS TRUE) NOT VALID;

CREATE VIEW "__checks"."refusal" ("check", "check_name", "code", "code_name", "digest", "path", "why") AS
SELECT "v5"."check", ("checks"."__check_names_ketpnmcchy"())["v5"."check" + 1]::"pg_catalog"."text", "v5"."code", ("checks"."__code_names_x2y7qtl22y"())["v5"."code" + 1]::"pg_catalog"."text", "v5"."digest", "v5"."path", "v5"."why"
FROM "checks"."refusal" AS "v5";

GRANT SELECT ON TABLE "__checks"."refusal" TO :"check_pulls__loader";

GRANT SELECT ON TABLE "__checks"."refusal" TO :"check_pulls__reader";
