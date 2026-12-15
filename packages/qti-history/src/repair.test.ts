/**
 * The repair ids Timeback stores (`RepairRule` of `#qti-history/schema.schema.ts`) against the converter's
 * own record: every step id metis's QTICONVERT munge fired over TimeBack's items in census v7
 * (~/.cache/metis/QTICONVERT-scratch/lists/rules-fired-v7.txt, 2026-12-11: 87 alphatest-import
 * rules of the TimeBack profile, by their ids before any detail), qti-pie's fallbacks it names and
 * `convertTimeBackItem`'s tree steps, is a `RepairRule`, within its bound; a rule's detail text, a
 * lowercase rule or a bare word is not.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect } from "effect";
import { repairRulePattern } from "#qti-history/relations.schema.ts";

/**
 * Each step id the converter records.
 */
const fired = dictionary<string>([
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
]);

/**
 * A repair id's grammar, as the schema's domain holds it.
 */
const rule = regex(repairRulePattern, "u");

/**
 * The family of a fired id: the converter's text rules, shims, tree fallbacks and tree steps
 * (`codemod`, `fallback`, `step`), or alphatest-import's converter rules (`C-`).
 *
 * @param id - The id.
 * @returns Its family.
 */
const familyOf = (id: string): "codemod" | "fallback" | "rule" | "step" =>
  id.startsWith("C-")
    ? "rule"
    : id.startsWith("codemod ")
      ? "codemod"
      : id.startsWith("fallback ")
        ? "fallback"
        : "step";

/**
 * How an id is made into one the grammar must refuse: a rule's detail appended after it, its case
 * flipped (a rule id lowercased, a step id uppercased), its family's prefix dropped, its separator
 * doubled, or its family's prefix alone.
 */
const mutations = dictionary(["detail", "case", "bare", "doubled", "prefix"] as const);

/**
 * Each fired id made, by each mutation, into one the grammar must refuse.
 */
const refusedSpace: Gen<readonly [string, (typeof mutations)[number]]> = (source) => {
  const id = source.draw(word(fired));
  const mutation = source.draw(word(mutations));
  const ruleId = id.startsWith("C-");
  const [prefix = ""] = ruleId ? ["C"] : id.split(" ");
  switch (mutation) {
    case "detail":
      return [`${id}: a border on some of its sides deleted`, mutation];
    case "case":
      return [ruleId ? id.toLowerCase() : id.toUpperCase(), mutation];
    case "bare":
      return [ruleId ? id.slice(2) : id.slice(prefix.length + 1), mutation];
    case "doubled":
      return [ruleId ? id.replace("-", "--") : id.replace(" ", "  "), mutation];
    case "prefix":
      return [prefix, mutation];
  }
};

describe("RepairRule", () => {
  it.effect("holds every step id the converter fired in census v7", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every step id the converter fired in census v7 (FALLBACK-CENSUS)",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<"codemod" | "fallback" | "rule" | "step">([
            "codemod",
            "fallback",
            "rule",
            "step",
          ]),
          generator: word(fired),
          literal: (id: string) => JSON.stringify(id),
          oracle: {
            kind: "second-implementation",
            name: "census v7's record of the converter's fired step ids, each one the store must hold",
          },
          suite: "timeback/repair/fired",
        },
        (id: string, c) =>
          Effect.sync(() => {
            c.note(familyOf(id));
            assert.isTrue(rule.test(id), id);
            assert.isAtMost(new TextEncoder().encode(id).length, 128, id);
          }),
      ),
    ),
  );

  it.effect(
    "holds no rule's detail, case-flipped id, bare word, doubled separator or bare prefix",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every fired id of census v7, each with a detail appended, its case flipped, its prefix dropped, its separator doubled, and its prefix alone",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<(typeof mutations)[number]>([
              "bare",
              "case",
              "detail",
              "doubled",
              "prefix",
            ]),
            generator: refusedSpace,
            literal: ([id]) => JSON.stringify(id),
            oracle: {
              kind: "specification",
              name: "the repair id grammar: a family prefix, one space or one hyphen between lowercase (or, for C-, uppercase) words, nothing after",
            },
            suite: "timeback/repair/refused",
          },
          ([id, mutation], c) =>
            Effect.sync(() => {
              c.note(mutation);
              assert.isFalse(rule.test(id), id);
            }),
        ),
      ),
  );
});
