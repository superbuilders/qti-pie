/**
 * The PNP writer: {@link writePnpDocument} writes a {@link PnpDocument} as canonical XML, which
 * {@link readPnpDocument} (`#afa-pnp/read.ts`) reads back as the same value and the QTI 3.0
 * profile's XSD validates.
 *
 * Canonical means one text per value: UTF-8 with an XML declaration, the PNP namespace as the
 * root's default namespace, an element per line indented by two spaces, each container's children
 * in the information model's order (an AccessForAllPNP is unordered, IM §4.1, so its order is
 * this writer's: the IM's attribute order, extensions last), each `replace-access-mode-*` child
 * first, as the XSD's extensions require, every number in JavaScript's shortest form (the
 * infinities `INF` and `-INF`), every boolean `true` or `false`, and an attribute equal to its XSD
 * default omitted.
 *
 * @module
 */
import { Option, Result } from "effect";
import type { Attribute, Child, Element, XmlDocument } from "@qti-pie/crust/tree.ts";
import { XML_NAMESPACE, XMLNS_NAMESPACE } from "@qti-pie/crust/tree.ts";
import { writeXmlText } from "@qti-pie/crust/write.ts";
import { floatText } from "#afa-pnp/float.ts";
import { accessModes, features, pnpNamespace } from "#afa-pnp/model.ts";
import type {
  AccessForAllPnp,
  AccessForAllPnpRecords,
  AccessMode,
  ElementOf,
  Feature,
  Features,
  ForeignElement,
  LanguageMode,
  Listing,
  MagnificationZoom,
  PnpDocument,
  ReplacesAccessMode,
  TestingTimeAllowance,
  ZoomAmount,
} from "#afa-pnp/model.ts";

/**
 * A PNP element: a child of the PNP namespace, which the root declares as its default.
 *
 * @param local Its local name.
 * @param attributes Its attributes.
 * @param children Its children.
 * @returns The element.
 */
const element = (
  local: string,
  attributes: readonly Attribute[],
  children: readonly Child[],
): Element => ({
  attributes,
  children,
  kind: "element",
  local,
  namespace: pnpNamespace,
  prefix: "",
  qname: local,
});

/**
 * An attribute in no namespace.
 *
 * @param local Its name.
 * @param value Its value.
 * @returns The attribute.
 */
const attribute = (local: string, value: string): Attribute => ({
  local,
  namespace: "",
  prefix: "",
  qname: local,
  references: [],
  value,
});

/**
 * The `xml:lang` attribute.
 *
 * @param value The language tag.
 * @returns The attribute.
 */
const lang = (value: string): Attribute => ({
  local: "lang",
  namespace: XML_NAMESPACE,
  prefix: "xml",
  qname: "xml:lang",
  references: [],
  value,
});

/**
 * A text child.
 *
 * @param value The text.
 * @returns The child.
 */
const text = (value: string): Child => ({ cdata: false, kind: "text", value });

/**
 * An element whose content is a value.
 *
 * @param local Its local name.
 * @param value The value's text.
 * @returns The element.
 */
const valued = (local: string, value: string): Element => element(local, [], [text(value)]);

/**
 * The elements of an optional value, none for none.
 *
 * @param value The value.
 * @param write How to write it.
 * @returns Its elements.
 */
const optional = <A>(value: Option.Option<A>, write: (held: A) => Element): readonly Element[] =>
  Option.match(value, { onNone: () => [], onSome: (held) => [write(held)] });

/**
 * The element of a feature a listing assigns, written; none for a feature the profile states
 * nothing of, prohibits, or names in a set alone.
 *
 * @param listing The feature's listing.
 * @param write The element's writer.
 * @returns The written element, or none.
 */
const assignedElement = <Held>(
  listing: Listing<Held>,
  write: (held: Held) => readonly Element[] | Element,
): readonly Element[] =>
  listing._tag === "permitted" && listing.assigned._tag === "assigned"
    ? [write(listing.assigned.element)].flat()
    : [];

/**
 * The `replace-access-mode-*` children of a support, in the IM's order (IM §5.16.1 to §5.16.10).
 *
 * @param modes The access modes it replaces.
 * @returns Its children.
 */
const replacing = (modes: ReadonlySet<AccessMode>): readonly Element[] =>
  accessModes
    .filter((mode) => modes.has(mode))
    .map((mode) => element(`replace-access-mode-${mode}`, [], []));

/**
 * An attribute of an optional value, none for none.
 *
 * @param local The attribute's name.
 * @param value The value.
 * @returns The attribute, or none.
 */
const optionalAttribute = (local: string, value: Option.Option<string>): readonly Attribute[] =>
  Option.match(value, { onNone: () => [], onSome: (held) => [attribute(local, held)] });

/**
 * A LanguageMode element.
 *
 * @param local The support's name.
 * @param mode Its value.
 * @returns The element.
 */
const languageMode = (local: string, mode: LanguageMode): Element =>
  element(local, [lang(mode.language)], replacing(mode.replacesAccessModes));

/**
 * A ZoomAmount element.
 *
 * @param local `all-content`, `text` or `non-text`.
 * @param zoom Its value.
 * @returns The element.
 */
const zoomAmount = (local: string, zoom: ZoomAmount): Element =>
  element(local, optionalAttribute("zoom-amount", Option.map(zoom.zoomAmount, floatText)), []);

/**
 * The children a magnification's selection writes: `all-content`, or `text` then `non-text`
 * (IM §5.15, §6.1).
 *
 * @param zoom The selection.
 * @returns Its elements.
 */
const zoomElements = (zoom: MagnificationZoom): readonly Element[] => {
  switch (zoom._tag) {
    case "all-content": {
      return [zoomAmount("all-content", zoom.allContent)];
    }
    case "text": {
      return [zoomAmount("text", zoom.text)];
    }
    case "non-text": {
      return [zoomAmount("non-text", zoom.nonText)];
    }
    case "text-and-non-text": {
      return [zoomAmount("text", zoom.text), zoomAmount("non-text", zoom.nonText)];
    }
  }
};

/**
 * The element of an additional testing time's one option (IM §5.6.1 to §5.6.3).
 *
 * @param allowance The option.
 * @returns Its element.
 */
const allowanceElement = (allowance: TestingTimeAllowance): Element => {
  switch (allowance._tag) {
    case "time-multiplier": {
      return valued("time-multiplier", floatText(allowance.multiplier));
    }
    case "fixed-minutes": {
      return valued("fixed-minutes", String(allowance.minutes));
    }
    case "unlimited": {
      return element("unlimited", [], []);
    }
  }
};

/**
 * An element of another namespace, which declares its own namespace with a prefix of its own and
 * each of its attributes' namespaces likewise.
 *
 * @param extension The element.
 * @returns The element as crust writes it.
 */
const foreign = (extension: ForeignElement): Element => {
  const prefixes = new Map<string, string>();
  const prefixOf = (namespace: string): string => {
    const known = prefixes.get(namespace);

    if (known !== undefined) {
      return known;
    }

    const made = `x${String(prefixes.size)}`;

    prefixes.set(namespace, made);

    return made;
  };
  const write = (
    node: ForeignElement,
    declared: ReadonlySet<string>,
    defaultIsNone: boolean,
  ): Element => {
    const prefix =
      node.namespace === ""
        ? ""
        : node.namespace === XML_NAMESPACE
          ? "xml"
          : prefixOf(node.namespace);
    const undeclaresDefault = node.namespace === "" && !defaultIsNone;
    const attributes: Attribute[] = node.attributes.map((held) => {
      if (held.namespace === "") {
        return attribute(held.local, held.value);
      }

      if (held.namespace === XML_NAMESPACE) {
        return {
          ...attribute(held.local, held.value),
          namespace: XML_NAMESPACE,
          prefix: "xml",
          qname: `xml:${held.local}`,
        };
      }

      const own = prefixOf(held.namespace);

      return {
        ...attribute(held.local, held.value),
        namespace: held.namespace,
        prefix: own,
        qname: `${own}:${held.local}`,
      };
    });
    const needed = [node.namespace, ...node.attributes.map((held) => held.namespace)].filter(
      (namespace) => namespace !== "" && namespace !== XML_NAMESPACE && !declared.has(namespace),
    );
    const declaring = [...new Set(needed)];
    const inScope = new Set([...declared, ...declaring]);

    return {
      attributes: [
        ...(undeclaresDefault
          ? [
              {
                local: "xmlns",
                namespace: XMLNS_NAMESPACE,
                prefix: "",
                qname: "xmlns",
                references: [],
                value: "",
              },
            ]
          : []),
        ...declaring.map((namespace) => ({
          local: prefixOf(namespace),
          namespace: XMLNS_NAMESPACE,
          prefix: "xmlns",
          qname: `xmlns:${prefixOf(namespace)}`,
          references: [],
          value: namespace,
        })),
        ...attributes,
      ],
      children: node.children.map((child) =>
        "_tag" in child
          ? text(child.text)
          : write(child, inScope, defaultIsNone || undeclaresDefault),
      ),
      kind: "element",
      local: node.local,
      namespace: node.namespace,
      prefix,
      qname: prefix === "" ? node.local : `${prefix}:${node.local}`,
    };
  };

  return write(extension, new Set(), false);
};

/**
 * The features whose element holds only the access modes it replaces (IM §4.1.12 to §4.1.37, the
 * fifteen of class ReplacesAccessMode).
 */
type ReplacingFeature = {
  readonly [F in Feature]: ReplacesAccessMode extends ElementOf<F> ? F : never;
}[Feature];

/**
 * The on-screen tools whose element is Empty (IM §4.1.40 to §4.1.48).
 */
type EmptyFeature = {
  readonly [F in Feature]: ElementOf<F> extends { readonly _tag: "empty" } ? F : never;
}[Feature];

/**
 * A support whose element holds only the access modes it replaces.
 *
 * @param name The support.
 * @returns Its writer.
 */
const support =
  (name: ReplacingFeature) =>
  (listing: Listing<ReplacesAccessMode>): readonly Element[] =>
    assignedElement(listing, (value) => element(name, [], replacing(value.replacesAccessModes)));

/**
 * A support whose element is one LanguageMode.
 *
 * @param name The support.
 * @returns Its writer.
 */
const language =
  (name: "item-translation" | "keyword-translation" | "sign-language") =>
  (listing: Listing<LanguageMode>): readonly Element[] =>
    assignedElement(listing, (value) => languageMode(name, value));

/**
 * An on-screen tool, whose element is Empty.
 *
 * @param name The tool.
 * @returns Its writer.
 */
const tool =
  (name: EmptyFeature) =>
  (listing: Listing<unknown>): readonly Element[] =>
    assignedElement(listing, () => element(name, [], []));

/**
 * Each feature's writer: its elements from how the profile lists it, none unless it assigns the
 * feature's element. A feature with no writer is a type error.
 */
const featureWriters: { readonly [F in Feature]: (listing: Features[F]) => readonly Element[] } = {
  "additional-directions": support("additional-directions"),
  "additional-testing-time": (listing) =>
    assignedElement(listing, (value) =>
      element(
        "additional-testing-time",
        [],
        [...replacing(value.replacesAccessModes), allowanceElement(value.allowance)],
      ),
    ),
  "alternative-text": support("alternative-text"),
  "answer-masking": support("answer-masking"),
  "audio-description": support("audio-description"),
  braille: (listing) =>
    assignedElement(listing, (value) =>
      element(
        "braille",
        Option.match(value.language, { onNone: () => [], onSome: (tag) => [lang(tag)] }),
        [
          ...replacing(value.replacesAccessModes),
          ...optional(value.deliveryMode, (mode) => valued("delivery-mode", mode)),
          ...optional(value.grade, (grade) => valued("grade", String(grade))),
          ...optional(value.brailleType, (type) => valued("braille-type", type)),
          ...optional(value.mathType, (type) => valued("math-type", type)),
        ],
      ),
    ),
  "calculator-on-screen": (listing) =>
    assignedElement(listing, (value) =>
      element(
        "calculator-on-screen",
        optionalAttribute("calculator-type", value.calculatorType),
        [],
      ),
    ),
  captions: support("captions"),
  "dictionary-on-screen": tool("dictionary-on-screen"),
  encouragement: support("encouragement"),
  "glossary-on-screen": tool("glossary-on-screen"),
  "high-contrast": support("high-contrast"),
  "homophone-checker-on-screen": tool("homophone-checker-on-screen"),
  "input-requirements": (listing) =>
    assignedElement(listing, (value) => valued("input-requirements", value)),
  "invert-display-polarity": (listing) =>
    assignedElement(listing, (value) =>
      element(
        "invert-display-polarity",
        [
          ...optionalAttribute("foreground", value.foreground),
          ...optionalAttribute("background", value.background),
        ],
        replacing(value.replacesAccessModes),
      ),
    ),
  "item-translation": language("item-translation"),
  "keyboard-directions": support("keyboard-directions"),
  "keyword-emphasis": support("keyword-emphasis"),
  "keyword-translation": language("keyword-translation"),
  "language-of-interface": (listing) =>
    assignedElement(listing, (modes) =>
      modes.map((mode) => languageMode("language-of-interface", mode)),
    ),
  "layout-single-column": support("layout-single-column"),
  "line-reader": (listing) =>
    assignedElement(listing, (value) =>
      element(
        "line-reader",
        optionalAttribute("highlight-color", value.highlightColor),
        replacing(value.replacesAccessModes),
      ),
    ),
  "linguistic-guidance": support("linguistic-guidance"),
  "long-description": (listing) =>
    assignedElement(listing, (value) =>
      element(
        "long-description",
        value.hideVisually ? [] : [attribute("hide-visually", "false")],
        replacing(value.replacesAccessModes),
      ),
    ),
  magnification: (listing) =>
    assignedElement(listing, (value) =>
      element(
        "magnification",
        [],
        [
          ...replacing(value.replacesAccessModes),
          ...Option.match(value.zoom, { onNone: () => [], onSome: zoomElements }),
        ],
      ),
    ),
  "note-taking-on-screen": tool("note-taking-on-screen"),
  "outliner-on-screen": tool("outliner-on-screen"),
  "peer-interaction-on-screen": tool("peer-interaction-on-screen"),
  "sign-language": language("sign-language"),
  "simplified-graphics": support("simplified-graphics"),
  "simplified-language-portions": support("simplified-language-portions"),
  "spell-checker-on-screen": tool("spell-checker-on-screen"),
  spoken: (listing) =>
    assignedElement(listing, (value) =>
      element(
        "spoken",
        [],
        [
          ...replacing(value.replacesAccessModes),
          valued("reading-type", value.readingType),
          ...value.restrictionTypes.map((restriction) => valued("restriction-type", restriction)),
          ...optional(value.speechRate, (rate) => valued("speech-rate", String(rate))),
          ...optional(value.pitch, (pitch) => valued("pitch", floatText(pitch))),
          ...optional(value.volume, (volume) => valued("volume", floatText(volume))),
          valued("link-indication", value.linkIndication),
          valued("typing-echo", value.typingEcho),
        ],
      ),
    ),
  tactile: support("tactile"),
  "text-appearance": (listing) =>
    assignedElement(listing, (value) =>
      element(
        "text-appearance",
        [],
        [
          ...replacing(value.replacesAccessModes),
          ...optional(value.backgroundColor, (color) => valued("background-color", color)),
          ...optional(value.fontColor, (color) => valued("font-color", color)),
          ...optional(value.fontSize, (size) => valued("font-size", floatText(size))),
          ...optional(value.fontFace, (face) =>
            element(
              "font-face",
              [],
              [
                ...face.fontNames.map((name) => valued("font-name", name)),
                valued("generic-font-face", face.genericFontFace),
              ],
            ),
          ),
          ...optional(value.lineSpacing, (size) => valued("line-spacing", floatText(size))),
          ...optional(value.lineHeight, (size) => valued("line-height", floatText(size))),
          ...optional(value.letterSpacing, (size) => valued("letter-spacing", floatText(size))),
          ...(value.uniformFontSizing ? [element("uniform-font-sizing", [], [])] : []),
          ...optional(value.wordSpacing, (size) => valued("word-spacing", floatText(size))),
          ...(value.wordWrapping ? [element("word-wrapping", [], [])] : []),
        ],
      ),
    ),
  "thesaurus-on-screen": tool("thesaurus-on-screen"),
  transcript: support("transcript"),
  "visual-organizer-on-screen": tool("visual-organizer-on-screen"),
};

/**
 * A feature's elements, by its writer.
 *
 * @param feature The feature.
 * @param listing How the profile lists it.
 * @returns Its elements.
 */
const featureElements = <F extends Feature>(feature: F, listing: Features[F]): readonly Element[] =>
  featureWriters[feature](listing);

/**
 * A profile's child before its sets: a feature, or `hazard-avoidance` or `environment`, which are
 * none.
 */
type ProfileChild = Feature | "environment" | "hazard-avoidance";

/**
 * An order of a profile's children that places every feature: one that leaves one out is a type
 * error.
 *
 * @param order The order.
 * @returns It.
 */
const placingEveryFeature = <const Order extends readonly ProfileChild[]>(
  order: Order & ([Exclude<Feature, Order[number]>] extends [never] ? unknown : never),
): Order => order;

/**
 * A profile's children before its sets, in the information model's order (IM §4.1): every feature,
 * with `hazard-avoidance` and `environment` in their places.
 */
const profileOrder = placingEveryFeature([
  "hazard-avoidance",
  "input-requirements",
  "language-of-interface",
  "linguistic-guidance",
  "keyword-emphasis",
  "keyword-translation",
  "simplified-language-portions",
  "simplified-graphics",
  "item-translation",
  "sign-language",
  "encouragement",
  "additional-testing-time",
  "line-reader",
  "invert-display-polarity",
  "magnification",
  "spoken",
  "tactile",
  "braille",
  "answer-masking",
  "keyboard-directions",
  "additional-directions",
  "long-description",
  "captions",
  "environment",
  "transcript",
  "alternative-text",
  "audio-description",
  "high-contrast",
  "layout-single-column",
  "text-appearance",
  "calculator-on-screen",
  "dictionary-on-screen",
  "glossary-on-screen",
  "thesaurus-on-screen",
  "homophone-checker-on-screen",
  "note-taking-on-screen",
  "visual-organizer-on-screen",
  "outliner-on-screen",
  "peer-interaction-on-screen",
  "spell-checker-on-screen",
]);

/**
 * A set of a profile, its element when it names a feature or holds an extension: the features it
 * names, in the IM's order (IM §5.9.1 to §5.9.38), then its extensions (IM §5.9.39).
 *
 * @param local The set's name.
 * @param names Whether a feature's listing puts it in the set.
 * @param pnp The profile.
 * @param extensions The set's extensions.
 * @returns The set's element, or none.
 */
const featureSet = (
  local: string,
  names: (listing: Listing<unknown>) => boolean,
  pnp: AccessForAllPnp,
  extensions: readonly ForeignElement[],
): readonly Element[] => {
  const named = features.filter((feature) => names(pnp.features[feature]));

  return named.length === 0 && extensions.length === 0
    ? []
    : [
        element(
          local,
          [],
          [...named.map((feature) => element(feature, [], [])), ...extensions.map(foreign)],
        ),
      ];
};

/**
 * The children of a profile, in the information model's order (IM §4.1), extensions last.
 *
 * @param pnp The profile.
 * @returns Its children.
 */
const profileChildren = (pnp: AccessForAllPnp): readonly Element[] => [
  ...profileOrder.flatMap((child): readonly Element[] =>
    child === "hazard-avoidance"
      ? pnp.hazardAvoidance.map((hazard) => valued("hazard-avoidance", hazard))
      : child === "environment"
        ? optional(pnp.environment, (value) =>
            element(
              "environment",
              [],
              [
                ...replacing(value.replacesAccessModes),
                ...optional(value.description, (written) => valued("description", written)),
                ...optional(value.medical, (written) => valued("medical", written)),
                ...optional(value.software, (written) => valued("software", written)),
                ...optional(value.hardware, (written) => valued("hardware", written)),
                ...optional(value.breaks, (breaks) => valued("breaks", String(breaks))),
              ],
            ),
          )
        : featureElements(child, pnp.features[child]),
  ),
  ...featureSet(
    "activate-at-initialization-set",
    (listing) => listing._tag === "permitted" && listing.atInitialization,
    pnp,
    pnp.setExtensions.activateAtInitialization,
  ),
  ...featureSet(
    "activate-as-option-set",
    (listing) => listing._tag === "permitted" && listing.asOption,
    pnp,
    pnp.setExtensions.activateAsOption,
  ),
  ...featureSet(
    "prohibit-set",
    (listing) => listing._tag === "prohibited",
    pnp,
    pnp.setExtensions.prohibit,
  ),
  ...pnp.extensions.map(foreign),
];

/**
 * The records of a file, each its person, its appointment ids and its profile, in order.
 *
 * @param file The file.
 * @returns Its record elements.
 */
const recordElements = (file: AccessForAllPnpRecords): readonly Element[] =>
  file.records.map((record) =>
    element(
      "access-for-all-pnp-record",
      [],
      [
        element(
          "person-sourced-id",
          [attribute("source-system", record.personSourcedId.sourceSystem)],
          [text(record.personSourcedId.sourcedId)],
        ),
        ...record.appointmentIds.map((id) => valued("appointment-id", id)),
        element("access-for-all-pnp", [], profileChildren(record.accessForAllPnp)),
      ],
    ),
  );

/**
 * Indent an element's element children, one per line at two spaces a level; an element of a value
 * keeps its text as it is.
 *
 * @param node The element.
 * @param depth Its depth.
 * @returns The element, indented.
 */
const indented = (node: Element, depth: number): Element => {
  const elements = node.children.filter((child): child is Element => child.kind === "element");

  if (
    elements.length === 0 ||
    elements.length !== node.children.length ||
    node.namespace !== pnpNamespace
  ) {
    return node;
  }

  const inner = `\n${"  ".repeat(depth + 1)}`;

  return {
    ...node,
    children: [
      ...elements.flatMap((child) => [text(inner), indented(child, depth + 1)]),
      text(`\n${"  ".repeat(depth)}`),
    ],
  };
};

/**
 * Write a PNP document as canonical XML.
 *
 * Every document is written: its type carries the model's laws, each leaf a value the reader or
 * the model's Schema minted and each extension checked whole, so its text is a valid PNP document
 * that the reader reads back as the document. crust refuses no tree written from such a value; a
 * refusal would be this writer's defect, and is thrown.
 *
 * @param document The document.
 * @returns Its text.
 */
export const writePnpDocument = (document: PnpDocument): string => {
  const root = element(
    document._tag,
    [
      {
        local: "xmlns",
        namespace: XMLNS_NAMESPACE,
        prefix: "",
        qname: "xmlns",
        references: [],
        value: pnpNamespace,
      },
    ],
    document._tag === "access-for-all-pnp"
      ? profileChildren(document.profile)
      : recordElements(document.file),
  );
  const xml: XmlDocument = {
    charset: "UTF-8",
    declaration: Option.some({
      encoding: Option.some("UTF-8"),
      standalone: Option.none(),
      version: "1.0",
    }),
    epilog: [],
    prolog: [],
    root: indented(root, 0),
  };

  return `${Result.getOrThrow(writeXmlText(xml))}\n`;
};
