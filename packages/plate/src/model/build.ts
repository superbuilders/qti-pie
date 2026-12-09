/**
 * The state of one item model build and the marks it records: what {@link Build} holds as the walk
 * reads a document, the vocabulary's `modelled` rules the walk records marks and notices by, and
 * the indexes a fresh build starts from. The declaration readers (`#plate/model/declarations.ts`)
 * and the body walk (`#plate/model/body.ts`) read and record through it; `buildItem`
 * (`#plate/model/item.ts`) starts it.
 *
 * @module
 */
import { Option } from "effect";
import { walk } from "#plate/document/source.ts";
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import {
  attributeOf,
  childrenNamed,
  elementsOf,
  identifierOf,
  inQti,
  pathOf,
  valueOf,
  xsBooleanOf,
} from "#plate/model/attributes.ts";
import type { ModelWalk } from "#plate/model/attributes.ts";
import type { ItemContentBuild } from "#plate/model/body.ts";
import type { RecordDeclaration, UnsupportedFeature } from "#plate/model/item.ts";
import { compile } from "#plate/model/regex.ts";
import { readInteger } from "@qti-pie/processing/lexical.ts";
import { trimXmlSpace } from "#plate/model/xml-space.ts";
import { modelled } from "#plate/vocabulary.ts";
import type { Condition, FeatureRule } from "#plate/vocabulary.ts";

/**
 * What one item build reads and collects: the walk, the response declarations, and the unsupported
 * features found so far, in document order.
 */
export interface Build extends ModelWalk {
  /**
   * The document's item-placed content, by element, in document order, as every walk of the
   * build reads it: the root's own children an item-placed module reads, and each rubric block's
   * `qti-catalog-info` (`ReaderKit.itemContent`), so a document's catalogs are one set wherever its
   * content holds them.
   */
  readonly content: ItemContentBuild;
  /**
   * The root's response declarations, keyed by their identifier as `identifierOf` reads it; the
   * last one when two share an identifier. Built once, so binding an interaction does not rescan
   * the root.
   */
  readonly declarations: ReadonlyMap<string, SourceElement>;
  /**
   * The paths each feature in `unsupported` was recorded at, keyed by the feature, so
   * {@link record} finds a repeat without scanning the features recorded so far.
   */
  readonly recorded: Map<string, Set<string>>;
  /**
   * The record responses the model holds, keyed by identifier, filled as their declarations are
   * read. The declarations precede the item body, so a text interaction bound to one finds it here.
   */
  readonly records: Map<string, RecordDeclaration>;
  /**
   * Whether the walk reads a stimulus document (`buildStimulus` in `#plate/model/item.ts`), where
   * an interaction is the notice keyed by its element rather than a binding: a stimulus declares no
   * response, so there is nothing to bind it to.
   */
  readonly stimulus: boolean;
  readonly unsupported: UnsupportedFeature[];
}

/**
 * The `qti-*` elements the model reads or renders: those `modelled` lists.
 */
export const readElements: ReadonlySet<string> = new Set(modelled.elements);

/**
 * The features marked on the verdict.
 */
const marks: readonly FeatureRule[] = modelled.marks;

/**
 * Read whether an item's root carries `adaptive` true, as XSD reads an `xs:boolean`: `true` or
 * `1` after XSD whitespace handling, and false when the attribute is absent, the XSD
 * default, or outside `xs:boolean`'s lexical space, which the database refuses before the model
 * reads the document.
 *
 * @param root The `qti-assessment-item` element.
 * @returns Whether the item is adaptive.
 */
export const adaptiveOf = (root: SourceElement): boolean =>
  Option.getOrElse(Option.flatMap(valueOf(root, "adaptive"), xsBooleanOf), () => false);

/**
 * The features shown as a notice in place of their interaction.
 */
export const notices: readonly FeatureRule[] = modelled.notices;

/**
 * The features shown as a notice in place of an interaction's Controls, the interaction still
 * built.
 */
export const controlNotices: readonly FeatureRule[] = modelled.controlNotices;

/**
 * The attributes a body element loses because a mark names them, such as `xml:base`.
 */
export const markedAttributes: ReadonlySet<string> = new Set(
  marks.flatMap((mark) =>
    mark.on === "body" && mark.when.kind === "attribute" ? [mark.when.name] : [],
  ),
);

/**
 * Record an unsupported feature, once per feature and path, in constant time.
 *
 * @param build The build that collects it.
 * @param entry The feature, its path and how it is shown.
 */
export const record = (build: Build, entry: UnsupportedFeature): void => {
  const paths = build.recorded.get(entry.feature) ?? new Set<string>();
  if (paths.has(entry.path)) {
    return;
  }

  paths.add(entry.path);
  build.recorded.set(entry.feature, paths);
  build.unsupported.push(entry);
};

/**
 * Report whether a `modelled` condition holds on an element.
 *
 * @param condition The condition.
 * @param element The element.
 * @returns Whether the element carries the feature.
 */
export const holds = (condition: Condition, element: SourceElement): boolean => {
  switch (condition.kind) {
    case "element": {
      return true;
    }
    case "attribute": {
      return Option.isSome(attributeOf(element, condition.name));
    }
    case "attribute-value": {
      return Option.getOrUndefined(valueOf(element, condition.name)) === condition.value;
    }
    case "untyped": {
      return (
        Option.isNone(attributeOf(element, "base-type")) &&
        Option.getOrUndefined(valueOf(element, "cardinality")) !== "record"
      );
    }
    case "refused-pattern": {
      return Option.exists(valueOf(element, condition.name), (pattern) =>
        Option.isNone(compile(pattern)),
      );
    }
    case "integer-above": {
      return Option.exists(valueOf(element, condition.name), (written) => {
        const read = readInteger(trimXmlSpace(written));

        return read !== undefined && read > condition.limit;
      });
    }
  }
};

/**
 * Report whether a feature can sit on an element.
 *
 * @param feature The feature.
 * @param element A QTI-namespace element.
 * @param inBody Whether the element is rendered in the item body.
 * @returns Whether the feature's `on` names the element.
 */
export const sitsOn = (feature: FeatureRule, element: SourceElement, inBody: boolean): boolean =>
  feature.on === "body" ? inBody : feature.on.includes(element.local);

/**
 * Record the marks an element carries.
 *
 * @param build The build.
 * @param element A QTI-namespace element the model reads.
 * @param inBody Whether the element is rendered in the item body.
 */
export const markElement = (build: Build, element: SourceElement, inBody: boolean): void => {
  for (const mark of marks) {
    if (sitsOn(mark, element, inBody) && holds(mark.when, element)) {
      record(build, { feature: mark.feature, path: pathOf(build, element), shown: "mark" });
    }
  }
};

/**
 * Record each `qti-*` element below an element that the model does not read, as a mark keyed by
 * its name. A marked element's own subtree is not searched.
 *
 * @param build The build.
 * @param element An element outside the body that the model reads, such as a declaration.
 */
export const markUnreadWithin = (build: Build, element: SourceElement): void => {
  for (const child of elementsOf(element)) {
    if (inQti(child) && child.local.startsWith("qti-") && !readElements.has(child.local)) {
      record(build, { feature: child.local, path: pathOf(build, child), shown: "mark" });
    } else {
      markUnreadWithin(build, child);
    }
  }
};

/**
 * Index every element of a document by its path.
 *
 * @param document The document.
 * @returns Each element's path, keyed by the element.
 */
export const pathsOf = (document: SourceDocument): ReadonlyMap<SourceElement, string> =>
  new Map(Array.from(walk(document), (visit) => [visit.element, visit.path]));

/**
 * Key a document's response declarations by their identifier, as {@link Build}'s `declarations`
 * holds them: a later declaration replaces an earlier one with the same identifier, and one without
 * an identifier binds nothing.
 *
 * @param document The document.
 * @returns Each response declaration, keyed by its identifier as `identifierOf` reads it.
 */
export const declarationsOf = (document: SourceDocument): ReadonlyMap<string, SourceElement> =>
  new Map(
    childrenNamed(document.root, "qti-response-declaration").flatMap((declaration) =>
      Option.match(valueOf(declaration, "identifier"), {
        onNone: () => [],
        onSome: (identifier) => [[identifierOf(identifier), declaration] as const],
      }),
    ),
  );
