/**
 * The identifier of an element an interaction owns inside its content, a `qti-hottext` of a Hot
 * Text and a `qti-gap` of a Gap Match, read as an identifier attribute is.
 *
 * The oracle is the ASI XSD, read by eye: a hottext's and a gap's `identifier` is an
 * `IdentifierDType`, an `xs:NCName`, whose whitespace facet is `collapse`, and an NCName holds no
 * inner whitespace, so `identifier=" H1 "` names `H1` and `identifier=" G1 "` names `G1`. The page
 * posts the identifier its payload carries, and a choice's `match-group` and the values a page
 * restores name `H1` and `G1`, so the payload must carry the name, never the padded text.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { configure } from "#plate/configuration.ts";
import { redactedInteractionsIn } from "#plate/model/interactions.ts";
import { interactionPayload } from "#plate/payload.ts";
import type { PairedInteraction } from "#plate/payload.ts";
import { redactItem } from "#plate/redact/walk.ts";
import { previewSeed } from "#plate/seed.ts";
import { admitted } from "#plate/test/admitted.ts";
import { feedbackHidden, pageOf, shownToCandidate } from "#plate/test/page.ts";
import { acceptedItem } from "#plate/validate/verdict.ts";

/**
 * Write an item whose one interaction is bound to `RESPONSE`.
 *
 * @param identifier The item's identifier.
 * @param declaration The `RESPONSE` declaration's `cardinality` and `base-type` attributes.
 * @param interaction The interaction, as XML text.
 * @returns The item's text.
 */
const itemXml = (identifier: string, declaration: string, interaction: string): string =>
  [
    `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="Owned identifiers" adaptive="false" time-dependent="false">`,
    `<qti-response-declaration identifier="RESPONSE" ${declaration}/>`,
    `<qti-item-body>${interaction}</qti-item-body>`,
    "</qti-assessment-item>",
  ].join("");

/**
 * A Hot Text whose one hottext writes its identifier `H1` with a space on each side.
 */
const paddedHottext = itemXml(
  "padded-hottext",
  'cardinality="single" base-type="identifier"',
  '<qti-hottext-interaction response-identifier="RESPONSE"><p>Pick <qti-hottext identifier=" H1 ">this</qti-hottext>.</p></qti-hottext-interaction>',
);

/**
 * A Gap Match whose one gap writes its identifier `G1` with a space on each side, and whose one gap
 * text may fill that gap alone.
 */
const paddedGap = itemXml(
  "padded-gap",
  'cardinality="single" base-type="directedPair"',
  [
    '<qti-gap-match-interaction response-identifier="RESPONSE">',
    '<qti-gap-text identifier="W" match-max="1" match-group="G1">word</qti-gap-text>',
    '<p>Fill <qti-gap identifier=" G1 "/>.</p>',
    "</qti-gap-match-interaction>",
  ].join(""),
);

/**
 * Open an item as the database admitted it and give its one interaction's payload, as a page that
 * shows no feedback and holds no value is given it.
 *
 * @param location The item's location.
 * @param text The item's text.
 * @returns The interaction and its payload node.
 */
const payloadOf = Effect.fnUntraced(function* payloadOf(location: string, text: string) {
  const verdict = yield* admitted(location, new TextEncoder().encode(text));
  const accepted = Option.getOrElse(acceptedItem(verdict), () =>
    assert.fail(`${location} is not accepted: ${verdict.kind}`),
  );
  const page = pageOf(Result.getOrThrow(redactItem(accepted, shownToCandidate, feedbackHidden)), {
    configuration: yield* configure({ seed: previewSeed("owned-elements") }),
    instance: "owned-elements",
  });
  const [interaction] = redactedInteractionsIn(page.redacted.body);

  return interaction === undefined
    ? assert.fail(`${location} holds no interaction`)
    : interactionPayload(interaction, page.view);
});

/**
 * Give the identifiers a Hot Text's payload posts, one per hottext that is a choice.
 *
 * @param paired The interaction and its payload node.
 * @returns The identifiers, in the payload's order.
 */
const hottextIdentifiers = (paired: PairedInteraction): readonly string[] =>
  paired.kind === "hottext"
    ? [...paired.payload.hottexts.values()].flatMap((part) =>
        part.kind === "choice" ? [part.identifier] : [],
      )
    : assert.fail(`a ${paired.kind} is no Hot Text`);

/**
 * Give the identifiers of the gaps a Gap Match's payload shows.
 *
 * @param paired The interaction and its payload node.
 * @returns The identifiers, in document order.
 */
const gapIdentifiers = (paired: PairedInteraction): readonly string[] =>
  paired.kind === "gap-match"
    ? paired.payload.gaps.map((gap) => gap.identifier)
    : assert.fail(`a ${paired.kind} is no Gap Match`);

describe("the identifier of an element an interaction owns", () => {
  it.effect("a hottext's identifier written with outer spaces posts the identifier it names", () =>
    Effect.gen(function* paddedHottextPosts() {
      const paired = yield* payloadOf("items/padded-hottext.xml", paddedHottext);

      assert.deepStrictEqual(hottextIdentifiers(paired), ["H1"]);
    }),
  );

  it.effect(
    "a gap's identifier written with outer spaces is the identifier it names, which a gap text's match-group lists",
    () =>
      Effect.gen(function* paddedGapNames() {
        const paired = yield* payloadOf("items/padded-gap.xml", paddedGap);

        assert.deepStrictEqual(gapIdentifiers(paired), ["G1"]);
      }),
  );
});
