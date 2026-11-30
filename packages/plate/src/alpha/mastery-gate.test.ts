/**
 * Alpha's gate rules (`#plate/alpha/mastery-gate.ts`) and the check registry
 * (`#plate/alpha/checks.ts`) over parsed test documents and record metadata: each grade's modes,
 * the review in force for every item, the record's two settings, and the rows a subject's checks
 * write, with every row keyed by its check, code and path.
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
import { checkCodes, checkIds, checkRowsOf, checksRunOn } from "#plate/alpha/checks.ts";
import type { GateRecordKey, RecordMetadata, StoredValue } from "#plate/alpha/mastery-gate.ts";
import {
  gateAllowReviewRefusalsOf,
  gateGradeOfStoreCode,
  gateGrades,
  gateGradeStoreCodes,
  gatePartModes,
  gatePartModesRefusalsOf,
  gateRecordKeys,
  gateRecordMetadata,
  gateRecordRefusalsOf,
  gateRefusalsOf,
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
 * A session control that turns review off.
 */
const noReview = '<qti-item-session-control allow-review="false"/>';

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
 * A record's metadata with nothing stated.
 */
const unstated: RecordMetadata = { navigation: absent, notepad: absent, resume: absent };

/**
 * A gate's record as declared, with no marker.
 */
const gateRecord: RecordMetadata = {
  navigation: absent,
  notepad: text("false"),
  resume: text("same-day"),
};

/**
 * Whether a stored value is the string a gate's record declares for the key: the rule as the
 * contract writes it, the oracle of the record's check.
 */
const declared = (key: GateRecordKey, stored: StoredValue): boolean =>
  stored.kind === "text" && stored.text === gateRecordMetadata[key];

/**
 * A subject, an ordinary test of one free part unless the overrides say otherwise.
 */
const subject = (overrides: Partial<CheckSubject>): CheckSubject => ({
  gate: undefined,
  metadata: unstated,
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
  checkRowsOf(subject({ gate: { grade: "1" }, metadata: gateRecord, root }))
    .filter((row) => row.check === "gate-allow-review")
    .map(({ code, path }) => [code, path]);

/**
 * A one-item test whose part states allow-review as written.
 */
const under = (written: string): Element =>
  testDocument(partUnder("p", linear, section("s", ref("i1")), review(written)));

describe("a gate's modes by grade", () => {
  it("serves Kindergarten to Grade 2 forward only and Grades 3 to 8 free within each part", () => {
    assert.deepStrictEqual(
      gateGrades.map((grade) => [grade, gatePartModes[grade].navigationMode]),
      [
        ["K", "linear"],
        ["1", "linear"],
        ["2", "linear"],
        ["3", "nonlinear"],
        ["4", "nonlinear"],
        ["5", "nonlinear"],
        ["6", "nonlinear"],
        ["7", "nonlinear"],
        ["8", "nonlinear"],
      ],
    );
  });

  it("gives every grade one of Alpha's two pairs", () => {
    for (const grade of gateGrades) {
      const { navigationMode, submissionMode } = gatePartModes[grade];

      assert.isTrue(partModesOf(navigationMode, submissionMode).admitted, grade);
    }
  });

  it("names each grade by one store code, Kindergarten's 0, and reads each code back", () => {
    for (const grade of gateGrades) {
      assert.strictEqual(gateGradeOfStoreCode(gateGradeStoreCodes[grade]), grade);
    }

    assert.strictEqual(gateGradeStoreCodes.K, "0");
    assert.isUndefined(gateGradeOfStoreCode("K"));
    assert.isUndefined(gateGradeOfStoreCode("9"));
  });

  it("admits a Grade 1 gate's linear part and refuses a Grade 4 gate's", () => {
    const root = testDocument(part("forward", linear, section("s", ref("i1"))));

    assert.deepStrictEqual(gatePartModesRefusalsOf({ grade: "1" }, root), []);
    assert.deepStrictEqual(gatePartModesRefusalsOf({ grade: "4" }, root), [
      {
        code: "modes-not-grade",
        expected: { navigationMode: "nonlinear", submissionMode: "simultaneous" },
        identifier: "forward",
        modes: { navigationMode: "linear", submissionMode: "individual" },
        position: 0,
        rule: "gate-part-modes",
      },
    ]);
  });

  it("refuses a Kindergarten gate written free within its part", () => {
    const root = testDocument(part("p", free, section("s", ref("i1"))));

    assert.lengthOf(gatePartModesRefusalsOf({ grade: "K" }, root), 1);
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
    );

    assert.deepStrictEqual(gatePartModesRefusalsOf({ grade: "6" }, root), []);
    assert.deepStrictEqual(
      gatePartModesRefusalsOf({ grade: "2" }, root).map((refusal) =>
        "identifier" in refusal ? refusal.identifier : undefined,
      ),
      ["no-calculator"],
    );
  });

  it("reads parts by the test-part law's one reader: only QTI's own parts and unprefixed modes", () => {
    const foreign = Effect.runSync(
      readXml(
        new TextEncoder().encode(
          `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:x="urn:x" identifier="t" title="T"><x:qti-test-part identifier="x" navigation-mode="linear" submission-mode="individual"/><qti-test-part identifier="p" x:navigation-mode="linear" navigation-mode="nonlinear" submission-mode="simultaneous">${section("s", ref("i1"))}</qti-test-part></qti-assessment-test>`,
        ),
      ),
    ).root;

    assert.deepStrictEqual(gatePartModesRefusalsOf({ grade: "4" }, foreign), []);
    assert.lengthOf(gatePartModesRefusalsOf({ grade: "1" }, foreign), 1);
  });
});

describe("a gate's review", () => {
  it("admits every item under its part's allow-review false", () => {
    const root = testDocument(
      partUnder("p", linear, section("s", ref("i1") + ref("i2")), noReview),
    );

    assert.deepStrictEqual(gateAllowReviewRefusalsOf(root), []);
  });

  it("refuses a part whose own control states nothing, QTI's default true, once for the part", () => {
    const root = testDocument(part("p", linear, section("s", ref("i1") + ref("i2"))));

    assert.deepStrictEqual(gateAllowReviewRefusalsOf(root), [
      {
        code: "review-allowed",
        part: "p",
        position: 0,
        rule: "gate-allow-review",
        written: undefined,
      },
    ]);
  });

  it("refuses a section or item reference stating a value other than its part's, false included", () => {
    const root = testDocument(
      partUnder(
        "p",
        free,
        sectionUnder("open", ref("i1"), review("true")) +
          section("shut", ref("i2") + refUnder("i3", review("1")) + refUnder("i4", review("0"))),
        noReview,
      ),
      partUnder("q", free, section("s", refUnder("i5", review("false"))), review("true")),
    );

    assert.deepStrictEqual(reviewRefusalsOf(root), [
      ["review-scope-disagrees", "qti-test-part[0]/section[0]"],
      ["review-scope-disagrees", "qti-test-part[0]/item-ref[2]"],
      ["review-allowed", "qti-test-part[1]"],
      ["review-scope-disagrees", "qti-test-part[1]/item-ref[0]"],
    ]);
  });

  it("names a refusal on a later section by its place among the part's sections", () => {
    const root = testDocument(
      partUnder(
        "p",
        linear,
        section("first", ref("i1")) + sectionUnder("second", ref("i2"), review("true")),
        noReview,
      ),
    );

    assert.deepStrictEqual(reviewRefusalsOf(root), [
      ["review-scope-disagrees", "qti-test-part[0]/section[1]"],
    ]);
  });

  it("admits nearer scopes that state their part's own false, in any lexical form", () => {
    const root = testDocument(
      partUnder(
        "p",
        linear,
        sectionUnder("s", section("inner", refUnder("i1", review(" 0 "))), review("false")),
        noReview,
      ),
    );

    assert.deepStrictEqual(gateAllowReviewRefusalsOf(root), []);
  });

  it("passes over a control that leaves allow-review unstated", () => {
    const root = testDocument(
      partUnder(
        "p",
        linear,
        sectionUnder("s", ref("i1"), '<qti-item-session-control max-attempts="1"/>'),
        noReview,
      ),
    );

    assert.deepStrictEqual(gateAllowReviewRefusalsOf(root), []);
  });

  it("reads allow-review as xs:boolean: 0 and padded false are false, and a value outside its lexical space is refused at any scope", () => {
    assert.deepStrictEqual(reviewRefusalsOf(under("0")), []);
    assert.deepStrictEqual(reviewRefusalsOf(under(" false\t")), []);
    assert.deepStrictEqual(reviewRefusalsOf(under("1")), [["review-allowed", "qti-test-part[0]"]]);
    assert.deepStrictEqual(reviewRefusalsOf(under("False")), [
      ["review-not-boolean", "qti-test-part[0]"],
    ]);
    assert.deepStrictEqual(reviewRefusalsOf(under(" false")), [
      ["review-not-boolean", "qti-test-part[0]"],
    ]);
    assert.deepStrictEqual(
      reviewRefusalsOf(
        testDocument(partUnder("p", linear, section("s", refUnder("i1", review("no"))), noReview)),
      ),
      [["review-not-boolean", "qti-test-part[0]/item-ref[0]"]],
    );
  });

  it("refuses a part that reaches no item, and each section reference by its place", () => {
    const root = testDocument(
      partUnder("empty", linear, section("s", ""), noReview),
      partUnder(
        "linked",
        linear,
        `${section("s", ref("i1"))}<qti-assessment-section-ref identifier="r" href="sections/r.xml"/><qti-assessment-section-ref identifier="t" href="sections/t.xml"/>`,
        noReview,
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
 * Every value a record's key is drawn from: absent, two JSON values that are no string, and seven
 * strings, the declared two and a padded one among them.
 */
const storedValues: readonly [StoredValue, ...StoredValue[]] = [
  absent,
  { json: "false", kind: "json" },
  { json: "null", kind: "json" },
  text("false"),
  text(" false"),
  text("False"),
  text("same-day"),
  text("any-day"),
  text(""),
];

/**
 * A record's metadata, each key drawn from {@link storedValues}.
 */
const recordCase: Gen<RecordMetadata> = (source) => ({
  navigation: source.draw(element(storedValues)),
  notepad: source.draw(element(storedValues)),
  resume: source.draw(element(storedValues)),
});

/**
 * The records {@link recordCase} draws.
 */
const RECORD_CASES = storedValues.length ** 3;

/**
 * What a drawn record reaches.
 */
const recordSituations = ["admitted", "refused"] as const;

/**
 * A {@link recordSituations} member.
 */
type RecordSituation = (typeof recordSituations)[number];

describe("a gate's record", () => {
  it("admits notepad false and resume same-day, as stored", () => {
    assert.deepStrictEqual(gateRecordRefusalsOf(gateRecord), []);
  });

  it.effect(
    `refuses every stored value but the declared string, a boolean false, a padding and a case change included, and holds every record to no marker: ${String(RECORD_CASES)} records`,
    (ctx) =>
      Effect.andThen(
        boxHolds(recordCase, RECORD_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "navigation, notepad and resume each absent, the JSON value false or null, or the string false, ' false', False, same-day, any-day or empty",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<RecordSituation>(recordSituations),
              generator: recordCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "BACK-BUTTON's contract, rules 1 and 4: a gate's record declares notepad as the string false and resume as the string same-day, each compared as stored, and no record keeps the navigation marker",
              },
              suite: "plate/alpha/mastery-gate/record",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const expected = gateRecordKeys.filter((key) => !declared(key, drawn[key]));
                const rows = checkRowsOf(subject({ gate: { grade: "1" }, metadata: drawn }));
                const markerRows = rows.filter((row) => row.check === "record-navigation-marker");

                c.note(expected.length === 0 ? "admitted" : "refused");

                assert.deepStrictEqual(
                  gateRecordRefusalsOf(drawn).map((refusal) =>
                    refusal.code === "record-setting-undeclared"
                      ? [refusal.key, refusal.stored]
                      : [],
                  ),
                  expected.map((key) => [key, drawn[key]]),
                );
                assert.deepStrictEqual(
                  rows
                    .filter((row) => row.check === "gate-record-metadata")
                    .map(({ path, test }) => [path, test]),
                  expected.map((key) => [`metadata.${key}`, "t"]),
                );
                assert.deepStrictEqual(
                  markerRows.map(({ path, test }) => [path, test]),
                  drawn.navigation.kind === "absent" ? [] : [["metadata.navigation", "t"]],
                );
              }),
          ),
        ),
      ),
  );
});

describe("a gate's every rule", () => {
  it("names its refusals in the order of the rules", () => {
    const root = testDocument(part("p", linear, section("s", ref("i1"))));

    assert.deepStrictEqual(
      gateRefusalsOf({ grade: "3" }, root, unstated).map((refusal) => refusal.rule),
      ["gate-part-modes", "gate-allow-review", "gate-record-metadata", "gate-record-metadata"],
    );
  });
});

describe("the check registry", () => {
  it("passes an ordinary test whose parts state an Alpha pair, whatever its review or settings", () => {
    assert.deepStrictEqual(checkRowsOf(subject({})), []);
    assert.deepStrictEqual(checksRunOn(subject({})), [
      "test-part-modes",
      "record-navigation-marker",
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
      partUnder("p", 'navigation-mode="linear"', section("s", ref("i1")), noReview),
    );

    assert.deepStrictEqual(
      checkRowsOf(subject({ gate: { grade: "1" }, metadata: gateRecord, root })).map(
        ({ check, code }) => [check, code],
      ),
      [["test-part-modes", "submission-mode-missing"]],
    );
  });

  it("holds an ordinary test's record to no navigation marker, and runs only the every-test checks on it", () => {
    const marked = subject({ metadata: { ...unstated, navigation: text("navigation-mode") } });

    assert.deepStrictEqual(
      checkRowsOf(marked).map(({ check, code, path }) => [check, code, path]),
      [["record-navigation-marker", "marker-present", "metadata.navigation"]],
    );
    assert.deepStrictEqual(checksRunOn(marked), ["test-part-modes", "record-navigation-marker"]);
  });

  it("runs a gate's rules only on a subject declared a gate, and says so", () => {
    const root = testDocument(part("forward", linear, section("s", ref("i1"))));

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
        ["gate-record-metadata", "metadata.notepad", "t"],
        ["gate-record-metadata", "metadata.resume", "t"],
      ],
    );
  });

  it("passes a K to 2 gate stated whole", () => {
    const root = testDocument(partUnder("forward", linear, section("s", ref("i1")), noReview));

    assert.deepStrictEqual(
      checkRowsOf(subject({ gate: { grade: "K" }, metadata: gateRecord, root })),
      [],
    );
  });

  it("keys every row by its check, code and path, each code one of its check's", () => {
    const root = testDocument(
      part("a", "", section("s", ref("i1") + ref("i2"))),
      part("b", 'navigation-mode="linear" submission-mode="simultaneous"', section("t", ref("i3"))),
      partUnder("c", linear, section("u", ""), review("maybe")),
    );
    const rows = checkRowsOf(
      subject({ gate: { grade: "5" }, metadata: { ...unstated, navigation: text("x") }, root }),
    );
    const keys = rows.map(({ check, code, path }) => `${check} ${code} ${path}`);

    assert.strictEqual(new Set(keys).size, keys.length);
    for (const row of rows) {
      const codes: readonly string[] = checkCodes[row.check];

      assert.include(codes, row.code);
    }
  });
});
