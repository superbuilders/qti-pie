/**
 * A list filter's `rawXml~` over the bytes each version's writer sent (`RawXmlBytes`, fate
 * MEDIA-PLACEHOLDER-SEARCH), against upstream's own predicate as its oracle: PostgreSQL runs
 * `(raw_xml COLLATE "en_US.utf8") ~* p`, beyond-qti-2 9d08345's `rawXml~`
 * (`src/db/list-predicates.ts`), over each item's sent text, the media addresses as written, where
 * the stored source holds each address's placeholder (`urn:timeback:media:<64 hex>`). The patterns
 * are the 24 distinct ones the 86-day replay pull recorded naming media (lane QTISVC-GRADE,
 * `rawxml-media.json`), each under `rawXmlAll` and `rawXmlAny`, and the placeholder's own text.
 * The items hold a signed address with an escaped `&`, a `data:` URI, an Incept card host, an
 * apostrophe written as a reference, a `#` address munge does not slot, and no media at all; each
 * is published through the one path (`publishFactsOf` of `#qti-history/publish.ts`) and loaded.
 *
 * One item is loaded as release L′ loaded TimeBack, without its sent bytes: it is read in its
 * stored source, as every version was before (never worse than the served read), until the raw pass
 * states them: `rawXmlPendingOf` lists exactly it with its slots, `sentSplicesSource` of
 * `#qti-history/splice.ts` accepts the bytes the load sent and refuses a perturbed copy,
 * `loadRawXml` states them, a second pass inserts nothing, and the item then answers as upstream
 * did. A PUT of a new address, whose number the statement computes, states its own sent bytes: the
 * new address matches and the old one no longer does.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/qti/test/deadline.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/qti/test/file-database.ts";
import { regex } from "arkregex";
import { Duration, Effect, Formatter, Option } from "effect";
import loaderLogin from "#migrations/qti/served/loader_app.ts";
import scanLogin from "#migrations/qti/served/scan_app.ts";
import writerLogin from "#migrations/qti/served/writer_app.ts";
import { folded } from "#qti-history/fold.ts";
import type { Munged } from "#qti-history/munged.ts";
import { noMungedStructure } from "#qti-history/munged.ts";
import type { PublishedFacts } from "#qti-history/publish.ts";
import {
  itemFactsOf,
  noMediaVerdicts,
  publishFactsOf,
  versionFactsAt,
} from "#qti-history/publish.ts";
import { putInputOf, sentKeysAt } from "#qti-history/put-input.ts";
import { documentTimeKey } from "#qti-history/schema.ts";
import { readSentXml } from "#qti-history/sent.ts";
import { sentSplicesSource } from "#qti-history/splice.ts";

/**
 * UTF-8 bytes of a text.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * TimeBack's greatest revision at the clone, the floor the freeze writes, above which a live write
 * numbers its revision.
 */
const floorAtFreeze = 3_868_212n;

/**
 * A PNG of one transparent pixel, every slotted address's file, and its digest.
 */
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
const pngDigest = g.Sha256.ofBytes(png);

/**
 * Each item's images, its addresses as its writer wrote them in the `src` attribute (XML
 * references and all): munge slots an absolute or `data:` address and leaves `#` as written.
 */
const itemImages = {
  card: ["https://isee-cards.inceptstore.com/cards/7/front.png"],
  cdn: [
    "https://cdn.example.test/tts-audio/q1.png?X-Amz-Signature=ab12&amp;versionId=7",
    "https://public.content.platform.timeback.com/m/two.png",
  ],
  data: [`data:image/png;base64,${png.toString("base64")}`],
  hash: ["#"],
  plain: [],
  pre: ["https://prod-mastery-track-assets.s3.amazonaws.com/a&#39;b.png?x=1"],
  quote: ["https://media.example.test/o&#39;clock.png"],
} as const;

type ItemName = keyof typeof itemImages;

/**
 * Every item, in one order.
 */
const names = [
  "card",
  "cdn",
  "data",
  "hash",
  "plain",
  "pre",
  "quote",
] as const satisfies readonly ItemName[];

/**
 * An address munge slots: absolute (`http://`, `https://`) or a `data:` URI.
 */
const SLOTTED = regex("^(?:https?://|data:)");

/**
 * Whether munge slots an address: an absolute or `data:` one (QTICONVERT `munge.ts` `admitsSlot`).
 *
 * @param address - The address as written.
 * @returns Whether it is a slot.
 */
const slotted = (address: string) => SLOTTED.test(address);

/**
 * An item as its writer sends it: a declaration, an image at each address, a paragraph naming the
 * item, and a choice.
 *
 * @param identifier - The item's identifier.
 * @param images - Its images' addresses as written.
 * @returns The document.
 */
const sentOf = (identifier: string, images: readonly string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p>${images.map((address) => `<img src="${address}" alt="a pixel"/>`).join("")}tts-audio-title-0 ${identifier}</p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * What munge makes of a sent item: each slotted address a slot of the one image file, the
 * converted text the source with each written as the package's media path.
 *
 * @param sent - The sent text.
 * @param identifier - The item's identifier.
 * @returns The munged value.
 */
const mungedOf = (sent: string, identifier: string): Munged => {
  const path = `media/${g.Sha256.toHex(pngDigest)}.png`;
  const opening = 'src="';
  const slots: { address: string; digest: g.Sha256; from: number; to: number }[] = [];
  let text = sent.slice(sent.indexOf("<qti-assessment-item"));
  for (let at = sent.indexOf(opening); at >= 0; at = sent.indexOf(opening, at + 1)) {
    const start = at + opening.length;
    const address = sent.slice(start, sent.indexOf('"', start));
    if (!slotted(address)) {
      continue;
    }
    const from = utf8(sent.slice(0, start)).length;
    slots.push({ address, digest: pngDigest, from, to: from + utf8(address).length });
    text = text.replace(`${opening}${address}"`, `${opening}${path}"`);
  }

  return {
    gapRenames: [],
    interactionType: "choice",
    media: slots.length === 0 ? [] : [{ digest: pngDigest, path, put: Option.some(png) }],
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
 * A version's facts through the one publish path, its writer having sent `sent`.
 *
 * @param identifier - The item's identifier.
 * @param sent - The document its writer sent.
 * @returns The facts.
 */
const versionOf = (identifier: string, sent: string) =>
  Effect.gen(function* version() {
    const { content, document } = yield* readSentXml(sent);

    return yield* publishFactsOf(document, mungedOf(sent, identifier), {
      columns: Option.none(),
      identifier,
      kind: "item",
      received: sent,
      row: Option.some({
        body: utf8(JSON.stringify({ identifier, title: identifier })),
        content: utf8(JSON.stringify(content)),
        title: utf8(identifier),
      }),
      verdicts: noMediaVerdicts,
    });
  });

/**
 * A loader call stating `published` as its key's version 0 at change 0, with its sent bytes, or,
 * as release L′ loaded TimeBack, without them (`raw` false).
 *
 * @param published - The version's facts.
 * @param raw - Whether the call states its sent bytes.
 * @returns The call's input.
 */
const loadOf = (published: PublishedFacts, raw: boolean) => {
  const { identifier } = published.key;
  const at = { identifier, kind: "item" as const, number: 0n, seq: 0n };
  const items = itemFactsOf(published);
  const version = versionFactsAt(published.version, at);
  const time = documentTime(1_700_000_000_000_000n);

  return {
    facts: {
      insert: {
        ...items,
        ...version,
        ChangeRevision: [
          {
            floor: 0n,
            identifier,
            kind: "item" as const,
            revision: 7n,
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
        RawXmlBytes: raw ? items.RawXmlBytes : [],
        RepairedRevision: [],
        TestTool: [],
        TestTools: [],
        VersionListing: [{ identifier, kind: "item" as const, number: 0n, ...published.listing }],
        VersionRawXml: raw ? version.VersionRawXml : [],
      },
    },
    params: { sentKeys: sentKeysAt(published, 0n) },
  };
};

/**
 * The patterns a clause carries: every distinct pattern the replay pull recorded naming media, and
 * the placeholder's own namespace and digest, which no sent document holds.
 */
const patterns = [
  'dummyImg|src="\\x23"',
  "https://(isee-cards|sat-cards)[.]inceptstore[.]com/",
  "<audio[^>]*src=",
  'identifier="tts-audio-[^"]*"[^>]*href="[^"]*[&?]',
  "edulastic.com:2024:pci:histogram",
  'tts-audio-title-0"[^>]*href=""',
  'identifier="tts-audio-[^"]*"[^>]*href="[^"]*(&|<|>|%27)',
  '(href|src|data-audio-[a-z]+)="[^"]*(&apos;|&#39;|\\x27)[^"]*\\.mp3',
  ".mp3",
  'tts-audio-[^>]*href="[^"]*[?][^"]*&',
  'tts-audio-[^>]*href="[^"]*[?]',
  'href="[^"]*\\x27',
  'identifier="tts-audio-[^"]*"[^>]*href="[^"]*\\x27',
  '(type="audio/mpeg" href|data-audio-stimulus)="https?://(?!(prod-)?mastery-track-assets[.]s3)',
  'tts-audio-[^"]*" type="audio/mpeg" href="[^"]*mp3',
  'data-audio-[a-z]+="[^"]*[?]|tts-audio-[^"]*" type="audio/mpeg" href="[^"]*[?]',
  'href="[^"]*\\.mp3',
  '(href|data-audio-[a-z]+)="[^"]*(&apos;|&#39;|\\x27)[^"]*\\.mp3',
  '<audio src="[^"]*[?]',
  'href="[^"]*[?][^"]*&amp;',
  'tts-audio-[^>]*href="',
  'identifier="tts-audio-[^"]*"[^>]*href="[^"]*[?][^"]*&',
  "public.content.platform.timeback.com",
  'src="[^"]*[?][^"]*&amp;',
  'src="[^"]*&#39;',
  'src="data:image/png;base64,',
  "s3[.]amazonaws[.]com/a",
  "urn:timeback:media:",
  "media:[0-9a-f]{64}",
] as const;

/**
 * What a case notes of itself: its list and whether it lists any key, each required of the space,
 * and a pattern PostgreSQL's ARE or grizzle's grammar refuses (fate PATTERN-SUBSET-DEFERRED), which
 * no recorded pattern now is.
 */
type Situation = "all" | "any" | "some listed" | "none listed" | "refused";

/**
 * Upstream's answer to one pattern over a sent text, by PostgreSQL's own `~*`; none where its ARE
 * refuses the pattern.
 */
type Oracle = (pattern: string, text: string) => Option.Option<boolean>;

describe("a list filter's rawXml~ over the bytes each version's writer sent", () => {
  it.live(
    "lists and counts the live items upstream's ~* over raw_xml matched, each media address as written, a version the raw pass has not reached read in its source until the pass fills it",
    (ctx) =>
      Effect.gen(function* rawXmlSent() {
        const { connection, database } = yield* fileConnections("raw_xml_sent");
        const run = `r${randomBytes(4).toString("hex")}`;
        const pool = { instances: 1, kind: "kept" } as const;
        const loader = gRuntime.DbLayer.make({ ...connection, login: loaderLogin, pool });
        const scan = gRuntime.DbLayer.make({ ...connection, login: scanLogin, pool });
        const writer = gRuntime.DbLayer.make({ ...connection, login: writerLogin, pool });
        const identifierOf = (name: ItemName) => `${run}-${name}`;
        const sent = new Map(
          names.map((name) => [name, sentOf(identifierOf(name), itemImages[name])] as const),
        );
        const sentText = (name: ItemName) => sent.get(name) ?? "";
        const published = new Map<ItemName, PublishedFacts>(
          yield* Effect.forEach(names, (name) =>
            Effect.map(
              versionOf(identifierOf(name), sentText(name)),
              (facts) => [name, facts] as const,
            ),
          ),
        );
        const storedText = (name: ItemName) =>
          new TextDecoder("utf-8", { fatal: true }).decode(
            published.get(name)?.timeback.SourceBytes[0]?.bytes ?? new Uint8Array(),
          );
        yield* searched(
          ctx,
          exhaust(
            {
              box: "every item, published through publishFactsOf",
              caseHang: Duration.minutes(1),
              coverage: requiredInSpace<"slotted" | "unslotted">(["slotted", "unslotted"]),
              generator: (source) => ({ name: source.draw(element(names)) }),
              literal: Formatter.format,
              oracle: {
                kind: "universal",
                name: "the publish's definition: a source with a media slot keeps the bytes sent, one without keeps none",
              },
              suite: "timeback/raw-xml-sent/publish",
            },
            ({ name }, c) =>
              Effect.sync(() => {
                const facts = published.get(name);
                const slots = itemImages[name].filter(slotted).length;
                c.note(slots === 0 ? "unslotted" : "slotted");
                assert.strictEqual(
                  facts?.timeback.RawXmlBytes.length,
                  slots === 0 ? 0 : 1,
                  `${name}: a version keeps its sent bytes exactly where its source has a slot`,
                );
                assert.strictEqual(
                  facts?.version.rawXml.length,
                  slots === 0 ? 0 : 1,
                  `${name}: and names them`,
                );
                if (slots === 0) {
                  return;
                }
                assert.deepStrictEqual(
                  facts?.timeback.RawXmlBytes[0]?.bytes,
                  utf8(sentText(name)),
                  `${name}: the bytes kept are the bytes sent`,
                );
                assert.isTrue(
                  storedText(name).includes("urn:timeback:media:"),
                  `${name}: its source holds a placeholder where the writer wrote an address`,
                );
              }),
          ),
        );

        const replaced = `${run}-cdn`;
        const moved = sentOf(replaced, [
          "https://cdn2.example.test/tts-audio/q2.png?versionId=8",
          "https://public.content.platform.timeback.com/m/two.png",
        ]);
        const texts = [...names.map(sentText), ...names.map(storedText), moved];
        const oracle: Oracle = yield* Effect.acquireUseRelease(
          migrationClientOf(database).pipe(
            Effect.tap((client) => Effect.promise(() => client.connect())),
          ),
          (client) =>
            Effect.forEach(
              patterns.flatMap((pattern) => texts.map((text) => ({ pattern, text }))),
              ({ pattern, text }) =>
                Effect.promise(() =>
                  client
                    .query<{ matched: boolean }>(
                      'SELECT ($1::text COLLATE "en_US.utf8") ~* $2::text AS matched',
                      [text, pattern],
                    )
                    .then(
                      (result) => Option.some(result.rows[0]?.matched === true),
                      () => Option.none<boolean>(),
                    ),
                ).pipe(Effect.map((answer) => [`${pattern}\u0000${text}`, answer] as const)),
            ),
          (client) => Effect.promise(() => client.end()),
        ).pipe(
          Effect.map((pairs) => {
            const answers = new Map<string, Option.Option<boolean>>(pairs);
            return (pattern: string, text: string) =>
              answers.get(`${pattern}\u0000${text}`) ?? Option.none();
          }),
        );

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: floorAtFreeze, ordinal: 0n },
            });
            yield* Effect.forEach(names, (name) =>
              Effect.gen(function* loadOne() {
                const facts = published.get(name);
                if (facts === undefined) {
                  return assert.fail(`${name}: published`);
                }
                const loaded = yield* db.workload.loadItemPublished.once(
                  loadOf(facts, name !== "pre"),
                );
                assert.strictEqual(loaded._tag, "accepted", `${name}: loaded`);
              }),
            );
          }),
          loader,
          { local: true },
        );

        /**
         * Every pattern under each list, against the text each item is read in: its sent bytes,
         * or its stored source for an item whose sent bytes are not stored yet.
         */
        const checkAll = (box: string, readIn: (name: ItemName) => string) =>
          Effect.provide(
            Effect.gen(function* read() {
              const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
              yield* searched(
                ctx,
                exhaust(
                  {
                    box,
                    caseHang: Duration.minutes(1),
                    coverage: requiredInSpace<Situation>([
                      "all",
                      "any",
                      "some listed",
                      "none listed",
                    ]),
                    generator: (source) => ({
                      list: source.draw(element(["rawXmlAll", "rawXmlAny"] as const)),
                      pattern: source.draw(element(patterns)),
                    }),
                    literal: Formatter.format,
                    oracle: {
                      kind: "specification",
                      name: "upstream's (raw_xml COLLATE \"en_US.utf8\") ~* p over the bytes each item's writer sent (beyond-qti-2 9d08345 src/db/list-predicates.ts), run by PostgreSQL",
                    },
                    suite: "timeback/raw-xml-sent/items",
                  },
                  ({ list, pattern }, c) =>
                    Effect.gen(function* oneCase() {
                      c.note(list === "rawXmlAll" ? "all" : "any");
                      const params = { kind: "item", [list]: [{ clause: "0", pattern }] } as const;
                      const answers = names.map((name) => ({
                        identifier: identifierOf(name),
                        matched: oracle(pattern, readIn(name)),
                      }));
                      if (answers.some(({ matched }) => Option.isNone(matched))) {
                        c.note("refused");
                        return;
                      }
                      const expected = answers
                        .filter(({ matched }) => Option.getOrElse(matched, () => false))
                        .map(({ identifier }) => identifier);
                      c.note(expected.length === 0 ? "none listed" : "some listed");
                      const page = yield* Effect.result(
                        db.workload.filterIdentifierAsc.once({
                          facts: {},
                          params,
                          window: { anchor: { kind: "start" }, size: 100 },
                        }),
                      );
                      if (page._tag === "Failure") {
                        const failure = page.failure;
                        assert.isTrue(
                          failure._tag === "input" && failure.reason._tag === "pattern",
                          `${list} /${pattern}/: refused only as a pattern the grammar refuses (fate PATTERN-SUBSET-DEFERRED)`,
                        );
                        c.note("refused");
                        return;
                      }
                      const counted = yield* db.workload.filterCountOf.once({ facts: {}, params });
                      assertThat(
                        [...page.success].map((row) => row.identifier),
                        setOf(expected),
                        `${list} /${pattern}/: the keys listed`,
                      );
                      assert.strictEqual(
                        [...counted][0]?.found ?? 0n,
                        BigInt(expected.length),
                        `${list} /${pattern}/: the count`,
                      );
                    }),
                ),
              );
            }),
            scan,
            { local: true },
          );

        yield* checkAll(
          "every recorded media pattern under rawXmlAll and rawXmlAny, the pre-pass item read in its stored source",
          (name) => (name === "pre" ? storedText(name) : sentText(name)),
        );

        yield* Effect.provide(
          Effect.gen(function* rawPass() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const keys = names.map((name) => ({
              identifier: identifierOf(name),
              kind: "item" as const,
              number: 0n,
            }));
            const pending = [
              ...(yield* db.workload.rawXmlPendingOf.once({ facts: {}, params: { keys } })),
            ];
            assert.deepStrictEqual(
              pending.map((row) => row.identifier),
              [identifierOf("pre")],
              "the pass's work is exactly the slotted version loaded without its sent bytes",
            );
            const [row] = pending;
            const raw = utf8(sentText("pre"));
            assert.isTrue(
              sentSplicesSource(row?.bytes ?? new Uint8Array(), row?.slots ?? [], raw),
              "the bytes the load sent splice to the stored source",
            );
            assert.isFalse(
              sentSplicesSource(
                row?.bytes ?? new Uint8Array(),
                row?.slots ?? [],
                utf8(sentText("pre").replace("a pixel", "a pixel!")),
              ),
              "a text that differs outside its addresses does not",
            );
            assert.isFalse(
              sentSplicesSource(
                row?.bytes ?? new Uint8Array(),
                row?.slots ?? [],
                utf8(sentText("card")),
              ),
              "another item's text does not",
            );
            const input = {
              facts: {
                insert: {
                  RawXmlBytes: [{ bytes: raw }],
                  VersionRawXml: [
                    {
                      identifier: identifierOf("pre"),
                      kind: "item" as const,
                      number: 0n,
                      rawXmlDigest: g.Sha256.ofBytes(raw),
                    },
                  ],
                },
              },
              params: {},
            };
            assert.strictEqual((yield* db.workload.loadRawXml.once(input))._tag, "accepted");
            assert.strictEqual(
              (yield* db.workload.loadRawXml.once(input))._tag,
              "unchanged",
              "a pass run again over a written version inserts nothing",
            );
            assert.deepStrictEqual(
              [...(yield* db.workload.rawXmlPendingOf.once({ facts: {}, params: { keys } }))],
              [],
              "no work is left",
            );
          }),
          loader,
          { local: true },
        );

        yield* checkAll(
          "every recorded media pattern under rawXmlAll and rawXmlAny, every item read in its sent bytes",
          sentText,
        );

        yield* Effect.provide(
          Effect.gen(function* putMoved() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const input = putInputOf(
              yield* versionOf(replaced, moved),
              {
                admin: true,
                ownOnly: false,
              },
              { metadata: Option.none(), tools: Option.none() },
            );
            assert.strictEqual(
              (input.kind === "item"
                ? yield* db.workload.putItemPublished.once(input.input)
                : assert.fail("an item's PUT")
              )._tag,
              "accepted",
              "a PUT of a new address adds a version",
            );
            const [current] = [
              ...(yield* db.workload.documentOf.once({
                facts: {},
                params: { identifier: replaced, kind: "item" },
              })),
            ];
            assert.strictEqual(current?.version, 1n, "the PUT's version is version 1");
          }),
          writer,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* putStated() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            assert.deepStrictEqual(
              [
                ...(yield* db.workload.rawXmlPendingOf.once({
                  facts: {},
                  params: { keys: [{ identifier: replaced, kind: "item", number: 1n }] },
                })),
              ],
              [],
              "the PUT stated its version's sent bytes: the raw pass has nothing to do there",
            );
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* afterPut() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const listed = (pattern: string) =>
              Effect.map(
                db.workload.filterIdentifierAsc.once({
                  facts: {},
                  params: { kind: "item", rawXmlAny: [{ clause: "0", pattern }] },
                  window: { anchor: { kind: "start" }, size: 100 },
                }),
                (rows) => [...rows].map((row) => row.identifier),
              );
            assert.deepStrictEqual(
              yield* listed("cdn2[.]example[.]test/tts-audio/q2"),
              [replaced],
              "the PUT's new address is matched as written",
            );
            assert.deepStrictEqual(
              yield* listed("cdn[.]example[.]test/tts-audio/q1"),
              [],
              "its old address no longer is",
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
