/**
 * Match's and Gap Match's binding.
 *
 * The binding is held to the class descriptions' sentences: "The MatchInteraction must be bound to
 * a response variable with base-type directedPair and either single or multiple cardinality"
 * (section 5.89), and the GapMatchInteraction the same "depending on the number of gaps" (section
 * 5.57), which reading `gap-match-cardinality` reads for two or more gaps.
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
import { readSource } from "#plate/document/read.ts";
import { admittedItem } from "#plate/test/admitted.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * Write an item whose one interaction is bound to `RESPONSE`, declared with a base type and a
 * cardinality.
 *
 * @param interaction The interaction, as XML text.
 * @param baseType The declaration's `base-type`.
 * @param cardinality The declaration's `cardinality`.
 * @returns The item's text.
 */
const itemXml = (interaction: string, baseType: string, cardinality: string): string =>
  [
    '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item" title="Item" adaptive="false" time-dependent="false">',
    `<qti-response-declaration identifier="RESPONSE" cardinality="${cardinality}" base-type="${baseType}"/>`,
    `<qti-item-body>${interaction}</qti-item-body>`,
    "</qti-assessment-item>",
  ].join("");

/**
 * A Match of one source and one target.
 */
const match = [
  '<qti-match-interaction response-identifier="RESPONSE">',
  '<qti-simple-match-set><qti-simple-associable-choice identifier="A" match-max="1">a</qti-simple-associable-choice></qti-simple-match-set>',
  '<qti-simple-match-set><qti-simple-associable-choice identifier="B" match-max="1">b</qti-simple-associable-choice></qti-simple-match-set>',
  "</qti-match-interaction>",
].join("");

/**
 * A Gap Match of one gap text and one gap, so either cardinality the class names binds it.
 */
const gapMatch = [
  '<qti-gap-match-interaction response-identifier="RESPONSE">',
  '<qti-gap-text identifier="W" match-max="1">word</qti-gap-text>',
  '<p>Fill <qti-gap identifier="G"/>.</p>',
  "</qti-gap-match-interaction>",
].join("");

/**
 * The interactions the binding is held over, by the kind plate builds each as.
 */
const interactions = { "gap-match": gapMatch, match } as const;

/**
 * The kinds of {@link interactions}, every one of which the box reaches.
 */
const kinds = ["match", "gap-match"] as const;

/**
 * A case of the binding box: an interaction, by its kind, and the cardinality of the `directedPair`
 * declaration it is bound to.
 */
interface BindingCase {
  readonly cardinality: "multiple" | "single";
  readonly kind: (typeof kinds)[number];
}

/**
 * Draw a case of the binding box: each interaction, under each cardinality its class names.
 */
const bindingCase: Gen<BindingCase> = (source) => ({
  cardinality: source.draw(element(["single", "multiple"] as const)),
  kind: source.draw(element(kinds)),
});

/**
 * How many cases {@link bindingCase} draws: two interactions, each under two cardinalities.
 */
const BINDING_CASES = 2 * 2;

/**
 * A case of the binding box may run this long before it is stopped and reported.
 */
const caseHang = Duration.seconds(30);

describe("the binding of Match and Gap Match", () => {
  it.effect(
    `builds each bound to directedPair, single or multiple: ${String(BINDING_CASES)} items`,
    (ctx) =>
      Effect.andThen(
        boxHolds(bindingCase, BINDING_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "a Match of one source and one target and a Gap Match of one gap text and one gap, each bound to directedPair of single or of multiple cardinality",
              caseHang,
              coverage: requiredInSpace<BindingCase["kind"]>(kinds),
              generator: bindingCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the class descriptions: a Match is bound to directedPair of single or multiple cardinality (section 5.89), and a Gap Match the same depending on the number of gaps (section 5.57), either cardinality for one gap (reading `gap-match-cardinality`), so each is built as its interaction",
              },
              suite: "plate/interactions/match-binding",
            },
            (drawn, c) =>
              Effect.gen(function* builtAsBound() {
                c.note(drawn.kind);

                const source = yield* readSource(
                  "items/item.xml",
                  new TextEncoder().encode(
                    itemXml(interactions[drawn.kind], "directedPair", drawn.cardinality),
                  ),
                );

                assert.strictEqual(
                  admittedItem(source).body[0]?.kind,
                  drawn.kind,
                  Formatter.format(drawn),
                );
              }),
          ),
        ),
      ),
  );
});
