/**
 * A change's metadata facts (`metadataFactsOf` of `#timeback/metadata.ts`) against their oracles.
 *
 * - **The strings a list filter finds**: PostgreSQL's own `jsonb_path_exists`, the old service's
 *   filter (beyond-qti-2 `src/db/list-predicates.ts` `jsonPredicate`, lax mode, `$."k1"…."kn" ? (@
 *   == "v")`): over every value built from a string by up to four of seven steps (wrapped in an
 *   array of one or of two, or as the member of an object under `a`, `b`, the empty name or `a.b`,
 *   or beside a second member), and every path of up to four keys of `a`, `b` and the empty name
 *   with each of two strings, the filter finds the string at the path exactly where the facts hold
 *   a row of that path, depth and string.
 * - **The canonical text**: RFC 8785's own examples (§3.2.3's sort of member names by UTF-16 code
 *   units and §3.2.4's whole value).
 * - **A value the store cannot hold** is refused, where PostgreSQL's `jsonb` refuses it (U+0000, an
 *   unpaired surrogate) and where grizzle does (a text not in NFC).
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { Config, Effect, Result } from "effect";
import type { MetadataValue } from "#timeback/metadata.ts";
import { metadataFactsOf, metadataTextOf } from "#timeback/metadata.ts";

/**
 * The key and change every case's facts are written at.
 */
const change = { identifier: "item-1", kind: "item", seq: 0n } as const;

/**
 * The names a built value's objects use: two plain ones, the empty name, and one holding a `.`,
 * which no filter can name.
 */
const names = ["a", "b", "", "a.b"] as const;

/**
 * Each step that builds a value around another.
 */
const steps: readonly ((value: MetadataValue) => MetadataValue)[] = [
  (value) => [value],
  (value) => [value, "y"],
  ...names.map((name) => (value: MetadataValue) => ({ [name]: value })),
  (value) => ({ a: value, b: "y" }),
];

/**
 * Every value built from the string `x` by up to `depth` steps.
 *
 * @param depth - The most steps.
 * @returns The values.
 */
const valuesOf = (depth: number): readonly MetadataValue[] =>
  depth === 0
    ? ["x"]
    : [
        "x",
        ...valuesOf(depth - 1).flatMap((inner) =>
          inner === "x" ? steps.map((step) => step(inner)) : [],
        ),
        ...valuesOf(depth - 1)
          .filter((inner) => inner !== "x")
          .flatMap((inner) => steps.map((step) => step(inner))),
      ];

/**
 * Every value of the space, each once.
 */
const values: readonly MetadataValue[] = [
  ...new Map(valuesOf(4).map((value) => [JSON.stringify(value), value])).values(),
];

/**
 * Every key sequence of up to four of `a`, `b` and the empty name.
 *
 * @param depth - The most keys.
 * @returns The sequences.
 */
const pathsOf = (depth: number): readonly (readonly string[])[] =>
  depth === 0
    ? [[]]
    : [[], ...pathsOf(depth - 1).flatMap((path) => ["a", "b", ""].map((key) => [...path, key]))];

/**
 * Every probe: a path of keys with a string the filter compares.
 */
const probes = [
  ...new Map(
    pathsOf(4).flatMap((path) =>
      ["x", "y"].map((text) => [JSON.stringify([path, text]), { path, text }] as const),
    ),
  ).values(),
];

/**
 * The old service's jsonpath for a probe: every key quoted, the string compared by `==`.
 *
 * @param probe - The probe.
 * @returns The jsonpath.
 */
const jsonPathOf = (probe: (typeof probes)[number]) =>
  `$${probe.path.map((key) => `.${JSON.stringify(key)}`).join("")} ? (@ == ${JSON.stringify(probe.text)})`;

describe("metadataFactsOf", () => {
  it.live("finds a string at a path exactly where PostgreSQL's jsonb_path_exists does", () =>
    Effect.gen(function* filterFinds() {
      const database = yield* Config.String("QTI_PIE_PG_DATABASE");
      const client = yield* migrationClientOf(database);
      yield* Effect.acquireRelease(
        Effect.promise(() => client.connect()),
        () => Effect.promise(() => client.end()),
      );
      const paths = probes.map(jsonPathOf);
      let found = 0;
      for (const value of values) {
        const facts = metadataFactsOf(change, value);
        assert.isTrue(Result.isSuccess(facts), JSON.stringify(value));
        if (Result.isFailure(facts)) {
          continue;
        }
        const rows = new Set(
          facts.success.MetadataString.map((row) =>
            JSON.stringify([Number(row.depth), row.path, row.value]),
          ),
        );
        const oracle = yield* Effect.promise(() =>
          client.query<{ found: boolean }>(
            "SELECT pg_catalog.jsonb_path_exists($1::jsonb, p::jsonpath) AS found FROM pg_catalog.unnest($2::text[]) WITH ORDINALITY AS u(p, n) ORDER BY n",
            [JSON.stringify(value), paths],
          ),
        );
        probes.forEach((probe, k) => {
          const held = rows.has(
            JSON.stringify([probe.path.length, probe.path.join("."), probe.text]),
          );
          const exists = oracle.rows[k]?.found === true;
          found += exists ? 1 : 0;
          assert.strictEqual(
            held,
            exists,
            `${JSON.stringify(value)} at ${jsonPathOf(probe)}: facts ${String(held)}, jsonb_path_exists ${String(exists)}`,
          );
        });
        assert.strictEqual(facts.success.DocumentMetadata[0]?.value, metadataTextOf(value));
      }
      assert.isAbove(found, values.length, "the space reaches strings the filter finds");
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it("refuses U+0000 and an unpaired surrogate as PostgreSQL's jsonb does, and text not in NFC", () => {
    for (const [value, reason] of [
      [{ a: "x\u0000" }, "nul"],
      [{ "\u0000": "x" }, "nul"],
      [["\ud800"], "surrogate"],
      [{ a: { "\udc00": 1 } }, "surrogate"],
      [{ a: "é" }, "nfc"],
      [{ "a.b": "é" }, "nfc"],
    ] as const) {
      const facts = metadataFactsOf(change, value);
      assert.isTrue(Result.isFailure(facts), JSON.stringify(value));
      if (Result.isFailure(facts)) {
        assert.strictEqual(facts.failure.reason, reason);
      }
    }
  });
});

describe("metadataTextOf", () => {
  it("sorts member names by their UTF-16 code units (RFC 8785 §3.2.3)", () => {
    const value = {
      "€": "Euro Sign",
      "\r": "Carriage Return",
      דּ: "Hebrew Letter Dalet With Dagesh",
      "1": "One",
      "😀": "Emoji: Grinning Face",
      "\u0080": "Control",
      ö: "Latin Small Letter O With Diaeresis",
    };
    const order = Object.keys(JSON.parse(metadataTextOf(value)) as object);
    assert.deepStrictEqual(
      [...metadataTextOf(value).matchAll(/"([^"]*)":/gu)].map((match) => match[1]),
      ["\\r", "1", "\u0080", "ö", "€", "😀", "דּ"],
    );
    assert.strictEqual(order.length, 7);
  });

  it("writes RFC 8785 §3.2.4's sample as its canonical text", () => {
    const input: MetadataValue = JSON.parse(
      '{"numbers":[333333333.33333329,1E30,4.50,2e-3,0.000000000000000000000000001],"string":"\\u20ac$\\u000F\\u000aA\'\\u0042\\u0022\\u005c\\\\\\"\\/","literals":[null,true,false]}',
    ) as MetadataValue;
    assert.strictEqual(
      metadataTextOf(input),
      '{"literals":[null,true,false],"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27],"string":"€$\\u000f\\nA\'B\\"\\\\\\\\\\"/"}',
    );
  });
});
