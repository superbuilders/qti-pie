/**
 * The closed vocabulary `values.test.ts` exhausts, the domain itself, never cases a person chose:
 * the cardinalities a value read from singles takes.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * The information model's CardinalityEnum but `record`: `single`, `multiple` and `ordered`, each a
 * value of one base type, which a read from singles gives.
 */
export const valueCardinalities = dictionary(["single", "multiple", "ordered"]);
