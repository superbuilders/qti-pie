/**
 * A bulk load: many packages imported in phases (design T; metis's and QTI-service's weekend
 * runbook), the one driver of every published write a load runs, pantry's own insert writes and a
 * level's above them (Timeback's `load*Published` on its loader login) alike, through the import's
 * seam (`ImportCalls` of `#qti/import/package.ts`), so the phases, the statistics, the split of
 * a batch the transport refuses as too large, the names and the resume are one implementation.
 *
 * - **Phases.** Stimuli, then items, then tests, each phase's batches committed by every writer
 *   before the next starts, since a test's `qti-package:` members name items stored before it.
 * - **Statistics.** Refreshed by grizzle's typed `vacuumAnalyze` as the installation's owner, early
 *   in each phase, once its writers have committed the caller's number of packages, and again once
 *   every writer of the phase has joined: without them PostgreSQL plans the phase's reads over a
 *   table's empty statistics, which can stick at 0, and PlanetScale plans without advice (grizzle,
 *   e03-6).
 * - **Names.** Every package is stored under the name its content gives it, and a refusal names a
 *   document by its caller's label (`Loaded.label`), so a load re-run after a crash names each
 *   document as before, and each package it stored already is `unchanged`.
 * - **Split.** A batch grizzle's transport refuses as past its bound is written in halves
 *   (`importAdmittedThrough`), never restating the bound.
 * - **Admission.** On a pool of worker threads (`#qti/import/pool.ts`) each phase starts for itself,
 *   a worker per CPU the loader's process may run on as far as the process's heap holds them beside
 *   the phase's largest document, a lane's next batch while its current one is written: a loader on
 *   this host is bound by its own CPU, not by the database (BULK-LOAD).
 * - **Bounds.** Every batch is held to the bounds one call of its write keeps (`BatchPastBound`):
 *   before any SQL of the load, the keys of each bulk unit it borrows (grizzle's `bulkKeys`) and
 *   the lock table's entries, which its documents' count decides; and, once it is admitted and
 *   before its write, the bytes its call sends (its canonical texts, as the rate is measured)
 *   against what its login's sla carries at the measured rate and the wire's. The bind bound is
 *   grizzle's own: a flight past it is refused before any SQL (`InputTooLarge`).
 * - **Refusals.** A document admission or the database refuses is recorded as its own refusal, its
 *   name, phase and cause, and the phase goes on with every other document; the phase's gate then
 *   requires none refused, so the load stops before the next phase with every refusal of this one
 *   named (QTI-service, 2026-12-11). A document stored already is stored again as an exact no-op
 *   (`unchanged`), so a load re-run over the refused names alone, once each is fixed, is safe.
 *
 * @module
 */
import type { FileSystem, Path } from "effect";
import type * as g from "@bjornpagen/grizzle/schema";
import * as gDeploy from "@bjornpagen/grizzle/deploy";
import * as gLocks from "@bjornpagen/grizzle/locks";
import { Array as Arr, Config, Effect, Fiber, Option, Ref, Schema } from "effect";
import { importAdmittedThrough, PackagesRefused } from "#qti/import/package.ts";
import { nameHexOf } from "#qti/qti/limits.ts";
import type { Admitted, ImportCalls, Imported, UnrefusedCallError } from "#qti/import/package.ts";
import { admissionPool, reservationOf } from "#qti/import/pool.ts";
import type { Admission, AdmissionPool, Loaded } from "#qti/import/pool.ts";

/**
 * One phase of a load: its writers' lanes, each lane its batches in ascending order of names over
 * a range no other lane holds, each batch at most one call.
 */
export type LoadPhase<P extends Loaded = Loaded> =
  readonly (readonly Arr.NonEmptyReadonlyArray<P>[])[];

/**
 * The phases of a load, in the order they run: the stimuli and the items, which name no other
 * package, then the tests, whose `qti-package:` members name items stored before them.
 */
export interface LoadPhases<P extends Loaded = Loaded> {
  readonly items: LoadPhase<P>;
  readonly stimuli: LoadPhase<P>;
  readonly tests: LoadPhase<P>;
}

/**
 * The phases' names, in the order a load runs them.
 */
const phaseNames = ["stimuli", "items", "tests"] as const;

/**
 * The kinds of a call's error that are facts of the documents it writes, not of the run: a value
 * its codec or bound refuses (`input`, past its size bound among them), a parameter PostgreSQL
 * refuses as it binds it (`paramRejected`), and a fact outside the written world
 * (`outsideWorld`). Every other kind (the connection, the session, the database, the server) is
 * the run's, and ends the load.
 */
const documentKinds = ["input", "outsideWorld", "paramRejected"] as const;

/**
 * A document's write rejected by the database for a fact of its own, a call's error of one of
 * {@link documentKinds} on a call of it alone.
 */
export class DocumentRejected extends Schema.TaggedError<DocumentRejected>()("DocumentRejected", {
  detail: Schema.String,
  kind: Schema.Literals(documentKinds),
}) {
  /**
   * The kind and the database's account, in one sentence.
   */
  override get message(): string {
    return `Its write was rejected (${this.kind}): ${this.detail}`;
  }
}

/**
 * One document a phase refused: its caller's label (`package`), and the refusal, admission's or the
 * database's, or the database's rejection of its write, that names it.
 */
export const DocumentRefusal = Schema.Struct({
  cause: Schema.Union([PackagesRefused, DocumentRejected]),
  package: Schema.String,
});

/**
 * {@link DocumentRefusal}'s type.
 */
export type DocumentRefusal = typeof DocumentRefusal.Type;

/**
 * A refused document's cause in words, naming the packages a refusal names where they are not the
 * document alone (a referent its item refs name, say).
 *
 * @param pkg - The refused document.
 * @param cause - Its cause.
 * @returns The text.
 */
const causeText = (pkg: string, cause: DocumentRefusal["cause"]): string => {
  if (cause._tag === "DocumentRejected") {
    return cause.message;
  }

  return cause.packages.length === 1 && cause.packages[0] === pkg
    ? cause.refusal.message
    : `${cause.refusal.message} (the refusal names ${cause.packages.join(", ")})`;
};

/**
 * A phase that refused documents: every other document of the phase was written, and the load
 * stopped before the next phase. Fix each document named and load those names again; a document
 * the load stored already is `unchanged`.
 */
export class PhaseRefused extends Schema.TaggedError<PhaseRefused>()("PhaseRefused", {
  phase: Schema.Literals(phaseNames),
  refused: Schema.NonEmptyArray(DocumentRefusal),
}) {
  /**
   * The phase and each refused document with its refusal.
   */
  override get message(): string {
    return `The ${this.phase} phase refused ${this.refused.length} document(s), so the load stopped before the next phase: ${this.refused
      .map(({ cause, package: pkg }) => `${pkg}: ${causeText(pkg, cause)}`)
      .join(
        "; ",
      )}. Fix each and load the refused names again; every document stored already is unchanged.`;
  }
}

/**
 * The bounds a batch is held to before any SQL: the keys of each bulk unit one call borrows
 * (`bulkKeys`), the bytes its login's sla carries (`slaBytes`), and the documents the lock table
 * holds the locks of (`locks`).
 */
const bounds = ["bulkKeys", "slaBytes", "locks"] as const;

/**
 * A batch past a bound one call of its write keeps, refused before any SQL: which bound, in which
 * unit, what the batch measures and the bound's limit, and the batch's first and last documents.
 * Write the batch in smaller batches.
 */
export class BatchPastBound extends Schema.TaggedError<BatchPastBound>()("BatchPastBound", {
  bound: Schema.Literals(bounds),
  first: Schema.String,
  last: Schema.String,
  limit: Schema.Number,
  measured: Schema.Number,
  unit: Schema.String,
}) {
  /**
   * The batch, the bound and the repair, in one sentence.
   */
  override get message(): string {
    return `The batch from ${this.first} to ${this.last} is past its ${this.bound} bound: ${this.measured} ${this.unit} against ${this.limit}. Load it in smaller batches.`;
  }
}

/**
 * What bounds one call of a load's write, as its caller knows them from its login and its
 * measures (Timeback's `timebackLoaderLimitsOf` builds its loader's from the served login):
 *
 * - `locks`, the write member's `locks` (its handle's, `CallLocks`): the entries its transaction
 *   holds beside its borrows (`reserve`, its served file's) and the bulk units it borrows;
 * - `locksPerDocument`, the lock table's entries each document of a call takes beside the reserve,
 *   its keys of every unit; `bulkKeysPerDocument`, its keys of each bulk unit among them;
 * - `sla`, the login's served sla; `rate`, the bytes a millisecond of the server's time ingests,
 *   measured; and `wireBytesPerMs`, the bytes a millisecond of the wire carries, declared. A call
 *   of b bytes takes the server b / rate and the wire b / wireBytesPerMs, and its sla is twice the
 *   one plus the other, so a batch's bytes are at most sla / (2 / rate + 1 / wireBytesPerMs);
 * - `inputBytesOf`, the bytes an admitted batch's call sends, in the unit the rate is measured in:
 *   the UTF-8 bytes of every text the call sends, its documents' canonical texts
 *   ({@link contentBytesOf}) and every text the write's own level adds.
 */
export interface CallLimits<P extends Loaded = Loaded> {
  readonly bulkKeysPerDocument: number;
  readonly inputBytesOf: (admitted: Arr.NonEmptyReadonlyArray<Admitted<P>>) => number;
  readonly locks: gLocks.CallLocks;
  readonly locksPerDocument: number;
  readonly rate: number;
  readonly sla: { readonly millis: number };
  readonly wireBytesPerMs: number;
}

/**
 * The server's `max_locks_per_transaction`, which the load's lock bounds are taken against: a
 * required setting, `QTI_PIE_LOAD_MAX_LOCKS`, the server's own value (the PlanetScale stack
 * derives it; `SHOW max_locks_per_transaction` reads it), never a number of the code's.
 */
export const maxLocksSetting = Config.Int("QTI_PIE_LOAD_MAX_LOCKS");

/**
 * The UTF-8 bytes of an admitted batch's canonical texts, every `Content` text its programs write:
 * what a call of pantry's own writes sends of its documents, and the part of a level's call that is
 * its documents'.
 *
 * @param admitted - The batch's programs.
 * @returns Their texts' bytes.
 */
export const contentBytesOf = <P extends Loaded>(admitted: readonly Admitted<P>[]): number => {
  const encoder = new TextEncoder();

  return admitted.reduce(
    (sum, { program }) =>
      program.insert.Content.reduce((part, row) => part + encoder.encode(row.text).length, sum),
    0,
  );
};

/**
 * The first bound its documents' count puts a batch past, or none: its keys of each bulk unit
 * against grizzle's `bulkKeys` at its other keys, then its documents against the lock table's
 * entries, `max_locks_per_transaction` less the reserve and each bulk unit's own lock, a document
 * taking `locksPerDocument`.
 *
 * @param limits - The write's limits.
 * @param maxLocks - The server's `max_locks_per_transaction`.
 * @param batch - The batch.
 * @returns The bound it is past, or none.
 */
export const documentBoundOf = <P extends Loaded>(
  limits: CallLimits<P>,
  maxLocks: number,
  batch: Arr.NonEmptyReadonlyArray<Loaded>,
): Option.Option<BatchPastBound> => {
  const ends = { first: batch[0].label, last: Arr.lastNonEmpty(batch).label };
  const documents = batch.length;
  const units = limits.locks.bulk.length;
  const keys = documents * limits.bulkKeysPerDocument;
  const plainKeys = documents * (limits.locksPerDocument - units * limits.bulkKeysPerDocument);
  const escalating = [...gLocks.bulkKeys(limits.locks, maxLocks, plainKeys)].find(
    ([, most]) => keys > most,
  );
  if (escalating !== undefined) {
    const [unit, most] = escalating;

    return Option.some(
      new BatchPastBound({
        ...ends,
        bound: "bulkKeys",
        limit: most,
        measured: keys,
        unit: `keys of ${unit}`,
      }),
    );
  }

  const lockable = Math.floor((maxLocks - limits.locks.reserve - units) / limits.locksPerDocument);

  return documents > lockable
    ? Option.some(
        new BatchPastBound({
          ...ends,
          bound: "locks",
          limit: lockable,
          measured: documents,
          unit: "documents",
        }),
      )
    : Option.none();
};

/**
 * Whether an admitted batch's call sends more bytes than its login's sla carries, before its write:
 * its `inputBytesOf` against sla / (2 / rate + 1 / wireBytesPerMs).
 *
 * @param limits - The write's limits.
 * @param admitted - The batch's programs.
 * @returns The bound it is past, or none.
 */
export const bytesBoundOf = <P extends Loaded>(
  limits: CallLimits<P>,
  admitted: Arr.NonEmptyReadonlyArray<Admitted<P>>,
): Option.Option<BatchPastBound> => {
  const bytes = limits.inputBytesOf(admitted);
  const slaBytes = Math.floor(limits.sla.millis / (2 / limits.rate + 1 / limits.wireBytesPerMs));

  return bytes > slaBytes
    ? Option.some(
        new BatchPastBound({
          bound: "slaBytes",
          first: admitted[0].source.label,
          last: Arr.lastNonEmpty(admitted).source.label,
          limit: slaBytes,
          measured: bytes,
          unit: "bytes",
        }),
      )
    : Option.none();
};

/**
 * Hold every batch of a load to the bounds its documents' count decides, before any SQL of the
 * load ({@link documentBoundOf}).
 *
 * @param limits - The write's limits.
 * @param maxLocks - The server's `max_locks_per_transaction`.
 * @param phases - The load's phases.
 * @returns Nothing. Fails with the first batch's `BatchPastBound`, in the phases' order.
 */
export const boundedPhases = <P extends Loaded>(
  limits: CallLimits<P>,
  maxLocks: number,
  phases: LoadPhases<P>,
): Effect.Effect<void, BatchPastBound> =>
  Effect.forEach(
    phaseNames.flatMap((phase) => phases[phase].flat()),
    (batch) =>
      Option.match(documentBoundOf(limits, maxLocks, batch), {
        onNone: () => Effect.void,
        onSome: Effect.fail,
      }),
    { discard: true },
  );

/**
 * How a load refreshes the planner's statistics: grizzle's typed `vacuumAnalyze` of the
 * installation `key` over `deployment` (`@bjornpagen/grizzle/deploy`), which vacuums and
 * ANALYZEs every table (an immutable one frozen too) as the installation's owner, the role that
 * holds MAINTAIN on them (a login's `Db` or pool holds none and is refused 42501, so the type takes
 * a `Deployment`, which no login's handle is), and states any it counted empty of unknown size; and
 * `earlyAfter`, the number of packages a phase's writers commit before its early refresh, the
 * caller's (grizzle: "after the first few thousand").
 */
export interface LoadStatistics {
  readonly deployment: gDeploy.Deployment;
  readonly earlyAfter: number;
  readonly key: g.InstallationKey;
}

/**
 * A load's two statistics refreshes, by phase: `early`, while the phase's lanes still insert, which
 * corrects the planner's counts and must leave pages still being filled alone; and `end`, once
 * every lane has joined (the last of them the load's final refresh), which may also vacuum and
 * freeze the phase's settled tables. Two hooks, so each could take its own grizzle call; both take
 * `vacuumAnalyze`, which grizzle measured safe beside inserting lanes (F-XID, E3).
 */
export interface Refreshes<E, R> {
  readonly early: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>;
  readonly end: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>;
}

/**
 * The statistics refresh a load runs, by phase: grizzle's `vacuumAnalyze` over the load's
 * deployment.
 *
 * @param statistics - How the load refreshes the statistics.
 * @returns The refresh.
 */
const vacuumAnalyzeOf =
  (statistics: LoadStatistics) =>
  (
    phase: keyof LoadPhases,
  ): Effect.Effect<
    void,
    gDeploy.DeploymentError<gDeploy.VacuumAnalyzeReason>,
    FileSystem.FileSystem | Path.Path
  > =>
    gDeploy
      .vacuumAnalyze(statistics.deployment, statistics.key)
      .pipe(
        Effect.asVoid,
        Effect.withSpan("import.bulkLoad.vacuumAnalyze", { attributes: { phase } }),
      );

/**
 * What one call of a part of a batch did: wrote it, or was refused or rejected for a fact of its
 * documents.
 */
type Attempt =
  | { readonly _tag: "Written"; readonly imported: readonly Imported[] }
  | { readonly _tag: "Refused"; readonly refused: PackagesRefused }
  | { readonly _tag: "Rejected"; readonly rejected: DocumentRejected };

/**
 * Write a batch of admitted documents, recording each document the database refuses as its own
 * refusal and writing the rest: a refusal that names one document of the part written drops that
 * one and writes the others again; one that names several, or none of them, writes the part in
 * halves, until each refusal names one document. A rejection of a fact of the documents
 * ({@link documentKinds}) names none, so it halves the part until it is a call of one document,
 * recorded as that document's {@link DocumentRejected}. Any other error of a call is the run's,
 * and fails the lane. A batch nothing refuses is one call, as before.
 *
 * @param calls - The write's calls.
 * @param batch - The admitted documents.
 * @param refuse - Record a document's refusal.
 * @returns What the write did with each document it stored.
 */
const writeAttributing = <P extends Loaded, C>(
  calls: ImportCalls<P, C>,
  batch: Arr.NonEmptyReadonlyArray<Admitted<P>>,
  refuse: (refusal: DocumentRefusal) => Effect.Effect<void>,
) =>
  Effect.gen(function* writeBatch() {
    const written: Imported[] = [];
    const pending: Arr.NonEmptyReadonlyArray<Admitted<P>>[] = [batch];
    for (let part = pending.pop(); part !== undefined; part = pending.pop()) {
      const outcome: Attempt = yield* importAdmittedThrough(calls, part).pipe(
        Effect.map((imported): Attempt => ({ _tag: "Written", imported })),
        Effect.catch((error): Effect.Effect<Attempt, UnrefusedCallError> => {
          if (error._tag === "PackagesRefused") {
            return Effect.succeed({ _tag: "Refused", refused: error });
          }

          if (
            error._tag === "input" ||
            error._tag === "outsideWorld" ||
            error._tag === "paramRejected"
          ) {
            return Effect.succeed({
              _tag: "Rejected",
              rejected: new DocumentRejected({ detail: error.message, kind: error._tag }),
            });
          }

          return Effect.fail(error);
        }),
      );
      if (outcome._tag === "Written") {
        for (const imported of outcome.imported) {
          written.push(imported);
        }

        continue;
      }

      const cause = outcome._tag === "Rejected" ? outcome.rejected : outcome.refused;
      const named =
        cause._tag === "PackagesRefused"
          ? Arr.dedupe(
              part
                .map(({ program }) => nameHexOf(program.package))
                .filter((name) => cause.packages.includes(name)),
            )
          : [];
      const [only] = named;
      const dropped =
        part.length === 1 || named.length !== 1
          ? part.length === 1
            ? part
            : []
          : part.filter(({ program }) => nameHexOf(program.package) === only);
      if (Arr.isReadonlyArrayNonEmpty(dropped)) {
        for (const one of dropped) {
          yield* refuse({ cause, package: one.source.label });
        }

        const rest = part.filter((admitted) => !dropped.includes(admitted));
        if (Arr.isReadonlyArrayNonEmpty(rest)) {
          pending.push(rest);
        }

        continue;
      }

      const [front, back] = Arr.splitAt(part, Math.ceil(part.length / 2));
      for (const half of [back, front]) {
        if (Arr.isReadonlyArrayNonEmpty(half)) {
          pending.push(half);
        }
      }
    }

    return written;
  });

/**
 * Write a lane's batches one after another, admitting each next batch on the pool while the one
 * before it is written, recording each refused document and writing the rest of its batch, and
 * refreshing the statistics once when the phase's committed packages reach
 * `statistics.earlyAfter` (`early`, the phase's own count and flag).
 *
 * @param pool - The admission pool.
 * @param calls - The write's calls.
 * @param lane - The lane's batches, in order.
 * @param early - Refresh the statistics once the phase has committed enough packages.
 * @param refuse - Record a document's refusal.
 * @param limits - The write's limits, against which each admitted batch's bytes are held before
 *   its write ({@link bytesBoundOf}).
 * @returns What each batch did with the documents it stored. Fails with `BatchPastBound` where an
 *   admitted batch's call would send more bytes than its sla carries, before its write.
 */
const laneOf = <P extends Loaded, E, R, C>(
  pool: AdmissionPool,
  calls: ImportCalls<P, C>,
  lane: readonly Arr.NonEmptyReadonlyArray<P>[],
  early: (done: readonly Imported[]) => Effect.Effect<void, E, R>,
  refuse: (refusal: DocumentRefusal) => Effect.Effect<void>,
  limits: CallLimits<P>,
) =>
  Effect.gen(function* writeLane() {
    const done: (readonly Imported[])[] = [];
    const first = lane[0];
    let next: Fiber.Fiber<Arr.NonEmptyReadonlyArray<Admission<P>>> | undefined =
      first === undefined ? undefined : yield* Effect.forkChild(pool.admit(first));
    for (let at = 0; next !== undefined; at += 1) {
      const admissions: Arr.NonEmptyReadonlyArray<Admission<P>> = yield* Fiber.join(next);
      const following = lane[at + 1];
      next = following === undefined ? undefined : yield* Effect.forkChild(pool.admit(following));
      const admitted: Admitted<P>[] = [];
      for (const admission of admissions) {
        if (admission._tag === "Admitted") {
          admitted.push(admission.admitted);
        } else {
          yield* refuse({ cause: admission.refused, package: admission.source.label });
        }
      }

      if (Arr.isReadonlyArrayNonEmpty(admitted)) {
        const past = bytesBoundOf(limits, admitted);
        if (Option.isSome(past)) {
          return yield* past.value;
        }
      }

      const written = Arr.isReadonlyArrayNonEmpty(admitted)
        ? yield* writeAttributing(calls, admitted, refuse)
        : [];
      yield* early(written);
      done.push(written);
    }

    return done;
  });

/**
 * Load documents in phases ({@link LoadPhases}) through a published write's calls: every document
 * admitted on its phase's pool of worker threads, sized by the heap beside the phase's largest
 * document, a lane's next batch while its current one is written; in each phase, its lanes at once
 * and each lane's batches one after another, every document refused recorded as its own refusal and
 * every other one written; the statistics refreshed once early, in the lane whose batch brings the
 * phase's committed packages to `statistics.earlyAfter`, and again once every lane has joined,
 * whether the phase refused documents or failed, so no committed row is left to plans over empty
 * statistics; then the next phase, only where this one refused none. A phase with no batch
 * refreshes nothing.
 *
 * @param calls - The calls of the write the load drives: pantry's insert writes
 *   (`importCallsOf`), or a level's that unions its own rows with the batch's.
 * @param phases - The load's phases, every document's entries under its caller's name.
 * @param statistics - How the load refreshes the planner's statistics.
 * @param limits - What bounds one call of the write ({@link CallLimits}), against which every
 *   batch is held before any SQL, with the server's `max_locks_per_transaction`
 *   ({@link maxLocksSetting}).
 * @returns What each batch did with the documents it stored, phase by phase, lane by lane. Fails
 *   with `BatchPastBound` where a batch is past a bound of its call (before any SQL of the load for
 *   its documents' count, before its own write for its bytes), and with a
 *   missing or malformed `QTI_PIE_LOAD_MAX_LOCKS`, naming it. Otherwise fails
 *   with `PhaseRefused`, naming every document the first phase that refused any refused, once
 *   every other document of it is written and its statistics are refreshed; with a write's error
 *   other than a refusal; or with the refresh's own error.
 */
export const bulkLoad = <P extends Loaded, C>(
  calls: ImportCalls<P, C>,
  phases: LoadPhases<P>,
  statistics: LoadStatistics,
  limits: CallLimits<P>,
) =>
  Effect.gen(function* boundedLoad() {
    yield* boundedPhases(limits, yield* maxLocksSetting, phases);

    return yield* loadRefreshing(
      calls,
      phases,
      statistics.earlyAfter,
      { early: vacuumAnalyzeOf(statistics), end: vacuumAnalyzeOf(statistics) },
      limits,
    );
  });

/**
 * {@link bulkLoad} with its refresh given: the driver itself, which a test of its order drives with
 * a refresh of its own.
 *
 * @param calls - The write's calls.
 * @param phases - The load's phases.
 * @param earlyAfter - The packages a phase commits before its early refresh.
 * @param refresh - The early and the end refresh, by phase.
 * @param limits - The write's limits, against which each admitted batch's bytes are held.
 * @returns What each batch did, as {@link bulkLoad}.
 */
export const loadRefreshing = <P extends Loaded, E, R, C>(
  calls: ImportCalls<P, C>,
  phases: LoadPhases<P>,
  earlyAfter: number,
  refresh: Refreshes<E, R>,
  limits: CallLimits<P>,
) =>
  Effect.forEach(phaseNames, (phase) =>
    Effect.gen(function* loadPhase() {
      const lanes = phases[phase];
      if (lanes.every((lane) => lane.length === 0)) {
        return [];
      }

      const committed = yield* Ref.make(0);
      const refreshed = yield* Ref.make(false);
      const refusals = yield* Ref.make<readonly DocumentRefusal[]>([]);
      const refuse = (refusal: DocumentRefusal) =>
        Ref.update(refusals, (recorded) => [...recorded, refusal]);
      const early = (done: readonly Imported[]) =>
        Effect.gen(function* earlyRefresh() {
          const total = yield* Ref.updateAndGet(committed, (sum) => sum + done.length);
          if (total >= earlyAfter && !(yield* Ref.getAndSet(refreshed, true))) {
            yield* refresh.early(phase);
          }
        });

      const largest = lanes.flat(2).reduce((most, doc) => Math.max(most, reservationOf(doc)), 1);

      return yield* Effect.scoped(
        Effect.flatMap(admissionPool(largest), (pool) =>
          Effect.forEach(lanes, (lane) => laneOf(pool, calls, lane, early, refuse, limits), {
            concurrency: Math.max(1, lanes.length),
          }),
        ),
      ).pipe(
        Effect.matchCauseEffect({
          onFailure: (cause) =>
            Effect.andThen(Effect.ignore(refresh.end(phase)), Effect.failCause(cause)),
          onSuccess: (done) =>
            Effect.andThen(refresh.end(phase), Ref.get(refusals)).pipe(
              Effect.flatMap((refused) =>
                Arr.isReadonlyArrayNonEmpty(refused)
                  ? Effect.fail(new PhaseRefused({ phase, refused }))
                  : Effect.succeed(done),
              ),
            ),
        }),
        Effect.withSpan("import.bulkLoad.phase", { attributes: { phase } }),
      );
    }),
  );
