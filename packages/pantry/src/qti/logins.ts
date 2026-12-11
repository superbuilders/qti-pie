/**
 * Pantry's two logins over `Qti` and their programs, plain grizzle values: {@link uploaderAppOf}'s
 * login, the publisher's, whose workload is one write program per document root
 * ({@link insertItemWrite}, {@link insertStimulusWrite}, {@link insertTestWrite}) and one for a
 * multi-document package ({@link insertPackageWrite}); and {@link authorAppOf}'s login, whose
 * workload is reads alone ({@link authorReads}). A login is the trust boundary: whoever holds the
 * uploader's password writes facts the database no longer judges against the markup (design.md
 * §(a), "Trust boundary", Neon r2 A-6), so no read API, grader or session writer holds it.
 *
 * Where the ledger is installed above `Qti`, its publisher login unions these writes with its own
 * rows, spreading {@link qtiWrites} into its role's write lists; pantry's own tests and command
 * line publish through {@link uploaderAppOf}'s login.
 *
 * A package is published whole and never changed or removed: every relation of `Qti` is closed, so
 * its name is one revision forever. A write is declared with no rows, an empty array for each
 * relation it inserts, so each insert is an array member that takes the packages' rows with each
 * call, each row stating its package; grizzle compiles it into the login's served file, and a
 * process serves that file and compiles nothing.
 *
 * One program per root kind (design.md §(a), "Writes", Neon r2 A-8): a statement over an empty
 * input still locks its table and the indexes it reads until grizzle's F-LOCKS, so an item's
 * publish names no test relation, and a stimulus's names no fact relation at all.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { EntryPath, PackageName } from "#pantry/qti/limits.ts";
import { Author, Uploader } from "#pantry/qti/roles.ts";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * A package's name, its stored texts, its documents and its media, which every write inserts.
 */
export const packageRelations = {
  Content: [],
  DigitalMaterial: [],
  Document: [],
  Media: [],
  MediaReference: [],
  Package: [],
} as const;

/**
 * The declaration and processing facts of an item or a test.
 */
export const processingRelations = {
  CustomOperatorCall: [],
  CustomOperatorDefinition: [],
  CustomOperatorOperand: [],
  DeclarationName: [],
  DocumentReference: [],
  NormalMaximum: [],
  OperandLiteral: [],
  OperandVariable: [],
  OutcomeExternalScored: [],
  OutcomeHiddenFromCandidate: [],
  RubricBlockView: [],
  Scope: [],
  ScorerRubric: [],
  TypedDeclarationName: [],
} as const;

/**
 * The facts of an item alone.
 */
export const itemRelations = {
  Choice: [],
  Interaction: [],
  InteractionExpectedLength: [],
  InteractionExpectedLines: [],
  ItemMode: [],
  UncountingEndAttempt: [],
} as const;

/**
 * The facts of a test alone.
 */
export const testRelations = {
  AdaptivePoolItem: [],
  AdaptiveRef: [],
  AdaptiveRefTarget: [],
  AdaptiveSection: [],
  ForeignPrefixedRead: [],
  ItemRefSection: [],
  ItemRefTrait: [],
  LateSubmission: [],
  MaxAttempts: [],
  MaxTime: [],
  MinTime: [],
  PackagedReference: [],
  Section: [],
  SectionShuffle: [],
  SessionControl: [],
  Subsection: [],
  TestIdentifier: [],
  TestMember: [],
  TestPart: [],
  TestPartTitle: [],
  TestRoot: [],
  UndeliverableTest: [],
  UnlimitedAttempts: [],
} as const;

/**
 * A publish of the named relations: an insert of each, its rows the call's
 * `facts.insert.<Relation>`, every row stating its own `package`, so one call founds any number of
 * packages, each its own unit, which the call borrows exclusively by the names its rows state (a
 * TimeBack bulk load founds a batch a call). Every text of a call is one statement, `Content`'s,
 * whose rows the caller sorts by digest: two concurrent calls never deadlock on texts, and an exact
 * repeat of a stored text resolves to `unchanged` (design.md, grizzle's DESIGN-T-REVIEW). It takes
 * no parameter: nothing is resolved in the database; the caller states every fact, and the laws
 * hold them. Each write reads back `founded`, the packages whose `Package` row the call added, so
 * a caller tells each package of a batch accepted from unchanged.
 */
const publishOf = g.ChangeSet.empty(Qti);

/**
 * The publish of a one-item package: its name, its text, its document and media, and the item's
 * declaration, processing and interaction facts.
 */
export const insertItemWrite = publishOf
  .insertAll({
    ...packageRelations,
    ...processingRelations,
    ...itemRelations,
  })
  .read("founded", (delta) =>
    g.query(Qti).rule((r) => {
      const { package: pkg } = g.v(delta.added(Qti.relations.Package), "founded");

      return r.match(delta.added(Qti.relations.Package), { package: pkg }).find({ package: pkg });
    }),
  );

/**
 * The publish of a one-stimulus package: its name, its text, its document and media.
 */
export const insertStimulusWrite = publishOf.insertAll(packageRelations).read("founded", (delta) =>
  g.query(Qti).rule((r) => {
    const { package: pkg } = g.v(delta.added(Qti.relations.Package), "founded");

    return r.match(delta.added(Qti.relations.Package), { package: pkg }).find({ package: pkg });
  }),
);

/**
 * The publish of a one-test package: its name, its text, its document and media, and the test's
 * declaration, processing and test facts.
 */
export const insertTestWrite = publishOf
  .insertAll({
    ...packageRelations,
    ...processingRelations,
    ...testRelations,
  })
  .read("founded", (delta) =>
    g.query(Qti).rule((r) => {
      const { package: pkg } = g.v(delta.added(Qti.relations.Package), "founded");

      return r.match(delta.added(Qti.relations.Package), { package: pkg }).find({ package: pkg });
    }),
  );

/**
 * The publish of a multi-document package, metis's: every relation, its manifest's text among
 * them.
 */
export const insertPackageWrite = publishOf
  .insertAll({
    ...packageRelations,
    PackageManifest: [],
    ...processingRelations,
    ...itemRelations,
    ...testRelations,
  })
  .read("founded", (delta) =>
    g.query(Qti).rule((r) => {
      const { package: pkg } = g.v(delta.added(Qti.relations.Package), "founded");

      return r.match(delta.added(Qti.relations.Package), { package: pkg }).find({ package: pkg });
    }),
  );

/**
 * The relations the uploader role writes, by the mode it writes each by: every stored relation of
 * `Qti`, each closed, so under `insert`. A role over a higher level that writes a package beside
 * rows of its own spreads each list into its list of the same mode.
 */
export const qtiWrites = g.wholeWritesOf(Qti);

/**
 * Which of the given texts' digests the store already holds: a publisher sends no `Content` row
 * for a stored text, since a repeated insert still computes the row's generated digest and UTF-16
 * length and checks its domain before the key meets the stored row (grizzle's DESIGN-T-REVIEW).
 * One key probe of `Content` a digest.
 */
export const storedContentOf = g.answered(
  g.query(Qti).rule((r) => {
    const asked = r.relation("digests", { digest: g.sha256 });
    const { digest } = g.v(asked, "asked");

    return r.match(asked, { digest }).match(Qti.relations.Content, { digest }).find({ digest });
  }),
);

/**
 * The traits of the item documents of a set of packages (`ItemTrait`, `#pantry/qti/traits.ts`), by
 * the packages' names, the relation parameter `packages`: each item's package, path and trait. A
 * publisher reads them in one call, before its write, for every other package its tests' members
 * name, a batch's every one at once, and states them as those members' `ItemRefTrait` rows, which
 * "Trait of its item" and "Every trait stated" hold equal to these at its COMMIT. Each package read
 * is sealed, so they stand as read.
 */
export const itemTraitsOf = g.answered(
  g.query(Qti).rule((r) => {
    const asked = r.relation("packages", { package: PackageName });
    const { package: pkg } = g.v(asked, "asked");
    const { path, trait } = g.v(Qti.relations.ItemTrait, "trait");

    return r
      .match(asked, { package: pkg })
      .match(Qti.relations.ItemTrait, { package: pkg, path, trait })
      .find({ package: pkg, path, trait });
  }),
);

/**
 * One document's canonical text, by its package and path: its `Document` row, then its `Content`
 * row by the digest, two index descents and the text's TOAST read (design.md §(b), at most 3 index
 * searches). With it, the document's root kind, its identifier and the digest.
 */
export const documentTextOf = g.answered(
  g.query(Qti).rule((r) => {
    const { digest, identifier, root } = g.v(Qti.relations.Document, "document");
    const { text } = g.v(Qti.relations.Content, "content");

    return r
      .match(Qti.relations.Document, {
        digest,
        identifier,
        package: g.param("package", PackageName),
        path: g.param("path", EntryPath),
        root,
      })
      .match(Qti.relations.Content, { digest, text })
      .find({ digest, identifier, root, text });
  }),
);

/**
 * The media a document references, by its package and path: each target's path with its stored
 * digest and served type. One range scan of the document's `MediaReference` rows, each joined by
 * key to its `Media` row.
 */
export const filesOf = g.answered(
  g.query(Qti).rule((r) => {
    const pkg = g.param("package", PackageName);
    const { target } = g.v(Qti.relations.MediaReference, "reference");
    const { mediaDigest, mediaType } = g.v(Qti.relations.Media, "media");

    return r
      .match(Qti.relations.MediaReference, {
        package: pkg,
        path: g.param("path", EntryPath),
        target,
      })
      .match(Qti.relations.Media, { mediaDigest, mediaType, package: pkg, path: target })
      .find({ mediaDigest, mediaType, target });
  }),
);

/**
 * A package's documents, by its name: each path with its text's digest and root kind, which the
 * export reads each text of by {@link documentTextOf}.
 */
export const documentsOf = g.answered(
  g.query(Qti).rule((r) => {
    const { digest, path, root } = g.v(Qti.relations.Document, "document");

    return r
      .match(Qti.relations.Document, {
        digest,
        package: g.param("package", PackageName),
        path,
        root,
      })
      .find({ digest, path, root });
  }),
);

/**
 * A package's media entries, by its name: each path with its digest and served type.
 */
export const mediaOf = g.answered(
  g.query(Qti).rule((r) => {
    const { mediaDigest, mediaType, path } = g.v(Qti.relations.Media, "media");

    return r
      .match(Qti.relations.Media, {
        mediaDigest,
        mediaType,
        package: g.param("package", PackageName),
        path,
      })
      .find({ mediaDigest, mediaType, path });
  }),
);

/**
 * A multi-document package's manifest text, by its name. A one-document package has none.
 */
export const manifestOf = g.answered(
  g.query(Qti).rule((r) => {
    const { digest } = g.v(Qti.relations.PackageManifest, "manifest");
    const { text } = g.v(Qti.relations.Content, "content");

    return r
      .match(Qti.relations.PackageManifest, {
        digest,
        package: g.param("package", PackageName),
      })
      .match(Qti.relations.Content, { digest, text })
      .find({ digest, text });
  }),
);

/**
 * The author login's reads: one document's text ({@link documentTextOf}), the media it references
 * ({@link filesOf}), a package's documents, media and manifest for the export, and `packageOf`, the
 * `Package` row by its name. Each is over `Qti`, so a workload of any author role holds them.
 */
export const authorReads = {
  documentTextOf,
  documentsOf,
  filesOf,
  manifestOf,
  mediaOf,
  packageOf: Qti.relations.Package,
} as const;

/**
 * A login's connection limit as its installation states it: the most sessions of the login
 * PostgreSQL admits at once (grizzle's `connections`, its role's CONNECTION LIMIT), each process's
 * pool times the processes. A positive integer: grizzle refuses 0 and any login unbounded.
 */
export interface LoginLimit {
  readonly connections: number;
}

/**
 * The most one call of `uploader_app` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * importPackages of one package shaped as the largest real test, 5,208 item refs (census max) with
 * its 5,208 items of 4,393 bytes (5,209 documents), warm 23,945.465 ms (cold 18,123.312); 2 x
 * 23,945.465 = 47,890.930; its documents' bytes, at least 5,208 x 4,393 + 828,940 (the real test it
 * mirrors) = 23,707,684, at 12,500 bytes/ms = 1,896.615 ms; 49,787.545, rounded up. The bytes are
 * the documents' alone, a lower bound of the parameters: restate from the parameters' bytes at
 * PIN6.
 *
 * @limitKind provisional
 * @owner pantry's uploader_app (`#pantry/qti/logins.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm, and its call's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/pantry/pantry-worst.json matched to pantry/spans.jsonl (pantry/scripts/sla-worst.ts, scripts/login-spans.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const uploaderSla = { millis: 49788 } as const;

/**
 * The uploader application's login over `Qti`, over its uploader role (`#pantry/qti/roles.ts`
 * `Uploader`), whose one workload is the four publishes, {@link storedContentOf}, which texts a
 * publish need not send, and {@link itemTraitsOf}, the traits of another package's items a test
 * states: whoever holds its password publishes packages and reads nothing else
 * through it. Where the ledger is installed, its publisher login is
 * the door instead.
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const uploaderAppOf = (limit: LoginLimit) =>
  g.login(Qti, "uploader_app", [Uploader], {
    connections: limit.connections,
    sla: uploaderSla,
    workload: [
      g.workload(Uploader, {
        insertItemWrite,
        insertPackageWrite,
        insertStimulusWrite,
        insertTestWrite,
        itemTraitsOf,
        storedContentOf,
      }),
    ],
  });

/**
 * The uploader application's login, the type of {@link uploaderAppOf}'s.
 */
export type UploaderAppLogin = ReturnType<typeof uploaderAppOf>;

/**
 * The most one call of `author_app` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: an interactive login: twice the measured local worst server time, the fresh session's first
 * call (planning and compile) among the calls measured. Arithmetic: documentsOf of that
 * 5,209-document package, cold 57.983 ms (warm 10); documentTextOf of a 3 MB item 16.6 cold, 18.8
 * warm; worst 57.983; 2 x 57.983 = 115.966, rounded up.
 *
 * @limitKind provisional
 * @owner pantry's author_app (`#pantry/qti/logins.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm
 * @evidence ~/.cache/qti-pie/sla-measure/pantry/pantry-worst.json matched to pantry/spans.jsonl (pantry/scripts/sla-worst.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const authorSla = { millis: 116 } as const;

/**
 * The author application's login over `Qti`, over its read role (`#pantry/qti/roles.ts` `Author`),
 * whose one workload is {@link authorReads}, each compiled into the login's served file, its access
 * paths earning their indexes.
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const authorAppOf = (limit: LoginLimit) =>
  g.login(Qti, "author_app", [Author], {
    connections: limit.connections,
    sla: authorSla,
    workload: [g.workload(Author, authorReads)],
  });

/**
 * The author application's login, the type of {@link authorAppOf}'s.
 */
export type AuthorAppLogin = ReturnType<typeof authorAppOf>;
