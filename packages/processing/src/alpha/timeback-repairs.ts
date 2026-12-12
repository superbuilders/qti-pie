/**
 * `@qti-pie/processing/alpha/timeback-repairs.ts`: the TimeBack fallbacks (docs/spec-readings.md,
 * reading `census-retired-timeback-fallbacks`) as repairs a converter writes into the content, each
 * by its census id, so the converter records exactly which ones changed an item. Nothing grades an
 * item through them: TimeBack's items are graded by the core's own `compileItem`, the one compile
 * of an item, so what QTI 3.0.1 refuses no repair left undone can make gradable. Three kinds,
 * applied in this order, since each was written against the output of those before it:
 *
 * - STORE-DECLARE's text rules (`RULES`): {@link codemodContent} applies the `content` rules, then
 *   {@link codemodShims} the rules once applied in memory only and never written
 *   (`multi-correct-outside`, `ggm-image`, `full-marks`), now repairs the converter writes and
 *   records; {@link codemodTimeBack} is the two in one call. Each gives the text and the ids of the
 *   rules that changed it.
 * - The tree's fallbacks ({@link treeFallbacks}), on the tree read from that text:
 *   {@link repairedTree} applies those a converter chooses, in their array's order, and names the
 *   ones that changed it. Each one's `apply` returns its argument itself where it changes nothing,
 *   so a fallback changed an item exactly where its result is another object.
 * - Then gaps that share an identifier written apart ({@link repeatedGaps}, recorded answers mapped
 *   by {@link repeatedGapAnswers}), and the gap bins ({@link gapBins}): a Gap Match whose gaps are
 *   bins rewritten as a Graphic Gap Match or a Match, every identifier and pair kept, an image
 *   drawn where the item has none ({@link binsSvg}, stored at its `path`), an interaction no
 *   rewrite is exact for listed.
 * - Then the choices interactions repeat one another's identifiers by ({@link choiceIdentity},
 *   fallback `choice-identity-per-interaction`): renamed by a recorded table, by which
 *   {@link renamedAnswers} maps an item's recorded answers.
 * - Last, keys no child can enter ({@link enterableKeys}): a repeated key value dropped, else the
 *   unenterable key dropped, each recorded as the key's fate.
 *
 * The typed readings among the tree's fallbacks (`text-entry-normalise`,
 * `string-number-comparison`, `typed-number-reading`) write the operators `normalize-text`,
 * `read-number` and `read-integer` into the content; their functions ({@link normalizeText},
 * {@link readNumber}, {@link readInteger}) are exported here too, the very ones the registry
 * entries call, for a converter that reads a text as the content will.
 *
 * Writing a repaired tree back as text needs a reader and writer of XML that keeps what this
 * package's `XmlElement` drops (comments, prefixes, the prolog); processing reads no text, so that
 * route lives with crust's reader and writer, in `@qti-pie/plate/alpha/timeback-repairs`.
 *
 * @module
 */
import { treeFallbacks } from "#processing/alpha/timeback/stored-tree.ts";
import type { TreeFallbackId } from "#processing/alpha/timeback/stored-tree.ts";
import { regex } from "arkregex";
import { codemodContent as vendoredContent, RULES } from "#processing/alpha/timeback-codemod.js";
import type { Codemodded } from "#processing/alpha/timeback-codemod.js";
import type { XmlElement } from "#processing/xml.ts";

export { RULES } from "#processing/alpha/timeback-codemod.js";
export type { Codemodded, Rule } from "#processing/alpha/timeback-codemod.js";
export { choiceIdentity, renamedAnswers } from "#processing/alpha/timeback/choice-identity.ts";
export type {
  ChoiceIdentity,
  ChoiceRename,
  FeedbackRenames,
  ChoiceShape,
  ResponseRenames,
} from "#processing/alpha/timeback/choice-identity.ts";
export { repeatedGapAnswers, repeatedGaps } from "#processing/alpha/timeback/repeated-gaps.ts";
export type { GapRenames, RepeatedGaps } from "#processing/alpha/timeback/repeated-gaps.ts";
export { binsSvg, gapBins } from "#processing/alpha/timeback/gap-bins.ts";
export { enterableKeys } from "#processing/alpha/timeback/enterable-keys.ts";
export { strayChoices } from "#processing/alpha/timeback/stray-choices.ts";
export { repeatedPoolChoices } from "#processing/alpha/timeback/repeated-pool-choices.ts";
export { apartAnswers, sharedResponses } from "#processing/alpha/timeback/shared-responses.ts";
export { shiftedAnswers } from "#processing/alpha/timeback/shifted-answers.ts";
export type { ResponseShift } from "#processing/alpha/timeback/shifted-answers.ts";
export { convertedAnswers } from "#processing/alpha/timeback/converted-answers.ts";
export type { AnswerTranslation } from "#processing/alpha/timeback/converted-answers.ts";
export { unprefixedGaps } from "#processing/alpha/timeback/unprefixed-gaps.ts";
export type { GapsNamed, UnprefixedGaps } from "#processing/alpha/timeback/unprefixed-gaps.ts";
export type {
  ResponseApart,
  ResponseCopied,
  ResponseListed,
  ResponseRenamed,
  SharedResponses,
} from "#processing/alpha/timeback/shared-responses.ts";
export type {
  ChoicesApart,
  ChoicesListed,
  RepeatedPoolChoices,
} from "#processing/alpha/timeback/repeated-pool-choices.ts";
export type { StrayChoice, StrayChoices } from "#processing/alpha/timeback/stray-choices.ts";
export type { EnterableKeys, KeyFate } from "#processing/alpha/timeback/enterable-keys.ts";
export type {
  Bin,
  BinRewrite,
  DrawnImage,
  GapBins,
  ListedBins,
} from "#processing/alpha/timeback/gap-bins.ts";
export { treeFallbacks } from "#processing/alpha/timeback/stored-tree.ts";
export { normalizeText } from "#processing/alpha/operators/normalize-text.ts";
export { readInteger, readNumber } from "#processing/alpha/operators/read-number.ts";
export { stringNumberComparison } from "#processing/alpha/timeback/string-number.ts";
export { textEntryNormalise } from "#processing/alpha/timeback/text-entry.ts";
export {
  rubricEssays,
  timebackGradingModel,
  timebackRubricFamilyOf,
  timebackRubricPrefix,
  timebackRubricsOf,
} from "#processing/alpha/timeback/rubric-essays.ts";
export type { TimebackRubric } from "#processing/alpha/timeback/rubric-essays.ts";
export { typedNumberReading } from "#processing/alpha/timeback/typed-number.ts";
export type { TreeFallback, TreeFallbackId } from "#processing/alpha/timeback/stored-tree.ts";
export type { FallbackId } from "#processing/alpha/timeback/census.ts";
export { qtiNamespace } from "#processing/xml.ts";
export type { XmlAttribute, XmlElement, XmlNode, XmlText } from "#processing/xml.ts";

/**
 * The SHA-256 of `timeback-codemod.js`'s bytes: STORE-DECLARE's build, which qti-pie owns since
 * 2026-12-11 (QTI-service: its source is in no repository) and edits in place, each edit a new pin
 * a converter records beside the repairs it wrote.
 */
export const codemodSha256 = "e6b4e543be5d76c5d1140ed14dcbc372fa05d4718c284db84a27117c447f5451";

/**
 * A tree after the fallbacks a converter chose, and the ones that changed it.
 */
export interface RepairedTree {
  /**
   * The ids of the fallbacks that changed the tree, in the order applied.
   */
  readonly fired: readonly TreeFallbackId[];
  /**
   * The tree after every chosen fallback; the tree given, the same object, where none changed it.
   */
  readonly root: XmlElement;
}

/**
 * An item's tree after the tree's fallbacks a converter chose, each applied once, in
 * {@link treeFallbacks}' order whatever order the choice lists them in, to the previous one's
 * output. The tree is read from the item's text after STORE-DECLARE's rules, content and shims.
 *
 * @param root - The item's tree.
 * @param chosen - The ids of the fallbacks to apply; an id that names none of them is refused by
 *   the type.
 * @returns The tree, and the fallbacks that changed it.
 */
export const repairedTree = (
  root: XmlElement,
  chosen: ReadonlySet<TreeFallbackId>,
): RepairedTree => {
  let tree = root;
  const fired: TreeFallbackId[] = [];
  for (const { apply, id } of treeFallbacks) {
    if (!chosen.has(id)) {
      continue;
    }

    const next = apply(tree);
    if (next !== tree) {
      fired.push(id);
      tree = next;
    }
  }

  return { fired, root: tree };
};

/**
 * An item's text the codemod reads, or why it reads none.
 */
export type CodemodRead =
  | {
      /**
       * The text after the rules and the ids of those that changed it; null where none did.
       */
      readonly codemodded: Codemodded | null;
      readonly kind: "read";
    }
  | {
      /**
       * What the text holds that no rule can read, and what the item needs.
       */
      readonly detail: string;
      readonly kind: "refused";
      /**
       * The offset in the text of the reference at fault.
       */
      readonly offset: number;
    };

/**
 * The largest code point, U+10FFFF (XML 1.0 §2.2 Char).
 */
const lastCodePoint = 0x10_ff_ff;

/**
 * The first character reference of a text that names no code point: one past U+10FFFF, which no
 * XML 1.0 document holds (§4.1, WFC Legal Character) and on which STORE-DECLARE's rules, decoding
 * it with `String.fromCodePoint`, throw a `RangeError` (`timeback-codemod.js`, `decode2`,
 * `textOf2`).
 *
 * @param xml - The text.
 * @returns The refusal, where the text holds one.
 */
const pastLastCodePoint = (xml: string): Extract<CodemodRead, { kind: "refused" }> | undefined => {
  for (const found of xml.matchAll(regex("&#(?:x([0-9A-Fa-f]+)|([0-9]+));", "g"))) {
    const [reference, hex, decimal] = found;
    const point = hex === undefined ? Number(decimal ?? "0") : Number.parseInt(hex, 16);
    if (point > lastCodePoint) {
      return {
        detail: `write the character reference ${reference} as a character XML 1.0 admits: it names no code point (past U+10FFFF), so no rule reads the item`,
        kind: "refused",
        offset: found.index,
      };
    }
  }

  return undefined;
};

/**
 * Some rules over an item's text, or the refusal of a text no rule can read: the reading every
 * codemod entry of this module takes, so none of them throws.
 *
 * @param xml - The text.
 * @param rules - The rules.
 * @returns The text read, or the refusal.
 */
const readBy = (xml: string, rules: (xml: string) => Codemodded | null): CodemodRead =>
  pastLastCodePoint(xml) ?? { codemodded: rules(xml), kind: "read" };

/**
 * The shims, each applied once, in `RULES`' order.
 *
 * @param xml - The item's text, after the content rules.
 * @returns The text and the shims that changed it, or null where none did.
 */
const shimsOf = (xml: string): Codemodded | null => {
  let text = xml;
  const fired: string[] = [];
  for (const rule of RULES) {
    if ((rule.path ?? (rule.id === "full-marks" ? "shim" : "content")) !== "shim") {
      continue;
    }

    const written = rule.apply(text);
    if (written !== null) {
      text = written;
      fired.push(rule.id);
    }
  }

  return fired.length === 0 ? null : { fired, xml: text };
};

/**
 * STORE-DECLARE's content rules over an item's text, in `compose.ts`'s order: the text TimeBack's
 * store write carried. A text holding a character reference past U+10FFFF is refused, never
 * thrown on.
 *
 * @param xml - The item's text, as the store holds it.
 * @returns The text read, or the refusal.
 */
export const codemodContent = (xml: string): CodemodRead => readBy(xml, vendoredContent);

/**
 * STORE-DECLARE's shims as repairs the converter writes: the rules TimeBack's old entry applied in
 * memory only, after every content rule, and its store never wrote (`multi-correct-outside`,
 * `ggm-image`, and `full-marks`, SCORE's declaration given the full marks the old service reported
 * where the item declared none: beyond-qti-2 0f3d7b96, `process.ts`'s `fullMarks`), each applied
 * once, in `RULES`' order, to the previous one's output. Apply it to the text after the content
 * rules ({@link codemodContent}), as the old entry did: the shims were written against their
 * output. {@link codemodTimeBack} is the two in one call.
 *
 * @param xml - The item's text, after the content rules.
 * @returns The text with the shims written and the ids of those that changed it (null where none
 *   did), or the refusal of a text holding a character reference past U+10FFFF.
 */
export const codemodShims = (xml: string): CodemodRead => readBy(xml, shimsOf);

/**
 * The content rules, then the shims ({@link codemodContent}, {@link codemodShims}): the text a
 * converter writes. A text holding a character reference past U+10FFFF is refused, never thrown on.
 *
 * @param xml - The item's text, as the store holds it.
 * @returns The text read, with every rule that changed it, or the refusal.
 */
export const codemodTimeBack = (xml: string): CodemodRead =>
  readBy(xml, (text) => {
    const content = vendoredContent(text);
    const shims = shimsOf(content?.xml ?? text);

    return content === null && shims === null
      ? null
      : {
          fired: [...(content?.fired ?? []), ...(shims?.fired ?? [])],
          xml: shims?.xml ?? content?.xml ?? text,
        };
  });
