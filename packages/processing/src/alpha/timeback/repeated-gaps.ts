/**
 * TimeBack's repeated gap identifiers written apart (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`): TimeBack's store holds Gap Match items whose gaps share one
 * identifier (`<qti-gap identifier="id"/>` before each blank of a sentence), keyed `Kinetic id`,
 * `Potential id` and graded by `match_correct`. A child's player posted the same pair whichever
 * blank took the card, so the old service (beyond-qti-2 0f3d7b96, the body never read) credited the
 * keyed cards placed in those blanks in any order; QTI 3.0.1 makes a gap's identifier its own
 * (§5.66), so the core refuses the item. {@link repeatedGaps} renames each later gap of a repeated
 * identifier, in document order, `tb_g_<k>_<identifier>` past every identifier the item uses, and
 * writes the key's grading out so it reads as the old service read it: the response holds exactly
 * as many pairs as the key, and each keyed card stands in one of the gaps that shared its
 * identifier, wherever; an interaction writing no `max-associations` (QTI's default, one) takes one
 * association a gap, so the key can be entered. The key a review shows takes the key's pairs in the
 * gaps in document order, the first keyed pair in the first gap (one placement the grading credits;
 * the record says so). It applies only where the item is graded by `match_correct` and each keyed
 * source is placed once; any other item with a repeated gap identifier is left as written and
 * listed.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { placePast } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * One repeated gap identifier's renames: the identifier, and each gap's identifier in document
 * order, the first the identifier itself.
 */
export interface GapRenames {
  /**
   * How the key a review shows was placed: the key's pairs in the gaps in document order.
   */
  readonly display: "document-order";
  readonly gaps: readonly [string, ...string[]];
  readonly identifier: string;
  readonly response: string;
}

/**
 * An item's repeated gap identifiers written apart: the item (itself where nothing repeats), each
 * identifier's renames, and each interaction left as written for a person, and why.
 */
export interface RepeatedGaps {
  readonly listed: readonly {
    readonly detail: string;
    readonly place: number;
    readonly response: string;
  }[];
  readonly renames: readonly GapRenames[];
  readonly root: XmlElement;
}

/**
 * The URI suffix of the `match_correct` template, as every spelling of it ends.
 */
const matchCorrect = "match_correct";

/**
 * A tree's QTI elements below its root, in document order.
 *
 * @param root - The root.
 * @returns The elements.
 */
const qtiDescendants = (root: XmlElement): readonly XmlElement[] =>
  qtiChildren(root).flatMap((child) => [child, ...qtiDescendants(child)]);

/**
 * A new QTI element at the next place.
 *
 * @param places - The places.
 * @param local - Its local name.
 * @param attributes - Its attributes in no namespace.
 * @param children - Its children.
 * @returns The element.
 */
const made = (
  places: Places,
  local: string,
  attributes: readonly (readonly [string, string])[],
  children: readonly XmlNode[],
): XmlElement => {
  const start = places.next;
  places.next += 1;

  return {
    attributes: attributes.map(([name, value]): XmlAttribute => ({
      local: name,
      namespace: "",
      value,
    })),
    children,
    kind: "element",
    local,
    namespace: qtiNamespace,
    start,
  };
};

/**
 * A literal of a base type.
 *
 * @param places - The places.
 * @param base - The base type.
 * @param text - The value's text.
 * @returns The element.
 */
const literal = (places: Places, base: string, text: string): XmlElement =>
  made(places, "qti-base-value", [["base-type", base]], [{ kind: "text", value: text }]);

/**
 * The text of an element's text children, collapsed.
 *
 * @param element - The element.
 * @returns The text.
 */
const textIn = (element: XmlElement): string =>
  collapsed(element.children.map((child) => (child.kind === "text" ? child.value : "")).join(""));

/**
 * Write an item's repeated gap identifiers apart, by the rules this module's comment gives.
 *
 * @param root - The item's `qti-assessment-item`, after STORE-DECLARE's rules and the tree's
 *   repairs, before the gap bins.
 * @returns The item, its renames, and what is listed.
 */
export const repeatedGaps = (root: XmlElement): RepeatedGaps => {
  const reserved = new Set(
    [root, ...qtiDescendants(root)].flatMap((element) => {
      const identifier = attributeOf(element, "identifier");

      return identifier === undefined ? [] : [collapsed(identifier)];
    }),
  );
  const places: Places = { next: placePast(root) };
  const renamedGaps = new Map<XmlElement, string>();
  const replacedValues = new Map<XmlElement, XmlElement>();
  const replacedProcessing = new Map<XmlElement, XmlElement>();
  const associations = new Map<XmlElement, number>();
  const renames: GapRenames[] = [];
  const listed: RepeatedGaps["listed"][number][] = [];
  let ordinal = 0;
  for (const interaction of qtiDescendants(root)) {
    if (interaction.local !== "qti-gap-match-interaction") {
      continue;
    }

    ordinal += 1;
    const response = collapsed(attributeOf(interaction, "response-identifier") ?? "");
    const gaps = qtiDescendants(interaction).filter((element) => element.local === "qti-gap");
    const byIdentifier = new Map<string, XmlElement[]>();
    for (const gap of gaps) {
      const identifier = collapsed(attributeOf(gap, "identifier") ?? "");
      if (identifier !== "") {
        byIdentifier.set(identifier, [...(byIdentifier.get(identifier) ?? []), gap]);
      }
    }

    const repeated = [...byIdentifier].filter(([, held]) => held.length > 1);
    if (repeated.length === 0) {
      continue;
    }

    const declaration = qtiChildren(root).find(
      (child) =>
        child.local === "qti-response-declaration" &&
        collapsed(attributeOf(child, "identifier") ?? "") === response,
    );
    const correct =
      declaration === undefined
        ? undefined
        : qtiChildren(declaration).find((part) => part.local === "qti-correct-response");
    const values =
      correct === undefined
        ? []
        : qtiChildren(correct).filter((value) => value.local === "qti-value");
    const pairs = values.map((value) => textIn(value).split(" "));
    const processing = qtiChildren(root).find((child) => child.local === "qti-response-processing");
    const template = processing === undefined ? "" : (attributeOf(processing, "template") ?? "");
    const sources = new Map(
      qtiDescendants(interaction)
        .filter((element) => element.local === "qti-gap-text" || element.local === "qti-gap-img")
        .map((source) => [
          collapsed(attributeOf(source, "identifier") ?? ""),
          collapsed(attributeOf(source, "match-max") ?? "1"),
        ]),
    );
    const keyedSources = pairs.map(([source]) => source ?? "");
    const placeable =
      pairs.every((pair) => pair.length === 2) &&
      new Set(keyedSources).size === keyedSources.length &&
      keyedSources.every((source) => sources.get(source) === "1");
    const others = qtiDescendants(root).filter(
      (element) =>
        element.local === "qti-gap-match-interaction" &&
        element !== interaction &&
        collapsed(attributeOf(element, "response-identifier") ?? "") === response,
    );
    if (
      declaration === undefined ||
      processing === undefined ||
      qtiChildren(processing).length > 0 ||
      (!template.endsWith(matchCorrect) && !template.endsWith(`${matchCorrect}.xml`)) ||
      !placeable ||
      others.length > 0 ||
      qtiChildren(declaration).some((part) => part.local === "qti-mapping")
    ) {
      listed.push({
        detail: `gaps of one interaction share an identifier, and the item is not one whose key the old service compared whole by match_correct over single-use cards: a person must give each gap its own identifier`,
        place: interaction.start,
        response,
      });
      continue;
    }

    if (attributeOf(interaction, "max-associations") === undefined) {
      associations.set(interaction, gaps.length);
    }

    const assigned = new Map<string, readonly string[]>();
    for (const [identifier, held] of repeated) {
      const names = held.map((gap, at) => {
        if (at === 0) {
          return identifier;
        }

        const base = `tb_g_${ordinal}_${at + 1}_${identifier}`;
        let minted = base;
        for (let suffix = 2; reserved.has(minted); suffix += 1) {
          minted = `${base}_${suffix}`;
        }

        reserved.add(minted);
        renamedGaps.set(gap, minted);

        return minted;
      });
      const [first, ...rest] = names;
      renames.push({
        display: "document-order",
        gaps: [first ?? identifier, ...rest],
        identifier,
        response,
      });
      assigned.set(identifier, names);
    }

    const used = new Map<string, number>();
    for (const [at, value] of values.entries()) {
      const [source, target] = pairs[at] ?? [];
      const names = target === undefined ? undefined : assigned.get(target);
      if (source === undefined || target === undefined || names === undefined) {
        continue;
      }

      const index = used.get(target) ?? 0;
      used.set(target, index + 1);
      const name = names[Math.min(index, names.length - 1)] ?? target;
      replacedValues.set(value, {
        ...value,
        children: [{ kind: "text", value: `${source} ${name}` }],
      });
    }

    const read = made(places, "qti-variable", [["identifier", response]], []);
    const condition = made(
      places,
      "qti-and",
      [],
      [
        made(
          places,
          "qti-equal",
          [],
          [
            made(places, "qti-container-size", [], [read]),
            literal(places, "integer", String(pairs.length)),
          ],
        ),
        ...pairs.map(([source, target]) => {
          const names = assigned.get(target ?? "") ?? [target ?? ""];

          return made(
            places,
            "qti-or",
            [],
            names.map((name) =>
              made(
                places,
                "qti-member",
                [],
                [
                  literal(places, "directedPair", `${source ?? ""} ${name}`),
                  made(places, "qti-variable", [["identifier", response]], []),
                ],
              ),
            ),
          );
        }),
      ],
    );
    const score = (value: string): XmlElement =>
      made(
        places,
        "qti-set-outcome-value",
        [["identifier", "SCORE"]],
        [literal(places, "float", value)],
      );
    replacedProcessing.set(
      processing,
      made(
        places,
        "qti-response-processing",
        [],
        [
          made(
            places,
            "qti-response-condition",
            [],
            [
              made(places, "qti-response-if", [], [condition, score("1")]),
              made(places, "qti-response-else", [], [score("0")]),
            ],
          ),
        ],
      ),
    );
  }

  if (renamedGaps.size === 0) {
    return { listed, renames, root };
  }

  const rebuilt = (element: XmlElement): XmlElement => {
    const value = replacedValues.get(element) ?? replacedProcessing.get(element);
    if (value !== undefined) {
      return value;
    }

    const name = renamedGaps.get(element);
    const most = associations.get(element);
    const children = element.children.map((child) =>
      child.kind === "element" ? rebuilt(child) : child,
    );
    const same = children.every((child, at) => child === element.children[at]);
    const base = same ? element : { ...element, children };

    if (most !== undefined) {
      return {
        ...base,
        attributes: [
          ...base.attributes,
          { local: "max-associations", namespace: "", value: String(most) },
        ],
      };
    }

    return name === undefined
      ? base
      : {
          ...base,
          attributes: base.attributes.map((attribute) =>
            attribute.namespace === "" && attribute.local === "identifier"
              ? { ...attribute, value: name }
              : attribute,
          ),
        };
  };

  return { listed, renames, root: rebuilt(root) };
};

/**
 * A recorded answer's pairs as the item with its gaps written apart reads them: the k-th pair a
 * response posted naming a repeated gap identifier names its k-th gap (the grading credits the
 * keyed cards in those gaps in any placement, as the old service did, so any placement grades
 * alike); a pair past the last gap names the last. Every other pair, and every other response, is
 * kept; the answer given is not changed.
 *
 * @param renames - The item's renames, as {@link repeatedGaps} recorded them.
 * @param posted - Each response's text, or texts, by identifier, as recorded.
 * @returns The answer, renamed.
 */
export const repeatedGapAnswers = (
  renames: readonly GapRenames[],
  posted: Readonly<Record<string, string | readonly string[]>>,
): Readonly<Record<string, string | readonly string[]>> =>
  Object.fromEntries(
    Object.entries(posted).map(([response, given]) => {
      const own = renames.filter((rename) => rename.response === response);
      if (own.length === 0) {
        return [response, given];
      }

      const used = new Map<string, number>();
      const rename = (text: string): string => {
        const [source, target, ...rest] = collapsed(text).split(" ");
        const gaps = own.find((each) => each.identifier === target)?.gaps;
        if (source === undefined || target === undefined || rest.length > 0 || gaps === undefined) {
          return text;
        }

        const index = used.get(target) ?? 0;
        used.set(target, index + 1);

        return `${source} ${gaps[Math.min(index, gaps.length - 1)] ?? target}`;
      };

      return [response, typeof given === "string" ? rename(given) : given.map(rename)];
    }),
  );
