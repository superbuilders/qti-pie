/**
 * TimeBack's content as the suites grade it: the stored text repaired as a converter writes it
 * (`#processing/alpha/timeback-repairs.ts`, in plate's `convertTimeBackItem`'s order:
 * STORE-DECLARE's content rules and shims, QTI 2's gaps read, shared responses bound apart, every
 * tree repair, gaps that share an identifier written apart, the gap bins, stray choices, choices
 * repeated in one pool, the choices renamed, then the keys made enterable),
 * read by crust, and compiled by the core's own compile, as a grading service compiles it, after
 * its hand-off check. The old in-memory entry applied the same repairs in the same order, so each
 * suite's expectations, written against it and the old service, hold the repaired content to the
 * grades it gave.
 *
 * @module
 */
import { assert } from "@effect/vitest";
import { handoffRefusal } from "#processing/alpha/service.ts";
import type { GraderHosts } from "#processing/alpha/service.ts";
import { choiceIdentity } from "#processing/alpha/timeback/choice-identity.ts";
import { enterableKeys } from "#processing/alpha/timeback/enterable-keys.ts";
import { gapBins } from "#processing/alpha/timeback/gap-bins.ts";
import { repeatedGaps } from "#processing/alpha/timeback/repeated-gaps.ts";
import { treeFallbacks } from "#processing/alpha/timeback/stored-tree.ts";
import {
  codemodTimeBack,
  repairedTree,
  repeatedPoolChoices,
  sharedResponses,
  strayChoices,
  unprefixedGaps,
} from "#processing/alpha/timeback-repairs.ts";
import { repeatedChoice } from "#processing/compile/body.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { earningKey, enterableKey } from "#processing/compile/key.ts";
import { scoreWithinMaximum } from "#processing/compile/score-laws.ts";
import type { Digest } from "#processing/value.ts";
import type { Checked } from "#processing/operators/operator.ts";
import type { CustomOperator, OperatorNames } from "#processing/operator.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import { customOperatorOf } from "#processing/registry.ts";
import { noRubrics } from "#processing/rubric.ts";
import { rootOf } from "#processing/test/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A stored item's text with STORE-DECLARE's content rules and shims written.
 *
 * @param stored - The item's text, as the store holds it.
 * @returns The text.
 */
export const repairedText = (stored: string): string => {
  const read = codemodTimeBack(stored);

  return read.kind === "read" ? (read.codemodded?.xml ?? stored) : assert.fail(read.detail);
};

/**
 * A stored item's tree with every repair of the text and the tree written, its choices not yet
 * renamed.
 *
 * @param stored - The item's text, as the store holds it.
 * @returns The tree.
 */
export const repairedRoot = (stored: string): XmlElement =>
  repairedTree(
    sharedResponses(unprefixedGaps(rootOf(repairedText(stored))).root).root,
    new Set(treeFallbacks.map(({ id }) => id)),
  ).root;

/**
 * A stored item compiled as a grading service compiles its repaired content: the hand-off checked,
 * its choices renamed (a refusal of the rename is the core's `duplicate-identifier`, as the core
 * refuses the item unrenamed), then the core's compile (`compileItemWith`: QTI 3.0.1's choice law,
 * the compile, the key enterable and earning the maximum), over some custom operators.
 *
 * @param stored - The item's text, as the store holds it.
 * @param digest - The stored document's digest.
 * @param graderHosts - The grader hosts the service hands attempts off to.
 * @param operators - The custom operators: the suite's registry.
 * @returns The compiled item, or the first refusal.
 */
export const repairedItemOver = (
  stored: string,
  digest: Digest,
  graderHosts: GraderHosts,
  operators: (names: OperatorNames) => CustomOperator | undefined,
): Checked<CompiledItem> => {
  const tree = repairedRoot(stored);
  const handoff = handoffRefusal(tree, graderHosts);
  if (handoff !== undefined) {
    return { ok: false, refusal: handoff };
  }

  const renamed = choiceIdentity(
    repeatedPoolChoices(strayChoices(gapBins(repeatedGaps(tree).root).root).root).root,
  );

  if (renamed.kind === "refused") {
    return {
      ok: false,
      refusal: { code: "duplicate-identifier", detail: renamed.detail, place: renamed.place },
    };
  }

  const { root } = enterableKeys(tree, renamed.root);
  const repeated = repeatedChoice(root);
  if (repeated !== undefined) {
    return { ok: false, refusal: repeated };
  }

  const compiled = compileItemOver(root, digest, operatorTable, operators, noRubrics);
  const enterable = compiled.ok ? enterableKey(compiled.value) : compiled;
  const bounded = enterable.ok ? scoreWithinMaximum(enterable.value) : enterable;

  return bounded.ok ? { ok: true, value: earningKey(operatorTable, bounded.value) } : bounded;
};

/**
 * A stored item compiled as a grading service compiles its repaired content
 * ({@link repairedItemOver}), over the core's registry.
 *
 * @param stored - The item's text, as the store holds it.
 * @param digest - The stored document's digest.
 * @param graderHosts - The grader hosts the service hands attempts off to.
 * @returns The compiled item, or the first refusal.
 */
export const repairedItem = (
  stored: string,
  digest: Digest,
  graderHosts: GraderHosts,
): Checked<CompiledItem> => repairedItemOver(stored, digest, graderHosts, customOperatorOf);
