/**
 * The registry: every custom operator this package knows, one typed list keyed by `definition`.
 * The registry is the codebase: an operator's meaning is its module and its version is the commit,
 * so publication refuses any `qti-custom-operator` whose `definition` it does not list (D10), and
 * the evaluator looks each one up here and nowhere else. Alpha's operators are modules under
 * `#processing/alpha/`.
 *
 * @module
 */
import {
  essayAiGradingOperator,
  essayApGradeOperator,
  essayApGradeRubricOperator,
  essayCsAutogradeOperator,
  essaySubmitOperator,
} from "#processing/alpha/operators/essay-route.ts";
import { markupTextOperator } from "#processing/alpha/operators/markup-text.ts";
import { mathCanonicalOperator } from "#processing/alpha/operators/math-canonical.ts";
import { normalizeSpaceOperator } from "#processing/alpha/operators/normalize-space.ts";
import { numeralNormalOperator } from "#processing/alpha/operators/numeral-normal.ts";
import { phraseDistanceOperator } from "#processing/alpha/operators/phrase-distance.ts";
import { quantityOperator } from "#processing/alpha/operators/quantity.ts";
import { readNumberOperator } from "#processing/alpha/operators/read-number.ts";
import { rubricScoreOperator } from "#processing/alpha/operators/rubric-score.ts";
import { texNormalOperator } from "#processing/alpha/operators/tex-normal.ts";
import { tokenizeOperator } from "#processing/alpha/operators/tokenize.ts";
import { translateOperator } from "#processing/alpha/operators/translate.ts";
import { unitNearOperator } from "#processing/alpha/operators/unit-near.ts";
import { whenPresentOperator } from "#processing/alpha/operators/when-present.ts";
import type { CustomOperator, OperatorKey } from "#processing/operator.ts";
import { hexOf, sha256, utf8Bytes } from "#processing/sha256.ts";

/**
 * Every custom operator, each `definition` once: Alpha's, in its roster's order, then the external
 * essay graders' (`#processing/alpha/operators/essay-route.ts`), each keyed by its URI's SHA-256.
 */
export const customOperators = [
  normalizeSpaceOperator,
  texNormalOperator,
  numeralNormalOperator,
  readNumberOperator,
  tokenizeOperator,
  translateOperator,
  mathCanonicalOperator,
  quantityOperator,
  unitNearOperator,
  phraseDistanceOperator,
  rubricScoreOperator,
  markupTextOperator,
  whenPresentOperator,
  essaySubmitOperator,
  essayAiGradingOperator,
  essayApGradeOperator,
  essayApGradeRubricOperator,
  essayCsAutogradeOperator,
] as const satisfies readonly CustomOperator[];

/**
 * The `definition` URI of a registered operator keyed by its URI.
 */
export type Definition = Extract<
  (typeof customOperators)[number]["key"],
  { readonly kind: "uri" }
>["definition"];

/**
 * Every custom operator, read as operators of any key.
 */
export const registered: readonly CustomOperator[] = customOperators;

/**
 * The SHA-256 of a `definition` URI as a document writes it: of its UTF-8 bytes, in lowercase hex,
 * the digest an entry keyed by `sha256` holds.
 *
 * @param definition - The URI.
 * @returns Its digest.
 */
export const definitionDigest = (definition: string): string =>
  hexOf(sha256(utf8Bytes(definition)));

/**
 * The lookup of a table of operators: a `definition` names the entry keyed by that URI, else the
 * entry keyed by its SHA-256. The registry's lookup is this over {@link registered}; a test builds
 * its own table.
 *
 * @param table - The operators.
 * @returns The operator a `definition` names, or `undefined` where the table lists none.
 */
export const customOperatorIn = (
  table: readonly CustomOperator[],
): ((definition: string) => CustomOperator | undefined) => {
  const byKey = (kind: OperatorKey["kind"]): ReadonlyMap<string, CustomOperator> =>
    new Map(
      table.flatMap((operator): (readonly [string, CustomOperator])[] => {
        const { key } = operator;
        if (key.kind !== kind) {
          return [];
        }

        return [[key.kind === "uri" ? key.definition : key.digest, operator]];
      }),
    );
  const byUri = byKey("uri");
  const byDigest = byKey("sha256");

  return (definition) => byUri.get(definition) ?? byDigest.get(definitionDigest(definition));
};

/**
 * The registered operator a `definition` URI names: the one keyed by the URI, else the one keyed by
 * its SHA-256.
 *
 * @param definition - The URI, as the document writes it.
 * @returns The operator, or `undefined` when the registry lists none.
 */
export const customOperatorOf: (definition: string) => CustomOperator | undefined =
  customOperatorIn(registered);
