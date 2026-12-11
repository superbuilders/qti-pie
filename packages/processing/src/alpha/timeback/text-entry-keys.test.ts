/**
 * DR-F1's key side (`text-entry-keys`): a key a text-entry's text is compared with is read as the
 * binding reads the text, so a child who types the key as the store writes it is right, as the old
 * service graded them (beyond-qti-2 0f3d7b96 normalised both operands, `normalize-text.ts`).
 * Synthetic items only, each in the shape of a class seen in TimeBack's real gradings: keys written
 * with spaces around signs, a two-line key, a typographic minus, a spaced map key, a curly quote
 * in a literal, two map keys that read as one.
 */
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import { assert, describe, it } from "@effect/vitest";
import { timeBackResponses } from "#processing/alpha/service.ts";
import { textEntryKeys } from "#processing/alpha/timeback/text-entry-keys.ts";
import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";

/**
 * A service that hands no attempt off: these items hold no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * An item of one string response `R` an interaction binds, scored 1 by a program.
 *
 * @param declaration - R's declaration's children: its correct response, its mapping.
 * @param processing - The response processing's children.
 * @param interaction - The interaction binding R.
 * @returns The item's XML.
 */
const xmlOf = (declaration: string, processing: string, interaction: string) =>
  `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R" cardinality="single" base-type="string">${declaration}</qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p><${interaction} response-identifier="R"/></p></qti-item-body><qti-response-processing>${processing}</qti-response-processing></qti-assessment-item>`;

/**
 * SCORE 1 where a condition holds.
 *
 * @param condition - The condition.
 * @returns The rule.
 */
const scoreWhen = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * SCORE as R maps.
 */
const mapped = `<qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="R"/></qti-set-outcome-value>`;

/**
 * Compile an item through TimeBack's repaired content.
 *
 * @param xml - The item.
 * @returns It, compiled.
 */
const compiled = (xml: string): CompiledItem => {
  const item = repairedItem(xml, { sha256: "9".repeat(64) }, noGraderHost);

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * Whether a posted text earns full marks, through TimeBack's binding.
 *
 * @param xml - The item.
 * @param text - R's text.
 * @returns Whether it does.
 */
const correct = (xml: string, text: string): boolean => {
  const item = compiled(xml);
  const bound = timeBackResponses(item, { R: text });
  if (bound.kind === "refused") {
    return false;
  }

  const grade = gradedOnce(item, bound.values, new Map());
  const summary = summaryOf(item, "failure" in grade ? grade : grade.result, noGraderFeedback);

  return summary.kind === "graded" && summary.correct;
};

/**
 * A correct response of one value.
 *
 * @param key - The value.
 * @returns The element.
 */
const correctOf = (key: string): string =>
  `<qti-correct-response><qti-value>${key}</qti-value></qti-correct-response>`;

/**
 * Qti-match of R and its correct response.
 */
const matchCorrect = scoreWhen(
  `<qti-match><qti-variable identifier="R"/><qti-correct identifier="R"/></qti-match>`,
);

describe("DR-F1 text-entry-keys", () => {
  it.effect("reads a key as the binding reads the text it is compared with", (ctx) =>
    everyMember(
      ctx,
      {
        box: "the key-side classes of TimeBack's gradings: spaced arithmetic (match, string-match, map), a two-line key, a typographic minus, a curly quote in a literal, a member literal, map keys reading as one (the old lookup order), substring literals left as written, and the controls",
        members: [
          {
            note: "spaced arithmetic key, typed as written",
            text: "(8 * 1) + (3 * 0.1)",
            want: true,
            xml: xmlOf(
              correctOf("(8 * 1) + (3 * 0.1)"),
              matchCorrect,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "spaced arithmetic key, typed tight",
            text: "(8*1)+(3*0.1)",
            want: true,
            xml: xmlOf(
              correctOf("(8 * 1) + (3 * 0.1)"),
              matchCorrect,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "string-match, case-insensitive, spaced key",
            text: "2x3",
            want: true,
            xml: xmlOf(
              correctOf("2 X 3"),
              scoreWhen(
                `<qti-string-match case-sensitive="false"><qti-variable identifier="R"/><qti-correct identifier="R"/></qti-string-match>`,
              ),
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "a two-line key, typed as written",
            text: "n+q=28\n0.05n+0.25q=4",
            want: true,
            xml: xmlOf(
              correctOf("n+q=28\n0.05n+0.25q=4"),
              matchCorrect,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "a typographic minus in the key",
            text: "-5/3",
            want: true,
            xml: xmlOf(correctOf("−5/3"), matchCorrect, "qti-text-entry-interaction"),
          },
          {
            note: "a spaced map key (the old service read no arithmetic spelling at a mapping: it said wrong; better, the binding reads the text so)",
            text: "1/30",
            want: true,
            xml: xmlOf(
              `<qti-mapping default-value="0"><qti-map-entry map-key="1 / 30" mapped-value="1"/></qti-mapping>`,
              mapped,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "a curly quote in a literal",
            text: "it's",
            want: true,
            xml: xmlOf(
              "",
              scoreWhen(
                `<qti-match><qti-variable identifier="R"/><qti-base-value base-type="string">it’s</qti-base-value></qti-match>`,
              ),
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "a member literal with edge space",
            text: "red",
            want: true,
            xml: xmlOf(
              "",
              scoreWhen(
                `<qti-member><qti-variable identifier="R"/><qti-multiple><qti-base-value base-type="string"> red </qti-base-value><qti-base-value base-type="string">blue</qti-base-value></qti-multiple></qti-member>`,
              ),
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "two keys reading as one: the last stands",
            text: "7",
            want: true,
            xml: xmlOf(
              `<qti-mapping default-value="0"><qti-map-entry map-key="7" mapped-value="0" case-sensitive="true"/><qti-map-entry map-key=" 7" mapped-value="1" case-sensitive="true"/></qti-mapping>`,
              mapped,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "two case-sensitive keys reading as one, a case-insensitive one between: the old lookup, case-sensitive first",
            text: "7",
            want: true,
            xml: xmlOf(
              `<qti-mapping default-value="0"><qti-map-entry map-key="7" mapped-value="1" case-sensitive="true"/><qti-map-entry map-key="7" mapped-value="0" case-sensitive="false"/><qti-map-entry map-key=" 7" mapped-value="1" case-sensitive="true"/></qti-mapping>`,
              mapped,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "two case-insensitive keys reading as one folded: the last stands",
            text: "cat",
            want: true,
            xml: xmlOf(
              `<qti-mapping default-value="0"><qti-map-entry map-key="Cat" mapped-value="0" case-sensitive="false"/><qti-map-entry map-key="cat " mapped-value="1" case-sensitive="false"/></qti-mapping>`,
              mapped,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "a qti-substring literal stays as written",
            text: "3 + 4 = 7",
            want: true,
            xml: xmlOf(
              "",
              scoreWhen(
                `<qti-substring case-sensitive="true"><qti-base-value base-type="string">+ 4</qti-base-value><qti-variable identifier="R"/></qti-substring>`,
              ),
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "a string-match substring literal stays as written",
            text: "2 x 3 apples",
            want: true,
            xml: xmlOf(
              "",
              scoreWhen(
                `<qti-string-match case-sensitive="true" substring="true"><qti-variable identifier="R"/><qti-base-value base-type="string">2 x</qti-base-value></qti-string-match>`,
              ),
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "control: a wrong answer stays wrong",
            text: "(8*1)+(3*0.2)",
            want: false,
            xml: xmlOf(
              correctOf("(8 * 1) + (3 * 0.1)"),
              matchCorrect,
              "qti-text-entry-interaction",
            ),
          },
          {
            note: "control: x is never times",
            text: "2x3",
            want: false,
            xml: xmlOf(correctOf("2 * 3"), matchCorrect, "qti-text-entry-interaction"),
          },
        ],
        oracle:
          "DEV-RULINGS §1; beyond-qti-2 normalize-text.ts:18-40, :85-110; comparison.ts matchValues; assessment-item.ts:600-635",
        suite: "processing/alpha/timeback-text-entry-keys",
      },
      ({ note, text, want, xml }) => {
        assert.strictEqual(correct(xml, text), want, note);
      },
    ),
  );

  it("leaves an item whose string responses no text interaction binds as it is", () => {
    const root = rootOf(
      xmlOf(correctOf(" x "), matchCorrect, "qti-text-entry-interaction").replace(
        '<qti-text-entry-interaction response-identifier="R"/>',
        "<span/>",
      ),
    );
    assert.strictEqual(textEntryKeys(root), root);
  });

  it("leaves a response that only a modal feedback's text-entry names as it is, as the binding does", () => {
    const root = rootOf(
      xmlOf(correctOf(" x "), matchCorrect, "qti-text-entry-interaction")
        .replace('<qti-text-entry-interaction response-identifier="R"/>', "<span/>")
        .replace(
          "</qti-response-processing>",
          '</qti-response-processing><qti-modal-feedback outcome-identifier="SCORE" identifier="1" show-hide="show"><qti-content-body><qti-text-entry-interaction response-identifier="R"/></qti-content-body></qti-modal-feedback>',
        ),
    );
    assert.strictEqual(textEntryKeys(root), root);
  });

  it("reads an extended-text's keys as a text-entry's", () => {
    assert.isTrue(
      correct(xmlOf(correctOf("2 / 3"), matchCorrect, "qti-extended-text-interaction"), "2/3"),
    );
  });
});
