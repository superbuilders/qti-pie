/**
 * The export's reads (fin.md §4.6, trees.md §3, plan N11; the W5 amendment's C20): one scan per
 * document, and a package's entries, each with what its kind carries: plain grizzle queries over
 * `Qti`, which any role holding `Qti`'s relations whole runs. The author login's workload
 * (`#pantry/qti/logins.ts` `authorAppOf`) holds both, so `grizzle generate` compiles each into the
 * login's served file and plans its indexes; an application's own login may hold them, or read
 * `Qti`'s relations with queries of its own.
 *
 * A document is named by its key, its package's name and its path, and a node by its document's
 * key and its `start`, its pre-order position there. A document's scan is one row, the document's
 * own: its `Document` row's charsets and its XML declaration as one {@link XmlDeclaration} value,
 * the arm its form selects, with every fact of its nodes attached as a set at the document's key,
 * each relation read where it holds: its `Node` rows by T1's key, `(package, path, start)`, in
 * document order, one index range with no sort and no recursion, each with its own characters
 * (`Node.chars`: a text or whitespace run's, an entity reference's `&name;`) and its attributes,
 * open attributes and namespace declarations, sets; and the comments, instructions, doctypes,
 * foreign elements' names and governing types (`ElementType`, `OpenElementType`) of the document,
 * each a set keyed by its node's `start`. No fact is a maybe of a node: a node holds a comment
 * exactly where the comment relation holds one at its key, which the export reads as that
 * relation's rows (`#pantry/export/pages.ts` folds each by its own key). Sets are delivered in
 * their key's order, which carries no meaning: the export writes attributes in Canonical XML's
 * (`#pantry/model/unshred.ts`).
 */
import * as g from "@bjornpagen/grizzle";
import {
  Attribute,
  AttributeEntity,
  OpenAttribute,
  OpenAttributeEntity,
} from "#pantry/qti/attributes.ts";
import {
  Comment,
  Doctype,
  Document,
  EncodingDecl,
  Namespace,
  OpenElementName,
  OpenElementType,
  Pi,
  SdDecl,
  XmlDecl,
  XmlDeclaration,
} from "#pantry/qti/chardata.ts";
import { natural } from "#pantry/grammar/install.ts";
import { EntryPath, PackageName } from "#pantry/qti/limits.ts";
import { ElementType, Node } from "#pantry/qti/node.ts";
import { Entry, EntryBody, Media } from "#pantry/qti/package.ts";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * A document's key as parent variables, each the input term `attach` mints of its field
 * (`g.TermOf`), never a type parameter, so a match on it fixes its field in the evidence the
 * attachments read: what an application's read passes {@link documentScanOf}, and what each of
 * the scan's own attachments reads of the scan's row.
 */
interface DocumentTerms {
  readonly package: g.TermOf<typeof PackageName, unknown, g.InputOrigin>;
  readonly path: g.TermOf<typeof EntryPath, unknown, g.InputOrigin>;
}

/**
 * A node's key as parent variables: its document's key and its `start`.
 */
interface NodeInput extends DocumentTerms {
  readonly start: g.TermOf<typeof natural, unknown, g.InputOrigin>;
}

/**
 * Build a document's comments, a set keyed by their nodes' `start` (`Comment` is keyed by its
 * node's key; "comment arm" mirrors the comment nodes).
 *
 * @param document - The document's key.
 * @returns Each comment's node and text.
 */
const commentsOf = (document: DocumentTerms) =>
  g.query(Qti).rule((r) => {
    const { start, value } = g.v(Comment, "comment");

    return r
      .match(Comment, { package: document.package, path: document.path, start, value })
      .find({ start, value });
  });

/**
 * Build a document's processing instructions, a set keyed by their nodes' `start` (`Pi`, "pi
 * arm").
 *
 * @param document - The document's key.
 * @returns Each instruction's node, target and data.
 */
const pisOf = (document: DocumentTerms) =>
  g.query(Qti).rule((r) => {
    const { data, start, target } = g.v(Pi, "pi");

    return r
      .match(Pi, { data, package: document.package, path: document.path, start, target })
      .find({ data, start, target });
  });

/**
 * Build a document's doctypes, a set keyed by their nodes' `start` (`Doctype`, "doctype arm").
 *
 * @param document - The document's key.
 * @returns Each doctype's node and text.
 */
const doctypesOf = (document: DocumentTerms) =>
  g.query(Qti).rule((r) => {
    const { start, value } = g.v(Doctype, "doctype");

    return r
      .match(Doctype, { package: document.package, path: document.path, start, value })
      .find({ start, value });
  });

/**
 * Build the named governing types of a document's vocabulary elements, a set keyed by their nodes'
 * `start` (`ElementType`): an element no named type governs has no row.
 *
 * @param document - The document's key.
 * @returns Each typed element's node and type.
 */
const elementTypesOf = (document: DocumentTerms) =>
  g.query(Qti).rule((r) => {
    const { start, type } = g.v(ElementType, "elementType");

    return r
      .match(ElementType, { package: document.package, path: document.path, start, type })
      .find({ start, type });
  });

/**
 * Build the governing types of a document's foreign elements, a set keyed by their nodes' `start`
 * (`OpenElementType`): a foreign element no type governs has no row.
 *
 * @param document - The document's key.
 * @returns Each typed foreign element's node and type.
 */
const openElementTypesOf = (document: DocumentTerms) =>
  g.query(Qti).rule((r) => {
    const { start, type } = g.v(OpenElementType, "openElementType");

    return r
      .match(OpenElementType, { package: document.package, path: document.path, start, type })
      .find({ start, type });
  });

/**
 * Build the names of a document's foreign elements, a set keyed by their nodes' `start`
 * (`OpenElementName`, one for each foreign element by "OpenElementName").
 *
 * @param document - The document's key.
 * @returns Each foreign element's node, local part and namespace.
 */
const openElementNamesOf = (document: DocumentTerms) =>
  g.query(Qti).rule((r) => {
    const { local, namespace, start } = g.v(OpenElementName, "openElementName");

    return r
      .match(OpenElementName, {
        local,
        namespace,
        package: document.package,
        path: document.path,
        start,
      })
      .find({ local, namespace, start });
  });

/**
 * Build an element's attributes of closed names, a set keyed by name, each with its entity
 * references by offset. An attribute keeps its key in its head, so its entity references correlate
 * to it, `(package, path, start, name)`: a nested attachment reads its own parent's head, never an
 * enclosing one's (the vendored engine's `query/build/attach.ts`, `runAttach`).
 *
 * @param node - The element's key.
 * @returns The attributes in key order, with `entities` attached.
 */
const attributesOf = (node: NodeInput) =>
  g
    .query(Qti)
    .rule((r) => {
      const { lexical, name, prefix } = g.v(Attribute, "attribute");

      return r
        .match(Attribute, {
          lexical,
          name,
          package: node.package,
          path: node.path,
          prefix,
          start: node.start,
        })
        .find({
          lexical,
          name,
          package: node.package,
          path: node.path,
          prefix,
          start: node.start,
        });
    })
    .attach(
      "entities",
      (attribute) =>
        g
          .query(Qti)
          .rule((r) => {
            const { entity, offset } = g.v(AttributeEntity, "attributeEntity");

            return r
              .match(AttributeEntity, {
                entity,
                name: attribute.name,
                offset,
                package: attribute.package,
                path: attribute.path,
                start: attribute.start,
              })
              .find({ entity, offset });
          })
          .orderBy(["offset", "asc"]),
      "array",
    )
    .orderBy(["name", "asc"]);

/**
 * Build an element's attributes of open names (`data-*`, foreign, no-namespace and own-namespace
 * attributes), a set distinct by expanded name, delivered in no order, each with its class and its
 * entity references by offset, correlated to its key `(package, path, start, at)` as
 * {@link attributesOf}'s are. XML gives an element's attributes no order, so no index orders by a
 * namespace name or a local name: the model orders them on the host (`#pantry/model/assemble.ts`).
 *
 * @param node - The element's key.
 * @returns The open attributes, with `entities` attached.
 */
const openAttributesOf = (node: NodeInput) =>
  g
    .query(Qti)
    .rule((r) => {
      const {
        at,
        class: openClass,
        lexical,
        local,
        prefix,
        uri,
      } = g.v(OpenAttribute, "openAttribute");

      return r
        .match(OpenAttribute, {
          at,
          class: openClass,
          lexical,
          local,
          package: node.package,
          path: node.path,
          prefix,
          start: node.start,
          uri,
        })
        .find({
          at,
          class: openClass,
          lexical,
          local,
          package: node.package,
          path: node.path,
          prefix,
          start: node.start,
          uri,
        });
    })
    .attach(
      "entities",
      (attribute) =>
        g
          .query(Qti)
          .rule((r) => {
            const { entity, offset } = g.v(OpenAttributeEntity, "openAttributeEntity");

            return r
              .match(OpenAttributeEntity, {
                at: attribute.at,
                entity,
                offset,
                package: attribute.package,
                path: attribute.path,
                start: attribute.start,
              })
              .find({ entity, offset });
          })
          .orderBy(["offset", "asc"]),
      "array",
    );

/**
 * Build an element's namespace declarations, a set keyed by prefix, delivered in no order.
 * Namespaces in XML gives an element's declarations no order, so no index orders by a prefix: the
 * model orders them on the host (`#pantry/model/assemble.ts`), and a key holds a prefix by its
 * SHA-256 alone, so a prefix is of any length.
 *
 * @param node - The element's key.
 * @returns The declarations' prefixes and URIs.
 */
const namespacesOf = (node: NodeInput) =>
  g.query(Qti).rule((r) => {
    const { prefix, uri } = g.v(Namespace, "namespace");

    return r
      .match(Namespace, {
        package: node.package,
        path: node.path,
        prefix,
        start: node.start,
        uri,
      })
      .find({ prefix, uri });
  });

/**
 * Build a document's nodes: its `Node` rows at its key, ordered by `start`, each with its
 * attributes, open attributes and namespace declarations attached. `package` and `path` are in the
 * head so that the order completes to T1's key and each attachment correlates to its node's key.
 *
 * @param document - The document's key.
 * @returns The nodes in document order.
 */
const nodesOf = (document: DocumentTerms) =>
  g
    .query(Qti)
    .rule((r) => {
      const { at, chars, end, kind, parent, prefix, start } = g.v(Node, "node");

      return r
        .match(Node, {
          at,
          chars,
          end,
          kind,
          package: document.package,
          parent,
          path: document.path,
          prefix,
          start,
        })
        .find({
          at,
          chars,
          end,
          kind,
          package: document.package,
          parent,
          path: document.path,
          prefix,
          start,
        });
    })
    .attach("attributes", (node) => attributesOf(node), "array")
    .attach("openAttributes", (node) => openAttributesOf(node), "array")
    .attach("namespaces", (node) => namespacesOf(node), "array")
    .orderBy(["start", "asc"]);

/**
 * Each document's `Document` row with its XML declaration as an {@link XmlDeclaration}, one row a
 * document, made by five rules apart by their negations, one for each form the declaration takes
 * ("Document" contains every `EncodingDecl` and `SdDecl` in the `XmlDecl` and every `XmlDecl` in
 * the `Document`, so the rules cover every document): what a scan's root matches at its
 * document's key.
 */
const declarations = g
  .query(Qti)
  .rule((r) => {
    const { charset, exportCharset, package: pkg, path } = g.v(Document, "undeclared");

    return r
      .match(Document, { charset, exportCharset, package: pkg, path })
      .where(r.not(XmlDecl, { package: pkg, path }))
      .find({
        charset,
        declaration: XmlDeclaration.make("undeclared", {}),
        exportCharset,
        package: pkg,
        path,
      });
  })
  .rule((r) => {
    const { charset, exportCharset, package: pkg, path } = g.v(Document, "versionDocument");
    const { version } = g.v(XmlDecl, "versionDecl");

    return r
      .match(Document, { charset, exportCharset, package: pkg, path })
      .match(XmlDecl, { package: pkg, path, version })
      .where(r.not(EncodingDecl, { package: pkg, path }), r.not(SdDecl, { package: pkg, path }))
      .find({
        charset,
        declaration: XmlDeclaration.make("version", { version }),
        exportCharset,
        package: pkg,
        path,
      });
  })
  .rule((r) => {
    const { charset, exportCharset, package: pkg, path } = g.v(Document, "encodingDocument");
    const { version } = g.v(XmlDecl, "encodingDecl");
    const { encoding } = g.v(EncodingDecl, "encodingEncoding");

    return r
      .match(Document, { charset, exportCharset, package: pkg, path })
      .match(XmlDecl, { package: pkg, path, version })
      .match(EncodingDecl, { encoding, package: pkg, path })
      .where(r.not(SdDecl, { package: pkg, path }))
      .find({
        charset,
        declaration: XmlDeclaration.make("encoding", { encoding, version }),
        exportCharset,
        package: pkg,
        path,
      });
  })
  .rule((r) => {
    const { charset, exportCharset, package: pkg, path } = g.v(Document, "standaloneDocument");
    const { version } = g.v(XmlDecl, "standaloneDecl");
    const { standalone } = g.v(SdDecl, "standaloneSd");

    return r
      .match(Document, { charset, exportCharset, package: pkg, path })
      .match(XmlDecl, { package: pkg, path, version })
      .match(SdDecl, { package: pkg, path, standalone })
      .where(r.not(EncodingDecl, { package: pkg, path }))
      .find({
        charset,
        declaration: XmlDeclaration.make("standalone", { standalone, version }),
        exportCharset,
        package: pkg,
        path,
      });
  })
  .rule((r) => {
    const { charset, exportCharset, package: pkg, path } = g.v(Document, "fullDocument");
    const { version } = g.v(XmlDecl, "fullDecl");
    const { encoding } = g.v(EncodingDecl, "fullEncoding");
    const { standalone } = g.v(SdDecl, "fullSd");

    return r
      .match(Document, { charset, exportCharset, package: pkg, path })
      .match(XmlDecl, { package: pkg, path, version })
      .match(EncodingDecl, { encoding, package: pkg, path })
      .match(SdDecl, { package: pkg, path, standalone })
      .find({
        charset,
        declaration: XmlDeclaration.make("full", { encoding, standalone, version }),
        exportCharset,
        package: pkg,
        path,
      });
  });

/**
 * Build the scan of the document `document` names: one row, its `Document` row's charsets and its
 * XML declaration as an {@link XmlDeclaration}, made by five rules apart by their negations, one
 * for each form the declaration takes ("Document" contains every `EncodingDecl` and `SdDecl` in
 * the `XmlDecl` and every `XmlDecl` in the `Document`, so the rules cover the document), with the
 * document's nodes and each node-keyed relation attached as sets (`#pantry/export/pages.ts`
 * `ScanRow`). The author login's workload holds it over its parameters ({@link documentScan}); an
 * application attaches it inside its own read's attachment, where the key's terms are in scope:
 * `.attach("document", (served) => documentScanOf({ package: served.package, path: served.item }),
 * "array")`.
 *
 * It is built in the attachment's callback, never imported whole: a parent variable reaches only
 * the top-level rules of its own attachment's child (`runAttach`), and a bound query is a match
 * source, which carries no attachment (`query/build/query.ts`).
 *
 * @param document - The document's key, parent variables of the read the scan attaches to.
 * @returns The document's scan, one row.
 */
export const documentScanOf = (document: DocumentTerms) =>
  g
    .query(Qti)
    .rule((r) => {
      const { charset, declaration, exportCharset } = g.v(declarations, "scanned");

      return r
        .match(declarations, {
          charset,
          declaration,
          exportCharset,
          package: document.package,
          path: document.path,
        })
        .find({
          charset,
          declaration,
          exportCharset,
          package: document.package,
          path: document.path,
        });
    })
    .attach("nodes", (scanned) => nodesOf(scanned), "array")
    .attach("comments", (scanned) => commentsOf(scanned), "array")
    .attach("pis", (scanned) => pisOf(scanned), "array")
    .attach("doctypes", (scanned) => doctypesOf(scanned), "array")
    .attach("elementTypes", (scanned) => elementTypesOf(scanned), "array")
    .attach("openElementTypes", (scanned) => openElementTypesOf(scanned), "array")
    .attach("openElementNames", (scanned) => openElementNamesOf(scanned), "array");

/**
 * The scan of one document where `package = $package` and `path = $path`, the author login's read:
 * {@link documentScanOf}'s root at the parameters, with the same sets attached. Each root is one
 * rule of its own over {@link declarations}, so the parameters stay this read's alone and a read
 * that attaches {@link documentScanOf} over its terms keeps its own (`scan.test.ts`).
 */
export const documentScan = g
  .query(Qti)
  .rule((r) => {
    const {
      charset,
      declaration,
      exportCharset,
      package: pkg,
      path,
    } = g.v(declarations, "scannedAt");

    return r
      .match(declarations, { charset, declaration, exportCharset, package: pkg, path })
      .where(r.eq(pkg, r.param("package", PackageName)), r.eq(path, r.param("path", EntryPath)))
      .find({ charset, declaration, exportCharset, package: pkg, path });
  })
  .attach("nodes", (scanned) => nodesOf(scanned), "array")
  .attach("comments", (scanned) => commentsOf(scanned), "array")
  .attach("pis", (scanned) => pisOf(scanned), "array")
  .attach("doctypes", (scanned) => doctypesOf(scanned), "array")
  .attach("elementTypes", (scanned) => elementTypesOf(scanned), "array")
  .attach("openElementTypes", (scanned) => openElementTypesOf(scanned), "array")
  .attach("openElementNames", (scanned) => openElementNamesOf(scanned), "array");

/**
 * A package's entries: every entry's path and what its kind carries (`EntryBody`), a set keyed by
 * path, delivered in no order (IMS Content Packaging gives a package's entries none, so no index
 * orders by a path, which a key holds as itself, within `entryPathBytes`; the export orders them on
 * the host, by path in UTF-16 code units, as the package readers list them: `exportEntries` of
 * `#pantry/export/package.ts`). Two rules, one per kind: a `document` entry carries nothing, its
 * tree read by its key ({@link documentScan}); a `media` entry carries its `Media` row's digest,
 * the name its bytes have in the content-addressed store, matched at the entry's key, where "Entry
 * kind" gives every media entry exactly one.
 */
export const entriesOf = g
  .query(Qti)
  .rule((r) => {
    const { package: owner, path } = g.v(Entry, "documentEntry");

    return r
      .match(Entry, { kind: "document", package: owner, path })
      .where(r.eq(owner, r.param("package", PackageName)))
      .find({ body: EntryBody.make("document", {}), package: owner, path });
  })
  .rule((r) => {
    const { package: owner, path } = g.v(Entry, "mediaEntry");
    const { digest } = g.v(Media, "entryMedia");

    return r
      .match(Entry, { kind: "media", package: owner, path })
      .match(Media, { digest, package: owner, path })
      .where(r.eq(owner, r.param("package", PackageName)))
      .find({ body: EntryBody.make("media", { digest }), package: owner, path });
  });
