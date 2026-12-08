CREATE OR REPLACE FUNCTION "checks"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r5@r4) NO_GATHER(r5@r4) NO_GATHER(r4@r3) SEQ_SCAN(r9@r8) NO_GATHER(r9@r8) INDEX_ONLY_SCAN(r12@r11 checks.__refused_record_pk_hed257w7od) NO_GATHER(r12@r11) NO_GATHER(r11@r10) NO_GATHER(r8@r7) NO_GATHER(r7@r6) NO_GATHER(r2@r1) JOIN_ORDER(r13 r1) HASH_JOIN(r1) SEQ_SCAN(r13) NO_GATHER(r13) NO_GATHER(r1) SEQ_SCAN(r18@r17) NO_GATHER(r18@r17) NO_GATHER(r17@r16) SEQ_SCAN(r22@r21) NO_GATHER(r22@r21) INDEX_ONLY_SCAN(r25@r24 checks.__pull_test_pk_y46ake5hmw) NO_GATHER(r25@r24) NO_GATHER(r24@r23) NO_GATHER(r21@r20) NO_GATHER(r20@r19) NO_GATHER(r15@r14) JOIN_ORDER(r26 r14) HASH_JOIN(r14) SEQ_SCAN(r26) NO_GATHER(r26) NO_GATHER(r14) SEQ_SCAN(r31@r30) NO_GATHER(r31@r30) INDEX_SCAN(r34@r33 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r34@r33) NO_GATHER(r33@r32) NO_GATHER(r30@r29) SEQ_SCAN(r37@r36) NO_GATHER(r37@r36) INDEX_SCAN(r40@r39 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r40@r39) NO_GATHER(r39@r38) NO_GATHER(r36@r35) NO_GATHER(r28@r27) JOIN_ORDER(r41 r27) HASH_JOIN(r27) SEQ_SCAN(r41) NO_GATHER(r41) NO_GATHER(r27) SEQ_SCAN(r44@r43) NO_GATHER(r44@r43) INDEX_ONLY_SCAN(r50@r49 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r50@r49) NO_GATHER(r49@r48) INDEX_SCAN(r53@r52 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r53@r52) NO_GATHER(r52@r51) NO_GATHER(r48@r47) INDEX_ONLY_SCAN(r57@r56 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r57@r56) NO_GATHER(r56@r55) INDEX_SCAN(r60@r59 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r60@r59) NO_GATHER(r59@r58) NO_GATHER(r55@r54) NO_GATHER(r46@r45) NO_GATHER(r43@r42) JOIN_ORDER(r61 r42) HASH_JOIN(r42) SEQ_SCAN(r61) NO_GATHER(r61) NO_GATHER(r42) SEQ_SCAN(r63@r62) NO_GATHER(r63@r62) INDEX_SCAN(r66@r65 check_pulls.__refusal_tally_key_source_store_ax5gsi6iys) NO_GATHER(r66@r65) NO_GATHER(r65@r64) NO_GATHER(r62) SEQ_SCAN(r68@r67) NO_GATHER(r68@r67) INDEX_SCAN(r71@r70 check_pulls.__test_tally_key_source_store_xs56fflkae) NO_GATHER(r71@r70) NO_GATHER(r70@r69) NO_GATHER(r67)'
AS $$
BEGIN
  MERGE INTO "check_pulls"."__stored_gucp5to4me" AS "r13" USING (SELECT "r2"."c26", "r2"."c27"::"checks"."__text_sg6rzm6gb5", "r2"."c28"::"checks"."__domain_azhscbpabj" FROM ((SELECT "r3"."c7" AS "c26", "r3"."c8" AS "c27", "r3"."c9"::bigint AS "c28" FROM (SELECT "r4"."c5", "r4"."c6", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT "r5"."line", "r5"."source", "r5"."store" FROM "checks"."refused_record" AS "r5" OFFSET 0::bigint) AS "r4"("c4", "c5", "c6") GROUP BY "r4"."c5", "r4"."c6") AS "r3"("c7", "c8", "c9") UNION SELECT "r6"."c24" AS "c26", "r6"."c25" AS "c27", "r6"."c23"::bigint AS "c28" FROM (SELECT 0::bigint, "r7"."c21", "r7"."c22" FROM (SELECT "r8"."c12", "r8"."c13" FROM (SELECT "r9"."source", "r9"."store" FROM "checks"."pull" AS "r9" OFFSET 0::bigint) AS "r8"("c12", "c13") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r11"."c15", "r11"."c16" FROM (SELECT "r12"."line", "r12"."source", "r12"."store" FROM "checks"."refused_record" AS "r12" WHERE "r12"."source" = "r8"."c12" AND "r12"."store" = "r8"."c13" OFFSET 0::bigint) AS "r11"("c14", "c15", "c16") OFFSET 0) AS "r10"("c19", "c20")) OFFSET 0::bigint) AS "r7"("c21", "c22") OFFSET 0::bigint) AS "r6"("c23", "c24", "c25"))) AS "r2"("c26", "c27", "c28") OFFSET 0::bigint) AS "r1"("c1", "c2", "c3") ON "r13"."source" = "r1"."c1" AND "r13"."store" = "r1"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store", "n") VALUES ("r1"."c1", "r1"."c2", "r1"."c3") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r13"."n"), ROW("r1"."c3")) THEN UPDATE SET "n" = "r1"."c3" ; MERGE INTO "check_pulls"."__stored_voznu3dyjc" AS "r26" USING (SELECT "r15"."c26", "r15"."c27"::"checks"."__text_sg6rzm6gb5", "r15"."c28"::"checks"."__domain_azhscbpabj" FROM ((SELECT "r16"."c7" AS "c26", "r16"."c8" AS "c27", "r16"."c9"::bigint AS "c28" FROM (SELECT "r17"."c4", "r17"."c5", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT "r18"."source", "r18"."store", "r18"."test" FROM "checks"."pull_test" AS "r18" OFFSET 0::bigint) AS "r17"("c4", "c5", "c6") GROUP BY "r17"."c4", "r17"."c5") AS "r16"("c7", "c8", "c9") UNION SELECT "r19"."c24" AS "c26", "r19"."c25" AS "c27", "r19"."c23"::bigint AS "c28" FROM (SELECT 0::bigint, "r20"."c21", "r20"."c22" FROM (SELECT "r21"."c12", "r21"."c13" FROM (SELECT "r22"."source", "r22"."store" FROM "checks"."pull" AS "r22" OFFSET 0::bigint) AS "r21"("c12", "c13") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r24"."c14", "r24"."c15" FROM (SELECT "r25"."source", "r25"."store", "r25"."test" FROM "checks"."pull_test" AS "r25" WHERE "r25"."source" = "r21"."c12" AND "r25"."store" = "r21"."c13" OFFSET 0::bigint) AS "r24"("c14", "c15", "c16") OFFSET 0) AS "r23"("c19", "c20")) OFFSET 0::bigint) AS "r20"("c21", "c22") OFFSET 0::bigint) AS "r19"("c23", "c24", "c25"))) AS "r15"("c26", "c27", "c28") OFFSET 0::bigint) AS "r14"("c1", "c2", "c3") ON "r26"."source" = "r14"."c1" AND "r26"."store" = "r14"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store", "n") VALUES ("r14"."c1", "r14"."c2", "r14"."c3") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r26"."n"), ROW("r14"."c3")) THEN UPDATE SET "n" = "r14"."c3" ; MERGE INTO "checks"."__stored_ttza7shobl" AS "r41" USING (SELECT "r28"."c27", "r28"."c28"::"checks"."__text_sg6rzm6gb5" FROM ((SELECT "r29"."c1" AS "c27", "r29"."c2" AS "c28" FROM (SELECT "r30"."c3", "r30"."c4" FROM (SELECT "r31"."source", "r31"."store" FROM "checks"."pull_done" AS "r31" OFFSET 0::bigint) AS "r30"("c3", "c4") WHERE EXISTS (SELECT 1 FROM (SELECT "r33"."c6", "r33"."c7" FROM (SELECT "r34"."kind", "r34"."source", "r34"."store" FROM "checks"."pull" AS "r34" WHERE "r34"."kind" = 2::smallint AND "r34"."source" = "r30"."c3" AND "r34"."store" = "r30"."c4" OFFSET 0::bigint) AS "r33"("c5", "c6", "c7") OFFSET 0) AS "r32"("c10", "c11")) OFFSET 0::bigint) AS "r29"("c1", "c2") UNION SELECT "r35"."c1" AS "c27", "r35"."c2" AS "c28" FROM (SELECT "r36"."c16", "r36"."c17" FROM (SELECT "r37"."source", "r37"."store" FROM "checks"."pull_done" AS "r37" OFFSET 0::bigint) AS "r36"("c16", "c17") WHERE EXISTS (SELECT 1 FROM (SELECT "r39"."c19", "r39"."c20" FROM (SELECT "r40"."kind", "r40"."source", "r40"."store" FROM "checks"."pull" AS "r40" WHERE "r40"."kind" = 1::smallint AND "r40"."source" = "r36"."c16" AND "r40"."store" = "r36"."c17" OFFSET 0::bigint) AS "r39"("c18", "c19", "c20") OFFSET 0) AS "r38"("c23", "c24")) OFFSET 0::bigint) AS "r35"("c1", "c2"))) AS "r28"("c27", "c28") OFFSET 0::bigint) AS "r27"("c1", "c2") ON "r41"."source" = "r27"."c1" AND "r41"."store" = "r27"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store") VALUES ("r27"."c1", "r27"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "checks"."__stored_dfijuakt53" AS "r61" USING (SELECT "r43"."c3", "r43"."c4"::"checks"."__text_sg6rzm6gb5" FROM (SELECT "r44"."source", "r44"."store" FROM "checks"."pull" AS "r44" OFFSET 0::bigint) AS "r43"("c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r46"."c31", "r46"."c32" FROM ((SELECT "r47"."c1" AS "c31", "r47"."c2" AS "c32" FROM (SELECT "r48"."c7", "r48"."c8" FROM (SELECT "r49"."c5", "r49"."c6" FROM (SELECT "r50"."source", "r50"."store" FROM "checks"."pull_done" AS "r50" WHERE "r50"."source" = "r43"."c3" AND "r50"."store" = "r43"."c4" OFFSET 0::bigint) AS "r49"("c5", "c6") OFFSET 0::bigint) AS "r48"("c7", "c8") WHERE EXISTS (SELECT 1 FROM (SELECT "r52"."c10", "r52"."c11" FROM (SELECT "r53"."kind", "r53"."source", "r53"."store" FROM "checks"."pull" AS "r53" WHERE "r53"."kind" = 2::smallint AND "r53"."source" = "r48"."c7" AND "r53"."store" = "r48"."c8" OFFSET 0::bigint) AS "r52"("c9", "c10", "c11") OFFSET 0) AS "r51"("c14", "c15")) OFFSET 0::bigint) AS "r47"("c1", "c2") UNION SELECT "r54"."c1" AS "c31", "r54"."c2" AS "c32" FROM (SELECT "r55"."c20", "r55"."c21" FROM (SELECT "r56"."c18", "r56"."c19" FROM (SELECT "r57"."source", "r57"."store" FROM "checks"."pull_done" AS "r57" WHERE "r57"."source" = "r43"."c3" AND "r57"."store" = "r43"."c4" OFFSET 0::bigint) AS "r56"("c18", "c19") OFFSET 0::bigint) AS "r55"("c20", "c21") WHERE EXISTS (SELECT 1 FROM (SELECT "r59"."c23", "r59"."c24" FROM (SELECT "r60"."kind", "r60"."source", "r60"."store" FROM "checks"."pull" AS "r60" WHERE "r60"."kind" = 1::smallint AND "r60"."source" = "r55"."c20" AND "r60"."store" = "r55"."c21" OFFSET 0::bigint) AS "r59"("c22", "c23", "c24") OFFSET 0) AS "r58"("c27", "c28")) OFFSET 0::bigint) AS "r54"("c1", "c2"))) AS "r46"("c31", "c32") OFFSET 0) AS "r45"("c35", "c36")) OFFSET 0::bigint) AS "r42"("c1", "c2") ON "r61"."source" = "r42"."c1" AND "r61"."store" = "r42"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store") VALUES ("r42"."c1", "r42"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; PERFORM 1 FROM (SELECT "r62"."c7", "r62"."c8", "r62"."c9" FROM (SELECT "r63"."store", "r63"."source", "r63"."refused" FROM "checks"."pull_done" AS "r63" OFFSET 0::bigint) AS "r62"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r65"."c11", "r65"."c10", "r65"."c12" FROM (SELECT "r66"."source", "r66"."store", "r66"."n" FROM "check_pulls"."__stored_gucp5to4me" AS "r66" WHERE "r66"."store" = "r62"."c7" AND "r66"."source" = "r62"."c8" AND "r66"."n" = "r62"."c9" OFFSET 0::bigint) AS "r65"("c10", "c11", "c12") OFFSET 0) AS "r64"("c16", "c17", "c18"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_refusal_tally_ak7lc2vgfi is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_refusal_tally_ak7lc2vgfi'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r67"."c7", "r67"."c8", "r67"."c9" FROM (SELECT "r68"."store", "r68"."source", "r68"."tests" FROM "checks"."pull_done" AS "r68" OFFSET 0::bigint) AS "r67"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r70"."c11", "r70"."c10", "r70"."c12" FROM (SELECT "r71"."source", "r71"."store", "r71"."n" FROM "check_pulls"."__stored_voznu3dyjc" AS "r71" WHERE "r71"."store" = "r67"."c7" AND "r71"."source" = "r67"."c8" AND "r71"."n" = "r67"."c9" OFFSET 0::bigint) AS "r70"("c10", "c11", "c12") OFFSET 0) AS "r69"("c16", "c17", "c18"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_test_tally_f5zcza4f7j is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_test_tally_f5zcza4f7j'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_in_refusal_tally_dqe73ga5wg"("__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[], "__delta_olds_refusal_tally_75ef4vvuv5" "checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_SCAN(r8@r7 check_pulls.__refusal_tally_key_source_store_ax5gsi6iys) NO_GATHER(r8@r7) INDEX_SCAN(r6@r5 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c38", "r5"."c39", "r5"."c40" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c3"::"pg_catalog"."text" AS "c13", "r3"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r3"("c1", "c2", "c3", "c4") UNION SELECT "r4"."c2"::"pg_catalog"."text" AS "c13", "r4"."c1"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_olds_refusal_tally_75ef4vvuv5") AS "r4"("c1", "c2", "c3"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r1"."c15", "r1"."c16", "r6"."refused" FROM "checks"."pull_done" AS "r6" WHERE "r6"."source" = "r1"."c16" AND "r6"."store" = "r1"."c15" AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."store", "r8"."source", "r8"."n" FROM "check_pulls"."__stored_gucp5to4me" AS "r8" WHERE "r8"."store" = "r1"."c15" AND "r8"."source" = "r1"."c16" AND "r8"."n" = "r6"."refused" OFFSET 0) AS "r7"("c32", "c33", "c34")) OFFSET 0) AS "r5"("c38", "c39", "c40")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_refusal_tally_hip4n7vf3k'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_in_refusal_tally_dqe73ga5wg"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_in_test_tally_h2thz43ha6"("__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[], "__delta_olds_test_tally_dua4bttqym" "checks"."__delta_olds_test_tally_dua4bttqym"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_SCAN(r8@r7 check_pulls.__test_tally_key_source_store_xs56fflkae) NO_GATHER(r8@r7) INDEX_SCAN(r6@r5 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c38", "r5"."c39", "r5"."c40" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c3"::"pg_catalog"."text" AS "c13", "r3"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r3"("c1", "c2", "c3", "c4") UNION SELECT "r4"."c2"::"pg_catalog"."text" AS "c13", "r4"."c1"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_olds_test_tally_dua4bttqym") AS "r4"("c1", "c2", "c3"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r1"."c15", "r1"."c16", "r6"."tests" FROM "checks"."pull_done" AS "r6" WHERE "r6"."source" = "r1"."c16" AND "r6"."store" = "r1"."c15" AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."store", "r8"."source", "r8"."n" FROM "check_pulls"."__stored_voznu3dyjc" AS "r8" WHERE "r8"."store" = "r1"."c15" AND "r8"."source" = "r1"."c16" AND "r8"."n" = "r6"."tests" OFFSET 0) AS "r7"("c32", "c33", "c34")) OFFSET 0) AS "r5"("c38", "c39", "c40")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_test_tally_2rx7wyxfhs'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_in_test_tally_h2thz43ha6"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_olds_test_tally_dua4bttqym"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_xvmyrx6k3l"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r3) NO_GATHER(r2) NO_GATHER(r3) NO_GATHER(r4) JOIN_ORDER(r5 r6 r7) NESTED_LOOP_PLAIN(r6) NESTED_LOOP_PLAIN(r7) TID_SCAN(r6) NO_GATHER(r5) NO_GATHER(r6) NO_GATHER(r7)'
AS $$
DECLARE
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[];
  "__delta_olds_refusal_tally_75ef4vvuv5" "checks"."__delta_olds_refusal_tally_75ef4vvuv5"[];
  "__delta_olds_test_tally_dua4bttqym" "checks"."__delta_olds_test_tally_dua4bttqym"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  "__netted" := ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 1::smallint)];
  IF "pg_catalog"."num_nonnulls"("__netted") > 0 THEN SELECT "r1"."__delta_news_pull_done_xmz5haq4bg" FROM "checks"."__judge_log_qdgkuqn4ff" AS "r1" WHERE "r1"."ctid" = "__netted" INTO "__delta_news_pull_done_xmz5haq4bg"; ELSE "__delta_news_pull_done_xmz5haq4bg" := '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]; END IF;
  IF 3::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."source", "r4"."store", "r4"."n")::"checks"."__delta_olds_refusal_tally_75ef4vvuv5"), '{}'::"checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r2" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r3" CROSS JOIN LATERAL "pg_catalog"."unnest"("r3"."__delta_olds_refusal_tally_75ef4vvuv5") AS "r4" WHERE "r3"."ctid" = "r2"."c1" AND "r2"."c2" = 3::smallint INTO "__delta_olds_refusal_tally_75ef4vvuv5"; ELSE "__delta_olds_refusal_tally_75ef4vvuv5" := '{}'::"checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]; END IF;
  IF 5::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."source", "r7"."store", "r7"."n")::"checks"."__delta_olds_test_tally_dua4bttqym"), '{}'::"checks"."__delta_olds_test_tally_dua4bttqym"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r5" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r6" CROSS JOIN LATERAL "pg_catalog"."unnest"("r6"."__delta_olds_test_tally_dua4bttqym") AS "r7" WHERE "r6"."ctid" = "r5"."c1" AND "r5"."c2" = 5::smallint INTO "__delta_olds_test_tally_dua4bttqym"; ELSE "__delta_olds_test_tally_dua4bttqym" := '{}'::"checks"."__delta_olds_test_tally_dua4bttqym"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 OR "pg_catalog"."cardinality"("__delta_olds_refusal_tally_75ef4vvuv5") > 0 THEN PERFORM "checks"."__judge_pull_done_in_refusal_tally_dqe73ga5wg"("__delta_news_pull_done_xmz5haq4bg", "__delta_olds_refusal_tally_75ef4vvuv5"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 OR "pg_catalog"."cardinality"("__delta_olds_test_tally_dua4bttqym") > 0 THEN PERFORM "checks"."__judge_pull_done_in_test_tally_h2thz43ha6"("__delta_news_pull_done_xmz5haq4bg", "__delta_olds_test_tally_dua4bttqym"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_xvmyrx6k3l"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_pull_3wmsavcrqq"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r2) NO_GATHER(r3) NO_GATHER(r5@r4) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", "r3"."__count")::"checks"."__delta_news_pull_cm3zdeusge"), '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_pull_cm3zdeusge") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 0::smallint INTO "__delta_news_pull_cm3zdeusge";
  IF "pg_catalog"."cardinality"("__delta_news_pull_cm3zdeusge") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"checks"."__delta_news_pull_cm3zdeusge"), '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]) FROM (SELECT "r5"."kind", "r5"."registry", "r5"."source", "r5"."store", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_cm3zdeusge") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_pull_cm3zdeusge"; END IF;
  INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r6" ("__of", "__delta_news_pull_cm3zdeusge") VALUES (0::smallint, "__delta_news_pull_cm3zdeusge") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_pull_3wmsavcrqq"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_pull_done_7yorvc7qc5"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r2) NO_GATHER(r3) NO_GATHER(r5@r4) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", "r3"."__count")::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_pull_done_xmz5haq4bg") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 1::smallint INTO "__delta_news_pull_done_xmz5haq4bg";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM (SELECT "r5"."refused", "r5"."source", "r5"."store", "r5"."tests", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_pull_done_xmz5haq4bg"; END IF;
  INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r6" ("__of", "__delta_news_pull_done_xmz5haq4bg") VALUES (1::smallint, "__delta_news_pull_done_xmz5haq4bg") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_pull_done_7yorvc7qc5"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_refusal_tally_czsppbxg33"("__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[], "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r5@r4) NO_GATHER(r4@r3) NO_GATHER(r3@r2) NO_GATHER(r2@r1) JOIN_ORDER(r1 r6) NESTED_LOOP_PLAIN(r6) INDEX_SCAN(r6 check_pulls.__refusal_tally_key_source_store_ax5gsi6iys) NO_GATHER(r1) NO_GATHER(r6) NO_GATHER(r11@r10) NO_GATHER(r10@r9) NO_GATHER(r9@r8) NO_GATHER(r8@r7) NO_GATHER(r7) NO_GATHER(r14@r13) NO_GATHER(r13@r12) NO_GATHER(r12)'
AS $$
BEGIN
  UPDATE "check_pulls"."__stored_gucp5to4me" AS "r6" SET "n" = "r6"."n" + "r1"."c3" FROM (SELECT "r2"."c1", "r2"."c2", "pg_catalog"."sum"("r2"."c3")::bigint FROM (SELECT "r3"."c13", "r3"."c14", "r3"."c15" FROM (SELECT "r4"."c8", "r4"."c9", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT DISTINCT "r5"."c3", "r5"."c5", "r5"."c6", "r5"."c2", "r5"."c1", "r5"."c4" FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r4"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r4"."c8", "r4"."c9") AS "r3"("c13", "c14", "c15") OFFSET 0::bigint) AS "r2"("c1", "c2", "c3") GROUP BY "r2"."c1", "r2"."c2" HAVING "pg_catalog"."sum"("r2"."c3") <> 0::bigint) AS "r1"("c1", "c2", "c3") WHERE "r6"."source" = "r1"."c1" AND "r6"."store" = "r1"."c2" ;
  INSERT INTO "check_pulls"."__stored_gucp5to4me" ("source", "store", "n") SELECT "r7"."c1", "r7"."c2", "r7"."c3" FROM (SELECT "r8"."c1", "r8"."c2", "pg_catalog"."sum"("r8"."c3")::bigint FROM (SELECT "r9"."c13", "r9"."c14", "r9"."c15" FROM (SELECT "r10"."c8", "r10"."c9", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT DISTINCT "r11"."c3", "r11"."c5", "r11"."c6", "r11"."c2", "r11"."c1", "r11"."c4" FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r11"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r10"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r10"."c8", "r10"."c9") AS "r9"("c13", "c14", "c15") OFFSET 0::bigint) AS "r8"("c1", "c2", "c3") GROUP BY "r8"."c1", "r8"."c2" HAVING "pg_catalog"."sum"("r8"."c3") <> 0::bigint) AS "r7"("c1", "c2", "c3") WHERE "r7"."c3" > 0::bigint ON CONFLICT ("store", "source") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_gucp5to4me" ("n", "source", "store") SELECT "r12"."c5", "r12"."c6", "r12"."c7" FROM (SELECT DISTINCT 0::bigint, "r13"."c3", "r13"."c4" FROM (SELECT "r14"."c3", "r14"."c4" FROM "pg_catalog"."unnest"("__delta_news_pull_cm3zdeusge") AS "r14"("c1", "c2", "c3", "c4") OFFSET 0::bigint) AS "r13"("c3", "c4")) AS "r12"("c5", "c6", "c7") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_refusal_tally_czsppbxg33"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_news_refused_record_npdgxuztij"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_test_tally_2oscimxthy"("__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[], "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r5@r4) NO_GATHER(r4@r3) NO_GATHER(r3@r2) NO_GATHER(r2@r1) JOIN_ORDER(r1 r6) NESTED_LOOP_PLAIN(r6) INDEX_SCAN(r6 check_pulls.__test_tally_key_source_store_xs56fflkae) NO_GATHER(r1) NO_GATHER(r6) NO_GATHER(r11@r10) NO_GATHER(r10@r9) NO_GATHER(r9@r8) NO_GATHER(r8@r7) NO_GATHER(r7) NO_GATHER(r14@r13) NO_GATHER(r13@r12) NO_GATHER(r12)'
AS $$
BEGIN
  UPDATE "check_pulls"."__stored_voznu3dyjc" AS "r6" SET "n" = "r6"."n" + "r1"."c3" FROM (SELECT "r2"."c1", "r2"."c2", "pg_catalog"."sum"("r2"."c3")::bigint FROM (SELECT "r3"."c11", "r3"."c12", "r3"."c13" FROM (SELECT "r4"."c6", "r4"."c7", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT DISTINCT "r5"."c3", "r5"."c4", "r5"."c5", "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r5"("c1", "c2", "c3", "c4", "c5")) AS "r4"("c6", "c7", "c8", "c9", "c10") GROUP BY "r4"."c6", "r4"."c7") AS "r3"("c11", "c12", "c13") OFFSET 0::bigint) AS "r2"("c1", "c2", "c3") GROUP BY "r2"."c1", "r2"."c2" HAVING "pg_catalog"."sum"("r2"."c3") <> 0::bigint) AS "r1"("c1", "c2", "c3") WHERE "r6"."source" = "r1"."c1" AND "r6"."store" = "r1"."c2" ;
  INSERT INTO "check_pulls"."__stored_voznu3dyjc" ("source", "store", "n") SELECT "r7"."c1", "r7"."c2", "r7"."c3" FROM (SELECT "r8"."c1", "r8"."c2", "pg_catalog"."sum"("r8"."c3")::bigint FROM (SELECT "r9"."c11", "r9"."c12", "r9"."c13" FROM (SELECT "r10"."c6", "r10"."c7", "pg_catalog"."count"(*)::"checks"."__domain_azhscbpabj" FROM (SELECT DISTINCT "r11"."c3", "r11"."c4", "r11"."c5", "r11"."c1", "r11"."c2" FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r11"("c1", "c2", "c3", "c4", "c5")) AS "r10"("c6", "c7", "c8", "c9", "c10") GROUP BY "r10"."c6", "r10"."c7") AS "r9"("c11", "c12", "c13") OFFSET 0::bigint) AS "r8"("c1", "c2", "c3") GROUP BY "r8"."c1", "r8"."c2" HAVING "pg_catalog"."sum"("r8"."c3") <> 0::bigint) AS "r7"("c1", "c2", "c3") WHERE "r7"."c3" > 0::bigint ON CONFLICT ("store", "source") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_voznu3dyjc" ("n", "source", "store") SELECT "r12"."c5", "r12"."c6", "r12"."c7" FROM (SELECT DISTINCT 0::bigint, "r13"."c3", "r13"."c4" FROM (SELECT "r14"."c3", "r14"."c4" FROM "pg_catalog"."unnest"("__delta_news_pull_cm3zdeusge") AS "r14"("c1", "c2", "c3", "c4") OFFSET 0::bigint) AS "r13"("c3", "c4")) AS "r12"("c5", "c6", "c7") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_test_tally_2oscimxthy"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_orkg5ggswc"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r3) NO_GATHER(r2) NO_GATHER(r3) NO_GATHER(r4) NO_GATHER(r6@r5) NO_GATHER(r5) JOIN_ORDER(r7 r8 r9) NESTED_LOOP_PLAIN(r8) NESTED_LOOP_PLAIN(r9) TID_SCAN(r8) NO_GATHER(r7) NO_GATHER(r8) NO_GATHER(r9) NO_GATHER(r11@r10) NO_GATHER(r10)'
AS $$
DECLARE
  "__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[];
  "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[];
  "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  "__netted" := ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 0::smallint)];
  IF "pg_catalog"."num_nonnulls"("__netted") > 0 THEN SELECT "r1"."__delta_news_pull_cm3zdeusge" FROM "checks"."__judge_log_qdgkuqn4ff" AS "r1" WHERE "r1"."ctid" = "__netted" INTO "__delta_news_pull_cm3zdeusge"; ELSE "__delta_news_pull_cm3zdeusge" := '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]; END IF;
  IF 2::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."digest", "r4"."registry", "r4"."source", "r4"."store", "r4"."test", "r4"."__count")::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r2" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r3" CROSS JOIN LATERAL "pg_catalog"."unnest"("r3"."__delta_news_pull_test_tiglot3yc4") AS "r4" WHERE "r3"."ctid" = "r2"."c1" AND "r2"."c2" = 2::smallint INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4", "r5"."c5", "r5"."c6")::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM (SELECT "r6"."digest", "r6"."registry", "r6"."source", "r6"."store", "r6"."test", "r6"."__count", "pg_catalog"."sum"("r6"."__count") OVER (PARTITION BY "r6"."store", "r6"."source", "r6"."test"), "pg_catalog"."row_number"() OVER (PARTITION BY "r6"."store", "r6"."source", "r6"."test" ORDER BY "r6"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r6") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r5"."c7" > 0::bigint AND "r5"."c8" = 1::bigint INTO "__delta_news_pull_test_tiglot3yc4"; END IF; ELSE "__delta_news_pull_test_tiglot3yc4" := '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]; END IF;
  IF 4::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."digest", "r9"."identifier", "r9"."line", "r9"."reason", "r9"."source", "r9"."store", "r9"."__count")::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r7" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r8" CROSS JOIN LATERAL "pg_catalog"."unnest"("r8"."__delta_news_refused_record_npdgxuztij") AS "r9" WHERE "r8"."ctid" = "r7"."c1" AND "r7"."c2" = 4::smallint INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r10"."c1", "r10"."c2", "r10"."c3", "r10"."c4", "r10"."c5", "r10"."c6", "r10"."c7")::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM (SELECT "r11"."digest", "r11"."identifier", "r11"."line", "r11"."reason", "r11"."source", "r11"."store", "r11"."__count", "pg_catalog"."sum"("r11"."__count") OVER (PARTITION BY "r11"."store", "r11"."source", "r11"."line"), "pg_catalog"."row_number"() OVER (PARTITION BY "r11"."store", "r11"."source", "r11"."line" ORDER BY "r11"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r11") AS "r10"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r10"."c8" > 0::bigint AND "r10"."c9" = 1::bigint INTO "__delta_news_refused_record_npdgxuztij"; END IF; ELSE "__delta_news_refused_record_npdgxuztij" := '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_cm3zdeusge") > 0 OR "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN PERFORM "checks"."__upkeep_refusal_tally_czsppbxg33"("__delta_news_pull_cm3zdeusge", "__delta_news_refused_record_npdgxuztij"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_cm3zdeusge") > 0 OR "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN PERFORM "checks"."__upkeep_test_tally_2oscimxthy"("__delta_news_pull_cm3zdeusge", "__delta_news_pull_test_tiglot3yc4"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_orkg5ggswc"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_ko7s7iu244"("__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[], "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi" "checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r5@r4 checks.__canonical_f_8_dcf_64_f_560_c_90_ea_key_source_ovzbyrvd3r) NO_GATHER(r5@r4) NO_GATHER(r3@r2) NO_GATHER(r9@r8) NO_GATHER(r8@r7) INDEX_ONLY_SCAN(r13@r12 checks.__canonical_f_8_dcf_64_f_560_c_90_ea_key_source_ovzbyrvd3r) NO_GATHER(r13@r12) INDEX_ONLY_SCAN(r11@r10 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r11@r10) JOIN_ORDER(r7@r6 r10@r6) NESTED_LOOP_PLAIN(r10@r6) NO_GATHER(r7@r6) NO_GATHER(r10@r6) NO_GATHER(r1)'
AS $$
BEGIN
  INSERT INTO "checks"."__stored_dfijuakt53" ("source", "store") SELECT "r1"."c45", "r1"."c46" FROM ((SELECT "r2"."c1" AS "c45", "r2"."c2" AS "c46" FROM (SELECT "r3"."c3"::bigint, "r3"."c4"::"pg_catalog"."text" FROM "pg_catalog"."unnest"("__delta_news_pull_cm3zdeusge") AS "r3"("c1", "c2", "c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r5"."source", "r5"."store" FROM "checks"."__stored_ttza7shobl" AS "r5" WHERE "r5"."source" = "r3"."c3" AND "r5"."store" = "r3"."c4" OFFSET 0) AS "r4"("c9", "c10")) OFFSET 0::bigint) AS "r2"("c1", "c2") UNION SELECT "r6"."c1" AS "c45", "r6"."c2" AS "c46" FROM (SELECT "r10"."c37"::bigint, "r10"."c38"::"pg_catalog"."text" FROM (SELECT DISTINCT "r8"."c17", "r8"."c18" FROM (SELECT "r9"."c1", "r9"."c2" FROM "pg_catalog"."unnest"("__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") AS "r9"("c1", "c2") OFFSET 0) AS "r8"("c17", "c18")) AS "r7"("c19", "c20") CROSS JOIN LATERAL (SELECT "r11"."source", "r11"."store" FROM "checks"."pull" AS "r11" WHERE "r11"."source" = "r7"."c19" AND "r11"."store" = "r7"."c20" AND NOT EXISTS (SELECT 1 FROM (SELECT "r13"."source", "r13"."store" FROM "checks"."__stored_ttza7shobl" AS "r13" WHERE "r13"."source" = "r11"."source" AND "r13"."store" = "r11"."store" OFFSET 0) AS "r12"("c33", "c34")) OFFSET 0) AS "r10"("c37", "c38") OFFSET 0::bigint) AS "r6"("c1", "c2"))) AS "r1"("c45", "c46") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_ko7s7iu244"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_lbjk3vnqh6"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v" "checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) NO_GATHER(r3@r2) INDEX_ONLY_SCAN(r8@r7 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r8@r7) NO_GATHER(r7@r6) INDEX_ONLY_SCAN(r10@r9 checks.__canonical_f_8_dcf_64_f_560_c_90_ea_key_source_ovzbyrvd3r) NO_GATHER(r10@r9) INDEX_SCAN(r12@r11 checks.__canonical_3667286_e_2_b_687_ce_5_key_source_store_bpuwnhvutx) NO_GATHER(r12@r11) JOIN_ORDER(r2@r1 r5@r1 r11@r1) NESTED_LOOP_PLAIN(r5@r1) NESTED_LOOP_PLAIN(r11@r1) NO_GATHER(r2@r1) NO_GATHER(r5@r1) NO_GATHER(r11@r1) JOIN_ORDER(r1 r13) NESTED_LOOP_PLAIN(r13) TID_SCAN(r13) NO_GATHER(r1) NO_GATHER(r13)'
AS $$
BEGIN
  DELETE FROM "checks"."__stored_dfijuakt53" AS "r13" USING (SELECT DISTINCT "r11"."ctid" FROM (SELECT DISTINCT "r3"."c5", "r3"."c6" FROM (SELECT "r4"."c1", "r4"."c2" FROM "pg_catalog"."unnest"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") AS "r4"("c1", "c2") OFFSET 0) AS "r3"("c5", "c6")) AS "r2"("c7", "c8") CROSS JOIN LATERAL (SELECT "r2"."c7", "r2"."c8" WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "checks"."pull" AS "r8" WHERE "r8"."source" = "r2"."c7" AND "r8"."store" = "r2"."c8" LIMIT 1) AS "r7"("c18") LIMIT 1) AS "r6"("c22") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "checks"."__stored_ttza7shobl" AS "r10" WHERE "r10"."source" = "r2"."c7" AND "r10"."store" = "r2"."c8" LIMIT 1) AS "r9"("c28"))) OFFSET 0) AS "r5"("c38", "c39") CROSS JOIN LATERAL (SELECT "r12"."ctid", "r12"."source", "r12"."store" FROM "checks"."__stored_dfijuakt53" AS "r12" WHERE "r12"."source" = "r5"."c38" AND "r12"."store" = "r5"."c39" LIMIT 1) AS "r11"("ctid", "source", "store")) AS "r1"("c1") WHERE "r13"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_lbjk3vnqh6"("checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_wjbxqpjwup"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r3) NO_GATHER(r2) NO_GATHER(r3) NO_GATHER(r4) JOIN_ORDER(r5 r6 r7) NESTED_LOOP_PLAIN(r6) NESTED_LOOP_PLAIN(r7) TID_SCAN(r6) NO_GATHER(r5) NO_GATHER(r6) NO_GATHER(r7) NO_GATHER(r9@r8) NO_GATHER(r8) NO_GATHER(r11@r10) NO_GATHER(r10)'
AS $$
DECLARE
  "__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[];
  "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v" "checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[];
  "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi" "checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  "__netted" := ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 0::smallint)];
  IF "pg_catalog"."num_nonnulls"("__netted") > 0 THEN SELECT "r1"."__delta_news_pull_cm3zdeusge" FROM "checks"."__judge_log_qdgkuqn4ff" AS "r1" WHERE "r1"."ctid" = "__netted" INTO "__delta_news_pull_cm3zdeusge"; ELSE "__delta_news_pull_cm3zdeusge" := '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]; END IF;
  IF 6::smallint = ANY ("__tags") THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."source", "r4"."store", "r4"."__count")::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"), '{}'::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r2" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r3" CROSS JOIN LATERAL "pg_catalog"."unnest"("r3"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") AS "r4" WHERE "r3"."ctid" = "r2"."c1" AND "r2"."c2" = 6::smallint INTO "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"; SELECT COALESCE("pg_catalog"."array_agg"(("r7"."source", "r7"."store")::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"), '{}'::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r5" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r6" CROSS JOIN LATERAL "pg_catalog"."unnest"("r6"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") AS "r7" WHERE "r6"."ctid" = "r5"."c1" AND "r5"."c2" = 6::smallint INTO "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"; IF "pg_catalog"."cardinality"("__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r8"."c1", "r8"."c2")::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"), '{}'::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]) FROM (SELECT "r9"."source", "r9"."store", "pg_catalog"."sum"("r9"."__count") OVER (PARTITION BY "r9"."store", "r9"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r9"."store", "r9"."source" ORDER BY "r9"."__count") FROM "pg_catalog"."unnest"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") AS "r9") AS "r8"("c1", "c2", "c3", "c4") WHERE "r8"."c3" < 0::bigint AND "r8"."c4" = 1::bigint INTO "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"; END IF; IF "pg_catalog"."cardinality"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r10"."c1", "r10"."c2", "r10"."c3")::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"), '{}'::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) FROM (SELECT "r11"."source", "r11"."store", "r11"."__count", "pg_catalog"."sum"("r11"."__count") OVER (PARTITION BY "r11"."store", "r11"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r11"."store", "r11"."source" ORDER BY "r11"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") AS "r11") AS "r10"("c1", "c2", "c3", "c4", "c5") WHERE "r10"."c4" > 0::bigint AND "r10"."c5" = 1::bigint INTO "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"; END IF; ELSE "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v" := '{}'::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]; "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi" := '{}'::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") > 0 THEN PERFORM "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_lbjk3vnqh6"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_cm3zdeusge") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") > 0 THEN PERFORM "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_ko7s7iu244"("__delta_news_pull_cm3zdeusge", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_wjbxqpjwup"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_f_8_dcf_64_f_560_c_90_ea_dvfpyyboo2"("__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r3) NO_GATHER(r3@r2) INDEX_SCAN(r9@r8 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r9@r8) JOIN_ORDER(r7@r6 r8@r6) NESTED_LOOP_PLAIN(r8@r6) NO_GATHER(r7@r6) NO_GATHER(r8@r6) INDEX_SCAN(r13@r12 checks.__pull_pk_n7ucsbbm5f) NO_GATHER(r13@r12) JOIN_ORDER(r11@r10 r12@r10) NESTED_LOOP_PLAIN(r12@r10) NO_GATHER(r11@r10) NO_GATHER(r12@r10) NO_GATHER(r5@r1) NO_GATHER(r1)'
AS $$
BEGIN
  INSERT INTO "checks"."__stored_ttza7shobl" ("source", "store") SELECT "r1"."c1", "r1"."c2" FROM (WITH "r2"("c9", "c10") AS MATERIALIZED (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c7", "c8")) SELECT "r5"."c49", "r5"."c50" FROM ((SELECT "r6"."c1" AS "c49", "r6"."c2" AS "c50" FROM (SELECT "r8"."c22", "r8"."c23" FROM "r2" AS "r7" CROSS JOIN LATERAL (SELECT "r9"."source", "r9"."store" FROM "checks"."pull" AS "r9" WHERE "r9"."kind" = 2::smallint AND "r9"."source" = "r7"."c9" AND "r9"."store" = "r7"."c10" OFFSET 0) AS "r8"("c22", "c23") OFFSET 0::bigint) AS "r6"("c1", "c2") UNION SELECT "r10"."c1" AS "c49", "r10"."c2" AS "c50" FROM (SELECT "r12"."c41", "r12"."c42" FROM "r2" AS "r11" CROSS JOIN LATERAL (SELECT "r13"."source", "r13"."store" FROM "checks"."pull" AS "r13" WHERE "r13"."kind" = 1::smallint AND "r13"."source" = "r11"."c9" AND "r13"."store" = "r11"."c10" OFFSET 0) AS "r12"("c41", "c42") OFFSET 0::bigint) AS "r10"("c1", "c2"))) AS "r5"("c49", "c50")) AS "r1"("c1", "c2") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_f_8_dcf_64_f_560_c_90_ea_dvfpyyboo2"("checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_okxnv2ohdd"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  "__netted" := ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 1::smallint)];
  IF "pg_catalog"."num_nonnulls"("__netted") > 0 THEN SELECT "r1"."__delta_news_pull_done_xmz5haq4bg" FROM "checks"."__judge_log_qdgkuqn4ff" AS "r1" WHERE "r1"."ctid" = "__netted" INTO "__delta_news_pull_done_xmz5haq4bg"; ELSE "__delta_news_pull_done_xmz5haq4bg" := '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN PERFORM "checks"."__upkeep_canonical_f_8_dcf_64_f_560_c_90_ea_dvfpyyboo2"("__delta_news_pull_done_xmz5haq4bg"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_okxnv2ohdd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r6@r5) NO_GATHER(r6@r5) JOIN_ORDER(r8@r7 r9@r7) NESTED_LOOP_PLAIN(r9@r7) TID_SCAN(r9@r7) NO_GATHER(r8@r7) NO_GATHER(r9@r7) NO_GATHER(r10) NO_GATHER(r11) JOIN_ORDER(r15@r14 r16@r14 r17@r14) NESTED_LOOP_PLAIN(r16@r14) NESTED_LOOP_PLAIN(r17@r14) TID_SCAN(r16@r14) NO_GATHER(r15@r14) NO_GATHER(r16@r14) NO_GATHER(r17@r14) NO_GATHER(r14@r13) NO_GATHER(r13@r12) NO_GATHER(r12) NO_GATHER(r18) TID_SCAN(r22@r21) NO_GATHER(r22@r21) JOIN_ORDER(r24@r23 r25@r23) NESTED_LOOP_PLAIN(r25@r23) TID_SCAN(r25@r23) NO_GATHER(r24@r23) NO_GATHER(r25@r23) NO_GATHER(r26) NO_GATHER(r27) NO_GATHER(r28) NO_GATHER(r29) JOIN_ORDER(r30 r31) NESTED_LOOP_PLAIN(r31) TID_SCAN(r31) NO_GATHER(r30) NO_GATHER(r31)'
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
  "__netted_tids" "pg_catalog"."tid"[];
  "__netted_tags" smallint[];
  "__netted" "pg_catalog"."tid";
BEGIN
  "__due" := '{}'::smallint[];
  "__netted_tids" := '{}'::"pg_catalog"."tid"[];
  "__netted_tags" := '{}'::smallint[];
  INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r1" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r1"."ctid", "r1"."__last" INTO "__slot", "__head";
  IF "pg_catalog"."num_nonnulls"("__head") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r2" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r2"."__last") = 0 RETURNING "r2"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r3" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__head") RETURNING "r3"."ctid" INTO "__slot"; END IF;
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r4"("c1", "c2", "c3") AS ( SELECT "r5"."c1" AS "c1", "r5"."c2" AS "c2", "r5"."c3" AS "c3" FROM (SELECT "r6"."ctid", "r6"."__of", "r6"."__prev" FROM "checks"."__judge_log_qdgkuqn4ff" AS "r6" WHERE "r6"."ctid" = "__head" AND "pg_catalog"."num_nonnulls"("__head") > 0 OFFSET 0::bigint) AS "r5"("c1", "c2", "c3") UNION ALL SELECT "r7"."c1" AS "c1", "r7"."c2" AS "c2", "r7"."c3" AS "c3" FROM (SELECT "r9"."ctid", "r9"."__of", "r9"."__prev" FROM "r4" AS "r8" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r9" WHERE "r9"."ctid" = "r8"."c3" AND "pg_catalog"."num_nonnulls"("r8"."c3") > 0 OFFSET 0::bigint) AS "r7"("c1", "c2", "c3") ) SELECT COALESCE("pg_catalog"."array_agg"("r10"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c2"), '{}'::smallint[]) FROM "r4" AS "r10" INTO "__tids", "__tags";
  FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r11"("c1") LOOP IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{0,2}'::smallint[]; SELECT "checks"."__judge_net_pull_3wmsavcrqq"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 0::smallint || "__netted_tags"; ELSE IF "__tag" < 2::smallint THEN "__due" := "__due" || '{1,3}'::smallint[]; SELECT "checks"."__judge_net_pull_done_7yorvc7qc5"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 1::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; ELSE IF "__tag" < 6::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; END LOOP;
  "__seen" := "__head";
  PERFORM "r12"."c4" FROM (SELECT "checks"."__borrow"("pg_catalog"."array_agg"("r13"."c1" ORDER BY "r13"."c1"), "pg_catalog"."array_agg"("r13"."c2" ORDER BY "r13"."c1"))::"pg_catalog"."text", "r13"."c3" FROM (SELECT "r14"."c1", "pg_catalog"."bool_or"("r14"."c2"), true FROM (SELECT "r17"."c1", true FROM "pg_catalog"."unnest"("__tids") AS "r15"("c1") CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r16" CROSS JOIN LATERAL "pg_catalog"."unnest"("r16"."__locks") AS "r17"("c1") WHERE "r16"."ctid" = "r15"."c1" OFFSET 0::bigint) AS "r14"("c1", "c2") GROUP BY "r14"."c1") AS "r13"("c1", "c2", "c3") GROUP BY "r13"."c3") AS "r12"("c4", "c3");
  FOR "__part" IN SELECT DISTINCT "r18"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r18"("c1") WHERE "r18"."c1" >= 0::smallint AND "r18"."c1" < 2::smallint ORDER BY "r18"."c1" LOOP IF "__part" < 1::smallint THEN PERFORM "checks"."__judge_pull_orkg5ggswc"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "checks"."__judge_pull_done_okxnv2ohdd"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END LOOP;
  INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r19" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r19"."ctid", "r19"."__last" INTO "__slot", "__head";
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r20"("c1", "c2", "c3") AS ( SELECT "r21"."c1" AS "c1", "r21"."c2" AS "c2", "r21"."c3" AS "c3" FROM (SELECT "r22"."ctid", "r22"."__of", "r22"."__prev" FROM "checks"."__judge_log_qdgkuqn4ff" AS "r22" WHERE "r22"."ctid" = "__head" AND "__head" <> "__seen" OFFSET 0::bigint) AS "r21"("c1", "c2", "c3") UNION ALL SELECT "r23"."c1" AS "c1", "r23"."c2" AS "c2", "r23"."c3" AS "c3" FROM (SELECT "r25"."ctid", "r25"."__of", "r25"."__prev" FROM "r20" AS "r24" CROSS JOIN "checks"."__judge_log_qdgkuqn4ff" AS "r25" WHERE "r25"."ctid" = "r24"."c3" AND "r24"."c3" <> "__seen" OFFSET 0::bigint) AS "r23"("c1", "c2", "c3") ) SELECT COALESCE("pg_catalog"."array_agg"("r26"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r26"."c2"), '{}'::smallint[]) FROM "r20" AS "r26" INTO "__walked_tids", "__walked_tags";
  "__tids" := "__tids" || "__walked_tids";
  "__tags" := "__tags" || "__walked_tags";
  FOR "__tag" IN SELECT DISTINCT "r27"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked_tags") AS "r27"("c1") LOOP IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{0,2}'::smallint[]; SELECT "checks"."__judge_net_pull_3wmsavcrqq"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 0::smallint || "__netted_tags"; ELSE IF "__tag" < 2::smallint THEN "__due" := "__due" || '{1,3}'::smallint[]; SELECT "checks"."__judge_net_pull_done_7yorvc7qc5"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 1::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; ELSE IF "__tag" < 6::smallint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{2}'::smallint[]; END IF; END IF; END IF; END LOOP;
  "__seen" := "__head";
  FOR "__part" IN SELECT DISTINCT "r28"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r28"("c1") WHERE "r28"."c1" >= 2::smallint AND "r28"."c1" < 3::smallint ORDER BY "r28"."c1" LOOP PERFORM "checks"."__judge_pull_wjbxqpjwup"("__tids", "__tags", "__netted_tids", "__netted_tags"); END LOOP;
  FOR "__part" IN SELECT DISTINCT "r29"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r29"("c1") WHERE "r29"."c1" >= 3::smallint AND "r29"."c1" < 4::smallint ORDER BY "r29"."c1" LOOP PERFORM "checks"."__judge_pull_done_xvmyrx6k3l"("__tids", "__tags", "__netted_tids", "__netted_tags"); END LOOP;
  DELETE FROM "checks"."__judge_log_qdgkuqn4ff" AS "r31" USING "pg_catalog"."unnest"("__tids" || "__netted_tids" || "__slot") AS "r30"("c1") WHERE "r31"."ctid" = "r30"."c1" ;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_log_qdgkuqn4ff" (
  "__xact" pg_catalog.xid8,
  "__moved" boolean,
  "__last" pg_catalog.tid,
  "__prev" pg_catalog.tid,
  "__of" smallint,
  "__locks" pg_catalog.int8[],
  "__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[],
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[],
  "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[],
  "__delta_olds_refusal_tally_75ef4vvuv5" "checks"."__delta_olds_refusal_tally_75ef4vvuv5"[],
  "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[],
  "__delta_olds_test_tally_dua4bttqym" "checks"."__delta_olds_test_tally_dua4bttqym"[],
  "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v" "checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[],
  "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi" "checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[],
  CONSTRAINT "__judge_slot_yoll4xcemx" UNIQUE ("__xact", "__moved")
);

REVOKE ALL ON TABLE "checks"."__judge_log_qdgkuqn4ff" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "checks"."__judge_log_qdgkuqn4ff"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW WHEN ("pg_catalog"."num_nonnulls"(NEW."__xact", NEW."__of") = 2)
  EXECUTE FUNCTION "checks"."__judge"();

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_urc7ifqg55"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) NO_GATHER(r3@r2) NO_GATHER(r2) TID_SCAN(r6) NO_GATHER(r6) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) JOIN_ORDER(r12 r13) HASH_JOIN(r13) NO_GATHER(r12) NO_GATHER(r13) NO_GATHER(r15@r14) NO_GATHER(r14) TID_SCAN(r18) NO_GATHER(r18) NO_GATHER(r22) NO_GATHER(r24@r23) NO_GATHER(r23) TID_SCAN(r27) NO_GATHER(r27)'
AS $$
DECLARE
  "__delta_news_pull_cm3zdeusge" "checks"."__delta_news_pull_cm3zdeusge"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_pull_cm3zdeusge"), '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]) FROM "news" AS "r1" INTO "__delta_news_pull_cm3zdeusge"; IF "pg_catalog"."cardinality"("__delta_news_pull_cm3zdeusge") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r3"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r3"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_cm3zdeusge") AS "r3") AS "r2"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r4" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r5" ("__prev", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("__head", 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r8" ("__prev", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("__head", 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r10"."kind", "r10"."registry", "r10"."source", "r10"."store", 1::smallint)::"checks"."__delta_news_pull_cm3zdeusge"), '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]) FROM "news" AS "r10" WHERE NOT EXISTS (SELECT FROM "olds" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source") INTO "__delta_news_pull_cm3zdeusge"; SELECT "__delta_news_pull_cm3zdeusge" || COALESCE("pg_catalog"."array_agg"(("r12"."kind", "r12"."registry", "r12"."source", "r12"."store", (-1)::smallint)::"checks"."__delta_news_pull_cm3zdeusge"), '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]) FROM "olds" AS "r12" WHERE NOT EXISTS (SELECT FROM "news" AS "r13" WHERE "r13"."store" = "r12"."store" AND "r13"."source" = "r12"."source") INTO "__delta_news_pull_cm3zdeusge"; IF "pg_catalog"."cardinality"("__delta_news_pull_cm3zdeusge") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r14"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r15"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r15"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_cm3zdeusge") AS "r15") AS "r14"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r16" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r16"."__last") > 0 RETURNING "r16"."ctid", "r16"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r17" ("__prev", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("__head", 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") RETURNING "r17"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r18" SET "__last" = "__row" WHERE "r18"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r19" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r19"."__last") = 0 RETURNING "r19"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r20" ("__prev", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("__head", 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") RETURNING "r20"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r21" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r22"."kind", "r22"."registry", "r22"."source", "r22"."store", (-1)::smallint)::"checks"."__delta_news_pull_cm3zdeusge"), '{}'::"checks"."__delta_news_pull_cm3zdeusge"[]) FROM "olds" AS "r22" INTO "__delta_news_pull_cm3zdeusge"; IF "pg_catalog"."cardinality"("__delta_news_pull_cm3zdeusge") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r23"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r24"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r24"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_cm3zdeusge") AS "r24") AS "r23"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r25" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r25"."__last") > 0 RETURNING "r25"."ctid", "r25"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r26" ("__prev", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("__head", 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") RETURNING "r26"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r27" SET "__last" = "__row" WHERE "r27"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r28" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r28"."__last") = 0 RETURNING "r28"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r29" ("__prev", "__of", "__locks", "__delta_news_pull_cm3zdeusge") VALUES ("__head", 0::smallint, "__locks", "__delta_news_pull_cm3zdeusge") RETURNING "r29"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r30" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_urc7ifqg55"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_done_mevwshopam"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) NO_GATHER(r3@r2) NO_GATHER(r2) TID_SCAN(r6) NO_GATHER(r6) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) JOIN_ORDER(r12 r13) HASH_JOIN(r13) NO_GATHER(r12) NO_GATHER(r13) NO_GATHER(r15@r14) NO_GATHER(r14) TID_SCAN(r18) NO_GATHER(r18) NO_GATHER(r22) NO_GATHER(r24@r23) NO_GATHER(r23) TID_SCAN(r27) NO_GATHER(r27)'
AS $$
DECLARE
  "__delta_news_pull_done_xmz5haq4bg" "checks"."__delta_news_pull_done_xmz5haq4bg"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "news" AS "r1" INTO "__delta_news_pull_done_xmz5haq4bg"; IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r3"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r3"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r3") AS "r2"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r4" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r5" ("__prev", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r8" ("__prev", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r10"."refused", "r10"."source", "r10"."store", "r10"."tests", 1::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "news" AS "r10" WHERE NOT EXISTS (SELECT FROM "olds" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source" AND "r11"."refused" = "r10"."refused" AND "r11"."tests" = "r10"."tests") INTO "__delta_news_pull_done_xmz5haq4bg"; SELECT "__delta_news_pull_done_xmz5haq4bg" || COALESCE("pg_catalog"."array_agg"(("r12"."refused", "r12"."source", "r12"."store", "r12"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "olds" AS "r12" WHERE NOT EXISTS (SELECT FROM "news" AS "r13" WHERE "r13"."store" = "r12"."store" AND "r13"."source" = "r12"."source" AND "r13"."refused" = "r12"."refused" AND "r13"."tests" = "r12"."tests") INTO "__delta_news_pull_done_xmz5haq4bg"; IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r14"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r15"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r15"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r15") AS "r14"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r16" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r16"."__last") > 0 RETURNING "r16"."ctid", "r16"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r17" ("__prev", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") RETURNING "r17"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r18" SET "__last" = "__row" WHERE "r18"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r19" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r19"."__last") = 0 RETURNING "r19"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r20" ("__prev", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") RETURNING "r20"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r21" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r22"."refused", "r22"."source", "r22"."store", "r22"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_xmz5haq4bg"), '{}'::"checks"."__delta_news_pull_done_xmz5haq4bg"[]) FROM "olds" AS "r22" INTO "__delta_news_pull_done_xmz5haq4bg"; IF "pg_catalog"."cardinality"("__delta_news_pull_done_xmz5haq4bg") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r23"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r24"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r24"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_done_xmz5haq4bg") AS "r24") AS "r23"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r25" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r25"."__last") > 0 RETURNING "r25"."ctid", "r25"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r26" ("__prev", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") RETURNING "r26"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r27" SET "__last" = "__row" WHERE "r27"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r28" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r28"."__last") = 0 RETURNING "r28"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r29" ("__prev", "__of", "__locks", "__delta_news_pull_done_xmz5haq4bg") VALUES ("__head", 1::smallint, "__locks", "__delta_news_pull_done_xmz5haq4bg") RETURNING "r29"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r30" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_done_mevwshopam"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) NO_GATHER(r3@r2) NO_GATHER(r2) TID_SCAN(r6) NO_GATHER(r6) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) JOIN_ORDER(r12 r13) HASH_JOIN(r13) NO_GATHER(r12) NO_GATHER(r13) NO_GATHER(r15@r14) NO_GATHER(r14) TID_SCAN(r18) NO_GATHER(r18) NO_GATHER(r22) NO_GATHER(r24@r23) NO_GATHER(r23) TID_SCAN(r27) NO_GATHER(r27)'
AS $$
DECLARE
  "__delta_news_pull_test_tiglot3yc4" "checks"."__delta_news_pull_test_tiglot3yc4"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "news" AS "r1" INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r3"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r3"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r3") AS "r2"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r4" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r5" ("__prev", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r8" ("__prev", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r10"."digest", "r10"."registry", "r10"."source", "r10"."store", "r10"."test", 1::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "news" AS "r10" WHERE NOT EXISTS (SELECT FROM "olds" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source" AND "r11"."test" = "r10"."test") INTO "__delta_news_pull_test_tiglot3yc4"; SELECT "__delta_news_pull_test_tiglot3yc4" || COALESCE("pg_catalog"."array_agg"(("r12"."digest", "r12"."registry", "r12"."source", "r12"."store", "r12"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "olds" AS "r12" WHERE NOT EXISTS (SELECT FROM "news" AS "r13" WHERE "r13"."store" = "r12"."store" AND "r13"."source" = "r12"."source" AND "r13"."test" = "r12"."test") INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r14"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r15"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r15"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r15") AS "r14"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r16" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r16"."__last") > 0 RETURNING "r16"."ctid", "r16"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r17" ("__prev", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") RETURNING "r17"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r18" SET "__last" = "__row" WHERE "r18"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r19" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r19"."__last") = 0 RETURNING "r19"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r20" ("__prev", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") RETURNING "r20"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r21" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r22"."digest", "r22"."registry", "r22"."source", "r22"."store", "r22"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_tiglot3yc4"), '{}'::"checks"."__delta_news_pull_test_tiglot3yc4"[]) FROM "olds" AS "r22" INTO "__delta_news_pull_test_tiglot3yc4"; IF "pg_catalog"."cardinality"("__delta_news_pull_test_tiglot3yc4") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r23"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r24"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r24"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_pull_test_tiglot3yc4") AS "r24") AS "r23"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r25" ("__xact", "__moved", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r25"."__last") > 0 RETURNING "r25"."ctid", "r25"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r26" ("__prev", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") RETURNING "r26"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r27" SET "__last" = "__row" WHERE "r27"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r28" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r28"."__last") = 0 RETURNING "r28"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r29" ("__prev", "__of", "__locks", "__delta_news_pull_test_tiglot3yc4") VALUES ("__head", 2::smallint, "__locks", "__delta_news_pull_test_tiglot3yc4") RETURNING "r29"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r30" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refusal_tally_k4vu7kwnn3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) NO_GATHER(r1) NO_GATHER(r2) TID_SCAN(r5) NO_GATHER(r5) NO_GATHER(r9) TID_SCAN(r12) NO_GATHER(r12)'
AS $$
DECLARE
  "__delta_olds_refusal_tally_75ef4vvuv5" "checks"."__delta_olds_refusal_tally_75ef4vvuv5"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
BEGIN
  IF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", "r1"."n")::"checks"."__delta_olds_refusal_tally_75ef4vvuv5"), '{}'::"checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "__delta_olds_refusal_tally_75ef4vvuv5"; IF "pg_catalog"."cardinality"("__delta_olds_refusal_tally_75ef4vvuv5") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r3" ("__xact", "__moved", "__of", "__delta_olds_refusal_tally_75ef4vvuv5") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__delta_olds_refusal_tally_75ef4vvuv5") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r4" ("__prev", "__of", "__delta_olds_refusal_tally_75ef4vvuv5") VALUES ("__head", 3::smallint, "__delta_olds_refusal_tally_75ef4vvuv5") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r7" ("__prev", "__of", "__delta_olds_refusal_tally_75ef4vvuv5") VALUES ("__head", 3::smallint, "__delta_olds_refusal_tally_75ef4vvuv5") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."source", "r9"."store", "r9"."n")::"checks"."__delta_olds_refusal_tally_75ef4vvuv5"), '{}'::"checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]) FROM "olds" AS "r9" INTO "__delta_olds_refusal_tally_75ef4vvuv5"; IF "pg_catalog"."cardinality"("__delta_olds_refusal_tally_75ef4vvuv5") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r10" ("__xact", "__moved", "__of", "__delta_olds_refusal_tally_75ef4vvuv5") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__delta_olds_refusal_tally_75ef4vvuv5") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r10"."__last") > 0 RETURNING "r10"."ctid", "r10"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r11" ("__prev", "__of", "__delta_olds_refusal_tally_75ef4vvuv5") VALUES ("__head", 3::smallint, "__delta_olds_refusal_tally_75ef4vvuv5") RETURNING "r11"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r12" SET "__last" = "__row" WHERE "r12"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r13" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r13"."__last") = 0 RETURNING "r13"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r14" ("__prev", "__of", "__delta_olds_refusal_tally_75ef4vvuv5") VALUES ("__head", 3::smallint, "__delta_olds_refusal_tally_75ef4vvuv5") RETURNING "r14"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r15" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refusal_tally_k4vu7kwnn3"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) NO_GATHER(r3@r2) NO_GATHER(r2) TID_SCAN(r6) NO_GATHER(r6) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) JOIN_ORDER(r12 r13) HASH_JOIN(r13) NO_GATHER(r12) NO_GATHER(r13) NO_GATHER(r15@r14) NO_GATHER(r14) TID_SCAN(r18) NO_GATHER(r18) NO_GATHER(r22) NO_GATHER(r24@r23) NO_GATHER(r23) TID_SCAN(r27) NO_GATHER(r27)'
AS $$
DECLARE
  "__delta_news_refused_record_npdgxuztij" "checks"."__delta_news_refused_record_npdgxuztij"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "news" AS "r1" INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r2"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r3"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r3"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r3"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r3") AS "r2"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r4" ("__xact", "__moved", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r5" ("__prev", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r8" ("__prev", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r10"."digest", "r10"."identifier", "r10"."line", "r10"."reason", "r10"."source", "r10"."store", 1::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "news" AS "r10" WHERE NOT EXISTS (SELECT FROM "olds" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source" AND "r11"."line" = "r10"."line") INTO "__delta_news_refused_record_npdgxuztij"; SELECT "__delta_news_refused_record_npdgxuztij" || COALESCE("pg_catalog"."array_agg"(("r12"."digest", "r12"."identifier", "r12"."line", "r12"."reason", "r12"."source", "r12"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "olds" AS "r12" WHERE NOT EXISTS (SELECT FROM "news" AS "r13" WHERE "r13"."store" = "r12"."store" AND "r13"."source" = "r12"."source" AND "r13"."line" = "r12"."line") INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r14"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r15"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r15"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r15"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r15") AS "r14"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r16" ("__xact", "__moved", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r16"."__last") > 0 RETURNING "r16"."ctid", "r16"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r17" ("__prev", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") RETURNING "r17"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r18" SET "__last" = "__row" WHERE "r18"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r19" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r19"."__last") = 0 RETURNING "r19"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r20" ("__prev", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") RETURNING "r20"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r21" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r22"."digest", "r22"."identifier", "r22"."line", "r22"."reason", "r22"."source", "r22"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_npdgxuztij"), '{}'::"checks"."__delta_news_refused_record_npdgxuztij"[]) FROM "olds" AS "r22" INTO "__delta_news_refused_record_npdgxuztij"; IF "pg_catalog"."cardinality"("__delta_news_refused_record_npdgxuztij") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"("r23"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint << 56 | (('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r24"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r24"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r24"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 7), 'hex'::"pg_catalog"."text"))::bit(56))::bigint FROM "pg_catalog"."unnest"("__delta_news_refused_record_npdgxuztij") AS "r24") AS "r23"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r25" ("__xact", "__moved", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r25"."__last") > 0 RETURNING "r25"."ctid", "r25"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r26" ("__prev", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") RETURNING "r26"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r27" SET "__last" = "__row" WHERE "r27"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r28" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r28"."__last") = 0 RETURNING "r28"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r29" ("__prev", "__of", "__locks", "__delta_news_refused_record_npdgxuztij") VALUES ("__head", 4::smallint, "__locks", "__delta_news_refused_record_npdgxuztij") RETURNING "r29"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r30" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_test_tally_jssznuwx6p"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) NO_GATHER(r1) NO_GATHER(r2) TID_SCAN(r5) NO_GATHER(r5) NO_GATHER(r9) TID_SCAN(r12) NO_GATHER(r12)'
AS $$
DECLARE
  "__delta_olds_test_tally_dua4bttqym" "checks"."__delta_olds_test_tally_dua4bttqym"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
BEGIN
  IF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", "r1"."n")::"checks"."__delta_olds_test_tally_dua4bttqym"), '{}'::"checks"."__delta_olds_test_tally_dua4bttqym"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "__delta_olds_test_tally_dua4bttqym"; IF "pg_catalog"."cardinality"("__delta_olds_test_tally_dua4bttqym") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r3" ("__xact", "__moved", "__of", "__delta_olds_test_tally_dua4bttqym") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__delta_olds_test_tally_dua4bttqym") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r4" ("__prev", "__of", "__delta_olds_test_tally_dua4bttqym") VALUES ("__head", 5::smallint, "__delta_olds_test_tally_dua4bttqym") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r7" ("__prev", "__of", "__delta_olds_test_tally_dua4bttqym") VALUES ("__head", 5::smallint, "__delta_olds_test_tally_dua4bttqym") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."source", "r9"."store", "r9"."n")::"checks"."__delta_olds_test_tally_dua4bttqym"), '{}'::"checks"."__delta_olds_test_tally_dua4bttqym"[]) FROM "olds" AS "r9" INTO "__delta_olds_test_tally_dua4bttqym"; IF "pg_catalog"."cardinality"("__delta_olds_test_tally_dua4bttqym") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r10" ("__xact", "__moved", "__of", "__delta_olds_test_tally_dua4bttqym") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__delta_olds_test_tally_dua4bttqym") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r10"."__last") > 0 RETURNING "r10"."ctid", "r10"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r11" ("__prev", "__of", "__delta_olds_test_tally_dua4bttqym") VALUES ("__head", 5::smallint, "__delta_olds_test_tally_dua4bttqym") RETURNING "r11"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r12" SET "__last" = "__row" WHERE "r12"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r13" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r13"."__last") = 0 RETURNING "r13"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r14" ("__prev", "__of", "__delta_olds_test_tally_dua4bttqym") VALUES ("__head", 5::smallint, "__delta_olds_test_tally_dua4bttqym") RETURNING "r14"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r15" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_test_tally_jssznuwx6p"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_canonical_f_8_dcf_64_f_560_c_90_ea_bsazjfuggk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r1) TID_SCAN(r4) NO_GATHER(r4) JOIN_ORDER(r8 r9) HASH_JOIN(r9) NO_GATHER(r8) NO_GATHER(r9) JOIN_ORDER(r10 r11) HASH_JOIN(r11) NO_GATHER(r10) NO_GATHER(r11) JOIN_ORDER(r12 r13) HASH_JOIN(r13) NO_GATHER(r12) NO_GATHER(r13) TID_SCAN(r16) NO_GATHER(r16) NO_GATHER(r20) NO_GATHER(r21) TID_SCAN(r24) NO_GATHER(r24)'
AS $$
DECLARE
  "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v" "checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[];
  "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi" "checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
BEGIN
  IF TG_OP = 'INSERT'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"), '{}'::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) FROM "news" AS "r1" INTO "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"; IF "pg_catalog"."cardinality"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r2" ("__xact", "__moved", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r2"."__last") > 0 RETURNING "r2"."ctid", "r2"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r3" ("__prev", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") VALUES ("__head", 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") RETURNING "r3"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r4" SET "__last" = "__row" WHERE "r4"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r5" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r5"."__last") = 0 RETURNING "r5"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r6" ("__prev", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") VALUES ("__head", 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") RETURNING "r6"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r7" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'UPDATE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r8"."source", "r8"."store", 1::smallint)::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"), '{}'::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) FROM "news" AS "r8" WHERE NOT EXISTS (SELECT FROM "olds" AS "r9" WHERE "r9"."store" = "r8"."store" AND "r9"."source" = "r8"."source") INTO "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"; SELECT "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v" || COALESCE("pg_catalog"."array_agg"(("r10"."source", "r10"."store", (-1)::smallint)::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"), '{}'::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) FROM "olds" AS "r10" WHERE NOT EXISTS (SELECT FROM "news" AS "r11" WHERE "r11"."store" = "r10"."store" AND "r11"."source" = "r10"."source") INTO "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"; SELECT COALESCE("pg_catalog"."array_agg"(("r12"."source", "r12"."store")::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"), '{}'::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]) FROM "olds" AS "r12" WHERE NOT EXISTS (SELECT FROM "news" AS "r13" WHERE "r13"."store" = "r12"."store" AND "r13"."source" = "r12"."source") INTO "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"; IF "pg_catalog"."cardinality"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r14" ("__xact", "__moved", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r14"."__last") > 0 RETURNING "r14"."ctid", "r14"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r15" ("__prev", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") VALUES ("__head", 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") RETURNING "r15"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r16" SET "__last" = "__row" WHERE "r16"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r17" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r17"."__last") = 0 RETURNING "r17"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r18" ("__prev", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") VALUES ("__head", 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") RETURNING "r18"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r19" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN SELECT COALESCE("pg_catalog"."array_agg"(("r20"."source", "r20"."store", (-1)::smallint)::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"), '{}'::"checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) FROM "olds" AS "r20" INTO "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"; SELECT COALESCE("pg_catalog"."array_agg"(("r21"."source", "r21"."store")::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"), '{}'::"checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]) FROM "olds" AS "r21" INTO "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"; IF "pg_catalog"."cardinality"("__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r22" ("__xact", "__moved", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r22"."__last") > 0 RETURNING "r22"."ctid", "r22"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r23" ("__prev", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") VALUES ("__head", 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") RETURNING "r23"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_qdgkuqn4ff" AS "r24" SET "__last" = "__row" WHERE "r24"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r25" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r25"."__last") = 0 RETURNING "r25"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r26" ("__prev", "__of", "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") VALUES ("__head", 6::smallint, "__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v", "__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi") RETURNING "r26"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_qdgkuqn4ff" AS "r27" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_canonical_f_8_dcf_64_f_560_c_90_ea_bsazjfuggk"() FROM PUBLIC;

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "check_pulls"."__stored_gucp5to4me"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refusal_tally_k4vu7kwnn3"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "check_pulls"."__stored_gucp5to4me"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refusal_tally_k4vu7kwnn3"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "check_pulls"."__stored_voznu3dyjc"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_test_tally_jssznuwx6p"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "check_pulls"."__stored_voznu3dyjc"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_test_tally_jssznuwx6p"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_urc7ifqg55"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_urc7ifqg55"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_urc7ifqg55"();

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

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."__stored_ttza7shobl"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_canonical_f_8_dcf_64_f_560_c_90_ea_bsazjfuggk"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."__stored_ttza7shobl"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_canonical_f_8_dcf_64_f_560_c_90_ea_bsazjfuggk"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."__stored_ttza7shobl"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_canonical_f_8_dcf_64_f_560_c_90_ea_bsazjfuggk"();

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
  PERFORM 1 FROM (SELECT "r1"."store", "r1"."source", "r1"."refused" FROM "checks"."pull_done" AS "r1" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r3"."store", "r3"."source", "r3"."n" FROM "check_pulls"."__stored_gucp5to4me" AS "r3" WHERE "r3"."store" = "r1"."store" AND "r3"."source" = "r1"."source" AND "r3"."n" = "r1"."refused" OFFSET 0) AS "r2"("c16", "c17", "c18"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_refusal_tally_ak7lc2vgfi is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_refusal_tally_ak7lc2vgfi'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __pull_done_in_test_tally_f5zcza4f7j.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."store", "r4"."source", "r4"."tests" FROM "checks"."pull_done" AS "r4" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r6"."store", "r6"."source", "r6"."n" FROM "check_pulls"."__stored_voznu3dyjc" AS "r6" WHERE "r6"."store" = "r4"."store" AND "r6"."source" = "r4"."source" AND "r6"."n" = "r4"."tests" OFFSET 0) AS "r5"("c16", "c17", "c18"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_test_tally_f5zcza4f7j is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_test_tally_f5zcza4f7j'::"pg_catalog"."text"; END IF;
END
$$;

COMMENT ON FUNCTION "checks"."__judge_pull_done_in_refusal_tally_dqe73ga5wg"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_olds_refusal_tally_75ef4vvuv5"[]) IS 'the rule judge''s block of rule PullDone(store, source, refused) in RefusalTally(store, source, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_pull_done_in_test_tally_h2thz43ha6"("checks"."__delta_news_pull_done_xmz5haq4bg"[], "checks"."__delta_olds_test_tally_dua4bttqym"[]) IS 'the rule judge''s block of rule PullDone(store, source, tests) in TestTally(store, source, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_pull_done_xvmyrx6k3l"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of PullDone and the relations its rules join it to';

COMMENT ON FUNCTION "checks"."__judge_net_pull_3wmsavcrqq"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Pull the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_pull_done_7yorvc7qc5"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of PullDone the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__upkeep_refusal_tally_czsppbxg33"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_news_refused_record_npdgxuztij"[]) IS 'the rule judge''s upkeep of stored relation RefusalTally';

COMMENT ON FUNCTION "checks"."__upkeep_test_tally_2oscimxthy"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_news_pull_test_tiglot3yc4"[]) IS 'the rule judge''s upkeep of stored relation TestTally';

COMMENT ON FUNCTION "checks"."__judge_pull_orkg5ggswc"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of Pull and the relations they read beside it';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_ko7s7iu244"("checks"."__delta_news_pull_cm3zdeusge"[], "checks"."__delta_olds_canonical_f_8_dcf_64_f_560_c_90_ea_266t56drmi"[]) IS 'the rule judge''s upkeep of stored relation __canonical_3667286e2b687ce5: the facts a write gains';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_3667286_e_2_b_687_ce_5_lbjk3vnqh6"("checks"."__delta_news_canonical_f_8_dcf_64_f_560_c_90_ea_dez3juoi6v"[]) IS 'the rule judge''s upkeep of stored relation __canonical_3667286e2b687ce5: the facts a write withdraws';

COMMENT ON FUNCTION "checks"."__judge_pull_wjbxqpjwup"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of Pull and the relations they read beside it';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_f_8_dcf_64_f_560_c_90_ea_dvfpyyboo2"("checks"."__delta_news_pull_done_xmz5haq4bg"[]) IS 'the rule judge''s upkeep of stored relation __canonical_f8dcf64f560c90ea: the facts a write gains';

COMMENT ON FUNCTION "checks"."__judge_pull_done_okxnv2ohdd"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of PullDone and the relations they read beside it';

COMMENT ON TABLE "checks"."__judge_log_qdgkuqn4ff" IS 'the rule judge''s log of schema Checks';

COMMENT ON CONSTRAINT "__judge_slot_yoll4xcemx" ON "checks"."__judge_log_qdgkuqn4ff" IS 'the slot of the rule judge''s log of schema Checks';

COMMENT ON FUNCTION "checks"."__capture_pull_urc7ifqg55"() IS 'rule capture of Pull';

COMMENT ON FUNCTION "checks"."__capture_pull_done_mevwshopam"() IS 'rule capture of PullDone';

COMMENT ON FUNCTION "checks"."__capture_pull_test_vxmcgrrqmc"() IS 'rule capture of PullTest';

COMMENT ON FUNCTION "checks"."__capture_refusal_tally_k4vu7kwnn3"() IS 'rule capture of RefusalTally';

COMMENT ON FUNCTION "checks"."__capture_refused_record_txwsmzhkwk"() IS 'rule capture of RefusedRecord';

COMMENT ON FUNCTION "checks"."__capture_test_tally_jssznuwx6p"() IS 'rule capture of TestTally';

COMMENT ON FUNCTION "checks"."__capture_canonical_f_8_dcf_64_f_560_c_90_ea_bsazjfuggk"() IS 'rule capture of __canonical_f8dcf64f560c90ea';

COMMENT ON FUNCTION "checks"."__immutable_pull_ahi7lf2aks"() IS 'immutability guard of Pull';

COMMENT ON FUNCTION "checks"."__immutable_pull_done_tx33nol6xg"() IS 'immutability guard of PullDone';

COMMENT ON FUNCTION "checks"."__immutable_pull_test_zfiscu4sur"() IS 'immutability guard of PullTest';

COMMENT ON FUNCTION "checks"."__immutable_ran_57buvbbo56"() IS 'immutability guard of Ran';

COMMENT ON FUNCTION "checks"."__immutable_refusal_sj56uxdaao"() IS 'immutability guard of Refusal';

COMMENT ON FUNCTION "checks"."__immutable_refused_record_mmc332er2k"() IS 'immutability guard of RefusedRecord';

COMMENT ON FUNCTION "checks"."__immutable_subject_iprmbj7rm2"() IS 'immutability guard of Subject';

COMMENT ON FUNCTION "checks"."__immutable_subject_gate_fkus53q6uy"() IS 'immutability guard of SubjectGate';
