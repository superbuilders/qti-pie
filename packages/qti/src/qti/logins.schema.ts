/**
 * Pantry's two login roles over `Qti` and their programs, plain grizzle values built over a level
 * (`Qti`, or one above it): {@link uploaderAppOf}'s, whose principal `uploader` runs one write
 * program per document root ({@link insertItemOf}, {@link insertStimulusOf}, {@link insertTestOf})
 * and one for a multi-document package ({@link insertPackageOf}); and {@link authorAppOf}'s, whose
 * principal `author` runs reads alone ({@link authorReadsOf}). A login role is the trust boundary:
 * whoever holds the uploader's password writes facts the database no longer judges against the
 * markup (design.md §(a), "Trust boundary", Neon r2 A-6), so no read API, grader or session writer
 * holds it.
 *
 * Where the ledger is installed above `Qti`, its publisher composes {@link insertPackageOf} over its
 * own level with its own rows, and its principal holds a policy of every row over each of
 * {@link qtiWrittenRelations} ({@link publishPoliciesOf}); pantry's own tests and command line
 * publish through {@link uploaderAppOf}'s login role.
 *
 * A package is published whole and never changed or removed: every relation of `Qti` is
 * insert-only, so its name is one revision forever. A write takes one relation parameter for each
 * relation it inserts (`g.tuplesOf`), the packages' rows, each row stating its package.
 *
 * One program per root kind (design.md §(a), "Writes", Neon r2 A-8): a statement over an empty
 * input still locks its table and the indexes it reads, so an item's publish names no test
 * relation, and a stimulus's names no fact relation at all.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { Level } from "#qti/level.schema.ts";
import { EntryPath, PackageName } from "#qti/qti/limits.schema.ts";
import {
  Content,
  Document,
  Media,
  MediaReference,
  Package,
  PackageManifest,
} from "#qti/qti/package.schema.ts";
import type { AtopQti, ItemTraitsQuery, QtiRelations } from "#qti/qti/schema.schema.ts";

/**
 * A relation a publish inserts: an insert-only relation of `Qti`, of any heading, so a publish over
 * a level above `Qti` inserts it under the level's own relation names.
 */
type Written = g.Relation<keyof QtiRelations & string, g.Heading, "insertOnly">;

/**
 * A package's name, its stored texts, its documents and media, which every write inserts.
 *
 * @param q - `Qti`'s relations.
 * @returns The relations, in their order.
 */
const packageRelationsOf = (q: QtiRelations) =>
  [q.Content, q.DigitalMaterial, q.Document, q.Media, q.MediaReference, q.Package] as const;

/**
 * The declaration and processing facts of an item or a test.
 *
 * @param q - `Qti`'s relations.
 * @returns The relations, in their order.
 */
const processingRelationsOf = (q: QtiRelations) =>
  [
    q.CustomOperatorCall,
    q.CustomOperatorDefinition,
    q.CustomOperatorOperand,
    q.DeclarationName,
    q.DocumentReference,
    q.NormalMaximum,
    q.OperandLiteral,
    q.OperandVariable,
    q.OutcomeExternalScored,
    q.OutcomeHiddenFromCandidate,
    q.RubricBlockView,
    q.Scope,
    q.ScorerRubric,
    q.TypedDeclarationName,
  ] as const;

/**
 * The facts of an item alone.
 *
 * @param q - `Qti`'s relations.
 * @returns The relations, in their order.
 */
const itemRelationsOf = (q: QtiRelations) =>
  [
    q.Choice,
    q.Interaction,
    q.InteractionExpectedLength,
    q.InteractionExpectedLines,
    q.ItemMode,
    q.PciModuleFile,
    q.UncountingEndAttempt,
  ] as const;

/**
 * The facts of a test alone.
 *
 * @param q - `Qti`'s relations.
 * @returns The relations, in their order.
 */
const testRelationsOf = (q: QtiRelations) =>
  [
    q.AdaptivePoolItem,
    q.AdaptiveRef,
    q.AdaptiveRefTarget,
    q.AdaptiveSection,
    q.ForeignPrefixedRead,
    q.ItemRefSection,
    q.ItemRefTrait,
    q.LateSubmission,
    q.MaxAttempts,
    q.MaxTime,
    q.MinTime,
    q.PackagedReference,
    q.Section,
    q.SectionShuffle,
    q.SessionControl,
    q.Subsection,
    q.TestIdentifier,
    q.TestMember,
    q.TestPart,
    q.TestPartTitle,
    q.TestRoot,
    q.UndeliverableTest,
    q.UnlimitedAttempts,
  ] as const;

/**
 * Every relation of `Qti` a publish writes, each insert-only: every stored relation of the QTI
 * documents' level. A principal that publishes a package (pantry's uploader, the ledger's
 * publisher) holds a policy of every row over each, built from this list
 * ({@link publishPoliciesOf}). `RefKindRoot` is a constant relation and the traits level's
 * relations are derived, so neither is written.
 *
 * @param q - `Qti`'s relations.
 * @returns The relations, in their order.
 */
export const qtiWrittenRelations = (q: QtiRelations) =>
  [
    ...packageRelationsOf(q),
    q.PackageManifest,
    ...processingRelationsOf(q),
    ...itemRelationsOf(q),
    ...testRelationsOf(q),
  ] as const;

/**
 * A policy of every row over each relation of {@link qtiWrittenRelations}, for a principal that
 * publishes a package: a publish inserts into each, and its laws and read-back read them. The
 * principal's privileges on each are what its programs touch (grizzle's derived least privilege).
 *
 * @param q - `Qti`'s relations.
 * @returns The policies, one per relation.
 */
export const publishPoliciesOf = (q: QtiRelations): readonly g.Policy[] => [
  ...qtiWrittenRelations(q).map((relation: Written) => g.policy(relation, g.allTuples)),
  g.policy(q.ApprovedModule, g.allTuples),
];

/**
 * A publish's parameters: one relation parameter for each relation it inserts, under the
 * relation's own name, of the attributes its caller writes (`g.tuplesOf` of its heading), so two
 * publishes composed by `g.parallel` meet at their parameters by name and type.
 */
type PublishParams<Rs extends ReadonlyArray<Written>> = {
  readonly [R in Rs[number] as R["name"]]: R extends g.Relation<string, infer H, "insertOnly">
    ? ReturnType<typeof g.tuplesOf<H>>
    : never;
};

/**
 * A publish's parameters: each relation's relation parameter under its name.
 *
 * @param relations - The relations a publish inserts.
 * @returns Each one's relation parameter, under its name.
 */
const publishParamsOf = <const Rs extends ReadonlyArray<Written>>(
  relations: Rs,
): PublishParams<Rs> => {
  // Object.fromEntries types its result as an index signature; each entry is its relation's own name and its
  // tuplesOf, which PublishParams maps by type, so the record is exactly PublishParams<Rs>.
  const params = Object.fromEntries(
    relations.map((relation) => [relation.name, g.tuplesOf(relation)]),
  ) as PublishParams<Rs>;

  return params;
};

/**
 * A publish of the given relations over `level`, one stratum: an insert of each, its rows the
 * call's relation parameter of the relation's name, every row stating its own `package`, so one
 * call founds any number of packages, each its own lock group (`PackageUnit`), which the call
 * borrows exclusively by the names its rows state (a TimeBack bulk load founds a batch a call).
 * Every text of a call is one statement, `Content`'s, whose rows the caller sorts by digest: two
 * concurrent calls never deadlock on texts. Nothing is resolved in the database: the caller states
 * every fact, and the laws hold them. It reads back `founded`, the packages whose `Package` row the
 * call added, so a caller tells each package of a batch accepted from unchanged.
 *
 * @param level - `Qti`, or a level above it.
 * @param relations - The relations it inserts.
 * @returns The transition.
 */
const publishOf = <Qs extends QtiRelations, const Rs extends ReadonlyArray<Written>>(
  level: Level<Qs>,
  relations: Rs,
) => {
  const { Package: added } = level.relations;

  return g
    .transition(level.layer)
    .params(publishParamsOf(relations))
    .changes((u, p) => [
      ...relations.map((relation) =>
        // Each parameter is its relation's own (PublishParams keys each by its relation's name), so the
        // relation's name reads its rows; the record is indexed by name since Rs is generic here.
        u.insert(
          relation,
          (p as Readonly<Record<string, g.RelationParam<g.Heading>>>)[relation.name]!,
        ),
      ),
      u.readBack("founded", (q) =>
        q.rule((r) => {
          const { package: pkg } = r.vars({ founded: g.added(added) }).founded;

          return r.atom(g.added(added), { package: pkg }).project({ package: pkg });
        }),
      ),
    ]);
};

/**
 * The publish of a one-item package: its name, its text, its document and media, and the item's
 * declaration, processing and interaction facts.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The transition.
 */
export const insertItemOf = <Qs extends QtiRelations>(level: Level<Qs>) =>
  publishOf(level, [
    ...packageRelationsOf(level.relations),
    ...processingRelationsOf(level.relations),
    ...itemRelationsOf(level.relations),
  ]);

/**
 * The publish of a one-stimulus package: its name, its text, its document and media.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The transition.
 */
export const insertStimulusOf = <Qs extends QtiRelations>(level: Level<Qs>) =>
  publishOf(level, packageRelationsOf(level.relations));

/**
 * The publish of a one-test package: its name, its text, its document and media, and the test's
 * declaration, processing and test facts.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The transition.
 */
export const insertTestOf = <Qs extends QtiRelations>(level: Level<Qs>) =>
  publishOf(level, [
    ...packageRelationsOf(level.relations),
    ...processingRelationsOf(level.relations),
    ...testRelationsOf(level.relations),
  ]);

/**
 * The publish of a multi-document package, metis's: every relation, its manifest's text among
 * them. The ledger's publisher composes it with its own rows over its delivery level.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The transition.
 */
export const insertPackageOf = <Qs extends QtiRelations>(level: Level<Qs>) =>
  publishOf(level, qtiWrittenRelations(level.relations));

/**
 * The four publishes over `level`, each served as the update program of its name: what the
 * uploader principal runs.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The programs.
 */
export const publishesOf = <Qs extends QtiRelations>(level: Level<Qs>) => ({
  insertItemWrite: g.updateProgram(
    "insertItemWrite",
    level.layer,
    g.call,
    insertItemOf(level),
    [],
    [],
    () => [],
  ),
  insertPackageWrite: g.updateProgram(
    "insertPackageWrite",
    level.layer,
    g.call,
    insertPackageOf(level),
    [],
    [],
    () => [],
  ),
  insertStimulusWrite: g.updateProgram(
    "insertStimulusWrite",
    level.layer,
    g.call,
    insertStimulusOf(level),
    [],
    [],
    () => [],
  ),
  insertTestWrite: g.updateProgram(
    "insertTestWrite",
    level.layer,
    g.call,
    insertTestOf(level),
    [],
    [],
    () => [],
  ),
});

/**
 * Which of the given texts' digests the store already holds: a publisher sends no `Content` row
 * for a stored text, since a repeated insert still computes the row's generated digest and UTF-16
 * length and checks its domain before the key meets the stored row (grizzle's DESIGN-T-REVIEW).
 * One key probe of `Content` a digest.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The query.
 */
export const storedContentOf = <L extends AtopQti>(level: L) =>
  g
    .query("storedContentOf", level.layer)
    .params({ digests: g.relationParam({ digest: g.sha256 }) })
    .rule((r, p) => {
      const { digest } = r.vars({ asked: p.digests }).asked;

      return r.atom(p.digests, { digest }).atom(Content, { digest }).project({ digest });
    });

/**
 * One document's canonical text, by its package and path: its `Document` row, then its `Content`
 * row by the digest, two index descents and the text's TOAST read (design.md §(b), at most 3 index
 * searches). With it, the document's root kind, its identifier and the digest.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The query.
 */
export const authorDocumentTextOf = <L extends AtopQti>(level: L) =>
  g
    .query("documentTextOf", level.layer)
    .params({ package: PackageName, path: EntryPath })
    .rule((r, p) => {
      const { digest, identifier, root } = r.vars({ document: Document }).document;
      const { text } = r.vars({ content: Content }).content;

      return r
        .atom(Document, { digest, identifier, package: p.package, path: p.path, root })
        .atom(Content, { digest, text })
        .project({ digest, identifier, root, text });
    });

/**
 * The media a document references, by its package and path: each target's path with its stored
 * digest and served type. One range scan of the document's `MediaReference` rows, each joined by
 * key to its `Media` row.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The query.
 */
export const filesOf = <L extends AtopQti>(level: L) =>
  g
    .query("filesOf", level.layer)
    .params({ package: PackageName, path: EntryPath })
    .rule((r, p) => {
      const { target } = r.vars({ reference: MediaReference }).reference;
      const { mediaDigest, mediaType } = r.vars({ media: Media }).media;

      return r
        .atom(MediaReference, { package: p.package, path: p.path, target })
        .atom(Media, { mediaDigest, mediaType, package: p.package, path: target })
        .project({ mediaDigest, mediaType, target });
    });

/**
 * A package's documents, by its name: each path with its text's digest and root kind, which the
 * export reads each text of by {@link authorDocumentTextOf}.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The query.
 */
export const documentsOf = <L extends AtopQti>(level: L) =>
  g
    .query("documentsOf", level.layer)
    .params({ package: PackageName })
    .rule((r, p) => {
      const { digest, path, root } = r.vars({ document: Document }).document;

      return r
        .atom(Document, { digest, package: p.package, path, root })
        .project({ digest, path, root });
    });

/**
 * A package's media entries, by its name: each path with its digest and served type.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The query.
 */
export const mediaOf = <L extends AtopQti>(level: L) =>
  g
    .query("mediaOf", level.layer)
    .params({ package: PackageName })
    .rule((r, p) => {
      const { mediaDigest, mediaType, path } = r.vars({ media: Media }).media;

      return r
        .atom(Media, { mediaDigest, mediaType, package: p.package, path })
        .project({ mediaDigest, mediaType, path });
    });

/**
 * A multi-document package's manifest text, by its name. A one-document package has none.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The query.
 */
export const manifestOf = <L extends AtopQti>(level: L) =>
  g
    .query("manifestOf", level.layer)
    .params({ package: PackageName })
    .rule((r, p) => {
      const { digest } = r.vars({ manifest: PackageManifest }).manifest;
      const { text } = r.vars({ content: Content }).content;

      return r
        .atom(PackageManifest, { digest, package: p.package })
        .atom(Content, { digest, text })
        .project({ digest, text });
    });

/**
 * The author principal's reads: one document's text ({@link authorDocumentTextOf}), the media it
 * references ({@link filesOf}), a package's documents, media and manifest for the export, and
 * `Package` itself, a package's row by its name.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The reads.
 */
export const authorReadsOf = <L extends AtopQti>(level: L) => ({
  documentTextOf: authorDocumentTextOf(level),
  documentsOf: documentsOf(level),
  filesOf: filesOf(level),
  manifestOf: manifestOf(level),
  mediaOf: mediaOf(level),
  packageOf: level.relations.Package,
});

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
 * @owner pantry's uploader_app (`#qti/qti/logins.schema.ts`)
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
export const uploaderSla = 49788;

/**
 * The uploader application's login role over `level`, `uploader_app`, serving the principal
 * `uploader`, which runs the four publishes ({@link publishesOf}), {@link storedContentOf}, which
 * texts a publish need not send, and the `Qti` level's one `itemTraitsOf` (`qtiOf` of
 * `#qti/qti/schema.schema.ts`), the traits of another package's items a test states: whoever holds
 * its password publishes packages and reads nothing else through it. Its policies reach every row
 * of each relation a publish writes ({@link publishPoliciesOf}), which holds every stored relation
 * its reads read too (`Content`, `Package` and the documents' relations `ItemTrait` is derived
 * from); it takes no scope and opens no level. Where the ledger is installed, its publisher's login
 * role is the door instead.
 *
 * @param level - `Qti`, or a level above it.
 * @param qti - The `Qti` level the installation builds, whose `itemTraitsOf` the uploader reads.
 * @param qti.itemTraitsOf - Its query of the traits of a set of packages' items.
 * @param limit - The installation's connection limit for the login role.
 * @returns The programs, the principal and the login role.
 */
export const uploaderAppOf = <Qs extends QtiRelations>(
  level: Level<Qs>,
  qti: { readonly itemTraitsOf: ItemTraitsQuery },
  limit: LoginLimit,
) => {
  const publishes = publishesOf(level);
  const reads = { itemTraitsOf: qti.itemTraitsOf, storedContentOf: storedContentOf(level) };
  const uploader = g.principal(
    "uploader",
    level.layer,
    [],
    [reads.itemTraitsOf, reads.storedContentOf],
    [
      publishes.insertItemWrite,
      publishes.insertPackageWrite,
      publishes.insertStimulusWrite,
      publishes.insertTestWrite,
    ],
    [],
    [],
    publishPoliciesOf(level.relations),
    [],
    [],
  );

  return {
    ...publishes,
    ...reads,
    uploader,
    uploaderApp: g.loginRole(
      "uploader_app",
      level.layer,
      [uploader],
      limit.connections,
      uploaderSla,
    ),
  };
};

/**
 * The uploader application's login role and what it serves, {@link uploaderAppOf}'s.
 */
export type UploaderApp = ReturnType<typeof uploaderAppOf<QtiRelations>>;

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
 * @owner pantry's author_app (`#qti/qti/logins.schema.ts`)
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
export const authorSla = 116;

/**
 * The author application's login role over `level`, `author_app`, serving the principal `author`,
 * which runs {@link authorReadsOf} and writes nothing. Its policies reach every row of each stored
 * relation those reads read: `Content`, `Document`, `Media`, `MediaReference`, `Package` and
 * `PackageManifest`; it takes no scope and opens no level.
 *
 * @param level - `Qti`, or a level above it.
 * @param limit - The installation's connection limit for the login role.
 * @returns The reads, the principal and the login role.
 */
export const authorAppOf = <L extends AtopQti>(level: L, limit: LoginLimit) => {
  const reads = authorReadsOf(level);
  const author = g.principal(
    "author",
    level.layer,
    [],
    [
      reads.documentTextOf,
      reads.documentsOf,
      reads.filesOf,
      reads.manifestOf,
      reads.mediaOf,
      reads.packageOf,
    ],
    [],
    [],
    [],
    [
      g.policy(Content, g.allTuples),
      g.policy(Document, g.allTuples),
      g.policy(Media, g.allTuples),
      g.policy(MediaReference, g.allTuples),
      g.policy(Package, g.allTuples),
      g.policy(PackageManifest, g.allTuples),
    ],
    [],
    [],
  );

  return {
    ...reads,
    author,
    authorApp: g.loginRole("author_app", level.layer, [author], limit.connections, authorSla),
  };
};

/**
 * The author application's login role and what it serves, {@link authorAppOf}'s.
 */
export type AuthorApp = ReturnType<typeof authorAppOf<AtopQti>>;

/**
 * The most one call of `module_reviewer_app` may take, its SLA: one insert of a few approvals, a
 * key probe each, as interactive as the author's reads.
 *
 * @limitKind provisional
 * @owner qti's module_reviewer_app (`#qti/qti/logins.schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure not measured yet: the author's interactive bound ({@link authorSla}) until a run of the login measures its own
 * @recorded 2026-12-15
 */
export const moduleReviewerSla = authorSla;

/**
 * The approvals one call inserts: each reviewed module file's digest, its reviewer, its time and
 * its review, the rows of `ApprovedModule`.
 *
 * @param level - `Qti`, or a level above it.
 * @returns The update program.
 */
export const approveModulesOf = <Qs extends QtiRelations>(level: Level<Qs>) => {
  const { ApprovedModule } = level.relations;

  return g.updateProgram(
    "approveModules",
    level.layer,
    g.call,
    g
      .transition(level.layer)
      .params({ ApprovedModule: g.tuplesOf(ApprovedModule) })
      .changes((u, p) => [u.insert(ApprovedModule, p.ApprovedModule)]),
    [],
    [],
    () => [],
  );
};

/**
 * The module reviewer's login role over `level`, `module_reviewer_app`, serving the principal
 * `module_reviewer`, which inserts approvals of PCI module files ({@link approveModulesOf}) and
 * nothing else: no read of any package, no write of any other relation. `ApprovedModule` is
 * insert-only, so no approval is changed or withdrawn through it. Publishers read approvals
 * ({@link publishPoliciesOf}), and the law "PCI module approved" holds every module file a publish
 * writes to them (Bjorn, 2026-12-15).
 *
 * @param level - `Qti`, or a level above it.
 * @param limit - The installation's connection limit for the login role.
 * @returns The program, the principal and the login role.
 */
export const moduleReviewerAppOf = <Qs extends QtiRelations>(
  level: Level<Qs>,
  limit: LoginLimit,
) => {
  const approveModules = approveModulesOf(level);
  const moduleReviewer = g.principal(
    "module_reviewer",
    level.layer,
    [],
    [],
    [approveModules],
    [],
    [],
    [g.policy(level.relations.ApprovedModule, g.allTuples)],
    [],
    [],
  );

  return {
    approveModules,
    moduleReviewer,
    moduleReviewerApp: g.loginRole(
      "module_reviewer_app",
      level.layer,
      [moduleReviewer],
      limit.connections,
      moduleReviewerSla,
    ),
  };
};
