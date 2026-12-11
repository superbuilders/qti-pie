/**
 * The registry: every custom operator this package knows, one typed list. The registry is the
 * codebase: an operator's meaning is its module and its version is the commit, so publication
 * refuses any `qti-custom-operator` the registry does not list (D10), and the evaluator looks each
 * one up here and nowhere else. Alpha's operators are modules under `#processing/alpha/`.
 *
 * **How an element names its entry.** QTI 3.0.1 gives `qti-custom-operator` two names (§5.37):
 * `definition`, "a URI that identifies the definition of the custom operator in the global
 * namespace", and `class`, which "allows simple sub-classes to be named. The definition of a
 * sub-class is tool specific". The definition is the operator's identity, so every entry is keyed
 * by its `definition` (its `tag:` URI, or for an outside grader's endpoint that URI's SHA-256,
 * `#processing/alpha/operators/outside-graders.ts`), and its `class` is a label nothing reads; but
 * three of TimeBack's operators write no definition that names them
 * (`com.alpha-1edtech.AlgebraicEquivalence` writes none; `FRQGraderScore`'s is ignored, its host
 * posting to one grader; `AsyncScore`'s is the URL of the grader each attempt is handed to), so
 * these three, and only these, are keyed by `class` ({@link classKeyed}): a sub-class name in a
 * reverse-DNS namespace (`com.alpha-1edtech.`) whose definition this tool supplies, its module here
 * (docs/spec-readings.md, the class-keyed operators).
 *
 * The two keys never meet: an element whose `definition` names an entry means that entry, and its
 * `class` is refused where it names one of the class-keyed three (the two would name different
 * operators); an element whose `definition` names none means the class-keyed entry its `class`
 * names, if any. So no `class` can change what a definition-keyed operator means, and no URI can
 * reach a class-keyed one.
 *
 * @module
 */
import { algebraicEquivalenceOperator } from "#processing/alpha/operators/algebraic-equivalence.ts";
import { equivalentOperator } from "#processing/alpha/operators/equivalent.ts";
import { markupTextOperator } from "#processing/alpha/operators/markup-text.ts";
import { mathCanonicalOperator } from "#processing/alpha/operators/math-canonical.ts";
import {
  asyncScoreOperator,
  frqGraderScoreOperator,
  outsideGraders,
} from "#processing/alpha/operators/outside-graders.ts";
import { normalizeSpaceOperator } from "#processing/alpha/operators/normalize-space.ts";
import { numeralNormalOperator } from "#processing/alpha/operators/numeral-normal.ts";
import { phraseDistanceOperator } from "#processing/alpha/operators/phrase-distance.ts";
import { quantityOperator } from "#processing/alpha/operators/quantity.ts";
import { normalizeTextOperator } from "#processing/alpha/operators/normalize-text.ts";
import {
  readIntegerOperator,
  readNumberOperator,
} from "#processing/alpha/operators/read-number.ts";
import { rubricScoreOperator } from "#processing/alpha/operators/rubric-score.ts";
import { texNormalOperator } from "#processing/alpha/operators/tex-normal.ts";
import { tokenizeOperator } from "#processing/alpha/operators/tokenize.ts";
import { translateOperator } from "#processing/alpha/operators/translate.ts";
import { unitNearOperator } from "#processing/alpha/operators/unit-near.ts";
import { whenPresentOperator } from "#processing/alpha/operators/when-present.ts";
import { contract } from "#processing/invariant.ts";
import type {
  CustomOperator,
  OperatorNames,
  RecordedAnswer,
  RecordedReply,
  ReplyRule,
} from "#processing/operator.ts";
import type { Demand } from "#processing/run.ts";
import { hexOf, sha256, utf8Bytes } from "#processing/sha256.ts";

/**
 * Every custom operator, each key once: Alpha's, in its roster's order, then the outside graders
 * (`#processing/alpha/operators/outside-graders.ts`), each keyed by its URI's SHA-256, then
 * TimeBack's three keyed by their class.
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
  equivalentOperator,
  normalizeTextOperator,
  readIntegerOperator,
  algebraicEquivalenceOperator,
  frqGraderScoreOperator,
  asyncScoreOperator,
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
export const registered: readonly CustomOperator[] = [...customOperators, ...outsideGraders];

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
 * The entry a table keys by a class, for each class it keys so.
 *
 * @param table - The operators.
 * @returns The class-keyed entries by class.
 */
const classKeyed = (table: readonly CustomOperator[]): ReadonlyMap<string, CustomOperator> =>
  new Map(
    table.flatMap((operator): (readonly [string, CustomOperator])[] =>
      operator.key.kind === "class" ? [[operator.key.class, operator]] : [],
    ),
  );

/**
 * The operator an element names that no table lists, or whose two names disagree: none.
 */
const noOperator: CustomOperator | undefined = undefined;

/**
 * The lookup of a table of operators: an element's `definition` names the entry keyed by that URI,
 * else the entry keyed by its SHA-256; one whose definition names none, the entry its `class` keys;
 * and one whose definition and class each name an entry, none (the two disagree). The registry's
 * lookup is this over {@link registered}; a test builds its own table.
 *
 * @param table - The operators.
 * @returns The operator an element's names name, or `undefined` where the table lists none.
 */
export const customOperatorIn = (
  table: readonly CustomOperator[],
): ((names: OperatorNames) => CustomOperator | undefined) => {
  const byDefinition = (kind: "sha256" | "uri"): ReadonlyMap<string, CustomOperator> =>
    new Map(
      table.flatMap((operator): (readonly [string, CustomOperator])[] => {
        const { key } = operator;
        if (key.kind === "uri" && kind === "uri") {
          return [[key.definition, operator]];
        }

        return key.kind === "sha256" && kind === "sha256" ? [[key.digest, operator]] : [];
      }),
    );
  const byClass = classKeyed(table);
  const byUri = byDefinition("uri");
  const byDigest = byDefinition("sha256");

  return ({ class: className, definition }) => {
    const defined =
      definition === undefined
        ? undefined
        : (byUri.get(definition) ?? byDigest.get(definitionDigest(definition)));
    const classed = className === undefined ? undefined : byClass.get(className);

    return defined !== undefined && classed !== undefined ? noOperator : (defined ?? classed);
  };
};

/**
 * The registered operator a `qti-custom-operator` names by its `class` and `definition`.
 *
 * @param names - Its names, as the document writes them.
 * @returns The operator, or `undefined` when the registry lists none.
 */
export const customOperatorOf: (names: OperatorNames) => CustomOperator | undefined =
  customOperatorIn(registered);

/**
 * The reply rule of a table's recorded operators, by the name a demand carries (`Demand.operator`:
 * the URI of an entry keyed by it, else the generic name of one keyed by its URI's SHA-256, or its
 * class). Entries sharing a name (one grader's two endpoints) share one rule, so the name decides
 * it; a table whose recorded entries share a name but not a rule is a broken contract.
 *
 * @param table - The operators.
 * @returns A grader's reply to a demand as the value its place takes, or its decline.
 */
export const recordedReplyIn = (
  table: readonly CustomOperator[],
): ((demand: Demand, reply: RecordedReply) => RecordedAnswer) => {
  const byName = new Map<string, ReplyRule>();
  for (const entry of table) {
    if (entry.kind !== "recorded") {
      continue;
    }

    const named = byName.get(entry.name);
    contract(
      named === undefined || named === entry.reply,
      `recorded operators sharing the name ${entry.name} share one reply rule`,
    );
    byName.set(entry.name, entry.reply);
  }

  return (demand, reply) => {
    const rule = byName.get(demand.operator);
    contract(
      rule !== undefined,
      `a reply answers a demand of a recorded operator the registry lists; it lists none named ${demand.operator}`,
    );

    return rule(demand, reply);
  };
};

/**
 * A grader's reply to a demand as the value its operator's place takes, by the operator's own
 * reply rule (one home for every recorded operator's), or the decline it is, which leaves the
 * demand waiting. The demand is the one the grade made, as it carries it: the rule reads its
 * operator's name, its maximum and its answer's type. A demand of an operator the registry lists no
 * recorded entry for is a broken contract.
 */
export const recordedReply: (demand: Demand, reply: RecordedReply) => RecordedAnswer =
  recordedReplyIn(registered);
