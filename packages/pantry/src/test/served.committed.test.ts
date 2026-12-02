/**
 * Witnesses that the committed served files are laid out as grizzle lays them out, one served file,
 * one served module and its declaration per configured login
 * (`migrations/<schema>/served/<login>.json`, `<login>.js` and `<login>.d.ts`, grizzle 5421d243),
 * and none for another, and that the author login's `DbLayer` (`#pantry/db/layer.ts`) imports one
 * of them: so a login added, renamed or removed in source without `grizzle generate` fails here, in
 * the free suite, with no database and no cluster.
 *
 * That each committed file and module is the one `grizzle generate` writes from the schema and the
 * workloads in source is `grizzle check`'s to hold (it refuses an edited, missing or extra served
 * module and a served file its compile does not write, b7ad3e46), which pantry's trunk runs
 * (`grizzle:check`) and which reads no server: a config's connection is an Effect only `migrate`,
 * `drift`, `roles` and `uninstall` run (afd4af3c).
 *
 * Its bound is every file in a `served/` folder under `migrations/`, held to {@link configured},
 * which mirrors `grizzle.config.ts`'s installations' logins.
 *
 * @see https://github.com/bjornpagen/grizzle/blob/d7a6603283540029309ec4c9d0b60352f125b243/packages/grizzle/src/cli/check.ts
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { readFileSync } from "node:fs";
import path from "node:path";
import type * as g from "@bjornpagen/grizzle";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, FileSystem } from "effect";
import { AuthorApp } from "#pantry/qti/logins.ts";

/**
 * The package's `migrations` folder, which `grizzle.config.ts` names and grizzle lays out as
 * `<schema>/snapshot.json` beside `<schema>/served/<login>.json`, `<login>.js` and `<login>.d.ts`.
 */
const migrationsDirectory = path.resolve(import.meta.dirname, "..", "..", "migrations");

/**
 * The logins `grizzle.config.ts` configures, each with the folder of its schema under
 * {@link migrationsDirectory}: the author application over `Qti`. This list mirrors its
 * installations' `logins`, and the folder scan holds the committed served files to it.
 */
const configured: readonly { readonly login: g.AnyLogin; readonly schema: string }[] = [
  { login: AuthorApp, schema: "qti" },
];

/**
 * The served module the author login's `DbLayer` imports, as the package's imports map names it.
 */
const layerServed = "#migrations/qti/served/author_app.js";

layer(NodeServices.layer)("the committed served files", (live) => {
  live.effect(
    "holds a served file and a served module for each configured login, and none for another, as grizzle lays them out (<schema>/served/<login>.json, .js and .d.ts): every folder named served under migrations/",
    () =>
      Effect.gen(function* servedFiles() {
        const fs = yield* FileSystem.FileSystem;
        const entries = yield* fs.readDirectory(migrationsDirectory, { recursive: true });
        const committed = entries.filter(
          (entry) => path.basename(path.dirname(entry)) === "served",
        );

        assertThat(
          committed,
          multisetOf(
            configured.flatMap(({ login, schema }) => [
              path.join(schema, "served", `${login.name}.json`),
              path.join(schema, "served", `${login.name}.js`),
              path.join(schema, "served", `${login.name}.d.ts`),
            ]),
          ),
          `the served files under ${migrationsDirectory} are not one file, one module and one declaration per login of grizzle.config.ts: list a new login in \`configured\` here, or run \`pnpm exec grizzle generate\` in packages/pantry, which removes the files of a login the config no longer lists`,
        );
        assert.include(
          readFileSync(path.join(import.meta.dirname, "..", "db", "layer.ts"), "utf-8"),
          `from "${layerServed}"`,
          "the author login's DbLayer imports the author login's served module",
        );
        assert.include(
          configured.map(({ login, schema }) => `#migrations/${schema}/served/${login.name}.js`),
          layerServed,
          "the module the author login's DbLayer imports is one this witness holds to a configured login",
        );
      }),
  );
});
