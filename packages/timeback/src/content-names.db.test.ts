/**
 * The live writer's two reads beside its media verdicts, against the store the loader filled
 * (lane CONTENT-NAMES): `contentNameKeysOf` with `contentNameKeysFrom` answers each content name
 * exactly as munge's `indexMedia` maps it over the manifest (metis's
 * `alphatest-import/src/media.ts`, C-MEDIA-CONTENT-NAME), and `modulePathsOf` each PCI module
 * resolution file's `paths` exactly as `configurations.tsv` lists them, so a live write's publish
 * of a document naming a content name or a PCI module answers as the load's does. The oracle is
 * C-MEDIA-CONTENT-NAME's rule stated as a universal over the sample, not as a fold: an address is
 * a name's key where its name is the name, its verdict a file, and every file address of the name
 * holds its file and is not before it. The sample draws every case the rule distinguishes: one
 * copy, several copies of one file, several of two files, a copy absent beside a file, an address
 * whose file name is not content-derived, and a configuration whose `paths` name none. Each read
 * descends its key once a name copy or a digest, with no sequential scan, at two batch sizes.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { Effect, Option } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import type { MediaVerdicts } from "#timeback/publish.ts";
import { contentNameOf } from "#timeback/name.ts";
import { contentNameKeysFrom, mediaVerdictRowsOf } from "#timeback/publish.ts";

/**
 * A file of the sample by a seed: its digest is the seed's SHA-256.
 */
const fileOf = (seed: string) => g.Sha256.ofBytes(new TextEncoder().encode(seed));

/**
 * A content-derived file name of the sample, its 40 hex digits a seed's.
 */
const contentFile = (seed: string, extension: string) =>
  `${g.Sha256.toHex(fileOf(seed)).slice(0, 40)}.${extension}`;

/**
 * The sample's addresses: each with its verdict and its file, where it is one.
 */
const sampleOf = (run: string, names: number) => {
  const host = `${run}.example.org`;
  const addresses = Array.from({ length: names }, (_, k) => {
    const name = contentFile(`${run}-${String(k)}`, "png");
    const file = fileOf(`${run}-${String(k)}`);
    const other = fileOf(`${run}-${String(k)}-other`);
    switch (k % 5) {
      case 0:
        return [{ file: Option.some(file), url: `https://${host}/one/${name}` }];
      case 1:
        return [
          { file: Option.some(file), url: `https://${host}/b/${name}` },
          { file: Option.some(file), url: `https://${host}/a/deeper/${name}` },
          { file: Option.some(file), url: `http://${host}/${name}` },
        ];
      case 2:
        return [
          { file: Option.some(file), url: `https://${host}/a/${name}` },
          { file: Option.some(other), url: `https://${host}/b/${name}` },
        ];
      case 3:
        return [
          { file: Option.none(), url: `https://${host}/a/${name}` },
          { file: Option.some(file), url: `https://${host}/b/${name}` },
        ];
      default:
        return [
          { file: Option.some(file), url: `https://${host}/named/picture-${String(k)}.png` },
          { file: Option.none(), url: `https://${host}/gone/${name}` },
        ];
    }
  }).flat();
  const urlBytes = (url: string) => new TextEncoder().encode(url);
  const verdicts: MediaVerdicts = {
    absent: addresses.flatMap(({ file, url }) =>
      Option.isNone(file) ? [{ status: "http404" as const, url: urlBytes(url) }] : [],
    ),
    configurations: [
      {
        extension: "json",
        mediaDigest: fileOf(`${run}-configuration`),
        paths: [
          { module: "graph-based-question", path: "graph-based-question" },
          { module: "equation-editor-question", path: "modules/equation-editor-question" },
        ],
      },
      { extension: "json", mediaDigest: fileOf(`${run}-no-paths`), paths: [] },
    ],
    files: addresses.flatMap(({ file, url }) =>
      Option.match(file, {
        onNone: () => [],
        onSome: (mediaDigest) => [{ extension: "png", mediaDigest, url: urlBytes(url) }],
      }),
    ),
  };

  return { addresses, verdicts };
};

/**
 * C-MEDIA-CONTENT-NAME's key of each name, stated as a universal over the sample: the address
 * whose name it is, whose verdict is a file, before or at every other file address of the name,
 * every one of which holds its file.
 */
const keysByRule = (
  addresses: readonly { file: Option.Option<g.Sha256>; url: string }[],
  names: readonly string[],
) =>
  names.flatMap((name) => {
    const held = addresses.filter(
      (address) =>
        Option.isSome(address.file) && Option.getOrUndefined(contentNameOf(address.url)) === name,
    );

    return held
      .filter((key) =>
        held.every(
          (other) =>
            key.url <= other.url &&
            g.Sha256.toHex(Option.getOrThrow(key.file)) ===
              g.Sha256.toHex(Option.getOrThrow(other.file)),
        ),
      )
      .map((key) => [name, key.url] as const);
  });

/**
 * The two batch sizes the reads are measured at, in names of the sample.
 */
const fewNames = 5;
const moreNames = 40;

describe("contentNameKeysOf and modulePathsOf", () => {
  it.live(
    "answer each content name and configuration as munge's manifest publish does, one key descent a copy or a digest",
    () =>
      Effect.gen(function* contentNames() {
        const { connection } = yield* fileConnections("content_names");
        const run = `c${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const { addresses, verdicts } = sampleOf(run, moreNames);
        const rows = mediaVerdictRowsOf(verdicts);

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const stated = yield* db.workload.mediaVerdictsWrite.once({
              facts: { insert: rows },
              params: {},
            });
            assert.strictEqual(stated._tag, "accepted", "the loader states the verdicts");
            const again = yield* db.workload.mediaVerdictsWrite.once({
              facts: { insert: rows },
              params: {},
            });
            assert.notStrictEqual(again._tag, "refused", "a repeat of the verdicts is no change");
          }),
          loader,
          { local: true },
        );

        assert.sameDeepMembers(
          rows.MediaContentName.map(({ contentName, urlDigest }) => [
            contentName,
            g.Sha256.toHex(urlDigest),
          ]),
          addresses.flatMap(({ url }) =>
            Option.match(contentNameOf(url), {
              onNone: () => [],
              onSome: (name) => [
                [name, g.Sha256.toHex(g.Sha256.ofBytes(new TextEncoder().encode(url)))],
              ],
            }),
          ),
          "every address's content name is contentNameOf's, and only where it names one",
        );

        const names = [
          ...new Set(addresses.flatMap(({ url }) => Option.toArray(contentNameOf(url)))),
          `${run}.example.org/${contentFile(`${run}-never`, "png")}`,
        ];
        const configuration = fileOf(`${run}-configuration`);
        const noPaths = fileOf(`${run}-no-paths`);

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const copies = yield* db.workload.contentNameKeysOf.once({
              facts: {},
              params: { names: names.map((contentName) => ({ contentName })) },
            });
            assert.sameDeepMembers(
              [...contentNameKeysFrom([...copies])],
              keysByRule(addresses, names),
              "each name held by one file answers its least address; no other name answers",
            );

            const paths = yield* db.workload.modulePathsOf.once({
              facts: {},
              params: {
                digests: [configuration, noPaths, fileOf(`${run}-unknown`)].map((configDigest) => ({
                  configDigest,
                })),
              },
            });
            assert.sameDeepMembers(
              [...paths].map(({ configDigest, module, path }) => [
                g.Sha256.toHex(configDigest),
                module,
                path,
              ]),
              [
                [g.Sha256.toHex(configuration), "graph-based-question", "graph-based-question"],
                [
                  g.Sha256.toHex(configuration),
                  "equation-editor-question",
                  "modules/equation-editor-question",
                ],
              ],
              "a configuration's paths as written; none of a file whose paths name none or unknown",
            );

            const descents =
              (table: string) =>
              (measured: {
                readonly tables: readonly {
                  readonly indexes: readonly { readonly searches: number }[];
                  readonly scans: number;
                  readonly table: string;
                }[];
              }) => {
                assert.isTrue(
                  measured.tables.every((each) => each.scans === 0),
                  "no sequential scan",
                );

                return (measured.tables.find((each) => each.table === table)?.indexes ?? []).reduce(
                  (sum, index) => sum + index.searches,
                  0,
                );
              };
            const namesAt = (count: number) =>
              Effect.map(
                db.workload.contentNameKeysOf.measure({
                  facts: {},
                  params: {
                    names: names.slice(0, count).map((contentName) => ({ contentName })),
                  },
                }),
                descents("media_content_name"),
              );
            const few = yield* namesAt(fewNames);
            const more = yield* namesAt(moreNames);
            assert.isAtMost(
              more - few,
              moreNames - fewNames,
              "at most one descent of MediaContentName's name key a name asked",
            );
            const digestsAt = (count: number) =>
              Effect.map(
                db.workload.modulePathsOf.measure({
                  facts: {},
                  params: {
                    digests: Array.from({ length: count }, (_, k) => ({
                      configDigest: fileOf(`${run}-${String(k)}`),
                    })),
                  },
                }),
                descents("module_path"),
              );
            const fewDigests = yield* digestsAt(fewNames);
            const moreDigests = yield* digestsAt(moreNames);
            assert.isAtMost(
              moreDigests - fewDigests,
              moreNames - fewNames,
              "at most one descent of ModulePath's key a digest asked",
            );
          }),
          writer,
          { local: true },
        );

        const unknown = fileOf(`${run}-unknown`);
        const inputs = {
          digests: [
            ...rows.MediaFile.map(({ mediaDigest }) => ({ mediaDigest })),
            { mediaDigest: unknown },
          ],
          modules: [configuration, noPaths, unknown].map((configDigest) => ({ configDigest })),
          names: names.map((contentName) => ({ contentName })),
          urls: [
            ...addresses.map(({ url }) => ({
              urlDigest: g.Sha256.ofBytes(new TextEncoder().encode(url)),
            })),
            { urlDigest: unknown },
          ],
        };
        const onWriter = yield* Effect.provide(
          Effect.gen(function* writerAnswers() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});

            return {
              absent: [
                ...(yield* db.workload.mediaAbsentOf.once({
                  facts: {},
                  params: { urls: inputs.urls },
                })),
              ],
              copies: [
                ...(yield* db.workload.contentNameKeysOf.once({
                  facts: {},
                  params: { names: inputs.names },
                })),
              ],
              extensions: [
                ...(yield* db.workload.mediaExtensionsOf.once({
                  facts: {},
                  params: { digests: inputs.digests },
                })),
              ],
              files: [
                ...(yield* db.workload.mediaUrlsOf.once({
                  facts: {},
                  params: { urls: inputs.urls },
                })),
              ],
              paths: [
                ...(yield* db.workload.modulePathsOf.once({
                  facts: {},
                  params: { digests: inputs.modules },
                })),
              ],
            };
          }),
          writer,
          { local: true },
        );
        const onReader = yield* Effect.provide(
          Effect.gen(function* readerAnswers() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});

            return {
              absent: [
                ...(yield* db.workload.mediaAbsentOf.once({
                  facts: {},
                  params: { urls: inputs.urls },
                })),
              ],
              copies: [
                ...(yield* db.workload.contentNameKeysOf.once({
                  facts: {},
                  params: { names: inputs.names },
                })),
              ],
              extensions: [
                ...(yield* db.workload.mediaExtensionsOf.once({
                  facts: {},
                  params: { digests: inputs.digests },
                })),
              ],
              files: [
                ...(yield* db.workload.mediaUrlsOf.once({
                  facts: {},
                  params: { urls: inputs.urls },
                })),
              ],
              paths: [
                ...(yield* db.workload.modulePathsOf.once({
                  facts: {},
                  params: { digests: inputs.modules },
                })),
              ],
            };
          }),
          reader,
          { local: true },
        );
        assert.isAbove(onWriter.files.length, 0, "the sample holds file verdicts");
        assert.isAbove(onWriter.absent.length, 0, "and absences");
        const sameAs = "answers on the reader as on the writer (QTI-service's GRADE, 2026-12-12)";
        assert.sameDeepMembers(onReader.absent, onWriter.absent, `mediaAbsentOf ${sameAs}`);
        assert.sameDeepMembers(onReader.copies, onWriter.copies, `contentNameKeysOf ${sameAs}`);
        assert.sameDeepMembers(
          onReader.extensions,
          onWriter.extensions,
          `mediaExtensionsOf ${sameAs}`,
        );
        assert.sameDeepMembers(onReader.files, onWriter.files, `mediaUrlsOf ${sameAs}`);
        assert.sameDeepMembers(onReader.paths, onWriter.paths, `modulePathsOf ${sameAs}`);
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
