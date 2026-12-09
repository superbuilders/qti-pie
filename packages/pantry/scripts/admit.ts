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
 *    `write` reads.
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
  pipe,
  Result,
  Schema,
} from "effect";
import { Argument, Command, Flag } from "effect/cli";
import { ImportLive, uploaderDb } from "#pantry/db/layer.ts";
import { nonElementKinds } from "#pantry/grammar/install.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { asiRootOf, writeAdmissionPackage } from "#pantry/package/admission.ts";
import type { AdmissionDocument } from "#pantry/package/admission.ts";
import { admitPackage, AdmissionVerdict, openedRoots } from "#pantry/test/admission.ts";
import { parsePackagePath, StoredName } from "#pantry/qti/limits.ts";
import { localMediaStore } from "#pantry/package/media.ts";

/**
 * How many files the admission reads, and packages it writes and imports, at once: one for each CPU
 * the machine reports, never a number of its own, as the package reader does.
 */
const ADMIT_CONCURRENCY = availableParallelism();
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
 * One document to admit: its digest, its bytes, its path in its package, the folder its package's
 * files are read from (none for a collected document, whose files are placeholders), where it was
 * opened, and where its digest goes.
 */
interface Candidate extends AdmissionDocument {
  readonly digest: string;
  readonly opened: readonly string[];
  readonly scopes: readonly Scope[];
}

/**
 * The SHA-256 of a document's bytes, in lowercase hex, the key the admitted set holds it by.
 *
 * @param bytes The bytes.
 * @returns The digest.
 */
const digestOf = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");

/**
 * Decode one JSON Lines file of a run, a line a value of a struct.
 *
 * @param file The file.
 * @param schema The Schema of a line.
 * @returns Its values.
 */
const linesOf = Effect.fn("admit.lines")(function* linesOf<A>(
  file: string,
  schema: Schema.Codec<A, unknown>,
) {
  const fs = yield* FileSystem.FileSystem;
  const decodeLine = Schema.decodeUnknownEffect(Schema.fromJsonString(schema));

  return yield* Effect.forEach(
    (yield* fs.readFileString(file)).split("\n").filter((line) => line !== ""),
    (line) => decodeLine(line),
  );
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
 * Read a collection: each document a suite opened, at the first location it was opened under, with
 * every test that opened it.
 *
 * @param directory The collection.
 * @returns The candidates.
 */
const collectedIn = Effect.fn("admit.collected")(function* collectedIn(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const opens = yield* linesOf(path.join(directory, "opens.jsonl"), Opened);
  const byDigest = pipe(
    opens,
    Arr.groupBy(({ digest }) => digest),
  );

  return yield* Effect.forEach(Object.entries(byDigest), ([digest, [first, ...rest]]) =>
    Effect.map(fs.readFile(path.join(directory, `${digest}.xml`)), (bytes): Candidate => {
      const written = path.normalize(first.location);

      return {
        at: Result.getOrElse(parsePackagePath(written), () => "doc.xml"),
        bytes,
        digest,
        folder: Option.none(),
        opened: Arr.dedupe([first, ...rest].map(({ test }) => test).toSorted(compareText)),
        scopes: ["suite"],
      };
    }),
  );
});

/**
 * Read a tree: every QTI document under it plate opens, each from its own package's folder, the
 * nearest one above it that holds an `imsmanifest.xml`, else the tree's root.
 *
 * @param root The tree's root.
 * @param scope Where its admitted documents' digests go.
 * @returns The candidates.
 */
const treeDocuments = Effect.fn("admit.tree")(function* treeDocuments(root: string, scope: Scope) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const files = (yield* fs.readDirectory(root, { recursive: true }))
    .filter((file) => file.endsWith(".xml"))
    .toSorted(compareText);
  const listed = new Set(files);
  const packageOf = (file: string): string => {
    for (let folder = path.dirname(file); folder !== "." && folder !== "/";) {
      if (listed.has(path.join(folder, "imsmanifest.xml"))) {
        return folder;
      }

      folder = path.dirname(folder);
    }

    return ".";
  };
  const read = yield* Effect.forEach(
    files,
    (file) => Effect.map(fs.readFile(path.join(root, file)), (bytes) => ({ bytes, file })),
    { concurrency: ADMIT_CONCURRENCY },
  );

  const rooted = yield* Effect.forEach(read, ({ bytes, file }) =>
    Effect.map(asiRootOf(bytes), (asiRoot) => ({ asiRoot, bytes, file })),
  );

  return rooted.flatMap(({ asiRoot, bytes, file }): readonly Candidate[] =>
    Option.match(asiRoot, {
      onNone: () => [],
      onSome: (local) => {
        if (!openedRoots.has(local)) {
          return [];
        }

        const folder = packageOf(file);

        return [
          {
            at: path.relative(folder, file).split(path.sep).join("/"),
            bytes,
            digest: digestOf(bytes),
            folder: Option.some(path.join(root, folder)),
            opened: [path.join(root, file)],
            scopes: [scope],
          },
        ];
      },
    }),
  );
});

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
 * package, its name, its folder, its one document's digest and path in the package, where a suite
 * or a tree opened that document, and where its digest goes when the database admits it.
 */
const Packaged = Schema.Struct({
  digest: Schema.String,
  folder: Schema.String,
  name: StoredName,
  opened: Schema.Array(Schema.String),
  path: Schema.String,
  scopes: Schema.Array(Scope),
});

/**
 * Write every candidate's package under a run's directory, the collected documents and each
 * tree's, each digest once, a tree's place first, since it holds the files the document names; and
 * list them in `packages.jsonl`.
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
    const fromTrees = (yield* Effect.forEach(trees, (tree) => treeDocuments(tree, "suite"))).flat();
    const fromSnapshots = (yield* Effect.forEach(snapshots, (tree) =>
      treeDocuments(tree, "snapshot"),
    )).flat();
    const fromSuites = yield* Option.match(collected, {
      onNone: () => Effect.succeed<readonly Candidate[]>([]),
      onSome: collectedIn,
    });
    const candidates = Object.values(
      pipe(
        [...fromTrees, ...fromSuites, ...fromSnapshots],
        Arr.groupBy(({ digest }) => digest),
      ),
    ).map(([first, ...rest]): Candidate => ({
      ...first,
      opened: Arr.dedupe([first, ...rest].flatMap(({ opened }) => opened).toSorted(compareText)),
      scopes: Arr.dedupe([first, ...rest].flatMap(({ scopes }) => scopes).toSorted(compareText)),
    }));

    yield* fs.makeDirectory(path.join(directory, "packages"), { recursive: true });
    yield* Effect.forEach(
      candidates,
      (candidate) =>
        writeAdmissionPackage(packageFolder(path, directory, candidate.digest), candidate),
      { concurrency: ADMIT_CONCURRENCY, discard: true },
    );
    yield* fs.writeFileString(
      path.join(directory, "packages.jsonl"),
      candidates
        .map(({ at, digest, opened, scopes }) =>
          Packaged.make({
            digest,
            folder: packageFolder(path, directory, digest),
            name: StoredName.make(`a-${digest}`),
            opened,
            path: at,
            scopes,
          }),
        )
        .map((packaged) => `${JSON.stringify(packaged)}\n`)
        .join(""),
    );
    yield* Console.log(
      `${String(candidates.length)} documents packaged under ${directory}/packages: ${String(fromTrees.length)} from the trees, ${String(fromSuites.length)} collected, ${String(fromSnapshots.length)} from the snapshots`,
    );
  }),
);

/**
 * Import every package of a run's roster into the database under its name, and write the
 * verdicts.
 */
const importCommand = Command.make(
  "import",
  { directory: Argument.Directory("directory") },
  Effect.fn("admit.importCommand")(function* importCommand({ directory }) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const db = yield* uploaderDb;
    const packages = yield* linesOf(path.join(directory, "packages.jsonl"), Packaged);
    const verdicts = yield* Effect.forEach(
      packages,
      ({ folder, name }) => admitPackage(db.workload, folder, name),
      { concurrency: ADMIT_CONCURRENCY },
    );

    yield* fs.writeFileString(
      path.join(directory, "verdicts.jsonl"),
      verdicts.map((verdict) => `${JSON.stringify(verdict)}\n`).join(""),
    );
    yield* Console.log(
      `${String(verdicts.filter(({ _tag }) => _tag === "Admitted").length)} admitted, ${String(verdicts.filter(({ _tag }) => _tag === "Refused").length)} refused, ${String(verdicts.filter(({ _tag }) => _tag === "Unjudged").length)} unjudged`,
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
 * The key a document's rows are grouped by: its package and its path, joined with a NUL.
 *
 * @param row A row of the document.
 * @param row.package Its package.
 * @param row.path Its path.
 * @returns The key.
 */
const keyOf = (row: { readonly package: string; readonly path: string }): string =>
  `${row.package}\0${row.path}`;

/**
 * An exported `OpenAttribute` row whose element is no `Node` row of its document: the rows were not
 * exported from one database, since `OpenAttribute`'s key holds its element's.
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
    return `The open attribute {${this.uri}}${this.local} of ${this.package} ${this.path} stands on the node at ${String(this.start)}, which no exported Node row of that document is. Export nodes.raw.jsonl and open-attributes.raw.jsonl from one database with admit-rows.sql, then run this again.`;
  }
}

/**
 * Give each document of an admitted package its open marks, from the rows the database holds of
 * it: each open attribute at its element's ordinal among the document's elements, in order. The
 * rows come as `admit-rows.sql` exports them, each file in its key's order, so the nodes are each
 * document's in `start` order and the attributes are in their elements' order, then by namespace
 * name and local name, and no row is sorted here.
 *
 * @param nodes The packages' `Node` rows, in key order.
 * @param attributes The packages' `OpenAttribute` rows, in key order.
 * @returns Each document's marks, by `package` and `path` joined with a NUL; an
 *   {@link UnplacedOpenAttribute} for an attribute whose element no `Node` row of its document is,
 *   which the database's keys rule out, so the export it was read from is not the database's.
 */
const marksOf = Effect.fn("admit.marks")(function* marksOf(
  nodes: readonly (typeof NodeRow.Type)[],
  attributes: readonly (typeof OpenAttributeRow.Type)[],
): Effect.fn.Return<ReadonlyMap<string, readonly OpenMark[]>, UnplacedOpenAttribute> {
  const ordinals = new Map<string, Map<number, number>>();
  for (const row of nodes.filter(({ kind }) => !nonElements.has(kind))) {
    const held = ordinals.get(keyOf(row)) ?? new Map<number, number>();
    held.set(row.start, held.size);
    ordinals.set(keyOf(row), held);
  }

  const marks = new Map<string, OpenMark[]>();
  for (const row of attributes) {
    const element = ordinals.get(keyOf(row))?.get(row.start);
    if (element === undefined) {
      return yield* new UnplacedOpenAttribute({
        local: row.local,
        package: row.package,
        path: row.path,
        start: row.start,
        uri: row.uri,
      });
    }

    marks.set(keyOf(row), [...(marks.get(keyOf(row)) ?? []), [element, row.uri, row.local]]);
  }

  return marks;
});

/**
 * Write plate's admitted set from a run's verdicts and the rows `admit-rows.sql` exported: every
 * document of an admitted one-document package, with its open marks; the JSON Lines dumps of its
 * rows (its path, its `Node`, `OpenAttribute`, `Reference` and `Srcset` rows, and the census
 * `ReferenceAttribute` once) beside it in the run's directory and in the cache under the commit;
 * and, for the snapshot's documents, each one's digest and marks in a local file beside the
 * snapshot.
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
    const packages = yield* linesOf(path.join(directory, "packages.jsonl"), Packaged);
    const verdicts = yield* linesOf(path.join(directory, "verdicts.jsonl"), AdmissionVerdict);
    const nodes = yield* linesOf(path.join(directory, "nodes.raw.jsonl"), NodeRow);
    const attributes = yield* linesOf(
      path.join(directory, "open-attributes.raw.jsonl"),
      OpenAttributeRow,
    );
    const references = yield* linesOf(path.join(directory, "references.raw.jsonl"), ReferenceRow);
    const srcsets = yield* linesOf(path.join(directory, "srcsets.raw.jsonl"), SrcsetRow);
    const admittedNames = new Set(
      verdicts.flatMap((verdict) => (verdict._tag === "Admitted" ? [verdict.name] : [])),
    );
    const marks = yield* marksOf(nodes, attributes);
    const documentsOf = (scope: Scope) =>
      packages
        .filter((packaged) => packaged.scopes.includes(scope) && admittedNames.has(packaged.name))
        .map(({ digest, name, path: at }) => ({
          at,
          digest,
          marks: marks.get(keyOf({ package: name, path: at })) ?? [],
          name,
        }));
    const admitted = documentsOf("suite").toSorted((left, right) =>
      compareText(left.digest, right.digest),
    );
    const judged = packages.filter(({ scopes }) => scopes.includes("suite")).length;
    const moduleText = `/**
 * Each document the database admitted, by the SHA-256 of its bytes in lowercase hex, with its open
 * marks: each attribute only a wildcard admits, as the database holds it (\`OpenAttribute\`), at
 * the 0-based pre-order index of its element among the document's elements, the root 0, with its
 * namespace and local name. The documents are every document plate's free suites open, and every
 * QTI document of the example corpus and of plate's and pantry's fixtures, each admitted alone as a
 * one-document package. A test opens only these (\`#plate/test/admitted.ts\`), and a sweep reads only
 * these.
 *
 * Written by the admission run (\`packages/qti-pie/packages/pantry/scripts/admit.ts\`) at edullm
 * ${commit}: ${String(judged)} documents judged, ${String(admitted.length)} admitted, by the schema's laws at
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
> = new Map([
${admitted.map(({ digest, marks: held }) => `  ["${digest}", ${JSON.stringify(held)}],`).join("\n")}
]);
`;
    const target = path.join(import.meta.dirname, "../../plate/src/test/admitted-digests.ts");
    const digestByName = new Map<string, string>(
      admitted.map(({ digest, name }) => [name, digest]),
    );
    /**
     * The rows of the admitted documents in `plate`'s set, each with its document's digest, read
     * from the roster by its package's name.
     */
    const admittedRows = <Row extends { readonly package: string }>(rows: readonly Row[]) =>
      rows.flatMap((row) =>
        Option.match(Option.fromUndefinedOr(digestByName.get(row.package)), {
          onNone: () => [],
          onSome: (digest) => [{ ...row, digest }],
        }),
      );
    const dumps = [
      {
        file: "documents.jsonl",
        lines: admitted.map(({ at, digest }) => JSON.stringify({ digest, path: at })),
      },
      {
        file: "nodes.jsonl",
        lines: admittedRows(nodes).map(({ digest, kind, path: at, start }) =>
          JSON.stringify({ digest, kind, path: at, start }),
        ),
      },
      {
        file: "references.jsonl",
        lines: admittedRows(references).map(({ digest, kind, name, path: at, scope, start }) =>
          JSON.stringify({ digest, kind, name, path: at, scope, start }),
        ),
      },
      {
        file: "srcsets.jsonl",
        lines: admittedRows(srcsets).map(({ digest, kind, path: at, start }) =>
          JSON.stringify({ digest, kind, path: at, start }),
        ),
      },
      {
        file: "reference-attributes.jsonl",
        lines: grammar.references.referenceAttribute.rows.map(({ form, kind, name }) =>
          JSON.stringify({ form, kind, name }),
        ),
      },
      {
        file: "open-attributes.jsonl",
        lines: admittedRows(attributes).map((row) =>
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
    const home = yield* Config.String("HOME").pipe(Config.withDefault(homedir()));
    const cache = path.join(home, ".cache/qti-pie/admitted", commit);

    yield* fs.writeFileString(target, moduleText);
    yield* fs.makeDirectory(cache, { recursive: true });
    yield* Effect.forEach(
      dumps.flatMap(({ file, lines }) => [
        { at: path.join(directory, file), text: lines.map((line) => `${line}\n`).join("") },
        { at: path.join(cache, file), text: lines.map((line) => `${line}\n`).join("") },
      ]),
      ({ at, text }) => fs.writeFileString(at, text),
      { discard: true },
    );
    yield* Option.match(snapshot, {
      onNone: () => Effect.void,
      onSome: (file) =>
        fs.writeFileString(
          file,
          documentsOf("snapshot")
            .map(({ digest, marks: held }) => `${JSON.stringify({ digest, marks: held })}\n`)
            .join(""),
        ),
    });
    yield* Console.log(
      `${String(admitted.length)} admitted documents written to ${target}, their rows to ${cache}`,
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
