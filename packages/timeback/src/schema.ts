/**
 * Timeback's level, `Timeback` (DRAFT, lane DOC-LEVEL, for Bjorn's approval), its own installation
 * over pantry's `Qti`, whose packages stay insert-only and whose schema it leaves as it is: QTI
 * documents addressed by a key that outlives each of their contents. A key is `(kind, identifier)`, the identifier its callers name it by (Timeback's, in
 * every URL). Each content a key ever had is a version, numbered from 0 with no gap, and each kept
 * version names one admitted document, `(package, path)`, of a one-document package named by the
 * converted document's digest, which pantry's admission judged whole. A change of content never
 * touches a package: it publishes another and adds a version. The key's changing facts (its
 * revision, its times, its owner, its withdrawal and whether it holds metadata) are open rows in the
 * key's own unit, so a write holds that key alone and every check it makes is a probe of it.
 *
 * - **{@link DocumentKey}** `(kind, identifier) → name, floor`: the key, kept for good once written,
 *   so no revision of it repeats. `name` is the NCName every version's document carries as its
 *   `identifier`, given at the key's first admission and never changed, unique per kind; `floor`
 *   the revision a change of this store starts above (Timeback's `last_value` read at the freeze,
 *   or 0 for a key this store created), so no tag a caller read before the switch matches a
 *   document changed after it.
 * - **{@link DocumentState}** `(kind, identifier) → revision, created, updated`: open. Every change
 *   of the key (content, metadata, withdrawal, revival, owner) replaces it, by a delete of the row
 *   its writer read and an insert of its successor in one stratum: a writer that read a row another
 *   writer has since replaced meets the key, refused ("State read is current"), which is If-Match's
 *   412 and a lost race alike. The ETag is `"<revision>"` and `"<revision>-xml"`.
 * - **{@link DocumentVersion}** `(kind, identifier, number) → content`: every number the key's
 *   history holds, gapless from 0 ("Versions gapless"), `kept` or `lost` (a version the source
 *   store never kept, or whose content no conversion admits: `?version=` answers 404 there, as
 *   Timeback does). Its `prior` is generated, the number before it, which the current version's negation reads.
 * - **{@link VersionDocument}** `(kind, identifier, number) → package, path, root`: the kept arm,
 *   the pantry document a kept version is, whose root is the element of its kind.
 * - **{@link CurrentVersion}**, derived and stored: each key's greatest version, the one no version
 *   follows. grizzle keeps it at every COMMIT under the key's borrow, so the current pointer is
 *   never written by hand and never disagrees with the versions; it is always kept ("Current version
 *   kept").
 * - **{@link Withdrawn}** `(kind, identifier)`: open, a row only while the key is withdrawn
 *   (Timeback's delete). A withdrawn key keeps its versions, so `?version=` still reads and grades
 *   them; a create of its identifier revives it (its row goes) and continues its numbering.
 * - **{@link DocumentOwner}** `(kind, identifier) → owner`: open, a row only where an owner exists.
 * - **{@link DocumentMetadata}** `(kind, identifier)`: open, a row only where the key holds a
 *   metadata object, `{}` included, so absent and empty stay two facts. Each metadata key the
 *   census finds is a relation of its own keyed by the document key (Decision 10), added with the
 *   census; none is guessed here.
 * - **{@link ChoiceRename}** `(kind, identifier, number, response, old) → new`: the conversion's
 *   renamed choice identifiers of one kept item version, injective per response.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { NodeKind } from "@qti-pie/pantry/grammar/install.ts";
import { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";

/**
 * pantry's document relation, which a kept version names.
 */
const { Document } = Qti.relations;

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
  "Choice rename": {
    source:
      "timeback-qti-merge plan §2 (choice identifiers that are not identifiers) and Neon round (c) 11: one rename per (item, version, response, old), injective, never the identity",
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
  "Document state": {
    source:
      "plan §3 (QtiRevision, QtiTimes) and §4 (ETag, If-Match): one state row a key, replaced by every change",
  },
  "Document unit": {
    source:
      "grizzle Units: every write of a key's facts holds that key alone, so no write waits on another key's",
  },
  "Fact of a key": {
    source: "plan §3: a withdrawal, an owner and metadata each describe a stored key",
  },
  "Versions gapless": {
    source:
      "beyond-qti-2 0019: no writer moves a version back or skips one; Timeback's numbers kept as they are",
  },
  "Version kind": {
    source: "Neon round (d) 8: a version is kept or lost, and a kept one names its document",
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
  declaration: S,
): S => g.law({ name, source: documentLaws[name].source }, declaration);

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
export const DocumentIdentifier = g.str.bytes(
  identifierMaxBytes,
  g.str.regex("^[^\\u{1}-\\u{1F}\\u{7F}]+$", "u"),
);

/**
 * The NCName a key's documents carry as their `identifier`.
 */
export const DocumentName = g.str.bytes(255, g.str.regex(`^${ncName}$`, "u"));

/**
 * Who owns a key: the `sub` of the token that created or claimed it (a Cognito user's id, or a
 * client's id under client credentials), printable ASCII. DRAFT bound, set from the census.
 */
export const OwnerSub = g.str.bytes(256, g.str.regex("^[!-~]+$", "u"));

/**
 * A choice identifier as the source wrote it, before the conversion renamed it. DRAFT bound.
 */
export const SourceChoice = g.str.bytes(255, g.str.regex("^[^\\u{1}-\\u{1F}\\u{7F}]*$", "u"));

const unixMillisKey = Symbol("UnixMillis");

/**
 * An instant as Timeback's API writes it, milliseconds since the Unix epoch.
 */
export const UnixMillis = g.domain(unixMillisKey, "UnixMillis", g.int8, (n) =>
  g.Num.within(n, 0n, 2n ** 63n - 1n),
);

/**
 * A document key's fields: every relation of the level leads its key with them.
 */
const keyed = { identifier: DocumentIdentifier, kind: g.closedId(DocumentKind) } as const;

export const DocumentKey = named(
  "Document key",
  g.relation(
    "DocumentKey",
    { ...keyed, floor: g.natural, name: DocumentName },
    ["kind", "identifier"],
  ),
);

export const DocumentState = named(
  "Document state",
  g.relation(
    "DocumentState",
    { ...keyed, created: UnixMillis, revision: g.natural, updated: UnixMillis },
    ["kind", "identifier"],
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

export const Withdrawn = named("Fact of a key", g.relation("Withdrawn", keyed, ["kind", "identifier"]));

export const DocumentOwner = named(
  "Fact of a key",
  g.relation("DocumentOwner", { ...keyed, owner: OwnerSub }, ["kind", "identifier"]),
);

export const DocumentMetadata = named(
  "Fact of a key",
  g.relation("DocumentMetadata", keyed, ["kind", "identifier"]),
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
    DocumentState,
    DocumentVersion,
    VersionDocument,
    Withdrawn,
    DocumentOwner,
    DocumentMetadata,
    ChoiceRename,
  ],
  [
    named("Document unit", g.unit("TimebackKey", keyed)),
    g.mutable(DocumentState),
    g.mutable(Withdrawn),
    g.mutable(DocumentOwner),
    g.mutable(DocumentMetadata),
    named("Document key", g.key(g.on(DocumentKey, "kind", "name"))),
    named(
      "Document state",
      g.contained(g.on(DocumentState, "kind", "identifier"), g.on(DocumentKey, "kind", "identifier")),
    ),
    named(
      "Document state",
      g.contained(g.on(DocumentKey, "kind", "identifier"), g.on(DocumentState, "kind", "identifier")),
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
      "Fact of a key",
      g.contained(g.on(Withdrawn, "kind", "identifier"), g.on(DocumentKey, "kind", "identifier")),
    ),
    named(
      "Fact of a key",
      g.contained(
        g.on(DocumentOwner, "kind", "identifier"),
        g.on(DocumentKey, "kind", "identifier"),
      ),
    ),
    named(
      "Fact of a key",
      g.contained(
        g.on(DocumentMetadata, "kind", "identifier"),
        g.on(DocumentKey, "kind", "identifier"),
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
      "Choice rename",
      g.key(g.on(ChoiceRename, "kind", "identifier", "number", "response", "fresh")),
    ),
    named(
      "Choice rename",
      g.check("Choice_rename_renames", ChoiceRename, (c) => c.ne(c.old, c.fresh)),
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
 * The document level: the stored level, {@link CurrentVersion}, and the laws that read it: every
 * key has a current version, and it is kept.
 */
export const Timeback = g.schema.extend(
  [TimebackStored],
  "Timeback",
  [CurrentVersion],
  [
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
