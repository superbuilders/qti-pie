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
import { contract } from "#processing/invariant.ts";
import type {
  CustomOperator,
  OperatorKey,
  RecordedAnswer,
  RecordedEntry,
  RecordedReply,
} from "#processing/operator.ts";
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

/**
 * The reply rule of a table's recorded operators, by the name a demand carries
 * (`Demand.operator`): an operator keyed by its URI is named by it, one keyed by its URI's SHA-256
 * by its generic name. Entries sharing a name (one grader's two endpoints) share one rule, so the
 * name decides it.
 *
 * @param table - The operators.
 * @returns A grader's reply to a demand of that name as its recorded value, or its decline.
 */
export const recordedReplyIn = (
  table: readonly CustomOperator[],
): ((operator: string, reply: RecordedReply) => RecordedAnswer) => {
  const byName = new Map<string, RecordedEntry>();
  for (const entry of table) {
    if (entry.kind !== "recorded") {
      continue;
    }

    const named = byName.get(entry.name);
    contract(
      named === undefined || named.reply === entry.reply,
      `recorded operators sharing the name ${entry.name} share one reply rule`,
    );
    byName.set(entry.name, entry);
  }

  return (operator, reply) => {
    const entry = byName.get(operator);
    contract(
      entry !== undefined,
      `a reply answers a demand of a recorded operator the registry lists; it lists none named ${operator}`,
    );

    return entry.reply(reply);
  };
};

/**
 * A grader's reply to a demand as the recorded value its operator reads, by the operator's own
 * `reply` (one home for every recorded operator's reply rule), or the decline it is, which leaves
 * the demand waiting. The caller names the operator as the demand does (`Demand.operator`), and
 * hands in as the reply's maximum the demand's maximum, or the item's SCORE bound where the demand
 * states none. A name the registry lists no recorded operator under is a broken contract.
 */
export const recordedReply: (operator: string, reply: RecordedReply) => RecordedAnswer =
  recordedReplyIn(registered);
