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
 * - A form no control gives (`positionObjectOffStage`, `selectPointBeyond`) refuses it whatever
 *   `validate-responses` says, since a test can turn validation on for any ref of the item without
 *   the item being published again.
 *
 * A `pattern-mask` never judges a key (QTI-service, 2026-12-11; reading `pattern-mask-key`): the
 * mask is delivery, what a player lets a candidate type, and grading compares values, so a key past
 * its box's mask (`2.49e-15` under `[0-9]+(\.[0-9]+)?`, `352` under the literal word `NUMERIC`) is
 * graded as written, as TimeBack's old service graded it.
 *
 * Such an item is valid QTI 3.0.1 and is stored as written; it is never served for credit, since a
 * key no candidate can enter makes the credit it earns unreachable (`unenterable-key`).
 *
 * @module
 */
import { admit, minimumCodes } from "#processing/admission.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import type { AdmissionCode } from "#processing/admission.ts";
import { checked, refused } from "#processing/operators/operator.ts";
import type { Checked, OperatorTable } from "#processing/operators/operator.ts";
import type { ExpressionKind } from "#processing/ir.ts";
import { keyOf, keyReadings } from "#processing/parts.ts";
import type { KeyReading } from "#processing/parts.ts";
import { processedWith, valuesInForce } from "#processing/session.ts";
import type { Take } from "#processing/session.ts";
import { processingSeed } from "#processing/stream.ts";
import { declaredAs } from "#processing/program.ts";
import type { CompiledItem, ResponseDeclaration } from "#processing/program.ts";
import type { Single, Value } from "#processing/value.ts";

/**
 * Whether an admission code makes a key unenterable: every code but a minimum's
 * (`minimumCodes`), since a key short of a minimum is still an answer a candidate can post, and
 * but `patternMismatch`, since a mask governs typing, never a value graded; a key past a limit
 * (tier (a)) or of a form the controls do not give (a point off its image or stage) is none.
 *
 * @param code - The code.
 * @returns Whether it refuses a key.
 */
const refusesKey = (code: AdmissionCode): boolean =>
  code !== "patternMismatch" && !minimumCodes.some((each) => each === code);

/**
 * A credited value as an answer posts it: the single itself for a single response, a container of
 * it for a container.
 *
 * @param declaration - The response.
 * @param key - The credited value.
 * @returns The answer, or `undefined` for a record.
 */
const answerOf = (declaration: ResponseDeclaration, key: Single): Value | undefined => {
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
const creditedBy = (declaration: ResponseDeclaration): readonly Credited[] => {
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
  declaredAs(item.declarations, "response").flatMap(creditedBy);

/**
 * The take of a session template processing has not run in: nothing set, so every template
 * variable, default and correct response stands as declared.
 */
const noTake: Take = { correct: new Map(), defaults: new Map(), templates: new Map() };

/**
 * An item whose every credited answer its interactions admit, or the refusal of the first that is
 * refused.
 *
 * @param item - The compiled item.
 * @returns The item, or `unenterable-key`.
 */
export const enterableKey = (item: CompiledItem): Checked<CompiledItem> => {
  const held = valuesInForce(item, { kind: "none" }, noTake);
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
 * What an item's own processing gives its key: SCORE, or unjudged where the run waits on an input
 * (an essay's verdict) or fails.
 */
type KeyScore = { readonly kind: "score"; readonly value: number } | { readonly kind: "unjudged" };

/**
 * The SCORE an item's own processing gives its key, every response at it at once and no part judged
 * (`processedWith`), or what keeps it from saying: a demand (an essay's verdict, an input) or a
 * failure.
 *
 * @param table - The standard operators.
 * @param item - The item.
 * @param reading - Whether each response takes its correct response or its mapping's best answer
 *   first.
 * @returns SCORE, or unjudged where the run waits on an input or fails.
 */
const keyScoreOf = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  item: CompiledItem,
  reading: KeyReading,
): KeyScore => {
  const responses = new Map(
    declaredAs(item.declarations, "response").map(
      (declaration) =>
        [declaration.identifier, keyOf(declaration, declaration.correct, reading)] as const,
    ),
  );
  const result = processedWith(table, {
    context: new Map(),
    duration: 0,
    evaluations: new Map(),
    item,
    numAttempts: 0n,
    prior: { kind: "none" },
    responses,
    seed: processingSeed("key", "key", item.identifier),
    take: noTake,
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
 * An item with its `key-short` warning where its own key does not earn its maximum (METIS-CARRY's
 * G17, a warning since QTI-service's ruling of 2026-12-12: TimeBack graded such items, so a child's
 * answer is graded as it was, and the authors are told): each response put at its key, its correct
 * response or its mapping's best answer, both ways tried, and the item's own compiled processing
 * run once over them, as a candidate's answer would be. Where neither way gives SCORE its maximum,
 * no candidate can earn full credit. Not judged: an item that declares no key (no correct response
 * and no mapping crediting a value), which credits by its rules alone; an adaptive item, whose
 * score builds over its attempts (§5.7), so one attempt at its key says nothing of its maximum; an
 * item with template processing, whose key and processing depend on its take; one whose processing
 * waits on an input (an essay's verdict), whose score its document does not hold; and one whose run
 * fails on its key, a failure the grade reports for every such answer.
 *
 * @param table - The standard operators.
 * @param item - The compiled item.
 * @returns The item, a `key-short` warning added where its key falls short.
 */
export const earningKey = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  item: CompiledItem,
): CompiledItem => {
  const { maximum } = item;
  const keyed = declaredAs(item.declarations, "response").some(
    (declaration) =>
      declaration.correct.kind !== "null" ||
      (declaration.mapping?.entries ?? []).some((entry) => entry.value > 0),
  );
  if (maximum === undefined || !keyed || item.adaptive || item.templateProcessing.length > 0) {
    return item;
  }

  const scores = keyReadings.map((reading) => keyScoreOf(table, item, reading));
  const earned = scores.flatMap((score) => (score.kind === "score" ? [score.value] : []));
  if (earned.length < scores.length || earned.some((score) => score >= maximum)) {
    return item;
  }

  let most = 0;
  for (const score of earned) {
    most = Math.max(most, score);
  }

  return {
    ...item,
    warnings: [
      ...item.warnings,
      {
        code: "key-short",
        detail: `the item's own key earns at most ${String(most)} of its maximum ${String(maximum)}: declare a key, or credit, that earns the maximum`,
        earned: most,
        maximum,
      },
    ],
  };
};
