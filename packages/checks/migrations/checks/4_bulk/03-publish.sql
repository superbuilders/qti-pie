GRANT EXECUTE ON FUNCTION "__grizzle_checks"."__borrow"(bigint[], boolean[], bigint) TO :"check_pulls__loader";

GRANT EXECUTE ON FUNCTION "__grizzle_checks"."__borrow"(bigint[], boolean[], bigint) TO :"check_pulls__reader";

DROP FUNCTION "__grizzle_checks"."__borrow_escalating"(bigint[], boolean[], bigint, bigint[]) RESTRICT;

DROP FUNCTION "__grizzle_checks"."__borrow"(bigint[], boolean[]) RESTRICT;
