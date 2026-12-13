GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[], bigint) TO :"qti_traits__author";

GRANT EXECUTE ON FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[], bigint) TO :"qti_traits__uploader";

DROP FUNCTION "__grizzle_qti"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) RESTRICT;

DROP FUNCTION "__grizzle_qti"."__borrow"(bigint[], boolean[]) RESTRICT;
