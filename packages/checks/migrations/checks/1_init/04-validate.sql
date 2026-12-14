CREATE OR REPLACE FUNCTION "__grizzle_checks"."recheck"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r4@r3) INDEX_ONLY_SCAN(r8@r7 checks_checks.__refused_record_pk_hed257w7od) SEQ_SCAN(r6@r5) JOIN_ORDER(r9 r1) HASH_JOIN(r1) SEQ_SCAN(r9) SEQ_SCAN(r13@r12) INDEX_ONLY_SCAN(r17@r16 checks_checks.__subject_gate_pk_vknfkykevr) SEQ_SCAN(r15@r14) JOIN_ORDER(r18 r10) HASH_JOIN(r10) SEQ_SCAN(r18) SEQ_SCAN(r21@r20) JOIN_ORDER(r22 r19) HASH_JOIN(r19) SEQ_SCAN(r22) SEQ_SCAN(r26@r25) INDEX_ONLY_SCAN(r30@r29 checks_checks.__refusal_pk_y3oullttyc) SEQ_SCAN(r28@r27) JOIN_ORDER(r31 r23) HASH_JOIN(r23) SEQ_SCAN(r31) SEQ_SCAN(r35@r34) INDEX_ONLY_SCAN(r39@r38 checks_checks.__pull_test_pk_y46ake5hmw) SEQ_SCAN(r37@r36) JOIN_ORDER(r40 r32) HASH_JOIN(r32) SEQ_SCAN(r40) INDEX_SCAN(r46@r45 checks_checks.__pull_pk_n7ucsbbm5f) SEQ_SCAN(r44@r43) INDEX_SCAN(r50@r49 checks_checks.__pull_pk_n7ucsbbm5f) SEQ_SCAN(r48@r47) JOIN_ORDER(r51 r41) HASH_JOIN(r41) SEQ_SCAN(r51) INDEX_ONLY_SCAN(r55@r54 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) SEQ_SCAN(r53@r52) JOIN_ORDER(r56 r52) HASH_JOIN(r52) SEQ_SCAN(r56) INDEX_ONLY_SCAN(r60@r59 checks_checks.__refusal_pk_y3oullttyc) SEQ_SCAN(r58@r57) JOIN_ORDER(r61 r57) HASH_JOIN(r57) SEQ_SCAN(r61) SEQ_SCAN(r63@r62) NO_GATHER(r63@r62) INDEX_SCAN(r65@r64 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) NO_GATHER(r65@r64) NO_GATHER(r62) SEQ_SCAN(r67@r66) NO_GATHER(r67@r66) INDEX_SCAN(r69@r68 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) NO_GATHER(r69@r68) NO_GATHER(r66) SEQ_SCAN(r71@r70) NO_GATHER(r71@r70) INDEX_SCAN(r73@r72 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) NO_GATHER(r73@r72) NO_GATHER(r70) SEQ_SCAN(r75@r74) NO_GATHER(r75@r74) INDEX_SCAN(r77@r76 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) NO_GATHER(r77@r76) NO_GATHER(r74) SEQ_SCAN(r79@r78) NO_GATHER(r79@r78) INDEX_SCAN(r81@r80 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) NO_GATHER(r81@r80) NO_GATHER(r78)'
AS $$
BEGIN
  MERGE INTO "__grizzle_checks"."stored_woa4twhhcv" AS "r9" USING (SELECT "r2"."c26", "r2"."c27", "r2"."c28"::"__grizzle_checks"."domain_4rhue24ldm" FROM ((SELECT "r3"."c7", "r3"."c8", "r3"."c9"::bigint FROM (SELECT "r4"."source", "r4"."store", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."refused_record" AS "r4" GROUP BY "r4"."source", "r4"."store") AS "r3"("c7", "c8", "c9") UNION SELECT "r5"."c26", "r5"."c27", "r5"."c28" FROM (SELECT "r6"."source", "r6"."store", (0::bigint)::bigint FROM "checks_checks"."pull" AS "r6" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r8"."source" FROM "checks_checks"."refused_record" AS "r8" WHERE "r8"."source" = "r6"."source" AND "r8"."store" = "r6"."store" OFFSET 0) AS "r7"("c19")) OFFSET 0) AS "r5"("c26", "c27", "c28"))) AS "r2"("c26", "c27", "c28") OFFSET 0) AS "r1"("c1", "c2", "c3") ON "r9"."source" = "r1"."c1"::"__grizzle_checks"."domain_4rhue24ldm" AND "r9"."store" = "r1"."c2"::"__grizzle_checks"."text_xj2abuvygr" WHEN NOT MATCHED THEN INSERT ("source", "store", "n") VALUES ("r1"."c1"::"__grizzle_checks"."domain_4rhue24ldm", "r1"."c2"::"__grizzle_checks"."text_xj2abuvygr", "r1"."c3"::"__grizzle_checks"."domain_4rhue24ldm") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r9"."n"), ROW("r1"."c3"::"__grizzle_checks"."domain_4rhue24ldm")) THEN UPDATE SET "n" = "r1"."c3"::"__grizzle_checks"."domain_4rhue24ldm" ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "__grizzle_checks"."stored_s5a2oxz5d2" AS "r18" USING (SELECT "r11"."c15", "r11"."c16"::"__grizzle_checks"."domain_4rhue24ldm" FROM ((SELECT "r12"."c5", "r12"."c6"::bigint FROM (SELECT "r13"."digest", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."subject_gate" AS "r13" GROUP BY "r13"."digest") AS "r12"("c5", "c6") UNION SELECT "r14"."c15", "r14"."c16" FROM (SELECT "r15"."digest", (0::bigint)::bigint FROM "checks_checks"."subject" AS "r15" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r17"."digest" FROM "checks_checks"."subject_gate" AS "r17" WHERE "r17"."digest" = "r15"."digest" OFFSET 0) AS "r16"("c11")) OFFSET 0) AS "r14"("c15", "c16"))) AS "r11"("c15", "c16") OFFSET 0) AS "r10"("c1", "c2") ON "r18"."digest" = "r10"."c1"::"__grizzle_checks"."sha256" WHEN NOT MATCHED THEN INSERT ("digest", "n") VALUES ("r10"."c1"::"__grizzle_checks"."sha256", "r10"."c2"::"__grizzle_checks"."domain_4rhue24ldm") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r18"."n"), ROW("r10"."c2"::"__grizzle_checks"."domain_4rhue24ldm")) THEN UPDATE SET "n" = "r10"."c2"::"__grizzle_checks"."domain_4rhue24ldm" ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "__grizzle_checks"."stored_orjelfr7bu" AS "r22" USING (SELECT "r20"."c5", "r20"."c6" FROM (SELECT "r21"."digest", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."ran" AS "r21" GROUP BY "r21"."digest") AS "r20"("c5", "c6") OFFSET 0) AS "r19"("c1", "c2") ON "r22"."digest" = "r19"."c1"::"__grizzle_checks"."sha256" WHEN NOT MATCHED THEN INSERT ("digest", "n") VALUES ("r19"."c1"::"__grizzle_checks"."sha256", "r19"."c2"::"__grizzle_checks"."domain_4rhue24ldm") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r22"."n"), ROW("r19"."c2"::"__grizzle_checks"."domain_4rhue24ldm")) THEN UPDATE SET "n" = "r19"."c2"::"__grizzle_checks"."domain_4rhue24ldm" ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "__grizzle_checks"."stored_rdvee62xwf" AS "r31" USING (SELECT "r24"."c22", "r24"."c23"::"__grizzle_checks"."domain_4rhue24ldm" FROM ((SELECT "r25"."c9", "r25"."c10"::bigint FROM (SELECT "r26"."digest", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."refusal" AS "r26" GROUP BY "r26"."digest") AS "r25"("c9", "c10") UNION SELECT "r27"."c22", "r27"."c23" FROM (SELECT "r28"."digest", (0::bigint)::bigint FROM "checks_checks"."subject" AS "r28" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r30"."digest" FROM "checks_checks"."refusal" AS "r30" WHERE "r30"."digest" = "r28"."digest" OFFSET 0) AS "r29"("c18")) OFFSET 0) AS "r27"("c22", "c23"))) AS "r24"("c22", "c23") OFFSET 0) AS "r23"("c1", "c2") ON "r31"."digest" = "r23"."c1"::"__grizzle_checks"."sha256" WHEN NOT MATCHED THEN INSERT ("digest", "n") VALUES ("r23"."c1"::"__grizzle_checks"."sha256", "r23"."c2"::"__grizzle_checks"."domain_4rhue24ldm") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r31"."n"), ROW("r23"."c2"::"__grizzle_checks"."domain_4rhue24ldm")) THEN UPDATE SET "n" = "r23"."c2"::"__grizzle_checks"."domain_4rhue24ldm" ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "__grizzle_checks"."stored_wbziovqxhw" AS "r40" USING (SELECT "r33"."c26", "r33"."c27", "r33"."c28"::"__grizzle_checks"."domain_4rhue24ldm" FROM ((SELECT "r34"."c7", "r34"."c8", "r34"."c9"::bigint FROM (SELECT "r35"."source", "r35"."store", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM "checks_checks"."pull_test" AS "r35" GROUP BY "r35"."source", "r35"."store") AS "r34"("c7", "c8", "c9") UNION SELECT "r36"."c26", "r36"."c27", "r36"."c28" FROM (SELECT "r37"."source", "r37"."store", (0::bigint)::bigint FROM "checks_checks"."pull" AS "r37" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r39"."source" FROM "checks_checks"."pull_test" AS "r39" WHERE "r39"."source" = "r37"."source" AND "r39"."store" = "r37"."store" OFFSET 0) AS "r38"("c19")) OFFSET 0) AS "r36"("c26", "c27", "c28"))) AS "r33"("c26", "c27", "c28") OFFSET 0) AS "r32"("c1", "c2", "c3") ON "r40"."source" = "r32"."c1"::"__grizzle_checks"."domain_4rhue24ldm" AND "r40"."store" = "r32"."c2"::"__grizzle_checks"."text_xj2abuvygr" WHEN NOT MATCHED THEN INSERT ("source", "store", "n") VALUES ("r32"."c1"::"__grizzle_checks"."domain_4rhue24ldm", "r32"."c2"::"__grizzle_checks"."text_xj2abuvygr", "r32"."c3"::"__grizzle_checks"."domain_4rhue24ldm") WHEN NOT MATCHED BY SOURCE THEN DELETE WHEN MATCHED AND "pg_catalog"."record_image_ne"(ROW("r40"."n"), ROW("r32"."c3"::"__grizzle_checks"."domain_4rhue24ldm")) THEN UPDATE SET "n" = "r32"."c3"::"__grizzle_checks"."domain_4rhue24ldm" ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "__grizzle_checks"."stored_rhlvzxu36g" AS "r51" USING (SELECT "r42"."c27", "r42"."c28" FROM ((SELECT "r43"."c27", "r43"."c28" FROM (SELECT "r44"."source", "r44"."store" FROM "checks_checks"."pull_done" AS "r44" WHERE EXISTS (SELECT 1 FROM (SELECT "r46"."source" FROM "checks_checks"."pull" AS "r46" WHERE "r46"."kind" = 2::smallint AND "r46"."source" = "r44"."source" AND "r46"."store" = "r44"."store" OFFSET 0) AS "r45"("c10")) OFFSET 0) AS "r43"("c27", "c28") UNION SELECT "r47"."c27", "r47"."c28" FROM (SELECT "r48"."source", "r48"."store" FROM "checks_checks"."pull_done" AS "r48" WHERE EXISTS (SELECT 1 FROM (SELECT "r50"."source" FROM "checks_checks"."pull" AS "r50" WHERE "r50"."kind" = 1::smallint AND "r50"."source" = "r48"."source" AND "r50"."store" = "r48"."store" OFFSET 0) AS "r49"("c23")) OFFSET 0) AS "r47"("c27", "c28"))) AS "r42"("c27", "c28") OFFSET 0) AS "r41"("c1", "c2") ON "r51"."source" = "r41"."c1"::"__grizzle_checks"."domain_4rhue24ldm" AND "r51"."store" = "r41"."c2"::"__grizzle_checks"."text_xj2abuvygr" WHEN NOT MATCHED THEN INSERT ("source", "store") VALUES ("r41"."c1"::"__grizzle_checks"."domain_4rhue24ldm", "r41"."c2"::"__grizzle_checks"."text_xj2abuvygr") WHEN NOT MATCHED BY SOURCE THEN DELETE ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "__grizzle_checks"."stored_x62if4urh7" AS "r56" USING (SELECT "r53"."source", "r53"."store" FROM "checks_checks"."pull" AS "r53" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r55"."source" FROM "__grizzle_checks"."stored_rhlvzxu36g" AS "r55" WHERE "r55"."source" = "r53"."source" AND "r55"."store" = "r53"."store" OFFSET 0) AS "r54"("c9")) OFFSET 0) AS "r52"("c1", "c2") ON "r56"."source" = "r52"."c1"::"__grizzle_checks"."domain_4rhue24ldm" AND "r56"."store" = "r52"."c2"::"__grizzle_checks"."text_xj2abuvygr" WHEN NOT MATCHED THEN INSERT ("source", "store") VALUES ("r52"."c1"::"__grizzle_checks"."domain_4rhue24ldm", "r52"."c2"::"__grizzle_checks"."text_xj2abuvygr") WHEN NOT MATCHED BY SOURCE THEN DELETE ; SET CONSTRAINTS ALL IMMEDIATE; MERGE INTO "__grizzle_checks"."stored_4buqg2mj2c" AS "r61" USING (SELECT "r58"."check", "r58"."digest" FROM "checks_checks"."ran" AS "r58" WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r60"."check" FROM "checks_checks"."refusal" AS "r60" WHERE "r60"."check" = "r58"."check" AND "r60"."digest" = "r58"."digest" OFFSET 0) AS "r59"("c11")) OFFSET 0) AS "r57"("c1", "c2") ON "r61"."check" = "r57"."c1"::"checks_checks"."check" AND "r61"."digest" = "r57"."c2"::"__grizzle_checks"."sha256" WHEN NOT MATCHED THEN INSERT ("check", "digest") VALUES ("r57"."c1"::"checks_checks"."check", "r57"."c2"::"__grizzle_checks"."sha256") WHEN NOT MATCHED BY SOURCE THEN DELETE ; SET CONSTRAINTS ALL IMMEDIATE; PERFORM 1 FROM (SELECT "r62"."c5", "r62"."c6" FROM (SELECT DISTINCT "r63"."digest", "r63"."gated" FROM "checks_checks"."subject" AS "r63") AS "r62"("c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r65"."digest" FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "r65" WHERE "r65"."digest" = "r62"."c5" AND "r65"."n" = "r62"."c6" OFFSET 0) AS "r64"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_gate_tally_wubb7rbuwv is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_gate_tally_wubb7rbuwv'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r66"."c5", "r66"."c6" FROM (SELECT DISTINCT "r67"."digest", "r67"."refusals" FROM "checks_checks"."subject" AS "r67") AS "r66"("c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r69"."digest" FROM "__grizzle_checks"."stored_rdvee62xwf" AS "r69" WHERE "r69"."digest" = "r66"."c5" AND "r69"."n" = "r66"."c6" OFFSET 0) AS "r68"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_refusal_tally_27vfij2eh5 is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_refusal_tally_27vfij2eh5'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r70"."c7", "r70"."c8", "r70"."c9" FROM (SELECT DISTINCT "r71"."store", "r71"."source", "r71"."refused" FROM "checks_checks"."pull_done" AS "r71") AS "r70"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r73"."store" FROM "__grizzle_checks"."stored_woa4twhhcv" AS "r73" WHERE "r73"."store" = "r70"."c7" AND "r73"."source" = "r70"."c8" AND "r73"."n" = "r70"."c9" OFFSET 0) AS "r72"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_refusal_tally_ak7lc2vgfi is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_refusal_tally_ak7lc2vgfi'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r74"."c7", "r74"."c8", "r74"."c9" FROM (SELECT DISTINCT "r75"."store", "r75"."source", "r75"."tests" FROM "checks_checks"."pull_done" AS "r75") AS "r74"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r77"."store" FROM "__grizzle_checks"."stored_wbziovqxhw" AS "r77" WHERE "r77"."store" = "r74"."c7" AND "r77"."source" = "r74"."c8" AND "r77"."n" = "r74"."c9" OFFSET 0) AS "r76"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __pull_done_in_test_tally_f5zcza4f7j is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__pull_done_in_test_tally_f5zcza4f7j'::"pg_catalog"."text"; END IF; PERFORM 1 FROM (SELECT "r78"."c5", "r78"."c6" FROM (SELECT DISTINCT "r79"."digest", "r79"."ran" FROM "checks_checks"."subject" AS "r79") AS "r78"("c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r81"."digest" FROM "__grizzle_checks"."stored_orjelfr7bu" AS "r81" WHERE "r81"."digest" = "r78"."c5" AND "r81"."n" = "r78"."c6" OFFSET 0) AS "r80"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'law __subject_in_subject_ran_tally_lvg5wfcrvf is violated by existing rows' USING ERRCODE = 'integrity_constraint_violation'::"pg_catalog"."text", CONSTRAINT = '__subject_in_subject_ran_tally_lvg5wfcrvf'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."recheck"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_pull_done_in_refusal_tally_6vqprg24dy"("delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c3", "r2"."c2", "r2"."c1" FROM "pg_catalog"."unnest"("delta_news_pull_done_v3d72j5a4k") AS "r2"("c1", "c2", "c3", "c4")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."store" FROM "__grizzle_checks"."stored_woa4twhhcv" AS "r4" WHERE "r4"."store" = "r1"."c7" AND "r4"."source" = "r1"."c8" AND "r4"."n" = "r1"."c9" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_refusal_tally_dbopsw2uqs'::"pg_catalog"."text", SCHEMA = 'checks_checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_pull_done_in_refusal_tally_6vqprg24dy"("__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_pull_done_in_refusal_tally_4tka55tput"("delta_olds_refusal_tally_se65fy3ef2" "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r6@r5 checks_checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r6@r5) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1) NO_GATHER(r2@r1) NO_GATHER(r5@r1) INDEX_SCAN(r8@r7 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) NO_GATHER(r8@r7) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c35", "r1"."c34", "r1"."c33" FROM (SELECT "r2"."c13", "r2"."c14", "r2"."c15" FROM (SELECT DISTINCT "r3"."c10", "r3"."c11", "r3"."c12" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("delta_olds_refusal_tally_se65fy3ef2") AS "r4"("c1", "c2", "c3") OFFSET 0) AS "r3"("c10", "c11", "c12")) AS "r2"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT true FROM "checks_checks"."pull_done" AS "r6" WHERE "r6"."store" = "r2"."c15" AND "r6"."source" = "r2"."c14" AND "r6"."refused" = "r2"."c13" LIMIT 1) AS "r5"("c26") OFFSET 0) AS "r1"("c33", "c34", "c35") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "__grizzle_checks"."stored_woa4twhhcv" AS "r8" WHERE "r8"."store" = "r1"."c35" AND "r8"."source" = "r1"."c34" AND "r8"."n" = "r1"."c33" LIMIT 1) AS "r7"("c49"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_refusal_tally_dbopsw2uqs'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = 'stored_woa4twhhcv'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_pull_done_in_refusal_tally_4tka55tput"("__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_pull_done_in_test_tally_cq3e7lswf3"("delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c7", "r1"."c8", "r1"."c9" FROM (SELECT DISTINCT "r2"."c3", "r2"."c2", "r2"."c4" FROM "pg_catalog"."unnest"("delta_news_pull_done_v3d72j5a4k") AS "r2"("c1", "c2", "c3", "c4")) AS "r1"("c7", "c8", "c9") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."store" FROM "__grizzle_checks"."stored_wbziovqxhw" AS "r4" WHERE "r4"."store" = "r1"."c7" AND "r4"."source" = "r1"."c8" AND "r4"."n" = "r1"."c9" OFFSET 0) AS "r3"("c16"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_test_tally_kmozouo633'::"pg_catalog"."text", SCHEMA = 'checks_checks'::"pg_catalog"."text", TABLE = 'pull_done'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_pull_done_in_test_tally_cq3e7lswf3"("__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_pull_done_in_test_tally_2zlfih2pxh"("delta_olds_test_tally_chwnxlvzsc" "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r6@r5 checks_checks.__pull_done_pk_kqgpgnkvvk) NO_GATHER(r6@r5) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1) NO_GATHER(r2@r1) NO_GATHER(r5@r1) INDEX_SCAN(r8@r7 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) NO_GATHER(r8@r7) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c35", "r1"."c34", "r1"."c33" FROM (SELECT "r2"."c13", "r2"."c14", "r2"."c15" FROM (SELECT DISTINCT "r3"."c10", "r3"."c11", "r3"."c12" FROM (SELECT "r4"."c1", "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("delta_olds_test_tally_chwnxlvzsc") AS "r4"("c1", "c2", "c3") OFFSET 0) AS "r3"("c10", "c11", "c12")) AS "r2"("c13", "c14", "c15") CROSS JOIN LATERAL (SELECT true FROM "checks_checks"."pull_done" AS "r6" WHERE "r6"."store" = "r2"."c15" AND "r6"."source" = "r2"."c14" AND "r6"."tests" = "r2"."c13" LIMIT 1) AS "r5"("c26") OFFSET 0) AS "r1"("c33", "c34", "c35") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "__grizzle_checks"."stored_wbziovqxhw" AS "r8" WHERE "r8"."store" = "r1"."c35" AND "r8"."source" = "r1"."c34" AND "r8"."n" = "r1"."c33" LIMIT 1) AS "r7"("c49"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_pull_done_in_test_tally_kmozouo633'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = 'stored_wbziovqxhw'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_pull_done_in_test_tally_2zlfih2pxh"("__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_in_subject_gate_tally_lejlj7dyyy"("delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c5", "r1"."c6" FROM (SELECT DISTINCT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."digest" FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "r4" WHERE "r4"."digest" = "r1"."c5" AND "r4"."n" = "r1"."c6" OFFSET 0) AS "r3"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_gate_tally_76p34yncem'::"pg_catalog"."text", SCHEMA = 'checks_checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_gate_tally_lejlj7dyyy"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_in_subject_gate_tally_w4l7ajaraq"("delta_olds_subject_gate_tally_eccbn3tkfo" "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r6@r5 checks_checks.__subject_pk_ky5niqlnyw) NO_GATHER(r6@r5) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1) NO_GATHER(r2@r1) NO_GATHER(r5@r1) INDEX_SCAN(r8@r7 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) NO_GATHER(r8@r7) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c23", "r1"."c24" FROM (SELECT "r2"."c9", "r2"."c10" FROM (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c1", "r4"."c2" FROM "pg_catalog"."unnest"("delta_olds_subject_gate_tally_eccbn3tkfo") AS "r4"("c1", "c2") OFFSET 0) AS "r3"("c7", "c8")) AS "r2"("c9", "c10") CROSS JOIN LATERAL (SELECT true FROM "checks_checks"."subject" AS "r6" WHERE "r6"."digest" = "r2"."c9" AND "r6"."gated" = "r2"."c10" LIMIT 1) AS "r5"("c18") OFFSET 0) AS "r1"("c23", "c24") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "r8" WHERE "r8"."digest" = "r1"."c23" AND "r8"."n" = "r1"."c24" LIMIT 1) AS "r7"("c34"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_gate_tally_76p34yncem'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = 'stored_s5a2oxz5d2'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_gate_tally_w4l7ajaraq"("__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_in_subject_ran_tally_4hgdhp32w2"("delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c5", "r1"."c6" FROM (SELECT DISTINCT "r2"."c1", "r2"."c3" FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."digest" FROM "__grizzle_checks"."stored_orjelfr7bu" AS "r4" WHERE "r4"."digest" = "r1"."c5" AND "r4"."n" = "r1"."c6" OFFSET 0) AS "r3"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_ran_tally_ttwiunpqa2'::"pg_catalog"."text", SCHEMA = 'checks_checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_ran_tally_4hgdhp32w2"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_in_subject_ran_tally_tifzzb5pht"("delta_olds_subject_ran_tally_nhykz7nxnh" "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r6@r5 checks_checks.__subject_pk_ky5niqlnyw) NO_GATHER(r6@r5) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1) NO_GATHER(r2@r1) NO_GATHER(r5@r1) INDEX_SCAN(r8@r7 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) NO_GATHER(r8@r7) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c23", "r1"."c24" FROM (SELECT "r2"."c9", "r2"."c10" FROM (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c1", "r4"."c2" FROM "pg_catalog"."unnest"("delta_olds_subject_ran_tally_nhykz7nxnh") AS "r4"("c1", "c2") OFFSET 0) AS "r3"("c7", "c8")) AS "r2"("c9", "c10") CROSS JOIN LATERAL (SELECT true FROM "checks_checks"."subject" AS "r6" WHERE "r6"."digest" = "r2"."c9" AND "r6"."ran" = "r2"."c10" LIMIT 1) AS "r5"("c18") OFFSET 0) AS "r1"("c23", "c24") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "__grizzle_checks"."stored_orjelfr7bu" AS "r8" WHERE "r8"."digest" = "r1"."c23" AND "r8"."n" = "r1"."c24" LIMIT 1) AS "r7"("c34"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_ran_tally_ttwiunpqa2'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = 'stored_orjelfr7bu'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_ran_tally_tifzzb5pht"("__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_in_subject_refusal_tally_jqnkektrg5"("delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r4@r3 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) NO_GATHER(r4@r3) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c5", "r1"."c6" FROM (SELECT DISTINCT "r2"."c1", "r2"."c4" FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r1"("c5", "c6") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."digest" FROM "__grizzle_checks"."stored_rdvee62xwf" AS "r4" WHERE "r4"."digest" = "r1"."c5" AND "r4"."n" = "r1"."c6" OFFSET 0) AS "r3"("c11"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_refusal_tally_6efjlkagwa'::"pg_catalog"."text", SCHEMA = 'checks_checks'::"pg_catalog"."text", TABLE = 'subject'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_refusal_tally_jqnkektrg5"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_in_subject_refusal_tally_ujdznp4mwb"("delta_olds_subject_refusal_tally_or3jqviy2d" "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r3@r2) INDEX_SCAN(r6@r5 checks_checks.__subject_pk_ky5niqlnyw) NO_GATHER(r6@r5) JOIN_ORDER(r2@r1 r5@r1) NESTED_LOOP_PLAIN(r5@r1) NO_GATHER(r2@r1) NO_GATHER(r5@r1) INDEX_SCAN(r8@r7 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) NO_GATHER(r8@r7) NO_GATHER(r1)'
AS $$
BEGIN
  PERFORM 1 FROM (SELECT "r1"."c23", "r1"."c24" FROM (SELECT "r2"."c9", "r2"."c10" FROM (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c1", "r4"."c2" FROM "pg_catalog"."unnest"("delta_olds_subject_refusal_tally_or3jqviy2d") AS "r4"("c1", "c2") OFFSET 0) AS "r3"("c7", "c8")) AS "r2"("c9", "c10") CROSS JOIN LATERAL (SELECT true FROM "checks_checks"."subject" AS "r6" WHERE "r6"."digest" = "r2"."c9" AND "r6"."refusals" = "r2"."c10" LIMIT 1) AS "r5"("c18") OFFSET 0) AS "r1"("c23", "c24") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "__grizzle_checks"."stored_rdvee62xwf" AS "r8" WHERE "r8"."digest" = "r1"."c23" AND "r8"."n" = "r1"."c24" LIMIT 1) AS "r7"("c34"))) AS "found"; IF FOUND THEN RAISE EXCEPTION 'a write breaks a rule over a query' USING ERRCODE = 'foreign_key_violation'::"pg_catalog"."text", CONSTRAINT = '__rule_subject_in_subject_refusal_tally_6efjlkagwa'::"pg_catalog"."text", SCHEMA = '__grizzle_checks'::"pg_catalog"."text", TABLE = 'stored_rdvee62xwf'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_refusal_tally_ujdznp4mwb"("__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_pull_done_q6ypsb4cld"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "delta_news_pull_done_v3d72j5a4k" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n74304642625179_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN PERFORM "__grizzle_checks"."judge_pull_done_in_refusal_tally_6vqprg24dy"("delta_news_pull_done_v3d72j5a4k"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN PERFORM "__grizzle_checks"."judge_pull_done_in_test_tally_cq3e7lswf3"("delta_news_pull_done_v3d72j5a4k"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_pull_done_q6ypsb4cld"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_5j4t5x6phc"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "delta_news_subject_dnbbvqdrpw" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n811754799358405_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN PERFORM "__grizzle_checks"."judge_subject_in_subject_gate_tally_lejlj7dyyy"("delta_news_subject_dnbbvqdrpw"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN PERFORM "__grizzle_checks"."judge_subject_in_subject_ran_tally_4hgdhp32w2"("delta_news_subject_dnbbvqdrpw"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN PERFORM "__grizzle_checks"."judge_subject_in_subject_refusal_tally_jqnkektrg5"("delta_news_subject_dnbbvqdrpw"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_5j4t5x6phc"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_canonical_0631_b_953083033_b_5_l7opjdor62"() RETURNS SETOF "__grizzle_checks"."judge_netted_canonical_0631_b_953083033_b_5_tb64t5knwl"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2) JOIN_ORDER(r7@r6 r8@r6 r9@r6) NESTED_LOOP_PLAIN(r8@r6) NESTED_LOOP_PLAIN(r9@r6) TID_SCAN(r7@r6) NO_GATHER(r6)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[];
  "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3")::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"), '{}'::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) FROM (SELECT "r5"."source", "r5"."store", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d291708942514021_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE "r2"."c4" > 0::bigint AND "r2"."c5" = 1::bigint INTO "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6";
  SELECT COALESCE("pg_catalog"."array_agg"(("r6"."c1", "r6"."c2")::"__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"), '{}'::"__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[]) FROM (SELECT "r9"."source", "r9"."store", "pg_catalog"."sum"("r9"."__count") OVER (PARTITION BY "r9"."store", "r9"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r9"."store", "r9"."source" ORDER BY "r9"."__count") FROM "__grizzle_checks"."judge_secret" AS "r7" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r8"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d291708942514021_a_'::"pg_catalog"."text" || "r8"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) AS "r9" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r6"("c1", "c2", "c3", "c4") WHERE "r6"."c3" < 0::bigint AND "r6"."c4" = 1::bigint INTO "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt";
  RETURN QUERY SELECT "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6", "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_canonical_0631_b_953083033_b_5_l7opjdor62"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_pull_vbhg3eeqlf"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5")::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM (SELECT "r5"."kind", "r5"."registry", "r5"."source", "r5"."store", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d151709258448050_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r2"."c6" > 0::bigint AND "r2"."c7" = 1::bigint INTO "delta_news_pull_56cnc2kns2";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n151709258448050_a'::"pg_catalog"."text", "delta_news_pull_56cnc2kns2"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_pull_vbhg3eeqlf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_pull_done_ny2ll3d7bt"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5")::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM (SELECT "r5"."refused", "r5"."source", "r5"."store", "r5"."tests", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."refused", "r5"."tests" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d74304642625179_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7") WHERE "r2"."c6" > 0::bigint AND "r2"."c7" = 1::bigint INTO "delta_news_pull_done_v3d72j5a4k";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n74304642625179_a'::"pg_catalog"."text", "delta_news_pull_done_v3d72j5a4k"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_pull_done_ny2ll3d7bt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_pull_test_ne3ipbq6zn"() RETURNS SETOF "__grizzle_checks"."judge_netted_pull_test_6oslpyarxo"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6")::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM (SELECT "r5"."digest", "r5"."registry", "r5"."source", "r5"."store", "r5"."test", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."test"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."test" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d398025115461371_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r2"."c7" > 0::bigint AND "r2"."c8" = 1::bigint INTO "delta_news_pull_test_ggwnwe7fct";
  RETURN QUERY SELECT "delta_news_pull_test_ggwnwe7fct" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_pull_test_ne3ipbq6zn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_ran_zqugcosezn"() RETURNS SETOF "__grizzle_checks"."judge_netted_ran_ulp5goxn5g"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3")::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM (SELECT "r5"."check", "r5"."digest", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."check"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."check" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d774674065486621_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE "r2"."c4" > 0::bigint AND "r2"."c5" = 1::bigint INTO "delta_news_ran_i3t4wghaun";
  RETURN QUERY SELECT "delta_news_ran_i3t4wghaun" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_ran_zqugcosezn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_refusal_djxbg66dm6"() RETURNS SETOF "__grizzle_checks"."judge_netted_refusal_cz42oyrpna"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6")::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM (SELECT "r5"."check", "r5"."code", "r5"."digest", "r5"."path", "r5"."why", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."check", "r5"."code", "r5"."path"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."check", "r5"."code", "r5"."path" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d400930691777682_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8") WHERE "r2"."c7" > 0::bigint AND "r2"."c8" = 1::bigint INTO "delta_news_refusal_swqyt566k4";
  RETURN QUERY SELECT "delta_news_refusal_swqyt566k4" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_refusal_djxbg66dm6"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_refusal_tally_exxllkdggi"() RETURNS SETOF "__grizzle_checks"."judge_netted_refusal_tally_lmywgzfin5"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_olds_refusal_tally_se65fy3ef2" "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r4"."n", "r4"."source", "r4"."store")::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"), '{}'::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]) FROM "__grizzle_checks"."judge_secret" AS "r2" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c224034000024590'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r3"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d224034000024590_r_'::"pg_catalog"."text" || "r3"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]) AS "r4" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "delta_olds_refusal_tally_se65fy3ef2";
  RETURN QUERY SELECT "delta_olds_refusal_tally_se65fy3ef2" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_refusal_tally_exxllkdggi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_refusal_tally_4b76tkwdmc"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "delta_olds_refusal_tally_se65fy3ef2" "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[];
BEGIN
  IF 224034000024590::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "__grizzle_checks"."judge_net_refusal_tally_exxllkdggi"() AS "r1"("c1") INTO "delta_olds_refusal_tally_se65fy3ef2"; ELSE "delta_olds_refusal_tally_se65fy3ef2" := '{}'::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_olds_refusal_tally_se65fy3ef2") > 0 THEN PERFORM "__grizzle_checks"."judge_pull_done_in_refusal_tally_4tka55tput"("delta_olds_refusal_tally_se65fy3ef2"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_refusal_tally_4b76tkwdmc"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_refused_record_3ss5xxwvag"() RETURNS SETOF "__grizzle_checks"."judge_netted_refused_record_7i7z4hgojh"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM (SELECT "r5"."digest", "r5"."identifier", "r5"."line", "r5"."reason", "r5"."source", "r5"."store", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."line"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."store", "r5"."source", "r5"."line" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d21266804599303_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "delta_news_refused_record_pwj4hleyzh";
  RETURN QUERY SELECT "delta_news_refused_record_pwj4hleyzh" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_refused_record_3ss5xxwvag"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_subject_ougr26g6fm"() RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3", "r2"."c4", "r2"."c5", "r2"."c6", "r2"."c7")::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM (SELECT "r5"."digest", "r5"."gated", "r5"."ran", "r5"."refusals", "r5"."registry", "r5"."test", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."gated", "r5"."ran", "r5"."refusals"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."gated", "r5"."ran", "r5"."refusals" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d811754799358405_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9") WHERE "r2"."c8" > 0::bigint AND "r2"."c9" = 1::bigint INTO "delta_news_subject_dnbbvqdrpw";
  "__set" := "pg_catalog"."set_config"("__prefix" || '_n811754799358405_a'::"pg_catalog"."text", "delta_news_subject_dnbbvqdrpw"::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_subject_ougr26g6fm"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_subject_gate_fhkr4zsf3w"() RETURNS SETOF "__grizzle_checks"."judge_netted_subject_gate_kbkb3phxxu"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r3@r2 r4@r2 r5@r2) NESTED_LOOP_PLAIN(r4@r2) NESTED_LOOP_PLAIN(r5@r2) TID_SCAN(r3@r2) NO_GATHER(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."c1", "r2"."c2", "r2"."c3")::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM (SELECT "r5"."digest", "r5"."grade", "r5"."__count", "pg_catalog"."sum"("r5"."__count") OVER (PARTITION BY "r5"."digest", "r5"."grade"), "pg_catalog"."row_number"() OVER (PARTITION BY "r5"."digest", "r5"."grade" ORDER BY "r5"."__count" DESC) FROM "__grizzle_checks"."judge_secret" AS "r3" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r4"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d409379499239147_a_'::"pg_catalog"."text" || "r4"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) AS "r5" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid") AS "r2"("c1", "c2", "c3", "c4", "c5") WHERE "r2"."c4" > 0::bigint AND "r2"."c5" = 1::bigint INTO "delta_news_subject_gate_qpukocuzj4";
  RETURN QUERY SELECT "delta_news_subject_gate_qpukocuzj4" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_subject_gate_fhkr4zsf3w"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_subject_gate_tally_5sfxxtgyks"() RETURNS SETOF "__grizzle_checks"."judge_netted_subject_gate_tally_zsfn2bz4fg"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_olds_subject_gate_tally_eccbn3tkfo" "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r4"."digest", "r4"."n")::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"), '{}'::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]) FROM "__grizzle_checks"."judge_secret" AS "r2" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c688552895299592'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r3"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d688552895299592_r_'::"pg_catalog"."text" || "r3"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]) AS "r4" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "delta_olds_subject_gate_tally_eccbn3tkfo";
  RETURN QUERY SELECT "delta_olds_subject_gate_tally_eccbn3tkfo" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_subject_gate_tally_5sfxxtgyks"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_gate_tally_kkac6msu6n"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "delta_olds_subject_gate_tally_eccbn3tkfo" "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[];
BEGIN
  IF 688552895299592::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "__grizzle_checks"."judge_net_subject_gate_tally_5sfxxtgyks"() AS "r1"("c1") INTO "delta_olds_subject_gate_tally_eccbn3tkfo"; ELSE "delta_olds_subject_gate_tally_eccbn3tkfo" := '{}'::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_olds_subject_gate_tally_eccbn3tkfo") > 0 THEN PERFORM "__grizzle_checks"."judge_subject_in_subject_gate_tally_w4l7ajaraq"("delta_olds_subject_gate_tally_eccbn3tkfo"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_gate_tally_kkac6msu6n"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_subject_ran_tally_kdpjxkoeml"() RETURNS SETOF "__grizzle_checks"."judge_netted_subject_ran_tally_pg6zm6srfq"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_olds_subject_ran_tally_nhykz7nxnh" "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r4"."digest", "r4"."n")::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"), '{}'::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]) FROM "__grizzle_checks"."judge_secret" AS "r2" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c31038930657710'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r3"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d31038930657710_r_'::"pg_catalog"."text" || "r3"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]) AS "r4" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "delta_olds_subject_ran_tally_nhykz7nxnh";
  RETURN QUERY SELECT "delta_olds_subject_ran_tally_nhykz7nxnh" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_subject_ran_tally_kdpjxkoeml"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_ran_tally_cn2w6ltxh3"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "delta_olds_subject_ran_tally_nhykz7nxnh" "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[];
BEGIN
  IF 31038930657710::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "__grizzle_checks"."judge_net_subject_ran_tally_kdpjxkoeml"() AS "r1"("c1") INTO "delta_olds_subject_ran_tally_nhykz7nxnh"; ELSE "delta_olds_subject_ran_tally_nhykz7nxnh" := '{}'::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_olds_subject_ran_tally_nhykz7nxnh") > 0 THEN PERFORM "__grizzle_checks"."judge_subject_in_subject_ran_tally_tifzzb5pht"("delta_olds_subject_ran_tally_nhykz7nxnh"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_ran_tally_cn2w6ltxh3"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_subject_refusal_tally_mxpi3pjifd"() RETURNS SETOF "__grizzle_checks"."judge_netted_subject_refusal_tally_f357aipiww"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_olds_subject_refusal_tally_or3jqviy2d" "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r4"."digest", "r4"."n")::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"), '{}'::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]) FROM "__grizzle_checks"."judge_secret" AS "r2" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c774184293498597'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r3"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d774184293498597_r_'::"pg_catalog"."text" || "r3"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]) AS "r4" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "delta_olds_subject_refusal_tally_or3jqviy2d";
  RETURN QUERY SELECT "delta_olds_subject_refusal_tally_or3jqviy2d" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_subject_refusal_tally_mxpi3pjifd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_subject_refusal_tally_ibzper7ntw"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "delta_olds_subject_refusal_tally_or3jqviy2d" "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[];
BEGIN
  IF 774184293498597::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "__grizzle_checks"."judge_net_subject_refusal_tally_mxpi3pjifd"() AS "r1"("c1") INTO "delta_olds_subject_refusal_tally_or3jqviy2d"; ELSE "delta_olds_subject_refusal_tally_or3jqviy2d" := '{}'::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_olds_subject_refusal_tally_or3jqviy2d") > 0 THEN PERFORM "__grizzle_checks"."judge_subject_in_subject_refusal_tally_ujdznp4mwb"("delta_olds_subject_refusal_tally_or3jqviy2d"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_subject_refusal_tally_ibzper7ntw"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_net_test_tally_wb2ktfdel7"() RETURNS SETOF "__grizzle_checks"."judge_netted_test_tally_vgig6pebgr"
LANGUAGE plpgsql VOLATILE ROWS 1 SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1) JOIN_ORDER(r2 r3 r4) NESTED_LOOP_PLAIN(r3) NESTED_LOOP_PLAIN(r4) TID_SCAN(r2)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "delta_olds_test_tally_chwnxlvzsc" "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  SELECT COALESCE("pg_catalog"."array_agg"(("r4"."n", "r4"."source", "r4"."store")::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"), '{}'::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]) FROM "__grizzle_checks"."judge_secret" AS "r2" CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c427736187506665'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r3"("c1") CROSS JOIN LATERAL "pg_catalog"."unnest"(COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d427736187506665_r_'::"pg_catalog"."text" || "r3"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]) AS "r4" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "delta_olds_test_tally_chwnxlvzsc";
  RETURN QUERY SELECT "delta_olds_test_tally_chwnxlvzsc" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_net_test_tally_wb2ktfdel7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_test_tally_cuxkjvuxel"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "delta_olds_test_tally_chwnxlvzsc" "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[];
BEGIN
  IF 427736187506665::bigint = ANY ("__tags") THEN SELECT "r1"."c1" FROM "__grizzle_checks"."judge_net_test_tally_wb2ktfdel7"() AS "r1"("c1") INTO "delta_olds_test_tally_chwnxlvzsc"; ELSE "delta_olds_test_tally_chwnxlvzsc" := '{}'::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_olds_test_tally_chwnxlvzsc") > 0 THEN PERFORM "__grizzle_checks"."judge_pull_done_in_test_tally_2zlfih2pxh"("delta_olds_test_tally_chwnxlvzsc"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_test_tally_cuxkjvuxel"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_canonical_0631_b_953083033_b_5_jwv5q6sha6"("delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r9@r8 checks_checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r7@r6 r8@r6) NESTED_LOOP_PLAIN(r8@r6) INDEX_SCAN(r13@r12 checks_checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r11@r10 r12@r10) NESTED_LOOP_PLAIN(r12@r10) INDEX_ONLY_SCAN(r15@r14 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3)'
AS $$
BEGIN
  INSERT INTO "__grizzle_checks"."stored_rhlvzxu36g" ("source", "store") SELECT "r1"."c1", "r1"."c2" FROM (WITH "r2"("c9", "c10") AS MATERIALIZED (SELECT DISTINCT "r3"."c7", "r3"."c8" FROM (SELECT "r4"."c2", "r4"."c3" FROM "pg_catalog"."unnest"("delta_news_pull_done_v3d72j5a4k") AS "r4"("c1", "c2", "c3", "c4") OFFSET 0) AS "r3"("c7", "c8")) SELECT "r5"."c49", "r5"."c50" FROM ((SELECT "r6"."c49", "r6"."c50" FROM (SELECT "r8"."c22", "r8"."c23" FROM "r2" AS "r7" CROSS JOIN LATERAL (SELECT "r9"."source", "r9"."store" FROM "checks_checks"."pull" AS "r9" WHERE "r9"."kind" = 2::smallint AND "r9"."source" = "r7"."c9" AND "r9"."store" = "r7"."c10" OFFSET 0) AS "r8"("c22", "c23") OFFSET 0) AS "r6"("c49", "c50") UNION SELECT "r10"."c49", "r10"."c50" FROM (SELECT "r12"."c41", "r12"."c42" FROM "r2" AS "r11" CROSS JOIN LATERAL (SELECT "r13"."source", "r13"."store" FROM "checks_checks"."pull" AS "r13" WHERE "r13"."kind" = 1::smallint AND "r13"."source" = "r11"."c9" AND "r13"."store" = "r11"."c10" OFFSET 0) AS "r12"("c41", "c42") OFFSET 0) AS "r10"("c49", "c50"))) AS "r5"("c49", "c50")) AS "r1"("c1", "c2") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r15"."store" FROM "__grizzle_checks"."stored_rhlvzxu36g" AS "r15" WHERE "r15"."store" = "r1"."c2" AND "r15"."source" = "r1"."c1" LIMIT 1) AS "r14"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_canonical_0631_b_953083033_b_5_jwv5q6sha6"("__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_pull_done_cudnfzr4xw"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "delta_news_pull_done_v3d72j5a4k" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n74304642625179_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN PERFORM "__grizzle_checks"."upkeep_canonical_0631_b_953083033_b_5_jwv5q6sha6"("delta_news_pull_done_v3d72j5a4k"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_pull_done_cudnfzr4xw"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_mcpw6llcaz"("delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[], "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r5@r4 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) INDEX_ONLY_SCAN(r13@r12 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) INDEX_ONLY_SCAN(r11@r10 checks_checks.__pull_pk_n7ucsbbm5f) JOIN_ORDER(r7@r6 r10@r6) NESTED_LOOP_PLAIN(r10@r6) INDEX_ONLY_SCAN(r15@r14 __grizzle_checks.__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay)'
AS $$
BEGIN
  INSERT INTO "__grizzle_checks"."stored_x62if4urh7" ("source", "store") SELECT "r1"."c45", "r1"."c46" FROM ((SELECT "r2"."c45", "r2"."c46" FROM (SELECT "r3"."c3"::bigint, "r3"."c4"::"pg_catalog"."text" FROM "pg_catalog"."unnest"("delta_news_pull_56cnc2kns2") AS "r3"("c1", "c2", "c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r5"."source" FROM "__grizzle_checks"."stored_rhlvzxu36g" AS "r5" WHERE "r5"."source" = "r3"."c3" AND "r5"."store" = "r3"."c4" OFFSET 0) AS "r4"("c9")) OFFSET 0) AS "r2"("c45", "c46") UNION SELECT "r6"."c45", "r6"."c46" FROM (SELECT "r10"."c37"::bigint, "r10"."c38"::"pg_catalog"."text" FROM (SELECT DISTINCT "r8"."c17", "r8"."c18" FROM (SELECT "r9"."c1", "r9"."c2" FROM "pg_catalog"."unnest"("delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt") AS "r9"("c1", "c2") OFFSET 0) AS "r8"("c17", "c18")) AS "r7"("c19", "c20") CROSS JOIN LATERAL (SELECT "r11"."source", "r11"."store" FROM "checks_checks"."pull" AS "r11" WHERE "r11"."source" = "r7"."c19" AND "r11"."store" = "r7"."c20" AND NOT EXISTS (SELECT 1 FROM (SELECT "r13"."source" FROM "__grizzle_checks"."stored_rhlvzxu36g" AS "r13" WHERE "r13"."source" = "r11"."source" AND "r13"."store" = "r11"."store" OFFSET 0) AS "r12"("c33")) OFFSET 0) AS "r10"("c37", "c38") OFFSET 0) AS "r6"("c45", "c46"))) AS "r1"("c45", "c46") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r15"."store" FROM "__grizzle_checks"."stored_x62if4urh7" AS "r15" WHERE "r15"."store" = "r1"."c46" AND "r15"."source" = "r1"."c45" LIMIT 1) AS "r14"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_mcpw6llcaz"("__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[], "__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_jay6fk455g"("delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) INDEX_SCAN(r8@r7 __grizzle_checks.__canonical_13_dbdca_2_da_8_f_176_d_key_source_a3idbc5lay) INDEX_ONLY_SCAN(r11@r10 checks_checks.__pull_pk_n7ucsbbm5f) INDEX_ONLY_SCAN(r13@r12 __grizzle_checks.__canonical_0631_b_953083033_b_5_key_source_store_quvb4p7dd3) JOIN_ORDER(r2@r1 r7@r1) NESTED_LOOP_PLAIN(r7@r1) JOIN_ORDER(r1 r14) NESTED_LOOP_PLAIN(r14) TID_SCAN(r14)'
AS $$
BEGIN
  DELETE FROM "__grizzle_checks"."stored_x62if4urh7" AS "r14" USING (SELECT DISTINCT "r7"."ctid" FROM (SELECT "r6"."c13", "r6"."c14" FROM (SELECT DISTINCT "r4"."c5", "r4"."c6" FROM (SELECT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6") AS "r5"("c1", "c2") OFFSET 0) AS "r4"("c5", "c6")) AS "r3"("c7", "c8") CROSS JOIN LATERAL (SELECT "r3"."c7", "r3"."c8" OFFSET 0) AS "r6"("c13", "c14") OFFSET 0) AS "r2"("c21", "c22") CROSS JOIN LATERAL (SELECT "r8"."ctid" FROM "__grizzle_checks"."stored_x62if4urh7" AS "r8" WHERE "r8"."source" = "r2"."c21" AND "r8"."store" = "r2"."c22" LIMIT 1) AS "r7"("ctid") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "checks_checks"."pull" AS "r11" WHERE "r11"."source" = "r2"."c21" AND "r11"."store" = "r2"."c22" LIMIT 1) AS "r10"("c32") LIMIT 1) AS "r9"("c36") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "__grizzle_checks"."stored_rhlvzxu36g" AS "r13" WHERE "r13"."source" = "r2"."c21" AND "r13"."store" = "r2"."c22" LIMIT 1) AS "r12"("c42")))) AS "r1"("c1") WHERE "r14"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_jay6fk455g"("__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_canonical_0631_b_953083033_b_5_uiprq6yfbr"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[];
  "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[];
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "delta_news_pull_56cnc2kns2" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n151709258448050_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  IF 291708942514021::bigint = ANY ("__tags") THEN SELECT "r2"."c1", "r2"."c2" FROM "__grizzle_checks"."judge_net_canonical_0631_b_953083033_b_5_l7opjdor62"() AS "r2"("c1", "c2") INTO "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6", "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"; ELSE "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" := '{}'::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]; "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" := '{}'::"__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6") > 0 THEN PERFORM "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_jay6fk455g"("delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"); END IF;
  IF "pg_catalog"."cardinality"("delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt") > 0 OR "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 THEN PERFORM "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_mcpw6llcaz"("delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt", "delta_news_pull_56cnc2kns2"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_canonical_0631_b_953083033_b_5_uiprq6yfbr"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_ekt5h6xnls"("delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_ONLY_SCAN(r4@r3 checks_checks.__refusal_pk_y3oullttyc) INDEX_ONLY_SCAN(r6@r5 __grizzle_checks.__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5)'
AS $$
BEGIN
  INSERT INTO "__grizzle_checks"."stored_4buqg2mj2c" ("check", "digest") SELECT "r1"."c3", "r1"."c4" FROM (SELECT DISTINCT "r2"."c1", "r2"."c2" FROM "pg_catalog"."unnest"("delta_news_ran_i3t4wghaun") AS "r2"("c1", "c2")) AS "r1"("c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM (SELECT "r4"."check" FROM "checks_checks"."refusal" AS "r4" WHERE "r4"."check" = "r1"."c3" AND "r4"."digest" = "r1"."c4" OFFSET 0) AS "r3"("c11")) AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r6"."digest" FROM "__grizzle_checks"."stored_4buqg2mj2c" AS "r6" WHERE "r6"."digest" = "r1"."c4" AND "r6"."check" = "r1"."c3" LIMIT 1) AS "r5"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_ekt5h6xnls"("__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_5bgstmfmt6"("delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r3@r2 r6@r2) NESTED_LOOP_PLAIN(r6@r2) INDEX_SCAN(r8@r7 __grizzle_checks.__canonical_dd_56_f_56889185591_key_check_digest_s63kh6gyp5) INDEX_ONLY_SCAN(r11@r10 checks_checks.__ran_pk_gnb3r5gpku) INDEX_ONLY_SCAN(r13@r12 checks_checks.__refusal_pk_y3oullttyc) JOIN_ORDER(r2@r1 r7@r1) NESTED_LOOP_PLAIN(r7@r1) JOIN_ORDER(r1 r14) NESTED_LOOP_PLAIN(r14) TID_SCAN(r14)'
AS $$
BEGIN
  DELETE FROM "__grizzle_checks"."stored_4buqg2mj2c" AS "r14" USING (SELECT DISTINCT "r7"."ctid" FROM (SELECT "r6"."c13", "r6"."c14" FROM (SELECT DISTINCT "r4"."c5", "r4"."c6" FROM (SELECT "r5"."c1", "r5"."c3" FROM "pg_catalog"."unnest"("delta_news_refusal_swqyt566k4") AS "r5"("c1", "c2", "c3", "c4", "c5") OFFSET 0) AS "r4"("c5", "c6")) AS "r3"("c7", "c8") CROSS JOIN LATERAL (SELECT "r3"."c7", "r3"."c8" OFFSET 0) AS "r6"("c13", "c14") OFFSET 0) AS "r2"("c21", "c22") CROSS JOIN LATERAL (SELECT "r8"."ctid" FROM "__grizzle_checks"."stored_4buqg2mj2c" AS "r8" WHERE "r8"."check" = "r2"."c21" AND "r8"."digest" = "r2"."c22" LIMIT 1) AS "r7"("ctid") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM (SELECT true FROM "checks_checks"."ran" AS "r11" WHERE "r11"."check" = "r2"."c21" AND "r11"."digest" = "r2"."c22" LIMIT 1) AS "r10"("c32") LIMIT 1) AS "r9"("c36") WHERE NOT EXISTS (SELECT 1 FROM (SELECT true FROM "checks_checks"."refusal" AS "r13" WHERE "r13"."check" = "r2"."c21" AND "r13"."digest" = "r2"."c22" LIMIT 1) AS "r12"("c44")))) AS "r1"("c1") WHERE "r14"."ctid" = "r1"."c1" ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_5bgstmfmt6"("__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_refusal_tally_h5n4p47rnd"("delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[], "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) INDEX_ONLY_SCAN(r10@r9 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) INDEX_ONLY_SCAN(r16@r15 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc) INDEX_ONLY_SCAN(r20@r19 __grizzle_checks.__refusal_tally_key_source_store_staifhdokc)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."stored_woa4twhhcv"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "__grizzle_checks"."stored_woa4twhhcv" AS "r6" USING (SELECT "r3"."c13", "r3"."c14", "pg_catalog"."sum"("r3"."c15")::bigint FROM (SELECT "r4"."c8", "r4"."c9", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c3", "r5"."c5", "r5"."c6", "r5"."c2", "r5"."c1", "r5"."c4" FROM "pg_catalog"."unnest"("delta_news_refused_record_pwj4hleyzh") AS "r5"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r4"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r4"."c8", "r4"."c9") AS "r3"("c13", "c14", "c15") GROUP BY "r3"."c13", "r3"."c14" HAVING "pg_catalog"."sum"("r3"."c15") <> 0::bigint) AS "r2"("c1", "c2", "c3") WHERE "r6"."source" = "r2"."c1" AND "r6"."store" = "r2"."c2" RETURNING ("r6"."source", "r6"."store", "r6"."n" + "r2"."c3")::"__grizzle_checks"."stored_woa4twhhcv" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"__grizzle_checks"."stored_woa4twhhcv"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "__grizzle_checks"."stored_woa4twhhcv" ("source", "store", "n") SELECT "r8"."source", "r8"."store", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r10"."store" FROM "__grizzle_checks"."stored_woa4twhhcv" AS "r10" WHERE "r10"."store" = "r8"."store" AND "r10"."source" = "r8"."source" LIMIT 1) AS "r9"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_woa4twhhcv" ("source", "store", "n") SELECT "r11"."c1", "r11"."c2", "r11"."c3" FROM (SELECT "r12"."c13", "r12"."c14", "pg_catalog"."sum"("r12"."c15")::bigint FROM (SELECT "r13"."c8", "r13"."c9", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r14"."c3", "r14"."c5", "r14"."c6", "r14"."c2", "r14"."c1", "r14"."c4" FROM "pg_catalog"."unnest"("delta_news_refused_record_pwj4hleyzh") AS "r14"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r13"("c7", "c8", "c9", "c10", "c11", "c12") GROUP BY "r13"."c8", "r13"."c9") AS "r12"("c13", "c14", "c15") GROUP BY "r12"."c13", "r12"."c14" HAVING "pg_catalog"."sum"("r12"."c15") <> 0::bigint) AS "r11"("c1", "c2", "c3") WHERE "r11"."c3" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r16"."store" FROM "__grizzle_checks"."stored_woa4twhhcv" AS "r16" WHERE "r16"."store" = "r11"."c2" AND "r16"."source" = "r11"."c1" LIMIT 1) AS "r15"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_woa4twhhcv" ("n", "source", "store") SELECT "r17"."c5", "r17"."c6", "r17"."c7" FROM (SELECT DISTINCT 0::bigint, "r18"."c3", "r18"."c4" FROM "pg_catalog"."unnest"("delta_news_pull_56cnc2kns2") AS "r18"("c1", "c2", "c3", "c4")) AS "r17"("c5", "c6", "c7") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r20"."store" FROM "__grizzle_checks"."stored_woa4twhhcv" AS "r20" WHERE "r20"."store" = "r17"."c7" AND "r20"."source" = "r17"."c6" LIMIT 1) AS "r19"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_refusal_tally_h5n4p47rnd"("__grizzle_checks"."delta_news_pull_56cnc2kns2"[], "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_subject_gate_tally_zawnt7vayv"("delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[], "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) INDEX_ONLY_SCAN(r10@r9 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) INDEX_ONLY_SCAN(r16@r15 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67) INDEX_ONLY_SCAN(r20@r19 __grizzle_checks.__subject_gate_tally_key_digest_nipma3ij67)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."stored_s5a2oxz5d2"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "r6" USING (SELECT "r3"."c5", "pg_catalog"."sum"("r3"."c6")::bigint FROM (SELECT "r4"."c3", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("delta_news_subject_gate_qpukocuzj4") AS "r5"("c1", "c2")) AS "r4"("c3", "c4") GROUP BY "r4"."c3") AS "r3"("c5", "c6") GROUP BY "r3"."c5" HAVING "pg_catalog"."sum"("r3"."c6") <> 0::bigint) AS "r2"("c1", "c2") WHERE "r6"."digest" = "r2"."c1" RETURNING ("r6"."digest", "r6"."n" + "r2"."c2")::"__grizzle_checks"."stored_s5a2oxz5d2" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"__grizzle_checks"."stored_s5a2oxz5d2"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "__grizzle_checks"."stored_s5a2oxz5d2" ("digest", "n") SELECT "r8"."digest", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r10"."digest" FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "r10" WHERE "r10"."digest" = "r8"."digest" LIMIT 1) AS "r9"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_s5a2oxz5d2" ("digest", "n") SELECT "r11"."c1", "r11"."c2" FROM (SELECT "r12"."c5", "pg_catalog"."sum"("r12"."c6")::bigint FROM (SELECT "r13"."c3", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r14"."c1", "r14"."c2" FROM "pg_catalog"."unnest"("delta_news_subject_gate_qpukocuzj4") AS "r14"("c1", "c2")) AS "r13"("c3", "c4") GROUP BY "r13"."c3") AS "r12"("c5", "c6") GROUP BY "r12"."c5" HAVING "pg_catalog"."sum"("r12"."c6") <> 0::bigint) AS "r11"("c1", "c2") WHERE "r11"."c2" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r16"."digest" FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "r16" WHERE "r16"."digest" = "r11"."c1" LIMIT 1) AS "r15"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_s5a2oxz5d2" ("digest", "n") SELECT "r17"."c3", "r17"."c4" FROM (SELECT DISTINCT "r18"."c1", 0::bigint FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r18"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r17"("c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r20"."digest" FROM "__grizzle_checks"."stored_s5a2oxz5d2" AS "r20" WHERE "r20"."digest" = "r17"."c3" LIMIT 1) AS "r19"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_subject_gate_tally_zawnt7vayv"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[], "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_subject_ran_tally_2ztagy375y"("delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) INDEX_ONLY_SCAN(r10@r9 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv) INDEX_ONLY_SCAN(r16@r15 __grizzle_checks.__subject_ran_tally_key_digest_xgsprncdsv)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."stored_orjelfr7bu"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "__grizzle_checks"."stored_orjelfr7bu" AS "r6" USING (SELECT "r3"."c5", "pg_catalog"."sum"("r3"."c6")::bigint FROM (SELECT "r4"."c4", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("delta_news_ran_i3t4wghaun") AS "r5"("c1", "c2")) AS "r4"("c3", "c4") GROUP BY "r4"."c4") AS "r3"("c5", "c6") GROUP BY "r3"."c5" HAVING "pg_catalog"."sum"("r3"."c6") <> 0::bigint) AS "r2"("c1", "c2") WHERE "r6"."digest" = "r2"."c1" RETURNING ("r6"."digest", "r6"."n" + "r2"."c2")::"__grizzle_checks"."stored_orjelfr7bu" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"__grizzle_checks"."stored_orjelfr7bu"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "__grizzle_checks"."stored_orjelfr7bu" ("digest", "n") SELECT "r8"."digest", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r10"."digest" FROM "__grizzle_checks"."stored_orjelfr7bu" AS "r10" WHERE "r10"."digest" = "r8"."digest" LIMIT 1) AS "r9"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_orjelfr7bu" ("digest", "n") SELECT "r11"."c1", "r11"."c2" FROM (SELECT "r12"."c5", "pg_catalog"."sum"("r12"."c6")::bigint FROM (SELECT "r13"."c4", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r14"."c1", "r14"."c2" FROM "pg_catalog"."unnest"("delta_news_ran_i3t4wghaun") AS "r14"("c1", "c2")) AS "r13"("c3", "c4") GROUP BY "r13"."c4") AS "r12"("c5", "c6") GROUP BY "r12"."c5" HAVING "pg_catalog"."sum"("r12"."c6") <> 0::bigint) AS "r11"("c1", "c2") WHERE "r11"."c2" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r16"."digest" FROM "__grizzle_checks"."stored_orjelfr7bu" AS "r16" WHERE "r16"."digest" = "r11"."c1" LIMIT 1) AS "r15"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_subject_ran_tally_2ztagy375y"("__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_subject_refusal_tally_lhe7u3gqyf"("delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[], "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) INDEX_ONLY_SCAN(r10@r9 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) INDEX_ONLY_SCAN(r16@r15 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz) INDEX_ONLY_SCAN(r20@r19 __grizzle_checks.__subject_refusal_tally_key_digest_ilvg7onjtz)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."stored_rdvee62xwf"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "__grizzle_checks"."stored_rdvee62xwf" AS "r6" USING (SELECT "r3"."c11", "pg_catalog"."sum"("r3"."c12")::bigint FROM (SELECT "r4"."c8", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c1", "r5"."c2", "r5"."c3", "r5"."c4", "r5"."c5" FROM "pg_catalog"."unnest"("delta_news_refusal_swqyt566k4") AS "r5"("c1", "c2", "c3", "c4", "c5")) AS "r4"("c6", "c7", "c8", "c9", "c10") GROUP BY "r4"."c8") AS "r3"("c11", "c12") GROUP BY "r3"."c11" HAVING "pg_catalog"."sum"("r3"."c12") <> 0::bigint) AS "r2"("c1", "c2") WHERE "r6"."digest" = "r2"."c1" RETURNING ("r6"."digest", "r6"."n" + "r2"."c2")::"__grizzle_checks"."stored_rdvee62xwf" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"__grizzle_checks"."stored_rdvee62xwf"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "__grizzle_checks"."stored_rdvee62xwf" ("digest", "n") SELECT "r8"."digest", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r10"."digest" FROM "__grizzle_checks"."stored_rdvee62xwf" AS "r10" WHERE "r10"."digest" = "r8"."digest" LIMIT 1) AS "r9"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_rdvee62xwf" ("digest", "n") SELECT "r11"."c1", "r11"."c2" FROM (SELECT "r12"."c11", "pg_catalog"."sum"("r12"."c12")::bigint FROM (SELECT "r13"."c8", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r14"."c1", "r14"."c2", "r14"."c3", "r14"."c4", "r14"."c5" FROM "pg_catalog"."unnest"("delta_news_refusal_swqyt566k4") AS "r14"("c1", "c2", "c3", "c4", "c5")) AS "r13"("c6", "c7", "c8", "c9", "c10") GROUP BY "r13"."c8") AS "r12"("c11", "c12") GROUP BY "r12"."c11" HAVING "pg_catalog"."sum"("r12"."c12") <> 0::bigint) AS "r11"("c1", "c2") WHERE "r11"."c2" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r16"."digest" FROM "__grizzle_checks"."stored_rdvee62xwf" AS "r16" WHERE "r16"."digest" = "r11"."c1" LIMIT 1) AS "r15"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_rdvee62xwf" ("digest", "n") SELECT "r17"."c3", "r17"."c4" FROM (SELECT DISTINCT "r18"."c1", 0::bigint FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r18"("c1", "c2", "c3", "c4", "c5", "c6")) AS "r17"("c3", "c4") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r20"."digest" FROM "__grizzle_checks"."stored_rdvee62xwf" AS "r20" WHERE "r20"."digest" = "r17"."c3" LIMIT 1) AS "r19"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_subject_refusal_tally_lhe7u3gqyf"("__grizzle_checks"."delta_news_refusal_swqyt566k4"[], "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_ran_muehsh75x7"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "delta_news_subject_dnbbvqdrpw" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n811754799358405_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  IF 774674065486621::bigint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "__grizzle_checks"."judge_net_ran_zqugcosezn"() AS "r2"("c1") INTO "delta_news_ran_i3t4wghaun"; ELSE "delta_news_ran_i3t4wghaun" := '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]; END IF;
  IF 400930691777682::bigint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "__grizzle_checks"."judge_net_refusal_djxbg66dm6"() AS "r3"("c1") INTO "delta_news_refusal_swqyt566k4"; ELSE "delta_news_refusal_swqyt566k4" := '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]; END IF;
  IF 409379499239147::bigint = ANY ("__tags") THEN SELECT "r4"."c1" FROM "__grizzle_checks"."judge_net_subject_gate_fhkr4zsf3w"() AS "r4"("c1") INTO "delta_news_subject_gate_qpukocuzj4"; ELSE "delta_news_subject_gate_qpukocuzj4" := '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 OR "pg_catalog"."cardinality"("delta_news_subject_gate_qpukocuzj4") > 0 THEN PERFORM "__grizzle_checks"."upkeep_subject_gate_tally_zawnt7vayv"("delta_news_subject_dnbbvqdrpw", "delta_news_subject_gate_qpukocuzj4"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN PERFORM "__grizzle_checks"."upkeep_subject_ran_tally_2ztagy375y"("delta_news_ran_i3t4wghaun"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 OR "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN PERFORM "__grizzle_checks"."upkeep_subject_refusal_tally_lhe7u3gqyf"("delta_news_refusal_swqyt566k4", "delta_news_subject_dnbbvqdrpw"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 THEN PERFORM "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_5bgstmfmt6"("delta_news_refusal_swqyt566k4"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN PERFORM "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_ekt5h6xnls"("delta_news_ran_i3t4wghaun"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_ran_muehsh75x7"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."upkeep_test_tally_qwgganmsxg"("delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[], "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r2@r1 r6@r1) NESTED_LOOP_PLAIN(r6@r1) INDEX_SCAN(r6@r1 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) INDEX_ONLY_SCAN(r10@r9 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) INDEX_ONLY_SCAN(r16@r15 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7) INDEX_ONLY_SCAN(r20@r19 __grizzle_checks.__test_tally_key_source_store_i4jm47v7g7)'
AS $$
DECLARE
  "__taken" "__grizzle_checks"."stored_wbziovqxhw"[];
BEGIN
  WITH "r1"("c1") AS ( DELETE FROM "__grizzle_checks"."stored_wbziovqxhw" AS "r6" USING (SELECT "r3"."c11", "r3"."c12", "pg_catalog"."sum"("r3"."c13")::bigint FROM (SELECT "r4"."c6", "r4"."c7", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r5"."c3", "r5"."c4", "r5"."c5", "r5"."c1", "r5"."c2" FROM "pg_catalog"."unnest"("delta_news_pull_test_ggwnwe7fct") AS "r5"("c1", "c2", "c3", "c4", "c5")) AS "r4"("c6", "c7", "c8", "c9", "c10") GROUP BY "r4"."c6", "r4"."c7") AS "r3"("c11", "c12", "c13") GROUP BY "r3"."c11", "r3"."c12" HAVING "pg_catalog"."sum"("r3"."c13") <> 0::bigint) AS "r2"("c1", "c2", "c3") WHERE "r6"."source" = "r2"."c1" AND "r6"."store" = "r2"."c2" RETURNING ("r6"."source", "r6"."store", "r6"."n" + "r2"."c3")::"__grizzle_checks"."stored_wbziovqxhw" AS "c1" ) SELECT COALESCE("pg_catalog"."array_agg"("r7"."c1"), '{}'::"__grizzle_checks"."stored_wbziovqxhw"[]) AS "c1" FROM "r1" AS "r7" INTO "__taken";
  INSERT INTO "__grizzle_checks"."stored_wbziovqxhw" ("source", "store", "n") SELECT "r8"."source", "r8"."store", "r8"."n" FROM "pg_catalog"."unnest"("__taken") AS "r8" WHERE "r8"."n" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r10"."store" FROM "__grizzle_checks"."stored_wbziovqxhw" AS "r10" WHERE "r10"."store" = "r8"."store" AND "r10"."source" = "r8"."source" LIMIT 1) AS "r9"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_wbziovqxhw" ("source", "store", "n") SELECT "r11"."c1", "r11"."c2", "r11"."c3" FROM (SELECT "r12"."c11", "r12"."c12", "pg_catalog"."sum"("r12"."c13")::bigint FROM (SELECT "r13"."c6", "r13"."c7", "pg_catalog"."count"(*)::"__grizzle_checks"."domain_4rhue24ldm" FROM (SELECT DISTINCT "r14"."c3", "r14"."c4", "r14"."c5", "r14"."c1", "r14"."c2" FROM "pg_catalog"."unnest"("delta_news_pull_test_ggwnwe7fct") AS "r14"("c1", "c2", "c3", "c4", "c5")) AS "r13"("c6", "c7", "c8", "c9", "c10") GROUP BY "r13"."c6", "r13"."c7") AS "r12"("c11", "c12", "c13") GROUP BY "r12"."c11", "r12"."c12" HAVING "pg_catalog"."sum"("r12"."c13") <> 0::bigint) AS "r11"("c1", "c2", "c3") WHERE "r11"."c3" > 0::bigint AND NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r16"."store" FROM "__grizzle_checks"."stored_wbziovqxhw" AS "r16" WHERE "r16"."store" = "r11"."c2" AND "r16"."source" = "r11"."c1" LIMIT 1) AS "r15"("c1")) ;
  INSERT INTO "__grizzle_checks"."stored_wbziovqxhw" ("n", "source", "store") SELECT "r17"."c5", "r17"."c6", "r17"."c7" FROM (SELECT DISTINCT 0::bigint, "r18"."c3", "r18"."c4" FROM "pg_catalog"."unnest"("delta_news_pull_56cnc2kns2") AS "r18"("c1", "c2", "c3", "c4")) AS "r17"("c5", "c6", "c7") WHERE NOT EXISTS (SELECT 1 FROM LATERAL (SELECT "r20"."store" FROM "__grizzle_checks"."stored_wbziovqxhw" AS "r20" WHERE "r20"."store" = "r17"."c7" AND "r20"."source" = "r17"."c6" LIMIT 1) AS "r19"("c1")) ;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."upkeep_test_tally_qwgganmsxg"("__grizzle_checks"."delta_news_pull_56cnc2kns2"[], "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge_pull_g4zg6ltgqm"("__tags" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r1)'
AS $$
DECLARE
  "__prefix" "pg_catalog"."text";
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
BEGIN
  SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r1"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r1" WHERE "r1"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix";
  "delta_news_pull_56cnc2kns2" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_n151709258448050_a'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  IF 398025115461371::bigint = ANY ("__tags") THEN SELECT "r2"."c1" FROM "__grizzle_checks"."judge_net_pull_test_ne3ipbq6zn"() AS "r2"("c1") INTO "delta_news_pull_test_ggwnwe7fct"; ELSE "delta_news_pull_test_ggwnwe7fct" := '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]; END IF;
  IF 21266804599303::bigint = ANY ("__tags") THEN SELECT "r3"."c1" FROM "__grizzle_checks"."judge_net_refused_record_3ss5xxwvag"() AS "r3"("c1") INTO "delta_news_refused_record_pwj4hleyzh"; ELSE "delta_news_refused_record_pwj4hleyzh" := '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]; END IF;
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 OR "pg_catalog"."cardinality"("delta_news_refused_record_pwj4hleyzh") > 0 THEN PERFORM "__grizzle_checks"."upkeep_refusal_tally_h5n4p47rnd"("delta_news_pull_56cnc2kns2", "delta_news_refused_record_pwj4hleyzh"); END IF;
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 OR "pg_catalog"."cardinality"("delta_news_pull_test_ggwnwe7fct") > 0 THEN PERFORM "__grizzle_checks"."upkeep_test_tally_qwgganmsxg"("delta_news_pull_56cnc2kns2", "delta_news_pull_test_ggwnwe7fct"); END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge_pull_g4zg6ltgqm"(bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."judge"() RETURNS "pg_catalog"."trigger"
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
  IF "pg_catalog"."pg_trigger_depth"() > 1 THEN SET CONSTRAINTS "__grizzle_checks"."judge" DEFERRED; INSERT INTO "__grizzle_checks"."judge_marker" AS "r1" ("nonce") VALUES (NEW."nonce") RETURNING "r1"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r2" WHERE "r2"."ctid" = "__at" ; ELSE SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; IF COALESCE("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text") <> NEW."nonce"::"pg_catalog"."text" THEN RAISE EXCEPTION 'the rule judge''s state of this transaction was reset before COMMIT' USING ERRCODE = '55000'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'a RESET ALL or DISCARD after a write discards what the rule judge reads of it at COMMIT; write again in a transaction that resets no setting'::"pg_catalog"."text"; END IF; "__due" := '{}'::smallint[]; "__tags" := '{}'::bigint[]; "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r4"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r4"("c1") LOOP IF "__tag" < 400930691777682::bigint THEN IF "__tag" < 151709258448050::bigint THEN IF "__tag" < 31038930657710::bigint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE IF "__tag" < 74304642625179::bigint THEN "__due" := "__due" || '{9}'::smallint[]; ELSE "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "__grizzle_checks"."judge_net_pull_done_ny2ll3d7bt"(); END IF; END IF; ELSE IF "__tag" < 291708942514021::bigint THEN IF "__tag" < 224034000024590::bigint THEN "__due" := "__due" || '{0,3}'::smallint[]; PERFORM "__grizzle_checks"."judge_net_pull_vbhg3eeqlf"(); ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; ELSE IF "__tag" < 398025115461371::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 688552895299592::bigint THEN IF "__tag" < 409379499239147::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE IF "__tag" < 427736187506665::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 774674065486621::bigint THEN IF "__tag" < 774184293498597::bigint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{10}'::smallint[]; END IF; ELSE IF "__tag" < 811754799358405::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{1,7}'::smallint[]; PERFORM "__grizzle_checks"."judge_net_subject_ougr26g6fm"(); END IF; END IF; END IF; END IF; END LOOP; IF "pg_catalog"."current_setting"('transaction_isolation'::"pg_catalog"."text") <> 'read committed'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a transaction that writes a holder of a stored relation runs READ COMMITTED: its upkeep reads each unit after the judge borrows it' USING ERRCODE = '25Z01'::"pg_catalog"."text"; END IF; "__locks" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; PERFORM "r5"."c5" FROM (SELECT "__grizzle_checks"."borrow"("pg_catalog"."array_agg"("r6"."c1" ORDER BY "r6"."c3", "r6"."c1"), "pg_catalog"."array_agg"("r6"."c2" ORDER BY "r6"."c3", "r6"."c1"))::"pg_catalog"."text" FROM (SELECT "r7"."c1", "pg_catalog"."bool_or"("r7"."c2"), "r7"."c3", true FROM (SELECT "r8"."c1", true, ('{0,1}'::bigint[])[("r8"."c1" >> 48 & 65535::bigint)::integer + 1] FROM "pg_catalog"."unnest"("__locks") AS "r8"("c1") OFFSET 0) AS "r7"("c1", "c2", "c3") GROUP BY "r7"."c1", "r7"."c3") AS "r6"("c1", "c2", "c3", "c4") GROUP BY "r6"."c4") AS "r5"("c5"); FOR "__lo", "__hi", "__again" IN SELECT ('{0,3,4}'::smallint[])["r9"."c1"] AS "c2", ('{3,4,11}'::smallint[])["r9"."c1"] AS "c3", ('{true,false,false}'::boolean[])["r9"."c1"] AS "c4" FROM "pg_catalog"."unnest"('{1,2,3}'::integer[]) AS "r9"("c1") ORDER BY "r9"."c1" LOOP FOR "__part" IN SELECT DISTINCT "r10"."c1" AS "c1" FROM "pg_catalog"."unnest"("__due") AS "r10"("c1") WHERE "r10"."c1" >= "__lo" AND "r10"."c1" < "__hi" ORDER BY "r10"."c1" LOOP IF "__part" < 5::smallint THEN IF "__part" < 2::smallint THEN IF "__part" < 1::smallint THEN PERFORM "__grizzle_checks"."judge_pull_g4zg6ltgqm"("__tags"); ELSE PERFORM "__grizzle_checks"."judge_ran_muehsh75x7"("__tags"); END IF; ELSE IF "__part" < 3::smallint THEN PERFORM "__grizzle_checks"."judge_pull_done_cudnfzr4xw"("__tags"); ELSE IF "__part" < 4::smallint THEN PERFORM "__grizzle_checks"."judge_canonical_0631_b_953083033_b_5_uiprq6yfbr"("__tags"); ELSE PERFORM "__grizzle_checks"."judge_pull_done_q6ypsb4cld"("__tags"); END IF; END IF; END IF; ELSE IF "__part" < 8::smallint THEN IF "__part" < 6::smallint THEN PERFORM "__grizzle_checks"."judge_refusal_tally_4b76tkwdmc"("__tags"); ELSE IF "__part" < 7::smallint THEN PERFORM "__grizzle_checks"."judge_test_tally_cuxkjvuxel"("__tags"); ELSE PERFORM "__grizzle_checks"."judge_subject_5j4t5x6phc"("__tags"); END IF; END IF; ELSE IF "__part" < 9::smallint THEN PERFORM "__grizzle_checks"."judge_subject_gate_tally_kkac6msu6n"("__tags"); ELSE IF "__part" < 10::smallint THEN PERFORM "__grizzle_checks"."judge_subject_ran_tally_cn2w6ltxh3"("__tags"); ELSE PERFORM "__grizzle_checks"."judge_subject_refusal_tally_ibzper7ntw"("__tags"); END IF; END IF; END IF; END IF; END LOOP; IF "__again" THEN "__walked" := COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__tags" := "__tags" || "__walked"; FOR "__tag" IN SELECT DISTINCT "r11"."c1" AS "c1" FROM "pg_catalog"."unnest"("__walked") AS "r11"("c1") LOOP IF "__tag" < 400930691777682::bigint THEN IF "__tag" < 151709258448050::bigint THEN IF "__tag" < 31038930657710::bigint THEN "__due" := "__due" || '{0}'::smallint[]; ELSE IF "__tag" < 74304642625179::bigint THEN "__due" := "__due" || '{9}'::smallint[]; ELSE "__due" := "__due" || '{2,4}'::smallint[]; PERFORM "__grizzle_checks"."judge_net_pull_done_ny2ll3d7bt"(); END IF; END IF; ELSE IF "__tag" < 291708942514021::bigint THEN IF "__tag" < 224034000024590::bigint THEN "__due" := "__due" || '{0,3}'::smallint[]; PERFORM "__grizzle_checks"."judge_net_pull_vbhg3eeqlf"(); ELSE "__due" := "__due" || '{5}'::smallint[]; END IF; ELSE IF "__tag" < 398025115461371::bigint THEN "__due" := "__due" || '{3}'::smallint[]; ELSE "__due" := "__due" || '{0}'::smallint[]; END IF; END IF; END IF; ELSE IF "__tag" < 688552895299592::bigint THEN IF "__tag" < 409379499239147::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE IF "__tag" < 427736187506665::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{6}'::smallint[]; END IF; END IF; ELSE IF "__tag" < 774674065486621::bigint THEN IF "__tag" < 774184293498597::bigint THEN "__due" := "__due" || '{8}'::smallint[]; ELSE "__due" := "__due" || '{10}'::smallint[]; END IF; ELSE IF "__tag" < 811754799358405::bigint THEN "__due" := "__due" || '{1}'::smallint[]; ELSE "__due" := "__due" || '{1,7}'::smallint[]; PERFORM "__grizzle_checks"."judge_net_subject_ougr26g6fm"(); END IF; END IF; END IF; END IF; END LOOP; END IF; END LOOP; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", ''::"pg_catalog"."text", true) FROM "__grizzle_checks"."judge_secret" AS "r12" CROSS JOIN (SELECT DISTINCT "r14"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r14"("c1")) AS "r13"("c1") CROSS JOIN LATERAL "pg_catalog"."generate_series"(1, COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_c'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer) AS "r15"("c1") CROSS JOIN (VALUES ('_a'::"pg_catalog"."text"), ('_r'::"pg_catalog"."text") OFFSET 0) AS "r16"("c1") WHERE "r12"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r12"."secret", 1, 16), 'hex'::"pg_catalog"."text") || '_d'::"pg_catalog"."text" || "r13"."c1"::"pg_catalog"."text" || "r16"."c1" || '_'::"pg_catalog"."text" || "r15"."c1"::"pg_catalog"."text", true) <> ''::"pg_catalog"."text"; PERFORM "pg_catalog"."set_config"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", ''::"pg_catalog"."text", true) FROM "__grizzle_checks"."judge_secret" AS "r17" CROSS JOIN (SELECT DISTINCT "r19"."c1" FROM "pg_catalog"."unnest"("__tags") AS "r19"("c1")) AS "r18"("c1") CROSS JOIN (VALUES ('_c'::"pg_catalog"."text", ''::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_a'::"pg_catalog"."text"), ('_n'::"pg_catalog"."text", '_r'::"pg_catalog"."text") OFFSET 0) AS "r20"("c1", "c2") WHERE "r17"."ctid" = '(0,1)'::"pg_catalog"."tid" AND "pg_catalog"."current_setting"('grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r17"."secret", 1, 16), 'hex'::"pg_catalog"."text") || "r20"."c1" || "r18"."c1"::"pg_catalog"."text" || "r20"."c2", true) <> ''::"pg_catalog"."text"; "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", ''::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", ''::"pg_catalog"."text", true); END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."judge"() FROM PUBLIC;

CREATE UNLOGGED TABLE "__grizzle_checks"."judge_marker" ("nonce" pg_catalog.uuid NOT NULL) WITH (vacuum_truncate = false);

REVOKE ALL ON TABLE "__grizzle_checks"."judge_marker" FROM PUBLIC;

CREATE CONSTRAINT TRIGGER "judge"
  AFTER INSERT ON "__grizzle_checks"."judge_marker"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW
  EXECUTE FUNCTION "__grizzle_checks"."judge"();

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_delete_67kmhrb5t7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "olds" AS "r1" INTO "delta_news_pull_56cnc2kns2";
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_56cnc2kns2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_delete_67kmhrb5t7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_insert_mmk3tsgdyq"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "news" AS "r1" INTO "delta_news_pull_56cnc2kns2";
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_56cnc2kns2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_insert_mmk3tsgdyq"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_update_zvmnjww2uj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "delta_news_pull_56cnc2kns2";
  SELECT "delta_news_pull_56cnc2kns2" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "delta_news_pull_56cnc2kns2";
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_56cnc2kns2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_update_zvmnjww2uj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_done_delete_ookei7iu5m"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "olds" AS "r1" INTO "delta_news_pull_done_v3d72j5a4k";
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_done_v3d72j5a4k"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_done_delete_ookei7iu5m"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_done_insert_k423vh5msc"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "news" AS "r1" INTO "delta_news_pull_done_v3d72j5a4k";
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_done_v3d72j5a4k"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_done_insert_k423vh5msc"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_done_update_c4uf2io4d2"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."refused" = "r1"."refused" AND "r2"."tests" = "r1"."tests") INTO "delta_news_pull_done_v3d72j5a4k";
  SELECT "delta_news_pull_done_v3d72j5a4k" || COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."refused" = "r3"."refused" AND "r4"."tests" = "r3"."tests") INTO "delta_news_pull_done_v3d72j5a4k";
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_done_v3d72j5a4k"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_done_update_c4uf2io4d2"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_test_delete_ukyc552fbe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "olds" AS "r1" INTO "delta_news_pull_test_ggwnwe7fct";
  IF "pg_catalog"."cardinality"("delta_news_pull_test_ggwnwe7fct") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_test_ggwnwe7fct"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_test_delete_ukyc552fbe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_test_insert_rxuboig6op"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "news" AS "r1" INTO "delta_news_pull_test_ggwnwe7fct";
  IF "pg_catalog"."cardinality"("delta_news_pull_test_ggwnwe7fct") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_test_ggwnwe7fct"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_test_insert_rxuboig6op"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_pull_test_update_o6vhrwxu6z"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."test" = "r1"."test") INTO "delta_news_pull_test_ggwnwe7fct";
  SELECT "delta_news_pull_test_ggwnwe7fct" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."registry", "r3"."source", "r3"."store", "r3"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."test" = "r3"."test") INTO "delta_news_pull_test_ggwnwe7fct";
  IF "pg_catalog"."cardinality"("delta_news_pull_test_ggwnwe7fct") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_test_ggwnwe7fct"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_pull_test_update_o6vhrwxu6z"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_ran_delete_efnzlmf2ao"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", (-1)::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "olds" AS "r1" INTO "delta_news_ran_i3t4wghaun";
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_ran_i3t4wghaun"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_ran_delete_efnzlmf2ao"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_ran_insert_odhcxb5fhv"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "news" AS "r1" INTO "delta_news_ran_i3t4wghaun";
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_ran_i3t4wghaun"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_ran_insert_odhcxb5fhv"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_ran_update_eavkmmb26p"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check") INTO "delta_news_ran_i3t4wghaun";
  SELECT "delta_news_ran_i3t4wghaun" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."digest", (-1)::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check") INTO "delta_news_ran_i3t4wghaun";
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_ran_i3t4wghaun"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_ran_update_eavkmmb26p"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_refusal_delete_xifxlwctxd"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", (-1)::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "olds" AS "r1" INTO "delta_news_refusal_swqyt566k4";
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refusal_swqyt566k4"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_refusal_delete_xifxlwctxd"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_refusal_insert_rn2maqgqmo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "news" AS "r1" INTO "delta_news_refusal_swqyt566k4";
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refusal_swqyt566k4"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_refusal_insert_rn2maqgqmo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_refusal_update_blvl3e7urn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check" AND "r2"."code" = "r1"."code" AND "r2"."path" = "r1"."path") INTO "delta_news_refusal_swqyt566k4";
  SELECT "delta_news_refusal_swqyt566k4" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."code", "r3"."digest", "r3"."path", "r3"."why", (-1)::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check" AND "r4"."code" = "r3"."code" AND "r4"."path" = "r3"."path") INTO "delta_news_refusal_swqyt566k4";
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refusal_swqyt566k4"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_refusal_update_blvl3e7urn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_refused_record_delete_bw2dfkcbzs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "olds" AS "r1" INTO "delta_news_refused_record_pwj4hleyzh";
  IF "pg_catalog"."cardinality"("delta_news_refused_record_pwj4hleyzh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refused_record_pwj4hleyzh"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_refused_record_delete_bw2dfkcbzs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_refused_record_insert_4vnbxqfgs5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "news" AS "r1" INTO "delta_news_refused_record_pwj4hleyzh";
  IF "pg_catalog"."cardinality"("delta_news_refused_record_pwj4hleyzh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refused_record_pwj4hleyzh"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_refused_record_insert_4vnbxqfgs5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_refused_record_update_kjsg3nhfr5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."line" = "r1"."line") INTO "delta_news_refused_record_pwj4hleyzh";
  SELECT "delta_news_refused_record_pwj4hleyzh" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."identifier", "r3"."line", "r3"."reason", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."line" = "r3"."line") INTO "delta_news_refused_record_pwj4hleyzh";
  IF "pg_catalog"."cardinality"("delta_news_refused_record_pwj4hleyzh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refused_record_pwj4hleyzh"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_refused_record_update_kjsg3nhfr5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_subject_delete_s44u7nprqr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "olds" AS "r1" INTO "delta_news_subject_dnbbvqdrpw";
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_dnbbvqdrpw"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_subject_delete_s44u7nprqr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_subject_insert_aludgi3vrw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "news" AS "r1" INTO "delta_news_subject_dnbbvqdrpw";
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_dnbbvqdrpw"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_subject_insert_aludgi3vrw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_subject_update_bxkjwjw5xx"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."gated" = "r1"."gated" AND "r2"."ran" = "r1"."ran" AND "r2"."refusals" = "r1"."refusals") INTO "delta_news_subject_dnbbvqdrpw";
  SELECT "delta_news_subject_dnbbvqdrpw" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."gated", "r3"."ran", "r3"."refusals", "r3"."registry", "r3"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."gated" = "r3"."gated" AND "r4"."ran" = "r3"."ran" AND "r4"."refusals" = "r3"."refusals") INTO "delta_news_subject_dnbbvqdrpw";
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_dnbbvqdrpw"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_subject_update_bxkjwjw5xx"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_subject_gate_delete_6qs3ov7xvn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "olds" AS "r1" INTO "delta_news_subject_gate_qpukocuzj4";
  IF "pg_catalog"."cardinality"("delta_news_subject_gate_qpukocuzj4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_gate_qpukocuzj4"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_subject_gate_delete_6qs3ov7xvn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_subject_gate_insert_z2iloyf7qh"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "news" AS "r1" INTO "delta_news_subject_gate_qpukocuzj4";
  IF "pg_catalog"."cardinality"("delta_news_subject_gate_qpukocuzj4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_gate_qpukocuzj4"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_subject_gate_insert_z2iloyf7qh"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."held_subject_gate_update_tee7gmi7hs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) TID_SCAN(r7)'
AS $$
DECLARE
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."grade" = "r1"."grade") INTO "delta_news_subject_gate_qpukocuzj4";
  SELECT "delta_news_subject_gate_qpukocuzj4" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."grade", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."grade" = "r3"."grade") INTO "delta_news_subject_gate_qpukocuzj4";
  IF "pg_catalog"."cardinality"("delta_news_subject_gate_qpukocuzj4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_gate_qpukocuzj4"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r6" ("nonce") VALUES ("__armed") RETURNING "r6"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r7" WHERE "r7"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."held_subject_gate_update_tee7gmi7hs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[];
  "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"), '{}'::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) FROM "olds" AS "r1" INTO "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6";
  SELECT COALESCE("pg_catalog"."array_agg"(("r2"."source", "r2"."store")::"__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"), '{}'::"__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[]) FROM "olds" AS "r2" INTO "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt";
  IF "pg_catalog"."cardinality"("delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6") > 0 OR "pg_catalog"."cardinality"("delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 291708942514021::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d291708942514021_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c291708942514021'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"), '{}'::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) FROM "news" AS "r1" INTO "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6";
  IF "pg_catalog"."cardinality"("delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 291708942514021::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d291708942514021_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c291708942514021'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) JOIN_ORDER(r5 r6) HASH_JOIN(r6) TID_SCAN(r7) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" "__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[];
  "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt" "__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"), '{}'::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6";
  SELECT "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6" || COALESCE("pg_catalog"."array_agg"(("r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"), '{}'::"__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6";
  SELECT COALESCE("pg_catalog"."array_agg"(("r5"."source", "r5"."store")::"__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"), '{}'::"__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[]) FROM "olds" AS "r5" WHERE NOT EXISTS (SELECT FROM "news" AS "r6" WHERE "r6"."store" = "r5"."store" AND "r6"."source" = "r5"."source") INTO "delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt";
  IF "pg_catalog"."cardinality"("delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6") > 0 OR "pg_catalog"."cardinality"("delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r7"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r7" WHERE "r7"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 291708942514021::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d291708942514021_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c291708942514021'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c291708942514021'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_delete_mnstulszpb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "olds" AS "r1" INTO "delta_news_pull_56cnc2kns2";
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_56cnc2kns2") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_56cnc2kns2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_delete_mnstulszpb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_insert_f6azcqcvvy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "news" AS "r1" INTO "delta_news_pull_56cnc2kns2";
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_56cnc2kns2") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_56cnc2kns2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_insert_f6azcqcvvy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_update_5hgmvcv62h"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_pull_56cnc2kns2" "__grizzle_checks"."delta_news_pull_56cnc2kns2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."kind", "r1"."registry", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source") INTO "delta_news_pull_56cnc2kns2";
  SELECT "delta_news_pull_56cnc2kns2" || COALESCE("pg_catalog"."array_agg"(("r3"."kind", "r3"."registry", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_56cnc2kns2"), '{}'::"__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source") INTO "delta_news_pull_56cnc2kns2";
  IF "pg_catalog"."cardinality"("delta_news_pull_56cnc2kns2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_56cnc2kns2") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 151709258448050::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d151709258448050_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c151709258448050'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c151709258448050'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_56cnc2kns2"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_update_5hgmvcv62h"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_done_delete_qs3rb4tv3n"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "olds" AS "r1" INTO "delta_news_pull_done_v3d72j5a4k";
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_done_v3d72j5a4k") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_done_v3d72j5a4k"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_done_delete_qs3rb4tv3n"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_done_insert_swenkrfrnk"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "news" AS "r1" INTO "delta_news_pull_done_v3d72j5a4k";
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_done_v3d72j5a4k") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_done_v3d72j5a4k"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_done_insert_swenkrfrnk"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_done_update_qhy5iygp4d"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_pull_done_v3d72j5a4k" "__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."refused", "r1"."source", "r1"."store", "r1"."tests", 1::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."refused" = "r1"."refused" AND "r2"."tests" = "r1"."tests") INTO "delta_news_pull_done_v3d72j5a4k";
  SELECT "delta_news_pull_done_v3d72j5a4k" || COALESCE("pg_catalog"."array_agg"(("r3"."refused", "r3"."source", "r3"."store", "r3"."tests", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"), '{}'::"__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."refused" = "r3"."refused" AND "r4"."tests" = "r3"."tests") INTO "delta_news_pull_done_v3d72j5a4k";
  IF "pg_catalog"."cardinality"("delta_news_pull_done_v3d72j5a4k") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_done_v3d72j5a4k") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 74304642625179::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d74304642625179_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c74304642625179'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c74304642625179'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_done_v3d72j5a4k"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_done_update_qhy5iygp4d"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_test_delete_ubhb452ney"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "olds" AS "r1" INTO "delta_news_pull_test_ggwnwe7fct";
  IF "pg_catalog"."cardinality"("delta_news_pull_test_ggwnwe7fct") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_test_ggwnwe7fct") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_test_ggwnwe7fct"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_test_delete_ubhb452ney"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_test_insert_yyo2is7yjy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "news" AS "r1" INTO "delta_news_pull_test_ggwnwe7fct";
  IF "pg_catalog"."cardinality"("delta_news_pull_test_ggwnwe7fct") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_test_ggwnwe7fct") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_test_ggwnwe7fct"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_test_insert_yyo2is7yjy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_pull_test_update_qfbw4vop5y"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_pull_test_ggwnwe7fct" "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."registry", "r1"."source", "r1"."store", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."test" = "r1"."test") INTO "delta_news_pull_test_ggwnwe7fct";
  SELECT "delta_news_pull_test_ggwnwe7fct" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."registry", "r3"."source", "r3"."store", "r3"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"), '{}'::"__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."test" = "r3"."test") INTO "delta_news_pull_test_ggwnwe7fct";
  IF "pg_catalog"."cardinality"("delta_news_pull_test_ggwnwe7fct") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_pull_test_ggwnwe7fct") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 398025115461371::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d398025115461371_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c398025115461371'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c398025115461371'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_pull_test_ggwnwe7fct"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_pull_test_update_qfbw4vop5y"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_ran_delete_lnadvxoddp"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", (-1)::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "olds" AS "r1" INTO "delta_news_ran_i3t4wghaun";
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_ran_i3t4wghaun") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_ran_i3t4wghaun"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_ran_delete_lnadvxoddp"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_ran_insert_eagnholxhn"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "news" AS "r1" INTO "delta_news_ran_i3t4wghaun";
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_ran_i3t4wghaun") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_ran_i3t4wghaun"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_ran_insert_eagnholxhn"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_ran_update_bgzb5gnsz5"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_ran_i3t4wghaun" "__grizzle_checks"."delta_news_ran_i3t4wghaun"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."digest", 1::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check") INTO "delta_news_ran_i3t4wghaun";
  SELECT "delta_news_ran_i3t4wghaun" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."digest", (-1)::smallint)::"__grizzle_checks"."delta_news_ran_i3t4wghaun"), '{}'::"__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check") INTO "delta_news_ran_i3t4wghaun";
  IF "pg_catalog"."cardinality"("delta_news_ran_i3t4wghaun") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_ran_i3t4wghaun") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774674065486621::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774674065486621_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774674065486621'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774674065486621'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_ran_i3t4wghaun"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_ran_update_bgzb5gnsz5"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refusal_delete_746xoa3tze"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", (-1)::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "olds" AS "r1" INTO "delta_news_refusal_swqyt566k4";
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_refusal_swqyt566k4") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refusal_swqyt566k4"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refusal_delete_746xoa3tze"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refusal_insert_czxmoqafhe"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "news" AS "r1" INTO "delta_news_refusal_swqyt566k4";
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_refusal_swqyt566k4") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refusal_swqyt566k4"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refusal_insert_czxmoqafhe"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refusal_update_3wlglxenqb"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_refusal_swqyt566k4" "__grizzle_checks"."delta_news_refusal_swqyt566k4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."check", "r1"."code", "r1"."digest", "r1"."path", "r1"."why", 1::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."check" = "r1"."check" AND "r2"."code" = "r1"."code" AND "r2"."path" = "r1"."path") INTO "delta_news_refusal_swqyt566k4";
  SELECT "delta_news_refusal_swqyt566k4" || COALESCE("pg_catalog"."array_agg"(("r3"."check", "r3"."code", "r3"."digest", "r3"."path", "r3"."why", (-1)::smallint)::"__grizzle_checks"."delta_news_refusal_swqyt566k4"), '{}'::"__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."check" = "r3"."check" AND "r4"."code" = "r3"."code" AND "r4"."path" = "r3"."path") INTO "delta_news_refusal_swqyt566k4";
  IF "pg_catalog"."cardinality"("delta_news_refusal_swqyt566k4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_refusal_swqyt566k4") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 400930691777682::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d400930691777682_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c400930691777682'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c400930691777682'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refusal_swqyt566k4"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refusal_update_3wlglxenqb"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refusal_tally_delete_4cwckhnr32"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_olds_refusal_tally_se65fy3ef2" "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"), '{}'::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]) FROM "olds" AS "r1" INTO "delta_olds_refusal_tally_se65fy3ef2";
  IF "pg_catalog"."cardinality"("delta_olds_refusal_tally_se65fy3ef2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 224034000024590::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d224034000024590_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c224034000024590'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c224034000024590'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_refusal_tally_se65fy3ef2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refusal_tally_delete_4cwckhnr32"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refusal_tally_update_muugoyen2l"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "delta_olds_refusal_tally_se65fy3ef2" "__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"), '{}'::"__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "delta_olds_refusal_tally_se65fy3ef2";
  IF "pg_catalog"."cardinality"("delta_olds_refusal_tally_se65fy3ef2") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 224034000024590::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d224034000024590_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c224034000024590'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c224034000024590'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_refusal_tally_se65fy3ef2"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refusal_tally_update_muugoyen2l"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refused_record_delete_upgbtchbht"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "olds" AS "r1" INTO "delta_news_refused_record_pwj4hleyzh";
  IF "pg_catalog"."cardinality"("delta_news_refused_record_pwj4hleyzh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_refused_record_pwj4hleyzh") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refused_record_pwj4hleyzh"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refused_record_delete_upgbtchbht"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refused_record_insert_zwvtriaaag"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "news" AS "r1" INTO "delta_news_refused_record_pwj4hleyzh";
  IF "pg_catalog"."cardinality"("delta_news_refused_record_pwj4hleyzh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r4"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r4"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r4"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_refused_record_pwj4hleyzh") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refused_record_pwj4hleyzh"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refused_record_insert_zwvtriaaag"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_refused_record_update_hux6i6wfhs"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_refused_record_pwj4hleyzh" "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."identifier", "r1"."line", "r1"."reason", "r1"."source", "r1"."store", 1::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."line" = "r1"."line") INTO "delta_news_refused_record_pwj4hleyzh";
  SELECT "delta_news_refused_record_pwj4hleyzh" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."identifier", "r3"."line", "r3"."reason", "r3"."source", "r3"."store", (-1)::smallint)::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"), '{}'::"__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."store" = "r3"."store" AND "r4"."source" = "r3"."source" AND "r4"."line" = "r3"."line") INTO "delta_news_refused_record_pwj4hleyzh";
  IF "pg_catalog"."cardinality"("delta_news_refused_record_pwj4hleyzh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 140737488355328::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks8:PullUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("r7"."source"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."source"::"pg_catalog"."text") || ("pg_catalog"."char_length"("r7"."store"::"pg_catalog"."text")::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "r7"."store"::"pg_catalog"."text"), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_refused_record_pwj4hleyzh") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 21266804599303::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d21266804599303_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c21266804599303'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c21266804599303'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_refused_record_pwj4hleyzh"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_refused_record_update_hux6i6wfhs"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_delete_ozzxnpjmxa"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "olds" AS "r1" INTO "delta_news_subject_dnbbvqdrpw";
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_dnbbvqdrpw"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_delete_ozzxnpjmxa"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_insert_3pcy5m5lgy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "news" AS "r1" INTO "delta_news_subject_dnbbvqdrpw";
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_dnbbvqdrpw"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_insert_3pcy5m5lgy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_update_mgfh7qcifj"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_subject_dnbbvqdrpw" "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."gated", "r1"."ran", "r1"."refusals", "r1"."registry", "r1"."test", 1::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."gated" = "r1"."gated" AND "r2"."ran" = "r1"."ran" AND "r2"."refusals" = "r1"."refusals") INTO "delta_news_subject_dnbbvqdrpw";
  SELECT "delta_news_subject_dnbbvqdrpw" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."gated", "r3"."ran", "r3"."refusals", "r3"."registry", "r3"."test", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"), '{}'::"__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."gated" = "r3"."gated" AND "r4"."ran" = "r3"."ran" AND "r4"."refusals" = "r3"."refusals") INTO "delta_news_subject_dnbbvqdrpw";
  IF "pg_catalog"."cardinality"("delta_news_subject_dnbbvqdrpw") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_subject_dnbbvqdrpw") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 811754799358405::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d811754799358405_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c811754799358405'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c811754799358405'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_dnbbvqdrpw"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_update_mgfh7qcifj"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_gate_delete_cjetootbig"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "olds" AS "r1" INTO "delta_news_subject_gate_qpukocuzj4";
  IF "pg_catalog"."cardinality"("delta_news_subject_gate_qpukocuzj4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_subject_gate_qpukocuzj4") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_gate_qpukocuzj4"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_gate_delete_cjetootbig"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_gate_insert_3c65fw2gpf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) NO_GATHER(r3) TID_SCAN(r6)'
AS $$
DECLARE
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "news" AS "r1" INTO "delta_news_subject_gate_qpukocuzj4";
  IF "pg_catalog"."cardinality"("delta_news_subject_gate_qpukocuzj4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r3"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r4"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_subject_gate_qpukocuzj4") AS "r4") AS "r3"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_gate_qpukocuzj4"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r5" ("nonce") VALUES ("__armed") RETURNING "r5"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r6" WHERE "r6"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_gate_insert_3c65fw2gpf"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_gate_update_nd77m7cr27"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) JOIN_ORDER(r3 r4) HASH_JOIN(r4) TID_SCAN(r5) NO_GATHER(r6) TID_SCAN(r9)'
AS $$
DECLARE
  "delta_news_subject_gate_qpukocuzj4" "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
  "__locks" bigint[];
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."grade", 1::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "news" AS "r1" WHERE NOT EXISTS (SELECT FROM "olds" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."grade" = "r1"."grade") INTO "delta_news_subject_gate_qpukocuzj4";
  SELECT "delta_news_subject_gate_qpukocuzj4" || COALESCE("pg_catalog"."array_agg"(("r3"."digest", "r3"."grade", (-1)::smallint)::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"), '{}'::"__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) FROM "olds" AS "r3" WHERE NOT EXISTS (SELECT FROM "news" AS "r4" WHERE "r4"."digest" = "r3"."digest" AND "r4"."grade" = "r3"."grade") INTO "delta_news_subject_gate_qpukocuzj4";
  IF "pg_catalog"."cardinality"("delta_news_subject_gate_qpukocuzj4") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r5"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r5" WHERE "r5"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; SELECT COALESCE("pg_catalog"."array_agg"("r6"."c1"), '{}'::bigint[]) FROM (SELECT DISTINCT 422212465065984::bigint | ((('x'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("pg_catalog"."sha256"("pg_catalog"."convert_to"('6:checks11:SubjectUnit'::"pg_catalog"."text" || ("pg_catalog"."char_length"("pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text"))::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."encode"("r7"."digest", 'hex'::"pg_catalog"."text")), 'UTF8'::"pg_catalog"."text")), 1, 8), 'hex'::"pg_catalog"."text"))::bit(64))::bigint & 140737488355327::bigint) FROM "pg_catalog"."unnest"("delta_news_subject_gate_qpukocuzj4") AS "r7") AS "r6"("c1") INTO "__locks"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 409379499239147::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d409379499239147_a_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c409379499239147'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c409379499239147'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_news_subject_gate_qpukocuzj4"::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_locks'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_locks'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || "__locks")::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r8" ("nonce") VALUES ("__armed") RETURNING "r8"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r9" WHERE "r9"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_gate_update_nd77m7cr27"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_gate_tally_delete_xauk7kizpr"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_olds_subject_gate_tally_eccbn3tkfo" "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"), '{}'::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]) FROM "olds" AS "r1" INTO "delta_olds_subject_gate_tally_eccbn3tkfo";
  IF "pg_catalog"."cardinality"("delta_olds_subject_gate_tally_eccbn3tkfo") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 688552895299592::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d688552895299592_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c688552895299592'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c688552895299592'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_subject_gate_tally_eccbn3tkfo"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_gate_tally_delete_xauk7kizpr"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_gate_tally_update_mahm6zxx7e"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "delta_olds_subject_gate_tally_eccbn3tkfo" "__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"), '{}'::"__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "delta_olds_subject_gate_tally_eccbn3tkfo";
  IF "pg_catalog"."cardinality"("delta_olds_subject_gate_tally_eccbn3tkfo") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 688552895299592::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d688552895299592_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c688552895299592'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c688552895299592'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_subject_gate_tally_eccbn3tkfo"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_gate_tally_update_mahm6zxx7e"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_ran_tally_delete_uutehr75zw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_olds_subject_ran_tally_nhykz7nxnh" "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"), '{}'::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]) FROM "olds" AS "r1" INTO "delta_olds_subject_ran_tally_nhykz7nxnh";
  IF "pg_catalog"."cardinality"("delta_olds_subject_ran_tally_nhykz7nxnh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 31038930657710::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d31038930657710_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c31038930657710'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c31038930657710'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_subject_ran_tally_nhykz7nxnh"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_ran_tally_delete_uutehr75zw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_ran_tally_update_oqoi6buqsw"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "delta_olds_subject_ran_tally_nhykz7nxnh" "__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"), '{}'::"__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "delta_olds_subject_ran_tally_nhykz7nxnh";
  IF "pg_catalog"."cardinality"("delta_olds_subject_ran_tally_nhykz7nxnh") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 31038930657710::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d31038930657710_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c31038930657710'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c31038930657710'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_subject_ran_tally_nhykz7nxnh"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_ran_tally_update_oqoi6buqsw"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_delete_v4mdwebfsy"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_olds_subject_refusal_tally_or3jqviy2d" "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"), '{}'::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]) FROM "olds" AS "r1" INTO "delta_olds_subject_refusal_tally_or3jqviy2d";
  IF "pg_catalog"."cardinality"("delta_olds_subject_refusal_tally_or3jqviy2d") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774184293498597::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774184293498597_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774184293498597'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774184293498597'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_subject_refusal_tally_or3jqviy2d"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_delete_v4mdwebfsy"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_update_s5puowkasl"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "delta_olds_subject_refusal_tally_or3jqviy2d" "__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."digest", "r1"."n")::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"), '{}'::"__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."digest" = "r1"."digest" AND "r2"."n" = "r1"."n") INTO "delta_olds_subject_refusal_tally_or3jqviy2d";
  IF "pg_catalog"."cardinality"("delta_olds_subject_refusal_tally_or3jqviy2d") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 774184293498597::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d774184293498597_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c774184293498597'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c774184293498597'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_subject_refusal_tally_or3jqviy2d"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_update_s5puowkasl"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_test_tally_delete_adzll2lg36"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'TID_SCAN(r2) TID_SCAN(r4)'
AS $$
DECLARE
  "delta_olds_test_tally_chwnxlvzsc" "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"), '{}'::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]) FROM "olds" AS "r1" INTO "delta_olds_test_tally_chwnxlvzsc";
  IF "pg_catalog"."cardinality"("delta_olds_test_tally_chwnxlvzsc") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r2"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r2" WHERE "r2"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 427736187506665::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d427736187506665_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c427736187506665'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c427736187506665'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_test_tally_chwnxlvzsc"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r3" ("nonce") VALUES ("__armed") RETURNING "r3"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r4" WHERE "r4"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_test_tally_delete_adzll2lg36"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."capture_test_tally_update_xctou5wsvf"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'JOIN_ORDER(r1 r2) HASH_JOIN(r2) TID_SCAN(r3) TID_SCAN(r5)'
AS $$
DECLARE
  "delta_olds_test_tally_chwnxlvzsc" "__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[];
  "__armed" "pg_catalog"."uuid";
  "__at" "pg_catalog"."tid";
  "__prefix" "pg_catalog"."text";
  "__set" "pg_catalog"."text";
BEGIN
  SELECT COALESCE("pg_catalog"."array_agg"(("r1"."n", "r1"."source", "r1"."store")::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"), '{}'::"__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]) FROM "olds" AS "r1" WHERE NOT EXISTS (SELECT FROM "news" AS "r2" WHERE "r2"."store" = "r1"."store" AND "r2"."source" = "r1"."source" AND "r2"."n" = "r1"."n") INTO "delta_olds_test_tally_chwnxlvzsc";
  IF "pg_catalog"."cardinality"("delta_olds_test_tally_chwnxlvzsc") > 0 THEN SELECT 'grizzle.j'::"pg_catalog"."text" || "pg_catalog"."encode"("pg_catalog"."substring"("r3"."secret", 1, 16), 'hex'::"pg_catalog"."text") FROM "__grizzle_checks"."judge_secret" AS "r3" WHERE "r3"."ctid" = '(0,1)'::"pg_catalog"."tid" INTO "__prefix"; "__set" := "pg_catalog"."set_config"("__prefix" || '_tags'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_tags'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || 427736187506665::bigint)::"pg_catalog"."text", true); "__set" := "pg_catalog"."set_config"("__prefix" || '_d427736187506665_r_'::"pg_catalog"."text" || "pg_catalog"."set_config"("__prefix" || '_c427736187506665'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"("__prefix" || '_c427736187506665'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + 1)::"pg_catalog"."text", true)::"pg_catalog"."text", "delta_olds_test_tally_chwnxlvzsc"::"pg_catalog"."text", true); "__armed" := NULLIF("pg_catalog"."current_setting"("__prefix" || '_armed'::"pg_catalog"."text", true), ''::"pg_catalog"."text")::"pg_catalog"."uuid"; IF "pg_catalog"."num_nonnulls"("__armed") = 0 THEN "__armed" := "pg_catalog"."gen_random_uuid"(); "__set" := "pg_catalog"."set_config"("__prefix" || '_armed'::"pg_catalog"."text", "__armed"::"pg_catalog"."text", true); INSERT INTO "__grizzle_checks"."judge_marker" AS "r4" ("nonce") VALUES ("__armed") RETURNING "r4"."ctid" INTO "__at"; DELETE FROM "__grizzle_checks"."judge_marker" AS "r5" WHERE "r5"."ctid" = "__at" ; END IF; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."capture_test_tally_update_xctou5wsvf"() FROM PUBLIC;

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "__grizzle_checks"."stored_rhlvzxu36g"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"();

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "__grizzle_checks"."stored_rhlvzxu36g"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "__grizzle_checks"."stored_rhlvzxu36g"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_update_myru4frinl"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "__grizzle_checks"."stored_s5a2oxz5d2"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_gate_tally_delete_xauk7kizpr"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "__grizzle_checks"."stored_s5a2oxz5d2"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_gate_tally_update_mahm6zxx7e"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "__grizzle_checks"."stored_rdvee62xwf"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_delete_v4mdwebfsy"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "__grizzle_checks"."stored_rdvee62xwf"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_update_s5puowkasl"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "__grizzle_checks"."stored_wbziovqxhw"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_test_tally_delete_adzll2lg36"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "__grizzle_checks"."stored_wbziovqxhw"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_test_tally_update_xctou5wsvf"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "__grizzle_checks"."stored_woa4twhhcv"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refusal_tally_delete_4cwckhnr32"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "__grizzle_checks"."stored_woa4twhhcv"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refusal_tally_update_muugoyen2l"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "__grizzle_checks"."stored_orjelfr7bu"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_ran_tally_delete_uutehr75zw"();

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "__grizzle_checks"."stored_orjelfr7bu"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_ran_tally_update_oqoi6buqsw"();

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."pull"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_delete_mnstulszpb"('"__grizzle_checks"."held_pull_delete_67kmhrb5t7"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."pull"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_insert_f6azcqcvvy"('"__grizzle_checks"."held_pull_insert_mmk3tsgdyq"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."pull"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_update_5hgmvcv62h"('"__grizzle_checks"."held_pull_update_zvmnjww2uj"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."pull_done"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_done_delete_qs3rb4tv3n"('"__grizzle_checks"."held_pull_done_delete_ookei7iu5m"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."pull_done"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_done_insert_swenkrfrnk"('"__grizzle_checks"."held_pull_done_insert_k423vh5msc"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."pull_done"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_done_update_qhy5iygp4d"('"__grizzle_checks"."held_pull_done_update_c4uf2io4d2"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."pull_test"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_test_delete_ubhb452ney"('"__grizzle_checks"."held_pull_test_delete_ukyc552fbe"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."pull_test"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_test_insert_yyo2is7yjy"('"__grizzle_checks"."held_pull_test_insert_rxuboig6op"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."pull_test"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_pull_test_update_qfbw4vop5y"('"__grizzle_checks"."held_pull_test_update_o6vhrwxu6z"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."ran"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_ran_delete_lnadvxoddp"('"__grizzle_checks"."held_ran_delete_efnzlmf2ao"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."ran"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_ran_insert_eagnholxhn"('"__grizzle_checks"."held_ran_insert_odhcxb5fhv"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."ran"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_ran_update_bgzb5gnsz5"('"__grizzle_checks"."held_ran_update_eavkmmb26p"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."refusal"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refusal_delete_746xoa3tze"('"__grizzle_checks"."held_refusal_delete_xifxlwctxd"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."refusal"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refusal_insert_czxmoqafhe"('"__grizzle_checks"."held_refusal_insert_rn2maqgqmo"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."refusal"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refusal_update_3wlglxenqb"('"__grizzle_checks"."held_refusal_update_blvl3e7urn"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."refused_record"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refused_record_delete_upgbtchbht"('"__grizzle_checks"."held_refused_record_delete_bw2dfkcbzs"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."refused_record"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refused_record_insert_zwvtriaaag"('"__grizzle_checks"."held_refused_record_insert_4vnbxqfgs5"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."refused_record"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_refused_record_update_hux6i6wfhs"('"__grizzle_checks"."held_refused_record_update_kjsg3nhfr5"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."subject"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_delete_ozzxnpjmxa"('"__grizzle_checks"."held_subject_delete_s44u7nprqr"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."subject"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_insert_3pcy5m5lgy"('"__grizzle_checks"."held_subject_insert_aludgi3vrw"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."subject"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_update_mgfh7qcifj"('"__grizzle_checks"."held_subject_update_bxkjwjw5xx"');

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks_checks"."subject_gate"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_gate_delete_cjetootbig"('"__grizzle_checks"."held_subject_gate_delete_6qs3ov7xvn"');

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks_checks"."subject_gate"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_gate_insert_3c65fw2gpf"('"__grizzle_checks"."held_subject_gate_insert_z2iloyf7qh"');

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks_checks"."subject_gate"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."capture_subject_gate_update_nd77m7cr27"('"__grizzle_checks"."held_subject_gate_update_tee7gmi7hs"');

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_pull_gburni5gum"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."kind", OLD."registry", OLD."source", OLD."store"), (NEW."kind", NEW."registry", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Pull) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_pull_gburni5gum"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_pull_done_rt4fwkwfok"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."refused", OLD."source", OLD."store", OLD."tests"), (NEW."refused", NEW."source", NEW."store", NEW."tests")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullDone) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_pull_done_rt4fwkwfok"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_pull_test_x27had43pi"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."registry", OLD."source", OLD."store", OLD."test"), (NEW."digest", NEW."registry", NEW."source", NEW."store", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(PullTest) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_pull_test_x27had43pi"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_ran_pkvsy2ltvu"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."digest"), (NEW."check", NEW."digest")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Ran) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_ran_pkvsy2ltvu"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_refusal_wi74baehbo"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."check", OLD."code", OLD."digest", OLD."path", OLD."why"), (NEW."check", NEW."code", NEW."digest", NEW."path", NEW."why")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Refusal) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_refusal_wi74baehbo"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_refused_record_snt36vhdvt"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."identifier", OLD."line", OLD."source", OLD."store"), (NEW."identifier", NEW."line", NEW."source", NEW."store")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(RefusedRecord) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_refused_record_snt36vhdvt"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_subject_ar2dhlnvec"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."gated", OLD."ran", OLD."refusals", OLD."registry", OLD."test"), (NEW."digest", NEW."gated", NEW."ran", NEW."refusals", NEW."registry", NEW."test")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(Subject) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_subject_ar2dhlnvec"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."immutable_subject_gate_k4joufpku3"() RETURNS "pg_catalog"."trigger"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a DELETE of an immutable relation removes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules: a closed relation''s facts are never removed'::"pg_catalog"."text"; END IF;
  IF "pg_catalog"."record_image_ne"((OLD."digest", OLD."grade"), (NEW."digest", NEW."grade")) THEN RAISE EXCEPTION 'an UPDATE of an immutable relation changes its row' USING ERRCODE = 'insufficient_privilege'::"pg_catalog"."text", SCHEMA = TG_TABLE_SCHEMA, TABLE = TG_TABLE_NAME, HINT = 'declare mutable(SubjectGate) among the schema''s rules, or insert a fact that supersedes it'::"pg_catalog"."text"; END IF;
  RETURN NEW;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."immutable_subject_gate_k4joufpku3"() FROM PUBLIC;

CREATE TRIGGER "__truncate"
  BEFORE TRUNCATE ON "__grizzle_checks"."judge_marker"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."truncate_guard"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."pull"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_pull_gburni5gum"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."pull_done"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_pull_done_rt4fwkwfok"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."pull_test"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_pull_test_x27had43pi"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."ran"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_ran_pkvsy2ltvu"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."refusal"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_refusal_wi74baehbo"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."refused_record"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_refused_record_snt36vhdvt"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."subject"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_subject_ar2dhlnvec"();

CREATE TRIGGER "__immutable"
  BEFORE UPDATE OR DELETE ON "checks_checks"."subject_gate"
  FOR EACH ROW EXECUTE FUNCTION "__grizzle_checks"."immutable_subject_gate_k4joufpku3"();

COMMENT ON FUNCTION "__grizzle_checks"."judge_pull_done_in_refusal_tally_6vqprg24dy"("__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) IS 'the rule judge''s block of rule PullDone(store, source, refused) in RefusalTally(store, source, n) over the rows a write adds to PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."judge_pull_done_in_refusal_tally_4tka55tput"("__grizzle_checks"."delta_olds_refusal_tally_se65fy3ef2"[]) IS 'the rule judge''s block of rule PullDone(store, source, refused) in RefusalTally(store, source, n) over the rows a write removes from RefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."judge_pull_done_in_test_tally_cq3e7lswf3"("__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) IS 'the rule judge''s block of rule PullDone(store, source, tests) in TestTally(store, source, n) over the rows a write adds to PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."judge_pull_done_in_test_tally_2zlfih2pxh"("__grizzle_checks"."delta_olds_test_tally_chwnxlvzsc"[]) IS 'the rule judge''s block of rule PullDone(store, source, tests) in TestTally(store, source, n) over the rows a write removes from TestTally';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_gate_tally_lejlj7dyyy"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) IS 'the rule judge''s block of rule Subject(digest, gated) in SubjectGateTally(digest, n) over the rows a write adds to Subject';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_gate_tally_w4l7ajaraq"("__grizzle_checks"."delta_olds_subject_gate_tally_eccbn3tkfo"[]) IS 'the rule judge''s block of rule Subject(digest, gated) in SubjectGateTally(digest, n) over the rows a write removes from SubjectGateTally';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_ran_tally_4hgdhp32w2"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) IS 'the rule judge''s block of rule Subject(digest, ran) in SubjectRanTally(digest, n) over the rows a write adds to Subject';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_ran_tally_tifzzb5pht"("__grizzle_checks"."delta_olds_subject_ran_tally_nhykz7nxnh"[]) IS 'the rule judge''s block of rule Subject(digest, ran) in SubjectRanTally(digest, n) over the rows a write removes from SubjectRanTally';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_refusal_tally_jqnkektrg5"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) IS 'the rule judge''s block of rule Subject(digest, refusals) in SubjectRefusalTally(digest, n) over the rows a write adds to Subject';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_in_subject_refusal_tally_ujdznp4mwb"("__grizzle_checks"."delta_olds_subject_refusal_tally_or3jqviy2d"[]) IS 'the rule judge''s block of rule Subject(digest, refusals) in SubjectRefusalTally(digest, n) over the rows a write removes from SubjectRefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."judge_pull_done_q6ypsb4cld"(bigint[]) IS 'the rule judge of the deltas of PullDone and the relations its rules join it to';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_5j4t5x6phc"(bigint[]) IS 'the rule judge of the deltas of Subject and the relations its rules join it to';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_canonical_0631_b_953083033_b_5_l7opjdor62"() IS 'the netting of the deltas of __canonical_0631b953083033b5 the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_pull_vbhg3eeqlf"() IS 'the netting of the deltas of Pull the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_pull_done_ny2ll3d7bt"() IS 'the netting of the deltas of PullDone the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_pull_test_ne3ipbq6zn"() IS 'the netting of the deltas of PullTest the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_ran_zqugcosezn"() IS 'the netting of the deltas of Ran the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_refusal_djxbg66dm6"() IS 'the netting of the deltas of Refusal the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_refusal_tally_exxllkdggi"() IS 'the netting of the deltas of RefusalTally the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_refusal_tally_4b76tkwdmc"(bigint[]) IS 'the rule judge of the deltas of RefusalTally and the relations its rules join it to';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_refused_record_3ss5xxwvag"() IS 'the netting of the deltas of RefusedRecord the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_subject_ougr26g6fm"() IS 'the netting of the deltas of Subject the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_subject_gate_fhkr4zsf3w"() IS 'the netting of the deltas of SubjectGate the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_subject_gate_tally_5sfxxtgyks"() IS 'the netting of the deltas of SubjectGateTally the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_gate_tally_kkac6msu6n"(bigint[]) IS 'the rule judge of the deltas of SubjectGateTally and the relations its rules join it to';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_subject_ran_tally_kdpjxkoeml"() IS 'the netting of the deltas of SubjectRanTally the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_ran_tally_cn2w6ltxh3"(bigint[]) IS 'the rule judge of the deltas of SubjectRanTally and the relations its rules join it to';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_subject_refusal_tally_mxpi3pjifd"() IS 'the netting of the deltas of SubjectRefusalTally the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_subject_refusal_tally_ibzper7ntw"(bigint[]) IS 'the rule judge of the deltas of SubjectRefusalTally and the relations its rules join it to';

COMMENT ON FUNCTION "__grizzle_checks"."judge_net_test_tally_wb2ktfdel7"() IS 'the netting of the deltas of TestTally the rule judge''s parts read';

COMMENT ON FUNCTION "__grizzle_checks"."judge_test_tally_cuxkjvuxel"(bigint[]) IS 'the rule judge of the deltas of TestTally and the relations its rules join it to';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_canonical_0631_b_953083033_b_5_jwv5q6sha6"("__grizzle_checks"."delta_news_pull_done_v3d72j5a4k"[]) IS 'the rule judge''s upkeep of stored relation __canonical_0631b953083033b5: the facts a write gains';

COMMENT ON FUNCTION "__grizzle_checks"."judge_pull_done_cudnfzr4xw"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of PullDone and the relations they read beside it';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_mcpw6llcaz"("__grizzle_checks"."delta_olds_canonical_0631_b_953083033_b_5_lmakju6ebt"[], "__grizzle_checks"."delta_news_pull_56cnc2kns2"[]) IS 'the rule judge''s upkeep of stored relation __canonical_13dbdca2da8f176d: the facts a write gains';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_canonical_13_dbdca_2_da_8_f_176_d_jay6fk455g"("__grizzle_checks"."delta_news_canonical_0631_b_953083033_b_5_6jr5c4zvz6"[]) IS 'the rule judge''s upkeep of stored relation __canonical_13dbdca2da8f176d: the facts a write withdraws';

COMMENT ON FUNCTION "__grizzle_checks"."judge_canonical_0631_b_953083033_b_5_uiprq6yfbr"(bigint[]) IS 'the upkeep of stratum 1 of the stored relations over the deltas of __canonical_0631b953083033b5 and the relations they read beside it';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_ekt5h6xnls"("__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) IS 'the rule judge''s upkeep of stored relation __canonical_dd56f56889185591: the facts a write gains';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_canonical_dd_56_f_56889185591_5bgstmfmt6"("__grizzle_checks"."delta_news_refusal_swqyt566k4"[]) IS 'the rule judge''s upkeep of stored relation __canonical_dd56f56889185591: the facts a write withdraws';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_refusal_tally_h5n4p47rnd"("__grizzle_checks"."delta_news_pull_56cnc2kns2"[], "__grizzle_checks"."delta_news_refused_record_pwj4hleyzh"[]) IS 'the rule judge''s upkeep of stored relation RefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_subject_gate_tally_zawnt7vayv"("__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[], "__grizzle_checks"."delta_news_subject_gate_qpukocuzj4"[]) IS 'the rule judge''s upkeep of stored relation SubjectGateTally';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_subject_ran_tally_2ztagy375y"("__grizzle_checks"."delta_news_ran_i3t4wghaun"[]) IS 'the rule judge''s upkeep of stored relation SubjectRanTally';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_subject_refusal_tally_lhe7u3gqyf"("__grizzle_checks"."delta_news_refusal_swqyt566k4"[], "__grizzle_checks"."delta_news_subject_dnbbvqdrpw"[]) IS 'the rule judge''s upkeep of stored relation SubjectRefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."judge_ran_muehsh75x7"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of Ran and the relations they read beside it';

COMMENT ON FUNCTION "__grizzle_checks"."upkeep_test_tally_qwgganmsxg"("__grizzle_checks"."delta_news_pull_56cnc2kns2"[], "__grizzle_checks"."delta_news_pull_test_ggwnwe7fct"[]) IS 'the rule judge''s upkeep of stored relation TestTally';

COMMENT ON FUNCTION "__grizzle_checks"."judge_pull_g4zg6ltgqm"(bigint[]) IS 'the upkeep of stratum 0 of the stored relations over the deltas of Pull and the relations they read beside it';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_delete_67kmhrb5t7"() IS 'held rule capture of each delete of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_insert_mmk3tsgdyq"() IS 'held rule capture of each insert of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_update_zvmnjww2uj"() IS 'held rule capture of each update of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_done_delete_ookei7iu5m"() IS 'held rule capture of each delete of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_done_insert_k423vh5msc"() IS 'held rule capture of each insert of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_done_update_c4uf2io4d2"() IS 'held rule capture of each update of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_test_delete_ukyc552fbe"() IS 'held rule capture of each delete of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_test_insert_rxuboig6op"() IS 'held rule capture of each insert of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."held_pull_test_update_o6vhrwxu6z"() IS 'held rule capture of each update of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."held_ran_delete_efnzlmf2ao"() IS 'held rule capture of each delete of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."held_ran_insert_odhcxb5fhv"() IS 'held rule capture of each insert of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."held_ran_update_eavkmmb26p"() IS 'held rule capture of each update of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."held_refusal_delete_xifxlwctxd"() IS 'held rule capture of each delete of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."held_refusal_insert_rn2maqgqmo"() IS 'held rule capture of each insert of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."held_refusal_update_blvl3e7urn"() IS 'held rule capture of each update of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."held_refused_record_delete_bw2dfkcbzs"() IS 'held rule capture of each delete of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."held_refused_record_insert_4vnbxqfgs5"() IS 'held rule capture of each insert of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."held_refused_record_update_kjsg3nhfr5"() IS 'held rule capture of each update of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."held_subject_delete_s44u7nprqr"() IS 'held rule capture of each delete of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."held_subject_insert_aludgi3vrw"() IS 'held rule capture of each insert of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."held_subject_update_bxkjwjw5xx"() IS 'held rule capture of each update of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."held_subject_gate_delete_6qs3ov7xvn"() IS 'held rule capture of each delete of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."held_subject_gate_insert_z2iloyf7qh"() IS 'held rule capture of each insert of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."held_subject_gate_update_tee7gmi7hs"() IS 'held rule capture of each update of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() IS 'rule capture of each delete of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() IS 'rule capture of each insert of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "__grizzle_checks"."capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() IS 'rule capture of each update of __canonical_0631b953083033b5';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_delete_mnstulszpb"() IS 'rule capture of each delete of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_insert_f6azcqcvvy"() IS 'rule capture of each insert of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_update_5hgmvcv62h"() IS 'rule capture of each update of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_done_delete_qs3rb4tv3n"() IS 'rule capture of each delete of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_done_insert_swenkrfrnk"() IS 'rule capture of each insert of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_done_update_qhy5iygp4d"() IS 'rule capture of each update of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_test_delete_ubhb452ney"() IS 'rule capture of each delete of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_test_insert_yyo2is7yjy"() IS 'rule capture of each insert of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."capture_pull_test_update_qfbw4vop5y"() IS 'rule capture of each update of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."capture_ran_delete_lnadvxoddp"() IS 'rule capture of each delete of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."capture_ran_insert_eagnholxhn"() IS 'rule capture of each insert of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."capture_ran_update_bgzb5gnsz5"() IS 'rule capture of each update of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refusal_delete_746xoa3tze"() IS 'rule capture of each delete of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refusal_insert_czxmoqafhe"() IS 'rule capture of each insert of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refusal_update_3wlglxenqb"() IS 'rule capture of each update of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refusal_tally_delete_4cwckhnr32"() IS 'rule capture of each delete of RefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refusal_tally_update_muugoyen2l"() IS 'rule capture of each update of RefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refused_record_delete_upgbtchbht"() IS 'rule capture of each delete of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refused_record_insert_zwvtriaaag"() IS 'rule capture of each insert of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."capture_refused_record_update_hux6i6wfhs"() IS 'rule capture of each update of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_delete_ozzxnpjmxa"() IS 'rule capture of each delete of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_insert_3pcy5m5lgy"() IS 'rule capture of each insert of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_update_mgfh7qcifj"() IS 'rule capture of each update of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_gate_delete_cjetootbig"() IS 'rule capture of each delete of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_gate_insert_3c65fw2gpf"() IS 'rule capture of each insert of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_gate_update_nd77m7cr27"() IS 'rule capture of each update of SubjectGate';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_gate_tally_delete_xauk7kizpr"() IS 'rule capture of each delete of SubjectGateTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_gate_tally_update_mahm6zxx7e"() IS 'rule capture of each update of SubjectGateTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_ran_tally_delete_uutehr75zw"() IS 'rule capture of each delete of SubjectRanTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_ran_tally_update_oqoi6buqsw"() IS 'rule capture of each update of SubjectRanTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_delete_v4mdwebfsy"() IS 'rule capture of each delete of SubjectRefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_subject_refusal_tally_update_s5puowkasl"() IS 'rule capture of each update of SubjectRefusalTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_test_tally_delete_adzll2lg36"() IS 'rule capture of each delete of TestTally';

COMMENT ON FUNCTION "__grizzle_checks"."capture_test_tally_update_xctou5wsvf"() IS 'rule capture of each update of TestTally';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_pull_gburni5gum"() IS 'immutability guard of Pull';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_pull_done_rt4fwkwfok"() IS 'immutability guard of PullDone';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_pull_test_x27had43pi"() IS 'immutability guard of PullTest';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_ran_pkvsy2ltvu"() IS 'immutability guard of Ran';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_refusal_wi74baehbo"() IS 'immutability guard of Refusal';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_refused_record_snt36vhdvt"() IS 'immutability guard of RefusedRecord';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_subject_ar2dhlnvec"() IS 'immutability guard of Subject';

COMMENT ON FUNCTION "__grizzle_checks"."immutable_subject_gate_k4joufpku3"() IS 'immutability guard of SubjectGate';
