/**
 * Timeback's two logins over its level and their programs: the reader's, which serves every GET as
 * one statement of key probes over the texts each write stores ({@link replyOf}, {@link replyAt}),
 * and the writer's, which serves every write as one keyed read of the key's latest change, then
 * one ChangeSet. The login is the trust boundary, so a process that serves reads holds no write.
 *
 * **Every write is one call of one member** after one keyed read ({@link documentOf}, with the
 * owner, the metadata and the source digest its row names): the API decides 404, 403 and 412 from
 * what it read, in RFC 9110's order, then writes. Every write inserts the key's next
 * {@link DocumentChange}, at the seq after the one it read, stamped by the database's clock, naming
 * the version the key serves after it; a write that read a change another write has since followed
 * meets that write's row at `(kind, identifier, seq)` and is refused whole, its package with it: a
 * stale If-Match, or a lost race the API reads again. Every fact the read returns is a closed row,
 * so nothing it read changes under it.
 *
 * - {@link continueWrite}: a change of a live key (a PUT, a metadata edit, an owner's claim, a
 *   withdrawal), its `created` carried from the change it read.
 * - {@link restartWrite}: a create, or the revival of a withdrawn key, its `created` stamped now.
 * - The six published writes, {@link continueItemPublished} and its kin, one per root kind (an item
 *   publish names no test relation, design T): each with pantry's write of its root kind's
 *   one-document package, named by the successor of the greatest stored name ({@link lastPackage},
 *   `#timeback/package-name.ts`), with the package's {@link PackageBundle}, its text's JSON and
 *   slots, and the keys its external references name. A package already stored with the same bundle
 *   ({@link bundleOf}: a revert, or AlphaTest's copy) is a version of that package with no publish.
 *   A write whose source digest is the current version's (`documentOf`'s `source`) is unchanged and
 *   writes nothing.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";
import type { LoginLimit } from "@qti-pie/pantry/qti/logins.ts";
import {
  insertItemWrite,
  insertStimulusWrite,
  insertTestWrite,
} from "@qti-pie/pantry/qti/logins.ts";
import { DocumentRoot } from "@qti-pie/pantry/qti/rosters.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import {
  BodyContent,
  BodySlot,
  ChoiceRename,
  ContentJson,
  CurrentChange,
  DocumentChange,
  DocumentIdentifier,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentVersion,
  JsonSlot,
  PackageBundle,
  Standing,
  Timeback,
  VersionBody,
  VersionDocument,
  VersionSource,
  XmlSlot,
} from "#timeback/schema.ts";

/**
 * Pantry's stored texts, its documents, and the media files a slot's target names in a version's
 * package.
 */
const { Content, Document, Media } = Qti.relations;

/**
 * The writer role: `Qti` whole and Timeback's level whole, the least grizzle admits for a program
 * over `Qti` (pantry's writes) beside one over the level. Every relation is closed, so it inserts
 * and never updates or deletes.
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
 * A key's kind as a term.
 */
type KindTerm = g.TermOf<
  ReturnType<typeof g.closedId<typeof DocumentRoot>>,
  unknown,
  g.InputOrigin
>;

/**
 * A key's row, as parent variables of its attachments: the key and the changes whose owner and
 * metadata hold.
 */
interface KeyTerms {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, unknown, g.InputOrigin>;
  readonly kind: KindTerm;
  readonly metadataSeq: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly ownerSeq: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}

/**
 * A reply's row, as parent variables of its attachments: a key's, with the version's package, its
 * text's digest and its body's digest.
 */
interface ReplyTerms extends KeyTerms {
  readonly bodyDigest: g.TermOf<typeof g.sha256, unknown, g.InputOrigin>;
  readonly digest: g.TermOf<typeof g.sha256, unknown, g.InputOrigin>;
  readonly extractor: g.TermOf<typeof VersionDocument.fields.extractor, unknown, g.InputOrigin>;
  readonly package: g.TermOf<typeof VersionDocument.fields.package, unknown, g.InputOrigin>;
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
  readonly kind: KindTerm;
  readonly version: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}) =>
  g.query(Timeback).rule((r) => {
    const { digest } = g.v(VersionSource, "source");

    return r
      .match(VersionSource, {
        digest,
        identifier: at.identifier,
        kind: at.kind,
        number: at.version,
      })
      .find({ digest });
  });

/**
 * One key as a write needs it, by `(kind, identifier)`: its name and floor; its latest change
 * (seq, revision, `created`, `at` as `updatedAt`, standing, its version, and the changes whose
 * owner and metadata hold); that version's document; and that version's source digest, which a
 * write compares its own source's with to tell whether its content changed; and the owner and the
 * metadata object the latest change names, each a set of one row or none. A write decides its
 * preconditions (If-Match, If-None-Match), standing, owner and metadata against this row first; an
 * equal source then means no new version, never no change. One statement of key probes, the latest
 * change a stored derived row.
 */
export const documentOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = r.param("kind", g.closedId(DocumentRoot));
      const identifier = r.param("identifier", DocumentIdentifier);
      const { floor, name } = g.v(DocumentKey, "key");
      const { at, created, metadataSeq, ownerSeq, revision, seq, standing, version } = g.v(
        CurrentChange,
        "latest",
      );
      const { digest, package: pkg, path } = g.v(VersionDocument, "document");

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
          version,
        })
        .match(VersionDocument, { digest, identifier, kind, number: version, package: pkg, path })
        .find({
          at,
          created,
          digest,
          floor,
          identifier,
          kind,
          metadataSeq,
          name,
          ownerSeq,
          package: pkg,
          path,
          revision,
          seq,
          standing,
          version,
        });
    })
    .attach("source", (key) => sourceOf(key), "array")
    .attach("owner", (key) => ownerOf(key), "array")
    .attach("metadata", (key) => metadataOf(key), "array"),
);

/**
 * Build the media slots of a reply's XML text, a set keyed by `place`: each slot's UTF-16 range
 * and the digest of the file its target names in the version's package.
 *
 * @param at - The reply's row.
 * @returns Each slot's place, range and media digest.
 */
const xmlSlotsOf = (at: ReplyTerms) =>
  g.query(Timeback).rule((r) => {
    const { from, place, target, to } = g.v(XmlSlot, "xmlSlot");
    const { mediaDigest } = g.v(Media, "xmlMedia");

    return r
      .match(XmlSlot, { extractor: at.extractor, from, place, target, to, xml: at.digest })
      .match(Media, { mediaDigest, package: at.package, path: target })
      .find({ from, mediaDigest, place, to });
  });

/**
 * Build the media slots of a reply's JSON content, as {@link xmlSlotsOf} builds its XML's.
 *
 * @param at - The reply's row.
 * @returns Each slot's place, range and media digest.
 */
const jsonSlotsOf = (at: ReplyTerms) =>
  g.query(Timeback).rule((r) => {
    const { from, place, target, to } = g.v(JsonSlot, "jsonSlot");
    const { mediaDigest } = g.v(Media, "jsonMedia");

    return r
      .match(JsonSlot, { extractor: at.extractor, from, place, target, to, xml: at.digest })
      .match(Media, { mediaDigest, package: at.package, path: target })
      .find({ from, mediaDigest, place, to });
  });

/**
 * Build the media slots of a reply's body, as {@link xmlSlotsOf} builds its XML's.
 *
 * @param at - The reply's row.
 * @returns Each slot's place, range and media digest.
 */
const bodySlotsOf = (at: ReplyTerms) =>
  g.query(Timeback).rule((r) => {
    const { from, place, target, to } = g.v(BodySlot, "bodySlot");
    const { mediaDigest } = g.v(Media, "bodyMedia");

    return r
      .match(BodySlot, { bodyDigest: at.bodyDigest, from, place, target, to })
      .match(Media, { mediaDigest, package: at.package, path: target })
      .find({ from, mediaDigest, place, to });
  });

/**
 * A GET of a key's current document, one statement: the key's state (its name, floor, latest
 * change with its revision, times, standing, version, and the changes whose owner and metadata
 * hold) and its current version's reply: the canonical XML, its JSON content and the version's
 * body, each stored whole, and each text's media slots with each slot's media digest, with the
 * owner and the metadata the latest change names, each attached as a set. Every row it reads is a
 * primary-key probe, or a range of one text's slots: no document tree, no history and no second
 * statement. The host fills each slot's address into its text by its UTF-16 range. No row: no
 * such key, 404. The row holds the key's state, the version's document, its text and the text's
 * JSON (`Content` and {@link ContentJson}, by the digest and extractor the version carries) and the
 * version's body.
 */
export const replyOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = r.param("kind", g.closedId(DocumentRoot));
      const identifier = r.param("identifier", DocumentIdentifier);
      const { floor, name } = g.v(DocumentKey, "replyKey");
      const {
        at: changed,
        created,
        metadataSeq,
        ownerSeq,
        revision,
        seq,
        standing,
        version,
      } = g.v(CurrentChange, "replyLatest");
      const { digest, extractor, package: pkg } = g.v(VersionDocument, "replyDocument");
      const { text: xml } = g.v(Content, "replyText");
      const { text: content } = g.v(ContentJson, "replyJson");
      const { bodyDigest } = g.v(VersionBody, "replyBody");
      const { body } = g.v(BodyContent, "replyBodyText");

      return r
        .match(DocumentKey, { floor, identifier, kind, name })
        .match(CurrentChange, {
          at: changed,
          created,
          identifier,
          kind,
          metadataSeq,
          ownerSeq,
          revision,
          seq,
          standing,
          version,
        })
        .match(VersionDocument, {
          digest,
          extractor,
          identifier,
          kind,
          number: version,
          package: pkg,
        })
        .match(Content, { digest, text: xml })
        .match(ContentJson, { extractor, text: content, xml: digest })
        .match(VersionBody, { bodyDigest, identifier, kind, number: version })
        .match(BodyContent, { body, bodyDigest })
        .find({
          at: changed,
          body,
          bodyDigest,
          content,
          created,
          digest,
          extractor,
          floor,
          identifier,
          kind,
          metadataSeq,
          name,
          number: version,
          ownerSeq,
          package: pkg,
          revision,
          seq,
          standing,
          xml,
        });
    })
    .attach("xmlSlots", (row) => xmlSlotsOf(row), "array")
    .attach("jsonSlots", (row) => jsonSlotsOf(row), "array")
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
      const kind = r.param("kind", g.closedId(DocumentRoot));
      const identifier = r.param("identifier", DocumentIdentifier);
      const { floor, name } = g.v(DocumentKey, "replyKey");
      const {
        at: changed,
        created,
        metadataSeq,
        ownerSeq,
        revision,
        seq,
        standing,
        version,
      } = g.v(CurrentChange, "replyLatest");
      const number = r.param("number", g.natural);
      const { digest, extractor, package: pkg } = g.v(VersionDocument, "replyDocument");
      const { text: xml } = g.v(Content, "replyText");
      const { text: content } = g.v(ContentJson, "replyJson");
      const { bodyDigest } = g.v(VersionBody, "replyBody");
      const { body } = g.v(BodyContent, "replyBodyText");

      return r
        .match(DocumentKey, { floor, identifier, kind, name })
        .match(CurrentChange, {
          at: changed,
          created,
          identifier,
          kind,
          metadataSeq,
          ownerSeq,
          revision,
          seq,
          standing,
          version,
        })
        .match(VersionDocument, { digest, extractor, identifier, kind, number, package: pkg })
        .match(Content, { digest, text: xml })
        .match(ContentJson, { extractor, text: content, xml: digest })
        .match(VersionBody, { bodyDigest, identifier, kind, number })
        .match(BodyContent, { body, bodyDigest })
        .find({
          at: changed,
          body,
          bodyDigest,
          content,
          created,
          digest,
          extractor,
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
    .attach("xmlSlots", (row) => xmlSlotsOf(row), "array")
    .attach("jsonSlots", (row) => jsonSlotsOf(row), "array")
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
    const kind = r.param("kind", g.closedId(DocumentRoot));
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
    const kind = r.param("kind", g.closedId(DocumentRoot));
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
    const kind = r.param("kind", g.closedId(DocumentRoot));
    const name = r.param("name", QtiIdentifier);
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
 * change adds with each kept one's document, body and choice renames, and the owner and metadata
 * object the change sets. A body already stored is an exact repeat, which inserts nothing.
 */
const changeFacts = {
  BodyContent: [],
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
      const kind = r.param("kind", g.closedId(DocumentRoot));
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
          version: r.param("version", g.natural),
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
        kind: r.param("kind", g.closedId(DocumentRoot)),
        metadataSeq: r.param("metadataSeq", g.natural),
        ownerSeq: r.param("ownerSeq", g.natural),
        revision: r.param("revision", g.natural),
        seq: r.param("seq", g.natural),
        standing: r.param("standing", g.closedId(Standing)),
        version: r.param("version", g.natural),
      }),
    ),
  )
  .insertAll(changeFacts);

/**
 * The facts a publish states beside pantry's package: the package's bundle, its text's JSON, the
 * slots of the text and of its JSON, and the keys its external references name. A text already
 * stored, its JSON and its slots are exact repeats, which insert nothing.
 */
const publishFacts = g.ChangeSet.empty(Timeback).insertAll({
  ContentJson: [],
  JsonSlot: [],
  PackageBundle: [],
  ReferenceTarget: [],
  XmlSlot: [],
});

/**
 * A change of a live key that publishes a new item package: {@link continueWrite} with pantry's
 * item write and {@link publishFacts}.
 */
export const continueItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, continueWrite),
  publishFacts,
);

/**
 * {@link continueItemPublished} for a stimulus.
 */
export const continueStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, continueWrite),
  publishFacts,
);

/**
 * {@link continueItemPublished} for a test.
 */
export const continueTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, continueWrite),
  publishFacts,
);

/**
 * A create or a revival that publishes a new item package: {@link restartWrite} with pantry's
 * item write and {@link publishFacts}.
 */
export const restartItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, restartWrite),
  publishFacts,
);

/**
 * {@link restartItemPublished} for a stimulus.
 */
export const restartStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, restartWrite),
  publishFacts,
);

/**
 * {@link restartItemPublished} for a test.
 */
export const restartTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, restartWrite),
  publishFacts,
);

/**
 * The stored package of a bundle (`#timeback/bundle.ts`), with its document's path and its text's
 * digest (pantry's `Document`, the package's one): one row, or none where no package resolves to
 * everything the write's would. A row means the write is a version of that package with no
 * publish. One probe of the bundle's key, then one of the package's documents.
 */
export const bundleOf = g.answered(
  g.query(Timeback).rule((r) => {
    const { package: pkg } = g.v(PackageBundle, "bundled");
    const { digest, path } = g.v(Document, "bundledDocument");

    return r
      .match(PackageBundle, { bundle: r.param("bundle", g.sha256), package: pkg })
      .match(Document, { digest, package: pkg, path })
      .find({ digest, package: pkg, path });
  }),
);

/**
 * The greatest package name stored: a live publish names its package by this name's successor
 * in base 36. A race to one name meets `Package`'s key, or {@link PackageBundle}'s, and its write
 * is refused whole: it reads {@link bundleOf} again (the race may have stored its very bundle,
 * which it then names with no publish), then this, and writes again. One probe at the right edge
 * of that key's index.
 */
export const lastPackage = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const { package: pkg } = g.v(PackageBundle, "stored");

      return r.match(PackageBundle, { package: pkg }).find({ package: pkg });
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
    workload: [g.workload(Reader, { choiceRenamesOf, replyAt, replyOf, versionsOf, ...keyReads })],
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
        bundleOf,
        choiceRenamesOf,
        continueItemPublished,
        continueStimulusPublished,
        continueTestPublished,
        continueWrite,
        documentOf,
        keyOfName,
        lastPackage,
        restartItemPublished,
        restartStimulusPublished,
        restartTestPublished,
        restartWrite,
        ...keyReads,
      }),
    ],
  });

/**
 * The type of the reader's login, which the runtime serves its committed workload as.
 */
export type TimebackReaderAppLogin = ReturnType<typeof timebackReaderOf>;

/**
 * The type of the writer's login.
 */
export type TimebackWriterAppLogin = ReturnType<typeof timebackWriterOf>;
