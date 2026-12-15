/**
 * Admission's two values are opaque (`#qti/import/admitted.ts`): a package is a `QtiPackage` only
 * as `admitEntries` returns it, and its rows a `PackageProgram` only as `admitPackage` builds them,
 * so a consumer that takes either (`importPackages`, `importAdmittedThrough`, the ledger's
 * `publishInputOf`, qti-history's `publishFactsOf`) writes only what admission judged. Oracle: the
 * compiler, each negative a `@ts-expect-error` tsc refuses where no error follows it; the positive,
 * a one-item package, admitted and built.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect } from "effect";
import { admitEntries } from "#qti/import/admit.ts";
import type { QtiPackage, QtiPackageFields } from "#qti/import/admit.ts";
import { packageNameOf } from "#qti/import/extract.ts";
import { admitPackage, programNamed } from "#qti/import/program.ts";
import type { PackageProgram, PackageProgramFields } from "#qti/import/program.ts";
import type { PackageFile } from "#qti/package/read.ts";
import { PackagePath } from "#qti/qti/limits.ts";

/**
 * A one-item package's texts by path: its manifest and its item.
 */
const files = {
  "i.xml": `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="I" title="I" adaptive="false" time-dependent="false"><qti-item-body><p>x</p></qti-item-body></qti-assessment-item>`,
  "imsmanifest.xml": `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="RI" type="imsqti_item_xmlv3p0" href="i.xml"><file href="i.xml"/></resource></resources></manifest>`,
} as const;

layer(NodeServices.layer, { excludeTestServices: true })("admission's opaque values", (it) => {
  it.effect("a package and its program are made by admission alone", () =>
    Effect.gen(function* opaque() {
      const pkg = yield* admitEntries(
        Object.entries(files).map(([path, text]): PackageFile => ({
          bytes: new TextEncoder().encode(text),
          kind: path === "imsmanifest.xml" ? "manifest" : "file",
          path: PackagePath.make(path),
        })),
      );
      const program = yield* admitPackage(pkg, packageNameOf(pkg));
      const fields: QtiPackageFields = {
        documents: pkg.documents,
        manifest: pkg.manifest,
        media: pkg.media,
        usageDataRoots: pkg.usageDataRoots,
      };
      const rows: PackageProgramFields = {
        documents: program.documents,
        foreign: program.foreign,
        insert: program.insert,
        media: program.media,
        package: program.package,
      };

      // @ts-expect-error a package's fields are no package: only admitEntries mints one
      const handBuilt: QtiPackage = fields;
      // @ts-expect-error an admitted package spread is no package: the spread drops admission's key
      const spread: QtiPackage = { ...pkg, media: [] };
      // @ts-expect-error a program's rows are no program: only admitPackage mints one
      const handWritten: PackageProgram = rows;
      // @ts-expect-error an admitted program spread is no program: the spread drops admission's key
      const forged: PackageProgram = { ...program, insert: rows.insert };
      // @ts-expect-error admitPackage takes an admitted package, never one built by hand
      const unadmitted = admitPackage(fields, program.package);
      // @ts-expect-error programNamed restates an admitted program, never rows written by hand
      const renamed = programNamed(rows, program.package);

      assert.lengthOf(pkg.documents, 1);
      assert.strictEqual(programNamed(program, program.package).package, program.package);
      assert.isDefined([handBuilt, spread, handWritten, forged, unadmitted, renamed]);
    }),
  );
});
