/**
 * The roles of Alpha's PCI modules in the scoring law (`#processing/pci-roles.ts`), against
 * the law as Bjorn extended it on 2026-12-12: a tool's PCI is no scored part, so an item of the
 * calculator alone compiles unscored, with no SCORE and no response processing; an item that also
 * holds a scored interaction declares that interaction's scoring; and a PCI of no registered module
 * is a scored part as before.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect } from "effect";
import { alphaPciTypeIdentifierOf } from "#processing/pci-roles.ts";
import { templateNames } from "#processing/test/templates.ts";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";
import { nullOf, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * A PCI of a type identifier, bound to a response, as the converter writes the calculator.
 *
 * @param response The response it binds.
 * @param typeIdentifier Its type identifier.
 * @returns The PCI.
 */
const pci = (response: string, typeIdentifier: string): string =>
  `<qti-portable-custom-interaction response-identifier="${response}" module="calculator" custom-interaction-type-identifier="${typeIdentifier}" data-expression="moles / volume" data-output="number" data-sig-figs="4"><qti-interaction-modules><qti-interaction-module id="calculator" primary-path="media/calculator.js"/></qti-interaction-modules><qti-interaction-markup><p>Moles <span class="alpha-input" data-variable="moles"></span></p><p>Volume <span class="alpha-input" data-variable="volume"></span></p><p>Molarity <span class="alpha-output"></span></p></qti-interaction-markup></qti-portable-custom-interaction>`;

/**
 * A choice interaction bound to `CHOICE`, its correct answer `A`.
 */
const choice =
  '<qti-choice-interaction response-identifier="CHOICE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction>';

/**
 * An item of declarations, a body and, after it, response processing.
 *
 * @param declarations Its declarations.
 * @param body Its body.
 * @param processing Its response processing, empty for none.
 * @returns The item.
 */
const item = (declarations: string, body: string, processing: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="calculator" title="Calculator" adaptive="false" time-dependent="false">${declarations}<qti-item-body>${body}</qti-item-body>${processing}</qti-assessment-item>`;

/**
 * The calculator's response's declaration.
 */
const calculatorResponse =
  '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>';

/**
 * The choice's response's declaration, SCORE, and the processing that scores it alone.
 */
const choiceScored = {
  declarations:
    '<qti-response-declaration identifier="CHOICE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>',
  processing:
    '<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="CHOICE"/><qti-correct identifier="CHOICE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>',
} as const;

describe("a tool's PCI in the scoring law", () => {
  it("compiles an item of the calculator alone unscored, with no SCORE and no response processing", () => {
    const compiled = compiledFrom(
      item(calculatorResponse, pci("RESPONSE", alphaPciTypeIdentifierOf("calculator")), ""),
    );

    assert.isTrue(compiled.ok, compiled.ok ? "" : compiled.refusal.detail);
  });

  it("still asks an item of the calculator and a scored interaction to score that interaction", () => {
    const body = `${pci("RESPONSE", alphaPciTypeIdentifierOf("calculator"))}${choice}`;
    const unscored = compiledFrom(
      item(`${calculatorResponse}${choiceScored.declarations}`, body, ""),
    );
    const scored = compiledFrom(
      item(`${calculatorResponse}${choiceScored.declarations}`, body, choiceScored.processing),
    );

    assert.isFalse(unscored.ok, "an item whose choice is scored by nothing is refused");
    assert.include(JSON.stringify(unscored), "qti-response-processing");
    assert.isTrue(scored.ok, scored.ok ? "" : scored.refusal.detail);
  });

  it("counts the PCI of a module no registry names, and of an Alpha interaction, as a scored part", () => {
    const unregistered = compiledFrom(
      item(calculatorResponse, pci("RESPONSE", "calculator_U3_L15_0"), ""),
    );
    const interaction = compiledFrom(
      item(calculatorResponse, pci("RESPONSE", alphaPciTypeIdentifierOf("enter-numbers")), ""),
    );

    assert.isFalse(unregistered.ok, "an unregistered PCI with no scoring is refused");
    assert.isFalse(interaction.ok, "an Alpha interaction with no scoring is refused");
  });
});

/**
 * The published templates that score an identifier response: every one but the point template.
 */
const choiceTemplates = templateNames.filter((name) => name !== "map_response_point");

/**
 * The choices of the scored item, `A` to `D`, drawn by place.
 */
const choiceCount = 4;

/**
 * One case: a published template scoring a choice item, the choice answered (by place, or none at
 * the place past the last), and whether the calculator beside it shows a result.
 */
interface ToolCase {
  readonly answered: number;
  readonly shows: boolean;
  readonly template: (typeof choiceTemplates)[number];
}

/**
 * Every case: each template, each choice or none, the calculator showing a result or not.
 */
const toolCases: Gen<ToolCase> = (source) => ({
  answered: source.draw(int(0, choiceCount)),
  shows: source.draw(boolean),
  template: choiceTemplates[source.draw(int(0, choiceTemplates.length - 1))] ?? "match_correct",
});

/**
 * A choice item scored by a published template, keyed `A` and mapped `A` 1, `B` 0.5, with the
 * calculator beside it bound to `CALC` where `withTool`.
 *
 * @param template The template's name.
 * @param withTool Whether the calculator stands beside the choice.
 * @returns The item.
 */
const scoredItem = (template: string, withTool: boolean): string => {
  const choices = Array.from({ length: choiceCount }, (_, index) => {
    const identifier = String.fromCodePoint(65 + index);

    return `<qti-simple-choice identifier="${identifier}">${identifier}</qti-simple-choice>`;
  }).join("");

  return item(
    `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/><qti-map-entry map-key="B" mapped-value="0.5"/></qti-mapping></qti-response-declaration>${withTool ? '<qti-response-declaration identifier="CALC" cardinality="single" base-type="string"/>' : ""}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-outcome-declaration identifier="FEEDBACKBASIC" cardinality="single" base-type="identifier"/>`,
    `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">${choices}</qti-choice-interaction>${withTool ? pci("CALC", alphaPciTypeIdentifierOf("calculator")) : ""}`,
    `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/${template}.xml"/>`,
  );
};

/**
 * The SCORE and the credit an item grades an answer to, or why it does not.
 *
 * @param text The item.
 * @param responses Each response's value.
 * @returns What it grades, as text to compare.
 */
const scoreOf = (text: string, responses: ReadonlyMap<string, Value>): string => {
  const compiled = compiledFrom(text);

  if (!compiled.ok) {
    return `refused: ${compiled.refusal.detail}`;
  }

  const graded = gradedOnce(compiled.value, responses, new Map());

  return "result" in graded && graded.result.kind === "done"
    ? JSON.stringify([graded.result.outcomes.get("SCORE"), graded.result.credit])
    : "not graded";
};

describe("a tool's PCI beside a scored item", () => {
  it.effect(
    `never changes the item's score or its credit: ${String(choiceTemplates.length * (choiceCount + 1) * 2)} cases`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every published template scoring a four-choice item, every choice or none, with the calculator beside it showing a result or not",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"answered" | "unanswered">(["answered", "unanswered"]),
            generator: toolCases,
            literal: ({ answered, shows, template }) =>
              `${template}, choice ${String(answered)}, calculator ${shows ? "showing" : "empty"}`,
            oracle: {
              kind: "specification",
              name: "the scoring law as Bjorn extended it on 2026-12-12: a tool's PCI is no scored part",
            },
            suite: "processing/pci-roles/tool-beside-scored",
          },
          ({ answered, shows, template }, c) =>
            Effect.sync(() => {
              c.note(answered < choiceCount ? "answered" : "unanswered");

              const picked: Value =
                answered < choiceCount
                  ? textValue("identifier", String.fromCodePoint(65 + answered))
                  : nullOf({ base: "identifier", cardinality: "single" });
              const calculator: Value = shows
                ? textValue("string", "3.000")
                : nullOf({ base: "string", cardinality: "single" });
              const alone = scoreOf(
                scoredItem(template, false),
                new Map<string, Value>([["RESPONSE", picked]]),
              );
              const beside = scoreOf(
                scoredItem(template, true),
                new Map<string, Value>([
                  ["CALC", calculator],
                  ["RESPONSE", picked],
                ]),
              );

              assert.notInclude(alone, "refused");
              assert.strictEqual(beside, alone);
            }),
        ),
      ),
  );
});
