/**
 * Admission's memory (`#pantry/test/admission.ts`): one process admits any number of packages
 * within one heap. Its imports in flight hold their packages read, shredded and built into rows,
 * so a process that admitted one package for each CPU at once held its CPUs' count of the largest
 * packages, and the admission run (`scripts/admit.ts import`) ran out of a 4 GiB heap on a roster
 * of forms that a smaller machine, or a smaller roster, admitted. Admission now reserves each
 * package's memory before it reads it, against half the heap its process has, so the bound is
 * the heap whatever the roster and the machine.
 *
 * Each case runs the admission in a fresh Node process whose heap is {@link heapMegabytes}, over
 * {@link packages} and then four times as many multi-document packages of the same size, each
 * write held back {@link held} before it runs so every import that admission lets in at once is
 * in flight together, as the database's own contention holds them in a real run. A process that
 * lets one import in for each CPU holds them all at once and runs out of heap at the larger
 * roster; the process must admit both rosters whole, within the same heap. The oracle is V8's own
 * limit (`--max-old-space-size`): a process past it ends, and the peak heap the child saw is
 * reported beside its verdicts.
 *
 * Measured on metis-box (2026-12-10, lane ADMIT-STREAM), 64 CPUs: with one import let in for each
 * CPU, the child's heap peaked at 219 MiB over 4 forms and ran out ("Ineffective mark-compacts near
 * heap limit") over 16; with each package's memory reserved, it peaked at 215 and 244 MiB.
 *
 * The packages' documents are pantry's own processing fixtures (`fixtures/processing/valid/`),
 * each under an identifier of its own, so each package is a form of {@link documents} items, about
 * the XML of a real form.
 *
 * @module
 */
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, Layer, Option, Result, Schema, Stream } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { FileDatabase } from "#pantry/db/connection.ts";
import { writePackageOf } from "#pantry/package/admission.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The smaller roster's packages; the larger roster is four times as many.
 */
const packages = 4;

/**
 * The documents of each package.
 */
const documents = 48;

/**
 * The child's heap, in MiB: room for its modules, its connections and the packages its admission
 * lets in, and too little for one package for each of the larger roster's.
 */
const heapMegabytes = 256;

/**
 * How long each write waits before it runs, so every import admission lets in at once reaches its
 * write before any ends: the overlap a contended database makes. A machine too slow to read and
 * shred a package within it only lets fewer overlap, which no admission's verdict rests on.
 */
const held = "3 seconds";

/**
 * The package's folder, where `#pantry/*` resolves.
 */
const packageRoot = path.resolve(import.meta.dirname, "..", "..");

/**
 * The fixtures each package's documents are made from, items that name no file of their package.
 */
const fixtures = path.join(import.meta.dirname, "fixtures", "processing", "valid");

/**
 * The child's program: admit every package of its roster through `admitPackage`, one for each CPU
 * at once as the admission run does, each write held back, while sampling its heap; then print the
 * verdicts' counts, the peak heap and the heap's limit.
 */
const program = `
import { availableParallelism } from "node:os";
import { getHeapStatistics } from "node:v8";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Effect, Layer, Option, Stream } from "effect";
import { FileDatabase } from "#pantry/db/connection.ts";
import { ImportLive, uploaderDb } from "#pantry/db/layer.ts";
import { localMediaStore } from "#pantry/package/media.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { admitPackage } from "#pantry/test/admission.ts";
import { bounded } from "#pantry/test/deadline.ts";

let peak = 0;
const sampling = setInterval(() => {
  peak = Math.max(peak, process.memoryUsage().heapUsed);
}, 1);
const { database, held, roster } = JSON.parse(process.env.QTI_PIE_ADMISSION_RUN);
const admitted = Effect.gen(function* admitted() {
  const db = yield* uploaderDb;
  const member = db.workload.insertWrite;
  const workload = {
    ...db.workload,
    insertWrite: { ...member, once: (input) => Effect.andThen(Effect.sleep(held), member.once(input)) },
  };

  return yield* Stream.fromIterable(roster).pipe(
    Stream.mapEffect(([folder, name]) => admitPackage(workload, folder, StoredName.make(name)).pipe(bounded), {
      concurrency: availableParallelism(),
      unordered: true,
    }),
    Stream.runFold(
      () => ({ Admitted: 0, Refused: 0, Unjudged: 0 }),
      (counts, verdict) => ({ ...counts, [verdict._tag]: counts[verdict._tag] + 1 }),
    ),
  );
});
const counts = await Effect.runPromise(
  admitted.pipe(
    Effect.provide(localMediaStore.pipe(Layer.provideMerge(ImportLive), Layer.provideMerge(NodeServices.layer))),
    Effect.provideService(FileDatabase, Option.some(database)),
  ),
);
clearInterval(sampling);
console.log(JSON.stringify({ counts, limit: getHeapStatistics().heap_size_limit, peak }));
`;

/**
 * What the child prints.
 */
const Report = Schema.fromJsonString(
  Schema.Struct({
    counts: Schema.Struct({
      Admitted: Schema.Number,
      Refused: Schema.Number,
      Unjudged: Schema.Number,
    }),
    limit: Schema.Number,
    peak: Schema.Number,
  }),
);

/**
 * One package's documents: {@link documents} of the fixtures in turn, each under an identifier of
 * its own, at a path of its own.
 *
 * @returns The documents.
 */
const formDocuments = Effect.gen(function* formDocuments() {
  const fs = yield* FileSystem.FileSystem;
  const items = yield* Effect.forEach(["response-mapped.xml", "template.xml"], (file) =>
    fs.readFileString(path.join(fixtures, file)),
  );

  return Arr.makeBy(documents, (index) => ({
    at: `items/item-${String(index)}.xml`,
    bytes: new TextEncoder().encode(
      (items[index % items.length] ?? "").replace(
        ' identifier="',
        ` identifier="form-${String(index)}-`,
      ),
    ),
    folder: Option.some(fixtures),
  }));
});

/**
 * Admit a roster in a fresh process of {@link heapMegabytes} of heap.
 *
 * @param database The file's database.
 * @param roster Each package's folder and the name it is imported under.
 * @returns What the child printed, or its exit code and standard error where it did not end well.
 */
const admittedApart = (database: string, roster: readonly (readonly [string, string])[]) =>
  Effect.scoped(
    Effect.gen(function* admitsApart() {
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
      const handle = yield* spawner.spawn(
        ChildProcess.make(
          process.execPath,
          [
            `--max-old-space-size=${String(heapMegabytes)}`,
            "--input-type=module",
            "--eval",
            program,
          ],
          {
            cwd: packageRoot,
            env: { QTI_PIE_ADMISSION_RUN: JSON.stringify({ database, held, roster }) },
            extendEnv: true,
            stdin: "ignore",
          },
        ),
      );
      const { code, stderr, stdout } = yield* Effect.all(
        {
          code: Effect.result(handle.exitCode),
          stderr: Stream.mkString(Stream.decodeText(handle.stderr)),
          stdout: Stream.mkString(Stream.decodeText(handle.stdout)),
        },
        { concurrency: "unbounded" },
      );

      assert.isTrue(
        Result.isSuccess(code) && code.success === 0,
        `admitting ${String(roster.length)} forms in a ${String(heapMegabytes)} MiB heap did not end well (${Result.isSuccess(code) ? `code ${String(code.success)}` : "killed"}): ${stderr.slice(-1500)}`,
      );

      return yield* Schema.decodeUnknownEffect(Report)(stdout.trim());
    }),
  );

/**
 * Write `count` forms, admit them in a fresh process of {@link heapMegabytes} of heap, and hold
 * that every one is admitted and the process ended within its heap.
 *
 * @param count The forms.
 * @returns Nothing; fails the test where the process ran out of heap or a form was not admitted.
 */
const admitsWithinOneHeap = (count: number) =>
  Effect.scoped(
    Effect.gen(function* withinOneHeap() {
      const database = yield* Effect.fromOption(yield* FileDatabase);
      const scratch = yield* scratchDirectory("admission-memory-");
      const form = yield* formDocuments;
      const roster = Array.from(
        { length: count },
        (_, index) =>
          [
            path.join(scratch, `form-${String(index)}`),
            `admission-${String(count)}-${String(index)}`,
          ] as const,
      );

      yield* Effect.forEach(roster, ([folder]) => writePackageOf(folder, form), { discard: true });

      const report = yield* admittedApart(database, roster);

      assert.deepStrictEqual(
        report.counts,
        { Admitted: count, Refused: 0, Unjudged: 0 },
        `admitting ${String(count)} forms`,
      );
      assert.isAtMost(report.peak, report.limit, `admitting ${String(count)} forms`);
    }),
  );

layer(fileDatabaseOf("admission").pipe(Layer.provideMerge(NodeServices.layer)), {
  excludeTestServices: true,
})("admission's memory", (it) => {
  it.effect(
    `admits ${String(packages)} forms of ${String(documents)} items in a ${String(heapMegabytes)} MiB heap`,
    () => admitsWithinOneHeap(packages),
  );
  it.effect(`admits four times as many, ${String(packages * 4)}, in the same heap`, () =>
    admitsWithinOneHeap(packages * 4),
  );
});
