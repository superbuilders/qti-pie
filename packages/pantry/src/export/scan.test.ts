/**
 * The scan's two entries keep their parameters apart: {@link documentScan} is the author login's
 * read over its own parameters, and a read that attaches {@link documentScanOf} over its parent
 * terms keeps the parameters it states, none of the scan's (metis's sitting and review reads
 * attach it, REPIN-3 2026-12-09).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { describe, expectTypeOf, it } from "@effect/vitest";
import { documentScan, documentScanOf } from "#pantry/export/scan.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { EntryPath } from "#pantry/qti/limits.ts";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * A read of one parameter, `path`: the documents at it.
 */
const documentsAt = () =>
  g.query(Qti).rule((r) => {
    const { package: pkg, path } = g.v(Document, "attached");

    return r
      .match(Document, { package: pkg, path })
      .where(r.eq(path, r.param("path", EntryPath)))
      .find({ package: pkg, path });
  });

/**
 * The read with the document's scan attached by its own terms.
 */
const attaching = documentsAt().attach("document", (found) => documentScanOf(found), "array");

/**
 * Oracle: the same read with a plain child attached by the same terms, each document's charsets,
 * which reads no parameter: the parameters an attachment by parent terms leaves the read.
 */
const control = documentsAt().attach(
  "document",
  (found) =>
    g.query(Qti).rule((r) => {
      const { charset } = g.v(Document, "control");

      return r
        .match(Document, { charset, package: found.package, path: found.path })
        .find({ charset });
    }),
  "array",
);

describe("the document scan's parameters", () => {
  it("leaves a read that attaches documentScanOf its own parameters, and gives documentScan its two", () => {
    expectTypeOf<g.ParamsOf<typeof attaching>>().toEqualTypeOf<g.ParamsOf<typeof control>>();
    expectTypeOf<keyof g.ParamsOf<typeof documentScan>>().toEqualTypeOf<"package" | "path">();
  });
});
