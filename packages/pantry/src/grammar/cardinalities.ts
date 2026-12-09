/**
 * QTI's cardinalities as the grammar codes them: a typed variable's three and a record's, which
 * the composition (`#pantry/grammar/compose.ts`) and `install.ts` both read. It reads no
 * vocabulary, so a module that needs a cardinality loads no generator.
 *
 * @module
 */

/**
 * The cardinalities of a typed variable, in code order: the `TypedCardinality` roster's handles.
 * A record has no base type, so `BindingFit` is keyed by these three, and `RecordBindingFit` holds
 * the record's interactions.
 */
export const typedCardinalities = ["single", "multiple", "ordered"] as const;

/**
 * The cardinality of a record variable, whose fields carry their own base types and which has none.
 */
export const recordCardinality = "record";
