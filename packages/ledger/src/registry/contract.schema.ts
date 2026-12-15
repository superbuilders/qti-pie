import type { cardinalities } from "#ledger/registry/contract.ts";

/**
 * The base types and cardinalities a contract names, as QTI 3.0.1 spells them (ASI §4.5.3,
 * BaseType; §4.5.2, Cardinality), each a handle of pantry's `BaseType` and `Cardinality` rosters,
 * which every closed relation of the registry types it by, so a name no roster holds is refused
 * when the schema is built.
 */
export const baseTypes = [
  "boolean",
  "directedPair",
  "duration",
  "file",
  "float",
  "identifier",
  "integer",
  "pair",
  "point",
  "string",
  "uri",
] as const;

/**
 * The base types an operand slot admits: one base type, or `any`, every base type (`when-present`'s
 * probe and value, plan/composable-operators.md P13: "`probe` may have any base type and
 * cardinality").
 */
export const operandBases = [...baseTypes, "any"] as const;

/**
 * The cardinalities an operand slot admits: one container's or a single's, or `any`, every
 * cardinality, records too.
 */
export const operandCardinalities = ["single", "multiple", "ordered", "any"] as const;

/**
 * How an operand of a registered operator must be written, beyond its type:
 *
 * - `any`: any QTI expression of the operand's type;
 * - `literal`: a `qti-base-value`, a `qti-multiple` or `qti-ordered` of base values, or a `qti-null`
 *   where the item states none, so the operand is a fact of the content;
 * - `default`: a `qti-default` naming an outcome declaration of the item;
 * - `essay`: a `qti-variable` naming the response variable an extended-text interaction of the item
 *   binds.
 */
export const operandForms = ["any", "literal", "default", "essay"] as const;

/**
 * Why an element puts its document outside the deployment's profile (`OutsideProfile` of
 * `#registry/levels.ts`, which states each), in roster order: a later reason appends, since codes
 * are history.
 */
export const profileReasons = [
  "unregisteredOperator",
  "operatorClass",
  "operatorArity",
  "operatorAttribute",
  "operandType",
  "essayOperand",
  "defaultOperand",
  "literalOperand",
  "recordedPlacement",
] as const;
