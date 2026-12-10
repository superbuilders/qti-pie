CREATE OR REPLACE FUNCTION "checks"."__recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r4@r3) INDEX_ONLY_SCAN(r8@r7 checks.__refused_record_pk_hed257w7od) SEQ_SCAN(r6@r5) JOIN_ORDER(r9 r1) HASH_JOIN(r1) SEQ_SCAN(r9) SEQ_SCAN(r13@r12) INDEX_ONLY_SCAN(r17@r16 checks.__subject_gate_pk_vknfkykevr) SEQ_SCAN(r15@r14) JOIN_ORDER(r18 r10) HASH_JOIN(r10) SEQ_SCAN(r18) SEQ_SCAN(r21@r20) JOIN_ORDER(r22 r19) HASH_JOIN(r19) SEQ_SCAN(r22) SEQ_SCAN(r26@r25) INDEX_ONLY_SCAN(r30@r29 checks.__refusal_pk_y3oullttyc) SEQ_SCAN(r28@r27) JOIN_ORDER(r31 r23) HASH_JOIN(r23) SEQ_SCAN(r31) SEQ_SCAN(r35@r34) INDEX_ONLY_SCAN(r39@r38 checks.__pull_test_pk_y46ake5hmw) SEQ_SCAN(r37@r36) JOIN_ORDER(r40 r32) HASH_JOIN(r32) SEQ_SCAN(r40) INDEX_SCAN(r46@r45 checks.__pull_pk_n7ucsbbm5f) SEQ_SCAN(r44@r43) INDEX_SCAN(r50@r49 checks.__pull_pk_n7ucsbbm5f) SEQ_SCAN(r48@r47) JOIN_ORDER(r51 r41) HASH_JOIN(r41) SEQ_SCAN(r51) INDEX_ONLY_SCAN(r55@r54 checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) SEQ_SCAN(r53@r52) JOIN_ORDER(r56 r52) HASH_JOIN(r52) SEQ_SCAN(r56) INDEX_ONLY_SCAN(r60@r59 checks.__refusal_pk_y3oullttyc) SEQ_SCAN(r58@r57) JOIN_ORDER(r61 r57) HASH_JOIN(r57) SEQ_SCAN(r61) INDEX_SCAN(r64@r63 check_pulls.__subject_gate_tally_key_digest_nipma3ij67) NO_GATHER(r64@r63) SEQ_SCAN(r62) NO_GATHER(r62) INDEX_SCAN(r67@r66 check_pulls.__subject_refusal_tally_key_digest_ilvg7onjtz) NO_GATHER(r67@r66) SEQ_SCAN(r65) NO_GATHER(r65) INDEX_SCAN(r70@r69 check_pulls.__refusal_tally_key_source_store_staifhdokc) NO_GATHER(r70@r69) SEQ_SCAN(r68) NO_GATHER(r68) INDEX_SCAN(r73@r72 check_pulls.__test_tally_key_source_store_i4jm47v7g7) NO_GATHER(r73@r72) SEQ_SCAN(r71) NO_GATHER(r71) INDEX_SCAN(r76@r75 check_pulls.__subject_ran_tally_key_digest_xgsprncdsv) NO_GATHER(r76@r75) SEQ_SCAN(r74) NO_GATHER(r74)'
AS $$
BEGIN
  MERGE INTO "check_pulls"."__stored_woa4twhhcv" AS "r9" USING (SELECT "r2"."c26", "r2"."c27", "r2"."c28"::"checks"."__domain_4rhue24ldm" FROM ((SELECT "r3"."c7" AS "c26", "r3"."c8" AS "c27", "r3"."c9"::bigint AS "c28" FROM (SELECT "r4"."source", "r4"."store", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."refused_record" AS "r4" GROUP BY "r4"."source", "r4"."store") AS "r3"("c7", "c8", "c9") UNION SELECT "r5"."c26", "r5"."c27", "r5"."c28" FROM (SELECT "r6"."source", "r6"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r6" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source" FROM "checks"."refused_record" AS "r8" WHERE "r8"."source" = "r6"."source" AND "r8"."store" = "r6"."store" OFFSET 0) AS "r7"("c19")) OFFSET 0) AS "r5"("c26", "c27", "c28"))) AS "r2"("c26", "c27", "c28") OFFSET 0) AS "r1"("c1", "c2", "c3") ON "r9"."source" = "r1"."c1" AND "r9"."store" = "r1"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store", "n") VALUES ("r1"."c1", "r1"."c2", "r1"."c3") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r9"."n"), ROW("r1"."c3")) THEN UPDATE SET "n" = "r1"."c3" ; MERGE INTO "check_pulls"."__stored_s5a2oxz5d2" AS "r18" USING (SELECT "r11"."c15", "r11"."c16"::"checks"."__domain_4rhue24ldm" FROM ((SELECT "r12"."c5" AS "c15", "r12"."c6"::bigint AS "c16" FROM (SELECT "r13"."digest", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."subject_gate" AS "r13" GROUP BY "r13"."digest") AS "r12"("c5", "c6") UNION SELECT "r14"."c15", "r14"."c16" FROM (SELECT "r15"."digest", (0::bigint)::bigint FROM "checks"."subject" AS "r15" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r17"."digest" FROM "checks"."subject_gate" AS "r17" WHERE "r17"."digest" = "r15"."digest" OFFSET 0) AS "r16"("c11")) OFFSET 0) AS "r14"("c15", "c16"))) AS "r11"("c15", "c16") OFFSET 0) AS "r10"("c1", "c2") ON "r18"."digest" = "r10"."c1" WHEN NOT MATCHED THEN INSERT ("digest", "n") VALUES ("r10"."c1", "r10"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r18"."n"), ROW("r10"."c2")) THEN UPDATE SET "n" = "r10"."c2" ; MERGE INTO "check_pulls"."__stored_orjelfr7bu" AS "r22" USING (SELECT "r20"."c5", "r20"."c6" FROM (SELECT "r21"."digest", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."ran" AS "r21" GROUP BY "r21"."digest") AS "r20"("c5", "c6") OFFSET 0) AS "r19"("c1", "c2") ON "r22"."digest" = "r19"."c1" WHEN NOT MATCHED THEN INSERT ("digest", "n") VALUES ("r19"."c1", "r19"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r22"."n"), ROW("r19"."c2")) THEN UPDATE SET "n" = "r19"."c2" ; MERGE INTO "check_pulls"."__stored_rdvee62xwf" AS "r31" USING (SELECT "r24"."c22", "r24"."c23"::"checks"."__domain_4rhue24ldm" FROM ((SELECT "r25"."c9" AS "c22", "r25"."c10"::bigint AS "c23" FROM (SELECT "r26"."digest", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."refusal" AS "r26" GROUP BY "r26"."digest") AS "r25"("c9", "c10") UNION SELECT "r27"."c22", "r27"."c23" FROM (SELECT "r28"."digest", (0::bigint)::bigint FROM "checks"."subject" AS "r28" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r30"."digest" FROM "checks"."refusal" AS "r30" WHERE "r30"."digest" = "r28"."digest" OFFSET 0) AS "r29"("c18")) OFFSET 0) AS "r27"("c22", "c23"))) AS "r24"("c22", "c23") OFFSET 0) AS "r23"("c1", "c2") ON "r31"."digest" = "r23"."c1" WHEN NOT MATCHED THEN INSERT ("digest", "n") VALUES ("r23"."c1", "r23"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r31"."n"), ROW("r23"."c2")) THEN UPDATE SET "n" = "r23"."c2" ; MERGE INTO "check_pulls"."__stored_wbziovqxhw" AS "r40" USING (SELECT "r33"."c26", "r33"."c27", "r33"."c28"::"checks"."__domain_4rhue24ldm" FROM ((SELECT "r34"."c7" AS "c26", "r34"."c8" AS "c27", "r34"."c9"::bigint AS "c28" FROM (SELECT "r35"."source", "r35"."store", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM "checks"."pull_test" AS "r35" GROUP BY "r35"."source", "r35"."store") AS "r34"("c7", "c8", "c9") UNION SELECT "r36"."c26", "r36"."c27", "r36"."c28" FROM (SELECT "r37"."source", "r37"."store", (0::bigint)::bigint FROM "checks"."pull" AS "r37" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r39"."source" FROM "checks"."pull_test" AS "r39" WHERE "r39"."source" = "r37"."source" AND "r39"."store" = "r37"."store" OFFSET 0) AS "r38"("c19")) OFFSET 0) AS "r36"("c26", "c27", "c28"))) AS "r33"("c26", "c27", "c28") OFFSET 0) AS "r32"("c1", "c2", "c3") ON "r40"."source" = "r32"."c1" AND "r40"."store" = "r32"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store", "n") VALUES ("r32"."c1", "r32"."c2", "r32"."c3") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r40"."n"), ROW("r32"."c3")) THEN UPDATE SET "n" = "r32"."c3" ; MERGE INTO "checks"."__stored_rhlvzxu36g" AS "r51" USING (SELECT "r42"."c27", "r42"."c28" FROM ((SELECT "r43"."c27", "r43"."c28" FROM (SELECT "r44"."source", "r44"."store" FROM "checks"."pull_done" AS "r44" WHERE EXISTS (SELECT 1 FROM (SELECT "r46"."source" FROM "checks"."pull" AS "r46" WHERE "r46"."kind" = 2::smallint AND "r46"."source" = "r44"."source" AND "r46"."store" = "r44"."store" OFFSET 0) AS "r45"("c10")) OFFSET 0) AS "r43"("c27", "c28") UNION SELECT "r47"."c27", "r47"."c28" FROM (SELECT "r48"."source", "r48"."store" FROM "checks"."pull_done" AS "r48" WHERE EXISTS (SELECT 1 FROM (SELECT "r50"."source" FROM "checks"."pull" AS "r50" WHERE "r50"."kind" = 1::smallint AND "r50"."source" = "r48"."source" AND "r50"."store" = "r48"."store" OFFSET 0) AS "r49"("c23")) OFFSET 0) AS "r47"("c27", "c28"))) AS "r42"("c27", "c28") OFFSET 0) AS "r41"("c1", "c2") ON "r51"."source" = "r41"."c1" AND "r51"."store" = "r41"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store") VALUES ("r41"."c1", "r41"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "checks"."__stored_x62if4urh7" AS "r56" USING (SELECT "r53"."source", "r53"."store" FROM "checks"."pull" AS "r53" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r55"."source" FROM "checks"."__stored_rhlvzxu36g" AS "r55" WHERE "r55"."source" = "r53"."source" AND "r55"."store" = "r53"."store" OFFSET 0) AS "r54"("c9")) OFFSET 0) AS "r52"("c1", "c2") ON "r56"."source" = "r52"."c1" AND "r56"."store" = "r52"."c2" WHEN NOT MATCHED THEN INSERT ("source", "store") VALUES ("r52"."c1", "r52"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; MERGE INTO "checks"."__stored_4buqg2mj2c" AS "r61" USING (SELECT "r58"."check", "r58"."digest" FROM "checks"."ran" AS "r58" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r60"."check" FROM "checks"."refusal" AS "r60" WHERE "r60"."check" = "r58"."check" AND "r60"."digest" = "r58"."digest" OFFSET 0) AS "r59"("c11")) OFFSET 0) AS "r57"("c1", "c2") ON "r61"."check" = "r57"."c1" AND "r61"."digest" = "r57"."c2" WHEN NOT MATCHED THEN INSERT ("check", "digest") VALUES ("r57"."c1", "r57"."c2") WHEN NOT MATCHED BY SOURCE THEN DELETE ; PERFORM 1 FROM (SELECT "r62"."digest", "r62"."gated" FROM "checks"."subject" AS "r62" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r64"."digest" FROM "check_pulls"."__stored_s5a2oxz5d2" AS "r64" WHERE "r64"."digest" = "r62"."digest" AND "r64"."n" = "r62"."gated" OFFSET 0) AS "r63"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_gate_tally_wubb7rbuwv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_gate_tally_wubb7rbuwv'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r65"."digest", "r65"."refusals" FROM "checks"."subject" AS "r65" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r67"."digest" FROM "check_pulls"."__stored_rdvee62xwf" AS "r67" WHERE "r67"."digest" = "r65"."digest" AND "r67"."n" = "r65"."refusals" OFFSET 0) AS "r66"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_refusal_tally_27vfij2eh5 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_refusal_tally_27vfij2eh5'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r68"."store", "r68"."source", "r68"."refused" FROM "checks"."pull_done" AS "r68" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r70"."store" FROM "check_pulls"."__stored_woa4twhhcv" AS "r70" WHERE "r70"."store" = "r68"."store" AND "r70"."source" = "r68"."source" AND "r70"."n" = "r68"."refused" OFFSET 0) AS "r69"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_refusal_tally_ak7lc2vgfi is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_refusal_tally_ak7lc2vgfi'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r71"."store", "r71"."source", "r71"."tests" FROM "checks"."pull_done" AS "r71" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r73"."store" FROM "check_pulls"."__stored_wbziovqxhw" AS "r73" WHERE "r73"."store" = "r71"."store" AND "r73"."source" = "r71"."source" AND "r73"."n" = "r71"."tests" OFFSET 0) AS "r72"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_test_tally_f5zcza4f7j is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_test_tally_f5zcza4f7j'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r74"."digest", "r74"."ran" FROM "checks"."subject" AS "r74" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r76"."digest" FROM "check_pulls"."__stored_orjelfr7bu" AS "r76" WHERE "r76"."digest" = "r74"."digest" AND "r76"."n" = "r74"."ran" OFFSET 0) AS "r75"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_ran_tally_lvg5wfcrvf is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_ran_tally_lvg5wfcrvf'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_in_refusal_tally_dwhbp4bwty"("__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[], "__delta_olds_refusal_tally_osfdmtyw7x" "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_SCAN(r8@r7 check_pulls.__refusal_tally_key_source_store_staifhdokc) NO_GATHER(r8@r7) INDEX_SCAN(r6@r5 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c38", "r5"."c39", "r5"."c40" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c3"::"pg_catalog"."text" AS "c13", "r3"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_pull_done_tak4ahdomq") AS "r3"("c1", "c2", "c3", "c4") UNION SELECT "r4"."c3"::"pg_catalog"."text" AS "c13", "r4"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_olds_refusal_tally_osfdmtyw7x") AS "r4"("c1", "c2", "c3"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r1"."c15", "r1"."c16", "r6"."refused" FROM "checks"."pull_done" AS "r6" WHERE "r6"."source" = "r1"."c16" AND "r6"."store" = "r1"."c15" AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."store" FROM "check_pulls"."__stored_woa4twhhcv" AS "r8" WHERE "r8"."store" = "r1"."c15" AND "r8"."source" = "r1"."c16" AND "r8"."n" = "r6"."refused" OFFSET 0) AS "r7"("c32")) OFFSET 0) AS "r5"("c38", "c39", "c40")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_refusal_tally_dbopsw2uqs'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_in_refusal_tally_dwhbp4bwty"("checks"."__delta_news_pull_done_tak4ahdomq"[], "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_in_test_tally_ima7vrrlc3"("__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[], "__delta_olds_test_tally_mr2mxmpfxm" "checks"."__delta_olds_test_tally_mr2mxmpfxm"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_SCAN(r8@r7 check_pulls.__test_tally_key_source_store_i4jm47v7g7) NO_GATHER(r8@r7) INDEX_SCAN(r6@r5 checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c38", "r5"."c39", "r5"."c40" FROM (SELECT "r2"."c13", "r2"."c14" FROM ((SELECT "r3"."c3"::"pg_catalog"."text" AS "c13", "r3"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_news_pull_done_tak4ahdomq") AS "r3"("c1", "c2", "c3", "c4") UNION SELECT "r4"."c3"::"pg_catalog"."text" AS "c13", "r4"."c2"::bigint AS "c14" FROM "pg_catalog"."unnest"("__delta_olds_test_tally_mr2mxmpfxm") AS "r4"("c1", "c2", "c3"))) AS "r2"("c13", "c14") OFFSET 0) AS "r1"("c15", "c16") CROSS JOIN LATERAL (SELECT "r1"."c15", "r1"."c16", "r6"."tests" FROM "checks"."pull_done" AS "r6" WHERE "r6"."source" = "r1"."c16" AND "r6"."store" = "r1"."c15" AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."store" FROM "check_pulls"."__stored_wbziovqxhw" AS "r8" WHERE "r8"."store" = "r1"."c15" AND "r8"."source" = "r1"."c16" AND "r8"."n" = "r6"."tests" OFFSET 0) AS "r7"("c32")) OFFSET 0) AS "r5"("c38", "c39", "c40")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_test_tally_kmozouo633'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_in_test_tally_ima7vrrlc3"("checks"."__delta_news_pull_done_tak4ahdomq"[], "checks"."__delta_olds_test_tally_mr2mxmpfxm"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_subject_in_subject_gate_tally_kjuquogjf6"("__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[], "__delta_olds_subject_gate_tally_6mepjvfwn7" "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_SCAN(r8@r7 check_pulls.__subject_gate_tally_key_digest_nipma3ij67) NO_GATHER(r8@r7) INDEX_SCAN(r6@r5 checks.__subject_pk_ky5niqlnyw) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c23", "r5"."c24" FROM (SELECT "r2"."c7" FROM ((SELECT "r3"."c1" AS "c7" FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r4"."c1" AS "c7" FROM "pg_catalog"."unnest"("__delta_olds_subject_gate_tally_6mepjvfwn7") AS "r4"("c1", "c2"))) AS "r2"("c7") OFFSET 0) AS "r1"("c8") CROSS JOIN LATERAL (SELECT "r1"."c8", "r6"."gated" FROM "checks"."subject" AS "r6" WHERE "r6"."digest" = "r1"."c8" AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."digest" FROM "check_pulls"."__stored_s5a2oxz5d2" AS "r8" WHERE "r8"."digest" = "r1"."c8" AND "r8"."n" = "r6"."gated" OFFSET 0) AS "r7"("c19")) OFFSET 0) AS "r5"("c23", "c24")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_gate_tally_76p34yncem'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_subject_in_subject_gate_tally_kjuquogjf6"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_subject_in_subject_ran_tally_dsgywdctgc"("__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[], "__delta_olds_subject_ran_tally_7blw3kge63" "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_SCAN(r8@r7 check_pulls.__subject_ran_tally_key_digest_xgsprncdsv) NO_GATHER(r8@r7) INDEX_SCAN(r6@r5 checks.__subject_pk_ky5niqlnyw) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c23", "r5"."c24" FROM (SELECT "r2"."c7" FROM ((SELECT "r3"."c1" AS "c7" FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r4"."c1" AS "c7" FROM "pg_catalog"."unnest"("__delta_olds_subject_ran_tally_7blw3kge63") AS "r4"("c1", "c2"))) AS "r2"("c7") OFFSET 0) AS "r1"("c8") CROSS JOIN LATERAL (SELECT "r1"."c8", "r6"."ran" FROM "checks"."subject" AS "r6" WHERE "r6"."digest" = "r1"."c8" AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."digest" FROM "check_pulls"."__stored_orjelfr7bu" AS "r8" WHERE "r8"."digest" = "r1"."c8" AND "r8"."n" = "r6"."ran" OFFSET 0) AS "r7"("c19")) OFFSET 0) AS "r5"("c23", "c24")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_ran_tally_ttwiunpqa2'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_subject_in_subject_ran_tally_dsgywdctgc"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_subject_in_subject_refusal_tally_avgdemxp2r"("__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[], "__delta_olds_subject_refusal_tally_4zsqjserkp" "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r2@r1) INDEX_SCAN(r8@r7 check_pulls.__subject_refusal_tally_key_digest_ilvg7onjtz) NO_GATHER(r8@r7) INDEX_SCAN(r6@r5 checks.__subject_pk_ky5niqlnyw) NO_GATHER(r6@r5) JOIN_ORDER(r1 r5) NESTED_LOOP_PLAIN(r5) NO_GATHER(r1) NO_GATHER(r5)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r5"."c23", "r5"."c24" FROM (SELECT "r2"."c7" FROM ((SELECT "r3"."c1" AS "c7" FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r3"("c1", "c2", "c3", "c4", "c5", "c6") UNION SELECT "r4"."c1" AS "c7" FROM "pg_catalog"."unnest"("__delta_olds_subject_refusal_tally_4zsqjserkp") AS "r4"("c1", "c2"))) AS "r2"("c7") OFFSET 0) AS "r1"("c8") CROSS JOIN LATERAL (SELECT "r1"."c8", "r6"."refusals" FROM "checks"."subject" AS "r6" WHERE "r6"."digest" = "r1"."c8" AND NOT EXISTS (SELECT 1 FROM (SELECT "r8"."digest" FROM "check_pulls"."__stored_rdvee62xwf" AS "r8" WHERE "r8"."digest" = "r1"."c8" AND "r8"."n" = "r6"."refusals" OFFSET 0) AS "r7"("c19")) OFFSET 0) AS "r5"("c23", "c24")) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_refusal_tally_6efjlkagwa'::"pg_catalog"."text", SCHEMA = 'checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_subject_in_subject_refusal_tally_avgdemxp2r"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_canonical_0631_b_953083033_b_5_dgflfy6mvu"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_canonical_0631_b_953083033_b_5_p5mkljujej"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) JOIN_ORDER(r4 r5 r6) NESTED_LOOP_PLAIN(r5) NESTED_LOOP_PLAIN(r6) TID_SCAN(r5) NO_GATHER(r4) NO_GATHER(r7) NO_GATHER(r9)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[];
  "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."source", "r3"."store", "r3"."__count")::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"), '{}'::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 13::smallint INTO "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."source", "r6"."store")::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"), '{}'::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r4" CROSS JOIN "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" AS "r5" CROSS JOIN LATERAL "pg_catalog"."unnest"("r5"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") AS "r6" WHERE "r5"."ctid" = "r4"."c1" AND "r4"."c2" = 13::smallint INTO "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv";
  IF "pg_catalog"."cardinality"("__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r7"."c1", "r7"."c2")::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"), '{}'::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[]) FROM (SELECT "r8"."source", "r8"."store", "pg_catalog"."sum"("r8"."__count") OVER (PARTITION BY "r8"."store", "r8"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r8"."store", "r8"."source" ORDER BY "r8"."__count") FROM "pg_catalog"."unnest"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") AS "r8") AS "r7"("c1", "c2", "c3", "c4") WHERE "r7"."c3" < 0::bigint AND "r7"."c4" = 1::bigint INTO "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r9"."c1", "r9"."c2", "r9"."c3")::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"), '{}'::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) FROM (SELECT "r10"."source", "r10"."store", "r10"."__count", "pg_catalog"."sum"("r10"."__count") OVER (PARTITION BY "r10"."store", "r10"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r10"."store", "r10"."source" ORDER BY "r10"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") AS "r10") AS "r9"("c1", "c2", "c3", "c4", "c5") WHERE "r9"."c4" > 0::bigint AND "r9"."c5" = 1::bigint INTO "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"; END IF;
  RETURN QUERY SELECT "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw", "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_canonical_0631_b_953083033_b_5_dgflfy6mvu"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_pull_zyyppx34e5"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", "r3"."__count")::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_pull_aeqlclm2d7") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 0::smallint INTO "__delta_news_pull_aeqlclm2d7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM (SELECT "r5"."kind", "r5"."registry", "r5"."source", "r5"."store", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_aeqlclm2d7") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_pull_aeqlclm2d7"; END IF;
  INSERT INTO "checks"."__judge_rows_pull_kjprqupuhb" AS "r6" ("__delta_news_pull_aeqlclm2d7") VALUES ("__delta_news_pull_aeqlclm2d7") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_pull_zyyppx34e5"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_pull_done_kvqxrsfiq6"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", "r3"."__count")::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_pull_done_tak4ahdomq") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 1::smallint INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5")::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM (SELECT "r5"."refused", "r5"."source", "r5"."store", "r5"."tests", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_done_tak4ahdomq") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r4"."c6" > 0::bigint AND "r4"."c7" = 1::bigint INTO "__delta_news_pull_done_tak4ahdomq"; END IF;
  INSERT INTO "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r6" ("__delta_news_pull_done_tak4ahdomq") VALUES ("__delta_news_pull_done_tak4ahdomq") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_pull_done_kvqxrsfiq6"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_pull_test_k5iyderf32"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_pull_test_ahyrwozhqr"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."registry", "r3"."source", "r3"."store", "r3"."test", "r3"."__count")::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_pull_test_cdatvpe2i2") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 2::smallint INTO "__delta_news_pull_test_cdatvpe2i2";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6")::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM (SELECT "r5"."digest", "r5"."registry", "r5"."source", "r5"."store", "r5"."test", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."test"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."test" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_pull_test_cdatvpe2i2") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r4"."c7" > 0::bigint AND "r4"."c8" = 1::bigint INTO "__delta_news_pull_test_cdatvpe2i2"; END IF;
  RETURN QUERY SELECT "__delta_news_pull_test_cdatvpe2i2" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_pull_test_k5iyderf32"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_ran_tkpsmpzwfh"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_ran_7ev6um4rby"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."digest", "r3"."__count")::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_ran_643kjgyvig" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_ran_ikgk7i2d2d") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 3::smallint INTO "__delta_news_ran_ikgk7i2d2d";
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3")::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM (SELECT "r5"."check", "r5"."digest", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."check"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."check" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_ran_ikgk7i2d2d") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5") WHERE "r4"."c4" > 0::bigint AND "r4"."c5" = 1::bigint INTO "__delta_news_ran_ikgk7i2d2d"; END IF;
  RETURN QUERY SELECT "__delta_news_ran_ikgk7i2d2d" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_ran_tkpsmpzwfh"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_refusal_pns4rphpgx"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_refusal_b5nl7woemz"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."code", "r3"."digest", "r3"."path", "r3"."why", "r3"."__count")::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_refusal_xbdtpskecm" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_refusal_zxawwqnl7j") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 4::smallint INTO "__delta_news_refusal_zxawwqnl7j";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6")::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM (SELECT "r5"."check", "r5"."code", "r5"."digest", "r5"."path", "r5"."why", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."check", "r5"."code", "r5"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."check", "r5"."code", "r5"."path" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_refusal_zxawwqnl7j") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r4"."c7" > 0::bigint AND "r4"."c8" = 1::bigint INTO "__delta_news_refusal_zxawwqnl7j"; END IF;
  RETURN QUERY SELECT "__delta_news_refusal_zxawwqnl7j" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_refusal_pns4rphpgx"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_refusal_tally_gpvrugr7fu"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_refusal_tally_paki6n25gr"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_olds_refusal_tally_osfdmtyw7x" "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."n", "r3"."source", "r3"."store")::"checks"."__delta_olds_refusal_tally_osfdmtyw7x"), '{}'::"checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_refusal_tally_5p5qylj5jp" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_olds_refusal_tally_osfdmtyw7x") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 5::smallint INTO "__delta_olds_refusal_tally_osfdmtyw7x";
  RETURN QUERY SELECT "__delta_olds_refusal_tally_osfdmtyw7x" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_refusal_tally_gpvrugr7fu"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_refused_record_yd57qj2lh2"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_refused_record_efibwxv6bz"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."identifier", "r3"."line", "r3"."reason", "r3"."source", "r3"."store", "r3"."__count")::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_refused_record_6xtg3j6ysk") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 6::smallint INTO "__delta_news_refused_record_6xtg3j6ysk";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM (SELECT "r5"."digest", "r5"."identifier", "r5"."line", "r5"."reason", "r5"."source", "r5"."store", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."line"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."line" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_refused_record_6xtg3j6ysk") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_refused_record_6xtg3j6ysk"; END IF;
  RETURN QUERY SELECT "__delta_news_refused_record_6xtg3j6ysk" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_refused_record_yd57qj2lh2"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_subject_hidhcsstfc"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "pg_catalog"."tid"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__netted" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."gated", "r3"."ran", "r3"."refusals", "r3"."registry", "r3"."test", "r3"."__count")::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_subject_5qskepqkde" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_subject_2whsr2dyb3") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 7::smallint INTO "__delta_news_subject_2whsr2dyb3";
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3", "r4"."c4", "r4"."c5", "r4"."c6", "r4"."c7")::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM (SELECT "r5"."digest", "r5"."gated", "r5"."ran", "r5"."refusals", "r5"."registry", "r5"."test", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."gated", "r5"."ran", "r5"."refusals"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."gated", "r5"."ran", "r5"."refusals" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r4"."c8" > 0::bigint AND "r4"."c9" = 1::bigint INTO "__delta_news_subject_2whsr2dyb3"; END IF;
  INSERT INTO "checks"."__judge_rows_subject_5qskepqkde" AS "r6" ("__delta_news_subject_2whsr2dyb3") VALUES ("__delta_news_subject_2whsr2dyb3") RETURNING "r6"."ctid" INTO "__netted";
  RETURN QUERY SELECT "__netted" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_subject_hidhcsstfc"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_subject_gate_lw5bcr4sxe"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_subject_gate_3sqjy2gpp7"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1) NO_GATHER(r4)'
AS $$
DECLARE
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."grade", "r3"."__count")::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_news_subject_gate_qb7bhcmvcs") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 8::smallint INTO "__delta_news_subject_gate_qb7bhcmvcs";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN SELECT COALESCE("pg_catalog"."array_agg"(("r4"."c1", "r4"."c2", "r4"."c3")::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM (SELECT "r5"."digest", "r5"."grade", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."grade"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."grade" ORDER BY "r5"."__count" DESC) FROM "pg_catalog"."unnest"("__delta_news_subject_gate_qb7bhcmvcs") AS "r5") AS "r4"("c1", "c2", "c3", "c4", "c5") WHERE "r4"."c4" > 0::bigint AND "r4"."c5" = 1::bigint INTO "__delta_news_subject_gate_qb7bhcmvcs"; END IF;
  RETURN QUERY SELECT "__delta_news_subject_gate_qb7bhcmvcs" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_subject_gate_lw5bcr4sxe"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_subject_gate_tally_s6yr25oi4q"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_subject_gate_tally_kco6ack5lk"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_olds_subject_gate_tally_6mepjvfwn7" "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."n")::"checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"), '{}'::"checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_subject_gate_tally_4wdguwhdyy" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_olds_subject_gate_tally_6mepjvfwn7") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 9::smallint INTO "__delta_olds_subject_gate_tally_6mepjvfwn7";
  RETURN QUERY SELECT "__delta_olds_subject_gate_tally_6mepjvfwn7" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_subject_gate_tally_s6yr25oi4q"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_subject_ran_tally_q2bmpycz2m"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_subject_ran_tally_lrupnjkrw2"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_olds_subject_ran_tally_7blw3kge63" "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."n")::"checks"."__delta_olds_subject_ran_tally_7blw3kge63"), '{}'::"checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_subject_ran_tally_6ovrkyznll" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_olds_subject_ran_tally_7blw3kge63") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 10::smallint INTO "__delta_olds_subject_ran_tally_7blw3kge63";
  RETURN QUERY SELECT "__delta_olds_subject_ran_tally_7blw3kge63" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_subject_ran_tally_q2bmpycz2m"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_subject_refusal_tally_bgxbkpmks4"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_subject_refusal_tally_7k5qtlbzlc"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_olds_subject_refusal_tally_4zsqjserkp" "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."n")::"checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"), '{}'::"checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_subject_refusal_tally_tamn57jsnu" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_olds_subject_refusal_tally_4zsqjserkp") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 11::smallint INTO "__delta_olds_subject_refusal_tally_4zsqjserkp";
  RETURN QUERY SELECT "__delta_olds_subject_refusal_tally_4zsqjserkp" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_subject_refusal_tally_bgxbkpmks4"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_subject_7i6hgq44d4"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__delta_olds_subject_gate_tally_6mepjvfwn7" "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[];
  "__delta_olds_subject_ran_tally_7blw3kge63" "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[];
  "__delta_olds_subject_refusal_tally_4zsqjserkp" "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_subject_2whsr2dyb3" FROM "checks"."__judge_rows_subject_5qskepqkde" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 7::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) INTO "__delta_news_subject_2whsr2dyb3";
  IF 9::smallint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "checks"."__judge_net_subject_gate_tally_s6yr25oi4q"("__tids", "__tags") AS "r3"("c1") INTO "__delta_olds_subject_gate_tally_6mepjvfwn7"; ELSE "__delta_olds_subject_gate_tally_6mepjvfwn7" := '{}'::"checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]; END IF;
  IF 10::smallint = ANY ("__tags") THEN SELECT "r4"."c1" FROM "checks"."__judge_net_subject_ran_tally_q2bmpycz2m"("__tids", "__tags") AS "r4"("c1") INTO "__delta_olds_subject_ran_tally_7blw3kge63"; ELSE "__delta_olds_subject_ran_tally_7blw3kge63" := '{}'::"checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]; END IF;
  IF 11::smallint = ANY ("__tags") THEN SELECT "r5"."c1" FROM "checks"."__judge_net_subject_refusal_tally_bgxbkpmks4"("__tids", "__tags") AS "r5"("c1") INTO "__delta_olds_subject_refusal_tally_4zsqjserkp"; ELSE "__delta_olds_subject_refusal_tally_4zsqjserkp" := '{}'::"checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 OR "pg_catalog"."cardinality"("__delta_olds_subject_gate_tally_6mepjvfwn7") > 0 THEN PERFORM "checks"."__judge_subject_in_subject_gate_tally_kjuquogjf6"("__delta_news_subject_2whsr2dyb3", "__delta_olds_subject_gate_tally_6mepjvfwn7"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 OR "pg_catalog"."cardinality"("__delta_olds_subject_ran_tally_7blw3kge63") > 0 THEN PERFORM "checks"."__judge_subject_in_subject_ran_tally_dsgywdctgc"("__delta_news_subject_2whsr2dyb3", "__delta_olds_subject_ran_tally_7blw3kge63"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 OR "pg_catalog"."cardinality"("__delta_olds_subject_refusal_tally_4zsqjserkp") > 0 THEN PERFORM "checks"."__judge_subject_in_subject_refusal_tally_avgdemxp2r"("__delta_news_subject_2whsr2dyb3", "__delta_olds_subject_refusal_tally_4zsqjserkp"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_subject_7i6hgq44d4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_net_test_tally_lnawvwlmpd"("__tids" "pg_catalog"."tid"[], "__tags" smallint[]) RETURNS SETOF "checks"."__judge_netted_test_tally_6s6e3domqc"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2 r3) NESTED_LOOP_PLAIN(r2) NESTED_LOOP_PLAIN(r3) TID_SCAN(r2) NO_GATHER(r1)'
AS $$
DECLARE
  "__delta_olds_test_tally_mr2mxmpfxm" "checks"."__delta_olds_test_tally_mr2mxmpfxm"[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r3"."n", "r3"."source", "r3"."store")::"checks"."__delta_olds_test_tally_mr2mxmpfxm"), '{}'::"checks"."__delta_olds_test_tally_mr2mxmpfxm"[]) FROM (SELECT "pg_catalog"."unnest"("__tids") AS "c1", "pg_catalog"."unnest"("__tags") AS "c2") AS "r1" CROSS JOIN "checks"."__judge_rows_test_tally_wnztn7lu5r" AS "r2" CROSS JOIN LATERAL "pg_catalog"."unnest"("r2"."__delta_olds_test_tally_mr2mxmpfxm") AS "r3" WHERE "r2"."ctid" = "r1"."c1" AND "r1"."c2" = 12::smallint INTO "__delta_olds_test_tally_mr2mxmpfxm";
  RETURN QUERY SELECT "__delta_olds_test_tally_mr2mxmpfxm" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_net_test_tally_lnawvwlmpd"("pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_o3arrrwqi3"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__delta_olds_refusal_tally_osfdmtyw7x" "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[];
  "__delta_olds_test_tally_mr2mxmpfxm" "checks"."__delta_olds_test_tally_mr2mxmpfxm"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_pull_done_tak4ahdomq" FROM "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 1::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) INTO "__delta_news_pull_done_tak4ahdomq";
  IF 5::smallint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "checks"."__judge_net_refusal_tally_gpvrugr7fu"("__tids", "__tags") AS "r3"("c1") INTO "__delta_olds_refusal_tally_osfdmtyw7x"; ELSE "__delta_olds_refusal_tally_osfdmtyw7x" := '{}'::"checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]; END IF;
  IF 12::smallint = ANY ("__tags") THEN SELECT "r4"."c1" FROM "checks"."__judge_net_test_tally_lnawvwlmpd"("__tids", "__tags") AS "r4"("c1") INTO "__delta_olds_test_tally_mr2mxmpfxm"; ELSE "__delta_olds_test_tally_mr2mxmpfxm" := '{}'::"checks"."__delta_olds_test_tally_mr2mxmpfxm"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 OR "pg_catalog"."cardinality"("__delta_olds_refusal_tally_osfdmtyw7x") > 0 THEN PERFORM "checks"."__judge_pull_done_in_refusal_tally_dwhbp4bwty"("__delta_news_pull_done_tak4ahdomq", "__delta_olds_refusal_tally_osfdmtyw7x"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 OR "pg_catalog"."cardinality"("__delta_olds_test_tally_mr2mxmpfxm") > 0 THEN PERFORM "checks"."__judge_pull_done_in_test_tally_ima7vrrlc3"("__delta_news_pull_done_tak4ahdomq", "__delta_olds_test_tally_mr2mxmpfxm"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_o3arrrwqi3"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_0631_b_953083033_b_5_td4sxvefs2"("__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r9@r8 checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r7@r6 r8@r6) NESTED_LOOP_PLAIN(r8@r6) INDEX_SCAN(r13@r12 checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r11@r10 r12@r10) NESTED_LOOP_PLAIN(r12@r10)'
AS $$
BEGIN
  INSERT INTO "checks"."__stored_rhlvzxu36g" ("source", "store") SELECT "r1"."c1", "r1"."c2" FROM (WITH "r2"("c9", "c10") AS MATERIALIZED (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_pull_done_tak4ahdomq") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c7", "c8")) SELECT "r5"."c49", "r5"."c50" FROM ((SELECT "r6"."c49", "r6"."c50" FROM (SELECT "r8"."c22", "r8"."c23" FROM "r2" AS "r7" CROSS JOIN LATERAL (SELECT "r9"."source", "r9"."store" FROM "checks"."pull" AS "r9" WHERE "r9"."kind" = 2::smallint AND "r9"."source" = "r7"."c9" AND "r9"."store" = "r7"."c10" OFFSET 0) AS "r8"("c22", "c23") OFFSET 0) AS "r6"("c49", "c50") UNION SELECT "r10"."c49", "r10"."c50" FROM (SELECT "r12"."c41", "r12"."c42" FROM "r2" AS "r11" CROSS JOIN LATERAL (SELECT "r13"."source", "r13"."store" FROM "checks"."pull" AS "r13" WHERE "r13"."kind" = 1::smallint AND "r13"."source" = "r11"."c9" AND "r13"."store" = "r11"."c10" OFFSET 0) AS "r12"("c41", "c42") OFFSET 0) AS "r10"("c49", "c50"))) AS "r5"("c49", "c50")) AS "r1"("c1", "c2") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_0631_b_953083033_b_5_td4sxvefs2"("checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_done_2kek3qejpq"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_pull_done_tak4ahdomq" FROM "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 1::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN PERFORM "checks"."__upkeep_canonical_0631_b_953083033_b_5_td4sxvefs2"("__delta_news_pull_done_tak4ahdomq"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_done_2kek3qejpq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_sinb37a4i6"("__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[], "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r5@r4 checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) INDEX_ONLY_SCAN(r13@r12 checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) INDEX_ONLY_SCAN(r11@r10 checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r7@r6 r10@r6) NESTED_LOOP_PLAIN(r10@r6)'
AS $$
BEGIN
  INSERT INTO "checks"."__stored_x62if4urh7" ("source", "store") SELECT "r1"."c45", "r1"."c46" FROM ((SELECT "r2"."c45", "r2"."c46" FROM (SELECT "r3"."c3"::bigint, "r3"."c4"::"pg_catalog"."text" FROM "pg_catalog"."unnest"("__delta_news_pull_aeqlclm2d7") AS "r3"("c1", "c2", "c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r5"."source" FROM "checks"."__stored_rhlvzxu36g" AS "r5" WHERE "r5"."source" = "r3"."c3" AND "r5"."store" = "r3"."c4" OFFSET 0) AS "r4"("c9")) OFFSET 0) AS "r2"("c45", "c46") UNION SELECT "r6"."c45", "r6"."c46" FROM (SELECT "r10"."c37"::bigint, "r10"."c38"::"pg_catalog"."text" FROM (SELECT DISTINCT "r8"."c17", "r8"."c18" FROM (SELECT "r9"."c1", "r9"."c2" FROM "pg_catalog"."unnest"("__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") AS "r9"("c1", "c2") OFFSET 0) AS "r8"("c17", "c18")) AS "r7"("c19", "c20") CROSS JOIN LATERAL (SELECT "r11"."source", "r11"."store" FROM "checks"."pull" AS "r11" WHERE "r11"."source" = "r7"."c19" AND "r11"."store" = "r7"."c20" AND NOT EXISTS (SELECT 1 FROM (SELECT "r13"."source" FROM "checks"."__stored_rhlvzxu36g" AS "r13" WHERE "r13"."source" = "r11"."source" AND "r13"."store" = "r11"."store" OFFSET 0) AS "r12"("c33")) OFFSET 0) AS "r10"("c37", "c38") OFFSET 0) AS "r6"("c45", "c46"))) AS "r1"("c45", "c46") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_sinb37a4i6"("checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[], "checks"."__delta_news_pull_aeqlclm2d7"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_wmftw2rzak"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r8@r7 checks.__pull_pk_n7ucsbbm5f) INDEX_ONLY_SCAN(r10@r9 checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) INDEX_SCAN(r12@r11 checks.__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay) JOIN_ORDER(r2@r1 r5@r1 r11@r1) NESTED_LOOP_PLAIN(r5@r1) NESTED_LOOP_PLAIN(r11@r1) JOIN_ORDER(r1 r13) NESTED_LOOP_PLAIN(r13) TID_SCAN(r13)'
AS $$
BEGIN
  DELETE FROM "checks"."__stored_x62if4urh7" AS "r13" USING (SELECT DISTINCT "r11"."ctid" FROM (SELECT DISTINCT "r3"."c5", "r3"."c6" FROM (SELECT "r4"."c1", "r4"."c2" FROM "pg_catalog"."unnest"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") AS "r4"("c1", "c2") OFFSET 0) AS "r3"("c5", "c6")) AS "r2"("c7", "c8") CROSS JOIN LATERAL (SELECT "r2"."c7", "r2"."c8" WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "checks"."pull" AS "r8" WHERE "r8"."source" = "r2"."c7" AND "r8"."store" = "r2"."c8" LIMIT 1) AS "r7"("c18") LIMIT 1) AS "r6"("c22") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "checks"."__stored_rhlvzxu36g" AS "r10" WHERE "r10"."source" = "r2"."c7" AND "r10"."store" = "r2"."c8" LIMIT 1) AS "r9"("c28"))) OFFSET 0) AS "r5"("c38", "c39") CROSS JOIN LATERAL (SELECT "r12"."ctid" FROM "checks"."__stored_x62if4urh7" AS "r12" WHERE "r12"."source" = "r5"."c38" AND "r12"."store" = "r5"."c39" LIMIT 1) AS "r11"("ctid")) AS "r1"("c1") WHERE "r13"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_wmftw2rzak"("checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_canonical_0631_b_953083033_b_5_6s7t3p3oe7"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[];
  "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[];
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_pull_aeqlclm2d7" FROM "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 0::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) INTO "__delta_news_pull_aeqlclm2d7";
  IF 13::smallint = ANY ("__tags") THEN SELECT "r3"."c1", "r3"."c2" FROM "checks"."__judge_net_canonical_0631_b_953083033_b_5_dgflfy6mvu"("__tids", "__tags") AS "r3"("c1", "c2") INTO "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw", "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"; ELSE "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" := '{}'::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]; "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" := '{}'::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") > 0 THEN PERFORM "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_wmftw2rzak"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"); END IF;
  IF "pg_catalog"."cardinality"("__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") > 0 OR "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN PERFORM "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_sinb37a4i6"("__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv", "__delta_news_pull_aeqlclm2d7"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_canonical_0631_b_953083033_b_5_6s7t3p3oe7"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_yjmz2xjdvi"("__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 checks.__refusal_pk_y3oullttyc)'
AS $$
BEGIN
  INSERT INTO "checks"."__stored_4buqg2mj2c" ("check", "digest") SELECT "r1"."c13", "r1"."c14" FROM (SELECT DISTINCT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("__delta_news_ran_ikgk7i2d2d") AS "r2"("c1", "c2") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."check" FROM "checks"."refusal" AS "r4" WHERE "r4"."check" = "r2"."c1" AND "r4"."digest" = "r2"."c2" OFFSET 0) AS "r3"("c11"))) AS "r1"("c13", "c14") ON CONFLICT ("digest", "check") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_yjmz2xjdvi"("checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_az5jitduno"("__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r8@r7 checks.__ran_pk_gnb3r5gpku) INDEX_ONLY_SCAN(r10@r9 checks.__refusal_pk_y3oullttyc) INDEX_SCAN(r12@r11 checks.__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5) JOIN_ORDER(r2@r1 r5@r1 r11@r1) NESTED_LOOP_PLAIN(r5@r1) NESTED_LOOP_PLAIN(r11@r1) JOIN_ORDER(r1 r13) NESTED_LOOP_PLAIN(r13) TID_SCAN(r13)'
AS $$
BEGIN
  DELETE FROM "checks"."__stored_4buqg2mj2c" AS "r13" USING (SELECT DISTINCT "r11"."ctid" FROM (SELECT DISTINCT "r3"."c5", "r3"."c6" FROM (SELECT "r4"."c1", "r4"."c3" FROM "pg_catalog"."unnest"("__delta_news_refusal_zxawwqnl7j") AS "r4"("c1", "c2", "c3", "c4", "c5") OFFSET 0) AS "r3"("c5", "c6")) AS "r2"("c7", "c8") CROSS JOIN LATERAL (SELECT "r2"."c7", "r2"."c8" WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "checks"."ran" AS "r8" WHERE "r8"."check" = "r2"."c7" AND "r8"."digest" = "r2"."c8" LIMIT 1) AS "r7"("c18") LIMIT 1) AS "r6"("c22") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "checks"."refusal" AS "r10" WHERE "r10"."check" = "r2"."c7" AND "r10"."digest" = "r2"."c8" LIMIT 1) AS "r9"("c30"))) OFFSET 0) AS "r5"("c40", "c41") CROSS JOIN LATERAL (SELECT "r12"."ctid" FROM "checks"."__stored_4buqg2mj2c" AS "r12" WHERE "r12"."check" = "r5"."c40" AND "r12"."digest" = "r5"."c41" LIMIT 1) AS "r11"("ctid")) AS "r1"("c1") WHERE "r13"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_az5jitduno"("checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_refusal_tally_vox2u2dmzn"("__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[], "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 check_pulls.__refusal_tally_key_source_store_staifhdokc)'
AS $$
DECLARE
  "__taken" "check_pulls"."__stored_woa4twhhcv"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "check_pulls"."__stored_woa4twhhcv" AS "r6" USING (SELECT "r3"."c13", "r3"."c14", "pg_catalog"."sum"("r3"."c15")::bigint FROM (SELECT "r4"."c8", "r4"."c9", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c3", "r5"."c5", "r5"."c6", "r5"."c2", "r5"."c1", "r5"."c4" FROM "pg_catalog"."unnest"("__delta_news_refused_record_6xtg3j6ysk") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r4"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r4"."c8", "r4"."c9") AS "r3"("c13", "c14", "c15") GROUP BY "r3"."c13", "r3"."c14" HAVING "pg_catalog"."sum"("r3"."c15") <> 0::bigint) AS "r2"("c1", "c2", "c3") WHERE "r6"."source" = "r2"."c1" AND "r6"."store" = "r2"."c2" RETURNING ("r6"."source", "r6"."store", "r6"."n" + "r2"."c3")::"check_pulls"."__stored_woa4twhhcv" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"check_pulls"."__stored_woa4twhhcv"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "check_pulls"."__stored_woa4twhhcv" ("source", "store", "n") SELECT "r8"."source", "r8"."store", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint ON CONFLICT ("store", "source") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_woa4twhhcv" ("source", "store", "n") SELECT "r9"."c1", "r9"."c2", "r9"."c3" FROM (SELECT "r10"."c13", "r10"."c14", "pg_catalog"."sum"("r10"."c15")::bigint FROM (SELECT "r11"."c8", "r11"."c9", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r12"."c3", "r12"."c5", "r12"."c6", "r12"."c2", "r12"."c1", "r12"."c4" FROM "pg_catalog"."unnest"("__delta_news_refused_record_6xtg3j6ysk") AS "r12"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r11"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r11"."c8", "r11"."c9") AS "r10"("c13", "c14", "c15") GROUP BY "r10"."c13", "r10"."c14" HAVING "pg_catalog"."sum"("r10"."c15") <> 0::bigint) AS "r9"("c1", "c2", "c3") WHERE "r9"."c3" > 0::bigint ON CONFLICT ("store", "source") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_woa4twhhcv" ("n", "source", "store") SELECT "r13"."c5", "r13"."c6", "r13"."c7" FROM (SELECT DISTINCT 0::bigint, "r14"."c3", "r14"."c4" FROM "pg_catalog"."unnest"("__delta_news_pull_aeqlclm2d7") AS "r14"("c1", "c2", "c3", "c4")) AS "r13"("c5", "c6", "c7") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_refusal_tally_vox2u2dmzn"("checks"."__delta_news_pull_aeqlclm2d7"[], "checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_subject_gate_tally_3v4rtxekuz"("__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[], "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 check_pulls.__subject_gate_tally_key_digest_nipma3ij67)'
AS $$
DECLARE
  "__taken" "check_pulls"."__stored_s5a2oxz5d2"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "check_pulls"."__stored_s5a2oxz5d2" AS "r6" USING (SELECT "r3"."c5", "pg_catalog"."sum"("r3"."c6")::bigint FROM (SELECT "r4"."c3", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_subject_gate_qb7bhcmvcs") AS "r5"("c1", "c2")) AS "r4"("c3", "c4") GROUP BY "r4"."c3") AS "r3"("c5", "c6") GROUP BY "r3"."c5" HAVING "pg_catalog"."sum"("r3"."c6") <> 0::bigint) AS "r2"("c1", "c2") WHERE "r6"."digest" = "r2"."c1" RETURNING ("r6"."digest", "r6"."n" + "r2"."c2")::"check_pulls"."__stored_s5a2oxz5d2" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"check_pulls"."__stored_s5a2oxz5d2"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "check_pulls"."__stored_s5a2oxz5d2" ("digest", "n") SELECT "r8"."digest", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint ON CONFLICT ("digest") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_s5a2oxz5d2" ("digest", "n") SELECT "r9"."c1", "r9"."c2" FROM (SELECT "r10"."c5", "pg_catalog"."sum"("r10"."c6")::bigint FROM (SELECT "r11"."c3", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r12"."c1", "r12"."c2" FROM "pg_catalog"."unnest"("__delta_news_subject_gate_qb7bhcmvcs") AS "r12"("c1", "c2")) AS "r11"("c3", "c4") GROUP BY "r11"."c3") AS "r10"("c5", "c6") GROUP BY "r10"."c5" HAVING "pg_catalog"."sum"("r10"."c6") <> 0::bigint) AS "r9"("c1", "c2") WHERE "r9"."c2" > 0::bigint ON CONFLICT ("digest") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_s5a2oxz5d2" ("digest", "n") SELECT "r13"."c3", "r13"."c4" FROM (SELECT DISTINCT "r14"."c1", 0::bigint FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r14"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r13"("c3", "c4") ON CONFLICT ("digest") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_subject_gate_tally_3v4rtxekuz"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_subject_ran_tally_3hj4zomd4v"("__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 check_pulls.__subject_ran_tally_key_digest_xgsprncdsv)'
AS $$
DECLARE
  "__taken" "check_pulls"."__stored_orjelfr7bu"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "check_pulls"."__stored_orjelfr7bu" AS "r6" USING (SELECT "r3"."c5", "pg_catalog"."sum"("r3"."c6")::bigint FROM (SELECT "r4"."c4", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_ran_ikgk7i2d2d") AS "r5"("c1", "c2")) AS "r4"("c3", "c4") GROUP BY "r4"."c4") AS "r3"("c5", "c6") GROUP BY "r3"."c5" HAVING "pg_catalog"."sum"("r3"."c6") <> 0::bigint) AS "r2"("c1", "c2") WHERE "r6"."digest" = "r2"."c1" RETURNING ("r6"."digest", "r6"."n" + "r2"."c2")::"check_pulls"."__stored_orjelfr7bu" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"check_pulls"."__stored_orjelfr7bu"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "check_pulls"."__stored_orjelfr7bu" ("digest", "n") SELECT "r8"."digest", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint ON CONFLICT ("digest") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_orjelfr7bu" ("digest", "n") SELECT "r9"."c1", "r9"."c2" FROM (SELECT "r10"."c5", "pg_catalog"."sum"("r10"."c6")::bigint FROM (SELECT "r11"."c4", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r12"."c1", "r12"."c2" FROM "pg_catalog"."unnest"("__delta_news_ran_ikgk7i2d2d") AS "r12"("c1", "c2")) AS "r11"("c3", "c4") GROUP BY "r11"."c4") AS "r10"("c5", "c6") GROUP BY "r10"."c5" HAVING "pg_catalog"."sum"("r10"."c6") <> 0::bigint) AS "r9"("c1", "c2") WHERE "r9"."c2" > 0::bigint ON CONFLICT ("digest") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_subject_ran_tally_3hj4zomd4v"("checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_subject_refusal_tally_osyt4mq7yu"("__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[], "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 check_pulls.__subject_refusal_tally_key_digest_ilvg7onjtz)'
AS $$
DECLARE
  "__taken" "check_pulls"."__stored_rdvee62xwf"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "check_pulls"."__stored_rdvee62xwf" AS "r6" USING (SELECT "r3"."c11", "pg_catalog"."sum"("r3"."c12")::bigint FROM (SELECT "r4"."c8", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4", "r5"."c5" FROM "pg_catalog"."unnest"("__delta_news_refusal_zxawwqnl7j") AS "r5"("c1", "c2", "c3", "c4", "c5")) AS "r4"("c6", "c7", "c8", "c9", "c10") GROUP BY "r4"."c8") AS "r3"("c11", "c12") GROUP BY "r3"."c11" HAVING "pg_catalog"."sum"("r3"."c12") <> 0::bigint) AS "r2"("c1", "c2") WHERE "r6"."digest" = "r2"."c1" RETURNING ("r6"."digest", "r6"."n" + "r2"."c2")::"check_pulls"."__stored_rdvee62xwf" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"check_pulls"."__stored_rdvee62xwf"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "check_pulls"."__stored_rdvee62xwf" ("digest", "n") SELECT "r8"."digest", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint ON CONFLICT ("digest") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_rdvee62xwf" ("digest", "n") SELECT "r9"."c1", "r9"."c2" FROM (SELECT "r10"."c11", "pg_catalog"."sum"("r10"."c12")::bigint FROM (SELECT "r11"."c8", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r12"."c1", "r12"."c2", "r12"."c3", "r12"."c4", "r12"."c5" FROM "pg_catalog"."unnest"("__delta_news_refusal_zxawwqnl7j") AS "r12"("c1", "c2", "c3", "c4", "c5")) AS "r11"("c6", "c7", "c8", "c9", "c10") GROUP BY "r11"."c8") AS "r10"("c11", "c12") GROUP BY "r10"."c11" HAVING "pg_catalog"."sum"("r10"."c12") <> 0::bigint) AS "r9"("c1", "c2") WHERE "r9"."c2" > 0::bigint ON CONFLICT ("digest") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_rdvee62xwf" ("digest", "n") SELECT "r13"."c3", "r13"."c4" FROM (SELECT DISTINCT "r14"."c1", 0::bigint FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r14"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r13"("c3", "c4") ON CONFLICT ("digest") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_subject_refusal_tally_osyt4mq7yu"("checks"."__delta_news_refusal_zxawwqnl7j"[], "checks"."__delta_news_subject_2whsr2dyb3"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_ran_kfbg3xfolj"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_subject_2whsr2dyb3" FROM "checks"."__judge_rows_subject_5qskepqkde" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 7::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) INTO "__delta_news_subject_2whsr2dyb3";
  IF 3::smallint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "checks"."__judge_net_ran_tkpsmpzwfh"("__tids", "__tags") AS "r3"("c1") INTO "__delta_news_ran_ikgk7i2d2d"; ELSE "__delta_news_ran_ikgk7i2d2d" := '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]; END IF;
  IF 4::smallint = ANY ("__tags") THEN SELECT "r4"."c1" FROM "checks"."__judge_net_refusal_pns4rphpgx"("__tids", "__tags") AS "r4"("c1") INTO "__delta_news_refusal_zxawwqnl7j"; ELSE "__delta_news_refusal_zxawwqnl7j" := '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]; END IF;
  IF 8::smallint = ANY ("__tags") THEN SELECT "r5"."c1" FROM "checks"."__judge_net_subject_gate_lw5bcr4sxe"("__tids", "__tags") AS "r5"("c1") INTO "__delta_news_subject_gate_qb7bhcmvcs"; ELSE "__delta_news_subject_gate_qb7bhcmvcs" := '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 OR "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN PERFORM "checks"."__upkeep_subject_gate_tally_3v4rtxekuz"("__delta_news_subject_2whsr2dyb3", "__delta_news_subject_gate_qb7bhcmvcs"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN PERFORM "checks"."__upkeep_subject_ran_tally_3hj4zomd4v"("__delta_news_ran_ikgk7i2d2d"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 OR "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN PERFORM "checks"."__upkeep_subject_refusal_tally_osyt4mq7yu"("__delta_news_refusal_zxawwqnl7j", "__delta_news_subject_2whsr2dyb3"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN PERFORM "checks"."__upkeep_canonical_dd_56_f_56889185591_az5jitduno"("__delta_news_refusal_zxawwqnl7j"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN PERFORM "checks"."__upkeep_canonical_dd_56_f_56889185591_yjmz2xjdvi"("__delta_news_ran_ikgk7i2d2d"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_ran_kfbg3xfolj"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__upkeep_test_tally_x3vdm3hvp7"("__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[], "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 check_pulls.__test_tally_key_source_store_i4jm47v7g7)'
AS $$
DECLARE
  "__taken" "check_pulls"."__stored_wbziovqxhw"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "check_pulls"."__stored_wbziovqxhw" AS "r6" USING (SELECT "r3"."c11", "r3"."c12", "pg_catalog"."sum"("r3"."c13")::bigint FROM (SELECT "r4"."c6", "r4"."c7", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c3", "r5"."c4", "r5"."c5", "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("__delta_news_pull_test_cdatvpe2i2") AS "r5"("c1", "c2", "c3", "c4", "c5")) AS "r4"("c6", "c7", "c8", "c9", "c10") GROUP BY "r4"."c6", "r4"."c7") AS "r3"("c11", "c12", "c13") GROUP BY "r3"."c11", "r3"."c12" HAVING "pg_catalog"."sum"("r3"."c13") <> 0::bigint) AS "r2"("c1", "c2", "c3") WHERE "r6"."source" = "r2"."c1" AND "r6"."store" = "r2"."c2" RETURNING ("r6"."source", "r6"."store", "r6"."n" + "r2"."c3")::"check_pulls"."__stored_wbziovqxhw" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"check_pulls"."__stored_wbziovqxhw"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "check_pulls"."__stored_wbziovqxhw" ("source", "store", "n") SELECT "r8"."source", "r8"."store", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint ON CONFLICT ("store", "source") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_wbziovqxhw" ("source", "store", "n") SELECT "r9"."c1", "r9"."c2", "r9"."c3" FROM (SELECT "r10"."c11", "r10"."c12", "pg_catalog"."sum"("r10"."c13")::bigint FROM (SELECT "r11"."c6", "r11"."c7", "pg_catalog"."count"(*)::"checks"."__domain_4rhue24ldm" FROM (SELECT DISTINCT "r12"."c3", "r12"."c4", "r12"."c5", "r12"."c1", "r12"."c2" FROM "pg_catalog"."unnest"("__delta_news_pull_test_cdatvpe2i2") AS "r12"("c1", "c2", "c3", "c4", "c5")) AS "r11"("c6", "c7", "c8", "c9", "c10") GROUP BY "r11"."c6", "r11"."c7") AS "r10"("c11", "c12", "c13") GROUP BY "r10"."c11", "r10"."c12" HAVING "pg_catalog"."sum"("r10"."c13") <> 0::bigint) AS "r9"("c1", "c2", "c3") WHERE "r9"."c3" > 0::bigint ON CONFLICT ("store", "source") DO NOTHING ;
  INSERT INTO "check_pulls"."__stored_wbziovqxhw" ("n", "source", "store") SELECT "r13"."c5", "r13"."c6", "r13"."c7" FROM (SELECT DISTINCT 0::bigint, "r14"."c3", "r14"."c4" FROM "pg_catalog"."unnest"("__delta_news_pull_aeqlclm2d7") AS "r14"("c1", "c2", "c3", "c4")) AS "r13"("c5", "c6", "c7") ON CONFLICT ("store", "source") DO NOTHING ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__upkeep_test_tally_x3vdm3hvp7"("checks"."__delta_news_pull_aeqlclm2d7"[], "checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_pull_dw5e5d77xj"("__tids" "pg_catalog"."tid"[], "__tags" smallint[], "__netted_tids" "pg_catalog"."tid"[], "__netted_tags" smallint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2@r1)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
BEGIN
  SELECT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__delta_news_pull_aeqlclm2d7" FROM "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" WHERE "r2"."ctid" = ("__netted_tids")["pg_catalog"."array_position"("__netted_tags", 0::smallint)] OFFSET 0) AS "r1"("c1")), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) INTO "__delta_news_pull_aeqlclm2d7";
  IF 2::smallint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "checks"."__judge_net_pull_test_k5iyderf32"("__tids", "__tags") AS "r3"("c1") INTO "__delta_news_pull_test_cdatvpe2i2"; ELSE "__delta_news_pull_test_cdatvpe2i2" := '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]; END IF;
  IF 6::smallint = ANY ("__tags") THEN SELECT "r4"."c1" FROM "checks"."__judge_net_refused_record_yd57qj2lh2"("__tids", "__tags") AS "r4"("c1") INTO "__delta_news_refused_record_6xtg3j6ysk"; ELSE "__delta_news_refused_record_6xtg3j6ysk" := '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]; END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 OR "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN PERFORM "checks"."__upkeep_refusal_tally_vox2u2dmzn"("__delta_news_pull_aeqlclm2d7", "__delta_news_refused_record_6xtg3j6ysk"); END IF;
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 OR "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN PERFORM "checks"."__upkeep_test_tally_x3vdm3hvp7"("__delta_news_pull_aeqlclm2d7", "__delta_news_pull_test_cdatvpe2i2"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_pull_dw5e5d77xj"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" (
  "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[],
  "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_canonical_0631_b_953083033_b_5_fxhqrrrgdt"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_canonical_0631_b_953083033_b_5_fxhqrrrgdt"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_pull_kjprqupuhb" (
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_pull_kjprqupuhb" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_pull_ivj5p5wk75"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_pull_ivj5p5wk75"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_pull_done_c7ls23sgkz" (
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_pull_done_c7ls23sgkz" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_pull_done_gzhwihdos5"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_pull_done_gzhwihdos5"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_pull_test_xptmhqcyti" (
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_pull_test_xptmhqcyti" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_pull_test_d6osfgadkm"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_pull_test_d6osfgadkm"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_ran_643kjgyvig" (
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_ran_643kjgyvig" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_ran_727dtupqui"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_ran_643kjgyvig" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_ran_727dtupqui"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_refusal_xbdtpskecm" (
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_refusal_xbdtpskecm" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_refusal_b24ugksj42"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_refusal_xbdtpskecm" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_refusal_b24ugksj42"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_refusal_tally_5p5qylj5jp" (
  "__delta_olds_refusal_tally_osfdmtyw7x" "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_refusal_tally_5p5qylj5jp" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_refusal_tally_mcpvvx5diu"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_refusal_tally_5p5qylj5jp" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_refusal_tally_mcpvvx5diu"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_refused_record_4rddi3s74x" (
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_refused_record_4rddi3s74x" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_refused_record_acxyn57xko"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_refused_record_acxyn57xko"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_subject_5qskepqkde" (
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_subject_5qskepqkde" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_subject_56bwdszcta"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_subject_5qskepqkde" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_subject_56bwdszcta"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_subject_gate_xxrhfcjssv" (
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_subject_gate_xxrhfcjssv" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_subject_gate_b7w7rvdd7s"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_subject_gate_b7w7rvdd7s"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_subject_gate_tally_4wdguwhdyy" (
  "__delta_olds_subject_gate_tally_6mepjvfwn7" "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_subject_gate_tally_4wdguwhdyy" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_subject_gate_tally_nqhbqf4o3h"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_subject_gate_tally_4wdguwhdyy" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_subject_gate_tally_nqhbqf4o3h"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_subject_ran_tally_6ovrkyznll" (
  "__delta_olds_subject_ran_tally_7blw3kge63" "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_subject_ran_tally_6ovrkyznll" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_subject_ran_tally_qo75rttfns"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_subject_ran_tally_6ovrkyznll" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_subject_ran_tally_qo75rttfns"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_subject_refusal_tally_tamn57jsnu" (
  "__delta_olds_subject_refusal_tally_4zsqjserkp" "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_subject_refusal_tally_tamn57jsnu" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_subject_refusal_tally_c3bqjcnrzv"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_subject_refusal_tally_tamn57jsnu" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_subject_refusal_tally_c3bqjcnrzv"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_rows_test_tally_wnztn7lu5r" (
  "__delta_olds_test_tally_mr2mxmpfxm" "checks"."__delta_olds_test_tally_mr2mxmpfxm"[]
);

REVOKE ALL ON TABLE "checks"."__judge_rows_test_tally_wnztn7lu5r" FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge_clear_test_tally_yactf66n7p"("__cleared" "pg_catalog"."tid"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) NESTED_LOOP_PLAIN(r2) TID_SCAN(r2)'
AS $$
BEGIN
  DELETE FROM "checks"."__judge_rows_test_tally_wnztn7lu5r" AS "r2" USING "pg_catalog"."unnest"("__cleared") AS "r1"("c1") WHERE "r2"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge_clear_test_tally_yactf66n7p"("pg_catalog"."tid"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__judge"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r6@r5) JOIN_ORDER(r8@r7 r9@r7) NESTED_LOOP_PLAIN(r9@r7) TID_SCAN(r9@r7) JOIN_ORDER(r15@r14 r16@r14 r17@r14) NESTED_LOOP_PLAIN(r16@r14) NESTED_LOOP_PLAIN(r17@r14) TID_SCAN(r16@r14) NO_GATHER(r14@r13) NO_GATHER(r13@r12) NO_GATHER(r12) TID_SCAN(r23@r22) JOIN_ORDER(r25@r24 r26@r24) NESTED_LOOP_PLAIN(r26@r24) TID_SCAN(r26@r24) JOIN_ORDER(r29 r30) NESTED_LOOP_PLAIN(r30) TID_SCAN(r30) NO_GATHER(r31)'
AS $$
DECLARE
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__seen" "pg_catalog"."tid";
  "__links" "pg_catalog"."tid"[];
  "__tids" "pg_catalog"."tid"[];
  "__tags" smallint[];
  "__walked_links" "pg_catalog"."tid"[];
  "__walked_tids" "pg_catalog"."tid"[];
  "__walked_tags" smallint[];
  "__tag" smallint;
  "__due" smallint[];
  "__part" smallint;
  "__lo" smallint;
  "__hi" smallint;
  "__again" boolean;
  "__netted_tids" "pg_catalog"."tid"[];
  "__netted_tags" smallint[];
  "__netted" "pg_catalog"."tid";
  "__cleared" "pg_catalog"."tid"[];
BEGIN
  "__due" := '{}'::smallint[];
  "__netted_tids" := '{}'::"pg_catalog"."tid"[];
  "__netted_tags" := '{}'::smallint[];
  INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r1" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r1"."ctid", "r1"."__last" INTO "__slot", "__head";
  IF "pg_catalog"."num_nonnulls"("__head") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r2" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r2"."__last") = 0 RETURNING "r2"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__head") RETURNING "r3"."ctid" INTO "__slot"; END IF;
  "__head" := COALESCE("__head", "__slot");
  WITH RECURSIVE "r4"("c1", "c2", "c3", "c4") AS ( SELECT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4" FROM (SELECT "r6"."ctid", "r6"."__of", "r6"."__prev", "r6"."__at" FROM "checks"."__judge_log_pr4b7zupbp" AS "r6" WHERE "r6"."ctid" = "__head" AND "pg_catalog"."num_nonnulls"("__head") > 0 OFFSET 0) AS "r5"("c1", "c2", "c3", "c4") UNION ALL SELECT "r7"."c1", "r7"."c2", "r7"."c3", "r7"."c4" FROM (SELECT "r9"."ctid", "r9"."__of", "r9"."__prev", "r9"."__at" FROM "r4" AS "r8" CROSS JOIN "checks"."__judge_log_pr4b7zupbp" AS "r9" WHERE "r9"."ctid" = "r8"."c3" AND "pg_catalog"."num_nonnulls"("r8"."c3") > 0 OFFSET 0) AS "r7"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r10"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r10"."c2"), '{}'::smallint[]) FROM "r4" AS "r10" INTO "__links", "__tids", "__tags";
  FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__tags") AS "r11"("c1") LOOP IF "__tag" < 7::smallint THEN IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{0,3}'::smallint[]; SELECT "checks"."__judge_net_pull_zyyppx34e5"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 0::smallint || "__netted_tags"; ELSE IF "__tag" < 2::smallint THEN "__due" := "__due" || '{2,4}'::smallint[]; SELECT "checks"."__judge_net_pull_done_kvqxrsfiq6"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 1::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; ELSE IF "__tag" < 6::smallint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 10::smallint THEN IF "__tag" < 8::smallint THEN "__due" := "__due" || '{1,5}'::smallint[]; SELECT "checks"."__judge_net_subject_hidhcsstfc"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 7::smallint || "__netted_tags"; ELSE IF "__tag" < 9::smallint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 12::smallint THEN IF "__tag" < 11::smallint THEN "__due" := "__due" || '{5}'::smallint[]; ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; ELSE IF "__tag" < 13::smallint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP;
  "__seen" := "__head";
  IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF;
  PERFORM "r12"."c5" FROM (SELECT "checks"."__borrow"("pg_catalog"."array_agg"("r13"."c1" ORDER BY "r13"."c3", "r13"."c1"), "pg_catalog"."array_agg"("r13"."c2" ORDER BY "r13"."c3", "r13"."c1"))::"pg_catalog"."text" FROM (SELECT "r14"."c1", "pg_catalog"."bool_or"("r14"."c2"), "r14"."c3", true FROM (SELECT "r17"."c1", true, ('{0,1}'::bigint[])[("r17"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__links") AS "r15"("c1") CROSS JOIN "checks"."__judge_log_pr4b7zupbp" AS "r16" CROSS JOIN LATERAL "pg_catalog"."unnest"("r16"."__locks") AS "r17"("c1") WHERE "r16"."ctid" = "r15"."c1" OFFSET 0) AS "r14"("c1", "c2", "c3") GROUP BY "r14"."c1", "r14"."c3") AS "r13"("c1", "c2", "c3", "c4") GROUP BY "r13"."c4") AS "r12"("c5");
  FOR "__lo", "__hi", "__again" IN SELECT ('{0,3,4}'::smallint[])["r18"."c1"] AS "c2", ('{3,4,6}'::smallint[])["r18"."c1"] AS "c3", ('{true,false,false}'::boolean[])["r18"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r18"("c1") ORDER BY "r18"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r19"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r19"("c1") WHERE "r19"."c1" >= "__lo" AND "r19"."c1" < "__hi" ORDER BY "r19"."c1" LOOP IF "__part" < 3::smallint THEN IF "__part" < 1::smallint THEN PERFORM "checks"."__judge_pull_dw5e5d77xj"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 2::smallint THEN PERFORM "checks"."__judge_ran_kfbg3xfolj"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "checks"."__judge_pull_done_2kek3qejpq"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; ELSE IF "__part" < 4::smallint THEN PERFORM "checks"."__judge_canonical_0631_b_953083033_b_5_6s7t3p3oe7"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE IF "__part" < 5::smallint THEN PERFORM "checks"."__judge_pull_done_o3arrrwqi3"("__tids", "__tags", "__netted_tids", "__netted_tags"); ELSE PERFORM "checks"."__judge_subject_7i6hgq44d4"("__tids", "__tags", "__netted_tids", "__netted_tags"); END IF; END IF; END IF; END LOOP; IF "__again" THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r20" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO SELECT RETURNING "r20"."ctid", "r20"."__last" INTO "__slot", "__head"; "__head" := COALESCE("__head", "__slot"); WITH RECURSIVE "r21"("c1", "c2", "c3", "c4") AS ( SELECT "r22"."c1", "r22"."c2", "r22"."c3", "r22"."c4" FROM (SELECT "r23"."ctid", "r23"."__of", "r23"."__prev", "r23"."__at" FROM "checks"."__judge_log_pr4b7zupbp" AS "r23" WHERE "r23"."ctid" = "__head" AND "__head" <> "__seen" OFFSET 0) AS "r22"("c1", "c2", "c3", "c4") UNION ALL SELECT "r24"."c1", "r24"."c2", "r24"."c3", "r24"."c4" FROM (SELECT "r26"."ctid", "r26"."__of", "r26"."__prev", "r26"."__at" FROM "r21" AS "r25" CROSS JOIN "checks"."__judge_log_pr4b7zupbp" AS "r26" WHERE "r26"."ctid" = "r25"."c3" AND "r25"."c3" <> "__seen" OFFSET 0) AS "r24"("c1", "c2", "c3", "c4") ) SELECT COALESCE("pg_catalog"."array_agg"("r27"."c1"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c4"), '{}'::"pg_catalog"."tid"[]), COALESCE("pg_catalog"."array_agg"("r27"."c2"), '{}'::smallint[]) FROM "r21" AS "r27" INTO "__walked_links", "__walked_tids", "__walked_tags"; "__links" := "__links" || "__walked_links"; "__tids" := "__tids" || "__walked_tids"; "__tags" := "__tags" || "__walked_tags"; FOR "__tag" IN SELECT DISTINCT "r28"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked_tags") AS "r28"("c1") LOOP IF "__tag" < 7::smallint THEN IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN "__due" := "__due" || '{0,3}'::smallint[]; SELECT "checks"."__judge_net_pull_zyyppx34e5"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 0::smallint || "__netted_tags"; ELSE IF "__tag" < 2::smallint THEN "__due" := "__due" || '{2,4}'::smallint[]; SELECT "checks"."__judge_net_pull_done_kvqxrsfiq6"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 1::smallint || "__netted_tags"; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{1}'::smallint[]; END IF; ELSE IF "__tag" < 6::smallint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 10::smallint THEN IF "__tag" < 8::smallint THEN "__due" := "__due" || '{1,5}'::smallint[]; SELECT "checks"."__judge_net_subject_hidhcsstfc"("__tids", "__tags") INTO "__netted"; "__netted_tids" := "__netted" || "__netted_tids"; "__netted_tags" := 7::smallint || "__netted_tags"; ELSE IF "__tag" < 9::smallint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 12::smallint THEN IF "__tag" < 11::smallint THEN "__due" := "__due" || '{5}'::smallint[]; ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; ELSE IF "__tag" < 13::smallint THEN "__due" := "__due" || '{4}'::smallint[]; ELSE "__due" := "__due" || '{3}'::smallint[]; END IF; END IF; END IF; END IF; END LOOP; "__seen" := "__head"; END IF; END LOOP;
  DELETE FROM "checks"."__judge_log_pr4b7zupbp" AS "r30" USING "pg_catalog"."unnest"("__links" || "__slot") AS "r29"("c1") WHERE "r30"."ctid" = "r29"."c1" ;
  FOR "__tag", "__cleared" IN SELECT "r31"."c2" AS "c1", "pg_catalog"."array_agg"("r31"."c1") AS "c2" FROM (SELECT "pg_catalog"."unnest"("__tids" || "__netted_tids") AS "c1", "pg_catalog"."unnest"("__tags" || "__netted_tags") AS "c2") AS "r31" GROUP BY "r31"."c2" LOOP IF "__tag" < 7::smallint THEN IF "__tag" < 3::smallint THEN IF "__tag" < 1::smallint THEN PERFORM "checks"."__judge_clear_pull_ivj5p5wk75"("__cleared"); ELSE IF "__tag" < 2::smallint THEN PERFORM "checks"."__judge_clear_pull_done_gzhwihdos5"("__cleared"); ELSE PERFORM "checks"."__judge_clear_pull_test_d6osfgadkm"("__cleared"); END IF; END IF; ELSE IF "__tag" < 5::smallint THEN IF "__tag" < 4::smallint THEN PERFORM "checks"."__judge_clear_ran_727dtupqui"("__cleared"); ELSE PERFORM "checks"."__judge_clear_refusal_b24ugksj42"("__cleared"); END IF; ELSE IF "__tag" < 6::smallint THEN PERFORM "checks"."__judge_clear_refusal_tally_mcpvvx5diu"("__cleared"); ELSE PERFORM "checks"."__judge_clear_refused_record_acxyn57xko"("__cleared"); END IF; END IF; END IF; ELSE IF "__tag" < 10::smallint THEN IF "__tag" < 8::smallint THEN PERFORM "checks"."__judge_clear_subject_56bwdszcta"("__cleared"); ELSE IF "__tag" < 9::smallint THEN PERFORM "checks"."__judge_clear_subject_gate_b7w7rvdd7s"("__cleared"); ELSE PERFORM "checks"."__judge_clear_subject_gate_tally_nqhbqf4o3h"("__cleared"); END IF; END IF; ELSE IF "__tag" < 12::smallint THEN IF "__tag" < 11::smallint THEN PERFORM "checks"."__judge_clear_subject_ran_tally_qo75rttfns"("__cleared"); ELSE PERFORM "checks"."__judge_clear_subject_refusal_tally_c3bqjcnrzv"("__cleared"); END IF; ELSE IF "__tag" < 13::smallint THEN PERFORM "checks"."__judge_clear_test_tally_yactf66n7p"("__cleared"); ELSE PERFORM "checks"."__judge_clear_canonical_0631_b_953083033_b_5_fxhqrrrgdt"("__cleared"); END IF; END IF; END IF; END IF; END LOOP;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "checks"."__judge_log_pr4b7zupbp" (
  "__xact" pg_catalog.xid8,
  "__moved" boolean,
  "__last" pg_catalog.tid,
  "__prev" pg_catalog.tid,
  "__of" smallint,
  "__locks" pg_catalog.int8[],
  "__at" pg_catalog.tid,
  CONSTRAINT "__judge_slot_auh6bxnx4m" UNIQUE ("__xact", "__moved")
);

REVOKE ALL ON TABLE "checks"."__judge_log_pr4b7zupbp" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "__judge"
  AFTER INSERT ON "checks"."__judge_log_pr4b7zupbp"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW WHEN ("pg_catalog"."num_nonnulls"(NEW."__xact", NEW."__of") = 2)
  EXECUTE FUNCTION "checks"."__judge"();

CREATE OR REPLACE FUNCTION "checks"."__held_pull_delete_67kmhrb5t7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", (-1)::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_aeqlclm2d7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" ("__delta_news_pull_aeqlclm2d7") VALUES ("__delta_news_pull_aeqlclm2d7") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_delete_67kmhrb5t7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_insert_mmk3tsgdyq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "news" AS "r1" INTO "__delta_news_pull_aeqlclm2d7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" ("__delta_news_pull_aeqlclm2d7") VALUES ("__delta_news_pull_aeqlclm2d7") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_insert_mmk3tsgdyq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_update_zvmnjww2uj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "__delta_news_pull_aeqlclm2d7";
  SELECT "__delta_news_pull_aeqlclm2d7" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", (-1)::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "__delta_news_pull_aeqlclm2d7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_kjprqupuhb" AS "r5" ("__delta_news_pull_aeqlclm2d7") VALUES ("__delta_news_pull_aeqlclm2d7") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 0::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_update_zvmnjww2uj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_done_delete_ookei7iu5m"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" ("__delta_news_pull_done_tak4ahdomq") VALUES ("__delta_news_pull_done_tak4ahdomq") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_done_delete_ookei7iu5m"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_done_insert_k423vh5msc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "news" AS "r1" INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" ("__delta_news_pull_done_tak4ahdomq") VALUES ("__delta_news_pull_done_tak4ahdomq") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_done_insert_k423vh5msc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_done_update_c4uf2io4d2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."refused" = "r1"."refused" AND "r2"."tests" = "r1"."tests") INTO "__delta_news_pull_done_tak4ahdomq";
  SELECT "__delta_news_pull_done_tak4ahdomq" || COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."refused" = "r3"."refused" AND "r4"."tests" = "r3"."tests") INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r5" ("__delta_news_pull_done_tak4ahdomq") VALUES ("__delta_news_pull_done_tak4ahdomq") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 1::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_done_update_c4uf2io4d2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_test_delete_ukyc552fbe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_test_cdatvpe2i2";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r2" ("__delta_news_pull_test_cdatvpe2i2") VALUES ("__delta_news_pull_test_cdatvpe2i2") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_test_delete_ukyc552fbe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_test_insert_rxuboig6op"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "news" AS "r1" INTO "__delta_news_pull_test_cdatvpe2i2";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r2" ("__delta_news_pull_test_cdatvpe2i2") VALUES ("__delta_news_pull_test_cdatvpe2i2") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_test_insert_rxuboig6op"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_pull_test_update_o6vhrwxu6z"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."test" = "r1"."test") INTO "__delta_news_pull_test_cdatvpe2i2";
  SELECT "__delta_news_pull_test_cdatvpe2i2" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."registry", "r3"."source", "r3"."store", "r3"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."test" = "r3"."test") INTO "__delta_news_pull_test_cdatvpe2i2";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r5" ("__delta_news_pull_test_cdatvpe2i2") VALUES ("__delta_news_pull_test_cdatvpe2i2") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 2::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_pull_test_update_o6vhrwxu6z"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_ran_delete_efnzlmf2ao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", (-1)::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "olds" AS "r1" INTO "__delta_news_ran_ikgk7i2d2d";
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN INSERT INTO "checks"."__judge_rows_ran_643kjgyvig" AS "r2" ("__delta_news_ran_ikgk7i2d2d") VALUES ("__delta_news_ran_ikgk7i2d2d") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_ran_delete_efnzlmf2ao"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_ran_insert_odhcxb5fhv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "news" AS "r1" INTO "__delta_news_ran_ikgk7i2d2d";
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN INSERT INTO "checks"."__judge_rows_ran_643kjgyvig" AS "r2" ("__delta_news_ran_ikgk7i2d2d") VALUES ("__delta_news_ran_ikgk7i2d2d") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_ran_insert_odhcxb5fhv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_ran_update_eavkmmb26p"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check") INTO "__delta_news_ran_ikgk7i2d2d";
  SELECT "__delta_news_ran_ikgk7i2d2d" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."digest", (-1)::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check") INTO "__delta_news_ran_ikgk7i2d2d";
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN INSERT INTO "checks"."__judge_rows_ran_643kjgyvig" AS "r5" ("__delta_news_ran_ikgk7i2d2d") VALUES ("__delta_news_ran_ikgk7i2d2d") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 3::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_ran_update_eavkmmb26p"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_refusal_delete_xifxlwctxd"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", (-1)::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "olds" AS "r1" INTO "__delta_news_refusal_zxawwqnl7j";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_xbdtpskecm" AS "r2" ("__delta_news_refusal_zxawwqnl7j") VALUES ("__delta_news_refusal_zxawwqnl7j") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_refusal_delete_xifxlwctxd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_refusal_insert_rn2maqgqmo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "news" AS "r1" INTO "__delta_news_refusal_zxawwqnl7j";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_xbdtpskecm" AS "r2" ("__delta_news_refusal_zxawwqnl7j") VALUES ("__delta_news_refusal_zxawwqnl7j") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_refusal_insert_rn2maqgqmo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_refusal_update_blvl3e7urn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check" AND "r2"."code" = "r1"."code" AND "r2"."path" = "r1"."path") INTO "__delta_news_refusal_zxawwqnl7j";
  SELECT "__delta_news_refusal_zxawwqnl7j" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."code", "r3"."digest", "r3"."path", "r3"."why", (-1)::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check" AND "r4"."code" = "r3"."code" AND "r4"."path" = "r3"."path") INTO "__delta_news_refusal_zxawwqnl7j";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_xbdtpskecm" AS "r5" ("__delta_news_refusal_zxawwqnl7j") VALUES ("__delta_news_refusal_zxawwqnl7j") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 4::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_refusal_update_blvl3e7urn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_refused_record_delete_bw2dfkcbzs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "olds" AS "r1" INTO "__delta_news_refused_record_6xtg3j6ysk";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN INSERT INTO "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r2" ("__delta_news_refused_record_6xtg3j6ysk") VALUES ("__delta_news_refused_record_6xtg3j6ysk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_refused_record_delete_bw2dfkcbzs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_refused_record_insert_4vnbxqfgs5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "news" AS "r1" INTO "__delta_news_refused_record_6xtg3j6ysk";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN INSERT INTO "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r2" ("__delta_news_refused_record_6xtg3j6ysk") VALUES ("__delta_news_refused_record_6xtg3j6ysk") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_refused_record_insert_4vnbxqfgs5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_refused_record_update_kjsg3nhfr5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."line" = "r1"."line") INTO "__delta_news_refused_record_6xtg3j6ysk";
  SELECT "__delta_news_refused_record_6xtg3j6ysk" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."identifier", "r3"."line", "r3"."reason", "r3"."source", "r3"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."line" = "r3"."line") INTO "__delta_news_refused_record_6xtg3j6ysk";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN INSERT INTO "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r5" ("__delta_news_refused_record_6xtg3j6ysk") VALUES ("__delta_news_refused_record_6xtg3j6ysk") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 6::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_refused_record_update_kjsg3nhfr5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_subject_delete_s44u7nprqr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", (-1)::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_2whsr2dyb3";
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_5qskepqkde" AS "r2" ("__delta_news_subject_2whsr2dyb3") VALUES ("__delta_news_subject_2whsr2dyb3") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_subject_delete_s44u7nprqr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_subject_insert_aludgi3vrw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "news" AS "r1" INTO "__delta_news_subject_2whsr2dyb3";
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_5qskepqkde" AS "r2" ("__delta_news_subject_2whsr2dyb3") VALUES ("__delta_news_subject_2whsr2dyb3") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_subject_insert_aludgi3vrw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_subject_update_bxkjwjw5xx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."gated" = "r1"."gated" AND "r2"."ran" = "r1"."ran" AND "r2"."refusals" = "r1"."refusals") INTO "__delta_news_subject_2whsr2dyb3";
  SELECT "__delta_news_subject_2whsr2dyb3" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."gated", "r3"."ran", "r3"."refusals", "r3"."registry", "r3"."test", (-1)::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."gated" = "r3"."gated" AND "r4"."ran" = "r3"."ran" AND "r4"."refusals" = "r3"."refusals") INTO "__delta_news_subject_2whsr2dyb3";
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_5qskepqkde" AS "r5" ("__delta_news_subject_2whsr2dyb3") VALUES ("__delta_news_subject_2whsr2dyb3") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 7::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_subject_update_bxkjwjw5xx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_subject_gate_delete_6qs3ov7xvn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", (-1)::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_gate_qb7bhcmvcs";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r2" ("__delta_news_subject_gate_qb7bhcmvcs") VALUES ("__delta_news_subject_gate_qb7bhcmvcs") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_subject_gate_delete_6qs3ov7xvn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_subject_gate_insert_z2iloyf7qh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "news" AS "r1" INTO "__delta_news_subject_gate_qb7bhcmvcs";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r2" ("__delta_news_subject_gate_qb7bhcmvcs") VALUES ("__delta_news_subject_gate_qb7bhcmvcs") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_subject_gate_insert_z2iloyf7qh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__held_subject_gate_update_tee7gmi7hs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r8)'
AS $$
DECLARE
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."grade" = "r1"."grade") INTO "__delta_news_subject_gate_qb7bhcmvcs";
  SELECT "__delta_news_subject_gate_qb7bhcmvcs" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."grade", (-1)::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."grade" = "r3"."grade") INTO "__delta_news_subject_gate_qb7bhcmvcs";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r5" ("__delta_news_subject_gate_qb7bhcmvcs") VALUES ("__delta_news_subject_gate_qb7bhcmvcs") RETURNING "r5"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r6"."__last") > 0 RETURNING "r6"."ctid", "r6"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r8" SET "__last" = "__row" WHERE "r8"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r9"."__last") = 0 RETURNING "r9"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__prev", "__of", "__at") VALUES ("__head", 8::smallint, "__rows") RETURNING "r10"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__held_subject_gate_update_tee7gmi7hs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[];
  "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", (-1)::smallint)::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"), '{}'::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) FROM "olds" AS "r1" INTO "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."source", "r2"."store")::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"), '{}'::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[]) FROM "olds" AS "r2" INTO "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") > 0 THEN INSERT INTO "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" AS "r3" ("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw", "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") VALUES ("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw", "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"), '{}'::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) FROM "news" AS "r1" INTO "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") > 0 THEN INSERT INTO "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" AS "r2" ("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") VALUES ("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" "checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[];
  "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv" "checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"), '{}'::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw";
  SELECT "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw" || COALESCE("pg_catalog"."array_agg"(("r3"."source", "r3"."store", (-1)::smallint)::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"), '{}'::"checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."source", "r5"."store")::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"), '{}'::"checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."store" = "r5"."store" AND "r6"."source" = "r5"."source") INTO "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv";
  IF "pg_catalog"."cardinality"("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw") > 0 OR "pg_catalog"."cardinality"("__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") > 0 THEN INSERT INTO "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" AS "r7" ("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw", "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") VALUES ("__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw", "__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv") RETURNING "r7"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 13::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__at") VALUES ("__head", 13::smallint, "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_delete_mnstulszpb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", (-1)::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_aeqlclm2d7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" ("__delta_news_pull_aeqlclm2d7") VALUES ("__delta_news_pull_aeqlclm2d7") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_aeqlclm2d7") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_delete_mnstulszpb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_insert_f6azcqcvvy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "news" AS "r1" INTO "__delta_news_pull_aeqlclm2d7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_kjprqupuhb" AS "r2" ("__delta_news_pull_aeqlclm2d7") VALUES ("__delta_news_pull_aeqlclm2d7") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_aeqlclm2d7") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_insert_f6azcqcvvy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_update_5hgmvcv62h"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_pull_aeqlclm2d7" "checks"."__delta_news_pull_aeqlclm2d7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "__delta_news_pull_aeqlclm2d7";
  SELECT "__delta_news_pull_aeqlclm2d7" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", (-1)::smallint)::"checks"."__delta_news_pull_aeqlclm2d7"), '{}'::"checks"."__delta_news_pull_aeqlclm2d7"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "__delta_news_pull_aeqlclm2d7";
  IF "pg_catalog"."cardinality"("__delta_news_pull_aeqlclm2d7") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_kjprqupuhb" AS "r5" ("__delta_news_pull_aeqlclm2d7") VALUES ("__delta_news_pull_aeqlclm2d7") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_aeqlclm2d7") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 0::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 0::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_update_5hgmvcv62h"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_done_delete_qs3rb4tv3n"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" ("__delta_news_pull_done_tak4ahdomq") VALUES ("__delta_news_pull_done_tak4ahdomq") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_done_tak4ahdomq") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_done_delete_qs3rb4tv3n"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_done_insert_swenkrfrnk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "news" AS "r1" INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r2" ("__delta_news_pull_done_tak4ahdomq") VALUES ("__delta_news_pull_done_tak4ahdomq") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_done_tak4ahdomq") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_done_insert_swenkrfrnk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_done_update_qhy5iygp4d"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_pull_done_tak4ahdomq" "checks"."__delta_news_pull_done_tak4ahdomq"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."refused" = "r1"."refused" AND "r2"."tests" = "r1"."tests") INTO "__delta_news_pull_done_tak4ahdomq";
  SELECT "__delta_news_pull_done_tak4ahdomq" || COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", (-1)::smallint)::"checks"."__delta_news_pull_done_tak4ahdomq"), '{}'::"checks"."__delta_news_pull_done_tak4ahdomq"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."refused" = "r3"."refused" AND "r4"."tests" = "r3"."tests") INTO "__delta_news_pull_done_tak4ahdomq";
  IF "pg_catalog"."cardinality"("__delta_news_pull_done_tak4ahdomq") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_done_c7ls23sgkz" AS "r5" ("__delta_news_pull_done_tak4ahdomq") VALUES ("__delta_news_pull_done_tak4ahdomq") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_done_tak4ahdomq") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 1::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 1::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_done_update_qhy5iygp4d"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_test_delete_ubhb452ney"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "olds" AS "r1" INTO "__delta_news_pull_test_cdatvpe2i2";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r2" ("__delta_news_pull_test_cdatvpe2i2") VALUES ("__delta_news_pull_test_cdatvpe2i2") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_test_cdatvpe2i2") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_test_delete_ubhb452ney"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_test_insert_yyo2is7yjy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "news" AS "r1" INTO "__delta_news_pull_test_cdatvpe2i2";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r2" ("__delta_news_pull_test_cdatvpe2i2") VALUES ("__delta_news_pull_test_cdatvpe2i2") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_test_cdatvpe2i2") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_test_insert_yyo2is7yjy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_pull_test_update_qfbw4vop5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_pull_test_cdatvpe2i2" "checks"."__delta_news_pull_test_cdatvpe2i2"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."test" = "r1"."test") INTO "__delta_news_pull_test_cdatvpe2i2";
  SELECT "__delta_news_pull_test_cdatvpe2i2" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."registry", "r3"."source", "r3"."store", "r3"."test", (-1)::smallint)::"checks"."__delta_news_pull_test_cdatvpe2i2"), '{}'::"checks"."__delta_news_pull_test_cdatvpe2i2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."test" = "r3"."test") INTO "__delta_news_pull_test_cdatvpe2i2";
  IF "pg_catalog"."cardinality"("__delta_news_pull_test_cdatvpe2i2") > 0 THEN INSERT INTO "checks"."__judge_rows_pull_test_xptmhqcyti" AS "r5" ("__delta_news_pull_test_cdatvpe2i2") VALUES ("__delta_news_pull_test_cdatvpe2i2") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_pull_test_cdatvpe2i2") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 2::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 2::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_pull_test_update_qfbw4vop5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_ran_delete_lnadvxoddp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", (-1)::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "olds" AS "r1" INTO "__delta_news_ran_ikgk7i2d2d";
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN INSERT INTO "checks"."__judge_rows_ran_643kjgyvig" AS "r2" ("__delta_news_ran_ikgk7i2d2d") VALUES ("__delta_news_ran_ikgk7i2d2d") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_ran_ikgk7i2d2d") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_ran_delete_lnadvxoddp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_ran_insert_eagnholxhn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "news" AS "r1" INTO "__delta_news_ran_ikgk7i2d2d";
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN INSERT INTO "checks"."__judge_rows_ran_643kjgyvig" AS "r2" ("__delta_news_ran_ikgk7i2d2d") VALUES ("__delta_news_ran_ikgk7i2d2d") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_ran_ikgk7i2d2d") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_ran_insert_eagnholxhn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_ran_update_bgzb5gnsz5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_ran_ikgk7i2d2d" "checks"."__delta_news_ran_ikgk7i2d2d"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check") INTO "__delta_news_ran_ikgk7i2d2d";
  SELECT "__delta_news_ran_ikgk7i2d2d" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."digest", (-1)::smallint)::"checks"."__delta_news_ran_ikgk7i2d2d"), '{}'::"checks"."__delta_news_ran_ikgk7i2d2d"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check") INTO "__delta_news_ran_ikgk7i2d2d";
  IF "pg_catalog"."cardinality"("__delta_news_ran_ikgk7i2d2d") > 0 THEN INSERT INTO "checks"."__judge_rows_ran_643kjgyvig" AS "r5" ("__delta_news_ran_ikgk7i2d2d") VALUES ("__delta_news_ran_ikgk7i2d2d") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_ran_ikgk7i2d2d") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 3::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 3::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_ran_update_bgzb5gnsz5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refusal_delete_746xoa3tze"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", (-1)::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "olds" AS "r1" INTO "__delta_news_refusal_zxawwqnl7j";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_xbdtpskecm" AS "r2" ("__delta_news_refusal_zxawwqnl7j") VALUES ("__delta_news_refusal_zxawwqnl7j") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_refusal_zxawwqnl7j") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refusal_delete_746xoa3tze"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refusal_insert_czxmoqafhe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "news" AS "r1" INTO "__delta_news_refusal_zxawwqnl7j";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_xbdtpskecm" AS "r2" ("__delta_news_refusal_zxawwqnl7j") VALUES ("__delta_news_refusal_zxawwqnl7j") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_refusal_zxawwqnl7j") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refusal_insert_czxmoqafhe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refusal_update_3wlglxenqb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_refusal_zxawwqnl7j" "checks"."__delta_news_refusal_zxawwqnl7j"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check" AND "r2"."code" = "r1"."code" AND "r2"."path" = "r1"."path") INTO "__delta_news_refusal_zxawwqnl7j";
  SELECT "__delta_news_refusal_zxawwqnl7j" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."code", "r3"."digest", "r3"."path", "r3"."why", (-1)::smallint)::"checks"."__delta_news_refusal_zxawwqnl7j"), '{}'::"checks"."__delta_news_refusal_zxawwqnl7j"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check" AND "r4"."code" = "r3"."code" AND "r4"."path" = "r3"."path") INTO "__delta_news_refusal_zxawwqnl7j";
  IF "pg_catalog"."cardinality"("__delta_news_refusal_zxawwqnl7j") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_xbdtpskecm" AS "r5" ("__delta_news_refusal_zxawwqnl7j") VALUES ("__delta_news_refusal_zxawwqnl7j") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_refusal_zxawwqnl7j") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 4::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 4::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refusal_update_3wlglxenqb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refusal_tally_delete_4cwckhnr32"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_refusal_tally_osfdmtyw7x" "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"checks"."__delta_olds_refusal_tally_osfdmtyw7x"), '{}'::"checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]) FROM "olds" AS "r1" INTO "__delta_olds_refusal_tally_osfdmtyw7x";
  IF "pg_catalog"."cardinality"("__delta_olds_refusal_tally_osfdmtyw7x") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_tally_5p5qylj5jp" AS "r2" ("__delta_olds_refusal_tally_osfdmtyw7x") VALUES ("__delta_olds_refusal_tally_osfdmtyw7x") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refusal_tally_delete_4cwckhnr32"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refusal_tally_update_muugoyen2l"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_olds_refusal_tally_osfdmtyw7x" "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"checks"."__delta_olds_refusal_tally_osfdmtyw7x"), '{}'::"checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "__delta_olds_refusal_tally_osfdmtyw7x";
  IF "pg_catalog"."cardinality"("__delta_olds_refusal_tally_osfdmtyw7x") > 0 THEN INSERT INTO "checks"."__judge_rows_refusal_tally_5p5qylj5jp" AS "r3" ("__delta_olds_refusal_tally_osfdmtyw7x") VALUES ("__delta_olds_refusal_tally_osfdmtyw7x") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 5::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 5::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refusal_tally_update_muugoyen2l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refused_record_delete_upgbtchbht"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "olds" AS "r1" INTO "__delta_news_refused_record_6xtg3j6ysk";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN INSERT INTO "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r2" ("__delta_news_refused_record_6xtg3j6ysk") VALUES ("__delta_news_refused_record_6xtg3j6ysk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_refused_record_6xtg3j6ysk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refused_record_delete_upgbtchbht"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refused_record_insert_zwvtriaaag"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "news" AS "r1" INTO "__delta_news_refused_record_6xtg3j6ysk";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN INSERT INTO "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r2" ("__delta_news_refused_record_6xtg3j6ysk") VALUES ("__delta_news_refused_record_6xtg3j6ysk") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_refused_record_6xtg3j6ysk") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refused_record_insert_zwvtriaaag"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_refused_record_update_hux6i6wfhs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_refused_record_6xtg3j6ysk" "checks"."__delta_news_refused_record_6xtg3j6ysk"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."line" = "r1"."line") INTO "__delta_news_refused_record_6xtg3j6ysk";
  SELECT "__delta_news_refused_record_6xtg3j6ysk" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."identifier", "r3"."line", "r3"."reason", "r3"."source", "r3"."store", (-1)::smallint)::"checks"."__delta_news_refused_record_6xtg3j6ysk"), '{}'::"checks"."__delta_news_refused_record_6xtg3j6ysk"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."line" = "r3"."line") INTO "__delta_news_refused_record_6xtg3j6ysk";
  IF "pg_catalog"."cardinality"("__delta_news_refused_record_6xtg3j6ysk") > 0 THEN INSERT INTO "checks"."__judge_rows_refused_record_4rddi3s74x" AS "r5" ("__delta_news_refused_record_6xtg3j6ysk") VALUES ("__delta_news_refused_record_6xtg3j6ysk") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 0::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_refused_record_6xtg3j6ysk") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 6::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 6::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_refused_record_update_hux6i6wfhs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_delete_ozzxnpjmxa"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", (-1)::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_2whsr2dyb3";
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_5qskepqkde" AS "r2" ("__delta_news_subject_2whsr2dyb3") VALUES ("__delta_news_subject_2whsr2dyb3") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_delete_ozzxnpjmxa"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_insert_3pcy5m5lgy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "news" AS "r1" INTO "__delta_news_subject_2whsr2dyb3";
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_5qskepqkde" AS "r2" ("__delta_news_subject_2whsr2dyb3") VALUES ("__delta_news_subject_2whsr2dyb3") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_insert_3pcy5m5lgy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_update_mgfh7qcifj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_subject_2whsr2dyb3" "checks"."__delta_news_subject_2whsr2dyb3"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."gated" = "r1"."gated" AND "r2"."ran" = "r1"."ran" AND "r2"."refusals" = "r1"."refusals") INTO "__delta_news_subject_2whsr2dyb3";
  SELECT "__delta_news_subject_2whsr2dyb3" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."gated", "r3"."ran", "r3"."refusals", "r3"."registry", "r3"."test", (-1)::smallint)::"checks"."__delta_news_subject_2whsr2dyb3"), '{}'::"checks"."__delta_news_subject_2whsr2dyb3"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."gated" = "r3"."gated" AND "r4"."ran" = "r3"."ran" AND "r4"."refusals" = "r3"."refusals") INTO "__delta_news_subject_2whsr2dyb3";
  IF "pg_catalog"."cardinality"("__delta_news_subject_2whsr2dyb3") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_5qskepqkde" AS "r5" ("__delta_news_subject_2whsr2dyb3") VALUES ("__delta_news_subject_2whsr2dyb3") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_2whsr2dyb3") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 7::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 7::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_update_mgfh7qcifj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_gate_delete_cjetootbig"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", (-1)::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "olds" AS "r1" INTO "__delta_news_subject_gate_qb7bhcmvcs";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r2" ("__delta_news_subject_gate_qb7bhcmvcs") VALUES ("__delta_news_subject_gate_qb7bhcmvcs") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_gate_qb7bhcmvcs") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_gate_delete_cjetootbig"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_gate_insert_3c65fw2gpf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3) TID_SCAN(r7)'
AS $$
DECLARE
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "news" AS "r1" INTO "__delta_news_subject_gate_qb7bhcmvcs";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r2" ("__delta_news_subject_gate_qb7bhcmvcs") VALUES ("__delta_news_subject_gate_qb7bhcmvcs") RETURNING "r2"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_gate_qb7bhcmvcs") AS "r4") AS "r3"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r5"."__last") > 0 RETURNING "r5"."ctid", "r5"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r6"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r7" SET "__last" = "__row" WHERE "r7"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r8"."__last") = 0 RETURNING "r8"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r10" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_gate_insert_3c65fw2gpf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_gate_update_nd77m7cr27"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) NO_GATHER(r6) TID_SCAN(r10)'
AS $$
DECLARE
  "__delta_news_subject_gate_qb7bhcmvcs" "checks"."__delta_news_subject_gate_qb7bhcmvcs"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."grade" = "r1"."grade") INTO "__delta_news_subject_gate_qb7bhcmvcs";
  SELECT "__delta_news_subject_gate_qb7bhcmvcs" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."grade", (-1)::smallint)::"checks"."__delta_news_subject_gate_qb7bhcmvcs"), '{}'::"checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."grade" = "r3"."grade") INTO "__delta_news_subject_gate_qb7bhcmvcs";
  IF "pg_catalog"."cardinality"("__delta_news_subject_gate_qb7bhcmvcs") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_xxrhfcjssv" AS "r5" ("__delta_news_subject_gate_qb7bhcmvcs") VALUES ("__delta_news_subject_gate_qb7bhcmvcs") RETURNING "r5"."ctid" INTO "__rows"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 281474976710656::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 281474976710655::bigint) FROM "pg_catalog"."unnest"("__delta_news_subject_gate_qb7bhcmvcs") AS "r7") AS "r6"("c1") INTO "__locks"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__of", "__locks", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 8::smallint, "__locks", "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r8"."__last") > 0 RETURNING "r8"."ctid", "r8"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r9"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r10" SET "__last" = "__row" WHERE "r10"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r11" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r11"."__last") = 0 RETURNING "r11"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r12" ("__prev", "__of", "__locks", "__at") VALUES ("__head", 8::smallint, "__locks", "__rows") RETURNING "r12"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r13" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_gate_update_nd77m7cr27"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_gate_tally_delete_xauk7kizpr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_subject_gate_tally_6mepjvfwn7" "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"), '{}'::"checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]) FROM "olds" AS "r1" INTO "__delta_olds_subject_gate_tally_6mepjvfwn7";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_gate_tally_6mepjvfwn7") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_tally_4wdguwhdyy" AS "r2" ("__delta_olds_subject_gate_tally_6mepjvfwn7") VALUES ("__delta_olds_subject_gate_tally_6mepjvfwn7") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_gate_tally_delete_xauk7kizpr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_gate_tally_update_mahm6zxx7e"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_olds_subject_gate_tally_6mepjvfwn7" "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"), '{}'::"checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "__delta_olds_subject_gate_tally_6mepjvfwn7";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_gate_tally_6mepjvfwn7") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_gate_tally_4wdguwhdyy" AS "r3" ("__delta_olds_subject_gate_tally_6mepjvfwn7") VALUES ("__delta_olds_subject_gate_tally_6mepjvfwn7") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 9::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 9::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_gate_tally_update_mahm6zxx7e"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_ran_tally_delete_uutehr75zw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_subject_ran_tally_7blw3kge63" "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"checks"."__delta_olds_subject_ran_tally_7blw3kge63"), '{}'::"checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]) FROM "olds" AS "r1" INTO "__delta_olds_subject_ran_tally_7blw3kge63";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_ran_tally_7blw3kge63") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_ran_tally_6ovrkyznll" AS "r2" ("__delta_olds_subject_ran_tally_7blw3kge63") VALUES ("__delta_olds_subject_ran_tally_7blw3kge63") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_ran_tally_delete_uutehr75zw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_ran_tally_update_oqoi6buqsw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_olds_subject_ran_tally_7blw3kge63" "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"checks"."__delta_olds_subject_ran_tally_7blw3kge63"), '{}'::"checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "__delta_olds_subject_ran_tally_7blw3kge63";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_ran_tally_7blw3kge63") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_ran_tally_6ovrkyznll" AS "r3" ("__delta_olds_subject_ran_tally_7blw3kge63") VALUES ("__delta_olds_subject_ran_tally_7blw3kge63") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 10::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 10::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_ran_tally_update_oqoi6buqsw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_subject_refusal_tally_4zsqjserkp" "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"), '{}'::"checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]) FROM "olds" AS "r1" INTO "__delta_olds_subject_refusal_tally_4zsqjserkp";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_refusal_tally_4zsqjserkp") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_refusal_tally_tamn57jsnu" AS "r2" ("__delta_olds_subject_refusal_tally_4zsqjserkp") VALUES ("__delta_olds_subject_refusal_tally_4zsqjserkp") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_subject_refusal_tally_update_s5puowkasl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_olds_subject_refusal_tally_4zsqjserkp" "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"), '{}'::"checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "__delta_olds_subject_refusal_tally_4zsqjserkp";
  IF "pg_catalog"."cardinality"("__delta_olds_subject_refusal_tally_4zsqjserkp") > 0 THEN INSERT INTO "checks"."__judge_rows_subject_refusal_tally_tamn57jsnu" AS "r3" ("__delta_olds_subject_refusal_tally_4zsqjserkp") VALUES ("__delta_olds_subject_refusal_tally_4zsqjserkp") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 11::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 11::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_subject_refusal_tally_update_s5puowkasl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_test_tally_delete_adzll2lg36"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r5)'
AS $$
DECLARE
  "__delta_olds_test_tally_mr2mxmpfxm" "checks"."__delta_olds_test_tally_mr2mxmpfxm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"checks"."__delta_olds_test_tally_mr2mxmpfxm"), '{}'::"checks"."__delta_olds_test_tally_mr2mxmpfxm"[]) FROM "olds" AS "r1" INTO "__delta_olds_test_tally_mr2mxmpfxm";
  IF "pg_catalog"."cardinality"("__delta_olds_test_tally_mr2mxmpfxm") > 0 THEN INSERT INTO "checks"."__judge_rows_test_tally_wnztn7lu5r" AS "r2" ("__delta_olds_test_tally_mr2mxmpfxm") VALUES ("__delta_olds_test_tally_mr2mxmpfxm") RETURNING "r2"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r3" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r3"."__last") > 0 RETURNING "r3"."ctid", "r3"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r4"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r5" SET "__last" = "__row" WHERE "r5"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r6" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r6"."__last") = 0 RETURNING "r6"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r7"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_test_tally_delete_adzll2lg36"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__capture_test_tally_update_xctou5wsvf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r6)'
AS $$
DECLARE
  "__delta_olds_test_tally_mr2mxmpfxm" "checks"."__delta_olds_test_tally_mr2mxmpfxm"[];
  "__slot" "pg_catalog"."tid";
  "__head" "pg_catalog"."tid";
  "__row" "pg_catalog"."tid";
  "__rows" "pg_catalog"."tid";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"checks"."__delta_olds_test_tally_mr2mxmpfxm"), '{}'::"checks"."__delta_olds_test_tally_mr2mxmpfxm"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "__delta_olds_test_tally_mr2mxmpfxm";
  IF "pg_catalog"."cardinality"("__delta_olds_test_tally_mr2mxmpfxm") > 0 THEN INSERT INTO "checks"."__judge_rows_test_tally_wnztn7lu5r" AS "r3" ("__delta_olds_test_tally_mr2mxmpfxm") VALUES ("__delta_olds_test_tally_mr2mxmpfxm") RETURNING "r3"."ctid" INTO "__rows"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r4" ("__xact", "__moved", "__of", "__at") VALUES ("pg_catalog"."pg_current_xact_id"(), false, 12::smallint, "__rows") ON CONFLICT ("__xact", "__moved") DO SELECT WHERE "pg_catalog"."num_nonnulls"("r4"."__last") > 0 RETURNING "r4"."ctid", "r4"."__last" INTO "__slot", "__head"; IF "pg_catalog"."num_nonnulls"("__head") > 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r5" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r5"."ctid" INTO "__row"; UPDATE "checks"."__judge_log_pr4b7zupbp" AS "r6" SET "__last" = "__row" WHERE "r6"."ctid" = "__slot" ; ELSIF "pg_catalog"."num_nonnulls"("__slot") = 0 THEN INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r7" ("__xact", "__moved") VALUES ("pg_catalog"."pg_current_xact_id"(), false) ON CONFLICT ("__xact", "__moved") DO UPDATE SET "__moved" = true WHERE "pg_catalog"."num_nonnulls"("r7"."__last") = 0 RETURNING "r7"."ctid" INTO "__head"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r8" ("__prev", "__of", "__at") VALUES ("__head", 12::smallint, "__rows") RETURNING "r8"."ctid" INTO "__row"; INSERT INTO "checks"."__judge_log_pr4b7zupbp" AS "r9" ("__xact", "__moved", "__last") VALUES ("pg_catalog"."pg_current_xact_id"(), false, "__row") ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__capture_test_tally_update_xctou5wsvf"() FROM PUBLIC;

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "check_pulls"."__stored_s5a2oxz5d2"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_gate_tally_delete_xauk7kizpr"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "check_pulls"."__stored_s5a2oxz5d2"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_gate_tally_update_mahm6zxx7e"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "check_pulls"."__stored_rdvee62xwf"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "check_pulls"."__stored_rdvee62xwf"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_refusal_tally_update_s5puowkasl"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "check_pulls"."__stored_wbziovqxhw"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_test_tally_delete_adzll2lg36"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "check_pulls"."__stored_wbziovqxhw"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_test_tally_update_xctou5wsvf"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "check_pulls"."__stored_woa4twhhcv"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refusal_tally_delete_4cwckhnr32"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "check_pulls"."__stored_woa4twhhcv"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refusal_tally_update_muugoyen2l"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "check_pulls"."__stored_orjelfr7bu"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_ran_tally_delete_uutehr75zw"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "check_pulls"."__stored_orjelfr7bu"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_ran_tally_update_oqoi6buqsw"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_delete_mnstulszpb"('"checks"."__held_pull_delete_67kmhrb5t7"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_insert_f6azcqcvvy"('"checks"."__held_pull_insert_mmk3tsgdyq"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_update_5hgmvcv62h"('"checks"."__held_pull_update_zvmnjww2uj"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull_done"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_done_delete_qs3rb4tv3n"('"checks"."__held_pull_done_delete_ookei7iu5m"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull_done"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_done_insert_swenkrfrnk"('"checks"."__held_pull_done_insert_k423vh5msc"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull_done"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_done_update_qhy5iygp4d"('"checks"."__held_pull_done_update_c4uf2io4d2"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull_test"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_test_delete_ubhb452ney"('"checks"."__held_pull_test_delete_ukyc552fbe"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull_test"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_test_insert_yyo2is7yjy"('"checks"."__held_pull_test_insert_rxuboig6op"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull_test"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_pull_test_update_qfbw4vop5y"('"checks"."__held_pull_test_update_o6vhrwxu6z"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."ran"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_ran_delete_lnadvxoddp"('"checks"."__held_ran_delete_efnzlmf2ao"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."ran"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_ran_insert_eagnholxhn"('"checks"."__held_ran_insert_odhcxb5fhv"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."ran"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_ran_update_bgzb5gnsz5"('"checks"."__held_ran_update_eavkmmb26p"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."refusal"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refusal_delete_746xoa3tze"('"checks"."__held_refusal_delete_xifxlwctxd"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."refusal"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refusal_insert_czxmoqafhe"('"checks"."__held_refusal_insert_rn2maqgqmo"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."refusal"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refusal_update_3wlglxenqb"('"checks"."__held_refusal_update_blvl3e7urn"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."refused_record"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refused_record_delete_upgbtchbht"('"checks"."__held_refused_record_delete_bw2dfkcbzs"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."refused_record"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refused_record_insert_zwvtriaaag"('"checks"."__held_refused_record_insert_4vnbxqfgs5"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."refused_record"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_refused_record_update_hux6i6wfhs"('"checks"."__held_refused_record_update_kjsg3nhfr5"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."subject"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_delete_ozzxnpjmxa"('"checks"."__held_subject_delete_s44u7nprqr"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."subject"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_insert_3pcy5m5lgy"('"checks"."__held_subject_insert_aludgi3vrw"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."subject"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_update_mgfh7qcifj"('"checks"."__held_subject_update_bxkjwjw5xx"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."subject_gate"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_gate_delete_cjetootbig"('"checks"."__held_subject_gate_delete_6qs3ov7xvn"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."subject_gate"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_gate_insert_3c65fw2gpf"('"checks"."__held_subject_gate_insert_z2iloyf7qh"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."subject_gate"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_subject_gate_update_nd77m7cr27"('"checks"."__held_subject_gate_update_tee7gmi7hs"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."__stored_rhlvzxu36g"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."__stored_rhlvzxu36g"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."__stored_rhlvzxu36g"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"();

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_gburni5gum"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."registry", OLD."source", OLD."store"), (NEW."kind", NEW."registry", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_gburni5gum"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_done_rt4fwkwfok"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."refused", OLD."source", OLD."store", OLD."tests"), (NEW."refused", NEW."source", NEW."store", NEW."tests")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_done_rt4fwkwfok"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_pull_test_x27had43pi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."registry", OLD."source", OLD."store", OLD."test"), (NEW."digest", NEW."registry", NEW."source", NEW."store", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_pull_test_x27had43pi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_ran_pkvsy2ltvu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."digest"), (NEW."check", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_ran_pkvsy2ltvu"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_refusal_wi74baehbo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."code", OLD."digest", OLD."path", OLD."why"), (NEW."check", NEW."code", NEW."digest", NEW."path", NEW."why")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_refusal_wi74baehbo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_refused_record_snt36vhdvt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."line", OLD."source", OLD."store"), (NEW."identifier", NEW."line", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_refused_record_snt36vhdvt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_subject_ar2dhlnvec"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."gated", OLD."ran", OLD."refusals", OLD."registry", OLD."test"), (NEW."digest", NEW."gated", NEW."ran", NEW."refusals", NEW."registry", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_subject_ar2dhlnvec"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "checks"."__immutable_subject_gate_k4joufpku3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'TRUNCATE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a TRUNCATE of an immutable relation removes its rows' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; ELSIF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."grade"), (NEW."digest", NEW."grade")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "checks"."__immutable_subject_gate_k4joufpku3"() FROM PUBLIC;

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."pull"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_gburni5gum"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."pull"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_pull_gburni5gum"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."pull_done"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_done_rt4fwkwfok"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."pull_done"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_pull_done_rt4fwkwfok"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."pull_test"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_pull_test_x27had43pi"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."pull_test"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_pull_test_x27had43pi"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."ran"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_ran_pkvsy2ltvu"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."ran"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_ran_pkvsy2ltvu"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."refusal"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_refusal_wi74baehbo"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."refusal"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_refusal_wi74baehbo"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."refused_record"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_refused_record_snt36vhdvt"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."refused_record"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_refused_record_snt36vhdvt"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."subject"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_subject_ar2dhlnvec"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."subject"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_subject_ar2dhlnvec"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks"."subject_gate"
  FOR EACH ROW EXECUTE FUNCTION "checks"."__immutable_subject_gate_k4joufpku3"();

CREATE TRIGGER "__immutable_truncate"
  BEFORE TRUNCATE ON "checks"."subject_gate"
  FOR EACH STATEMENT EXECUTE FUNCTION "checks"."__immutable_subject_gate_k4joufpku3"();

-- The full violation query of law __subject_in_subject_gate_tally_wubb7rbuwv.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."digest", "r1"."gated" FROM "checks"."subject" AS "r1" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r3"."digest" FROM "check_pulls"."__stored_s5a2oxz5d2" AS "r3" WHERE "r3"."digest" = "r1"."digest" AND "r3"."n" = "r1"."gated" OFFSET 0) AS "r2"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_gate_tally_wubb7rbuwv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_gate_tally_wubb7rbuwv'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __subject_in_subject_refusal_tally_27vfij2eh5.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r4"."digest", "r4"."refusals" FROM "checks"."subject" AS "r4" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r6"."digest" FROM "check_pulls"."__stored_rdvee62xwf" AS "r6" WHERE "r6"."digest" = "r4"."digest" AND "r6"."n" = "r4"."refusals" OFFSET 0) AS "r5"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_refusal_tally_27vfij2eh5 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_refusal_tally_27vfij2eh5'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __pull_done_in_refusal_tally_ak7lc2vgfi.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r7"."store", "r7"."source", "r7"."refused" FROM "checks"."pull_done" AS "r7" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r9"."store" FROM "check_pulls"."__stored_woa4twhhcv" AS "r9" WHERE "r9"."store" = "r7"."store" AND "r9"."source" = "r7"."source" AND "r9"."n" = "r7"."refused" OFFSET 0) AS "r8"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_refusal_tally_ak7lc2vgfi is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_refusal_tally_ak7lc2vgfi'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __pull_done_in_test_tally_f5zcza4f7j.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r10"."store", "r10"."source", "r10"."tests" FROM "checks"."pull_done" AS "r10" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r12"."store" FROM "check_pulls"."__stored_wbziovqxhw" AS "r12" WHERE "r12"."store" = "r10"."store" AND "r12"."source" = "r10"."source" AND "r12"."n" = "r10"."tests" OFFSET 0) AS "r11"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_test_tally_f5zcza4f7j is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_test_tally_f5zcza4f7j'::"pg_catalog"."text"; END IF;
END
$$;

-- The full violation query of law __subject_in_subject_ran_tally_lvg5wfcrvf.
DO $$
BEGIN
  PERFORM 1 FROM (SELECT "r13"."digest", "r13"."ran" FROM "checks"."subject" AS "r13" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r15"."digest" FROM "check_pulls"."__stored_orjelfr7bu" AS "r15" WHERE "r15"."digest" = "r13"."digest" AND "r15"."n" = "r13"."ran" OFFSET 0) AS "r14"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_ran_tally_lvg5wfcrvf is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_ran_tally_lvg5wfcrvf'::"pg_catalog"."text"; END IF;
END
$$;

COMMENT ON FUNCTION "checks"."__judge_pull_done_in_refusal_tally_dwhbp4bwty"("checks"."__delta_news_pull_done_tak4ahdomq"[], "checks"."__delta_olds_refusal_tally_osfdmtyw7x"[]) IS 'the rule judge''s block of rule PullDone(store, source, refused) in RefusalTally(store, source, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_pull_done_in_test_tally_ima7vrrlc3"("checks"."__delta_news_pull_done_tak4ahdomq"[], "checks"."__delta_olds_test_tally_mr2mxmpfxm"[]) IS 'the rule judge''s block of rule PullDone(store, source, tests) in TestTally(store, source, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_subject_in_subject_gate_tally_kjuquogjf6"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_olds_subject_gate_tally_6mepjvfwn7"[]) IS 'the rule judge''s block of rule Subject(digest, gated) in SubjectGateTally(digest, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_subject_in_subject_ran_tally_dsgywdctgc"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_olds_subject_ran_tally_7blw3kge63"[]) IS 'the rule judge''s block of rule Subject(digest, ran) in SubjectRanTally(digest, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_subject_in_subject_refusal_tally_avgdemxp2r"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_olds_subject_refusal_tally_4zsqjserkp"[]) IS 'the rule judge''s block of rule Subject(digest, refusals) in SubjectRefusalTally(digest, n) over its units';

COMMENT ON FUNCTION "checks"."__judge_net_canonical_0631_b_953083033_b_5_dgflfy6mvu"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of __canonical_0631b953083033b5 the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_pull_zyyppx34e5"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Pull the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_pull_done_kvqxrsfiq6"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of PullDone the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_pull_test_k5iyderf32"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of PullTest the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_ran_tkpsmpzwfh"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Ran the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_refusal_pns4rphpgx"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Refusal the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_refusal_tally_gpvrugr7fu"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of RefusalTally the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_refused_record_yd57qj2lh2"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of RefusedRecord the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_subject_hidhcsstfc"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of Subject the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_subject_gate_lw5bcr4sxe"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of SubjectGate the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_subject_gate_tally_s6yr25oi4q"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of SubjectGateTally the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_subject_ran_tally_q2bmpycz2m"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of SubjectRanTally the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_net_subject_refusal_tally_bgxbkpmks4"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of SubjectRefusalTally the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_subject_7i6hgq44d4"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of Subject and the relations its rules join it to';

COMMENT ON FUNCTION "checks"."__judge_net_test_tally_lnawvwlmpd"("pg_catalog"."tid"[], smallint[]) IS 'the netting of the deltas of TestTally the rule judge''s parts read';

COMMENT ON FUNCTION "checks"."__judge_pull_done_o3arrrwqi3"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the rule judge of the deltas of PullDone and the relations its rules join it to';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_0631_b_953083033_b_5_td4sxvefs2"("checks"."__delta_news_pull_done_tak4ahdomq"[]) IS 'the rule judge''s upkeep of stored relation __canonical_0631b953083033b5: the facts a write gains';

COMMENT ON FUNCTION "checks"."__judge_pull_done_2kek3qejpq"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of PullDone and the relations they read beside it';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_sinb37a4i6"("checks"."__delta_olds_canonical_0631_b_953083033_b_5_c4pa3fb3iv"[], "checks"."__delta_news_pull_aeqlclm2d7"[]) IS 'the rule judge''s upkeep of stored relation __canonical_13dbdca2da8f176d: the facts a write gains';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_wmftw2rzak"("checks"."__delta_news_canonical_0631_b_953083033_b_5_jb4nkobylw"[]) IS 'the rule judge''s upkeep of stored relation __canonical_13dbdca2da8f176d: the facts a write withdraws';

COMMENT ON FUNCTION "checks"."__judge_canonical_0631_b_953083033_b_5_6s7t3p3oe7"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_0631b953083033b5 and the relations they read beside it';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_yjmz2xjdvi"("checks"."__delta_news_ran_ikgk7i2d2d"[]) IS 'the rule judge''s upkeep of stored relation __canonical_dd56f56889185591: the facts a write gains';

COMMENT ON FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_az5jitduno"("checks"."__delta_news_refusal_zxawwqnl7j"[]) IS 'the rule judge''s upkeep of stored relation __canonical_dd56f56889185591: the facts a write withdraws';

COMMENT ON FUNCTION "checks"."__upkeep_refusal_tally_vox2u2dmzn"("checks"."__delta_news_pull_aeqlclm2d7"[], "checks"."__delta_news_refused_record_6xtg3j6ysk"[]) IS 'the rule judge''s upkeep of stored relation RefusalTally';

COMMENT ON FUNCTION "checks"."__upkeep_subject_gate_tally_3v4rtxekuz"("checks"."__delta_news_subject_2whsr2dyb3"[], "checks"."__delta_news_subject_gate_qb7bhcmvcs"[]) IS 'the rule judge''s upkeep of stored relation SubjectGateTally';

COMMENT ON FUNCTION "checks"."__upkeep_subject_ran_tally_3hj4zomd4v"("checks"."__delta_news_ran_ikgk7i2d2d"[]) IS 'the rule judge''s upkeep of stored relation SubjectRanTally';

COMMENT ON FUNCTION "checks"."__upkeep_subject_refusal_tally_osyt4mq7yu"("checks"."__delta_news_refusal_zxawwqnl7j"[], "checks"."__delta_news_subject_2whsr2dyb3"[]) IS 'the rule judge''s upkeep of stored relation SubjectRefusalTally';

COMMENT ON FUNCTION "checks"."__judge_ran_kfbg3xfolj"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of Ran and the relations they read beside it';

COMMENT ON FUNCTION "checks"."__upkeep_test_tally_x3vdm3hvp7"("checks"."__delta_news_pull_aeqlclm2d7"[], "checks"."__delta_news_pull_test_cdatvpe2i2"[]) IS 'the rule judge''s upkeep of stored relation TestTally';

COMMENT ON FUNCTION "checks"."__judge_pull_dw5e5d77xj"("pg_catalog"."tid"[], smallint[], "pg_catalog"."tid"[], smallint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of Pull and the relations they read beside it';

COMMENT ON TABLE "checks"."__judge_rows_canonical_0631_b_953083033_b_5_us7khzoaef" IS 'the rule judge''s rows of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "checks"."__judge_clear_canonical_0631_b_953083033_b_5_fxhqrrrgdt"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of __canonical_0631b953083033b5';

COMMENT ON TABLE "checks"."__judge_rows_pull_kjprqupuhb" IS 'the rule judge''s rows of Pull';

COMMENT ON FUNCTION "checks"."__judge_clear_pull_ivj5p5wk75"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Pull';

COMMENT ON TABLE "checks"."__judge_rows_pull_done_c7ls23sgkz" IS 'the rule judge''s rows of PullDone';

COMMENT ON FUNCTION "checks"."__judge_clear_pull_done_gzhwihdos5"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of PullDone';

COMMENT ON TABLE "checks"."__judge_rows_pull_test_xptmhqcyti" IS 'the rule judge''s rows of PullTest';

COMMENT ON FUNCTION "checks"."__judge_clear_pull_test_d6osfgadkm"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of PullTest';

COMMENT ON TABLE "checks"."__judge_rows_ran_643kjgyvig" IS 'the rule judge''s rows of Ran';

COMMENT ON FUNCTION "checks"."__judge_clear_ran_727dtupqui"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Ran';

COMMENT ON TABLE "checks"."__judge_rows_refusal_xbdtpskecm" IS 'the rule judge''s rows of Refusal';

COMMENT ON FUNCTION "checks"."__judge_clear_refusal_b24ugksj42"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Refusal';

COMMENT ON TABLE "checks"."__judge_rows_refusal_tally_5p5qylj5jp" IS 'the rule judge''s rows of RefusalTally';

COMMENT ON FUNCTION "checks"."__judge_clear_refusal_tally_mcpvvx5diu"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of RefusalTally';

COMMENT ON TABLE "checks"."__judge_rows_refused_record_4rddi3s74x" IS 'the rule judge''s rows of RefusedRecord';

COMMENT ON FUNCTION "checks"."__judge_clear_refused_record_acxyn57xko"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of RefusedRecord';

COMMENT ON TABLE "checks"."__judge_rows_subject_5qskepqkde" IS 'the rule judge''s rows of Subject';

COMMENT ON FUNCTION "checks"."__judge_clear_subject_56bwdszcta"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of Subject';

COMMENT ON TABLE "checks"."__judge_rows_subject_gate_xxrhfcjssv" IS 'the rule judge''s rows of SubjectGate';

COMMENT ON FUNCTION "checks"."__judge_clear_subject_gate_b7w7rvdd7s"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of SubjectGate';

COMMENT ON TABLE "checks"."__judge_rows_subject_gate_tally_4wdguwhdyy" IS 'the rule judge''s rows of SubjectGateTally';

COMMENT ON FUNCTION "checks"."__judge_clear_subject_gate_tally_nqhbqf4o3h"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of SubjectGateTally';

COMMENT ON TABLE "checks"."__judge_rows_subject_ran_tally_6ovrkyznll" IS 'the rule judge''s rows of SubjectRanTally';

COMMENT ON FUNCTION "checks"."__judge_clear_subject_ran_tally_qo75rttfns"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of SubjectRanTally';

COMMENT ON TABLE "checks"."__judge_rows_subject_refusal_tally_tamn57jsnu" IS 'the rule judge''s rows of SubjectRefusalTally';

COMMENT ON FUNCTION "checks"."__judge_clear_subject_refusal_tally_c3bqjcnrzv"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of SubjectRefusalTally';

COMMENT ON TABLE "checks"."__judge_rows_test_tally_wnztn7lu5r" IS 'the rule judge''s rows of TestTally';

COMMENT ON FUNCTION "checks"."__judge_clear_test_tally_yactf66n7p"("pg_catalog"."tid"[]) IS 'the clearing of the rule judge''s rows of TestTally';

COMMENT ON TABLE "checks"."__judge_log_pr4b7zupbp" IS 'the rule judge''s log of schema Checks';

COMMENT ON CONSTRAINT "__judge_slot_auh6bxnx4m" ON "checks"."__judge_log_pr4b7zupbp" IS 'the slot of the rule judge''s log of schema Checks';

COMMENT ON FUNCTION "checks"."__held_pull_delete_67kmhrb5t7"() IS 'held rule capture of each delete of Pull';

COMMENT ON FUNCTION "checks"."__held_pull_insert_mmk3tsgdyq"() IS 'held rule capture of each insert of Pull';

COMMENT ON FUNCTION "checks"."__held_pull_update_zvmnjww2uj"() IS 'held rule capture of each update of Pull';

COMMENT ON FUNCTION "checks"."__held_pull_done_delete_ookei7iu5m"() IS 'held rule capture of each delete of PullDone';

COMMENT ON FUNCTION "checks"."__held_pull_done_insert_k423vh5msc"() IS 'held rule capture of each insert of PullDone';

COMMENT ON FUNCTION "checks"."__held_pull_done_update_c4uf2io4d2"() IS 'held rule capture of each update of PullDone';

COMMENT ON FUNCTION "checks"."__held_pull_test_delete_ukyc552fbe"() IS 'held rule capture of each delete of PullTest';

COMMENT ON FUNCTION "checks"."__held_pull_test_insert_rxuboig6op"() IS 'held rule capture of each insert of PullTest';

COMMENT ON FUNCTION "checks"."__held_pull_test_update_o6vhrwxu6z"() IS 'held rule capture of each update of PullTest';

COMMENT ON FUNCTION "checks"."__held_ran_delete_efnzlmf2ao"() IS 'held rule capture of each delete of Ran';

COMMENT ON FUNCTION "checks"."__held_ran_insert_odhcxb5fhv"() IS 'held rule capture of each insert of Ran';

COMMENT ON FUNCTION "checks"."__held_ran_update_eavkmmb26p"() IS 'held rule capture of each update of Ran';

COMMENT ON FUNCTION "checks"."__held_refusal_delete_xifxlwctxd"() IS 'held rule capture of each delete of Refusal';

COMMENT ON FUNCTION "checks"."__held_refusal_insert_rn2maqgqmo"() IS 'held rule capture of each insert of Refusal';

COMMENT ON FUNCTION "checks"."__held_refusal_update_blvl3e7urn"() IS 'held rule capture of each update of Refusal';

COMMENT ON FUNCTION "checks"."__held_refused_record_delete_bw2dfkcbzs"() IS 'held rule capture of each delete of RefusedRecord';

COMMENT ON FUNCTION "checks"."__held_refused_record_insert_4vnbxqfgs5"() IS 'held rule capture of each insert of RefusedRecord';

COMMENT ON FUNCTION "checks"."__held_refused_record_update_kjsg3nhfr5"() IS 'held rule capture of each update of RefusedRecord';

COMMENT ON FUNCTION "checks"."__held_subject_delete_s44u7nprqr"() IS 'held rule capture of each delete of Subject';

COMMENT ON FUNCTION "checks"."__held_subject_insert_aludgi3vrw"() IS 'held rule capture of each insert of Subject';

COMMENT ON FUNCTION "checks"."__held_subject_update_bxkjwjw5xx"() IS 'held rule capture of each update of Subject';

COMMENT ON FUNCTION "checks"."__held_subject_gate_delete_6qs3ov7xvn"() IS 'held rule capture of each delete of SubjectGate';

COMMENT ON FUNCTION "checks"."__held_subject_gate_insert_z2iloyf7qh"() IS 'held rule capture of each insert of SubjectGate';

COMMENT ON FUNCTION "checks"."__held_subject_gate_update_tee7gmi7hs"() IS 'held rule capture of each update of SubjectGate';

COMMENT ON FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() IS 'rule capture of each delete of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() IS 'rule capture of each insert of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() IS 'rule capture of each update of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "checks"."__capture_pull_delete_mnstulszpb"() IS 'rule capture of each delete of Pull';

COMMENT ON FUNCTION "checks"."__capture_pull_insert_f6azcqcvvy"() IS 'rule capture of each insert of Pull';

COMMENT ON FUNCTION "checks"."__capture_pull_update_5hgmvcv62h"() IS 'rule capture of each update of Pull';

COMMENT ON FUNCTION "checks"."__capture_pull_done_delete_qs3rb4tv3n"() IS 'rule capture of each delete of PullDone';

COMMENT ON FUNCTION "checks"."__capture_pull_done_insert_swenkrfrnk"() IS 'rule capture of each insert of PullDone';

COMMENT ON FUNCTION "checks"."__capture_pull_done_update_qhy5iygp4d"() IS 'rule capture of each update of PullDone';

COMMENT ON FUNCTION "checks"."__capture_pull_test_delete_ubhb452ney"() IS 'rule capture of each delete of PullTest';

COMMENT ON FUNCTION "checks"."__capture_pull_test_insert_yyo2is7yjy"() IS 'rule capture of each insert of PullTest';

COMMENT ON FUNCTION "checks"."__capture_pull_test_update_qfbw4vop5y"() IS 'rule capture of each update of PullTest';

COMMENT ON FUNCTION "checks"."__capture_ran_delete_lnadvxoddp"() IS 'rule capture of each delete of Ran';

COMMENT ON FUNCTION "checks"."__capture_ran_insert_eagnholxhn"() IS 'rule capture of each insert of Ran';

COMMENT ON FUNCTION "checks"."__capture_ran_update_bgzb5gnsz5"() IS 'rule capture of each update of Ran';

COMMENT ON FUNCTION "checks"."__capture_refusal_delete_746xoa3tze"() IS 'rule capture of each delete of Refusal';

COMMENT ON FUNCTION "checks"."__capture_refusal_insert_czxmoqafhe"() IS 'rule capture of each insert of Refusal';

COMMENT ON FUNCTION "checks"."__capture_refusal_update_3wlglxenqb"() IS 'rule capture of each update of Refusal';

COMMENT ON FUNCTION "checks"."__capture_refusal_tally_delete_4cwckhnr32"() IS 'rule capture of each delete of RefusalTally';

COMMENT ON FUNCTION "checks"."__capture_refusal_tally_update_muugoyen2l"() IS 'rule capture of each update of RefusalTally';

COMMENT ON FUNCTION "checks"."__capture_refused_record_delete_upgbtchbht"() IS 'rule capture of each delete of RefusedRecord';

COMMENT ON FUNCTION "checks"."__capture_refused_record_insert_zwvtriaaag"() IS 'rule capture of each insert of RefusedRecord';

COMMENT ON FUNCTION "checks"."__capture_refused_record_update_hux6i6wfhs"() IS 'rule capture of each update of RefusedRecord';

COMMENT ON FUNCTION "checks"."__capture_subject_delete_ozzxnpjmxa"() IS 'rule capture of each delete of Subject';

COMMENT ON FUNCTION "checks"."__capture_subject_insert_3pcy5m5lgy"() IS 'rule capture of each insert of Subject';

COMMENT ON FUNCTION "checks"."__capture_subject_update_mgfh7qcifj"() IS 'rule capture of each update of Subject';

COMMENT ON FUNCTION "checks"."__capture_subject_gate_delete_cjetootbig"() IS 'rule capture of each delete of SubjectGate';

COMMENT ON FUNCTION "checks"."__capture_subject_gate_insert_3c65fw2gpf"() IS 'rule capture of each insert of SubjectGate';

COMMENT ON FUNCTION "checks"."__capture_subject_gate_update_nd77m7cr27"() IS 'rule capture of each update of SubjectGate';

COMMENT ON FUNCTION "checks"."__capture_subject_gate_tally_delete_xauk7kizpr"() IS 'rule capture of each delete of SubjectGateTally';

COMMENT ON FUNCTION "checks"."__capture_subject_gate_tally_update_mahm6zxx7e"() IS 'rule capture of each update of SubjectGateTally';

COMMENT ON FUNCTION "checks"."__capture_subject_ran_tally_delete_uutehr75zw"() IS 'rule capture of each delete of SubjectRanTally';

COMMENT ON FUNCTION "checks"."__capture_subject_ran_tally_update_oqoi6buqsw"() IS 'rule capture of each update of SubjectRanTally';

COMMENT ON FUNCTION "checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"() IS 'rule capture of each delete of SubjectRefusalTally';

COMMENT ON FUNCTION "checks"."__capture_subject_refusal_tally_update_s5puowkasl"() IS 'rule capture of each update of SubjectRefusalTally';

COMMENT ON FUNCTION "checks"."__capture_test_tally_delete_adzll2lg36"() IS 'rule capture of each delete of TestTally';

COMMENT ON FUNCTION "checks"."__capture_test_tally_update_xctou5wsvf"() IS 'rule capture of each update of TestTally';

COMMENT ON FUNCTION "checks"."__immutable_pull_gburni5gum"() IS 'immutability guard of Pull';

COMMENT ON FUNCTION "checks"."__immutable_pull_done_rt4fwkwfok"() IS 'immutability guard of PullDone';

COMMENT ON FUNCTION "checks"."__immutable_pull_test_x27had43pi"() IS 'immutability guard of PullTest';

COMMENT ON FUNCTION "checks"."__immutable_ran_pkvsy2ltvu"() IS 'immutability guard of Ran';

COMMENT ON FUNCTION "checks"."__immutable_refusal_wi74baehbo"() IS 'immutability guard of Refusal';

COMMENT ON FUNCTION "checks"."__immutable_refused_record_snt36vhdvt"() IS 'immutability guard of RefusedRecord';

COMMENT ON FUNCTION "checks"."__immutable_subject_ar2dhlnvec"() IS 'immutability guard of Subject';

COMMENT ON FUNCTION "checks"."__immutable_subject_gate_k4joufpku3"() IS 'immutability guard of SubjectGate';
