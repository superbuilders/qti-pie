import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element, map } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { composed } from "#pantry/grammar/compose.ts";
import { shredGrammarOf } from "#pantry/model/composed.ts";
import { shred } from "#pantry/model/shred.ts";
import { searchWidth } from "#pantry/test/settings.ts";

/**
 * The composed grammar's shredding view.
 */
const grammar = shredGrammarOf(Result.getOrThrow(composed()));

/**
 * Shred an item whose root carries an `xsi:type`, its prefix `t` bound to the item's namespace.
 *
 * @param type - The `xsi:type` value as written.
 * @returns The refusal's reason, or `read` where the item shreds.
 */
const shredTyped = (type: string) =>
  readXml(
    new TextEncoder().encode(
      `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:t="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:type="${type}" identifier="i" title="t" adaptive="false" time-dependent="false"/>`,
    ),
  ).pipe(
    Effect.flatMap((xml) => shred(xml, grammar)),
    Effect.match({
      onFailure: (error) => (error._tag === "UnmodeledVocabulary" ? error.reason : error._tag),
      onSuccess: () => "read",
    }),
  );

/**
 * The pieces an `xsi:type` value is written with: the bound prefix `t`, an unbound `x`, the colon,
 * a character an NCName holds but never begins with (`-`, `9`, `.`), one it may begin with (`_`),
 * the space its whitespace collapses, and the local name of the item's declared type.
 */
const typePieces = ["t", "x", ":", "-", "9", ".", "_", " ", "AssessmentItemDType"] as const;

/**
 * An NCName written in ASCII, every piece's alphabet: a letter or `_`, then letters, digits, `.`,
 * `-` and `_` (Namespaces in XML 1.0 §3 [4], restricted to ASCII).
 */
const asciiNcName = regex("^[A-Za-z_][A-Za-z0-9._-]*$", "u");

/**
 * How shredding reads an item whose `xsi:type` is a value, as XML Schema 1.0 Part 1 §3.3.4 states
 * it: collapsed, a value that is no QName (Namespaces in XML 1.0 §4 [7] to [9]) or whose prefix no
 * declaration binds fails clause 4.1; one in scope that names no type of the pinned schemas fails
 * clause 4.2; the item's own declared type governs it.
 *
 * @param value - The value as written, of {@link typePieces}.
 * @returns How the item is read.
 */
const typedReadingOf = (value: string): "read" | "type-unknown" | "type-unresolved" => {
  const written = value.replaceAll(regex(" +", "gu"), " ").trim();
  const parts = written.split(":");
  if (parts.length > 2 || !parts.every((part) => asciiNcName.test(part))) {
    return "type-unresolved";
  }

  const [prefix, local] = parts.length === 2 ? parts : ["", written];
  if (prefix !== "" && prefix !== "t") {
    return "type-unresolved";
  }

  return local === "AssessmentItemDType" ? "read" : "type-unknown";
};

describe("shred", () => {
  it.effect(
    "refuses an xsi:type value that is no QName in scope as type-unresolved, and one that names no type as type-unknown: every value of up to 3 of 9 pieces, exhausted",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every xsi:type value of up to 3 of t, x, the colon, -, 9, ., _, the space and AssessmentItemDType, on an item's root: 820 values",
            caseHang: Duration.minutes(1),
            concurrency: searchWidth,
            coverage: requiredInSpace<"read" | "type-unknown" | "type-unresolved">([
              "read",
              "type-unknown",
              "type-unresolved",
            ]),
            generator: map(array(element(typePieces), { max: 3, min: 0 }), (written) =>
              written.join(""),
            ),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "XML Schema 1.0 Part 1 §3.3.4 clauses 4.1 and 4.2 over Namespaces in XML 1.0 §4's QName, restricted to the ASCII the pieces are written in: typedReadingOf",
            },
            suite: "model/shred/xsi-type",
          },
          (value, c) =>
            Effect.map(shredTyped(value), (reading) => {
              const expected = typedReadingOf(value);
              c.note(expected);

              assert.strictEqual(reading, expected, JSON.stringify(value));
            }),
        ),
      ),
  );
});
