/**
 * A `data-ssml` value whose decoded strings no text of the store holds, in the run's database,
 * PostgreSQL the judge: RFC 8259 §7 decodes `\u0000` as U+0000 and a lone `\uD800` as an unpaired surrogate,
 * and Data-SSML 1.0 §3.4 refuses neither (`sub`'s `alias` is any string), but PostgreSQL's text
 * holds no U+0000 and UTF-8 encodes no surrogate. Each is refused under the stated limit "Data
 * SSML text" (rule `data-ssml-text`, `#pantry/qti/data-ssml.ts`), as the law oracle refuses it
 * (`#pantry/test/oracle-verdict.ts`), and never fails the import as a call error.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { describe } from "vitest";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { oracleVerdict } from "#pantry/test/oracle-verdict.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * Each case's `data-ssml` value as the attribute writes it, a `sub` whose `alias` decodes to a
 * string the store cannot hold.
 */
const values = [
  ["U+0000", String.raw`{"sub":{"alias":"\u0000"}}`],
  ["a lone high surrogate", String.raw`{"sub":{"alias":"\uD800"}}`],
] as const;

/**
 * A package of one item whose paragraph writes `value` as its `data-ssml`, attribute-escaped.
 *
 * @param value - The value.
 * @returns Its entries.
 */
const packageOf = (value: string): ReadonlyMap<string, Uint8Array> =>
  new Map([
    [
      "imsmanifest.xml",
      new TextEncoder().encode(
        `<?xml version="1.0" encoding="UTF-8"?>\n<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/></resource></resources></manifest>\n`,
      ),
    ],
    [
      "item.xml",
      new TextEncoder().encode(
        `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="ssml" title="SSML" time-dependent="false"><qti-item-body><p data-ssml="${value.replaceAll('"', "&quot;")}">Read it.</p></qti-item-body></qti-assessment-item>\n`,
      ),
    ],
  ]);

describe("qti/data-ssml.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("data_ssml")),
    ),
    { excludeTestServices: true },
  )("a data-ssml string the store cannot hold", (it) => {
    for (const [what, value] of values) {
      it.effect(`refuses a sub alias decoding to ${what} under data-ssml-text alone`, () =>
        Effect.gen(function* oneValue() {
          const dir = yield* scopedPackage(packageOf(value));
          const verdict = yield* oracleVerdict(yield* readEntries(PackageLocation.Directory({ path: dir })));
          const refused = yield* Effect.flip(importDir(dir, nameOf(dir)));
          const rules: readonly string[] =
            refused instanceof ImportRefused ? refused.rules : [refused._tag];

          assert.deepStrictEqual(
            verdict.kind === "accepted" ? [] : [...verdict.rules],
            ["data-ssml-text"],
            `${what}: the oracle`,
          );
          assert.deepStrictEqual(
            rules,
            ["data-ssml-text"],
            `${what}: RFC 8259 §7 decodes it, Data-SSML 1.0 §3.4 admits it, and the store holds no such text, so only the stated limit is broken`,
          );
        }).pipe(Effect.scoped),
      );
    }
  });
});
