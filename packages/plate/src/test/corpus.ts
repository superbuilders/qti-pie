/**
 * Where the 1EdTech QTI 3 example corpus sits on this machine, and how tests list its folders and
 * read its files and extracted packages.
 *
 * The corpus is fetched and extracted into the cache by the suite itself: its global setup
 * (`#plate/test/inputs.ts`) puts it there before the first test (`@qti-pie/inputs`'s
 * `examplesCorpus`). This module never extracts it and never writes. It reads through
 * `node:fs/promises` inside `Effect.tryPromise`, because the package carries no platform layer for
 * Effect's `FileSystem`.
 *
 * @module
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { availableParallelism } from "node:os";
import path from "node:path";
import { Effect, Schema } from "effect";
import type { Config } from "effect";
import { inCache } from "@qti-pie/inputs/cache.ts";
import { examplesCorpus } from "@qti-pie/inputs/examples.ts";

/**
 * The command that fetches the suite's inputs by itself, as its global setup does before the first
 * test, from anywhere in the workspace.
 */
const inputsCommand = "pnpm --filter @qti-pie/plate exec node src/test/inputs.ts";

/**
 * The corpus root: the extraction directory in the cache, `qti3-examples/qti-examples-<commit>`
 * under `.cache/qti-pie` in `HOME`.
 */
export const corpusRoot: Config.Config<string> = inCache(examplesCorpus.path);

/**
 * The failure of a corpus read whose root directory does not exist.
 *
 * `root` is the directory {@link corpusRoot} resolved, and `command` is the one that fetches and
 * extracts the corpus there ({@link inputsCommand}).
 */
export class CorpusMissing extends Schema.TaggedError<CorpusMissing>()("CorpusMissing", {
  command: Schema.String,
  root: Schema.String,
}) {
  /**
   * The missing root, and the command that puts the corpus there.
   */
  override get message(): string {
    return `No corpus directory at ${this.root}, though the suite's global setup fetches and extracts 1EdTech's QTI 3 examples there before the first test. Run \`${this.command}\` to put them there.`;
  }
}

/**
 * The failure of a corpus read that names no readable file or folder inside the root.
 *
 * `path` is the relative path the caller gave, and `detail` says why it cannot be read: it leaves
 * the root, or the operating system refused the file or folder it names.
 */
export class CorpusFileUnreadable extends Schema.TaggedError<CorpusFileUnreadable>()(
  "CorpusFileUnreadable",
  { detail: Schema.String, path: Schema.String },
) {
  /**
   * The path asked for, why it cannot be read, and the repair: name a file inside the corpus root.
   */
  override get message(): string {
    return `Cannot read corpus file ${this.path}: ${this.detail}. Name a file inside the corpus root.`;
  }
}

/**
 * Give the text of a failure the operating system raised.
 *
 * @param cause What `node:fs` rejected with.
 * @returns Its message, or its text when it is not an `Error`.
 */
const causeText = (cause: unknown): string =>
  Error.isError(cause) ? cause.message : String(cause);

/**
 * Give the absolute path a corpus-relative path names, when it stays inside the root.
 *
 * @param root The directory {@link corpusRoot} resolved.
 * @param relative The path under the root, as the caller gave it; `.` for the root itself.
 * @returns The absolute path; {@link CorpusFileUnreadable} when it resolves outside the root, by
 *   `..` segments or as an absolute path.
 */
const insideRoot = (
  root: string,
  relative: string,
): Effect.Effect<string, CorpusFileUnreadable> => {
  const resolved = path.resolve(root, relative);
  const fromRoot = path.relative(root, resolved);

  return fromRoot === ".." || fromRoot.startsWith(`..${path.sep}`) || path.isAbsolute(fromRoot)
    ? Effect.fail(
        new CorpusFileUnreadable({
          detail: `it resolves to ${resolved}, outside the corpus root ${root}`,
          path: relative,
        }),
      )
    : Effect.succeed(resolved);
};

/**
 * Confirm that the corpus root is a directory.
 *
 * @param root The directory {@link corpusRoot} resolved.
 * @returns Nothing; {@link CorpusMissing} when it does not exist or is not a directory.
 */
const requireRoot = (root: string): Effect.Effect<void, CorpusMissing> => {
  const missing = new CorpusMissing({ command: inputsCommand, root });

  return Effect.tryPromise({ catch: () => missing, try: () => stat(root) }).pipe(
    Effect.flatMap((stats) => (stats.isDirectory() ? Effect.void : Effect.fail(missing))),
  );
};

/**
 * Read the bytes of one corpus file, named by its path relative to {@link corpusRoot}.
 *
 * A path that resolves outside the root, `..` segments or an absolute path, fails as
 * {@link CorpusFileUnreadable} before anything is read, so a caller can never read beyond the
 * corpus through this function. Symbolic links inside the root are followed.
 *
 * @param relative The file's path under the corpus root, such as
 *   `QTI3_BPIG_Examples/items/BG007.xml`.
 * @returns The file's bytes; {@link CorpusMissing} when the root directory does not exist,
 *   {@link CorpusFileUnreadable} when the path leaves the root or names no readable file, and a
 *   `ConfigError` when `HOME` is not set.
 */
export const readCorpusFile = Effect.fn("plate.readCorpusFile")(function* readCorpusFile(
  relative: string,
): Effect.fn.Return<Uint8Array, CorpusMissing | CorpusFileUnreadable | Config.ConfigError> {
  yield* Effect.annotateCurrentSpan("corpus.path", relative);

  const root = yield* corpusRoot;
  const file = yield* insideRoot(root, relative);

  yield* requireRoot(root);

  return yield* Effect.tryPromise({
    catch: (cause) =>
      new CorpusFileUnreadable({
        detail: `${causeText(cause)}; the corpus root is ${root}`,
        path: relative,
      }),
    try: () => readFile(file),
  });
});

/**
 * List every regular file under a folder of the corpus, at any depth.
 *
 * Each file is a POSIX path from the folder, and the list is sorted in JavaScript's default string
 * order. Symbolic links are not followed, so a link is never listed. A folder that resolves outside
 * the root fails as {@link readCorpusFile} fails for such a path, before anything is listed.
 *
 * @param directory The folder's path under the corpus root, such as
 *   `QTI3_BPIG_Examples/BPIG_22April.zip.d`; `.` for the root itself.
 * @returns The files' paths; {@link CorpusMissing} when the root directory does not exist,
 *   {@link CorpusFileUnreadable} when the folder leaves the root or it or a folder under it cannot
 *   be listed, and a `ConfigError` when `HOME` is not set.
 */
export const filesUnder = Effect.fn("plate.filesUnder")(function* filesUnder(
  directory: string,
): Effect.fn.Return<readonly string[], CorpusMissing | CorpusFileUnreadable | Config.ConfigError> {
  yield* Effect.annotateCurrentSpan("corpus.path", directory);

  const root = yield* corpusRoot;
  const folder = yield* insideRoot(root, directory);

  yield* requireRoot(root);

  const entries = yield* Effect.tryPromise({
    catch: (cause) =>
      new CorpusFileUnreadable({
        detail: `${causeText(cause)}; the corpus root is ${root}, and its extraction unzips each X.zip into the X.zip.d/ folder beside it`,
        path: directory,
      }),
    try: () => readdir(folder, { recursive: true, withFileTypes: true }),
  });

  return entries
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(folder, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"),
    )
    .toSorted();
});

/**
 * Read every file of a corpus package's extracted folder, `X.zip.d/`, keyed by its path from the
 * folder, as a host holds a package's files once it unzips it.
 *
 * The files are those {@link filesUnder} lists, links left out, each read by
 * {@link readCorpusFile}, as many at once as the machine has cores.
 *
 * @param directory The folder's path under the corpus root, such as
 *   `QTI3_BPIG_Examples/BPIG_22April.zip.d`.
 * @returns Each file's bytes by its path from the folder; {@link CorpusMissing} when the root
 *   directory does not exist, {@link CorpusFileUnreadable} when the folder leaves the root or a
 *   folder or file under it cannot be read, and a `ConfigError` when `HOME` is not set.
 */
export const readCorpusPackage = Effect.fn("plate.readCorpusPackage")(function* readCorpusPackage(
  directory: string,
): Effect.fn.Return<
  ReadonlyMap<string, Uint8Array>,
  CorpusMissing | CorpusFileUnreadable | Config.ConfigError
> {
  yield* Effect.annotateCurrentSpan("corpus.path", directory);

  const files = yield* filesUnder(directory);
  const entries = yield* Effect.all(
    files.map((file) =>
      Effect.map(readCorpusFile(`${directory}/${file}`), (bytes) => [file, bytes] as const),
    ),
    { concurrency: availableParallelism() },
  );

  return new Map(entries);
});

/**
 * The corpus's document set: every regular file whose name ends in `.xml` under {@link corpusRoot},
 * at any depth.
 *
 * Each member is a corpus-relative POSIX path, the form {@link readCorpusFile} takes, and the set
 * is sorted in JavaScript's default string order. A nested zip's extracted copy, under `X.zip.d/`,
 * is a member like any other file. Symbolic links are not followed, so a link is never a member. It
 * is the one list the corpus sweeps read.
 *
 * Fails as {@link filesUnder} fails for the root.
 */
export const corpusDocuments: Effect.Effect<
  readonly string[],
  CorpusMissing | CorpusFileUnreadable | Config.ConfigError
> = filesUnder(".").pipe(
  Effect.map((files) => files.filter((member) => member.endsWith(".xml"))),
  Effect.withSpan("plate.corpusDocuments"),
);
