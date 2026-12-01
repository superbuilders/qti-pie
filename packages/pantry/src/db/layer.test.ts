/**
 * `AuthorAppLayer` with no database: built from the committed served module and released at once,
 * and the one migration artifact the production path imports is that module, by the layer, when
 * it is built.
 *
 * The layer imports the author login's served module, `#migrations/qti/served/author_app.ts`, the
 * one form grizzle serves a login in (b7ad3e46), by a dynamic import inside its build
 * (`#pantry/db/layer.ts`), so evaluating a production module parses none of the served file's
 * megabytes. grizzle's `DbLayer.make` loads the module's workloads and compiles nothing, and its
 * pool opens no session until a `Db` asks for one. Test support may import the snapshot as a
 * module, since only a test evaluates it.
 *
 * Oracle: grizzle's `DbLayer.make`, beside the layer's own `ServedLoadError` for a module it cannot
 * import, such as one whose served file is a git-lfs pointer; and a search of every production
 * module of `src` (no test, no test support under `src/test/`) for a static, type-only or dynamic
 * import, or a re-export, of a `#migrations/` specifier. `import.meta.resolve` only names a path,
 * and is no import.
 */
import { regex } from "arkregex";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it, layer } from "@effect/vitest";
import { Cause, ConfigProvider, Effect, Exit, FileSystem } from "effect";
import { AuthorAppLayer } from "#pantry/db/layer.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";

/**
 * The package's `src` folder.
 */
const sourceRoot = path.resolve(import.meta.dirname, "..");

/**
 * The CA the layer is given. grizzle reads it as PEM text when the layer is built and hands it to
 * TLS only when a session connects, which no session here does.
 */
const unusedCa = "an unused CA: this layer is built and released without connecting\n";

/**
 * The server the layer is given, every setting a connection requires (`#pantry/db/connection.ts`
 * refuses a missing one by name) but the CA and the secrets folder, which the test makes: never
 * reached, since no session connects. They are the test's own, never the process environment's, so
 * the test runs the same with a lease set or none.
 */
const unusedServer = {
  QTI_PIE_PG_DATABASE: "layer_unused",
  QTI_PIE_PG_HOST: "localhost",
  QTI_PIE_PG_PORT: "1",
} as const;

/**
 * Find the migration artifacts a module's text imports: each `#migrations/` specifier of an
 * `import … from`, an `export … from`, a bare `import`, an `import(…)` call or an `import(…)` type.
 *
 * @param text - The module's text.
 * @returns The specifiers, in order.
 */
const migrationImports = (text: string): readonly string[] =>
  [
    ...text.matchAll(
      regex(
        "\\b(?:from\\s*|import\\s*\\(\\s*|^[ \t]*import\\s+)[\"'](?<specifier>#migrations/[^\"']+)[\"']",
        "gmu",
      ),
    ),
  ].map(({ groups }) => groups?.["specifier"] ?? "");

/**
 * Test whether a module of `src` is on the production path: neither a test nor test support.
 *
 * @param file - The module's path relative to `src`.
 * @returns Whether a production module may evaluate it.
 */
const isProduction = (file: string): boolean =>
  !file.endsWith(".test.ts") && !file.startsWith(`test${path.sep}`);

layer(NodeServices.layer)("db/layer.ts, built from the committed served module", (test) => {
  test.effect("builds the author login's layer with no database, compiling nothing", () =>
    Effect.gen(function* layerBuilds() {
      const fs = yield* FileSystem.FileSystem;
      /**
       * A folder of this run's own, so a concurrent run of the suite never rewrites the CA this one
       * reads.
       */
      const scratch = yield* scratchDirectory("layer-served-");
      const secrets = `${scratch}/secrets`;
      const ca = `${scratch}/ca.crt`;
      yield* fs.makeDirectory(secrets, { recursive: true });
      yield* fs.writeFileString(ca, unusedCa);

      /**
       * The layer's build, with no session. Oracle: grizzle itself, `DbLayer.make`, and the
       * layer's own `ServedLoadError` for a module it cannot import, such as one whose served
       * file is a git-lfs pointer. Bound: the one login and its committed served module; residual
       * none.
       */
      const exit = yield* Effect.provide(Effect.void, AuthorAppLayer).pipe(
        Effect.provide(
          ConfigProvider.layer(
            ConfigProvider.fromUnknown({
              ...unusedServer,
              QTI_PIE_PG_CA: ca,
              QTI_PIE_PG_SECRETS: secrets,
            }),
          ),
        ),
        Effect.exit,
      );

      assert.isTrue(Exit.isSuccess(exit), Exit.isFailure(exit) ? Cause.pretty(exit.cause) : "");
    }).pipe(Effect.scoped),
  );
});

describe("db/layer.ts, read from disk", () => {
  it("imports one migration artifact on the production path, the author login's served module, by the layer's dynamic import inside its build", () => {
    const imported = readdirSync(sourceRoot, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
      .map((entry) => path.relative(sourceRoot, path.join(entry.parentPath, entry.name)))
      .filter(isProduction)
      .flatMap((file) =>
        migrationImports(readFileSync(path.join(sourceRoot, file), "utf-8")).map(
          (specifier) => `${file}: ${specifier}`,
        ),
      );

    const layerText = readFileSync(path.join(sourceRoot, "db", "layer.ts"), "utf-8");

    assert.deepStrictEqual(imported, [
      `${path.join("db", "layer.ts")}: #migrations/qti/served/author_app.ts`,
    ]);
    assert.include(
      layerText,
      'import("#migrations/qti/served/author_app.ts")',
      "the layer imports the served module dynamically, when it is built",
    );
    assert.notMatch(
      layerText,
      regex("\\bfrom\\s*[\"']#migrations/", "u"),
      "and imports no migration artifact statically",
    );
  });

  it("finds a planted import of a migration artifact in each form on the production path, and none in test support", () => {
    assert.deepStrictEqual(
      migrationImports(
        [
          'import file from "#migrations/qti/served/author_app.json" with { type: "json" };',
          'const read = Effect.promise(() => import("#migrations/qti/snapshot.json"));',
          'import type { Snapshot } from "#migrations/qti/types.ts";',
          'export { fingerprint } from "#migrations/qti/fingerprint.ts";',
          'const at = fileURLToPath(import.meta.resolve("#migrations/qti/served/author_app.json"));',
        ].join("\n"),
      ),
      [
        "#migrations/qti/served/author_app.json",
        "#migrations/qti/snapshot.json",
        "#migrations/qti/types.ts",
        "#migrations/qti/fingerprint.ts",
      ],
      "the rule finds a static import of the served file, a dynamic import of the snapshot inside a layer's effect, a type-only import and a re-export, and not the served file's path as `#pantry/db/served.ts` resolves it, which reads no module",
    );
    assert.deepStrictEqual(
      [
        path.join("db", "layer.ts"),
        path.join("import", "package.ts"),
        path.join("db", "layer.test.ts"),
        path.join("test", "scratch.ts"),
      ].map(isProduction),
      [true, true, false, false],
      "a planted read on the production path counts, and the same read in a test or in test support does not",
    );
  });
});
