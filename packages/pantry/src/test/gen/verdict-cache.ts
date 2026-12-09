/**
 * A cache of `xmllint`'s reports on probe batches, under the package's git-ignored `work/`.
 *
 * A batch's report is a pure function of what the validator is and reads: its own account of its
 * version, every pinned XSD the catalog maps, the catalog, the driver schema and the batch. The
 * cache keys each report by the SHA-256 of all of them ({@link verdictKeyText}), so a change to any
 * one is a miss, and a miss runs `xmllint` as an uncached run does. The report is kept as the
 * validator wrote it, not as the oracle read it, so a change to the reader reads the kept report
 * anew. A report names the batch's file and the folder it was written in; the cache keeps it with
 * each read as a placeholder, so a run that writes the same batch under another name, in another
 * scratch folder, reads it back as its own.
 *
 * Each suite keeps its reports in a slot of its own ({@link slotOf}), and a run leaves in
 * its slot only the reports it read or wrote ({@link keepOnly}), so the cache holds one generation:
 * the reports of each slot's latest run. A change to the pins, the validator, the driver or a probe
 * writes new reports, and the old ones leave with the run that wrote the new. A slot belongs to one
 * suite, whose file runs in one worker; two runs of it at once, in two processes over one worktree,
 * may still share it, so a run leaves another's half-written report alone.
 */
import path from "node:path";
import { Effect, FileSystem, Option, Random, Schema } from "effect";
import { Digest } from "effect/crypto";
import { workRoot } from "#pantry/test/scratch.ts";
import { sourcePaths } from "#pantry/vocab/derive/sources.ts";
import type { SourcePath } from "#pantry/vocab/derive/sources.ts";
import { xmllintRun } from "#pantry/xml/oracle.ts";
import type { XmllintReport } from "#pantry/xml/oracle.ts";

/**
 * The folder the cache keeps its slots in.
 */
const verdictCacheRoot = path.join(workRoot, "xmllint-verdicts");

/**
 * The folder one suite keeps its reports in, one file per key.
 *
 * @param suite - The suite, a name of its own among the suites that validate, as
 *   `vocab-derive-models`.
 * @returns The slot's folder.
 */
export const slotOf = (suite: string): string => path.join(verdictCacheRoot, suite);

/**
 * Remove every report of a slot but those of the given keys, so the slot keeps its latest run's
 * reports alone: a report an earlier run kept, under a key this run did not ask for. A report still
 * being written (`*.tmp`, {@link cachedReport}) is left alone, since another run of the suite may
 * be writing it now; one a stopped run left is no kept report, so a read of its key misses.
 *
 * @param slot - The slot's folder; none is a slot with nothing to remove.
 * @param keys - The keys of the batches the run read or wrote.
 * @returns The names of the files it removed.
 */
export const keepOnly = Effect.fn("test.verdictCache.keepOnly")(function* keepOnly(
  slot: string,
  keys: readonly string[],
) {
  const fs = yield* FileSystem.FileSystem;
  const kept = new Set(keys.map((key) => `${key}.json`));
  const none: readonly string[] = [];
  const names = yield* fs.readDirectory(slot).pipe(
    Effect.catchIf(
      (error) => error.reason._tag === "NotFound",
      () => Effect.succeed(none),
    ),
  );
  const stale = names.filter((name) => !name.endsWith(".tmp") && !kept.has(name)).toSorted();

  yield* Effect.forEach(stale, (name) => fs.remove(path.join(slot, name), { force: true }), {
    discard: true,
  });

  return stale;
});

/**
 * Everything a batch's report depends on, each as the run writes or reads it: the validator's
 * account of its version, each pinned XSD's SHA-256 by its path, the catalog's text, the driver
 * schema's text and the batch's text.
 */
interface VerdictInputs {
  readonly batch: string;
  readonly catalog: string;
  readonly driver: string;
  readonly pins: readonly (readonly [SourcePath, string])[];
  readonly xmllint: string;
}

/**
 * Write the text a batch's key digests: the run's arguments, then each input, in a fixed order,
 * as one JSON array, so two inputs that differ anywhere write two texts.
 *
 * @param inputs - What the batch's report depends on.
 * @returns The text.
 */
const verdictKeyText = (inputs: VerdictInputs): string =>
  JSON.stringify([
    "xmllint --nonet --noout --schema driver.xsd batch.xml, XML_CATALOG_FILES=catalog.xml",
    inputs.xmllint,
    inputs.pins,
    inputs.catalog,
    inputs.driver,
    inputs.batch,
  ]);

/**
 * Key a batch's report: the SHA-256 of {@link verdictKeyText}, in hex.
 *
 * @param inputs - What the batch's report depends on.
 * @returns The key.
 */
export const verdictKey = Effect.fn("test.verdictCache.verdictKey")(function* verdictKey(
  inputs: VerdictInputs,
) {
  const digest = yield* Digest.Digest;

  return yield* digest.digestHex(Digest.sha256, new TextEncoder().encode(verdictKeyText(inputs)));
});

/**
 * Read the validator's account of itself: what `xmllint --version` writes, its libxml2 version and
 * the features it was built with.
 *
 * @returns The account, standard output then standard error.
 */
export const xmllintVersion = Effect.fn("test.verdictCache.xmllintVersion")(
  function* xmllintVersion() {
    const run = yield* xmllintRun(["--version"], {});

    return `${new TextDecoder().decode(run.stdout)}${run.stderr}`;
  },
);

/**
 * Digest every pinned XSD as it stands in the cache, the bytes the catalog hands the validator.
 *
 * @param directory - The XSD cache.
 * @returns Each pin's path and the SHA-256 of its file, in hex, in {@link sourcePaths} order.
 */
export const pinDigestsOf = Effect.fn("test.verdictCache.pinDigestsOf")(function* pinDigestsOf(
  directory: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const digest = yield* Digest.Digest;

  return yield* Effect.forEach(
    sourcePaths,
    (source) =>
      Effect.gen(function* digestPin() {
        const bytes = yield* fs.readFile(`${directory}/${source}`);

        return [source, yield* digest.digestHex(Digest.sha256, bytes)] as const;
      }),
    { concurrency: "unbounded" },
  );
});

/**
 * The placeholder a kept report holds where its run's folder stood, a character no report holds.
 */
const folderMark = "\u0000folder\u0000";

/**
 * The placeholder a kept report holds where its batch's file stood, a character no report holds.
 */
const batchMark = "\u0000batch\u0000";

/**
 * Where a run writes a batch: its file, and the folder that holds it beside the driver and the
 * catalog, each of which a report names.
 */
export interface BatchFiles {
  readonly batch: string;
  readonly folder: string;
}

/**
 * A kept report, as its file holds it.
 */
const Kept = Schema.fromJsonString(Schema.Struct({ code: Schema.Int, report: Schema.String }));

/**
 * Read a batch's report from the cache, or run the validator and keep its report there.
 *
 * A file that holds no kept report, as one a run stopped while writing, is a miss. A new report is
 * written to a file of its own and renamed into place, so a reader never reads half of one, and
 * two runs that keep one key at once keep one report.
 *
 * @param root - The cache's folder.
 * @param key - The batch's key, {@link verdictKey}.
 * @param files - The batch's file and its folder as this run writes them, which the report names.
 * @param run - The validator's run over the batch, for a miss.
 * @returns The report, the kept one read with this run's batch file and folder where its own run's
 *   stood.
 */
export const cachedReport = Effect.fn("test.verdictCache.cachedReport")(function* cachedReport<
  E,
  R,
>(root: string, key: string, files: BatchFiles, run: Effect.Effect<XmllintReport, E, R>) {
  const fs = yield* FileSystem.FileSystem;
  const file = path.join(root, `${key}.json`);
  const kept = (yield* Effect.option(fs.readFileString(file))).pipe(
    Option.flatMap(Schema.decodeUnknownOption(Kept)),
  );

  if (Option.isSome(kept)) {
    return {
      code: kept.value.code,
      report: kept.value.report
        .replaceAll(batchMark, files.batch)
        .replaceAll(folderMark, files.folder),
    };
  }

  const fresh = yield* run;
  const written = `${file}.${String(process.pid)}.${String(yield* Random.nextInt)}.tmp`;

  yield* fs.makeDirectory(root, { recursive: true });
  yield* fs.writeFileString(
    written,
    JSON.stringify({
      code: fresh.code,
      report: fresh.report.replaceAll(files.batch, batchMark).replaceAll(files.folder, folderMark),
    }),
  );
  yield* fs.rename(written, file);

  return fresh;
});
