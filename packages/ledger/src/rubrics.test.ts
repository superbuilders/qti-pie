/**
 * A rubric version's publication rows (`#ledger/rubrics.ts`): each version held to processing's
 * fit before any row, so a misfit publishes nothing; any model id published, a model since retired
 * among them; the digest the same for the same content and another for any other; and the rows a
 * read delivers back, the version they were written from, so a grade compiles against what was
 * published.
 *
 * @module
 */
import { standInName } from "#ledger/test/package-name.ts";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { characterOf, codePoint, element, oneOf, string } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import type { Source } from "@bjornpagen/testing/source";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import {
  responsePlaceholder,
  rubricBlockMismatch,
  rubricForms,
  rubricKey,
  rubricMisfit,
} from "@qti-pie/processing";
import type { RubricForm } from "@qti-pie/processing";
import { regex } from "arkregex";
import { Duration, Effect } from "effect";
import { publishedRubricRowsOf, rubricDigestOf, rubricsFromRows } from "#ledger/rubrics.ts";
import type { PublishedRubric, RubricRows } from "#ledger/rubrics.ts";

/**
 * The package the case's rows stand for, by a name computed from its label.
 */
const STAND_IN = standInName("pkg");

/**
 * XML's white space at either end of a text, which a canonical body holds none of.
 */
const outerSpace = regex("^[\\t\\n ]+|[\\t\\n ]+$", "gu");

/**
 * A body: any XML characters (XML 1.0 `Char`), the planes beyond the first among them, white space
 * and line ends dense among them, a CR read as a line feed and the white space at either end left
 * out, as an author's text is published; a grading prompt's names the response.
 *
 * @param source - The draw's source.
 * @param form - The text's form.
 * @returns The body.
 */
const anyBody = (source: Source, form: RubricForm): string => {
  const drawnText = string(
    oneOf([
      codePoint(0x20, 0xd7_ff),
      codePoint(0xe0_00, 0xff_fd),
      codePoint(0x1_00_00, 0x10_ff_ff),
      characterOf([" ", "\n", "\t", "\r", "\u00a0", "{", "}"]),
    ]),
    { max: 400, min: 1 },
  )(source)
    .replaceAll("\r", "\n")
    .replace(outerSpace, "");
  const body = drawnText === "" ? "." : drawnText;

  return form === "grading-prompt" ? `${body}\n${responsePlaceholder}` : body;
};

/**
 * A version of each arm, a weighted one with a cap, its model retired.
 */
const versions: readonly PublishedRubric[] = [
  {
    caps: [{ atMost: 0, by: "ideas", capped: "conventions", whenByAtMost: 0 }],
    combine: {
      kind: "weighted",
      weights: new Map([
        ["conventions", 2],
        ["ideas", 1],
      ]),
    },
    criteria: [
      { criterion: "ideas", top: 2 },
      { criterion: "conventions", top: 1 },
    ],
    family: "essay",
    model: "openai/gpt-4-0314",
    text: { body: "Judge the ideas and the conventions.", form: "criteria" },
    version: 1n,
  },
  {
    caps: [],
    combine: {
      kind: "all-of-any-of",
      points: 2,
      roles: new Map([
        ["meaning", "required"],
        ["use", "optional"],
      ] as const),
    },
    criteria: [
      { criterion: "meaning", top: 1 },
      { criterion: "use", top: 1 },
    ],
    family: "vocabulary",
    model: "anthropic/claude-2.1",
    text: {
      body: "You grade a sentence.\n\n  MEANING: does it fit?\nUSE: is it used well?\n\nResponse:\n  {{response}}",
      form: "grading-prompt",
    },
    version: 3n,
  },
  {
    caps: [],
    combine: { k: 2, kind: "k-of-n" },
    criteria: [
      { criterion: "first", top: 1 },
      { criterion: "second", top: 1 },
      { criterion: "third", top: 1 },
    ],
    family: "social",
    model: "a model id that names no model",
    text: {
      body: "PASS when 2 of 3 elements \u2014 \u00e9l\u00e9ments, \u8981\u7d20 \ud83d\ude00 \u2014 hold.",
      form: "criteria",
    },
    version: 1n,
  },
];

describe("a rubric version's publication", () => {
  it.effect("writes each version whole, any model id, and reads back as the version it was", () =>
    Effect.gen(function* written() {
      const rows = yield* publishedRubricRowsOf(STAND_IN, versions);
      assert.deepStrictEqual(
        rows.RubricVersion.map(({ model }) => model),
        versions.map(({ model }) => model),
        "every model id published as written",
      );
      const read: RubricRows = rows.RubricVersion.map((version) => {
        const of = <R extends { readonly family: string; readonly version: bigint }>(
          parts: readonly R[],
        ) =>
          parts.filter(
            (part) => part.family === version.family && part.version === version.version,
          );

        return {
          allAny: of(rows.RubricAllAny),
          body: version.body,
          caps: of(rows.RubricCap),
          combine: version.combine,
          criteria: of(rows.RubricCriterion).toReversed(),
          family: version.family,
          form: version.form,
          kOfN: of(rows.RubricKOfN),
          model: version.model,
          roles: of(rows.RubricRole),
          version: version.version,
          weights: of(rows.RubricWeight),
        };
      });
      const back = rubricsFromRows(read);
      const asRead = ({ caps, combine, criteria, family, text, version }: PublishedRubric) => ({
        caps,
        combine,
        criteria,
        family,
        text,
        version,
      });
      assert.deepStrictEqual(
        versions.map(({ family, version }) => back.get(rubricKey(family, version))),
        versions.map(asRead),
        "each version's rows read back as the version, its criteria in whatever order they come",
      );
    }),
  );

  it.effect("refuses a version whose parts do not fit, before any row", () =>
    Effect.gen(function* misfit() {
      const [first] = versions;
      const failed = yield* Effect.flip(
        publishedRubricRowsOf(STAND_IN, [
          { ...(first ?? assert.fail("a version")), criteria: [{ criterion: "ideas", top: 0 }] },
        ]),
      );
      assert.strictEqual(failed._tag, "RubricMisfit");
    }),
  );

  it("digests the same content the same, and other content otherwise", () => {
    const [first] = versions;
    const version = first ?? assert.fail("a version");
    const same = rubricDigestOf({ ...version, criteria: [...version.criteria] });
    assert.deepStrictEqual(same, rubricDigestOf(version), "the same content");
    const { caps, combine, criteria, model, text } = version;
    assert.deepStrictEqual(
      rubricDigestOf({ caps, combine, criteria, model, text }).toHex(),
      rubricDigestOf(version).toHex(),
      "the digest is of the content, never the key: a publisher digests it before it knows its version",
    );
    const changed: readonly PublishedRubric[] = [
      { ...version, model: "openai/gpt-6-astra" },
      {
        ...version,
        criteria: [
          { criterion: "ideas", top: 3 },
          { criterion: "conventions", top: 1 },
        ],
      },
      { ...version, caps: [] },
      { ...version, text: { ...version.text, body: `${version.text.body} Judge kindly.` } },
      { ...version, text: { ...version.text, form: "grading-prompt" } },
    ];
    assert.strictEqual(
      new Set([version, ...changed].map((each) => rubricDigestOf(each).toHex())).size,
      changed.length + 1,
      "a changed model, criterion, cap set, body or form each digests otherwise: two versions alike but for their text are two contents",
    );
  });
});

/**
 * The places of {@link versions}.
 */
const versionPlaces = [0, 1, 2] as const;

describe("a rubric version's text", () => {
  it.effect(
    "round-trips through its publication's rows and their read, is in the digest, and is the text its block must show",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            draw: drawn((source) => {
              const form = element(rubricForms)(source);

              return {
                at: element(versionPlaces)(source),
                body: anyBody(source, form),
                form,
              };
            }),
            floor: 200,
            kept: [],
            literal: (drawnText) => JSON.stringify(drawnText),
            oracle: {
              kind: "specification",
              name: "a published version is read back as it was published, its text whole (Bjorn's rule of 2026-12-10: a grade is reproducible from its family and version)",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "ledger/rubric-text",
          },
          ({ at, body, form }) =>
            Effect.gen(function* roundTrip() {
              const base = versions[at] ?? assert.fail("a version");
              const version: PublishedRubric = { ...base, text: { body, form } };
              assert.isUndefined(rubricMisfit(version), "a canonical body fits");
              const rows = yield* publishedRubricRowsOf(STAND_IN, [version]);
              const [row = assert.fail("a version row")] = rows.RubricVersion;
              const read: RubricRows = [
                {
                  allAny: rows.RubricAllAny,
                  body: row.body,
                  caps: rows.RubricCap,
                  combine: row.combine,
                  criteria: rows.RubricCriterion,
                  family: row.family,
                  form: row.form,
                  kOfN: rows.RubricKOfN,
                  model: row.model,
                  roles: rows.RubricRole,
                  version: row.version,
                  weights: rows.RubricWeight,
                },
              ];
              const back = rubricsFromRows(read).get(rubricKey(version.family, version.version));
              assert.deepStrictEqual(back?.text, { body, form }, "the text read back whole");
              assert.notStrictEqual(
                rubricDigestOf({ ...version, text: { body: `${body}.`, form } }).toHex(),
                rubricDigestOf(version).toHex(),
                "another body is another digest",
              );
              assert.isUndefined(
                rubricBlockMismatch(
                  [{ text: body, use: `ext:${form}`, view: ["scorer"] }],
                  back ?? version,
                ),
                "a block showing the text is the version's",
              );
              assert.isDefined(
                rubricBlockMismatch(
                  [{ text: `${body}.`, use: `ext:${form}`, view: ["scorer"] }],
                  back ?? version,
                ),
                "a block showing more is not",
              );
            }),
        ),
      ),
  );
});
