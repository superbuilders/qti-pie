/**
 * The server's module in MathLive's place (`#plate/alpha/math-entry/no-mathlive.ts`), held to its
 * one contract: asked for a field, it refuses with `MathFieldOffPage`, which names the specifier
 * plate's imports map gave it for, as the map itself says (`package.json`), and the condition the
 * host's page build must resolve, `browser`.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { MathFieldOffPage, madeField } from "#plate/alpha/math-entry/no-mathlive.ts";

/**
 * The part of plate's `package.json` the case reads: its imports map's conditional entries.
 */
const Imports = Schema.Struct({
  imports: Schema.Record(
    Schema.String,
    Schema.Union([Schema.String, Schema.Record(Schema.String, Schema.String)]),
  ),
});

/**
 * The specifiers plate's imports map gives this module for, under any condition.
 *
 * @returns The specifiers, in the map's order.
 */
const servedFor = (): readonly string[] =>
  Object.entries(
    Schema.decodeUnknownSync(Imports)(
      JSON.parse(readFileSync(new URL("../../../package.json", import.meta.url), "utf-8")),
    ).imports,
  ).flatMap(([specifier, target]) =>
    Schema.is(Schema.String)(target) ||
    !Object.values(target).includes("./src/alpha/math-entry/no-mathlive.ts")
      ? []
      : [specifier],
  );

describe("the server's module in MathLive's place", () => {
  it.effect(
    "refuses a field with MathFieldOffPage, naming the specifier the imports map gives it for and the browser condition",
    () =>
      Effect.gen(function* refused() {
        const thrown = yield* Effect.flip(Effect.try({ catch: (cause) => cause, try: madeField }));
        const [specifier] = servedFor();

        assert.instanceOf(thrown, MathFieldOffPage);
        assert.deepStrictEqual(
          thrown instanceof MathFieldOffPage
            ? {
                names: [specifier, "browser"].filter(
                  (fact) => fact !== undefined && thrown.message.includes(fact),
                ),
                specifier: thrown.specifier,
                tag: thrown._tag,
              }
            : undefined,
          { names: [specifier, "browser"], specifier, tag: "MathFieldOffPage" },
        );
      }),
  );
});
