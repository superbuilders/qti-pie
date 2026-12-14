/**
 * The responses the UI suite derives for a showing (`#specimen/ui/showing.ts`), held to the class
 * each derivation names by `qti-match`'s reading ({@link classOf}, QTI 3.0 information model,
 * Match), over every correct response of up to three values drawn from three identifiers:
 *
 * - SH1, away: a response derived `away` is NULL, where no value is found, or one `qti-match` judges
 *   wrong against its correct response: no value of it is credited, a repeated value left in place
 *   by a turn, a turned pair that pairs its own members again, or a bag that turns into itself
 *   among them.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Root_Match
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Option } from "effect";
import { dictionary } from "@bjornpagen/testing/dictionary";
import { fromSingles } from "@qti-pie/plate";
import { isText, single } from "@qti-pie/processing/value.ts";
import type { Text, Value } from "@qti-pie/processing/value.ts";
import { classOf, derived } from "#specimen/ui/showing.ts";

/**
 * The identifiers the interaction offers, a dictionary of the choices it holds.
 */
const offered: readonly Text[] = dictionary<string>(["A", "B", "C"]).filter(isText);

/**
 * The container cardinalities an identifier response takes, a dictionary of the ones the derived
 * showings branch on.
 */
const containerKinds = dictionary(["multiple", "ordered"] as const);

/**
 * Every sequence of the given members of a length from one to three, repeats among them.
 *
 * @param members The members.
 * @returns The sequences.
 */
const sequencesOf = <A>(members: readonly A[]): readonly (readonly A[])[] => {
  const longer = (shorter: readonly (readonly A[])[]) =>
    shorter.flatMap((sequence) => members.map((member) => [...sequence, member]));
  const one = members.map((member) => [member]);
  const two = longer(one);

  return [...one, ...two, ...longer(two)];
};

/**
 * Every correct response the search holds: single, multiple and ordered identifiers, and multiple
 * pairs and directed pairs of two distinct identifiers.
 */
const corrects: readonly Value[] = [
  ...offered.map((id) => fromSingles("identifier", "single", [single("identifier", id)])),
  ...containerKinds.flatMap((kind) =>
    sequencesOf(offered.map((id) => single("identifier", id))).map((members) =>
      fromSingles("identifier", kind, members),
    ),
  ),
  ...sequencesOf(
    offered.flatMap((first) =>
      offered.filter((second) => second !== first).map((second) => [first, second] as const),
    ),
  )
    .flatMap((pairs) => (pairs.length > 1 ? [pairs] : []))
    .flatMap((pairs) => [
      fromSingles(
        "pair",
        "multiple",
        pairs.map(([first, second]) => single("pair", { first, second })),
      ),
      fromSingles(
        "directedPair",
        "multiple",
        pairs.map(([source, target]) => single("directedPair", { source, target })),
      ),
    ]),
];

describe("the derived showings", () => {
  it.effect(
    `SH1: a response derived away is NULL or wrong, over ${String(corrects.length)} correct responses`,
    (ctx) =>
      Arr.isReadonlyArrayNonEmpty(corrects)
        ? searched(
            ctx,
            exhaust(
              {
                box: "every single, multiple and ordered response of one to three of three identifiers, and every bag of two or three pairs and directed pairs of two",
                caseHang: "1 minute",
                coverage: noCoverage,
                generator: element(corrects),
                literal: (correct) =>
                  JSON.stringify(correct, (_, each: unknown) =>
                    typeof each === "bigint" ? String(each) : each,
                  ),
                oracle: {
                  kind: "specification",
                  name: "QTI 3.0 information model, Match: a response derived away matches no part of its correct response, or is NULL",
                },
                suite: "plate-ui/showing/away",
              },
              (correct) =>
                Effect.sync(() => {
                  const away = Option.getOrThrow(
                    derived([{ correct, identifier: "RESPONSE", offered }], "away"),
                  )["RESPONSE"];

                  assert.isDefined(away);
                  assert.include(["empty", "wrong"], classOf(away, correct));
                }),
            ),
          )
        : Effect.die("the search holds no correct response"),
  );
});
