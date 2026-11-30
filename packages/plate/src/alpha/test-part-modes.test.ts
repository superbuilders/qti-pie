/**
 * Alpha's test-part modes law (`#plate/alpha/test-part-modes.ts`) over parsed test documents and
 * over a part's two values: each missing attribute is refused, both of QTI's other pairs and any
 * value outside its enumerations are refused, both of Alpha's pairs are admitted, and a test of
 * several parts is admitted only when every part is, with every refusal of every part named.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import { partModesOf, testPartModesOf } from "#plate/alpha/test-part-modes.ts";

/**
 * A part as written, its attributes given as written.
 */
const part = (identifier: string, attributes: string): string =>
  `<qti-test-part identifier="${identifier}" ${attributes}><qti-assessment-section identifier="${identifier}-s" title="S" visible="true"><qti-assessment-item-ref identifier="${identifier}-i" href="items/${identifier}.xml"/></qti-assessment-section></qti-test-part>`;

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

describe("a test part's modes, Alpha's subset", () => {
  it("refuses a part with no navigation-mode", () => {
    assert.deepStrictEqual(
      testPartModesOf(testDocument(part("p1", 'submission-mode="individual"'))),
      {
        admitted: false,
        refusals: [{ code: "navigation-mode-missing", identifier: "p1", position: 0 }],
      },
    );
  });

  it("refuses a part with no submission-mode", () => {
    assert.deepStrictEqual(testPartModesOf(testDocument(part("p1", 'navigation-mode="linear"'))), {
      admitted: false,
      refusals: [{ code: "submission-mode-missing", identifier: "p1", position: 0 }],
    });
  });

  it("refuses a part with neither, naming both", () => {
    assert.deepStrictEqual(testPartModesOf(testDocument(part("p1", ""))), {
      admitted: false,
      refusals: [
        { code: "navigation-mode-missing", identifier: "p1", position: 0 },
        { code: "submission-mode-missing", identifier: "p1", position: 0 },
      ],
    });
  });

  it("refuses linear with simultaneous", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(part("p1", 'navigation-mode="linear" submission-mode="simultaneous"')),
      ),
      {
        admitted: false,
        refusals: [
          {
            code: "modes-outside-subset",
            identifier: "p1",
            navigationMode: "linear",
            position: 0,
            submissionMode: "simultaneous",
          },
        ],
      },
    );
  });

  it("refuses nonlinear with individual", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(part("p1", 'navigation-mode="nonlinear" submission-mode="individual"')),
      ),
      {
        admitted: false,
        refusals: [
          {
            code: "modes-outside-subset",
            identifier: "p1",
            navigationMode: "nonlinear",
            position: 0,
            submissionMode: "individual",
          },
        ],
      },
    );
  });

  it("compares values as written, as the XSD's whiteSpace preserve does", () => {
    assert.deepStrictEqual(partModesOf("Linear", "individual"), {
      admitted: false,
      refusals: [
        { code: "modes-outside-subset", navigationMode: "Linear", submissionMode: "individual" },
      ],
    });
    assert.isFalse(partModesOf(" linear", "individual").admitted);
    assert.isFalse(partModesOf("linear", "").admitted);
  });

  it("compares a document's values as written, never trimmed or case-folded", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(
          part("p1", 'navigation-mode="Linear" submission-mode="individual"'),
          part("p2", 'navigation-mode="linear " submission-mode="individual"'),
        ),
      ),
      {
        admitted: false,
        refusals: [
          {
            code: "modes-outside-subset",
            identifier: "p1",
            navigationMode: "Linear",
            position: 0,
            submissionMode: "individual",
          },
          {
            code: "modes-outside-subset",
            identifier: "p2",
            navigationMode: "linear ",
            position: 1,
            submissionMode: "individual",
          },
        ],
      },
    );
  });

  it("reads only a part's unprefixed attributes, never one in a namespace", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(
          part("p1", 'xmlns:x="urn:x" x:navigation-mode="linear" submission-mode="individual"'),
          part(
            "p2",
            'xmlns:qti="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" navigation-mode="nonlinear" qti:submission-mode="simultaneous"',
          ),
        ),
      ),
      {
        admitted: false,
        refusals: [
          { code: "navigation-mode-missing", identifier: "p1", position: 0 },
          { code: "submission-mode-missing", identifier: "p2", position: 1 },
        ],
      },
    );
  });

  it("admits linear with individual", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(part("p1", 'navigation-mode="linear" submission-mode="individual"')),
      ),
      {
        admitted: true,
        parts: [
          {
            identifier: "p1",
            modes: { navigationMode: "linear", submissionMode: "individual" },
            position: 0,
          },
        ],
      },
    );
  });

  it("admits nonlinear with simultaneous", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(part("p1", 'navigation-mode="nonlinear" submission-mode="simultaneous"')),
      ),
      {
        admitted: true,
        parts: [
          {
            identifier: "p1",
            modes: { navigationMode: "nonlinear", submissionMode: "simultaneous" },
            position: 0,
          },
        ],
      },
    );
  });

  it("admits a test of several parts each legal, mixing both pairs, in document order", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(
          part("p1", 'navigation-mode="nonlinear" submission-mode="simultaneous"'),
          part("p2", 'navigation-mode="linear" submission-mode="individual"'),
        ),
      ),
      {
        admitted: true,
        parts: [
          {
            identifier: "p1",
            modes: { navigationMode: "nonlinear", submissionMode: "simultaneous" },
            position: 0,
          },
          {
            identifier: "p2",
            modes: { navigationMode: "linear", submissionMode: "individual" },
            position: 1,
          },
        ],
      },
    );
  });

  it("refuses a test of several parts when any part is refused, naming every refused part", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(
          part("p1", 'navigation-mode="nonlinear" submission-mode="simultaneous"'),
          part("p2", 'submission-mode="individual"'),
          part("p3", 'navigation-mode="nonlinear" submission-mode="individual"'),
        ),
      ),
      {
        admitted: false,
        refusals: [
          { code: "navigation-mode-missing", identifier: "p2", position: 1 },
          {
            code: "modes-outside-subset",
            identifier: "p3",
            navigationMode: "nonlinear",
            position: 2,
            submissionMode: "individual",
          },
        ],
      },
    );
  });

  it("refuses a test with no part, and a root that is no assessment test", () => {
    assert.deepStrictEqual(testPartModesOf(testDocument()), {
      admitted: false,
      refusals: [{ code: "test-part-missing" }],
    });

    const item = Effect.runSync(
      readXml(
        new TextEncoder().encode(
          '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i"/>',
        ),
      ),
    ).root;
    assert.deepStrictEqual(testPartModesOf(item), {
      admitted: false,
      refusals: [{ code: "not-an-assessment-test", root: "qti-assessment-item" }],
    });
  });

  it("reads only QTI's own test parts, never a part in another namespace", () => {
    const foreign = Effect.runSync(
      readXml(
        new TextEncoder().encode(
          '<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:x="urn:x" identifier="t" title="T"><x:qti-test-part identifier="x"/></qti-assessment-test>',
        ),
      ),
    ).root;
    assert.deepStrictEqual(testPartModesOf(foreign), {
      admitted: false,
      refusals: [{ code: "test-part-missing" }],
    });
  });

  it("reads only the root's own children as parts, never a part nested below another element", () => {
    assert.deepStrictEqual(
      testPartModesOf(
        testDocument(
          part("p1", 'navigation-mode="linear" submission-mode="individual"'),
          `<x:wrap xmlns:x="urn:x">${part("n1", 'navigation-mode="nonlinear" submission-mode="individual"')}</x:wrap>`,
        ),
      ),
      {
        admitted: true,
        parts: [
          {
            identifier: "p1",
            modes: { navigationMode: "linear", submissionMode: "individual" },
            position: 0,
          },
        ],
      },
    );
  });
});
