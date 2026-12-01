/**
 * The key a candidate can enter: an item is compiled only where each value its own content credits
 * is an answer its interaction admits (METIS-CARRY's G19, G46, G47, G66). Each response's correct
 * response, and each map entry of its mapping that maps to more than 0, is admitted as an answer
 * by the same admission that judges a candidate's (`#processing/admission.ts`'s `admit`, D6),
 * against the values in force before the first attempt:
 *
 * - Every tier (a) reason refuses it: a value no conforming interaction can produce, among them a
 *   choice the interaction does not draw (`unknownChoice`) and a gap given two texts
 *   (`gapMatchGapFull`), which no candidate can post however the test validates;
 * - A `patternMismatch` refuses it whatever `validate-responses` says, since a test can turn
 *   validation on for any ref of the item without the item being published again.
 *
 * Such an item is valid QTI 3.0.1 and is stored as written; it is never served for credit, since a
 * key no candidate can enter makes the credit it earns unreachable (`unenterable-key`).
 *
 * @module
 */
import { admit, alwaysCodes } from "#processing/admission.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import type { AdmissionCode } from "#processing/admission.ts";
import { checked, refused } from "#processing/operators/operator.ts";
import type { Checked, OperatorTable } from "#processing/operators/operator.ts";
import type { ExpressionKind } from "#processing/ir.ts";
import { attemptWith } from "#processing/session.ts";
import { processingSeed } from "#processing/stream.ts";
import type { CompiledItem, Declaration } from "#processing/program.ts";
import type { Single, Value } from "#processing/value.ts";

/**
 * The admission codes that make a key unenterable: tier (a)'s (`alwaysCodes`), and the pattern
 * mask's. Every other tier (b) code is what a valid response needs, refused only under
 * `validate-responses`, so a key short of a minimum is still an answer a candidate can post.
 *
 * @param code - The code.
 * @returns Whether it refuses a key.
 */
const refusesKey = (code: AdmissionCode): boolean =>
  code === "patternMismatch" || alwaysCodes.some((each) => each === code);

/**
 * A credited value as an answer posts it: the single itself for a single response, a container of
 * it for a container.
 *
 * @param declaration - The response.
 * @param key - The credited value.
 * @returns The answer, or `undefined` for a record.
 */
const answerOf = (declaration: Declaration, key: Single): Value | undefined => {
  const { type } = declaration;
  if (type.cardinality === "record") {
    return undefined;
  }

  return type.cardinality === "single"
    ? key
    : containerOfSingles(type.cardinality, key.base, [key]);
};

/**
 * An answer an item's content credits: the value, its response, and what credits it, for a
 * refusal's words.
 */
interface Credited {
  readonly answer: Value;
  readonly response: string;
  readonly written: string;
}

/**
 * Each answer a response's declaration credits: its correct response, and each entry of its mapping
 * that maps to more than 0.
 *
 * @param declaration - The response's declaration.
 * @returns The answers.
 */
const creditedBy = (declaration: Declaration): readonly Credited[] => {
  const response = declaration.identifier;
  const correct: readonly Credited[] =
    declaration.correct.kind === "null"
      ? []
      : [{ answer: declaration.correct, response, written: "its correct response" }];
  const mapped = (declaration.mapping?.entries ?? []).flatMap((entry): readonly Credited[] => {
    const answer = entry.value > 0 ? answerOf(declaration, entry.key) : undefined;

    return answer === undefined ? [] : [{ answer, response, written: "a map entry it credits" }];
  });

  return [...correct, ...mapped];
};

/**
 * Each answer an item's content credits, over its responses.
 *
 * @param item - The item.
 * @returns The answers.
 */
const creditedOf = (item: CompiledItem): readonly Credited[] =>
  [...item.declarations.values()].flatMap((declaration) =>
    declaration.role === "response" ? creditedBy(declaration) : [],
  );

/**
 * The values in force before an item's first attempt: each outcome's and template variable's
 * declared default.
 *
 * @param item - The item.
 * @returns The values, by identifier.
 */
const heldOf = (item: CompiledItem): ReadonlyMap<string, Value> =>
  new Map(
    [...item.declarations.values()]
      .filter((declaration) => declaration.role !== "response")
      .map((declaration) => [declaration.identifier, declaration.default] as const),
  );

/**
 * An item whose every credited answer its interactions admit, or the refusal of the first that is
 * refused.
 *
 * @param item - The compiled item.
 * @returns The item, or `unenterable-key`.
 */
export const enterableKey = (item: CompiledItem): Checked<CompiledItem> => {
  const held = heldOf(item);
  for (const { answer, response, written } of creditedOf(item)) {
    const reason = admit(item, new Map([[response, answer]]), held, true).reasons.find((each) =>
      refusesKey(each.code),
    );
    if (reason !== undefined) {
      return refused(
        "unenterable-key",
        reason.interaction,
        `${response}'s ${written} is no answer its interaction admits (${reason.code}): credit only values a candidate can enter (QTI 3.0.1 §7.19.7)`,
      );
    }
  }

  return checked(item);
};

/**
 * A response at the key its declaration states: its correct response, or, from its mapping, its
 * best answer (a single response's best-mapped key; a container's every key mapped above 0); NULL
 * where it states neither.
 *
 * @param declaration - The response's declaration.
 * @param mapped - Whether to take the mapping's best answer before the correct response.
 * @returns The value.
 */
const keyOf = (declaration: Declaration, mapped: boolean): Value => {
  const positive = (declaration.mapping?.entries ?? []).filter((entry) => entry.value > 0);
  const { correct, type } = declaration;
  let byMapping: Value = correct;
  if (type.cardinality === "single") {
    let [best] = positive;
    for (const entry of positive) {
      if (best === undefined || entry.value > best.value) {
        best = entry;
      }
    }

    byMapping = best?.key ?? correct;
  } else if (type.cardinality !== "record" && positive.length > 0) {
    byMapping = containerOfSingles(
      type.cardinality,
      type.base,
      positive.map((entry) => entry.key),
    );
  }

  if (mapped || correct.kind === "null") {
    return byMapping;
  }

  return correct;
};

/**
 * What an item's own processing gives its key: SCORE, or unjudged where the run waits on an input
 * (an essay's verdict) or fails.
 */
type KeyScore = { readonly kind: "score"; readonly value: number } | { readonly kind: "unjudged" };

/**
 * The SCORE an item's own processing gives its key, every response at it at once, or what keeps it
 * from saying: a demand (an essay's verdict, an input) or a failure.
 *
 * @param table - The standard operators.
 * @param item - The item.
 * @param mapped - Whether each response takes its mapping's best answer before its correct
 *   response.
 * @returns SCORE, or unjudged where the run waits on an input or fails.
 */
const keyScoreOf = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  item: CompiledItem,
  mapped: boolean,
): KeyScore => {
  const responses = new Map(
    [...item.declarations.values()]
      .filter((declaration) => declaration.role === "response")
      .map((declaration) => [declaration.identifier, keyOf(declaration, mapped)] as const),
  );
  const result = attemptWith(table, {
    context: new Map(),
    duration: 0,
    evaluations: new Map(),
    item,
    numAttempts: 0n,
    prior: { kind: "none" },
    responses,
    seed: processingSeed("key", "key", item.identifier),
    take: { correct: new Map(), defaults: new Map(), templates: new Map() },
  });
  if (result.kind !== "done") {
    return { kind: "unjudged" };
  }

  const score = result.outcomes.get("SCORE");

  return {
    kind: "score",
    value:
      score?.kind === "single" && (score.base === "float" || score.base === "integer")
        ? Number(score.value)
        : 0,
  };
};

/**
 * An item whose own key earns its maximum, or the refusal `key-short` (METIS-CARRY's G17): each
 * response put at its key, its correct response or its mapping's best answer, both ways tried, and
 * the item's own compiled processing run once over them, as a candidate's answer would be. Where
 * neither way gives SCORE its maximum, no candidate can earn full credit, so the item is stored and
 * never served. Valid QTI 3.0.1, so never refused at admission. Not judged: an item that declares
 * no key (no correct response and no mapping crediting a value), which credits by its rules alone;
 * an adaptive item, whose score builds over its attempts (§5.7), so one attempt at its key says
 * nothing of its maximum; an item with template processing, whose key and processing depend on its
 * take; one whose
 * processing waits on an input (an essay's verdict), whose score its document does not hold; and
 * one whose run fails on its key, a failure the grade reports for every such answer.
 *
 * @param table - The standard operators.
 * @param item - The compiled item.
 * @returns The item, or `key-short`.
 */
export const earningKey = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  item: CompiledItem,
): Checked<CompiledItem> => {
  const { maximum } = item;
  const keyed = [...item.declarations.values()].some(
    (declaration) =>
      declaration.role === "response" &&
      (declaration.correct.kind !== "null" ||
        (declaration.mapping?.entries ?? []).some((entry) => entry.value > 0)),
  );
  if (maximum === undefined || !keyed || item.adaptive || item.templateProcessing.length > 0) {
    return checked(item);
  }

  const scores = [keyScoreOf(table, item, false), keyScoreOf(table, item, true)];
  const earned = scores.flatMap((score) => (score.kind === "score" ? [score.value] : []));
  if (earned.length < scores.length || earned.some((score) => score >= maximum)) {
    return checked(item);
  }

  let most = 0;
  for (const score of earned) {
    most = Math.max(most, score);
  }

  return refused(
    "key-short",
    0,
    `the item's own key earns at most ${String(most)} of its maximum ${String(maximum)}: declare a key, or credit, that earns the maximum`,
  );
};
