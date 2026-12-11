/**
 * The worst calls of pantry's two logins, driven at the largest real shapes TimeBack's census
 * holds, for each login's `sla`: the uploader's import of one package of the largest real test (its
 * item refs, `SLA_WORST_TEST_ITEMS`) with every item it names (each of the median stored item's
 * size, `SLA_WORST_ITEM_BYTES`), and of one package of the largest stored item
 * (`SLA_WORST_BIG_ITEM_BYTES`, with `SLA_WORST_BIG_ITEM_MEDIA` media files); and the author's reads
 * of each package as an export reads it (`packageOf`, `documentsOf`, `filesOf`, `mediaOf`,
 * `manifestOf`, `documentTextOf` of its largest document). Each call runs cold, the first call of a
 * fresh pool's first session (planning and compiling included), `SLA_WORST_COLD` times, and warm,
 * `SLA_WORST_RUNS` times after one warm-up on the same pool. Every package's texts are its run's
 * own, so no import finds its texts already stored.
 *
 * It writes each call's client window (microseconds since the epoch) and wall time to
 * `SLA_WORST_OUT`. The server's time of each call is its transaction's span, which
 * `scripts/login-spans.ts` records beside it (`LOGIN_SPANS_PREFIX` the database's name), joined by
 * role and window. Run from `packages/pantry`, with pantry's `QTI_PIE_PG_*` settings exported:
 * `node --disable-proto=delete scripts/sla-worst.ts`.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Config, Duration, Effect, Layer, Option } from "effect";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { loginSlaOf } from "#pantry/db/deadline.ts";
import { AuthorAppLayer, UploaderAppLayer, authorDb, uploaderDb } from "#pantry/db/layer.ts";
import authorServed from "#migrations/qti/served/author_app.ts";
import uploaderServed from "#migrations/qti/served/uploader_app.ts";
import { admitEntries } from "#pantry/import/admit.ts";
import { importPackages } from "#pantry/import/package.ts";
import { digestOf, memoryMediaStore } from "#pantry/package/media.ts";
import type { PackageFile } from "#pantry/package/read.ts";
import { PackagePath, StoredName } from "#pantry/qti/limits.ts";

/**
 * QTI 3.0.1's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A PNG of one transparent pixel, every media file's bytes.
 */
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

/**
 * Read the driver's settings.
 */
const settings = Config.all({
  bigItemBytes: Config.Int("SLA_WORST_BIG_ITEM_BYTES"),
  bigItemMedia: Config.Int("SLA_WORST_BIG_ITEM_MEDIA"),
  cold: Config.Int("SLA_WORST_COLD"),
  itemBytes: Config.Int("SLA_WORST_ITEM_BYTES"),
  out: Config.String("SLA_WORST_OUT"),
  runs: Config.Int("SLA_WORST_RUNS"),
  testItems: Config.Int("SLA_WORST_TEST_ITEMS"),
});

/**
 * Letters a deterministic xorshift draws, a space every eighth: filler no compressor folds much.
 *
 * @param length - How many letters.
 * @param seed - The draw's seed.
 * @returns The letters.
 */
const fillerOf = (length: number, seed: number) => {
  let state = 2463534242 ^ seed;

  return Array.from({ length }, (_, at) => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return at % 8 === 7 ? " " : String.fromCharCode(97 + ((state >>> 0) % 26));
  }).join("");
};

/**
 * An item of `bytes` bytes (its body's filler grows to reach it), its images each a file of the
 * package.
 *
 * @param identifier - The item's identifier.
 * @param bytes - Its size, about.
 * @param media - Its images' paths.
 * @param seed - The filler's seed.
 * @returns Its text.
 */
const itemText = (identifier: string, bytes: number, media: readonly string[], seed: number) => {
  const of = (filler: string) =>
    [
      `<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">`,
      `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>`,
      `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
      `<qti-item-body><p>${filler}</p>`,
      ...media.map((path) => `<p><img src="${path}" alt="figure"/></p>`),
      `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>Which?</qti-prompt>`,
      `<qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice>`,
      `</qti-choice-interaction></qti-item-body>`,
      `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>`,
      `</qti-assessment-item>`,
    ].join("");

  return of(fillerOf(Math.max(0, bytes - new TextEncoder().encode(of("")).length), seed));
};

/**
 * A package's entries: its manifest, one resource a document with its files, and every file.
 *
 * @param documents - Each document's path, resource type and text.
 * @param media - The media files' paths.
 * @returns The entries.
 */
const entriesOf = (
  documents: readonly { readonly path: string; readonly text: string; readonly type: string }[],
  media: readonly string[],
): PackageFile[] => {
  const encoder = new TextEncoder();
  const resources = documents
    .map(
      (document, k) =>
        `<resource identifier="R${String(k)}" type="${document.type}" href="${document.path}"><file href="${document.path}"/>${k === 0 ? media.map((path) => `<file href="${path}"/>`).join("") : ""}</resource>`,
    )
    .join("");

  return [
    {
      bytes: encoder.encode(
        `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${resources}</resources></manifest>`,
      ),
      kind: "manifest",
      path: PackagePath.make("imsmanifest.xml"),
    },
    ...documents.map((document): PackageFile => ({
      bytes: encoder.encode(document.text),
      kind: "file",
      path: PackagePath.make(document.path),
    })),
    ...media.map((path): PackageFile => ({
      digest: digestOf(png),
      kind: "media",
      path: PackagePath.make(path),
      root: Option.none(),
    })),
  ];
};

/**
 * The package of the largest real test: the test, one part and one section of every item ref,
 * each naming its item in the package, and every item.
 *
 * @param prefix - The run's prefix, every identifier's.
 * @param items - How many items.
 * @param bytes - Each item's size.
 * @returns The package's entries.
 */
const testPackageOf = (prefix: string, items: number, bytes: number) => {
  const names = Array.from({ length: items }, (_, k) => `${prefix}-i${String(k)}`);
  const test = [
    `<qti-assessment-test xmlns="${asi}" identifier="${prefix}-t" title="${prefix}-t">`,
    `<qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">`,
    `<qti-assessment-section identifier="S" title="S" visible="true">`,
    ...names.map(
      (name, k) => `<qti-assessment-item-ref identifier="r${String(k)}" href="items/${name}.xml"/>`,
    ),
    `</qti-assessment-section></qti-test-part></qti-assessment-test>`,
  ].join("");

  return entriesOf(
    [
      { path: "t.xml", text: test, type: "imsqti_test_xmlv3p0" },
      ...names.map((name, k) => ({
        path: `items/${name}.xml`,
        text: itemText(name, bytes, [], k),
        type: "imsqti_item_xmlv3p0",
      })),
    ],
    [],
  );
};

/**
 * One call's record: its login, call, kind (cold or warm), input, client window and wall time.
 */
interface Timed {
  readonly call: string;
  readonly endUs: number;
  readonly input: string;
  readonly kind: "cold" | "warm";
  readonly login: string;
  readonly startUs: number;
  readonly wallMs: number;
}

/**
 * Each login the drive times, by its name, whose served SLA bounds each timed call (a harness's
 * request is one call, so its deadline is its login's SLA).
 */
const servedLogins = { author_app: authorServed, uploader_app: uploaderServed } as const;

/**
 * Drive the worst calls and write their windows.
 */
const drive = Effect.gen(function* driveWorst() {
  const config = yield* settings;
  const run = `sla${randomBytes(4).toString("hex")}`;
  const timed: Timed[] = [];
  const save = () => writeFileSync(config.out, `${JSON.stringify({ run, timed }, null, 1)}\n`);
  const clock = <R>(
    login: keyof typeof servedLogins,
    call: string,
    kind: "cold" | "warm",
    input: string,
    effect: Effect.Effect<unknown, unknown, R>,
  ) =>
    Effect.gen(function* timedCall() {
      const startUs = Date.now() * 1000;
      const [elapsed] = yield* Effect.timed(
        Effect.orDie(effect).pipe(gRuntime.Deadline.provide(loginSlaOf(servedLogins[login]))),
      );
      timed.push({
        call,
        endUs: Date.now() * 1000,
        input,
        kind,
        login,
        startUs,
        wallMs: Duration.toMillis(elapsed),
      });
      save();
    });
  const uploader = Layer.merge(UploaderAppLayer, memoryMediaStore);
  const shapes = [
    {
      entries: (name: string) => testPackageOf(name, config.testItems, config.itemBytes),
      input: `test of ${String(config.testItems)} item refs with its ${String(config.testItems)} items of ${String(config.itemBytes)} B`,
      kind: "test",
    },
    {
      entries: (name: string) => {
        const media = Array.from({ length: config.bigItemMedia }, (_, k) => `m${String(k)}.png`);

        return entriesOf(
          [
            {
              path: "i.xml",
              text: itemText(`${name}-i`, config.bigItemBytes, media, 7),
              type: "imsqti_item_xmlv3p0",
            },
          ],
          media,
        );
      },
      input: `item of ${String(config.bigItemBytes)} B with ${String(config.bigItemMedia)} media`,
      kind: "item",
    },
  ] as const;
  const imported: Record<string, string> = {};
  for (const shape of shapes) {
    const packageOf = (k: string) =>
      Effect.flatMap(
        admitEntries(
          shape.entries(`${run}${shape.kind}${k}`),
          StoredName.make(`${run}${shape.kind}${k}`),
        ),
        (pkg) =>
          Effect.flatMap(uploaderDb, (db) => importPackages(db.workload, [pkg])).pipe(
            gRuntime.Deadline.provide(loginSlaOf(uploaderServed)),
          ),
      );
    for (let k = 0; k < config.cold; k += 1) {
      const name = `c${String(k)}`;
      const entries = shape.entries(`${run}${shape.kind}${name}`);
      const pkg = yield* admitEntries(entries, StoredName.make(`${run}${shape.kind}${name}`));
      yield* Effect.provide(
        clock(
          "uploader_app",
          "importPackages",
          "cold",
          shape.input,
          Effect.flatMap(uploaderDb, (db) => importPackages(db.workload, [pkg])).pipe(
            Effect.provide(uploader),
          ),
        ),
        Layer.empty,
      );
      imported[shape.kind] = `${run}${shape.kind}${name}`;
    }
    yield* Effect.provide(
      Effect.gen(function* warmImports() {
        yield* Effect.orDie(packageOf("w"));
        for (let k = 0; k < config.runs; k += 1) {
          const name = `r${String(k)}`;
          const pkg = yield* admitEntries(
            shape.entries(`${run}${shape.kind}${name}`),
            StoredName.make(`${run}${shape.kind}${name}`),
          );
          yield* clock(
            "uploader_app",
            "importPackages",
            "warm",
            shape.input,
            Effect.flatMap(uploaderDb, (db) => importPackages(db.workload, [pkg])),
          );
        }
      }),
      uploader,
    );
  }
  for (const shape of shapes) {
    const name = imported[shape.kind] ?? "";
    const path = shape.kind === "test" ? "t.xml" : "i.xml";
    const reads = (db: Effect.Success<typeof authorDb>) => {
      const quiet = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
        Effect.orDie(Effect.asVoid(effect));
      const whole = { facts: {}, params: { package: name } } as const;

      return [
        ["packageOf", quiet(db.workload.packageOf.once(whole))],
        ["documentsOf", quiet(db.workload.documentsOf.once(whole))],
        [
          "filesOf",
          quiet(db.workload.filesOf.once({ facts: {}, params: { package: name, path } })),
        ],
        ["mediaOf", quiet(db.workload.mediaOf.once(whole))],
        ["manifestOf", quiet(db.workload.manifestOf.once(whole))],
        [
          "documentTextOf",
          quiet(db.workload.documentTextOf.once({ facts: {}, params: { package: name, path } })),
        ],
      ] as const;
    };
    for (let k = 0; k < config.cold; k += 1) {
      for (const at of [0, 1, 2, 3, 4, 5]) {
        yield* Effect.provide(
          Effect.gen(function* coldRead() {
            const db = yield* authorDb;
            const [call, effect] = reads(db)[at] ?? ["none", Effect.void];
            yield* clock("author_app", call, "cold", shape.input, effect);
          }),
          AuthorAppLayer,
        );
      }
    }
    yield* Effect.provide(
      Effect.gen(function* warmReads() {
        const db = yield* authorDb;
        for (const [, effect] of reads(db)) {
          yield* Effect.orDie(effect).pipe(gRuntime.Deadline.provide(loginSlaOf(authorServed)));
        }
        for (let k = 0; k < config.runs; k += 1) {
          for (const [call, effect] of reads(db)) {
            yield* clock("author_app", call, "warm", shape.input, effect);
          }
        }
      }),
      AuthorAppLayer,
    );
  }
  save();
}).pipe(Effect.provide(NodeServices.layer));

if (import.meta.main) {
  NodeRuntime.runMain(drive);
}
