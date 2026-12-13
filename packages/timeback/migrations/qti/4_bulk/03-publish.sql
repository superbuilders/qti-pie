GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[], bigint) TO :"timeback_lists__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[], bigint) TO :"timeback_lists__metadata";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[], bigint) TO :"timeback_lists__reader";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[], bigint) TO :"timeback_lists__scan";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[], bigint) TO :"timeback_lists__writer";

DROP FUNCTION "__grizzle_qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) RESTRICT;

DROP FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[]) RESTRICT;
