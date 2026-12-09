/**
 * The LOM level, `QtiLom`: the typed LOM of each package as derived relations over the tree, and
 * the two laws LOM itself states of a record's leaves, so the database refuses a record whose
 * vocabulary term claims LOM's own vocabulary and is none of its tokens, or whose contribute's
 * entity is no vCard 3.0. It stores nothing: every typed LOM fact is a view over `Node` and its
 * folded `stringValue` (`copiedTextKinds` and `copiedLangStringText` of `#pantry/qti/node.ts`),
 * never an overlay that copies it (S5), and the importer writes no row for it.
 *
 * **Nothing valid is refused.** QTI asks no package to state a LOM record, and every element of one
 * is optional: "All data elements are optional" (IEEE 1484.12.1-2002 §4.2). A QTI database is an
 * importer, which "must be able to differentiate between valid and invalid instances of QTI
 * content" (QTI 3.0 Conformance §2.2) and, of what it does not support, may "ignore or remove the
 * unsupported data" (§3), never refuse it. So no law here asks a package for an identity, a grade,
 * a subject, a credit, a source or a version, or holds its versions to a chain: each is a view,
 * zero or more per package, and what a consumer reads of it handles its absence as a case of its
 * own. The two laws below hold only what LOM's data model, which QTI 3.0 Metadata §2.7 adopts
 * ("Usage as defined by [LOM, 02]", normative by its §1.2), makes of a value written. Every text a
 * view keys, a lesson's or a relation's catalog and entry, an earlier package's name and a taxon's
 * source, id and entry strings, is a key of its view as itself, a `LomText` of at most
 * `lomTextBytes` (`#pantry/qti/limits.ts`), the one stated limit of the representation here: LOM
 * bounds no CharacterString, and "Key text bound" refuses at import a record that writes a longer
 * one, past what PostgreSQL's B-tree entry leaves it, by name ({@link LomKeyTextBytes}).
 *
 * - **LOM vocabulary**: a status's, a contribute role's, a relation kind's and a classification
 *   purpose's `value` whose vocabulary is LOM's own is one of that vocabulary's tokens exactly. Its
 *   vocabulary is LOM's when its `source` is `LOMv1.0`, empty or not written, which the loose
 *   binding defaults to `LOMv1.0` (`imsmd_loose_v1p3p2.xsd` lines 1260, 1392, 1468 and 1513; spec
 *   reading `lom-learning-resource-type`); a term of any other source is that vocabulary's, which
 *   the binding "does not enforce" (QTI 3.0 Metadata §3.6), and no law reads it
 *   ({@link otherVocabularies}). The tokens are LOM 2.2's ({@link LifeCycleStatus}), 2.3.1's for a
 *   lifeCycle contribute's role ({@link ContributeRole}) and 3.2.1's for a metaMetadata
 *   contribute's ({@link metaMetadataRoles}), 7.1's with QTI 3.0 Metadata §2.7.7.1's `precludes`
 *   ({@link RelationKind}), and 9.1's ({@link ClassificationPurpose}).
 * - **LOM vCard** (LOM 2.3.2 and 3.2.2, "vCard, as defined by IMC vCard 3.0 (RFC 2425, RFC 2426)"):
 *   every contribute's entity, unfolded (RFC 2425 §5.8.1), is a vCard 3.0, one `BEGIN:VCARD` and
 *   one `END:VCARD`, each of an optional group, around content lines of RFC 2425 §5.8.2's grammar
 *   alone, a `VERSION:3.0` of no parameter, an `N` and an `FN`, the properties RFC 2426 says "MUST
 *   be present" (§3.1.1, §3.1.2, §3.6.9), each of any value its `text-value` admits (RFC 2426 §4,
 *   `*(SAFE-CHAR / ...)`).
 *
 * **What a package states.** The manifest's record (`lom:lom` of `cp:metadata.manifest`) describes
 * the package (QTI 3.0 ASI binding §8.8.1: "At the manifest level the metadata is for the PACKAGE
 * as a whole"), so every view of a package reads that record alone; a resource's record (a bank's
 * educational description, decision 9) answers to the laws only. Each view types a term of LOM's
 * own vocabulary alone, so a term another vocabulary spells as LOM does (`unavailable` under a
 * source of its own) types nothing.
 *
 * - A lesson is a general identifier whose `entry` is the manifest's `identifier` ({@link Lesson}):
 *   none, one or several per package.
 * - A package names an earlier revision by an `isversionof` in {@link packageScheme}
 *   ({@link Supersedes}), and a lesson's heads are its packages no package of the lesson names so
 *   ({@link Head}): none where every one is named, several where its chain forks.
 * - A grade is a {@link PackageClassification} of purpose `educational level`, and a subject one of
 *   `discipline` (QTI 3.0 Metadata §2.7.9; LOM 9, "there may be multiple instances of this
 *   category").
 * - A credit is a {@link PackageCredit}: LOM 2.3.1's "Minimally, the Author(s) of the learning object
 *   should be described" is a note's advice, and RFC 2426 asks a vCard for no `EMAIL` (§3.3.2) and
 *   no `ORG` (§3.5.5).
 * - A source is a {@link PackageRelation} of kind `isbasedon`, as many as a record states (LOM 7),
 *   its entry any CharacterString (LOM 7.2.1.2).
 *
 * **Each role is its category's.** A role of `lifeCycle` (`RoleLifeCycle.Type`) and one of
 * `metaMetadata` (`RoleMetaMetadata.Type`) are two kinds, `lom:role` and `lom:role.metaMetadata`,
 * as their contributes are (`#pantry/vocab/derive/naming.ts`), so LOM vocabulary holds each to its
 * own vocabulary by its parent's kind: a lifeCycle `creator` and a metaMetadata `author` are
 * refused. A term's text is compared collapsed (XML Schema's whiteSpace collapse), as its source
 * is, so a padded token is the token. And QTI's `precludes`, "NOT a part of LOM" (§2.7.7.1), which
 * QTI lists among the relation kinds' terms and gives no source of its own, is a term under
 * `LOMv1.0` as every other kind is, and under any other source unread.
 *
 * **How each law is held.** Each law of what a record writes is a check over a derived relation of
 * this level, which deferred triggers judge at commit (grizzle's README, "Rules over queries"): LOM
 * vocabulary over {@link LomTerm}, the terms of LOM's own vocabulary in a record document, LOM
 * vCard over {@link RecordNode} of `QtiViews` (`#pantry/qti/names.ts`), which reads its document's
 * type from its `Document`, and the LOM texts' bound over {@link LomKeyTextBytes}. Two keys order
 * the term views for the readers that bind a term's texts ("E1 derived"):
 * {@link PackageClassification} by `(purpose, source, id, package)` and {@link TaxonEntry} by
 * `(source, id, package, entry)`, each its view's whole heading, which a set of rows holds always,
 * so neither refuses anything. A query reads a text by `Text.matches` only within a byte bound its
 * type states, and every text here is a folded `matchedText`. Every check is named by its law with
 * spaces written as underscores, as every check of the schema is, and declares its law's entry, by
 * which a refusal names it (`lawNameOf` of `#pantry/import/refusal.ts`).
 *
 * @see {@link https://www.imsglobal.org/sites/default/files/spec/qti/v3/md-bind/index.html | QTI 3.0 Metadata, §2.7}
 * @see {@link https://www.imsglobal.org/spec/qti/v3p0/conf | QTI 3.0 Conformance and Certification, §2.2 and §3}
 * @see {@link https://www.rfc-editor.org/rfc/rfc2426 | RFC 2426, vCard MIME Directory Profile}
 */
import * as g from "@bjornpagen/grizzle";
import type { NodeKind } from "#pantry/grammar/install.ts";
import { QtiMedia } from "#pantry/qti/media.ts";
import { lomVocabularySources } from "#pantry/qti/metadata.ts";
import { RecordNode } from "#pantry/qti/names.ts";
import { Node } from "#pantry/qti/node.ts";
import { manifestIdentifiers, resourceIdentifiers } from "#pantry/qti/overlay-queries/package.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";
import { keyedLomText, lomTextBytes, matchedText } from "#pantry/qti/limits.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * LOM 2.2's status vocabulary: "draft", "final", "revised", "unavailable".
 */
export const LifeCycleStatus = g.closed.ordered("LifeCycleStatus", [
  "draft",
  "final",
  "revised",
  "unavailable",
]);

/**
 * LOM 2.3.1's role vocabulary, a lifeCycle contribute's: a producer may credit itself as the
 * `author` and the school as the `publisher` (decision 12).
 */
export const ContributeRole = g.closed.ordered("ContributeRole", [
  "author",
  "publisher",
  "unknown",
  "initiator",
  "terminator",
  "validator",
  "editor",
  "graphical designer",
  "technical implementer",
  "content provider",
  "technical validator",
  "educational validator",
  "script writer",
  "instructional designer",
  "subject matter expert",
]);

/**
 * LOM 3.2.1's role vocabulary, a metaMetadata contribute's (`lom:role.metaMetadata`): "creator"
 * and "validator". No view reads a metaMetadata role, so it is no roster, only the tokens LOM
 * vocabulary holds such a role to.
 */
export const metaMetadataRoles = ["creator", "validator"] as const;

/**
 * LOM 7.1's relation kinds, and QTI 3.0 Metadata §2.7.7.1's `precludes` ("this term can be used to
 * indicate items which must not be incorporated into the same test as each other … Note this term
 * is NOT a part of LOM"). A package names an earlier revision of its lesson by `isversionof`
 * (decision 3), and may name its sources by `isbasedon` (decision 7).
 */
export const RelationKind = g.closed.ordered("RelationKind", [
  "ispartof",
  "haspart",
  "isversionof",
  "hasversion",
  "isformatof",
  "hasformat",
  "references",
  "isreferencedby",
  "isbasedon",
  "isbasisfor",
  "requires",
  "isrequiredby",
  "precludes",
]);

/**
 * LOM 9.1's classification purposes. A package may state grades as `educational level`, subjects as
 * `discipline` and topics or families as `idea` (decisions 1, 9 and 17), zero or more of each.
 */
export const ClassificationPurpose = g.closed.ordered("ClassificationPurpose", [
  "discipline",
  "idea",
  "prerequisite",
  "educational objective",
  "accessibility restrictions",
  "educational level",
  "skill level",
  "security level",
  "competency",
]);

/**
 * Each {@link LifeCycleStatus} by its token, the handle's name as LOM writes it: a view types a
 * status by matching its folded text here.
 */
export const LifeCycleStatusText = g.closed.relation(
  "LifeCycleStatusText",
  { term: g.closedId(LifeCycleStatus), text: matchedText },
  ["term"],
  LifeCycleStatus.handles.map((term) => ({ term, text: term })),
);

/**
 * Each {@link ContributeRole} by its token, as {@link LifeCycleStatusText} is.
 */
export const ContributeRoleText = g.closed.relation(
  "ContributeRoleText",
  { term: g.closedId(ContributeRole), text: matchedText },
  ["term"],
  ContributeRole.handles.map((term) => ({ term, text: term })),
);

/**
 * Each {@link RelationKind} by its token, as {@link LifeCycleStatusText} is.
 */
export const RelationKindText = g.closed.relation(
  "RelationKindText",
  { term: g.closedId(RelationKind), text: matchedText },
  ["term"],
  RelationKind.handles.map((term) => ({ term, text: term })),
);

/**
 * Each {@link ClassificationPurpose} by its token, as {@link LifeCycleStatusText} is.
 */
export const ClassificationPurposeText = g.closed.relation(
  "ClassificationPurposeText",
  { term: g.closedId(ClassificationPurpose), text: matchedText },
  ["term"],
  ClassificationPurpose.handles.map((term) => ({ term, text: term })),
);

/**
 * The LOM vocabularies and their tokens: closed relations the level's views and laws read, in a
 * level of their own below them, since a derived relation reads only the levels below its own
 * (grizzle's README, "Derived tables").
 */
export const QtiLomVocabulary = g.schema.extend(
  [QtiMedia],
  "QtiLomVocabulary",
  [
    LifeCycleStatus,
    ContributeRole,
    RelationKind,
    ClassificationPurpose,
    LifeCycleStatusText,
    ContributeRoleText,
    RelationKindText,
    ClassificationPurposeText,
  ],
  [],
);

/**
 * The catalog under which a relation names a stored package by its name (decision 4): a fixed
 * scheme, read as a name only.
 */
export const packageScheme = "https://qti.edullm.ai/package";

/**
 * The vocabularies LOM vocabulary reads, each a `lom:source` and `lom:value` parent: a lifeCycle's
 * status, a lifeCycle contribute's role, a metaMetadata contribute's role, a relation's kind and a
 * classification's purpose.
 */
const lomVocabularies = [
  "lom:status",
  "lom:role",
  "lom:role.metaMetadata",
  "lom:kind",
  "lom:purpose",
] as const satisfies readonly (typeof NodeKind.handles)[number][];

/**
 * The vocabulary terms of a record document whose source names another vocabulary than LOM's, each
 * by its parent, the term's node: a `lom:source` that collapses to neither `LOMv1.0` nor the empty
 * source the binding's default fills ({@link lomVocabularySources}), the loose binding "does not
 * enforce any of the default enumerated vocabularies" (QTI 3.0 Metadata §3.6), so neither LOM
 * vocabulary nor a view reads the term's value. A term that writes no source is LOM's.
 */
const otherVocabularies = g.query(QtiLomVocabulary).rule((r) => {
  const { package: pkg, parent, path, stringValue } = g.v(RecordNode, "source");

  return r
    .match(RecordNode, { kind: "lom:source", package: pkg, parent, path, stringValue })
    .where(r.and(lomVocabularySources.map((source) => r.ne(g.Text.collapse(stringValue), source))))
    .find({ package: pkg, parent, path });
});

/**
 * Each value of a term of LOM's own vocabulary in a record document, by its node, with its term's
 * kind and its folded text collapsed, `text`: a `lom:value` of a status, a role of either category,
 * a kind or a purpose whose term names no other vocabulary ({@link otherVocabularies}). "LOM
 * vocabulary" holds each to its vocabulary's tokens.
 */
export const LomTerm = g.derived(
  "LomTerm",
  g.query(QtiLomVocabulary).rule((r) => {
    const { package: pkg, parent, parentKind, path, start, stringValue } = g.v(RecordNode, "value");

    return r
      .match(RecordNode, {
        kind: "lom:value",
        package: pkg,
        parent,
        parentKind,
        path,
        start,
        stringValue,
      })
      .where(r.in(parentKind, lomVocabularies))
      .where(r.not(otherVocabularies, { package: pkg, parent, path }))
      .find({ package: pkg, parentKind, path, start, text: g.Text.collapse(stringValue) });
  }),
);

/**
 * The names a vCard's frame and version are written with, each matched without regard to ASCII
 * case (RFC 2425 §5.8.2, "Names are case insensitive"), each letter the class of its two cases.
 */
const begin = "[Bb][Ee][Gg][Ii][Nn]";

/**
 * `END`, as {@link begin} is.
 */
const end = "[Ee][Nn][Dd]";

/**
 * `VCARD`, as {@link begin} is.
 */
const vcardName = "[Vv][Cc][Aa][Rr][Dd]";

/**
 * `VERSION`, as {@link begin} is.
 */
const version = "[Vv][Ee][Rr][Ss][Ii][Oo][Nn]";

/**
 * A run of characters on one line of a vCard, none a line break.
 */
const lineText = "[^\\r\\n]*";

/**
 * A vCard line break. RFC 2425 §5.8.1 ends each line with a CRLF, which XML 1.0 §2.11 delivers as a
 * line feed; a run reads a blank line as no line.
 */
const lineBreak = "[\\r\\n]+";

/**
 * The control characters RFC 2425 §5.8.2 admits in no content line, `CTL` (`%x00-1F / %x7F`), but
 * the tab, which `WSP` is, and the line breaks, which end a line. NUL is no character of a text
 * (XML 1.0 §2.2's `Char`), so no pattern names it.
 */
const controls = "\\x01-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F";

/**
 * A content line's group or name, RFC 2425 §5.8.2's `1*(ALPHA / DIGIT / "-")`.
 */
const lineName = "[0-9A-Za-z-]+";

/**
 * A content line's optional group, `[group "."]` (RFC 2425 §5.8.2).
 */
const group = `(?:${lineName}\\.)?`;

/**
 * A parameter's value (RFC 2425 §5.8.2): a `ptext`, any `SAFE-CHAR`s, every character but a
 * control, a DQUOTE, `;`, `:` and `,`; or a `quoted-string`, any `QSAFE-CHAR`s, every character but
 * a control and a DQUOTE, between two DQUOTEs.
 */
const parameterValue = `(?:[^${controls}\\r\\n";:,]*|"[^${controls}\\r\\n"]*")`;

/**
 * A content line of RFC 2425 §5.8.2 unfolded, `[group "."] name *(";" param) ":" value`, each
 * `param` a name, `=` and one or more values a comma apart, the value any `VALUE-CHAR`s, every
 * character but a control.
 */
const contentLine = `${group}${lineName}(?:;${lineName}=${parameterValue}(?:,${parameterValue})*)*:[^${controls}\\r\\n]*`;

/**
 * What stands before a property's line in a vCard, wherever the line is: any lines, then the
 * property's optional group (RFC 2425 §5.8.2, `[group "."] name`). A line anchored so, an `N` is
 * never a `NOTE`'s or a `NICKNAME`'s first letter.
 */
const linesBefore = `^(?:${lineText}${lineBreak})*${group}`;

/**
 * What stands between a property's name and its value: its parameters, then a colon.
 */
const parameters = "(?:;[^\\r\\n:]*)?:";

/**
 * What stands after a property's line in a vCard: any lines.
 */
const linesAfter = `(?:${lineBreak}${lineText})*$`;

/**
 * A vCard's frame, every line of it a content line: its first line `BEGIN:VCARD` and its last
 * `END:VCARD` (RFC 2426 §5, each `[group "."]` as every content line), a line break after it
 * admitted, and each line between them a content line of RFC 2425 §5.8.2, so no text of no line's
 * grammar stands in it. Each name is matched without regard to case.
 */
const vcardFrame = g.Text.pattern(
  `^${group}${begin}:${vcardName}${lineBreak}(?:${contentLine}${lineBreak})*${group}${end}:${vcardName}[\\r\\n]*$`,
);

/**
 * A `BEGIN` or an `END` line that is neither a vCard's first line nor its last: a component nested
 * in it, or a second vCard written after its first (RFC 2426 §5's `vcard` is one `BEGIN`, its
 * content lines and one `END`, and a vCard 3.0's properties hold no component).
 */
const innerFrameLine = g.Text.pattern(
  `^${lineText}${lineBreak}(?:${lineText}${lineBreak})*${group}(?:${begin}|${end})[;:]${lineText}${lineBreak}(?:${lineText}${lineBreak})*[^\\r\\n]+(?:${lineBreak}${lineText})*$`,
);

/**
 * A vCard 3.0's version line (RFC 2426 §3.6.9, "The value MUST be "3.0" if the vCard corresponds to
 * this specification"), of no parameter: the type's grammar is `"VERSION" ":" version-value`.
 */
const versionLine = g.Text.pattern(`${linesBefore}${version}:3\\.0${linesAfter}`);

/**
 * A vCard's structured name, `N` (RFC 2426 §3.1.2), of any value: an organization's is `N:;;;;`.
 */
const nameLine = g.Text.pattern(`${linesBefore}[Nn]${parameters}${lineText}${linesAfter}`);

/**
 * A vCard's formatted name, `FN` (RFC 2426 §3.1.1, "The type MUST be present in the vCard
 * object"), of any value: its `fn-value` is a `text-value`, `*(SAFE-CHAR / ":" / DQUOTE /
 * ESCAPED-CHAR)` (§4), which the empty text is.
 */
const formattedNameLine = g.Text.pattern(
  `${linesBefore}[Ff][Nn]${parameters}${lineText}${linesAfter}`,
);

/**
 * The identifiers the manifest's record lists in its general category, each its `catalog` and its
 * `entry`, with their nodes: an identifier that writes no catalog or no entry names nothing here.
 */
const generalIdentifiers = g.query(QtiLomVocabulary).rule((r) => {
  const general = g.v(Node, "general");
  const identifier = g.v(Node, "identifier");
  const catalog = g.v(Node, "catalog");
  const entry = g.v(Node, "entry");

  return r
    .match(Node, {
      kind: "lom:general",
      package: general.package,
      parentKind: "lom:lom",
      parentParentKind: "cp:metadata.manifest",
      path: manifestPath,
      start: general.start,
    })
    .match(Node, {
      kind: "lom:identifier",
      package: general.package,
      parent: general.start,
      path: manifestPath,
      start: identifier.start,
    })
    .match(Node, {
      kind: "lom:catalog",
      package: general.package,
      parent: identifier.start,
      path: manifestPath,
      start: catalog.start,
      stringValue: catalog.stringValue,
    })
    .match(Node, {
      kind: "lom:entry",
      package: general.package,
      parent: identifier.start,
      path: manifestPath,
      start: entry.start,
      stringValue: entry.stringValue,
    })
    .find({
      catalog: catalog.stringValue,
      catalogNode: catalog.start,
      entry: entry.stringValue,
      entryNode: entry.start,
      package: general.package,
    });
});

/**
 * Each package's lesson identifier: the general identifier whose entry, collapsed, is its
 * manifest's `identifier`, compared by their SHA-256 (`manifestIdentifiers`' `valueDigest`, of the
 * collapsed value), since an identifier has no byte bound, so an entry the lom-identifier law
 * accepts padded names its lesson; its catalog and entry as written, by their nodes, which key it.
 */
const lessonIdentifiers = g.query(QtiLomVocabulary).rule((r) => {
  const {
    catalog,
    catalogNode,
    entry,
    entryNode,
    package: pkg,
  } = g.v(generalIdentifiers, "identifier");
  const { valueDigest: manifestDigest } = g.v(manifestIdentifiers, "manifest");

  return r
    .match(generalIdentifiers, { catalog, catalogNode, entry, entryNode, package: pkg })
    .match(manifestIdentifiers, { package: pkg, valueDigest: manifestDigest })
    .where(r.eq(manifestDigest, g.Crypto.sha256(g.Text.collapse(entry))))
    .find({ catalog, catalogNode, entry, entryNode, package: pkg });
});

/**
 * Each package's lesson, {@link lessonIdentifiers}' catalog and entry each a `LomText` cast under
 * grizzle's byte guard, whose other arm, the empty text, never stands in a committed state ("Key
 * text bound" refuses a longer one at import over {@link LomKeyTextBytes}).
 */
const lessons = g.query(QtiLomVocabulary).rule((r) => {
  const { catalog, entry, package: pkg } = g.v(lessonIdentifiers, "identifier");

  return r
    .match(lessonIdentifiers, { catalog, entry, package: pkg })
    .find({ catalog: keyedLomText(catalog), entry: keyedLomText(entry), package: pkg });
});

/**
 * The relations of the manifest's record, each by its node, with its kind's token and its
 * resource's identifier, `catalog` and `entry`, each text beside the node it is the string value
 * of (`kindNode`, `catalogNode`, `entryNode`), which key it. A relation that states no kind, or no
 * identifier of both parts, or whose kind is another vocabulary's ({@link otherVocabularies}),
 * names nothing here.
 */
const relations = g.query(QtiLomVocabulary).rule((r) => {
  const relation = g.v(Node, "relation");
  const kind = g.v(Node, "kind");
  const value = g.v(Node, "value");
  const resource = g.v(Node, "resource");
  const identifier = g.v(Node, "identifier");
  const catalog = g.v(Node, "catalog");
  const entry = g.v(Node, "entry");

  return r
    .match(Node, {
      kind: "lom:relation",
      package: relation.package,
      parentKind: "lom:lom",
      parentParentKind: "cp:metadata.manifest",
      path: manifestPath,
      start: relation.start,
    })
    .match(Node, {
      kind: "lom:kind",
      package: relation.package,
      parent: relation.start,
      path: manifestPath,
      start: kind.start,
    })
    .match(Node, {
      kind: "lom:value",
      package: relation.package,
      parent: kind.start,
      path: manifestPath,
      start: value.start,
      stringValue: value.stringValue,
    })
    .where(
      r.not(otherVocabularies, {
        package: relation.package,
        parent: kind.start,
        path: manifestPath,
      }),
    )
    .match(Node, {
      kind: "lom:resource",
      package: relation.package,
      parent: relation.start,
      path: manifestPath,
      start: resource.start,
    })
    .match(Node, {
      kind: "lom:identifier",
      package: relation.package,
      parent: resource.start,
      path: manifestPath,
      start: identifier.start,
    })
    .match(Node, {
      kind: "lom:catalog",
      package: relation.package,
      parent: identifier.start,
      path: manifestPath,
      start: catalog.start,
      stringValue: catalog.stringValue,
    })
    .match(Node, {
      kind: "lom:entry",
      package: relation.package,
      parent: identifier.start,
      path: manifestPath,
      start: entry.start,
      stringValue: entry.stringValue,
    })
    .find({
      catalog: catalog.stringValue,
      catalogNode: catalog.start,
      entry: entry.stringValue,
      entryNode: entry.start,
      kind: g.Text.collapse(value.stringValue),
      kindNode: value.start,
      package: relation.package,
      relation: relation.start,
    });
});

/**
 * The `isversionof` relations of the manifest's record, each with its target's catalog and entry,
 * by their nodes, which key it.
 */
const versionsOf = g.query(QtiLomVocabulary).rule((r) => {
  const {
    catalog,
    catalogNode,
    entry,
    entryNode,
    package: pkg,
    relation,
  } = g.v(relations, "relation");

  return r
    .match(relations, {
      catalog,
      catalogNode,
      entry,
      entryNode,
      kind: "isversionof",
      package: pkg,
      relation,
    })
    .find({ catalog, catalogNode, entry, entryNode, package: pkg, relation });
});

/**
 * Each package with each package it names an earlier revision of its lesson: an `isversionof` in
 * {@link packageScheme}, its entry the earlier package's name.
 */
const supersessions = g.query(QtiLomVocabulary).rule((r) => {
  const { entry: earlier, package: pkg } = g.v(versionsOf, "version");

  return r
    .match(versionsOf, { catalog: packageScheme, entry: earlier, package: pkg })
    .find({ earlier: keyedLomText(earlier), package: pkg });
});

/**
 * The lifeCycle category of the manifest's record, by its node.
 */
const lifeCycles = g.query(QtiLomVocabulary).rule((r) => {
  const { package: pkg, start: lifeCycle } = g.v(Node, "lifeCycle");

  return r
    .match(Node, {
      kind: "lom:lifeCycle",
      package: pkg,
      parentKind: "lom:lom",
      parentParentKind: "cp:metadata.manifest",
      path: manifestPath,
      start: lifeCycle,
    })
    .find({ lifeCycle, package: pkg });
});

/**
 * The status the manifest's record states, its token, where its vocabulary is LOM's
 * ({@link otherVocabularies}), by the `lom:value` it is the string value of, `textNode`, which keys
 * it.
 */
const statuses = g.query(QtiLomVocabulary).rule((r) => {
  const { lifeCycle, package: pkg } = g.v(lifeCycles, "lifeCycle");
  const status = g.v(Node, "status");
  const value = g.v(Node, "value");

  return r
    .match(lifeCycles, { lifeCycle, package: pkg })
    .match(Node, {
      kind: "lom:status",
      package: pkg,
      parent: lifeCycle,
      path: manifestPath,
      start: status.start,
    })
    .match(Node, {
      kind: "lom:value",
      package: pkg,
      parent: status.start,
      path: manifestPath,
      start: value.start,
      stringValue: value.stringValue,
    })
    .where(r.not(otherVocabularies, { package: pkg, parent: status.start, path: manifestPath }))
    .find({ package: pkg, text: g.Text.collapse(value.stringValue), textNode: value.start });
});

/**
 * Each entity a lifeCycle contribute of the manifest's record credits, with its role's token and
 * its vCard, by the entity's node and the role's `lom:value`, `roleNode`, which key it. A
 * contribute that states no role, or a role of another vocabulary ({@link otherVocabularies}),
 * credits nothing here.
 */
const credits = g.query(QtiLomVocabulary).rule((r) => {
  const { lifeCycle, package: pkg } = g.v(lifeCycles, "lifeCycle");
  const contribute = g.v(Node, "contribute");
  const role = g.v(Node, "role");
  const value = g.v(Node, "value");
  const entity = g.v(Node, "entity");

  return r
    .match(lifeCycles, { lifeCycle, package: pkg })
    .match(Node, {
      kind: "lom:contribute",
      package: pkg,
      parent: lifeCycle,
      path: manifestPath,
      start: contribute.start,
    })
    .match(Node, {
      kind: "lom:role",
      package: pkg,
      parent: contribute.start,
      path: manifestPath,
      start: role.start,
    })
    .match(Node, {
      kind: "lom:value",
      package: pkg,
      parent: role.start,
      path: manifestPath,
      start: value.start,
      stringValue: value.stringValue,
    })
    .where(r.not(otherVocabularies, { package: pkg, parent: role.start, path: manifestPath }))
    .match(Node, {
      kind: "lom:entity",
      package: pkg,
      parent: contribute.start,
      path: manifestPath,
      start: entity.start,
      stringValue: entity.stringValue,
    })
    .find({
      entity: entity.start,
      package: pkg,
      role: g.Text.collapse(value.stringValue),
      roleNode: value.start,
      vcard: entity.stringValue,
    });
});

/**
 * Each taxon of each classification of the manifest's record, with its classification's purpose
 * token, its taxon path's source and its id. A taxon path's source is a LangString, so a source of
 * several strings gives a row for each. A classification whose purpose is another vocabulary's
 * ({@link otherVocabularies}) gives none.
 */
const taxa = g.query(QtiLomVocabulary).rule((r) => {
  const classification = g.v(Node, "classification");
  const purpose = g.v(Node, "purpose");
  const value = g.v(Node, "value");
  const taxonPath = g.v(Node, "taxonPath");
  const source = g.v(Node, "source");
  const sourceString = g.v(Node, "sourceString");
  const taxon = g.v(Node, "taxon");
  const id = g.v(Node, "id");

  return r
    .match(Node, {
      kind: "lom:classification",
      package: classification.package,
      parentKind: "lom:lom",
      parentParentKind: "cp:metadata.manifest",
      path: manifestPath,
      start: classification.start,
    })
    .match(Node, {
      kind: "lom:purpose",
      package: classification.package,
      parent: classification.start,
      path: manifestPath,
      start: purpose.start,
    })
    .match(Node, {
      kind: "lom:value",
      package: classification.package,
      parent: purpose.start,
      path: manifestPath,
      start: value.start,
      stringValue: value.stringValue,
    })
    .where(
      r.not(otherVocabularies, {
        package: classification.package,
        parent: purpose.start,
        path: manifestPath,
      }),
    )
    .match(Node, {
      kind: "lom:taxonPath",
      package: classification.package,
      parent: classification.start,
      path: manifestPath,
      start: taxonPath.start,
    })
    .match(Node, {
      kind: "lom:source.langString",
      package: classification.package,
      parent: taxonPath.start,
      path: manifestPath,
      start: source.start,
    })
    .match(Node, {
      kind: "lom:string",
      package: classification.package,
      parent: source.start,
      path: manifestPath,
      start: sourceString.start,
      stringValue: sourceString.stringValue,
    })
    .match(Node, {
      kind: "lom:taxon",
      package: classification.package,
      parent: taxonPath.start,
      path: manifestPath,
      start: taxon.start,
    })
    .match(Node, {
      kind: "lom:id",
      package: classification.package,
      parent: taxon.start,
      path: manifestPath,
      start: id.start,
      stringValue: id.stringValue,
    })
    .find({
      id: id.stringValue,
      idNode: id.start,
      package: classification.package,
      purpose: g.Text.collapse(value.stringValue),
      purposeNode: value.start,
      source: sourceString.stringValue,
      sourceNode: sourceString.start,
      taxon: taxon.start,
    });
});

/**
 * Each identity a package states: a lesson per general identifier whose entry is the manifest's
 * identifier (decisions 3 and 15), none, one or several per package, since a record lists
 * identifiers "[0..*]" and QTI 3.0 Metadata §2.7.1.1 asks only that "One of the values given"
 * name the associated object, of a record that gives one.
 */
export const Lesson = g.derived("Lesson", lessons);

/**
 * Each package with each package it names as an earlier revision (decision 3), an `isversionof` in
 * {@link packageScheme}, whatever that package's lesson, and whether or not it is stored: the
 * direct edges of a history.
 */
export const Supersedes = g.derived("Supersedes", supersessions);

/**
 * Each earlier package a package of a lesson names, by that lesson and the package that claims it
 * within the lesson, `package`.
 */
const lessonClaims = g.query(QtiLomVocabulary).rule((r) => {
  const { earlier, package: pkg } = g.v(supersessions, "supersession");
  const { catalog, entry } = g.v(lessons, "lesson");

  return r
    .match(supersessions, { earlier, package: pkg })
    .match(lessons, { catalog, entry, package: pkg })
    .find({ catalog, earlier, entry, package: pkg });
});

/**
 * Each lesson's heads: each package of the lesson no package of the same lesson names as an
 * earlier revision (decision 2). A lesson whose versions fork has several, and one whose every
 * version a version names has none.
 */
export const Head = g.derived(
  "Head",
  g.query(QtiLomVocabulary).rule((r) => {
    const { catalog, entry, package: pkg } = g.v(lessons, "lesson");

    return r
      .match(lessons, { catalog, entry, package: pkg })
      .where(r.not(lessonClaims, { catalog, earlier: pkg, entry }))
      .find({ catalog, entry, package: pkg });
  }),
);

/**
 * The status each package's record states, of {@link LifeCycleStatus}: at most one, the loose
 * binding's Schematron caps holding a lifeCycle to one status and a status to one value.
 */
export const PackageStatus = g.derived(
  "PackageStatus",
  g.query(QtiLomVocabulary).rule((r) => {
    const { package: pkg, text } = g.v(statuses, "status");
    const { term: status } = g.v(LifeCycleStatusText, "term");

    return r
      .match(statuses, { package: pkg, text })
      .match(LifeCycleStatusText, { term: status, text })
      .find({ package: pkg, status });
  }),
);

/**
 * Each entity each package's record credits, zero or more, its role of {@link ContributeRole} and
 * its vCard.
 */
export const PackageCredit = g.derived(
  "PackageCredit",
  g.query(QtiLomVocabulary).rule((r) => {
    const { entity, package: pkg, role: text, vcard } = g.v(credits, "credit");
    const { term: role } = g.v(ContributeRoleText, "term");

    return r
      .match(credits, { entity, package: pkg, role: text, vcard })
      .match(ContributeRoleText, { term: role, text })
      .find({ entity, package: pkg, role, vcard });
  }),
);

/**
 * Each relation each package's record states, its kind of {@link RelationKind}, and its target's
 * catalog and entry.
 */
export const PackageRelation = g.derived(
  "PackageRelation",
  g.query(QtiLomVocabulary).rule((r) => {
    const { catalog, entry, kind: text, package: pkg, relation } = g.v(relations, "relation");
    const { term: kind } = g.v(RelationKindText, "term");

    return r
      .match(relations, { catalog, entry, kind: text, package: pkg, relation })
      .match(RelationKindText, { term: kind, text })
      .find({
        catalog: keyedLomText(catalog),
        entry: keyedLomText(entry),
        kind,
        package: pkg,
        relation,
      });
  }),
);

/**
 * Each entry string each package's record gives a taxon, by the taxon: its source and id, and the
 * string as written, one per language a producer writes, each text beside the node it is the
 * string value of (`sourceNode`, `idNode`, `entryNode`), which key it, beside its classification's
 * purpose node (`purposeNode`), which keys a taxon of {@link taxa} with them.
 */
const taxonEntries = g.query(QtiLomVocabulary).rule((r) => {
  const { id, idNode, package: pkg, purposeNode, source, sourceNode, taxon } = g.v(taxa, "taxon");
  const name = g.v(Node, "name");
  const string = g.v(Node, "string");

  return r
    .match(taxa, { id, idNode, package: pkg, purposeNode, source, sourceNode, taxon })
    .match(Node, {
      kind: "lom:entry.langString",
      package: pkg,
      parent: taxon,
      path: manifestPath,
      start: name.start,
    })
    .match(Node, {
      kind: "lom:string",
      package: pkg,
      parent: name.start,
      path: manifestPath,
      start: string.start,
      stringValue: string.stringValue,
    })
    .find({
      entry: string.stringValue,
      entryNode: string.start,
      id,
      idNode,
      package: pkg,
      purposeNode,
      source,
      sourceNode,
    });
});

/**
 * The UTF-8 bytes of each LOM text a package's record writes that a view keys, by the package:
 * every lesson identifier's catalog and entry ({@link Lesson}, {@link Head}), every relation's
 * target's catalog and entry ({@link PackageRelation}, and {@link Supersedes}' earlier package's
 * name, an `isversionof`'s entry), every taxon path's source and every taxon's id and entry strings
 * ({@link PackageClassification}, {@link TaxonEntry}), which "Key text bound" holds within
 * `lomTextBytes`. It holds each text's length, the one fact its law reads, never the text, so no
 * key holds a text of no byte bound: two texts of one length in a package are one row.
 */
export const LomKeyTextBytes = g.derived(
  "LomKeyTextBytes",
  g
    .query(QtiLomVocabulary)
    .rule((r) => {
      const { catalog, package: pkg } = g.v(lessonIdentifiers, "identifier");

      return r
        .match(lessonIdentifiers, { catalog, package: pkg })
        .find({ bytes: g.Text.octetLength(catalog), package: pkg });
    })
    .rule((r) => {
      const { entry, package: pkg } = g.v(lessonIdentifiers, "identifier");

      return r
        .match(lessonIdentifiers, { entry, package: pkg })
        .find({ bytes: g.Text.octetLength(entry), package: pkg });
    })
    .rule((r) => {
      const { catalog, package: pkg } = g.v(relations, "relation");

      return r
        .match(relations, { catalog, package: pkg })
        .find({ bytes: g.Text.octetLength(catalog), package: pkg });
    })
    .rule((r) => {
      const { entry, package: pkg } = g.v(relations, "relation");

      return r
        .match(relations, { entry, package: pkg })
        .find({ bytes: g.Text.octetLength(entry), package: pkg });
    })
    .rule((r) => {
      const { id, package: pkg } = g.v(taxa, "taxon");

      return r
        .match(taxa, { id, package: pkg })
        .find({ bytes: g.Text.octetLength(id), package: pkg });
    })
    .rule((r) => {
      const { package: pkg, source } = g.v(taxa, "taxon");

      return r
        .match(taxa, { package: pkg, source })
        .find({ bytes: g.Text.octetLength(source), package: pkg });
    })
    .rule((r) => {
      const { entry, package: pkg } = g.v(taxonEntries, "entry");

      return r
        .match(taxonEntries, { entry, package: pkg })
        .find({ bytes: g.Text.octetLength(entry), package: pkg });
    }),
);

/**
 * Each taxon each package's record classifies it under (decision 1), zero or more: its
 * classification's purpose of {@link ClassificationPurpose}, its taxon path's source and its id,
 * each a `LomText` cast under grizzle's byte guard, whose other arm, the empty text, never stands
 * in a committed state ("Key text bound" refuses a longer one at import over
 * {@link LomKeyTextBytes}). An item set is a selection over these, never a table.
 */
export const PackageClassification = g.derived(
  "PackageClassification",
  g.query(QtiLomVocabulary).rule((r) => {
    const { id, package: pkg, purpose: text, source } = g.v(taxa, "taxon");
    const { term: purpose } = g.v(ClassificationPurposeText, "term");

    return r
      .match(taxa, { id, package: pkg, purpose: text, source })
      .match(ClassificationPurposeText, { term: purpose, text })
      .find({
        id: keyedLomText(id),
        package: pkg,
        purpose,
        source: keyedLomText(source),
      });
  }),
);

/**
 * Each name each package's record gives a taxon, by the taxon's source and id: its entry's strings,
 * one per language a producer writes, each text a `LomText` as {@link PackageClassification}'s.
 */
export const TaxonEntry = g.derived(
  "TaxonEntry",
  g.query(QtiLomVocabulary).rule((r) => {
    const { entry, id, package: pkg, source } = g.v(taxonEntries, "entry");

    return r.match(taxonEntries, { entry, id, package: pkg, source }).find({
      entry: keyedLomText(entry),
      id: keyedLomText(id),
      package: pkg,
      source: keyedLomText(source),
    });
  }),
);

/**
 * Each educational description a resource's record states, by the resource's identifier: a bank's
 * statement of its objective (decision 9, QTI 3.0 Metadata §2.7.5.4, "Item, test or pool objectives
 * should be included in this field if required"), free text no law reads. A description is no
 * folded text, since one may pass `matchedText`'s bound, so each row is one of its string's text
 * nodes, by the string and the text node's place: a string written as one run of text is one row.
 */
export const ResourceDescription = g.derived(
  "ResourceDescription",
  g.query(QtiLomVocabulary).rule((r) => {
    const record = g.v(Node, "record");
    const metadata = g.v(Node, "metadata");
    const { value: resource } = g.v(resourceIdentifiers, "resource");
    const educational = g.v(Node, "educational");
    const description = g.v(Node, "description");
    const string = g.v(Node, "string");
    const text = g.v(Node, "text");

    return r
      .match(Node, {
        kind: "lom:lom",
        package: record.package,
        parent: metadata.start,
        parentKind: "cp:metadata.resource",
        path: manifestPath,
        start: record.start,
      })
      .match(Node, {
        kind: "cp:metadata.resource",
        package: record.package,
        parent: metadata.parent,
        path: manifestPath,
        start: metadata.start,
      })
      .match(resourceIdentifiers, {
        package: record.package,
        start: metadata.parent,
        value: resource,
      })
      .match(Node, {
        kind: "lom:educational",
        package: record.package,
        parent: record.start,
        path: manifestPath,
        start: educational.start,
      })
      .match(Node, {
        kind: "lom:description",
        package: record.package,
        parent: educational.start,
        path: manifestPath,
        start: description.start,
      })
      .match(Node, {
        kind: "lom:string",
        package: record.package,
        parent: description.start,
        path: manifestPath,
        start: string.start,
      })
      .match(Node, {
        chars: text.chars,
        kind: "text",
        package: record.package,
        parent: string.start,
        path: manifestPath,
        start: text.start,
      })
      .find({
        package: record.package,
        resource,
        start: text.start,
        string: string.start,
        text: text.chars,
      });
  }),
);

/**
 * The level's laws by name, the module's header giving each.
 */
export const lomLawsByName = {
  "E1 derived": declared("E1 derived", [
    g.key(g.on(PackageClassification, "purpose", "source", "id", "package")),
    g.key(g.on(TaxonEntry, "source", "id", "package", "entry")),
  ]),
  "Key text bound": declared("Key text bound", [
    g.check("Key_text_bound", LomKeyTextBytes, (t) => t.le(t.bytes, lomTextBytes)),
  ]),
  "LOM vCard": declared("LOM vCard", [
    g.check("LOM_vCard", RecordNode, (n) => {
      /**
       * The entity's text unfolded (RFC 2425 §5.8.1, "Unfolding is accomplished by regarding CRLF
       * immediately followed by a white space character (namely HTAB ASCII decimal 9 or SPACE ASCII
       * decimal 32) as equivalent to no characters at all"): each line break, a CRLF or the line
       * feed or carriage return a line break is read as, followed by a space or a tab, removed, so
       * a folded property is the one line the patterns read.
       */
      const vcard = g.Text.replace(
        g.Text.replace(
          g.Text.replace(
            g.Text.replace(
              g.Text.replace(g.Text.replace(n.stringValue, "\r\n ", ""), "\r\n\t", ""),
              "\n ",
              "",
            ),
            "\n\t",
            "",
          ),
          "\r ",
          "",
        ),
        "\r\t",
        "",
      );

      return n.or([
        n.ne(n.kind, "lom:entity"),
        n.and([
          g.Text.matches(vcard, vcardFrame),
          n.not(g.Text.matches(vcard, innerFrameLine)),
          g.Text.matches(vcard, versionLine),
          g.Text.matches(vcard, nameLine),
          g.Text.matches(vcard, formattedNameLine),
        ]),
      ]);
    }),
  ]),
  "LOM vocabulary": declared("LOM vocabulary", [
    g.check("LOM_vocabulary", LomTerm, (t) =>
      t.or([
        t.and([t.eq(t.parentKind, "lom:status"), t.in(t.text, LifeCycleStatus.handles)]),
        t.and([t.eq(t.parentKind, "lom:role"), t.in(t.text, ContributeRole.handles)]),
        t.and([t.eq(t.parentKind, "lom:role.metaMetadata"), t.in(t.text, metaMetadataRoles)]),
        t.and([t.eq(t.parentKind, "lom:kind"), t.in(t.text, RelationKind.handles)]),
        t.and([t.eq(t.parentKind, "lom:purpose"), t.in(t.text, ClassificationPurpose.handles)]),
      ]),
    ),
  ]),
} as const;

/**
 * The typed LOM views and the terms LOM vocabulary reads, each derived, none stored.
 */
export const lomRelations = [
  LomTerm,
  Lesson,
  Supersedes,
  Head,
  PackageStatus,
  PackageCredit,
  PackageRelation,
  PackageClassification,
  TaxonEntry,
  LomKeyTextBytes,
  ResourceDescription,
] as const;

/**
 * The LOM level: `QtiMedia` and the LOM vocabularies, with the typed LOM of each package and the
 * laws over it.
 */
export const QtiLom = g.schema.extend(
  [QtiLomVocabulary],
  "QtiLom",
  lomRelations,
  Object.values(lomLawsByName).flat(),
);
