/**
 * The custom operator facts (design.md §(a), Neon r2 B-2): each `qti-custom-operator` call of an
 * item's or a test's processing, its operands ranked from 1, as the registry's slots are, and each
 * operand's variable or literal. The registry's bound operators, recorded applications and profile
 * checks read them. Named `CustomOperatorCall` and `CustomOperatorOperand` so they meet none of the
 * registry roster's `CustomOperator` and `OperatorOperand`.
 *
 * @module
 */





















export * from "#qti/qti/operators.schema.ts"
