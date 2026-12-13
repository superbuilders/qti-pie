CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_0631_b_953083033_b_5_bwqwehblam"("rows" "__grizzle_checks"."__stored_rhlvzxu36g"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."store", "r3"."source" FROM "__grizzle_checks"."__stored_rhlvzxu36g" AS "r3" WHERE "r3"."store" = "r1"."store" AND "r3"."source" = "r1"."source" OFFSET 0) AS "r2"("c1", "c2") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_rhlvzxu36g" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_0631_b_953083033_b_5_bwqwehblam"("__grizzle_checks"."__stored_rhlvzxu36g"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_0631_b_953083033_b_5_jsazek2ax2"("__delta_news_pull_done_esn4g27ym7" "__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_SCAN(r12@r11 checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r10@r9 r11@r9) NESTED_LOOP_PLAIN(r11@r9) INDEX_SCAN(r16@r15 checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r14@r13 r15@r13) NESTED_LOOP_PLAIN(r15@r13) INDEX_ONLY_SCAN(r18@r17 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3)'
AS $$
DECLARE
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  WITH "r2"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_rhlvzxu36g" AS "r3" ("source", "store") SELECT "r4"."c1", "r4"."c2" FROM (WITH "r5"("c9", "c10") AS MATERIALIZED (SELECT DISTINCT "r6"."c7", "r6"."c8" FROM (SELECT "r7"."c2", "r7"."c3" FROM "pg_catalog"."unnest"("__delta_news_pull_done_esn4g27ym7") AS "r7"("c1", "c2", "c3", "c4") OFFSET 0) AS "r6"("c7", "c8")) SELECT "r8"."c49", "r8"."c50" FROM ((SELECT "r9"."c49", "r9"."c50" FROM (SELECT "r11"."c22", "r11"."c23" FROM "r5" AS "r10" CROSS JOIN LATERAL (SELECT "r12"."source", "r12"."store" FROM "checks"."pull" AS "r12" WHERE "r12"."kind" = 2::smallint AND "r12"."source" = "r10"."c9" AND "r12"."store" = "r10"."c10" OFFSET 0) AS "r11"("c22", "c23") OFFSET 0) AS "r9"("c49", "c50") UNION SELECT "r13"."c49", "r13"."c50" FROM (SELECT "r15"."c41", "r15"."c42" FROM "r5" AS "r14" CROSS JOIN LATERAL (SELECT "r16"."source", "r16"."store" FROM "checks"."pull" AS "r16" WHERE "r16"."kind" = 1::smallint AND "r16"."source" = "r14"."c9" AND "r16"."store" = "r14"."c10" OFFSET 0) AS "r15"("c41", "c42") OFFSET 0) AS "r13"("c49", "c50"))) AS "r8"("c49", "c50")) AS "r4"("c1", "c2") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r18"."store" FROM "__grizzle_checks"."__stored_rhlvzxu36g" AS "r18" WHERE "r18"."store" = "r4"."c2" AND "r18"."source" = "r4"."c1" LIMIT 1) AS "r17"("c1")) RETURNING "r3"."source" AS "c1", "r3"."store" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r19"."c2", "r19"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r19"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r19"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r2" AS "r19" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_rhlvzxu36g'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_rhlvzxu36g'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_rhlvzxu36g'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_0631_b_953083033_b_5_jsazek2ax2"("__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_zi5f3xi6sx"("rows" "__grizzle_checks"."__stored_x62if4urh7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."store", "r3"."source" FROM "__grizzle_checks"."__stored_x62if4urh7" AS "r3" WHERE "r3"."store" = "r1"."store" AND "r3"."source" = "r1"."source" OFFSET 0) AS "r2"("c1", "c2") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_x62if4urh7" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_zi5f3xi6sx"("__grizzle_checks"."__stored_x62if4urh7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_2bk5rk7lam"("__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr" "__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[], "__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_ONLY_SCAN(r8@r7 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) INDEX_ONLY_SCAN(r16@r15 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) INDEX_ONLY_SCAN(r14@r13 checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r10@r9 r13@r9) NESTED_LOOP_PLAIN(r13@r9) INDEX_ONLY_SCAN(r18@r17 __grizzle_checks.__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay)'
AS $$
DECLARE
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  WITH "r2"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_x62if4urh7" AS "r3" ("source", "store") SELECT "r4"."c45", "r4"."c46" FROM ((SELECT "r5"."c45", "r5"."c46" FROM (SELECT "r6"."c3"::bigint, "r6"."c4"::"pg_catalog"."text" FROM "pg_catalog"."unnest"("__delta_news_pull_x3azvmstfz") AS "r6"("c1", "c2", "c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source" FROM "__grizzle_checks"."__stored_rhlvzxu36g" AS "r8" WHERE "r8"."source" = "r6"."c3" AND "r8"."store" = "r6"."c4" OFFSET 0) AS "r7"("c9")) OFFSET 0) AS "r5"("c45", "c46") UNION SELECT "r9"."c45", "r9"."c46" FROM (SELECT "r13"."c37"::bigint, "r13"."c38"::"pg_catalog"."text" FROM (SELECT DISTINCT "r11"."c17", "r11"."c18" FROM (SELECT "r12"."c1", "r12"."c2" FROM "pg_catalog"."unnest"("__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr") AS "r12"("c1", "c2") OFFSET 0) AS "r11"("c17", "c18")) AS "r10"("c19", "c20") CROSS JOIN LATERAL (SELECT "r14"."source", "r14"."store" FROM "checks"."pull" AS "r14" WHERE "r14"."source" = "r10"."c19" AND "r14"."store" = "r10"."c20" AND NOT EXISTS (SELECT 1 FROM (SELECT "r16"."source" FROM "__grizzle_checks"."__stored_rhlvzxu36g" AS "r16" WHERE "r16"."source" = "r14"."source" AND "r16"."store" = "r14"."store" OFFSET 0) AS "r15"("c33")) OFFSET 0) AS "r13"("c37", "c38") OFFSET 0) AS "r9"("c45", "c46"))) AS "r4"("c45", "c46") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r18"."store" FROM "__grizzle_checks"."__stored_x62if4urh7" AS "r18" WHERE "r18"."store" = "r4"."c46" AND "r18"."source" = "r4"."c45" LIMIT 1) AS "r17"("c1")) RETURNING "r3"."source" AS "c1", "r3"."store" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r19"."c2", "r19"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r19"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r19"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r2" AS "r19" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_x62if4urh7'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_x62if4urh7'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_x62if4urh7'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_2bk5rk7lam"("__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[], "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_otox7u6in4"("__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady" "__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r5@r4) JOIN_ORDER(r4@r3 r7@r3) NESTED_LOOP_PLAIN(r7@r3) NO_GATHER(r4@r3) NO_GATHER(r7@r3) INDEX_ONLY_SCAN(r9@r8 __grizzle_checks.__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay) NO_GATHER(r9@r8) INDEX_ONLY_SCAN(r12@r11 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r12@r11) NO_GATHER(r11@r10) INDEX_ONLY_SCAN(r14@r13 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) NO_GATHER(r14@r13) JOIN_ORDER(r3@r2 r8@r2) NESTED_LOOP_PLAIN(r8@r2) NO_GATHER(r3@r2) NO_GATHER(r8@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__gone" "__grizzle_checks"."__stored_x62if4urh7"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::"__grizzle_checks"."__stored_x62if4urh7"[]) AS "c1" FROM (SELECT DISTINCT ("r8"."source", "r8"."store")::"__grizzle_checks"."__stored_x62if4urh7" FROM (SELECT "r7"."c13", "r7"."c14" FROM (SELECT DISTINCT "r5"."c5", "r5"."c6" FROM (SELECT "r6"."c1", "r6"."c2" FROM "pg_catalog"."unnest"("__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady") AS "r6"("c1", "c2") OFFSET 0) AS "r5"("c5", "c6")) AS "r4"("c7", "c8") CROSS JOIN LATERAL (SELECT "r4"."c7", "r4"."c8" OFFSET 0) AS "r7"("c13", "c14") OFFSET 0) AS "r3"("c21", "c22") CROSS JOIN LATERAL (SELECT "r9"."source", "r9"."store" FROM "__grizzle_checks"."__stored_x62if4urh7" AS "r9" WHERE "r9"."source" = "r3"."c21" AND "r9"."store" = "r3"."c22" LIMIT 1) AS "r8"("source", "store") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "checks"."pull" AS "r12" WHERE "r12"."source" = "r3"."c21" AND "r12"."store" = "r3"."c22" LIMIT 1) AS "r11"("c32") LIMIT 1) AS "r10"("c36") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "__grizzle_checks"."__stored_rhlvzxu36g" AS "r14" WHERE "r14"."source" = "r3"."c21" AND "r14"."store" = "r3"."c22" LIMIT 1) AS "r13"("c42")))) AS "r2"("c1") INTO "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r15"."store", "r15"."source")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r15"."source"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r15"."store"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r15" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_x62if4urh7'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_x62if4urh7'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_x62if4urh7'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_zi5f3xi6sx"("__gone");
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_otox7u6in4"("__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_rvurdwoqdr"("rows" "__grizzle_checks"."__stored_4buqg2mj2c"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."digest", "r3"."check" FROM "__grizzle_checks"."__stored_4buqg2mj2c" AS "r3" WHERE "r3"."digest" = "r1"."digest" AND "r3"."check" = "r1"."check" OFFSET 0) AS "r2"("c1", "c2") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_4buqg2mj2c" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_rvurdwoqdr"("__grizzle_checks"."__stored_4buqg2mj2c"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_vbwba35fsp"("__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) INDEX_ONLY_SCAN(r7@r6 checks.__refusal_pk_y3oullttyc) INDEX_ONLY_SCAN(r9@r8 __grizzle_checks.__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5)'
AS $$
DECLARE
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  WITH "r2"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_4buqg2mj2c" AS "r3" ("check", "digest") SELECT "r4"."c3", "r4"."c4" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_ran_6rxbhpoomb") AS "r5"("c1", "c2")) AS "r4"("c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r7"."check" FROM "checks"."refusal" AS "r7" WHERE "r7"."check" = "r4"."c3" AND "r7"."digest" = "r4"."c4" OFFSET 0) AS "r6"("c11")) AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r9"."digest" FROM "__grizzle_checks"."__stored_4buqg2mj2c" AS "r9" WHERE "r9"."digest" = "r4"."c4" AND "r9"."check" = "r4"."c3" LIMIT 1) AS "r8"("c1")) RETURNING "r3"."check" AS "c1", "r3"."digest" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r10"."c2", "r10"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (13::bigint + "pg_catalog"."octet_length"("r10"."c1"::"pg_catalog"."text")::bigint) + (14::bigint + "pg_catalog"."octet_length"("r10"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r2" AS "r10" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_4buqg2mj2c'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_4buqg2mj2c'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_4buqg2mj2c'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_vbwba35fsp"("__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_7yunbguo2s"("__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r5@r4) JOIN_ORDER(r4@r3 r7@r3) NESTED_LOOP_PLAIN(r7@r3) NO_GATHER(r4@r3) NO_GATHER(r7@r3) INDEX_ONLY_SCAN(r9@r8 __grizzle_checks.__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5) NO_GATHER(r9@r8) INDEX_ONLY_SCAN(r12@r11 checks.__ran_pk_gnb3r5gpku) NO_GATHER(r12@r11) NO_GATHER(r11@r10) INDEX_ONLY_SCAN(r14@r13 checks.__refusal_pk_y3oullttyc) NO_GATHER(r14@r13) JOIN_ORDER(r3@r2 r8@r2) NESTED_LOOP_PLAIN(r8@r2) NO_GATHER(r3@r2) NO_GATHER(r8@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__gone" "__grizzle_checks"."__stored_4buqg2mj2c"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::"__grizzle_checks"."__stored_4buqg2mj2c"[]) AS "c1" FROM (SELECT DISTINCT ("r8"."check", "r8"."digest")::"__grizzle_checks"."__stored_4buqg2mj2c" FROM (SELECT "r7"."c13", "r7"."c14" FROM (SELECT DISTINCT "r5"."c5", "r5"."c6" FROM (SELECT "r6"."c1", "r6"."c3" FROM "pg_catalog"."unnest"("__delta_news_refusal_3vpypz3htk") AS "r6"("c1", "c2", "c3", "c4", "c5") OFFSET 0) AS "r5"("c5", "c6")) AS "r4"("c7", "c8") CROSS JOIN LATERAL (SELECT "r4"."c7", "r4"."c8" OFFSET 0) AS "r7"("c13", "c14") OFFSET 0) AS "r3"("c21", "c22") CROSS JOIN LATERAL (SELECT "r9"."check", "r9"."digest" FROM "__grizzle_checks"."__stored_4buqg2mj2c" AS "r9" WHERE "r9"."check" = "r3"."c21" AND "r9"."digest" = "r3"."c22" LIMIT 1) AS "r8"("check", "digest") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "checks"."ran" AS "r12" WHERE "r12"."check" = "r3"."c21" AND "r12"."digest" = "r3"."c22" LIMIT 1) AS "r11"("c32") LIMIT 1) AS "r10"("c36") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "checks"."refusal" AS "r14" WHERE "r14"."check" = "r3"."c21" AND "r14"."digest" = "r3"."c22" LIMIT 1) AS "r13"("c44")))) AS "r2"("c1") INTO "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r15"."digest", "r15"."check")::"pg_catalog"."text")::bigint + 64::bigint + (13::bigint + "pg_catalog"."octet_length"("r15"."check"::"pg_catalog"."text")::bigint) + (14::bigint + "pg_catalog"."octet_length"("r15"."digest"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r15" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_4buqg2mj2c'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_4buqg2mj2c'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_4buqg2mj2c'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_rvurdwoqdr"("__gone");
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_7yunbguo2s"("__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_refusal_tally_wart6wgxde"("rows" "__grizzle_checks"."__stored_woa4twhhcv"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."store", "r3"."source" FROM "__grizzle_checks"."__stored_woa4twhhcv" AS "r3" WHERE "r3"."store" = "r1"."store" AND "r3"."source" = "r1"."source" OFFSET 0) AS "r2"("c1", "c2") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_woa4twhhcv" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_refusal_tally_wart6wgxde"("__grizzle_checks"."__stored_woa4twhhcv"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_refusal_tally_2trp734ub5"("__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[], "__delta_news_refused_record_m23sxotlnb" "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r4@r3) NO_GATHER(r3@r2) INDEX_SCAN(r7@r6 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) NO_GATHER(r7@r6) JOIN_ORDER(r2 r6) NESTED_LOOP_PLAIN(r6) NO_GATHER(r2) NO_GATHER(r6) INDEX_ONLY_SCAN(r13@r12 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) INDEX_ONLY_SCAN(r22@r21 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) INDEX_ONLY_SCAN(r29@r28 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."__stored_woa4twhhcv"[];
  "__gone" "__grizzle_checks"."__stored_woa4twhhcv"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."source", "r6"."store", "r6"."n" + "r2"."c3")::"__grizzle_checks"."__stored_woa4twhhcv"), '{}'::"__grizzle_checks"."__stored_woa4twhhcv"[]) AS "c1", COALESCE("pg_catalog"."array_agg"(("r6"."source", "r6"."store", "r6"."n")::"__grizzle_checks"."__stored_woa4twhhcv"), '{}'::"__grizzle_checks"."__stored_woa4twhhcv"[]) AS "c2" FROM (SELECT "r3"."c13", "r3"."c14", "pg_catalog"."sum"("r3"."c15")::bigint FROM (SELECT "r4"."c8", "r4"."c9", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c3", "r5"."c5", "r5"."c6", "r5"."c2", "r5"."c1", "r5"."c4" FROM "pg_catalog"."unnest"("__delta_news_refused_record_m23sxotlnb") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r4"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r4"."c8", "r4"."c9") AS "r3"("c13", "c14", "c15") GROUP BY "r3"."c13", "r3"."c14" HAVING "pg_catalog"."sum"("r3"."c15") <> 0::bigint) AS "r2"("c1", "c2", "c3") CROSS JOIN LATERAL (SELECT "r7"."n", "r7"."source", "r7"."store" FROM "__grizzle_checks"."__stored_woa4twhhcv" AS "r7" WHERE "r7"."source" = "r2"."c1" AND "r7"."store" = "r2"."c2" LIMIT 1) AS "r6"("n", "source", "store") INTO "__taken", "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r8"."store", "r8"."source")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r8"."source"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r8"."store"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r8"."n"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r8" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_woa4twhhcv'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_woa4twhhcv'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_woa4twhhcv'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_checks"."__upkeep_refusal_tally_wart6wgxde"("__gone");
  WITH "r9"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_checks"."__stored_woa4twhhcv" AS "r10" ("source", "store", "n") SELECT "r11"."source", "r11"."store", "r11"."n" FROM "pg_catalog"."unnest"("__taken") AS "r11" WHERE "r11"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r13"."store" FROM "__grizzle_checks"."__stored_woa4twhhcv" AS "r13" WHERE "r13"."store" = "r11"."store" AND "r13"."source" = "r11"."source" LIMIT 1) AS "r12"("c1")) RETURNING "r10"."source" AS "c1", "r10"."store" AS "c2", "r10"."n" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r14"."c2", "r14"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r14"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r14"."c2"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r14"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r9" AS "r14" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_woa4twhhcv'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_woa4twhhcv'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_woa4twhhcv'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r15"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_checks"."__stored_woa4twhhcv" AS "r16" ("source", "store", "n") SELECT "r17"."c1", "r17"."c2", "r17"."c3" FROM (SELECT "r18"."c13", "r18"."c14", "pg_catalog"."sum"("r18"."c15")::bigint FROM (SELECT "r19"."c8", "r19"."c9", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r20"."c3", "r20"."c5", "r20"."c6", "r20"."c2", "r20"."c1", "r20"."c4" FROM "pg_catalog"."unnest"("__delta_news_refused_record_m23sxotlnb") AS "r20"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r19"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r19"."c8", "r19"."c9") AS "r18"("c13", "c14", "c15") GROUP BY "r18"."c13", "r18"."c14" HAVING "pg_catalog"."sum"("r18"."c15") <> 0::bigint) AS "r17"("c1", "c2", "c3") WHERE "r17"."c3" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r22"."store" FROM "__grizzle_checks"."__stored_woa4twhhcv" AS "r22" WHERE "r22"."store" = "r17"."c2" AND "r22"."source" = "r17"."c1" LIMIT 1) AS "r21"("c1")) RETURNING "r16"."source" AS "c1", "r16"."store" AS "c2", "r16"."n" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r23"."c2", "r23"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r23"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r23"."c2"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r23"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r15" AS "r23" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_woa4twhhcv'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_woa4twhhcv'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_woa4twhhcv'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r24"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_checks"."__stored_woa4twhhcv" AS "r25" ("n", "source", "store") SELECT "r26"."c5", "r26"."c6", "r26"."c7" FROM (SELECT DISTINCT 0::bigint, "r27"."c3", "r27"."c4" FROM "pg_catalog"."unnest"("__delta_news_pull_x3azvmstfz") AS "r27"("c1", "c2", "c3", "c4")) AS "r26"("c5", "c6", "c7") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r29"."store" FROM "__grizzle_checks"."__stored_woa4twhhcv" AS "r29" WHERE "r29"."store" = "r26"."c7" AND "r29"."source" = "r26"."c6" LIMIT 1) AS "r28"("c1")) RETURNING "r25"."source" AS "c1", "r25"."store" AS "c2", "r25"."n" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r30"."c2", "r30"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r30"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r30"."c2"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r30"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r24" AS "r30" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_woa4twhhcv'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_woa4twhhcv'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_woa4twhhcv'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_refusal_tally_2trp734ub5"("__grizzle_checks"."__delta_news_pull_x3azvmstfz"[], "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_subject_gate_tally_s55uqataec"("rows" "__grizzle_checks"."__stored_s5a2oxz5d2"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."digest" FROM "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r3" WHERE "r3"."digest" = "r1"."digest" OFFSET 0) AS "r2"("c1") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_s5a2oxz5d2" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_subject_gate_tally_s55uqataec"("__grizzle_checks"."__stored_s5a2oxz5d2"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_subject_gate_tally_ljnkmv6iod"("__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[], "__delta_news_subject_gate_ch37ht5fik" "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r4@r3) NO_GATHER(r3@r2) INDEX_SCAN(r7@r6 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) NO_GATHER(r7@r6) JOIN_ORDER(r2 r6) NESTED_LOOP_PLAIN(r6) NO_GATHER(r2) NO_GATHER(r6) INDEX_ONLY_SCAN(r13@r12 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) INDEX_ONLY_SCAN(r22@r21 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) INDEX_ONLY_SCAN(r29@r28 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."__stored_s5a2oxz5d2"[];
  "__gone" "__grizzle_checks"."__stored_s5a2oxz5d2"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."digest", "r6"."n" + "r2"."c2")::"__grizzle_checks"."__stored_s5a2oxz5d2"), '{}'::"__grizzle_checks"."__stored_s5a2oxz5d2"[]) AS "c1", COALESCE("pg_catalog"."array_agg"(("r6"."digest", "r6"."n")::"__grizzle_checks"."__stored_s5a2oxz5d2"), '{}'::"__grizzle_checks"."__stored_s5a2oxz5d2"[]) AS "c2" FROM (SELECT "r3"."c5", "pg_catalog"."sum"("r3"."c6")::bigint FROM (SELECT "r4"."c3", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_subject_gate_ch37ht5fik") AS "r5"("c1", "c2")) AS "r4"("c3", "c4") GROUP BY "r4"."c3") AS "r3"("c5", "c6") GROUP BY "r3"."c5" HAVING "pg_catalog"."sum"("r3"."c6") <> 0::bigint) AS "r2"("c1", "c2") CROSS JOIN LATERAL (SELECT "r7"."digest", "r7"."n" FROM "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r7" WHERE "r7"."digest" = "r2"."c1" LIMIT 1) AS "r6"("digest", "n") INTO "__taken", "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r8"."digest")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r8"."digest"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r8"."n"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r8" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_s5a2oxz5d2'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_s5a2oxz5d2'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_s5a2oxz5d2'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_checks"."__upkeep_subject_gate_tally_s55uqataec"("__gone");
  WITH "r9"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r10" ("digest", "n") SELECT "r11"."digest", "r11"."n" FROM "pg_catalog"."unnest"("__taken") AS "r11" WHERE "r11"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r13"."digest" FROM "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r13" WHERE "r13"."digest" = "r11"."digest" LIMIT 1) AS "r12"("c1")) RETURNING "r10"."digest" AS "c1", "r10"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r14"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r14"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r14"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r9" AS "r14" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_s5a2oxz5d2'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_s5a2oxz5d2'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_s5a2oxz5d2'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r15"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r16" ("digest", "n") SELECT "r17"."c1", "r17"."c2" FROM (SELECT "r18"."c5", "pg_catalog"."sum"("r18"."c6")::bigint FROM (SELECT "r19"."c3", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r20"."c1", "r20"."c2" FROM "pg_catalog"."unnest"("__delta_news_subject_gate_ch37ht5fik") AS "r20"("c1", "c2")) AS "r19"("c3", "c4") GROUP BY "r19"."c3") AS "r18"("c5", "c6") GROUP BY "r18"."c5" HAVING "pg_catalog"."sum"("r18"."c6") <> 0::bigint) AS "r17"("c1", "c2") WHERE "r17"."c2" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r22"."digest" FROM "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r22" WHERE "r22"."digest" = "r17"."c1" LIMIT 1) AS "r21"("c1")) RETURNING "r16"."digest" AS "c1", "r16"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r23"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r23"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r23"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r15" AS "r23" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_s5a2oxz5d2'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_s5a2oxz5d2'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_s5a2oxz5d2'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r24"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r25" ("digest", "n") SELECT "r26"."c3", "r26"."c4" FROM (SELECT DISTINCT "r27"."c1", 0::bigint FROM "pg_catalog"."unnest"("__delta_news_subject_hsx6o3indj") AS "r27"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r26"("c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r29"."digest" FROM "__grizzle_checks"."__stored_s5a2oxz5d2" AS "r29" WHERE "r29"."digest" = "r26"."c3" LIMIT 1) AS "r28"("c1")) RETURNING "r25"."digest" AS "c1", "r25"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r30"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r30"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r30"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r24" AS "r30" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_s5a2oxz5d2'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_s5a2oxz5d2'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_s5a2oxz5d2'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_subject_gate_tally_ljnkmv6iod"("__grizzle_checks"."__delta_news_subject_hsx6o3indj"[], "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_subject_ran_tally_6gypfet5oa"("rows" "__grizzle_checks"."__stored_orjelfr7bu"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."digest" FROM "__grizzle_checks"."__stored_orjelfr7bu" AS "r3" WHERE "r3"."digest" = "r1"."digest" OFFSET 0) AS "r2"("c1") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_orjelfr7bu" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_subject_ran_tally_6gypfet5oa"("__grizzle_checks"."__stored_orjelfr7bu"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_subject_ran_tally_afv5latjvq"("__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r4@r3) NO_GATHER(r3@r2) INDEX_SCAN(r7@r6 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) NO_GATHER(r7@r6) JOIN_ORDER(r2 r6) NESTED_LOOP_PLAIN(r6) NO_GATHER(r2) NO_GATHER(r6) INDEX_ONLY_SCAN(r13@r12 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) INDEX_ONLY_SCAN(r22@r21 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."__stored_orjelfr7bu"[];
  "__gone" "__grizzle_checks"."__stored_orjelfr7bu"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."digest", "r6"."n" + "r2"."c2")::"__grizzle_checks"."__stored_orjelfr7bu"), '{}'::"__grizzle_checks"."__stored_orjelfr7bu"[]) AS "c1", COALESCE("pg_catalog"."array_agg"(("r6"."digest", "r6"."n")::"__grizzle_checks"."__stored_orjelfr7bu"), '{}'::"__grizzle_checks"."__stored_orjelfr7bu"[]) AS "c2" FROM (SELECT "r3"."c5", "pg_catalog"."sum"("r3"."c6")::bigint FROM (SELECT "r4"."c4", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_ran_6rxbhpoomb") AS "r5"("c1", "c2")) AS "r4"("c3", "c4") GROUP BY "r4"."c4") AS "r3"("c5", "c6") GROUP BY "r3"."c5" HAVING "pg_catalog"."sum"("r3"."c6") <> 0::bigint) AS "r2"("c1", "c2") CROSS JOIN LATERAL (SELECT "r7"."digest", "r7"."n" FROM "__grizzle_checks"."__stored_orjelfr7bu" AS "r7" WHERE "r7"."digest" = "r2"."c1" LIMIT 1) AS "r6"("digest", "n") INTO "__taken", "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r8"."digest")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r8"."digest"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r8"."n"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r8" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_orjelfr7bu'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_orjelfr7bu'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_orjelfr7bu'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_checks"."__upkeep_subject_ran_tally_6gypfet5oa"("__gone");
  WITH "r9"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_orjelfr7bu" AS "r10" ("digest", "n") SELECT "r11"."digest", "r11"."n" FROM "pg_catalog"."unnest"("__taken") AS "r11" WHERE "r11"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r13"."digest" FROM "__grizzle_checks"."__stored_orjelfr7bu" AS "r13" WHERE "r13"."digest" = "r11"."digest" LIMIT 1) AS "r12"("c1")) RETURNING "r10"."digest" AS "c1", "r10"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r14"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r14"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r14"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r9" AS "r14" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_orjelfr7bu'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_orjelfr7bu'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_orjelfr7bu'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r15"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_orjelfr7bu" AS "r16" ("digest", "n") SELECT "r17"."c1", "r17"."c2" FROM (SELECT "r18"."c5", "pg_catalog"."sum"("r18"."c6")::bigint FROM (SELECT "r19"."c4", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r20"."c1", "r20"."c2" FROM "pg_catalog"."unnest"("__delta_news_ran_6rxbhpoomb") AS "r20"("c1", "c2")) AS "r19"("c3", "c4") GROUP BY "r19"."c4") AS "r18"("c5", "c6") GROUP BY "r18"."c5" HAVING "pg_catalog"."sum"("r18"."c6") <> 0::bigint) AS "r17"("c1", "c2") WHERE "r17"."c2" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r22"."digest" FROM "__grizzle_checks"."__stored_orjelfr7bu" AS "r22" WHERE "r22"."digest" = "r17"."c1" LIMIT 1) AS "r21"("c1")) RETURNING "r16"."digest" AS "c1", "r16"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r23"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r23"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r23"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r15" AS "r23" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_orjelfr7bu'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_orjelfr7bu'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_orjelfr7bu'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_subject_ran_tally_afv5latjvq"("__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_subject_refusal_tally_qlj7dfm4mc"("rows" "__grizzle_checks"."__stored_rdvee62xwf"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."digest" FROM "__grizzle_checks"."__stored_rdvee62xwf" AS "r3" WHERE "r3"."digest" = "r1"."digest" OFFSET 0) AS "r2"("c1") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_rdvee62xwf" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_subject_refusal_tally_qlj7dfm4mc"("__grizzle_checks"."__stored_rdvee62xwf"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_subject_refusal_tally_gwx4lqas5p"("__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[], "__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r4@r3) NO_GATHER(r3@r2) INDEX_SCAN(r7@r6 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) NO_GATHER(r7@r6) JOIN_ORDER(r2 r6) NESTED_LOOP_PLAIN(r6) NO_GATHER(r2) NO_GATHER(r6) INDEX_ONLY_SCAN(r13@r12 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) INDEX_ONLY_SCAN(r22@r21 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) INDEX_ONLY_SCAN(r29@r28 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."__stored_rdvee62xwf"[];
  "__gone" "__grizzle_checks"."__stored_rdvee62xwf"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."digest", "r6"."n" + "r2"."c2")::"__grizzle_checks"."__stored_rdvee62xwf"), '{}'::"__grizzle_checks"."__stored_rdvee62xwf"[]) AS "c1", COALESCE("pg_catalog"."array_agg"(("r6"."digest", "r6"."n")::"__grizzle_checks"."__stored_rdvee62xwf"), '{}'::"__grizzle_checks"."__stored_rdvee62xwf"[]) AS "c2" FROM (SELECT "r3"."c11", "pg_catalog"."sum"("r3"."c12")::bigint FROM (SELECT "r4"."c8", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4", "r5"."c5" FROM "pg_catalog"."unnest"("__delta_news_refusal_3vpypz3htk") AS "r5"("c1", "c2", "c3", "c4", "c5")) AS "r4"("c6", "c7", "c8", "c9", "c10") GROUP BY "r4"."c8") AS "r3"("c11", "c12") GROUP BY "r3"."c11" HAVING "pg_catalog"."sum"("r3"."c12") <> 0::bigint) AS "r2"("c1", "c2") CROSS JOIN LATERAL (SELECT "r7"."digest", "r7"."n" FROM "__grizzle_checks"."__stored_rdvee62xwf" AS "r7" WHERE "r7"."digest" = "r2"."c1" LIMIT 1) AS "r6"("digest", "n") INTO "__taken", "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r8"."digest")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r8"."digest"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r8"."n"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r8" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_rdvee62xwf'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_rdvee62xwf'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_rdvee62xwf'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_checks"."__upkeep_subject_refusal_tally_qlj7dfm4mc"("__gone");
  WITH "r9"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_rdvee62xwf" AS "r10" ("digest", "n") SELECT "r11"."digest", "r11"."n" FROM "pg_catalog"."unnest"("__taken") AS "r11" WHERE "r11"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r13"."digest" FROM "__grizzle_checks"."__stored_rdvee62xwf" AS "r13" WHERE "r13"."digest" = "r11"."digest" LIMIT 1) AS "r12"("c1")) RETURNING "r10"."digest" AS "c1", "r10"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r14"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r14"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r14"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r9" AS "r14" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_rdvee62xwf'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_rdvee62xwf'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_rdvee62xwf'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r15"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_rdvee62xwf" AS "r16" ("digest", "n") SELECT "r17"."c1", "r17"."c2" FROM (SELECT "r18"."c11", "pg_catalog"."sum"("r18"."c12")::bigint FROM (SELECT "r19"."c8", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r20"."c1", "r20"."c2", "r20"."c3", "r20"."c4", "r20"."c5" FROM "pg_catalog"."unnest"("__delta_news_refusal_3vpypz3htk") AS "r20"("c1", "c2", "c3", "c4", "c5")) AS "r19"("c6", "c7", "c8", "c9", "c10") GROUP BY "r19"."c8") AS "r18"("c11", "c12") GROUP BY "r18"."c11" HAVING "pg_catalog"."sum"("r18"."c12") <> 0::bigint) AS "r17"("c1", "c2") WHERE "r17"."c2" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r22"."digest" FROM "__grizzle_checks"."__stored_rdvee62xwf" AS "r22" WHERE "r22"."digest" = "r17"."c1" LIMIT 1) AS "r21"("c1")) RETURNING "r16"."digest" AS "c1", "r16"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r23"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r23"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r23"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r15" AS "r23" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_rdvee62xwf'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_rdvee62xwf'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_rdvee62xwf'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r24"("c1", "c2") AS ( INSERT INTO "__grizzle_checks"."__stored_rdvee62xwf" AS "r25" ("digest", "n") SELECT "r26"."c3", "r26"."c4" FROM (SELECT DISTINCT "r27"."c1", 0::bigint FROM "pg_catalog"."unnest"("__delta_news_subject_hsx6o3indj") AS "r27"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r26"("c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r29"."digest" FROM "__grizzle_checks"."__stored_rdvee62xwf" AS "r29" WHERE "r29"."digest" = "r26"."c3" LIMIT 1) AS "r28"("c1")) RETURNING "r25"."digest" AS "c1", "r25"."n" AS "c2" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r30"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r30"."c1"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r30"."c2"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r24" AS "r30" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_rdvee62xwf'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_rdvee62xwf'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_rdvee62xwf'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_subject_refusal_tally_gwx4lqas5p"("__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[], "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_test_tally_svuablkone"("rows" "__grizzle_checks"."__stored_wbziovqxhw"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r3@r2 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) NO_GATHER(r3@r2) JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__c" CURSOR FOR SELECT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("rows") AS "r1" CROSS JOIN LATERAL (SELECT "r3"."store", "r3"."source" FROM "__grizzle_checks"."__stored_wbziovqxhw" AS "r3" WHERE "r3"."store" = "r1"."store" AND "r3"."source" = "r1"."source" OFFSET 0) AS "r2"("c1", "c2") FOR UPDATE OF "r2";
  "__c_row" record;
BEGIN
  FOR "__c_row" IN "__c" LOOP DELETE FROM "__grizzle_checks"."__stored_wbziovqxhw" WHERE CURRENT OF "__c"; END LOOP;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_test_tally_svuablkone"("__grizzle_checks"."__stored_wbziovqxhw"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__upkeep_test_tally_kb2mgjuwqg"("__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[], "__delta_news_pull_test_lagwjrwztn" "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r4@r3) NO_GATHER(r3@r2) INDEX_SCAN(r7@r6 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) NO_GATHER(r7@r6) JOIN_ORDER(r2 r6) NESTED_LOOP_PLAIN(r6) NO_GATHER(r2) NO_GATHER(r6) INDEX_ONLY_SCAN(r13@r12 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) INDEX_ONLY_SCAN(r22@r21 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) INDEX_ONLY_SCAN(r29@r28 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."__stored_wbziovqxhw"[];
  "__gone" "__grizzle_checks"."__stored_wbziovqxhw"[];
  "__derived" bigint;
  "__derived_total" bigint;
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."source", "r6"."store", "r6"."n" + "r2"."c3")::"__grizzle_checks"."__stored_wbziovqxhw"), '{}'::"__grizzle_checks"."__stored_wbziovqxhw"[]) AS "c1", COALESCE("pg_catalog"."array_agg"(("r6"."source", "r6"."store", "r6"."n")::"__grizzle_checks"."__stored_wbziovqxhw"), '{}'::"__grizzle_checks"."__stored_wbziovqxhw"[]) AS "c2" FROM (SELECT "r3"."c11", "r3"."c12", "pg_catalog"."sum"("r3"."c13")::bigint FROM (SELECT "r4"."c6", "r4"."c7", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c3", "r5"."c4", "r5"."c5", "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_pull_test_lagwjrwztn") AS "r5"("c1", "c2", "c3", "c4", "c5")) AS "r4"("c6", "c7", "c8", "c9", "c10") GROUP BY "r4"."c6", "r4"."c7") AS "r3"("c11", "c12", "c13") GROUP BY "r3"."c11", "r3"."c12" HAVING "pg_catalog"."sum"("r3"."c13") <> 0::bigint) AS "r2"("c1", "c2", "c3") CROSS JOIN LATERAL (SELECT "r7"."n", "r7"."source", "r7"."store" FROM "__grizzle_checks"."__stored_wbziovqxhw" AS "r7" WHERE "r7"."source" = "r2"."c1" AND "r7"."store" = "r2"."c2" LIMIT 1) AS "r6"("n", "source", "store") INTO "__taken", "__gone";
  SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r8"."store", "r8"."source")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r8"."source"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r8"."store"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r8"."n"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "pg_catalog"."unnest"("__gone") AS "r8" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_r___stored_wbziovqxhw'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_r___stored_wbziovqxhw'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_wbziovqxhw'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  PERFORM "__grizzle_checks"."__upkeep_test_tally_svuablkone"("__gone");
  WITH "r9"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_checks"."__stored_wbziovqxhw" AS "r10" ("source", "store", "n") SELECT "r11"."source", "r11"."store", "r11"."n" FROM "pg_catalog"."unnest"("__taken") AS "r11" WHERE "r11"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r13"."store" FROM "__grizzle_checks"."__stored_wbziovqxhw" AS "r13" WHERE "r13"."store" = "r11"."store" AND "r13"."source" = "r11"."source" LIMIT 1) AS "r12"("c1")) RETURNING "r10"."source" AS "c1", "r10"."store" AS "c2", "r10"."n" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r14"."c2", "r14"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r14"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r14"."c2"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r14"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r9" AS "r14" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_wbziovqxhw'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_wbziovqxhw'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_wbziovqxhw'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r15"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_checks"."__stored_wbziovqxhw" AS "r16" ("source", "store", "n") SELECT "r17"."c1", "r17"."c2", "r17"."c3" FROM (SELECT "r18"."c11", "r18"."c12", "pg_catalog"."sum"("r18"."c13")::bigint FROM (SELECT "r19"."c6", "r19"."c7", "pg_catalog"."count"(*)::"__grizzle_checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r20"."c3", "r20"."c4", "r20"."c5", "r20"."c1", "r20"."c2" FROM "pg_catalog"."unnest"("__delta_news_pull_test_lagwjrwztn") AS "r20"("c1", "c2", "c3", "c4", "c5")) AS "r19"("c6", "c7", "c8", "c9", "c10") GROUP BY "r19"."c6", "r19"."c7") AS "r18"("c11", "c12", "c13") GROUP BY "r18"."c11", "r18"."c12" HAVING "pg_catalog"."sum"("r18"."c13") <> 0::bigint) AS "r17"("c1", "c2", "c3") WHERE "r17"."c3" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r22"."store" FROM "__grizzle_checks"."__stored_wbziovqxhw" AS "r22" WHERE "r22"."store" = "r17"."c2" AND "r22"."source" = "r17"."c1" LIMIT 1) AS "r21"("c1")) RETURNING "r16"."source" AS "c1", "r16"."store" AS "c2", "r16"."n" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r23"."c2", "r23"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r23"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r23"."c2"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r23"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r15" AS "r23" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_wbziovqxhw'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_wbziovqxhw'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_wbziovqxhw'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
  WITH "r24"("c1", "c2", "c3") AS ( INSERT INTO "__grizzle_checks"."__stored_wbziovqxhw" AS "r25" ("n", "source", "store") SELECT "r26"."c5", "r26"."c6", "r26"."c7" FROM (SELECT DISTINCT 0::bigint, "r27"."c3", "r27"."c4" FROM "pg_catalog"."unnest"("__delta_news_pull_x3azvmstfz") AS "r27"("c1", "c2", "c3", "c4")) AS "r26"("c5", "c6", "c7") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r29"."store" FROM "__grizzle_checks"."__stored_wbziovqxhw" AS "r29" WHERE "r29"."store" = "r26"."c7" AND "r29"."source" = "r26"."c6" LIMIT 1) AS "r28"("c1")) RETURNING "r25"."source" AS "c1", "r25"."store" AS "c2", "r25"."n" AS "c3" ) SELECT COALESCE("pg_catalog"."sum"("pg_catalog"."octet_length"("pg_catalog"."jsonb_build_array"("r30"."c2", "r30"."c1")::"pg_catalog"."text")::bigint + 64::bigint + (14::bigint + "pg_catalog"."octet_length"("r30"."c1"::"pg_catalog"."text")::bigint) + (13::bigint + "pg_catalog"."octet_length"("r30"."c2"::"pg_catalog"."text")::bigint) + (9::bigint + "pg_catalog"."octet_length"("r30"."c3"::"pg_catalog"."text")::bigint)), 0::bigint)::bigint AS "c1" FROM "r24" AS "r30" INTO "__derived";
  "__derived_total" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_derived_a___stored_wbziovqxhw'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::bigint + "__derived";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_derived_a___stored_wbziovqxhw'::"pg_catalog"."text", "__derived_total"::"pg_catalog"."text", true);
  IF "__derived_total" > 268435455::bigint THEN RAISE EXCEPTION 'a write changes more of a stored relation than one map of its rows holds' USING ERRCODE = '54Z01'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = '__stored_wbziovqxhw'::"pg_catalog"."text", DETAIL = "__derived_total"::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__upkeep_test_tally_kb2mgjuwqg"("__grizzle_checks"."__delta_news_pull_x3azvmstfz"[], "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r3) NO_GATHER(r7@r6) NO_GATHER(r6@r5) NO_GATHER(r5) JOIN_ORDER(r12 r13 r15 r16) NESTED_LOOP_PLAIN(r13) NESTED_LOOP_PLAIN(r15) NESTED_LOOP_PLAIN(r16) TID_SCAN(r12) NO_GATHER(r13) NO_GATHER(r16) JOIN_ORDER(r17 r18 r20) NESTED_LOOP_PLAIN(r18) NESTED_LOOP_PLAIN(r20) TID_SCAN(r17) NO_GATHER(r18) NO_GATHER(r20)'
AS $$
DECLARE
  "__tags" bigint[];
  "__walked" bigint[];
  "__tag" bigint;
  "__due" smallint[];
  "__part" smallint;
  "__lo" smallint;
  "__hi" smallint;
  "__again" boolean;
  "__locks" bigint[];
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF "pg_catalog"."pg_trigger_depth"() > 1 THEN SET CONSTRAINTS "__grizzle_checks"."__judge" DEFERRED; INSERT INTO "__grizzle_checks"."__judge_marker" AS "r1" ("nonce") VALUES (NEW."nonce") RETURNING "r1"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r2" WHERE "r2"."ctid" = "__at" ; ELSE SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; IF COALESCE("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text") <> NEW."nonce"::"pg_catalog"."text" THEN RAISE EXCEPTION 'the rule judge''s state of this transaction was reset before COMMIT' USING ERRCODE = '55000'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'a RESET ALL or DISCARD after a write discards what the rule judge reads of it at COMMIT; write again in a transaction that resets no setting'::"pg_catalog"."text"; END IF; "__due" := '{}'::smallint[]; "__tags" := '{}'::bigint[]; "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r4"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r4"("c1") LOOP IF "__tag" < 400930691777682::bigint THEN IF "__tag" < 151709258448050::bigint THEN IF "__tag" < 31038930657710::bigint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE IF "__tag" < 74304642625179::bigint THEN "__due" := "__due" || '{9}'::smallint[]; ELSE "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "__grizzle_checks"."__judge_net_pull_done_6e6jfkyims"(); END IF; END IF; ELSE IF "__tag" < 291708942514021::bigint THEN IF "__tag" < 224034000024590::bigint THEN "__due" := "__due" || '{0,3}'::smallint[]; PERFORM "__grizzle_checks"."__judge_net_pull_fgyb2o54ke"(); ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; ELSE IF "__tag" < 398025115461371::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 688552895299592::bigint THEN IF "__tag" < 409379499239147::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE IF "__tag" < 427736187506665::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 774674065486621::bigint THEN IF "__tag" < 774184293498597::bigint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{10}'::smallint[]; END IF; ELSE IF "__tag" < 811754799358405::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{1,7}'::smallint[]; PERFORM "__grizzle_checks"."__judge_net_subject_khvcosd4cq"(); END IF; END IF; END IF; END IF; END LOOP; IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF; "__locks" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; PERFORM "r5"."c5" FROM (SELECT "__grizzle_checks"."__borrow"("pg_catalog"."array_agg"("r6"."c1" ORDER BY "r6"."c3", "r6"."c1"), "pg_catalog"."array_agg"("r6"."c2" ORDER BY "r6"."c3", "r6"."c1"), 17::bigint)::"pg_catalog"."text" FROM (SELECT "r7"."c1", "pg_catalog"."bool_or"("r7"."c2"), "r7"."c3", true FROM (SELECT "r8"."c1", true, ('{0,1}'::bigint[])[("r8"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__locks") AS "r8"("c1") OFFSET 0) AS "r7"("c1", "c2", "c3") GROUP BY "r7"."c1", "r7"."c3") AS "r6"("c1", "c2", "c3", "c4") GROUP BY "r6"."c4") AS "r5"("c5"); FOR "__lo", "__hi", "__again" IN SELECT ('{0,3,4}'::smallint[])["r9"."c1"] AS "c2", ('{3,4,11}'::smallint[])["r9"."c1"] AS "c3", ('{true,false,false}'::boolean[])["r9"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r9"("c1") ORDER BY "r9"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r10"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r10"("c1") WHERE "r10"."c1" >= "__lo" AND "r10"."c1" < "__hi" ORDER BY "r10"."c1" LOOP IF "__part" < 5::smallint THEN IF "__part" < 2::smallint THEN IF "__part" < 1::smallint THEN PERFORM "__grizzle_checks"."__judge_pull_rr6c6irkcy"("__tags"); ELSE PERFORM "__grizzle_checks"."__judge_ran_jerc2iqtyt"("__tags"); END IF; ELSE IF "__part" < 3::smallint THEN PERFORM "__grizzle_checks"."__judge_pull_done_b35rpbk2am"("__tags"); ELSE IF "__part" < 4::smallint THEN PERFORM "__grizzle_checks"."__judge_canonical_0631_b_953083033_b_5_qqoohznnva"("__tags"); ELSE PERFORM "__grizzle_checks"."__judge_pull_done_nvxwwtzccj"("__tags"); END IF; END IF; END IF; ELSE IF "__part" < 8::smallint THEN IF "__part" < 6::smallint THEN PERFORM "__grizzle_checks"."__judge_refusal_tally_hjwmclvdr6"("__tags"); ELSE IF "__part" < 7::smallint THEN PERFORM "__grizzle_checks"."__judge_test_tally_gimuwcvieh"("__tags"); ELSE PERFORM "__grizzle_checks"."__judge_subject_ri6aj2cdkk"("__tags"); END IF; END IF; ELSE IF "__part" < 9::smallint THEN PERFORM "__grizzle_checks"."__judge_subject_gate_tally_dss5aigc3y"("__tags"); ELSE IF "__part" < 10::smallint THEN PERFORM "__grizzle_checks"."__judge_subject_ran_tally_s43uapqqko"("__tags"); ELSE PERFORM "__grizzle_checks"."__judge_subject_refusal_tally_pwln6j2vu5"("__tags"); END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r11"("c1") LOOP IF "__tag" < 400930691777682::bigint THEN IF "__tag" < 151709258448050::bigint THEN IF "__tag" < 31038930657710::bigint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE IF "__tag" < 74304642625179::bigint THEN "__due" := "__due" || '{9}'::smallint[]; ELSE "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "__grizzle_checks"."__judge_net_pull_done_6e6jfkyims"(); END IF; END IF; ELSE IF "__tag" < 291708942514021::bigint THEN IF "__tag" < 224034000024590::bigint THEN "__due" := "__due" || '{0,3}'::smallint[]; PERFORM "__grizzle_checks"."__judge_net_pull_fgyb2o54ke"(); ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; ELSE IF "__tag" < 398025115461371::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 688552895299592::bigint THEN IF "__tag" < 409379499239147::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE IF "__tag" < 427736187506665::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 774674065486621::bigint THEN IF "__tag" < 774184293498597::bigint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{10}'::smallint[]; END IF; ELSE IF "__tag" < 811754799358405::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{1,7}'::smallint[]; PERFORM "__grizzle_checks"."__judge_net_subject_khvcosd4cq"(); END IF; END IF; END IF; END IF; END LOOP; END IF; END LOOP; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", ''::"pg_catalog"."text", true) FROM "__grizzle_checks"."__judge_secret" AS "r12" CROSS JOIN (SELECT DISTINCT "r14"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r14"("c1")) AS "r13"("c1") CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r15"("c1") CROSS JOIN (VALUES ('_a'::"pg_catalog"."text"), ('_r'::"pg_catalog"."text") OFFSET 0) AS "r16"("c1") WHERE "r12"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", true) <> ''::"pg_catalog"."text"; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", ''::"pg_catalog"."text", true) FROM "__grizzle_checks"."__judge_secret" AS "r17" CROSS JOIN (SELECT DISTINCT "r19"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r19"("c1")) AS "r18"("c1") CROSS JOIN (VALUES ('_c'::"pg_catalog"."text", ''::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_a'::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_r'::"pg_catalog"."text") OFFSET 0) AS "r20"("c1", "c2") WHERE "r17"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", true) <> ''::"pg_catalog"."text"; "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__judge"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_delete_67kmhrb5t7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_x3azvmstfz";
  IF "pg_catalog"."cardinality"("__delta_news_pull_x3azvmstfz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_x3azvmstfz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_delete_67kmhrb5t7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_insert_mmk3tsgdyq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "news" AS "r1" INTO "__delta_news_pull_x3azvmstfz";
  IF "pg_catalog"."cardinality"("__delta_news_pull_x3azvmstfz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_x3azvmstfz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_insert_mmk3tsgdyq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_update_zvmnjww2uj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "__delta_news_pull_x3azvmstfz";
  SELECT "__delta_news_pull_x3azvmstfz" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "__delta_news_pull_x3azvmstfz";
  IF "pg_catalog"."cardinality"("__delta_news_pull_x3azvmstfz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_x3azvmstfz"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_update_zvmnjww2uj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_done_delete_ookei7iu5m"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_pull_done_esn4g27ym7" "__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_done_esn4g27ym7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_esn4g27ym7") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_done_esn4g27ym7"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_done_delete_ookei7iu5m"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_done_insert_k423vh5msc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_pull_done_esn4g27ym7" "__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "news" AS "r1" INTO "__delta_news_pull_done_esn4g27ym7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_esn4g27ym7") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_done_esn4g27ym7"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_done_insert_k423vh5msc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_done_update_c4uf2io4d2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_done_esn4g27ym7" "__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."refused" = "r1"."refused" AND "r2"."tests" = "r1"."tests") INTO "__delta_news_pull_done_esn4g27ym7";
  SELECT "__delta_news_pull_done_esn4g27ym7" || COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."refused" = "r3"."refused" AND "r4"."tests" = "r3"."tests") INTO "__delta_news_pull_done_esn4g27ym7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_esn4g27ym7") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_done_esn4g27ym7"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_done_update_c4uf2io4d2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_test_delete_ukyc552fbe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_pull_test_lagwjrwztn" "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_test_lagwjrwztn";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_lagwjrwztn") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_test_lagwjrwztn"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_test_delete_ukyc552fbe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_test_insert_rxuboig6op"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_pull_test_lagwjrwztn" "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "news" AS "r1" INTO "__delta_news_pull_test_lagwjrwztn";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_lagwjrwztn") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_test_lagwjrwztn"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_test_insert_rxuboig6op"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_pull_test_update_o6vhrwxu6z"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_test_lagwjrwztn" "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."test" = "r1"."test") INTO "__delta_news_pull_test_lagwjrwztn";
  SELECT "__delta_news_pull_test_lagwjrwztn" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."registry", "r3"."source", "r3"."store", "r3"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."test" = "r3"."test") INTO "__delta_news_pull_test_lagwjrwztn";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_lagwjrwztn") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_test_lagwjrwztn"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_pull_test_update_o6vhrwxu6z"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_ran_delete_efnzlmf2ao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", (-1)::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "olds" AS "r1" INTO "__delta_news_ran_6rxbhpoomb";
  IF "pg_catalog"."cardinality"("__delta_news_ran_6rxbhpoomb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_ran_6rxbhpoomb"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_ran_delete_efnzlmf2ao"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_ran_insert_odhcxb5fhv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "news" AS "r1" INTO "__delta_news_ran_6rxbhpoomb";
  IF "pg_catalog"."cardinality"("__delta_news_ran_6rxbhpoomb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_ran_6rxbhpoomb"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_ran_insert_odhcxb5fhv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_ran_update_eavkmmb26p"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check") INTO "__delta_news_ran_6rxbhpoomb";
  SELECT "__delta_news_ran_6rxbhpoomb" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."digest", (-1)::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check") INTO "__delta_news_ran_6rxbhpoomb";
  IF "pg_catalog"."cardinality"("__delta_news_ran_6rxbhpoomb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_ran_6rxbhpoomb"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_ran_update_eavkmmb26p"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_refusal_delete_xifxlwctxd"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", (-1)::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "olds" AS "r1" INTO "__delta_news_refusal_3vpypz3htk";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_3vpypz3htk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refusal_3vpypz3htk"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_refusal_delete_xifxlwctxd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_refusal_insert_rn2maqgqmo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "news" AS "r1" INTO "__delta_news_refusal_3vpypz3htk";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_3vpypz3htk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refusal_3vpypz3htk"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_refusal_insert_rn2maqgqmo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_refusal_update_blvl3e7urn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check" AND "r2"."code" = "r1"."code" AND "r2"."path" = "r1"."path") INTO "__delta_news_refusal_3vpypz3htk";
  SELECT "__delta_news_refusal_3vpypz3htk" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."code", "r3"."digest", "r3"."path", "r3"."why", (-1)::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check" AND "r4"."code" = "r3"."code" AND "r4"."path" = "r3"."path") INTO "__delta_news_refusal_3vpypz3htk";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_3vpypz3htk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refusal_3vpypz3htk"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_refusal_update_blvl3e7urn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_refused_record_delete_bw2dfkcbzs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_refused_record_m23sxotlnb" "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "olds" AS "r1" INTO "__delta_news_refused_record_m23sxotlnb";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_m23sxotlnb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refused_record_m23sxotlnb"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_refused_record_delete_bw2dfkcbzs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_refused_record_insert_4vnbxqfgs5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_refused_record_m23sxotlnb" "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "news" AS "r1" INTO "__delta_news_refused_record_m23sxotlnb";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_m23sxotlnb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refused_record_m23sxotlnb"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_refused_record_insert_4vnbxqfgs5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_refused_record_update_kjsg3nhfr5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_refused_record_m23sxotlnb" "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."line" = "r1"."line") INTO "__delta_news_refused_record_m23sxotlnb";
  SELECT "__delta_news_refused_record_m23sxotlnb" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."identifier", "r3"."line", "r3"."reason", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."line" = "r3"."line") INTO "__delta_news_refused_record_m23sxotlnb";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_m23sxotlnb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refused_record_m23sxotlnb"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_refused_record_update_kjsg3nhfr5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_subject_delete_s44u7nprqr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_hsx6o3indj";
  IF "pg_catalog"."cardinality"("__delta_news_subject_hsx6o3indj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_hsx6o3indj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_subject_delete_s44u7nprqr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_subject_insert_aludgi3vrw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "news" AS "r1" INTO "__delta_news_subject_hsx6o3indj";
  IF "pg_catalog"."cardinality"("__delta_news_subject_hsx6o3indj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_hsx6o3indj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_subject_insert_aludgi3vrw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_subject_update_bxkjwjw5xx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."gated" = "r1"."gated" AND "r2"."ran" = "r1"."ran" AND "r2"."refusals" = "r1"."refusals") INTO "__delta_news_subject_hsx6o3indj";
  SELECT "__delta_news_subject_hsx6o3indj" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."gated", "r3"."ran", "r3"."refusals", "r3"."registry", "r3"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."gated" = "r3"."gated" AND "r4"."ran" = "r3"."ran" AND "r4"."refusals" = "r3"."refusals") INTO "__delta_news_subject_hsx6o3indj";
  IF "pg_catalog"."cardinality"("__delta_news_subject_hsx6o3indj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_hsx6o3indj"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_subject_update_bxkjwjw5xx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_subject_gate_delete_6qs3ov7xvn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_subject_gate_ch37ht5fik" "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_gate_ch37ht5fik";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_ch37ht5fik") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_gate_ch37ht5fik"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_subject_gate_delete_6qs3ov7xvn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_subject_gate_insert_z2iloyf7qh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_subject_gate_ch37ht5fik" "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "news" AS "r1" INTO "__delta_news_subject_gate_ch37ht5fik";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_ch37ht5fik") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_gate_ch37ht5fik"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_subject_gate_insert_z2iloyf7qh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__held_subject_gate_update_tee7gmi7hs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_subject_gate_ch37ht5fik" "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."grade" = "r1"."grade") INTO "__delta_news_subject_gate_ch37ht5fik";
  SELECT "__delta_news_subject_gate_ch37ht5fik" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."grade", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."grade" = "r3"."grade") INTO "__delta_news_subject_gate_ch37ht5fik";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_ch37ht5fik") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_gate_ch37ht5fik"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__held_subject_gate_update_tee7gmi7hs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady" "__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[];
  "__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr" "__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"), '{}'::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) FROM "olds" AS "r1" INTO "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."source", "r2"."store")::"__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"), '{}'::"__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[]) FROM "olds" AS "r2" INTO "__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 291708942514021::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d291708942514021_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c291708942514021'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady" "__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"), '{}'::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) FROM "news" AS "r1" INTO "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 291708942514021::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d291708942514021_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c291708942514021'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r7) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady" "__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[];
  "__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr" "__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"), '{}'::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady";
  SELECT "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady" || COALESCE("pg_catalog"."array_agg"(("r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"), '{}'::"__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."source", "r5"."store")::"__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"), '{}'::"__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."store" = "r5"."store" AND "r6"."source" = "r5"."source") INTO "__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r7" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 291708942514021::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d291708942514021_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c291708942514021'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_delete_mnstulszpb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_x3azvmstfz";
  IF "pg_catalog"."cardinality"("__delta_news_pull_x3azvmstfz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_x3azvmstfz") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_x3azvmstfz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_delete_mnstulszpb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_insert_f6azcqcvvy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "news" AS "r1" INTO "__delta_news_pull_x3azvmstfz";
  IF "pg_catalog"."cardinality"("__delta_news_pull_x3azvmstfz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_x3azvmstfz") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_x3azvmstfz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_insert_f6azcqcvvy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_update_5hgmvcv62h"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_pull_x3azvmstfz" "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "__delta_news_pull_x3azvmstfz";
  SELECT "__delta_news_pull_x3azvmstfz" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"), '{}'::"__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "__delta_news_pull_x3azvmstfz";
  IF "pg_catalog"."cardinality"("__delta_news_pull_x3azvmstfz") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_x3azvmstfz") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_x3azvmstfz"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_update_5hgmvcv62h"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_done_delete_qs3rb4tv3n"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_pull_done_esn4g27ym7" "__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_done_esn4g27ym7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_esn4g27ym7") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_done_esn4g27ym7") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_done_esn4g27ym7"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_done_delete_qs3rb4tv3n"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_done_insert_swenkrfrnk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_pull_done_esn4g27ym7" "__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "news" AS "r1" INTO "__delta_news_pull_done_esn4g27ym7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_esn4g27ym7") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_done_esn4g27ym7") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_done_esn4g27ym7"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_done_insert_swenkrfrnk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_done_update_qhy5iygp4d"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_pull_done_esn4g27ym7" "__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."refused" = "r1"."refused" AND "r2"."tests" = "r1"."tests") INTO "__delta_news_pull_done_esn4g27ym7";
  SELECT "__delta_news_pull_done_esn4g27ym7" || COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"), '{}'::"__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."refused" = "r3"."refused" AND "r4"."tests" = "r3"."tests") INTO "__delta_news_pull_done_esn4g27ym7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_esn4g27ym7") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_done_esn4g27ym7") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_done_esn4g27ym7"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_done_update_qhy5iygp4d"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_test_delete_ubhb452ney"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_pull_test_lagwjrwztn" "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_test_lagwjrwztn";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_lagwjrwztn") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_test_lagwjrwztn") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_test_lagwjrwztn"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_test_delete_ubhb452ney"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_test_insert_yyo2is7yjy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_pull_test_lagwjrwztn" "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "news" AS "r1" INTO "__delta_news_pull_test_lagwjrwztn";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_lagwjrwztn") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_test_lagwjrwztn") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_test_lagwjrwztn"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_test_insert_yyo2is7yjy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_pull_test_update_qfbw4vop5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_pull_test_lagwjrwztn" "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."test" = "r1"."test") INTO "__delta_news_pull_test_lagwjrwztn";
  SELECT "__delta_news_pull_test_lagwjrwztn" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."registry", "r3"."source", "r3"."store", "r3"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"), '{}'::"__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."test" = "r3"."test") INTO "__delta_news_pull_test_lagwjrwztn";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_lagwjrwztn") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_test_lagwjrwztn") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_pull_test_lagwjrwztn"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_pull_test_update_qfbw4vop5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_ran_delete_lnadvxoddp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", (-1)::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "olds" AS "r1" INTO "__delta_news_ran_6rxbhpoomb";
  IF "pg_catalog"."cardinality"("__delta_news_ran_6rxbhpoomb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_ran_6rxbhpoomb") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_ran_6rxbhpoomb"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_ran_delete_lnadvxoddp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_ran_insert_eagnholxhn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "news" AS "r1" INTO "__delta_news_ran_6rxbhpoomb";
  IF "pg_catalog"."cardinality"("__delta_news_ran_6rxbhpoomb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_ran_6rxbhpoomb") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_ran_6rxbhpoomb"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_ran_insert_eagnholxhn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_ran_update_bgzb5gnsz5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_ran_6rxbhpoomb" "__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check") INTO "__delta_news_ran_6rxbhpoomb";
  SELECT "__delta_news_ran_6rxbhpoomb" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."digest", (-1)::smallint)::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"), '{}'::"__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check") INTO "__delta_news_ran_6rxbhpoomb";
  IF "pg_catalog"."cardinality"("__delta_news_ran_6rxbhpoomb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_ran_6rxbhpoomb") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_ran_6rxbhpoomb"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_ran_update_bgzb5gnsz5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refusal_delete_746xoa3tze"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", (-1)::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "olds" AS "r1" INTO "__delta_news_refusal_3vpypz3htk";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_3vpypz3htk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_refusal_3vpypz3htk") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refusal_3vpypz3htk"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refusal_delete_746xoa3tze"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refusal_insert_czxmoqafhe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "news" AS "r1" INTO "__delta_news_refusal_3vpypz3htk";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_3vpypz3htk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_refusal_3vpypz3htk") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refusal_3vpypz3htk"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refusal_insert_czxmoqafhe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refusal_update_3wlglxenqb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_refusal_3vpypz3htk" "__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check" AND "r2"."code" = "r1"."code" AND "r2"."path" = "r1"."path") INTO "__delta_news_refusal_3vpypz3htk";
  SELECT "__delta_news_refusal_3vpypz3htk" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."code", "r3"."digest", "r3"."path", "r3"."why", (-1)::smallint)::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"), '{}'::"__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check" AND "r4"."code" = "r3"."code" AND "r4"."path" = "r3"."path") INTO "__delta_news_refusal_3vpypz3htk";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_3vpypz3htk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_refusal_3vpypz3htk") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refusal_3vpypz3htk"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refusal_update_3wlglxenqb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refusal_tally_delete_4cwckhnr32"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_olds_refusal_tally_k4vaqvf3fk" "__grizzle_checks"."__delta_olds_refusal_tally_k4vaqvf3fk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."__delta_olds_refusal_tally_k4vaqvf3fk"), '{}'::"__grizzle_checks"."__delta_olds_refusal_tally_k4vaqvf3fk"[]) FROM "olds" AS "r1" INTO "__delta_olds_refusal_tally_k4vaqvf3fk";
  IF "pg_catalog"."cardinality"("__delta_olds_refusal_tally_k4vaqvf3fk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 224034000024590::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d224034000024590_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c224034000024590'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c224034000024590'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_refusal_tally_k4vaqvf3fk"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refusal_tally_delete_4cwckhnr32"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refusal_tally_update_muugoyen2l"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_refusal_tally_k4vaqvf3fk" "__grizzle_checks"."__delta_olds_refusal_tally_k4vaqvf3fk"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."__delta_olds_refusal_tally_k4vaqvf3fk"), '{}'::"__grizzle_checks"."__delta_olds_refusal_tally_k4vaqvf3fk"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "__delta_olds_refusal_tally_k4vaqvf3fk";
  IF "pg_catalog"."cardinality"("__delta_olds_refusal_tally_k4vaqvf3fk") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 224034000024590::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d224034000024590_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c224034000024590'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c224034000024590'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_refusal_tally_k4vaqvf3fk"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refusal_tally_update_muugoyen2l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refused_record_delete_upgbtchbht"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_refused_record_m23sxotlnb" "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "olds" AS "r1" INTO "__delta_news_refused_record_m23sxotlnb";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_m23sxotlnb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_refused_record_m23sxotlnb") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refused_record_m23sxotlnb"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refused_record_delete_upgbtchbht"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refused_record_insert_zwvtriaaag"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_refused_record_m23sxotlnb" "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "news" AS "r1" INTO "__delta_news_refused_record_m23sxotlnb";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_m23sxotlnb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_refused_record_m23sxotlnb") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refused_record_m23sxotlnb"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refused_record_insert_zwvtriaaag"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_refused_record_update_hux6i6wfhs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_refused_record_m23sxotlnb" "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."line" = "r1"."line") INTO "__delta_news_refused_record_m23sxotlnb";
  SELECT "__delta_news_refused_record_m23sxotlnb" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."identifier", "r3"."line", "r3"."reason", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"), '{}'::"__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."line" = "r3"."line") INTO "__delta_news_refused_record_m23sxotlnb";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_m23sxotlnb") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_refused_record_m23sxotlnb") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_refused_record_m23sxotlnb"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_refused_record_update_hux6i6wfhs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_delete_ozzxnpjmxa"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_hsx6o3indj";
  IF "pg_catalog"."cardinality"("__delta_news_subject_hsx6o3indj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_hsx6o3indj") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_hsx6o3indj"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_delete_ozzxnpjmxa"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_insert_3pcy5m5lgy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "news" AS "r1" INTO "__delta_news_subject_hsx6o3indj";
  IF "pg_catalog"."cardinality"("__delta_news_subject_hsx6o3indj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_hsx6o3indj") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_hsx6o3indj"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_insert_3pcy5m5lgy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_update_mgfh7qcifj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_subject_hsx6o3indj" "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."gated" = "r1"."gated" AND "r2"."ran" = "r1"."ran" AND "r2"."refusals" = "r1"."refusals") INTO "__delta_news_subject_hsx6o3indj";
  SELECT "__delta_news_subject_hsx6o3indj" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."gated", "r3"."ran", "r3"."refusals", "r3"."registry", "r3"."test", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"), '{}'::"__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."gated" = "r3"."gated" AND "r4"."ran" = "r3"."ran" AND "r4"."refusals" = "r3"."refusals") INTO "__delta_news_subject_hsx6o3indj";
  IF "pg_catalog"."cardinality"("__delta_news_subject_hsx6o3indj") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_hsx6o3indj") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_hsx6o3indj"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_update_mgfh7qcifj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_gate_delete_cjetootbig"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_subject_gate_ch37ht5fik" "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_gate_ch37ht5fik";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_ch37ht5fik") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_gate_ch37ht5fik") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_gate_ch37ht5fik"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_gate_delete_cjetootbig"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_gate_insert_3c65fw2gpf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_subject_gate_ch37ht5fik" "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "news" AS "r1" INTO "__delta_news_subject_gate_ch37ht5fik";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_ch37ht5fik") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_gate_ch37ht5fik") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_gate_ch37ht5fik"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_gate_insert_3c65fw2gpf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_gate_update_nd77m7cr27"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "__delta_news_subject_gate_ch37ht5fik" "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."grade" = "r1"."grade") INTO "__delta_news_subject_gate_ch37ht5fik";
  SELECT "__delta_news_subject_gate_ch37ht5fik" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."grade", (-1)::smallint)::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"), '{}'::"__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."grade" = "r3"."grade") INTO "__delta_news_subject_gate_ch37ht5fik";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_ch37ht5fik") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('16:__grizzle_checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_gate_ch37ht5fik") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_news_subject_gate_ch37ht5fik"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_gate_update_nd77m7cr27"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_gate_tally_delete_xauk7kizpr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_olds_subject_gate_tally_bq46724uoh" "__grizzle_checks"."__delta_olds_subject_gate_tally_bq46724uoh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."__delta_olds_subject_gate_tally_bq46724uoh"), '{}'::"__grizzle_checks"."__delta_olds_subject_gate_tally_bq46724uoh"[]) FROM "olds" AS "r1" INTO "__delta_olds_subject_gate_tally_bq46724uoh";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_gate_tally_bq46724uoh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 688552895299592::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d688552895299592_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c688552895299592'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c688552895299592'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_subject_gate_tally_bq46724uoh"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_gate_tally_delete_xauk7kizpr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_gate_tally_update_mahm6zxx7e"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_subject_gate_tally_bq46724uoh" "__grizzle_checks"."__delta_olds_subject_gate_tally_bq46724uoh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."__delta_olds_subject_gate_tally_bq46724uoh"), '{}'::"__grizzle_checks"."__delta_olds_subject_gate_tally_bq46724uoh"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "__delta_olds_subject_gate_tally_bq46724uoh";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_gate_tally_bq46724uoh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 688552895299592::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d688552895299592_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c688552895299592'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c688552895299592'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_subject_gate_tally_bq46724uoh"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_gate_tally_update_mahm6zxx7e"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_ran_tally_delete_uutehr75zw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_olds_subject_ran_tally_ffsyjlwelr" "__grizzle_checks"."__delta_olds_subject_ran_tally_ffsyjlwelr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."__delta_olds_subject_ran_tally_ffsyjlwelr"), '{}'::"__grizzle_checks"."__delta_olds_subject_ran_tally_ffsyjlwelr"[]) FROM "olds" AS "r1" INTO "__delta_olds_subject_ran_tally_ffsyjlwelr";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_ran_tally_ffsyjlwelr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 31038930657710::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d31038930657710_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c31038930657710'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c31038930657710'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_subject_ran_tally_ffsyjlwelr"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_ran_tally_delete_uutehr75zw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_ran_tally_update_oqoi6buqsw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_subject_ran_tally_ffsyjlwelr" "__grizzle_checks"."__delta_olds_subject_ran_tally_ffsyjlwelr"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."__delta_olds_subject_ran_tally_ffsyjlwelr"), '{}'::"__grizzle_checks"."__delta_olds_subject_ran_tally_ffsyjlwelr"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "__delta_olds_subject_ran_tally_ffsyjlwelr";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_ran_tally_ffsyjlwelr") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 31038930657710::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d31038930657710_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c31038930657710'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c31038930657710'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_subject_ran_tally_ffsyjlwelr"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_ran_tally_update_oqoi6buqsw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_olds_subject_refusal_tally_omwlofa554" "__grizzle_checks"."__delta_olds_subject_refusal_tally_omwlofa554"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."__delta_olds_subject_refusal_tally_omwlofa554"), '{}'::"__grizzle_checks"."__delta_olds_subject_refusal_tally_omwlofa554"[]) FROM "olds" AS "r1" INTO "__delta_olds_subject_refusal_tally_omwlofa554";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_refusal_tally_omwlofa554") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774184293498597::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774184293498597_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774184293498597'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774184293498597'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_subject_refusal_tally_omwlofa554"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_subject_refusal_tally_update_s5puowkasl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_subject_refusal_tally_omwlofa554" "__grizzle_checks"."__delta_olds_subject_refusal_tally_omwlofa554"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."__delta_olds_subject_refusal_tally_omwlofa554"), '{}'::"__grizzle_checks"."__delta_olds_subject_refusal_tally_omwlofa554"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "__delta_olds_subject_refusal_tally_omwlofa554";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_refusal_tally_omwlofa554") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774184293498597::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774184293498597_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774184293498597'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774184293498597'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_subject_refusal_tally_omwlofa554"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_subject_refusal_tally_update_s5puowkasl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_test_tally_delete_adzll2lg36"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "__delta_olds_test_tally_jybrxqmpfw" "__grizzle_checks"."__delta_olds_test_tally_jybrxqmpfw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."__delta_olds_test_tally_jybrxqmpfw"), '{}'::"__grizzle_checks"."__delta_olds_test_tally_jybrxqmpfw"[]) FROM "olds" AS "r1" INTO "__delta_olds_test_tally_jybrxqmpfw";
  IF "pg_catalog"."cardinality"("__delta_olds_test_tally_jybrxqmpfw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 427736187506665::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d427736187506665_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c427736187506665'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c427736187506665'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_test_tally_jybrxqmpfw"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_test_tally_delete_adzll2lg36"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__capture_test_tally_update_xctou5wsvf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_test_tally_jybrxqmpfw" "__grizzle_checks"."__delta_olds_test_tally_jybrxqmpfw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."__delta_olds_test_tally_jybrxqmpfw"), '{}'::"__grizzle_checks"."__delta_olds_test_tally_jybrxqmpfw"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "__delta_olds_test_tally_jybrxqmpfw";
  IF "pg_catalog"."cardinality"("__delta_olds_test_tally_jybrxqmpfw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."__judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 427736187506665::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d427736187506665_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c427736187506665'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c427736187506665'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "__delta_olds_test_tally_jybrxqmpfw"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."__judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."__judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__capture_test_tally_update_xctou5wsvf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_pull_gburni5gum"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."registry", OLD."source", OLD."store"), (NEW."kind", NEW."registry", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_pull_done_rt4fwkwfok"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."refused", OLD."source", OLD."store", OLD."tests"), (NEW."refused", NEW."source", NEW."store", NEW."tests")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_pull_test_x27had43pi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."registry", OLD."source", OLD."store", OLD."test"), (NEW."digest", NEW."registry", NEW."source", NEW."store", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_ran_pkvsy2ltvu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."digest"), (NEW."check", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_refusal_wi74baehbo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."code", OLD."digest", OLD."path", OLD."why"), (NEW."check", NEW."code", NEW."digest", NEW."path", NEW."why")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_refused_record_snt36vhdvt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."line", OLD."source", OLD."store"), (NEW."identifier", NEW."line", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_subject_ar2dhlnvec"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."gated", OLD."ran", OLD."refusals", OLD."registry", OLD."test"), (NEW."digest", NEW."gated", NEW."ran", NEW."refusals", NEW."registry", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__immutable_subject_gate_k4joufpku3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF SESSION_USER = CURRENT_USER AND "pg_catalog"."current_setting"('grizzle.owner_apply'::"pg_catalog"."text", true) = 'on'::"pg_catalog"."text" THEN IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RETURN OLD; END IF; RETURN NEW; END IF;
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."grade"), (NEW."digest", NEW."grade")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_0631_b_953083033_b_5_bwqwehblam"("__grizzle_checks"."__stored_rhlvzxu36g"[]) IS 'the rule judge''s upkeep of stored relation __canonical_0631b953083033b5: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_0631_b_953083033_b_5_jsazek2ax2"("__grizzle_checks"."__delta_news_pull_done_esn4g27ym7"[]) IS 'the rule judge''s upkeep of stored relation __canonical_0631b953083033b5: the facts a write gains';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_zi5f3xi6sx"("__grizzle_checks"."__stored_x62if4urh7"[]) IS 'the rule judge''s upkeep of stored relation __canonical_13dbdca2da8f176d: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_2bk5rk7lam"("__grizzle_checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[], "__grizzle_checks"."__delta_news_pull_x3azvmstfz"[]) IS 'the rule judge''s upkeep of stored relation __canonical_13dbdca2da8f176d: the facts a write gains';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_otox7u6in4"("__grizzle_checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) IS 'the rule judge''s upkeep of stored relation __canonical_13dbdca2da8f176d: the facts a write withdraws';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_rvurdwoqdr"("__grizzle_checks"."__stored_4buqg2mj2c"[]) IS 'the rule judge''s upkeep of stored relation __canonical_dd56f56889185591: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_vbwba35fsp"("__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) IS 'the rule judge''s upkeep of stored relation __canonical_dd56f56889185591: the facts a write gains';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_canonical_dd_56_f_56889185591_7yunbguo2s"("__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[]) IS 'the rule judge''s upkeep of stored relation __canonical_dd56f56889185591: the facts a write withdraws';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_refusal_tally_wart6wgxde"("__grizzle_checks"."__stored_woa4twhhcv"[]) IS 'the rule judge''s upkeep of stored relation RefusalTally: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_refusal_tally_2trp734ub5"("__grizzle_checks"."__delta_news_pull_x3azvmstfz"[], "__grizzle_checks"."__delta_news_refused_record_m23sxotlnb"[]) IS 'the rule judge''s upkeep of stored relation RefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_subject_gate_tally_s55uqataec"("__grizzle_checks"."__stored_s5a2oxz5d2"[]) IS 'the rule judge''s upkeep of stored relation SubjectGateTally: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_subject_gate_tally_ljnkmv6iod"("__grizzle_checks"."__delta_news_subject_hsx6o3indj"[], "__grizzle_checks"."__delta_news_subject_gate_ch37ht5fik"[]) IS 'the rule judge''s upkeep of stored relation SubjectGateTally';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_subject_ran_tally_6gypfet5oa"("__grizzle_checks"."__stored_orjelfr7bu"[]) IS 'the rule judge''s upkeep of stored relation SubjectRanTally: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_subject_ran_tally_afv5latjvq"("__grizzle_checks"."__delta_news_ran_6rxbhpoomb"[]) IS 'the rule judge''s upkeep of stored relation SubjectRanTally';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_subject_refusal_tally_qlj7dfm4mc"("__grizzle_checks"."__stored_rdvee62xwf"[]) IS 'the rule judge''s upkeep of stored relation SubjectRefusalTally: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_subject_refusal_tally_gwx4lqas5p"("__grizzle_checks"."__delta_news_refusal_3vpypz3htk"[], "__grizzle_checks"."__delta_news_subject_hsx6o3indj"[]) IS 'the rule judge''s upkeep of stored relation SubjectRefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_test_tally_svuablkone"("__grizzle_checks"."__stored_wbziovqxhw"[]) IS 'the rule judge''s upkeep of stored relation TestTally: the deletion of the rows its upkeep or a load removes, each where a cursor stands';

COMMENT ON FUNCTION "__grizzle_checks"."__upkeep_test_tally_kb2mgjuwqg"("__grizzle_checks"."__delta_news_pull_x3azvmstfz"[], "__grizzle_checks"."__delta_news_pull_test_lagwjrwztn"[]) IS 'the rule judge''s upkeep of stored relation TestTally';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_delete_67kmhrb5t7"() IS 'held rule capture of each delete of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_insert_mmk3tsgdyq"() IS 'held rule capture of each insert of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_update_zvmnjww2uj"() IS 'held rule capture of each update of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_done_delete_ookei7iu5m"() IS 'held rule capture of each delete of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_done_insert_k423vh5msc"() IS 'held rule capture of each insert of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_done_update_c4uf2io4d2"() IS 'held rule capture of each update of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_test_delete_ukyc552fbe"() IS 'held rule capture of each delete of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_test_insert_rxuboig6op"() IS 'held rule capture of each insert of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."__held_pull_test_update_o6vhrwxu6z"() IS 'held rule capture of each update of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."__held_ran_delete_efnzlmf2ao"() IS 'held rule capture of each delete of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."__held_ran_insert_odhcxb5fhv"() IS 'held rule capture of each insert of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."__held_ran_update_eavkmmb26p"() IS 'held rule capture of each update of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."__held_refusal_delete_xifxlwctxd"() IS 'held rule capture of each delete of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."__held_refusal_insert_rn2maqgqmo"() IS 'held rule capture of each insert of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."__held_refusal_update_blvl3e7urn"() IS 'held rule capture of each update of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."__held_refused_record_delete_bw2dfkcbzs"() IS 'held rule capture of each delete of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."__held_refused_record_insert_4vnbxqfgs5"() IS 'held rule capture of each insert of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."__held_refused_record_update_kjsg3nhfr5"() IS 'held rule capture of each update of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."__held_subject_delete_s44u7nprqr"() IS 'held rule capture of each delete of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."__held_subject_insert_aludgi3vrw"() IS 'held rule capture of each insert of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."__held_subject_update_bxkjwjw5xx"() IS 'held rule capture of each update of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."__held_subject_gate_delete_6qs3ov7xvn"() IS 'held rule capture of each delete of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."__held_subject_gate_insert_z2iloyf7qh"() IS 'held rule capture of each insert of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."__held_subject_gate_update_tee7gmi7hs"() IS 'held rule capture of each update of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() IS 'rule capture of each delete of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() IS 'rule capture of each insert of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() IS 'rule capture of each update of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_delete_mnstulszpb"() IS 'rule capture of each delete of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_insert_f6azcqcvvy"() IS 'rule capture of each insert of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_update_5hgmvcv62h"() IS 'rule capture of each update of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_done_delete_qs3rb4tv3n"() IS 'rule capture of each delete of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_done_insert_swenkrfrnk"() IS 'rule capture of each insert of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_done_update_qhy5iygp4d"() IS 'rule capture of each update of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_test_delete_ubhb452ney"() IS 'rule capture of each delete of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_test_insert_yyo2is7yjy"() IS 'rule capture of each insert of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_pull_test_update_qfbw4vop5y"() IS 'rule capture of each update of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_ran_delete_lnadvxoddp"() IS 'rule capture of each delete of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_ran_insert_eagnholxhn"() IS 'rule capture of each insert of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_ran_update_bgzb5gnsz5"() IS 'rule capture of each update of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refusal_delete_746xoa3tze"() IS 'rule capture of each delete of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refusal_insert_czxmoqafhe"() IS 'rule capture of each insert of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refusal_update_3wlglxenqb"() IS 'rule capture of each update of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refusal_tally_delete_4cwckhnr32"() IS 'rule capture of each delete of RefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refusal_tally_update_muugoyen2l"() IS 'rule capture of each update of RefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refused_record_delete_upgbtchbht"() IS 'rule capture of each delete of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refused_record_insert_zwvtriaaag"() IS 'rule capture of each insert of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_refused_record_update_hux6i6wfhs"() IS 'rule capture of each update of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_delete_ozzxnpjmxa"() IS 'rule capture of each delete of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_insert_3pcy5m5lgy"() IS 'rule capture of each insert of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_update_mgfh7qcifj"() IS 'rule capture of each update of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_gate_delete_cjetootbig"() IS 'rule capture of each delete of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_gate_insert_3c65fw2gpf"() IS 'rule capture of each insert of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_gate_update_nd77m7cr27"() IS 'rule capture of each update of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_gate_tally_delete_xauk7kizpr"() IS 'rule capture of each delete of SubjectGateTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_gate_tally_update_mahm6zxx7e"() IS 'rule capture of each update of SubjectGateTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_ran_tally_delete_uutehr75zw"() IS 'rule capture of each delete of SubjectRanTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_ran_tally_update_oqoi6buqsw"() IS 'rule capture of each update of SubjectRanTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"() IS 'rule capture of each delete of SubjectRefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_subject_refusal_tally_update_s5puowkasl"() IS 'rule capture of each update of SubjectRefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_test_tally_delete_adzll2lg36"() IS 'rule capture of each delete of TestTally';

COMMENT ON FUNCTION "__grizzle_checks"."__capture_test_tally_update_xctou5wsvf"() IS 'rule capture of each update of TestTally';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_pull_gburni5gum"() IS 'immutability guard of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_pull_done_rt4fwkwfok"() IS 'immutability guard of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_pull_test_x27had43pi"() IS 'immutability guard of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_ran_pkvsy2ltvu"() IS 'immutability guard of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_refusal_wi74baehbo"() IS 'immutability guard of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_refused_record_snt36vhdvt"() IS 'immutability guard of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_subject_ar2dhlnvec"() IS 'immutability guard of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."__immutable_subject_gate_k4joufpku3"() IS 'immutability guard of SubjectGate';
