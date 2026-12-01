/**
 * A pull admitted (`#checks/pull.ts`): the framing injective, so two subjects whose fields
 * concatenate alike keep two digests; canonical JSON in code point order; the registry version the
 * rules' own; every name and page refusal as data; every record whose identifier the column cannot
 * hold kept apart by its identifier's raw SHA-256; and every unreadable record refused by
 * `record-readable`, never dropped.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import * as g from "@bjornpagen/grizzle";
import type { Schema } from "effect";
import { Effect, Option } from "effect";
import type { Page, PageRecord } from "#checks/pull.ts";
import {
  closeOf,
  loadOf,
  pullOf,
  registryVersion,
  subjectDigestOf,
  subjectFieldsOf,
} from "#checks/pull.ts";
import { canonicalOf, declaredGradeOf, identifierRefusalOf } from "#checks/check.ts";
import { framed } from "#checks/framing.ts";
import { customKeyPlaces, customRecordKeys } from "@qti-pie/plate/alpha/record-keys";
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
 * The pull every page here belongs to.
 */
const pull = { source: 1_700_000_000_000_000n, store: "alphatest" } as const;

/**
 * A page of the records and gates given.
 */
const pageOf = (records: readonly PageRecord[], gates: Page["gates"]): Page => ({
  gates,
  pull,
  records,
});

/**
 * A digest as hex, for comparing in a test.
 */
const hexOf = (record: Pick<PageRecord, "document" | "fields" | "metadata" | "test">): string =>
  subjectDigestOf(registryVersion, record, Option.none()).toHex();

/**
 * Fields concatenated with no framing.
 */
const concatenated = (fields: readonly Uint8Array[]): string =>
  fields.map((field) => [...field].join(",")).join(",");

describe("the digest's framing", () => {
  it("keeps two digests for two subjects whose fields concatenate to the same bytes", () => {
    const first = { document: "c", fields: {}, test: "ab" } as const;
    const second = { document: "bc", fields: {}, test: "a" } as const;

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

  it("keeps two digests where only the field lengths tell the subjects apart", () => {
    const zeros = new Uint8Array(8);
    const document = new Uint8Array([...zeros, ...new TextEncoder().encode("b")]);

    assert.notStrictEqual(
      hexOf({ document, fields: {}, test: "a" }),
      hexOf({ document: "b", fields: {}, test: `a${"\u0000".repeat(8)}` }),
    );
  });

  it("covers the identifier, the document, the metadata read and the gate", () => {
    const base = hexOf({ document: free, fields: {}, metadata: { notepad: "false" }, test: "t" });

    assert.notStrictEqual(
      hexOf({ document: free, fields: {}, metadata: { notepad: "false" }, test: "u" }),
      base,
    );
    assert.notStrictEqual(
      hexOf({ document: `${free} `, fields: {}, metadata: { notepad: "false" }, test: "t" }),
      base,
    );
    assert.notStrictEqual(
      hexOf({ document: free, fields: {}, metadata: { notepad: false }, test: "t" }),
      base,
    );
    assert.notStrictEqual(
      subjectDigestOf(
        registryVersion,
        { document: free, fields: {}, metadata: { notepad: "false" }, test: "t" },
        Option.some("4"),
      ).toHex(),
      base,
    );
  });

  for (const place of customKeyPlaces) {
    for (const key of customRecordKeys) {
      it(`tells two readings apart by ${place}.${key} alone`, () => {
        const at = (value: string): Pick<PageRecord, "document" | "fields" | "metadata" | "test"> =>
          place === "metadata"
            ? { document: free, fields: {}, metadata: { [key]: value }, test: "t" }
            : { document: free, fields: { [key]: value }, test: "t" };

        assert.notStrictEqual(hexOf(at("a")), hexOf(at("b")));
      });
    }
  }

  it("reads only the metadata the registry reads, no metadata as none of it, a string as its UTF-8", () => {
    assert.strictEqual(
      hexOf({
        document: free,
        fields: {},
        metadata: { grade: "4", notepad: "false", title: "x" },
        test: "t",
      }),
      hexOf({ document: free, fields: {}, metadata: { notepad: "false" }, test: "t" }),
    );
    assert.strictEqual(
      hexOf({ document: free, fields: {}, test: "t" }),
      hexOf({ document: free, fields: {}, metadata: {}, test: "t" }),
    );
    assert.strictEqual(
      hexOf({ document: free, fields: {}, test: "t" }),
      hexOf({ document: new TextEncoder().encode(free), fields: {}, test: "t" }),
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
    assert.strictEqual(declaredGradeOf("K"), "K");
    assert.strictEqual(declaredGradeOf("0"), "K");
    assert.strictEqual(declaredGradeOf("4"), "4");
    assert.isUndefined(declaredGradeOf("9"));
  });
});

describe("a pull's open and done facts", () => {
  it("state what the pull is and the registry this build runs, or refuse its name", () => {
    assert.deepStrictEqual(pullOf({ ...pull, kind: "plan" }), {
      facts: {
        Pull: [{ ...pull, kind: "plan", registry: registryVersion }],
      },
      kind: "admitted",
    });
    assert.deepStrictEqual(closeOf(pull, { refused: 2n, tests: 5n }), {
      facts: { PullDone: [{ ...pull, refused: 2n, tests: 5n }] },
      kind: "admitted",
    });
    assert.deepStrictEqual(closeOf(pull, { refused: 0n, tests: -1n }), {
      kind: "refused",
      reasons: [{ code: "count-negative", count: -1n }],
    });
    assert.deepStrictEqual(pullOf({ kind: "whole-reading", source: -1n, store: "A b" }), {
      kind: "refused",
      reasons: [
        { code: "store-unadmitted", store: "A b" },
        { code: "source-negative", source: -1n },
      ],
    });
  });
});

describe("an identifier the column cannot hold", () => {
  it("is empty, of other characters, or past 256 bytes; 256 of them are held", () => {
    assert.strictEqual(identifierRefusalOf(""), "identifier-empty");
    assert.strictEqual(identifierRefusalOf("a b"), "identifier-characters");
    assert.strictEqual(identifierRefusalOf("é"), "identifier-characters");
    assert.strictEqual(identifierRefusalOf("x".repeat(257)), "identifier-too-long");
    assert.isUndefined(identifierRefusalOf("x".repeat(256)));
  });
});

describe("a page refused, as data", () => {
  it.effect(
    "names a negative or repeated line, an identifier holding NUL or no Unicode, a repeated test or gate, a gate without a test and an unknown grade",
    () =>
      Effect.gen(function* refused() {
        assert.deepStrictEqual(
          yield* loadOf(
            pageOf(
              [
                { document: free, fields: {}, line: 0n, test: "a" },
                { document: free, fields: {}, line: 0n, test: "a" },
                { document: free, fields: {}, line: -1n, test: "b" },
                { document: free, fields: {}, line: 3n, test: "n\u0000" },
                { document: free, fields: {}, line: 4n, test: "s\uD800" },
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
            { document: free, fields: {}, line: 0n, test: "" },
            { document: free, fields: {}, line: 1n, test: "a b" },
            { document: free, fields: {}, line: 2n, test: "x".repeat(257) },
            { document: free, fields: {}, line: 3n, test: "fine" },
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

  it.effect("refuse every unreadable record by record-readable alone, never dropping it", () =>
    Effect.gen(function* unreadable() {
      const loaded = yield* loadOf(
        pageOf(
          [
            { document: "<qti-assessment-test", fields: {}, line: 0n, test: "broken" },
            { document: free, fields: {}, line: 1n, metadata: [1], test: "listed" },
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
              {
                document: forwardShut,
                fields: {},
                line: 0n,
                metadata: { navigation: "navigation-mode" },
                test: "gate",
              },
              {
                document: free,
                fields: { toolsEnabled: ["calculator"] },
                line: 1n,
                test: "plain",
              },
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

describe("the loader login", () => {
  it.todo(
    "pending RCFLIP: runs read committed, as its served workload states (at grizzle f85914b2 the tally laws place it under SERIALIZABLE)",
  );
});
