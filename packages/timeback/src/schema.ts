/**
 * Timeback's level, `Timeback` (DRAFT, lane DOC-LEVEL, for Bjorn's approval), its own installation
 * over pantry's `Qti`, whose packages stay insert-only and whose schema it leaves as it is: QTI
 * documents addressed by a key that outlives each of their contents. A key is `(kind, identifier)`,
 * the identifier its callers name it by (Timeback's, in every URL). Each content a key ever had is
 * a version, numbered from 0 with no gap, and each kept version names one admitted document,
 * `(package, path)`, of a one-document package named by the converted document's digest, which
 * pantry's admission judged whole. A change of content never touches a package: it publishes
 * another and adds a version. The key's changing facts (its revision, its times, its owner, its
 * withdrawal and whether it holds metadata) are open rows in the key's own unit, so a write holds
 * that key alone and every check it makes is a probe of it.
 *
 * - **{@link DocumentKey}** `(kind, identifier) → name, floor`: the key, kept for good once written,
 *   so no revision of it repeats. `name` is the NCName every version's document carries as its
 *   `identifier`, given at the key's first admission and never changed, unique per kind; `floor`
 *   the revision a change of this store starts above (Timeback's `last_value` read at the freeze,
 *   or 0 for a key this store created), so no tag a caller read before the switch matches a
 *   document changed after it.
 * - **{@link DocumentChange}** `(kind, identifier, at) → seq, revision, created, standing,
 *   metadataSeq, ownerSeq`: closed, one row per change of the key (content, metadata, withdrawal,
 *   revival, owner), its `at` the database's clock, stamped, strictly rising within the key. Its
 *   `seq` is gapless from 0 and a key of the key's changes ("Changes gapless"): a write states the
 *   seq after the one it read, so a write that read a change another write has since followed meets
 *   that write's row at `(kind, identifier, seq)` and is refused whole, its package with it, which
 *   is If-Match's 412 and a lost race alike. Its `revision` (the ETag) is unique within the key, so
 *   no tag repeats. `created` is the instant of the change that created or revived the key, a
 *   reference into the key's own changes; `updatedAt` is `at`. {@link CurrentChange}, derived and
 *   stored, is its latest.
 * - **{@link DocumentVersion}** `(kind, identifier, number) → content`: every number the key's
 *   history holds, gapless from 0 ("Versions gapless"), `kept` or `lost` (a version the source
 *   store never kept, or whose content no conversion admits: `?version=` answers 404 there, as
 *   Timeback does). Its `prior` is generated, the number before it, which the current version's
 *   negation reads.
 * - **{@link VersionDocument}** `(kind, identifier, number) → package, path, root`: the kept arm, the
 *   pantry document a kept version is, whose root is the element of its kind.
 * - **{@link CurrentVersion}**, derived and stored: each key's greatest version, the one no version
 *   follows. grizzle keeps it at every COMMIT under the key's borrow, so the current pointer is
 *   never written by hand and never disagrees with the versions; it is always kept ("Current
 *   version kept").
 * - **{@link DocumentOwner}** `(kind, identifier, seq) → owner`: closed, the owner a change set, a
 *   row only where that change left the key owned; each change names the change whose owner holds
 *   (`ownerSeq`), so an owner read at a change is immutable.
 * - **{@link DocumentMetadata}** `(kind, identifier, seq)`: closed, a row only where that change
 *   wrote a metadata object, `{}` included, so absent and empty stay two facts; each change names
 *   the change whose metadata holds (`metadataSeq`). Each metadata key the census finds is a
 *   relation of its own keyed `(kind, identifier, seq)` beside it (Decision 10), added with the
 *   census; none is guessed here. A read of a change's metadata is immutable, so a GET never
 *   tears.
 * - **{@link ChoiceRename}** `(kind, identifier, number, response, old) → new`: the conversion's
 *   renamed choice identifiers of one kept item version, injective per response.
 * - **{@link StoredContent}** `package → path, xml, content, digest`: each package's one document and
 *   the texts a GET returns of it, stored once: its canonical XML and QTI-service's JSON of its
 *   content, the XML's SHA-256 generated, so a content is named by its own bytes. A package is
 *   named `p` and seven base-36 digits from one increasing counter (`#timeback/package-name.ts`).
 * - **{@link VersionBody}** `(kind, identifier, number) → body`: the JSON body a GET returns of a
 *   kept version, which carries write-time fields beside the document's.
 * - **{@link ContentSlot}** and **{@link BodySlot}**: each media reference of those texts, by its
 *   UTF-16 range, in text order, so a GET fills each signed address in without parsing a text.
 * - **{@link VersionSource}** `(kind, identifier, number) → digest`: the digest of the source each
 *   kept version was written from, which a write compares to tell whether its content changed.
 *
 * A GET is one statement of key probes (`replyOf` of `#timeback/logins.ts`): the key's latest
 * change, its current version, the content and the body, stored whole, with their slots.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { NodeKind } from "@qti-pie/pantry/grammar/install.ts";
import { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";

/**
 * Pantry's document relation, which a kept version names, and its references, which a test's item
 * refs and an item's stimulus refs are.
 */
const { Document, Media, Package, Reference } = Qti.relations;

/**
 * An NCName (Namespaces in XML 1.0, §3), the pattern pantry's `limits.ts` holds a package's name
 * to, restated here since pantry exports the type and not its pattern.
 *
 * @see {@link https://www.w3.org/TR/xml-names/#NT-NCName | Namespaces in XML 1.0, NCName}
 */
const ncName =
  "[A-Z_a-z\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2FF}\\u{370}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}][\\-.0-9A-Z_a-z\\u{B7}\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{203F}-\\u{2040}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}]*";

/**
 * The document level's laws, by name, each with where it comes from.
 */
export const documentLaws = {
  "Changes gapless": {
    source:
      "plan §4 (ETag, If-Match) and Neon DOC-LEVEL review 1 and 3: every change of a key is a row at the next seq, so a stale writer meets the key",
  },
  "Choice rename": {
    source:
      "timeback-qti-merge plan §2 (choice identifiers that are not identifiers) and Neon round (c) 11: one rename per (item, version, response, old), injective, never the identity",
  },
  "Created at a change": {
    source:
      "plan §3 (QtiTimes): createdAt is the instant of the create or revival, on the database's clock",
  },
  "Current change": {
    source: "every key has a latest change, derived and stored",
  },
  "Current version kept": {
    source:
      "plan §3: the current version is always a document; a version no conversion admits answers 404 and does not block the current one",
  },
  "Document key": {
    source:
      "plan §3 (QtiKey, QtiName): a key is kept for good; its NCName is unique per kind, given once",
  },
  "Document of its kind": {
    source:
      "plan §3 and Neon round (d) 8: a kept version is a pantry document whose root element is its kind's",
  },
  "Fact of a change": {
    source:
      "Neon DOC-LEVEL review 2: an owner and a metadata object are facts a change set, named by the key's changes, immutable once read",
  },
  "Reference target": {
    source:
      "plan §3 (tests across packages) and QTI-service's Neon round: each outside reference names a stored key, typed by kind, keyed by pantry's reference row",
  },
  "Repair of a version": {
    source:
      "plan §2 and FALLBACK-CENSUS: each repair the converter writes into a kept version is recorded by its id",
  },
  "Revision once": {
    source: "plan §3: no tag of a key repeats",
  },
  "Media slot": {
    source:
      "lane READ-PATH with SCHEMA-AUDIT (Bjorn: derived facts stored): each media reference of a reply's text is a slot of its UTF-16 range, in text order, within its text, naming a media file of its package, so a read fills each address without parsing the text",
  },
  "Stored content": {
    source:
      "lane READ-PATH (Neon: digest names cost 2.2x index bytes and random inserts): a package is named p and 7 base-36 digits, increasing; a stored content is its texts, named by its XML's digest, which PostgreSQL computes, so the same content is one package, and every version's package is one",
  },
  "Version body": {
    source:
      "lane READ-PATH (QTI-service: the body carries write-time fields): every kept version stores its body, and nothing else does",
  },
  "Version source": {
    source:
      "lane READ-PATH (QTI-service's Neon review, finding 4): unchanged is judged on the source as written, never on the converted digest, so a converter release mints no version",
  },
  "Version kind": {
    source: "Neon round (d) 8: a version is kept or lost, and a kept one names its document",
  },
  "Versions gapless": {
    source:
      "beyond-qti-2 0019: no writer moves a version back or skips one; Timeback's numbers kept as they are",
  },
} as const;

/**
 * A declaration with its law's catalog entry.
 *
 * @param name - The law's name in {@link documentLaws}.
 * @param declaration - The declaration the law comes from.
 * @returns The declaration, carrying the entry.
 */
const named = <const S extends Parameters<typeof g.law>[1]>(
  name: keyof typeof documentLaws,
  declaration: Parameters<typeof g.law<string, S>>[1],
): S => g.law<string, S>({ name, source: documentLaws[name].source }, declaration);

/**
 * The kinds of document a key names: Timeback's three collections, each one root element.
 */
export const DocumentKind = g.closed.ordered("DocumentKind", ["item", "stimulus", "test"]);

/**
 * The root element of each kind's documents.
 */
export const KindRoot = g.closed.relation(
  "KindRoot",
  { kind: g.closedId(DocumentKind), root: g.closedId(NodeKind) },
  ["kind"],
  [
    { kind: "item", root: "qti-assessment-item" },
    { kind: "stimulus", root: "qti-assessment-stimulus" },
    { kind: "test", root: "qti-assessment-test" },
  ],
);

/**
 * What a version holds: its document, or nothing kept.
 */
export const VersionContent = g.closed.unordered("VersionContent", ["kept", "lost"]);

/**
 * The most UTF-8 bytes of a key's identifier. DRAFT: Timeback's identifiers are unbounded
 * (`z.string()`); the census measures the longest, and this bound is set from it before the load.
 */
export const identifierMaxBytes = 512;

/**
 * A document's identifier as its callers name it: any nonempty text of no control character,
 * within {@link identifierMaxBytes}.
 */
export const DocumentIdentifier = g.str.and(
  g.str.bytes(identifierMaxBytes),
  g.str.regex("^[^\\u{1}-\\u{1F}\\u{7F}]+$", "u"),
);

/**
 * The unit of a document's key: every write of a key's facts holds that key alone, so no write
 * waits on another key's (grizzle Units). A unit states no law of its own; only a sealed one does.
 */
const timebackKey = g.unit("TimebackKey", {
  identifier: DocumentIdentifier,
  kind: g.closedId(DocumentKind),
});

/**
 * The NCName a key's documents carry as their `identifier`.
 */
export const DocumentName = g.str.and(g.str.bytes(255), g.str.regex(`^${ncName}$`, "u"));

/**
 * Who owns a key: the `sub` of the token that created or claimed it (a Cognito user's id, or a
 * client's id under client credentials), printable ASCII. DRAFT bound, set from the census.
 */
export const OwnerSub = g.str.and(g.str.bytes(256), g.str.regex("^[!-~]+$", "u"));

/**
 * A choice identifier as the source wrote it, before the conversion renamed it. DRAFT bound.
 */
export const SourceChoice = g.str.and(
  g.str.bytes(255),
  g.str.regex("^[^\\u{1}-\\u{1F}\\u{7F}]*$", "u"),
);

/**
 * A document key's fields: every relation of the level leads its key with them.
 */
const keyed = { identifier: DocumentIdentifier, kind: g.closedId(DocumentKind) } as const;

export const DocumentKey = named(
  "Document key",
  g.relation("DocumentKey", { ...keyed, floor: g.natural, name: DocumentName }, [
    "kind",
    "identifier",
  ]),
);

/**
 * A key's standing: live, or withdrawn (Timeback's delete).
 */
export const Standing = g.closed.ordered("Standing", ["live", "withdrawn"]);

export const DocumentChange = named(
  "Changes gapless",
  g.relation.generated(
    "DocumentChange",
    {
      ...keyed,
      at: g.instant,
      created: g.instant,
      metadataSeq: g.natural,
      ownerSeq: g.natural,
      revision: g.natural,
      seq: g.natural,
      standing: g.closedId(Standing),
    },
    ["kind", "identifier", "at"],
    (c) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(c.seq), 1n), g.int8)),
    }),
  ),
);

export const DocumentVersion = named(
  "Versions gapless",
  g.relation.generated(
    "DocumentVersion",
    { ...keyed, content: g.closedId(VersionContent), number: g.natural },
    ["kind", "identifier", "number"],
    (v) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(v.number), 1n), g.int8)),
    }),
  ),
);

export const VersionDocument = named(
  "Version kind",
  g.relation(
    "VersionDocument",
    {
      ...keyed,
      number: g.natural,
      package: PackageName,
      path: EntryPath,
      root: g.closedId(NodeKind),
    },
    ["kind", "identifier", "number"],
  ),
);

export const DocumentOwner = named(
  "Fact of a change",
  g.relation("DocumentOwner", { ...keyed, owner: OwnerSub, seq: g.natural }, [
    "kind",
    "identifier",
    "seq",
  ]),
);

export const DocumentMetadata = named(
  "Fact of a change",
  g.relation("DocumentMetadata", { ...keyed, seq: g.natural }, ["kind", "identifier", "seq"]),
);

export const ChoiceRename = named(
  "Choice rename",
  g.relation(
    "ChoiceRename",
    {
      ...keyed,
      fresh: DocumentName,
      number: g.natural,
      old: SourceChoice,
      response: DocumentName,
    },
    ["kind", "identifier", "number", "response", "old"],
  ),
);

/**
 * A repair's id, as the converter names it: a STORE-DECLARE content rule's (`fired`), a tree
 * fallback's, or a shim's, written into content at conversion.
 */
export const RepairId = g.str.and(g.str.bytes(64), g.str.regex("^[a-z][a-z0-9-]*$", "u"));

/**
 * Each repair the conversion made to one kept version: the record that replaces every grading-time
 * fallback, so the store's content stands on its own and the authors' list is a query.
 */
export const VersionRepair = named(
  "Repair of a version",
  g.relation("VersionRepair", { ...keyed, number: g.natural, repair: RepairId }, [
    "kind",
    "identifier",
    "number",
    "repair",
  ]),
);

/**
 * The key each outside reference of a published document names: a test's item ref, an item's
 * stimulus ref, keyed by pantry's reference row (its element and attribute), so the target is a
 * typed key, in document order, with no href parsed at read time and none dangling.
 */
export const ReferenceTarget = named(
  "Reference target",
  g.relation(
    "ReferenceTarget",
    {
      identifier: DocumentIdentifier,
      kind: g.closedId(DocumentKind),
      name: Reference.fields.name,
      package: PackageName,
      path: EntryPath,
      start: g.natural,
    },
    ["package", "path", "start", "name"],
  ),
);

/**
 * A Timeback package's name: `p` and seven base-36 digits, lowercase, zero-padded, so every name
 * is 8 bytes and text order is number order. Names are given in increasing order, one counter for
 * every kind (a live write takes the greatest stored name's successor; a bulk load, each writer a
 * disjoint ascending range), so a package's rows, every one of which leads its key with the name,
 * are appended at the right edge of each index rather than at a random place, as a digest name
 * would be: measured, a primary key over digest names was 2.2 times larger, its leaves about 65%
 * full against 87%.
 */
export const ContentPackageName = g.str.regex("^p[0-9a-z]{7}$");

/**
 * A reply's text: any text whose UTF-16 length a law can read, within the bytes PostgreSQL's
 * regex engine reads ({@link g.regexTextMaxBytes}), which `Text.utf16Length` needs proved.
 */
export const ReplyText = g.str.bytes(g.regexTextMaxBytes);

/**
 * A stored content: the one document of its package (`path`), and its texts, each stored once:
 * `xml`, the converted document's canonical XML with each media reference as the document writes
 * it, and `content`, QTI-service's JSON of its content tree, derived from that XML alone. `digest`
 * is the XML's SHA-256, raw, which PostgreSQL computes, so a content is named by its own bytes. A
 * write whose XML is stored, in a package of the same media ({@link contentOf}: the media bytes are
 * no part of the XML), is a version of that package, with no publish. Each text's UTF-16 length is
 * generated beside it, and each states how many media slots it holds (`xmlSlots`,
 * `contentSlots`), so its slots are exactly `0` to that count less one, written with it.
 */
export const StoredContent = named(
  "Stored content",
  g.relation.generated(
    "StoredContent",
    {
      content: ReplyText,
      contentSlots: g.natural,
      package: ContentPackageName,
      path: EntryPath,
      xml: ReplyText,
      xmlSlots: g.natural,
    },
    ["package"],
    (c) => ({
      contentUnits: g.generated(g.int8, g.Type.cast(g.Text.utf16Length(c.content), g.int8)),
      digest: g.generated(g.sha256, g.Crypto.sha256(c.xml)),
      xmlUnits: g.generated(g.int8, g.Type.cast(g.Text.utf16Length(c.xml), g.int8)),
    }),
  ),
);

/**
 * The texts of a content that carry media references, each a column of {@link StoredContent}.
 */
export const ContentForm = g.closed.unordered("ContentForm", ["xml", "content"]);

/**
 * How a media address is written into its slot's text, which the host's one function applies to the
 * address it makes: as an XML attribute's value (`&`, `<`, `"` and `'` as references, `'` as
 * `&#39;`, so a single-quoted attribute holds it too), as a JSON string's characters, or as an XML
 * or HTML attribute's value inside a JSON string (the first, then the second). A signed address
 * holds `&`, so no one writing serves every text: the XML's slots are written as attributes, a
 * JSON text's never are.
 */
export const SlotEncoding = g.closed.unordered("SlotEncoding", [
  "xmlAttribute",
  "jsonString",
  "jsonXmlAttribute",
]);

/**
 * The fields of a media slot: where in its text the reference stands, in UTF-16 code units from
 * `from` up to `to` (JavaScript's own string positions, so a reader splices the address there and
 * parses nothing), how the address is written there (`encoding`), the end of the slot before it
 * (`after`, 0 for the first; a slot starts past it, and ends before its text does, since an
 * address stands inside quotes), the text's length and its count of slots (`units` and `slots`, its
 * text's own, held equal by a containment), and the media file: the entry of the
 * content's package, by its path and its digest, the name its bytes have in the media store. The
 * address itself (a signed grant, or a public path) is the host's, made at the read.
 */
const slotFields = {
  after: g.natural,
  digest: g.sha256,
  encoding: g.closedId(SlotEncoding),
  from: g.natural,
  path: EntryPath,
  place: g.natural,
  slots: g.natural,
  to: g.natural,
  units: g.int8,
} as const;

/**
 * Each media reference of a stored content's text, numbered from 0 in text order: keyed by the
 * content, never by a version, so a content shared by versions holds its slots once.
 */
export const ContentSlot = named(
  "Media slot",
  g.relation.generated(
    "ContentSlot",
    { ...slotFields, form: g.closedId(ContentForm), package: ContentPackageName },
    ["package", "form", "place"],
    (s) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(s.place), 1n), g.int8)),
    }),
  ),
);

/**
 * A kept version's body: QTI-service's JSON of what the API returns beside the content, derived
 * from the write (its `toolsEnabled`, `timeLimit`, `maxAttempts`, `catalogInfo` and the like) as
 * well as the document, so it is the version's own, where the XML and the content are the
 * content's. Its UTF-16 length is generated beside it.
 */
export const VersionBody = named(
  "Version body",
  g.relation.generated(
    "VersionBody",
    { ...keyed, body: ReplyText, bodySlots: g.natural, number: g.natural },
    ["kind", "identifier", "number"],
    (b) => ({ bodyUnits: g.generated(g.int8, g.Type.cast(g.Text.utf16Length(b.body), g.int8)) }),
  ),
);

/**
 * Each media reference of a version's body, numbered from 0 in text order, a file of the
 * version's own package.
 */
export const BodySlot = named(
  "Media slot",
  g.relation.generated(
    "BodySlot",
    { ...keyed, ...slotFields, number: g.natural, package: ContentPackageName },
    ["kind", "identifier", "number", "place"],
    (s) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(s.place), 1n), g.int8)),
    }),
  ),
);

/**
 * The digest of the source a kept version was written from, as its writer sent it, raw: what a
 * write compares with its own source's to tell whether its content changed, whatever the converter
 * now makes of it. Every kept version has one, written with it (a revert copies its target's), and
 * no lost version has one. Equal digests decide no new version alone: a write still decides its
 * preconditions, standing, owner and metadata against the key's state first, and changes those
 * with a change of no new version.
 */
export const VersionSource = named(
  "Version source",
  g.relation("VersionSource", { ...keyed, digest: g.sha256, number: g.natural }, [
    "kind",
    "identifier",
    "number",
  ]),
);

/**
 * The stored level: every relation above, the key's unit, and the laws over stored fields.
 */
export const TimebackStored = g.schema.extend(
  [Qti],
  "TimebackStored",
  [
    DocumentKind,
    KindRoot,
    VersionContent,
    DocumentKey,
    Standing,
    DocumentChange,
    DocumentVersion,
    VersionDocument,
    DocumentOwner,
    DocumentMetadata,
    ChoiceRename,
    VersionRepair,
    ReferenceTarget,
    StoredContent,
    ContentForm,
    SlotEncoding,
    ContentSlot,
    VersionBody,
    BodySlot,
    VersionSource,
  ],
  [
    timebackKey,
    named("Document key", g.key(g.on(DocumentKey, "kind", "name"))),
    named(
      "Changes gapless",
      g.contained(
        g.on(DocumentChange, "kind", "identifier"),
        g.on(DocumentKey, "kind", "identifier"),
      ),
    ),
    named("Changes gapless", g.key(g.on(DocumentChange, "kind", "identifier", "seq"))),
    named(
      "Changes gapless",
      g.contained(
        g.on(
          g.select(DocumentChange, (c) => c.gt(c.seq, 0n)),
          "kind",
          "identifier",
          g.pred("seq"),
        ),
        g.on(DocumentChange, "kind", "identifier", "seq"),
      ),
    ),
    named("Revision once", g.key(g.on(DocumentChange, "kind", "identifier", "revision"))),
    named(
      "Created at a change",
      g.contained(
        g.on(DocumentChange, "kind", "identifier", "created"),
        g.on(DocumentChange, "kind", "identifier", "at"),
      ),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(DocumentChange, "kind", "identifier", "metadataSeq"),
        g.on(DocumentChange, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(DocumentChange, "kind", "identifier", "ownerSeq"),
        g.on(DocumentChange, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Fact of a change",
      g.check("Facts_before_the_change", DocumentChange, (c) =>
        c.and([c.le(c.metadataSeq, c.seq), c.le(c.ownerSeq, c.seq)]),
      ),
    ),
    named(
      "Versions gapless",
      g.contained(
        g.on(DocumentVersion, "kind", "identifier"),
        g.on(DocumentKey, "kind", "identifier"),
      ),
    ),
    named(
      "Versions gapless",
      g.contained(
        g.on(
          g.select(DocumentVersion, (v) => v.gt(v.number, 0n)),
          "kind",
          "identifier",
          g.pred("number"),
        ),
        g.on(DocumentVersion, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Version kind",
      g.contained(
        g.on(
          g.select(DocumentVersion, (v) => v.eq(v.content, "kept")),
          "kind",
          "identifier",
          "number",
        ),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Version kind",
      g.contained(
        g.on(VersionDocument, "kind", "identifier", "number"),
        g.on(
          g.select(DocumentVersion, (v) => v.eq(v.content, "kept")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Document of its kind",
      g.contained(g.on(VersionDocument, "kind", "root"), g.on(KindRoot, "kind", "root")),
    ),
    named(
      "Document of its kind",
      g.contained(
        g.on(VersionDocument, "package", "path", "root"),
        g.on(Document, "package", "path", "rootKind"),
      ),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(DocumentOwner, "kind", "identifier", "seq"),
        g.on(DocumentChange, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(DocumentMetadata, "kind", "identifier", "seq"),
        g.on(DocumentChange, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Choice rename",
      g.contained(
        g.on(ChoiceRename, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => d.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Reference target",
      g.contained(
        g.on(ReferenceTarget, "package", "path", "start", "name"),
        g.on(Reference, "package", "path", "start", "name"),
      ),
    ),
    named(
      "Reference target",
      g.contained(
        g.on(ReferenceTarget, "kind", "identifier"),
        g.on(DocumentKey, "kind", "identifier"),
      ),
    ),
    named(
      "Repair of a version",
      g.contained(
        g.on(VersionRepair, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Choice rename",
      g.key(g.on(ChoiceRename, "kind", "identifier", "number", "response", "fresh")),
    ),
    named(
      "Choice rename",
      g.check("Choice_rename_renames", ChoiceRename, (c) => c.ne(c.old, c.fresh)),
    ),
    named(
      "Version body",
      g.contained(
        g.on(VersionDocument, "kind", "identifier", "number"),
        g.on(VersionBody, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Version body",
      g.contained(
        g.on(VersionBody, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    ...ContentForm.handles.map((form) =>
      named(
        "Media slot",
        g.contained(
          g.on(
            g.select(ContentSlot, (s) => s.eq(s.form, form)),
            "package",
            "units",
            "slots",
          ),
          form === "xml"
            ? g.on(StoredContent, "package", "xmlUnits", "xmlSlots")
            : g.on(StoredContent, "package", "contentUnits", "contentSlots"),
        ),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(
          g.select(StoredContent, (c) => c.gt(c.xmlSlots, 0n)),
          "package",
          g.pred("xmlSlots"),
        ),
        g.on(
          g.select(ContentSlot, (s) => s.eq(s.form, "xml")),
          "package",
          "place",
        ),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(
          g.select(StoredContent, (c) => c.gt(c.contentSlots, 0n)),
          "package",
          g.pred("contentSlots"),
        ),
        g.on(
          g.select(ContentSlot, (s) => s.eq(s.form, "content")),
          "package",
          "place",
        ),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(
          g.select(ContentSlot, (s) => s.gt(s.place, 0n)),
          "package",
          "form",
          g.pred("place"),
          "after",
        ),
        g.on(ContentSlot, "package", "form", "place", "to"),
      ),
    ),
    named(
      "Media slot",
      g.check("Content_slot_encoding", ContentSlot, (s) =>
        s.or([
          s.and([s.eq(s.form, "xml"), s.eq(s.encoding, "xmlAttribute")]),
          s.and([s.eq(s.form, "content"), s.ne(s.encoding, "xmlAttribute")]),
        ]),
      ),
    ),
    named(
      "Media slot",
      g.check("Content_slot_within", ContentSlot, (s) =>
        s.and([
          s.lt(s.after, s.from),
          s.lt(s.from, s.to),
          s.lt(g.Type.base(s.to), s.units),
          s.lt(s.place, s.slots),
          s.or([s.gt(s.place, 0n), s.eq(s.after, 0n)]),
        ]),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(ContentSlot, "package", "path", "digest"),
        g.on(Media, "package", "path", "digest"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(BodySlot, "kind", "identifier", "number", "units", "slots"),
        g.on(VersionBody, "kind", "identifier", "number", "bodyUnits", "bodySlots"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(
          g.select(VersionBody, (b) => b.gt(b.bodySlots, 0n)),
          "kind",
          "identifier",
          "number",
          g.pred("bodySlots"),
        ),
        g.on(BodySlot, "kind", "identifier", "number", "place"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(
          g.select(BodySlot, (s) => s.gt(s.place, 0n)),
          "kind",
          "identifier",
          "number",
          g.pred("place"),
          "after",
        ),
        g.on(BodySlot, "kind", "identifier", "number", "place", "to"),
      ),
    ),
    named(
      "Media slot",
      g.check("Body_slot_encoding", BodySlot, (s) => s.ne(s.encoding, "xmlAttribute")),
    ),
    named(
      "Media slot",
      g.check("Body_slot_within", BodySlot, (s) =>
        s.and([
          s.lt(s.after, s.from),
          s.lt(s.from, s.to),
          s.lt(g.Type.base(s.to), s.units),
          s.lt(s.place, s.slots),
          s.or([s.gt(s.place, 0n), s.eq(s.after, 0n)]),
        ]),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(BodySlot, "kind", "identifier", "number", "package"),
        g.on(VersionDocument, "kind", "identifier", "number", "package"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(BodySlot, "package", "path", "digest"),
        g.on(Media, "package", "path", "digest"),
      ),
    ),
    named(
      "Stored content",
      g.contained(g.on(StoredContent, "package", "path"), g.on(Document, "package", "path")),
    ),
    named(
      "Stored content",
      g.contained(
        g.on(
          g.select(Document, (d) => d.ne(d.documentType, "manifest")),
          "package",
          "path",
        ),
        g.on(StoredContent, "package", "path"),
      ),
    ),
    named(
      "Stored content",
      g.check("Stored_texts", StoredContent, (c) =>
        c.and([c.gt(c.xmlUnits, 0n), c.gt(c.contentUnits, 0n)]),
      ),
    ),
    named(
      "Version body",
      g.check("Body_text", VersionBody, (b) => b.gt(b.bodyUnits, 0n)),
    ),
    named("Stored content", g.contained(g.on(Package, "package"), g.on(StoredContent, "package"))),
    named(
      "Stored content",
      g.contained(g.on(VersionDocument, "package", "path"), g.on(StoredContent, "package", "path")),
    ),
    named(
      "Version source",
      g.contained(
        g.on(VersionSource, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Version source",
      g.contained(
        g.on(VersionDocument, "kind", "identifier", "number"),
        g.on(VersionSource, "kind", "identifier", "number"),
      ),
    ),
  ],
);

/**
 * Each key's current version: its greatest, the one no version follows. Derived and stored,
 * kept by grizzle at every COMMIT under the key's borrow.
 */
export const CurrentVersion = g.derived(
  "CurrentVersion",
  g.query(TimebackStored).rule((r) => {
    const { identifier, kind, number } = g.v(DocumentVersion, "current");

    return r
      .match(DocumentVersion, { identifier, kind, number })
      .where(r.not(DocumentVersion, { identifier, kind, prior: g.Type.base(number) }))
      .find({ identifier, kind, number });
  }),
);

/**
 * Each key's latest change, the one no change follows, with every fact it states: derived and
 * stored, so a read of a key's state is one probe of this relation's key, whatever the length of
 * the key's history, and never a range over its changes.
 */
export const CurrentChange = g.derived(
  "CurrentChange",
  g.query(TimebackStored).rule((r) => {
    const { at, created, identifier, kind, metadataSeq, ownerSeq, revision, seq, standing } = g.v(
      DocumentChange,
      "currentChange",
    );

    return r
      .match(DocumentChange, {
        at,
        created,
        identifier,
        kind,
        metadataSeq,
        ownerSeq,
        revision,
        seq,
        standing,
      })
      .where(r.not(DocumentChange, { identifier, kind, prior: g.Type.base(seq) }))
      .find({ at, created, identifier, kind, metadataSeq, ownerSeq, revision, seq, standing });
  }),
);

/**
 * The document level: the stored level, {@link CurrentVersion}, and the laws that read it: every
 * key has a current version, and it is kept.
 */
export const Timeback = g.schema.extend(
  [TimebackStored],
  "Timeback",
  [CurrentVersion, CurrentChange],
  [
    named(
      "Current change",
      g.contained(
        g.on(DocumentKey, "kind", "identifier"),
        g.on(CurrentChange, "kind", "identifier"),
      ),
    ),
    named(
      "Current version kept",
      g.contained(
        g.on(DocumentKey, "kind", "identifier"),
        g.on(CurrentVersion, "kind", "identifier"),
      ),
    ),
    named(
      "Current version kept",
      g.contained(
        g.on(CurrentVersion, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
  ],
);
