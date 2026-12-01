CREATE OR REPLACE FUNCTION "checks"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r2@r1) NO_GATHER(r2@r1) SEQ_SCAN(r9@r8) NO_GATHER(r9@r8) NO_GATHER(r8@r7) NO_GATHER(r7@r6) NO_GATHER(r6@r5) SEQ_SCAN(r15@r14) NO_GATHER(r15@r14) NO_GATHER(r14@r13) INDEX_ONLY_SCAN(r19@r18 checks.__refused_record_pk_hed257w7od) NO_GATHER(r19@r18) NO_GATHER(r18@r17) NO_GATHER(r17@r16) NO_GATHER(r13@r12) NO_GATHER(r12@r11) NO_GATHER(r11@r10) NO_GATHER(r4@r3) JOIN_ORDER(r1 r3) NESTED_LOOP_PLAIN(r3) NO_GATHER(r1) NO_GATHER(r3) SEQ_SCAN(r21@r20) NO_GATHER(r21@r20) SEQ_SCAN(r28@r27) NO_GATHER(r28@r27) NO_GATHER(r27@r26) NO_GATHER(r26@r25) NO_GATHER(r25@r24) SEQ_SCAN(r34@r33) NO_GATHER(r34@r33) NO_GATHER(r33@r32) INDEX_ONLY_SCAN(r38@r37 checks.__pull_test_pk_y46ake5hmw) NO_GATHER(r38@r37) NO_GATHER(r37@r36) NO_GATHER(r36@r35) NO_GATHER(r32@r31) NO_GATHER(r31@r30) NO_GATHER(r30@r29) NO_GATHER(r23@r22) JOIN_ORDER(r20 r22) NESTED_LOOP_PLAIN(r22) NO_GATHER(r20) NO_GATHER(r22)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT "r2"."store", "r2"."source", "r2"."refused" FROM "checks"."pull_done" AS "r2" OFFSET 0::bigint) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."c36", "r4"."c35", "r4"."c37" FROM ((SELECT "r5"."c1" AS "c35", "r5"."c2" AS "c36", "r5"."c3" AS "c37" FROM (SELECT "r6"."c16"::bigint, "r6"."c17"::"pg_catalog"."text", "r6"."c18"::bigint FROM (SELECT "r7"."c14", "r7"."c15", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT "r8"."c10", "r8"."c11", "r8"."c12" FROM (SELECT "r9"."line", "r9"."source", "r9"."store" FROM "checks"."refused_record" AS "r9" WHERE "r9"."store"::"pg_catalog"."text" = "r1"."c7" AND "r9"."source"::bigint = "r1"."c8" OFFSET 0::bigint) AS "r8"("c10", "c11", "c12") OFFSET 0::bigint) AS "r7"("c13", "c14", "c15") GROUP BY "r7"."c14", "r7"."c15") AS "r6"("c16", "c17", "c18") WHERE "r6"."c18"::bigint = "r1"."c9" OFFSET 0::bigint) AS "r5"("c1", "c2", "c3") UNION SELECT "r10"."c1" AS "c35", "r10"."c2" AS "c36", "r10"."c3" AS "c37" FROM (SELECT "r11"."c33"::bigint, "r11"."c34"::"pg_catalog"."text", "r11"."c32"::bigint FROM (SELECT 0::bigint, "r12"."c30", "r12"."c31" FROM (SELECT "r13"."c21", "r13"."c22" FROM (SELECT "r14"."c19", "r14"."c20" FROM (SELECT "r15"."source", "r15"."store" FROM "checks"."pull" AS "r15" WHERE "r15"."store"::"pg_catalog"."text" = "r1"."c7" AND "r15"."source"::bigint = "r1"."c8" OFFSET 0::bigint) AS "r14"("c19", "c20") OFFSET 0::bigint) AS "r13"("c21", "c22") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r17"."c26", "r17"."c27" FROM (SELECT "r18"."c24", "r18"."c25" FROM (SELECT "r19"."line", "r19"."source", "r19"."store" FROM "checks"."refused_record" AS "r19" WHERE "r19"."source" = "r13"."c21" AND "r19"."store" = "r13"."c22" OFFSET 0::bigint) AS "r18"("c23", "c24", "c25") OFFSET 0::bigint) AS "r17"("c26", "c27") WHERE "r13"."c21" = "r13"."c21" AND "r13"."c22" = "r13"."c22" OFFSET 0) AS "r16"("c28", "c29")) OFFSET 0::bigint) AS "r12"("c30", "c31") WHERE (0::bigint)::bigint = "r1"."c9" OFFSET 0::bigint) AS "r11"("c32", "c33", "c34") OFFSET 0::bigint) AS "r10"("c1", "c2", "c3"))) AS "r4"("c35", "c36", "c37") OFFSET 0::bigint) AS "r3"("c38", "c39", "c40"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_refusal_tally_ak7lc2vgfi is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_refusal_tally_ak7lc2vgfi'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r20"."c7", "r20"."c8", "r20"."c9" FROM (SELECT "r21"."store", "r21"."source", "r21"."tests" FROM "checks"."pull_done" AS "r21" OFFSET 0::bigint) AS "r20"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r23"."c36", "r23"."c35", "r23"."c37" FROM ((SELECT "r24"."c1" AS "c35", "r24"."c2" AS "c36", "r24"."c3" AS "c37" FROM (SELECT "r25"."c16"::bigint, "r25"."c17"::"pg_catalog"."text", "r25"."c18"::bigint FROM (SELECT "r26"."c13", "r26"."c14", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT "r27"."c10", "r27"."c11", "r27"."c12" FROM (SELECT "r28"."source", "r28"."store", "r28"."test" FROM "checks"."pull_test" AS "r28" WHERE "r28"."store"::"pg_catalog"."text" = "r20"."c7" AND "r28"."source"::bigint = "r20"."c8" OFFSET 0::bigint) AS "r27"("c10", "c11", "c12") OFFSET 0::bigint) AS "r26"("c13", "c14", "c15") GROUP BY "r26"."c13", "r26"."c14") AS "r25"("c16", "c17", "c18") WHERE "r25"."c18"::bigint = "r20"."c9" OFFSET 0::bigint) AS "r24"("c1", "c2", "c3") UNION SELECT "r29"."c1" AS "c35", "r29"."c2" AS "c36", "r29"."c3" AS "c37" FROM (SELECT "r30"."c33"::bigint, "r30"."c34"::"pg_catalog"."text", "r30"."c32"::bigint FROM (SELECT 0::bigint, "r31"."c30", "r31"."c31" FROM (SELECT "r32"."c21", "r32"."c22" FROM (SELECT "r33"."c19", "r33"."c20" FROM (SELECT "r34"."source", "r34"."store" FROM "checks"."pull" AS "r34" WHERE "r34"."store"::"pg_catalog"."text" = "r20"."c7" AND "r34"."source"::bigint = "r20"."c8" OFFSET 0::bigint) AS "r33"("c19", "c20") OFFSET 0::bigint) AS "r32"("c21", "c22") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r36"."c26", "r36"."c27" FROM (SELECT "r37"."c23", "r37"."c24" FROM (SELECT "r38"."source", "r38"."store", "r38"."test" FROM "checks"."pull_test" AS "r38" WHERE "r38"."source" = "r32"."c21" AND "r38"."store" = "r32"."c22" OFFSET 0::bigint) AS "r37"("c23", "c24", "c25") OFFSET 0::bigint) AS "r36"("c26", "c27") WHERE "r32"."c21" = "r32"."c21" AND "r32"."c22" = "r32"."c22" OFFSET 0) AS "r35"("c28", "c29")) OFFSET 0::bigint) AS "r31"("c30", "c31") WHERE (0::bigint)::bigint = "r20"."c9" OFFSET 0::bigint) AS "r30"("c32", "c33", "c34") OFFSET 0::bigint) AS "r29"("c1", "c2", "c3"))) AS "r23"("c35", "c36", "c37") OFFSET 0::bigint) AS "r22"("c38", "c39", "c40"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_test_tally_f5zcza4f7j is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_test_tally_f5zcza4f7j'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_in_refusal_tally_64mhrwppvp"("__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[], "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) NO_GATHER(r2@r1) NO_GATHER(r7@r6) INDEX_ONLY_SCAN(r17@r16 checks.__refused_record_pk_hed257w7od) NO_GATHER(r17@r16) NO_GATHER(r16@r15) INDEX_ONLY_SCAN(r21@r20 checks.__refused_record_pk_hed257w7od) NO_GATHER(r21@r20) INDEX_ONLY_SCAN(r19@r18 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r19@r18) JOIN_ORDER(r13@r12 r14@r12) NESTED_LOOP_PLAIN(r14@r12) NO_GATHER(r13@r12) NO_GATHER(r14@r12) JOIN_ORDER(r11@r10 r12@r10) NESTED_LOOP_PLAIN(r12@r10) INDEX_SCAN(r11@r10 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r11@r10) NO_GATHER(r12@r10) JOIN_ORDER(r6 r10) NESTED_LOOP_PLAIN(r10) NO_GATHER(r6) NO_GATHER(r10)'
AS $$
BEGIN
  PERFORM 1 FROM (WITH "r1"("c44", "c45") AS MATERIALIZED (SELECT DISTINCT "r2"."c40", "r2"."c41" FROM (SELECT "r3"."c38", "r3"."c39" FROM ((SELECT "r4"."c3"::"pg_catalog"."text" AS "c38", "r4"."c2"::bigint AS "c39" FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r4"("c1", "c2", "c3", "c4") UNION SELECT "r5"."c6"::"pg_catalog"."text" AS "c38", "r5"."c5"::bigint AS "c39" FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6"))) AS "r3"("c38", "c39") OFFSET 0) AS "r2"("c40", "c41")) SELECT "r10"."c83", "r10"."c84", "r10"."c85" FROM (SELECT "r7"."c13", "r7"."c14" FROM ((SELECT "r8"."c3"::"pg_catalog"."text" AS "c13", "r8"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r8"("c1", "c2", "c3", "c4") UNION SELECT "r9"."c6"::"pg_catalog"."text" AS "c13", "r9"."c5"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6"))) AS "r7"("c13", "c14") OFFSET 0) AS "r6"("c15", "c16") CROSS JOIN LATERAL (SELECT "r6"."c15", "r6"."c16", "r11"."refused" FROM "checks"."pull_done" AS "r11" WHERE "r11"."source" = "r6"."c16" AND "r11"."store" = "r6"."c15" AND NOT EXISTS (SELECT 1 FROM (SELECT DISTINCT "r14"."c71", "r14"."c72", "r14"."c73" FROM "r1" AS "r13" CROSS JOIN LATERAL ((SELECT "r15"."c1" AS "c71", "r15"."c2" AS "c72", "r15"."c3" AS "c73" FROM (SELECT "r16"."c52"::bigint, "r16"."c53"::"pg_catalog"."text", "r16"."c54"::bigint FROM (SELECT "r17"."source", "r17"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r17" WHERE "r17"."source" = "r13"."c45" AND "r17"."store" = "r13"."c44" GROUP BY "r17"."source", "r17"."store") AS "r16"("c52", "c53", "c54") WHERE "r13"."c44"::"pg_catalog"."text" = "r6"."c15" AND "r13"."c45"::bigint = "r6"."c16" AND "r16"."c54"::bigint = "r11"."refused" OFFSET 0::bigint) AS "r15"("c1", "c2", "c3") UNION SELECT "r18"."c1" AS "c71", "r18"."c2" AS "c72", "r18"."c3" AS "c73" FROM (SELECT "r19"."source"::bigint, "r19"."store"::"pg_catalog"."text", (0::bigint)::bigint FROM "checks"."pull" AS "r19" WHERE "r19"."source" = "r13"."c45" AND "r19"."store" = "r13"."c44" AND (NOT EXISTS (SELECT 1 FROM (SELECT "r21"."source", "r21"."store" FROM "checks"."refused_record" AS "r21" WHERE "r21"."source" = "r19"."source" AND "r21"."store" = "r19"."store" OFFSET 0) AS "r20"("c64", "c65")) AND "r19"."store"::"pg_catalog"."text" = "r6"."c15" AND "r19"."source"::bigint = "r6"."c16" AND (0::bigint)::bigint = "r11"."refused") OFFSET 0::bigint) AS "r18"("c1", "c2", "c3"))) AS "r14"("c71", "c72", "c73")) AS "r12"("c74", "c75", "c76")) OFFSET 0) AS "r10"("c83", "c84", "c85")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_refusal_tally_hip4n7vf3k'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_in_refusal_tally_64mhrwppvp"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_news_refused_record_npdgxuztij"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_in_test_tally_nypmfnbnvj"("__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[], "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) NO_GATHER(r2@r1) NO_GATHER(r7@r6) INDEX_ONLY_SCAN(r17@r16 checks.__pull_test_pk_y46ake5hmw) NO_GATHER(r17@r16) NO_GATHER(r16@r15) INDEX_ONLY_SCAN(r21@r20 checks.__pull_test_pk_y46ake5hmw) NO_GATHER(r21@r20) INDEX_ONLY_SCAN(r19@r18 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r19@r18) JOIN_ORDER(r13@r12 r14@r12) NESTED_LOOP_PLAIN(r14@r12) NO_GATHER(r13@r12) NO_GATHER(r14@r12) JOIN_ORDER(r11@r10 r12@r10) NESTED_LOOP_PLAIN(r12@r10) INDEX_SCAN(r11@r10 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r11@r10) NO_GATHER(r12@r10) JOIN_ORDER(r6 r10) NESTED_LOOP_PLAIN(r10) NO_GATHER(r6) NO_GATHER(r10)'
AS $$
BEGIN
  PERFORM 1 FROM (WITH "r1"("c44", "c45") AS MATERIALIZED (SELECT DISTINCT "r2"."c40", "r2"."c41" FROM (SELECT "r3"."c38", "r3"."c39" FROM ((SELECT "r4"."c3"::"pg_catalog"."text" AS "c38", "r4"."c2"::bigint AS "c39" FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r4"("c1", "c2", "c3", "c4") UNION SELECT "r5"."c4"::"pg_catalog"."text" AS "c38", "r5"."c3"::bigint AS "c39" FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r5"("c1", "c2", "c3", "c4", "c5"))) AS "r3"("c38", "c39") OFFSET 0) AS "r2"("c40", "c41")) SELECT "r10"."c83", "r10"."c84", "r10"."c85" FROM (SELECT "r7"."c13", "r7"."c14" FROM ((SELECT "r8"."c3"::"pg_catalog"."text" AS "c13", "r8"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r8"("c1", "c2", "c3", "c4") UNION SELECT "r9"."c4"::"pg_catalog"."text" AS "c13", "r9"."c3"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r9"("c1", "c2", "c3", "c4", "c5"))) AS "r7"("c13", "c14") OFFSET 0) AS "r6"("c15", "c16") CROSS JOIN LATERAL (SELECT "r6"."c15", "r6"."c16", "r11"."tests" FROM "checks"."pull_done" AS "r11" WHERE "r11"."source" = "r6"."c16" AND "r11"."store" = "r6"."c15" AND NOT EXISTS (SELECT 1 FROM (SELECT DISTINCT "r14"."c71", "r14"."c72", "r14"."c73" FROM "r1" AS "r13" CROSS JOIN LATERAL ((SELECT "r15"."c1" AS "c71", "r15"."c2" AS "c72", "r15"."c3" AS "c73" FROM (SELECT "r16"."c52"::bigint, "r16"."c53"::"pg_catalog"."text", "r16"."c54"::bigint FROM (SELECT "r17"."source", "r17"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r17" WHERE "r17"."source" = "r13"."c45" AND "r17"."store" = "r13"."c44" GROUP BY "r17"."source", "r17"."store") AS "r16"("c52", "c53", "c54") WHERE "r13"."c44"::"pg_catalog"."text" = "r6"."c15" AND "r13"."c45"::bigint = "r6"."c16" AND "r16"."c54"::bigint = "r11"."tests" OFFSET 0::bigint) AS "r15"("c1", "c2", "c3") UNION SELECT "r18"."c1" AS "c71", "r18"."c2" AS "c72", "r18"."c3" AS "c73" FROM (SELECT "r19"."source"::bigint, "r19"."store"::"pg_catalog"."text", (0::bigint)::bigint FROM "checks"."pull" AS "r19" WHERE "r19"."source" = "r13"."c45" AND "r19"."store" = "r13"."c44" AND (NOT EXISTS (SELECT 1 FROM (SELECT "r21"."source", "r21"."store" FROM "checks"."pull_test" AS "r21" WHERE "r21"."source" = "r19"."source" AND "r21"."store" = "r19"."store" OFFSET 0) AS "r20"("c64", "c65")) AND "r19"."store"::"pg_catalog"."text" = "r6"."c15" AND "r19"."source"::bigint = "r6"."c16" AND (0::bigint)::bigint = "r11"."tests") OFFSET 0::bigint) AS "r18"("c1", "c2", "c3"))) AS "r14"("c71", "c72", "c73")) AS "r12"("c74", "c75", "c76")) OFFSET 0) AS "r10"("c83", "c84", "c85")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_test_tally_2rx7wyxfhs'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_in_test_tally_nypmfnbnvj"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_6mtlxmfhhh"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r2) NO_GATHER(r3) NO_GATHER(r5@r4) NO_GATHER(r4) JOIN_ORDER(r6 r7 r8) NESTED_LOOP_PLAIN(r7) NESTED_LOOP_PLAIN(r8) TID_SCAN(r7) NO_GATHER(r6) NO_GATHER(r7) NO_GATHER(r8) NO_GATHER(r10@r9) NO_GATHER(r9) JOIN_ORDER(r11 r12 r13) NESTED_LOOP_PLAIN(r12) NESTED_LOOP_PLAIN(r13) TID_SCAN(r12) NO_GATHER(r11) NO_GATHER(r12) NO_GATHER(r13) NO_GATHER(r15@r14) NO_GATHER(r14)'
AS $$
DECLARE
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[];
  "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[];
  "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[];
BEGIN
  IF 0::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", "r3"."__count")::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_log_mlztercnpe" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_pull_done_xmz5haq4bg") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 0::smallint INTO "__delta_news_pull_done_xmz5haq4bg"; IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM (SELECT "r5"."refused", "r5"."source", "r5"."store", "r5"."tests", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_pull_done_xmz5haq4bg"; END IF; ELSE "__delta_news_pull_done_xmz5haq4bg" := '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]; END IF;
  IF 1::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r8"."digest", "r8"."registry", "r8"."source", "r8"."store", "r8"."test", "r8"."__count")::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r6" CROSS JOIN "checks"."__judge_log_mlztercnpe" AS "r7" CROSS JOIN LATERAL "pg_catalog"."unnest"("r7"."__delta_news_pull_test_tiglot3yc4") AS "r8" WHERE "r7"."ctid" = "r6"."c1" AND "r6"."c2" = 1::smallint INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3", "r9"."c4", "r9"."c5", "r9"."c6")::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM (SELECT "r10"."digest", "r10"."registry", "r10"."source", "r10"."store", "r10"."test", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."store", "r10"."source", "r10"."test"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."store", "r10"."source", "r10"."test" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r9"."c7" > 0::bigint AND "r9"."c8" = 1::bigint INTO "__delta_news_pull_test_tiglot3yc4"; END IF; ELSE "__delta_news_pull_test_tiglot3yc4" := '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]; END IF;
  IF 2::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r13"."digest", "r13"."identifier", "r13"."line", "r13"."reason", "r13"."source", "r13"."store", "r13"."__count")::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r11" CROSS JOIN "checks"."__judge_log_mlztercnpe" AS "r12" CROSS JOIN LATERAL "pg_catalog"."unnest"("r12"."__delta_news_refused_record_npdgxuztij") AS "r13" WHERE "r12"."ctid" = "r11"."c1" AND "r11"."c2" = 2::smallint INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r14"."c1", "r14"."c2", "r14"."c3", "r14"."c4", "r14"."c5", "r14"."c6", "r14"."c7")::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM (SELECT "r15"."digest", "r15"."identifier", "r15"."line", "r15"."reason", "r15"."source", "r15"."store", "r15"."__count", "pg_catalog"."sum"("r15"."__count") OVER (PARTITION BY "r15"."store", "r15"."source", "r15"."line"), "pg_catalog"."row_number"() OVER (PARTITION BY "r15"."store", "r15"."source", "r15"."line" ORDER BY "r15"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r15") AS "r14"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r14"."c8" > 0::bigint AND "r14"."c9" = 1::bigint INTO "__delta_news_refused_record_npdgxuztij"; END IF; ELSE "__delta_news_refused_record_npdgxuztij" := '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 OR "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN PERFORM "checks"."__judge_pull_done_in_refusal_tally_64mhrwppvp"("__delta_news_pull_done_xmz5haq4bg", "__delta_news_refused_record_npdgxuztij"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 OR "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN PERFORM "checks"."__judge_pull_done_in_test_tally_nypmfnbnvj"("__delta_news_pull_done_xmz5haq4bg", "__delta_news_pull_test_tiglot3yc4"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_6mtlxmfhhh"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r4@r3) NO_GATHER(r4@r3) JOIN_ORDER(r6@r5 r7@r5) NESTED_LOOP_PLAIN(r7@r5) TID_SCAN(r7@r5) NO_GATHER(r6@r5) NO_GATHER(r7@r5) NO_GATHER(r8) NO_GATHER(r9) NO_GATHER(r10) JOIN_ORDER(r11 r12) NESTED_LOOP_PLAIN(r12) TID_SCAN(r12) NO_GATHER(r11) NO_GATHER(r12)'
AS $$
DECLARE
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__seen" "pg_catalog"."tid";
  "__tids" "pg_catalog"."tid"[];
  "__tags" smallint[];
  "__walked_tids" "pg_catalog"."tid"[];
  "__walked_tags" smallint[];
  "__tag" smallint;
  "__due" smallint[];
  "__part" smallint;
BEGIN
  "__due" := '{}'::smallint[];
  INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r1" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r1"."ctid", "r1"."__last" INTO "__slot", "__head";
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r2"("c1", "c2", "c3") AS ( SELECT "r3"."c1" AS "c1", "r3"."c2" AS "c2", "r3"."c3" AS "c3" FROM (SELECT "r4"."ctid", "r4"."__of", "r4"."__prev" FROM "checks"."__judge_log_mlztercnpe" AS "r4" WHERE "r4"."ctid" = "__head" AND "pg_catalog"."num_nonnulls"("__head") > 0 OFFSET 0::bigint) AS "r3"("c1", "c2", "c3") UNION ALL SELECT "r5"."c1" AS "c1", "r5"."c2" AS "c2", "r5"."c3" AS "c3" FROM (SELECT "r7"."ctid", "r7"."__of", "r7"."__prev" FROM "r2" AS "r6" CROSS JOIN "checks"."__judge_log_mlztercnpe" AS "r7" WHERE "r7"."ctid" = "r6"."c3" AND "pg_catalog"."num_nonnulls"("r6"."c3") > 0 OFFSET 0::bigint) AS "r5"("c1", "c2", "c3") ) SELECT COALESCE("pg_catalog"."array_agg"("r8"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r8"."c2"), '{}'::smallint[]) FROM "r2" AS "r8" INTO "__tids", "__tags";
  FOR "__tag" IN SELECT DISTINCT "r9"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r9"("c1") LOOP IF "__tag" < 1::smallint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE IF "__tag" < 2::smallint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; END LOOP;
  "__seen" := "__head";
  FOR "__part" IN SELECT DISTINCT "r10"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r10"("c1") WHERE "r10"."c1" >= 0::smallint AND "r10"."c1" < 1::smallint ORDER BY "r10"."c1" LOOP PERFORM "checks"."__judge_pull_done_6mtlxmfhhh"("__tids", "__tags"); END LOOP;
  DELETE FROM "checks"."__judge_log_mlztercnpe" AS "r12" USING "pg_catalog"."unnest"("__tids" || "__slot") AS "r11"("c1") WHERE "r12"."ctid" = "r11"."c1" ;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_log_mlztercnpe" (
  "__xact" pg_catalog.xid8,
  "__moved" boolean,
  "__last" pg_catalog.tid,
  "__prev" pg_catalog.tid,
  "__of" smallint,
  "__locks" pg_catalog.int8[],
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[],
  "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[],
  "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[],
  CONSTRAINT "__judge_slot_hrtwcyknym" UNIQUE ("__xact", "__moved")
);

REVOKE ALL ON TABLE "checks"."__judge_log_mlztercnpe" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "checks"."__judge_log_mlztercnpe"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW WHEN ("pg_catalog"."num_nonnulls"(NEW."__xact", NEW."__of") = 2)
  EXECUTE FUNCTION "checks"."__judge"();

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_done_mevwshopam"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) TID_SCAN(r4) NO_GATHER(r4) JOIN_ORDER(r8 r9) HASH_JOIN(r9) NO_GATHER(r8) NO_GATHER(r9) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) TID_SCAN(r14) NO_GATHER(r14) NO_GATHER(r18) TID_SCAN(r21) NO_GATHER(r21)'
AS $$
DECLARE
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "news" AS "r1" INTO "__delta_news_pull_done_xmz5haq4bg"; IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r2" ("__xact", "__moved", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__delta_news_pull_done_xmz5haq4bg") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r2"."__last") > 0 RETURNING "r2"."ctid", "r2"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r3" ("__prev", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 0::smallint, "__delta_news_pull_done_xmz5haq4bg") RETURNING "r3"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r4" SET "__last" = "__row" WHERE "r4"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r5" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r5"."__last") = 0 RETURNING "r5"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r6" ("__prev", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 0::smallint, "__delta_news_pull_done_xmz5haq4bg") RETURNING "r6"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r7" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r8"."refused", "r8"."source", "r8"."store", "r8"."tests", 1::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "news" AS "r8" WHERE NOT EXISTS (SELECT FROM "olds" AS "r9" WHERE "r9"."store" = "r8"."store" AND "r9"."source" = "r8"."source" AND "r9"."refused" = "r8"."refused" AND "r9"."tests" = "r8"."tests") INTO "__delta_news_pull_done_xmz5haq4bg"; SELECT "__delta_news_pull_done_xmz5haq4bg" || COALESCE("pg_catalog"."array_agg"(("r10"."refused", "r10"."source", "r10"."store", "r10"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "olds" AS "r10" WHERE NOT EXISTS (SELECT FROM "news" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source" AND "r11"."refused" = "r10"."refused" AND "r11"."tests" = "r10"."tests") INTO "__delta_news_pull_done_xmz5haq4bg"; IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r12" ("__xact", "__moved", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__delta_news_pull_done_xmz5haq4bg") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r12"."__last") > 0 RETURNING "r12"."ctid", "r12"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r13" ("__prev", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 0::smallint, "__delta_news_pull_done_xmz5haq4bg") RETURNING "r13"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r14" SET "__last" = "__row" WHERE "r14"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r15" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r15"."__last") = 0 RETURNING "r15"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r16" ("__prev", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 0::smallint, "__delta_news_pull_done_xmz5haq4bg") RETURNING "r16"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r17" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r18"."refused", "r18"."source", "r18"."store", "r18"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "olds" AS "r18" INTO "__delta_news_pull_done_xmz5haq4bg"; IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r19" ("__xact", "__moved", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__delta_news_pull_done_xmz5haq4bg") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r19"."__last") > 0 RETURNING "r19"."ctid", "r19"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r20" ("__prev", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 0::smallint, "__delta_news_pull_done_xmz5haq4bg") RETURNING "r20"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r21" SET "__last" = "__row" WHERE "r21"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r22" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r22"."__last") = 0 RETURNING "r22"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r23" ("__prev", "__of", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 0::smallint, "__delta_news_pull_done_xmz5haq4bg") RETURNING "r23"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r24" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_done_mevwshopam"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) TID_SCAN(r4) NO_GATHER(r4) JOIN_ORDER(r8 r9) HASH_JOIN(r9) NO_GATHER(r8) NO_GATHER(r9) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) TID_SCAN(r14) NO_GATHER(r14) NO_GATHER(r18) TID_SCAN(r21) NO_GATHER(r21)'
AS $$
DECLARE
  "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "news" AS "r1" INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r2" ("__xact", "__moved", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__delta_news_pull_test_tiglot3yc4") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r2"."__last") > 0 RETURNING "r2"."ctid", "r2"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r3" ("__prev", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 1::smallint, "__delta_news_pull_test_tiglot3yc4") RETURNING "r3"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r4" SET "__last" = "__row" WHERE "r4"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r5" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r5"."__last") = 0 RETURNING "r5"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r6" ("__prev", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 1::smallint, "__delta_news_pull_test_tiglot3yc4") RETURNING "r6"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r7" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r8"."digest", "r8"."registry", "r8"."source", "r8"."store", "r8"."test", 1::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "news" AS "r8" WHERE NOT EXISTS (SELECT FROM "olds" AS "r9" WHERE "r9"."store" = "r8"."store" AND "r9"."source" = "r8"."source" AND "r9"."test" = "r8"."test") INTO "__delta_news_pull_test_tiglot3yc4"; SELECT "__delta_news_pull_test_tiglot3yc4" || COALESCE("pg_catalog"."array_agg"(("r10"."digest", "r10"."registry", "r10"."source", "r10"."store", "r10"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "olds" AS "r10" WHERE NOT EXISTS (SELECT FROM "news" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source" AND "r11"."test" = "r10"."test") INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r12" ("__xact", "__moved", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__delta_news_pull_test_tiglot3yc4") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r12"."__last") > 0 RETURNING "r12"."ctid", "r12"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r13" ("__prev", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 1::smallint, "__delta_news_pull_test_tiglot3yc4") RETURNING "r13"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r14" SET "__last" = "__row" WHERE "r14"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r15" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r15"."__last") = 0 RETURNING "r15"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r16" ("__prev", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 1::smallint, "__delta_news_pull_test_tiglot3yc4") RETURNING "r16"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r17" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r18"."digest", "r18"."registry", "r18"."source", "r18"."store", "r18"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "olds" AS "r18" INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r19" ("__xact", "__moved", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__delta_news_pull_test_tiglot3yc4") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r19"."__last") > 0 RETURNING "r19"."ctid", "r19"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r20" ("__prev", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 1::smallint, "__delta_news_pull_test_tiglot3yc4") RETURNING "r20"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r21" SET "__last" = "__row" WHERE "r21"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r22" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r22"."__last") = 0 RETURNING "r22"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r23" ("__prev", "__of", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 1::smallint, "__delta_news_pull_test_tiglot3yc4") RETURNING "r23"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r24" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) TID_SCAN(r4) NO_GATHER(r4) JOIN_ORDER(r8 r9) HASH_JOIN(r9) NO_GATHER(r8) NO_GATHER(r9) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) TID_SCAN(r14) NO_GATHER(r14) NO_GATHER(r18) TID_SCAN(r21) NO_GATHER(r21)'
AS $$
DECLARE
  "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "news" AS "r1" INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r2" ("__xact", "__moved", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__delta_news_refused_record_npdgxuztij") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r2"."__last") > 0 RETURNING "r2"."ctid", "r2"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r3" ("__prev", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 2::smallint, "__delta_news_refused_record_npdgxuztij") RETURNING "r3"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r4" SET "__last" = "__row" WHERE "r4"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r5" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r5"."__last") = 0 RETURNING "r5"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r6" ("__prev", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 2::smallint, "__delta_news_refused_record_npdgxuztij") RETURNING "r6"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r7" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r8"."digest", "r8"."identifier", "r8"."line", "r8"."reason", "r8"."source", "r8"."store", 1::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "news" AS "r8" WHERE NOT EXISTS (SELECT FROM "olds" AS "r9" WHERE "r9"."store" = "r8"."store" AND "r9"."source" = "r8"."source" AND "r9"."line" = "r8"."line") INTO "__delta_news_refused_record_npdgxuztij"; SELECT "__delta_news_refused_record_npdgxuztij" || COALESCE("pg_catalog"."array_agg"(("r10"."digest", "r10"."identifier", "r10"."line", "r10"."reason", "r10"."source", "r10"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "olds" AS "r10" WHERE NOT EXISTS (SELECT FROM "news" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source" AND "r11"."line" = "r10"."line") INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r12" ("__xact", "__moved", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__delta_news_refused_record_npdgxuztij") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r12"."__last") > 0 RETURNING "r12"."ctid", "r12"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r13" ("__prev", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 2::smallint, "__delta_news_refused_record_npdgxuztij") RETURNING "r13"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r14" SET "__last" = "__row" WHERE "r14"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r15" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r15"."__last") = 0 RETURNING "r15"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r16" ("__prev", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 2::smallint, "__delta_news_refused_record_npdgxuztij") RETURNING "r16"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r17" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r18"."digest", "r18"."identifier", "r18"."line", "r18"."reason", "r18"."source", "r18"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "olds" AS "r18" INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r19" ("__xact", "__moved", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__delta_news_refused_record_npdgxuztij") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r19"."__last") > 0 RETURNING "r19"."ctid", "r19"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r20" ("__prev", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 2::smallint, "__delta_news_refused_record_npdgxuztij") RETURNING "r20"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_mlztercnpe" AS "r21" SET "__last" = "__row" WHERE "r21"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r22" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r22"."__last") = 0 RETURNING "r22"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r23" ("__prev", "__of", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 2::smallint, "__delta_news_refused_record_npdgxuztij") RETURNING "r23"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_mlztercnpe" AS "r24" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"() FROM PUBLIC;

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull_done"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_done_mevwshopam"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull_done"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_done_mevwshopam"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull_done"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_done_mevwshopam"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull_test"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull_test"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull_test"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."refused_record"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."refused_record"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."refused_record"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"();

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_ahi7lf2aks"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."registry", OLD."source", OLD."store"), (NEW."kind", NEW."registry", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_ahi7lf2aks"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."refused", OLD."source", OLD."store", OLD."tests"), (NEW."refused", NEW."source", NEW."store", NEW."tests")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."registry", OLD."source", OLD."store", OLD."test"), (NEW."digest", NEW."registry", NEW."source", NEW."store", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_ran_57buvbbo56"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."digest"), (NEW."check", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_ran_57buvbbo56"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_refusal_sj56uxdaao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."code", OLD."digest", OLD."path", OLD."why"), (NEW."check", NEW."code", NEW."digest", NEW."path", NEW."why")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_refusal_sj56uxdaao"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_refused_record_mmc332er2k"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."line", OLD."source", OLD."store"), (NEW."identifier", NEW."line", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_refused_record_mmc332er2k"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_subject_iprmbj7rm2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."registry", OLD."test"), (NEW."digest", NEW."registry", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_subject_iprmbj7rm2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."grade"), (NEW."digest", NEW."grade")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"() FROM PUBLIC;

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."pull"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_ahi7lf2aks"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."pull"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_pull_ahi7lf2aks"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."pull_done"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."pull_done"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."pull_test"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."pull_test"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."ran"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_ran_57buvbbo56"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."ran"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_ran_57buvbbo56"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."refusal"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_refusal_sj56uxdaao"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."refusal"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_refusal_sj56uxdaao"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."refused_record"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_refused_record_mmc332er2k"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."refused_record"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_refused_record_mmc332er2k"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."subject"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_subject_iprmbj7rm2"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."subject"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_subject_iprmbj7rm2"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."subject_gate"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."subject_gate"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"();

-- The full violation query of law __pull_done_in_refusal_tally_ak7lc2vgfi.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."store", "r1"."source", "r1"."refused" FROM "checks"."pull_done" AS "r1" WHERE NOT EXISTS (SELECT 1 FROM ((SELECT "r3"."c1" AS "c35", "r3"."c2" AS "c36", "r3"."c3" AS "c37" FROM (SELECT "r4"."c16"::bigint, "r4"."c17"::"pg_catalog"."text", "r4"."c18"::bigint FROM (SELECT "r5"."source", "r5"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."refused_record" AS "r5" WHERE "r5"."store"::"pg_catalog"."text" = "r1"."store" AND "r5"."source"::bigint = "r1"."source" GROUP BY "r5"."source", "r5"."store") AS "r4"("c16", "c17", "c18") WHERE "r4"."c18"::bigint = "r1"."refused" OFFSET 0::bigint) AS "r3"("c1", "c2", "c3") UNION SELECT "r6"."c1" AS "c35", "r6"."c2" AS "c36", "r6"."c3" AS "c37" FROM (SELECT "r7"."source"::bigint, "r7"."store"::"pg_catalog"."text", (0::bigint)::bigint FROM "checks"."pull" AS "r7" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r9"."source", "r9"."store" FROM "checks"."refused_record" AS "r9" WHERE "r9"."source" = "r7"."source" AND "r9"."store" = "r7"."store" OFFSET 0) AS "r8"("c28", "c29")) AND "r7"."store"::"pg_catalog"."text" = "r1"."store" AND "r7"."source"::bigint = "r1"."source" AND (0::bigint)::bigint = "r1"."refused" OFFSET 0::bigint) AS "r6"("c1", "c2", "c3"))) AS "r2"("c35", "c36", "c37"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_refusal_tally_ak7lc2vgfi is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_refusal_tally_ak7lc2vgfi'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __pull_done_in_test_tally_f5zcza4f7j.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r10"."store", "r10"."source", "r10"."tests" FROM "checks"."pull_done" AS "r10" WHERE NOT EXISTS (SELECT 1 FROM ((SELECT "r12"."c1" AS "c35", "r12"."c2" AS "c36", "r12"."c3" AS "c37" FROM (SELECT "r13"."c16"::bigint, "r13"."c17"::"pg_catalog"."text", "r13"."c18"::bigint FROM (SELECT "r14"."source", "r14"."store", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM "checks"."pull_test" AS "r14" WHERE "r14"."store"::"pg_catalog"."text" = "r10"."store" AND "r14"."source"::bigint = "r10"."source" GROUP BY "r14"."source", "r14"."store") AS "r13"("c16", "c17", "c18") WHERE "r13"."c18"::bigint = "r10"."tests" OFFSET 0::bigint) AS "r12"("c1", "c2", "c3") UNION SELECT "r15"."c1" AS "c35", "r15"."c2" AS "c36", "r15"."c3" AS "c37" FROM (SELECT "r16"."source"::bigint, "r16"."store"::"pg_catalog"."text", (0::bigint)::bigint FROM "checks"."pull" AS "r16" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r18"."source", "r18"."store" FROM "checks"."pull_test" AS "r18" WHERE "r18"."source" = "r16"."source" AND "r18"."store" = "r16"."store" OFFSET 0) AS "r17"("c28", "c29")) AND "r16"."store"::"pg_catalog"."text" = "r10"."store" AND "r16"."source"::bigint = "r10"."source" AND (0::bigint)::bigint = "r10"."tests" OFFSET 0::bigint) AS "r15"("c1", "c2", "c3"))) AS "r11"("c35", "c36", "c37"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_test_tally_f5zcza4f7j is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_test_tally_f5zcza4f7j'::"pg_catalog"."text"; END IF;
END
$$;
