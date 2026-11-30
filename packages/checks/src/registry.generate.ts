/**
 * Writes `#checks/registry.generated.ts`, the digest of the rules the check ETL runs: everything
 * `#checks/check.ts` reaches through its imports, each resolved by Node's own resolver from the
 * file that names it (`import.meta.resolve` with the file as its parent, which Node takes under
 * `--experimental-import-meta-resolve`, the scripts' flag). A file of this repository's packages is
 * followed and framed by its path and bytes; a package outside them is framed by its name and
 * version, and not followed: a vendored submodule's package by the submodule's checked-out commit
 * (grizzle and grizzle-text, `vendor/grizzle`), an installed one by the version its `package.json`
 * states, which the frozen lockfile fixes (saxes, effect, arkregex), and Node's built-ins by Node's
 * version. A specifier the resolver cannot resolve, or that resolves anywhere else, stops the
 * generator: nothing the rules reach escapes the digest. The registry version every pull states is
 * drawn from it (`#checks/pull.ts` registryVersion).
 *
 * With `--check`, it exits 1 where the committed file is not what it would write, which the
 * package's test runs first, so a rule, or a parser under it, changed without its digest fails.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Sha256 } from "@bjornpagen/grizzle";
import { regex } from "arkregex";
import { Effect, Schema } from "effect";
import { framed } from "#checks/framing.ts";

/**
 * A specifier the generator could not place: unresolved, or resolved outside every place it frames.
 */
class SpecifierUnplaced extends Schema.TaggedError<SpecifierUnplaced>()("SpecifierUnplaced", {
  file: Schema.String,
  reason: Schema.String,
  specifier: Schema.String,
}) {
  /**
   * The file, the specifier and why.
   */
  override get message(): string {
    return `${this.file}: "${this.specifier}" ${this.reason}`;
  }
}

/**
 * Node resolves a specifier from the file that names it only under
 * `--experimental-import-meta-resolve`; without it, every specifier would resolve from this file.
 */
class ResolverUnparented extends Schema.TaggedError<ResolverUnparented>()("ResolverUnparented", {
  flag: Schema.String,
}) {
  /**
   * The flag to run the generator with.
   */
  override get message(): string {
    return `run the generator as node ${this.flag} src/registry.generate.ts (pnpm run generate)`;
  }
}

/**
 * The committed digest is not the one the rules give.
 */
class RegistryStale extends Schema.TaggedError<RegistryStale>()("RegistryStale", {
  file: Schema.String,
}) {
  /**
   * The file, and the command that writes it again.
   */
  override get message(): string {
    return `${this.file} is not the digest of the rules it covers: run pnpm run generate`;
  }
}

/**
 * A module specifier an import, an export or a dynamic import names.
 */
const specifier = regex(`(?:from|import)\\s*\\(?\\s*"([^"]+)"`, "g");

/**
 * The repository's root.
 */
const root = fileURLToPath(new URL("../../../", import.meta.url));

/**
 * The file the generator writes, which the digest leaves out.
 */
const generated = path.join(root, "packages/checks/src/registry.generated.ts");

/**
 * The file the digest starts from: the rules, which decide every verdict.
 */
const start = path.join(root, "packages/checks/src/check.ts");

/**
 * Where a specifier lands: a repository file to follow, or a package to frame by its version.
 */
type Placed =
  | { readonly file: string; readonly kind: "file" }
  | { readonly folder: string; readonly kind: "package" };

/**
 * A package's manifest: its name, its version where it states one, and the packages it needs at
 * run time.
 */
const Manifest = Schema.fromJsonString(
  Schema.Struct({
    dependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
    name: Schema.String,
    optionalDependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
    peerDependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
    version: Schema.optionalKey(Schema.String),
  }),
);

/**
 * The folder of the package that holds a resolved file: the nearest folder above it with a
 * `package.json` that names a package.
 */
const packageFolderOf = (resolved: string) =>
  Effect.gen(function* packageFolder() {
    for (let folder = path.dirname(resolved); folder !== path.dirname(folder);) {
      const file = path.join(folder, "package.json");

      if (
        existsSync(file) &&
        Schema.decodeUnknownOption(Manifest)(readFileSync(file, "utf8"))._tag === "Some"
      ) {
        return realpathSync(folder);
      }

      folder = path.dirname(folder);
    }

    return yield* new SpecifierUnplaced({
      file: resolved,
      reason: "has no package.json with a name above it",
      specifier: resolved,
    });
  });

/**
 * A package folder's manifest.
 */
const manifestAt = (folder: string) =>
  Schema.decodeUnknownEffect(Manifest)(readFileSync(path.join(folder, "package.json"), "utf8"));

/**
 * A git command's output in a folder, trimmed.
 */
const git = (cwd: string, args: readonly string[]): string =>
  execFileSync("git", ["-C", cwd, ...args])
    .toString()
    .trim();

/**
 * The commit the superproject records for a vendored submodule (its gitlink), refusing a submodule
 * whose checkout is another commit or holds uncommitted changes.
 */
const gitlinkOf = (submodule: string) =>
  Effect.gen(function* gitlink() {
    const recorded = git(root, ["ls-tree", "--object-only", "HEAD", submodule]);
    const checkedOut = git(path.join(root, submodule), ["rev-parse", "HEAD"]);
    const dirty = git(path.join(root, submodule), ["status", "--porcelain"]);

    if (recorded !== checkedOut || dirty !== "") {
      return yield* new SpecifierUnplaced({
        file: submodule,
        reason: `is not the commit the superproject records (${recorded}) clean: checked out ${checkedOut}${dirty === "" ? "" : ", with changes"}`,
        specifier: submodule,
      });
    }

    return recorded;
  });

/**
 * A package's entry in the digest: its name and version, a vendored one's version its submodule's
 * gitlink; refusing an installed package whose manifest states no version.
 */
const entryOf = (folder: string) =>
  Effect.gen(function* entry() {
    const manifest = yield* manifestAt(folder);
    const relative = path.relative(root, folder);

    if (relative.startsWith(`vendor${path.sep}`)) {
      const submodule = relative.split(path.sep).slice(0, 2).join(path.sep);

      return `${manifest.name}@${submodule}@${yield* gitlinkOf(submodule)}`;
    }

    if (manifest.version === undefined) {
      return yield* new SpecifierUnplaced({
        file: folder,
        reason: `is ${manifest.name}, whose package.json states no version`,
        specifier: manifest.name,
      });
    }

    return `${manifest.name}@${manifest.version}`;
  });

/**
 * Where one specifier of a file lands, by Node's resolver: a repository file to follow, or the
 * folder of a package outside the repository's files. A Node built-in is refused: the digest would
 * frame the machine's Node.
 */
const placedOf = (file: string, name: string) =>
  Effect.gen(function* place() {
    const url = yield* Effect.try({
      catch: () => new SpecifierUnplaced({ file, reason: "resolves nowhere", specifier: name }),
      try: () => import.meta.resolve(name, pathToFileURL(file).href),
    });

    if (!url.startsWith("file:")) {
      return yield* new SpecifierUnplaced({
        file,
        reason: `resolves to ${url}, which the rules may not import`,
        specifier: name,
      });
    }

    const resolved = realpathSync(fileURLToPath(url));
    const relative = path.relative(root, resolved);

    if (relative.startsWith(`packages${path.sep}`) && !relative.includes("node_modules")) {
      return { file: resolved, kind: "file" } satisfies Placed;
    }

    if (relative.startsWith(`vendor${path.sep}`) || relative.includes("node_modules")) {
      return { folder: yield* packageFolderOf(resolved), kind: "package" } satisfies Placed;
    }

    return yield* new SpecifierUnplaced({
      file,
      reason: `resolves to ${relative}, outside the packages, the vendored submodules and node_modules`,
      specifier: name,
    });
  });

/**
 * The installed folder of a package's dependency, as Node finds it: the nearest `node_modules`
 * above the package's own folder that holds it; none for an optional or peer dependency absent.
 */
const dependencyFolderOf = (folder: string, dependency: string): string | undefined => {
  for (let above = folder; above !== path.dirname(above); above = path.dirname(above)) {
    const candidate = path.join(above, "node_modules", dependency, "package.json");

    if (existsSync(candidate)) {
      return realpathSync(path.dirname(candidate));
    }
  }

  return undefined;
};

/**
 * Every package a package needs at run time, transitively: its dependencies, and its optional and
 * peer dependencies where installed. A required dependency not installed is refused.
 */
const closureOf = (folders: readonly string[]) =>
  Effect.gen(function* closure() {
    const seen = new Set<string>();
    const pending = [...folders];

    while (pending.length > 0) {
      const folder = pending.pop() ?? "";

      if (seen.has(folder)) {
        continue;
      }

      seen.add(folder);

      const manifest = yield* manifestAt(folder);

      for (const dependency of Object.keys(manifest.dependencies ?? {})) {
        const found = dependencyFolderOf(folder, dependency);

        if (found === undefined) {
          return yield* new SpecifierUnplaced({
            file: folder,
            reason: `is a dependency of ${manifest.name} that is not installed`,
            specifier: dependency,
          });
        }

        pending.push(found);
      }

      for (const dependency of [
        ...Object.keys(manifest.optionalDependencies ?? {}),
        ...Object.keys(manifest.peerDependencies ?? {}),
      ]) {
        const found = dependencyFolderOf(folder, dependency);

        if (found !== undefined) {
          pending.push(found);
        }
      }
    }

    return [...seen];
  });

/**
 * Every repository file the start reaches, and every package outside, the dependency closure of
 * each among them, each once, sorted.
 */
const reached = Effect.gen(function* reach() {
  const files = new Set<string>();
  const folders = new Set<string>();
  const pending = [start];

  while (pending.length > 0) {
    const file = pending.pop() ?? "";

    if (files.has(file) || file === generated) {
      continue;
    }

    files.add(file);

    for (const match of readFileSync(file, "utf8").matchAll(specifier)) {
      const placed = yield* placedOf(file, match[1] ?? "");

      if (placed.kind === "file") {
        pending.push(placed.file);
      } else {
        folders.add(placed.folder);
      }
    }
  }

  const entries = yield* Effect.forEach(yield* closureOf([...folders]), entryOf);

  return {
    files: [...files].map((file) => path.relative(path.join(root, "packages"), file)).toSorted(),
    packages: [...new Set(entries)].toSorted(),
  };
});

/**
 * The generated file's text: the digest's 32 bytes, the files and the packages it covers.
 */
const textOf = Effect.gen(function* text() {
  const { files, packages } = yield* reached;
  const encoder = new TextEncoder();
  const digest = Sha256.ofBytes(
    framed([
      ...files.flatMap((file) => [
        encoder.encode(file),
        readFileSync(path.join(root, "packages", file)),
      ]),
      ...packages.map((entry) => encoder.encode(entry)),
    ]),
  );

  return `/**
 * The digest of the rules the check ETL runs, written by \`#checks/registry.generate.ts\`: the
 * SHA-256 of the framed paths and bytes of every file below, then every package's name and
 * version. Do not edit; run \`pnpm run generate\`.
 *
 * @module
 */

/**
 * The files the digest covers, by path under \`packages/\`.
 */
export const rulesFiles = ${JSON.stringify(files)} as const;

/**
 * The packages outside the repository the digest covers, each its name and version.
 */
export const rulesPackages = ${JSON.stringify(packages)} as const;

/**
 * The rules' digest, 32 bytes.
 */
export const rulesDigest: readonly number[] = ${JSON.stringify([...digest])};
`;
});

const program = Effect.gen(function* generate() {
  const flag = "--experimental-import-meta-resolve";

  if (!process.execArgv.includes(flag)) {
    return yield* new ResolverUnparented({ flag });
  }

  const formatted = execFileSync(
    path.join(root, "node_modules", ".bin", "oxfmt"),
    [`--stdin-filepath=${generated}`],
    { input: yield* textOf },
  ).toString();

  if (process.argv.includes("--check")) {
    if (readFileSync(generated, "utf8") !== formatted) {
      yield* new RegistryStale({ file: path.relative(root, generated) });
    }

    return;
  }

  writeFileSync(generated, formatted);
});

await Effect.runPromise(program);
