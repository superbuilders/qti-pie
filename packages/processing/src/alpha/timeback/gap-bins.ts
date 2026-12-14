/**
 * TimeBack's gap bins written as QTI 3.0.1 (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`, the repair that replaces the read-time fallback
 * `gap-capacity`): TimeBack's store holds sorting items written as Gap Match interactions whose
 * gaps are bins (`<qti-gap identifier="g1" match-max="2"/>`, keyed `L2 g1`, `L3 g1`); QTI 3.0.1
 * fills a gap with one choice (the ASI XSD's `GapDType` declares no `match-max`), so the core
 * refuses their keys. {@link gapBins} rewrites each such interaction into the interaction QTI
 * 3.0.1 gives bins, keeping every identifier and every pair, so the declarations, the response
 * processing and every recorded answer stand as written (QTI-service's ruling, 2026-12-11, on lane
 * HC-CULL's proposal):
 *
 * - Where the key places one source in a bin more than once (a symbol dragged into a picture graph's
 *   row three times), or the item draws its bins as boxes over its own image, a Graphic Gap Match
 *   (QTI 3.0.1 §5.60: the one interaction whose response may repeat a pair): each gap a
 *   `qti-associable-hotspot` of its bin's capacity, the sources kept. Its image is the item's own
 *   where the item draws its bins as boxes positioned over one (`position: relative` around an
 *   `img`, each gap in a `position: absolute` box: the box's rectangle the hotspot's), else one
 *   drawn here ({@link binsSvg}): a plain SVG of the bins' labels and boxes, stored by the
 *   converter at `media/<sha256>.svg`.
 * - Otherwise a Match (§5.88): the sources the first set, the bins the second, each bin its label and
 *   its capacity.
 *
 * A gap is a bin where it writes a `match-max` other than 1, or where it writes none and the key
 * fills it more than once with distinct pairs, the key compared whole (the response declares no
 * mapping: STORE-DECLARE's `map-no-mapping` grades such an item by `match_correct`, as the old
 * service did) or their sources placeable more than once, or with one pair repeated whose source is
 * unbounded (`match-max="0"`). A bin's capacity is its written
 * `match-max` (0 unbounded), widened to the key's uses where the key fills it more; a source the
 * key places more often than its `match-max` allows is widened too. An interaction whose key
 * repeats a pair into a gap that writes no capacity, from a source that is not unbounded, is left
 * as written and listed for a person: that is a duplicated key entry, not a bin. A key filling a
 * gap twice with distinct sources each placeable once, beside a mapping that credits each pair, is
 * alternatives (`map_response` crediting either), not a bin, and is left as written.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { regex } from "arkregex";
import { placePast } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { hexOf, sha256, utf8Bytes } from "#processing/sha256.ts";
import { attributeOf, qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * One bin as written: its gap's identifier, its capacity (0 unbounded), and its label.
 */
export interface Bin {
  readonly capacity: number;
  readonly identifier: string;
  readonly label: string;
}

/**
 * An image a rewrite drew: its path in the media store and its SVG text.
 */
export interface DrawnImage {
  readonly path: string;
  readonly svg: string;
}

/**
 * One interaction rewritten: its response, the form it took, its bins, and whether its image was
 * drawn here.
 */
export interface BinRewrite {
  readonly bins: readonly Bin[];
  readonly form: "graphic-gap-match" | "match";
  readonly image: "drawn" | "item";
  readonly response: string;
}

/**
 * One interaction left as written for a person, and why.
 */
export interface ListedBins {
  readonly detail: string;
  readonly place: number;
  readonly response: string;
}

/**
 * An item's gap bins rewritten: the item (itself, the same object, where nothing changed), each
 * rewrite, each image drawn, and each interaction listed for a person.
 */
export interface GapBins {
  readonly images: readonly DrawnImage[];
  readonly listed: readonly ListedBins[];
  readonly rewrites: readonly BinRewrite[];
  readonly root: XmlElement;
}

/**
 * A box's rectangle in its image's pixels.
 */
interface Box {
  readonly height: number;
  readonly left: number;
  readonly top: number;
  readonly width: number;
}

/**
 * The width, in pixels, of an image drawn here, and its layout: each bin a row, its label left of
 * its box.
 */
const drawn = { box: 304, gap: 8, label: 160, row: 56, width: 480 } as const;

/**
 * The HTML elements a bin's label is read from, nearest first.
 */
const labelBlocks: ReadonlySet<string> = new Set(["div", "li", "p", "td", "th", "tr"]);

/**
 * Whether an element is one of TimeBack's HTML elements: in QTI's namespace (as TimeBack writes
 * them) or XHTML's.
 *
 * @param element - The element.
 * @param local - The local name.
 * @returns Whether it is.
 */
const isHtml = (element: XmlElement, local: string): boolean =>
  element.local === local &&
  (element.namespace === qtiNamespace || element.namespace === "http://www.w3.org/1999/xhtml");

/**
 * The elements below a root, in document order, each with its ancestors, nearest first.
 *
 * @param root - The root.
 * @returns The elements and their ancestors.
 */
const withAncestors = (
  root: XmlElement,
): readonly { readonly ancestors: readonly XmlElement[]; readonly element: XmlElement }[] => {
  const walk = (
    element: XmlElement,
    ancestors: readonly XmlElement[],
  ): readonly { readonly ancestors: readonly XmlElement[]; readonly element: XmlElement }[] =>
    element.children.flatMap((child) =>
      child.kind === "element"
        ? [
            { ancestors: [element, ...ancestors], element: child },
            ...walk(child, [element, ...ancestors]),
          ]
        : [],
    );

  return walk(root, []);
};

/**
 * The text before each gap of a block, back to the gap or line break before it or the block's
 * start, collapsed, a trailing colon dropped: `Purse A: <gap/><br/>Purse B: <gap/>` labels the
 * first gap Purse A and the second Purse B.
 *
 * @param block - The block.
 * @returns Each gap's text before it, by the gap.
 */
const textsBefore = (block: XmlElement): ReadonlyMap<XmlElement, string> => {
  const before = new Map<XmlElement, string>();
  let run = "";
  const walk = (element: XmlElement): void => {
    for (const child of element.children) {
      if (child.kind === "text") {
        run += child.value;
      } else if (
        child.kind === "element" &&
        child.namespace === qtiNamespace &&
        child.local === "qti-gap"
      ) {
        before.set(child, collapsed(run).replace(regex("\\s*:$"), ""));
        run = "";
      } else if (child.kind === "element" && isHtml(child, "br")) {
        run = "";
      } else if (child.kind === "element") {
        run += " ";
        walk(child);
        run += " ";
      }
    }
  };
  walk(block);

  return before;
};

/**
 * A bin's label: the text before its gap in the nearest block holding it that gives it any (a
 * paragraph's `Purse A:` is Purse A; a table cell holding the gap alone gives none, so its row's
 * first cell gives it).
 *
 * @param gap - The gap.
 * @param ancestors - The gap's ancestors, nearest first, up to its interaction.
 * @returns The label, or `""` where no block gives one.
 */
const labelOf = (gap: XmlElement, ancestors: readonly XmlElement[]): string => {
  for (const ancestor of ancestors) {
    if ([...labelBlocks].some((local) => isHtml(ancestor, local))) {
      const text = textsBefore(ancestor).get(gap) ?? "";
      if (text !== "") {
        return text;
      }
    }
  }

  return "";
};

/**
 * A style attribute's declarations: each property, lower case, to its value, trimmed.
 *
 * @param style - The `style` attribute.
 * @returns The declarations.
 */
const declarations = (style: string): ReadonlyMap<string, string> =>
  new Map(
    style.split(";").flatMap((declaration) => {
      const colon = declaration.indexOf(":");

      return colon < 0
        ? []
        : [[declaration.slice(0, colon).trim().toLowerCase(), declaration.slice(colon + 1).trim()]];
    }),
  );

/**
 * A length in CSS pixels, as a declaration's value writes it.
 */
const pixelLength = regex("^(-?\\d+(?:\\.\\d+)?)px$");

/**
 * A property's length in pixels, where a style declares one.
 *
 * @param style - The declarations.
 * @param property - The property.
 * @returns The length.
 */
const pixels = (style: ReadonlyMap<string, string>, property: string): number | undefined => {
  const found = pixelLength.exec(style.get(property) ?? "");

  return found?.[1] === undefined ? undefined : Number(found[1]);
};

/**
 * Whether a style declares a `position`.
 *
 * @param style - The `style` attribute.
 * @param position - The position.
 * @returns Whether it does.
 */
const positioned = (style: string, position: "absolute" | "relative"): boolean =>
  declarations(style).get("position")?.toLowerCase() === position;

/**
 * A gap's box as the item draws it: the nearest absolutely positioned ancestor with a top, left,
 * width and height in pixels.
 *
 * @param ancestors - The gap's ancestors, nearest first.
 * @returns The box, where the item draws one.
 */
const boxOf = (ancestors: readonly XmlElement[]): Box | undefined => {
  for (const ancestor of ancestors) {
    const written = attributeOf(ancestor, "style") ?? "";
    if (!positioned(written, "absolute")) {
      continue;
    }

    const style = declarations(written);
    const top = pixels(style, "top");
    const left = pixels(style, "left");
    const width = pixels(style, "width");
    const height = pixels(style, "height");

    return top === undefined || left === undefined || width === undefined || height === undefined
      ? undefined
      : { height, left, top, width };
  }

  return undefined;
};

/**
 * Escape a text for SVG's character data and attribute values.
 *
 * @param text - The text.
 * @returns It, escaped.
 */
const escaped = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * The image drawn for bins an item draws no image of: each bin a row, top to bottom in document
 * order, its label at the left and a dashed box at the right, every row {@link drawn}'s height and
 * the box its width; the hotspot of each bin its box's rectangle. Deterministic: the same bins
 * draw the same bytes.
 *
 * @param bins - The bins.
 * @returns The SVG text, its height, and each bin's box.
 */
export const binsSvg = (
  bins: readonly Bin[],
): { readonly boxes: readonly Box[]; readonly height: number; readonly svg: string } => {
  const boxes = bins.map((_, row): Box => ({
    height: drawn.row,
    left: drawn.width - drawn.gap - drawn.box,
    top: drawn.gap + row * (drawn.row + drawn.gap),
    width: drawn.box,
  }));
  const height = drawn.gap + bins.length * (drawn.row + drawn.gap);
  const rows = bins.map((bin, row) => {
    const box = boxes[row] ?? { height: 0, left: 0, top: 0, width: 0 };

    return `<text x="${drawn.gap}" y="${box.top + drawn.row / 2 + 6}" font-family="sans-serif" font-size="16" fill="#000">${escaped(bin.label)}</text><rect x="${box.left}" y="${box.top}" width="${box.width}" height="${box.height}" fill="#fff" stroke="#666" stroke-width="2" stroke-dasharray="6 4"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${drawn.width}" height="${height}" viewBox="0 0 ${drawn.width} ${height}"><rect width="${drawn.width}" height="${height}" fill="#fff"/>${rows.join("")}</svg>`;

  return { boxes, height, svg };
};

/**
 * A new QTI element at the next place.
 *
 * @param places - The places.
 * @param local - Its local name.
 * @param attributes - Its attributes in no namespace, in order.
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
 * An element's attributes in no namespace, those named kept, in order, with one set.
 *
 * @param element - The element.
 * @param kept - The names kept.
 * @param set - Attributes set, in place of any written.
 * @returns The attributes.
 */
const attributesOf = (
  element: XmlElement,
  kept: readonly string[],
  set: readonly (readonly [string, string])[],
): readonly (readonly [string, string])[] => [
  ...element.attributes
    .filter(
      (attribute) =>
        attribute.namespace === "" &&
        kept.includes(attribute.local) &&
        !set.some(([name]) => name === attribute.local),
    )
    .map((attribute) => [attribute.local, attribute.value] as const),
  ...set,
];

/**
 * The attributes an interaction's rewrite keeps.
 */
const interactionAttributes = [
  "class",
  "id",
  "max-associations",
  "min-associations",
  "response-identifier",
] as const;

/**
 * One gap's reading: its element, ancestors, and the key's pairs into it.
 */
interface GapRead {
  readonly ancestors: readonly XmlElement[];
  readonly element: XmlElement;
  readonly identifier: string;
  readonly pairs: ReadonlyMap<string, number>;
}

/**
 * A count, as `xs:nonNegativeInteger` writes it, or `undefined`.
 *
 * @param written - The attribute's value.
 * @returns The count.
 */
const countOf = (written: string | undefined): number | undefined => {
  const text = written === undefined ? "" : collapsed(written);

  return regex("^\\+?\\d+$").test(text) ? Number(text) : undefined;
};

/**
 * One interaction's rewrite, or why it is listed, or nothing where it holds no bin.
 *
 * @param root - The item.
 * @param interaction - The Gap Match interaction.
 * @param places - The places new elements take.
 * @returns The rewrite, the listing, or `undefined`.
 */
const rewriteOf = (
  root: XmlElement,
  interaction: XmlElement,
  places: Places,
):
  | { readonly kind: "listed"; readonly listed: ListedBins }
  | {
      readonly image: DrawnImage | undefined;
      readonly kind: "rewritten";
      readonly replacement: XmlElement;
      readonly rewrite: BinRewrite;
    }
  | undefined => {
  const response = collapsed(attributeOf(interaction, "response-identifier") ?? "");
  const key = qtiChildren(root)
    .filter(
      (declaration) =>
        declaration.local === "qti-response-declaration" &&
        collapsed(attributeOf(declaration, "identifier") ?? "") === response,
    )
    .flatMap((declaration) => qtiChildren(declaration))
    .filter((part) => part.local === "qti-correct-response")
    .flatMap((part) => qtiChildren(part))
    .map((value) =>
      collapsed(value.children.map((child) => (child.kind === "text" ? child.value : "")).join("")),
    );
  const mapped = qtiChildren(root).some(
    (declaration) =>
      declaration.local === "qti-response-declaration" &&
      collapsed(attributeOf(declaration, "identifier") ?? "") === response &&
      qtiChildren(declaration).some((part) => part.local === "qti-mapping"),
  );
  const below = withAncestors(interaction);
  const sources = below
    .map(({ element }) => element)
    .filter(
      (element) =>
        element.namespace === qtiNamespace &&
        (element.local === "qti-gap-text" || element.local === "qti-gap-img"),
    );
  const sourceMax = new Map(
    sources.map((source) => [
      collapsed(attributeOf(source, "identifier") ?? ""),
      countOf(attributeOf(source, "match-max")) ?? 1,
    ]),
  );
  const gaps: readonly GapRead[] = below
    .filter(({ element }) => element.namespace === qtiNamespace && element.local === "qti-gap")
    .map(({ ancestors, element }) => {
      const identifier = collapsed(attributeOf(element, "identifier") ?? "");
      const pairs = new Map<string, number>();
      for (const pair of key) {
        const [source, target] = pair.split(" ");
        if (target === identifier && source !== undefined && pair.split(" ").length === 2) {
          pairs.set(source, (pairs.get(source) ?? 0) + 1);
        }
      }

      return {
        ancestors: ancestors.slice(0, ancestors.indexOf(interaction)),
        element,
        identifier,
        pairs,
      };
    });

  const capacities = new Map<string, number>();
  for (const gap of gaps) {
    const written = attributeOf(gap.element, "match-max");
    const uses = [...gap.pairs.values()].reduce((sum, count) => sum + count, 0);
    const repeated = [...gap.pairs].filter(([, count]) => count > 1);
    if (written !== undefined && countOf(written) !== 1) {
      const capacity = countOf(written) ?? uses;
      capacities.set(gap.identifier, capacity === 0 ? 0 : Math.max(capacity, uses));
    } else if (uses > 1 && repeated.length === 0) {
      if (!mapped || [...gap.pairs.keys()].every((source) => sourceMax.get(source) !== 1)) {
        capacities.set(gap.identifier, uses);
      }
    } else if (uses > 1) {
      if (repeated.every(([source]) => sourceMax.get(source) === 0)) {
        capacities.set(gap.identifier, uses);
      } else {
        return {
          kind: "listed",
          listed: {
            detail: `the key places one source in gap ${gap.identifier} more than once, and the gap writes no capacity nor the source an unbounded match-max: a duplicated key entry, for a person to correct`,
            place: gap.element.start,
            response,
          },
        };
      }
    }
  }

  if (capacities.size === 0) {
    return undefined;
  }

  const bins = gaps.map((gap): Bin => ({
    capacity: capacities.get(gap.identifier) ?? 1,
    identifier: gap.identifier,
    label: labelOf(gap.element, gap.ancestors),
  }));
  const widened = new Map<string, number>();
  for (const gap of gaps) {
    for (const [source, count] of gap.pairs) {
      const max = sourceMax.get(source) ?? 1;
      if (max !== 0 && count > max) {
        widened.set(source, Math.max(widened.get(source) ?? 0, count));
      }
    }
  }

  const sourceOut = sources.map((source) => {
    const count = widened.get(collapsed(attributeOf(source, "identifier") ?? ""));

    return count === undefined
      ? source
      : {
          ...source,
          attributes: [
            ...source.attributes.filter(
              (attribute) => !(attribute.namespace === "" && attribute.local === "match-max"),
            ),
            { local: "match-max", namespace: "", value: String(count) },
          ],
        };
  });
  const prompt = qtiChildren(interaction).filter((child) => child.local === "qti-prompt");
  const associations: readonly (readonly [string, string])[] =
    attributeOf(interaction, "max-associations") === undefined ? [["max-associations", "0"]] : [];
  const repeats = gaps.some((gap) => [...gap.pairs.values()].some((count) => count > 1));
  const container = below.find(({ element }) =>
    positioned(attributeOf(element, "style") ?? "", "relative"),
  )?.element;
  const picture =
    container === undefined
      ? undefined
      : withAncestors(container)
          .map(({ element }) => element)
          .find((element) => isHtml(element, "img"));
  const boxes = gaps.map((gap) => boxOf(gap.ancestors));
  const own =
    picture !== undefined && boxes.every((box) => box !== undefined)
      ? { boxes, picture }
      : undefined;

  if (!repeats && own === undefined) {
    const unlabelled = bins.find((bin) => bin.label === "");
    if (unlabelled !== undefined) {
      return {
        kind: "listed",
        listed: {
          detail: `bin ${unlabelled.identifier} has no label: no block holding it holds text, so a Match's bin would name nothing`,
          place: interaction.start,
          response,
        },
      };
    }

    const replacement = made(
      places,
      "qti-match-interaction",
      attributesOf(interaction, [...interactionAttributes, "shuffle"], associations),
      [
        ...prompt,
        made(
          places,
          "qti-simple-match-set",
          [],
          sourceOut.map((source) =>
            made(
              places,
              "qti-simple-associable-choice",
              attributesOf(source, ["identifier", "match-max", "match-min", "fixed"], []),
              source.children,
            ),
          ),
        ),
        made(
          places,
          "qti-simple-match-set",
          [],
          bins.map((bin) =>
            made(
              places,
              "qti-simple-associable-choice",
              [
                ["identifier", bin.identifier],
                ["match-max", String(bin.capacity)],
                ["fixed", "true"],
              ],
              [{ kind: "text", value: bin.label }],
            ),
          ),
        ),
      ],
    );

    return {
      image: undefined,
      kind: "rewritten",
      replacement,
      rewrite: { bins, form: "match", image: "item", response },
    };
  }

  const drawnImage = own === undefined ? binsSvg(bins) : undefined;
  const path =
    drawnImage === undefined ? "" : `media/${hexOf(sha256(utf8Bytes(drawnImage.svg)))}.svg`;
  const image =
    own === undefined
      ? made(
          places,
          "img",
          [
            ["src", path],
            ["width", String(drawn.width)],
            ["height", String(drawnImage?.height ?? 0)],
            ["alt", `Bins: ${bins.map((bin) => bin.label || bin.identifier).join(", ")}`],
          ],
          [],
        )
      : own.picture;
  const hotspotBoxes = own?.boxes ?? drawnImage?.boxes ?? [];
  const replacement = made(
    places,
    "qti-graphic-gap-match-interaction",
    attributesOf(interaction, interactionAttributes, associations),
    [
      ...prompt,
      image,
      ...sourceOut,
      ...bins.map((bin, at) => {
        const box = hotspotBoxes[at] ?? { height: 0, left: 0, top: 0, width: 0 };

        return made(
          places,
          "qti-associable-hotspot",
          [
            ["identifier", bin.identifier],
            ["shape", "rect"],
            [
              "coords",
              [box.left, box.top, box.left + box.width, box.top + box.height]
                .map((coordinate) => String(Math.round(coordinate)))
                .join(","),
            ],
            ["match-max", String(bin.capacity)],
            ...(bin.label === "" ? [] : [["hotspot-label", bin.label] as const]),
          ],
          [],
        );
      }),
    ],
  );

  return {
    image: drawnImage === undefined ? undefined : { path, svg: drawnImage.svg },
    kind: "rewritten",
    replacement,
    rewrite: {
      bins,
      form: "graphic-gap-match",
      image: own === undefined ? "drawn" : "item",
      response,
    },
  };
};

/**
 * Rewrite an item's gap bins, by the rules this module's comment gives.
 *
 * @param root - The item's `qti-assessment-item`, after the other TimeBack repairs.
 * @returns The item rewritten, each rewrite, each image drawn, and each interaction listed.
 */
export const gapBins = (root: XmlElement): GapBins => {
  const places: Places = { next: placePast(root) };
  const replaced = new Map<XmlElement, XmlElement>();
  const images: DrawnImage[] = [];
  const listed: ListedBins[] = [];
  const rewrites: BinRewrite[] = [];
  for (const { element } of withAncestors(root)) {
    if (element.namespace !== qtiNamespace || element.local !== "qti-gap-match-interaction") {
      continue;
    }

    const done = rewriteOf(root, element, places);
    if (done?.kind === "listed") {
      listed.push(done.listed);
    } else if (done !== undefined) {
      replaced.set(element, done.replacement);
      rewrites.push(done.rewrite);
      if (done.image !== undefined) {
        images.push(done.image);
      }
    }
  }

  const rebuilt = (element: XmlElement): XmlElement => {
    const replacement = replaced.get(element);
    if (replacement !== undefined) {
      return replacement;
    }

    const children = element.children.map((child) =>
      child.kind === "element" ? rebuilt(child) : child,
    );

    return children.every((child, at) => child === element.children[at])
      ? element
      : { ...element, children };
  };

  return { images, listed, rewrites, root: replaced.size === 0 ? root : rebuilt(root) };
};
