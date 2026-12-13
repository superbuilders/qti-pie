LOCK TABLE "check_pulls"."__stored_orjelfr7bu", "check_pulls"."__stored_rdvee62xwf", "check_pulls"."__stored_s5a2oxz5d2", "check_pulls"."__stored_wbziovqxhw", "check_pulls"."__stored_woa4twhhcv", "checks"."__drift_proofs", "checks"."__judge_marker", "checks"."__judge_secret", "checks"."__ledger", "checks"."__ledger_files", "checks"."__ledger_head", "checks"."__ledger_run", "checks"."__sessions", "checks"."__stored_4buqg2mj2c", "checks"."__stored_rhlvzxu36g", "checks"."__stored_x62if4urh7", "checks"."pull", "checks"."pull_done", "checks"."pull_test", "checks"."ran", "checks"."refusal", "checks"."refused_record", "checks"."subject", "checks"."subject_gate" IN ACCESS EXCLUSIVE MODE NOWAIT;

CREATE SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__constant_xsjpdb6j3h"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__constant_jkeig6pe6u"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__constant_gstvxrlpel"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__text_digest_t4dd2q37je"("pg_catalog"."text") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__check_names_ketpnmcchy"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__code_names_5ccfqxygq2"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__gate_grade_names_aptvx24adr"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__pull_kind_names_flgw5ugn3g"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__record_refusal_names_ktliqvm2le"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__check_live_5s3pjckw3u"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__code_live_f6yp6dx7tr"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__gate_grade_live_ecget4gpxy"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__pull_kind_live_7ukl653eoy"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__record_refusal_live_anmys5y4zp"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__row_satmyic4tj"("pg_catalog"."text") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__row_ejux5no6ku"("pg_catalog"."text") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__row_w2wghk2wf5"("checks"."check", "checks"."code") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__row_2s4rcf7ifg"("pg_catalog"."text") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__row_z45r5hy3ug"("checks"."__text_ugniunhv2k") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__refuse"("pg_catalog"."text", "pg_catalog"."text", "pg_catalog"."text") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__borrow"(bigint[], boolean[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__snapshot_guard"("pg_catalog"."text") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__claims"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text") SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__seal_session"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__truncate_guard"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__recheck"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_pull_done_in_refusal_tally_t5fvvnmnac"("checks"."__delta_news_pull_done_esn4g27ym7"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_pull_done_in_refusal_tally_24trw6qnen"("checks"."__delta_olds_refusal_tally_k4vaqvf3fk"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_pull_done_in_test_tally_5sebkvhsvv"("checks"."__delta_news_pull_done_esn4g27ym7"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_pull_done_in_test_tally_hfopaizloo"("checks"."__delta_olds_test_tally_jybrxqmpfw"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_in_subject_gate_tally_cwtp5h7rfa"("checks"."__delta_news_subject_hsx6o3indj"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_in_subject_gate_tally_sbx7tcds5e"("checks"."__delta_olds_subject_gate_tally_bq46724uoh"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_in_subject_ran_tally_xv4fq2qlwj"("checks"."__delta_news_subject_hsx6o3indj"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_in_subject_ran_tally_zosxsgsl3e"("checks"."__delta_olds_subject_ran_tally_ffsyjlwelr"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_in_subject_refusal_tally_psgx4w2ous"("checks"."__delta_news_subject_hsx6o3indj"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_in_subject_refusal_tally_rhz5edbq6w"("checks"."__delta_olds_subject_refusal_tally_omwlofa554"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_pull_done_nvxwwtzccj"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_ri6aj2cdkk"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_canonical_0631_b_953083033_b_5_qlmv3bh2ra"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_pull_fgyb2o54ke"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_pull_done_6e6jfkyims"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_pull_test_nyuzoszgeg"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_ran_nl526nbfbd"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_refusal_36fr2vctq7"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_refusal_tally_hmsxqlrrop"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_refusal_tally_hjwmclvdr6"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_refused_record_wgntlkj52e"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_subject_khvcosd4cq"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_subject_gate_fpoc4havi3"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_subject_gate_tally_5pvjb6dheg"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_gate_tally_dss5aigc3y"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_subject_ran_tally_ltnox6grm6"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_ran_tally_s43uapqqko"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_subject_refusal_tally_wihhxbqvzf"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_subject_refusal_tally_pwln6j2vu5"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_net_test_tally_botvh5brro"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_test_tally_gimuwcvieh"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_canonical_0631_b_953083033_b_5_jsazek2ax2"("checks"."__delta_news_pull_done_esn4g27ym7"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_pull_done_b35rpbk2am"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_2bk5rk7lam"("checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr"[], "checks"."__delta_news_pull_x3azvmstfz"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_canonical_13_dbdca_2_da_8_f_176_d_otox7u6in4"("checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_canonical_0631_b_953083033_b_5_qqoohznnva"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_vbwba35fsp"("checks"."__delta_news_ran_6rxbhpoomb"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_canonical_dd_56_f_56889185591_7yunbguo2s"("checks"."__delta_news_refusal_3vpypz3htk"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_refusal_tally_2trp734ub5"("checks"."__delta_news_pull_x3azvmstfz"[], "checks"."__delta_news_refused_record_m23sxotlnb"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_subject_gate_tally_ljnkmv6iod"("checks"."__delta_news_subject_hsx6o3indj"[], "checks"."__delta_news_subject_gate_ch37ht5fik"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_subject_ran_tally_afv5latjvq"("checks"."__delta_news_ran_6rxbhpoomb"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_subject_refusal_tally_gwx4lqas5p"("checks"."__delta_news_refusal_3vpypz3htk"[], "checks"."__delta_news_subject_hsx6o3indj"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_ran_jerc2iqtyt"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__upkeep_test_tally_kb2mgjuwqg"("checks"."__delta_news_pull_x3azvmstfz"[], "checks"."__delta_news_pull_test_lagwjrwztn"[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge_pull_rr6c6irkcy"(bigint[]) SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__judge"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_delete_67kmhrb5t7"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_insert_mmk3tsgdyq"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_update_zvmnjww2uj"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_done_delete_ookei7iu5m"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_done_insert_k423vh5msc"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_done_update_c4uf2io4d2"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_test_delete_ukyc552fbe"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_test_insert_rxuboig6op"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_pull_test_update_o6vhrwxu6z"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_ran_delete_efnzlmf2ao"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_ran_insert_odhcxb5fhv"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_ran_update_eavkmmb26p"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_refusal_delete_xifxlwctxd"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_refusal_insert_rn2maqgqmo"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_refusal_update_blvl3e7urn"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_refused_record_delete_bw2dfkcbzs"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_refused_record_insert_4vnbxqfgs5"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_refused_record_update_kjsg3nhfr5"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_subject_delete_s44u7nprqr"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_subject_insert_aludgi3vrw"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_subject_update_bxkjwjw5xx"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_subject_gate_delete_6qs3ov7xvn"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_subject_gate_insert_z2iloyf7qh"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__held_subject_gate_update_tee7gmi7hs"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_delete_gdcd2fe3d7"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_insert_on7tvvgayr"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_canonical_0631_b_953083033_b_5_update_myru4frinl"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_delete_mnstulszpb"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_insert_f6azcqcvvy"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_update_5hgmvcv62h"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_done_delete_qs3rb4tv3n"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_done_insert_swenkrfrnk"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_done_update_qhy5iygp4d"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_test_delete_ubhb452ney"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_test_insert_yyo2is7yjy"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_pull_test_update_qfbw4vop5y"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_ran_delete_lnadvxoddp"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_ran_insert_eagnholxhn"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_ran_update_bgzb5gnsz5"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refusal_delete_746xoa3tze"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refusal_insert_czxmoqafhe"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refusal_update_3wlglxenqb"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refusal_tally_delete_4cwckhnr32"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refusal_tally_update_muugoyen2l"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refused_record_delete_upgbtchbht"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refused_record_insert_zwvtriaaag"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_refused_record_update_hux6i6wfhs"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_delete_ozzxnpjmxa"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_insert_3pcy5m5lgy"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_update_mgfh7qcifj"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_gate_delete_cjetootbig"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_gate_insert_3c65fw2gpf"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_gate_update_nd77m7cr27"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_gate_tally_delete_xauk7kizpr"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_gate_tally_update_mahm6zxx7e"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_ran_tally_delete_uutehr75zw"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_ran_tally_update_oqoi6buqsw"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_refusal_tally_delete_v4mdwebfsy"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_subject_refusal_tally_update_s5puowkasl"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_test_tally_delete_adzll2lg36"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__capture_test_tally_update_xctou5wsvf"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_pull_gburni5gum"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_pull_done_rt4fwkwfok"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_pull_test_x27had43pi"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_ran_pkvsy2ltvu"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_refusal_wi74baehbo"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_refused_record_snt36vhdvt"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_subject_ar2dhlnvec"() SET SCHEMA "__grizzle_checks";

ALTER FUNCTION "checks"."__immutable_subject_gate_k4joufpku3"() SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__ledger" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__ledger_files" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__ledger_head" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__drift_proofs" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__ledger_run" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__judge_secret" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__sessions" SET SCHEMA "__grizzle_checks";

ALTER TABLE "check_pulls"."__stored_s5a2oxz5d2" SET SCHEMA "__grizzle_checks";

ALTER TABLE "check_pulls"."__stored_rdvee62xwf" SET SCHEMA "__grizzle_checks";

ALTER TABLE "check_pulls"."__stored_wbziovqxhw" SET SCHEMA "__grizzle_checks";

ALTER TABLE "check_pulls"."__stored_woa4twhhcv" SET SCHEMA "__grizzle_checks";

ALTER TABLE "check_pulls"."__stored_orjelfr7bu" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__stored_rhlvzxu36g" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__stored_x62if4urh7" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__stored_4buqg2mj2c" SET SCHEMA "__grizzle_checks";

ALTER TABLE "checks"."__judge_marker" SET SCHEMA "__grizzle_checks";

ALTER DOMAIN "checks"."__sha256" SET SCHEMA "__grizzle_checks";

ALTER DOMAIN "checks"."__ledger_file_name" SET SCHEMA "__grizzle_checks";

ALTER DOMAIN "checks"."__domain_4rhue24ldm" SET SCHEMA "__grizzle_checks";

ALTER DOMAIN "checks"."__text_lkuubpsre4" SET SCHEMA "__grizzle_checks";

ALTER DOMAIN "checks"."__text_xj2abuvygr" SET SCHEMA "__grizzle_checks";

ALTER DOMAIN "checks"."__text_kdbckepoph" SET SCHEMA "__grizzle_checks";

ALTER DOMAIN "checks"."__text_ugniunhv2k" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_canonical_0631_b_953083033_b_5_v32yvnyady" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_olds_canonical_0631_b_953083033_b_5_cvojjzuhyr" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_pull_x3azvmstfz" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_pull_done_esn4g27ym7" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_pull_test_lagwjrwztn" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_ran_6rxbhpoomb" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_refusal_3vpypz3htk" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_olds_refusal_tally_k4vaqvf3fk" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_refused_record_m23sxotlnb" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_subject_hsx6o3indj" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_news_subject_gate_ch37ht5fik" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_olds_subject_gate_tally_bq46724uoh" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_olds_subject_ran_tally_ffsyjlwelr" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_olds_subject_refusal_tally_omwlofa554" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__delta_olds_test_tally_jybrxqmpfw" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_canonical_0631_b_953083033_b_5_evh6s7sgyk" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_pull_test_mtxutdy2fp" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_ran_eygg5vqfts" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_refusal_pkxzy5hqv2" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_refusal_tally_hwk4dotdyn" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_refused_record_tqaflepfm5" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_subject_gate_lu5zetutze" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_subject_gate_tally_lluc3lzgxj" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_subject_ran_tally_6ij7tdmk5h" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_subject_refusal_tally_i6fncjeoac" SET SCHEMA "__grizzle_checks";

ALTER TYPE "checks"."__judge_netted_test_tally_2ycju63ogw" SET SCHEMA "__grizzle_checks";

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__row_satmyic4tj"("p1" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"pg_catalog"."text") > 178956971 THEN "pg_catalog"."octet_length"($1::"pg_catalog"."text") = "pg_catalog"."char_length"($1::"pg_catalog"."text") ELSE NOT $1::"pg_catalog"."text" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"pg_catalog"."text", 'NFC'::"pg_catalog"."text") END;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__row_ejux5no6ku"("p1" "pg_catalog"."text") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN NOT $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" OR "pg_catalog"."octet_length"($1::"pg_catalog"."text") > 256;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__row_w2wghk2wf5"("p1" "checks"."check", "p2" "checks"."code") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN "pg_catalog"."width_bucket"($1::"checks"."check" * 15::bigint + $2::"checks"."code", "__grizzle_checks"."__constant_jkeig6pe6u"()) % 2 = 0;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__row_2s4rcf7ifg"("p1" "pg_catalog"."text") RETURNS "checks"."record_refusal"
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN $1::"pg_catalog"."text" = ''::"pg_catalog"."text" THEN 1::smallint ELSE CASE WHEN $1::"pg_catalog"."text" ~ '\A[\-\.0-9A-Z\_a-z]+\Z'::"pg_catalog"."text" THEN 2::smallint ELSE 0::smallint END END;
END
$$;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__row_z45r5hy3ug"("p1" "__grizzle_checks"."__text_ugniunhv2k") RETURNS boolean
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = "pg_catalog", "pg_temp"
AS $$
BEGIN
  RETURN CASE WHEN "pg_catalog"."octet_length"($1::"__grizzle_checks"."__text_ugniunhv2k") > 178956971 THEN "pg_catalog"."octet_length"($1::"__grizzle_checks"."__text_ugniunhv2k") = "pg_catalog"."char_length"($1::"__grizzle_checks"."__text_ugniunhv2k") ELSE NOT $1::"__grizzle_checks"."__text_ugniunhv2k" ~ '[^\x01-\u02ff]'::"pg_catalog"."text" OR "pg_catalog"."is_normalized"($1::"__grizzle_checks"."__text_ugniunhv2k", 'NFC'::"pg_catalog"."text") END;
END
$$;

DROP TRIGGER "__capture_delete" ON "checks"."pull";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_delete_mnstulszpb"('"__grizzle_checks"."__held_pull_delete_67kmhrb5t7"');

DROP TRIGGER "__capture_insert" ON "checks"."pull";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_insert_f6azcqcvvy"('"__grizzle_checks"."__held_pull_insert_mmk3tsgdyq"');

DROP TRIGGER "__capture_update" ON "checks"."pull";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_update_5hgmvcv62h"('"__grizzle_checks"."__held_pull_update_zvmnjww2uj"');

DROP TRIGGER "__capture_delete" ON "checks"."pull_done";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull_done"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_done_delete_qs3rb4tv3n"('"__grizzle_checks"."__held_pull_done_delete_ookei7iu5m"');

DROP TRIGGER "__capture_insert" ON "checks"."pull_done";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull_done"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_done_insert_swenkrfrnk"('"__grizzle_checks"."__held_pull_done_insert_k423vh5msc"');

DROP TRIGGER "__capture_update" ON "checks"."pull_done";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull_done"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_done_update_qhy5iygp4d"('"__grizzle_checks"."__held_pull_done_update_c4uf2io4d2"');

DROP TRIGGER "__capture_delete" ON "checks"."pull_test";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."pull_test"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_test_delete_ubhb452ney"('"__grizzle_checks"."__held_pull_test_delete_ukyc552fbe"');

DROP TRIGGER "__capture_insert" ON "checks"."pull_test";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."pull_test"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_test_insert_yyo2is7yjy"('"__grizzle_checks"."__held_pull_test_insert_rxuboig6op"');

DROP TRIGGER "__capture_update" ON "checks"."pull_test";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."pull_test"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_pull_test_update_qfbw4vop5y"('"__grizzle_checks"."__held_pull_test_update_o6vhrwxu6z"');

DROP TRIGGER "__capture_delete" ON "checks"."ran";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."ran"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_ran_delete_lnadvxoddp"('"__grizzle_checks"."__held_ran_delete_efnzlmf2ao"');

DROP TRIGGER "__capture_insert" ON "checks"."ran";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."ran"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_ran_insert_eagnholxhn"('"__grizzle_checks"."__held_ran_insert_odhcxb5fhv"');

DROP TRIGGER "__capture_update" ON "checks"."ran";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."ran"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_ran_update_bgzb5gnsz5"('"__grizzle_checks"."__held_ran_update_eavkmmb26p"');

DROP TRIGGER "__capture_delete" ON "checks"."refusal";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."refusal"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_refusal_delete_746xoa3tze"('"__grizzle_checks"."__held_refusal_delete_xifxlwctxd"');

DROP TRIGGER "__capture_insert" ON "checks"."refusal";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."refusal"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_refusal_insert_czxmoqafhe"('"__grizzle_checks"."__held_refusal_insert_rn2maqgqmo"');

DROP TRIGGER "__capture_update" ON "checks"."refusal";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."refusal"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_refusal_update_3wlglxenqb"('"__grizzle_checks"."__held_refusal_update_blvl3e7urn"');

DROP TRIGGER "__capture_delete" ON "checks"."refused_record";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."refused_record"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_refused_record_delete_upgbtchbht"('"__grizzle_checks"."__held_refused_record_delete_bw2dfkcbzs"');

DROP TRIGGER "__capture_insert" ON "checks"."refused_record";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."refused_record"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_refused_record_insert_zwvtriaaag"('"__grizzle_checks"."__held_refused_record_insert_4vnbxqfgs5"');

DROP TRIGGER "__capture_update" ON "checks"."refused_record";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."refused_record"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_refused_record_update_hux6i6wfhs"('"__grizzle_checks"."__held_refused_record_update_kjsg3nhfr5"');

DROP TRIGGER "__capture_delete" ON "checks"."subject";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."subject"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_subject_delete_ozzxnpjmxa"('"__grizzle_checks"."__held_subject_delete_s44u7nprqr"');

DROP TRIGGER "__capture_insert" ON "checks"."subject";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."subject"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_subject_insert_3pcy5m5lgy"('"__grizzle_checks"."__held_subject_insert_aludgi3vrw"');

DROP TRIGGER "__capture_update" ON "checks"."subject";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."subject"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_subject_update_mgfh7qcifj"('"__grizzle_checks"."__held_subject_update_bxkjwjw5xx"');

DROP TRIGGER "__capture_delete" ON "checks"."subject_gate";

CREATE TRIGGER "__capture_delete"
  AFTER DELETE ON "checks"."subject_gate"
  REFERENCING OLD TABLE AS "olds"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_subject_gate_delete_cjetootbig"('"__grizzle_checks"."__held_subject_gate_delete_6qs3ov7xvn"');

DROP TRIGGER "__capture_insert" ON "checks"."subject_gate";

CREATE TRIGGER "__capture_insert"
  AFTER INSERT ON "checks"."subject_gate"
  REFERENCING NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_subject_gate_insert_3c65fw2gpf"('"__grizzle_checks"."__held_subject_gate_insert_z2iloyf7qh"');

DROP TRIGGER "__capture_update" ON "checks"."subject_gate";

CREATE TRIGGER "__capture_update"
  AFTER UPDATE ON "checks"."subject_gate"
  REFERENCING OLD TABLE AS "olds" NEW TABLE AS "news"
  FOR EACH STATEMENT EXECUTE FUNCTION "__grizzle_checks"."__capture_subject_gate_update_nd77m7cr27"('"__grizzle_checks"."__held_subject_gate_update_tee7gmi7hs"');

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__borrow_escalating"("ids" bigint[], "exclusive" boolean[], "reserve" bigint, "bulk" bigint[]) RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'NO_GATHER(r4@r2) JOIN_ORDER(r8@r7 r9@r7) HASH_JOIN(r9@r7) NO_GATHER(r6) NO_GATHER(r7) NO_GATHER(r10)'
AS $$
DECLARE
  "taken_id" bigint;
  "taken_exclusive" boolean;
  "taken_ids" bigint[];
  "taken_modes" boolean[];
  "taken_place" bigint;
BEGIN
  "taken_ids" := '{}'::bigint[];
  "taken_modes" := '{}'::boolean[];
  FOR "taken_id", "taken_exclusive", "taken_place" IN WITH "r1"("c1", "c2", "c3", "c4") AS (SELECT ("ids")["r3"."c3"], ("exclusive")["r3"."c3"], "r3"."c3", ("ids")["r3"."c3"] & (-281474976710656)::bigint FROM "pg_catalog"."generate_subscripts"("ids", 1) AS "r3"("c3")), "r2"("c4", "c6", "c7", "c8") AS (SELECT "r4"."c4", "r4"."c6", "r4"."c7", ("r4"."c5" + 1::bigint) * "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 1::bigint ELSE 0::bigint END) OVER () <= "pg_catalog"."current_setting"('max_locks_per_transaction'::"pg_catalog"."text")::integer - "reserve" - COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer - "pg_catalog"."sum"(CASE WHEN "r4"."c7" THEN 0::bigint ELSE "r4"."c5" END) OVER () FROM (SELECT "r5"."c4", "pg_catalog"."count"(*), "pg_catalog"."min"("r5"."c3"), "r5"."c4" = ANY ("bulk") AND NOT "r5"."c4" = ANY (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[]) FROM "r1" AS "r5" GROUP BY "r5"."c4") AS "r4"("c4", "c5", "c6", "c7")) SELECT DISTINCT "r6"."c1", "r6"."c2", "r6"."c3" FROM (SELECT "r7"."c1", "r7"."c2", "r7"."c3" FROM (SELECT "r8"."c1", "r8"."c2", "r8"."c3" FROM "r1" AS "r8" JOIN "r2" AS "r9" ON "r9"."c4" = "r8"."c4" WHERE NOT "r9"."c7" OR "r9"."c8" OFFSET 0) AS "r7"("c1", "c2", "c3") UNION ALL SELECT "r10"."c1", "r10"."c2", "r10"."c3" FROM (SELECT "r11"."c4", NOT "r11"."c8", "r11"."c6" FROM "r2" AS "r11" WHERE "r11"."c7" OFFSET 0) AS "r10"("c1", "c2", "c3")) AS "r6"("c1", "c2", "c3") ORDER BY "r6"."c3", "r6"."c1" LOOP PERFORM CASE WHEN "taken_id" = "taken_id" & (-281474976710656)::bigint THEN CASE WHEN "taken_exclusive" THEN "pg_catalog"."pg_advisory_xact_lock"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, ("taken_id" >> 48 & 65535::bigint)::integer) ELSE "pg_catalog"."pg_advisory_xact_lock_shared"(('"__grizzle_checks"."__ledger_head"'::"pg_catalog"."regclass")::integer, ("taken_id" >> 48 & 65535::bigint)::integer) END ELSE CASE WHEN "taken_exclusive" THEN "pg_catalog"."pg_advisory_xact_lock"("taken_id") ELSE "pg_catalog"."pg_advisory_xact_lock_shared"("taken_id") END END; "taken_ids" := "taken_ids" || "taken_id"; "taken_modes" := "taken_modes" || "taken_exclusive"; END LOOP;
  PERFORM "pg_catalog"."set_config"('grizzle.__borrow_held'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_held'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '0'::"pg_catalog"."text")::integer + "pg_catalog"."cardinality"("taken_ids"))::"pg_catalog"."text", true), "pg_catalog"."set_config"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", (COALESCE(NULLIF("pg_catalog"."current_setting"('grizzle.__borrow_shared_kinds'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), '{}'::"pg_catalog"."text")::bigint[] || ARRAY(SELECT ("taken_ids")["r12"."c1"] FROM "pg_catalog"."generate_subscripts"("taken_ids", 1) AS "r12"("c1") WHERE NOT ("taken_modes")["r12"."c1"] AND ("taken_ids")["r12"."c1"] = ("taken_ids")["r12"."c1"] & (-281474976710656)::bigint ORDER BY "r12"."c1"))::"pg_catalog"."text", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__lock_protocol"() RETURNS "pg_catalog"."text"
LANGUAGE sql IMMUTABLE PARALLEL SAFE SECURITY INVOKER
RETURN 'e20a8b4ad2dba2f29e91f6c04c9f9eb71d8fbeb78349fda96837bf181a767e47'::"pg_catalog"."text";

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__lock_protocol"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__snapshot_guard"("fingerprint" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'SEQ_SCAN(r2@r1) NO_GATHER(r2@r1) INDEX_ONLY_SCAN(r4@r3 __grizzle_checks.__ledger_run_pk) NO_GATHER(r4@r3)'
AS $$
DECLARE
  "verdict" "pg_catalog"."text";
BEGIN
  "verdict" := COALESCE((SELECT "r1"."c1" FROM (SELECT CASE WHEN NOT "r2"."complete" THEN 'migrating'::"pg_catalog"."text" WHEN "r2"."target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") THEN 'admitted'::"pg_catalog"."text" ELSE 'migrated'::"pg_catalog"."text" END FROM "__grizzle_checks"."__ledger_head" AS "r2" OFFSET 0) AS "r1"("c1")), 'migrated'::"pg_catalog"."text");
  IF "verdict" = 'admitted'::"pg_catalog"."text" THEN ELSE IF EXISTS (SELECT "r3"."c1" FROM (SELECT true FROM "__grizzle_checks"."__ledger_run" AS "r4" WHERE "r4"."__target" = "pg_catalog"."decode"("fingerprint", 'hex'::"pg_catalog"."text") OFFSET 0) AS "r3"("c1")) THEN "verdict" := 'admitted'::"pg_catalog"."text"; END IF; END IF;
  IF "verdict" = 'migrating'::"pg_catalog"."text" THEN RAISE EXCEPTION 'a grizzle migration of this schema is running or stopped part-way' USING ERRCODE = '55Z02'::"pg_catalog"."text"; ELSIF "verdict" <> 'admitted'::"pg_catalog"."text" THEN RAISE EXCEPTION 'the latest grizzle migration of this schema is not the snapshot of this Db' USING ERRCODE = '55Z01'::"pg_catalog"."text"; END IF;
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__snapshot_guard"("pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__claims"() RETURNS "pg_catalog"."text"
LANGUAGE plpgsql VOLATILE PARALLEL RESTRICTED SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 __grizzle_checks.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  RETURN (SELECT "r1"."c1" FROM (SELECT CASE WHEN "pg_catalog"."left"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 64) = "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("r2"."__secret") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65), 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") THEN "pg_catalog"."substring"(COALESCE("pg_catalog"."current_setting"('grizzle.claims'::"pg_catalog"."text", true), ''::"pg_catalog"."text"), 65) ELSE ''::"pg_catalog"."text" END FROM "__grizzle_checks"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1"));
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__claims"() FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__enter_claims"("key" "pg_catalog"."uuid", "document" "pg_catalog"."text") RETURNS "pg_catalog"."void"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = 'INDEX_SCAN(r2@r1 __grizzle_checks.__sessions_pk) NO_GATHER(r2@r1)'
AS $$
BEGIN
  IF NOT COALESCE((SELECT "r1"."c1" FROM (SELECT "r2"."__secret" = "key" FROM "__grizzle_checks"."__sessions" AS "r2" WHERE "r2"."__pid" = "pg_catalog"."pg_backend_pid"() OFFSET 0) AS "r1"("c1")), false) THEN RAISE EXCEPTION 'these claims are refused: the key is not this session''s secret, or no seal sealed it' USING ERRCODE = '28Z01'::"pg_catalog"."text"; END IF;
  PERFORM "pg_catalog"."set_config"('grizzle.claims'::"pg_catalog"."text", "pg_catalog"."encode"("pg_catalog"."sha256"("pg_catalog"."uuid_send"("key") || "pg_catalog"."sha256"("pg_catalog"."convert_to"((("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "pg_catalog"."transaction_timestamp"()) * 1000000::numeric)::bigint)::"pg_catalog"."text" || ':'::"pg_catalog"."text" || "document", 'UTF8'::"pg_catalog"."text"))), 'hex'::"pg_catalog"."text") || "document", true);
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__enter_claims"("pg_catalog"."uuid", "pg_catalog"."text") FROM PUBLIC;

CREATE OR REPLACE FUNCTION "__grizzle_checks"."__seal_session"() RETURNS "pg_catalog"."uuid"
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = "pg_catalog", "pg_temp" SET pg_plan_advice.advice = ''
AS $$
DECLARE
  "begun" bigint;
  "sealed" "pg_catalog"."uuid";
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "pg_catalog"."pg_get_loaded_modules"() AS "r1"("c1", "c2", "c3") WHERE "r1"."c1" = 'pg_plan_advice'::"pg_catalog"."text") THEN RAISE EXCEPTION 'pg_plan_advice is not loaded in this session: a superuser loads it for the database (ALTER DATABASE ... SET session_preload_libraries = ''pg_plan_advice'') or for the server (shared_preload_libraries = ''pg_plan_advice'')' USING ERRCODE = '55Z04'::"pg_catalog"."text"; END IF;
  "begun" := (SELECT ("pg_catalog"."extract"('epoch'::"pg_catalog"."text", "r2"."c11") * 1000000::numeric)::bigint FROM "pg_catalog"."pg_stat_get_activity"("pg_catalog"."pg_backend_pid"()) AS "r2"("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"));
  INSERT INTO "__grizzle_checks"."__sessions" AS "r3" ("__pid", "__started", "__secret") VALUES ("pg_catalog"."pg_backend_pid"(), "begun", "pg_catalog"."gen_random_uuid"()) ON CONFLICT ("__pid") DO UPDATE SET "__started" = EXCLUDED."__started", "__secret" = EXCLUDED."__secret" WHERE "r3"."__started" <> EXCLUDED."__started" RETURNING "r3"."__secret" INTO "sealed";
  IF "pg_catalog"."num_nulls"("sealed") = 1 THEN RAISE EXCEPTION 'a session is sealed once: this one is sealed already' USING ERRCODE = '55Z05'::"pg_catalog"."text"; END IF;
  RETURN "sealed";
END
$$;

REVOKE EXECUTE ON FUNCTION "__grizzle_checks"."__seal_session"() FROM PUBLIC;
