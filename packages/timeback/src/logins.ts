/**
 * Timeback's two logins over its level (DRAFT, lane DOC-LEVEL) and their programs: the reader's,
 * which serves every GET's keyed reads, and the writer's, which serves every write as one keyed
 * read of the key's latest change, then one ChangeSet. The login is the trust boundary, so a
 * process that serves reads holds no write.
 *
 * **Every write is one call of one member** after one keyed read ({@link documentOf}, then the
 * owner its change names): the API decides 404, 403 and 412 from what it read, in RFC 9110's order,
 * then writes. Every write inserts the key's next {@link DocumentChange}, at the seq after the one
 * it read, stamped by the database's clock; a write that read a change another write has since
 * followed meets that write's row at `(kind, identifier, seq)` and is refused whole, its package
 * with it: a stale If-Match, or a lost race the API reads again. Every fact the read returns is a
 * closed row, so nothing it read changes under it.
 *
 * - {@link continueWrite}: a change of a live key (a PUT, a metadata edit, an owner's claim, a
 *   withdrawal), its `created` carried from the change it read.
 * - {@link restartWrite}: a create, or the revival of a withdrawn key, its `created` stamped now.
 * - {@link continuePublished} and {@link restartPublished}: each with pantry's `insertWrite` of the
 *   one-document package of a new content, named by the successor of the greatest stored name
 *   ({@link lastPackage}, `#timeback/package-name.ts`), with its `StoredContent` row. A content
 *   already stored, by the converted document's digest ({@link contentOf}; a revert, or AlphaTest's
 *   copy), is a version of its package with no publish. A write whose source digest is the current
 *   version's (`documentOf`'s `source`) is unchanged and writes nothing.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { LoginLimit } from "@qti-pie/pantry/qti/logins.ts";
import { insertWrite } from "@qti-pie/pantry/qti/logins.ts";
import {
  ChoiceRename,
  CurrentChange,
  CurrentVersion,
  DocumentChange,
  DocumentIdentifier,
  DocumentKey,
  DocumentKind,
  DocumentMetadata,
  DocumentName,
  DocumentOwner,
  DocumentVersion,
  Standing,
  StoredContent,
  Timeback,
  VersionDocument,
  VersionSource,
} from "#timeback/schema.ts";

/**
 * The writer role: `Qti` whole and Timeback's level whole, the least grizzle admits for a program
 * over `Qti` (`insertWrite`) beside one over the level. Every relation is closed, so it inserts and
 * never updates or deletes.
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
 * Build the source digest of a key's version: one row, or none where the store never read its
 * source.
 *
 * @param at - The key and the version.
 * @returns The source's digest.
 */
const sourceOf = (at: {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, unknown, g.InputOrigin>;
  readonly kind: g.TermOf<ReturnType<typeof g.closedId<typeof DocumentKind>>, unknown, g.InputOrigin>;
  readonly number: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}) =>
  g.query(Timeback).rule((r) => {
    const { digest } = g.v(VersionSource, "source");

    return r
      .match(VersionSource, {
        digest,
        identifier: at.identifier,
        kind: at.kind,
        number: at.number,
      })
      .find({ digest });
  });

/**
 * One key as a read or a write needs it, by `(kind, identifier)`: its name and floor; its latest
 * change (seq, revision, `created`, `at` as `updatedAt`, standing, and the changes whose owner and
 * metadata hold); its current version with that version's document; and that version's source
 * digest, a set of one row or none, which a write compares its own source's with to answer
 * "unchanged" with no new version. One statement of key
 * probes, the latest change and the current version each a stored derived row.
 */
export const documentOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = r.param("kind", g.closedId(DocumentKind));
      const identifier = r.param("identifier", DocumentIdentifier);
      const { floor, name } = g.v(DocumentKey, "key");
      const { at, seq } = g.v(CurrentChange, "latest");
      const { created, metadataSeq, ownerSeq, revision, standing } = g.v(DocumentChange, "change");
      const { number } = g.v(CurrentVersion, "current");
      const { package: pkg, path } = g.v(VersionDocument, "document");

      return r
        .match(DocumentKey, { floor, identifier, kind, name })
        .match(CurrentChange, { at, identifier, kind, seq })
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
        .match(CurrentVersion, { identifier, kind, number })
        .match(VersionDocument, { identifier, kind, number, package: pkg, path })
        .find({
          at,
          created,
          floor,
          identifier,
          kind,
          metadataSeq,
          name,
          number,
          ownerSeq,
          package: pkg,
          path,
          revision,
          seq,
          standing,
        });
    })
    .attach("source", (key) => sourceOf(key), "array"),
);

/**
 * `?version=N`: the version's document with the key's current revision and standing, one
 * statement. No row: a lost version or none, 404.
 */
export const versionOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = r.param("kind", g.closedId(DocumentKind));
    const identifier = r.param("identifier", DocumentIdentifier);
    const number = r.param("number", g.natural);
    const { at, seq } = g.v(CurrentChange, "versionLatest");
    const { revision, standing } = g.v(DocumentChange, "versionChange");
    const { package: pkg, path } = g.v(VersionDocument, "versionDocument");

    return r
      .match(VersionDocument, { identifier, kind, number, package: pkg, path })
      .match(CurrentChange, { at, identifier, kind, seq })
      .match(DocumentChange, { at, identifier, kind, revision, seq, standing })
      .find({ package: pkg, path, revision, standing });
  }),
);

/**
 * A key's version history, `(number, content)` for each number it holds: one range of the key's
 * versions.
 */
export const versionsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = r.param("kind", g.closedId(DocumentKind));
    const identifier = r.param("identifier", DocumentIdentifier);
    const { content, number } = g.v(DocumentVersion, "version");

    return r
      .match(DocumentVersion, { content, identifier, kind, number })
      .find({ content, number });
  }),
);

/**
 * The choice renames of one kept item version: what a grading and PowerPath's rewrite read.
 */
export const choiceRenamesOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = r.param("kind", g.closedId(DocumentKind));
    const identifier = r.param("identifier", DocumentIdentifier);
    const number = r.param("number", g.natural);
    const { fresh, old, response } = g.v(ChoiceRename, "rename");

    return r
      .match(ChoiceRename, { fresh, identifier, kind, number, old, response })
      .find({ fresh, old, response });
  }),
);

/**
 * The key a name is taken by, within a kind: a create reads it to give a colliding `toNCName` the
 * next free suffix before it converts.
 */
export const keyOfName = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = r.param("kind", g.closedId(DocumentKind));
    const name = r.param("name", DocumentName);
    const { identifier } = g.v(DocumentKey, "named");

    return r.match(DocumentKey, { identifier, kind, name }).find({ identifier });
  }),
);

/**
 * The key members both logins serve: the owner and the metadata a change names, by `(kind,
 * identifier, seq)` (no row: unowned, or no metadata object).
 */
const keyReads = { metadataAt: DocumentMetadata, ownerAt: DocumentOwner } as const;

/**
 * The facts a change states beside its change row, each an array: a create's key, the versions a
 * new content adds with each kept one's document and choice renames, and the owner and metadata
 * object the change sets.
 */
const changeFacts = {
  ChoiceRename: [],
  DocumentKey: [],
  DocumentMetadata: [],
  DocumentOwner: [],
  DocumentVersion: [],
  VersionDocument: [],
  VersionRepair: [],
  VersionSource: [],
} as const;

/**
 * A change of a live key: its next change at `seq`, `created` carried from the change it read at
 * `read`, and its facts.
 */
export const continueWrite = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) => {
      const identifier = r.param("identifier", DocumentIdentifier);
      const kind = r.param("kind", g.closedId(DocumentKind));
      const { created } = g.v(DocumentChange, "read");

      return r
        .match(DocumentChange, { created, identifier, kind, seq: r.param("read", g.natural) })
        .find({
          created,
          identifier,
          kind,
          metadataSeq: r.param("metadataSeq", g.natural),
          ownerSeq: r.param("ownerSeq", g.natural),
          revision: r.param("revision", g.natural),
          seq: r.param("seq", g.natural),
          standing: r.param("standing", g.closedId(Standing)),
        });
    }),
  )
  .insertAll(changeFacts);

/**
 * A create (seq 0) or a revival: its change, `created` stamped with the change's own instant, and
 * its facts.
 */
export const restartWrite = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) =>
      r.find({
        identifier: r.param("identifier", DocumentIdentifier),
        kind: r.param("kind", g.closedId(DocumentKind)),
        metadataSeq: r.param("metadataSeq", g.natural),
        ownerSeq: r.param("ownerSeq", g.natural),
        revision: r.param("revision", g.natural),
        seq: r.param("seq", g.natural),
        standing: r.param("standing", g.closedId(Standing)),
      }),
    ),
  )
  .insertAll(changeFacts);

/**
 * {@link continueWrite} with pantry's publish of the new content's package and the keys its
 * outside references name.
 */
export const continuePublished = g.ChangeSet.union(
  g.ChangeSet.union(insertWrite, continueWrite),
  g.ChangeSet.empty(Timeback).insertAll({ ReferenceTarget: [], StoredContent: [] }),
);

/**
 * {@link restartWrite} with pantry's publish of the new content's package and the keys its
 * outside references name.
 */
export const restartPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertWrite, restartWrite),
  g.ChangeSet.empty(Timeback).insertAll({ ReferenceTarget: [], StoredContent: [] }),
);

/**
 * The package a content is stored in, by the converted document's digest: a write whose content
 * is stored is a version of that package, with no publish.
 */
export const contentOf = StoredContent;

/**
 * The greatest package name stored: a live publish names its package by this name's successor
 * in base 36, and a race to one name meets `StoredContent`'s key on `package` and reads again. One
 * probe at the right edge of that key's index.
 */
export const lastPackage = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const { package: pkg } = g.v(StoredContent, "stored");

      return r.match(StoredContent, { package: pkg }).find({ package: pkg });
    })
    .orderBy(["package", "desc"])
    .take(1),
);

/**
 * The reader's login: every GET's keyed reads, at the connection limit its installation states
 * (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackReaderOf = (limit: LoginLimit) =>
  g.login(Timeback, "timeback_reader_app", [Reader], {
    connections: limit.connections,
    workload: [
      g.workload(Reader, { choiceRenamesOf, documentOf, versionOf, versionsOf, ...keyReads }),
    ],
  });

/**
 * The writer's login: every write, and the reads a write decides by, at the connection limit its
 * installation states (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackWriterOf = (limit: LoginLimit) =>
  g.login(Timeback, "timeback_writer_app", [Writer], {
    connections: limit.connections,
    workload: [
      g.workload(Writer, {
        choiceRenamesOf,
        contentOf,
        continuePublished,
        continueWrite,
        documentOf,
        keyOfName,
        lastPackage,
        restartPublished,
        restartWrite,
        ...keyReads,
      }),
    ],
  });

/**
 * The type of {@link TimebackReaderApp}, which the runtime serves its committed workload as.
 */
export type TimebackReaderAppLogin = ReturnType<typeof timebackReaderOf>;

/**
 * The type of {@link TimebackWriterApp}.
 */
export type TimebackWriterAppLogin = ReturnType<typeof timebackWriterOf>;
