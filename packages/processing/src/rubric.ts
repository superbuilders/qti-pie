/**
 * A rubric version (the rubric design of 2026-12-09, C6's): the criteria a grader judges an essay
 * by, each with its top level, how their levels combine into a score, the caps between them, and
 * its text, the words the grader judges against, published as relations beside the package that
 * applies it and resolved when an item is compiled (`rubric-score`'s `family` and `version`
 * operands name it). Its model is the grader's, which the host reads beside it; nothing here reads
 * it.
 *
 * - Its text is one authored body in one of two forms ({@link RubricText}), the version the single
 *   source of what the grader judges against, so a grade is reproducible from `(family, version)`
 *   and an edit of the words is the next version (Bjorn's rule, 2026-12-10). The body is held to a
 *   canonical form ({@link rubricBodySource}), and an item's `qti-rubric-block`s, display only,
 *   show exactly it ({@link rubricBlockMismatch}).
 * - A criterion's level runs from 0 to its top.
 * - A cap `(capped, by, atMost, whenByAtMost)`: the capped criterion's level is at most `atMost`
 *   whenever the `by` criterion's level is at most `whenByAtMost`. Caps apply in an order where a
 *   `by` criterion's own caps apply first, so each reads the level that is scored.
 * - How levels combine, one arm a version:
 *
 *   - `weighted`: the sum of each criterion's weight times its level, after caps; its maximum the sum
 *     of each weight times its top;
 *   - `all-of-any-of`: `points` where every required criterion is met and at least one optional one is,
 *     else 0, a criterion met at its top, which is 1; its maximum `points`;
 *   - `k-of-n`: the number of criteria met, at most `k`, each top 1; its maximum `k`.
 *
 * {@link rubricMisfit} is the one judge of whether a version's parts fit one another, which the
 * compile refuses a reference to a version that does not; {@link scoreOf} and {@link maximumOf} are
 * the one arithmetic.
 *
 * @module
 */
import { isNcName } from "@bjornpagen/grizzle-text/regex/xml";
import { regex } from "arkregex";

/**
 * One criterion of a rubric version: its identifier and its top level.
 */
export interface Criterion {
  readonly criterion: string;
  readonly top: number;
}

/**
 * A cap between two criteria: `capped`'s level is at most `atMost` whenever `by`'s is at most
 * `whenByAtMost`.
 */
export interface Cap {
  readonly atMost: number;
  readonly by: string;
  readonly capped: string;
  readonly whenByAtMost: number;
}

/**
 * Whether an all-of-any-of criterion must be met, or is one of those at least one of which must.
 */
export type Role = "optional" | "required";

/**
 * How a version's levels combine, one arm a version, each with exactly its own parts.
 */
export type Combine =
  | {
      readonly kind: "all-of-any-of";
      readonly points: number;
      readonly roles: ReadonlyMap<string, Role>;
    }
  | { readonly k: number; readonly kind: "k-of-n" }
  | { readonly kind: "weighted"; readonly weights: ReadonlyMap<string, number> };

/**
 * The forms a version's text takes, each the `use` its item's rubric block carries after `ext:`:
 * `criteria`, the rubric's criteria and instructions, which the grader's own prompt holds where it
 * names the rubric; `grading-prompt`, the whole prompt, which names the passage, the question and
 * the response it is filled with. Appended, since a form is published history.
 */
export const rubricForms = ["criteria", "grading-prompt"] as const;

/**
 * A form a version's text takes.
 */
export type RubricForm = (typeof rubricForms)[number];

/**
 * A version's text: its form and its body, exactly the words the grader reads. The reply's
 * contract is not in it: the shell tells the grader each criterion's identifier and range from the
 * version's criteria, which the body need not name.
 */
export interface RubricText {
  readonly body: string;
  readonly form: RubricForm;
}

/**
 * A rubric version, by its key: its criteria in rank order, how they combine, its caps and its
 * text.
 */
export interface Rubric {
  readonly caps: readonly Cap[];
  readonly combine: Combine;
  readonly criteria: readonly [Criterion, ...Criterion[]];
  readonly family: string;
  readonly text: RubricText;
  readonly version: bigint;
}

/**
 * The rubric versions a compile resolves references against, by {@link rubricKey}.
 */
export type Rubrics = ReadonlyMap<string, Rubric>;

/**
 * No rubric version: what a compile of content that applies none resolves against.
 */
export const noRubrics: Rubrics = new Map();

/**
 * A rubric version's key as {@link Rubrics} holds it: its family and its version.
 *
 * @param family - The family.
 * @param version - The version.
 * @returns The key.
 */
export const rubricKey = (family: string, version: bigint): string =>
  `${family} ${String(version)}`;

/**
 * The rubrics a list of versions is, by key.
 *
 * @param versions - The versions.
 * @returns Them, by key.
 */
export const rubricsOf = (versions: readonly Rubric[]): Rubrics =>
  new Map(versions.map((rubric) => [rubricKey(rubric.family, rubric.version), rubric] as const));

/**
 * The field names a rubric-score record holds beside its criteria, which no criterion may take.
 */
export const reservedFields: ReadonlySet<string> = new Set(["feedback", "score", "zero-check"]);

/**
 * A canonical body's language, which the ledger's column holds too (`@qti-pie/ledger` rubrics.ts
 * `RubricBody`), one source: XML 1.0 `Char`s but the carriage return, so it is valid UTF-8 with no
 * NUL and has a well-formed block that shows it, starting and ending with no XML white space
 * (#x20, #x9, #xA), so its block's layout is no part of it.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-Char | XML 1.0, Char}
 */
export const rubricBodySource =
  "^[\\u{21}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}](?:[\\t\\n\\u{20}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}]*[\\u{21}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}])?$";

/**
 * A canonical body ({@link rubricBodySource}).
 */
const canonicalBody = regex(rubricBodySource, "su");

/**
 * The placeholder a grading prompt names the response by, which the shell fills: a prompt that
 * names none would grade an essay its grader never reads.
 */
export const responsePlaceholder = "{{response}}";

/**
 * The XML white space a block's text starts or ends with, its writer's layout.
 */
const outerXmlSpace = regex("^[\\t\\n ]+|[\\t\\n ]+$", "gu");

/**
 * What separates two blocks' texts in the body they show together: one blank line.
 */
export const blockSeparator = "\n\n";

/**
 * Whether a number is a whole number of at least a bound.
 *
 * @param value - The number.
 * @param least - The bound.
 * @returns Whether it is.
 */
const wholeFrom = (value: number, least: number): boolean =>
  Number.isSafeInteger(value) && value >= least;

/**
 * Whether a version's caps form a cycle, each cap an edge from its `by` to its `capped`.
 *
 * @param caps - The caps.
 * @returns Whether they do.
 */
const cyclic = (caps: readonly Cap[]): boolean => {
  const order = capOrder(caps);

  return order === undefined;
};

/**
 * The criteria caps name, in an order where every cap's `by` comes before its `capped`, computed
 * from the cap graph, never from the order the caps are declared in, or none where they form a
 * cycle (Kahn's algorithm).
 *
 * @param caps - The caps.
 * @returns The order, or none.
 */
const capOrder = (caps: readonly Cap[]): readonly string[] | undefined => {
  const nodes = [...new Set(caps.flatMap((cap) => [cap.by, cap.capped]))].toSorted();
  const incoming = new Map<string, number>(nodes.map((node) => [node, 0]));
  for (const cap of caps) {
    incoming.set(cap.capped, (incoming.get(cap.capped) ?? 0) + 1);
  }

  const ready = nodes.filter((node) => incoming.get(node) === 0);
  const order: string[] = [];
  for (let next = ready.shift(); next !== undefined; next = ready.shift()) {
    order.push(next);
    for (const cap of caps.filter((each) => each.by === next)) {
      const left = (incoming.get(cap.capped) ?? 0) - 1;
      incoming.set(cap.capped, left);
      if (left === 0) {
        ready.push(cap.capped);
      }
    }
  }

  return order.length === nodes.length ? order : undefined;
};

/**
 * Why a rubric version's parts do not fit one another, or `undefined` where they do: its text's
 * body canonical ({@link rubricBodySource}), a grading prompt's naming the response
 * ({@link responsePlaceholder}); its criteria
 * distinct NCNames none of `score`, `feedback` and `zero-check`, each top 1 or more; its arm's
 * parts one per criterion and none other (a weight of 0 or more each; a role each, at least one
 * optional, every top 1, points 1 or more; every top 1 and `k` from 1 to the number of criteria);
 * and its caps between two of its criteria, at most one between any two, in no cycle, `atMost`
 * below the capped criterion's top and `whenByAtMost` below `by`'s.
 *
 * @param rubric - The version.
 * @returns Why it does not fit, or `undefined`.
 */
export const rubricMisfit = (rubric: Rubric): string | undefined => {
  if (!canonicalBody.test(rubric.text.body)) {
    return "give the rubric's text a body of XML characters, not empty, its lines ended by a line feed alone, starting and ending with no white space";
  }

  if (rubric.text.form === "grading-prompt" && !rubric.text.body.includes(responsePlaceholder)) {
    return `name the response in the rubric's grading prompt by ${responsePlaceholder}`;
  }

  const tops = new Map(rubric.criteria.map(({ criterion, top }) => [criterion, top] as const));
  if (tops.size !== rubric.criteria.length) {
    return "name each criterion once";
  }

  const misnamed = rubric.criteria.find(
    ({ criterion }) => !isNcName(criterion) || reservedFields.has(criterion),
  );
  if (misnamed !== undefined) {
    return `name the criterion ${misnamed.criterion} by an NCName other than score, feedback and zero-check`;
  }

  if (rubric.criteria.some(({ top }) => !wholeFrom(top, 1))) {
    return "give each criterion a top level of 1 or more";
  }

  const each = (keys: Iterable<string>): boolean => {
    const listed = [...keys];

    return listed.length === tops.size && listed.every((key) => tops.has(key));
  };
  const { combine } = rubric;
  switch (combine.kind) {
    case "weighted": {
      if (!each(combine.weights.keys())) {
        return "give each criterion of a weighted rubric one weight";
      }

      if ([...combine.weights.values()].some((weight) => !wholeFrom(weight, 0))) {
        return "give each weight as a whole number of 0 or more";
      }

      break;
    }
    case "all-of-any-of": {
      if (!each(combine.roles.keys())) {
        return "give each criterion of an all-of-any-of rubric one role";
      }

      if (![...combine.roles.values()].includes("optional")) {
        return "give an all-of-any-of rubric at least one optional criterion, which it needs one of";
      }

      if (rubric.criteria.some(({ top }) => top !== 1) || !wholeFrom(combine.points, 1)) {
        return "give an all-of-any-of rubric's criteria top 1 and its points 1 or more";
      }

      break;
    }
    case "k-of-n": {
      if (rubric.criteria.some(({ top }) => top !== 1)) {
        return "give a k-of-n rubric's criteria top 1";
      }

      if (!wholeFrom(combine.k, 1) || combine.k > tops.size) {
        return "give a k-of-n rubric a k from 1 to its number of criteria";
      }

      break;
    }
  }

  const pairs = new Set(rubric.caps.map(({ by, capped }) => [by, capped].toSorted().join(" ")));
  if (pairs.size !== rubric.caps.length || rubric.caps.some(({ by, capped }) => by === capped)) {
    return "state at most one cap between any two criteria, and none of a criterion by itself";
  }

  const outOfRange = rubric.caps.find(({ atMost, by, capped, whenByAtMost }) => {
    const cappedTop = tops.get(capped);
    const byTop = tops.get(by);

    return (
      cappedTop === undefined ||
      byTop === undefined ||
      !wholeFrom(atMost, 0) ||
      atMost >= cappedTop ||
      !wholeFrom(whenByAtMost, 0) ||
      whenByAtMost >= byTop
    );
  });
  if (outOfRange !== undefined) {
    return `cap ${outOfRange.capped} by ${outOfRange.by} between two of the rubric's criteria, at most below its top, when-by-at-most below by's top`;
  }

  return cyclic(rubric.caps) ? "state caps in no cycle" : undefined;
};

/**
 * Each criterion's level once its caps apply: a capped criterion's level is at most `atMost`
 * whenever its `by` criterion's capped level is at most `whenByAtMost`, `by`'s caps applied first.
 *
 * @param rubric - The version, which fits ({@link rubricMisfit}).
 * @param levels - Each criterion's level as judged.
 * @returns Each criterion's level as scored.
 */
export const cappedLevels = (
  rubric: Rubric,
  levels: ReadonlyMap<string, number>,
): ReadonlyMap<string, number> => {
  const scored = new Map(levels);
  for (const criterion of capOrder(rubric.caps) ?? []) {
    for (const cap of rubric.caps.filter((each) => each.capped === criterion)) {
      const by = scored.get(cap.by) ?? 0;
      const own = scored.get(cap.capped) ?? 0;
      if (by <= cap.whenByAtMost && own > cap.atMost) {
        scored.set(cap.capped, cap.atMost);
      }
    }
  }

  return scored;
};

/**
 * The score a version gives levels, after its caps, by its arm.
 *
 * @param rubric - The version, which fits ({@link rubricMisfit}).
 * @param levels - Each criterion's level as judged, each within 0 and its top.
 * @returns The score.
 */
export const scoreOf = (rubric: Rubric, levels: ReadonlyMap<string, number>): number => {
  const scored = cappedLevels(rubric, levels);
  const met = (criterion: string): boolean =>
    scored.get(criterion) === rubric.criteria.find((each) => each.criterion === criterion)?.top;
  const { combine } = rubric;
  switch (combine.kind) {
    case "weighted": {
      return rubric.criteria.reduce(
        (sum, { criterion }) =>
          sum + (combine.weights.get(criterion) ?? 0) * (scored.get(criterion) ?? 0),
        0,
      );
    }
    case "all-of-any-of": {
      const roles = [...combine.roles.entries()];
      const required = roles.filter(([, role]) => role === "required").every(([key]) => met(key));
      const optional = roles.filter(([, role]) => role === "optional").some(([key]) => met(key));

      return required && optional ? combine.points : 0;
    }
    case "k-of-n": {
      return Math.min(rubric.criteria.filter(({ criterion }) => met(criterion)).length, combine.k);
    }
  }
};

/**
 * The most a version scores: its score with every criterion at its top, where no cap applies,
 * since every `whenByAtMost` lies below its `by`'s top.
 *
 * @param rubric - The version, which fits ({@link rubricMisfit}).
 * @returns The maximum.
 */
export const maximumOf = (rubric: Rubric): number =>
  scoreOf(rubric, new Map(rubric.criteria.map(({ criterion, top }) => [criterion, top] as const)));

/**
 * The length of the excerpts a mismatch shows of each side.
 */
const excerptLength = 40;

/**
 * An item's rubric block as an XML reader gives it.
 */
export interface RubricBlock {
  /**
   * The character data of its `qti-content-body`, in document order: its tags read out, its
   * entity and character references decoded, so a carriage return in it is a `&#13;` its source
   * wrote (XML 1.0 §2.11 reads every line end in the source as a line feed).
   */
  readonly text: string;
  /**
   * Its `use` attribute.
   */
  readonly use: string;
  /**
   * Its `view` attribute's tokens.
   */
  readonly view: readonly string[];
}

/**
 * The body an item's rubric blocks show: each block's text, the XML white space at its ends (#x20,
 * #x9, #xA, its writer's layout) left out, joined by {@link blockSeparator}, in document order.
 * What {@link rubricBlockMismatch} compares with a version's body, and what a converter publishes
 * as the body of the blocks it writes, one reading of a block's text.
 *
 * @param blocks - The blocks, in document order.
 * @returns The body they show.
 */
export const rubricBodyOf = (blocks: readonly [RubricBlock, ...RubricBlock[]]): string =>
  blocks.map(({ text }) => text.replace(outerXmlSpace, "")).join(blockSeparator);

/**
 * QTI 3.0.1's namespace, of every element a rubric text block may hold.
 */
const qti = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The attributes a rubric text block may write: its `use`, its `view` and its `id`.
 */
const blockAttributes: ReadonlySet<string> = new Set(["id", "use", "view"]);

/**
 * A rubric block's tree as the rubric text block law reads it, from any XML reader: an element by
 * its expanded name, the attributes it writes (each `local`, or `{namespace}local` for one in a
 * namespace), whether it declares a namespace, and its content; character data with its value; or
 * anything else (a comment, a processing instruction, an entity reference left unexpanded).
 */
export type RubricNode =
  | {
      readonly attributes: readonly string[];
      readonly children: readonly RubricNode[];
      readonly declares: boolean;
      readonly kind: "element";
      readonly local: string;
      readonly namespace: string;
    }
  | { readonly kind: "other" }
  | { readonly kind: "text"; readonly value: string };

/**
 * An element of a rubric block's tree.
 */
type RubricElement = Extract<RubricNode, { readonly kind: "element" }>;

/**
 * Whether character data is layout alone: XML white space but the carriage return (#x20, #x9,
 * #xA), what {@link rubricBodyOf} trims. A carriage return in parsed character data is a `&#13;`
 * its source wrote, never layout (XML 1.0 §2.11).
 */
const layout = regex("^[\\t\\n ]*$", "u");

/**
 * Whether a node is layout: character data of white space alone.
 *
 * @param node - The node.
 * @returns Whether it is.
 */
const isLayout = (node: RubricNode): boolean => node.kind === "text" && layout.test(node.value);

/**
 * Whether an element is bare and of QTI: in QTI's namespace, of a local name, with no attribute and
 * no namespace declaration.
 *
 * @param node - The node.
 * @param local - The local name.
 * @returns Whether it is.
 */
const bareQti = (node: RubricNode, local: string): node is RubricElement =>
  node.kind === "element" &&
  node.namespace === qti &&
  node.local === local &&
  node.attributes.length === 0 &&
  !node.declares;

/**
 * The one element of a content beside layout alone, or none where it holds another or more.
 *
 * @param content - The content.
 * @returns The element.
 */
const onlyElement = (content: readonly RubricNode[]): RubricNode | undefined => {
  const held = content.filter((node) => !isLayout(node));

  return held.length === 1 ? held[0] : undefined;
};

/**
 * Why a rubric block of a rubric text's use (`ext:criteria`, `ext:grading-prompt`) shows more than
 * its text, or `undefined` where it shows its text alone. It stands directly in its item's
 * `qti-item-body`, never in a test, a stimulus, a feedback, a template block or another block; it
 * writes no attribute but its `use`, `view` and `id`, and declares no namespace; it holds one bare
 * `qti-content-body` and layout alone beside it (no stylesheet); and that body holds character data
 * alone, or one bare `pre` of character data alone with layout alone around it. So the character
 * data {@link rubricBlockMismatch} compares with its version is all it shows. The one law: pantry's
 * admission refuses a document that breaks it (`rubric-text-block`), and the compile refuses an
 * item that does.
 *
 * @param block - The block.
 * @param placed - Whether it stands directly in an item's `qti-item-body`.
 * @returns Why it shows more than its text, or `undefined`.
 */
export const rubricBlockMisfit = (block: RubricElement, placed: boolean): string | undefined => {
  if (!placed) {
    return "place a rubric text block directly in its item's qti-item-body, never in a test, a stimulus, a feedback, a template block or another block";
  }

  if (block.declares || block.attributes.some((name) => !blockAttributes.has(name))) {
    return "write a rubric text block's use, view and id alone, and declare no namespace on it";
  }

  const body = onlyElement(block.children);
  if (body === undefined || !bareQti(body, "qti-content-body")) {
    return "give a rubric text block one bare qti-content-body and nothing beside it: no stylesheet, comment or text";
  }

  const textAlone = (content: readonly RubricNode[]): boolean =>
    content.every(({ kind }) => kind === "text");
  if (textAlone(body.children)) {
    return undefined;
  }

  const pre = onlyElement(body.children);

  return pre !== undefined && bareQti(pre, "pre") && textAlone(pre.children)
    ? undefined
    : "write a rubric text block's qti-content-body as character data alone, or as one bare pre of character data alone: no other element, attribute, comment, processing instruction or entity reference";
};

/**
 * Why an item's rubric blocks are not its version's text, or `undefined` where they are: each
 * block's `use` is `ext:` and the version's form, its `view` names the scorer and not the
 * candidate (the text is the grader's, never the child's), and their texts, in document order,
 * each without the white space at its ends (its writer's layout), joined by
 * {@link blockSeparator}, are the version's body exactly, every other character significant. The
 * blocks are display only and the version the grader's one source, so a converter refuses to write
 * blocks this finds unequal, and the compile refuses an item that holds them.
 *
 * @param blocks - The item's blocks of a rubric form's use, in document order.
 * @param rubric - The version its item's `rubric-score` names, which fits ({@link rubricMisfit}).
 * @returns Why the blocks are not the version's text, or `undefined`.
 */
export const rubricBlockMismatch = (
  blocks: readonly [RubricBlock, ...RubricBlock[]],
  rubric: Rubric,
): string | undefined => {
  const named = `${rubric.family} ${String(rubric.version)}`;
  const use = `ext:${rubric.text.form}`;
  const misused = blocks.find((block) => block.use !== use);
  if (misused !== undefined) {
    return `give each rubric block of the version ${named} the use ${use}, its text's form, not ${misused.use}`;
  }

  if (blocks.some(({ view }) => !view.includes("scorer") || view.includes("candidate"))) {
    return `show the version ${named}'s text to the scorer alone: give each of its rubric blocks a view that names scorer and not candidate`;
  }

  const shown = rubricBodyOf(blocks);
  const { body } = rubric.text;
  if (shown === body) {
    return undefined;
  }

  let at = 0;
  while (at < shown.length && at < body.length && shown[at] === body[at]) {
    at += 1;
  }

  const excerpt = (text: string): string => JSON.stringify(text.slice(at, at + excerptLength));

  return `write the rubric blocks' text as the version ${named}'s body, or publish their text as a new version: after ${String(at)} characters alike, the blocks have ${excerpt(shown)} where the version has ${excerpt(body)}`;
};
