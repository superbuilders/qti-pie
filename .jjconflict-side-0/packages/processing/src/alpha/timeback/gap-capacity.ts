/**
 * Dated TimeBack fallback `gap-capacity` (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): on TimeBack's entry alone, a Gap Match gap that writes `match-max`
 * and that the interaction's key fills more than once holds that many choices. QTI 3.0.1 fills a
 * gap with one choice (the ASI XSD's `GapDType` declares no `match-max`) and admission refuses a
 * second (`gapMatchGapFull`); TimeBack's store holds sorting items written as gap matches whose
 * gaps are bins (`<qti-gap identifier="g1" match-max="2"/>`, keyed `L2 g1`, `L3 g1`), and the old
 * service (beyond-qti-2 0f3d7b96) never read the body, so it graded their keys as written. No
 * content rule can give a gap a capacity, and the core holds every gap to one choice.
 *
 * So the item is read, in memory, as QTI 3.0.1 can write it: such a gap `G` of capacity `n` is `n`
 * gaps, `G` and its slots `tbcap.G.2` .. `tbcap.G.n`, each holding one choice; the pairs naming `G`
 * are given slots by {@link slotted}, the same function for the key, the mapping, the processing's
 * literals ({@link gapCapacity}) and the posted answer (`timeBackResponses`), so an answer the old
 * service graded a way grades that way here, and an answer that fills `G` past `n` still overfills
 * it. Slots are given only where that reading is exact: the item scored by `match_correct`, by
 * `map_response` where no source can be placed twice, or by its own rules where the interaction
 * offers one source; elsewhere the item is left as written. It goes with the other dated fallbacks,
 * by `removeLegacyMaximumBy`.
 *
 * @module
 */
import { regex } from "arkregex";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The prefix of a gap's slots: `tbcap.<gap>.<slot>`.
 */
const slotPrefix = "tbcap.";

/**
 * A count, as `xs:nonNegativeInteger` writes it.
 */
const count = regex("^\\s*\\+?(\\d+)\\s*$");

/**
 * A run of white space.
 */
const whiteRun = regex("\\s+");

/**
 * A slot's identifier.
 *
 * @param gap - The gap.
 * @param slot - The slot, from 1 (the gap itself).
 * @returns Its identifier.
 */
const slotOf = (gap: string, slot: number): string =>
  slot === 1 ? gap : `${slotPrefix}${gap}.${slot}`;

/**
 * A directed pair's text read as source and target, or `undefined` where it is not two tokens.
 *
 * @param text - The text.
 * @returns The pair.
 */
const pairOf = (text: string): { readonly source: string; readonly target: string } | undefined => {
  const tokens = text.trim().split(whiteRun);
  const [source, target] = tokens;

  return tokens.length === 2 && source !== undefined && target !== undefined
    ? { source, target }
    : undefined;
};

/**
 * Two sources in order: by their identifiers' UTF-16 code units.
 *
 * @param left - One source.
 * @param right - The other.
 * @returns Negative, 0 or positive.
 */
const bySource = (left: string, right: string): number => {
  if (left === right) {
    return 0;
  }

  return left < right ? -1 : 1;
};

/**
 * Directed pairs' texts with each pair naming a slotted gap given a slot: the pairs naming a gap,
 * ordered by source (a stable sort, so equal pairs keep their order), take its slots 1, 2, .. in
 * turn; pairs past its last slot keep the gap itself, so they overfill it. Every other text is
 * kept.
 *
 * @param texts - The pairs' texts.
 * @param slots - Each slotted gap's number of slots.
 * @returns The texts, slotted, in their order.
 */
export const slotted = (
  texts: readonly string[],
  slots: ReadonlyMap<string, number>,
): readonly string[] => {
  const naming = new Map<string, { index: number; source: string }[]>();
  for (const [index, text] of texts.entries()) {
    const pair = pairOf(text);
    if (pair !== undefined && slots.has(pair.target)) {
      naming.set(pair.target, [...(naming.get(pair.target) ?? []), { index, source: pair.source }]);
    }
  }

  const out = [...texts];
  for (const [gap, named] of naming) {
    const last = slots.get(gap) ?? 1;
    const ordered = named.toSorted((left, right) => bySource(left.source, right.source));
    for (const [rank, { index, source }] of ordered.entries()) {
      out[index] = `${source} ${slotOf(gap, rank < last ? rank + 1 : 1)}`;
    }
  }

  return out;
};

/**
 * The slotted gaps of a compiled Gap Match, read from its gaps' identifiers: each gap with slots
 * `tbcap.<gap>.<k>`, and its number of slots.
 *
 * @param gaps - The interaction's gap identifiers.
 * @returns Each slotted gap's number of slots.
 */
export const slotsOf = (gaps: readonly string[]): ReadonlyMap<string, number> => {
  const slots = new Map<string, number>();
  for (const gap of gaps) {
    if (!gap.startsWith(slotPrefix)) {
      continue;
    }

    const dot = gap.lastIndexOf(".");
    const base = gap.slice(slotPrefix.length, dot);
    if (dot > slotPrefix.length && gaps.includes(base)) {
      slots.set(base, Math.max(slots.get(base) ?? 1, Number(gap.slice(dot + 1))));
    }
  }

  return slots;
};

/**
 * An element's attribute in no namespace.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns Its value, as written.
 */
const attributeOf = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value;

/**
 * An element's QTI children.
 *
 * @param element - The element.
 * @returns They.
 */
const elementsIn = (element: XmlElement): readonly XmlElement[] =>
  element.children.filter((child): child is XmlElement => child.kind === "element");

/**
 * Every element under one, in document order, not itself.
 *
 * @param element - The element.
 * @returns Its descendants.
 */
const descendantsOf = (element: XmlElement): readonly XmlElement[] =>
  elementsIn(element).flatMap((child) => [child, ...descendantsOf(child)]);

/**
 * An element's text.
 *
 * @param element - The element.
 * @returns Its text children, joined.
 */
const textOf = (element: XmlElement): string =>
  element.children.map((child) => (child.kind === "text" ? child.value : "")).join("");

/**
 * The number of nodes under an element.
 *
 * @param element - The element.
 * @returns The number.
 */
const nodeCount = (element: XmlElement): number =>
  element.children.reduce(
    (total, child) => total + 1 + (child.kind === "element" ? nodeCount(child) : 0),
    0,
  );

/**
 * What a reading of one interaction changes: the response it binds, and its gaps' slots.
 */
interface Plan {
  readonly response: string;
  readonly slots: ReadonlyMap<string, number>;
}

/**
 * The written capacity of a gap, as a number of slots: its `match-max`, or where that is 0 (no
 * bound) the interaction's `max-associations`, or none where neither bounds it.
 *
 * @param gap - The gap.
 * @param interaction - Its interaction.
 * @returns The slots.
 */
const capacityOf = (gap: XmlElement, interaction: XmlElement): number | undefined => {
  const written = count.exec(attributeOf(gap, "match-max") ?? "")?.[1];
  if (written === undefined) {
    return undefined;
  }

  if (written !== "0") {
    return Number(written);
  }

  const most = Number(count.exec(attributeOf(interaction, "max-associations") ?? "")?.[1] ?? "0");

  return most > 0 ? most : undefined;
};

/**
 * Whether slotting an interaction's gaps reads the item's scoring exactly: `match_correct`
 * compares the whole answer with the key, slotted alike; `map_response` maps each distinct pair,
 * exact where no source can be placed twice (each written `match-max="1"`); the item's own rules
 * read pairs only of the one source the interaction offers, whose equal pairs take slots 1, 2, ..
 * in turn on every side.
 *
 * @param root - The item.
 * @param interaction - The interaction.
 * @returns Whether it does.
 */
const exact = (root: XmlElement, interaction: XmlElement): boolean => {
  const processing = elementsIn(root).find((each) => each.local === "qti-response-processing");
  const template = processing === undefined ? undefined : attributeOf(processing, "template");
  const sources = elementsIn(interaction).filter(
    (each) => each.local === "qti-gap-text" || each.local === "qti-gap-img",
  );
  if (template !== undefined) {
    const name = template.trim().replace(regex("^.*/"), "").replace(regex("\\.xml$"), "");

    return (
      name === "match_correct" ||
      (name === "map_response" &&
        sources.every((source) => attributeOf(source, "match-max") === "1"))
    );
  }

  return processing !== undefined && sources.length === 1;
};

/**
 * The plan for each Gap Match whose key fills a gap that writes a capacity more than once.
 *
 * @param root - The item.
 * @returns The plans.
 */
const plansOf = (root: XmlElement): readonly Plan[] => {
  const declarations = new Map(
    elementsIn(root)
      .filter((each) => each.local === "qti-response-declaration")
      .map((each) => [attributeOf(each, "identifier") ?? "", each]),
  );

  return descendantsOf(root)
    .filter((each) => each.local === "qti-gap-match-interaction")
    .flatMap((interaction) => {
      const response = attributeOf(interaction, "response-identifier") ?? "";
      const declaration = declarations.get(response);
      if (
        declaration === undefined ||
        attributeOf(declaration, "cardinality") !== "multiple" ||
        attributeOf(declaration, "base-type") !== "directedPair" ||
        !exact(root, interaction)
      ) {
        return [];
      }

      const fills = new Map<string, number>();
      for (const value of elementsIn(declaration)
        .filter((each) => each.local === "qti-correct-response")
        .flatMap(elementsIn)) {
        const target = pairOf(textOf(value))?.target;
        if (target !== undefined) {
          fills.set(target, (fills.get(target) ?? 0) + 1);
        }
      }

      const slots = new Map<string, number>();
      for (const gap of descendantsOf(interaction).filter((each) => each.local === "qti-gap")) {
        const identifier = attributeOf(gap, "identifier") ?? "";
        const capacity = capacityOf(gap, interaction);
        if ((fills.get(identifier) ?? 0) > 1 && capacity !== undefined && capacity > 1) {
          slots.set(identifier, capacity);
        }
      }

      return slots.size === 0 ? [] : [{ response, slots }];
    });
};

/**
 * An element with its text replaced.
 *
 * @param element - The element.
 * @param value - The text.
 * @returns It.
 */
const withText = (element: XmlElement, value: string): XmlElement => ({
  ...element,
  children: [{ kind: "text", value }],
});

/**
 * An element's attributes with one dropped and others set.
 *
 * @param attributes - The attributes.
 * @param dropped - The one dropped.
 * @param set - The ones set, by name.
 * @returns They.
 */
const attributesWith = (
  attributes: readonly XmlAttribute[],
  dropped: string,
  set: Readonly<Record<string, string>>,
): readonly XmlAttribute[] => [
  ...attributes.filter(
    (each) =>
      !(each.namespace === "" && (each.local === dropped || Object.hasOwn(set, each.local))),
  ),
  ...Object.entries(set).map(([local, value]) => ({ local, namespace: "", value })),
];

/**
 * What splitting an item's gaps reads: each response's slotted gaps, every slotted gap of the item,
 * and the next free place for an element the reading adds.
 */
interface Splitting {
  readonly allSlots: ReadonlyMap<string, number>;
  readonly byResponse: ReadonlyMap<string, ReadonlyMap<string, number>>;
  readonly place: () => number;
}

/**
 * An element with its directed-pair literals slotted, each container's together.
 *
 * @param element - The element.
 * @param splitting - The splitting.
 * @returns It.
 */
const withLiterals = (element: XmlElement, splitting: Splitting): XmlElement => {
  const pairs = elementsIn(element).filter(
    (each) => each.local === "qti-base-value" && attributeOf(each, "base-type") === "directedPair",
  );
  const texts = slotted(pairs.map(textOf), splitting.allSlots);

  return {
    ...element,
    children: element.children.map((child) => {
      if (child.kind !== "element") {
        return child;
      }

      const at = pairs.indexOf(child);

      return at === -1 ? withLiterals(child, splitting) : withText(child, texts[at] ?? "");
    }),
  };
};

/**
 * A node of a Gap Match with each slotted gap written as its slots, `match-max` dropped.
 *
 * @param child - The node.
 * @param slots - The interaction's slotted gaps.
 * @param splitting - The splitting.
 * @returns The nodes it is read as.
 */
const gapNodes = (
  child: XmlNode,
  slots: ReadonlyMap<string, number>,
  splitting: Splitting,
): readonly XmlNode[] => {
  if (child.kind !== "element") {
    return [child];
  }

  if (child.local !== "qti-gap") {
    return [
      { ...child, children: child.children.flatMap((each) => gapNodes(each, slots, splitting)) },
    ];
  }

  const identifier = attributeOf(child, "identifier") ?? "";
  const many = slots.get(identifier);
  if (many === undefined) {
    return [child];
  }

  return Array.from({ length: many }, (_, index) => ({
    ...child,
    attributes: attributesWith(child.attributes, "match-max", {
      identifier: slotOf(identifier, index + 1),
    }),
    start: index === 0 ? child.start : splitting.place(),
  }));
};

/**
 * A mapping with each entry naming a slotted gap repeated for every slot.
 *
 * @param element - The `qti-mapping`.
 * @param slots - The response's slotted gaps.
 * @param splitting - The splitting.
 * @returns It.
 */
const withMapping = (
  element: XmlElement,
  slots: ReadonlyMap<string, number>,
  splitting: Splitting,
): XmlElement => ({
  ...element,
  children: element.children.flatMap((child) => {
    const pair =
      child.kind === "element" && child.local === "qti-map-entry"
        ? pairOf(attributeOf(child, "map-key") ?? "")
        : undefined;
    const many = pair === undefined ? undefined : slots.get(pair.target);
    if (child.kind !== "element" || pair === undefined || many === undefined) {
      return [child];
    }

    return Array.from({ length: many }, (_, index) =>
      index === 0
        ? child
        : {
            ...child,
            attributes: attributesWith(child.attributes, "", {
              "map-key": `${pair.source} ${slotOf(pair.target, index + 1)}`,
            }),
            start: splitting.place(),
          },
    );
  }),
});

/**
 * A key with its pairs slotted.
 *
 * @param element - The `qti-correct-response`.
 * @param slots - The response's slotted gaps.
 * @returns It.
 */
const withKey = (element: XmlElement, slots: ReadonlyMap<string, number>): XmlElement => {
  const values = elementsIn(element);
  const texts = slotted(values.map(textOf), slots);

  return {
    ...element,
    children: element.children.map((child) =>
      child.kind === "element" ? withText(child, texts[values.indexOf(child)] ?? "") : child,
    ),
  };
};

/**
 * An element of the item read with its slotted gaps split: a planned response's key and mapping,
 * a planned interaction's gaps, the processing's literals; the rest walked.
 *
 * @param element - The element.
 * @param splitting - The splitting.
 * @returns It.
 */
const split = (element: XmlElement, splitting: Splitting): XmlElement => {
  if (element.local === "qti-response-declaration") {
    const slots = splitting.byResponse.get(attributeOf(element, "identifier") ?? "");

    return slots === undefined
      ? element
      : {
          ...element,
          children: element.children.map((child) => {
            if (child.kind !== "element") {
              return child;
            }

            if (child.local === "qti-correct-response") {
              return withKey(child, slots);
            }

            return child.local === "qti-mapping" ? withMapping(child, slots, splitting) : child;
          }),
        };
  }

  if (element.local === "qti-gap-match-interaction") {
    const slots = splitting.byResponse.get(attributeOf(element, "response-identifier") ?? "");

    return slots === undefined
      ? element
      : {
          ...element,
          children: element.children.flatMap((child) => gapNodes(child, slots, splitting)),
        };
  }

  if (element.local === "qti-response-processing") {
    return withLiterals(element, splitting);
  }

  return {
    ...element,
    children: element.children.map((child) =>
      child.kind === "element" ? split(child, splitting) : child,
    ),
  };
};

/**
 * An item read with each planned gap split into its slots: the gap and its slot gaps, `match-max`
 * dropped; the key's pairs slotted; each mapping entry naming the gap repeated for every slot; and
 * the processing's directed-pair literals slotted, each container's together.
 *
 * @param root - The item.
 * @param plans - The plans.
 * @returns The item.
 */
const applied = (root: XmlElement, plans: readonly Plan[]): XmlElement => {
  let next = root.start + nodeCount(root) + 1;
  const splitting: Splitting = {
    allSlots: new Map(plans.flatMap((plan) => [...plan.slots])),
    byResponse: new Map(plans.map((plan) => [plan.response, plan.slots])),
    place: () => {
      next += 1;

      return next;
    },
  };

  return split(root, splitting);
};

/**
 * An item read under `gap-capacity`: each Gap Match gap that writes a capacity and that its key
 * fills more than once split into that many one-choice gaps, the item's pairs given slots alike;
 * any other item as it is.
 *
 * @param root - The item's tree.
 * @returns The tree.
 */
export const gapCapacity = (root: XmlElement): XmlElement => {
  const plans = plansOf(root);

  return plans.length === 0 ? root : applied(root, plans);
};
