/**
 * The package and its entries, and the manifest's overlays (plan §1.6; the W5 amendment's C17 and
 * C18; the orchestrator's rulings of 2026-11-06 and spec reading `resource-href`).
 *
 * {@link Package} is keyed by its name, and holds its {@link Entry} rows, a set keyed by path: the
 * package's files (IMS Content Packaging 1.2: every file is an entry of its package), none holding
 * bytes. An entry is a document, whose one representation is its tree, or media, whose bytes a
 * content-addressed store holds under the SHA-256 its {@link Media} row states: the database is no
 * document store, so each fact has one representation. The manifest's elements that a law reads
 * across rows are read where their attributes stand: the manifest's and each resource's
 * `identifier` (`manifestIdentifiers`, `resourceIdentifiers`), a resource's type code
 * (`resourceTypes`) and a dependency's resource (`Dependency`) are queries over `Attribute`
 * (`#pantry/qti/overlay-queries/package.ts`, `#pantry/qti/queries.ts`), each reading its
 * attribute's `value`, which no row copies (C18). What the database cannot derive is stored, keyed
 * by its element's node, `(package, path, start)`: a resource's optional {@link ResourceHref}
 * (`cp:resource`) and a {@link File} (`cp:file`), each holding the importer's resolution of its href
 * and no copy of its form. An identifier that may be unwritten is a row of its own, or none
 * (AGENTS.md, Schema intent): a `cp:manifest` that writes no `identifier` has no identifier, and a
 * `cp:resource` none none, so AL3 refuses the element alone and no law compares an identifier it
 * does not have.
 *
 * A resource's `type` that is written but spells no `ResourceType` handle is unread: the resource
 * has no type code and its href no typed href, and its href is one of the query `UnreadTypeHref`'s
 * rows instead (`#pantry/qti/queries.ts`), a join no table stores rather than a sentinel code, so a
 * law can read that a resource names the path with a type the importer could not read (the
 * oracle's `itemRefTargetOf` names no target there).
 *
 * No relation stores a projection or a resolution the files and dependencies already give: the
 * hrefs a package's files name, the hrefs each resource's files name (a file's resource is its
 * node's parent), and the resource a dependency names are queries (`#pantry/qti/overlay-queries/
 * package.ts`), and "File listed", "Href listed", "Dependency target" and "Self dependency" are
 * rules over them, since a file may be listed by several resources and twice by one (spec reading
 * `repeated-file-listings`), so no file href is a key. The hrefs of the typed resources are a query
 * too, `TypedHref` (`#pantry/qti/queries.ts`): the laws over a typed href, and over the (path,
 * type) pairs the package's resources name, are rules over it.
 *
 * A resource names a document only through its `href` (reading `resource-href`): a resource of a
 * type `RootOfType` maps names the document at its `href`, and every other document is the
 * manifest.
 *
 * An href is read in two written pieces, `path ‖ params` (reading `href-resolution`): `params` is
 * empty or starts at the first `?` or `#`, a query or a fragment, and only `path` names a file. So
 * a resource's `href` may carry launch parameters its file's `href` does not (IMS Content Packaging
 * 1.2, §6.6.2), and a reference may carry a media fragment.
 *
 * The importer resolves every href before it writes a row (readings `href-resolution` and
 * `file-references`, `#pantry/import/overlays/package.ts` `resolveIn`): it reads the value by its
 * attribute's whitespace class, merges the path with its base, the document's own path or the
 * `xml:base` in scope, removes its dot segments and percent-decodes it (RFC 3986, §2.1 and §5.2).
 * Each row holds the outcome as its {@link HrefScope} and, in the package, the entry path it names,
 * which the laws compare with `Entry`. No relation can percent-decode a name, so the resolution is
 * the importer's, and the law oracle's own resolver (`#pantry/test/resolution.ts`) is its
 * differential; the database proves what a row can: a resolved path holds no dot segment ({@link
 * resolvedPathPattern}), and a reference with a scheme or a leading `/` is external.
 *
 * Every in-package file a manifest or a document names is an entry (IMS Content Packaging 1.2,
 * InterchangePackage (b) and (d)): a `cp:file`'s resolved path (`file-exists`), and each
 * {@link ReferencePath}, a reference of a document resolved in the package. A dependency never
 * names its own resource (IMS Content Packaging 1.2, §6.11.5 B ii).
 *
 * @see {@link https://www.imsglobal.org/content/packaging/ | IMS Content Packaging 1.2}
 */
import * as g from "@bjornpagen/grizzle";
import {
  AttributeName,
  DocumentType,
  NodeKind,
  ReferenceAttribute,
  ResourceDocumentType,
  ResourceType,
  RootOfType,
  anyText,
  natural,
} from "#pantry/grammar/install.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { Attribute, attributesOf, namedOn } from "#pantry/qti/attributes.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { EntryPath, matchedTextBytes, PackageName } from "#pantry/qti/limits.ts";
import { Node } from "#pantry/qti/node.ts";
import {
  piecesDigests,
  Space,
  tokenFields,
  tokenList,
  tokenTextDigest,
} from "#pantry/qti/token-list.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";
import { includeKind, itemRefKind } from "#pantry/vocab/terms/tests.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * A `#` anywhere in a text: an `xi:include`'s parameters that hold a fragment identifier.
 */
const fragmentMark = g.Text.pattern("#");

/**
 * A package, keyed by its name, `package` (`PackageName`, `#pantry/qti/limits.ts`), the name its
 * importer's caller gives it, which every row of the package holds as its `package`, so the
 * package's own row sits under its unit ({@link PackageUnit}) with the rest: the same package
 * imported again under its name is the same rows, and another package under a stored name is
 * refused on the keys the two share. No row of a package is ever changed or deleted, so a name is
 * one revision forever. IMS
 * Content Packaging makes a manifest's `identifier` unique within its manifest alone (1.2,
 * §6.11.4), so it is the package's data, its `manifestIdentifiers`
 * (`#pantry/qti/overlay-queries/package.ts`), and no key: two packages that share one are two
 * names.
 */
export const Package = g.law(
  entryOf("Package key"),
  g.relation("Package", { package: PackageName }, ["package"]),
);

/**
 * The package as a unit (grizzle's README, "Units"): every stored relation of a package's content
 * leads its key with `package`, a {@link PackageName}, so each sits under it, at this level and in
 * every level above that keys its rows by a package first. A publish writes one package's rows, so
 * it holds that package alone, exclusively; a call that reads a package it does not write holds it
 * shared; and calls of different packages never meet. A package's rows are one index range of each
 * relation, and every law over them stays inside one package (spec reading `include-target`: an
 * include that resolves outside the package is stored as written and never fetched), but the laws
 * over a {@link PackageItemRef}, which read its item in the package it names (spec reading
 * `package-item-ref`). It is sealed at founding: a package's rows are inserted by the one
 * transaction that founds it and never written after, so grizzle stores every derived relation over
 * a package's content, and a package another one names stands as it was published. Its seal is the
 * law "Package sealed", which {@link packageLawsByName} states with the module's other laws.
 */
export const PackageUnit = g.law(
  entryOf("Package sealed"),
  g.sealed(g.unit("Package", { package: PackageName })),
);

/**
 * What an entry is: a `document`, which the import shreds and the database holds as its tree alone
 * ({@link Document}), or `media`, every other file, whose bytes a content-addressed store holds
 * under the digest its {@link Media} row states.
 */
export const EntryKind = g.closed.ordered("EntryKind", ["document", "media"]);

/**
 * One file of a package, keyed by its package and its path: a set, since IMS Content Packaging
 * gives a package's listing order no meaning, and the header of its {@link EntryKind}'s arm, a
 * {@link Document} or a {@link Media} row ("Entry kind"). It holds no bytes: a document's one
 * representation is its tree, which the export writes back as canonical XML, and a media file's
 * bytes are the content-addressed store's, under its digest. Whether the entry is the manifest is a
 * function of `path`, so it is not stored (review R19).
 */
export const Entry = g.law(
  entryOf("Entry family"),
  g.relation("Entry", { kind: g.closedId(EntryKind), package: PackageName, path: EntryPath }, [
    "package",
    "path",
  ]),
);

/**
 * A media entry, keyed by its entry: `digest`, the SHA-256 of its bytes, its 32 octets (grizzle's
 * `sha256`), which the host that read the bytes states, and under which it put them in the
 * content-addressed store before it wrote the row (`#pantry/package/media.ts` `MediaStore`; the
 * media CDN on the QTI install). PostgreSQL holds no bytes to compute it from, and the store is
 * content-addressed, so the digest names exactly the bytes a player is served. A player fetches the
 * file by it.
 */
export const Media = g.law(
  entryOf("Entry kind"),
  g.relation("Media", { digest: g.sha256, package: PackageName, path: EntryPath }, [
    "package",
    "path",
  ]),
);

/**
 * What an entry is, with what its kind carries, as one value: the export's read of {@link Entry}
 * and, for a media entry, its {@link Media} row (`#pantry/export/scan.ts` `entriesOf`). A `document`
 * carries nothing (its tree is read by its key), a `media` entry its digest, which "Entry kind"
 * gives every media entry exactly once. No relation stores it; a query's head makes it, each arm by
 * its own rule.
 */
export const EntryBody = g.variant("EntryBody", EntryKind, {
  document: {},
  media: { digest: g.sha256 },
});

/**
 * The pattern of an href's `params` piece (reading `href-resolution`): empty, or a query or a
 * fragment, from the first `?` or `#` to the end (RFC 3986, §3.4 and §3.5, which end a path at
 * either). The `path` before it holds neither ({@link hrefPathPattern}), so the split of an href is
 * one.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-3.4 | RFC 3986, §3.4}
 */
export const hrefParamsPattern = "^(?:[?#].*)?$";

/**
 * The pattern of an href's `path` piece: no `?` and no `#`, the characters that start `params`.
 */
export const hrefPathPattern = g.Text.pattern("^[^?#]*$");

/**
 * An href's `params` piece, its query or fragment (reading `href-resolution`): text no key holds
 * and no law compares but "Include fragment identifier", written beside the reference's target it
 * follows so the pieces concatenate to the lexical form.
 */
const HrefParams = g.law(entryOf("E1 derived"), g.str.regex(hrefParamsPattern, "su"));

/**
 * An external href, which names no package entry and is never resolved: a URI with a scheme
 * (reading `absolute-hrefs`'s absolute href), an inline `data:` URI among them, or a reference that
 * starts with `/`, a network path or an absolute path, which resolves against the location a
 * package is read from rather than within it (reading `href-resolution`). The pattern reads the
 * start of the href alone.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-4.2 | RFC 3986, §4.2}
 */
export const externalHrefPattern = g.Text.pattern("^(?:[A-Za-z][A-Za-z0-9+.\\-]*:|/)");

/**
 * The scheme of an item ref's `href` that names an item of another package (spec reading
 * `package-item-ref`), `qti-package:`, in any case, since a scheme is case-insensitive (RFC 3986,
 * §3.1). The pattern reads the start of the href alone; the importer reads the rest.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-3.1 | RFC 3986, §3.1}
 */
export const packageHrefPattern = g.Text.pattern("^[Qq][Tt][Ii]-[Pp][Aa][Cc][Kk][Aa][Gg][Ee]:");

/**
 * What a `srcset` holds before an image candidate's URL and after its last one: whitespace and
 * commas (HTML, "parse a srcset attribute", which skips both).
 */
export const SrcsetGap = g.law(entryOf("E1 derived"), g.str.regex("^[\\t\\n\\f\\r ,]*$"));

/**
 * The pattern of an image candidate's URL as a `srcset` writes it: a run of non-whitespace
 * characters that starts and ends with no comma (HTML, "parse a srcset attribute": the URL is
 * collected up to whitespace, its trailing commas given back), of any length, since QTI bounds no
 * URL and a key holds only a resolved path.
 */
export const srcsetUrlPattern = "^[^\\t\\n\\f\\r ,](?:[^\\t\\n\\f\\r ]*[^\\t\\n\\f\\r ,])?$";

/**
 * An image candidate's URL, {@link srcsetUrlPattern}'s text.
 */
export const SrcsetUrl = g.str.regex(srcsetUrlPattern);

/**
 * An image candidate's URL as `SrcsetCandidate.url` holds it: {@link SrcsetUrl}'s text, at most
 * `matchedTextBytes` UTF-8 bytes, since a law matches it (`SrcsetCandidate`'s `E1_derived` check
 * reads it by `Text.matches`), the bound of `#pantry/qti/limits.ts` (the `srcset`'s stated
 * limit).
 */
const SrcsetCandidateUrl = g.law(
  entryOf("Key text bound"),
  g.str.bytes(matchedTextBytes, SrcsetUrl),
);

/**
 * What leads every image candidate after the first: whitespace and commas holding at least one
 * comma, the one that ended the candidate before it (HTML, "parse a srcset attribute": a
 * candidate's descriptors end at a comma, and a URL's trailing commas end it).
 */
const srcsetSeparator = g.Text.pattern("^[\\t\\n\\f\\r ]*,[\\t\\n\\f\\r ,]*$");

/**
 * An image candidate's descriptors as written: empty, or whitespace and the rest of the candidate
 * up to the comma that ends it, which no law reads (spec reading `source-attributes`).
 */
export const SrcsetDescriptor = g.law(
  entryOf("E1 derived"),
  g.str.regex("^(?:[\\t\\n\\f\\r ].*)?$", "su"),
);

/**
 * How an href resolves (readings `href-resolution` and `file-references`), the outcome the importer
 * writes on every href's row:
 *
 * - `entry`: a path in the package, which names the entry the row holds as its `path`;
 * - `external`: no reference into the package, whatever its scheme, admitted as written and never
 *   resolved: a URI with a scheme (reading `absolute-hrefs`), an inline `data:` URI (RFC 2397)
 *   among them, a network or absolute path (a leading `/`, reading `href-resolution`), a path whose
 *   `..` segments climb above the package root, and any relative href in the scope of an `xml:base`
 *   that is one of those. It names no entry, so no file of the package is served for it, and
 *   nothing here reads it as a remote location: an inline `data:` URI is its own content;
 * - `document`: its own document, admitted and never resolved: a path that is empty, as the empty
 *   reference, a query alone and a fragment alone have (RFC 3986, §4.4, a same-document reference,
 *   whose dereference "should not result in a new retrieval action");
 * - `unresolved`: a path this representation reads no name from, refused under the stated limit "Href
 *   form" (`#pantry/import/overlays/package.ts` `Limit`);
 * - `package`: an item ref's `href` of the scheme `qti-package:` that names an item document of
 *   another package by its name and its path there (spec reading `package-item-ref`), its
 *   {@link PackageItemRef}. Only a {@link Reference} holds it: no other href names a package.
 */
export const HrefScope = g.closed.ordered("HrefScope", [
  "entry",
  "external",
  "document",
  "unresolved",
  "package",
]);

/**
 * An href's scope where no package is named: every scope but `package`, which only an item ref's
 * `href` reaches (spec reading `package-item-ref`).
 */
const packagelessScope = g.closedId(HrefScope, { except: ["package"] });

/**
 * The form of a path the importer resolved in the package (RFC 3986, §5.2.4, after which no dot
 * segment remains): `/`-separated segments, the first nonempty, none `.` or `..`, any other
 * character allowed, since a decoded name may hold `?`, `#`, `%`, `:` or a space. A path that ends
 * with `/` names a directory, and the empty path the package root, which no entry is.
 */
export const resolvedPathPattern = g.Text.pattern(
  "^(?:(?:[^/.][^/]*|\\.[^./][^/]*|\\.\\.[^/]+)(?:/(?:[^/.][^/]*|\\.[^./][^/]*|\\.\\.[^/]+)?)*)?$",
);

/**
 * A resource's `href`'s resolution, keyed by the resource's node, a row exactly where the resource
 * writes an `href` (an optional attribute is a row of its own): its {@link HrefScope}, the header of
 * the arm its scope names ("Manifest overlay", one mirror an arm): {@link ResourceHrefPath} for an
 * href that resolves in the package, {@link ResourceHrefOutside} for one outside it; a same-document
 * href is its scope alone, and an unresolved one is refused ("Href form"). The `href` as written is
 * its `Attribute` row's alone, which no row copies (C18). Beside its resource's type code
 * (`resourceTypes` of `#pantry/qti/queries.ts`) it is a typed href, the query `TypedHref`.
 */
export const ResourceHref = g.law(
  entryOf("Manifest overlay"),
  g.relation(
    "ResourceHref",
    { package: PackageName, path: EntryPath, scope: packagelessScope, start: natural },
    ["package", "path", "start"],
  ),
);

/**
 * A resource's `href` that resolves in the package, keyed by the resource's node: `target`, the
 * entry path it resolves to (RFC 3986, §5.2; readings `href-resolution` and `file-references`),
 * what it is compared by with its resource's files and with an item ref's target, and the document
 * a document-typed resource names.
 */
export const ResourceHrefPath = g.law(
  entryOf("Manifest overlay"),
  g.relation(
    "ResourceHrefPath",
    { package: PackageName, path: EntryPath, start: natural, target: EntryPath },
    ["package", "path", "start"],
  ),
);

/**
 * A resource's `href` outside the package, keyed by the resource's node: `target`, its path as
 * written, its launch parameters aside (CP 1.2 §6.6.2, reading `href-resolution`), of no bound,
 * which is how it is compared with its resource's files. `targetDigest`, its SHA-256, is what "Href
 * listed" pays for: its outside comparison, of a text no key bound fits, finds a file by the digest
 * first and the text after it.
 */
export const ResourceHrefOutside = g.law(
  entryOf("Manifest overlay"),
  g.relation.generated(
    "ResourceHrefOutside",
    { package: PackageName, path: EntryPath, start: natural, target: anyText },
    ["package", "path", "start"],
    (row) => ({
      targetDigest: g.law(
        entryOf("E1 derived"),
        g.generated(g.sha256, g.Crypto.sha256(row.target)),
      ),
    }),
  ),
);

/**
 * A document a resource of its package lists, keyed by its document, `(package, path)`: the type of
 * that resource (IMS Content Packaging 1.2: a resource's file; spec reading `document-type-total`).
 * The package's manifest is no resource's document (spec reading `manifest-document`) and has no
 * row: its type is `manifest`, its `Document`'s `documentType`, and every other document's is the
 * type here, by `ResourceDocumentType`.
 *
 * - **the host's:** `type`, the type its listing names it under (`#pantry/import/program.ts`); and
 *   its `Document`'s key and `rootKind`, which "E1 derived" proves;
 * - **the database's:** `documentType`, its type's (`ResourceDocumentType`), which its `Document`
 *   holds.
 */
export const ResourceDocument = g.law(
  entryOf("E1 derived"),
  g.relation.generated(
    "ResourceDocument",
    {
      package: PackageName,
      path: EntryPath,
      rootKind: g.closedId(NodeKind),
      type: g.closedId(ResourceType),
    },
    ["package", "path"],
    (r) => ({
      documentType: g.law(
        entryOf("E1 derived"),
        g.generated(g.closedId(DocumentType), ResourceDocumentType.at("documentType", r.type)),
      ),
    }),
  ),
);

/**
 * A file's `href`'s resolution, keyed by the `cp:file` node, a row for each `cp:file` that writes
 * an `href`: its {@link HrefScope}, the header of the arm its scope names ("Manifest overlay", two
 * containments an arm), as {@link ResourceHref}'s: {@link FilePath} in the package,
 * {@link FileOutside} outside it, and a same-document href its scope alone. The `href` as written is
 * its `Attribute` row's alone, which no row copies (C18). Its resource is its node's parent, which
 * "Href listed" reads through `Node`.
 */
export const File = g.law(
  entryOf("Manifest overlay"),
  g.relation(
    "File",
    { package: PackageName, path: EntryPath, scope: packagelessScope, start: natural },
    ["package", "path", "start"],
  ),
);

/**
 * A file's `href` that resolves in the package, keyed by the `cp:file` node: `target`, the entry
 * path it resolves to, which names an entry ("File exists") and which every entry the manifest
 * lists is ("File listed").
 */
export const FilePath = g.law(
  entryOf("Manifest overlay"),
  g.relation(
    "FilePath",
    { package: PackageName, path: EntryPath, start: natural, target: EntryPath },
    ["package", "path", "start"],
  ),
);

/**
 * A file's `href` outside the package, keyed by the `cp:file` node: `target`, its path as written,
 * its launch parameters aside, of no bound. `targetDigest`, its SHA-256, is what "Href listed" pays
 * for, as {@link ResourceHrefOutside}'s.
 */
export const FileOutside = g.law(
  entryOf("Manifest overlay"),
  g.relation.generated(
    "FileOutside",
    { package: PackageName, path: EntryPath, start: natural, target: anyText },
    ["package", "path", "start"],
    (row) => ({
      targetDigest: g.law(
        entryOf("E1 derived"),
        g.generated(g.sha256, g.Crypto.sha256(row.target)),
      ),
    }),
  ),
);

/**
 * A reference attribute's value, keyed by its element and its attribute's name: every attribute of
 * the reference census (`ReferenceAttribute`, the grammar's, spec reading `file-references`), its
 * element's kind copied from `Attribute`, and the split of the attribute's lexical form, which no
 * row copies (C18): its outer whitespace, which a URL "potentially surrounded by spaces" and an
 * `xs:anyURI` both set aside, then its path and its query or fragment (reading `href-resolution`).
 * `params` is what "Include fragment identifier" reads. `E1_derived` holds the attribute's
 * `lexical` to `lead ‖ target ‖ params ‖ trail` by a rule over the join of the two
 * (`ReferenceLexical`, `#pantry/qti/queries.ts`), which builds no text.
 *
 * `target` has no byte bound: QTI bounds no URL (a `data:` URI, a signed address), and no key holds
 * it; only a target resolved in the package, its {@link ReferencePath}'s `EntryPath`, is bounded.
 *
 * Its {@link HrefScope} is the importer's resolution of its value (readings `href-resolution` and
 * `file-references`): a reference in the package has its {@link ReferencePath}, an item ref's
 * `href` that names another package's item its {@link PackageItemRef} (reading
 * `package-item-ref`), and no other reference has either. `E1_derived` holds what the written form
 * decides: a target with a scheme or a leading `/` is external, but an item ref's `href` of the
 * scheme `qti-package:`, which names a package or is unresolved, and only an empty target names its
 * own document.
 */
export const Reference = g.law(
  entryOf("Reference overlay"),
  g.relation(
    "Reference",
    {
      kind: g.closedId(NodeKind),
      lead: Space,
      name: g.closedId(AttributeName),
      package: PackageName,
      params: HrefParams,
      path: EntryPath,
      scope: g.closedId(HrefScope),
      start: natural,
      target: anyText,
      trail: Space,
    },
    ["package", "path", "start", "name"],
  ),
);

/**
 * A reference resolved in the package, keyed by its element and its attribute's name: its
 * {@link Reference}'s element kind, and `target`, the entry path the importer resolved it to in the
 * row's own package (RFC 3986, §5.2 and §2.1; readings `href-resolution` and `file-references`).
 *
 * Every in-package file a document references is an entry (`file-exists`, IMS Content Packaging
 * 1.2, InterchangePackage (d)), and a law that reads what a reference names (an item ref's item,
 * Q5.13's) reads it here. `target` is an `EntryPath`: it rides the containment into `Entry`.
 */
export const ReferencePath = g.law(
  entryOf("Reference overlay"),
  g.relation(
    "ReferencePath",
    {
      kind: g.closedId(NodeKind),
      name: g.closedId(AttributeName),
      package: PackageName,
      path: EntryPath,
      start: natural,
      target: EntryPath,
    },
    ["package", "path", "start", "name"],
  ),
);

/**
 * An item ref of a test or a section document that names an item document of another package
 * (spec reading `package-item-ref`), keyed by the item ref's element, `(package, path, start)`: its
 * `href`, of the scheme `qti-package:`, read as the package's name, `itemPackage`, and the item
 * document's path there, `itemPath` (the importer's `packageItemRefOf`,
 * `#pantry/import/overlays/package.ts`). The pair is the item's identity, `(package, path)` as an
 * item's is in its own package (SV-KEY-01), which a reader of the test joins on: the item is
 * served from its own package, its media and stimuli resolved there.
 *
 * The `href` as written is its {@link Reference}'s, of the scope `package`, the two mirrored at the
 * element's place ("Reference overlay"). "Package item ref target" holds the pair to an item
 * document of a package published before the test, or in the same transaction, never the test's
 * own (`#pantry/qti/tests.ts`), and "Item ref identifier" the item ref's identifier to the item's
 * (`#pantry/qti/queries.ts`). A package is sealed at founding ({@link PackageUnit}), so the item a
 * row names stands as it was published for as long as the test does.
 */
export const PackageItemRef = g.law(
  entryOf("Reference overlay"),
  g.relation(
    "PackageItemRef",
    {
      itemPackage: PackageName,
      itemPath: EntryPath,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * An element's text as a reference to a file, keyed by its element: every element of a kind of
 * `textReferenceKinds` (spec reading `card-file-references`), its kind copied from `Node`, and the
 * split of its string value, `Node.stringValue`, which no row copies (C18). `E1_derived` holds the
 * string value to `lead ‖ target ‖ params ‖ trail` as it holds a {@link Reference}'s attribute to
 * its split, by a rule over the join of the two (`TextReferenceStringValue`,
 * `#pantry/qti/queries.ts`; reading `href-resolution`). The census names elements, not attributes,
 * so no attribute name keys it, and no `srcset` form applies.
 *
 * Its {@link HrefScope} is the importer's resolution of its text (readings `href-resolution` and
 * `file-references`): a text reference in the package has its {@link TextReferencePath}, and no
 * other has one.
 */
export const TextReference = g.law(
  entryOf("Reference overlay"),
  g.relation(
    "TextReference",
    {
      kind: g.closedId(NodeKind),
      lead: Space,
      package: PackageName,
      params: HrefParams,
      path: EntryPath,
      scope: packagelessScope,
      start: natural,
      target: anyText,
      trail: Space,
    },
    ["package", "path", "start"],
  ),
);

/**
 * A text reference resolved in the package, keyed by its element: its {@link TextReference}'s
 * element kind, and `target`, the entry path the importer resolved it to in the row's own package
 * (RFC 3986, §5.2 and §2.1; readings `href-resolution` and `file-references`), which rides the
 * containment into `Entry` as a {@link ReferencePath}'s does.
 */
export const TextReferencePath = g.law(
  entryOf("Reference overlay"),
  g.relation(
    "TextReferencePath",
    {
      kind: g.closedId(NodeKind),
      package: PackageName,
      path: EntryPath,
      start: natural,
      target: EntryPath,
    },
    ["package", "path", "start"],
  ),
);

/**
 * A `srcset`'s split, keyed by its element (spec reading `file-references`'s census, form
 * `srcset`), a row exactly where the element writes one ({@link srcsetAttributes}): its image
 * candidates ({@link SrcsetCandidate}, HTML's "image candidate strings"), counted by `tokens`, and
 * `trail`, the whitespace and commas after the last. The form as written is its `Attribute` row's
 * alone, which no row copies (C18): `E1_derived` over the query `SrcsetForm`
 * (`#pantry/qti/overlay-queries/package.ts`), which reads the attribute's `lexical` beside the
 * split, proves the candidates' pieces in order, `tokenText`, then `trail`, are the form. A
 * `srcset` names a file by each candidate's URL alone, so it has no {@link Reference}.
 *
 * - **the element's:** `package`, `path` and `start`;
 * - **the host's:** `trail`;
 * - **drawn:** `tokens`, its candidates;
 * - **accumulated:** `tokenText`, the end of its candidates' concatenation, any text;
 * - **generated:** `tokenTextDigest`, its digest, which the family's last axis carries in its place,
 *   so a `srcset` has no byte bound of its own, only each candidate's URL
 *   ({@link SrcsetCandidateUrl}).
 */
export const Srcset = g.law(
  entryOf("Reference overlay"),
  g.relation.generated(
    "Srcset",
    {
      package: PackageName,
      path: EntryPath,
      start: natural,
      tokenText: tokenFields.piecesWas,
      tokens: tokenFields.at,
      trail: SrcsetGap,
    },
    ["package", "path", "start"],
    (s) => tokenTextDigest(s),
  ),
);

/**
 * One image candidate of a `srcset`, in order (HTML, "parse a srcset attribute"; the host's split,
 * `srcsetCandidatesOf` of `#pantry/import/pieces.ts`): `lead`, the whitespace and commas before its
 * URL; `url`, at most `matchedTextBytes` UTF-8 bytes ({@link SrcsetCandidateUrl}), since its check
 * reads it by `Text.matches` (the `srcset`'s stated limit); and `descriptor`, the rest of the
 * candidate. Its URL is resolved as an href is (readings `href-resolution` and `file-references`),
 * its outcome its {@link HrefScope}, and one resolved in the package has its
 * {@link CandidatePath}.
 *
 * - **the host's:** `lead`, `url`, `descriptor` and `scope`;
 * - **generated:** `piece`, `lead ‖ url ‖ descriptor`, the concatenation's step, and
 *   `piecesWasDigest` and `piecesAfterDigest`, its running texts' digests, which the family's axes
 *   carry in their place;
 * - **the family's group:** `package`, `path` and `start`, its element's;
 * - **drawn:** `at`;
 * - **accumulated:** `piecesWas` and `piecesAfter`, the concatenation before and after it.
 */
export const SrcsetCandidate = g.law(
  entryOf("Reference overlay"),
  g.relation.generated(
    "SrcsetCandidate",
    {
      at: g.drawn(natural),
      descriptor: SrcsetDescriptor,
      lead: SrcsetGap,
      package: PackageName,
      path: EntryPath,
      piecesAfter: tokenFields.piecesAfter,
      piecesWas: tokenFields.piecesWas,
      scope: packagelessScope,
      start: natural,
      url: SrcsetCandidateUrl,
    },
    ["package", "path", "start", "at"],
    (c) => ({
      piece: g.law(
        entryOf("E1 derived"),
        g.generated(anyText, g.Text.concat(g.Text.concat(c.lead, c.url), c.descriptor)),
      ),
      ...piecesDigests(c),
    }),
  ),
);

/**
 * An image candidate resolved in the package, keyed by its element and its place among the
 * candidates: `target`, the entry path the importer resolved its URL to in the row's own package,
 * which rides the containment into `Entry` as a {@link ReferencePath}'s does.
 */
export const CandidatePath = g.law(
  entryOf("Reference overlay"),
  g.relation(
    "CandidatePath",
    {
      at: natural,
      package: PackageName,
      path: EntryPath,
      start: natural,
      target: EntryPath,
    },
    ["package", "path", "start", "at"],
  ),
);

/**
 * State that an attribute is the `href` of one manifest element kind ({@link namedOn}), in the
 * package's manifest: the document at {@link manifestPath}, which `RootOfType` holds to be the
 * manifest exactly there.
 *
 * @param a - The row.
 * @param kind - The element's kind.
 * @returns The predicate.
 */
const inManifest = (a: g.RowScalars<typeof Attribute>, kind: "cp:file" | "cp:resource") =>
  a.and([namedOn(a, "href", [kind]), a.eq(a.path, manifestPath)]);

/**
 * Select the `href`s of the elements of one kind in the package's manifest. The manifest
 * is the package's one `imsmanifest.xml` (IMS Content Packaging 1.2), the one document of type
 * `manifest`, at that path alone (`RootOfType`'s check), and a content packaging element of another
 * document describes no part of the package (170356bd's ruling), so its attributes are no row's.
 * Every selection here fixes `name`, so `Attribute`'s key keys it by its element's place, and a
 * containment into it there reads that key.
 *
 * An href's row stands exactly where the href is written, its existence held both ways at its
 * element's place, and holds no copy of its form: it holds the importer's resolution of it, which
 * no relation can compute. A `cp:file`'s `href` is required (AL3), so a {@link File} is held to it
 * one way alone; a resource's `href` is optional, so its {@link ResourceHref} is held to it both
 * ways.
 *
 * @param kind - The element's kind.
 * @returns The selection.
 */
const manifestHrefs = (kind: "cp:file" | "cp:resource") =>
  g.select(Attribute, (a) => inManifest(a, kind));

/**
 * The `href` of each `cp:resource` that has one.
 */
const resourceHrefs = manifestHrefs("cp:resource");

/**
 * The `href` of each `cp:file`.
 */
const fileHrefs = manifestHrefs("cp:file");

/**
 * Select the nodes of one kind: a containment into it on `(package, path, start)` is a fixed
 * target, its source meeting the kind by a constant column, so every such containment references
 * the one `UNIQUE (package, path, start, kind)` on `Node` that the document layer's arms share
 * (`laws/model/plan.ts` `#fixedTarget`).
 *
 * @param kind - The kind.
 * @returns The selection.
 */
const nodesOf = (kind: "cp:file" | "cp:resource") => g.select(Node, (n) => n.eq(n.kind, kind));

/**
 * The entries a `cp:file` lists: every one but the manifest. Exported for "File listed"
 * (`#pantry/qti/overlay-queries/package.ts`).
 */
export const listedEntries = g.select(Entry, (e) => e.ne(e.path, manifestPath));

/**
 * The attributes of the reference census (`ReferenceAttribute`, spec reading `file-references`) of
 * the forms that name one file, `uri`, `package` and `module`: each an attribute by which an
 * element of its kind names one file. Each is a {@link Reference}'s copy (C18), and every
 * {@link Reference} is one's, a containment into this selection at `(package, path, start, name)`,
 * `Attribute`'s key.
 */
const censusAttributes = g.select(Attribute, (a) =>
  a.in(ReferenceAttribute.at("form", a.kind, a.name), ["uri", "package", "module"]),
);

/**
 * The kinds whose `srcset` the reference census reads as a list of image candidates: its rows of
 * the form `srcset` (`ReferenceAttribute`, spec reading `file-references`).
 */
const srcsetKinds = ReferenceAttribute.rows.flatMap(({ form, kind, name }) =>
  form === "srcset" && name === "srcset" ? [kind] : [],
);

/**
 * The attributes of the reference census of the form `srcset`: each a list of image candidates
 * (HTML, "srcset attributes"), which has its {@link Srcset}, and every {@link Srcset} is one's,
 * the two mirrored at the element's place, which `Attribute`'s key keys since the selection fixes
 * the name.
 */
const srcsetAttributes = attributesOf("srcset", srcsetKinds);

/**
 * The image candidates the importer resolved in the package: each has its {@link CandidatePath},
 * and every {@link CandidatePath} is one's.
 */
const entryCandidates = g.select(SrcsetCandidate, (c) => c.eq(c.scope, "entry"));

/**
 * The references the importer resolved in the package, one per element and name by `Reference`'s
 * primary key: each has its {@link ReferencePath}, and every {@link ReferencePath} is one's.
 */
const entryReferences = g.select(Reference, (r) => r.eq(r.scope, "entry"));

/**
 * The `href` references that name an item of another package (spec reading `package-item-ref`),
 * one per element, `name` fixed, so `Reference`'s key keys them by the element's place: each has
 * its {@link PackageItemRef}, and every {@link PackageItemRef} is one's. `E1_derived` makes each an
 * item ref's.
 */
const packageReferences = g.select(Reference, (r) =>
  r.and([r.eq(r.scope, "package"), r.eq(r.name, "href")]),
);

/**
 * The elements of the text census (`textReferenceKinds`, spec reading `card-file-references`): each
 * a {@link TextReference}'s copy (C18). `Node`'s own key keys it, so the copy's reverse probe reads
 * that key, and no index holds the string value.
 */
const textReferenceNodes = g.select(Node, (n) =>
  n.in(
    n.kind,
    NodeKind.handles.filter((handle) =>
      grammar.textReferenceKinds.some(({ kind }) => kind === handle),
    ),
  ),
);

/**
 * The text references the importer resolved in the package, a constant selection keyed by its
 * element: each has its {@link TextReferencePath}, and every {@link TextReferencePath} is one's.
 */
const entryTextReferences = g.select(TextReference, (r) => r.eq(r.scope, "entry"));

/**
 * The resolved hrefs of stimulus refs: each names a stimulus document (the UP audit's B5).
 */
const stimulusPaths = g.select(ReferencePath, (p) => p.eq(p.kind, "qti-assessment-stimulus-ref"));

/**
 * The documents whose root is a stimulus, the documents a stimulus ref names: one per
 * `(package, path)` by `Document`'s key over it ("Document entry").
 */
const stimulusDocuments = g.select(Document, (d) => d.eq(d.rootKind, "qti-assessment-stimulus"));

/**
 * The resolved references of `href` attributes, one per element by `ReferencePath`'s primary key,
 * its name fixed: the side Q5.13's item refs, section refs, stimulus refs and includes resolve
 * through.
 */
export const hrefPaths = g.select(ReferencePath, (p) => p.eq(p.name, "href"));

/**
 * Every statement over the package, its entries and the manifest's overlays, each `check` named by
 * its oracle law with spaces written as underscores:
 *
 * - **the entries:** the package's files, one per path, each its package's, and each exactly one of a
 *   document, its `Document`, and media, its {@link Media} with the digest of its bytes ("Entry
 *   kind": each arm's rows mirror the entries of its {@link EntryKind}, one mirror an arm).
 * - **the overlays:** each names a node of its kind by its key alone; a {@link File} and a
 *   {@link ResourceHref} stand exactly where their `href` is written, holding its resolution and no
 *   copy of it; and a file's resource is its node's parent, which `Node` holds. The manifest's
 *   identifier, the resources' identifiers, one per identifier, and a dependency's resource are
 *   queries (`#pantry/qti/overlay-queries/package.ts`).
 * - **P1 (spec reading `manifest-profile`):** a resource's type is one the content-packaging XSD
 *   enumerates, which the attribute's value domain states (`attribute-lexical`), and nothing here.
 * - **P2 `root-type-reverse` ("RootOfType"):** a document's (resource type, root kind) is a row of
 *   the set `RootOfType`, where it is a resource's, its {@link ResourceDocument} (an included
 *   fragment's type holds every kind an include stands for, spec reading
 *   `include-as-information-model`); and every document is the manifest exactly where it is at the
 *   manifest's path, `imsmanifest.xml` (IMS Content Packaging 1.2, §6.3; spec reading
 *   `manifest-document`), and otherwise one a resource names, of the type it names (spec reading
 *   `weighted-test-variables`).
 * - **P3 `file-listed` ("File listed"), `href-listed` ("Href listed") and `entry-kind` ("Document
 *   entry"):** every entry but the manifest is the resolved path of a file; a resource's href names
 *   the file one of its own files names, compared by resolved path in the package and as written
 *   outside it (reading `href-resolution`); every document-typed href resolves in the package, to
 *   an entry, and names the one document there, of the href's type (reading `resource-href`), so a
 *   path with no entry, or one listed under two document types, is refused here and never under
 *   `root-type-reverse`. The halves of P2 and P3 that read a typed href are rules over the query
 *   `TypedHref`, stated under the same names in `#pantry/qti/queries.ts`, and "File listed" and
 *   "Href listed" are rules over the files' targets, stated in
 *   `#pantry/qti/overlay-queries/package.ts`.
 * - **P4, one identifier space:** no resource's identifier is its manifest's, and no two resources
 *   share one: each is an `xs:ID` of the manifest, so "DocumentId key", the key of the manifest's
 *   ID/IDREF table (`IdBinding` of `#pantry/qti/overlay-queries/identity.ts`, cvc-id clause 2),
 *   holds them distinct, as it holds every document's IDs, and nothing here restates it.
 * - **C17 ("E1 derived"):** a resource's type code is the one its `type`'s value spells, a join of
 *   the query `resourceTypes` (`#pantry/qti/queries.ts`) and no row; a document a resource lists
 *   has its {@link ResourceDocument}, its `Document`'s copy, and its document type is its resource
 *   type's (`ResourceDocumentType`), so the manifest alone has none; a path resolved in the package
 *   holds no dot segment ({@link resolvedPathPattern}); a reference is its written pieces, external
 *   where its target has a scheme or a leading `/`, but an item ref's `href` of the scheme
 *   `qti-package:` ({@link packageHrefPattern}), which names another package's item or is
 *   unresolved, and only such an `href` names a package (reading `package-item-ref`), and its own
 *   document's only where its target is empty, its pieces in order its attribute's lexical form or
 *   its element's string value (a rule over each join, `ReferenceLexical` and
 *   `TextReferenceStringValue` of `#pantry/qti/queries.ts`).
 * - **`href-form` ("Href form"), a stated limit:** no href, and no image candidate's URL of a
 *   `srcset`, is one the importer reads no name from (`unresolved`).
 * - **`include-href` ("Include fragment identifier"):** an `xi:include`'s href carries no fragment
 *   identifier, wherever its `#` stands in its params (XInclude 1.0 Second Edition, §3.1: "Fragment
 *   identifiers must not be used; their appearance is a fatal error"; spec reading
 *   `include-target`). Its query is admitted and names no other file (reading `href-resolution`).
 * - **the references:** every attribute of the reference census (`ReferenceAttribute`, spec reading
 *   `file-references`) of the form `uri` is one {@link Reference}, at its attribute both ways; each
 *   resolved in the package has its {@link ReferencePath} and no other has one, and each that names
 *   another package's item its {@link PackageItemRef} and no other has one, whose item "Package
 *   item ref target" judges (`#pantry/qti/tests.ts`). Every `srcset` is one {@link Srcset}, the two
 *   mirrored at the element's place, its image candidates its ordered family, whose pieces
 *   concatenate to its form (a rule over the query `SrcsetForm`,
 *   `#pantry/qti/overlay-queries/package.ts`), and each candidate resolved in the package has its
 *   {@link CandidatePath}. Every element of the text census (`textReferenceKinds`, spec reading
 *   reading `card-file-references`) is one {@link TextReference}, at its node both ways, with its
 *   {@link TextReferencePath} the same way.
 * - **`file-exists` ("File exists"):** a file's path resolved in the package is an entry's path (IMS
 *   Content Packaging 1.2, InterchangePackage (b)), and so is every resolved reference's path, an
 *   attribute's and a text's (d, R6).
 * - **`stimulus-ref-target` ("Stimulus ref target"):** a stimulus ref's href that resolves in the
 *   package names a document whose root is a stimulus (information model §7.6: the structure
 *   "enables reference to a 'qti-assessment-stimulus' instance", its href "The uri used to refer to
 *   the stimulus file"); an external one is not resolved (reading `absolute-hrefs`'s reading of an
 *   absolute URI).
 * - **a dependency names a resource:** its collapsed `identifierref` is a collapsed resource
 *   identifier of its package (IMS Content Packaging 1.2, `dependency`, §6.11.5; decision 457 (3)),
 *   the resources' identifiers distinct per package, so it is resolved (the query
 *   `DependencyResolved`, "Dependency target"); and **`self-dependency` ("Self dependency"):** the
 *   resource it names is never its own, its node's parent (§6.11.5 B ii). Both are rules over that
 *   query, in `#pantry/qti/overlay-queries/package.ts`.
 */
export const packageLawsByName = {
  "E1 derived": declared("E1 derived", [
    g.contained(
      g.on(ResourceDocument, "package", "path", "rootKind", "documentType"),
      g.on(Document, "package", "path", "rootKind", "documentType"),
    ),
    g.contained(
      g.on(
        g.select(Document, (d) => d.ne(d.documentType, "manifest")),
        "package",
        "path",
      ),
      g.on(ResourceDocument, "package", "path"),
    ),
    g.check("E1_derived", ResourceHrefPath, (h) => g.Text.matches(h.target, resolvedPathPattern)),
    g.check("E1_derived", FilePath, (f) => g.Text.matches(f.target, resolvedPathPattern)),
    g.check("E1_derived", Reference, (r) => {
      const packageForm = r.and([
        r.eq(r.kind, itemRefKind),
        r.eq(r.name, "href"),
        g.Text.matches(r.target, packageHrefPattern),
      ]);

      return r.and([
        g.Text.matches(r.target, hrefPathPattern),
        r.or([
          r.and([packageForm, r.in(r.scope, ["package", "unresolved"])]),
          r.and([
            r.not(packageForm),
            r.ne(r.scope, "package"),
            r.or([r.not(g.Text.matches(r.target, externalHrefPattern)), r.eq(r.scope, "external")]),
          ]),
        ]),
        r.or([r.ne(r.scope, "document"), r.eq(r.target, "")]),
      ]);
    }),
    g.check("E1_derived", ReferencePath, (p) => g.Text.matches(p.target, resolvedPathPattern)),
    g.check("E1_derived", TextReference, (r) =>
      r.and([
        g.Text.matches(r.target, hrefPathPattern),
        r.or([r.not(g.Text.matches(r.target, externalHrefPattern)), r.eq(r.scope, "external")]),
        r.or([r.ne(r.scope, "document"), r.eq(r.target, "")]),
      ]),
    ),
    g.check("E1_derived", TextReferencePath, (p) => g.Text.matches(p.target, resolvedPathPattern)),
    ...tokenList(
      SrcsetCandidate,
      Srcset,
      g.check("E1_derived", SrcsetCandidate, (c) =>
        c.and([
          c.or([c.eq(c.at, 0n), g.Text.matches(c.lead, srcsetSeparator)]),
          c.or([c.not(g.Text.matches(c.url, externalHrefPattern)), c.eq(c.scope, "external")]),
          c.ne(c.scope, "document"),
        ]),
      ),
    ),
    g.check("E1_derived", CandidatePath, (p) => g.Text.matches(p.target, resolvedPathPattern)),
  ]),
  "Entry family": declared("Entry family", [
    g.contained(g.on(Entry, "package"), g.on(Package, "package")),
  ]),
  "Entry kind": declared("Entry kind", [
    g.mirrors(
      g.on(Document, "package", "path"),
      g.on(
        g.select(Entry, (e) => e.eq(e.kind, "document")),
        "package",
        "path",
      ),
    ),
    g.mirrors(
      g.on(Media, "package", "path"),
      g.on(
        g.select(Entry, (e) => e.eq(e.kind, "media")),
        "package",
        "path",
      ),
    ),
  ]),
  "File exists": declared("File exists", [
    g.contained(g.on(FilePath, "package", "target"), g.on(Entry, "package", "path")),
    g.contained(g.on(ReferencePath, "package", "target"), g.on(Entry, "package", "path")),
    g.contained(g.on(TextReferencePath, "package", "target"), g.on(Entry, "package", "path")),
    g.contained(g.on(CandidatePath, "package", "target"), g.on(Entry, "package", "path")),
  ]),
  "Href form": declared("Href form", [
    g.check("Href_form", ResourceHref, (h) => h.ne(h.scope, "unresolved")),
    g.check("Href_form", File, (f) => f.ne(f.scope, "unresolved")),
    g.check("Href_form", Reference, (r) => r.ne(r.scope, "unresolved")),
    g.check("Href_form", SrcsetCandidate, (c) => c.ne(c.scope, "unresolved")),
    g.check("Href_form", TextReference, (r) => r.ne(r.scope, "unresolved")),
  ]),
  "Include fragment identifier": declared("Include fragment identifier", [
    g.check("Include_fragment_identifier", Reference, (r) =>
      r.or([r.ne(r.kind, includeKind), r.not(g.Text.matches(r.params, fragmentMark))]),
    ),
  ]),
  "Manifest overlay": declared("Manifest overlay", [
    g.mirrors(
      g.on(ResourceHrefPath, "package", "path", "start"),
      g.on(
        g.select(ResourceHref, (h) => h.eq(h.scope, "entry")),
        "package",
        "path",
        "start",
      ),
    ),
    g.mirrors(
      g.on(ResourceHrefOutside, "package", "path", "start"),
      g.on(
        g.select(ResourceHref, (h) => h.eq(h.scope, "external")),
        "package",
        "path",
        "start",
      ),
    ),
    g.mirrors(
      g.on(FilePath, "package", "path", "start"),
      g.on(
        g.select(File, (f) => f.eq(f.scope, "entry")),
        "package",
        "path",
        "start",
      ),
    ),
    g.mirrors(
      g.on(FileOutside, "package", "path", "start"),
      g.on(
        g.select(File, (f) => f.eq(f.scope, "external")),
        "package",
        "path",
        "start",
      ),
    ),
    g.mirrors(
      g.on(resourceHrefs, "package", "path", "start"),
      g.on(ResourceHref, "package", "path", "start"),
    ),
    g.contained(
      g.on(ResourceHref, "package", "path", "start"),
      g.on(nodesOf("cp:resource"), "package", "path", "start"),
    ),
    g.contained(
      g.on(File, "package", "path", "start"),
      g.on(nodesOf("cp:file"), "package", "path", "start"),
    ),
    g.contained(
      g.on(fileHrefs, "package", "path", "start"),
      g.on(File, "package", "path", "start"),
    ),
  ]),
  "Package sealed": [PackageUnit],
  "Reference overlay": declared("Reference overlay", [
    g.contained(
      g.on(censusAttributes, "package", "path", "start", "name", "kind"),
      g.on(Reference, "package", "path", "start", "name", "kind"),
    ),
    g.contained(
      g.on(Reference, "package", "path", "start", "name"),
      g.on(censusAttributes, "package", "path", "start", "name"),
    ),
    g.contained(
      g.on(entryReferences, "package", "path", "start", "name", "kind"),
      g.on(ReferencePath, "package", "path", "start", "name", "kind"),
    ),
    g.contained(
      g.on(ReferencePath, "package", "path", "start", "name", "kind"),
      g.on(entryReferences, "package", "path", "start", "name", "kind"),
    ),
    g.mirrors(
      g.on(PackageItemRef, "package", "path", "start"),
      g.on(packageReferences, "package", "path", "start"),
    ),
    g.contained(
      g.on(textReferenceNodes, "package", "path", "start", "kind"),
      g.on(TextReference, "package", "path", "start", "kind"),
    ),
    g.contained(
      g.on(TextReference, "package", "path", "start"),
      g.on(textReferenceNodes, "package", "path", "start"),
    ),
    g.contained(
      g.on(entryTextReferences, "package", "path", "start", "kind"),
      g.on(TextReferencePath, "package", "path", "start", "kind"),
    ),
    g.contained(
      g.on(TextReferencePath, "package", "path", "start", "kind"),
      g.on(entryTextReferences, "package", "path", "start", "kind"),
    ),
    g.mirrors(
      g.on(srcsetAttributes, "package", "path", "start"),
      g.on(Srcset, "package", "path", "start"),
    ),
    g.mirrors(
      g.on(entryCandidates, "package", "path", "start", "at"),
      g.on(CandidatePath, "package", "path", "start", "at"),
    ),
  ]),
  RootOfType: declared("RootOfType", [
    g.check("RootOfType", Document, (d) =>
      d.or([
        d.and([d.eq(d.documentType, "manifest"), d.eq(d.path, manifestPath)]),
        d.and([d.ne(d.documentType, "manifest"), d.ne(d.path, manifestPath)]),
      ]),
    ),
    g.contained(g.on(ResourceDocument, "type", "rootKind"), g.on(RootOfType, "type", "root")),
  ]),
  "Stimulus ref target": declared("Stimulus ref target", [
    g.contained(
      g.on(stimulusPaths, "package", "target"),
      g.on(stimulusDocuments, "package", "path"),
    ),
  ]),
} as const;

/**
 * {@link packageLawsByName}'s statements in one list, the module's laws as the schema composes them.
 */
export const packageLaws = Object.values(packageLawsByName).flat();

/**
 * `package.ts`'s relations: the package, its entries and their kinds, its media's digests, the
 * manifest's resources' identifiers and the resolutions of its resources' and files' hrefs, and
 * each document's references with the entries they resolve to, or the other package's item an item
 * ref names, each href's outcome read under the `HrefScope` roster.
 */
export const packageRelations = [
  CandidatePath,
  Entry,
  EntryBody,
  EntryKind,
  File,
  FileOutside,
  FilePath,
  HrefScope,
  Media,
  Package,
  PackageItemRef,
  Reference,
  ReferencePath,
  ResourceDocument,
  ResourceHref,
  ResourceHrefOutside,
  ResourceHrefPath,
  Srcset,
  SrcsetCandidate,
  TextReference,
  TextReferencePath,
] as const;
