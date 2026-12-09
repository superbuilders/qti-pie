/**
 * The XSD validity oracle's inputs: the XML catalog that maps every pinned XSD's published URL onto
 * its cached file, and one driver schema that imports every vocabulary, written into the package's
 * ignored `work/` for `xmllintValidate` (`#pantry/xml/oracle.ts`).
 *
 * The pins are `src/vocab/derive/sources.ts`'s: QTI 3.0.1's ASI, content-packaging, curriculum
 * standards, CP extension and AfA DRD XSDs, and the QTI metadata, usage data, LOM, MathML 3, SSML
 * 1.1, `xml.xsd`, XInclude and XLink schemas they read. Each file is
 * hashed against its pin before the catalog names it, so the validator reads only pinned bytes;
 * the cache itself is data (the testing doctrine), never run. `--nonet` refuses every location the
 * catalog does not map, so a schema that reaches an unpinned file fails loudly rather than
 * validating against part of itself.
 *
 * A driver is a schema in a namespace of its own that imports pinned vocabularies' namespaces at
 * the URLs the XSDs themselves import them from. The union driver imports every pinned
 * vocabulary. It also declares `batch`, whose content is a lax `##any` wildcard, so one document
 * can hold many probes, each assessed against its own global declaration; and it may declare
 * probe elements, each a global element of a named type, so a value can be judged against a type
 * whose elements are only ever declared locally.
 *
 * A root driver imports one vocabulary, the one whose XSD declares a document's root, so the schema
 * a document is assessed against is its root's schema set (spec reading
 * `wildcard-global-declarations`): that XSD and every XSD it imports, transitively, as the XSDs'
 * own `xs:import`s state it ({@link schemaSetOf}). Under the union driver a `strict` wildcard would
 * find a declaration no XSD of the document's set imports, as a DRD element under an item's
 * `qti-companion-materials-info`.
 */
import { regex } from "arkregex";
import { isNcName } from "@bjornpagen/grizzle-text/regex/xml";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Array as Arr, Context, Effect, FileSystem, Layer, Option, Ref } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import {
  checkCache,
  sourcePaths,
  sources,
  verifySource,
  xsdDirectory,
} from "#pantry/vocab/derive/sources.ts";
import type { LawName, OracleRule } from "#pantry/test/oracle.ts";
import type { SourcePath } from "#pantry/vocab/derive/sources.ts";
import type { XsdMessage, XsdVerdict } from "#pantry/xml/oracle.ts";

/**
 * Fail unless the XSD cache holds every pin, with {@link checkCache}'s `XsdSourceMissing`, which
 * names each absent file and the command that fetches it: a describe's `beforeAll`, so that the
 * tests that read the XSDs fail without them rather than skip.
 *
 * @returns Nothing once every pinned XSD is in the cache.
 */
export const xsdCachePresent = (): Promise<void> =>
  Effect.runPromise(checkCache().pipe(Effect.provide(NodeServices.layer)));

/**
 * The namespace the driver schemas and their probe elements are in, which no pinned XSD uses.
 */
export const driverNamespace = "urn:qti-pie:xsd-oracle";

/**
 * The namespaces every driver imports, each at the pinned URL the XSDs themselves import it from,
 * so no file is read twice under two locations: QTI 3.0.1's ASI, content-packaging, curriculum
 * standards, CP extension and AfA DRD XSDs, and one file each for the rest (1EdTech publishes its
 * usage data XSD under the QTI 3.0 name, which 3.0.1 reads). The ASI, content-packaging and usage
 * data imports alone reach every pin; the others are imported too, so a probe element may name a
 * type of any of them.
 */
export const driverImports = [
  ["http://www.imsglobal.org/xsd/imsqtiasi_v3p0", "imsqti_asiv3p0p1_v1p0.xsd"],
  ["http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1", "imsqtiv3p0p1_imscpv1p2_v1p0.xsd"],
  ["http://www.imsglobal.org/xsd/qti/qtiv3p0/imscsmd_v1p1", "csm/imsqtiv3p0p1_csmv1p1_v1p0.xsd"],
  [
    "http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_extensionv1p2",
    "cpext/imsqtiv3p0p1_cpextv1p2_v1p0.xsd",
  ],
  [
    "http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0drd_v1p0",
    "drd/imsqtiv3p0p1_afa3p0drd_v1p0.xsd",
  ],
  ["http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0", "usagedata/imsqti_usagedatav3p0_v1p0.xsd"],
  ["http://www.imsglobal.org/xsd/imsqti_metadata_v3p0", "imsqti_metadatav3p0_v1p0.xsd"],
  ["http://ltsc.ieee.org/xsd/LOM", "lom/imsmd_loose_v1p3p2.xsd"],
  ["http://www.w3.org/1998/Math/MathML", "mathml/mathml3.xsd"],
  ["http://www.w3.org/2001/10/synthesis", "ssml/ssmlv1p1-core.xsd"],
  ["http://www.w3.org/2001/XInclude", "w3/XInclude.xsd"],
  ["http://www.w3.org/XML/1998/namespace", "w3/xml.xsd"],
  ["http://www.w3.org/1999/xlink", "xlink/xlink.xsd"],
] as const satisfies readonly (readonly [namespace: string, source: SourcePath])[];

/**
 * A probe element a driver declares: a global element `local` in {@link driverNamespace} whose
 * type is the named type `{namespace}type`.
 */
export interface ProbeDeclaration {
  readonly local: string;
  readonly namespace: string;
  readonly type: string;
}

/**
 * What {@link writeXsdOracle} wrote: the catalog, the union driver, and the root drivers by the
 * namespace of the root they validate.
 */
export interface XsdOracle {
  readonly catalog: string;
  readonly driver: string;
  readonly roots: ReadonlyMap<string, string>;
}

/**
 * The driver a document is validated with: its root namespace's root driver, so it is assessed
 * against its root's schema set, or the union driver for a root no pinned vocabulary declares,
 * whose `xmllint` verdict is the same either way (no global declaration for the root).
 *
 * @param oracle - What {@link writeXsdOracle} wrote.
 * @param namespace - The namespace of the document's root, empty for none or for a document that
 *   does not parse.
 * @returns The driver's path.
 */
export const driverFor = (oracle: XsdOracle, namespace: string): string =>
  oracle.roots.get(namespace) ?? oracle.driver;

/**
 * Escape a value for an XML attribute written between double quotes.
 *
 * @param value - The value.
 * @returns The value with `&`, `<` and `"` as references.
 */
const attributeText = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

/**
 * Write the XML catalog: a `uri` and a `system` entry per pin, each mapping the pin's URL onto its
 * cached file, so an `xs:import` or `xs:include` naming the URL reads the file.
 *
 * @param directory - The cache directory the pins are read from.
 * @returns The catalog's text.
 */
export const catalogText = (directory: string): string =>
  [
    '<?xml version="1.0"?>',
    '<catalog xmlns="urn:oasis:names:tc:entity:xmlns:xml:catalog">',
    ...sourcePaths.flatMap((source) => {
      const url = attributeText(sources[source].url);
      const file = attributeText(`file://${directory}/${source}`);

      return [
        `  <uri name="${url}" uri="${file}"/>`,
        `  <system systemId="${url}" uri="${file}"/>`,
      ];
    }),
    "</catalog>",
    "",
  ].join("\n");

/**
 * Write a driver schema: its imports, then its probe elements.
 *
 * @param probes - The probe elements it declares, none for a plain driver.
 * @param imports - The namespaces it imports with their pins.
 * @returns The schema's text.
 */
export const driverText = (
  probes: readonly ProbeDeclaration[],
  imports: readonly (readonly [namespace: string, source: SourcePath])[],
): string => {
  const namespaces = [...new Set(probes.map(({ namespace }) => namespace))];

  return [
    '<?xml version="1.0"?>',
    `<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="${driverNamespace}"${namespaces
      .map((namespace, at) => ` xmlns:t${String(at)}="${attributeText(namespace)}"`)
      .join("")}>`,
    ...imports.map(
      ([namespace, source]) =>
        `  <xs:import namespace="${namespace}" schemaLocation="${attributeText(sources[source].url)}"/>`,
    ),
    '  <xs:element name="batch"><xs:complexType><xs:sequence><xs:any namespace="##any" processContents="lax" minOccurs="0" maxOccurs="unbounded"/></xs:sequence></xs:complexType></xs:element>',
    ...probes.map(
      ({ local, namespace, type }) =>
        `  <xs:element name="${local}" type="t${String(namespaces.indexOf(namespace))}:${type}"/>`,
    ),
    "</xs:schema>",
    "",
  ].join("\n");
};

/**
 * Each root driver, one per namespace the union driver imports, with its path, named by its place
 * in {@link driverImports}.
 *
 * @param directory - The oracle's directory.
 * @returns Each import the driver holds alone, with the driver's path.
 */
const rootDriversOf = (directory: string) =>
  driverImports.map((held, at) => [held, `${directory}/root-${String(at)}.xsd`] as const);

/**
 * Check every pinned XSD in the cache against its pin, then write the catalog, the union driver
 * and the root drivers into a directory.
 *
 * @param directory - Where to write them, under the package's `work/`.
 * @param probes - The union driver's probe elements.
 * @returns The paths written; `XsdSourceMissing` when a pin is not cached, or `XsdSourceMismatch`
 *   when a cached file's bytes differ from its pin.
 */
export const writeXsdOracle = Effect.fn("test.writeXsdOracle")(function* writeXsdOracle(
  directory: string,
  probes: readonly ProbeDeclaration[],
) {
  const fs = yield* FileSystem.FileSystem;
  const cache = yield* xsdDirectory;

  yield* checkCache();
  yield* Effect.forEach(
    sourcePaths,
    (source) =>
      fs
        .readFile(`${cache}/${source}`)
        .pipe(Effect.flatMap((bytes) => verifySource(source, bytes))),
    { concurrency: "unbounded", discard: true },
  );
  yield* fs.makeDirectory(directory, { recursive: true });

  const catalog = `${directory}/catalog.xml`;
  const driver = `${directory}/driver.xsd`;
  const roots = rootDriversOf(directory);

  yield* fs.writeFileString(catalog, catalogText(cache));
  yield* fs.writeFileString(driver, driverText(probes, driverImports));
  yield* Effect.forEach(roots, ([held, file]) => fs.writeFileString(file, driverText([], [held])), {
    discard: true,
  });

  return {
    catalog,
    driver,
    roots: new Map(roots.map(([[namespace], file]) => [namespace, file])),
  } satisfies XsdOracle;
});

/**
 * The XML Schema namespace, of `xs:import`, `xs:include` and `xs:redefine`.
 */
const xsNamespace = "http://www.w3.org/2001/XMLSchema";

/**
 * Each pin by its URL, the location an `xs:import`, `xs:include` or `xs:redefine` names it at.
 */
const sourceByUrl: ReadonlyMap<string, SourcePath> = new Map(
  sourcePaths.map((source) => [sources[source].url, source]),
);

/**
 * The schema sets a run has read so far, by namespace: a set depends on the pins alone, and the
 * root XSDs it parses are large, so a run reads each once. A suite that reads sets provides
 * {@link SchemaSets.layer}, and the sets it read live as long as the layer does.
 */
export class SchemaSets extends Context.Service<
  SchemaSets,
  Ref.Ref<ReadonlyMap<string, ReadonlySet<string>>>
>()("pantry/test/xsd-catalog/SchemaSets") {
  /**
   * A run's schema sets, none read yet.
   */
  static readonly layer = Layer.effect(
    SchemaSets,
    Ref.make<ReadonlyMap<string, ReadonlySet<string>>>(new Map()),
  );
}

/**
 * Read a document's schema set from the pinned XSDs (spec reading `wildcard-global-declarations`):
 * the XSD that declares a namespace, and every XSD it imports, includes or redefines, transitively,
 * each `schemaLocation` resolved against the URL of the XSD that names it and read from its pin.
 * The set is the target namespaces of those XSDs, read once per namespace a run asks for ({@link
 * SchemaSets}).
 *
 * @param namespace - The root's namespace.
 * @returns The namespaces of the set, none for a namespace no pin declares; dies
 *   when an XSD names a location no pin holds, which the catalog would refuse too.
 */
export const schemaSetOf = Effect.fn("test.schemaSetOf")(function* schemaSetOf(namespace: string) {
  const sets = yield* SchemaSets;
  const known = (yield* Ref.get(sets)).get(namespace);
  if (known !== undefined) {
    return known;
  }

  const fs = yield* FileSystem.FileSystem;
  const cache = yield* xsdDirectory;
  const root = driverImports.find(([held]) => held === namespace);
  const reached = new Set<SourcePath>();
  const namespaces = new Set<string>();
  const pending: SourcePath[] = root === undefined ? [] : [root[1]];

  for (let source = pending.pop(); source !== undefined; source = pending.pop()) {
    if (reached.has(source)) {
      continue;
    }

    reached.add(source);

    const schema = yield* readXml(yield* fs.readFile(`${cache}/${source}`)).pipe(Effect.orDie);
    const base = sources[source].url;
    const target = schema.root.attributes.find(
      ({ local, namespace: held }) => local === "targetNamespace" && held === "",
    );
    if (target !== undefined) {
      namespaces.add(target.value);
    }

    for (const child of schema.root.children) {
      if (
        child.kind === "element" &&
        child.namespace === xsNamespace &&
        ["import", "include", "redefine"].includes(child.local)
      ) {
        const location = child.attributes.find(
          ({ local, namespace: held }) => local === "schemaLocation" && held === "",
        );
        if (location !== undefined) {
          const url = new URL(location.value, base).href;
          const next = sourceByUrl.get(url);
          if (next === undefined) {
            return yield* Effect.die(new Error(`${source} names ${url}, which no pin holds`));
          }

          pending.push(next);
        }
      }
    }
  }

  yield* Ref.update(sets, (read) => new Map([...read, [namespace, namespaces]]));

  return namespaces satisfies ReadonlySet<string>;
});

/**
 * The classes both oracles' refusals are compared in, each a kind of XSD rule:
 *
 * - `vocabulary`: the root is in no pinned vocabulary (xmllint finds no global declaration for it;
 *   the codec has no kind for it);
 * - `well-formed`: the bytes are not well-formed XML;
 * - `attribute-allowed`: an element carries an attribute its type does not declare;
 * - `attribute-required`: an element lacks an attribute its type requires;
 * - `attribute-value`: an attribute's value is outside its type's lexical space;
 * - `content`: an element's children break its content model (a child not expected, one missing,
 *   character data where none may stand), as admission, order, the child sets, arity and the
 *   ancestry bans state it;
 * - `text-value`: a simple-content element's text is outside its type's lexical space;
 * - `identity`: an `xs:ID` repeats or an `xs:IDREF` names no `xs:ID`;
 * - `other`: a message no class above reads, which the comparison reports as it is.
 */
const refusalClasses = [
  "vocabulary",
  "well-formed",
  "attribute-allowed",
  "attribute-required",
  "attribute-value",
  "content",
  "text-value",
  "identity",
  "other",
] as const;

/**
 * A class of {@link refusalClasses}.
 */
export type RefusalClass = (typeof refusalClasses)[number];

/**
 * The atomic types whose failures, on a value that is a lexically valid NCName, libxml2 reports
 * for a repeated `xs:ID`: it words a duplicate ID as a value its type refuses.
 */
const idTypes = regex(
  "is not a valid value of the atomic type '(?:xs:ID|[^']*UniqueIdentifierDType)'\\.$",
  "u",
);

/**
 * Decide whether a parser message is libxml2's own `xml:id` check of a value: the xml:id
 * Recommendation's xml:id error (§3: the value must be an NCName), which it calls non-fatal (§6),
 * so it judges the value, not the document's form. libxml2 2.15.2 raises it through `xmlErrId`
 * in the parser's domain, so it reads `parser error : xml:id : attribute value … is not an NCName`,
 * and still parses and validates the document.
 *
 * @param text - The message's text, after `file:line: `.
 * @returns Whether it is.
 * @see {@link https://www.w3.org/TR/xml-id/#syntax | xml:id 1.0, §3 Syntax}
 * @see {@link https://www.w3.org/TR/xml-id/#errors | xml:id 1.0, §6 Errors}
 * @see {@link https://gitlab.gnome.org/GNOME/libxml2/-/blob/v2.15.2/SAX2.c#L92-98 | libxml2 2.15.2, SAX2.c, xmlErrId}
 * @see {@link https://gitlab.gnome.org/GNOME/libxml2/-/blob/v2.15.2/SAX2.c#L2106-2110 | libxml2 2.15.2, SAX2.c, xmlSAX2AttributeNs}
 */
export const isXmlIdCheck = (text: string): boolean =>
  text.startsWith("parser error : xml:id : attribute value ");

/**
 * Read the class of a parser message: none for a warning, `attribute-value` for libxml2's own
 * `xml:id` check of a value ({@link isXmlIdCheck}), `identity` for its check that an ID is held
 * once (`ID … already defined`), and `well-formed` for every other error.
 *
 * @param text - The message.
 * @returns Its class.
 */
const parserClassOf = (text: string): Option.Option<RefusalClass> => {
  if (regex("^\\S+ warning :", "u").test(text)) {
    return Option.none();
  }

  if (isXmlIdCheck(text)) {
    return Option.some("attribute-value");
  }

  return Option.some(
    regex("validity error : ID [\\s\\S]* already defined", "u").test(text)
      ? "identity"
      : "well-formed",
  );
};

/**
 * The structural messages, as libxml2 words them, each with whether it must name an attribute
 * (`undefined` when either may) and its class.
 */
const structuralClasses: readonly (readonly [RegExp, boolean | undefined, RefusalClass])[] = [
  [
    regex.as("No matching global declaration available for the validation root", "u"),
    undefined,
    "vocabulary",
  ],
  [
    regex("^The attribute '[^']+' is required but missing\\.", "u"),
    undefined,
    "attribute-required",
  ],
  [regex("^The attribute '[^']+' is not allowed\\.", "u"), undefined, "attribute-allowed"],
  [regex("^The element is not 'nillable'\\.", "u"), undefined, "attribute-allowed"],
  [regex("demanded by the strict wildcard", "u"), true, "attribute-allowed"],
  [regex("^This element is not expected\\.", "u"), undefined, "content"],
  [regex("^Missing child element\\(s\\)\\.", "u"), undefined, "content"],
  [
    regex("^Character content (?:other than whitespace )?is not allowed", "u"),
    undefined,
    "content",
  ],
  [regex("^Element content is not allowed", "u"), undefined, "content"],
  [regex("demanded by the strict wildcard", "u"), false, "content"],
];

/**
 * Read the class of one of `xmllint`'s messages.
 *
 * @param message - The message.
 * @returns Its class, or none for a warning, which judges nothing.
 */
export const classOfMessage = (message: XsdMessage): Option.Option<RefusalClass> => {
  if (message.source === "parser") {
    return parserClassOf(message.text);
  }

  const { attribute, text } = message;

  const structural = Arr.findFirst(
    structuralClasses,
    ([pattern, wantsAttribute]) =>
      pattern.test(text) &&
      (wantsAttribute === undefined || wantsAttribute === Option.isSome(attribute)),
  );
  if (Option.isSome(structural)) {
    return Option.some(structural.value[2]);
  }

  if (Option.isSome(attribute)) {
    const value = regex("^'(?<value>[^']*)' is not a valid value", "u").exec(text)?.groups.value;

    return Option.some(
      value !== undefined && isNcName(value) && idTypes.test(text) ? "identity" : "attribute-value",
    );
  }

  return Option.some(
    regex("is not a valid value|^\\[facet '", "u").test(text) ? "text-value" : "other",
  );
};

/**
 * What a law refusal is, for the comparison: an XSD rule's class, `beyond` for a law that states a
 * rule beyond the XSDs (a spec reading, a Schematron rule or the information model's prose), or
 * `internal` for a law over the rows' own consistency (keys, mirrors, folds, derived fields), which
 * a document's content can never break and so is always the model's defect.
 */
export type LawClass = RefusalClass | "beyond" | "internal";

/**
 * The class of each law the oracle names a breach by, where the law alone decides it: the laws
 * over the rows' own consistency, which every rule would otherwise misread.
 */
const lawClasses: Partial<Readonly<Record<LawName, LawClass>>> = {
  "AL1 owner": "internal",
  "AL2 count": "internal",
  "AL2 distinct": "internal",
  "AL2 fold": "internal",
  "AL4 open name key": "internal",
  "AL4 open names": "internal",
  "AttributeEntity owner": "internal",
  "E1 derived": "internal",
  "N1 one document node": "internal",
  "N1 sentinel": "internal",
  "N2 key": "internal",
  "N2 mirrors": "internal",
  "N5 first slot": "internal",
  "N5 fold": "internal",
  "Namespace family": "internal",
  "Node key": "internal",
  OpenElementName: "internal",
  "comment arm": "internal",
  "doctype arm": "internal",
  "entityRef arm": "internal",
  "pi arm": "internal",
  "text arm": "internal",
  "ws arm": "internal",
};

/**
 * The class of each rule the oracle and the codec name a refusal by, for a law {@link lawClasses}
 * does not decide. A rule not listed states a law beyond the XSDs.
 */
const ruleClasses: Partial<Readonly<Record<OracleRule, LawClass>>> = {
  admission: "content",
  "ancestry-ban": "content",
  "attribute-admission": "attribute-allowed",
  "attribute-lexical": "attribute-value",
  "body-empty": "content",
  "child-set": "content",
  derived: "internal",
  "document-key": "identity",
  "idref-target": "identity",
  "operator-arity": "content",
  ordering: "content",
  "owner-copy": "content",
  reachability: "internal",
  "reader-refusal": "well-formed",
  "required-attribute": "attribute-required",
  "text-copy": "text-value",
  "union-count": "content",
  "well-formedness": "well-formed",
  "xsi-type": "attribute-value",
};

/**
 * Read the class of one law refusal.
 *
 * @param law - The law it breaks.
 * @param rule - The rule it is named by.
 * @returns Its class.
 */
export const classOfLaw = (law: LawName, rule: OracleRule): LawClass =>
  lawClasses[law] ?? ruleClasses[rule] ?? "beyond";

/**
 * One refusal the law oracle states of a document: the law, the rule it is named by, its class,
 * where it broke and what broke, and, for the one refusal of a judgment the reader, the codec or a
 * fold stopped, which names no node, the namespace of the element it stands on where it names one.
 */
interface LawRefusal {
  readonly class: LawClass;
  readonly detail: string;
  readonly law: string;
  readonly namespace: Option.Option<string>;
  readonly node: string;
  readonly rule: string;
}

/**
 * The law oracle's judgment of one document: its refusals, and whether it
 * `stopped`, because the reader, the codec or a fold refused the document before any law read it,
 * so its one refusal is all it states.
 */
export interface LawJudgment {
  readonly refusals: readonly LawRefusal[];
  readonly stopped: boolean;
}

/**
 * One way the two oracles' judgments of a document differ, each one message of `xmllint`'s or one
 * refusal of the law oracle's, never a class's messages joined:
 *
 * - `xsd-only` ({@link MessageDifference}): `xmllint` refuses the document under a class the law
 *   oracle states no refusal of, in one message, at its line and on its element;
 * - `oracle-only` ({@link RefusalDifference}): the law oracle refuses it under an XSD rule's class
 *   `xmllint` does not;
 * - `beyond`: the law oracle refuses it under a law beyond the XSDs, which only a recorded reading
 *   justifies;
 * - `internal`: a law over the rows' own consistency broke.
 */
export type Difference = MessageDifference | RefusalDifference;

/**
 * One message of `xmllint`'s the law oracle states no refusal of the class of: its class, its line,
 * the element it names, and `detail`, the message as `line N element: text`.
 */
export interface MessageDifference {
  readonly class: RefusalClass;
  readonly detail: string;
  readonly direction: "xsd-only";
  readonly element: Option.Option<string>;
  readonly line: number;
}

/**
 * One refusal of the law oracle's that `xmllint` does not share, or that no XSD rule states: its
 * class, the law and the rule it is named by, the node it broke at (empty for the document or a
 * stopped judgment), the namespace of the element a stopped judgment's refusal stands on, and
 * `detail`, `law at node: what broke`.
 */
export interface RefusalDifference {
  readonly class: LawClass;
  readonly detail: string;
  readonly direction: "beyond" | "internal" | "oracle-only";
  readonly law: string;
  readonly namespace: Option.Option<string>;
  readonly node: string;
  readonly rule: string;
}

/**
 * Write a difference as a report line: its direction, its class, the rule the law oracle names it
 * by (xmllint's side names none), and its detail.
 *
 * @param difference - The difference.
 * @param width - How much of the detail to show.
 * @returns The line.
 */
export const differenceText = (difference: Difference, width: number): string =>
  `${difference.direction} ${difference.class}${difference.direction === "xsd-only" ? "" : ` ${difference.rule}`}: ${difference.detail.slice(0, width)}`;

/**
 * How two judgments of one document compare: whether both accept it, both refuse it, or not, and
 * every {@link Difference}. When the law oracle stopped, its one refusal is compared with
 * `xmllint`'s classes, and what `xmllint` says beyond it is `masked`: the oracle never read it.
 * When `xmllint` met an element its parent's content model did not expect, it assessed nothing
 * below it, so a law refusal of a class other than content inside that element is not a
 * difference either ({@link unassessedBy}).
 */
export interface Comparison {
  readonly differences: readonly Difference[];
  readonly lawClasses: readonly LawClass[];
  readonly masked: readonly RefusalClass[];
  readonly verdicts: "accepted by both" | "refused by both" | "xmllint only" | "laws only";
  readonly xsdClasses: readonly RefusalClass[];
}

/**
 * Write one `xmllint` message as a difference's detail: `line N element: text`.
 *
 * @param message - The message.
 * @returns The detail.
 */
export const messageDetail = (message: XsdMessage): string =>
  `line ${String(message.line)}${message.source === "schema" ? ` ${message.element}` : ""}: ${message.text}`;

/**
 * Whether a message is `xmllint`'s refusal of an element its parent's content model did not expect.
 *
 * @param message - The message.
 * @returns Whether it is.
 */
export const isUnexpected = ({ text }: XsdMessage): boolean =>
  text.startsWith("This element is not expected.");

/**
 * One element of a document: its expanded name as `{namespace}local` (`{}local` in no namespace),
 * and its place as the law oracle writes it (`/kind[at]/…`).
 */
export interface ElementPlace {
  readonly name: string;
  readonly path: string;
}

/**
 * The index a place's last step holds, its `at` among its parent's children.
 *
 * @param step - The step, `kind[at]`.
 * @returns The index, none for a step that writes none.
 */
const stepIndex = (step: string): Option.Option<number> =>
  Option.map(Option.fromNullishOr(regex("\\[(?<at>\\d+)\\]$", "u").exec(step)?.groups.at), Number);

/**
 * The law oracle's nodes `xmllint` assessed nothing at. Where an element's parent's content model
 * does not expect it, XML Schema finds no declaration for it or for any later child of the parent
 * (Part 1, 3.4.4, clause 2.4, and the context-determined declarations of 3.3.4), and libxml2 then
 * assesses none of them nor anything below them: a node at or below an element `xmllint` names
 * unexpected, or at or below a later sibling of it, went unassessed. `xmllint` names the element by
 * its expanded name, so each element of the document of that name counts. A refusal of no node,
 * the document's or a stopped judgment's, names no place, and is read as unassessed wherever
 * `xmllint` found any element unexpected; so is every node where `xmllint` names an unexpected
 * element the document's places hold no element of.
 *
 * @param messages - `xmllint`'s messages.
 * @param elements - The document's elements, by name and place.
 * @returns Whether a node went unassessed.
 */
export const unassessedBy = (
  messages: readonly XsdMessage[],
  elements: readonly ElementPlace[],
): ((node: string) => boolean) => {
  const unexpected = new Set(
    messages
      .filter(isUnexpected)
      .flatMap((message) =>
        (message.source === "schema" ? [message.element] : []).map((name) =>
          name.startsWith("{") ? name : `{}${name}`,
        ),
      ),
  );
  const named = new Set(elements.map(({ name }) => name));
  const starts = elements
    .filter(({ name }) => unexpected.has(name))
    .flatMap(({ path }) => {
      const parent = path.slice(0, path.lastIndexOf("/"));

      return Option.toArray(stepIndex(path.slice(parent.length + 1))).map((at) => ({ at, parent }));
    });
  const unplaced = [...unexpected].some((name) => !named.has(name));

  return (node) =>
    unexpected.size > 0 &&
    (node === "" ||
      unplaced ||
      starts.some(
        ({ at, parent }) =>
          node.startsWith(`${parent}/`) &&
          Option.exists(
            stepIndex(node.slice(parent.length + 1).split("/")[0] ?? ""),
            (index) => index >= at,
          ),
      ));
};

/**
 * Compare `xmllint`'s verdict on a document with the law oracle's judgment of it, class by class,
 * each difference one message or one refusal.
 *
 * @param xsd - `xmllint`'s verdict.
 * @param law - The law oracle's judgment.
 * @param elements - The document's elements, by name and place, which tell where `xmllint`
 *   stopped assessing ({@link unassessedBy}).
 * @returns The comparison.
 */
export const compareJudgments = (
  xsd: XsdVerdict,
  law: LawJudgment,
  elements: readonly ElementPlace[],
): Comparison => {
  const messages = xsd._tag === "Invalid" ? xsd.messages : [];
  const xsdClasses = [
    ...new Set(messages.flatMap((message) => Option.toArray(classOfMessage(message)))),
  ];
  const lawClassesHeld = [...new Set(law.refusals.map(({ class: cls }) => cls))];
  const xsdRefused = xsd._tag === "Invalid";
  const lawRefused = law.refusals.length > 0;
  const unassessed = unassessedBy(messages, elements);
  const differences: Difference[] = [
    ...law.refusals.flatMap((refusal): readonly Difference[] => {
      const difference = {
        class: refusal.class,
        detail: `${refusal.law} at ${refusal.node === "" ? "/" : refusal.node}: ${refusal.detail}`,
        law: refusal.law,
        namespace: refusal.namespace,
        node: refusal.node,
        rule: refusal.rule,
      };

      if (refusal.class === "beyond" || refusal.class === "internal") {
        return [{ ...difference, direction: refusal.class }];
      }

      return xsdClasses.includes(refusal.class) ||
        (refusal.class !== "content" && unassessed(refusal.node))
        ? []
        : [{ ...difference, direction: "oracle-only" }];
    }),
    ...(law.stopped
      ? []
      : messages.flatMap((message): readonly Difference[] =>
          Option.match(classOfMessage(message), {
            onNone: () => [],
            onSome: (cls) =>
              lawClassesHeld.includes(cls)
                ? []
                : [
                    {
                      class: cls,
                      detail: messageDetail(message),
                      direction: "xsd-only",
                      element:
                        message.source === "schema" ? Option.some(message.element) : Option.none(),
                      line: message.line,
                    },
                  ],
          }),
        )),
  ];
  const verdicts = ((): Comparison["verdicts"] => {
    if (xsdRefused && lawRefused) {
      return "refused by both";
    }

    if (xsdRefused) {
      return "xmllint only";
    }

    return lawRefused ? "laws only" : "accepted by both";
  })();

  return {
    differences,
    lawClasses: lawClassesHeld,
    masked: law.stopped ? xsdClasses.filter((cls) => !lawClassesHeld.includes(cls)) : [],
    verdicts,
    xsdClasses,
  };
};
