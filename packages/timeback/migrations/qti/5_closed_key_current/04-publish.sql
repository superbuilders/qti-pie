GRANT SELECT, INSERT ON TABLE "timeback_stored"."key_closed" TO :"timeback_lists__loader";

GRANT SELECT ("identifier", "kind") ON TABLE "timeback_stored"."key_closed" TO :"timeback_lists__metadata";

GRANT SELECT ("identifier", "kind") ON TABLE "timeback_stored"."key_closed" TO :"timeback_lists__reader";

GRANT SELECT ("identifier", "kind") ON TABLE "timeback_stored"."key_closed" TO :"timeback_lists__scan";

GRANT SELECT, INSERT ON TABLE "timeback_stored"."key_closed" TO :"timeback_lists__writer";

REVOKE ALL ON TABLE "timeback_stored"."key_closed", "__timeback_stored_5mv5s6qngh"."key_closed" FROM PUBLIC;

DROP FUNCTION "__grizzle_qti"."__judge_net_current_change_yzjjwkaeo5"() RESTRICT;

DROP TYPE "__grizzle_qti"."__judge_netted_live_entry_v2ykzql2kw";

DROP TYPE "__grizzle_qti"."__judge_netted_current_change_zjmfrqwdao";
