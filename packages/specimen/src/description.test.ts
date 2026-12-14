/**
 * What a description draws, judged against QTI and against the enumeration's own bound:
 *
 * - Feedback shows only where response processing can set it: a `qti-feedback-block` or
 *   `qti-modal-feedback` shows when its outcome holds its identifier (QTI 3.0.1 §5.33, §5.88), and
 *   an outcome with no default is NULL until a rule sets it (§5.97), so an item writing feedback
 *   with no rule setting `FEEDBACK` writes feedback that can never show.
 * - A query that fixes the child's response rules out an interaction that cannot give it before
 *   anything else is drawn, so an enumeration walks one branch for that interaction, never the
 *   stimulus, prompt and feedback under it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { enumerated, firstBranch } from "@bjornpagen/testing/enumerate";
import type { Branch } from "@bjornpagen/testing/enumerate";
import { recorder } from "@bjornpagen/testing/source";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import { described } from "#specimen/description.ts";
import { queryOf, sample } from "#specimen/specimen.ts";

/**
 * Every element of a document's tree, the root first.
 *
 * @param root The root.
 * @returns Its elements, in document order.
 */
const elementsOf = (root: Element): readonly Element[] => [
  root,
  ...root.children.flatMap((child) => (child.kind === "element" ? elementsOf(child) : [])),
];

/**
 * An item's elements.
 *
 * @param xml The item.
 * @returns Its elements.
 */
const itemElements = (xml: string): readonly Element[] =>
  elementsOf(Effect.runSync(readXml(new TextEncoder().encode(xml))).root);

/**
 * A query read from its pairs, which must name listed dimensions.
 *
 * @param pairs The pairs.
 * @returns The query.
 */
const fixed = (pairs: readonly (readonly [string, string])[]) =>
  Result.getOrElse(queryOf(pairs), (unreadable) =>
    assert.fail(`unreadable pair ${unreadable.key}=${unreadable.text}`),
  );

describe("a description's draw", () => {
  it("writes feedback only where a response rule sets FEEDBACK, an unscored Extended Text's too", () => {
    const held = fixed([
      ["kind", "extended-text"],
      ["extended-text.scoring", "unscored"],
    ]);
    const shown = sample(held, 1, 60).flatMap((specimen) => {
      const elements = itemElements(specimen.item.xml);
      const feedback = elements.filter(
        (each) => each.local === "qti-feedback-block" || each.local === "qti-modal-feedback",
      );
      const sets = elements.some(
        (each) =>
          each.local === "qti-set-outcome-value" &&
          each.attributes.some((at) => at.local === "identifier" && at.value === "FEEDBACK"),
      );

      return feedback.length > 0 && !sets ? [specimen.token] : [];
    });

    assert.deepStrictEqual(shown, [], "no case writes feedback that no rule can show");
  });

  it("rules out an interaction that cannot give the fixed response before drawing past it", () => {
    const held = fixed([["answer", "partial"]]);
    const generator = described(held);
    const recorded = recorder();
    const after = new Set(["feedback", "prompt", "stimulus"]);
    const walked: string[] = [];
    let branch: Option.Option<Branch> = Option.some(firstBranch);

    for (let step = 0; step < 400 && Option.isSome(branch); step += 1) {
      const next = enumerated(recorded, generator, branch.value);
      if (Option.isNone(next.generated.value)) {
        for (const label of next.generated.tape.spanLabel) {
          if (after.has(label)) {
            walked.push(label);
          }
        }
      }
      branch = next.next;
    }

    assert.deepStrictEqual(
      walked,
      [],
      "a ruled-out branch reaches no stimulus, prompt or feedback",
    );
  });
});
