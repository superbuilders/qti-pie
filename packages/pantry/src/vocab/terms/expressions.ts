/**
 * The terms of expressions that the schema (`#pantry/qti/expressions.ts`) and the importer
 * (`#pantry/import/overlays/expressions.ts`) both read. Loading this module builds no relation of
 * the schema.
 */
import type { Kind } from "#pantry/grammar/compose.ts";

/**
 * The kinds whose type an attribute of their own gives.
 */
export const attributeTypedKinds = [
  "qti-base-value",
  "qti-math-operator",
  "qti-test-variables",
] as const satisfies readonly Kind[];
