/**
 * The comparison names how an entry differs, as data, over every pair of a small box of texts as
 * a source and an export: equal bytes are `byte-identical`; a source that is no XML document
 * differs by its `bytes`; a source that is one, against an export that is none, is
 * `export-not-well-formed`, a defect of the export, never a byte difference; and two documents are
 * `canonical-equal` or differ in their `canonical` forms. The oracle is XML 1.0's well-formedness
 * (section 2.1: an element that starts must end, so `<a>` and `<a` are no documents) and Canonical
 * XML 1.0's form of an empty element (section 1.1: written as a start-tag and an end-tag, so `<a/>`
 * and `<a></a>` are one form), stated for each text by hand.
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import { boxHolds } from "#pantry/test/box.ts";
import { compareSource } from "#pantry/export/compare.ts";
import type { Outcome } from "#pantry/export/outcome.ts";

/**
 * The texts of the box, each with its canonical form by hand: none for a text that is no XML
 * document.
 */
const texts = [
  { canonical: Option.some("<a></a>"), text: "<a/>" },
  { canonical: Option.some("<a></a>"), text: "<a></a>" },
  { canonical: Option.some("<b></b>"), text: "<b/>" },
  { canonical: Option.none<string>(), text: "<a>" },
  { canonical: Option.none<string>(), text: "<a" },
] as const;

/**
 * A pair of the box: a source text and an export text.
 */
type Pair = readonly [(typeof texts)[number], (typeof texts)[number]];

/**
 * Every pair of {@link texts}.
 */
const pairs: Gen<Pair> = (source) => [source.draw(element(texts)), source.draw(element(texts))];

/**
 * What a pair of the box reaches: each outcome and each difference the comparison names.
 */
type Reached =
  | "byte-identical"
  | "bytes"
  | "canonical"
  | "canonical-equal"
  | "export-not-well-formed";

/**
 * The kind the oracle states for a pair.
 *
 * @param pair - The source and the export.
 * @returns The outcome's kind, or the difference's tag.
 */
const kindStated = ([source, exported]: Pair): Reached => {
  if (source.text === exported.text) {
    return "byte-identical";
  }

  return Option.match(source.canonical, {
    onNone: () => "bytes",
    onSome: (form) =>
      Option.match(exported.canonical, {
        onNone: () => "export-not-well-formed",
        onSome: (other) => (form === other ? "canonical-equal" : "canonical"),
      }),
  });
};

/**
 * The kind of an outcome, its difference's tag where it differs.
 *
 * @param outcome - The outcome.
 * @returns The kind.
 */
const kindOf = (outcome: Outcome): string =>
  outcome.kind === "differs" ? outcome.difference._tag : outcome.kind;

describe("export/compare", () => {
  it.effect(
    `names how every pair of a box of texts differs, a source document against an export that is none export-not-well-formed: ${String(texts.length ** 2)} pairs`,
    (ctx) =>
      Effect.andThen(
        boxHolds(pairs, texts.length ** 2),
        searched(
          ctx,
          exhaust(
            {
              box: "every pair of <a/>, <a></a>, <b/>, <a> and <a as a source and an export",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<Reached>([
                "byte-identical",
                "bytes",
                "canonical",
                "canonical-equal",
                "export-not-well-formed",
              ]),
              generator: pairs,
              literal: (pair) => Formatter.format(pair.map(({ text }) => text)),
              oracle: {
                kind: "specification",
                name: "XML 1.0 section 2.1's well-formedness and Canonical XML 1.0 section 1.1's form of an empty element, stated for each text by hand",
              },
              suite: "export/compare/differences",
            },
            (pair, c) =>
              Effect.map(
                compareSource(
                  new Map([["entry", new TextEncoder().encode(pair[0].text)]]),
                  new Map([["entry", new TextEncoder().encode(pair[1].text)]]),
                ),
                (report) => {
                  const stated = kindStated(pair);

                  c.note(stated);
                  assert.deepStrictEqual(
                    report.map(({ outcome }) => kindOf(outcome)),
                    [stated],
                    Formatter.format(pair.map(({ text }) => text)),
                  );
                },
              ),
          ),
        ),
      ),
  );
});
