/**
 * A refusal by the database as an author reads it, held to the law oracle, which judges the
 * package apart from the database: a QTI 3.0 package's manifest, `schemaversion` 3.0.0, refused
 * under `text-copy` (law `TextDomain`), its message placing the breach as the oracle places it
 * (the document and the element's path) and wording it as the oracle words it (the element's text
 * and the one value the 3.0.1 packaging profile's XSD enumerates).
 *
 * @module
 */
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, FileSystem, Layer, Option, Schema } from "effect";
import { describe, inject } from "vitest";
import { ErrorObject } from "#pantry/cli/output.ts";
import { exitCodeOf } from "#pantry/cli/run.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { localMediaStore } from "#pantry/package/media.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { qtiImport } from "#pantry/qti-import.ts";
import { captureCli, packageCopy } from "#pantry/test/cli.ts";
import { judge, lawsOf, shownBreach } from "#pantry/test/oracle.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

const fixtures = inject("fixtures");

/**
 * The media store the command line uses (`localMediaStore`).
 */
const cliMediaStore = localMediaStore.pipe(Layer.provide(NodeServices.layer));

describe("refusal.oracle.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, cliMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("cli_refusal")),
    ),
    { excludeTestServices: true },
  )("a refusal by the database, as the command line prints it", (it) => {
    it.effect(
      "--json import of a QTI 3.0 package, schemaversion 3.0.0, is refused under text-copy naming the manifest, the element's path, its value and the value the 3.0.1 profile admits, as the law oracle words the breach",
      () =>
        Effect.gen(function* versionRefused() {
          const fs = yield* FileSystem.FileSystem;
          const copy = yield* packageCopy(fixtures.simple, "copy-output-schemaversion");
          const manifest = path.join(copy, "imsmanifest.xml");
          const text = yield* fs.readFileString(manifest);
          const older = text.replace(
            "<schemaversion>3.0.1</schemaversion>",
            "<schemaversion>3.0.0</schemaversion>",
          );
          assert.notStrictEqual(older, text, "the manifest states schemaversion 3.0.1");
          yield* fs.writeFileString(manifest, older);

          const { exit, stderr } = yield* captureCli(
            qtiImport,
            ["--json", copy, "copy-output-schemaversion"],
            Option.none(),
          );
          const error = Schema.decodeUnknownSync(Schema.fromJsonString(ErrorObject))(stderr);
          const judgment = yield* judge(
            yield* readEntries(PackageLocation.Directory({ path: copy })),
            grammar,
            lawsOf(grammar),
          );
          const breaches = (judgment._tag === "Judged" ? judgment.breaches : []).filter(
            ({ law }) => law === "TextDomain",
          );

          assert.strictEqual(exitCodeOf(exit), 1, stderr);
          assert.strictEqual(error.kind, "import-refused", error.message);
          assert.deepStrictEqual(error.refusal?.rules, ["text-copy"], error.message);
          assert.include(
            error.message,
            "at imsmanifest.xml/",
            "the refusal names the document and the element's path in it",
          );
          assert.include(
            error.message,
            `"3.0.0" is not among the 1 values of cp:schemaversion's text: 3.0.1`,
            "the 3.0.1 packaging profile (imsqtiv3p0p1_imscpv1p2_v1p0.xsd) enumerates schemaversion's one value, 3.0.1",
          );
          assert.strictEqual(breaches.length, 1, "the law oracle finds the one TextDomain breach");
          for (const breach of breaches) {
            assert.include(
              error.message,
              shownBreach(breach, grammar),
              "the refusal places and words the breach as the law oracle, judging the package apart from the database, does",
            );
          }
        }),
    );
  });
});
