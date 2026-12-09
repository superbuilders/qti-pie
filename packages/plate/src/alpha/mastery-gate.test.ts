/**
 * Alpha's gate rules (`#plate/alpha/mastery-gate.ts`) and the check registry
 * (`#plate/alpha/checks.ts`) over parsed test documents and record keys: a normal test's modes for
 * every grade, the review in force for every item, the record's two settings, and the rows a
 * subject's checks write, with every row keyed by its check, code and path.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { boxHolds } from "#plate/test/box.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import type { CheckSubject } from "#plate/alpha/checks.ts";
import {
  checkCodes,
  checkIds,
  checkRowsOf,
  checksRunOn,
  recordReadableRowOf,
} from "#plate/alpha/checks.ts";
import type { CustomRecordKey, RecordCustomKeys, StoredValue } from "#plate/alpha/record-keys.ts";
import { customKeyPlaces, customRecordKeys } from "#plate/alpha/record-keys.ts";
import {
  gateAllowReviewRefusalsOf,
  gateGradeOfStoreCode,
  gateGrades,
  gateGradeStoreCodes,
  gatePartModes,
  gatePartModesRefusalsOf,
} from "#plate/alpha/mastery-gate.ts";
import { partModesOf } from "#plate/alpha/test-part-modes.ts";

/**
 * A part's attributes, forward only.
 */
const linear = 'navigation-mode="linear" submission-mode="individual"';

/**
 * A part's attributes, free within the part.
 */
const free = 'navigation-mode="nonlinear" submission-mode="simultaneous"';

/**
 * A session control that turns review on, as metis writes every gate.
 */
const reviewOn = '<qti-item-session-control allow-review="true"/>';

/**
 * An item reference, with an optional session control of its own.
 */
const refUnder = (identifier: string, control: string): string =>
  `<qti-assessment-item-ref identifier="${identifier}" href="items/${identifier}.xml">${control}</qti-assessment-item-ref>`;

/**
 * An item reference with no session control.
 */
const ref = (identifier: string): string => refUnder(identifier, "");

/**
 * A section holding the content, with an optional session control first.
 */
const sectionUnder = (identifier: string, content: string, control: string): string =>
  `<qti-assessment-section identifier="${identifier}" title="S" visible="false">${control}${content}</qti-assessment-section>`;

/**
 * A section holding the content, with no session control.
 */
const section = (identifier: string, content: string): string =>
  sectionUnder(identifier, content, "");

/**
 * A part holding the content, with an optional session control first.
 */
const partUnder = (identifier: string, modes: string, content: string, control: string): string =>
  `<qti-test-part identifier="${identifier}" ${modes}>${control}${content}</qti-test-part>`;

/**
 * A part holding the content, with no session control.
 */
const part = (identifier: string, modes: string, content: string): string =>
  partUnder(identifier, modes, content, "");

/**
 * A test document holding the parts, parsed by crust.
 */
const testDocument = (...parts: readonly string[]): Element =>
  Effect.runSync(
    readXml(
      new TextEncoder().encode(
        `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="t" title="T">${parts.join("")}</qti-assessment-test>`,
      ),
    ),
  ).root;

/**
 * A string stored.
 */
const text = (value: string) => ({ kind: "text", text: value }) as const;

/**
 * A key the record leaves out.
 */
const absent = { kind: "absent" } as const;

/**
 * No custom key, at one place.
 */
const noKeys: Readonly<Record<CustomRecordKey, StoredValue>> = {
  navigation: absent,
  notepad: absent,
  resume: absent,
  toolsEnabled: absent,
};

/**
 * A record with no custom key anywhere.
 */
const unstated: RecordCustomKeys = { metadata: noKeys, record: noKeys };

/**
 * A gate's record as the contract has it: no custom key.
 */
const gateRecord = unstated;

/**
 * A subject, an ordinary test of one free part unless the overrides say otherwise.
 */
const subject = (overrides: Partial<CheckSubject>): CheckSubject => ({
  gate: undefined,
  keys: unstated,
  root: testDocument(part("p", free, section("s", ref("i1")))),
  test: "t",
  ...overrides,
});

/**
 * A session control stating allow-review as written.
 */
const review = (written: string): string => `<qti-item-session-control allow-review="${written}"/>`;

/**
 * The codes and paths of a gate document's review rows.
 */
const reviewRefusalsOf = (root: Element): readonly (readonly [string, string])[] =>
  checkRowsOf(subject({ gate: { grade: "1" }, keys: gateRecord, root }))
    .filter((row) => row.check === "gate-allow-review")
    .map(({ code, path }) => [code, path]);

/**
 * A one-item test whose part states allow-review as written.
 */
const under = (written: string): Element =>
  testDocument(partUnder("p", free, section("s", ref("i1")), review(written)));

describe("a gate's modes", () => {
  it("serves every grade one pair, a normal test's: free within the part, submitted whole, one of Alpha's two", () => {
    assert.deepStrictEqual(gatePartModes, {
      navigationMode: "nonlinear",
      submissionMode: "simultaneous",
    });
    assert.isTrue(partModesOf(gatePartModes.navigationMode, gatePartModes.submissionMode).admitted);
  });

  it("names each grade by one store code, Kindergarten's 0, and reads each code back", () => {
    for (const grade of gateGrades) {
      assert.strictEqual(gateGradeOfStoreCode(gateGradeStoreCodes[grade]), grade);
    }

    assert.strictEqual(gateGradeStoreCodes.K, "0");
    assert.isUndefined(gateGradeOfStoreCode("K"));
    assert.isUndefined(gateGradeOfStoreCode("9"));
  });

  it("admits a free part and refuses a forward-only one", () => {
    assert.deepStrictEqual(
      gatePartModesRefusalsOf(testDocument(part("free", free, section("s", ref("i1"))))),
      [],
    );
    assert.deepStrictEqual(
      gatePartModesRefusalsOf(testDocument(part("forward", linear, section("s", ref("i1"))))),
      [
        {
          code: "modes-not-normal",
          identifier: "forward",
          modes: { navigationMode: "linear", submissionMode: "individual" },
          position: 0,
          rule: "gate-part-modes",
        },
      ],
    );
  });

  it("holds a gate of every grade, Kindergarten to Grade 8, to the one pair", () => {
    const forward = testDocument(partUnder("p", linear, section("s", ref("i1")), reviewOn));
    const normal = testDocument(partUnder("p", free, section("s", ref("i1")), reviewOn));

    for (const grade of gateGrades) {
      const rowsOf = (root: Element) =>
        checkRowsOf(subject({ gate: { grade }, keys: gateRecord, root })).map(
          ({ check, code, path }) => [check, code, path],
        );

      assert.deepStrictEqual(rowsOf(normal), [], grade);
      assert.deepStrictEqual(
        rowsOf(forward),
        [["gate-part-modes", "modes-not-normal", "qti-test-part[0]"]],
        grade,
      );
    }
  });

  it("leaves a part the subset law refuses to that law, so one fault is one refusal", () => {
    const root = testDocument(
      part("no-calculator", free, section("a", ref("i1"))),
      part("calculator", 'navigation-mode="nonlinear"', section("b", ref("i2"))),
      part(
        "odd",
        'navigation-mode="linear" submission-mode="simultaneous"',
        section("c", ref("i3")),
      ),
      part("forward", linear, section("d", ref("i4"))),
    );

    assert.deepStrictEqual(
      gatePartModesRefusalsOf(root).map((refusal) =>
        "identifier" in refusal ? refusal.identifier : undefined,
      ),
      ["forward"],
    );
  });

  it("reads parts by the test-part law's one reader: only QTI's own parts and unprefixed modes", () => {
    const foreignOf = (prefixed: string, own: string): Element =>
      Effect.runSync(
        readXml(
          new TextEncoder().encode(
            `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:x="urn:x" identifier="t" title="T"><x:qti-test-part identifier="x" ${linear}/><qti-test-part identifier="p" x:navigation-mode="${prefixed}" ${own}>${section("s", ref("i1"))}</qti-test-part></qti-assessment-test>`,
          ),
        ),
      ).root;

    assert.deepStrictEqual(gatePartModesRefusalsOf(foreignOf("linear", free)), []);
    assert.lengthOf(gatePartModesRefusalsOf(foreignOf("nonlinear", linear)), 1);
  });
});

describe("a gate's review", () => {
  it("admits every item under its part's allow-review true, stated or QTI's default", () => {
    assert.deepStrictEqual(
      gateAllowReviewRefusalsOf(
        testDocument(partUnder("p", free, section("s", ref("i1") + ref("i2")), reviewOn)),
      ),
      [],
    );
    assert.deepStrictEqual(
      gateAllowReviewRefusalsOf(testDocument(part("p", free, section("s", ref("i1") + ref("i2"))))),
      [],
    );
  });

  it("refuses a part whose own control states false, once for the part", () => {
    const root = testDocument(
      partUnder("p", free, section("s", ref("i1") + ref("i2")), review("false")),
    );

    assert.deepStrictEqual(gateAllowReviewRefusalsOf(root), [
      {
        code: "review-denied",
        part: "p",
        position: 0,
        rule: "gate-allow-review",
        written: "false",
      },
    ]);
  });

  it("refuses a section or item reference stating a value other than its part's, true included", () => {
    const root = testDocument(
      partUnder(
        "p",
        free,
        sectionUnder("shut", ref("i1"), review("false")) +
          section("open", ref("i2") + refUnder("i3", review("0")) + refUnder("i4", review("1"))),
        reviewOn,
      ),
      partUnder("q", free, section("s", refUnder("i5", review("true"))), review("false")),
      part("r", free, section("s", refUnder("i6", review("false")))),
    );

    assert.deepStrictEqual(reviewRefusalsOf(root), [
      ["review-scope-disagrees", "qti-test-part[0]/section[0]"],
      ["review-scope-disagrees", "qti-test-part[0]/item-ref[2]"],
      ["review-denied", "qti-test-part[1]"],
      ["review-scope-disagrees", "qti-test-part[1]/item-ref[0]"],
      ["review-scope-disagrees", "qti-test-part[2]/item-ref[0]"],
    ]);
  });

  it("names a refusal on a later section by its place among the part's sections", () => {
    const root = testDocument(
      partUnder(
        "p",
        free,
        section("first", ref("i1")) + sectionUnder("second", ref("i2"), review("false")),
        reviewOn,
      ),
    );

    assert.deepStrictEqual(reviewRefusalsOf(root), [
      ["review-scope-disagrees", "qti-test-part[0]/section[1]"],
    ]);
  });

  it("admits nearer scopes that state their part's own true, in any lexical form", () => {
    const root = testDocument(
      partUnder(
        "p",
        free,
        sectionUnder("s", section("inner", refUnder("i1", review(" 1 "))), review("true")),
        reviewOn,
      ),
    );

    assert.deepStrictEqual(gateAllowReviewRefusalsOf(root), []);
  });

  it("passes over a control that leaves allow-review unstated", () => {
    const root = testDocument(
      partUnder(
        "p",
        free,
        sectionUnder("s", ref("i1"), '<qti-item-session-control max-attempts="1"/>'),
        '<qti-item-session-control max-attempts="1"/>',
      ),
    );

    assert.deepStrictEqual(gateAllowReviewRefusalsOf(root), []);
  });

  it("reads allow-review as xs:boolean: 1 and padded true are true, 0 is false, and a value outside its lexical space is refused at any scope", () => {
    assert.deepStrictEqual(reviewRefusalsOf(under("1")), []);
    assert.deepStrictEqual(reviewRefusalsOf(under(" true\t")), []);
    assert.deepStrictEqual(reviewRefusalsOf(under("0")), [["review-denied", "qti-test-part[0]"]]);
    assert.deepStrictEqual(reviewRefusalsOf(under("True")), [
      ["review-not-boolean", "qti-test-part[0]"],
    ]);
    assert.deepStrictEqual(reviewRefusalsOf(under(" true")), [
      ["review-not-boolean", "qti-test-part[0]"],
    ]);
    assert.deepStrictEqual(
      reviewRefusalsOf(
        testDocument(partUnder("p", free, section("s", refUnder("i1", review("no"))), reviewOn)),
      ),
      [["review-not-boolean", "qti-test-part[0]/item-ref[0]"]],
    );
  });

  it("refuses a part that reaches no item, and each section reference by its place", () => {
    const root = testDocument(
      partUnder("empty", free, section("s", ""), reviewOn),
      partUnder(
        "linked",
        free,
        `${section("s", ref("i1"))}<qti-assessment-section-ref identifier="r" href="sections/r.xml"/><qti-assessment-section-ref identifier="t" href="sections/t.xml"/>`,
        reviewOn,
      ),
    );

    assert.deepStrictEqual(reviewRefusalsOf(root), [
      ["part-without-items", "qti-test-part[0]"],
      ["section-ref-unresolved", "qti-test-part[1]/section-ref[0]"],
      ["section-ref-unresolved", "qti-test-part[1]/section-ref[1]"],
    ]);
  });
});

/**
 * Every value a record's key is drawn from: absent, the realistic legacy value JSON false, and the
 * present values nearest to absent, JSON null and the empty string, each of which the law refuses
 * as present (the 5^8 space with the string "false" ran past three minutes; a text is drawn by the
 * empty string).
 */
const storedValues: readonly [StoredValue, ...StoredValue[]] = [
  absent,
  { json: "false", kind: "json" },
  { json: "null", kind: "json" },
  text(""),
];

/**
 * One place's custom keys, each drawn from {@link storedValues}.
 */
const placeCase: Gen<Readonly<Record<CustomRecordKey, StoredValue>>> = (source) => ({
  navigation: source.draw(element(storedValues)),
  notepad: source.draw(element(storedValues)),
  resume: source.draw(element(storedValues)),
  toolsEnabled: source.draw(element(storedValues)),
});

/**
 * A record's custom keys at both places.
 */
const recordCase: Gen<RecordCustomKeys> = (source) => ({
  metadata: placeCase(source),
  record: placeCase(source),
});

/**
 * The records {@link recordCase} draws.
 */
const RECORD_CASES = storedValues.length ** (customRecordKeys.length * customKeyPlaces.length);

/**
 * What a drawn record reaches.
 */
const recordSituations = ["admitted", "refused"] as const;

/**
 * A {@link recordSituations} member.
 */
type RecordSituation = (typeof recordSituations)[number];

/**
 * The custom-keys law's rows of a subject, each its path and test.
 */
const customRowsOf = (overrides: Partial<CheckSubject>): readonly (readonly string[])[] =>
  checkRowsOf(subject(overrides))
    .filter((row) => row.check === "record-no-custom-keys")
    .map(({ path, test }) => [path, test]);

describe("a record's custom keys", () => {
  it.effect(
    `refuses each custom key a record stores, whatever its value, on gates and ordinary tests alike: ${String(RECORD_CASES)} records`,
    (ctx) =>
      Effect.andThen(
        boxHolds(recordCase, RECORD_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "navigation, notepad, resume and toolsEnabled, in the metadata and among the record's own fields, each absent, JSON false or null, or the empty string",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<RecordSituation>(recordSituations),
              generator: recordCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "BACK-BUTTON's contract, amendment of 2026-12-01 03:1xZ: a test record carries no navigation, notepad, resume or toolsEnabled key, in its metadata or among its own fields, whatever its value",
              },
              suite: "plate/alpha/record-keys",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const expected = customKeyPlaces.flatMap((place) =>
                  customRecordKeys
                    .filter((key) => drawn[place][key].kind !== "absent")
                    .map((key) => [`${place}.${key}`, "t"]),
                );

                c.note(expected.length === 0 ? "admitted" : "refused");

                assert.deepStrictEqual(customRowsOf({ keys: drawn }), expected);
                assert.deepStrictEqual(
                  customRowsOf({ gate: { grade: "1" }, keys: drawn }),
                  expected,
                );
              }),
          ),
        ),
      ),
  );
});

describe("the check registry", () => {
  it("passes an ordinary test whose parts state an Alpha pair, whatever its review or settings", () => {
    assert.deepStrictEqual(checkRowsOf(subject({})), []);
    assert.deepStrictEqual(checksRunOn(subject({})), [
      "record-readable",
      "test-part-modes",
      "record-no-custom-keys",
    ]);
  });

  it("holds every test to the test-part law, naming each missing attribute on its part's path", () => {
    assert.deepStrictEqual(
      checkRowsOf(subject({ root: testDocument(part("p", "", section("s", ref("i1")))) })),
      [
        {
          check: "test-part-modes",
          code: "navigation-mode-missing",
          path: "qti-test-part[0]",
          test: "t",
          why: "the part states no navigation-mode",
        },
        {
          check: "test-part-modes",
          code: "submission-mode-missing",
          path: "qti-test-part[0]",
          test: "t",
          why: "the part states no submission-mode",
        },
      ],
    );
  });

  it("holds a gate to the test-part law too, with one row for a part's missing mode", () => {
    const root = testDocument(
      partUnder("p", 'navigation-mode="nonlinear"', section("s", ref("i1")), reviewOn),
    );

    assert.deepStrictEqual(
      checkRowsOf(subject({ gate: { grade: "1" }, keys: gateRecord, root })).map(
        ({ check, code }) => [check, code],
      ),
      [["test-part-modes", "submission-mode-missing"]],
    );
  });

  it("holds an ordinary test's record to no navigation marker, and runs only the every-test checks on it", () => {
    const marked = subject({
      keys: { ...unstated, metadata: { ...noKeys, navigation: text("navigation-mode") } },
    });

    assert.deepStrictEqual(
      checkRowsOf(marked).map(({ check, code, path }) => [check, code, path]),
      [["record-no-custom-keys", "custom-key-present", "metadata.navigation"]],
    );
    assert.deepStrictEqual(checksRunOn(marked), [
      "record-readable",
      "test-part-modes",
      "record-no-custom-keys",
    ]);
  });

  it("runs a gate's rules only on a subject declared a gate, and says so", () => {
    const root = testDocument(
      partUnder("forward", linear, section("s", ref("i1")), review("false")),
    );

    assert.deepStrictEqual(checkRowsOf(subject({ root })), []);
    assert.deepStrictEqual(checksRunOn(subject({ gate: { grade: "4" }, root })), [...checkIds]);
    assert.deepStrictEqual(
      checkRowsOf(subject({ gate: { grade: "4" }, root })).map(({ check, path, test }) => [
        check,
        path,
        test,
      ]),
      [
        ["gate-part-modes", "qti-test-part[0]", "t"],
        ["gate-allow-review", "qti-test-part[0]", "t"],
      ],
    );
  });

  it("passes a gate of every grade written as a normal test", () => {
    const root = testDocument(partUnder("p", free, section("s", ref("i1")), reviewOn));

    for (const grade of gateGrades) {
      assert.deepStrictEqual(
        checkRowsOf(subject({ gate: { grade }, keys: gateRecord, root })),
        [],
        grade,
      );
    }
  });

  it("keys every row by its check, code and path, each code one of its check's", () => {
    const root = testDocument(
      part("a", "", section("s", ref("i1") + ref("i2"))),
      part("b", 'navigation-mode="linear" submission-mode="simultaneous"', section("t", ref("i3"))),
      partUnder("c", linear, section("u", ""), review("maybe")),
    );
    const rows = checkRowsOf(
      subject({
        gate: { grade: "5" },
        keys: {
          metadata: { ...noKeys, navigation: text("x") },
          record: { ...noKeys, toolsEnabled: text("y") },
        },
        root,
      }),
    );
    const keys = rows.map(({ check, code, path }) => `${check} ${code} ${path}`);

    assert.strictEqual(new Set(keys).size, keys.length);
    for (const row of rows) {
      const codes: readonly string[] = checkCodes[row.check];

      assert.include(codes, row.code);
    }
  });
});

/**
 * The words of every row a Grade 1 gate's checks write of its one part, of the modes and under the
 * control given.
 */
const whyOf = (modes: string, control: string): readonly string[] =>
  checkRowsOf(
    subject({
      gate: { grade: "1" },
      keys: gateRecord,
      root: testDocument(partUnder("p", modes, section("s", ref("i1")), control)),
    }),
  ).map((row) => row.why);

describe("a gate's rules, in words", () => {
  it("words modes-not-normal by the pair the part states", () => {
    assert.deepStrictEqual(whyOf(linear, reviewOn), [
      'a gate is a normal test, every part navigation-mode "nonlinear" with submission-mode "simultaneous"; the part states "linear" with "individual"',
    ]);
  });

  it("words review-denied by what the part's own control states", () => {
    assert.deepStrictEqual(whyOf(free, review("0")), [
      'a gate is a normal test, every item reviewable: the part\'s own qti-item-session-control states allow-review "0", which is false',
    ]);
  });
});

describe("a record the ETL's boundary refused", () => {
  it("is one row of record-readable per code, at the custom key, the document or the metadata", () => {
    assert.deepStrictEqual(
      [
        recordReadableRowOf("t", { code: "custom-key-holds-nul", key: "notepad", place: "record" }),
        recordReadableRowOf("t", { code: "document-unreadable", reason: "no root element" }),
        recordReadableRowOf("t", { code: "metadata-not-object", json: "[1]" }),
      ].map(({ check, code, path, test }) => [check, code, path, test]),
      [
        ["record-readable", "custom-key-holds-nul", "record.notepad", "t"],
        ["record-readable", "document-unreadable", "", "t"],
        ["record-readable", "metadata-not-object", "metadata", "t"],
      ],
    );
  });
});
