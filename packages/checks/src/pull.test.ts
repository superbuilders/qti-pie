/**
 * A pull admitted (`#checks/pull.ts`): the framing injective, so two subjects whose fields
 * concatenate alike keep two digests; canonical JSON in code point order; the registry version the
 * rules' own; every name and page refusal as data, a gate of a record kept apart among them; every
 * record whose identifier the column cannot hold kept apart, as written, one identifier twice among
 * them; a pull's counts its pages' own; and every unreadable record refused by `record-readable`,
 * never dropped, a custom key's text holding U+0000 among them.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assert, describe, it } from "@effect/vitest";
import * as g from "@bjornpagen/grizzle/schema";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result, Schema } from "effect";
import type { Page, PageRecord, PullName } from "#checks/pull.ts";
import {
  closeOf,
  countedWith,
  loadOf,
  noCounts,
  pullNameOf,
  pullOf,
  registryVersion,
  subjectDigestOf,
  subjectFieldsOf,
} from "#checks/pull.ts";
import type { SubjectRecord } from "#checks/check.ts";
import { canonicalOf, declaredGradeOf, identifierOf, metadataOf, utf8 } from "#checks/check.ts";
import { framed } from "#checks/framing.ts";
import { gateGrades, gateGradeStoreCodes } from "@qti-pie/plate/alpha/mastery-gate";
import { customKeyPlaces, customRecordKeys } from "@qti-pie/plate/alpha/record-keys";
import type { CustomKeyPlace } from "@qti-pie/plate/alpha/record-keys";
import { rulesDigest } from "#checks/registry.generated.ts";

/**
 * A test document of one part with the attributes given, and the part's session control as written
 * (the empty string for none).
 */
const documentOf = (modes: string, control: string): string =>
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="t" title="T"><qti-test-part identifier="p" ${modes}>${control}<qti-assessment-section identifier="s" title="S" visible="false"><qti-assessment-item-ref identifier="i" href="i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * A free part's document.
 */
const free = documentOf('navigation-mode="nonlinear" submission-mode="simultaneous"', "");

/**
 * A forward-only part's document that shuts review, a gate written to neither of a normal test's
 * rules.
 */
const forwardShut = documentOf(
  'navigation-mode="linear" submission-mode="individual"',
  '<qti-item-session-control allow-review="false"/>',
);

/**
 * The pull every page here belongs to, its name read as a host reads it.
 */
const pull: PullName = Result.getOrThrow(
  pullNameOf({ source: 1_700_000_000_000_000n, store: "alphatest" }),
);

/**
 * A page of the records and gates given.
 */
const pageOf = (records: readonly PageRecord[], gates: Page["gates"]): Page => ({
  gates,
  pull,
  records,
});

/**
 * What of a record a case sets beside its identifier and document: its own fields, `{}` where it
 * sets none, and its metadata, none where it sets none.
 */
interface Shape {
  readonly fields?: Readonly<Record<string, Schema.Json>>;
  readonly metadata?: Schema.Json;
}

/**
 * A record at a line as a host reads it: its document's UTF-8, its metadata where it holds any, and
 * its own fields.
 */
const recordOf = (line: bigint, test: string, document: string, shape: Shape): PageRecord => ({
  document: utf8(document),
  fields: shape.fields ?? {},
  line,
  metadata: Option.fromUndefinedOr(shape.metadata),
  test,
});

/**
 * A subject read through the boundary's own reading, for a digest; the test fails where its
 * identifier is no subject's.
 */
const subjectOf = (test: string, document: string | Uint8Array, shape: Shape): SubjectRecord => ({
  document: Schema.is(Schema.String)(document) ? utf8(document) : document,
  fields: shape.fields ?? {},
  metadata: metadataOf(Option.fromUndefinedOr(shape.metadata)),
  test: Option.getOrThrow(identifierOf(test)),
});

/**
 * A digest as hex, for comparing in a test.
 */
const hexOf = (record: SubjectRecord): string =>
  subjectDigestOf(registryVersion, record, Option.none()).toHex();

/**
 * Fields concatenated with no framing.
 */
const concatenated = (fields: readonly Uint8Array[]): string =>
  fields.map((field) => [...field].join(",")).join(",");

describe("the digest's framing", () => {
  it("keeps two digests for two subjects whose fields concatenate to the same bytes", () => {
    const first = subjectOf("ab", "c", {});
    const second = subjectOf("a", "bc", {});

    assert.strictEqual(
      concatenated(subjectFieldsOf(registryVersion, first, Option.none())),
      concatenated(subjectFieldsOf(registryVersion, second, Option.none())),
    );
    assert.notStrictEqual(hexOf(first), hexOf(second));
    assert.notDeepEqual(
      framed(subjectFieldsOf(registryVersion, first, Option.none())),
      framed(subjectFieldsOf(registryVersion, second, Option.none())),
    );
  });

  it("frames two field lists apart where only the field lengths tell them apart", () => {
    const zeros = new Uint8Array(8);

    assert.notDeepEqual(
      framed([utf8("a"), new Uint8Array([...zeros, ...utf8("b")])]),
      framed([new Uint8Array([...utf8("a"), ...zeros]), utf8("b")]),
    );
  });

  it("covers the identifier, the document, the metadata read and the gate", () => {
    const base = hexOf(subjectOf("t", free, { metadata: { notepad: "false" } }));

    assert.notStrictEqual(hexOf(subjectOf("u", free, { metadata: { notepad: "false" } })), base);
    assert.notStrictEqual(
      hexOf(subjectOf("t", `${free} `, { metadata: { notepad: "false" } })),
      base,
    );
    assert.notStrictEqual(hexOf(subjectOf("t", free, { metadata: { notepad: false } })), base);
    assert.notStrictEqual(
      subjectDigestOf(
        registryVersion,
        subjectOf("t", free, { metadata: { notepad: "false" } }),
        Option.some("4"),
      ).toHex(),
      base,
    );
  });

  for (const place of customKeyPlaces) {
    for (const key of customRecordKeys) {
      it(`tells two readings apart by ${place}.${key} alone`, () => {
        const at = (value: string): SubjectRecord =>
          place === "metadata"
            ? subjectOf("t", free, { metadata: { [key]: value } })
            : subjectOf("t", free, { fields: { [key]: value } });

        assert.notStrictEqual(hexOf(at("a")), hexOf(at("b")));
      });
    }
  }

  it("reads only the metadata the registry reads, and no metadata as none of it", () => {
    assert.strictEqual(
      hexOf(subjectOf("t", free, { metadata: { grade: "4", notepad: "false", title: "x" } })),
      hexOf(subjectOf("t", free, { metadata: { notepad: "false" } })),
    );
    assert.strictEqual(
      hexOf(subjectOf("t", free, {})),
      hexOf(subjectOf("t", free, { metadata: {} })),
    );
  });
});

describe("the registry version", () => {
  it("is the rules' own digest, framed and hashed", () => {
    assert.strictEqual(
      registryVersion.toHex(),
      g.Sha256.ofBytes(framed([Uint8Array.from(rulesDigest)])).toHex(),
    );
    assert.lengthOf(rulesDigest, 32);
  });
});

describe("canonical JSON", () => {
  it("orders keys by code point, an astral one after U+E000, which UTF-16 orders before it", () => {
    assert.strictEqual(
      canonicalOf(
        Object.fromEntries<Schema.Json>([
          ["\u{1F600}", 1],
          ["", 2],
          ["a", [true, null]],
        ]),
      ),
      `{"a":[true,null],"":2,"\u{1F600}":1}`,
    );
  });
});

describe("a declared grade", () => {
  it("is metis's name, or the store's code read through plate's table, else none", () => {
    for (const grade of gateGrades) {
      assert.deepStrictEqual(declaredGradeOf(grade), Option.some(grade), `${grade} by its name`);
      assert.deepStrictEqual(
        declaredGradeOf(gateGradeStoreCodes[grade]),
        Option.some(grade),
        `${grade} by its store code`,
      );
    }

    assert.deepStrictEqual(declaredGradeOf("9"), Option.none(), "no grade's name or code");
  });
});

describe("a pull's name, open and done facts", () => {
  it("state what the pull is and the registry this build runs, or refuse its name", () => {
    assert.deepStrictEqual(pullOf({ kind: "plan", name: pull }), {
      Pull: [{ ...pull, kind: "plan", registry: registryVersion }],
    });
    assert.deepStrictEqual(
      pullNameOf({ source: -1n, store: "A b" }),
      Result.fail([
        { code: "store-unadmitted", store: "A b" },
        { code: "source-negative", source: -1n },
      ]),
    );
  });

  it.effect(
    "close on the counts the loaded pages' facts hold, wherever the pages split the records",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every split of five records, three subjects and two kept apart, into two pages",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"counted">(["counted"] as const),
            generator: (source) => source.draw(element([0, 1, 2, 3, 4, 5] as const)),
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "a pull's counts are its pages' subjects and records kept apart, however paged",
            },
            suite: "checks/pull-counts",
          },
          (split, c) =>
            Effect.gen(function* counted() {
              const records = [
                recordOf(0n, "a", free, {}),
                recordOf(1n, "a b", free, {}),
                recordOf(2n, "b", free, {}),
                recordOf(3n, "", free, {}),
                recordOf(4n, "c", free, {}),
              ];
              const counts = yield* Effect.reduce(
                [records.slice(0, split), records.slice(split)],
                () => noCounts,
                (sofar, page) =>
                  Effect.map(loadOf(pageOf(page, [])), (loaded) => {
                    assert.strictEqual(loaded.kind, "admitted");

                    return loaded.kind === "admitted" ? countedWith(sofar, loaded.facts) : sofar;
                  }),
              );

              c.note("counted");
              assert.deepStrictEqual(closeOf(pull, counts), {
                PullDone: [{ ...pull, refused: 2n, tests: 3n }],
              });
            }),
        ),
      ),
  );
});

describe("an identifier the column cannot hold", () => {
  it("is empty, of other characters, or past 256 bytes; 256 of them are held", () => {
    const held = (test: string): Option.Option<string> =>
      Option.map(identifierOf(test), (identifier): string => identifier);

    assert.deepStrictEqual(["", "a b", "é", "x".repeat(257)].map(held), [
      Option.none(),
      Option.none(),
      Option.none(),
      Option.none(),
    ]);
    assert.deepStrictEqual(held("x".repeat(256)), Option.some("x".repeat(256)));
  });
});

/**
 * Identifiers the test column cannot hold, each with the reason `RefusedRecord` computes for it.
 */
const keptApartIdentifiers = [
  { reason: "identifier-empty", test: "" },
  { reason: "identifier-characters", test: "a b" },
  { reason: "identifier-characters", test: "é" },
  { reason: "identifier-too-long", test: "x".repeat(257) },
] as const;

/**
 * A reason `RefusedRecord` computes for an identifier kept apart.
 */
type KeptApartReason = (typeof keptApartIdentifiers)[number]["reason"];

/**
 * Every reason `RefusedRecord` computes.
 */
const keptApartReasons = [
  "identifier-characters",
  "identifier-empty",
  "identifier-too-long",
] as const satisfies readonly KeptApartReason[];

describe("a page refused, as data", () => {
  it.effect(
    "refuses a gate declared of a record kept apart, which is no subject, as a gate without a test",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a gate of grade 4 declared of a record whose identifier the column cannot hold (empty, of other characters, or past 256 bytes), beside a subject",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<KeptApartReason>(keptApartReasons),
            generator: (source) => source.draw(element(keptApartIdentifiers)),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the module's words: a gate is declared of a subject of its page, and a record kept apart is no subject",
            },
            suite: "checks/gate-of-kept-apart",
          },
          ({ reason, test }, c) =>
            Effect.gen(function* gateOfKeptApart() {
              const loaded = yield* loadOf(
                pageOf(
                  [recordOf(0n, test, free, {}), recordOf(1n, "fine", free, {})],
                  [{ grade: "4", test }],
                ),
              );

              c.note(reason);
              assert.deepStrictEqual(loaded, {
                kind: "refused",
                reasons: [{ code: "gate-without-test", test }],
              });
            }),
        ),
      ),
  );

  it.effect(
    "names a negative or repeated line, an identifier holding NUL or no Unicode, a repeated test or gate, a gate without a test and an unknown grade",
    () =>
      Effect.gen(function* refused() {
        assert.deepStrictEqual(
          yield* loadOf(
            pageOf(
              [
                recordOf(0n, "a", free, {}),
                recordOf(0n, "a", free, {}),
                recordOf(-1n, "b", free, {}),
                recordOf(3n, "n\u0000", free, {}),
                recordOf(4n, "s\uD800", free, {}),
              ],
              [
                { grade: "4", test: "a" },
                { grade: "5", test: "a" },
                { grade: "4", test: "ghost" },
                { grade: "9", test: "b" },
              ],
            ),
          ),
          {
            kind: "refused",
            reasons: [
              { code: "line-negative", line: -1n },
              { code: "identifier-holds-nul", line: 3n },
              { code: "identifier-not-unicode", line: 4n },
              { code: "duplicate-line", line: 0n },
              { code: "duplicate-test", test: "a" },
              { code: "duplicate-gate", test: "a" },
              { code: "gate-without-test", test: "ghost" },
              { code: "gate-grade-unknown", grade: "9", test: "b" },
            ],
          },
        );
      }),
  );
});

describe("a page's facts", () => {
  it.effect("keep apart every record whose identifier the column cannot hold, as written", () =>
    Effect.gen(function* keptApart() {
      const loaded = yield* loadOf(
        pageOf(
          [
            recordOf(0n, "", free, {}),
            recordOf(1n, "a b", free, {}),
            recordOf(2n, "x".repeat(257), free, {}),
            recordOf(3n, "fine", free, {}),
          ],
          [],
        ),
      );

      assert.strictEqual(loaded.kind, "admitted");
      if (loaded.kind !== "admitted") {
        return;
      }

      assert.deepStrictEqual(loaded.facts.RefusedRecord, [
        { identifier: "", line: 0n, source: pull.source, store: pull.store },
        { identifier: "a b", line: 1n, source: pull.source, store: pull.store },
        { identifier: "x".repeat(257), line: 2n, source: pull.source, store: pull.store },
      ]);
      assert.deepStrictEqual(
        loaded.facts.Subject.map(({ test }) => test),
        ["fine"],
      );
    }),
  );

  it.effect(
    "keep apart two records of one identifier the column cannot hold, each at its line, the page admitted",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "two records of one identifier the column cannot hold (empty, of other characters, or past 256 bytes), at lines 0 and 1, beside a subject",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<KeptApartReason>(keptApartReasons),
            generator: (source) => source.draw(element(keptApartIdentifiers)),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the module's words: a record the boundary cannot read is no refusal of its page, and RefusedRecord is keyed by its place (store, source, line)",
            },
            suite: "checks/kept-apart-twice",
          },
          ({ reason, test }, c) =>
            Effect.gen(function* keptApartTwice() {
              const loaded = yield* loadOf(
                pageOf(
                  [
                    recordOf(0n, test, free, {}),
                    recordOf(1n, test, free, {}),
                    recordOf(2n, "fine", free, {}),
                  ],
                  [],
                ),
              );

              c.note(reason);
              assert.deepStrictEqual(
                loaded.kind === "admitted"
                  ? Option.some({
                      kept: loaded.facts.RefusedRecord,
                      subjects: loaded.facts.Subject.map((subject): string => subject.test),
                    })
                  : Option.none(),
                Option.some({
                  kept: [
                    { identifier: test, line: 0n, source: pull.source, store: pull.store },
                    { identifier: test, line: 1n, source: pull.source, store: pull.store },
                  ],
                  subjects: ["fine"],
                }),
              );
            }),
        ),
      ),
  );

  it.effect(
    "refuse by record-readable a record whose custom key is a text holding U+0000, and no why quotes it",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each custom key in each place, a text holding U+0000 alone, inside or at its end",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<CustomKeyPlace>(customKeyPlaces),
            generator: (source) => ({
              key: source.draw(element(customRecordKeys)),
              place: source.draw(element(customKeyPlaces)),
              text: source.draw(element(["\u0000", "a\u0000b", "end\u0000"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "PostgreSQL 8.3 Character Types: the character with code zero (sometimes called NUL) cannot be stored, so no Refusal's why holds it",
            },
            suite: "checks/custom-key-nul",
          },
          ({ key, place, text }, c) =>
            Effect.gen(function* nulKey() {
              const loaded = yield* loadOf(
                pageOf(
                  [
                    recordOf(
                      0n,
                      "t",
                      free,
                      place === "metadata"
                        ? { metadata: { [key]: text } }
                        : { fields: { [key]: text } },
                    ),
                  ],
                  [],
                ),
              );

              c.note(place);
              assert.deepStrictEqual(
                loaded.kind === "admitted"
                  ? Option.some({
                      quoted: loaded.facts.Refusal.flatMap(({ why }): readonly string[] =>
                        why.includes("\u0000") ? [why] : [],
                      ),
                      ran: loaded.facts.Ran.map(({ check }): string => check),
                      rows: loaded.facts.Refusal.map(({ check, code, path }): readonly string[] => [
                        check,
                        code,
                        path,
                      ]),
                    })
                  : Option.none(),
                Option.some({
                  quoted: [],
                  ran: ["record-readable"],
                  rows: [["record-readable", "custom-key-holds-nul", `${place}.${key}`]],
                }),
              );
            }),
        ),
      ),
  );

  it.effect("refuse every unreadable record by record-readable alone, never dropping it", () =>
    Effect.gen(function* unreadable() {
      const loaded = yield* loadOf(
        pageOf(
          [
            recordOf(0n, "broken", "<qti-assessment-test", {}),
            recordOf(1n, "listed", free, { metadata: [1] }),
          ],
          [],
        ),
      );

      assert.strictEqual(loaded.kind, "admitted");
      if (loaded.kind !== "admitted") {
        return;
      }

      assert.deepStrictEqual(
        loaded.facts.Ran.map(({ check }) => check),
        ["record-readable", "record-readable"],
      );
      assert.deepStrictEqual(
        loaded.facts.Refusal.map(({ check, code, path }) => [check, code, path]),
        [
          ["record-readable", "document-unreadable", ""],
          ["record-readable", "metadata-not-object", "metadata"],
        ],
      );
      assert.deepStrictEqual(
        loaded.facts.Subject.map(({ test }) => test),
        ["broken", "listed"],
      );
    }),
  );

  it.effect(
    "run plate's checks on a readable record, gated by its declared grade read as metis's name",
    () =>
      Effect.gen(function* readable() {
        const loaded = yield* loadOf(
          pageOf(
            [
              recordOf(0n, "gate", forwardShut, { metadata: { navigation: "navigation-mode" } }),
              recordOf(1n, "plain", free, { fields: { toolsEnabled: ["calculator"] } }),
            ],
            [{ grade: "0", test: "gate" }],
          ),
        );

        assert.strictEqual(loaded.kind, "admitted");
        if (loaded.kind !== "admitted") {
          return;
        }

        assert.deepStrictEqual(
          loaded.facts.SubjectGate.map(({ grade }) => grade),
          ["K"],
        );
        assert.deepStrictEqual(
          [
            ...loaded.facts.Subject.map(({ registry }) => registry.toHex()),
            ...loaded.facts.PullTest.map(({ source, store }) => `${store} ${String(source)}`),
          ],
          [
            registryVersion.toHex(),
            registryVersion.toHex(),
            `${pull.store} ${String(pull.source)}`,
            `${pull.store} ${String(pull.source)}`,
          ],
        );
        assert.deepStrictEqual(
          loaded.facts.Refusal.map(({ check, code, path }) => [check, code, path]),
          [
            ["record-no-custom-keys", "custom-key-present", "metadata.navigation"],
            ["gate-part-modes", "modes-not-normal", "qti-test-part[0]"],
            ["gate-allow-review", "review-denied", "qti-test-part[0]"],
            ["record-no-custom-keys", "custom-key-present", "record.toolsEnabled"],
          ],
        );
      }),
  );
});

/**
 * A JSON value with every object's keys written in reverse order, the value itself unchanged.
 *
 * @param value - The value.
 * @returns The same value, its keys reversed at every depth.
 */
const reversedKeys = (value: Schema.Json): Schema.Json => {
  if (Schema.is(Schema.Array(Schema.Json))(value)) {
    return value.map(reversedKeys);
  }

  return value !== null && Schema.is(Schema.Record(Schema.String, Schema.Json))(value)
    ? Object.fromEntries(
        Object.entries(value)
          .toReversed()
          .map(([key, member]) => [key, reversedKeys(member)] as const),
      )
    : value;
};

describe("a subject's digest", () => {
  it.effect(
    "decides its rows: two records whose custom keys hold one JSON value, its keys written in another order, are one subject refused alike",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each custom key in each place, holding an object, a nested object or an array of an object, its keys written in order and reversed",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<CustomKeyPlace>(customKeyPlaces),
            generator: (source) => ({
              key: source.draw(element(customRecordKeys)),
              place: source.draw(element(customKeyPlaces)),
              value: source.draw(
                element([
                  { a: 1, b: 2 },
                  { calculator: { basic: false, scientific: true }, ruler: "cm" },
                  [{ y: [1, 2], z: null }],
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "Refusal's key (digest, check, code, path): a digest keys one subject, so one digest's rows are one set",
            },
            suite: "checks/digest-decides-rows",
          },
          ({ key, place, value }, c) =>
            Effect.gen(function* oneSubject() {
              const factsOf = (held: Schema.Json) =>
                Effect.map(
                  loadOf(
                    pageOf(
                      [
                        recordOf(
                          0n,
                          "t",
                          free,
                          place === "metadata"
                            ? { metadata: { [key]: held } }
                            : { fields: { [key]: held } },
                        ),
                      ],
                      [],
                    ),
                  ),
                  (loaded) =>
                    loaded.kind === "admitted" ? Option.some(loaded.facts) : Option.none(),
                );
              const first = Option.getOrThrow(yield* factsOf(value));
              const second = Option.getOrThrow(yield* factsOf(reversedKeys(value)));

              c.note(place);
              assert.deepStrictEqual(
                second.Subject.map(({ digest }) => digest.toHex()),
                first.Subject.map(({ digest }) => digest.toHex()),
              );
              assert.deepStrictEqual(
                second.Refusal.map(({ check, code, path, why }) => ({ check, code, path, why })),
                first.Refusal.map(({ check, code, path, why }) => ({ check, code, path, why })),
              );
            }),
        ),
      ),
  );
});

/**
 * The begins a served file states for its logins' calls, and whether it states SERIALIZABLE
 * anywhere: a write and a read each begin READ COMMITTED, the read READ ONLY, and a snapshot read
 * REPEATABLE READ; no statement of the file asks for SERIALIZABLE.
 */
const ServedSession = Schema.fromJsonString(
  Schema.Struct({
    session: Schema.Struct({
      begin: Schema.Struct({ read: Schema.String, snapshot: Schema.String, write: Schema.String }),
    }),
  }),
);

/**
 * Whether a served file runs every call READ COMMITTED: its write and read begins are, its snapshot
 * read is REPEATABLE READ, and it states SERIALIZABLE nowhere.
 *
 * @param text - The served file's text.
 * @returns Whether it does.
 */
const readCommitted = (text: string): boolean => {
  const { begin } = Schema.decodeUnknownSync(ServedSession)(text).session;

  return (
    begin.write === "BEGIN ISOLATION LEVEL READ COMMITTED" &&
    begin.read === "BEGIN ISOLATION LEVEL READ COMMITTED READ ONLY" &&
    begin.snapshot === "BEGIN ISOLATION LEVEL REPEATABLE READ" &&
    !text.includes("SERIALIZABLE")
  );
};

describe("the loader and reader logins", () => {
  it.effect(
    "run every call READ COMMITTED, as their served files state, and a SERIALIZABLE write is no such file: both logins",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each login of the Checks installation, check_loader and check_reader, by its committed served file",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"read committed">(["read committed"] as const),
            generator: (source) => source.draw(element(["check_loader", "check_reader"] as const)),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the RC flip (grizzle 6efc4282): every role of a login whose laws a key or a foreign key implies runs READ COMMITTED",
            },
            suite: "checks/served-isolation",
          },
          (login, c) =>
            Effect.sync(() => {
              const text = readFileSync(
                fileURLToPath(import.meta.resolve(`#migrations/checks/served/${login}.json`)),
                "utf8",
              );

              c.note("read committed");
              assert.isTrue(readCommitted(text), `${login}: its served begins`);
              assert.isFalse(
                readCommitted(
                  text.replace(
                    '"write":"BEGIN ISOLATION LEVEL READ COMMITTED"',
                    '"write":"BEGIN ISOLATION LEVEL SERIALIZABLE"',
                  ),
                ),
                `${login}: the same file with its writes SERIALIZABLE is refused (the kill)`,
              );
            }),
        ),
      ),
  );
});
