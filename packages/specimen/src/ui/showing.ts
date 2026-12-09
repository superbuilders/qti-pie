/**
 * The states plate's UI suite shows an item in, and the responses it shows: each response drawn
 * from the item's correct response by one {@link Derivation}, and judged against it by QTI's
 * `qti-match` as the suite restates it ({@link classOf}), never by plate's own comparison.
 *
 * Test support for plate's UI suite under `src/ui/`; it reads plate through its public entries
 * alone.
 *
 * @module
 */
import { Array as Arr, Option } from "effect";
import { fromSingles, singlesIn } from "@qti-pie/plate";
import { isText, nullOf, sameSingle, single, valueTypeOf } from "@qti-pie/processing/value.ts";
import type { Single, Value } from "@qti-pie/processing/value.ts";
import type { Writable } from "@qti-pie/processing/lexical.ts";
import type { PartMark } from "@qti-pie/plate/ui";

/**
 * How a shown response is drawn from the item's correct response: `solution`, the correct
 * response itself; `nothing`, NULL; `part`, part of it right and the rest not ({@link derived});
 * and `away`, a value of the same type with no part right.
 */
type Derivation = "away" | "nothing" | "part" | "solution";

/**
 * Where a shown response comes from: drawn from the item's correct response by a
 * {@link Derivation}, or `given`, the response the item's source gives the child, as a generated
 * case's description does.
 */
export type Drawing = Derivation | "given";

/**
 * Every derivation, in the order the suite enumerates them.
 */
export const derivations = [
  "solution",
  "nothing",
  "part",
  "away",
] as const satisfies readonly Derivation[];

/**
 * Whether a review shows the item's correct response to mark against: `shown`, as Cameron's
 * shadow tests show it (`show-solution="true"`), or `withheld`, as the pilot shows a review.
 */
export type SolutionShown = "shown" | "withheld";

/**
 * A state the suite shows an item in: `answering`, its islands restored to a shown response;
 * `review`, a drawn response scored and shown back, with or without the correct response to mark
 * it against; and `solution`, the correct responses.
 */
export type Showing =
  | { readonly derived: Drawing; readonly mode: "answering" }
  | { readonly derived: Drawing; readonly mode: "review"; readonly solution: SolutionShown }
  | { readonly mode: "solution" };

/**
 * Every showing of a derived response, the space of states the suite holds each corpus item in:
 * four answering, eight review and one solution.
 */
export const showings: Arr.NonEmptyReadonlyArray<Showing> = Arr.append(
  [
    ...derivations.map((derived): Showing => ({ derived, mode: "answering" })),
    ...derivations.flatMap((derived) =>
      (["shown", "withheld"] as const).map((solution): Showing => ({
        derived,
        mode: "review",
        solution,
      })),
    ),
  ],
  { mode: "solution" },
);

/**
 * Every showing of the response an item's source gives: answering, review with the solution shown
 * and withheld, and solution.
 */
export const givenShowings: Arr.NonEmptyReadonlyArray<Showing> = [
  { derived: "given", mode: "answering" },
  { derived: "given", mode: "review", solution: "shown" },
  { derived: "given", mode: "review", solution: "withheld" },
  { mode: "solution" },
];

/**
 * Name a showing as a failure and a coverage note name it.
 *
 * @param showing The showing.
 * @returns Its mode, then its derivation, then whether the solution is shown.
 */
export const showingName = (showing: Showing): string => {
  switch (showing.mode) {
    case "answering": {
      return `answering ${showing.derived}`;
    }
    case "review": {
      return `review ${showing.derived} (solution ${showing.solution})`;
    }
    case "solution": {
      return "solution";
    }
  }
};

/**
 * The class of a shown response against its correct response, by `qti-match` (QTI 3.0 information
 * model, Match): `right` when it matches; `empty` when it is NULL; `partial` when some of its
 * values the correct response credits (a `single` never is); `wrong` when none; and `unjudged`
 * when there is no correct response to match, NULL or a record, which `qti-match` does not compare.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Root_Match
 */
export type ResponseClass = "empty" | "partial" | "right" | "unjudged" | "wrong";

/**
 * Count the values of a shown response its correct response credits: for an `ordered` one, those
 * at the position the correct sequence gives them; for any other, those the correct response's
 * bag still holds a copy of.
 *
 * @param shown The shown value.
 * @param correct The correct value, of the same cardinality.
 * @returns How many of the shown values are credited.
 */
const credited = (shown: Value, correct: Value): number => {
  const given = singlesIn(shown);
  const expected = singlesIn(correct);
  if (correct.kind === "ordered") {
    return given.filter((member, index) => {
      const held = expected[index];

      return held !== undefined && sameSingle(member, held);
    }).length;
  }

  const left = [...expected];

  return given.filter((member) => {
    const at = left.findIndex((candidate) => sameSingle(member, candidate));

    if (at === -1) {
      return false;
    }

    left.splice(at, 1);

    return true;
  }).length;
};

/**
 * Tell whether a sequence holds a single at a place, as `qti-match` compares members.
 *
 * @param values The sequence.
 * @param place The place, from 0.
 * @param member The single.
 * @returns Whether the sequence holds it there.
 */
const heldAt = (values: readonly Single[], place: number, member: Single): boolean => {
  const held = values[place];

  return held !== undefined && sameSingle(held, member);
};

/**
 * The marks the suite hands a review of a shown response, as a host hands the database's
 * `AttemptMark` rows (out/grading-sql/p4/marks/marks.sql), restated here apart from it from the
 * rule M1 states: against a correct response that holds values, each value shown is `right` where
 * the correct response credits it ({@link credited}'s reading: an `ordered` one at its position,
 * any other while the correct bag still holds a copy of it) and `wrong` where it does not, and each
 * correct value no shown value took is `missed`, at its position in an `ordered` one; none against
 * NULL, a record, or for a record shown, which `qti-match` does not compare. Each mark covers one
 * copy.
 *
 * @param shown The shown response.
 * @param correct The correct response.
 * @returns The marks, in the order shown, then the missed ones in the correct response's order.
 */
export const handedMarks = (shown: Value, correct: Value): readonly PartMark[] => {
  if (correct.kind === "null" || correct.kind === "record" || shown.kind === "record") {
    return [];
  }

  const given = singlesIn(shown);
  const expected = singlesIn(correct);
  if (correct.kind === "ordered") {
    return [
      ...given.map((member, place): PartMark => ({
        copies: 1n,
        mark: heldAt(expected, place, member) ? "right" : "wrong",
        place,
        value: member,
      })),
      ...expected.flatMap((member, place): readonly PartMark[] =>
        heldAt(given, place, member) ? [] : [{ copies: 1n, mark: "missed", place, value: member }],
      ),
    ];
  }

  const left = [...expected];
  const marked = given.map((member): PartMark => {
    const at = left.findIndex((candidate) => sameSingle(member, candidate));

    if (at === -1) {
      return { copies: 1n, mark: "wrong", place: 0, value: member };
    }

    left.splice(at, 1);

    return { copies: 1n, mark: "right", place: 0, value: member };
  });

  return [
    ...marked,
    ...left.map((member): PartMark => ({ copies: 1n, mark: "missed", place: 0, value: member })),
  ];
};

/**
 * Judge a shown response against its correct response, as {@link ResponseClass} defines.
 *
 * @param shown The shown response.
 * @param correct The correct response.
 * @returns The class.
 */
export const classOf = (shown: Value, correct: Value): ResponseClass => {
  if (correct.kind === "null" || correct.kind === "record") {
    return "unjudged";
  }

  if (shown.kind === "null" || shown.kind === "record") {
    return "empty";
  }

  const count = credited(shown, correct);

  if (count === singlesIn(correct).length && count === singlesIn(shown).length) {
    return "right";
  }

  return count > 0 ? "partial" : "wrong";
};

/**
 * Judge an item's shown responses together: `unjudged` when none is judged; `right` when every
 * judged one is right; `empty` when every judged one is empty; `wrong` when none is right or
 * partial; and `partial` otherwise, some right in part and some not.
 *
 * @param classes The class of each response.
 * @returns The item's class.
 */
export const itemClassOf = (classes: readonly ResponseClass[]): ResponseClass => {
  const judged = classes.filter((each) => each !== "unjudged");

  if (judged.length === 0) {
    return "unjudged";
  }

  if (judged.every((each) => each === "right")) {
    return "right";
  }

  if (judged.every((each) => each === "empty")) {
    return "empty";
  }

  return judged.some((each) => each === "right" || each === "partial") ? "partial" : "wrong";
};

/**
 * Give NULL of a response's type.
 *
 * @param correct The correct response, whose type it takes.
 * @returns NULL of its type.
 */
const nullLike = (correct: Value): Value => nullOf(valueTypeOf(correct));

/**
 * Give a single of the same base type that is not the given one: another of the interaction's
 * identifiers, the number one more, the point one further each way, the other boolean, or the
 * text with `x` after it; none for a base type the suite draws no other value of (a file, a URI).
 *
 * @param single The single.
 * @param offered The identifiers the interaction offers, in document order.
 * @returns Another single, or none.
 */
const otherSingle = (member: Single, offered: readonly string[]): Option.Option<Writable> => {
  const otherThan = (...taken: readonly string[]) =>
    Arr.findFirst(offered.filter(isText), (identifier) => !taken.includes(identifier));

  switch (member.base) {
    case "identifier": {
      return Option.map(otherThan(member.value), (value) => single("identifier", value));
    }
    case "pair": {
      const { first, second } = member.value;

      return Option.map(otherThan(first, second), (other) =>
        single("pair", { first, second: other }),
      );
    }
    case "directedPair": {
      const { source, target } = member.value;

      return Option.map(otherThan(source, target), (other) =>
        single("directedPair", { source, target: other }),
      );
    }
    case "integer": {
      return Option.some(single("integer", member.value + 1n));
    }
    case "float":
    case "duration": {
      return Option.some(single(member.base, member.value + 1));
    }
    case "point": {
      return Option.some(single("point", { x: member.value.x + 1n, y: member.value.y + 1n }));
    }
    case "boolean": {
      return Option.some(single("boolean", !member.value));
    }
    case "string": {
      return Option.map(Option.liftPredicate(`${member.value}x`, isText), (text) =>
        single("string", text),
      );
    }
    case "uri":
    case "file": {
      return Option.none();
    }
  }
};

/**
 * Give every turn of a sequence by one place or more, each value moved on by as many: the first
 * turn by one, the last by one fewer than its length.
 *
 * @param values The sequence.
 * @returns Its turns, none for a sequence of fewer than two values.
 */
const turnsOf = <A>(values: readonly A[]): readonly (readonly A[])[] =>
  values.slice(1).map((_, index) => [...values.slice(index + 1), ...values.slice(0, index + 1)]);

/**
 * Give the values of the correct response's type the suite tries, in order, for one of which no
 * part is right: for an `ordered` response, its sequence turned by each number of places; for two
 * or more pairs, the pairs' second members turned so; for a `multiple` response of identifiers,
 * each one the interaction offers that it does not hold; and, last, another value in place of its
 * first alone ({@link otherSingle}).
 *
 * @param correct The correct response, neither NULL nor a record.
 * @param offered The identifiers the interaction that binds it offers, in document order.
 * @returns The values tried.
 */
const awayCandidates = (
  correct: Exclude<Value, { readonly kind: "null" | "record" }>,
  offered: readonly string[],
): readonly Value[] => {
  const values = singlesIn(correct);
  const [head] = values;

  if (head === undefined) {
    return [];
  }

  const pairs = values.flatMap((member) =>
    member.base === "pair" || member.base === "directedPair" ? [member] : [],
  );
  const identifiers = values.flatMap((member) =>
    member.base === "identifier" ? [member.value] : [],
  );

  return [
    ...(correct.kind === "ordered"
      ? turnsOf(values).map((turned) => fromSingles(head.base, correct.kind, turned))
      : []),
    ...(pairs.length === values.length
      ? turnsOf(
          pairs.map((pair) => (pair.base === "pair" ? pair.value.second : pair.value.target)),
        ).map((turned) =>
          fromSingles(
            head.base,
            correct.kind,
            Arr.zipWith(pairs, turned, (pair, second): Writable =>
              pair.base === "pair"
                ? single("pair", { first: pair.value.first, second })
                : single("directedPair", { source: pair.value.source, target: second }),
            ),
          ),
        )
      : []),
    ...(correct.kind === "multiple" && identifiers.length === values.length
      ? offered
          .filter(isText)
          .filter((identifier) => !identifiers.includes(identifier))
          .map((value) => fromSingles(head.base, correct.kind, [single("identifier", value)]))
      : []),
    ...Option.toArray(
      Option.map(otherSingle(head, offered), (other) =>
        fromSingles(head.base, correct.kind, [other]),
      ),
    ),
  ];
};

/**
 * Give a value of the correct response's type of which no part is right: the first the suite tries
 * ({@link awayCandidates}) that `qti-match`'s reading judges `wrong` against it ({@link classOf}),
 * so a turn that leaves a repeated value in place, or a pair whose turned member pairs it again, is
 * passed by. None for NULL, a record, or a response no value tried is wrong against.
 *
 * @param correct The correct response.
 * @param offered The identifiers the interaction that binds it offers, in document order.
 * @returns The value, or none.
 */
const awayFrom = (correct: Value, offered: readonly string[]): Option.Option<Value> =>
  correct.kind === "null" || correct.kind === "record"
    ? Option.none()
    : Arr.findFirst(
        awayCandidates(correct, offered),
        (candidate) => classOf(candidate, correct) === "wrong",
      );

/**
 * Give the first value of the correct response alone, which credits some of it and misses the
 * rest: none for a response of fewer than two values.
 *
 * @param correct The correct response.
 * @returns The value, or none.
 */
const firstOf = (correct: Value): Option.Option<Value> => {
  if (correct.kind === "null" || correct.kind === "record") {
    return Option.none();
  }

  const values = singlesIn(correct);

  return values.length > 1
    ? Option.map(Arr.head(values), (first) => fromSingles(first.base, correct.kind, [first]))
    : Option.none();
};

/**
 * One response an item's page posts, with what the suite draws it from: its identifier, its
 * correct response, and the identifiers the interaction that binds it offers.
 */
export interface Drawable {
  readonly correct: Value;
  readonly identifier: string;
  readonly offered: readonly string[];
}

/**
 * Draw the responses of an item by a derivation, one for each response its page posts: under
 * `solution`, each its correct response; under `nothing`, each NULL; under `away`, each a value of
 * which no part is right where the suite can draw one, else NULL; and under `part`, each response
 * of two or more values its first value alone, the rest at the solution, or, where no response
 * holds two values but the item posts two or more, the first at the solution and the rest away.
 *
 * @param responses The responses the page posts, in posting order.
 * @param derivation The derivation.
 * @returns The responses by identifier; none under `part` for an item with no way to be partly
 *   right, one response of one value.
 */
export const derived = (
  responses: readonly Drawable[],
  derivation: Derivation,
): Option.Option<Readonly<Record<string, Value>>> => {
  const each = (
    draw: (response: Drawable, index: number) => Value,
  ): Readonly<Record<string, Value>> =>
    Object.fromEntries(
      responses.map((response, index) => [response.identifier, draw(response, index)]),
    );
  const away = (response: Drawable): Value =>
    Option.getOrElse(awayFrom(response.correct, response.offered), () =>
      nullLike(response.correct),
    );

  switch (derivation) {
    case "solution": {
      return Option.some(each((response) => response.correct));
    }
    case "nothing": {
      return Option.some(each((response) => nullLike(response.correct)));
    }
    case "away": {
      return Option.some(each(away));
    }
    case "part": {
      if (responses.some((response) => Option.isSome(firstOf(response.correct)))) {
        return Option.some(
          each((response) => Option.getOrElse(firstOf(response.correct), () => response.correct)),
        );
      }

      return responses.length > 1
        ? Option.some(each((response, index) => (index === 0 ? response.correct : away(response))))
        : Option.none();
    }
  }
};
