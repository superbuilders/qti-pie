/**
 * The PNP reader: {@link readPnpDocument} reads the bytes of an AfA PNP 3.0 document, one profile
 * or a bulk records file, into the one typed {@link PnpDocument} of `#afa-pnp/model.ts`, or refuses
 * it with an {@link InvalidPnp} that names the rule, the place and the specification that the
 * document breaks.
 *
 * It reads strictly. The QTI 3.0 profile's XSD is the judge (spec reading `afa-pnp-profile`): a
 * document it refuses is refused here, rule for rule, and the information model's laws the XSD
 * cannot state are refused as well (its multiplicities, IG §5.3.3's prohibit-set, IG §5.5's one
 * profile per person and context). A spelling of the implementation guide that the XSD does not
 * hold, its namespaces among them, is refused, never read as the schema's.
 *
 * @module
 */
import { regex } from "arkregex";
import type { ReaderRefusal, WellFormednessError } from "@qti-pie/crust/errors.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import { XML_NAMESPACE, XMLNS_NAMESPACE } from "@qti-pie/crust/tree.ts";
import { Array as Arr, Effect, Option, Result, Schema } from "effect";
import { floatValueOf } from "#afa-pnp/float.ts";
import {
  Extension,
  ExtensionString,
  Hex,
  Language,
  Minutes,
  Multiplier,
  NormalizedString,
  SafeInteger,
  Volume,
  XsdFloat,
  accessModes,
  brailleTypes,
  calculatorTypes,
  controlFlexibilities,
  deliveryModes,
  features,
  featuresFrom,
  genericFontFaces,
  grades,
  hazards,
  linkIndications,
  mathTypes,
  pnpNamespace,
  pnpRecords,
  profileDroppedAttributes,
  profileProhibitedHazards,
  readingTypes,
  restrictionTypes,
  typingEchoes,
  unstated,
} from "#afa-pnp/model.ts";
import type {
  AccessForAllPnp,
  AccessForAllPnpRecord,
  AccessForAllPnpRecords,
  AccessMode,
  AdditionalTestingTime,
  Braille,
  Calculator,
  ControlFlexibilityValue,
  ElementOf,
  Empty,
  Environment,
  Feature,
  FontFace,
  ForeignElementEncoded,
  HazardValue,
  InvertDisplayPolarity,
  LanguageMode,
  LineReader,
  Listing,
  LongDescription,
  Magnification,
  PnpDocument,
  ReplacesAccessMode,
  Spoken,
  TextAppearance,
  ZoomAmount,
} from "#afa-pnp/model.ts";

/**
 * The rules a document can break, each one kind of refusal:
 *
 * - `unreadable`: the bytes are not well-formed XML crust can read;
 * - `root`: the root is not `access-for-all-pnp` or `access-for-all-pnp-records` in the PNP
 *   namespace;
 * - `unexpected-element`, `missing-element`, `repeated-element`: an element the content model does
 *   not admit there, one it requires that is absent, or one given more often than its
 *   multiplicity;
 * - `unexpected-attribute`, `missing-attribute`: likewise for attributes;
 * - `unexpected-text`: character content where the type admits none, or text in an element of empty
 *   content, whitespace included;
 * - `entity-reference`: a reference to an entity the document does not declare;
 * - `lexical`: a value outside its type's lexical space or facets;
 * - `xsi-type`: an `xsi:type`, the stated limit of spec reading `afa-pnp-profile`;
 * - `safe-integer`: an integer past the stated limit of spec reading `afa-pnp-safe-integer`;
 * - `additional-time`: a multiplier under 1 or not finite, or minutes under 0 (spec reading
 *   `afa-pnp-additional-time`);
 * - `empty-language`: an `xml:lang` that names no language (spec reading `afa-pnp-language`);
 * - `prohibited-elsewhere`: a prohibited feature listed outside `prohibit-set` (IG §5.3.3);
 * - `repeated-context`: two profiles for one person in one context (IG §5.5);
 * - `profile-prohibited`: a term the XSD's header says the QTI 3.0 profile prohibits, which its
 *   enumeration keeps (`sound` and `olfactory-hazard`; spec reading `afa-pnp-profile`).
 */
export const invalidPnpRules = [
  "unreadable",
  "root",
  "unexpected-element",
  "missing-element",
  "repeated-element",
  "unexpected-attribute",
  "missing-attribute",
  "unexpected-text",
  "entity-reference",
  "lexical",
  "xsi-type",
  "safe-integer",
  "additional-time",
  "empty-language",
  "prohibited-elsewhere",
  "repeated-context",
  "profile-prohibited",
] as const;

/**
 * A rule a document can break.
 */
export type InvalidPnpRule = (typeof invalidPnpRules)[number];

/**
 * A PNP document the reader refuses: `rule` names the kind, `path` the element
 * (`/access-for-all-pnp/spoken/pitch`, an attribute after `@`), `detail` what was found and what to
 * change, and `source` the section of the specification that the document breaks.
 */
export class InvalidPnp extends Schema.TaggedError<InvalidPnp>()("InvalidPnp", {
  detail: Schema.String,
  path: Schema.String,
  rule: Schema.Literals(invalidPnpRules),
  source: Schema.String,
}) {
  /**
   * The rule, the place, what was found and what to change, and the source.
   */
  override get message(): string {
    return `The PNP document breaks ${this.rule} at ${this.path}: ${this.detail} (${this.source})`;
  }
}

/**
 * A step of the reader: its value, or the refusal that ends the read.
 */
type Read<A> = Result.Result<A, InvalidPnp>;

/**
 * Refuse.
 *
 * @param rule The rule broken.
 * @param path Where.
 * @param detail What was found and what to change.
 * @param source The specification broken.
 * @returns The failed step.
 */
const refuse = <A = never>(
  rule: InvalidPnpRule,
  path: string,
  detail: string,
  source: string,
): Read<A> => Result.fail(new InvalidPnp({ detail, path, rule, source }));

/**
 * Mint a value of a type of the model from what the document holds. The type's Schema decides, so
 * each law is the model's, stated once, and the value carries its proof; a value the Schema
 * refuses is refused under the reader's rule.
 *
 * @param schema The type's Schema.
 * @param value What the document holds.
 * @param rule The rule a value the Schema refuses breaks.
 * @param path Its place.
 * @param detail What was found and what to change.
 * @param source The specification broken.
 * @returns The value, of the type.
 */
const minted = <S extends Schema.ConstraintDecoder<unknown>>(
  schema: S,
  value: unknown,
  rule: InvalidPnpRule,
  path: string,
  detail: string,
  source: string,
): Read<S["Type"]> =>
  Result.mapError(
    Schema.decodeUnknownResult(schema)(value),
    () => new InvalidPnp({ detail, path, rule, source }),
  );

/**
 * The XML Schema instance namespace, of `xsi:schemaLocation` and `xsi:type`.
 */
const xsiNamespace = "http://www.w3.org/2001/XMLSchema-instance";

/**
 * The XSD, as {@link InvalidPnp.source} names it.
 */
const xsd = "imsqtiv3p0_afa3p0pnp_v1p0.xsd";

/**
 * XML's whitespace characters (XML 1.0 production [3]), the only text an element of element-only
 * content may hold.
 */
const xmlWhitespace = regex("^[ \\t\\n\\r]*$", "u");

/**
 * Collapse a value as XML Schema's `collapse` whitespace facet does: each tab, line feed and
 * carriage return a space, runs of spaces one, and none at either end (XML Schema 1.0 Part 2
 * §4.3.6).
 *
 * @param text The value as written.
 * @returns The collapsed value.
 */
const collapse = (text: string): string =>
  text.replaceAll(regex("[\\t\\n\\r ]+", "gu"), " ").replace(regex("^ | $", "gu"), "");

/**
 * Replace as XML Schema's `replace` whitespace facet does: each tab, line feed and carriage return
 * a space (XML Schema 1.0 Part 2 §4.3.6), the facet of `normalizedString`.
 *
 * @param text The value as written.
 * @returns The replaced value.
 */
const replaceWhitespace = (text: string): string =>
  text.replaceAll(regex("[\\t\\n\\r]", "gu"), " ");

/**
 * The lexical space of `xs:float` (XML Schema 1.0 Part 2 §3.2.4.1): a decimal with an optional
 * exponent, `INF`, `-INF` or `NaN`, after `collapse`.
 */
const floatForm = regex("^(?:[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?|-?INF|NaN)$", "u");

/**
 * The lexical space of `xs:integer` (XML Schema 1.0 Part 2 §3.3.13.1), after `collapse`.
 */
const integerForm = regex("^[+-]?\\d+$", "u");

/**
 * The PNP's elements by path, for refusals.
 *
 * @param parent The parent's path.
 * @param element The element.
 * @returns Its path.
 */
const childPath = (parent: string, element: Element): string =>
  `${parent}/${element.namespace === pnpNamespace ? element.local : element.qname}`;

/**
 * The content of an element: its element children and its text, comments and processing
 * instructions read past (they are no information item a schema validates).
 */
interface Content {
  readonly elements: readonly Element[];
  readonly text: string;
}

/**
 * Read an element's content, refusing an undeclared entity reference.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its element children and its text.
 */
const contentOf = (element: Element, path: string): Read<Content> => {
  const elements: Element[] = [];
  let text = "";

  for (const child of element.children) {
    if (child.kind === "element") {
      elements.push(child);
    } else if (child.kind === "text") {
      text += child.value;
    } else if (child.kind === "entityRef") {
      return refuse(
        "entity-reference",
        path,
        `the element holds &${child.name};, an entity the document does not declare; write the text it stands for`,
        "XML 1.0 §4.1, Well-formedness constraint: Entity Declared",
      );
    }
  }

  return Result.succeed({ elements, text });
};

/**
 * Read the element children of an element whose content is elements only: text other than XML
 * whitespace is refused.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its element children, in order.
 */
const elementsOf = (element: Element, path: string): Read<readonly Element[]> =>
  Result.flatMap(contentOf(element, path), (content) =>
    xmlWhitespace.test(content.text)
      ? Result.succeed(content.elements)
      : refuse(
          "unexpected-text",
          path,
          `the element holds the text ${JSON.stringify(content.text.trim())}, but its content is elements only; remove the text`,
          `${xsd}, the element's complex type (XML Schema 1.0 Part 1 §3.4.4, Element Locally Valid (Complex Type) 2.3)`,
        ),
  );

/**
 * Read the text of an element of simple content: an element child is refused.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its text, as written.
 */
const textOf = (element: Element, path: string): Read<string> =>
  Result.flatMap(contentOf(element, path), (content) => {
    const [first] = content.elements;

    return first === undefined
      ? Result.succeed(content.text)
      : refuse(
          "unexpected-element",
          childPath(path, first),
          "the parent's content is a value, which holds no element; remove the element",
          `${xsd}, the parent's simple type (XML Schema 1.0 Part 1 §3.3.4, Element Locally Valid (Element) 5.2.1)`,
        );
  });

/**
 * The attributes of an element, by local name, each declared one in no namespace or `xml:lang`.
 *
 * @param element The element.
 * @param path Its path.
 * @param declared The local names of the attributes its type declares in no namespace.
 * @param lang Whether its type declares `xml:lang`.
 * @returns The declared attributes it holds, by local name (`lang` for `xml:lang`).
 */
const attributesOf = (
  element: Element,
  path: string,
  declared: readonly string[],
  lang: boolean,
): Read<ReadonlyMap<string, string>> => {
  const held = new Map<string, string>();

  for (const attribute of element.attributes) {
    if (attribute.namespace === XMLNS_NAMESPACE) {
      continue;
    }

    if (attribute.namespace === xsiNamespace) {
      if (attribute.local === "schemaLocation" || attribute.local === "noNamespaceSchemaLocation") {
        continue;
      }

      if (attribute.local === "type") {
        return refuse(
          "xsi-type",
          `${path}/@${attribute.qname}`,
          "the element names its type with xsi:type, which this reader does not follow; remove the attribute, so the element has the type its name declares",
          "spec reading `afa-pnp-profile`, a stated limit",
        );
      }
    }

    if (
      (attribute.namespace === "" && declared.includes(attribute.local)) ||
      (lang && attribute.namespace === XML_NAMESPACE && attribute.local === "lang")
    ) {
      held.set(attribute.local, attribute.value);
    } else {
      return refuse(
        "unexpected-attribute",
        `${path}/@${attribute.qname}`,
        declared.length === 0 && !lang
          ? "the element's type declares no attribute; remove it"
          : `the element's type declares only ${[...declared, ...(lang ? ["xml:lang"] : [])].join(", ")}; remove it`,
        `${xsd}, the element's complex type (XML Schema 1.0 Part 1 §3.4.4, Element Locally Valid (Complex Type) 3.2)`,
      );
    }
  }

  return Result.succeed(held);
};

/**
 * Read an element of empty content (XSD `EmptyPrimitiveTypeDType`, the IM's Empty): no attribute
 * but those `declared`, no element and no text, whitespace included.
 *
 * @param element The element.
 * @param path Its path.
 * @param declared The attributes its type declares.
 * @returns Its declared attributes.
 */
const emptyOf = (
  element: Element,
  path: string,
  declared: readonly string[],
): Read<ReadonlyMap<string, string>> =>
  Result.gen(function* readEmpty() {
    const attributes = yield* attributesOf(element, path, declared, false);
    const content = yield* contentOf(element, path);
    const [first] = content.elements;

    if (first !== undefined) {
      return yield* refuse(
        "unexpected-element",
        childPath(path, first),
        "the parent is empty, holding no element; remove the element",
        `${xsd}, EmptyPrimitiveTypeDType (IM Appendix A1.3, Empty)`,
      );
    }

    if (content.text !== "") {
      return yield* refuse(
        "unexpected-text",
        path,
        "the element is empty, holding no text, whitespace included; write it as an empty tag",
        `${xsd}, EmptyPrimitiveTypeDType (XML Schema 1.0 Part 1 §3.4.4, Element Locally Valid (Complex Type) 2.1)`,
      );
    }

    return attributes;
  });

/**
 * Read a value of a closed vocabulary, exactly as written (a restriction of `xs:string`, whose
 * whitespace is preserved).
 *
 * @param values The vocabulary.
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that declares the vocabulary.
 * @returns The term.
 */
const termOf = <const Value extends string>(
  values: readonly Value[],
  text: string,
  path: string,
  source: string,
): Read<Value> => {
  const found = values.find((value) => value === text);

  return found === undefined
    ? refuse(
        "lexical",
        path,
        `${JSON.stringify(text)} is not one of ${values.map((value) => JSON.stringify(value)).join(", ")}; write one of them exactly, with no whitespace around it`,
        source,
      )
    : Result.succeed(found);
};

/**
 * Read a value of an extensible vocabulary: a term, or an extension in the form
 * `ExtensionStringDType` takes, each exactly as written.
 *
 * @param values The vocabulary.
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that declares the vocabulary.
 * @returns The term or the extension.
 */
const extensibleOf = <const Value extends string>(
  values: readonly Value[],
  text: string,
  path: string,
  source: string,
): Read<Value | ExtensionString> => {
  const found = values.find((value) => value === text);

  return found === undefined
    ? minted(
        ExtensionString,
        text,
        "lexical",
        path,
        `${JSON.stringify(text)} is neither one of ${values.map((value) => JSON.stringify(value)).join(", ")} nor an extension, which is ext: followed by ASCII letters, '|', '.' or '_' alone (no digit, hyphen or space)`,
        `${source}; ${xsd}, ExtensionStringDType (IM §7.2)`,
      )
    : Result.succeed(found);
};

/**
 * Read an `xs:float`.
 *
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that types it.
 * @returns The binary32 value it denotes (`#afa-pnp/float.ts`).
 */
const floatOf = (text: string, path: string, source: string): Read<XsdFloat> => {
  const value = collapse(text);
  const detail = `${JSON.stringify(text)} is not an xs:float; write a decimal number such as 1.5 or 2E3`;
  const cited = `${source} (XML Schema 1.0 Part 2 §3.2.4.1)`;

  return floatForm.test(value)
    ? minted(XsdFloat, floatValueOf(value), "lexical", path, detail, cited)
    : refuse("lexical", path, detail, cited);
};

/**
 * Read an `xs:integer` within the stated limit of spec reading `afa-pnp-safe-integer`.
 *
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that types it.
 * @returns The integer.
 */
const integerOf = (text: string, path: string, source: string): Read<SafeInteger> => {
  const value = collapse(text);

  return integerForm.test(value)
    ? minted(
        SafeInteger,
        Number(BigInt(value)),
        "safe-integer",
        path,
        `${value} lies beyond ±(2^53 − 1), the integers this reader holds exactly; write a smaller number`,
        "spec reading `afa-pnp-safe-integer`, a stated limit",
      )
    : refuse(
        "lexical",
        path,
        `${JSON.stringify(text)} is not an xs:integer; write a whole number such as 30`,
        `${source} (XML Schema 1.0 Part 2 §3.3.13.1)`,
      );
};

/**
 * Read an `xs:boolean`: `true` or `1`, `false` or `0`, after `collapse`.
 *
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that types it.
 * @returns The boolean.
 */
const booleanOf = (text: string, path: string, source: string): Read<boolean> => {
  const value = collapse(text);

  if (value === "true" || value === "1") {
    return Result.succeed(true);
  }

  return value === "false" || value === "0"
    ? Result.succeed(false)
    : refuse(
        "lexical",
        path,
        `${JSON.stringify(text)} is not an xs:boolean; write true or false`,
        `${source} (XML Schema 1.0 Part 2 §3.2.2.1)`,
      );
};

/**
 * Read a colour as `HexDType` takes it, exactly as written.
 *
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that types it.
 * @returns The colour.
 */
const hexOf = (text: string, path: string, source: string): Read<Hex> =>
  minted(
    Hex,
    text,
    "lexical",
    path,
    `${JSON.stringify(text)} is not a hex colour; write # and three or six hex digits, such as #336699, with no whitespace`,
    `${source}; ${xsd}, HexDType (IM §7.3)`,
  );

/**
 * Read an `xml:lang` that names a language: a value of `xs:language` after `collapse` (`xml.xsd`'s
 * union of it and the empty string), the empty string refused (spec reading `afa-pnp-language`).
 *
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that declares it.
 * @returns The language tag.
 */
const languageOf = (text: string, path: string, source: string): Read<Language> => {
  const value = collapse(text);

  return value === ""
    ? refuse(
        "empty-language",
        path,
        "xml:lang is empty, which names no language; write the language's BCP 47 tag, such as es",
        `${source}; spec reading \`afa-pnp-language\``,
      )
    : minted(
        Language,
        value,
        "lexical",
        path,
        `${JSON.stringify(text)} is not a language tag; write a BCP 47 tag such as en-US`,
        `${source}; xml.xsd, xml:lang (XML Schema 1.0 Part 2 §3.3.3)`,
      );
};

/**
 * Read a normalized string (XML Schema's `normalizedString`): the value with each tab, line feed
 * and carriage return a space, as its `replace` whitespace facet gives it.
 *
 * @param text The value as written.
 * @param path Its place.
 * @param source The section that types it.
 * @returns The string.
 */
const normalizedOf = (text: string, path: string, source: string): Read<NormalizedString> =>
  minted(
    NormalizedString,
    replaceWhitespace(text),
    "lexical",
    path,
    `${JSON.stringify(text)} holds a character XML cannot carry; remove it`,
    `${source} (XML Schema 1.0 Part 2 §3.3.1, normalizedString)`,
  );

/**
 * The text of an element of simple content that declares a default: the default when the element
 * is empty, as XML Schema supplies it (XML Schema 1.0 Part 1 §3.3.4, Element Locally Valid
 * (Element) 5.1.2), else the text as written.
 *
 * @param element The element.
 * @param path Its path.
 * @param fallback The XSD's default.
 * @returns The text to read.
 */
const defaultedTextOf = (element: Element, path: string, fallback: string): Read<string> =>
  Result.map(textOf(element, path), (text) => (text === "" ? fallback : text));

/**
 * Read a simple element with no attribute: its text.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its text.
 */
const plainTextOf = (element: Element, path: string): Read<string> =>
  Result.flatMap(attributesOf(element, path, [], false), () => textOf(element, path));

/**
 * Refuse a second element where the multiplicity is at most 1.
 *
 * @param path The element's path.
 * @param source The section that gives the multiplicity.
 * @returns The refusal.
 */
const repeated = <A = never>(path: string, source: string): Read<A> =>
  refuse(
    "repeated-element",
    path,
    "the element is given a second time, but its multiplicity is at most 1; keep one",
    source,
  );

/**
 * Refuse an element its parent's content model does not admit.
 *
 * @param path The element's path.
 * @param detail What the parent admits.
 * @param source The parent's type.
 * @returns The refusal.
 */
const unexpected = <A = never>(path: string, detail: string, source: string): Read<A> =>
  refuse("unexpected-element", path, detail, source);

/**
 * Whether an element is the PNP's, by local name.
 *
 * @param element The element.
 * @param local The local name.
 * @returns Whether it is that element in the PNP namespace.
 */
const isPnp = (element: Element, local: string): boolean =>
  element.namespace === pnpNamespace && element.local === local;

/**
 * The access mode a `replace-access-mode-*` element names, none for any other element.
 *
 * @param element The element.
 * @returns The access mode.
 */
const accessModeOf = (element: Element): AccessMode | undefined =>
  element.namespace === pnpNamespace && element.local.startsWith("replace-access-mode-")
    ? accessModes.find((mode) => `replace-access-mode-${mode}` === element.local)
    : undefined;

/**
 * The children of a type derived from ReplacesAccessMode: the access modes its leading
 * `replace-access-mode-*` children name, each empty and once, and the children after them, among
 * which none may be a `replace-access-mode-*` (the XSD's extension puts the base's content
 * first).
 */
interface Replacing {
  readonly modes: ReadonlySet<AccessMode>;
  readonly rest: readonly Element[];
}

/**
 * Read the leading ReplacesAccessMode children of an element (IM §5.16; XSD
 * `ReplacesAccessModeDType`).
 *
 * @param elements The element's children.
 * @param path The element's path.
 * @param type The element's XSD type, for refusals.
 * @returns The access modes it names, and the children after them.
 */
const replacingOf = (elements: readonly Element[], path: string, type: string): Read<Replacing> =>
  Result.gen(function* readReplacing() {
    const named = new Set<AccessMode>();
    let at = 0;

    for (; at < elements.length; at += 1) {
      const element = elements[at];
      const mode = element === undefined ? undefined : accessModeOf(element);

      if (element === undefined || mode === undefined) {
        break;
      }

      const here = childPath(path, element);

      yield* emptyOf(element, here, []);

      if (named.has(mode)) {
        return yield* repeated(here, "IM §5.16, each replace-access-mode-* [0..1]");
      }

      named.add(mode);
    }

    const rest = elements.slice(at);
    const late = rest.find((element) => accessModeOf(element) !== undefined);

    if (late !== undefined) {
      return yield* unexpected(
        childPath(path, late),
        "a replace-access-mode-* child comes after the support's own children; move every replace-access-mode-* child before them",
        `${xsd}, ${type}, an extension of ReplacesAccessModeDType, whose content comes first`,
      );
    }

    return { modes: named, rest };
  });

/**
 * Read an element that holds only the access modes it replaces (IM §5.16).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const replacesAccessModeOf = (element: Element, path: string): Read<ReplacesAccessMode> =>
  Result.gen(function* readReplacesAccessMode() {
    yield* attributesOf(element, path, [], false);

    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, "ReplacesAccessModeDType");
    const [first] = rest;

    if (first !== undefined) {
      return yield* unexpected(
        childPath(path, first),
        "the element holds only replace-access-mode-* children; remove this one",
        `${xsd}, ReplacesAccessModeDType (IM §5.16)`,
      );
    }

    return { replacesAccessModes: modes };
  });

/**
 * Read an element whose type extends ReplacesAccessMode with nothing but attributes: its access
 * modes, after checking it holds no other child.
 *
 * @param element The element.
 * @param path Its path.
 * @param type Its XSD type.
 * @returns The access modes.
 */
const onlyReplacingOf = (
  element: Element,
  path: string,
  type: string,
): Read<ReadonlySet<AccessMode>> =>
  Result.gen(function* readOnlyReplacing() {
    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, type);
    const [first] = rest;

    if (first !== undefined) {
      return yield* unexpected(
        childPath(path, first),
        "the element holds only replace-access-mode-* children; remove this one",
        `${xsd}, ${type}`,
      );
    }

    return modes;
  });

/**
 * Read a LanguageMode (IM §5.12): its required `xml:lang` (IM §5.12.1).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const languageModeOf = (element: Element, path: string): Read<LanguageMode> =>
  Result.gen(function* readLanguageMode() {
    const attributes = yield* attributesOf(element, path, [], true);
    const replacesAccessModes = yield* onlyReplacingOf(element, path, "LanguageModeDType");
    const lang = attributes.get("lang");

    if (lang === undefined) {
      return yield* refuse(
        "missing-attribute",
        `${path}/@xml:lang`,
        'the support names its language in xml:lang, which is required; add it, such as xml:lang="es"',
        `IM §5.12.1, language [1]; ${xsd}, LanguageModeDType`,
      );
    }

    return {
      language: yield* languageOf(lang, `${path}/@xml:lang`, "IM §5.12.1"),
      replacesAccessModes,
    };
  });

/**
 * Read an AdditionalTestingTime (IM §5.6): its access modes, then exactly one of `time-multiplier`,
 * `fixed-minutes` and `unlimited`.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const additionalTestingTimeOf = (element: Element, path: string): Read<AdditionalTestingTime> =>
  Result.gen(function* readAdditionalTestingTime() {
    yield* attributesOf(element, path, [], false);

    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, "AdditionalTestingTimeDType");
    const [chosen, second] = rest;
    const source = `IM §5.6, "Only one of the available options can be selected"; ${xsd}, AdditionalTestingTimeDType`;

    if (chosen === undefined) {
      return yield* refuse(
        "missing-element",
        path,
        "the additional testing time names none of time-multiplier, fixed-minutes and unlimited; add exactly one",
        source,
      );
    }

    if (second !== undefined) {
      return yield* unexpected(
        childPath(path, second),
        "the additional testing time already names its option; keep exactly one of time-multiplier, fixed-minutes and unlimited",
        source,
      );
    }

    const here = childPath(path, chosen);

    if (isPnp(chosen, "time-multiplier")) {
      const value = yield* floatOf(yield* plainTextOf(chosen, here), here, "IM §5.6.1, Float");
      const multiplier = yield* minted(
        Multiplier,
        value,
        "additional-time",
        here,
        `a multiplier of ${String(value)} allows no additional time; write a finite number of at least 1, such as 1.5`,
        "IM §4.1.20 and §5.6.1; spec reading `afa-pnp-additional-time`",
      );

      return {
        allowance: { _tag: "time-multiplier", multiplier },
        replacesAccessModes: modes,
      } as const;
    }

    if (isPnp(chosen, "fixed-minutes")) {
      const value = yield* integerOf(yield* plainTextOf(chosen, here), here, "IM §5.6.2, Integer");
      const minutes = yield* minted(
        Minutes,
        value,
        "additional-time",
        here,
        `${String(value)} minutes allows no additional time; write a number of at least 0`,
        "IM §4.1.20 and §5.6.2; spec reading `afa-pnp-additional-time`",
      );

      return { allowance: { _tag: "fixed-minutes", minutes }, replacesAccessModes: modes } as const;
    }

    if (isPnp(chosen, "unlimited")) {
      yield* emptyOf(chosen, here, []);

      return { allowance: { _tag: "unlimited" }, replacesAccessModes: modes } as const;
    }

    return yield* unexpected(
      here,
      "the additional testing time holds time-multiplier, fixed-minutes or unlimited; write one of them (the guide's fixed-time is no element of the schema)",
      source,
    );
  });

/**
 * Read a LineReader (IM §5.13).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const lineReaderOf = (element: Element, path: string): Read<LineReader> =>
  Result.gen(function* readLineReader() {
    const attributes = yield* attributesOf(element, path, ["highlight-color"], false);
    const replacesAccessModes = yield* onlyReplacingOf(element, path, "LineReaderDType");
    const color = attributes.get("highlight-color");

    return {
      highlightColor:
        color === undefined
          ? Option.none()
          : Option.some(yield* hexOf(color, `${path}/@highlight-color`, "IM §5.13.1")),
      replacesAccessModes,
    };
  });

/**
 * Read an InvertDisplayPolarity (IM §5.11).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const invertDisplayPolarityOf = (element: Element, path: string): Read<InvertDisplayPolarity> =>
  Result.gen(function* readInvertDisplayPolarity() {
    const attributes = yield* attributesOf(element, path, ["foreground", "background"], false);
    const replacesAccessModes = yield* onlyReplacingOf(element, path, "InvertDisplayPolarityDType");
    const colorOf = (name: "background" | "foreground", source: string) => {
      const color = attributes.get(name);

      return color === undefined
        ? Result.succeed(Option.none<Hex>())
        : Result.map(hexOf(color, `${path}/@${name}`, source), Option.some);
    };

    return {
      background: yield* colorOf("background", "IM §5.11.2"),
      foreground: yield* colorOf("foreground", "IM §5.11.1"),
      replacesAccessModes,
    };
  });

/**
 * Read a LongDescription (IM §5.14): `hide-visually`, true where absent (the XSD's default).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const longDescriptionOf = (element: Element, path: string): Read<LongDescription> =>
  Result.gen(function* readLongDescription() {
    const attributes = yield* attributesOf(element, path, ["hide-visually"], false);
    const replacesAccessModes = yield* onlyReplacingOf(element, path, "LongDescriptionDType");
    const hide = attributes.get("hide-visually");

    return {
      hideVisually:
        hide === undefined
          ? true
          : yield* booleanOf(hide, `${path}/@hide-visually`, "IM §5.14.1, Boolean"),
      replacesAccessModes,
    };
  });

/**
 * Read a ZoomAmount (IM §7.6): an empty element with an optional `zoom-amount`.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const zoomAmountOf = (element: Element, path: string): Read<ZoomAmount> =>
  Result.gen(function* readZoomAmount() {
    const attributes = yield* emptyOf(element, path, ["zoom-amount"]);
    const zoom = attributes.get("zoom-amount");

    return {
      zoomAmount:
        zoom === undefined
          ? Option.none()
          : Option.some(yield* floatOf(zoom, `${path}/@zoom-amount`, "IM §7.6.1, Float")),
    };
  });

/**
 * Read a Magnification (IM §5.15): its access modes, then `all-content`, or `text` then
 * `non-text`, or nothing.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const magnificationOf = (element: Element, path: string): Read<Magnification> =>
  Result.gen(function* readMagnification() {
    yield* attributesOf(element, path, [], false);

    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, "MagnificationDType");
    const source = `IM §5.15, a Selection of all-content or text and non-text; ${xsd}, MagnificationDType`;
    const [first, second, third] = rest;

    if (first === undefined) {
      return { replacesAccessModes: modes, zoom: Option.none() };
    }

    if (isPnp(first, "all-content")) {
      if (second !== undefined) {
        return yield* unexpected(
          childPath(path, second),
          "all-content magnifies everything, so the magnification holds nothing after it; remove this element, or replace all-content with text and non-text",
          source,
        );
      }

      return {
        replacesAccessModes: modes,
        zoom: Option.some({
          _tag: "all-content",
          allContent: yield* zoomAmountOf(first, childPath(path, first)),
        } as const),
      };
    }

    const text = isPnp(first, "text") ? first : undefined;
    const nonText = text === undefined ? first : second;
    const after = text === undefined ? second : third;

    if (nonText !== undefined && !isPnp(nonText, "non-text")) {
      return yield* unexpected(
        childPath(path, nonText),
        "the magnification holds all-content, or text then non-text, each at most once; write them so",
        source,
      );
    }

    if (after !== undefined) {
      return yield* unexpected(
        childPath(path, after),
        "the magnification holds all-content, or text then non-text, each at most once; remove this element",
        source,
      );
    }

    const amountOf = (held: Element) => zoomAmountOf(held, childPath(path, held));

    if (text === undefined) {
      return {
        replacesAccessModes: modes,
        zoom: Option.some({ _tag: "non-text", nonText: yield* amountOf(first) } as const),
      };
    }

    return {
      replacesAccessModes: modes,
      zoom: Option.some(
        nonText === undefined
          ? ({ _tag: "text", text: yield* amountOf(text) } as const)
          : ({
              _tag: "text-and-non-text",
              nonText: yield* amountOf(nonText),
              text: yield* amountOf(text),
            } as const),
      ),
    };
  });

/**
 * Collect the children of an unordered container by local name, each name admitted at most once
 * unless it is listed as repeating, refusing a child of another name or namespace.
 *
 * @param elements The children after any access modes.
 * @param path The container's path.
 * @param names The local names it admits.
 * @param repeating The names it admits more than once.
 * @param source The container's class and type, for refusals.
 * @returns The children of an admitted name, in document order.
 */
const byName = <const Name extends string>(
  elements: readonly Element[],
  path: string,
  names: readonly Name[],
  repeating: readonly Name[],
  source: string,
): Read<(name: Name) => readonly Element[]> => {
  const seen = new Set<string>();

  for (const element of elements) {
    const here = childPath(path, element);

    if (element.namespace !== pnpNamespace || !names.some((name) => name === element.local)) {
      return unexpected(
        here,
        `the element admits only ${names.join(", ")}${names.length > 0 ? " " : ""}after its replace-access-mode-* children; remove this one`,
        source,
      );
    }

    if (seen.has(element.local) && !repeating.some((name) => name === element.local)) {
      return repeated(here, source);
    }

    seen.add(element.local);
  }

  return Result.succeed((name: Name) => elements.filter((element) => element.local === name));
};

/**
 * Read the one child of a name, if any.
 *
 * @param found The children of each name.
 * @param name The name.
 * @param path The parent's path.
 * @param read How to read it.
 * @returns Its value, none without it.
 */
const optionalChild = <Name extends string, A>(
  found: (name: Name) => readonly Element[],
  name: Name,
  path: string,
  read: (element: Element, path: string) => Read<A>,
): Read<Option.Option<A>> =>
  Option.match(Arr.head(found(name)), {
    onNone: () => Result.succeed(Option.none()),
    onSome: (element) => Result.map(read(element, `${path}/${name}`), Option.some),
  });

/**
 * Read the required child of a name.
 *
 * @param found The children of each name.
 * @param name The name.
 * @param path The parent's path.
 * @param source The section that requires it.
 * @param read How to read it.
 * @returns Its value.
 */
const requiredChild = <Name extends string, A>(
  found: (name: Name) => readonly Element[],
  name: Name,
  path: string,
  source: string,
  read: (element: Element, path: string) => Read<A>,
): Read<A> =>
  Option.match(Arr.head(found(name)), {
    onNone: () =>
      refuse("missing-element", `${path}/${name}`, `the element requires ${name}; add it`, source),
    onSome: (element) => read(element, `${path}/${name}`),
  });

/**
 * Read a Spoken (IM §5.17).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const spokenOf = (element: Element, path: string): Read<Spoken> =>
  Result.gen(function* readSpoken() {
    yield* attributesOf(element, path, [], false);

    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, "SpokenDType");
    const found = yield* byName(
      rest,
      path,
      [
        "reading-type",
        "restriction-type",
        "speech-rate",
        "pitch",
        "volume",
        "link-indication",
        "typing-echo",
      ],
      ["restriction-type"],
      `IM §5.17, each child [0..1] but restriction-type; ${xsd}, SpokenDType`,
    );
    const term =
      <const Value extends string>(
        values: readonly Value[],
        fallback: string | undefined,
        source: string,
      ) =>
      (child: Element, here: string): Read<Value> =>
        Result.gen(function* readTerm() {
          yield* attributesOf(child, here, [], false);

          const text =
            fallback === undefined
              ? yield* textOf(child, here)
              : yield* defaultedTextOf(child, here, fallback);

          return yield* termOf(values, text, here, source);
        });
    const restrictionTypes_ = yield* Result.all(
      found("restriction-type").map((child) => {
        const here = `${path}/restriction-type`;

        return Result.gen(function* readRestriction() {
          yield* attributesOf(child, here, [], false);

          return yield* extensibleOf(
            restrictionTypes,
            yield* defaultedTextOf(child, here, "unrestricted"),
            here,
            "IM §5.17.2 and §9.16",
          );
        });
      }),
    );
    const numberChild =
      <A>(fallback: string, read: (text: string, here: string) => Read<A>) =>
      (child: Element, here: string): Read<A> =>
        Result.gen(function* readNumber() {
          yield* attributesOf(child, here, [], false);

          return yield* read(yield* defaultedTextOf(child, here, fallback), here);
        });

    return {
      linkIndication: yield* requiredChild(
        found,
        "link-indication",
        path,
        "IM §5.17.6, link-indication [1]; spec reading `afa-pnp-multiplicity`",
        term(linkIndications, undefined, "IM §5.17.6 and §9.13"),
      ),
      pitch: yield* optionalChild(
        found,
        "pitch",
        path,
        numberChild("0.5", (text, here) => floatOf(text, here, "IM §5.17.4, Float")),
      ),
      readingType: yield* requiredChild(
        found,
        "reading-type",
        path,
        "IM §5.17.1, reading-type [1]",
        term(readingTypes, "screen-reader", "IM §5.17.1 and §9.15"),
      ),
      replacesAccessModes: modes,
      restrictionTypes: restrictionTypes_,
      speechRate: yield* optionalChild(
        found,
        "speech-rate",
        path,
        numberChild("180", (text, here) => integerOf(text, here, "IM §5.17.3, Integer")),
      ),
      typingEcho: yield* requiredChild(
        found,
        "typing-echo",
        path,
        "IM §5.17.7, typing-echo [1]; spec reading `afa-pnp-multiplicity`",
        term(typingEchoes, undefined, "IM §5.17.7 and §9.17"),
      ),
      volume: yield* optionalChild(
        found,
        "volume",
        path,
        numberChild("0.5", (text, here) =>
          Result.flatMap(floatOf(text, here, "IM §5.17.5, Volume"), (volume) =>
            minted(
              Volume,
              volume,
              "lexical",
              here,
              `a volume of ${String(volume)} is above 1.0; write a number from 0.0 to 1.0`,
              `IM §7.5; ${xsd}, VolumeDType, maxInclusive 1.0`,
            ),
          ),
        ),
      ),
    };
  });

/**
 * The GradeEnum terms as written (IM §9.11, an `xs:string` enumeration), each with its grade.
 */
const gradeOf = { "1": 1, "2": 2, "3": 3 } as const satisfies Record<
  string,
  (typeof grades)[number]
>;

/**
 * Read a Braille (IM §5.7).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const brailleOf = (element: Element, path: string): Read<Braille> =>
  Result.gen(function* readBraille() {
    const attributes = yield* attributesOf(element, path, [], true);
    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, "BrailleDType");
    const found = yield* byName(
      rest,
      path,
      ["delivery-mode", "grade", "braille-type", "math-type"],
      [],
      `IM §5.7, each child [0..1]; ${xsd}, BrailleDType`,
    );
    const lang = attributes.get("lang");

    return {
      brailleType: yield* optionalChild(found, "braille-type", path, (child, here) =>
        Result.flatMap(plainTextOf(child, here), (text) =>
          extensibleOf(brailleTypes, text, here, "IM §5.7.4, BrailleType §8.5"),
        ),
      ),
      deliveryMode: yield* optionalChild(found, "delivery-mode", path, (child, here) =>
        Result.gen(function* readDeliveryMode() {
          yield* attributesOf(child, here, [], false);

          return yield* termOf(
            deliveryModes,
            yield* defaultedTextOf(child, here, "refreshable"),
            here,
            "IM §5.7.2 and §9.8",
          );
        }),
      ),
      grade: yield* optionalChild(found, "grade", path, (child, here) =>
        Result.gen(function* readGrade() {
          yield* attributesOf(child, here, [], false);

          const term = yield* termOf(
            ["1", "2", "3"] as const,
            yield* defaultedTextOf(child, here, "2"),
            here,
            "IM §5.7.3 and §9.11",
          );

          return gradeOf[term];
        }),
      ),
      language:
        lang === undefined
          ? Option.none()
          : Option.some(yield* languageOf(lang, `${path}/@xml:lang`, "IM §5.7.1")),
      mathType: yield* optionalChild(found, "math-type", path, (child, here) =>
        Result.flatMap(plainTextOf(child, here), (text) =>
          extensibleOf(mathTypes, text, here, "IM §5.7.5, MathType §8.10"),
        ),
      ),
      replacesAccessModes: modes,
    };
  });

/**
 * Read an Environment (IM §5.8).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const environmentOf = (element: Element, path: string): Read<Environment> =>
  Result.gen(function* readEnvironment() {
    yield* attributesOf(element, path, [], false);

    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, "EnvironmentDType");
    const found = yield* byName(
      rest,
      path,
      ["description", "medical", "software", "hardware", "breaks"],
      [],
      `IM §5.8, each child [0..1]; ${xsd}, EnvironmentDType`,
    );
    const normalized = (child: Element, here: string): Read<NormalizedString> =>
      Result.flatMap(plainTextOf(child, here), (text) => normalizedOf(text, here, "IM §5.8"));

    return {
      breaks: yield* optionalChild(found, "breaks", path, (child, here) =>
        Result.flatMap(plainTextOf(child, here), (text) =>
          booleanOf(text, here, "IM §5.8.5, Boolean"),
        ),
      ),
      description: yield* optionalChild(found, "description", path, normalized),
      hardware: yield* optionalChild(found, "hardware", path, normalized),
      medical: yield* optionalChild(found, "medical", path, normalized),
      replacesAccessModes: modes,
      software: yield* optionalChild(found, "software", path, normalized),
    };
  });

/**
 * Read a FontFace (IM §5.10): its font names, in order, and its one generic font face.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const fontFaceOf = (element: Element, path: string): Read<FontFace> =>
  Result.gen(function* readFontFace() {
    yield* attributesOf(element, path, [], false);

    const found = yield* byName(
      yield* elementsOf(element, path),
      path,
      ["font-name", "generic-font-face"],
      ["font-name"],
      `IM §5.10, generic-font-face [1]; ${xsd}, FontFaceDType`,
    );

    return {
      fontNames: yield* Result.all(
        found("font-name").map((child) =>
          Result.flatMap(plainTextOf(child, `${path}/font-name`), (text) =>
            normalizedOf(text, `${path}/font-name`, "IM §5.10.1"),
          ),
        ),
      ),
      genericFontFace: yield* requiredChild(
        found,
        "generic-font-face",
        path,
        "IM §5.10.2, generic-font-face [1]; spec reading `afa-pnp-multiplicity`",
        (child, here) =>
          Result.flatMap(plainTextOf(child, here), (text) =>
            termOf(genericFontFaces, text, here, "IM §5.10.2 and §9.10"),
          ),
      ),
    };
  });

/**
 * Read a TextAppearance (IM §5.18).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const textAppearanceOf = (element: Element, path: string): Read<TextAppearance> =>
  Result.gen(function* readTextAppearance() {
    yield* attributesOf(element, path, [], false);

    const elements = yield* elementsOf(element, path);
    const { modes, rest } = yield* replacingOf(elements, path, "TextAppearanceDType");
    const found = yield* byName(
      rest,
      path,
      [
        "background-color",
        "font-color",
        "font-size",
        "font-face",
        "line-spacing",
        "line-height",
        "letter-spacing",
        "uniform-font-sizing",
        "word-spacing",
        "word-wrapping",
      ],
      [],
      `IM §5.18, each child [0..1]; ${xsd}, TextAppearanceDType (the guide's color-theme is no element of the schema)`,
    );
    const hex = (source: string) => (child: Element, here: string) =>
      Result.flatMap(plainTextOf(child, here), (text) => hexOf(text, here, source));
    const float = (source: string) => (child: Element, here: string) =>
      Result.flatMap(plainTextOf(child, here), (text) => floatOf(text, here, source));
    const present = (name: "uniform-font-sizing" | "word-wrapping"): Read<boolean> =>
      Result.map(
        optionalChild(found, name, path, (child, here) => emptyOf(child, here, [])),
        Option.isSome,
      );

    return {
      backgroundColor: yield* optionalChild(found, "background-color", path, hex("IM §5.18.1")),
      fontColor: yield* optionalChild(found, "font-color", path, hex("IM §5.18.2")),
      fontFace: yield* optionalChild(found, "font-face", path, fontFaceOf),
      fontSize: yield* optionalChild(found, "font-size", path, (child, here) =>
        Result.gen(function* readFontSize() {
          yield* attributesOf(child, here, [], false);

          return yield* floatOf(
            yield* defaultedTextOf(child, here, "12.0"),
            here,
            "IM §5.18.3, Float",
          );
        }),
      ),
      letterSpacing: yield* optionalChild(
        found,
        "letter-spacing",
        path,
        float("IM §5.18.7, Float"),
      ),
      lineHeight: yield* optionalChild(found, "line-height", path, float("IM §5.18.6, Float")),
      lineSpacing: yield* optionalChild(found, "line-spacing", path, float("IM §5.18.5, Float")),
      replacesAccessModes: modes,
      uniformFontSizing: yield* present("uniform-font-sizing"),
      wordSpacing: yield* optionalChild(found, "word-spacing", path, float("IM §5.18.9, Float")),
      wordWrapping: yield* present("word-wrapping"),
    };
  });

/**
 * Read a Calculator (IM §7.1): an empty element with an optional `calculator-type`.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const calculatorOf = (element: Element, path: string): Read<Calculator> =>
  Result.gen(function* readCalculator() {
    const attributes = yield* emptyOf(element, path, ["calculator-type"]);
    const type = attributes.get("calculator-type");

    return {
      calculatorType:
        type === undefined
          ? Option.none()
          : Option.some(
              yield* extensibleOf(
                calculatorTypes,
                type,
                `${path}/@calculator-type`,
                "IM §7.1.1, CalculatorType §8.6",
              ),
            ),
    };
  });

/**
 * Read an element of another namespace as written: its attributes but namespace declarations, and
 * its elements and text, comments and processing instructions read past.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value, its laws not yet checked.
 */
const foreignOf = (element: Element, path: string): Read<ForeignElementEncoded> =>
  Result.gen(function* readForeign() {
    const children: ForeignElementEncoded["children"][number][] = [];

    for (const child of element.children) {
      if (child.kind === "element") {
        children.push(yield* foreignOf(child, childPath(path, child)));
      } else if (child.kind === "text" && child.value !== "") {
        const last = children.at(-1);

        if (last !== undefined && "_tag" in last) {
          children[children.length - 1] = { _tag: "text", text: last.text + child.value };
        } else {
          children.push({ _tag: "text", text: child.value });
        }
      } else if (child.kind === "entityRef") {
        return yield* refuse(
          "entity-reference",
          path,
          `the element holds &${child.name};, an entity the document does not declare; write the text it stands for`,
          "XML 1.0 §4.1, Well-formedness constraint: Entity Declared",
        );
      }
    }

    return {
      attributes: element.attributes
        .filter((attribute) => attribute.namespace !== XMLNS_NAMESPACE)
        .map((attribute) => ({
          local: attribute.local,
          namespace: attribute.namespace,
          value: attribute.value,
        })),
      children,
      local: element.local,
      namespace: element.namespace,
    };
  });

/**
 * Read an extension (IM §4.1.52, §5.9.39): an element of another namespace, which
 * {@link Extension} checks with every descendant.
 *
 * @param element The element.
 * @param path Its path.
 * @returns The extension.
 */
const extensionOf = (element: Element, path: string): Read<Extension> =>
  Result.flatMap(foreignOf(element, path), (foreign) =>
    minted(
      Extension,
      foreign,
      "lexical",
      path,
      "the extension holds what no element of another namespace may: an attribute twice, or an element in the namespace of namespace declarations; write it as XML 1.0 with namespaces allows",
      `IM §4.1.52; ${xsd}, grpStrict.any (Namespaces in XML 1.0)`,
    ),
  );

/**
 * Whether an element is an extension: of a namespace that is neither the PNP's nor none (XSD
 * `grpStrict.any`, `##other`).
 *
 * @param element The element.
 * @returns Whether it is.
 */
const isExtension = (element: Element): boolean =>
  element.namespace !== pnpNamespace && element.namespace !== "";

/**
 * The sets of a profile, by their element names (IM §4.1.49 to §4.1.51).
 */
const setNames = [
  "activate-at-initialization-set",
  "activate-as-option-set",
  "prohibit-set",
] as const;

/**
 * A set of a profile, by its element name.
 */
type SetName = (typeof setNames)[number];

/**
 * A FeatureSet as read: the features it names and its extensions, in document order.
 */
interface NamedSet {
  readonly extensions: readonly Extension[];
  readonly features: ReadonlySet<Feature>;
}

/**
 * Read a FeatureSet (IM §5.9): each feature it names once, as an empty element, and its
 * extensions.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const featureSetOf = (element: Element, path: string): Read<NamedSet> =>
  Result.gen(function* readFeatureSet() {
    yield* attributesOf(element, path, [], false);

    const named = new Set<Feature>();
    const extensions: Extension[] = [];

    for (const child of yield* elementsOf(element, path)) {
      const here = childPath(path, child);

      if (isExtension(child)) {
        extensions.push(yield* extensionOf(child, here));
        continue;
      }

      const feature =
        child.namespace === pnpNamespace
          ? features.find((name) => name === child.local)
          : undefined;

      if (feature === undefined) {
        return yield* unexpected(
          here,
          "a set names features by their element names alone, and this is none (the guide's spell-checker and homophone-checker are spell-checker-on-screen and homophone-checker-on-screen; hazard-avoidance and environment are no feature of a set)",
          `IM §5.9; ${xsd}, FeatureSetDType`,
        );
      }

      yield* emptyOf(child, here, []);

      if (named.has(feature)) {
        return yield* repeated(here, `IM §5.9.${String(features.indexOf(feature) + 1)}, [0..1]`);
      }

      named.add(feature);
    }

    return { extensions, features: named };
  });

/**
 * Read a `hazard-avoidance` (IM §4.1.5): a HazardValue term or an extension, the two terms the
 * profile prohibits refused.
 *
 * @param element The element.
 * @param path Its path.
 * @returns The hazard.
 */
const hazardOf = (element: Element, path: string): Read<HazardValue> =>
  Result.gen(function* readHazard() {
    const text = yield* plainTextOf(element, path);

    if (profileProhibitedHazards.some((term) => term === text)) {
      return yield* refuse(
        "profile-prohibited",
        path,
        `the QTI 3.0 profile prohibits the hazard ${text}; write flashing, motion-simulation or an extension`,
        `${xsd}, its header: the "${text}" attribute of HazardValue "has been prohibited"; IG Appendix A`,
      );
    }

    return yield* extensibleOf(hazards, text, path, "IM §4.1.5, HazardValue §8.9");
  });

/**
 * Read an `input-requirements` (IM §4.1.6): a ControlFlexibility term or an extension.
 *
 * @param element The element.
 * @param path Its path.
 * @returns The input system.
 */
const inputRequirementsOf = (element: Element, path: string): Read<ControlFlexibilityValue> =>
  Result.flatMap(plainTextOf(element, path), (text) =>
    extensibleOf(controlFlexibilities, text, path, "IM §4.1.6, ControlFlexibilityValue §8.7"),
  );

/**
 * Read an on-screen tool, an element of empty content (IM §4.1.40 to §4.1.48, Empty).
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its value.
 */
const emptyElementOf = (element: Element, path: string): Read<Empty> =>
  Result.map(emptyOf(element, path, []), () => ({ _tag: "empty" }) as const);

/**
 * The features a profile assigns at most once: each but `language-of-interface`, which is
 * [0..unbounded] (IM §4.1.8).
 */
type SingleFeature = Exclude<Feature, "language-of-interface">;

/**
 * The reader of each [0..1] feature's element, by the feature.
 */
const elementReaders: {
  readonly [F in SingleFeature]: (element: Element, path: string) => Read<ElementOf<F>>;
} = {
  "additional-directions": replacesAccessModeOf,
  "additional-testing-time": additionalTestingTimeOf,
  "alternative-text": replacesAccessModeOf,
  "answer-masking": replacesAccessModeOf,
  "audio-description": replacesAccessModeOf,
  braille: brailleOf,
  "calculator-on-screen": calculatorOf,
  captions: replacesAccessModeOf,
  "dictionary-on-screen": emptyElementOf,
  encouragement: replacesAccessModeOf,
  "glossary-on-screen": emptyElementOf,
  "high-contrast": replacesAccessModeOf,
  "homophone-checker-on-screen": emptyElementOf,
  "input-requirements": inputRequirementsOf,
  "invert-display-polarity": invertDisplayPolarityOf,
  "item-translation": languageModeOf,
  "keyboard-directions": replacesAccessModeOf,
  "keyword-emphasis": replacesAccessModeOf,
  "keyword-translation": languageModeOf,
  "layout-single-column": replacesAccessModeOf,
  "line-reader": lineReaderOf,
  "linguistic-guidance": replacesAccessModeOf,
  "long-description": longDescriptionOf,
  magnification: magnificationOf,
  "note-taking-on-screen": emptyElementOf,
  "outliner-on-screen": emptyElementOf,
  "peer-interaction-on-screen": emptyElementOf,
  "sign-language": languageModeOf,
  "simplified-graphics": replacesAccessModeOf,
  "simplified-language-portions": replacesAccessModeOf,
  "spell-checker-on-screen": emptyElementOf,
  spoken: spokenOf,
  tactile: replacesAccessModeOf,
  "text-appearance": textAppearanceOf,
  "thesaurus-on-screen": emptyElementOf,
  transcript: replacesAccessModeOf,
  "visual-organizer-on-screen": emptyElementOf,
};

/**
 * The elements a profile assigns, by feature, as the reader collects them.
 */
type Assigned<Of extends Feature> = { [F in Of]?: ElementOf<F> };

/**
 * Read the element of a [0..1] feature into the elements a profile assigns.
 *
 * @param assigned The elements read so far.
 * @param feature The feature.
 * @param element Its element.
 * @param path The element's path.
 * @returns Nothing, once it is read.
 */
const assign = <F extends SingleFeature>(
  assigned: Assigned<F>,
  feature: F,
  element: Element,
  path: string,
): Read<void> =>
  Result.map(elementReaders[feature](element, path), (held) => {
    assigned[feature] = held;
  });

/**
 * Read an AccessForAllPNP (IM §4.1): each child by its name, in any order, each [0..1] but
 * `hazard-avoidance` and `language-of-interface`; then each feature's listing, a prohibited
 * feature listed in `prohibit-set` alone (IG §5.3.3).
 *
 * @param element The `access-for-all-pnp` element.
 * @param path Its path.
 * @returns The profile.
 */
const profileOf = (element: Element, path: string): Read<AccessForAllPnp> =>
  Result.gen(function* readProfile() {
    yield* attributesOf(element, path, [], false);

    const noSet: NamedSet = { extensions: [], features: new Set() };
    const sets: Record<SetName, NamedSet> = {
      "activate-as-option-set": noSet,
      "activate-at-initialization-set": noSet,
      "prohibit-set": noSet,
    };
    const assigned: Assigned<Feature> = {};
    const extensions: Extension[] = [];
    const hazardAvoidance: HazardValue[] = [];
    const languageOfInterface: LanguageMode[] = [];
    const seen = new Set<string>();
    let environment = Option.none<Environment>();

    for (const child of yield* elementsOf(element, path)) {
      const here = childPath(path, child);
      const name = child.local;

      if (isExtension(child)) {
        extensions.push(yield* extensionOf(child, here));
        continue;
      }

      if (child.namespace !== pnpNamespace) {
        return yield* unexpected(
          here,
          `the element is in no namespace; a profile's supports are in ${pnpNamespace}, and an extension is in a namespace of its own`,
          `IM §4.1; ${xsd}, AccessForAllPNPDType`,
        );
      }

      if (name !== "hazard-avoidance" && name !== "language-of-interface") {
        if (seen.has(name)) {
          return yield* repeated(here, `IM §4.1, ${name} [0..1]`);
        }

        seen.add(name);
      }

      const feature = features.find((held) => held === name);
      const set = setNames.find((held) => held === name);

      if (name === "hazard-avoidance") {
        hazardAvoidance.push(yield* hazardOf(child, here));
      } else if (name === "environment") {
        environment = Option.some(yield* environmentOf(child, here));
      } else if (set !== undefined) {
        sets[set] = yield* featureSetOf(child, here);
      } else if (feature === "language-of-interface") {
        languageOfInterface.push(yield* languageModeOf(child, here));
      } else if (feature === undefined) {
        return yield* unexpected(
          here,
          profileDroppedAttributes.some((dropped) => dropped === name)
            ? `${name} is an attribute of the AfA PNP 3.0 information model that its QTI 3.0 profile does not carry; remove it`
            : `${name} is no support of the profile${name === "activate-at-initiation-set" ? " (the guide's activate-at-initiation-set is activate-at-initialization-set)" : ""}${name === "spell-checker" || name === "homophone-checker" ? ` (the guide's ${name} is ${name}-on-screen)` : ""}; remove it, or write it in a namespace of its own as an extension`,
          `IM §4.1 and §10.2; ${xsd}, AccessForAllPNPDType`,
        );
      } else {
        yield* assign(assigned, feature, child, here);
      }
    }

    const [language, ...languages] = languageOfInterface;

    if (language !== undefined) {
      assigned["language-of-interface"] = [language, ...languages];
    }

    for (const feature of features) {
      const elsewhere = !sets["prohibit-set"].features.has(feature)
        ? undefined
        : assigned[feature] !== undefined
          ? "also assigned to the candidate"
          : sets["activate-at-initialization-set"].features.has(feature)
            ? "also named in activate-at-initialization-set"
            : sets["activate-as-option-set"].features.has(feature)
              ? "also named in activate-as-option-set"
              : undefined;

      if (elsewhere !== undefined) {
        return yield* refuse(
          "prohibited-elsewhere",
          `${path}/prohibit-set/${feature}`,
          `${feature} is prohibited and ${elsewhere}; a prohibited support is listed only in prohibit-set, so remove the other listing or the prohibition`,
          `IG §5.3.3, "The only listing of the support MUST be in the prohibit-set"`,
        );
      }
    }

    const listingOf = <F extends Feature>(feature: F): Listing<ElementOf<F>> => {
      const asOption = sets["activate-as-option-set"].features.has(feature);
      const atInitialization = sets["activate-at-initialization-set"].features.has(feature);
      const held = assigned[feature];

      if (sets["prohibit-set"].features.has(feature)) {
        return { _tag: "prohibited" };
      }

      if (held !== undefined) {
        return {
          _tag: "permitted",
          asOption,
          assigned: { _tag: "assigned", element: held },
          atInitialization,
        };
      }

      if (atInitialization) {
        return { _tag: "permitted", asOption, assigned: { _tag: "unassigned" }, atInitialization };
      }

      return asOption
        ? { _tag: "permitted", asOption, assigned: { _tag: "unassigned" }, atInitialization }
        : unstated;
    };

    return {
      environment,
      extensions,
      features: featuresFrom(listingOf),
      hazardAvoidance,
      setExtensions: {
        activateAsOption: sets["activate-as-option-set"].extensions,
        activateAtInitialization: sets["activate-at-initialization-set"].extensions,
        prohibit: sets["prohibit-set"].extensions,
      },
    };
  });

/**
 * Read an AccessForAllPNPRecords (IM §4.2): one or more records, each a person-sourced-id, its
 * appointment ids and a profile, in that order (IM §5.1).
 *
 * @param element The `access-for-all-pnp-records` element.
 * @param path Its path.
 * @returns The file, its one-profile-per-context law checked.
 */
const recordsOf = (element: Element, path: string): Read<AccessForAllPnpRecords> =>
  Result.gen(function* readRecords() {
    yield* attributesOf(element, path, [], false);

    const records: AccessForAllPnpRecord[] = [];

    for (const record of yield* elementsOf(element, path)) {
      const here = `${path}/access-for-all-pnp-record[${String(records.length + 1)}]`;

      if (!isPnp(record, "access-for-all-pnp-record")) {
        return yield* unexpected(
          childPath(path, record),
          "a records file holds access-for-all-pnp-record elements alone; remove this one",
          `IM §4.2.1; ${xsd}, AccessForAllPNPRecordsDType`,
        );
      }

      yield* attributesOf(record, here, [], false);

      const [person, ...after] = yield* elementsOf(record, here);
      const source = `IM §5.1, a Sequence of person-sourced-id [1], appointment-id [0..unbounded] and access-for-all-pnp [1]; ${xsd}, AccessForAllPNPRecordDType`;

      if (person === undefined || !isPnp(person, "person-sourced-id")) {
        return yield* refuse(
          "missing-element",
          `${here}/person-sourced-id`,
          "the record opens with person-sourced-id, which is required; add it first",
          source,
        );
      }

      const personPath = `${here}/person-sourced-id`;
      const personAttributes = yield* attributesOf(person, personPath, ["source-system"], false);
      const sourceSystem = personAttributes.get("source-system");

      if (sourceSystem === undefined) {
        return yield* refuse(
          "missing-attribute",
          `${personPath}/@source-system`,
          "the person's id names the system that allocated it in source-system, which is required; add it",
          `IM §7.4.1, source-system [1]; IG §5.5`,
        );
      }

      const sourcedId = yield* normalizedOf(
        yield* textOf(person, personPath),
        personPath,
        "IM §7.4, PersonSourcedId",
      );
      const sourceSystemId = yield* normalizedOf(
        sourceSystem,
        `${personPath}/@source-system`,
        "IM §7.4.1, source-system",
      );
      const appointmentIds: NormalizedString[] = [];
      let at = 0;

      for (; at < after.length; at += 1) {
        const appointment = after[at];

        if (appointment === undefined || !isPnp(appointment, "appointment-id")) {
          break;
        }

        appointmentIds.push(
          yield* normalizedOf(
            yield* plainTextOf(appointment, `${here}/appointment-id`),
            `${here}/appointment-id`,
            "IM §5.1.2, appointment-id",
          ),
        );
      }

      const [profile, extra] = after.slice(at);

      if (profile === undefined || !isPnp(profile, "access-for-all-pnp")) {
        return profile === undefined
          ? yield* refuse(
              "missing-element",
              `${here}/access-for-all-pnp`,
              "the record holds its profile in access-for-all-pnp, which is required; add it after the appointment ids",
              source,
            )
          : yield* unexpected(
              childPath(here, profile),
              `after the person and the appointment ids the record holds access-for-all-pnp${profile.local === "assignment-id" ? " (the guide's assignment-id is appointment-id)" : ""}; write the record in that order`,
              source,
            );
      }

      if (extra !== undefined) {
        return yield* unexpected(
          childPath(here, extra),
          "the record ends with its profile; remove this element",
          source,
        );
      }

      records.push({
        accessForAllPnp: yield* profileOf(profile, `${here}/access-for-all-pnp`),
        appointmentIds,
        personSourcedId: { sourceSystem: sourceSystemId, sourcedId },
      });
    }

    const [first, ...rest] = records;

    if (first === undefined) {
      return yield* refuse(
        "missing-element",
        `${path}/access-for-all-pnp-record`,
        "the file holds no record; a records file holds at least one",
        'IM §4.2, "There must be at least one record"; IM §4.2.1 [1..unbounded]',
      );
    }

    return yield* Result.mapError(
      pnpRecords.result({ records: [first, ...rest] }),
      (refusal) =>
        new InvalidPnp({
          detail: refusal.message,
          path,
          rule: "repeated-context",
          source:
            'IG §5.5, "there can only be a single universal profile for an individual test taker" and "should never contain multiple profiles for a specific candidate ... for the same appointment-id"',
        }),
    );
  });

/**
 * Turn crust's refusal into `unreadable`, naming its own rule and place.
 *
 * @param error The reader's failure.
 * @returns The refusal.
 */
const unreadable = (error: WellFormednessError | ReaderRefusal): InvalidPnp =>
  new InvalidPnp({
    detail:
      error._tag === "WellFormednessError"
        ? `the bytes are not well-formed XML at line ${String(error.line)}, column ${String(error.column)}: ${error.message}; repair the markup there (an unclosed or mismatched tag, such as the guide's <color-theme/> for </color-theme>)`
        : `the bytes cannot be read as XML (${error.rule}): ${error.detail}`,
    path: "/",
    rule: "unreadable",
    source: "XML 1.0 and Namespaces in XML 1.0",
  });

/**
 * Read a PNP document's bytes into its one typed value: a profile rooted at `access-for-all-pnp`
 * (IM §3.1) or a records file rooted at `access-for-all-pnp-records` (IM §3.2), each in
 * {@link pnpNamespace}.
 *
 * The document is valid exactly when the QTI 3.0 profile's XSD validates it and it keeps the
 * information model's laws the XSD cannot state: each element's multiplicity (a repeating XSD
 * choice admits a second `spoken`, the IM does not), `spoken`'s `link-indication` and
 * `typing-echo` and `font-face`'s `generic-font-face` (each [1]), a prohibited feature listed only
 * in `prohibit-set` (IG §5.3.3), one profile per person and context in a records file (IG §5.5),
 * an additional testing time that adds time, and an `xml:lang` that names a language. The stated
 * limits refuse an `xsi:type` and an integer past ±(2^53 − 1).
 *
 * @param bytes The document's bytes.
 * @returns The document; an {@link InvalidPnp} naming the first rule it breaks.
 */
export const readPnpDocument = Effect.fn("afaPnp.readPnpDocument")(function* readPnpDocument(
  bytes: Uint8Array,
): Effect.fn.Return<PnpDocument, InvalidPnp> {
  const document = yield* readXml(bytes).pipe(Effect.mapError(unreadable));
  const { root } = document;

  if (root.namespace === pnpNamespace && root.local === "access-for-all-pnp") {
    const profile = yield* Effect.fromResult(profileOf(root, "/access-for-all-pnp"));

    return { _tag: "access-for-all-pnp", profile } as const;
  }

  if (root.namespace === pnpNamespace && root.local === "access-for-all-pnp-records") {
    const file = yield* Effect.fromResult(recordsOf(root, "/access-for-all-pnp-records"));

    return { _tag: "access-for-all-pnp-records", file } as const;
  }

  return yield* new InvalidPnp({
    detail: `the root is {${root.namespace}}${root.local}; a PNP document's root is access-for-all-pnp or access-for-all-pnp-records in ${pnpNamespace}${root.namespace === pnpNamespace ? "" : " (the guide's examples write other namespaces, which the schema does not declare)"}`,
    path: `/${root.qname}`,
    rule: "root",
    source: `IM §3; ${xsd}, its root elements and targetNamespace`,
  });
});
