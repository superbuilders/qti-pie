/**
 * `UploaderAppLayer` and `AuthorAppLayer` with no database: each built from its committed served
 * module and released at once; a `Db` of each login's role opened on them, the uploader's offering
 * its publish, `insertWrite`, and the one read the publish needs before it, `itemTraitsOf` (the
 * traits of the items of another package its item refs name, which a write that founds a package
 * cannot read itself and so states as facts), the author's its reads and no write; and the
 * only migration artifacts the production path imports are those two modules, by the layer module
 * alone.
 *
 * The layers import the uploader's and the author login's served modules,
 * `#migrations/qti/served/uploader_app.ts` and `#migrations/qti/served/author_app.ts`, the one form
 * grizzle serves a login in (b7ad3e46; a TypeScript module since d5b986329), so only a process that
 * imports the layer module, the command line or a test, parses the served files; an application
 * builds its own `DbLayer`s over its own served modules. grizzle's `DbLayer.make`
 * loads the module's workloads and compiles nothing, and its pool opens no session until a `Db`
 * asks for one. Test support may import the snapshot as a module, since only a test evaluates it.
 *
 * Oracle: grizzle's `DbLayer.make`; and a search of every production module of `src` (no test, no
 * test support under `src/test/`) for a static, type-only or dynamic import, or a re-export, of a
 * `#migrations/` specifier. `import.meta.resolve` only names a path, and is no import.
 */
import { regex } from "arkregex";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it, layer } from "@effect/vitest";
import { Cause, ConfigProvider, Effect, Exit, FileSystem, Layer } from "effect";
import {
  authorDb,
  ImportLive,
  loaderWriters,
  RoundtripLive,
  uploaderDb,
} from "#pantry/db/layer.ts";
import { AuthorLogin, UploaderLogin } from "#pantry/db/served.ts";
import { logins } from "#pantry/installations.ts";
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
 * the test runs the same whatever database the run has opened, or none. The process count is the
 * command line's, one process opening the installation's logins (`#pantry/db/pool.ts`).
 */
const unusedServer = {
  QTI_PIE_PG_DATABASE: "layer_unused",
  QTI_PIE_PG_HOST: "localhost",
  QTI_PIE_PG_PORT: "1",
  QTI_PIE_PG_PROCESSES: "1",
  QTI_PIE_PG_ROUTING: "direct",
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

/**
 * The two logins' layers, as the command line's round trip builds them.
 */
const loginLayers = RoundtripLive;

/**
 * Run `use` over `layers`, built from {@link unusedServer} with a CA and a secrets folder of this
 * run's own, so a concurrent run of the suite never rewrites the CA this one reads, and released
 * once it returns. Oracle: grizzle itself, `DbLayer.make` and `Db.open`. Bound: the logins the
 * layers serve and their committed served modules; residual none.
 *
 * @param layers - The layers, which need only the settings and Node's services.
 * @param use - What runs over the layers.
 * @param settings - The settings beside the unused server's.
 * @returns What `use` returns; fails as the layers' build or `use` fails.
 */
const overLayers = <ROut, LE, A, E>(
  layers: Layer.Layer<ROut, LE>,
  use: Effect.Effect<A, E, ROut>,
  settings: Readonly<Record<string, string>>,
) =>
  Effect.gen(function* builtOver() {
    const fs = yield* FileSystem.FileSystem;
    const scratch = yield* scratchDirectory("layer-served-");
    const secrets = `${scratch}/secrets`;
    const ca = `${scratch}/ca.crt`;
    yield* fs.makeDirectory(secrets, { recursive: true });
    yield* fs.writeFileString(ca, unusedCa);

    return yield* use.pipe(
      Effect.provide(layers),
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown({
            ...unusedServer,
            ...settings,
            QTI_PIE_PG_CA: ca,
            QTI_PIE_PG_SECRETS: secrets,
          }),
        ),
      ),
    );
  }).pipe(Effect.scoped);

/**
 * Run `use` over {@link loginLayers}, as {@link overLayers} runs it.
 *
 * @param use - What runs over the layers.
 * @param settings - The settings beside the unused server's.
 * @returns What `use` returns; fails as the layers' build or `use` fails.
 */
const overLoginLayers = <A, E>(
  use: Effect.Effect<A, E, Layer.Success<typeof loginLayers>>,
  settings: Readonly<Record<string, string>>,
) => overLayers(loginLayers, use, settings);

layer(NodeServices.layer)("db/layer.ts, built from the committed served modules", (test) => {
  test.effect(
    "builds the uploader's and the author login's layers with no database, compiling nothing",
    () =>
      Effect.gen(function* layerBuilds() {
        const exit = yield* Effect.exit(overLoginLayers(Effect.void, {}));

        assert.isTrue(Exit.isSuccess(exit), Exit.isFailure(exit) ? Cause.pretty(exit.cause) : "");
      }),
  );

  test.effect(
    "opens the uploader's Db with insertWrite and its foreign traits read, and the author's with its reads and no write, contacting no database",
    () =>
      Effect.gen(function* dbsOpen() {
        const opened = yield* overLoginLayers(
          Effect.gen(function* opened() {
            const uploader = yield* uploaderDb;
            const author = yield* authorDb;

            return {
              author: Object.keys(author.workload),
              authorDecoder: (yield* AuthorLogin).decoder.kind,
              uploader: Object.keys(uploader.workload),
              uploaderDecoder: (yield* UploaderLogin).decoder.kind,
            };
          }),
          {},
        );

        assert.sameMembers(
          opened.uploader,
          [
            "insertItemWrite",
            "insertPackageWrite",
            "insertStimulusWrite",
            "insertTestWrite",
            "itemTraitsOf",
            "storedContentOf",
          ],
          "the uploader login's members are the four publishes, the read of the texts a publish need not send, and the read of another package's item traits a test states",
        );
        assert.strictEqual(
          opened.uploaderDecoder,
          "none",
          "grizzle gives a served login a decoder login exactly where a member of it serves a read, and the uploader login's file names none",
        );
        assert.sameMembers(
          opened.author,
          ["documentTextOf", "documentsOf", "filesOf", "manifestOf", "mediaOf", "packageOf"],
          "the author login's members are the export's reads, and no write",
        );
        assert.strictEqual(opened.authorDecoder, "decoderLogin");
      }),
  );
});

layer(NodeServices.layer)("db/layer.ts, a loader's writers", (test) => {
  test.effect(
    "counts a loader's writers by its pool, its process's share of the uploader login's limit as installed, so the writers of every process that opens the login at once never pass it, and refuses more processes than the limit admits",
    () =>
      Effect.gen(function* writersWithin() {
        const uploader =
          logins.find(({ name }) => name === "uploader_app") ?? assert.fail("no uploader login");
        const wrong: string[] = [];
        for (let processes = 1; processes <= uploader.connections; processes += 1) {
          const writers = yield* overLayers(ImportLive, loaderWriters, {
            QTI_PIE_PG_PROCESSES: String(processes),
          });
          if (writers < 1 || writers * processes > uploader.connections) {
            wrong.push(
              `${String(processes)} processes of ${String(writers)} writers each, past ${String(uploader.connections)}`,
            );
          }
        }

        const past = yield* Effect.exit(
          overLayers(ImportLive, loaderWriters, {
            QTI_PIE_PG_PROCESSES: String(uploader.connections + 1),
          }),
        );

        assert.deepStrictEqual({ past: Exit.isFailure(past), wrong }, { past: true, wrong: [] });
      }),
  );
});

layer(NodeServices.layer)("db/layer.ts, the round trip's layers", (test) => {
  test.effect(
    "run the password command, which may ask the terminal for a sign-in, for one login at a time, never two at once",
    () =>
      Effect.gen(function* oneAtATime() {
        const fs = yield* FileSystem.FileSystem;
        const scratch = yield* scratchDirectory("layer-password-");
        const log = `${scratch}/runs.log`;
        const command = `${scratch}/password.sh`;
        yield* fs.writeFileString(
          command,
          `#!/bin/sh\necho "start $1" >> '${log}'\nsleep 0.3\necho "end $1" >> '${log}'\nprintf unused\n`,
        );
        yield* fs.chmod(command, 0o700);

        const exit = yield* Effect.exit(
          overLoginLayers(Effect.void, { QTI_PIE_PG_PASSWORD_COMMAND: command }),
        );
        const runs = (yield* fs.readFileString(log)).trim().split("\n");

        assert.isTrue(Exit.isSuccess(exit), Exit.isFailure(exit) ? Cause.pretty(exit.cause) : "");
        assert.isAtLeast(runs.length, 4, runs.join("; "));
        assert.isTrue(
          runs.every((line, at) => line.startsWith(at % 2 === 0 ? "start " : "end ")),
          `each run ends before the next starts, as one terminal's input can serve one sign-in at a time: ${runs.join("; ")}`,
        );
      }).pipe(Effect.scoped),
  );
});

describe("db/layer.ts, read from disk", () => {
  it("imports two migration artifacts on the production path, the uploader's and the author login's served modules, by the layer alone", () => {
    const imported = readdirSync(sourceRoot, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
      .map((entry) => path.relative(sourceRoot, path.join(entry.parentPath, entry.name)))
      .filter(isProduction)
      .flatMap((file) =>
        migrationImports(readFileSync(path.join(sourceRoot, file), "utf-8")).map(
          (specifier) => `${file}: ${specifier}`,
        ),
      );

    assert.deepStrictEqual(imported, [
      `${path.join("db", "layer.ts")}: #migrations/qti/served/author_app.ts`,
      `${path.join("db", "layer.ts")}: #migrations/qti/served/uploader_app.ts`,
    ]);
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
