/**
 * The verdict on a document the database admitted, the one gate between a source and an item a
 * host may redact, restore or render.
 *
 * The database is the only judge of a document's validity (pantry's laws): a host opens only what
 * admission accepted, through `openAdmitted`, and {@link checkAdmitted} judges no rule of QTI's. It
 * reads a document's root first, and leaves unchecked every QTI root but an item, a section, a
 * stimulus and a test, which plate does not deliver, and then what it cannot render: SSML, an
 * XInclude `include`, an unexpanded entity reference. A verdict is the accepted document itself,
 * its `kind` its root's, or {@link Unchecked}. On an item it secures the source before it builds
 * the item. Securing removes every attribute only a wildcard admits, except an author `data-*` that
 * plate does not reserve ({@link isAuthorData}), and passes every URL attribute through `url.ts`,
 * keeping each value in its parsed form or dropping it with a notice beside its element. Its
 * {@link Accepted} is the only item `redact`, `restore` and `<Item>` take. A stimulus is secured
 * and built the same way, since plate delivers it with each item that references it
 * ({@link AcceptedStimulus}), and is marked, as a section is, since plate delivers neither alone.
 * A test is secured the same way and its candidate's test and part rubric blocks built, since
 * `<Rubric>` shows them ({@link AcceptedTest}); it is marked too, since plate delivers no test.
 * {@link checkAdmitted} is a plain function, with no Effect runtime: a document outside admission's
 * contract is a defect, thrown by the builders, never a verdict.
 *
 * @module
 */
import { regex } from "arkregex";
import { Array as Arr, Brand, Option, Result } from "effect";
import { checkIsland, mapContentNodes, mapItemContentNodes } from "#plate/content/modules.ts";
import type { ItemNodesHeld } from "#plate/content/modules.ts";
import {
  attributePath,
  qtiNamespace,
  walk,
  xincludeNamespace,
  xmlNamespace,
} from "#plate/document/source.ts";
import type {
  SourceAttribute,
  SourceChild,
  SourceDocument,
  SourceElement,
  Visit,
} from "#plate/document/source.ts";
import { inadmissible } from "#plate/model/attributes.ts";
import { mapChildNodes } from "#plate/model/interactions.ts";
import { buildItem, buildStimulus, buildTestRubrics } from "#plate/model/item.ts";
import type {
  BodyNode,
  Item,
  Stimulus,
  TestRubrics,
  Unsupported,
  UnsupportedFeature,
} from "#plate/model/item.ts";
import { classifyUrlAt, formatUrl, urlContextOf, urlValueOf } from "#plate/model/url.ts";
import type { PackagePath } from "#plate/model/url.ts";
import { saidSentences } from "#plate/speech/voiced.ts";
import { collapsed } from "@qti-pie/crust/text.ts";
import type { Sentences } from "#plate/speech/voiced.ts";
import {
  attributeName,
  governingTables,
  isAllowance,
  isInstanceAttribute,
} from "#plate/validate/governing.ts";
import type { ContentTable, Tables } from "#plate/validate/governing.ts";
import { isAuthorData } from "#plate/vocabulary.ts";
import { isStrayDetails } from "#plate/document/details.ts";
import type { RootMark } from "#plate/vocabulary.ts";

/**
 * Why a valid document is left unchecked: it holds SSML (reading `ssml-document-is-fragment`),
 * whose validity plate cannot judge, an XInclude `include`, whose inclusion plate neither performs
 * nor judges, an entity reference the reader kept unexpanded, a class of plate's disclosure pair
 * where no lawful pair stands (`plate-details`: `isStrayDetails` in `#plate/document/details.ts`),
 * or a root that is not an item, a section, a stimulus or a test. `path` is the element or
 * attribute at issue.
 */
export interface UncheckedReason {
  readonly path: string;
  readonly reason: "entity" | "plate-details" | "root" | "ssml" | "xinclude";
}

/**
 * The roots plate judges, by their local name in QTI's namespace: an item, a section, a stimulus
 * and a test, each by the kind its accepting verdict carries.
 */
const judgedRoots = {
  "qti-assessment-item": "item",
  "qti-assessment-section": "section",
  "qti-assessment-stimulus": "stimulus",
  "qti-assessment-test": "test",
} as const;

/**
 * The kinds of root {@link checkAdmitted} judges, each the kind of the accepting verdict it gives.
 */
type JudgedKind = (typeof judgedRoots)[keyof typeof judgedRoots];

/**
 * The other QTI 3 roots, which plate leaves unchecked whatever they hold, by their local name in
 * QTI's namespace: an outcome declaration and response processing, which plate never delivers. A
 * document plate opens has one of the six: the database admitted it, and a root outside QTI's
 * namespace, or a QTI element other than the six at the root, is no document a host opens, a
 * defect thrown (`InadmissibleDocument`).
 */
const uncheckedRoots: ReadonlySet<string> = new Set([
  "qti-outcome-declaration",
  "qti-response-processing",
]);

/**
 * A document {@link checkAdmitted} left unchecked, never rendered: a root that is no item, section,
 * stimulus or test, its one reason `root`, or content plate cannot render (SSML, an XInclude
 * `include`, an unexpanded entity reference), with every reason, at least one.
 */
export interface Unchecked {
  /**
   * The document's location as the host named it.
   */
  readonly document: PackagePath;
  readonly kind: "unchecked";
  readonly reasons: Arr.NonEmptyReadonlyArray<UncheckedReason>;
}

/**
 * The fields of an accepted item document, which only {@link checkAdmitted} brands.
 */
interface ItemFields {
  /**
   * The document's location as the host named it.
   */
  readonly document: PackagePath;
  /**
   * The item built from the secured source, with each URL notice placed in its body, and as its
   * `unsupported` every feature not rendered, in document order: the item's own, each attribute
   * securing removed, and each URL dropped.
   */
  readonly item: Item;
  readonly kind: "item";
  /**
   * The said sentences of the document as the database holds it, its source before securing
   * (`saidSentences` in `#plate/speech/voiced.ts`), or its QC refusals: the parts the page's
   * read-aloud controls play, each by its key, computed from the source alone, so the page and the
   * voicing job read the same sentences at the same paths.
   */
  readonly said: Sentences;
}

/**
 * An item document {@link checkAdmitted} accepted, the only item `redact`, `restore`, `solution`,
 * `startingResponses` and `<Item>` take.
 *
 * The brand exists only in the type, so a hand-built {@link Item}, or any object built by hand,
 * does not type-check where an `Accepted` is expected: {@link checkAdmitted} is the one
 * constructor a host reaches, through `openAdmitted`. A test reaches one through it too
 * (`#plate/test/admitted.ts`), or, for an item no document holds, through the one named test seam
 * {@link acceptForTest}, which no published entry exports (`#plate/test/boundary.ts`).
 */
export type Accepted = Brand.Branded<ItemFields, "Accepted">;

/**
 * The brand's constructor, kept to this module.
 */
const accept = Brand.nominal<Accepted>();

/**
 * What plate holds of a section document it accepts: valid, and never delivered, so its root's mark
 * alone.
 */
interface SectionFields {
  /**
   * The document's location as the host named it.
   */
  readonly document: PackagePath;
  readonly kind: "section";
  /**
   * Every feature not delivered: the root's mark, `root:qti-assessment-section`, at the root's
   * path, alone.
   */
  readonly unsupported: readonly UnsupportedFeature[];
}

/**
 * A section document {@link checkAdmitted} accepted, which only it constructs.
 */
export type AcceptedSection = Brand.Branded<SectionFields, "AcceptedSection">;

/**
 * The brand's constructor, kept to this module.
 */
const acceptSection = Brand.nominal<AcceptedSection>();

/**
 * The fields of an accepted stimulus document, which only {@link checkAdmitted} brands.
 */
interface StimulusFields {
  /**
   * The document's location as the host named it.
   */
  readonly document: PackagePath;
  readonly kind: "stimulus";
  /**
   * The said sentences of the stimulus as the database holds it, or its QC refusals, as an item's
   * ({@link ItemFields}).
   */
  readonly said: Sentences;
  /**
   * The stimulus built from the secured source (`buildStimulus` in `#plate/model/item.ts`), with
   * each URL notice placed in its body, and as its `unsupported` every feature not delivered, in
   * document order: the root's mark, `root:qti-assessment-stimulus`, first, since plate delivers a
   * stimulus only with an item that references it, never alone; then the stimulus's own marks and
   * notices, each attribute securing removed, and each URL dropped.
   */
  readonly stimulus: Stimulus;
}

/**
 * A stimulus document {@link checkAdmitted} accepted: secured as an item is and built, the only
 * stimulus `<Item>` delivers beside an item that references it. The brand exists only in the type,
 * so a hand-built {@link Stimulus} does not type-check where one is expected.
 */
export type AcceptedStimulus = Brand.Branded<StimulusFields, "AcceptedStimulus">;

/**
 * The brand's constructor, kept to this module.
 */
const acceptStimulus = Brand.nominal<AcceptedStimulus>();

/**
 * The fields of an accepted test document, which only {@link checkAdmitted} brands.
 */
interface TestFields {
  /**
   * The document's location as the host named it.
   */
  readonly document: PackagePath;
  readonly kind: "test";
  /**
   * The said sentences of the test's candidate rubric blocks as the database holds the document,
   * its source before securing (`saidSentences` in `#plate/speech/voiced.ts`), or its QC refusals:
   * the parts `<Rubric>`'s read-aloud controls play, as an item's {@link ItemFields.said} are, at
   * the same paths the publish law reads.
   */
  readonly said: Sentences;
  /**
   * The test's rubrics built from the secured source (`buildTestRubrics` in
   * `#plate/model/item.ts`): the candidate's rubric blocks of the test and of each part, each URL
   * notice placed in its block's content, and as its `unsupported` every feature not delivered, in
   * document order: the root's mark, `root:qti-assessment-test`, first, since plate delivers no
   * test, only the rubric blocks `<Rubric>` shows; then the blocks' own marks and notices, each
   * attribute securing removed, and each URL dropped.
   */
  readonly test: TestRubrics;
}

/**
 * A test document {@link checkAdmitted} accepted: secured as an item is, its candidate's test and
 * part rubric blocks built, the only test `<Rubric>` shows. The brand exists only in the type, so
 * a hand-built {@link TestRubrics} does not type-check where one is expected.
 */
export type AcceptedTest = Brand.Branded<TestFields, "AcceptedTest">;

/**
 * The brand's constructor, kept to this module.
 */
const acceptTest = Brand.nominal<AcceptedTest>();

/**
 * The verdict on a document, by `kind`: {@link Unchecked}, a document plate does not render, or the
 * accepted document itself, an {@link Accepted} item, an {@link AcceptedSection}, an
 * {@link AcceptedStimulus} or an {@link AcceptedTest}, so `kind` narrows a verdict to the document
 * it accepts.
 *
 * Whether plate renders or delivers all of an accepted document is no second field beside it: its
 * {@link unsupportedFeatures} name what it does not, and a section, a stimulus and a test always
 * carry their root's mark, since plate delivers none of them alone. There is no refused verdict: a
 * document plate opens was admitted by the database, the only judge of its validity, so a state
 * outside admission's contract is a defect thrown, never a verdict.
 */
export type Verdict = Accepted | AcceptedSection | AcceptedStimulus | AcceptedTest | Unchecked;

/**
 * A source with its attributes secured, and what securing it removed.
 */
interface Secured {
  /**
   * The features of each URL dropped, keyed by its element's path, in document order, each once.
   */
  readonly drops: ReadonlyMap<string, readonly string[]>;
  /**
   * Each attribute securing removed, as a mark at its element's path.
   */
  readonly marks: readonly UnsupportedFeature[];
  readonly source: SourceDocument;
}

/**
 * The elements whose children are fallback content a browser does not show while it plays or
 * shows the element itself.
 */
const mediaElements: ReadonlySet<string> = new Set(["audio", "picture", "video"]);

/**
 * The elements whose notices are placed after their enclosing media element, never inside it.
 */
const mediaSources: ReadonlySet<string> = new Set(["source", "track"]);

/**
 * Report whether an attribute is `xml:lang` or `xml:base`, which securing keeps on any element
 * beyond XML Schema's allowances.
 *
 * @param attribute The attribute.
 * @returns Whether it is one of the two.
 */
const isLangOrBase = (attribute: SourceAttribute): boolean =>
  attribute.namespace === xmlNamespace &&
  (attribute.local === "lang" || attribute.local === "base");

/**
 * Report whether an attribute is one securing keeps on any element without its table naming it: XML
 * Schema's allowances ({@link isAllowance}: a namespace declaration, `xsi:schemaLocation` or
 * `xsi:noNamespaceSchemaLocation`), `xsi:type` and `xsi:nil` ({@link isInstanceAttribute}), and,
 * beyond those, `xml:lang` and `xml:base` ({@link isLangOrBase}).
 *
 * The database judges `xsi:type` and `xsi:nil` on every element XML Schema assesses (reading
 * `xsi-attributes`), so a valid `xsi:type` is kept, never marked.
 *
 * @param attribute The attribute.
 * @returns Whether it is an allowance.
 */
const isKeptEverywhere = (attribute: SourceAttribute): boolean =>
  isAllowance(attribute) || isInstanceAttribute(attribute) || isLangOrBase(attribute);

/**
 * Report whether an element's table declares an attribute by its exact namespace and local name
 * (the tables hold no prohibited declaration).
 *
 * @param table The table that governs the element.
 * @param namespace The attribute's namespace, `""` for none.
 * @param local The attribute's local name.
 * @returns Whether the table declares it.
 */
const declares = (table: ContentTable, namespace: string, local: string): boolean =>
  table.attributes.some(
    (declaration) => declaration.namespace === namespace && declaration.local === local,
  );

/**
 * The one element whose specification carries its own properties in wildcard-admitted attributes: a
 * `qti-portable-custom-interaction`'s `data-*` attributes are the `properties` its host passes the
 * interaction's module, "all of the key/value pairs from the data- attributes set on the
 * qti-portable-custom-interaction", named as HTML's `dataset` names them (the implementation
 * guide's PCI configuration object). So securing keeps every one there, the names plate reserves
 * among them: they reach the module's properties, never plate's own markers.
 */
const propertiesElement = "qti-portable-custom-interaction";

/**
 * Report whether an attribute is one of the properties {@link propertiesElement} carries in
 * `data-*`, which securing keeps on that element whatever its name.
 *
 * @param local The element's local name.
 * @param attribute The attribute.
 * @returns Whether it is a `data-*` attribute in no namespace on that element.
 */
const isProperty = (local: string, attribute: SourceAttribute): boolean =>
  local === propertiesElement && attribute.namespace === "" && attribute.local.startsWith("data-");

/**
 * Report whether securing keeps an attribute of a QTI-namespace element.
 *
 * It keeps an allowance, an attribute the table that governs the element declares by name, and an
 * author `data-*` ({@link isAuthorData}): a name in the reading's form that plate does not reserve,
 * on any element a wildcard lets carry one. A reserved name the XSD does not declare (`data-slot`,
 * `data-mode`, anything under `data-qti-` but the shared vocabulary's `data-qti-aria-*` and
 * `data-qti-a11y-content-role`, reading `shared-vocabulary-data-attributes`) is removed and marked,
 * so an author's attribute never reaches plate's own marker; `data-ssml`, `data-qti-suppress-tts`
 * and `data-catalog-idref` are the XSD's own, and the table keeps them first. On a
 * `qti-portable-custom-interaction` every `data-*` is kept, reserved or not, as one of its
 * properties ({@link isProperty}). Reading `aria-keyshorts` admits `aria-keyshorts` alone where the
 * table declares it (the empty elements, information model §7.1.44), so an `aria-keyshortcuts`
 * there is removed as any undeclared name is. Names compare exactly, as XML's do.
 *
 * @param local The element's local name.
 * @param table The table that governs the element, none when no declaration governs it, as in
 *   wildcard content the governing walk passes over.
 * @param attribute The attribute.
 * @returns Whether it stays; any other attribute was admitted only by a wildcard.
 */
const isKept = (
  local: string,
  table: Option.Option<ContentTable>,
  attribute: SourceAttribute,
): boolean =>
  isKeptEverywhere(attribute) ||
  (attribute.namespace === "" && isAuthorData(attribute.local)) ||
  isProperty(local, attribute) ||
  Option.exists(table, (declared) => declares(declared, attribute.namespace, attribute.local));

/**
 * Secure one element's attributes: remove each one only a wildcard admits from a QTI-namespace
 * element, and pass each URL attribute of every element through `url.ts`, its value read under its
 * type's whiteSpace facet (`urlValueOf`), which resolves a package path against the `xml:base` in
 * scope or else the document's location (reading `file-references`).
 *
 * A QTI-namespace element is read by the table that governs it ({@link governingTables}): a valid
 * `xsi:type`'s type, or the declaration that admitted it, a local one included, so an attribute
 * that type or declaration declares is kept. One the walk passed over in wildcard content, which no
 * declaration governs, has no table, so only what {@link isKept} keeps on every element stays. An
 * element of another namespace keeps its attributes here, and no foreign attribute reaches the
 * page: a MathML element is a content module whose writer writes only its own allow-list
 * (`#plate/content/mathml-attributes.ts`), and any other element reaches the page only as a
 * notice, its attributes gone (`#plate/model/body.ts`).
 *
 * @param location The document's location as the host named it.
 * @param bases The `xml:base` values in scope at the element, its own included, outermost first,
 *   which its URLs resolve against (`classifyUrlAt`), each kept one written back relative to the
 *   document's own directory, the base the server shell resolves against.
 * @param visit The element's visit.
 * @param governing The table that governs each governed element ({@link governingTables}).
 * @param marks Where securing's marks are collected.
 * @param drops Where each dropped URL's feature is collected, by element path.
 * @returns The attributes that stay, each kept URL in its parsed form: the element's own array
 *   when every attribute stays as written.
 */
const secureAttributes = (
  location: PackagePath,
  bases: readonly string[],
  visit: Visit,
  governing: ReadonlyMap<SourceElement, ContentTable>,
  marks: UnsupportedFeature[],
  drops: Map<string, string[]>,
): readonly SourceAttribute[] => {
  const { element, path } = visit;
  const table = Option.fromUndefinedOr(governing.get(element));
  const kept: SourceAttribute[] = [];
  for (const attribute of element.attributes) {
    if (element.namespace === qtiNamespace && !isKept(element.local, table, attribute)) {
      marks.push({ feature: `attribute:${attributeName(attribute)}`, path, shown: "mark" });
      continue;
    }

    const context = urlContextOf(element, attribute);
    if (Option.isNone(context)) {
      kept.push(attribute);
      continue;
    }

    const url = classifyUrlAt(
      location,
      bases,
      context.value,
      urlValueOf(element, attribute, attribute.value),
    );
    if (url.kind === "dropped") {
      const features = drops.get(path) ?? [];
      if (!features.includes(url.feature)) {
        drops.set(path, [...features, url.feature]);
      }
    } else {
      const formatted = formatUrl(url);
      kept.push(formatted === attribute.value ? attribute : { ...attribute, value: formatted });
    }
  }

  return kept.length === element.attributes.length &&
    kept.every((attribute, index) => attribute === element.attributes[index])
    ? element.attributes
    : kept;
};

/**
 * Secure a source before the item is built from it.
 *
 * Each element is rebuilt after its descendants, from the walk in reverse, so the work needs no
 * call stack however deep the document; only an element whose attributes changed, or one of whose
 * element children was rebuilt, is rebuilt and recorded as replaced, so securing copies only the
 * elements on the way to a change, and an element with no replacement stays as it is. Element
 * paths do not change: they depend only on element names and their order.
 *
 * Each element is secured by the table that governs it ({@link governingTables}): the type a valid
 * `xsi:type` names, or else the declaration that admitted it, which for a name declared in several
 * places is the one its context holds and not the name's global one. The walk is made once per
 * document and tables.
 *
 * @param source A document the database admitted, that
 *   plate can judge.
 * @param visits The document's walk ({@link walk}), in document order.
 * @param tables The tables it was checked against.
 * @returns The secured source, securing's marks and the dropped URLs.
 */
const secure = (source: SourceDocument, visits: readonly Visit[], tables: Tables): Secured => {
  const marks: UnsupportedFeature[] = [];
  const drops = new Map<string, string[]>();
  const governing = governingTables(source, tables);
  /**
   * The `xml:base` values in scope at each element, its own included, outermost first: visits come
   * in document order, so a parent's are known before its children's.
   */
  const basesAt = new Map<SourceElement, readonly string[]>();
  const secured = visits.map((visit) => {
    const above = Option.match(visit.parent, {
      onNone: (): readonly string[] => [],
      onSome: (parent) => basesAt.get(parent) ?? [],
    });
    const own = visit.element.attributes.find(
      (attribute) => attribute.namespace === xmlNamespace && attribute.local === "base",
    );
    const bases = own === undefined ? above : [...above, collapsed(own.value)];
    basesAt.set(visit.element, bases);

    return {
      attributes: secureAttributes(source.location, bases, visit, governing, marks, drops),
      element: visit.element,
    };
  });
  const replaced = new Map<SourceElement, SourceElement>();
  for (const { attributes, element } of secured.toReversed()) {
    if (
      attributes !== element.attributes ||
      element.children.some((child) => child.kind === "element" && replaced.has(child))
    ) {
      replaced.set(element, {
        ...element,
        attributes,
        children: element.children.map((child): SourceChild =>
          child.kind === "element" ? (replaced.get(child) ?? child) : child,
        ),
      });
    }
  }

  return {
    drops,
    marks,
    source: { location: source.location, root: replaced.get(source.root) ?? source.root },
  };
};

/**
 * The body nodes a placement gives back, and the notices that move up to the enclosing media
 * element.
 */
interface Placed {
  readonly lifted: readonly Unsupported[];
  readonly nodes: readonly BodyNode[];
}

/**
 * Report whether a body element holds nothing a reader sees: no element, and no text but XML
 * whitespace.
 *
 * @param children The element's children.
 * @returns Whether they are empty to the eye.
 */
const isBare = (children: readonly BodyNode[]): boolean =>
  children.every((child) => child.kind === "text" && regex("^[ \t\r\n]*$", "u").test(child.text));

/**
 * Construct the notices of the URLs dropped from one element, and note that they were placed.
 *
 * @param drops The dropped URLs' features, by element path.
 * @param placed The paths whose notices are in the body.
 * @param path The element's path.
 * @returns One notice per feature, in order.
 */
const noticesAt = (
  drops: ReadonlyMap<string, readonly string[]>,
  placed: Set<string>,
  path: string,
): readonly Unsupported[] => {
  const features = drops.get(path) ?? [];
  if (features.length > 0) {
    placed.add(path);
  }

  return features.map((feature) => ({ feature, kind: "unsupported", path }));
};

/**
 * Place the URL notices among a list of body nodes and inside them, a content module's nodes
 * included (a rubric block's content, an `annotation-xml`'s).
 *
 * A notice follows its element as its next sibling. A link the drop leaves bare, with no element
 * and no text, is replaced by its notice. A `source` or `track` inside an `audio`, `picture` or
 * `video` lifts its notice to just after that media element, where a reader sees it; inside, it
 * would be fallback content, which a browser hides while it plays. No media element holds another:
 * the ASI XSD gives `audio` and `video` only `source` and `track` children, and `picture` only
 * `source` and `img`, so the database refuses an `audio` inside a `video`.
 *
 * A node whose subtree places nothing is given back as it is, and a list none of whose nodes
 * changes is the list itself, so a body with no drop is shared whole.
 *
 * @param nodes The nodes.
 * @param drops The dropped URLs' features, by element path.
 * @param placed The paths whose notices are in the body, added to as they are placed.
 * @param inMedia Whether a media element encloses the nodes.
 * @returns The nodes with their notices, and the notices lifted out of them.
 */
const placeNodes = (
  nodes: readonly BodyNode[],
  drops: ReadonlyMap<string, readonly string[]>,
  placed: Set<string>,
  inMedia: boolean,
): Placed => {
  /**
   * Place the notices inside every list of body nodes a node that is no element holds, an
   * interaction's regions, a block's content or a content module's nodes, collecting what they
   * lift: the node itself where no list changes.
   *
   * @param node The node.
   * @returns The node with its lists placed, and the notices lifted out of them.
   */
  const placeWithin = (node: Exclude<BodyNode, { readonly kind: "element" }>): Placed => {
    const lifted: Unsupported[] = [];
    /**
     * The lists that placing changed, a list only when its nodes are not the list it was handed.
     */
    const changed: (readonly BodyNode[])[] = [];
    const map = (children: readonly BodyNode[]): readonly BodyNode[] => {
      const inner = placeNodes(children, drops, placed, inMedia);
      for (const each of inner.lifted) {
        lifted.push(each);
      }

      if (inner.nodes !== children) {
        changed.push(inner.nodes);
      }

      return inner.nodes;
    };
    const rebuilt = node.kind === "content" ? mapContentNodes(node, map) : mapChildNodes(node, map);

    return { lifted, nodes: [changed.length > 0 ? rebuilt : node] };
  };

  /**
   * Place the URL notices of one of the nodes and of its subtree.
   *
   * @param node The node.
   * @returns The node and its notices, and the notices lifted out of it.
   */
  const placeNode = (node: BodyNode): Placed => {
    if (node.kind === "element") {
      const media = mediaElements.has(node.tag);
      const inner = placeNodes(node.children, drops, placed, inMedia || media);
      const element: BodyNode =
        inner.nodes === node.children ? node : { ...node, children: inner.nodes };
      const own = noticesAt(drops, placed, node.path);
      if (media) {
        return { lifted: [], nodes: [element, ...own, ...inner.lifted] };
      }

      if (inMedia && mediaSources.has(node.tag)) {
        return { lifted: [...inner.lifted, ...own], nodes: [element] };
      }

      if (node.tag === "a" && own.length > 0 && isBare(node.children)) {
        return { lifted: inner.lifted, nodes: own };
      }

      return { lifted: inner.lifted, nodes: own.length === 0 ? [element] : [element, ...own] };
    }

    return placeWithin(node);
  };

  const results = nodes.map(placeNode);
  const unchanged = results.every(
    (result, index) =>
      result.lifted.length === 0 && result.nodes.length === 1 && result.nodes[0] === nodes[index],
  );

  return unchanged
    ? { lifted: [], nodes }
    : {
        lifted: results.flatMap((result) => result.lifted),
        nodes: results.flatMap((result) => result.nodes),
      };
};

/**
 * Place the URL notices in a list of body nodes that stands alone, a body, a modal feedback's
 * content, a test rubric block's or a catalog card's: the notices lifted to its end. With no URL
 * dropped, the list itself.
 *
 * @param nodes The nodes.
 * @param drops The dropped URLs' features, by element path.
 * @param placed The paths whose notices are in the body, added to as they are placed.
 * @returns The nodes with their notices.
 */
const placeIn = (
  nodes: readonly BodyNode[],
  drops: ReadonlyMap<string, readonly string[]>,
  placed: Set<string>,
): readonly BodyNode[] => {
  if (drops.size === 0) {
    return nodes;
  }

  const result = placeNodes(nodes, drops, placed, false);

  return result.lifted.length === 0 ? result.nodes : [...result.nodes, ...result.lifted];
};

/**
 * Place the URL notices in a document's catalogs, each card's content ({@link placeIn}): a
 * stimulus's or a test's, which holds no item content but its catalogs.
 *
 * @param content The document's catalogs.
 * @param drops The dropped URLs' features, by element path.
 * @param placed The paths whose notices are placed, added to as they are placed.
 * @returns The catalogs with their notices.
 */
const placedCatalogs = (
  content: Pick<ItemNodesHeld, "qti-catalog-info">,
  drops: ReadonlyMap<string, readonly string[]>,
  placed: Set<string>,
): Pick<ItemNodesHeld, "qti-catalog-info"> => ({
  "qti-catalog-info": mapItemContentNodes(
    {
      "qti-assessment-stimulus-ref": [],
      "qti-catalog-info": content["qti-catalog-info"],
      "qti-companion-materials-info": [],
    },
    (nodes) => placeIn(nodes, drops, placed),
  )["qti-catalog-info"],
});

/**
 * Put every unsupported feature of an accepted document in document order, each once per feature
 * and path.
 *
 * @param entries The item's own features, then securing's marks, then the dropped URLs'.
 * @param visits The document's walk, which gives each element's order; securing keeps every
 *   element and its path, so the walk of the source before securing serves. Only the features'
 *   own paths are indexed, and only when there are two or more features to order: hashing a path
 *   reads every character of it, so indexing costs a pass over the whole document's paths.
 * @returns The features ordered by their element, keeping the given order within one element.
 */
const inDocumentOrder = (
  entries: readonly UnsupportedFeature[],
  visits: readonly Visit[],
): readonly UnsupportedFeature[] => {
  const seen = new Set<string>();
  const unique = entries.filter((entry) => {
    const key = `${entry.feature}\n${entry.path}`;
    const fresh = !seen.has(key);
    seen.add(key);

    return fresh;
  });
  if (unique.length < 2) {
    return unique;
  }

  const paths = new Set(unique.map((entry) => entry.path));
  const order = new Map<string, number>();
  for (const [index, visit] of visits.entries()) {
    if (paths.has(visit.path)) {
      order.set(visit.path, index);
    }
  }

  return unique.toSorted((a, b) => (order.get(a.path) ?? 0) - (order.get(b.path) ?? 0));
};

/**
 * Give the features of the URLs securing dropped, each a notice where its element's notice was
 * placed in what the page shows, and a mark otherwise.
 *
 * @param secured The secured source and what securing it removed.
 * @param placed The paths whose notices were placed.
 * @returns The features, by element in the order securing met them.
 */
const droppedFeatures = (
  secured: Secured,
  placed: ReadonlySet<string>,
): readonly UnsupportedFeature[] =>
  Array.from(secured.drops, ([path, features]) =>
    features.map((feature): UnsupportedFeature => ({
      feature,
      path,
      shown: placed.has(path) ? "notice" : "mark",
    })),
  ).flat();

/**
 * Give the item its URL notices and the accepted document's unsupported features.
 *
 * A dropped URL whose element the body, a modal feedback's content, a content module's nodes (a
 * rubric block's, an `annotation-xml`'s) or a catalog card's content holds is a notice beside it.
 * One inside a part the page already shows as a notice, or outside all of them, has no place to
 * show, so it is a mark.
 *
 * @param built The item built from the secured source.
 * @param secured The secured source and what securing it removed.
 * @param visits The walk of the source before securing, whose paths are the secured source's.
 * @returns The item with its notices placed and every unsupported feature listed.
 */
const complete = (built: Item, secured: Secured, visits: readonly Visit[]): Item => {
  const placed = new Set<string>();
  const body = placeIn(built.body, secured.drops, placed);
  const modalFeedback = built.modalFeedback.map((feedback) => ({
    ...feedback,
    content: placeIn(feedback.content, secured.drops, placed),
  }));
  const content = mapItemContentNodes(built.content, (nodes) =>
    placeIn(nodes, secured.drops, placed),
  );

  return {
    ...built,
    body,
    content,
    modalFeedback,
    unsupported: inDocumentOrder(
      [...built.unsupported, ...secured.marks, ...droppedFeatures(secured, placed)],
      visits,
    ),
  };
};

/**
 * Collect every reason plate cannot judge a document whose root it judges, in document order: each
 * island of a namespace outside QTI's, an element whose parent is outside its namespace, as
 * `checkIsland` in `#plate/content/modules.ts` judges it (an SSML island leaves the document
 * unchecked), each XInclude element whose parent is outside its namespace, each attribute whose
 * value holds an unexpanded entity reference, each element with one among its children, and each
 * element that carries a class of plate's disclosure pair where the reader found no lawful pair
 * (`isStrayDetails` in `#plate/document/details.ts`), which plate refuses to render rather than
 * show the fold open or guess its summary.
 *
 * An XInclude `include` is a reason in every root, a section's as an item's: an included fragment
 * is judged in place, as its merged document holds it (reading `fragment-placement`), and plate
 * never fetches the fragment, so it can judge neither the fragment nor the document that places it.
 * An include with an external `href`, which reading `include-target` ("An include names a document
 * of its package or a resource outside it") admits, is only a reason here. One with an `xpointer`
 * or with a `parse` other than `xml` never reaches here: admission refuses it (reading
 * `inclusion-cycles`, "an included fragment is read in place, as XML, with no `xpointer`").
 *
 * @param visits The walk of an item, a section, a stimulus or a test.
 * @returns The reasons, empty when plate can judge all of it.
 */
const uncheckedReasons = (visits: readonly Visit[]): readonly UncheckedReason[] => {
  const reasons: UncheckedReason[] = [];
  for (const { element, parent, path } of visits) {
    /**
     * Report whether the element starts an island of a namespace: it is in that namespace and its
     * parent, if any, is not.
     *
     * @param namespace The island's namespace.
     * @returns Whether the element is the island's outermost element.
     */
    const island = (namespace: string): boolean =>
      element.namespace === namespace &&
      !Option.exists(parent, (container) => container.namespace === namespace);
    if (element.namespace !== qtiNamespace && island(element.namespace)) {
      for (const each of checkIsland(element, path)) {
        reasons.push(each);
      }
    }

    if (island(xincludeNamespace)) {
      reasons.push({ path, reason: "xinclude" });
    }

    for (const attribute of element.attributes) {
      if (attribute.references.length > 0) {
        reasons.push({ path: attributePath(path, attribute), reason: "entity" });
      }
    }

    if (element.children.some((child) => child.kind === "entity")) {
      reasons.push({ path, reason: "entity" });
    }

    if (isStrayDetails(element)) {
      reasons.push({ path, reason: "plate-details" });
    }
  }

  return reasons;
};

/**
 * Each root plate judges, by its local name in QTI's namespace ({@link judgedRoots}).
 */
const judgedKinds: ReadonlyMap<string, JudgedKind> = new Map(Object.entries(judgedRoots));

/**
 * Give the kind of a document's root where plate judges it, or else the verdict on the document: a
 * QTI root other than an item, a section, a stimulus or a test (an outcome declaration, response
 * processing) is {@link Unchecked}, its one reason `root` at the root's path, so plate never
 * renders it.
 *
 * @param source The document.
 * @returns The root's kind, or the verdict on a root plate does not judge.
 * @throws {InadmissibleDocument} When the root is none of QTI's six: outside QTI's namespace, or a
 *   QTI element no document is rooted in, which no host opens.
 */
const judgedKind = (source: SourceDocument): Result.Result<JudgedKind, Unchecked> => {
  const { local, namespace } = source.root;
  const judged = namespace === qtiNamespace ? judgedKinds.get(local) : undefined;
  if (judged !== undefined) {
    return Result.succeed(judged);
  }

  if (namespace !== qtiNamespace || !uncheckedRoots.has(local)) {
    return inadmissible({ document: source }, "a root that is no QTI 3 root", local, {
      element: local,
      namespace,
    });
  }

  return Result.fail({
    document: source.location,
    kind: "unchecked",
    reasons: [{ path: local, reason: "root" }],
  });
};

/**
 * Give the mark of a root plate accepts and never delivers alone, at the root's path.
 *
 * @param source The section, stimulus or test document.
 * @param mark The root's mark.
 * @returns The mark.
 */
const rootMarkOf = (source: SourceDocument, mark: RootMark): UnsupportedFeature => ({
  feature: mark,
  path: source.root.local,
  shown: "mark",
});

/**
 * Accept a section document, marked as plate never delivers it.
 *
 * @param source A section document the database admitted.
 * @returns The accepted section.
 */
const checkSection = (source: SourceDocument): AcceptedSection =>
  acceptSection({
    document: source.location,
    kind: "section",
    unsupported: [rootMarkOf(source, "root:qti-assessment-section")],
  });

/**
 * A document the database admitted, as the item model reads it. The database is the only judge of
 * a document's validity (pantry's laws), so a document reaches plate only once admission accepted
 * it; this brand is minted here alone, on the path {@link checkAdmitted} takes, so `buildItem` and
 * `buildStimulus` read only admitted documents, whose structure the XSD holds.
 */
export type AdmittedDocument = SourceDocument & Brand.Brand<"AdmittedDocument">;

/**
 * Mint an {@link AdmittedDocument}.
 */
const admittedDocument = Brand.nominal<AdmittedDocument>();

/**
 * Accept an item the database admitted and plate can judge: secure it, build it, and accept it.
 *
 * @param source The item.
 * @param visits The item's walk ({@link walk}).
 * @param tables The ASI XSD's tables securing reads.
 * @returns The accepted item.
 */
const checkItem = (source: SourceDocument, visits: readonly Visit[], tables: Tables): Accepted => {
  const secured = secure(source, visits, tables);

  return accept({
    document: source.location,
    item: complete(buildItem(admittedDocument(secured.source)), secured, visits),
    kind: "item",
    said: saidSentences(source),
  });
};

/**
 * Accept a stimulus the database admitted and plate can judge: secure it as an item is, build it,
 * place the notices of its dropped URLs in its body, and accept it, its root's mark first among
 * its unsupported features ({@link StimulusFields}).
 *
 * @param source The stimulus.
 * @param visits The stimulus's walk ({@link walk}).
 * @param tables The ASI XSD's tables securing reads.
 * @returns The accepted stimulus.
 */
const checkStimulus = (
  source: SourceDocument,
  visits: readonly Visit[],
  tables: Tables,
): AcceptedStimulus => {
  const secured = secure(source, visits, tables);
  const built = buildStimulus(admittedDocument(secured.source));
  const placed = new Set<string>();
  const body = placeIn(built.body, secured.drops, placed);

  return acceptStimulus({
    document: source.location,
    kind: "stimulus",
    said: saidSentences(source),
    stimulus: {
      ...built,
      body,
      content: placedCatalogs(built.content, secured.drops, placed),
      unsupported: inDocumentOrder(
        [
          rootMarkOf(source, "root:qti-assessment-stimulus"),
          ...built.unsupported,
          ...secured.marks,
          ...droppedFeatures(secured, placed),
        ],
        visits,
      ),
    },
  });
};

/**
 * Accept a test the database admitted and plate can judge: secure it as an item is, build its
 * candidate's test and part rubric blocks, place the notices of their dropped URLs in their
 * content, and accept it, its root's mark first among its unsupported features
 * ({@link TestFields}).
 *
 * @param source The test.
 * @param visits The test's walk ({@link walk}).
 * @param tables The ASI XSD's tables securing reads.
 * @returns The accepted test.
 */
const checkTest = (
  source: SourceDocument,
  visits: readonly Visit[],
  tables: Tables,
): AcceptedTest => {
  const secured = secure(source, visits, tables);
  const built = buildTestRubrics(admittedDocument(secured.source));
  const placed = new Set<string>();
  const rubrics = built.rubrics.map((rubric) => ({
    ...rubric,
    blocks: Arr.map(rubric.blocks, (block) => ({
      ...block,
      node: { ...block.node, content: placeIn(block.node.content, secured.drops, placed) },
    })),
  }));

  return acceptTest({
    document: source.location,
    kind: "test",
    said: saidSentences(source),
    test: {
      ...built,
      content: placedCatalogs(built.content, secured.drops, placed),
      rubrics,
      unsupported: inDocumentOrder(
        [
          rootMarkOf(source, "root:qti-assessment-test"),
          ...built.unsupported,
          ...secured.marks,
          ...droppedFeatures(secured, placed),
        ],
        visits,
      ),
    },
  });
};

/**
 * Give the verdict on an item, a section, a stimulus or a test, once its root is judged: it is
 * {@link Unchecked} for any of {@link uncheckedReasons}, and is otherwise secured, built and
 * accepted by its kind. The document is walked once, here, and the reasons, the securing and the
 * order of the unsupported features all read that walk.
 *
 * @param source The document.
 * @param kind Its root's kind.
 * @param tables The ASI XSD's tables securing reads.
 * @returns The verdict.
 */
const judge = (source: SourceDocument, kind: JudgedKind, tables: Tables): Verdict => {
  const visits = [...walk(source)];
  const reasons = uncheckedReasons(visits);
  if (Arr.isReadonlyArrayNonEmpty(reasons)) {
    return { document: source.location, kind: "unchecked", reasons };
  }

  switch (kind) {
    case "item": {
      return checkItem(source, visits, tables);
    }
    case "section": {
      return checkSection(source);
    }
    case "stimulus": {
      return checkStimulus(source, visits, tables);
    }
    case "test": {
      return checkTest(source, visits, tables);
    }
  }
};

/**
 * Give the verdict on a document the database admitted, in order:
 *
 * 1. Its root: a QTI root other than an item, a section, a stimulus or a test is {@link Unchecked},
 *    its one reason `root` at the root's path. plate never renders such a document.
 * 2. What plate cannot render (SSML, an XInclude `include`, an unexpanded entity reference, a
 *    malformed pair of plate's disclosure vocabulary) leaves the document {@link Unchecked}.
 * 3. An item, a stimulus and a test are secured through the tables and built, a test's candidate
 *    rubric blocks alone; a section is marked alone.
 *
 * It runs no rule of QTI's: the database judged the document before any host serves it, so never
 * give it a document from anywhere else.
 *
 * @param source The document, as the reader adapter built it.
 * @param tables The ASI XSD's tables securing reads.
 * @returns The verdict: the accepted document, or {@link Unchecked} for what plate does not render.
 * @throws {InadmissibleDocument} When the document is outside admission's contract, a defect: a
 *   root outside QTI's namespace among them.
 */
export const checkAdmitted = (source: SourceDocument, tables: Tables): Verdict =>
  Result.match(judgedKind(source), {
    onFailure: (unchecked): Verdict => unchecked,
    onSuccess: (kind) => judge(source, kind, tables),
  });

/**
 * Construct an {@link Accepted} from a hand-built item: the one named seam through which tests
 * reach `redact` and `startingResponses` with an item no document holds. Nothing outside a test
 * calls it, and no published entry exports it (`#plate/test/boundary.ts`); it secures nothing, so
 * it must never take an item a host built from untrusted content. With no source it has no said
 * sentence, so its page draws no read-aloud control.
 *
 * @param item The hand-built item.
 * @returns The item accepted as it is, with its own unsupported features.
 */
export const acceptForTest = (item: Item): Accepted =>
  accept({ document: item.document, item, kind: "item", said: { ok: true, sentences: [] } });

/**
 * Read the accepted item out of a verdict.
 *
 * @param verdict The verdict, as {@link checkAdmitted} gave it.
 * @returns The verdict itself when it accepts an item, none otherwise.
 */
export const acceptedItem = (verdict: Verdict): Option.Option<Accepted> =>
  verdict.kind === "item" ? Option.some(verdict) : Option.none();

/**
 * Read the accepted stimulus out of a verdict: the one way a host reads one, to hand `<Item>` with
 * each item that references it.
 *
 * @param verdict The verdict, as {@link checkAdmitted} gave it.
 * @returns The verdict itself when it accepts a stimulus, none otherwise.
 */
export const acceptedStimulus = (verdict: Verdict): Option.Option<AcceptedStimulus> =>
  verdict.kind === "stimulus" ? Option.some(verdict) : Option.none();

/**
 * Read the accepted test out of a verdict: the one way a host reads one, to hand `<Rubric>` as a
 * candidate enters the test or one of its parts.
 *
 * @param verdict The verdict, as {@link checkAdmitted} gave it.
 * @returns The verdict itself when it accepts a test, none otherwise.
 */
export const acceptedTest = (verdict: Verdict): Option.Option<AcceptedTest> =>
  verdict.kind === "test" ? Option.some(verdict) : Option.none();

/**
 * Give the features a verdict names as not rendered or not delivered, for a document of any kind:
 * an item's, a section's root mark, a stimulus's or a test's root mark and its own. An accepted
 * item plate renders whole has none.
 *
 * @param verdict The verdict, as {@link checkAdmitted} gave it.
 * @returns The accepted document's unsupported features, in its order; none for
 *   {@link Unchecked}, which plate never renders.
 */
export const unsupportedFeatures = (verdict: Verdict): readonly UnsupportedFeature[] => {
  switch (verdict.kind) {
    case "item": {
      return verdict.item.unsupported;
    }
    case "section": {
      return verdict.unsupported;
    }
    case "stimulus": {
      return verdict.stimulus.unsupported;
    }
    case "test": {
      return verdict.test.unsupported;
    }
    case "unchecked": {
      return [];
    }
  }
};
