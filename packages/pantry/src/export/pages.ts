/**
 * The read half of export, without a database: the row one document's scan delivers (fin.md §4.6,
 * trees.md §3), folded into the rows `assemble` rebuilds the document from.
 *
 * `#pantry/export/scan.ts` states the scan: one row, the document's, its `Document` row's charsets
 * and its XML declaration as one value of the form it takes, with the document's `Node` rows
 * attached in document order, each with its own characters, its attributes and open attributes,
 * each with its entity references, and its namespace declarations, and each node-keyed relation of
 * the document attached as a set: its comments, instructions, doctypes, foreign elements' names
 * and governing types. The export reads it in one answered read, one statement and one snapshot.
 *
 * Every row is folded by its own key, never by where it arrives: a node by its `start`, a comment,
 * instruction, doctype, foreign name or governing type by its node's `start`, an attribute by its
 * element's `start` and its name, an open attribute by its element's `start` and its expanded
 * name, a namespace declaration by its element's `start` and its prefix, an entity reference by
 * its attribute's key and its offset, as the read (`readDocument` of `#pantry/model/assemble.ts`)
 * places them. Sets are sets, so no order of theirs is read either.
 */
import { Array as Arr, Option } from "effect";
import type { Place } from "#pantry/qti/schema.ts";
import { readDocument } from "#pantry/model/assemble.ts";
import type {
  AttributeEntityRow,
  AttributeRow,
  CharacterRow,
  ClosedName,
  DocumentRow,
  EncodingDeclRow,
  EntityRefRow,
  NamespaceRow,
  NodeRow,
  OpenAttributeEntityRow,
  OpenAttributeRow,
  OpenClass,
  OpenElementNameRow,
  PiRow,
  SdDeclRow,
  XdmDocument,
  XdmVocabulary,
  XmlDeclRow,
} from "#pantry/model/xdm.ts";

/**
 * An entity reference as the scan delivers it under its attribute: the entity's name and the offset
 * of its `&` in the attribute's lexical form, its key within the attribute.
 */
type ScannedEntity = Pick<AttributeEntityRow<XdmVocabulary>, "entity" | "offset">;

/**
 * An attribute of a closed name as the scan delivers it under its element: its name handle, the
 * prefix its name is written with and its lexical form, with its entity references. The handle is
 * of `Attribute.name`'s type, every `AttributeName` handle but the open classes: a closed name.
 */
interface ScannedAttribute<V extends XdmVocabulary> extends Omit<
  AttributeRow<V>,
  "name" | "start"
> {
  readonly entities: readonly ScannedEntity[];
  readonly name: ClosedName<V>;
}

/**
 * An attribute of an open name as the scan delivers it under its element: its class, its expanded
 * name, the prefix its name is written with and its lexical form, with its entity references. The
 * class is of `OpenAttribute.class`'s type, the open classes of `AttributeName`.
 */
interface ScannedOpenAttribute extends Omit<OpenAttributeRow, "class" | "start"> {
  readonly class: OpenClass;
  readonly entities: readonly ScannedEntity[];
}

/**
 * A document's XML declaration as the scan delivers it (`XmlDeclaration` of
 * `#pantry/qti/chardata.ts`): the form it takes, each arm carrying exactly the parts that form
 * writes, its version the `VersionNum` grizzle types `XmlDecl.version` as.
 */
type ScannedDeclaration =
  | { readonly tag: "undeclared" }
  | { readonly tag: "version"; readonly version: XmlDeclRow["version"] }
  | {
      readonly encoding: EncodingDeclRow["encoding"];
      readonly tag: "encoding";
      readonly version: XmlDeclRow["version"];
    }
  | {
      readonly standalone: SdDeclRow["standalone"];
      readonly tag: "standalone";
      readonly version: XmlDeclRow["version"];
    }
  | {
      readonly encoding: EncodingDeclRow["encoding"];
      readonly standalone: SdDeclRow["standalone"];
      readonly tag: "full";
      readonly version: XmlDeclRow["version"];
    };

/**
 * One `Node` row of a document's scan, with the families its node owns attached.
 *
 * The node's own fields are those `assemble` reads but its governing type, which the scan delivers
 * as a set of its own ({@link ScanRow}'s `elementTypes` and `openElementTypes`), and `chars`: a
 * text or whitespace node's characters and an entity reference's `&name;`, empty for every other
 * kind (`Node.chars`, whose row checks in `#pantry/qti/chardata.ts` hold each arm's characters to
 * that form). The attributes, the open attributes and the namespace declarations are the node's
 * families, sets.
 */
interface ScannedNode<V extends XdmVocabulary> extends Omit<NodeRow<V>, "governs"> {
  readonly attributes: readonly ScannedAttribute<V>[];
  readonly chars: string;
  readonly namespaces: readonly Omit<NamespaceRow, "start">[];
  readonly openAttributes: readonly ScannedOpenAttribute[];
}

/**
 * A governing type as the scan delivers it: its element's `start` and the type's name.
 */
interface ScannedType {
  readonly start: bigint;
  readonly type: string;
}

/**
 * The one row of a document's scan: its `Document` row's charsets and its declaration, with its
 * nodes and each node-keyed relation of the document, sets keyed by their nodes' `start`. A
 * comment, an instruction, a doctype and a foreign element's name stand for exactly the nodes of
 * their kinds by the mirror laws; an element's governing type stands where a type governs it.
 */
export interface ScanRow<V extends XdmVocabulary> extends DocumentRow {
  readonly comments: readonly CharacterRow[];
  readonly declaration: ScannedDeclaration;
  readonly doctypes: readonly CharacterRow[];
  readonly elementTypes: readonly ScannedType[];
  readonly nodes: readonly ScannedNode<V>[];
  readonly openElementNames: readonly OpenElementNameRow[];
  readonly openElementTypes: readonly ScannedType[];
  readonly pis: readonly PiRow[];
}

/**
 * The rows of one document folded from its scan so far, by relation, as `assemble` reads them, the
 * `Document` row met, the document node's, and the `XmlDecl` row met, its version as the row holds
 * it.
 *
 * It is a fold's accumulator: {@link addRow} appends to its lists in place and returns it, so a
 * fold over a stream starts each run from a new {@link emptyScan}.
 */
export interface Scan<V extends XdmVocabulary> {
  readonly attributeEntities: AttributeEntityRow<V>[];
  readonly attributes: AttributeRow<V>[];
  readonly comments: CharacterRow[];
  readonly doctypes: CharacterRow[];
  readonly documents: DocumentRow[];
  readonly encodingDecls: EncodingDeclRow[];
  readonly entityRefs: EntityRefRow[];
  readonly namespaces: NamespaceRow[];
  readonly nodes: NodeRow<V>[];
  readonly openAttributeEntities: OpenAttributeEntityRow[];
  readonly openAttributes: OpenAttributeRow[];
  readonly openElementNames: OpenElementNameRow[];
  readonly pis: PiRow[];
  readonly sdDecls: SdDeclRow[];
  readonly texts: CharacterRow[];
  readonly whitespace: CharacterRow[];
  readonly xmlDecls: XmlDeclRow[];
}

/**
 * Construct the fold of no rows.
 *
 * @returns An accumulator whose every list is empty.
 */
export const emptyScan = <V extends XdmVocabulary>(): Scan<V> => ({
  attributeEntities: [],
  attributes: [],
  comments: [],
  doctypes: [],
  documents: [],
  encodingDecls: [],
  entityRefs: [],
  namespaces: [],
  nodes: [],
  openAttributeEntities: [],
  openAttributes: [],
  openElementNames: [],
  pis: [],
  sdDecls: [],
  texts: [],
  whitespace: [],
  xmlDecls: [],
});

/**
 * Fold one document's scanned row into the rows of its document.
 *
 * The `Document` row goes in, and its declaration as the rows of the parts its form writes. Each
 * node goes in with its governing type, the element's `ElementType` or `OpenElementType` row at
 * its `start` where one stands, and a text, whitespace or entity reference node's characters as the
 * row of its kind, the reference's name inside its `&` and `;`. Each node-keyed row goes in as it
 * is, and each attribute's entity references by the attribute's key. Nothing is read from the
 * order rows arrive in.
 *
 * @param scan - The rows folded so far, appended to in place.
 * @param row - The document's scanned row.
 * @returns The same accumulator, now holding the row's rows.
 */
export const addRow = <V extends XdmVocabulary>(scan: Scan<V>, row: ScanRow<V>): Scan<V> => {
  scan.documents.push({ charset: row.charset, exportCharset: row.exportCharset });
  const { declaration } = row;
  switch (declaration.tag) {
    case "undeclared": {
      break;
    }
    case "version": {
      scan.xmlDecls.push({ version: declaration.version });
      break;
    }
    case "encoding": {
      scan.xmlDecls.push({ version: declaration.version });
      scan.encodingDecls.push({ encoding: declaration.encoding });
      break;
    }
    case "standalone": {
      scan.xmlDecls.push({ version: declaration.version });
      scan.sdDecls.push({ standalone: declaration.standalone });
      break;
    }
    case "full": {
      scan.xmlDecls.push({ version: declaration.version });
      scan.encodingDecls.push({ encoding: declaration.encoding });
      scan.sdDecls.push({ standalone: declaration.standalone });
      break;
    }
  }
  for (const each of row.comments) {
    scan.comments.push(each);
  }
  for (const each of row.pis) {
    scan.pis.push(each);
  }
  for (const each of row.doctypes) {
    scan.doctypes.push(each);
  }
  for (const each of row.openElementNames) {
    scan.openElementNames.push(each);
  }

  const governing = new Map(
    [...row.elementTypes, ...row.openElementTypes].map(({ start, type }) => [start, type] as const),
  );
  for (const node of row.nodes) {
    addNode(scan, node, Option.fromUndefinedOr(governing.get(node.start)));
  }

  return scan;
};

/**
 * Fold one scanned node into the rows of its document.
 *
 * @param scan - The rows folded so far, appended to in place.
 * @param node - The scanned node.
 * @param governs - The node's governing type, where one governs it.
 */
const addNode = <V extends XdmVocabulary>(
  scan: Scan<V>,
  node: ScannedNode<V>,
  governs: Option.Option<string>,
): void => {
  const { at, end, kind, parent, prefix, start } = node;
  scan.nodes.push({ at, end, governs, kind, parent, prefix, start });
  switch (kind) {
    case "text": {
      scan.texts.push({ start, value: node.chars });
      break;
    }
    case "ws": {
      scan.whitespace.push({ start, value: node.chars });
      break;
    }
    case "entityRef": {
      scan.entityRefs.push({ name: node.chars.slice(1, -1), start });
      break;
    }
    default: {
      break;
    }
  }

  for (const { entities, lexical, name, prefix: written } of node.attributes) {
    scan.attributes.push({ lexical, name, prefix: written, start });
    for (const { entity, offset } of entities) {
      scan.attributeEntities.push({ entity, name, offset, start });
    }
  }

  for (const {
    class: open,
    entities,
    lexical,
    local,
    prefix: written,
    uri,
  } of node.openAttributes) {
    scan.openAttributes.push({
      class: open,
      lexical,
      local,
      prefix: written,
      start,
      uri,
    });
    for (const { entity, offset } of entities) {
      scan.openAttributeEntities.push({ entity, local, offset, start, uri });
    }
  }

  for (const { prefix: declared, uri } of node.namespaces) {
    scan.namespaces.push({ prefix: declared, start, uri });
  }
};

/**
 * Assemble a document from the rows its scan folded.
 *
 * Each row is as the database holds it, every law the schema states held of it, so no law is read
 * again here: the rows are read into the tree (`readDocument`), never held to `flatten`'s image of
 * it, an `XmlDecl` row's version is a `VersionNum` by its type, which its pattern law holds, and
 * the `Document` row is the one the document node carries, the document's.
 *
 * @param document - The document's key, which its scan was filtered by.
 * @param scan - The rows the whole scan folded.
 * @returns The document the rows stand for.
 * @throws {Error} When the scan held no `Document` row, and as `readDocument` throws: a document's
 *   scan holds its document node, whose `Document` row the laws require, so each is a defect.
 */
export const assembleScan = <V extends XdmVocabulary>(
  document: Place,
  scan: Scan<V>,
): XdmDocument<V> => {
  const only = Option.getOrThrowWith(
    Arr.head(scan.documents),
    () =>
      new Error(
        `The scan of document ${document.path} of package ${document.package} held no Document row, though the laws give every document node one.`,
      ),
  );

  return readDocument<V>({
    attributeEntities: scan.attributeEntities,
    attributes: scan.attributes,
    comments: scan.comments,
    doctypes: scan.doctypes,
    document: only,
    encodingDecls: scan.encodingDecls,
    entityRefs: scan.entityRefs,
    namespaces: scan.namespaces,
    nodes: scan.nodes,
    openAttributeEntities: scan.openAttributeEntities,
    openAttributes: scan.openAttributes,
    openElementNames: scan.openElementNames,
    pis: scan.pis,
    sdDecls: scan.sdDecls,
    texts: scan.texts,
    whitespace: scan.whitespace,
    xmlDecls: scan.xmlDecls,
  });
};
