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
import { Option, Result, Schema } from "effect";
import type { WriteRefusal } from "@qti-pie/crust/errors.ts";
import type { Attribute, Child, Element, XmlDocument } from "@qti-pie/crust/tree.ts";
import { XML_NAMESPACE, XMLNS_NAMESPACE } from "@qti-pie/crust/tree.ts";
import { writeXmlText } from "@qti-pie/crust/write.ts";
import { floatText } from "#afa-pnp/float.ts";
import {
  PnpDocument as PnpDocumentSchema,
  emptyTools,
  languageSupports,
  pnpNamespace,
  replacingSupports,
} from "#afa-pnp/model.ts";
import type {
  AccessForAllPnp,
  AccessForAllPnpRecords,
  AccessMode,
  FeatureSet,
  ForeignElement,
  LanguageMode,
  PnpDocument,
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
 * The `replace-access-mode-*` children of a support.
 *
 * @param modes The access modes it replaces.
 * @returns Its children.
 */
const replacing = (modes: readonly AccessMode[]): readonly Element[] =>
  modes.map((mode) => element(`replace-access-mode-${mode}`, [], []));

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
 * A FeatureSet element.
 *
 * @param local The set's name.
 * @param set Its value.
 * @returns The element.
 */
const featureSet = (local: string, set: FeatureSet): Element =>
  element(
    local,
    [],
    [...set.features.map((feature) => element(feature, [], [])), ...set.extensions.map(foreign)],
  );

/**
 * The children of a profile, in the information model's order (IM §4.1), extensions last.
 *
 * @param pnp The profile.
 * @returns Its children.
 */
const profileChildren = (pnp: AccessForAllPnp): readonly Element[] => {
  const support = (name: (typeof replacingSupports)[number]): readonly Element[] =>
    optional(pnp.replacing[name], (held) => element(name, [], replacing(held.replacesAccessModes)));
  const language = (name: (typeof languageSupports)[number]): readonly Element[] =>
    optional(pnp.languages[name], (held) => languageMode(name, held));
  const tool = (name: (typeof emptyTools)[number]): readonly Element[] =>
    pnp.tools[name] ? [element(name, [], [])] : [];

  return [
    ...pnp.hazardAvoidance.map((hazard) => valued("hazard-avoidance", hazard)),
    ...optional(pnp.inputRequirements, (held) => valued("input-requirements", held)),
    ...pnp.languageOfInterface.map((held) => languageMode("language-of-interface", held)),
    ...support("linguistic-guidance"),
    ...support("keyword-emphasis"),
    ...language("keyword-translation"),
    ...support("simplified-language-portions"),
    ...support("simplified-graphics"),
    ...language("item-translation"),
    ...language("sign-language"),
    ...support("encouragement"),
    ...optional(pnp.additionalTestingTime, (held) =>
      element(
        "additional-testing-time",
        [],
        [
          ...replacing(held.replacesAccessModes),
          held.allowance._tag === "time-multiplier"
            ? valued("time-multiplier", floatText(held.allowance.multiplier))
            : held.allowance._tag === "fixed-minutes"
              ? valued("fixed-minutes", String(held.allowance.minutes))
              : element("unlimited", [], []),
        ],
      ),
    ),
    ...optional(pnp.lineReader, (held) =>
      element(
        "line-reader",
        optionalAttribute("highlight-color", held.highlightColor),
        replacing(held.replacesAccessModes),
      ),
    ),
    ...optional(pnp.invertDisplayPolarity, (held) =>
      element(
        "invert-display-polarity",
        [
          ...optionalAttribute("foreground", held.foreground),
          ...optionalAttribute("background", held.background),
        ],
        replacing(held.replacesAccessModes),
      ),
    ),
    ...optional(pnp.magnification, (held) =>
      element(
        "magnification",
        [],
        [
          ...replacing(held.replacesAccessModes),
          ...Option.match(held.zoom, {
            onNone: () => [],
            onSome: (zoom) =>
              zoom._tag === "all-content"
                ? [zoomAmount("all-content", zoom.allContent)]
                : [
                    ...optional(zoom.text, (amount) => zoomAmount("text", amount)),
                    ...optional(zoom.nonText, (amount) => zoomAmount("non-text", amount)),
                  ],
          }),
        ],
      ),
    ),
    ...optional(pnp.spoken, (held) =>
      element(
        "spoken",
        [],
        [
          ...replacing(held.replacesAccessModes),
          valued("reading-type", held.readingType),
          ...held.restrictionTypes.map((restriction) => valued("restriction-type", restriction)),
          ...optional(held.speechRate, (rate) => valued("speech-rate", String(rate))),
          ...optional(held.pitch, (pitch) => valued("pitch", floatText(pitch))),
          ...optional(held.volume, (volume) => valued("volume", floatText(volume))),
          valued("link-indication", held.linkIndication),
          valued("typing-echo", held.typingEcho),
        ],
      ),
    ),
    ...support("tactile"),
    ...optional(pnp.braille, (held) =>
      element(
        "braille",
        Option.match(held.language, { onNone: () => [], onSome: (tag) => [lang(tag)] }),
        [
          ...replacing(held.replacesAccessModes),
          ...optional(held.deliveryMode, (mode) => valued("delivery-mode", mode)),
          ...optional(held.grade, (grade) => valued("grade", String(grade))),
          ...optional(held.brailleType, (type) => valued("braille-type", type)),
          ...optional(held.mathType, (type) => valued("math-type", type)),
        ],
      ),
    ),
    ...support("answer-masking"),
    ...support("keyboard-directions"),
    ...support("additional-directions"),
    ...optional(pnp.longDescription, (held) =>
      element(
        "long-description",
        held.hideVisually ? [] : [attribute("hide-visually", "false")],
        replacing(held.replacesAccessModes),
      ),
    ),
    ...support("captions"),
    ...optional(pnp.environment, (held) =>
      element(
        "environment",
        [],
        [
          ...replacing(held.replacesAccessModes),
          ...optional(held.description, (value) => valued("description", value)),
          ...optional(held.medical, (value) => valued("medical", value)),
          ...optional(held.software, (value) => valued("software", value)),
          ...optional(held.hardware, (value) => valued("hardware", value)),
          ...optional(held.breaks, (value) => valued("breaks", String(value))),
        ],
      ),
    ),
    ...support("transcript"),
    ...support("alternative-text"),
    ...support("audio-description"),
    ...support("high-contrast"),
    ...support("layout-single-column"),
    ...optional(pnp.textAppearance, (held) =>
      element(
        "text-appearance",
        [],
        [
          ...replacing(held.replacesAccessModes),
          ...optional(held.backgroundColor, (value) => valued("background-color", value)),
          ...optional(held.fontColor, (value) => valued("font-color", value)),
          ...optional(held.fontSize, (value) => valued("font-size", floatText(value))),
          ...optional(held.fontFace, (face) =>
            element(
              "font-face",
              [],
              [
                ...face.fontNames.map((name) => valued("font-name", name)),
                valued("generic-font-face", face.genericFontFace),
              ],
            ),
          ),
          ...optional(held.lineSpacing, (value) => valued("line-spacing", floatText(value))),
          ...optional(held.lineHeight, (value) => valued("line-height", floatText(value))),
          ...optional(held.letterSpacing, (value) => valued("letter-spacing", floatText(value))),
          ...(held.uniformFontSizing ? [element("uniform-font-sizing", [], [])] : []),
          ...optional(held.wordSpacing, (value) => valued("word-spacing", floatText(value))),
          ...(held.wordWrapping ? [element("word-wrapping", [], [])] : []),
        ],
      ),
    ),
    ...optional(pnp.calculatorOnScreen, (held) =>
      element(
        "calculator-on-screen",
        optionalAttribute("calculator-type", held.calculatorType),
        [],
      ),
    ),
    ...emptyTools.flatMap(tool),
    ...optional(pnp.activateAtInitializationSet, (held) =>
      featureSet("activate-at-initialization-set", held),
    ),
    ...optional(pnp.activateAsOptionSet, (held) => featureSet("activate-as-option-set", held)),
    ...optional(pnp.prohibitSet, (held) => featureSet("prohibit-set", held)),
    ...pnp.extensions.map(foreign),
  ];
};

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
 * Write a checked document.
 *
 * @param document The document, decoded with the model's Schema.
 * @returns Its text, or crust's refusal, which the Schema's character checks leave no case for.
 */
const serialized = (document: PnpDocument): Result.Result<string, WriteRefusal> => {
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

  return Result.map(writeXmlText(xml), (written) => `${written}\n`);
};

/**
 * A value the writer refuses: one the model's Schema refuses, so its text would be no valid PNP
 * document or would read back as another value. `detail` is the Schema's account of the law it
 * breaks.
 */
export class UnwritablePnp extends Schema.TaggedError<UnwritablePnp>()("UnwritablePnp", {
  detail: Schema.String,
}) {
  /**
   * The law the value breaks, and what to do.
   */
  override get message(): string {
    return `The PNP value cannot be written, because it breaks a law of the model: ${this.detail}. Build the value from readPnpDocument or decode it with PnpDocument first, and fix what the law names.`;
  }
}

/**
 * Write a PNP document as canonical XML. The value is decoded with the model's {@link PnpDocument}
 * Schema first, so every law the reader holds holds of what the writer writes: no value the
 * reader would refuse, or read back as another, is written.
 *
 * @param document The document.
 * @returns Its text; an {@link UnwritablePnp} for a value the Schema refuses.
 */
export const writePnpDocument = (document: PnpDocument): Result.Result<string, UnwritablePnp> =>
  Result.flatMap(
    Result.mapError(
      Schema.decodeUnknownResult(PnpDocumentSchema)(document),
      (issue) => new UnwritablePnp({ detail: issue.message }),
    ),
    (checked) =>
      Result.mapError(
        serialized(checked),
        (refusal) => new UnwritablePnp({ detail: refusal.message }),
      ),
  );
