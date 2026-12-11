import type * as g from "@bjornpagen/grizzle";
import { regex } from "arkregex";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import path from "node:path";
import { Effect, Exit, FileSystem, Layer, Option, Schema } from "effect";
import { describe, inject } from "vitest";
import { ImportData } from "#pantry/cli/import.ts";
import { RoundtripData } from "#pantry/cli/roundtrip.ts";
import { ErrorObject, successEnvelope } from "#pantry/cli/output.ts";
import { exitCodeOf } from "#pantry/cli/run.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { localMediaStore } from "#pantry/package/media.ts";
import { byPath, comparedEntriesOf, compareSource } from "#pantry/export/compare.ts";
import { admitHeldEntries } from "#pantry/import/admit.ts";
import { exportEntries } from "#pantry/export/package.ts";
import { boundBy } from "#pantry/db/deadline.ts";
import { caseSla } from "#pantry/test/deadline.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { qtiImport } from "#pantry/qti-import.ts";
import { qtiRoundtrip } from "#pantry/qti-roundtrip.ts";
import { packageNameOf } from "#pantry/import/extract.ts";
import { readPackage } from "#pantry/import/admit.ts";
import { nameHexOf, nameOfHex } from "#pantry/qti/limits.ts";
import { captureCli, packageCopy } from "#pantry/test/cli.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

const fixtures = inject("fixtures");

/**
 * The report the exporter gives for the package a run stored: its source read again and compared
 * with an export of the stored package (`compareSource`), the comparison `roundtrip` prints, the
 * export read again from the database.
 *
 * @param source - The package's directory.
 * @param named - The name it is stored under, as the envelope writes it: its hex.
 * @returns The report.
 */
const sourceReport = (source: string, named: string) =>
  Effect.gen(function* reportsSource() {
    const name: g.Sha256 = Option.getOrElse(nameOfHex(named), () =>
      assert.fail(`${named} is no package name`),
    );
    const entries = yield* readEntries(PackageLocation.Directory({ path: source }));
    const { documents } = yield* admitHeldEntries(entries);

    return yield* compareSource(
      byPath(comparedEntriesOf(documents.length, entries)),
      byPath(comparedEntriesOf(documents.length, yield* exportEntries(name, boundBy(caseSla)))),
    );
  });

/**
 * The envelope of `import`, as a reader decodes it from a line of standard output.
 */
const importEnvelope = Schema.fromJsonString(successEnvelope("import", ImportData));

/**
 * The envelope of `roundtrip`, whole.
 */
const roundtripEnvelope = Schema.fromJsonString(successEnvelope("roundtrip", RoundtripData));

/**
 * The last line of a jsonl run: the envelope without its entries.
 */
const summaryEnvelope = Schema.fromJsonString(
  successEnvelope(
    "roundtrip",
    Schema.Struct({
      differing: Schema.Number,
      export_dir: Schema.String,
      package: Schema.String,
    }),
  ),
);

/**
 * One entry line of a jsonl run.
 */
const entryLine = Schema.fromJsonString(
  Schema.Struct({
    outcome: Schema.Struct({ at: Schema.optionalKey(Schema.String), kind: Schema.String }),
    path: Schema.String,
  }),
);

/**
 * The media store the command line uses (`localMediaStore`), so a package the test imports
 * directly and one the command line imports meet one store, which the export reads.
 */
const cliMediaStore = localMediaStore.pipe(Layer.provide(NodeServices.layer));

describe("output.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, cliMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("output")),
    ),
    {
      excludeTestServices: true,
    },
  )("--output on the run's database", (it) => {
    it.effect(
      "--json import prints one line, the envelope with the package's name, its content's digest, and the same package again is unchanged under it",
      () =>
        Effect.gen(function* importJson() {
          const first = yield* captureCli(qtiImport, ["--json", fixtures.simple], Option.none());
          const again = yield* captureCli(qtiImport, ["--json", fixtures.simple], Option.none());

          assert.isTrue(Exit.isSuccess(first.exit), first.stderr);
          assert.isTrue(Exit.isSuccess(again.exit), again.stderr);
          assert.strictEqual(first.stdout.split("\n").length, 1);

          const stored = Schema.decodeUnknownSync(importEnvelope)(first.stdout);
          const repeated = Schema.decodeUnknownSync(importEnvelope)(again.stdout);

          assert.isTrue(stored.ok);
          assert.strictEqual(stored.schema_version, 1);
          if ("dry_run" in stored.data || "dry_run" in repeated.data) {
            assert.fail("a real import printed the dry-run arm");
          }

          const name = nameHexOf(
            packageNameOf(yield* readPackage(PackageLocation.Directory({ path: fixtures.simple }))),
          );
          assert.strictEqual(stored.data.package, name);
          assert.deepStrictEqual(
            repeated.data,
            { outcome: "unchanged", package: name },
            "the contract's identity: a package is keyed by its content's digest and an import mints nothing, so a second import of the same bytes names the same package and changes nothing, whatever the first found stored",
          );
        }),
    );

    it.effect(
      "--json roundtrip of a package whose item declares a relative namespace URI is refused under namespace-name, one error object, and dies on nothing",
      () =>
        Effect.gen(function* relativeNamespace() {
          const fs = yield* FileSystem.FileSystem;
          const copy = yield* packageCopy(fixtures.simple, "copy-output-relative-namespace");
          const item = path.join(copy, "choice.xml");
          const text = yield* fs.readFileString(item);
          const declared = text.replace(
            "<qti-assessment-item ",
            '<qti-assessment-item xmlns:rel="a/b" ',
          );
          assert.notStrictEqual(declared, text, "the item's root declares the prefix rel");
          yield* fs.writeFileString(item, declared);

          const { exit, stderr } = yield* captureCli(
            qtiRoundtrip,
            ["--json", "--yes", copy],
            Option.none(),
          );
          const error = Schema.decodeUnknownSync(Schema.fromJsonString(ErrorObject))(stderr);

          assert.strictEqual(
            exitCodeOf(exit),
            1,
            `Canonical XML 1.0 §2.1: "implementations of XML canonicalization MUST report an operation failure on documents containing relative namespace URIs", so no such document is admitted and its round trip is refused, never a defect: ${stderr}`,
          );
          assert.strictEqual(error.kind, "import-refused", error.message);
          assert.deepStrictEqual(error.refusal?.rules, ["namespace-name"], error.message);
        }),
    );

    it.effect(
      "--json roundtrip prints the exporter's report of the stored package, no differing",
      () =>
        Effect.gen(function* roundtripJson() {
          const copy = yield* packageCopy(fixtures.simple, "copy-output-json-simple");
          const { exit, stderr, stdout } = yield* captureCli(
            qtiRoundtrip,
            ["--json", "--yes", copy],
            Option.none(),
          );

          assert.isTrue(Exit.isSuccess(exit), stderr);
          assert.strictEqual(stdout.split("\n").length, 1);

          const envelope = Schema.decodeUnknownSync(roundtripEnvelope)(stdout);

          assert.isTrue(envelope.ok);
          if ("dry_run" in envelope.data) {
            assert.fail("a real roundtrip printed the dry-run arm");
          }

          assert.strictEqual(envelope.data.differing, 0);
          assert.deepStrictEqual(
            envelope.data.entries,
            [...(yield* sourceReport(copy, envelope.data.package))],
            "the entries are the exporter's comparison of the package's source with an export of the package the envelope names, read again from the database",
          );
        }),
    );

    it.effect(
      "--output jsonl roundtrip prints one object per entry, then the summary, and its debug log to stderr alone",
      () =>
        Effect.gen(function* roundtripJsonl() {
          const copy = yield* packageCopy(fixtures.simple, "copy-output-jsonl-simple");
          const { exit, stderr, stdout } = yield* captureCli(
            qtiRoundtrip,
            ["--log-level", "debug", "--output", "jsonl", "--yes", copy],
            Option.none(),
          );

          assert.isTrue(Exit.isSuccess(exit), stderr);

          const lines = stdout.split("\n");
          const summary = Schema.decodeUnknownSync(summaryEnvelope)(lines.at(-1));
          const report = yield* sourceReport(copy, summary.data.package);

          assert.strictEqual(lines.length, report.length + 1);
          assert.deepStrictEqual(
            lines.slice(0, -1).map((line) => Schema.decodeUnknownSync(entryLine)(line)),
            [...report],
          );
          assert.isTrue(summary.ok);
          assert.strictEqual(summary.data.differing, 0);
          assert.notProperty(summary.data, "entries");
          assert.match(stderr, regex("DEBUG", "u"));
        }),
    );
  });
});
