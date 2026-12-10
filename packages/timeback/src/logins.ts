/**
 * Timeback's two logins over its level (DRAFT, lane DOC-LEVEL) and their programs: the reader's,
 * which serves every GET's keyed reads, and the writer's, which serves every write as one keyed read
 * of the key's state, then one ChangeSet. The login is the trust boundary, so a process that serves
 * reads holds no write.
 *
 * **Every write is one call of one member** after one keyed read ({@link documentOf} and the owner
 * and withdrawal rows): the API decides 404, 403 and 412 from what it read, in RFC 9110's order,
 * then writes. Its ChangeSet replaces the key's {@link DocumentState} row by a delete of the row as
 * read and an insert of its successor, so a write that read a row another write has since replaced
 * meets `DocumentState`'s key and is refused whole, its package with it: a stale If-Match, or a lost
 * race the API reads again. Nothing is read or written outside the key's unit but pantry's new
 * package, under its own name.
 *
 * - {@link publishedWrite}: a change of content (create, PUT of a changed document, a revival with
 *   new content): pantry's `insertWrite` of the one-document package, named by the converted
 *   document's digest, and {@link keyWrite} in its first stratum. The same content again is the
 *   current version's package, which the API sees in its read and writes no version for.
 * - {@link keyWrite}: every other change (metadata, withdrawal, revival with the same content, an
 *   owner's claim), the same ChangeSet with no package.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { insertWrite } from "@qti-pie/pantry/qti/logins.ts";
import {

  CurrentVersion,
  DocumentIdentifier,
  DocumentKey,
  DocumentKind,
  DocumentMetadata,
  DocumentOwner,
  DocumentState,
  DocumentVersion,
  Timeback,
  VersionDocument,
  Withdrawn,
} from "#timeback/schema.ts";

/**
 * The writer role: `Qti` whole and Timeback's level whole, writing every relation by the mode its
 * level declares (closed ones by insert, the key's open facts by write).
 */
export const Writer = g.role(Timeback, "writer", g.wholeEntriesOf(Timeback), {
  contexts: [],
  scope: {},
  writes: g.wholeWritesOf(Timeback),
});

/**
 * The reader role: every relation whole, writing nothing.
 */
export const Reader = g.role(Timeback, "reader", g.wholeEntriesOf(Timeback), {
  contexts: [],
  scope: {},
  writes: {},
});

/**
 * One key's state as a read or a write needs it, by `(kind, identifier)`: its name and floor, its
 * revision and times (the ETag and `createdAt`, `updatedAt`), and its current version with that
 * version's document. One statement of key probes: `DocumentKey`, `DocumentState`, the stored
 * `CurrentVersion` and `VersionDocument`, each at the key.
 */
export const documentOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = r.param("kind", g.closedId(DocumentKind));
    const identifier = r.param("identifier", DocumentIdentifier);
    const { floor, name } = g.v(DocumentKey, "key");
    const { created, revision, updated } = g.v(DocumentState, "state");
    const { number } = g.v(CurrentVersion, "current");
    const { package: pkg, path } = g.v(VersionDocument, "document");

    return r
      .match(DocumentKey, { floor, identifier, kind, name })
      .match(DocumentState, { created, identifier, kind, revision, updated })
      .match(CurrentVersion, { identifier, kind, number })
      .match(VersionDocument, { identifier, kind, number, package: pkg, path })
      .find({ created, floor, name, number, package: pkg, path, revision, updated });
  }),
);

/**
 * A key's version history, `(number, content)` for each number it holds: the list `?version=`
 * reads choose from, one range of the key's versions.
 */
export const versionsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = r.param("kind", g.closedId(DocumentKind));
    const identifier = r.param("identifier", DocumentIdentifier);
    const { content, number } = g.v(DocumentVersion, "version");

    return r.match(DocumentVersion, { content, identifier, kind, number }).find({ content, number });
  }),
);

/**
 * The reads both logins serve as key members: a version's document by `(kind, identifier,
 * number)` (`?version=`: no row is 404), and the owner, withdrawal and metadata rows by key (no
 * row: none).
 */
const keyReads = {
  metadataOf: DocumentMetadata,
  ownerOf: DocumentOwner,
  versionDocumentOf: VersionDocument,
  withdrawnOf: Withdrawn,
} as const;

/**
 * Every change of a key's facts, one ChangeSet of array facts the API states after its read:
 * the key and its first state at a create; the state's replacement (the row as read deleted, its
 * successor inserted); the versions a change of content adds, each kept one's document and the
 * choice renames its conversion made; the withdrawal's row, inserted at a delete and deleted at a
 * revival; the owner's row; and the metadata's row with the census's key relations beside it.
 */
export const keyWrite = g.ChangeSet.empty(Timeback)
  .delete(DocumentState, [])
  .delete(Withdrawn, [])
  .delete(DocumentOwner, [])
  .delete(DocumentMetadata, [])
  .insertAll({
    ChoiceRename: [],
    DocumentKey: [],
    DocumentMetadata: [],
    DocumentOwner: [],
    DocumentState: [],
    DocumentVersion: [],
    VersionDocument: [],
    Withdrawn: [],
  });

/**
 * A change of content: pantry's publish of the one-document package (`insertWrite`, its name the
 * converted document's digest) beside {@link keyWrite}, in one transaction, so a refused write
 * leaves no package that no version names.
 */
export const publishedWrite = g.ChangeSet.union(insertWrite, keyWrite);

/**
 * The reader's login: every GET's keyed reads.
 */
export const TimebackReaderApp = g.login(Timeback, "timeback_reader_app", [Reader], {
  workload: [g.workload(Reader, { documentOf, versionsOf, ...keyReads })],
});

/**
 * The writer's login: every write, and the reads a write decides by.
 */
export const TimebackWriterApp = g.login(Timeback, "timeback_writer_app", [Writer], {
  workload: [g.workload(Writer, { documentOf, keyWrite, publishedWrite, ...keyReads })],
});

/**
 * The type of {@link TimebackReaderApp}, which the runtime serves its committed workload as.
 */
export type TimebackReaderAppLogin = typeof TimebackReaderApp;

/**
 * The type of {@link TimebackWriterApp}.
 */
export type TimebackWriterAppLogin = typeof TimebackWriterApp;
