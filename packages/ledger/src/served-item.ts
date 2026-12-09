/**
 * An item opened for serving, `@qti-pie/ledger/served-item.ts`: an item document of the database,
 * written back as XML by pantry from the rows an application's read carries (`documentXml`), opened
 * by plate as admitted content (`openAdmitted`) with the stimuli its refs name, and what plate's
 * `<Item>` is handed for it in each mode, and a delivered test's rubric blocks, what plate's
 * `<Rubric>` is handed for each structure that shows the candidate one ({@link openTestRubrics}).
 * Every application that serves items over the ledger (edullm's QTI app, metis) opens them through
 * this module alone, naming only what it serves differently, its {@link Host}, and providing the
 * content-addressed store its package files live in, pantry's `MediaStore`.
 *
 * Nothing here grades: the database's statements judge and score an answer, and a review shows what
 * they wrote ({@link reviewOf}). Nothing here decodes an answer either: a page posts its responses
 * typed, and the application decodes the post once at its boundary with plate's `PostedResponses`
 * (`@qti-pie/plate/codec`), reading nothing first. Nothing here decides what an item session takes
 * either: the database derives the control it is delivered under and whether it takes another
 * attempt (`#ledger/session-control.ts`), and every page of it shows what that derives, QTI 3.0.1's
 * rule ({@link showingOf}, {@link reviewShowsOf}), so a host passes it through and decides nothing:
 * the item's solution and its correct responses exist only where that rule shows them
 * ({@link solutionOf}, {@link correctOf}).
 * The values the reads give back cross to plate as `@qti-pie/processing`'s values, read by the
 * ledger's one cell codec (`#ledger/value-cells.ts` valuesOf) against the item's compiled
 * declarations, and the record an item session begins with is its take, computed here once
 * ({@link openSessionItem}).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { documentXml } from "@qti-pie/pantry/export/render.ts";
import { MediaStore } from "@qti-pie/pantry/package/media.ts";
import {
  acceptedItem,
  acceptedStimulus,
  acceptedTest,
  assetPaths,
  configure,
  openAdmitted,
  pciModulesIn,
  previewSeed,
  qtiNamespace,
  resolvePciModules,
  restore,
  shownResponses,
  shuffleSeed,
  solution,
  startingResponses,
} from "@qti-pie/plate";
import type {
  Accepted,
  AcceptedStimulus,
  HostFacts,
  ItemRecord,
  ModuleRoute,
  PackagePath,
  PciHostFacts,
  PciModuleRoute,
  PciModules,
  Responses,
  ShuffleSeed,
  Showing,
} from "@qti-pie/plate";
import { noSupports } from "@qti-pie/afa-pnp/supports.ts";
import type { Supports } from "@qti-pie/afa-pnp/supports.ts";
import { speechFactsOf } from "@qti-pie/plate/speech/facts";
import { speechKeyOfDigest } from "@qti-pie/plate/speech/key";
import type { SpeechKey } from "@qti-pie/plate/speech/key";
import type { Sentences } from "@qti-pie/plate/speech/voiced";
import type {
  AnswerMark,
  Credit,
  Graded,
  ItemProps,
  PartMark,
  RubricProps,
} from "@qti-pie/plate/ui/props";
import {
  compileItem,
  declaredAs,
  orDeclared,
  processingSeed,
  startOf,
  takeItem,
} from "@qti-pie/processing";
import type { CompiledItem, Take } from "@qti-pie/processing";
import { nullOf, textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import { scannedInputOf } from "#ledger/grading/programs.ts";
import type { RubricRows } from "#ledger/rubrics.ts";
import type { DocumentRows } from "#ledger/grading/programs.ts";
import { declaredOf } from "#ledger/grading/sitting-input.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import { declaredSingleOf, isCellBase, valuesOf } from "#ledger/value-cells.ts";
import type { CellBase, ValueRows } from "#ledger/value-cells.ts";

/**
 * What an application serves differently, which every opening of an item names: the address a page
 * loads a file from, by the SHA-256 of its bytes, the 32 raw bytes, which the host renders in its
 * address as it writes it (metis's media origin's `media/<sha256 hex>`, under its window's grant),
 * one address form for every file a page loads, a package file a document names and a said
 * sentence's recording alike, a WebM file of Opus the host's voicing stored, whose digest the
 * item's read delivers (`saidOf`, `#ledger/served-reads.ts`), so the address is written in memory
 * as the item opens and nothing is looked up when the file is fetched; and the page every Portable
 * Custom Interaction's frame loads, plate's frame page (`@qti-pie/plate/ui/pci-frame`): where the
 * application serves it, and the digest `framePage` gave it in the build that serves it. The
 * server reads a file's bytes from the application's `MediaStore`, never at its address.
 */
export interface Host {
  readonly mediaUrlOf: (digest: g.Sha256) => string;
  readonly pciFrame: Pick<PciHostFacts, "digest" | "loader">;
}

/**
 * What a review shows of an item, three switches, each independent of the others, which
 * {@link reviewShowsOf} derives from the item session's control and state:
 *
 * - `feedback`, QTI's show-feedback: the item's modal and integrated feedback, as the outcomes the
 *   database's response processing set show it (information model 7.19.2);
 * - `marks`: the database's marks on the candidate's own answers, each right or wrong, and the
 *   verdict its credit says;
 * - `solution`, QTI's show-solution: the correct response, each part the candidate did not give
 *   marked missed beside the answers marked right or wrong, so it marks the answers whatever
 *   `marks` says, and `marks` adds the verdict.
 *
 * Every combination is a review plate draws.
 */
export interface ReviewShows {
  readonly feedback: boolean;
  readonly marks: boolean;
  readonly solution: boolean;
}

/**
 * The item-session control an item session is delivered under, as the database derives it
 * (`#ledger/session-control.ts` ItemSessionControl): a test member's its test's, by the nearest
 * scope, an item stage's the one the application's decision states. `maxAttempts` is QTI's
 * `max-attempts`, 0 no limit; `showFeedback` and `showSolution` are QTI's show-feedback and
 * show-solution, which govern the feedback and the solution once the session closes, and
 * `allowReview` QTI's allow-review, which governs whether a review is served at all once it closes
 * (information model Tables 7.19.1 to 7.19.4).
 */
export interface SessionControl {
  readonly allowReview: boolean;
  readonly maxAttempts: bigint;
  readonly showFeedback: boolean;
  readonly showSolution: boolean;
}

/**
 * An item session's state, as the database derives it: `attempts`, the attempts QTI's `numAttempts`
 * counts; `left`, the attempts its max-attempts leaves it, none under max-attempts 0 and for an
 * adaptive item, whose attempts its completion status limits; `closed`, whether it takes no further
 * attempt (`ItemSessionOpen`): its last attempt made, an adaptive item completed, or its part
 * ended; and `during`, whether it is a member of a simultaneous part of a test sitting whose last
 * part has not ended, its results waiting for the end of the test. A host draws "try again" or
 * "done" from it, never by itself.
 */
export interface Session {
  readonly attempts: bigint;
  readonly closed: boolean;
  readonly during: boolean;
  readonly left: Option.Option<bigint>;
}

/**
 * What the database states of an item session as it is served: the control it is delivered under
 * and its state, both derived from its facts ({@link sessionFactsOf}).
 */
export interface SessionFacts {
  readonly control: SessionControl;
  readonly session: Session;
}

/**
 * An item session's control as a read carries it, `#ledger/session-control.ts`
 * `sessionControlOf`'s row: the control, `open`, whether the session takes another attempt,
 * `attempts`, its counted attempts, `during`, whether it is a member of a simultaneous part of a
 * test sitting whose last part has not ended, and `left`, one row where its max-attempts leaves it
 * a number of attempts (a list of at most one, which grizzle's evidence proves no option of:
 * docs/grizzle-findings.md, "A union of disjoint rules proves no option").
 */
export interface SessionRow extends SessionControl {
  readonly attempts: bigint;
  readonly during: boolean;
  readonly left: readonly { readonly left: bigint }[];
  readonly open: boolean;
}

/**
 * Read an item session's control and state from the read that carries them, its one row. The rows
 * are the database's own, and every item session has its control ("Item stage control"), so none
 * is a defect.
 *
 * @param rows The session's control, `sessionControlOf`'s attachment.
 * @returns The session's facts.
 */
export const sessionFactsOf = (rows: readonly SessionRow[]) =>
  Effect.map(
    Effect.orDie(Effect.fromOption(Option.fromUndefinedOr(rows[0]))),
    (row): SessionFacts => ({
      control: {
        allowReview: row.allowReview,
        maxAttempts: row.maxAttempts,
        showFeedback: row.showFeedback,
        showSolution: row.showSolution,
      },
      session: {
        attempts: row.attempts,
        closed: !row.open,
        during: row.during,
        left: Option.map(Option.fromUndefinedOr(row.left[0]), ({ left }) => left),
      },
    }),
  );

/**
 * Tell whether an item session's page shows the feedback its record's outcomes select: while the
 * session is open, as between attempts and before the first, always, "A value of max-attempts
 * greater than 1, by definition, indicates that any applicable feedback must be shown"; once it
 * closed, where its show-feedback is true; and never, open or closed, for a member of a
 * simultaneous part while its test is being taken ({@link resultsMayShow}), which takes one attempt
 * "and feedback cannot be seen during the test" (Table 5.159.5).
 *
 * @param facts The item session's control and state.
 * @returns Whether its feedback shows.
 * @see QTI 3.0.1 information model Table 7.19.1: "once the maximum number of allowed attempts have
 *   been used (or for adaptive items, completion-status has been set to completed) whether or not
 *   feedback is shown is controlled by the show-feedback constraint"; Table 7.19.2: "This
 *   constraint affects the visibility of feedback after the end of the last attempt".
 */
const feedbackShows = ({ control, session }: SessionFacts): boolean =>
  !session.during && (!session.closed || control.showFeedback);

/**
 * Tell whether an item session's results may show at all: its feedback, marks, verdict and solution
 * wait, for a member of a simultaneous part, until its sitting's last part has ended, so a part's
 * results never show while a later part runs: "feedback cannot be seen during the test" (QTI 3.0.1
 * information model Table 5.159.5, simultaneous submission; spec reading `results-after-the-test`).
 * A member of an individual part, whose response processing "may take place during the test ...
 * subject to the item-session-control settings in force" (§2.8.2), and an item stage wait
 * for nothing.
 *
 * @param facts The item session's control and state.
 * @returns Whether its results may show.
 */
const resultsMayShow = ({ session }: SessionFacts): boolean => !session.during;

/**
 * Tell whether an item session's solution shows: once the session closed, where its results may
 * show ({@link resultsMayShow}) and its show-solution is true. The solution state is QTI's own,
 * apart from the review state, so allow-review does not govern it.
 *
 * @param facts The item session's control and state.
 * @returns Whether its solution shows.
 * @see QTI 3.0.1 information model Table 7.19.4, show-solution: "This constraint controls whether
 *   or not the system may provide the candidate with a way of entering the solution state. The
 *   default is 'false'".
 */
const solutionShows = (facts: SessionFacts): boolean =>
  resultsMayShow(facts) && facts.session.closed && facts.control.showSolution;

/**
 * Give what a review of an item session shows, none where it serves no review: once the session
 * closed under allow-review false, the candidate "can not review the qti-item-body or their
 * responses", so nothing of the attempt is shown again, while between attempts, the constraint
 * applying "only after the end of the last attempt", a review is served as under true. Where it
 * serves one: its feedback where {@link feedbackShows}; its marks and verdict where its results may
 * show ({@link resultsMayShow}) and its feedback shows or the session closed, since QTI's
 * show-feedback and show-solution govern the item's feedback and its solution, not the marks on
 * the candidate's own answers (edullm-bd, 2026-11-23: a test that leaves show-feedback at its
 * default still shows the child's marks after the last attempt); and its solution where
 * {@link solutionShows}.
 *
 * @param facts The item session's control and state.
 * @returns What the review shows, or none where no review is served.
 * @see QTI 3.0.1 information model Table 7.19.3, allow-review: "This constraint also applies only
 *   after the end of the last attempt. ... If set to 'false' the candidate can not review the
 *   qti-item-body or their responses once they have submitted their last attempt. The default is
 *   'true'".
 */
export const reviewShowsOf = (facts: SessionFacts): Option.Option<ReviewShows> => {
  if (facts.session.closed && !facts.control.allowReview) {
    return Option.none();
  }

  const feedback = feedbackShows(facts);

  return Option.some({
    feedback,
    marks: resultsMayShow(facts) && (feedback || facts.session.closed),
    solution: solutionShows(facts),
  });
};

/**
 * The item refused the answer as posted, as more choices than it allows, or, where the stage
 * validates responses, fewer than it asks for: the database's admission judged it in the statement
 * that would record it, so nothing was recorded, and the child can change it. It carries the
 * refusal's words for the child's form, by the response each names, as plate's `refusalMessages`
 * writes them from the admission's rows, at least one.
 */
export class AnswerRefused extends Schema.TaggedError<AnswerRefused>()("AnswerRefused", {
  messages: Schema.NonEmptyArray(Schema.Struct({ response: Schema.String, text: Schema.String })),
}) {}

/**
 * An opened item, as plate holds it for an item session, a preview or a lab: accepted, with the
 * configuration it is rendered with, the instance token its ids and its posted field are named
 * under, the stimuli its refs name, each accepted from its own document, and the supports enabled
 * for the candidate it is served to; what plate's `<Item>` takes in every mode.
 */
export type ServedItem = Pick<ItemProps, "configuration" | "instance" | "item"> & {
  readonly stimuli: readonly AcceptedStimulus[];
  readonly supports: Supports;
};

/**
 * An item session's item, opened ({@link openSessionItem}): the served item, with the control the
 * session is delivered under and its state as the database read them, which every page of it
 * shows by.
 */
export type SessionItem = ServedItem & SessionFacts;

/**
 * `<Item>`'s props for a page of an item session, with the session's state they were drawn under,
 * which the host draws its way on from.
 */
export type SessionProps = ItemProps & { readonly session: Session };

/**
 * `<Item>`'s props for a review of an item session's attempt, with the session's state after it and
 * what the review shows ({@link reviewShowsOf}), where the session serves one.
 */
export type Review = SessionProps & { readonly shows: ReviewShows };

/**
 * Give the supports an item session enables for its candidate, from whether it reads aloud (the
 * database's `ReadAloud`): where it does, the Access for All PNP's `spoken` reading type
 * `computer-read-aloud`, under which plate draws a read-aloud control on each said part of the page
 * while the child answers, playing its recording at the address the item's read gives it
 * (`HostFacts.speech`, built by `answeringOf`); no catalog support,
 * since plate plays no catalog's spoken card.
 *
 * @param readAloud Whether the item session reads aloud.
 * @returns The reading type `computer-read-aloud` where it does, no support where it does not.
 * @see QTI 3.0.1 implementation guide §5.2.1: "In QTI 3, any text or alternative text (including WAI-ARIA content)
 *   is by default expected to be read aloud to spoken candidates".
 */
export const supportsOf = (readAloud: boolean): Supports =>
  readAloud ? { ...noSupports, readAloud: Option.some("computer-read-aloud") } : noSupports;

/**
 * Plate refused an item the database holds: its content is not one plate renders. Content is
 * authored for plate, so this is a defect, named by the item's package and path.
 */
class ItemNotRenderable extends Schema.TaggedError<ItemNotRenderable>()("ItemNotRenderable", {
  package: Schema.String,
  path: Schema.String,
  verdict: Schema.String,
}) {}

/**
 * Plate refused a delivered test the database holds as no test it shows the rubric of: its
 * content is admitted at import and authored for plate, so this is a defect, named by the test's
 * package and path.
 */
class TestNotRenderable extends Schema.TaggedError<TestNotRenderable>()("TestNotRenderable", {
  package: Schema.String,
  path: Schema.String,
  verdict: Schema.String,
}) {}

/**
 * Plate gave no stimulus of a document an item's ref names, which the database holds as a stimulus
 * document (its law "Stimulus ref target"): a defect, named by the document's package and path.
 */
class StimulusNotRenderable extends Schema.TaggedError<StimulusNotRenderable>()(
  "StimulusNotRenderable",
  { package: Schema.String, path: Schema.String, verdict: Schema.String },
) {}

/**
 * A document as a read carries it, an item's or a stimulus's an item's refs name, the row
 * `@qti-pie/ledger/served-reads.ts` delivers: its package and its path, the files it names that the
 * application serves (pantry's `ServedFile`), each by its path and the SHA-256 of its bytes, the
 * files it names that the install withholds (pantry's `WithheldFile`), each of its said sentences
 * that has a recording, by its key with the SHA-256 of its recording's bytes (`saidOf`), the key
 * as the 32 bytes the database stores, which {@link speechOf} reads back as plate's key, and its
 * rows, pantry's `documentScanOf`.
 */
export interface DocumentRead {
  readonly document: DocumentRows;
  readonly files: readonly { readonly digest: g.Sha256; readonly path: string }[];
  readonly package: string;
  readonly path: string;
  readonly said: readonly { readonly key: g.Sha256; readonly recording: g.Sha256 }[];
  readonly withheld: readonly { readonly path: string }[];
}

/**
 * An item document as a read carries it, `itemRowsOf`'s row: what opening it reads, its
 * document's read, its item's QTI `identifier`, which plate's seeds are drawn over (a salt, never
 * the item's name, which is its document), and the stimuli its refs name, each its own document's
 * read.
 */
export interface ItemRows extends DocumentRead {
  readonly identifier: string;
  /**
   * The rubric versions its package's publication carried (`#ledger/rubrics.ts` rubricRowsOf),
   * which its `rubric-score` calls compile against.
   */
  readonly rubrics: RubricRows;
  readonly stimuli: readonly DocumentRead[];
}

/**
 * Write a document's XML, an item's or a stimulus's, from the rows its scan read, as pantry exports
 * it. The rows are the database's own, so a refusal is a defect.
 *
 * @param read The document's read.
 * @returns The document's bytes.
 */
const xmlOf = (read: DocumentRead) =>
  Effect.orDie(documentXml({ package: read.package, path: read.path }, read.document));

/**
 * Give the path in the package that a location of a PCI's module facts names, as plate's resolution
 * passes it on, a module's with its `.js` already given (R1, plate's `scriptLocationOf`): its file
 * by reading `pci-module-locations`. It is a path from the package's root, percent-decoded,
 * whatever the item's directory, its query and fragment set aside, as plate resolves all four of a
 * PCI's module attributes (`assetPaths`, which sets the item's location aside for them).
 *
 * @param item The item's path in its package.
 * @param location The location as the item writes it.
 * @returns The path, none for an `https:` URL, a path that climbs above the package's root or a
 *   value that is no URL.
 * @see QTI 3.0.1 implementation guide §3.7.12.2, of a module's location: "Otherwise it should be assumed to be a QTI
 *   content package relative path", the default configuration read from "<content package base
 *   href>/modules/module_resolution.js"; the information model of both configuration attributes, "Relative URLs
 *   indicate relative paths in the QTI content package" (§5.77.1, §5.77.2).
 */
const packagePathOf = (item: PackagePath, location: string): Option.Option<string> =>
  Option.fromUndefinedOr(
    assetPaths(
      item,
      { local: "qti-interaction-module", namespace: qtiNamespace },
      "primary-path",
      location,
    )[0],
  );

/**
 * Give the configuration files a PCI's resolution reads, by the paths plate's resolution asks for
 * them: each configuration file the PCI writes, else the schema's default, every one whether the
 * package holds it or not. Resolving with no file held asks for each and has no other effect, so
 * plate's resolution stays the one place those defaults are applied.
 *
 * @param modules The PCI's module facts as written.
 * @returns Each path its resolution asks for.
 */
const configurationsOf = (modules: PciModules): readonly string[] => {
  const asked = new Set<string>();

  resolvePciModules(
    modules,
    (path) => {
      asked.add(path);

      return Option.none();
    },
    () => true,
  );

  return [...asked];
};

/**
 * Read a PCI's configuration file as text from the application's content-addressed store, by the
 * SHA-256 of its bytes. The store is the application's own and keyed by that digest, and the
 * publish puts every file an item references before it publishes the item, so a file it holds no
 * bytes for is a defect.
 *
 * @param path The file's path in its package, which names its span.
 * @param digest The SHA-256 of its bytes.
 * @returns The file's text.
 */
const configurationText = Effect.fn("qti.item.pci.configuration")(function* configurationText(
  path: string,
  digest: g.Sha256,
) {
  yield* Effect.annotateCurrentSpan({ digest: digest.toHex(), path });

  const store = yield* MediaStore;
  const bytes = yield* Effect.orDie(store.get(digest));

  return new TextDecoder().decode(bytes);
});

/**
 * Give where the frame loads a module location from: a file the item references at its address, the
 * one kind of location plate's resolution keeps (it drops every absolute one, so a module loads no
 * script from outside the package). A package location the item references no file at has none: the
 * application serves only the files an item references, the manifest lists each of them (pantry
 * holds every reference to a file the manifest describes), and plate's resolution has already given
 * it its `pci-module-unlisted` notice.
 *
 * @param host The application's addresses.
 * @param item The item's path in its package.
 * @param digests Each file the item references, by its path, with the SHA-256 of its bytes.
 * @param location The location as plate's resolution gives it.
 * @returns The file's address, none where the item references no file there.
 */
const servedAt = (
  host: Host,
  item: PackagePath,
  digests: ReadonlyMap<string, g.Sha256>,
  location: string,
): Option.Option<string> =>
  packagePathOf(item, location).pipe(
    Option.flatMap((path) => Option.fromUndefinedOr(digests.get(path))),
    Option.map(host.mediaUrlOf),
  );

/**
 * Give the item's facts for plate's Portable Custom Interactions (`pci` of `HostFacts`): the host's
 * frame page as the loader, and, by the response each binds, every PCI's module routes, which
 * plate's resolution (`resolvePciModules`) gives from its module facts as written (`pciModulesIn`)
 * and the item's files, each location then mapped to where the frame loads it (`servedAt`), a
 * fallback that is served nowhere dropped with the wait it holds, so its primary then waits for its
 * own script (plate's R3, reading `pci-wait-before-fallback`). A configuration file the item
 * references is read from the store by its digest, for the primary's wait before a fallback and
 * plate's notices alone: plate's resolution routes a module only from its own `primary-path` and
 * `fallback-path`, never from a configuration's `paths` (plate's R2, reading
 * `pci-configuration-waits`), the locations "Module held" holds to files the delivery serves, and
 * the law holds every configuration a PCI writes to one too, so a stated wait is always read; one
 * the item references no file at, the schema's default, is absent and waits 7. The manifest lists
 * each file the item references, the only files whose digest the application holds, so those are
 * the files it calls listed. Each of the resolution's notices is logged as a warning, naming the
 * item and the response. An item with no PCI reads nothing. Exported as the one routing of an
 * item's PCIs, which the delivery level's "Module held" is held to by its test
 * (`#ledger/module-held.db.test.ts`).
 *
 * @param host The application's addresses.
 * @param accepted The item, accepted.
 * @param rows The item's read.
 * @returns The host facts.
 */
export const pciFactsOf = Effect.fnUntraced(function* pciFactsOf(
  host: Host,
  accepted: Accepted,
  rows: ItemRows,
) {
  const item = accepted.item.document;
  const digests = new Map(rows.files.map(({ digest, path }) => [path, digest] as const));
  const pcis = pciModulesIn(accepted);
  const configurations = new Set(
    pcis.flatMap(({ modules }) =>
      configurationsOf(modules).flatMap((written) => Option.toArray(packagePathOf(item, written))),
    ),
  );
  const held = [...configurations].flatMap((path) =>
    Option.toArray(Option.fromUndefinedOr(digests.get(path))).map((digest) => ({ digest, path })),
  );
  const read = yield* Effect.forEach(
    held,
    ({ digest, path }) =>
      Effect.map(configurationText(path, digest), (text) => [path, text] as const),
    { concurrency: "unbounded" },
  );
  const texts = new Map(read);
  const files = (written: string) =>
    Option.flatMap(packagePathOf(item, written), (path) => Option.fromUndefinedOr(texts.get(path)));
  const listed = (written: string) =>
    Option.exists(packagePathOf(item, written), (path) => digests.has(path));
  const served = (location: string) => servedAt(host, item, digests, location);
  const routed = yield* Effect.all(
    pcis.map(({ modules, response }) => {
      const resolution = resolvePciModules(modules, files, listed);

      return Effect.as(
        Effect.forEach(
          resolution.notices,
          (notice) =>
            Effect.logWarning("PCI module notice", {
              package: rows.package,
              path: rows.path,
              response,
              ...notice,
            }),
          { discard: true },
        ),
        [
          response,
          resolution.routes.map((route: ModuleRoute): PciModuleRoute => ({
            ...route,
            fallback: route.fallback.pipe(
              Option.flatMap((fallback) =>
                Option.map(served(fallback.location), (location) => ({ ...fallback, location })),
              ),
            ),
            primary: route.primary.pipe(Option.flatMap(served)),
          })),
        ] as const,
      );
    }),
  );

  return {
    pci: { digest: host.pciFrame.digest, loader: host.pciFrame.loader, modules: new Map(routed) },
  } satisfies HostFacts;
});

/**
 * Open a stimulus an item's ref names, by plate from its XML, which pantry writes back from its
 * document's rows, at its own path in its package, as the item is.
 *
 * @param stimulus The stimulus's read.
 * @returns The stimulus, accepted; one plate gives no stimulus of dies as
 *   {@link StimulusNotRenderable}.
 * @see QTI 3.0.1 information model §4.3: "the shared stimulus content must be supplied in the same context for each of
 *   the Assessment Items that make use of it".
 */
const openStimulus = Effect.fn("qti.item.stimulus.open")(function* openStimulus(
  stimulus: DocumentRead,
) {
  const xml = yield* xmlOf(stimulus);
  const verdict = yield* openAdmitted(stimulus.path, xml);

  return yield* Effect.fromOption(acceptedStimulus(verdict)).pipe(
    Effect.mapError(() =>
      StimulusNotRenderable.make({
        package: stimulus.package,
        path: stimulus.path,
        verdict: verdict.kind,
      }),
    ),
    Effect.orDie,
  );
});

/**
 * What an opening of an item names beyond its rows and the application's addresses: the
 * configuration's `seed`, which a shuffled interaction's order follows, the instance token its ids
 * and its posted field are named under, and the supports enabled for its candidate. Whether a stage
 * validates responses is no part of it: the database's admission reads the session's policy.
 */
interface Opening {
  readonly instance: string;
  readonly seed: ShuffleSeed;
  readonly supports: Supports;
}

/**
 * Open an item, by plate from its XML, which pantry writes back from the document's rows, at its
 * own path in its package, with the stimuli its refs name, each opened from its own document
 * (`openStimulus`). pantry admitted that XML at import, so plate opens it as admitted content and
 * loads none of its XSD tables. Each package file the item references is addressed by the digest of
 * its bytes, so plate writes every picture's address, writes none for a file the install withholds
 * and renders the item without it, and fails, naming the path, on one the item names that neither
 * list holds.
 *
 * @param rows The item's read.
 * @param xml Its XML, as pantry writes it back from its rows ({@link xmlOf}).
 * @param opening How it is opened.
 * @param host The application's addresses.
 * @returns The served item; one plate does not render dies as {@link ItemNotRenderable}.
 */
const openItem = Effect.fn("qti.item.open")(function* openItem(
  rows: ItemRows,
  xml: Uint8Array,
  opening: Opening,
  host: Host,
) {
  const verdict = yield* openAdmitted(rows.path, xml);
  const accepted = yield* Effect.fromOption(acceptedItem(verdict)).pipe(
    Effect.mapError(() =>
      ItemNotRenderable.make({ package: rows.package, path: rows.path, verdict: verdict.kind }),
    ),
    Effect.orDie,
  );
  const stimuli = yield* Effect.forEach(rows.stimuli, openStimulus, { concurrency: "unbounded" });
  const files = new Map(
    [...rows.files, ...rows.stimuli.flatMap((stimulus) => stimulus.files)].map(
      ({ digest, path }) => [path, digest] as const,
    ),
  );
  const withheld = new Set(
    [...rows.withheld, ...rows.stimuli.flatMap((stimulus) => stimulus.withheld)].map(
      ({ path }) => path,
    ),
  );
  const configuration = yield* configure({
    assets: [
      ...[...files].map(([path, digest]) => [path, host.mediaUrlOf(digest)] as const),
      ...[...withheld].map((path) => [path, null] as const),
    ],
    seed: opening.seed,
  }).pipe(Effect.orDie);

  return {
    configuration,
    instance: opening.instance,
    item: accepted,
    stimuli,
    supports: opening.supports,
  } satisfies ServedItem;
});

/**
 * The instance token a served item's ids and its posted field are named under: one stable token for
 * every attempt and render of an item session, since a page shows one item and the instance keys
 * processing's draws with the seed.
 */
const servedInstance = "served";

/**
 * Open an item session's item from its XML under its shuffle seed ({@link openServedItem}).
 *
 * @param rows The item's read.
 * @param xml Its XML.
 * @param shuffle The item session's shuffle seed.
 * @param settings What the item session's stage and the database state of it.
 * @param settings.readAloud Whether it reads aloud, which enables its supports (`supportsOf`).
 * @param host The application's addresses.
 * @returns The served item.
 */
const openedAs = (
  rows: ItemRows,
  xml: Uint8Array,
  shuffle: ShuffleSeed,
  settings: { readonly readAloud: boolean },
  host: Host,
) =>
  openItem(
    rows,
    xml,
    {
      instance: servedInstance,
      seed: shuffle,
      supports: supportsOf(settings.readAloud),
    },
    host,
  );

/**
 * Open an item session's item under the shuffle seed plate derives from its decision's seed and the
 * item's identity (`shuffleSeed`), which keys its shuffled interactions' order, the same on every
 * request.
 *
 * @param rows The item's read.
 * @param shuffle The item session's shuffle seed.
 * @param settings What the item session's stage and the database state of it.
 * @param settings.readAloud Whether it reads aloud, which enables its supports (`supportsOf`).
 * @param host The application's addresses.
 * @returns The served item.
 */
export const openServedItem = (
  rows: ItemRows,
  shuffle: ShuffleSeed,
  settings: { readonly readAloud: boolean },
  host: Host,
) => Effect.flatMap(xmlOf(rows), (xml) => openedAs(rows, xml, shuffle, settings, host));

/**
 * The seed a test's rubric is configured with: a rubric holds no interaction, so it shuffles
 * nothing, and one constant keeps every opening of a test's rubric the same.
 */
const rubricSeed = previewSeed("rubric");

/**
 * What each structure's rubric is shown with: `<Rubric>`'s props (`RubricProps`), its supports
 * always stated, the candidate's, none enabled where the application enables none.
 */
export type ServedRubric = RubricProps & { readonly supports: Supports };

/**
 * The address of each recorded said sentence a page plays, by the sentence's key, plate's
 * `HostFacts.speech`, built by plate's one builder (`speechFactsOf`,
 * `@qti-pie/plate/speech/facts`): each said sentence of the documents plate accepted whose key the
 * read delivers a recording of (`saidOf`, `#ledger/served-reads.ts`), at `mediaUrlOf` of the
 * recording's digest, the one address form of every file a page loads, written in memory as the
 * item opens. A sentence with no recording has no entry, so its page draws no control for it.
 *
 * The read delivers each key as the bytes the database stores, and each is read back as plate's
 * key once (`speechKeyOfDigest`, `@qti-pie/plate/speech/key`), so the join is of one
 * representation; a stored key is a `sha256` column's, always 32 bytes, so none is dropped.
 *
 * @param host The application's addresses.
 * @param reads The documents' reads, each with its recorded sentences.
 * @param accepted The documents' said sentences, as plate accepted them.
 * @returns The addresses, by key.
 */
const speechOf = (
  host: Host,
  reads: readonly DocumentRead[],
  accepted: readonly Sentences[],
): ReadonlyMap<SpeechKey, string> => {
  const recordings = new Map(
    reads.flatMap(({ said }) =>
      said.flatMap(({ key, recording }) =>
        speechKeyOfDigest(key).pipe(
          Option.map((read) => [read, recording] as const),
          Option.toArray,
        ),
      ),
    ),
  );

  return speechFactsOf(accepted, (key) =>
    Option.fromUndefinedOr(recordings.get(key)).pipe(Option.map(host.mediaUrlOf)),
  );
};

/**
 * No said sentence's address: the speech map of a page whose session does not read aloud, which
 * plate draws no control on, so its opening writes no address.
 */
const unspoken: ReadonlyMap<SpeechKey, string> = new Map();

/**
 * Open what each structure of a delivered test that shows the candidate a rubric block is shown
 * with, in document order: the test first where its root holds one, then each part that does. "Test
 * content rubric block content (including parts and sections) must be presented to the candidate
 * (as indicated by the rubric block's "view" attribute) when they initially enter the structure
 * they are defined in. Test- or Part-level rubric blocks are not required to be visible after their
 * initial presentation, but must remain available to candidates" (implementation guide §4.6.1):
 * when the host shows each, and keeps it within reach, is the host's, and none is a fact this
 * reads. Each is `<Rubric>`'s props (`RubricProps`): the test plate's `openAdmitted` accepts from
 * the XML pantry writes back from the document's rows, at its path, opened once for every
 * structure, whose own walk (`acceptedTest`'s `test.rubrics`) lists the structures in document
 * order, so the ledger keeps no second list of them; the configuration every package file the test
 * references is addressed in by the digest of its bytes; the address of each recorded said
 * sentence of its rubric blocks ({@link speechOf}), none where the candidate does not hear content
 * read aloud ({@link unspoken}); the supports enabled for the candidate;
 * the instance `rubric.<n>`, the structure's place in that order (no other instance of a page is
 * one, and no two extend each other after a `-`); and the test's outcome values, none.
 *
 * The outcomes are none because a delivered test prints no variable (`#ledger/delivery.ts`
 * DeliveredTest, reading `test-rubric-on-entry`): a printed test outcome is a reader of it during
 * the test, which outcome processing run once at the sitting's end does not serve (reading
 * `outcome-once-at-sitting-end`), so no value a block would print is read.
 *
 * @param rows The test's read (`testRowsOf`, `#ledger/served-reads.ts`), one only for a test whose
 *   root or a part shows the candidate a rubric block.
 * @param settings What the sitting's application states of its candidate.
 * @param settings.readAloud Whether it reads aloud, which enables its supports (`supportsOf`).
 * @param host The application's addresses.
 * @returns Each structure's rubric, in document order, none for a test that shows the candidate no
 *   block, since `testRowsOf` reads no row of such a test, so none is opened; a test plate does
 *   not accept dies as {@link TestNotRenderable}.
 */
export const openTestRubrics = Effect.fn("qti.test.rubrics.open")(function* openTestRubrics(
  rows: DocumentRead,
  settings: { readonly readAloud: boolean },
  host: Host,
) {
  const xml = yield* xmlOf(rows);
  const verdict = yield* openAdmitted(rows.path, xml);
  const test = yield* Effect.fromOption(acceptedTest(verdict)).pipe(
    Effect.mapError(() =>
      TestNotRenderable.make({ package: rows.package, path: rows.path, verdict: verdict.kind }),
    ),
    Effect.orDie,
  );
  const configuration = yield* configure({
    assets: [
      ...rows.files.map(({ digest, path }) => [path, host.mediaUrlOf(digest)] as const),
      ...rows.withheld.map(({ path }) => [path, null] as const),
    ],
    seed: rubricSeed,
  }).pipe(Effect.orDie);
  const supports = supportsOf(settings.readAloud);
  const speech = settings.readAloud ? speechOf(host, [rows], [test.said]) : unspoken;

  return test.test.rubrics.map(({ structure }, place): ServedRubric => ({
    configuration,
    host: { speech },
    instance: `rubric.${String(place)}`,
    outcomes: {},
    structure,
    supports,
    test,
  }));
});

/**
 * An item the opening of its session cannot compile: publication compiled it and the delivery
 * serves only an item its verdict says compiled ("Served for credit"), so this is a defect of the
 * publication or of the compiler, never the candidate's.
 */
class ItemNotCompiled extends Schema.TaggedError<ItemNotCompiled>()("ItemNotCompiled", {
  package: Schema.String,
  path: Schema.String,
  reason: Schema.String,
}) {}

/**
 * An item session's take that failed: a limit `@qti-pie/processing` states, never the candidate's.
 */
class TakeFailed extends Schema.TaggedError<TakeFailed>()("TakeFailed", {
  package: Schema.String,
  path: Schema.String,
  reason: Schema.String,
}) {}

/**
 * The record an item session begins with, from its take: every template variable at what its
 * template processing set, else its declared default; every outcome where an attempt starts it
 * (`startOf`: the default template processing set, else its declared one, else 0 for a single
 * numeric one), and the built-in `completionStatus` at `unknown`; every response NULL, a record
 * response none; and the correct responses and defaults template processing set. `attempt` is
 * `none`.
 *
 * @param item The item's program.
 * @param take What its template processing set at the take.
 * @returns The record its first attempt starts from.
 * @see QTI 3.0.1 information model §5.156 (template processing at the take) and §2.2.2.3 (the
 *   built-in `completionStatus`).
 */
const begunOf = (item: CompiledItem, take: Take): ItemRecord => ({
  attempt: "none",
  correct: Object.fromEntries(take.correct),
  defaults: Object.fromEntries(take.defaults),
  outcomes: {
    ...Object.fromEntries(
      declaredAs(item.declarations, "outcome").map((declaration) => [
        declaration.identifier,
        startOf(declaration, take.defaults),
      ]),
    ),
    completionStatus: textValue("identifier", "unknown"),
  },
  responses: Object.fromEntries(
    declaredAs(item.declarations, "response").map((declaration) => [
      declaration.identifier,
      nullOf(declaration.type),
    ]),
  ),
  templates: Object.fromEntries(
    declaredAs(item.declarations, "template").map((declaration) => [
      declaration.identifier,
      orDeclared(take.templates, declaration),
    ]),
  ),
});

/**
 * Compile an item from the rows its read carries, each element at its `start`, as publication
 * compiled it (`#ledger/publication.ts`).
 *
 * @param rows The item's read.
 * @returns Its program; a refusal dies as {@link ItemNotCompiled}.
 */
const compiledOf = (rows: ItemRows) =>
  Effect.flatMap(scannedInputOf(rows, rows.document, rows.rubrics), ({ digest, root, rubrics }) => {
    const checked = compileItem(root, digest, rubrics);

    return checked.ok
      ? Effect.succeed(checked.value)
      : Effect.die(
          ItemNotCompiled.make({
            package: rows.package,
            path: rows.path,
            reason: checked.refusal.code,
          }),
        );
  });

/**
 * Open an item session's item as the database holds the session: under the shuffle seed plate
 * derives from its decision's seed and the item's identity (`shuffleSeed`, {@link openServedItem}),
 * with the record its first attempt starts from, its take: the item compiled from the XML it is
 * opened from, then its template processing run under the session's processing seed
 * (`processingSeed` of its decision's seed, its package and its item's identifier), with the test's
 * template defaults for it and its context, by `@qti-pie/processing`'s `takeItem`, the take every
 * grade of the session runs ({@link begunOf}). The one opening of an item session, whichever read
 * found it.
 *
 * @param rows The item's read.
 * @param session What the database states of the item session.
 * @param session.control Its control and state, as a read attaches them ({@link sessionFactsOf}).
 * @param session.readAloud Whether it reads aloud, which enables its supports (`supportsOf`).
 * @param session.seed The seed its decision drew.
 * @param session.defaults Its test's template defaults for it (`templateDefaults`), none for an
 *   item stage's.
 * @param session.context Its context values.
 * @param host The application's addresses.
 * @returns The session's item, its program and the record its first attempt starts from.
 */
export const openSessionItem = Effect.fn("qti.item.session.open")(function* openSessionItem(
  rows: ItemRows,
  session: {
    readonly context: ReadonlyMap<string, Value>;
    readonly control: readonly SessionRow[];
    readonly defaults: ReadonlyMap<string, Value>;
    readonly readAloud: boolean;
    readonly seed: string;
  },
  host: Host,
) {
  const xml = yield* xmlOf(rows);
  const shuffle = shuffleSeed(session.seed, { identifier: rows.identifier, package: rows.package });
  const opened = yield* openedAs(rows, xml, shuffle, { readAloud: session.readAloud }, host);
  const facts = yield* sessionFactsOf(session.control);
  const item = yield* compiledOf(rows);
  const take = takeItem(
    item,
    processingSeed(session.seed, rows.package, rows.identifier),
    session.defaults,
    session.context,
  );

  if ("kind" in take) {
    return yield* Effect.die(
      TakeFailed.make({ package: rows.package, path: rows.path, reason: take.failure.kind }),
    );
  }

  return {
    begun: begunOf(item, take),
    item,
    served: { ...opened, ...facts } satisfies SessionItem,
  };
});

/**
 * A processed attempt as an application's read carries it, after its grade: its value rows, every
 * response it was answered with and every outcome its response processing set, and the completion
 * status that processing left (the ledger's `ProcessedAttempt`).
 */
export interface ProcessedRows extends ValueRows {
  readonly completionStatus: string;
}

/**
 * The record an item session's page shows after an attempt, and its review shows of that attempt:
 * the record the session began with, its template values, correct responses and defaults, with
 * every response and outcome its rows hold, each of its declared type and NULL where it holds
 * none, a record response's among them, and the built-in `completionStatus` at
 * the attempt's. The values are the grade's, written by the write that recorded the attempt;
 * nothing here computes one.
 *
 * @param begun The record the item session began with ({@link openSessionItem}).
 * @param item The item's program.
 * @param attempt The attempt's rows.
 * @returns The record after the attempt; a cell of another type than its declaration's dies.
 */
export const recordAfterOf = Effect.fnUntraced(function* recordAfterOf(
  begun: ItemRecord,
  item: CompiledItem,
  attempt: ProcessedRows,
) {
  const responses = yield* valuesOf(declaredOf(item, ["response"]), attempt);
  const outcomes = yield* valuesOf(declaredOf(item, ["outcome"]), attempt);

  const record: ItemRecord = {
    ...begun,
    attempt: "submitted",
    outcomes: {
      ...Object.fromEntries(outcomes),
      completionStatus: textValue("identifier", attempt.completionStatus),
    },
    responses: Object.fromEntries(responses),
  };

  return record;
});

/**
 * Read a save's responses, from its rows: what the item session's candidate gave and did not
 * submit, QTI's suspended values (§2.2.1), each of its declared type, NULL as no entry, so a
 * response the save does not hold starts as a fresh attempt's does ({@link resumedOf}).
 *
 * @param item The item's program.
 * @param rows The save's value rows.
 * @returns Each response the save holds; a cell of another type than its declaration's dies.
 */
export const savedResponsesOf = (item: CompiledItem, rows: ValueRows) =>
  Effect.map(valuesOf(declaredOf(item, ["response"]), rows), (values): Responses =>
    Object.fromEntries([...values].filter(([, value]) => value.kind !== "null")),
  );

/**
 * One `AttemptMark` row: the response it marks, the place of the value in it (an ordered
 * response's from 0, else 0), the value, a cell, its mark and how many copies of the value it
 * covers.
 */
export interface MarkRow {
  readonly copies: bigint;
  readonly mark: AnswerMark;
  readonly place: bigint;
  readonly value: QtiSingle;
  readonly variable: string;
}

/**
 * What the database judged of an attempt, as an application's read carries it: its credit (the
 * ledger's `AttemptCredit`), none while its score is pending or where its scores say none, and its
 * marks ({@link MarkRow}).
 */
export interface JudgedRows {
  readonly credit: readonly { readonly kind: Credit }[];
  readonly marks: readonly MarkRow[];
}

/**
 * What the database judged of an attempt, as a review is handed it: its credit, none while its
 * score is pending or where its scores say none, and every mark of its responses' parts, by
 * response, missed ones among them, which plate's review draws as what it reveals says.
 */
export interface Judged {
  readonly credit: Option.Option<Credit>;
  readonly marks: Readonly<Record<string, readonly PartMark[]>>;
}

/**
 * A mark of a value of no response the item declares of a base type a cell holds: the grade marks
 * a declared response's values alone, so this is a broken contract.
 */
class UndeclaredMark extends Schema.TaggedError<UndeclaredMark>()("UndeclaredMark", {
  variable: Schema.String,
}) {}

/**
 * The base type of a response a mark names, as the item declares it.
 *
 * @param item The item's program.
 * @param variable The response.
 * @returns Its base type, where it declares one a cell holds.
 */
const markedBaseOf = (item: CompiledItem, variable: string): Option.Option<CellBase> => {
  const type = item.declarations.get(variable)?.type;

  return type === undefined || type.cardinality === "record" || !isCellBase(type.base)
    ? Option.none()
    : Option.some(type.base);
};

/**
 * Read what the database judged of an attempt: its credit, the kind of its `AttemptCredit` (the
 * owner's rule), and its `AttemptMark` rows, each mark's cell read as a value of its response's
 * declared base type. Nothing here judges: the write that recorded the attempt graded it.
 *
 * @param item The item's program.
 * @param attempt The attempt's rows.
 * @returns Its credit and its marks; a mark of no declared response dies as
 *   {@link UndeclaredMark}, a cell of another base type than its declaration's as the codec dies.
 */
export const judgedOf = Effect.fnUntraced(function* judgedOf(
  item: CompiledItem,
  attempt: JudgedRows,
) {
  const parts = yield* Effect.all(
    attempt.marks.map((row) =>
      Option.match(markedBaseOf(item, row.variable), {
        onNone: () => Effect.die(UndeclaredMark.make({ variable: row.variable })),
        onSome: (base) =>
          Effect.map(declaredSingleOf(base, row.value), (value): readonly [string, PartMark] => [
            row.variable,
            { copies: row.copies, mark: row.mark, place: Number(row.place), value },
          ]),
      }),
    ),
  );
  const byResponse = new Map<string, PartMark[]>();

  for (const [variable, part] of parts) {
    byResponse.set(variable, [...(byResponse.get(variable) ?? []), part]);
  }

  return {
    credit: Option.map(Option.fromUndefinedOr(attempt.credit[0]), ({ kind }) => kind),
    marks: Object.fromEntries(byResponse),
  } satisfies Judged;
});

/**
 * What a page is shown by that has no record: the item as it reads with none, its template content
 * withheld, and no feedback, which only a record's outcomes could show.
 */
const unrecorded: Showing = { record: Option.none(), showFeedback: false };

/**
 * Give what an item session's page is shown by while the child answers it, and in its solution:
 * the record the attempt starts from, whose outcomes show its feedback, a hint's among them, where
 * the session's feedback shows ({@link feedbackShows}: while it is open, and once it closed under
 * show-feedback true), and else the record with no feedback, so the page the child answers, the
 * entries it starts from and the responses it posts all read the same.
 *
 * @param facts The item session's control and state.
 * @param record The database's record.
 * @returns What the page is shown by.
 */
export const showingOf = (facts: SessionFacts, record: ItemRecord): Showing =>
  feedbackShows(facts)
    ? { record, showFeedback: true }
    : { record: Option.some(record), showFeedback: false };

/**
 * Lay values over an attempt's start: each response the start holds, at the value given where one
 * is, else at its start, so the result names exactly the responses the page posts.
 *
 * @param start The attempt's start.
 * @param values The values laid over it, by identifier.
 * @returns The responses.
 */
const laidOver = (start: Responses, values: Responses): Responses =>
  Object.fromEntries(
    Object.entries(start).map(([identifier, value]) => [
      identifier,
      (Object.hasOwn(values, identifier) ? values[identifier] : undefined) ?? value,
    ]),
  );

/**
 * Give the responses an attempt's islands start from, plate's `startingResponses` under the record
 * the attempt starts from (spec reading `response-default`): every response the page shows at its
 * start, a Choice and an End Attempt empty whatever their default, every other island at its
 * response's default, the record's own where template processing set one, else its declaration's,
 * so a slider with a default shows it and the answer posts it until the child changes it; and every
 * End Attempt response of the item at `false`, the one whose press ends the attempt posting `true`.
 * Every attempt starts so, as a reload does: no draft is kept, and an End Attempt's press, a
 * hint's, is how its attempt ended, no response to carry into the next. A host starts its
 * `<Responses>` from plate's `heldOf` of these. The page shows them under the session's control
 * ({@link showingOf}), as {@link answeringOf} shows the item, so the responses it starts from are
 * those it shows.
 *
 * @param served The session's item.
 * @param record The database's record the attempt starts from.
 * @returns The responses.
 */
export const startingOf = (served: SessionItem, record: ItemRecord): Responses =>
  startingResponses(served.item, showingOf(served, record));

/**
 * Give the responses an attempt resumes from: a save's values laid over its start
 * ({@link startingOf}), so a default the child cleared stays cleared, and a response the save does
 * not hold, one the page shows only now, starts as a fresh attempt's does.
 *
 * @param served The session's item.
 * @param record The database's record the attempt starts from.
 * @param saved The save's responses, the database's ({@link savedResponsesOf}).
 * @returns The responses.
 */
export const resumedOf = (served: SessionItem, record: ItemRecord, saved: Responses): Responses =>
  laidOver(startingOf(served, record), saved);

/**
 * Give the responses that answer the item rightly, plate's `solution` under the record's correct
 * responses in force, those its template processing set among them, laid over the attempt's start
 * ({@link startingOf}): a response with no correct response stays at its start. Ungated: what a
 * staff page fills an item with, whatever the session's review shows (an application's admin
 * preview and lab, behind its own admin gate); a candidate's page reads {@link correctOf}, this
 * same value gated by the review rule.
 *
 * @param served The session's item.
 * @param record The database's record of the item session.
 * @returns The responses.
 */
export const staffCorrectOf = (served: SessionItem, record: ItemRecord): Responses =>
  laidOver(startingOf(served, record), solution(served.item, record));

/**
 * Give the item in plate's solution mode, as `record` shows it under the session's control
 * ({@link showingOf}): every interaction as server markup showing the item's correct responses in
 * force, the record's, those its template processing set among them, and its template values.
 * Ungated, as {@link staffCorrectOf} is; a candidate's page reads {@link solutionOf}.
 *
 * @param served The session's item.
 * @param record The database's record of the item session.
 * @returns `<Item>`'s props.
 */
export const staffSolutionOf = (served: SessionItem, record: ItemRecord): SessionProps => ({
  ...served,
  ...showingOf(served, record),
  mode: "solution",
  values: solution(served.item, record),
});

/**
 * A staff value as a candidate's page may have it: the value, only where the session's solution
 * shows ({@link solutionShows}), so no host can hand a candidate what the rule withholds: none
 * before the session closed, none under show-solution false, and none for a member of a
 * simultaneous part while its test is taken. The one difference between a candidate's solution and
 * a staff page's.
 *
 * @param served The session's item.
 * @param staff The staff value.
 * @returns The value where the review shows the solution, else none.
 */
const whereSolutionShows = <A>(served: SessionItem, staff: () => A): Option.Option<A> =>
  solutionShows(served) ? Option.some(staff()) : Option.none();

/**
 * Give a candidate the responses that answer the item rightly: {@link staffCorrectOf}, only where
 * the session's solution shows.
 *
 * @param served The session's item.
 * @param record The database's record of the item session.
 * @returns The responses, or none where the session's solution does not show.
 */
export const correctOf = (served: SessionItem, record: ItemRecord): Option.Option<Responses> =>
  whereSolutionShows(served, () => staffCorrectOf(served, record));

/**
 * Give a candidate the item in plate's solution mode: {@link staffSolutionOf}, only where the
 * session's solution shows.
 *
 * @param served The session's item.
 * @param record The database's record of the item session.
 * @returns `<Item>`'s props, or none where the session's solution does not show.
 */
export const solutionOf = (served: SessionItem, record: ItemRecord): Option.Option<SessionProps> =>
  whereSolutionShows(served, () => staffSolutionOf(served, record));

/**
 * Tell whether the item asks the child nothing: no interaction it shows writes a response, as a
 * lesson that is a video and its text has none, so the child only reads or watches it and goes on.
 *
 * @param served The served item.
 * @returns Whether it shows no response.
 */
export const asksNothing = ({ item }: ServedItem): boolean =>
  shownResponses(item, unrecorded).length === 0;

/**
 * Give the item in plate's answering mode, as `record` shows it under the session's control
 * ({@link showingOf}): each interaction its island, holding no correct response, which reads and
 * writes the responses the host's `<Responses>` holds, each Portable Custom Interaction run by
 * the host facts `pciFactsOf` gives for the item's rows, and, where the session reads aloud
 * (`supportsOf`), each said part's read-aloud control playing its recording at the address
 * {@link speechOf} writes from the item's read, which only this mode draws; a session that does
 * not read aloud is given no address ({@link unspoken}). Only this mode reads the PCI facts:
 * plate's review and solution show a PCI's response as text, with no frame, so neither a review nor
 * a solution reads a configuration file.
 *
 * @param served The session's item.
 * @param rows The item's read.
 * @param record The database's record the next attempt starts from: the item session's start record
 *   before the first, else its record of the last attempt, whose outcomes show its feedback, a
 *   hint's among them, between attempts.
 * @param host The application's addresses.
 * @returns `<Item>`'s props, with the session's state.
 */
export const answeringOf = Effect.fn("qti.item.answering")(function* answeringOf(
  served: SessionItem,
  rows: ItemRows,
  record: ItemRecord,
  host: Host,
) {
  const facts = yield* pciFactsOf(host, served.item, rows);

  return {
    ...served,
    ...showingOf(served, record),
    host: {
      ...facts,
      speech: Option.isSome(served.supports.readAloud)
        ? speechOf(
            host,
            [rows, ...rows.stimuli],
            [served.item.said, ...served.stimuli.map(({ said }) => said)],
          )
        : unspoken,
    },
    mode: "answering",
  } satisfies SessionProps;
});

/**
 * Give how the attempt a review shows did, as plate's review is handed it, from what the database
 * judged of it: where the review shows marks, its credit, which the review's verdict says; and
 * every mark of its responses' parts, revealing the solution where the review shows it, each
 * interaction marked right, wrong or missed, and else, where it shows marks, the candidate's own
 * answers alone, right or wrong, never a right answer they did not give (Bjorn, 2026-11-18). Plate
 * draws of the marks what the reveal says, so the missed marks are handed in either case. A review
 * that shows neither carries no credit and marks nothing; the item's feedback is no part of it
 * ({@link reviewOf}).
 *
 * @param shows What the review shows.
 * @param judged What the database judged of the attempt.
 * @returns What `<Item>` is handed as `graded`.
 */
const gradedOf = (shows: ReviewShows, judged: Judged): Graded => {
  const credit = shows.marks ? judged.credit : Option.none();
  const marks: Option.Option<NonNullable<Graded["marks"]>> = shows.solution
    ? Option.some({ parts: judged.marks, reveals: "solution" })
    : Option.map(Option.liftPredicate(shows.marks, Boolean), () => ({
        parts: judged.marks,
        reveals: "own" as const,
      }));

  return {
    ...Option.match(credit, { onNone: () => ({}), onSome: (kind) => ({ credit: kind }) }),
    ...Option.match(marks, { onNone: () => ({}), onSome: (marked) => ({ marks: marked }) }),
  };
};

/**
 * Give the item as the child answered it, in plate's review mode, as the item session's control and
 * its state after the attempt show it ({@link reviewShowsOf}), none where they serve no review,
 * a session closed under allow-review false: every interaction as server markup
 * showing the responses the attempt ended with, the database's record of it, as plate's `restore`
 * shows each, through its interaction's own reading of a stored value, with what the database
 * judged of it where the review shows marks or the solution ({@link gradedOf}). Where the review
 * shows feedback, the item's feedback follows the outcomes the database's response processing set.
 * Where it hides it, no feedback shows (plate's `showFeedback` `false`), and the item as `begun`,
 * its record before the first attempt, shows the rest, its template values kept, so nothing says
 * how the answer did; the marks and the verdict, where it shows them, are the review's own.
 *
 * @param served The served item.
 * @param records The item session's records.
 * @param records.begun Its record before the first attempt.
 * @param records.after The database's record of the reviewed attempt ({@link recordAfterOf}).
 * @param judged What the database judged of the attempt ({@link judgedOf}).
 * @param facts The item session's control and its state after the attempt, as the write that
 *   recorded it reads them back ({@link sessionFactsOf}).
 * @returns `<Item>`'s props, with the session's state and what the review shows, or none where the
 *   session serves no review.
 * @see QTI 3.0.1 information model 7.19.2: "feedback is not shown. This includes both Modal Feedback and Integrated
 *   Feedback even if the candidate has access to the review state"; 7.19.3: its absence "is defined to be the version
 *   of the qti-item-body displayed to the candidate at the start of each attempt".
 */
export const reviewOf = (
  served: ServedItem,
  records: { readonly after: ItemRecord; readonly begun: ItemRecord },
  judged: Judged,
  facts: SessionFacts,
): Option.Option<Review> =>
  Option.map(reviewShowsOf(facts), (shows): Review => ({
    ...served,
    graded: gradedOf(shows, judged),
    mode: "review",
    ...(shows.feedback
      ? { record: records.after, showFeedback: true }
      : { record: Option.some(records.begun), showFeedback: false }),
    session: facts.session,
    shows,
    values: restore(served.item, records.after).values,
  }));
