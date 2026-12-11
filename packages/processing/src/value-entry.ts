/**
 * `@qti-pie/processing/value.ts`: QTI's values alone, the entry a page loads. The value model, its
 * constructors and comparisons, and nothing else: it imports nothing, so a module that reads a
 * value loads no text library (the lexical reader and writer are `@qti-pie/processing/lexical.ts`),
 * and nothing of the compiler, the evaluator or the grade, so processing's whole index never
 * reaches a page.
 *
 * @module
 */
export type {
  BaseType,
  Container,
  ContainerCardinality,
  ContainerOf,
  Digest,
  DirectedPair,
  NonEmpty,
  Null,
  Pair,
  Point,
  Present,
  QtiFile,
  RecordField,
  RecordValue,
  Scalars,
  ValueType,
  Single,
  SingleOf,
  Text,
  Value,
} from "#processing/value.ts";

export {
  baseTypes,
  container,
  isText,
  nullOf,
  recordOf,
  sameScalar,
  sameSingle,
  sameValueType,
  valueTypeOf,
  single,
  singlesOf,
  textOf,
  textValue,
} from "#processing/value.ts";
