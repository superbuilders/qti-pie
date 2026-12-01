/**
 * The digest of the rules the check ETL runs, the library `#checks/registry.generate.ts` writes
 * `#checks/registry.generated.ts` with: everything `#checks/check.ts` reaches through its imports,
 * each resolved by Node's own resolver from the file that names it (`import.meta.resolve` with the
 * file as its parent, which Node takes under `--experimental-import-meta-resolve`, the scripts'
 * flag). A file of the tree, a package's of this repository or a vendored submodule's, is followed
 * and framed by its path and bytes, so the digest is the same in any tree shape, a checkout or an
 * archive with no `.git` anywhere, and reads no git; an installed package is framed by its name and
 * the version its `package.json` states, which the frozen lockfile fixes, with its dependency
 * closure. A Node built-in, a specifier the resolver cannot resolve, or one that resolves anywhere
 * else stops it: nothing the rules reach escapes the digest. The registry version every pull states
 * is drawn from it (`#checks/pull.ts` registryVersion).
 *
 * @module
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Sha256 } from "@bjornpagen/grizzle";
import { regex } from "arkregex";
import { Effect, Schema } from "effect";
import { framed } from "#checks/framing.ts";

/**
 * A specifier the generator could not place: unresolved, or resolved outside every place it frames.
 */
export class SpecifierUnplaced extends Schema.TaggedError<SpecifierUnplaced>()(
  "SpecifierUnplaced",
  {
    file: Schema.String,
    reason: Schema.String,
    specifier: Schema.String,
  },
) {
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
export class ResolverUnparented extends Schema.TaggedError<ResolverUnparented>()(
  "ResolverUnparented",
  {
    flag: Schema.String,
  },
) {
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
export class RegistryStale extends Schema.TaggedError<RegistryStale>()("RegistryStale", {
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
 * Where the digest reads: a tree's root (any shape: a checkout, an archive with no `.git`
 * anywhere), the file it starts from, and the generated file it leaves out, each a path from the
 * root.
 */
export interface RulesTree {
  readonly generated: string;
  readonly root: string;
  readonly start: string;
}

/**
 * Where a specifier lands: a tree file to follow and frame by its bytes (a package's of this
 * repository, or a vendored submodule's), or an installed package to frame by its version.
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
 * An installed package's entry in the digest: its name and version; refusing one whose manifest
 * states no version.
 */
const entryOf = (folder: string) =>
  Effect.gen(function* entry() {
    const manifest = yield* manifestAt(folder);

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
 * Where one specifier of a file lands, by Node's resolver: a tree file to follow (under `packages/`
 * or `vendor/`, outside every `node_modules`), or the folder of an installed package. A Node
 * built-in is refused: the digest would frame the machine's Node.
 */
const placedOf = (root: string, file: string, name: string) =>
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

    if (relative.includes("node_modules")) {
      return { folder: yield* packageFolderOf(resolved), kind: "package" } satisfies Placed;
    }

    if (relative.startsWith(`packages${path.sep}`) || relative.startsWith(`vendor${path.sep}`)) {
      return { file: resolved, kind: "file" } satisfies Placed;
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
 * Every tree file the start reaches, by its path from the root, and every installed package, the
 * dependency closure of each among them, each once, sorted.
 */
export const rulesOf = (tree: RulesTree) =>
  Effect.gen(function* reach() {
    const root = realpathSync(tree.root);
    const generated = path.join(root, tree.generated);
    const files = new Set<string>();
    const folders = new Set<string>();
    const pending = [path.join(root, tree.start)];

    while (pending.length > 0) {
      const file = pending.pop() ?? "";

      if (files.has(file) || file === generated) {
        continue;
      }

      files.add(file);

      for (const match of readFileSync(file, "utf8").matchAll(specifier)) {
        const placed = yield* placedOf(root, file, match[1] ?? "");

        if (placed.kind === "file") {
          pending.push(placed.file);
        } else {
          folders.add(placed.folder);
        }
      }
    }

    const entries = yield* Effect.forEach(yield* closureOf([...folders]), entryOf);

    return {
      files: [...files].map((file) => path.relative(root, file)).toSorted(),
      packages: [...new Set(entries)].toSorted(),
    };
  });

/**
 * The rules' digest: the SHA-256 of the framed paths and bytes of every tree file, then every
 * installed package's name and version.
 */
export const rulesDigestOf = (
  root: string,
  rules: { readonly files: readonly string[]; readonly packages: readonly string[] },
): Sha256 => {
  const encoder = new TextEncoder();

  return Sha256.ofBytes(
    framed([
      ...rules.files.flatMap((file) => [encoder.encode(file), readFileSync(path.join(root, file))]),
      ...rules.packages.map((entry) => encoder.encode(entry)),
    ]),
  );
};

/**
 * The generated file's text, unformatted: the digest's 32 bytes, the files and the packages it
 * covers.
 */
export const registryTextOf = (tree: RulesTree) =>
  Effect.gen(function* text() {
    const { files, packages } = yield* rulesOf(tree);
    const digest = rulesDigestOf(tree.root, { files, packages });

    return `/**
 * The digest of the rules the check ETL runs, written by \`#checks/registry.generate.ts\`: the
 * SHA-256 of the framed paths and bytes of every file below, by path from the repository's root,
 * then every installed package's name and version. Do not edit; run \`pnpm run generate\`.
 *
 * @module
 */

/**
 * The files the digest covers, by path from the repository's root, vendored ones among them.
 */
export const rulesFiles = ${JSON.stringify(files)} as const;

/**
 * The installed packages the digest covers, each its name and version.
 */
export const rulesPackages = ${JSON.stringify(packages)} as const;

/**
 * The rules' digest, 32 bytes.
 */
export const rulesDigest: readonly number[] = ${JSON.stringify([...digest])};
`;
  });
