/**
 * The repair ids Timeback stores (`RepairRule` of `#timeback/schema.ts`) against the converter's
 * own record: every step id metis's QTICONVERT munge fired over TimeBack's items in census v7
 * (~/.cache/metis/QTICONVERT-scratch/lists/rules-fired-v7.txt, 2026-12-11: 87 alphatest-import
 * rules of the TimeBack profile, by their ids before any detail), qti-pie's fallbacks it names and
 * `convertTimeBackItem`'s tree steps, is a `RepairRule`, within its bound; a rule's detail text, a
 * lowercase rule or a bare word is not.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { repairRulePattern } from "#timeback/schema.ts";

/**
 * Each step id the converter records.
 */
const fired: readonly string[] = [
  "fallback text-entry-normalise",
  "fallback typed-number-reading",
  "fallback gap-capacity",
  "step shared-responses",
  "step repeated-gaps",
  "step gap-bins",
  "step stray-choices",
  "step repeated-pool-choices",
  "step choice-identity",
  "step enterable-keys",
  "codemod score-decl",
  "codemod full-marks",
  "C-ATTR-HTML-BOOLEAN",
  "C-ATTR-KEBAB",
  "C-ATTR-MATHML-CLASS",
  "C-ATTR-UNADMITTED",
  "C-BODY-AUDIO-TYPE",
  "C-BODY-BLOCK-NESTING",
  "C-BODY-DETAILS",
  "C-BODY-HOTTEXT-NAME",
  "C-BODY-HTML",
  "C-BODY-HTML-CONTENT",
  "C-BODY-HTML-PARSE-ONCE",
  "C-BODY-IMG-ALT",
  "C-BODY-INLINE",
  "C-BODY-INTERACTION-INLINE",
  "C-BODY-MADEUP",
  "C-BODY-MATH-SPOKEN",
  "C-BODY-MATTEXT",
  "C-BODY-NS-MATHML",
  "C-BODY-NS-SVG",
  "C-BODY-NS-XHTML",
  "C-BODY-PRESENTATION",
  "C-BODY-PROMPT",
  "C-BODY-QTI-PREFIX",
  "C-BODY-STYLE",
  "C-BODY-SVG",
  "C-CATALOG-EMPTY",
  "C-CATALOG-PLACE",
  "C-CATALOG-READ-ALOUD",
  "C-CATALOG-STANDARDS",
  "C-DEL-EDITOR-ATTR",
  "C-DEL-HIDDEN",
  "C-DEL-ITEM-METADATA",
  "C-DEL-MODAL-FEEDBACK-UUID",
  "C-DEL-STANDARDS-ATTR",
  "C-EXT-RUBRIC-VERBATIM",
  "C-FIX-CALCULATOR-TYPE",
  "C-FIX-CHOICE-EMPTY",
  "C-FIX-CHOICE-REQUIRED",
  "C-FIX-CHOICE-STRAY",
  "C-FIX-CORRECT-IDENTIFIER",
  "C-FIX-DECLARATION-DUPLICATE",
  "C-FIX-DECLARATION-FILL",
  "C-FIX-DECLARATION-ORDER",
  "C-FIX-DETAILS-PLACE",
  "C-FIX-DUPLICATE-CHOICE",
  "C-FIX-DUPLICATE-HTML-ID",
  "C-FIX-EMPTY",
  "C-FIX-EQUAL-IDENTIFIER",
  "C-FIX-FEEDBACK-BARE",
  "C-FIX-FEEDBACK-BLOCK",
  "C-FIX-FEEDBACK-BODY",
  "C-FIX-FEEDBACK-INLINE",
  "C-FIX-FEEDBACK-SHOW-HIDE",
  "C-FIX-GAP-PLACE",
  "C-FIX-HOTTEXT-EMPTY",
  "C-FIX-HOTTEXT-NESTED",
  "C-FIX-HOTTEXT-UNNAMED",
  "C-FIX-INLINE-PROMPT",
  "C-FIX-INTERACTION-ORDER",
  "C-FIX-ITEM-STRAY",
  "C-FIX-LIST-START",
  "C-FIX-MATH-TEXT",
  "C-FIX-MATHML-ANNOTATION",
  "C-FIX-MATHML-NESTED",
  "C-FIX-MATHML-OUTSIDE",
  "C-FIX-MEDIA-CONTENT",
  "C-FIX-MODAL-FEEDBACK-PLACE",
  "C-FIX-NESTED-INTERACTION",
  "C-FIX-NUMBER-LEXICAL",
  "C-FIX-OPERATOR-SCORE",
  "C-FIX-ORDER",
  "C-FIX-ORPHAN-GAP",
  "C-FIX-PCI-MARKUP",
  "C-FIX-PLACEHOLDER",
  "C-FIX-PLAYER-FALLBACK",
  "C-FIX-REQUIRED",
  "C-FIX-RESERVED-DECL",
  "C-FIX-RESPONSE-ELSE",
  "C-FIX-RESPONSE-THEN",
  "C-FIX-STIMREF-PLACE",
  "C-FIX-STIMREF-SELF",
  "C-FIX-STRING-MATCH-TRIM",
  "C-ID-NCNAME",
  "C-MEDIA-ABSENT-BODY",
  "C-ROOT-SCHEMA",
  "C-RP-TEMPLATE-URI",
  "C-TEXT-REPAIR",
];

/**
 * A repair id's grammar, as the schema's domain holds it.
 */
const rule = new RegExp(repairRulePattern, "u");

describe("RepairRule", () => {
  it("holds every step id the converter fired in census v7", () => {
    for (const id of fired) {
      assert.match(id, rule, id);
      assert.isAtMost(new TextEncoder().encode(id).length, 128, id);
    }
  });

  it("holds no rule's detail, lowercase rule or bare word", () => {
    for (const id of [
      "C-BODY-STYLE: a border on some of its sides deleted",
      "c-body-style",
      "body-style",
      "codemod",
      "step  shared-responses",
    ]) {
      assert.notMatch(id, rule, id);
    }
  });
});
