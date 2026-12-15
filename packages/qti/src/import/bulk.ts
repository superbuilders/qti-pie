/**
 * A bulk load: many packages imported in phases (design T; metis's and QTI-service's weekend
 * runbook), the one driver of every published write a load runs, pantry's own insert writes and a
 * level's above them (Timeback's `load*Published` on its loader login) alike, through the import's
 * seam (`ImportCalls` of `#qti/import/package.ts`), so the phases, the statistics, the split of
 * a batch its call refuses as too large, the names and the resume are one implementation.
 *
 * - **Phases.** Stimuli, then items, then tests, each phase's batches committed by every writer
 *   before the next starts, since a test's `qti-package:` members name items stored before it.
 * - **Statistics.** Refreshed by the caller's refresh ({@link Refreshes}), early in each phase, once
 *   its writers have committed the caller's number of packages, and again once every writer of the
 *   phase has joined. grizzle Next has no `vacuumAnalyze` (its deploy verbs are its command
 *   line's), so the refresh is the caller's, as the installation's owner.
 * - **Names.** Every package is stored under the name its content gives it, and a refusal names a
 *   document by its caller's label (`Loaded.label`), so a load re-run after a crash names each
 *   document as before, and each package it stored already is `unchanged`.
 * - **Split.** A batch whose call grizzle refuses as past its transaction's share of the lock table
 *   (`R.OverShare`, its program's footprint against `max_locks_per_transaction`, before anything is
 *   sent) is written in halves, never restating the bound.
 * - **Admission.** On a pool of worker threads (`#qti/import/pool.ts`) each phase starts for itself,
 *   a worker per CPU the loader's process may run on as far as the process's heap holds them beside
 *   the phase's largest document, a lane's next batch while its current one is written: a loader on
 *   this host is bound by its own CPU, not by the database (BULK-LOAD).
 * - **Bounds.** Every batch, once it is admitted and before its write, is held to the bytes its call
 *   sends (its canonical texts, as the rate is measured) against what its login's sla carries at
 *   the measured rate and the wire's (`BatchPastBound`). Its locks are grizzle's own: each call is
 *   admitted by its program's lock footprint before it is sent (`R.OverShare`, the split above).
 * - **Refusals.** A document admission or the database refuses is recorded as its own refusal, its
 *   name, phase and cause, and the phase goes on with every other document; the phase's gate then
 *   requires none refused, so the load stops before the next phase with every refusal of this one
 *   named (QTI-service, 2026-12-11). A document stored already is stored again as an exact no-op
 *   (`unchanged`), so a load re-run over the refused names alone, once each is fixed, is safe.
 *
 * @module
 */
import { Array as Arr, Effect, Fiber, Option, Ref, Schema } from "effect";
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
 * its input's codec refuses (`InputRefused`), and a call whose rows take more of the lock table
 * than its transaction's share (`OverShare`), refused before anything is sent. Every other kind
 * (the connection, the session, the server, a commit left unknown) is the run's, and ends the load.
 */
const documentKinds = ["InputRefused", "OverShare"] as const;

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
 * The bounds a batch is held to before its write: the bytes its login's sla carries (`slaBytes`).
 */
const bounds = ["slaBytes"] as const;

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
 * - `sla`, the login's served sla; `rate`, the bytes a millisecond of the server's time ingests,
 *   measured; and `wireBytesPerMs`, the bytes a millisecond of the wire carries, declared. A call
 *   of b bytes takes the server b / rate and the wire b / wireBytesPerMs, and its sla is twice the
 *   one plus the other, so a batch's bytes are at most sla / (2 / rate + 1 / wireBytesPerMs);
 * - `inputBytesOf`, the bytes an admitted batch's call sends, in the unit the rate is measured in:
 *   the UTF-8 bytes of every text the call sends, its documents' canonical texts
 *   ({@link contentBytesOf}) and every text the write's own level adds.
 */
export interface CallLimits<P extends Loaded = Loaded> {
  readonly inputBytesOf: (admitted: Arr.NonEmptyReadonlyArray<Admitted<P>>) => number;
  readonly rate: number;
  readonly sla: { readonly millis: number };
  readonly wireBytesPerMs: number;
}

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
 * A load's two statistics refreshes, by phase: `early`, while the phase's lanes still insert, which
 * corrects the planner's counts and must leave pages still being filled alone; and `end`, once
 * every lane has joined (the last of them the load's final refresh), which may also vacuum and
 * freeze the phase's settled tables: the caller's, as the installation's owner, since grizzle Next
 * states no refresh.
 */
export interface Refreshes<E, R> {
  readonly early: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>;
  readonly end: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>;
}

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

          if (error._tag === "InputRefused") {
            return Effect.succeed({
              _tag: "Rejected",
              rejected: new DocumentRejected({
                detail: `${error.fault.path.join(".")}: ${error.fault.fault}`,
                kind: error._tag,
              }),
            });
          }

          if (error._tag === "OverShare") {
            return Effect.succeed({
              _tag: "Rejected",
              rejected: new DocumentRejected({
                detail: `its call takes ${String(error.taking)} lock-table entries, past its transaction's share of ${String(error.share)}`,
                kind: error._tag,
              }),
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
 * refreshing the statistics once when the phase's committed packages reach `earlyAfter` (`early`,
 * the phase's own count and flag).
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
 * phase's committed packages to `earlyAfter`, and again once every lane has joined, whether the
 * phase refused documents or failed, so no committed row is left to plans over empty statistics;
 * then the next phase, only where this one refused none. A phase with no batch refreshes nothing.
 *
 * @param calls - The calls of the write the load drives: pantry's insert writes
 *   (`importCallsOf`), or a level's that unions its own rows with the batch's.
 * @param phases - The load's phases, every document's entries under its caller's name.
 * @param earlyAfter - The packages a phase commits before its early refresh.
 * @param refresh - The early and the end refresh, by phase, the caller's as the installation's
 *   owner ({@link Refreshes}).
 * @param limits - What bounds one call of the write ({@link CallLimits}), against which each
 *   admitted batch's bytes are held before its write.
 * @returns What each batch did with the documents it stored, phase by phase, lane by lane. Fails
 *   with `BatchPastBound` where an admitted batch's bytes are past its call's bound, before its
 *   write. Otherwise fails with `PhaseRefused`, naming every document the first phase that refused
 *   any refused, once every other document of it is written and its statistics are refreshed;
 *   with a write's error other than a refusal or a document's own rejection; or with the refresh's
 *   own error.
 */
export const bulkLoad = <P extends Loaded, E, R, C>(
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
