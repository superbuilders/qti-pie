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
import type { Checked } from "#processing/operators/operator.ts";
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
