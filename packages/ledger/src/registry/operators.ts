/**
 * The registry's general-purpose custom operators (plan/composable-operators.md §2, Bjorn's ruling
 * of 2026-11-20: "overloading qti operators is STRICTLY prohibited … implement these as custom
 * operators, hopefully operators that compose"): small value-returning primitives over which QTI's
 * own operators do every comparison, and the AI grader, the one value no standard expression
 * computes. Each class's value has one exact, specified definition (the design's §2), which
 * `@qti-pie/processing`'s registry implements in TypeScript, the one implementation the grade runs;
 * this module states each one's identity and contract, which `registryOf` installs and
 * `OutsideProfile` holds every application to, held equal to processing's by
 * `#ledger/registry/operators.test.ts`.
 *
 * Every definition URI is an RFC 4151 tag URI under Superbuilders' authority, a name never fetched
 * (spec/custom- operators.md §1.5). Each primitive is NULL iff a value operand is NULL, an empty
 * string result is NULL (ASI §2.11), and each is pure and total.
 *
 * @module
 */




















export * from "#ledger/registry/operators.schema.ts"
