/**
 * An absent media address superseded by its file ("Media superseded" of `#timeback/schema.ts`,
 * lane MEDIA-SUPERSEDE, PS-1280's 771 addresses), and the re-munge that restates a document
 * citing it, against QTI-service's ruling as the oracle: an address stated absent, of any status,
 * whose bytes the bucket now holds becomes a file in one append (`mediaSupersedeWrite`), which the
 * writer's verdict reads answer as a file (`mediaUrlsOf`) and not as an absence (`mediaAbsentOf`);
 * the same call again is no change; an address that is no absence, another file for a superseded
 * address, and a digest held under another extension are refused, the store unchanged; and no
 * write makes a file absent again. A document stored before keeps serving what it was published
 * as, its address as written (no read-time patching), and a PUT of its very bytes still stores
 * nothing (ruling K); `remungeItemPublished` restates it from the text it was stored from, munged
 * again, so its reply serves each file's address where it named the address, its sent digest
 * kept, and a second sweep writes nothing. A version stored from a repair is restated from the
 * repair, never from its writer's raw form, both as a load marks a repaired current change in
 * production (`RepairedRevision`, at the store's first revision) and unmarked.
 *
 * Every expected reply is the document as its writer sent it with each address that has a file
 * replaced by the media origin's address of that file: a string replacement over the sent text,
 * independent of the store's slots and splice.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Cause, Effect, Exit, Option } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { folded } from "#timeback/fold.ts";
import type { Munged, MungedMedia, MungedSourceSlot } from "#timeback/munged.ts";
import { noMungedStructure } from "#timeback/munged.ts";
import type { MediaVerdicts, PublishedFacts } from "#timeback/publish.ts";
import {
  itemFactsOf,
  mediaVerdictRowsOf,
  noMediaVerdicts,
  publishFactsOf,
  versionFactsAt,
} from "#timeback/publish.ts";
import {
  createInputOf,
  keepsStored,
  putInputOf,
  remungeInputOf,
  sentKeysAt,
} from "#timeback/put-input.ts";
import type { MediaAbsentStatus } from "#timeback/schema.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { readSentXml, sentDigestOf } from "#timeback/sent.ts";
import { servedTextsOf, storedFromTextOf } from "#timeback/splice.ts";

/**
 * UTF-8 bytes of a text.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * TimeBack's greatest revision at the clone, the floor the freeze writes.
 */
const floorAtFreeze = 3_868_212n;

/**
 * The media origin, an input of the publisher's: a file's address is `<origin>/media/<sha256>`.
 */
const origin = "https://media.example.test";

/**
 * The media origin's address of a file.
 *
 * @param digest - The file's digest.
 * @returns The address.
 */
const addressOf = (digest: g.Sha256) => `${origin}/media/${g.Sha256.toHex(digest)}`;

/**
 * A file of the run by a seed: its digest is the seed's SHA-256 (the bucket's bytes are no part of
 * the store).
 */
const fileOf = (seed: string) => g.Sha256.ofBytes(utf8(seed));

/**
 * Every status an absence may hold (`MediaAbsentStatus`), each superseded once.
 */
const statuses = [
  "dnsNotFound",
  "http400",
  "http404",
  "http410",
  "refusedOutside",
  "s3NoSuchKey",
  "unaddressable",
  "unreachable",
] as const satisfies readonly (typeof MediaAbsentStatus.handles)[number][];

/**
 * QTI's admin, the caller of every create and PUT here.
 */
const admin = { admin: true, ownOnly: false } as const;

/**
 * A create that sets nothing beside its version.
 */
const setsNothing = {
  metadata: Option.none(),
  owner: Option.none(),
  tools: Option.none(),
} as const;

/**
 * An item as its writer sends it, no declaration: an image at each address, a paragraph marked by
 * `text`, and a choice.
 *
 * @param identifier - The item's identifier.
 * @param images - Its images' addresses as written.
 * @param text - Its paragraph's text.
 * @returns The document.
 */
const sentOf = (identifier: string, images: readonly string[], text: string) =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p>${images.map((address) => `<img src="${address}" alt="a pixel"/>`).join("")}${text}</p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * The verdicts a munge reads for a document's addresses: each file by its address (the store's
 * `mediaUrlsOf`, a media origin address by its own digest), each absence's address.
 */
interface Read {
  readonly absent: ReadonlySet<string>;
  readonly files: ReadonlyMap<string, g.Sha256>;
}

/**
 * What munge makes of a sent item over the verdicts it read, as QTICONVERT's munge does: an address
 * with a file a slot of it, written in the converted text as the package's media path; an absent
 * one dropped and its `alt` written in its place (C-MEDIA-ABSENT-BODY). Every file here is a PNG.
 *
 * @param sent - The sent text.
 * @param identifier - The item's identifier.
 * @param read - The verdicts of its addresses.
 * @returns The munged value.
 */
const mungedOf = (sent: string, identifier: string, read: Read): Munged => {
  const opening = 'src="';
  const slots: MungedSourceSlot[] = [];
  const media = new Map<string, MungedMedia>();
  let text = sent.slice(sent.indexOf("<qti-assessment-item"));
  for (let at = sent.indexOf(opening); at >= 0; at = sent.indexOf(opening, at + 1)) {
    const start = at + opening.length;
    const address = sent.slice(start, sent.indexOf('"', start));
    const digest = read.files.get(address);
    if (digest !== undefined) {
      const path = `media/${g.Sha256.toHex(digest)}.png`;
      const from = utf8(sent.slice(0, start)).length;
      slots.push({ address, digest, from, to: from + utf8(address).length });
      media.set(path, { digest, path, put: Option.none() });
      text = text.replace(`${opening}${address}"`, `${opening}${path}"`);
    } else if (read.absent.has(address)) {
      text = text.replace(`<img src="${address}" alt="a pixel"/>`, "a pixel");
    } else {
      throw new Error(`the store holds no verdict on ${address}`);
    }
  }

  return {
    gapRenames: [],
    interactionType: "choice",
    media: [...media.values()],
    references: [],
    renames: [],
    repairs: [],
    responseRenames: [],
    responseShifts: [],
    rootTitle: utf8(identifier),
    rubrics: [],
    sourceRoot: identifier,
    sourceSlots: slots,
    structure: noMungedStructure,
    text,
  };
};

/**
 * The addresses a sent item's images name.
 */
const addressesIn = (sent: string) =>
  sent
    .split('<img src="')
    .slice(1)
    .map((rest) => rest.slice(0, rest.indexOf('"')));

/**
 * The reply a document serves where each address in `files` has its file: its sent text with each
 * such address replaced by the media origin's address of its file, every other address as written.
 *
 * @param sent - The sent text.
 * @param files - The files, by address.
 * @returns The served source.
 */
const servedWith = (sent: string, files: ReadonlyMap<string, g.Sha256>) =>
  [...files].reduce(
    (text, [address, digest]) => text.replaceAll(`src="${address}"`, `src="${addressOf(digest)}"`),
    sent,
  );

/**
 * A loader call stating `published` as its key's version 0 at change 0: at TimeBack's revision 7,
 * or, `marked`, as a version repaired by hand is loaded in production ("Repaired at the store's
 * revision", as `repaired.db.test.ts` loads the `sla/documents` fixtures): at the store's first
 * revision, one past the floor, with its `RepairedRevision` mark.
 *
 * @param published - The version's facts.
 * @param marked - Whether it is a marked repaired current change.
 * @returns The call's input.
 */
const loadOf = (published: PublishedFacts, marked: boolean) => {
  const { identifier } = published.key;
  const at = { identifier, kind: "item" as const, number: 0n, seq: 0n };
  const time = documentTime(1_700_000_000_000_000n);

  return {
    facts: {
      insert: {
        ...itemFactsOf(published),
        ...versionFactsAt(published.version, at),
        ChangeRevision: [
          {
            floor: 0n,
            identifier,
            kind: "item" as const,
            revision: marked ? floorAtFreeze + 1n : 7n,
            seq: 0n,
            source: "timeback" as const,
          },
        ],
        DocumentChange: [
          {
            createdAt: time,
            floor: 0n,
            hasMetadata: false,
            hasOwner: false,
            hasTools: false,
            identifier,
            kind: "item" as const,
            metadataSeq: 0n,
            ownerSeq: 0n,
            seq: 0n,
            source: "timeback" as const,
            standing: "live" as const,
            toolsSeq: 0n,
            updatedAt: time,
            version: 0n,
          },
        ],
        DocumentKey: [
          {
            identifier,
            identifierFolded: folded(identifier),
            kind: "item" as const,
            name: identifier,
            ordinal: 1n,
            ordinalFloor: 0n,
          },
        ],
        DocumentMetadata: [],
        DocumentOwner: [],
        MetadataFacet: [],
        MetadataString: [],
        RepairedRevision: marked ? [{ identifier, kind: "item" as const, seq: 0n }] : [],
        TestTool: [],
        TestTools: [],
        VersionListing: [{ identifier, kind: "item" as const, number: 0n, ...published.listing }],
      },
    },
    params: { sentKeys: sentKeysAt(published, 0n) },
  };
};

/**
 * Asserts a write was refused by the named law: its failure, as Effect prints it and as its JSON
 * holds the refused laws, names the law's catalog entry or its relation. A write that was not
 * refused so fails with what it was.
 *
 * @param exit - The write's exit.
 * @param names - The law's entry and its relation.
 * @param message - What the refusal states.
 */
const assertRefusedBy = <A, E>(
  exit: Exit.Exit<A, E>,
  names: readonly string[],
  message: string,
) => {
  const textOf = (value: unknown) =>
    JSON.stringify(value, (_, field: unknown) =>
      typeof field === "bigint" ? field.toString() : field,
    );
  const seen = Exit.isFailure(exit)
    ? `${Cause.pretty(exit.cause)} ${textOf(Cause.squash(exit.cause))}`
    : `not refused: ${textOf(exit.value)}`;
  assert.isTrue(
    Exit.isFailure(exit) && names.some((name) => seen.includes(name)),
    `${message}; got ${seen.slice(0, 2000)}`,
  );
};

describe("an absent media address superseded by its file", () => {
  it.live(
    "becomes a file for every status in one append, refuses every other supersede, and a document citing it serves the file once re-munged from what it was stored from",
    () =>
      Effect.gen(function* mediaSuperseded() {
        const { connection } = yield* fileConnections("media_supersede");
        const run = `m${randomBytes(4).toString("hex")}`;
        const pool = { instances: 1, kind: "kept" } as const;
        const loader = gRuntime.DbLayer.make({ ...connection, login: loaderLogin, pool });
        const writer = gRuntime.DbLayer.make({ ...connection, login: writerLogin, pool });
        const host = `${run}.postimg.example.test`;
        const absentAt = (status: string) => `https://${host}/${status}.png`;
        const supersededBy = new Map(
          statuses.map((status) => [absentAt(status), fileOf(`${run}-${status}`)] as const),
        );
        const crawled = `https://${run}.crawled.example.test/found.png`;
        const crawledFile = fileOf(`${run}-crawled`);
        const stillAbsent = `https://${host}/still-absent.png`;
        const jpegFile = fileOf(`${run}-jpeg`);
        const verdicts: MediaVerdicts = {
          absent: [
            ...statuses.map((status) => ({ status, url: utf8(absentAt(status)) })),
            { status: "http404" as const, url: utf8(stillAbsent) },
          ],
          configurations: [{ extension: "jpg", mediaDigest: jpegFile, paths: [] }],
          files: [{ extension: "png", mediaDigest: crawledFile, url: utf8(crawled) }],
        };
        const cited = `${run}-cited`;
        const citedSent = sentOf(
          cited,
          [crawled, absentAt("http404"), absentAt("unreachable"), stillAbsent],
          "cited",
        );
        /**
         * Two versions stored from a repair, each citing an absence: one as the sent digest's own
         * tests model it, unmarked, and one marked as production loads a repaired current change.
         */
        const repairs = [
          { marked: false, status: "http410" as const },
          { marked: true, status: "s3NoSuchKey" as const },
        ].map(({ marked, status }) => {
          const identifier = `${run}-repaired-${marked ? "marked" : "unmarked"}`;

          return {
            address: absentAt(status),
            identifier,
            marked,
            raw: sentOf(identifier, [absentAt(status)], "raw"),
            repair: sentOf(identifier, [absentAt(status)], "repaired"),
          };
        });

        /**
         * A version's facts through the one publish path: `stored` the text it is published from,
         * `received` the document its writer sent, munged over `read`.
         */
        const versionOf = (identifier: string, stored: string, received: string, read: Read) =>
          Effect.gen(function* version() {
            const { content, document } = yield* readSentXml(stored);

            return yield* publishFactsOf(document, mungedOf(stored, identifier, read), {
              columns: Option.none(),
              identifier,
              kind: "item",
              received,
              row: Option.some({
                body: utf8(JSON.stringify({ identifier, title: identifier })),
                content: utf8(JSON.stringify(content)),
                title: utf8(identifier),
              }),
              verdicts: noMediaVerdicts,
            });
          });

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: floorAtFreeze, ordinal: 0n },
            });
            const stated = yield* db.workload.mediaVerdictsWrite.once({
              facts: { insert: mediaVerdictRowsOf(verdicts) },
              params: {},
            });
            assert.strictEqual(stated._tag, "accepted", "MEDIA-CRAWL's verdicts are stated");
            for (const { identifier, marked, raw, repair } of repairs) {
              const loaded = yield* db.workload.loadItemPublished.once(
                loadOf(
                  yield* versionOf(identifier, repair, raw, {
                    absent: new Set(addressesIn(repair)),
                    files: new Map(),
                  }),
                  marked,
                ),
              );
              assert.strictEqual(
                loaded._tag,
                "accepted",
                `${identifier}: a version stored from a repair is loaded`,
              );
            }
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* supersede() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            /**
             * The verdicts the store answers of a document's addresses, as the writer's munge reads
             * them (`mediaUrlsOf`, `mediaAbsentOf`), a media origin address by its own digest.
             */
            const readOf = (addresses: readonly string[]) =>
              Effect.gen(function* read() {
                const byDigest = new Map(
                  addresses.map(
                    (address) =>
                      [g.Sha256.toHex(g.Sha256.ofBytes(utf8(address))), address] as const,
                  ),
                );
                const urls = addresses.map((address) => ({
                  urlDigest: g.Sha256.ofBytes(utf8(address)),
                }));
                const files = new Map<string, g.Sha256>();
                for (const row of yield* db.workload.mediaUrlsOf.once({
                  facts: {},
                  params: { urls },
                })) {
                  files.set(byDigest.get(g.Sha256.toHex(row.urlDigest)) ?? "", row.mediaDigest);
                }
                for (const address of addresses) {
                  if (address.startsWith(`${origin}/media/`)) {
                    const own = g.Sha256.fromHex(address.slice(`${origin}/media/`.length));
                    files.set(address, own.ok ? own.value : assert.fail(`${address}: no digest`));
                  }
                }
                const absent = new Set<string>();
                for (const row of yield* db.workload.mediaAbsentOf.once({
                  facts: {},
                  params: { urls },
                })) {
                  absent.add(byDigest.get(g.Sha256.toHex(row.urlDigest)) ?? "");
                }

                return { absent, files } satisfies Read;
              });
            const reply = (identifier: string) =>
              Effect.gen(function* replyOf() {
                const [row] = [
                  ...(yield* db.workload.itemReplyOf.once({ facts: {}, params: { identifier } })),
                ];
                if (row === undefined) {
                  return yield* Effect.die(new Error(`${identifier} has no reply`));
                }

                return servedTextsOf(row, addressOf).rawXml;
              });
            const current = (identifier: string) =>
              Effect.map(
                db.workload.documentOf.once({ facts: {}, params: { identifier, kind: "item" } }),
                (rows) => [...rows][0],
              );
            const supersedeOf = (url: string, mediaDigest: g.Sha256, extension: string) =>
              Effect.exit(
                db.workload.mediaSupersedeWrite.once({
                  facts: {},
                  params: { extension, mediaDigest, urlDigest: g.Sha256.ofBytes(utf8(url)) },
                }),
              );
            const remunge = (identifier: string) =>
              Effect.gen(function* remungeOne() {
                const [stored] = [
                  ...(yield* db.workload.storedFromOf.once({
                    facts: {},
                    params: { identifier, kind: "item" },
                  })),
                ];
                if (stored === undefined) {
                  return yield* Effect.die(new Error(`${identifier} is no live key`));
                }
                const text = storedFromTextOf(stored, addressOf);
                const input = remungeInputOf(
                  yield* versionOf(identifier, text, text, yield* readOf(addressesIn(text))),
                );

                return input.kind === "item"
                  ? yield* db.workload.remungeItemPublished.once(input.input)
                  : assert.fail("an item's re-munge");
              });
            const put = (identifier: string, sent: string) =>
              Effect.gen(function* putOne() {
                const input = putInputOf(
                  yield* versionOf(identifier, sent, sent, yield* readOf(addressesIn(sent))),
                  admin,
                  keepsStored,
                );

                return input.kind === "item"
                  ? yield* db.workload.putItemPublished.once(input.input)
                  : assert.fail("an item's PUT");
              });

            const created = createInputOf(
              yield* versionOf(cited, citedSent, citedSent, yield* readOf(addressesIn(citedSent))),
              setsNothing,
            );
            assert.strictEqual(
              (created.kind === "item"
                ? yield* db.workload.createItemPublished.once(created.input)
                : assert.fail("an item's create")
              )._tag,
              "accepted",
              "a document citing two absent addresses and a file is created",
            );
            const beforeServed = yield* reply(cited);
            assert.strictEqual(
              beforeServed,
              servedWith(citedSent, new Map([[crawled, crawledFile]])),
              "before: the file's address is served, each absent address as written",
            );
            const before = yield* current(cited);

            const historied = `${run}-historied`;
            const historySent = sentOf(historied, [absentAt("http400")], "first");
            const historyCurrent = sentOf(historied, [absentAt("http400")], "second");
            const historyCreated = createInputOf(
              yield* versionOf(
                historied,
                historySent,
                historySent,
                yield* readOf(addressesIn(historySent)),
              ),
              setsNothing,
            );
            assert.strictEqual(
              (historyCreated.kind === "item"
                ? yield* db.workload.createItemPublished.once(historyCreated.input)
                : assert.fail("an item's create")
              )._tag,
              "accepted",
            );
            yield* put(historied, historyCurrent);
            assert.strictEqual(
              (yield* current(historied))?.version,
              1n,
              "a key whose history version and current version both cite an absence",
            );
            /**
             * A version's stored source and its slots, as the grader's handoff reads it.
             */
            const sourceAt = (number: bigint) =>
              Effect.map(
                db.workload.sourceOf.once({
                  facts: {},
                  params: { identifier: historied, kind: "item", number },
                }),
                (rows) =>
                  [...rows].map((row) => [
                    g.Sha256.toHex(row.source),
                    Buffer.from(row.bytes).toString("utf8"),
                    row.sourceSlots.length,
                  ]),
              );
            const historyBefore = yield* sourceAt(0n);
            assert.deepStrictEqual(
              historyBefore.map(([, text, slots]) => [text, slots]),
              [[historySent, 0]],
              "its history version holds the absent address as written, in no slot",
            );

            for (const [url, mediaDigest] of supersededBy) {
              const applied = yield* supersedeOf(url, mediaDigest, "png");
              assert.isTrue(
                Exit.isSuccess(applied) && applied.value._tag === "accepted",
                `${url}: an absence superseded by its file`,
              );
            }
            const all = [...supersededBy.keys(), crawled, stillAbsent];
            const after = yield* readOf(all);
            assertThat(
              [...after.files].map(([url, digest]) => `${url} ${g.Sha256.toHex(digest)}`),
              setOf([
                ...[...supersededBy].map(([url, digest]) => `${url} ${g.Sha256.toHex(digest)}`),
                `${crawled} ${g.Sha256.toHex(crawledFile)}`,
              ]),
              "every superseded address, whatever its status, reads as its file beside the crawl's",
            );
            assert.deepStrictEqual(
              [...after.absent],
              [stillAbsent],
              "no superseded address reads as an absence; one never superseded still does",
            );

            for (const [url, mediaDigest] of supersededBy) {
              const again = yield* supersedeOf(url, mediaDigest, "png");
              assert.isTrue(
                Exit.isSuccess(again) && again.value._tag === "unchanged",
                `${url}: the same supersede again is no change`,
              );
            }

            const http404 = absentAt("http404");
            const bySupersede = ["Media superseded", "MediaSuperseded"];
            assertRefusedBy(
              yield* supersedeOf(http404, fileOf(`${run}-other`), "png"),
              bySupersede,
              "another file for a superseded address is refused, by its key",
            );
            assertRefusedBy(
              yield* supersedeOf(`https://${host}/never-stated.png`, fileOf(run), "png"),
              bySupersede,
              "an address the store holds no verdict on is refused: only an absence is superseded",
            );
            assertRefusedBy(
              yield* supersedeOf(stillAbsent.replace("https://", "HTTPS://"), fileOf(run), "png"),
              bySupersede,
              "a digest of another spelling of an absent address names no absence and is refused",
            );
            assertRefusedBy(
              yield* supersedeOf(crawled, fileOf(`${run}-crawled-again`), "png"),
              bySupersede,
              "an address whose verdict is a file is refused: only an absence is superseded",
            );
            assertRefusedBy(
              yield* supersedeOf(stillAbsent, jpegFile, "png"),
              ["Media address", "MediaFile"],
              "a digest the store holds under another extension is refused by MediaFile's key",
            );
            const unchanged = yield* readOf(all);
            assert.deepStrictEqual(
              [[...unchanged.files].length, [...unchanged.absent]],
              [[...after.files].length, [stillAbsent]],
              "every refusal left the verdicts as they were",
            );
            assert.strictEqual(
              g.Sha256.toHex(unchanged.files.get(http404) ?? fileOf("")),
              g.Sha256.toHex(supersededBy.get(http404) ?? fileOf("")),
              "a superseded address keeps its first file",
            );

            assert.strictEqual(
              yield* reply(cited),
              beforeServed,
              "a stored document still serves what it was published as: no read-time patching",
            );
            yield* put(cited, citedSent);
            const afterPut = yield* current(cited);
            assert.deepStrictEqual(
              [afterPut?.version, afterPut?.revision],
              [before?.version, before?.revision],
              "a PUT of the very bytes stores no version and keeps its revision (ruling K)",
            );

            const restated = yield* remunge(cited);
            assert.strictEqual(restated._tag, "accepted", "the re-munge restates the document");
            const remunged = yield* current(cited);
            assert.strictEqual(remunged?.version, 1n, "as its next version");
            assert.deepStrictEqual(
              remunged?.sent,
              sentDigestOf(citedSent),
              "which keeps the sent digest of the document its writer sent",
            );
            assert.strictEqual(
              yield* reply(cited),
              servedWith(
                citedSent,
                new Map([
                  [crawled, crawledFile],
                  [http404, supersededBy.get(http404) ?? fileOf("")],
                  [
                    absentAt("unreachable"),
                    supersededBy.get(absentAt("unreachable")) ?? fileOf(""),
                  ],
                ]),
              ),
              "after: each superseded address serves its file's address; the one still absent as written",
            );
            const sweep = yield* remunge(cited);
            const swept = yield* current(cited);
            assert.deepStrictEqual(
              [sweep._tag, swept?.version, swept?.revision],
              ["unchanged", remunged?.version, remunged?.revision],
              "a second sweep over a current version writes nothing",
            );
            yield* put(cited, citedSent);
            const putAfter = yield* current(cited);
            assert.deepStrictEqual(
              [putAfter?.version, putAfter?.revision],
              [remunged?.version, remunged?.revision],
              "a PUT of the writer's bytes after the re-munge still stores no version (ruling K)",
            );

            assert.strictEqual(
              (yield* remunge(historied))._tag,
              "accepted",
              "the sweep restates the historied key's current version",
            );
            assert.strictEqual((yield* current(historied))?.version, 2n, "as version 2");
            assert.strictEqual(
              yield* reply(historied),
              servedWith(
                historyCurrent,
                new Map([
                  [absentAt("http400"), supersededBy.get(absentAt("http400")) ?? fileOf("")],
                ]),
              ),
              "whose reply serves the file",
            );
            assert.deepStrictEqual(
              yield* sourceAt(0n),
              historyBefore,
              "its history version is as it was: the sweep restates the current version alone",
            );

            const fresh = `${run}-fresh`;
            const freshSent = sentOf(fresh, [absentAt("dnsNotFound")], "fresh");
            const freshCreated = createInputOf(
              yield* versionOf(fresh, freshSent, freshSent, yield* readOf(addressesIn(freshSent))),
              setsNothing,
            );
            assert.strictEqual(
              (freshCreated.kind === "item"
                ? yield* db.workload.createItemPublished.once(freshCreated.input)
                : assert.fail("an item's create")
              )._tag,
              "accepted",
            );
            assert.strictEqual(
              yield* reply(fresh),
              servedWith(
                freshSent,
                new Map([
                  [
                    absentAt("dnsNotFound"),
                    supersededBy.get(absentAt("dnsNotFound")) ?? fileOf(""),
                  ],
                ]),
              ),
              "a document published after the supersede slots the file at once",
            );
            assert.strictEqual(
              (yield* remunge(fresh))._tag,
              "unchanged",
              "and its sweep writes nothing",
            );

            for (const { address, identifier, marked, raw, repair } of repairs) {
              const served = servedWith(
                repair,
                new Map([[address, supersededBy.get(address) ?? fileOf("")]]),
              );
              const loadedRepair = yield* current(identifier);
              if (marked) {
                assert.strictEqual(
                  loadedRepair?.revision,
                  floorAtFreeze + 1n,
                  `${identifier}: the marked repair stands at the store's first revision`,
                );
              }
              assert.strictEqual(
                (yield* remunge(identifier))._tag,
                "accepted",
                `${identifier}: a version stored from a repair is restated`,
              );
              const restatedRepair = yield* current(identifier);
              assert.strictEqual(
                yield* reply(identifier),
                served,
                `${identifier}: from its repair, never its writer's raw form`,
              );
              assert.deepStrictEqual(
                [restatedRepair?.sent, restatedRepair?.version],
                [loadedRepair?.sent, 1n],
                `${identifier}: as its next version, keeping the raw form's sent digest`,
              );
              assert.isTrue(
                (restatedRepair?.revision ?? 0n) > (loadedRepair?.revision ?? 0n),
                `${identifier}: at a revision past the repair's`,
              );
              yield* put(identifier, raw);
              const afterRaw = yield* current(identifier);
              assert.deepStrictEqual(
                [afterRaw?.version, afterRaw?.revision],
                [restatedRepair?.version, restatedRepair?.revision],
                `${identifier}: a PUT of the raw form still stores no version, and the repair stays`,
              );
              assert.strictEqual(
                yield* reply(identifier),
                served,
                `${identifier}: it serves the repair`,
              );
              assert.strictEqual(
                (yield* remunge(identifier))._tag,
                "unchanged",
                `${identifier}: and its sweep again writes nothing`,
              );
            }
          }),
          writer,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* neverAbsentAgain() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const http404 = absentAt("http404");
            const stateAbsent = (url: string, status: (typeof statuses)[number]) =>
              Effect.exit(
                db.workload.mediaVerdictsWrite.once({
                  facts: {
                    insert: mediaVerdictRowsOf({
                      absent: [{ status, url: utf8(url) }],
                      configurations: [],
                      files: [],
                    }),
                  },
                  params: {},
                }),
              );
            const repeated = yield* stateAbsent(http404, "http404");
            assert.isTrue(
              Exit.isSuccess(repeated) && repeated.value._tag === "unchanged",
              "a superseded address's absence restated as stated is no change",
            );
            assert.isTrue(
              Exit.isFailure(yield* stateAbsent(http404, "http410")),
              "another absence of a superseded address is refused",
            );
            assert.isTrue(
              Exit.isFailure(yield* stateAbsent(crawled, "http404")),
              "an absence of a file address is refused",
            );
            const urls = [http404, crawled].map((url) => ({
              urlDigest: g.Sha256.ofBytes(utf8(url)),
            }));
            assert.lengthOf(
              [...(yield* db.workload.mediaUrlsOf.once({ facts: {}, params: { urls } }))],
              2,
              "both still read as files",
            );
            assert.lengthOf(
              [...(yield* db.workload.mediaAbsentOf.once({ facts: {}, params: { urls } }))],
              0,
              "and neither as an absence",
            );
          }),
          loader,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
