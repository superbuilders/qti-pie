/**
 * A response an answer omits is submitted at its current value, never a NULL of the boundary's
 * (`#ledger/grading/sitting-input.ts` everyResponse, ruling 183): at its session's first attempt
 * its start, its default where it declares one or template processing sets one (`startOf`), else
 * NULL; at a later attempt the value its latest attempt holds. The oracle is that statement, apart
 * from the code, over an item of three responses: one with a declared default, one whose default
 * its template processing sets, one with neither. Exhaustive over every subset of them given, first
 * attempt and later.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { compileItem, processingSeed, takeItem } from "@qti-pie/processing";
import type { CompiledItem, Take } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { nullOf, textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option } from "effect";
import { digestOf } from "#ledger/grading/programs.ts";
import { everyResponse } from "#ledger/grading/sitting-input.ts";

/**
 * The item: `DECLARED` defaults to `D`, `SET`'s default template processing sets to `T`, `BARE`
 * has none.
 */
const source = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="omitted" title="Omitted" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="DECLARED" cardinality="single" base-type="identifier">
    <qti-default-value><qti-value>D</qti-value></qti-default-value>
  </qti-response-declaration>
  <qti-response-declaration identifier="SET" cardinality="single" base-type="identifier"/>
  <qti-response-declaration identifier="BARE" cardinality="single" base-type="identifier"/>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-template-processing>
    <qti-set-default-value identifier="SET"><qti-base-value base-type="identifier">T</qti-base-value></qti-set-default-value>
  </qti-template-processing>
  <qti-item-body><p>Omitted.</p></qti-item-body>
</qti-assessment-item>`;

/**
 * The item compiled, each element numbered as pantry numbers a stored document's nodes, and its
 * take.
 */
const compiled = Effect.gen(function* compiled() {
  const bytes = new TextEncoder().encode(source);
  const document = yield* readXml(bytes);
  const checked = compileItem(numbered(document.root), digestOf(bytes));
  if (!checked.ok) {
    return assert.fail(`the item compiles: ${checked.refusal.code}`);
  }

  const take = takeItem(
    checked.value,
    processingSeed("seed", "package", "omitted"),
    new Map(),
    new Map(),
  );

  return "kind" in take
    ? assert.fail(`the item is taken: ${take.failure.kind}`)
    : { item: checked.value, take: take satisfies Take };
});

/**
 * An identifier.
 */
const id = (value: string): Value => textValue("identifier", value);

/**
 * The responses the oracle names.
 */
const responses = ["DECLARED", "SET", "BARE"] as const;

/**
 * Each response's start, at a session's first attempt.
 */
const starts: ReadonlyMap<string, Value> = new Map([
  ["DECLARED", id("D")],
  ["SET", id("T")],
  ["BARE", nullOf({ base: "identifier", cardinality: "single" })],
]);

/**
 * The latest attempt's values, at a later attempt.
 */
const latest: ReadonlyMap<string, Value> = new Map([
  ["DECLARED", id("L1")],
  ["SET", id("L2")],
  ["BARE", id("L3")],
]);

/**
 * Every subset of the responses.
 */
const subsets: readonly (readonly string[])[] = Array.from(
  { length: 2 ** responses.length },
  (_, mask) => responses.filter((_response, bit) => Math.floor(mask / 2 ** bit) % 2 === 1),
);

/**
 * The oracle's map: each response given its given value, else its current value.
 *
 * @param given - The responses given.
 * @param current - Each response's current value.
 * @returns Every response's value.
 */
const expectedOf = (given: readonly string[], current: ReadonlyMap<string, Value>) =>
  new Map(
    responses.map((response) => [
      response,
      given.includes(response) ? id(`G-${response}`) : (current.get(response) ?? id("never")),
    ]),
  );

describe("an omitted response is submitted at its current value", () => {
  it.effect("its start at a first attempt, its latest value later, for every subset given", () =>
    Effect.gen(function* omitted() {
      const { item, take } = yield* compiled;
      for (const given of subsets) {
        const posted = new Map(given.map((response) => [response, id(`G-${response}`)]));
        const cases: readonly [string, Option.Option<ReadonlyMap<string, Value>>, typeof starts][] =
          [
            ["first attempt", Option.none(), starts],
            ["later attempt", Option.some(latest), latest],
          ];
        for (const [named, current, expected] of cases) {
          assert.deepStrictEqual(
            everyResponse(item satisfies CompiledItem, posted, current, take),
            expectedOf(given, expected),
            `${named}, given ${given.join(",") || "none"}`,
          );
        }
      }
    }),
  );
});
