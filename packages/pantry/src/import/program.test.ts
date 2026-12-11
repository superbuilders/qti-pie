/**
 * `programNamed` (`#pantry/import/program.ts`) against its oracle, extraction itself: a package's
 * program admitted under one name and re-stated under another is, row for row, the program
 * admission builds under the other name directly, over every 1EdTech example package and over a
 * test whose item refs name an item of its own package and an item of another package whose name is
 * the first name, the one case a re-statement by the names' values would get wrong.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Option } from "effect";
import { admitEntries, admitHeldEntries } from "#pantry/import/admit.ts";
import type { QtiPackage } from "#pantry/import/admit.ts";
import { packageNameOf, textDigestOf } from "#pantry/import/extract.ts";
import { admitPackage, programNamed } from "#pantry/import/program.ts";
import type { PackageProgram } from "#pantry/import/program.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import type { PackageFile } from "#pantry/package/read.ts";
import { PackagePath, nameHexOf } from "#pantry/qti/limits.ts";
import { materializeCorpus } from "#pantry/test/fixtures.ts";

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A program as one comparable text: every digest as its hex and every bigint as its decimal.
 *
 * @param program - The program.
 * @returns Its text.
 */
const textOf = (program: PackageProgram): string =>
  JSON.stringify(program, (_, value: unknown) =>
    value instanceof Uint8Array
      ? `hex:${value.toHex()}`
      : typeof value === "bigint"
        ? `n:${String(value)}`
        : value,
  );

/**
 * Assert that a package's program under `from`, re-stated under `to`, is its program under `to`.
 *
 * @param pkg - The package, admitted.
 * @param from - The name it is first extracted under.
 * @param to - The name it is re-stated under.
 * @returns Completes once asserted.
 */
const restatesExactly = (pkg: QtiPackage, from: g.Sha256, to: g.Sha256) =>
  Effect.gen(function* restated() {
    const direct = yield* admitPackage(pkg, to);
    const renamed = programNamed(yield* admitPackage(pkg, from), to);

    assert.strictEqual(textOf(renamed), textOf(direct));
  });

/**
 * A package's entries, as the reader reads them.
 *
 * @param files - Each entry's path and text.
 * @returns The entries.
 */
const entriesOf = (files: Readonly<Record<string, string>>): PackageFile[] =>
  Object.entries(files).map(([path, text]) => ({
    bytes: new TextEncoder().encode(text),
    kind: path === "imsmanifest.xml" ? "manifest" : "file",
    path: PackagePath.make(path),
  }));

layer(NodeServices.layer, { excludeTestServices: true })("programNamed", (suite) => {
  suite.effect("re-states every 1EdTech example package exactly as admission names it", () =>
    Effect.gen(function* corpus() {
      const other = textDigestOf("another name");
      let admitted = 0;
      for (const { dir } of yield* materializeCorpus()) {
        const entries = yield* Effect.orDie(readEntries(PackageLocation.Directory({ path: dir })));
        const pkg = yield* Effect.option(
          admitHeldEntries(entries).pipe(Effect.provide(memoryMediaStore)),
        );
        if (Option.isNone(pkg)) {
          continue;
        }
        const named = packageNameOf(pkg.value);
        const kept = yield* Effect.option(admitPackage(pkg.value, named));
        if (Option.isNone(kept)) {
          continue;
        }

        admitted += 1;
        yield* restatesExactly(pkg.value, named, other);
      }

      assert.isAbove(admitted, 0, "the corpus admitted no package");
    }),
  );

  suite.effect(
    "keeps a foreign item ref's package, even one named as the package was first named",
    () =>
      Effect.gen(function* foreignRef() {
        const foreign = textDigestOf("the item's package");
        const item = `<qti-assessment-item xmlns="${asi}" identifier="I" title="I" adaptive="false" time-dependent="false"><qti-item-body><p>x</p></qti-item-body></qti-assessment-item>`;
        const test = `<qti-assessment-test xmlns="${asi}" identifier="T" title="T"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-test-part identifier="P" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-assessment-section identifier="S" title="S" visible="true"><qti-assessment-item-ref identifier="L" href="i.xml"/><qti-assessment-item-ref identifier="X" href="qti-package:${nameHexOf(foreign)}/items/x.xml"/></qti-assessment-section></qti-test-part><qti-outcome-processing><qti-set-outcome-value identifier="SCORE"><qti-variable identifier="X.SCORE"/></qti-set-outcome-value></qti-outcome-processing></qti-assessment-test>`;
        const manifest = `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="RT" type="imsqti_test_xmlv3p0" href="t.xml"><file href="t.xml"/></resource><resource identifier="RI" type="imsqti_item_xmlv3p0" href="i.xml"><file href="i.xml"/></resource></resources></manifest>`;
        const pkg = yield* admitEntries(
          entriesOf({ "i.xml": item, "imsmanifest.xml": manifest, "t.xml": test }),
        );
        const { foreign: refs, insert } = yield* admitPackage(pkg, packageNameOf(pkg));

        assert.deepStrictEqual(
          refs.map(({ itemPackage }) => nameHexOf(itemPackage)),
          [nameHexOf(foreign)],
          "the test holds one foreign item ref, to the item's package",
        );
        assert.isAbove(insert.TestMember.length, 1, "the test holds a local and a foreign member");
        assert.isAbove(insert.ForeignPrefixedRead.length, 0, "the test reads the foreign SCORE");

        yield* restatesExactly(pkg, packageNameOf(pkg), textDigestOf("its bundle"));
        yield* restatesExactly(pkg, foreign, textDigestOf("its bundle"));
      }),
  );
});
