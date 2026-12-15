/**
 * The admission run: the database judges every document plate's and specimen's free suites open,
 * once per landing, and the set of the digests it admitted is written into plate's test support
 * (`packages/plate/src/test/admitted-digests.ts`), which the suites read with no database. plate
 * judges no document's validity; this run is how its tests come to hold only documents the
 * database admitted.
 *
 * Each document is admitted alone, as a one-document package: the document at its own path, every
 * file it names copied from its own package where that package holds it (a stimulus it names
 * listed as a stimulus resource), and a placeholder of the file's kind where it does not. So a
 * document is judged by the laws over it, never refused for a test or a document it sits beside.
 *
 * Every step streams: it holds one document, one package or one document's rows at a time (an
 * import as many packages at once as `admitPackage` admits), whatever the number of documents, and
 * keeps what it needs across documents on disk in the run's directory, so one run admits any
 * number of documents.
 *
 * From `packages/qti-pie/packages/pantry`, in order:
 *
 * 1. Collect: run plate's and specimen's free suites with `QTI_PIE_ADMIT_COLLECT=<dir>/collected`,
 *    which writes every document their admission helpers open there (`#plate/test/admitted.ts`).
 * 2. `node scripts/admit.ts packages <dir> --collected <dir>/collected --tree <root>… --snapshot
 *    <root>`, each `--tree` a folder every QTI document of which a suite or a harness reads whole
 *    (the example corpus, plate's fixtures, pantry's processing fixtures), and `--snapshot` the QTI
 *    database snapshot the render diff renders (`~/.cache/qti-pie/qtidb/packages`), whose admitted
 *    documents go to a local file beside it, never to the repository.
 * 3. `node scripts/admit.ts import <dir>` against a scratch database of this package (`scripts/db.sh
 *    create` and `migrate`), through the machine's one database lock, then, in the same hold,
 *    `admit-rows.sql` (psql, as the installation's owner, `-v out=<dir>`), which exports the rows
 *    `write` reads: the stored packages, which are the admitted ones.
 * 4. `node scripts/admit.ts write <edullm commit> <dir> --snapshot
 *    ~/.cache/qti-pie/qtidb/admitted.jsonl`, then format the module it writes with qti-pie's oxfmt
 *    (from `packages/qti-pie`) and commit it.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { availableParallelism, homedir } from "node:os";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import {
  Array as Arr,
  Config,
  Console,
  Effect,
  FileSystem,
  Layer,
  Option,
  Path,
  Result,
  Schema,
  Stream,
} from "effect";
import type { PlatformError } from "effect/PlatformError";
import { Argument, Command, Flag } from "effect/cli";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { loginSlaOf } from "#pantry/db/deadline.ts";
import { ImportLive, loaderWriters, uploaderDb } from "#pantry/db/layer.ts";
import { UploaderLogin } from "#pantry/db/served.ts";
import { nonElementKinds } from "#pantry/grammar/kinds.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { asiRootOf, writeAdmissionPackage } from "#pantry/package/admission.ts";
import { admitPackage, openedRoots } from "#pantry/test/admission.ts";
import { parsePackagePath } from "#pantry/qti/limits.ts";
import { localMediaStore } from "#pantry/package/media.ts";

/**
 * How many files the admission reads, and packages and roster entries it writes, at once: one for
 * each CPU the machine reports, never a number of its own, as the package reader does. Its imports
 * are counted otherwise, by the uploader login's sessions ({@link loaderWriters}), and
 * `admitPackage` imports as many of those at once as its process's memory holds.
 */
const fileConcurrency = availableParallelism();
/**
 * Where an admitted document's digest goes: `suite`, plate's committed admitted set, for a document
 * a free suite or a harness reads; `snapshot`, a local file beside the QTI database snapshot the
 * render diff renders, never the repository.
 */
const Scope = Schema.Literals(["snapshot", "suite"]);

/**
 * A place an admitted document's digest goes, one {@link Scope} lists.
 */
type Scope = typeof Scope.Type;

/**
 * Which kind of input a place was found in: a `--tree`, the `--collected` folder, or a
 * `--snapshot`.
 */
type Source = "collected" | "snapshot" | "tree";

/**
 * One place a document was found at: its digest, its path in its package, the folder its package's
 * files are read from (none for a collected document, whose files are placeholders), where it was
 * opened, where its digest goes, the input it was found in, and its bytes, read only where the
 * place is its digest's first.
 */
interface Place {
  readonly at: string;
  readonly bytes: Effect.Effect<Uint8Array, PlatformError>;
  readonly digest: string;
  readonly folder: Option.Option<string>;
  readonly opened: readonly string[];
  readonly scope: Scope;
  readonly source: Source;
}

/**
 * The SHA-256 of a document's bytes, in lowercase hex, the key the admitted set holds it by.
 *
 * @param bytes The bytes.
 * @returns The digest.
 */
const digestOf = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");

/**
 * The non-empty lines of a run's file, read as they stream from it, never the file whole.
 *
 * @param file The file.
 * @returns Its lines.
 */
const textLinesIn = (file: string) =>
  Stream.unwrap(
    Effect.gen(function* textLinesOf() {
      const fs = yield* FileSystem.FileSystem;

      return fs.stream(file).pipe(
        Stream.decodeText(),
        Stream.splitLines,
        Stream.filter((line) => line !== ""),
      );
    }),
  );

/**
 * One JSON Lines file of a run, a line a value of a struct, decoded as it streams.
 *
 * @param file The file.
 * @param schema The Schema of a line.
 * @returns Its values.
 */
const linesIn = <A>(file: string, schema: Schema.Codec<A, unknown>) => {
  const decodeLine = Schema.decodeUnknownEffect(Schema.fromJsonString(schema));

  return textLinesIn(file).pipe(
    Stream.mapArrayEffect((lines) => Effect.forEach(lines, (line) => decodeLine(line))),
  );
};

/**
 * Append one line to a run's file.
 *
 * @param file The file.
 * @param value The line's value, written as JSON.
 * @returns Nothing.
 */
const appendLine = Effect.fnUntraced(function* appendLine(file: string, value: unknown) {
  const fs = yield* FileSystem.FileSystem;

  yield* fs.writeFileString(file, `${JSON.stringify(value)}\n`, { flag: "a" });
});

/**
 * One line of a collection's `opens.jsonl`: a document a suite opened, where and in which test.
 */
const Opened = Schema.Struct({
  digest: Schema.String,
  location: Schema.String,
  test: Schema.String,
});

/**
 * The places of a collection: each document a suite opened, one place a line of its
 * `opens.jsonl`, at the location it was opened under, in the test that opened it.
 *
 * @param directory The collection.
 * @returns The places, as the lines stream.
 */
const collectedIn = (directory: string) =>
  Stream.unwrap(
    Effect.gen(function* collectedLines() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;

      return linesIn(path.join(directory, "opens.jsonl"), Opened).pipe(
        Stream.map(({ digest, location, test }): Place => ({
          at: Result.getOrElse(parsePackagePath(path.normalize(location)), () => "doc.xml"),
          bytes: fs.readFile(path.join(directory, `${digest}.xml`)),
          digest,
          folder: Option.none(),
          opened: [test],
          scope: "suite",
          source: "collected",
        })),
      );
    }),
  );

/**
 * One XML file of a tree: its path from the tree's root, and its package's folder from the root,
 * the nearest folder above it that holds an `imsmanifest.xml`, else the root.
 */
interface TreeFile {
  readonly file: string;
  readonly packageFolder: string;
}

/**
 * Every XML file under a folder of a tree, depth first, each folder's entries in code point order,
 * each folder listed only as the walk reaches it. A symbolic link is followed to a file and never
 * into a folder, as a recursive directory listing does.
 *
 * @param root The tree's root.
 * @param folder The folder, from the root.
 * @param packageFolder The package folder of the folder's parent, from the root.
 * @returns The files.
 */
const treeFiles = (
  root: string,
  folder: string,
  packageFolder: string,
): Stream.Stream<TreeFile, PlatformError, FileSystem.FileSystem | Path.Path> =>
  Stream.unwrap(
    Effect.gen(function* treeFolder() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const entries = (yield* fs.readDirectory(path.join(root, folder))).toSorted(compareText);
      const held = entries.includes("imsmanifest.xml") ? folder : packageFolder;

      return Stream.fromIterable(entries).pipe(
        Stream.flatMap((entry) => {
          const file = path.join(folder, entry);

          return Stream.unwrap(
            Effect.map(fs.lstat(path.join(root, file)), (info) => {
              if (info.type === "Directory") {
                return treeFiles(root, file, held);
              }

              const found: readonly TreeFile[] = entry.endsWith(".xml")
                ? [{ file, packageFolder: held }]
                : [];

              return Stream.fromIterable(found);
            }),
          );
        }),
      );
    }),
  );

/**
 * The places of a tree: every QTI document under it plate opens, each from its own package's
 * folder, as many read at once as the machine has CPUs, in the walk's order.
 *
 * @param root The tree's root.
 * @param source The input it is: a tree or a snapshot.
 * @param scope Where its admitted documents' digests go.
 * @returns The places.
 */
const treePlaces = (root: string, source: Source, scope: Scope) =>
  Stream.unwrap(
    Effect.gen(function* placesUnder() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;

      return treeFiles(root, ".", ".").pipe(
        Stream.mapEffect(
          ({ file, packageFolder }) =>
            Effect.gen(function* treePlace() {
              const bytes = yield* fs.readFile(path.join(root, file));
              const asiRoot = yield* asiRootOf(bytes);

              return Option.isSome(asiRoot) && openedRoots.has(asiRoot.value)
                ? [
                    {
                      at: path.relative(packageFolder, file).split(path.sep).join("/"),
                      bytes: Effect.succeed(bytes),
                      digest: digestOf(bytes),
                      folder: Option.some(path.join(root, packageFolder)),
                      opened: [path.join(root, file)],
                      scope,
                      source,
                    } satisfies Place,
                  ]
                : [];
            }),
          { concurrency: fileConcurrency },
        ),
        Stream.flattenIterable,
      );
    }),
  );

/**
 * The package folder of each candidate under a run's directory, by its digest.
 *
 * @param path The platform's paths.
 * @param directory The run's directory.
 * @param digest The candidate's digest.
 * @returns The folder.
 */
const packageFolder = (path: Path.Path, directory: string, digest: string) =>
  path.join(directory, "packages", digest);

/**
 * One package the run imports, one line of `packages.jsonl`: a candidate written as a one-document
 * package, its label (a refusal's verdict names it by it; its name is its content's digest), its
 * folder, its one document's digest and path in the package, where a suite
 * or a tree opened that document, and where its digest goes when the database admits it.
 */
const Packaged = Schema.Struct({
  digest: Schema.String,
  folder: Schema.String,
  name: Schema.String,
  opened: Schema.Array(Schema.String),
  path: Schema.String,
  scopes: Schema.Array(Scope),
});

/**
 * One place of a digest as the run keeps it on disk while it packages, one line of
 * `places/<digest>.jsonl`: where it was opened, and where its digest goes.
 */
const PlaceLine = Schema.Struct({
  opened: Schema.Array(Schema.String),
  scope: Scope,
});

/**
 * A digest's first place as the run keeps it on disk while it packages, one line of
 * `firsts.jsonl`: the digest, and its document's path in its package.
 */
const FirstLine = Schema.Struct({
  at: Schema.String,
  digest: Schema.String,
});

/**
 * What the packaging stage reports of one place: the input it was found in, and whether it was
 * its digest's first, the one packaged.
 */
interface Kept {
  readonly first: boolean;
  readonly source: Source;
}

/**
 * Write every document's package under a run's directory, each digest once, from its first place,
 * the trees' before the collected documents and the snapshots', since a tree holds the files the
 * document names; and list them in `packages.jsonl`, each with every place it was found at.
 *
 * The documents stream through: each is read, its digest's first place written as a package, and
 * dropped, so the run holds as many documents at once as it reads, whatever their number. What it
 * keeps across documents it keeps on disk: each digest's places, a file of its own under
 * `places/`, whose existence marks a digest already packaged, and each digest's first place in the
 * order found, `firsts.jsonl`, from which `packages.jsonl` is written, a digest at a time.
 */
const packagesCommand = Command.make(
  "packages",
  {
    collected: Flag.Directory("collected").pipe(Flag.optional),
    directory: Argument.Directory("directory", { mustExist: false }),
    snapshots: Flag.Directory("snapshot").pipe(Flag.atLeast(0)),
    trees: Flag.Directory("tree").pipe(Flag.atLeast(0)),
  },
  Effect.fn("admit.packagesCommand")(function* packagesCommand({
    collected,
    directory,
    snapshots,
    trees,
  }) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const places = path.join(directory, "places");
    const firsts = path.join(directory, "firsts.jsonl");
    const roster = path.join(directory, "packages.jsonl");
    const placesOf = (digest: string) => path.join(places, `${digest}.jsonl`);
    /**
     * Keep a place on disk, and say whether it is its digest's first, the one packaged.
     */
    const kept = Effect.fnUntraced(function* kept(place: Place) {
      const first = !(yield* fs.exists(placesOf(place.digest)));

      yield* appendLine(
        placesOf(place.digest),
        PlaceLine.make({ opened: place.opened, scope: place.scope }),
      );

      if (first) {
        yield* appendLine(firsts, FirstLine.make({ at: place.at, digest: place.digest }));
      }

      return { first, place };
    });
    /**
     * The packages.jsonl line of a digest, from every place kept of it.
     */
    const packagedOf = Effect.fnUntraced(function* packagedOf({
      at,
      digest,
    }: typeof FirstLine.Type) {
      const all = yield* Stream.runCollect(linesIn(placesOf(digest), PlaceLine));

      return Packaged.make({
        digest,
        folder: packageFolder(path, directory, digest),
        name: `a-${digest}`,
        opened: Arr.dedupe(all.flatMap(({ opened }) => opened).toSorted(compareText)),
        path: at,
        scopes: Arr.dedupe(all.map(({ scope }) => scope).toSorted(compareText)),
      });
    });
    const clear = Effect.andThen(
      fs.remove(places, { force: true, recursive: true }),
      fs.remove(firsts, { force: true }),
    );

    yield* clear;
    yield* fs.makeDirectory(places, { recursive: true });
    yield* fs.makeDirectory(path.join(directory, "packages"), { recursive: true });
    yield* fs.writeFileString(roster, "");

    const counts = yield* Stream.concat(
      Stream.concat(
        Stream.fromIterable(trees).pipe(
          Stream.flatMap((tree) => treePlaces(tree, "tree", "suite")),
        ),
        Option.match(collected, { onNone: () => Stream.empty, onSome: collectedIn }),
      ),
      Stream.fromIterable(snapshots).pipe(
        Stream.flatMap((tree) => treePlaces(tree, "snapshot", "snapshot")),
      ),
    ).pipe(
      Stream.mapEffect(kept),
      Stream.mapEffect(
        ({ first, place }): Effect.Effect<Kept, PlatformError, FileSystem.FileSystem | Path.Path> =>
          first
            ? Effect.as(
                Effect.flatMap(place.bytes, (bytes) =>
                  writeAdmissionPackage(packageFolder(path, directory, place.digest), {
                    at: place.at,
                    bytes,
                    folder: place.folder,
                  }),
                ),
                { first, source: place.source },
              )
            : Effect.succeed({ first, source: place.source }),
        { concurrency: fileConcurrency, unordered: true },
      ),
      Stream.runFold(
        () => ({ collected: 0, packaged: 0, snapshot: 0, tree: 0 }),
        (held, { first, source }: Kept) => ({
          ...held,
          packaged: held.packaged + Number(first),
          [source]: held[source] + 1,
        }),
      ),
    );

    yield* linesIn(firsts, FirstLine).pipe(
      Stream.mapEffect(packagedOf),
      Stream.runForEach((packaged) => appendLine(roster, packaged)),
    );
    yield* clear;
    yield* Console.log(
      `${String(counts.packaged)} documents packaged under ${directory}/packages: ${String(counts.tree)} from the trees, ${String(counts.collected)} collected, ${String(counts.snapshot)} from the snapshots`,
    );
  }),
);

/**
 * Import every package of a run's roster into the database under its name, and write the
 * verdicts. The roster streams through, as many packages judged at once as `admitPackage` admits,
 * each verdict appended to `verdicts.jsonl` as it is decided, in the order decided, and nothing of
 * a judged package kept but its verdict's count.
 */
const importCommand = Command.make(
  "import",
  { directory: Argument.Directory("directory") },
  Effect.fn("admit.importCommand")(function* importCommand({ directory }) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const db = yield* uploaderDb;
    const writers = yield* loaderWriters;
    const sla = loginSlaOf(yield* UploaderLogin);
    const verdicts = path.join(directory, "verdicts.jsonl");

    yield* fs.writeFileString(verdicts, "");

    const counts = yield* linesIn(path.join(directory, "packages.jsonl"), Packaged).pipe(
      Stream.mapEffect(
        ({ folder, name }) =>
          admitPackage(db.workload, folder, name).pipe(gRuntime.Deadline.provide(sla)),
        {
          concurrency: writers,
          unordered: true,
        },
      ),
      Stream.mapEffect((verdict) => Effect.as(appendLine(verdicts, verdict), verdict._tag)),
      Stream.runFold(
        () => ({ Admitted: 0, Refused: 0, Unjudged: 0 }),
        (held, tag) => ({ ...held, [tag]: held[tag] + 1 }),
      ),
    );

    yield* Console.log(
      `${String(counts.Admitted)} admitted, ${String(counts.Refused)} refused, ${String(counts.Unjudged)} unjudged`,
    );
  }),
).pipe(Command.provide(localMediaStore.pipe(Layer.provideMerge(ImportLive))));

/**
 * One `Node` row of an imported package, as `admit-rows.sql` exports it: its place and its kind,
 * by the NodeKind roster's name.
 */
const NodeRow = Schema.Struct({
  kind: Schema.String,
  package: Schema.String,
  path: Schema.String,
  start: Schema.Number,
});

/**
 * One `OpenAttribute` row of an imported package, as `admit-rows.sql` exports it: its element's
 * place, its name, and its class, by the AttributeName roster's name.
 */
const OpenAttributeRow = Schema.Struct({
  class: Schema.String,
  local: Schema.String,
  package: Schema.String,
  path: Schema.String,
  start: Schema.Number,
  uri: Schema.String,
});

/**
 * One `Reference` row of an imported package, as `admit-rows.sql` exports it: its element's place,
 * the attribute that names a file, the element's kind, and the reference's scope, each closed value
 * by its roster's name.
 */
const ReferenceRow = Schema.Struct({
  kind: Schema.String,
  name: Schema.String,
  package: Schema.String,
  path: Schema.String,
  scope: Schema.String,
  start: Schema.Number,
});

/**
 * One `Srcset` row of an imported package, as `admit-rows.sql` exports it: its element's place and
 * the element's kind.
 */
const SrcsetRow = Schema.Struct({
  kind: Schema.String,
  package: Schema.String,
  path: Schema.String,
  start: Schema.Number,
});

/**
 * The node kinds that are no element, pantry's `nonElementKinds`, which a `Node` row names by its
 * roster's name.
 */
const nonElements: ReadonlySet<string> = new Set(nonElementKinds);

/**
 * An open attribute of a document, as plate's securing reads it: the 0-based pre-order index of
 * its element among the document's elements, the root 0, and its namespace and local name.
 */
type OpenMark = readonly [element: number, namespace: string, local: string];

/**
 * Order two texts by code point.
 *
 * @param left The one.
 * @param right The other.
 * @returns Negative, zero or positive.
 */
const compareText = (left: string, right: string): number =>
  left < right ? -1 : Number(left > right);

/**
 * One document of an imported package, as `admit-rows.sql` exports it into
 * `documents.raw.jsonl`, a line a document in its package's and path's order: its place, its
 * nodes in `start` order, each with its kind by the NodeKind roster's name, and its open attributes
 * in their elements' order, then by namespace name and local name, each with its class by the
 * AttributeName roster's name.
 */
const DocumentRow = Schema.Struct({
  attributes: Schema.Array(Schema.Tuple([Schema.Number, Schema.String, Schema.String])),
  nodes: Schema.Array(Schema.Tuple([Schema.Number, Schema.String])),
  package: Schema.String,
  path: Schema.String,
});

/**
 * An exported open attribute whose element is no node of its document: the rows were not exported
 * from one database, since `OpenAttribute`'s key holds its element's.
 */
class UnplacedOpenAttribute extends Schema.TaggedError<UnplacedOpenAttribute>()(
  "UnplacedOpenAttribute",
  {
    local: Schema.String,
    package: Schema.String,
    path: Schema.String,
    start: Schema.Number,
    uri: Schema.String,
  },
) {
  /**
   * The row, and what to do.
   */
  override get message(): string {
    return `The open attribute {${this.uri}}${this.local} of ${this.package} ${this.path} stands on the node at ${String(this.start)}, which no exported node of that document is. Export documents.raw.jsonl from one database with admit-rows.sql, then run this again.`;
  }
}

/**
 * A document's open marks, from the rows the database holds of it: each open attribute at its
 * element's ordinal among the document's elements, in the order exported.
 *
 * @param document The document's exported row.
 * @returns Its marks; an {@link UnplacedOpenAttribute} for an attribute whose element no node of
 *   the document is, which the database's keys rule out, so the export it was read from is not
 *   the database's.
 */
const marksOf = Effect.fnUntraced(function* marksOf(
  document: typeof DocumentRow.Type,
): Effect.fn.Return<readonly OpenMark[], UnplacedOpenAttribute> {
  const ordinals = new Map(
    document.nodes
      .filter(([, kind]) => !nonElements.has(kind))
      .map(([start], ordinal) => [start, ordinal] as const),
  );
  const marks: OpenMark[] = [];
  for (const [start, uri, local] of document.attributes) {
    const element = ordinals.get(start);
    if (element === undefined) {
      return yield* new UnplacedOpenAttribute({
        local,
        package: document.package,
        path: document.path,
        start,
        uri,
      });
    }

    marks.push([element, uri, local]);
  }

  return marks;
});

/**
 * What `write` keeps on disk of one package of the roster, `roster/<name>.json` in the run's
 * directory: its one document's digest and path, and where its digest goes.
 */
const RosterEntry = Schema.Struct({
  digest: Schema.String,
  path: Schema.String,
  scopes: Schema.Array(Scope),
});

/**
 * An admitted document of the roster: its digest, its path, its open marks and where its digest
 * goes.
 */
interface AdmittedDocument {
  readonly at: string;
  readonly digest: string;
  readonly marks: readonly OpenMark[];
  readonly scopes: readonly Scope[];
}

/**
 * Write plate's admitted set from the rows `admit-rows.sql` exported of the run's database, where
 * the packages the database admitted, and only they, are stored: every document of an admitted
 * one-document package, with its open marks; the JSON Lines dumps of its rows (its path, its
 * `Node`, `OpenAttribute`, `Reference` and `Srcset` rows, and the census `ReferenceAttribute` once)
 * beside it in the run's directory and in the cache under the commit; and, for the snapshot's
 * documents, each one's digest and marks in a local file beside the snapshot.
 *
 * Every file streams through, a line at a time, so the run holds one document's rows at once,
 * whatever their number. The exports come in their packages' order, which is their digests', so
 * the set is written in its order as it is read. What a document's line needs of the roster, its
 * path and where its digest goes, is kept on disk, a file a package under `roster/`, read as each
 * package's rows arrive.
 */
const writeCommand = Command.make(
  "write",
  {
    commit: Argument.String("commit"),
    directory: Argument.Directory("directory"),
    snapshot: Flag.File("snapshot", { mustExist: false }).pipe(Flag.optional),
  },
  Effect.fn("admit.writeCommand")(function* writeCommand({ commit, directory, snapshot }) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const roster = path.join(directory, "roster");
    const entryFile = (name: string) => path.join(roster, `${name}.json`);
    const decodeEntry = Schema.decodeUnknownEffect(Schema.fromJsonString(RosterEntry));
    /**
     * The roster's entry of a package the database stores, none for one the roster does not list.
     */
    const entryOf = Effect.fnUntraced(function* entryOf(name: string) {
      return (yield* fs.exists(entryFile(name)))
        ? Option.some(yield* decodeEntry(yield* fs.readFileString(entryFile(name))))
        : Option.none<typeof RosterEntry.Type>();
    });

    yield* fs.remove(roster, { force: true, recursive: true });
    yield* fs.makeDirectory(roster, { recursive: true });

    const judged = yield* linesIn(path.join(directory, "packages.jsonl"), Packaged).pipe(
      Stream.mapEffect(
        ({ digest, name, path: at, scopes }) =>
          Effect.as(
            fs.writeFileString(
              entryFile(name),
              JSON.stringify(RosterEntry.make({ digest, path: at, scopes })),
            ),
            Number(scopes.includes("suite")),
          ),
        { concurrency: fileConcurrency },
      ),
      Stream.runFold(
        () => 0,
        (held, suite) => held + suite,
      ),
    );
    /**
     * The admitted documents of the roster whose digests go to a scope, in their digests' order.
     */
    const admittedIn = (scope: Scope) =>
      linesIn(path.join(directory, "documents.raw.jsonl"), DocumentRow).pipe(
        Stream.mapEffect((document) =>
          Effect.flatMap(entryOf(document.package), (entry) =>
            Option.isSome(entry) &&
            entry.value.path === document.path &&
            entry.value.scopes.includes(scope)
              ? Effect.map(marksOf(document), (marks): readonly AdmittedDocument[] => [
                  {
                    at: entry.value.path,
                    digest: entry.value.digest,
                    marks,
                    scopes: entry.value.scopes,
                  },
                ])
              : Effect.succeed<readonly AdmittedDocument[]>([]),
          ),
        ),
        Stream.flattenIterable,
      );
    /**
     * Write a stream's lines to a file as they come, each run of lines the stream holds at once in
     * one write, in place of what it held (`w`) or after it (`a`).
     */
    const linesTo = <E, R>(file: string, lines: Stream.Stream<string, E, R>, flag: "a" | "w") =>
      lines.pipe(
        Stream.mapArray((held) => [held.map((line) => `${line}\n`).join("")] as const),
        Stream.encodeText,
        Stream.run(fs.sink(file, { flag })),
      );
    /**
     * The rows of one exported file that belong to the admitted documents in `plate`'s set, each
     * with its document's digest, its package's entry read once for each run of its rows.
     */
    const admittedRows = <Row extends { readonly package: string }>(
      file: string,
      schema: Schema.Codec<Row, unknown>,
    ) =>
      linesIn(path.join(directory, file), schema).pipe(
        Stream.mapAccumArrayEffect(
          (): readonly [string, Option.Option<string>] => ["", Option.none()],
          Effect.fnUntraced(function* digested(
            state: readonly [string, Option.Option<string>],
            rows: readonly Row[],
          ) {
            let [name, digest] = state;
            const found: (Row & { readonly digest: string })[] = [];
            for (const row of rows) {
              if (row.package !== name) {
                name = row.package;
                digest = Option.flatMap(yield* entryOf(name), (entry) =>
                  entry.scopes.includes("suite") ? Option.some(entry.digest) : Option.none(),
                );
              }

              if (Option.isSome(digest)) {
                found.push({ ...row, digest: digest.value });
              }
            }

            return [[name, digest], found] as const;
          }),
        ),
      );
    const admitted = yield* Stream.runFold(
      admittedIn("suite"),
      () => 0,
      (held) => held + 1,
    );
    const target = path.join(import.meta.dirname, "../../plate/src/test/admitted-digests.ts");
    const head = `/**
 * Each document the database admitted, by the SHA-256 of its bytes in lowercase hex, with its open
 * marks: each attribute only a wildcard admits, as the database holds it (\`OpenAttribute\`), at
 * the 0-based pre-order index of its element among the document's elements, the root 0, with its
 * namespace and local name. The documents are every document plate's free suites open, and every
 * QTI document of the example corpus and of plate's and pantry's fixtures, each admitted alone as a
 * one-document package. A test opens only these (\`#plate/test/admitted.ts\`), and a sweep reads only
 * these.
 *
 * Written by the admission run (\`packages/qti-pie/packages/pantry/scripts/admit.ts\`) at edullm
 * ${commit}: ${String(judged)} documents judged, ${String(admitted)} admitted, by the schema's laws at
 * that commit. Do not edit it: run the admission again when a document a suite opens changes, and
 * when a law lands that moves a verdict (follow-up 5's template needs, the normative half of G1,
 * refuse 1EdTech's slider-1, which this set admits).
 *
 * @module
 */

/**
 * Each document the database admitted, by its digest, with its open marks.
 */
export const admittedDocuments: ReadonlyMap<
  string,
  readonly (readonly [element: number, namespace: string, local: string])[]
> = new Map([`;
    const home = yield* Config.String("HOME").pipe(Config.withDefault(homedir()));
    const cache = path.join(home, ".cache/qti-pie/admitted", commit);

    yield* fs.writeFileString(target, `${head}\n`);
    yield* linesTo(
      target,
      Stream.map(
        admittedIn("suite"),
        ({ digest, marks }) => `  ["${digest}", ${JSON.stringify(marks)}],`,
      ),
      "a",
    );
    yield* fs.writeFileString(target, "]);\n", { flag: "a" });
    yield* fs.makeDirectory(cache, { recursive: true });

    const dumps = [
      {
        file: "documents.jsonl",
        lines: Stream.map(admittedIn("suite"), ({ at, digest }) =>
          JSON.stringify({ digest, path: at }),
        ),
      },
      {
        file: "nodes.jsonl",
        lines: Stream.map(
          admittedRows("nodes.raw.jsonl", NodeRow),
          ({ digest, kind, path: at, start }) => JSON.stringify({ digest, kind, path: at, start }),
        ),
      },
      {
        file: "references.jsonl",
        lines: Stream.map(
          admittedRows("references.raw.jsonl", ReferenceRow),
          ({ digest, kind, name, path: at, scope, start }) =>
            JSON.stringify({ digest, kind, name, path: at, scope, start }),
        ),
      },
      {
        file: "srcsets.jsonl",
        lines: Stream.map(
          admittedRows("srcsets.raw.jsonl", SrcsetRow),
          ({ digest, kind, path: at, start }) => JSON.stringify({ digest, kind, path: at, start }),
        ),
      },
      {
        file: "reference-attributes.jsonl",
        lines: Stream.fromIterable(
          grammar.references.referenceAttribute.rows.map(({ form, kind, name }) =>
            JSON.stringify({ form, kind, name }),
          ),
        ),
      },
      {
        file: "open-attributes.jsonl",
        lines: Stream.map(admittedRows("open-attributes.raw.jsonl", OpenAttributeRow), (row) =>
          JSON.stringify({
            class: row.class,
            digest: row.digest,
            local: row.local,
            path: row.path,
            start: row.start,
            uri: row.uri,
          }),
        ),
      },
    ];

    yield* Effect.forEach(
      dumps,
      ({ file, lines }) =>
        Effect.andThen(
          linesTo(path.join(directory, file), lines, "w"),
          fs.copyFile(path.join(directory, file), path.join(cache, file)),
        ),
      { discard: true },
    );
    yield* Option.match(snapshot, {
      onNone: () => Effect.void,
      onSome: (file) =>
        linesTo(
          file,
          Stream.map(admittedIn("snapshot"), ({ digest, marks }) =>
            JSON.stringify({ digest, marks }),
          ),
          "w",
        ),
    });
    yield* fs.remove(roster, { recursive: true });
    yield* Console.log(
      `${String(admitted)} admitted documents written to ${target}, their rows to ${cache}`,
    );
  }),
);

/**
 * The admission run's three steps.
 */
const command = Command.make("admit").pipe(
  Command.withDescription(
    "Judge every document plate's and specimen's free suites open in the database, one document a package, and write the set of the digests it admitted, with their open marks, into plate's test support.",
  ),
  Command.withSubcommands([packagesCommand, importCommand, writeCommand]),
);

if (import.meta.main) {
  NodeRuntime.runMain(
    Command.run(command, { version: "0.0.0" }).pipe(Effect.provide(NodeServices.layer)),
  );
}
