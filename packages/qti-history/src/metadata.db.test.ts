/**
 * A change's metadata facts (`metadataFactsOf` of `#qti-history/metadata.ts`) against their
 * oracles.
 *
 * - **The strings a list filter finds**: PostgreSQL's own `jsonb_path_exists`, the old service's
 *   filter (beyond-qti-2 `src/db/list-predicates.ts` `jsonPredicate`, lax mode, `$."k1"…."kn" ? (@
 *   == "v")`), over the value's JSON text in NFC, as the store holds the strings a filter finds
 *   (fate metadata-nfc-at-write): over every value built from `x` or a decomposed `é` by up to four
 *   of seven steps (wrapped in an array of one or of two, or as the member of an object under `a`,
 *   `b`, the empty name or `a.b`, or beside a second member), and every path of up to four keys of
 *   `a`, `b` and the empty name with each of `x`, `y` and `é`, the filter finds the string at the
 *   path exactly where the facts hold a row of that path, depth and string.
 * - **The canonical text**: RFC 8785's own examples (§3.2.3's sort of member names by UTF-16 code
 *   units and §3.2.4's whole value).
 * - **A value the store cannot hold** is refused, where PostgreSQL's `jsonb` refuses it (U+0000, an
 *   unpaired surrogate). A value is stored as sent, in any normal form
 *   (`#qti-history/metadata.test.ts`).
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileDatabase, migrationClientOf } from "@qti-pie/qti/test/file-database.ts";
import { bounded } from "@qti-pie/qti/test/deadline.ts";
import { regex } from "arkregex";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Result } from "effect";
import type { MetadataValue } from "#qti-history/metadata.ts";
import { metadataFactsOf, metadataTextOf } from "#qti-history/metadata.ts";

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
const steps = dictionary<(value: MetadataValue) => MetadataValue>([
  (value) => [value],
  (value) => [value, "y"],
  ...names.map((name) => (value: MetadataValue) => ({ [name]: value })),
  (value) => ({ a: value, b: "y" }),
]);

/**
 * Every value built from the string `x`, or `é` decomposed (`e` and a combining acute, not in NFC,
 * which the store holds as its NFC), by up to four steps, each step any of {@link steps}.
 */
const valueSpace: Gen<MetadataValue> = (source) => {
  let value: MetadataValue = source.draw(word(dictionary(["x", "e\u0301"])));
  for (let step = source.draw(int(0, 4)); step > 0; step -= 1) {
    value = source.draw(word(steps))(value);
  }

  return value;
};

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
const probes: readonly { readonly path: readonly string[]; readonly text: string }[] = [
  ...new Map(
    pathsOf(4).flatMap((path) =>
      ["x", "y", "\u00e9"].map((text) => [JSON.stringify([path, text]), { path, text }] as const),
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

/**
 * Each text the store cannot hold, with the reason a refusal names: U+0000, a lone surrogate of
 * either half.
 */
const faults = dictionary<readonly [string, "nul" | "surrogate"]>([
  ["x\u0000", "nul"],
  ["\ud800", "surrogate"],
  ["\udc00", "surrogate"],
]);

/**
 * Where a value holds a text: a member's value, a member's name, an array's element, a nested
 * member's name, and the value of a dotted name.
 */
const placements = dictionary<(text: string) => MetadataValue>([
  (text) => ({ a: text }),
  (text) => ({ [text]: "x" }),
  (text) => [text],
  (text) => ({ a: { [text]: 1 } }),
  (text) => ({ "a.b": text }),
]);

/**
 * Every refused value: each fault at each placement, with the fault's reason.
 */
const refusedSpace: Gen<readonly [MetadataValue, "nul" | "surrogate"]> = (source) => {
  const [text, reason] = source.draw(word(faults));

  return [source.draw(word(placements))(text), reason];
};

describe("metadataFactsOf", () => {
  it.live("finds a string at a path exactly where PostgreSQL's jsonb_path_exists does", (ctx) =>
    Effect.gen(function* filterFinds() {
      const database = yield* fileDatabase("metadata");
      const client = yield* migrationClientOf(database);
      yield* Effect.acquireRelease(
        Effect.promise(() => client.connect()),
        () => Effect.promise(() => client.end()),
      );
      const paths = probes.map(jsonPathOf);
      yield* searched(
        ctx,
        exhaust(
          {
            box: "every value built from x or a decomposed é by up to four steps (wrapped in an array of one or of two, the member of an object under a, b, the empty name or a.b, or beside a second member), each against every path of up to four keys of a, b and the empty name with each of x, y and é",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"found" | "missed">(["found", "missed"]),
            generator: valueSpace,
            literal: (value) => JSON.stringify(value),
            oracle: {
              kind: "postgresql",
              name: "jsonb_path_exists in lax mode, the old service's list filter, over the value's JSON text in NFC",
            },
            suite: "timeback/metadata/filter",
          },
          (value, c) =>
            Effect.gen(function* filterCase() {
              const facts = metadataFactsOf(change, value);
              assert.isTrue(Result.isSuccess(facts), JSON.stringify(value));
              if (Result.isFailure(facts)) {
                return;
              }
              const rows = new Set(
                facts.success.MetadataString.map((row) =>
                  JSON.stringify([Number(row.depth), row.path, row.value]),
                ),
              );
              const oracle = yield* Effect.promise(() =>
                client.query<{ found: boolean }>(
                  "SELECT pg_catalog.jsonb_path_exists($1::jsonb, p::jsonpath) AS found FROM pg_catalog.unnest($2::text[]) WITH ORDINALITY AS u(p, n) ORDER BY n",
                  [JSON.stringify(value).normalize("NFC"), paths],
                ),
              );
              probes.forEach((probe, k) => {
                const held = rows.has(
                  JSON.stringify([probe.path.length, probe.path.join("."), probe.text]),
                );
                const exists = oracle.rows[k]?.found === true;
                c.note(exists ? "found" : "missed");
                assert.strictEqual(
                  held,
                  exists,
                  `${JSON.stringify(value)} at ${jsonPathOf(probe)}: facts ${String(held)}, jsonb_path_exists ${String(exists)}`,
                );
              });
              const text = facts.success.DocumentMetadata[0]?.value ?? "";
              assert.strictEqual(text, metadataTextOf(value));
              assert.deepStrictEqual(JSON.parse(text), value, `${text} reads back as sent`);
            }),
        ),
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.effect("refuses U+0000 and an unpaired surrogate as PostgreSQL's jsonb does", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "U+0000 and a lone high or low surrogate, each as a member's value, a member's name, an array's element, a nested member's name and the value of a dotted name",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"nul" | "surrogate">(["nul", "surrogate"]),
          generator: refusedSpace,
          literal: ([value]) => JSON.stringify(value),
          oracle: {
            kind: "specification",
            name: "PostgreSQL's jsonb input (no U+0000, no unpaired surrogate)",
          },
          suite: "timeback/metadata/refused",
        },
        ([value, reason], c) =>
          Effect.sync(() => {
            c.note(reason);
            const facts = metadataFactsOf(change, value);
            assert.isTrue(Result.isFailure(facts), JSON.stringify(value));
            if (Result.isFailure(facts)) {
              assert.strictEqual(
                facts.failure._tag === "MetadataRefused"
                  ? facts.failure.reason
                  : facts.failure._tag,
                reason,
                JSON.stringify(value),
              );
            }
          }),
      ),
    ),
  );
});

/**
 * Whether a parsed JSON value is one a metadata value is.
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isMetadataValue = (value: unknown): value is MetadataValue =>
  value === null ||
  typeof value === "boolean" ||
  typeof value === "number" ||
  typeof value === "string" ||
  (Array.isArray(value) && value.every(isMetadataValue)) ||
  (typeof value === "object" && Object.values(value).every(isMetadataValue));

/**
 * A member's name as a canonical text writes it, before its colon.
 */
const memberName = regex('"([^"]*)":', "gu");

describe("metadataTextOf", () => {
  it("sorts member names by their UTF-16 code units (RFC 8785 §3.2.3), a name in no NFC escaped", () => {
    const value = Object.fromEntries([
      ["€", "Euro Sign"],
      ["\r", "Carriage Return"],
      ["\ufb33", "Hebrew Letter Dalet With Dagesh"],
      ["1", "One"],
      ["😀", "Emoji: Grinning Face"],
      ["\u0080", "Control"],
      ["ö", "Latin Small Letter O With Diaeresis"],
    ]);
    assert.deepStrictEqual(
      [...metadataTextOf(value).matchAll(memberName)].map((match) => match[1]),
      ["\\r", "1", "\u0080", "ö", "€", "😀", "\\ufb33"],
    );
  });

  it("writes RFC 8785 §3.2.4's sample as its canonical text", () => {
    const input: unknown = JSON.parse(
      '{"numbers":[333333333.33333329,1E30,4.50,2e-3,0.000000000000000000000000001],"string":"\\u20ac$\\u000F\\u000aA\'\\u0042\\u0022\\u005c\\\\\\"\\/","literals":[null,true,false]}',
    );
    assert.isTrue(isMetadataValue(input));
    assert.strictEqual(
      metadataTextOf(isMetadataValue(input) ? input : null),
      '{"literals":[null,true,false],"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27],"string":"€$\\u000f\\nA\'B\\"\\\\\\\\\\"/"}',
    );
  });
});
