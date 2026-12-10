/**
 * The document layer beside `Node`: character data, the document row, namespace declarations and
 * foreign elements' names (plan §1.4; the W5 amendment's C13, C17 and C18; the orchestrator's
 * rulings of 2026-11-06).
 *
 * A node's own characters are one place, `Node.chars` (`#pantry/qti/node.ts`): a text or whitespace
 * node's text, an entity reference's `&name;`, empty elsewhere. So a text, a whitespace run and an
 * entity reference are rows of `Node` by kind, and each arm's law is a row check over `chars`
 * ({@link textChars}, {@link whitespaceChars}, {@link entityRefChars}): no second copy of the text
 * exists, and no containment over unbounded text is needed to
 * prove one, which a B-tree entry could not hold. The string value that TextDomain judges is
 * `Node`'s `Monoid.concat` fold over those characters (Q5.05's law).
 *
 * The other arms, {@link Comment}, {@link Pi} and {@link Doctype}, are narrow relations keyed by their
 * node, `(package, path, start)`, each mirrored with `select(Node, kind = k)`: an arm row names a
 * node of its kind, and a node of its kind has its arm row. A target selected by `kind = k` is a
 * constant selection, so the arm carries the constant and every one of them references one `UNIQUE
 * (package, path, start, kind)` on `Node` (grizzle's README, "Fixed fields": the UNIQUE a fixed
 * target references is the key it holds, or one over more columns). The {@link Document} row and its
 * XML declaration's rows are the document's, keyed `(package, path)`.
 *
 * Each text field's pattern is XML's own production for what it holds, no tighter, except where a
 * key or an index over the field needs a byte bound, which each such field states.
 *
 * @see {@link https://www.w3.org/TR/xml/ | XML 1.0 (Fifth Edition)}
 * @see {@link https://www.w3.org/TR/xml-names/ | Namespaces in XML 1.0 (Third Edition)}
 */
import * as g from "@bjornpagen/grizzle";
import { uriReference, uriScheme } from "@qti-pie/crust/uri.ts";
import { nonElementKinds, openElementClasses } from "#pantry/grammar/kinds.ts";
import {
  Chars,
  DocumentType,
  Flag,
  KindGovernor,
  NodeKind,
  TypeName,
  interactionKinds,
  natural,
} from "#pantry/grammar/install.ts";
import { EntryPath, foreignNameBytes, PackageName } from "#pantry/qti/limits.ts";
import { Node } from "#pantry/qti/node.ts";
import { mathmlNamespace } from "#pantry/vocab/namespaces.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * XML 1.0's `Char` as the body of a class: tab, line feed, carriage return and every scalar from
 * U+0020 but the surrogates, U+FFFE and U+FFFF.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-Char | XML 1.0, Char}
 */
const xmlChar = "\\t\\n\\r\\u{20}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}";

/**
 * XML 1.0's `Char` less its whitespace `S`: what makes a run of character data text rather than
 * whitespace.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-S | XML 1.0, S}
 */
const xmlNonSpace = "\\u{21}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}";

/**
 * The start characters of an NCName beyond ASCII: XML 1.0's `NameStartChar` from U+C0.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-NameStartChar | XML 1.0, NameStartChar}
 */
const nameStartWide =
  "\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2FF}\\u{370}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}";

/**
 * The characters XML 1.0's `NameChar` adds beyond ASCII to `NameStartChar`.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-NameChar | XML 1.0, NameChar}
 */
const nameCharWide = "\\u{B7}\\u{300}-\\u{36F}\\u{203F}-\\u{2040}";

/**
 * An NCName's first character: `NameStartChar` without the colon (Namespaces in XML 1.0, §3).
 *
 * @see {@link https://www.w3.org/TR/xml-names/#NT-NCName | Namespaces in XML 1.0, NCName}
 */
const ncStart = `A-Z_a-z${nameStartWide}`;

/**
 * An NCName's later characters: `NameChar` without the colon.
 */
const ncChar = `\\-.0-9A-Z_a-z${nameStartWide}${nameCharWide}`;

/**
 * An NCName, unanchored.
 */
const ncName = `[${ncStart}][${ncChar}]*`;

/**
 * The text of a node of kind `text`: a run of character data holding a character that is not
 * whitespace (`XdmText`), its references and CDATA sections expanded. A `<` or `&` in it is data,
 * which the writer escapes, so it holds no markup.
 *
 * @see {@link https://www.w3.org/TR/xml/#syntax | XML 1.0, §2.4 Character Data and Markup}
 */
const textChars = g.Text.pattern(`^[${xmlChar}]*[${xmlNonSpace}][${xmlChar}]*$`);

/**
 * The text of a node of kind `ws`: a non-empty run of XML whitespace (`XdmWhitespace`).
 */
const whitespaceChars = g.Text.pattern("^[ \\t\\n\\r]+$");

/**
 * The characters of a node of kind `entityRef`: the reference as written, `&name;`, its name an
 * NCName, since no entity name holds a colon (Namespaces in XML 1.0, §7).
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-EntityRef | XML 1.0, EntityRef}
 */
const entityRefChars = g.Text.pattern(`^&${ncName};$`);

/**
 * XML 1.0's `Char` less `-`: a comment's character that no `-` may precede within it.
 */
const charNoDash =
  "\\t\\n\\r\\u{20}-\\u{2C}\\u{2E}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}";

/**
 * A comment's text, between `<!--` and `-->`: `Char`s with no `--` and no `-` at the end.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-Comment | XML 1.0, Comment}
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
const CommentText = g.law(
  entryOf("XML production"),
  g.str.regex(`^(?:[${charNoDash}]|-[${charNoDash}])*$`),
);

/**
 * A processing instruction's target: an NCName other than `xml` in any letter case, which XML
 * reserves.
 *
 * Without lookarounds, the reserved name is left out by length: one or two characters, three that
 * spell no case of `xml`, or four and more.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-PITarget | XML 1.0, PITarget}
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
const PiTarget = g.law(
  entryOf("XML production"),
  g.str.regex(
    `^(?:[${ncStart}][${ncChar}]?|[A-WYZ_a-wyz${nameStartWide}][${ncChar}]{2}|[Xx](?:[\\-.0-9A-LN-Z_a-ln-z${nameStartWide}${nameCharWide}][${ncChar}]|[Mm][\\-.0-9A-KM-Z_a-km-z${nameStartWide}${nameCharWide}])|[${ncStart}][${ncChar}]{3}[${ncChar}]*)$`,
  ),
);

/**
 * XML 1.0's `Char` less `?`: a character of an instruction's data that is no `?`.
 */
const charNoQuestion =
  "\\t\\n\\r\\u{20}-\\u{3E}\\u{40}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}";

/**
 * XML 1.0's `Char` less `?` and `>`: the character after a run of `?` in an instruction's data, so
 * that the data holds no `?>`.
 */
const charNoClose =
  "\\t\\n\\r\\u{20}-\\u{3D}\\u{40}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}";

/**
 * The rest of an instruction's data after its first character: `Char`s holding no `?>`, unanchored.
 */
const piDataRest = `(?:[${charNoQuestion}]|\\?+[${charNoClose}])*\\?*`;

/**
 * A processing instruction's data after its target and the whitespace that follows it: empty, or
 * `Char`s that start with no whitespace and hold no `?>`.
 *
 * The data starts at its first character that is not whitespace, since the whitespace between the
 * target and the data is `S`, which reads as many characters as it can; a reader gives the data so
 * and a writer puts one space back.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-PI | XML 1.0, PI}
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
const PiData = g.law(
  entryOf("XML production"),
  g.str.regex(
    `^(?:[\\u{21}-\\u{3E}\\u{40}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}]${piDataRest}|\\?+(?:[${charNoClose}]${piDataRest})?)?$`,
  ),
);

/**
 * A document type declaration as written, `<!DOCTYPE` to its closing `>`: its internal subset is
 * kept as text, so its shape past the keyword is the reader's, never re-checked here.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-doctypedecl | XML 1.0, doctypedecl}
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
const DoctypeText = g.law(
  entryOf("XML production"),
  g.str.regex(`^<!DOCTYPE[ \\t\\n\\r][${xmlChar}]*>$`),
);

/**
 * An encoding name, as an XML declaration's `encoding` and the reader's charset labels spell it.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-EncName | XML 1.0, EncName}
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
export const EncName = g.law(entryOf("XML production"), g.str.regex("^[A-Za-z][A-Za-z0-9._\\-]*$"));

/**
 * The XML declaration's `version`, a `VersionNum`, as {@link XmlDecl} holds it.
 *
 * The version is text, not a roster, because `VersionNum` is open: any `1.` and digits is XML 1.0
 * (XML 1.0 §2.8), so a list of versions would refuse a well-formed document.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-VersionNum | XML 1.0, VersionNum}
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
export const XmlVersion = g.law(entryOf("XML production"), g.str.regex("^1\\.[0-9]+$"));

/**
 * The values an XML declaration's `standalone` is written with, as {@link SdDecl} holds them.
 * `Qti` lists this roster beside its relations.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-SDDecl | XML 1.0, SDDecl}
 */
export const XmlStandalone = g.closed.ordered("XmlStandalone", ["yes", "no"]);

/**
 * A namespace declaration's prefix as written: an NCName, or empty for a default declaration
 * (`xmlns="…"`), of any length: Namespaces in XML 1.0 makes a prefix an NCName (§4), which XML puts
 * no bound on (reading `ncname-characters`), so {@link Namespace} keys it by its SHA-256 and no key
 * holds it as itself. No ordered read orders by one: an element's declarations are a set, which the
 * model orders by prefix on the host (`#pantry/model/assemble.ts`).
 *
 * @see {@link https://www.w3.org/TR/xml-names/#ns-decl | Namespaces in XML 1.0, §3 Declaring Namespaces}
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
export const NamespacePrefix = g.law(
  entryOf("XML production"),
  g.str.regex(`^(?:[${ncStart}][${ncChar}]*)?$`),
);

/**
 * A namespace declaration's value as read, after attribute-value normalization: an RFC 3986
 * `URI-reference` (spec reading `namespace-uri`), which Namespaces in XML 1.0 (Third Edition) asks
 * of it ("The attribute's normalized value MUST be either a URI reference — the namespace name
 * identifying the namespace — or an empty string", §3; "An XML namespace is identified by a URI
 * reference [RFC3986]", §2.1), and one that begins with a scheme, a `URI` (RFC 3986 §3), or the
 * empty string. The empty string is a `relative-ref` of an empty path; the reader admits it only
 * where an unprefixed declaration undeclares the default namespace. Any other relative reference,
 * deprecated (§2.2), is refused here, a stated limit of pantry's subset: a document that declares
 * one has no Canonical XML form ("implementations of XML canonicalization MUST report an operation
 * failure on documents containing relative namespace URIs", Canonical XML 1.0 §2.1), so its export
 * could not be held canonical-equal to it (`#pantry/export/compare.ts`). The scheme's pattern is
 * crust's `uriScheme`, the one canonicalization refuses such a name by. Its characters are
 * US-ASCII, so a space, a `%` with no two hex digits after it and any character beyond ASCII are
 * refused, as is an IP literal that is no IPv6 or IPvFuture address and a port that is not digits.
 * The foreign names' namespaces (`ForeignNamespace`, the open names' `uri`) come from these
 * declarations, so they need no pattern of their own. The reference's pattern is crust's
 * `uriReference`, the one crust's reader holds an XML 1.0 namespace name to
 * (`@qti-pie/crust/uri.ts`). The law oracle judges the pattern by its own recogniser of Appendix
 * A's grammar (`#pantry/test/uri-reference.ts` `isNamespaceName`).
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 *
 * @see {@link https://www.w3.org/TR/xml-names/#ns-decl | Namespaces in XML 1.0, §3 Declaring Namespaces}
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-4.1 | RFC 3986, §4.1 URI Reference}
 */
export const NamespaceUri = g.law(
  entryOf("Namespace name"),
  g.str.and(g.str.regex(`^${uriReference}$`), g.str.regex(`^(?:${uriScheme}[!-~]*)?$`)),
);

/**
 * A foreign element's namespace name, empty for none, of XML `Char`s and at most `foreignNameBytes`
 * UTF-8 bytes (`#pantry/qti/limits.ts`): half of what the regex engine reads of its expanded name
 * ({@link ExpandedName}), a stated limit of the representation. A foreign parent's namespace is
 * read through a containment into `OpenElementName(package, path, start, namespace)`, and an open
 * attribute's element namespace through another.
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
export const ForeignNamespace = g.law(
  entryOf("Key text bound"),
  g.str.bytes(foreignNameBytes, Chars),
);

/**
 * A foreign element's local name: an NCName of at most `foreignNameBytes` UTF-8 bytes
 * (`#pantry/qti/limits.ts`): XML puts no bound on a name (reading `ncname-characters`), and its
 * {@link OpenElementName}'s `expanded` spelling is matched in a query, which grizzle reads only
 * over a text of at most the regex engine's bytes, so a longer one is refused as a stated limit of
 * the representation, "Key text bound". An open attribute's local name is matched by no query and
 * is of any length (`OpenLocal` of `#pantry/qti/attributes.ts`).
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
const ForeignLocal = g.law(
  entryOf("Key text bound"),
  g.str.bytes(foreignNameBytes, g.str.regex(`^${ncName}$`)),
);

/**
 * A foreign element's expanded name as `namespace}local`, its {@link OpenElementName}'s `expanded`:
 * a {@link ForeignNamespace}, the brace and a {@link ForeignLocal}, within the regex engine's bytes
 * (`matchedTextBytes`), the subject a query matches its parent's name patterns against.
 *
 * Exported for `src/import/refusal.ts`, which names its pattern law.
 */
export const ExpandedName = g.law(
  entryOf("Key text bound"),
  g.str.bytes(foreignNameBytes + 1 + foreignNameBytes, Chars),
);

/**
 * A comment node's text, keyed by its node (`XdmComment`).
 */
export const Comment = g.law(
  entryOf("comment arm"),
  g.relation(
    "Comment",
    { package: PackageName, path: EntryPath, start: natural, value: CommentText },
    ["package", "path", "start"],
  ),
);

/**
 * A processing instruction node's target and data, keyed by its node (`XdmPi`).
 */
export const Pi = g.law(
  entryOf("pi arm"),
  g.relation(
    "Pi",
    { data: PiData, package: PackageName, path: EntryPath, start: natural, target: PiTarget },
    ["package", "path", "start"],
  ),
);

/**
 * The document node's doctype child, its declaration as written, keyed by its node (`XdmDoctype`).
 */
export const Doctype = g.law(
  entryOf("doctype arm"),
  g.relation(
    "Doctype",
    { package: PackageName, path: EntryPath, start: natural, value: DoctypeText },
    ["package", "path", "start"],
  ),
);

/**
 * The document row, one per document node, keyed by its entry's `(package, path)` (plan §1.4): the
 * entry it was read from, the charset it was decoded under and the one it is written back in, its
 * root element's kind, and its type: the manifest, or the type of the resource that lists it, which
 * is a row of its own (`ResourceDocument` of `#pantry/qti/package.ts`). Its XML declaration is no
 * field of it: the declaration is optional, and so are its encoding and standalone parts (XML 1.0
 * §2.8), so each is a row of its own, {@link XmlDecl}, {@link EncodingDecl} and {@link SdDecl},
 * written only where the document writes it.
 *
 * - `package` and `path` are its `Entry`'s, its key, which Q5.06's P3 states.
 * - `rootKind` is a `NodeKind` handle, the root element's kind, which a containment from the root
 *   element proves. `RootOfType`'s payload is over `NodeKind` too, so P2 compares them directly.
 * - `documentType` is the document's type in its package (spec reading `document-type-total`):
 *   `manifest` for the package's manifest, which no resource lists, else the type of the resource
 *   that lists it, whose `ResourceDocument` row Q5.06's P1 and P2 judge. It is the one row that
 *   holds it: a law that tells the manifest's elements, or a record file's, from another document's
 *   matches this row at the element's `(package, path)` (decision S3), or reads the manifest's
 *   path, which `RootOfType` holds to be the manifest's alone.
 * - **its context** (spec readings `inclusion-cycles` and `fragment-placement`): the flags and the
 *   nearest interaction every node of the document stands under from outside its tree, so an
 *   included fragment's content is judged where it is included. `context` is the union of the
 *   ancestries of the sites that name the document (Q5.13's `SiteTarget`, counted by `targetedBy`
 *   and folded by `Monoid.or`), empty where none does: a ban is a disjointness, so the union is
 *   exact for every placement. It is stored here alone: a node's own `ancestry` is its ancestry
 *   within the document, and a law that reads the flags a node stands under unites the two (the
 *   query `ContextNode`, `#pantry/qti/names.ts`). `contextNearest`, `contextNearestKind` and
 *   `contextPath`, the nearest interaction a node of the document stands in where none of its own
 *   document encloses it, are read the same way. `contextPath`, `contextNearest` and
 *   `contextNearestKind` are the host's: its own path, its document node's position, 0, and
 *   `document`, or the document and position of the one interaction the first site that names the
 *   document stands in; a site that stands in another places it unjudged, `UnplacedInclude`'s
 *   `context` (spec reading `fragment-placement`).
 * - **its assembly** (spec readings `inclusion-cycles` and `fragment-placement`): `assembled`, the
 *   host's, whether the document is in an assembly (it has a Q5.13 `AssembledDocument` row: a test
 *   or a section, or a document that holds a site or that a site names), so its IDREFs resolve per
 *   instance of its assemblies rather than in it alone (Q5.07), and it heads an assembly of its own
 *   exactly where no include splices it in place (the query `HeadDocument` of
 *   `#pantry/qti/queries.ts`, spec reading `fragment-placement`); and the counts its instances
 *   copy, drawn: `bindings`, `choices` and `hottexts` (Q5.09's `BindingName`, `Choice` and
 *   `Hottext` rows) and `ids` (Q5.07's `DocumentId` rows).
 * - **its document node's copies:** `nodeChildren`, the document node's own, so the row states the
 *   node's context. What every document node holds alike is no field: the containment's target is
 *   the document nodes, governed by and of kind `document` under a `document` parent, at start 0,
 *   fields grizzle fixes beyond the target's terms (its fixed target, grizzle's README "Fixed
 *   fields"), held by `Node`'s key `(package, path, start)`. Both tables are written whole with
 *   their package and never changed, and the target's selection compares fields with literals, so
 *   the judge holds the containment at COMMIT with no column, UNIQUE or index of its own (grizzle's
 *   "A unit-local containment with a selected side is the judge's").
 */
export const Document = g.law(
  entryOf("Document"),
  g.relation(
    "Document",
    {
      assembled: g.bool,
      bindings: g.drawn(natural),
      charset: EncName,
      choices: g.drawn(natural),
      context: g.accumulated(g.bit(Flag), g.Bit.of(Flag, [])),
      contextNearest: natural,
      contextNearestKind: g.closedId(NodeKind),
      contextPath: EntryPath,
      documentType: g.closedId(DocumentType),
      exportCharset: EncName,
      hottexts: g.drawn(natural),
      ids: g.drawn(natural),
      nodeChildren: natural,
      package: PackageName,
      path: EntryPath,
      rootKind: g.closedId(NodeKind),
      targetedBy: g.drawn(natural),
    },
    ["package", "path"],
  ),
);

/**
 * A document's XML declaration, keyed by its document, where the document writes one: the
 * `version` its `VersionInfo` writes, which every declaration writes (XML 1.0 §2.8, `XMLDecl ::=
 * '<?xml' VersionInfo EncodingDecl? SDDecl? S? '?>'`). A document that writes none has no row.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-XMLDecl | XML 1.0, XMLDecl}
 */
export const XmlDecl = g.law(
  entryOf("Document"),
  g.relation("XmlDecl", { package: PackageName, path: EntryPath, version: XmlVersion }, [
    "package",
    "path",
  ]),
);

/**
 * The `encoding` an XML declaration writes, keyed by its document, where the declaration
 * writes one (`EncodingDecl?`), as written: an encoding name. A declaration that writes none has
 * no row.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-EncodingDecl | XML 1.0, EncodingDecl}
 */
export const EncodingDecl = g.law(
  entryOf("Document"),
  g.relation("EncodingDecl", { encoding: EncName, package: PackageName, path: EntryPath }, [
    "package",
    "path",
  ]),
);

/**
 * The `standalone` an XML declaration writes, keyed by its document, where the declaration
 * writes one (`SDDecl?`): `yes` or `no`, as written. A declaration that writes none has no row.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-SDDecl | XML 1.0, SDDecl}
 */
export const SdDecl = g.law(
  entryOf("Document"),
  g.relation(
    "SdDecl",
    { package: PackageName, path: EntryPath, standalone: g.closedId(XmlStandalone) },
    ["package", "path"],
  ),
);

/**
 * The forms an XML declaration takes (XML 1.0 §2.8, `XMLDecl ::= '<?xml' VersionInfo EncodingDecl?
 * SDDecl? S? '?>'`), the tags of {@link XmlDeclaration}: none written, or a version alone, with an
 * encoding, with a standalone, or with both.
 */
export const XmlDeclarationForm = g.closed.ordered("XmlDeclarationForm", [
  "undeclared",
  "version",
  "encoding",
  "standalone",
  "full",
]);

/**
 * A document's XML declaration as one value, the export's read of {@link XmlDecl},
 * {@link EncodingDecl} and {@link SdDecl} at the document's key (`#pantry/export/scan.ts`): one arm
 * a form, each carrying exactly the parts that form writes, so no part is a maybe. No relation
 * stores it; a query's head makes it, each arm by its own rule, which the three relations' rows (or
 * their absence) at the document's key select. A flat sum, since an arm's field is never itself a
 * variant.
 */
export const XmlDeclaration = g.variant("XmlDeclaration", XmlDeclarationForm, {
  encoding: { encoding: EncName, version: XmlVersion },
  full: { encoding: EncName, standalone: g.closedId(XmlStandalone), version: XmlVersion },
  standalone: { standalone: g.closedId(XmlStandalone), version: XmlVersion },
  undeclared: {},
  version: { version: XmlVersion },
});

/**
 * A namespace declaration on an element (`XdmNamespace`), keyed by its element and its place among
 * the element's declarations as written, `at`, from 0: a set, since an element's namespace
 * attributes are one (Infoset [namespace attributes]), and a prefix is declared once on an element
 * (Namespaces in XML 1.0, §3: an element's attributes are distinct by name), which "Namespace
 * family" holds by `prefixDigest`, the prefix's SHA-256, since no bound limits a prefix. Its
 * element is its node ("Namespace family"); no law reads how many an element holds, so no count of
 * them is stored.
 */
export const Namespace = g.law(
  entryOf("Namespace family"),
  g.relation.generated(
    "Namespace",
    {
      at: natural,
      package: PackageName,
      path: EntryPath,
      prefix: NamespacePrefix,
      start: natural,
      uri: NamespaceUri,
    },
    ["package", "path", "start", "at"],
    (n) => ({
      prefixDigest: g.law(entryOf("E1 derived"), g.generated(g.sha256, g.Crypto.sha256(n.prefix))),
    }),
  ),
);

/**
 * A foreign element's expanded name, keyed by its node (`OpenElementNameRow`): the namespace name,
 * empty for none, and the local name ({@link ForeignLocal}), and the database's spelling of the two
 * as one text, `namespace}local` (`expanded`), the subject its parent's name patterns are matched
 * against (`#pantry/grammar/names.ts`, `KindByNameUnder`), since a query matches no concatenation
 * it would build. Its prefix is its node's. Its kind and parent, its parent's kind and its
 * parent's namespace (`KindNamespace`'s for a parent of a kind, the parent's own row's for a
 * foreign parent) are read where its laws need them, through `Node`
 * (`#pantry/qti/overlay-queries/chardata.ts`).
 */
export const OpenElementName = g.law(
  entryOf("OpenElementName"),
  g.relation.generated(
    "OpenElementName",
    {
      local: ForeignLocal,
      namespace: ForeignNamespace,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
    (o) => ({
      expanded: g.law(
        entryOf("E1 derived"),
        g.generated(ExpandedName, g.Text.concat(g.Text.concat(o.namespace, "}"), o.local)),
      ),
    }),
  ),
);

/**
 * A foreign element's governing type, keyed by its node, where its `xsi:type` gives it one: the
 * type its `xsi:type` names, where that resolves to a type its document's schema set holds or a
 * built-in (XML Schema 1.0 Part 1, §3.3.4, Schema-Validity Assessment (Element), clause 1.2; spec
 * readings `wildcard-xsi-type` and `wildcard-global-declarations`). A foreign element with no
 * `xsi:type`, or one naming no such type, is assessed laxly and has none.
 *
 * - **the host's:** `type`, the shred's reading of the `xsi:type`. Its node's governor and kind and
 *   its parent's namespace, which `TypeAvailable` reads the type against, are read through `Node`
 *   (`#pantry/qti/overlay-queries/chardata.ts`).
 */
export const OpenElementType = g.law(
  entryOf("E1 derived"),
  g.relation(
    "OpenElementType",
    { package: PackageName, path: EntryPath, start: natural, type: g.closedId(TypeName) },
    ["package", "path", "start"],
  ),
);

/**
 * The root element of each document: the document node's one child that is an element. Its parent
 * copy reads `document`, its `(package, path)` its document's, and every other child of the
 * document node is a doctype, a comment or an instruction.
 */
const rootElements = g.select(Node, (n) =>
  n.and([n.eq(n.parentKind, "document"), n.not(n.in(n.kind, nonElementKinds))]),
);

/**
 * The document nodes, one per document at start 0 (N1), read at `(package, path)`: a fixed target,
 * its `start` and `kind` fixed by the selection, so `Node`'s key keys it.
 */
const documentNodes = g.select(Node, (n) => n.and([n.eq(n.kind, "document"), n.eq(n.start, 0n)]));

/**
 * Every statement over the document layer's character data, documents, namespaces and foreign
 * names, each `check` named by its oracle law with spaces written as underscores:
 *
 * - **the arms both ways** ("text arm" to "doctype arm"): a node of kind text, ws or entityRef holds
 *   its pattern's characters, and `Node`'s own `E1_derived` empties every other node's; a comment,
 *   an instruction and a doctype are each one arm row of their node, and their node is of their
 *   kind.
 * - **"Document":** one row per document node, both ways; its root kind is its root element's; its
 *   XML declaration, where it writes one, is a document's; and an `encoding` or a `standalone` is a
 *   declaration's, since neither is written outside one (XML 1.0 §2.8, `XMLDecl`).
 * - **its context** (spec reading `fragment-placement`): (`E1_derived`) its nearest interaction is
 *   the document node itself, at 0 in its own path, unless sites name the document from inside one
 *   interaction; its document node's own `children` are its `nodeChildren`, through a containment
 *   into the document node its target fixes.
 * - **"Namespace family":** each element's declarations stand at its node, one per prefix by the key
 *   (Namespaces in XML 1.0, §3: a prefix is declared once on an element, since an element's
 *   attributes are distinct by name).
 * - **"OpenElementName":** one row per foreign element, both ways: every node of a foreign kind has
 *   its row, and each row stands at a node, its kind one of the three classes, which
 *   `Foreign_element_class`'s first conjunct holds.
 * - **its type** (`E1_derived`): an {@link OpenElementType} is a foreign element's, and its node's
 *   governor is the one its type gives (`typeGovernorOf`); a foreign element no type governs is
 *   governed by its kind, so one whose governor is another has its type.
 * - **"Foreign element class"** (rule `unmodeled-vocabulary`): its stored namespace agrees with its
 *   class against its parent's, as XML Schema 1.0 Part 1 §3.10.4 classes a wildcard's names:
 *   `no-namespace-element` in none, `own-namespace-element` in its parent's, `foreign-element` in
 *   another; the parent's namespace is `KindNamespace`'s for a parent of a kind and the parent's
 *   own row's for a foreign one. And on `Node` (C4), an element in no namespace is written with no
 *   prefix: a prefixed name is in its prefix's namespace, and no prefix binds the empty one
 *   (Namespaces in XML 1.0, §5, "Namespace constraint: No Prefix Undeclaring"), so only an
 *   unprefixed name is in none (§6.2).
 * - **"OpenElementName canonical"** (C8): no foreign element bears the expanded name of an element
 *   kind its parent admits there, since that name resolves to the kind (XML Schema 1.0 Part 1,
 *   §3.3.4 clauses 1.1.1.2 and 1.1.1.3.2, with §3.10.4 clause 2; shred reads it so).
 *   `KindByNameUnder` holds each parent's names as one pattern over `namespace}local`, the subject
 *   built by `Text.concat`, since a closed relation's key is closed ids only.
 * - **"XsiType available"** (C15, C36; spec readings `wildcard-xsi-type` and
 *   `wildcard-global-declarations`): a foreign element's governing type, its
 *   {@link OpenElementType} where it has one, is one its document's schema set holds or XML
 *   Schema's own, read from its parent's namespace through `TypeAvailable`; under a parent of no
 *   vocabulary's namespace, which stands in documents of every set, any type stands. Which set a
 *   document is assessed against is not on `Node`, so the parent's namespace stands for it: reading
 *   `wildcard-global-declarations`'s recorded limit.
 * - **"Strictly held"** (C44, C13; spec readings `nested-root-in-wildcard` and
 *   `wildcard-global-declarations`): a foreign element its parent's model holds only by `strict`
 *   wildcards (`StrictlyHeld`) has a governing type, its {@link OpenElementType}, since without one
 *   XML Schema cannot assess it (§3.10.4 clause 2, §3.3.5 [validity] clause 1.1.3), unless its
 *   expanded name is one of reading `nested-root-in-wildcard`'s roots its documents' schema set
 *   declares there (`HeldRootsUnder`), which the wildcard assesses against that declaration
 *   (`cp:manifest` under `drd:accessForAllResource`). shred refuses the rest as
 *   `strict-undeclared`.
 * - **"MathML foreign element"** (reading `mathml-validity`): no foreign element is in MathML's
 *   namespace.
 *
 * Every law over a foreign element's name or type that reads its node's kind, parent or governor,
 * or its parent's kind or namespace, is a rule over a query
 * (`#pantry/qti/overlay-queries/chardata.ts`): the type's governor, "Foreign element class" over
 * the name, "OpenElementName canonical", "XsiType available" and "Strictly held".
 */
export const chardataLawsByName = {
  Document: declared("Document", [
    g.mirrors(g.on(Document, "package", "path"), g.on(documentNodes, "package", "path")),
    g.contained(
      g.on(rootElements, "package", "path", "kind"),
      g.on(Document, "package", "path", "rootKind"),
    ),
    g.contained(g.on(XmlDecl, "package", "path"), g.on(Document, "package", "path")),
    g.contained(g.on(EncodingDecl, "package", "path"), g.on(XmlDecl, "package", "path")),
    g.contained(g.on(SdDecl, "package", "path"), g.on(XmlDecl, "package", "path")),
  ]),
  "E1 derived": declared("E1 derived", [
    g.contained(
      g.on(Document, "package", "path", "nodeChildren"),
      g.on(
        g.select(Node, (n) =>
          n.and([
            n.eq(n.governor, "document"),
            n.eq(n.kind, "document"),
            n.eq(n.parentKind, "document"),
            n.eq(n.start, 0n),
          ]),
        ),
        "package",
        "path",
        "children",
      ),
    ),
    g.check("E1_derived", Document, (d) =>
      d.or([
        d.and([
          d.eq(d.contextNearestKind, "document"),
          d.eq(d.contextNearest, 0n),
          d.eq(d.contextPath, d.path),
        ]),
        d.and([d.in(d.contextNearestKind, interactionKinds), d.gt(d.targetedBy, 0n)]),
      ]),
    ),
    g.contained(
      g.on(OpenElementType, "package", "path", "start"),
      g.on(OpenElementName, "package", "path", "start"),
    ),
    g.contained(
      g.on(
        g.select(Node, (n) =>
          n.and([
            n.in(n.kind, openElementClasses),
            n.ne(n.governor, KindGovernor.at("governor", n.kind)),
          ]),
        ),
        "package",
        "path",
        "start",
      ),
      g.on(OpenElementType, "package", "path", "start"),
    ),
  ]),
  "Foreign element class": declared("Foreign element class", [
    g.check("Foreign_element_class", Node, (n) =>
      n.or([n.ne(n.kind, "no-namespace-element"), n.eq(n.prefix, "")]),
    ),
  ]),
  "MathML foreign element": declared("MathML foreign element", [
    g.check("MathML_foreign_element", OpenElementName, (o) => o.ne(o.namespace, mathmlNamespace)),
  ]),
  "Namespace family": declared("Namespace family", [
    g.contained(
      g.on(Namespace, "package", "path", "start"),
      g.on(Node, "package", "path", "start"),
    ),
    g.key(g.on(Namespace, "package", "path", "start", "prefixDigest")),
  ]),
  OpenElementName: declared("OpenElementName", [
    g.contained(
      g.on(OpenElementName, "package", "path", "start"),
      g.on(Node, "package", "path", "start"),
    ),
    g.contained(
      g.on(
        g.select(Node, (n) => n.in(n.kind, openElementClasses)),
        "package",
        "path",
        "start",
      ),
      g.on(OpenElementName, "package", "path", "start"),
    ),
  ]),
  "comment arm": declared("comment arm", [
    g.mirrors(
      g.on(Comment, "package", "path", "start"),
      g.on(
        g.select(Node, (n) => n.eq(n.kind, "comment")),
        "package",
        "path",
        "start",
      ),
    ),
  ]),
  "doctype arm": declared("doctype arm", [
    g.mirrors(
      g.on(Doctype, "package", "path", "start"),
      g.on(
        g.select(Node, (n) => n.eq(n.kind, "doctype")),
        "package",
        "path",
        "start",
      ),
    ),
  ]),
  "entityRef arm": declared("entityRef arm", [
    g.check("entityRef_arm", Node, (n) =>
      n.or([n.ne(n.kind, "entityRef"), g.Text.matches(n.chars, entityRefChars)]),
    ),
  ]),
  "pi arm": declared("pi arm", [
    g.mirrors(
      g.on(Pi, "package", "path", "start"),
      g.on(
        g.select(Node, (n) => n.eq(n.kind, "pi")),
        "package",
        "path",
        "start",
      ),
    ),
  ]),
  "text arm": declared("text arm", [
    g.check("text_arm", Node, (n) =>
      n.or([n.ne(n.kind, "text"), g.Text.matches(n.chars, textChars)]),
    ),
  ]),
  "ws arm": declared("ws arm", [
    g.check("ws_arm", Node, (n) =>
      n.or([n.ne(n.kind, "ws"), g.Text.matches(n.chars, whitespaceChars)]),
    ),
  ]),
} as const;

/**
 * {@link chardataLawsByName}'s statements in one list, the module's laws as the schema composes
 * them.
 */
export const chardataLaws = Object.values(chardataLawsByName).flat();

/**
 * `chardata.ts`'s relations and roster: character data, documents, namespaces and foreign names.
 */
export const chardataRelations = [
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
  XmlDeclarationForm,
  XmlStandalone,
] as const;
