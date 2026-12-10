/**
 * Timeback's two logins over its level (DRAFT, lane DOC-LEVEL) and their programs: the reader's,
 * which serves every GET as one statement of key probes over the reply each write stores
 * ({@link replyOf}, {@link replyAt}), and the writer's, which serves every write as one keyed
 * read of the key's latest change, then one ChangeSet. The login is the trust boundary, so a
 * process that serves reads holds no write.
 *
 * **Every write is one call of one member** after one keyed read ({@link documentOf}, with the
 * owner, the metadata and the source digest its row names): the API decides 404, 403 and 412 from
 * what it read, in RFC 9110's order, then writes. Every write inserts the key's next
 * {@link DocumentChange}, at the seq after the one it read, stamped by the database's clock; a
 * write that read a change another write has since followed meets that write's row at `(kind,
 * identifier, seq)` and is refused whole, its package with it: a stale If-Match, or a lost race the
 * API reads again. Every fact the read returns is a closed row, so nothing it read changes under
 * it.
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
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import {
  ChoiceRename,
  BodySlot,
  ContentSlot,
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
  ContentPackageName,
  Standing,
  StoredContent,
  ReferenceTarget,
  Timeback,
  VersionBody,
  VersionDocument,
  VersionSource,
} from "#timeback/schema.ts";

/**
 * Pantry's media files, which a stored content's dedup compares.
 */
const { Media } = Qti.relations;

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
 * A key's row, as parent variables of its attachments: the key and the changes whose owner and
 * metadata hold.
 */
interface KeyTerms {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, unknown, g.InputOrigin>;
  readonly kind: g.TermOf<ReturnType<typeof g.closedId<typeof DocumentKind>>, unknown, g.InputOrigin>;
  readonly metadataSeq: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly ownerSeq: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}

/**
 * A reply's row, as parent variables of its attachments: a key's, with the version and its package.
 */
interface ReplyTerms extends KeyTerms {
  readonly number: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly package: g.TermOf<typeof ContentPackageName, unknown, g.InputOrigin>;
}

/**
 * Build the owner the key's latest change names: one row, or none where it is unowned.
 *
 * @param at - The key's row.
 * @returns The owner.
 */
const ownerOf = (at: KeyTerms) =>
  g.query(Timeback).rule((r) => {
    const { owner } = g.v(DocumentOwner, "owner");

    return r
      .match(DocumentOwner, {
        identifier: at.identifier,
        kind: at.kind,
        owner,
        seq: at.ownerSeq,
      })
      .find({ owner });
  });

/**
 * Build the metadata object the key's latest change names: one row, or none where it holds none.
 *
 * @param at - The key's row.
 * @returns The change that wrote the object.
 */
const metadataOf = (at: KeyTerms) =>
  g.query(Timeback).rule((r) => {
    const { seq } = g.v(DocumentMetadata, "metadata");

    return r
      .match(DocumentMetadata, { identifier: at.identifier, kind: at.kind, seq })
      .where(r.eq(seq, at.metadataSeq))
      .find({ seq });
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
 * digest, which a write compares its own source's with to tell whether its content changed; and
 * the owner and the metadata object the latest change names, each a set of one row or none. A
 * write decides its preconditions (If-Match, If-None-Match), standing, owner and metadata against
 * this row first; an equal source then means no new version, never no change. One statement of key
 * probes, the latest change and the current version each a stored derived row.
 */
export const documentOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = r.param("kind", g.closedId(DocumentKind));
      const identifier = r.param("identifier", DocumentIdentifier);
      const { floor, name } = g.v(DocumentKey, "key");
      const { at, created, metadataSeq, ownerSeq, revision, seq, standing } = g.v(
        CurrentChange,
        "latest",
      );
      const { number } = g.v(CurrentVersion, "current");
      const { package: pkg, path } = g.v(VersionDocument, "document");

      return r
        .match(DocumentKey, { floor, identifier, kind, name })
        .match(CurrentChange, {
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
    .attach("source", (key) => sourceOf(key), "array")
    .attach("owner", (key) => ownerOf(key), "array")
    .attach("metadata", (key) => metadataOf(key), "array"),
);

/**
 * Build a content's media slots, a set keyed by `(form, place)`: each media file's digest and the
 * UTF-16 range of its reference in that form's text.
 *
 * @param at - The reply's row.
 * @returns Each slot's form, place, range and digest.
 */
const contentSlotsOf = (at: ReplyTerms) =>
  g.query(Timeback).rule((r) => {
    const { digest, form, from, place, to } = g.v(ContentSlot, "contentSlot");

    return r
      .match(ContentSlot, { digest, form, from, package: at.package, place, to })
      .find({ digest, form, from, place, to });
  });

/**
 * Build a version's body slots, a set keyed by `place`, as {@link contentSlotsOf} builds a
 * content's.
 *
 * @param at - The reply's row.
 * @returns Each slot's place, range and digest.
 */
const bodySlotsOf = (at: ReplyTerms) =>
  g.query(Timeback).rule((r) => {
    const { digest, from, place, to } = g.v(BodySlot, "bodySlot");

    return r
      .match(BodySlot, {
        digest,
        from,
        identifier: at.identifier,
        kind: at.kind,
        number: at.number,
        place,
        to,
      })
      .find({ digest, from, place, to });
  });

/**
 * A GET of a key's current document, one statement: the key's state (its name, floor, latest
 * change with its revision, times, standing, and the changes whose owner and metadata hold) and
 * its current version's reply, stored whole: the content's XML and JSON content texts, the
 * version's body, and each text's media slots, with the owner and the metadata the latest change
 * names, each attached as a set. Every row it reads is a primary-key probe, or a range of one
 * content's or one version's slots: no document tree, no history and no second statement. The
 * host fills each slot's address into its text by its UTF-16 range. No row: no such key, 404.
 */
export const replyOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = r.param("kind", g.closedId(DocumentKind));
      const identifier = r.param("identifier", DocumentIdentifier);
      const { number } = g.v(CurrentVersion, "replyOfCurrent");
      const { floor, name } = g.v(DocumentKey, "replyOfKey");
      const { at, created, metadataSeq, ownerSeq, revision, seq, standing } = g.v(
        CurrentChange,
        "replyOfLatest",
      );
      const { package: pkg } = g.v(VersionDocument, "replyOfDocument");
      const { content, xml } = g.v(StoredContent, "replyOfContent");
      const { body } = g.v(VersionBody, "replyOfBody");

      return r
        .match(DocumentKey, { floor, identifier, kind, name })
        .match(CurrentChange, {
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
        .match(VersionDocument, { identifier, kind, number, package: pkg })
        .match(StoredContent, { content, package: pkg, xml })
        .match(VersionBody, { body, identifier, kind, number })
        .find({
          at,
          body,
          content,
          created,
          floor,
          identifier,
          kind,
          metadataSeq,
          name,
          number,
          ownerSeq,
          package: pkg,
          revision,
          seq,
          standing,
          xml,
        });
    })
    .attach("contentSlots", (row) => contentSlotsOf(row), "array")
    .attach("bodySlots", (row) => bodySlotsOf(row), "array")
    .attach("owner", (row) => ownerOf(row), "array")
    .attach("metadata", (row) => metadataOf(row), "array"),
);

/**
 * `?version=N`, one statement: {@link replyOf}'s row with version `N`'s reply in place of the
 * current one's. No row: no such key, or a version lost or never held, 404.
 */
export const replyAt = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = r.param("kind", g.closedId(DocumentKind));
      const identifier = r.param("identifier", DocumentIdentifier);
      const number = r.param("number", g.natural);
      const { floor, name } = g.v(DocumentKey, "replyAtKey");
      const { at, created, metadataSeq, ownerSeq, revision, seq, standing } = g.v(
        CurrentChange,
        "replyAtLatest",
      );
      const { package: pkg } = g.v(VersionDocument, "replyAtDocument");
      const { content, xml } = g.v(StoredContent, "replyAtContent");
      const { body } = g.v(VersionBody, "replyAtBody");

      return r
        .match(DocumentKey, { floor, identifier, kind, name })
        .match(CurrentChange, {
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
        .match(VersionDocument, { identifier, kind, number, package: pkg })
        .match(StoredContent, { content, package: pkg, xml })
        .match(VersionBody, { body, identifier, kind, number })
        .find({
          at,
          body,
          content,
          created,
          floor,
          identifier,
          kind,
          metadataSeq,
          name,
          number,
          ownerSeq,
          package: pkg,
          revision,
          seq,
          standing,
          xml,
        });
    })
    .attach("contentSlots", (row) => contentSlotsOf(row), "array")
    .attach("bodySlots", (row) => bodySlotsOf(row), "array")
    .attach("owner", (row) => ownerOf(row), "array")
    .attach("metadata", (row) => metadataOf(row), "array"),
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
 * identifier, seq)` (no row: unowned, or no metadata object), each answered at its call alone, so
 * neither login needs a live source.
 */
const keyReads = {
  metadataAt: g.answered(DocumentMetadata),
  ownerAt: g.answered(DocumentOwner),
} as const;

/**
 * The facts a change states beside its change row, each an array: a create's key, the versions a
 * new content adds with each kept one's document and choice renames, and the owner and metadata
 * object the change sets.
 */
const changeFacts = {
  BodySlot: [],
  ChoiceRename: [],
  DocumentKey: [],
  DocumentMetadata: [],
  DocumentOwner: [],
  DocumentVersion: [],
  VersionBody: [],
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
  g.ChangeSet.empty(Timeback).insertAll({
    ContentSlot: [],
    ReferenceTarget: [],
    StoredContent: [],
  }),
);

/**
 * {@link restartWrite} with pantry's publish of the new content's package and the keys its
 * outside references name.
 */
export const restartPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertWrite, restartWrite),
  g.ChangeSet.empty(Timeback).insertAll({
    ContentSlot: [],
    ReferenceTarget: [],
    StoredContent: [],
  }),
);

/**
 * The packages a content's XML is stored in, by the XML's digest, raw, which PostgreSQL computed
 * when it stored it: each with its document's path, its media files (path and digest) and the keys
 * its outside references name, each a set. A write whose converted XML's SHA-256 names a stored
 * package of the same media and the same targets is a version of that package, with no publish:
 * neither the media's bytes nor the targets' keys are part of the XML. No such row: a new content,
 * which a publish stores.
 */
export const contentOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const { package: pkg, path } = g.v(StoredContent, "storedDigest");

      return r
        .match(StoredContent, { digest: r.param("digest", g.sha256), package: pkg, path })
        .find({ package: pkg, path });
    })
    .attach(
      "media",
      (stored) =>
        g.query(Timeback).rule((r) => {
          const { digest, path } = g.v(Media, "storedMedia");

          return r.match(Media, { digest, package: stored.package, path }).find({ digest, path });
        }),
      "array",
    )
    .attach(
      "targets",
      (stored) =>
        g.query(Timeback).rule((r) => {
          const { identifier, kind, name, start } = g.v(ReferenceTarget, "storedTarget");

          return r
            .match(ReferenceTarget, {
              identifier,
              kind,
              name,
              package: stored.package,
              path: stored.path,
              start,
            })
            .find({ identifier, kind, name, start });
        }),
      "array",
    ),
);

/**
 * The greatest package name stored: a live publish names its package by this name's successor
 * in base 36. A race to one name meets `Package`'s key, or `StoredContent`'s, and its write is
 * refused whole: it reads {@link contentOf} again (the race may have stored its very content, which
 * it then points at with no publish), then this, and writes again. One probe at the right edge of
 * that key's index.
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
      g.workload(Reader, { choiceRenamesOf, replyAt, replyOf, versionsOf, ...keyReads }),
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
