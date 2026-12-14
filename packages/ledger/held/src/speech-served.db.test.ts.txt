/**
 * Read-aloud's recordings served as files, on the run's result database (the result composition,
 * `#ledger/test/result-level.ts`): a package of an item with a picture and a passage it refs, every
 * part of each said by its catalog's recorded `spoken` card, is published through the publisher's
 * login, the one door, and its item opened for answering as the delivery opens it, in one read of
 * the item (`itemRowsOf`, `#ledger/served-reads.ts`) and the opening (`openServedItem`,
 * `answeringOf`, `#ledger/served-item.ts`), under read-aloud and without it; and a package whose
 * item says one part no card reads is refused read-aloud's verdict at its publish.
 *
 * The oracle is the design's own rule, apart from the code (asset-addressing plan, 2026-12-08,
 * section 3, and Bjorn's ruling of 2026-12-09: "Every sound a student hears is a pre-existing media
 * link baked into the content"): a page loads every file at one address form, `mediaUrlOf` of the
 * SHA-256 of the file's bytes, a card's recording as a picture, written as the item opens; every
 * said part plays its own card's file; no host recording and no speech map stands beside it; and a
 * said part no card reads, unsilenced, is refused (plate's Carded law).
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { createHash } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assert, describe, layer } from "@effect/vitest";
import { previewSeed } from "@qti-pie/plate";
import type { ItemRecord } from "@qti-pie/plate";
import { framePage } from "@qti-pie/plate/ui/pci-frame";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { packageNameOf } from "@qti-pie/pantry/import/extract.ts";
import { nameHexOf } from "@qti-pie/pantry/qti/limits.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { memoryMediaStore } from "@qti-pie/pantry/package/media.ts";
import { isText, single } from "@qti-pie/processing/value.ts";
import type { Text } from "@qti-pie/processing/value.ts";
import type * as g from "@bjornpagen/grizzle";
import { Array as Arr, Effect, FileSystem, Option } from "effect";
import { Digest as DigestService } from "effect/crypto";
import { readAloudRefusedOf } from "#ledger/publication.ts";
import { answeringOf, openServedItem } from "#ledger/served-item.ts";
import type { ItemRows, SessionItem } from "#ledger/served-item.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The package's label: its folder's prefix and what an assertion names it by.
 */
const label = "speech-served";

/**
 * The item's path in the package.
 */
const ITEM = "items/item.xml";

/**
 * The passage's path, the stimulus the item refs.
 */
const STIMULUS = "items/passage.xml";

/**
 * The picture's path, a file the media policy serves.
 */
const PICTURE = "items/picture.png";

/**
 * The picture's bytes, as the package holds them.
 */
const pictureText = "the dog's picture";

/**
 * The hex of a text's SHA-256.
 *
 * @param text The text.
 * @returns The hex.
 */
const sha256Hex = (text: string) => createHash("sha256").update(text, "utf-8").digest("hex");

/**
 * Each said part's recording, by the catalog that holds it: its bytes, as text, at
 * `items/media/<sha256>.webm`.
 */
const takes = {
  cat: "the take of the cat choice",
  chair: "the take of the passage's chair",
  dog: "the take of the dog choice",
  look: "the take of the look line",
  mat: "the take of the passage's mat",
  picture: "the take of the picture's alt",
  prompt: "the take of the prompt",
  sat: "the take of the dog line",
} as const;

/**
 * A recording's path in the package, named by the SHA-256 of its bytes.
 *
 * @param take The recording's bytes.
 * @returns Its path.
 */
const takeFile = (take: string): string => `items/media/${sha256Hex(take)}.webm`;

/**
 * The path of a catalog's recording in the package.
 *
 * @param catalog The catalog that holds it.
 * @returns Its path.
 */
const takePath = (catalog: keyof typeof takes): string => takeFile(takes[catalog]);

/**
 * The catalogs of a document's parts, each one recorded `spoken` card whose
 * `computer-read-aloud` entry names the part's recording (implementation guide 5.2.8.3).
 *
 * @param catalogs The catalogs' ids.
 * @returns The `qti-catalog-info`.
 */
const cards = (...catalogs: readonly (keyof typeof takes)[]): string =>
  `<qti-catalog-info>${catalogs
    .map(
      (id) =>
        `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">${takePath(id).slice("items/".length)}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
    )
    .join("")}</qti-catalog-info>`;

/**
 * The item: a picture, two lines, a prompt and two choices, each part referencing its own
 * recorded card, so plate's read-aloud accepts it and every part it says plays its card's file.
 * Where `uncarded`, its first line references none.
 *
 * @param uncarded Whether its first line has no card.
 * @returns Its XML.
 */
const itemXml = (uncarded: boolean): string => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="speech" title="Speech" adaptive="false" time-dependent="false" xml:lang="en"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>dog</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-assessment-stimulus-ref identifier="passage" href="passage.xml"/><qti-item-body><p${uncarded ? "" : ' data-catalog-idref="look"'}>Look at the picture.</p><p data-catalog-idref="sat">The dog sat on the mat.</p><p data-catalog-idref="picture"><img src="picture.png" alt="A dog on a mat"/></p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt data-catalog-idref="prompt">Which animal is on the mat?</qti-prompt><qti-simple-choice identifier="dog" data-catalog-idref="dog">The dog</qti-simple-choice><qti-simple-choice identifier="cat" data-catalog-idref="cat">The cat</qti-simple-choice></qti-choice-interaction></qti-item-body>${uncarded ? cards("sat", "picture", "prompt", "dog", "cat") : cards("look", "sat", "picture", "prompt", "dog", "cat")}<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * The passage: two lines, each recorded.
 */
const stimulusXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="passage" title="Passage" xml:lang="en"><qti-stimulus-body><p data-catalog-idref="mat">The dog sat on the mat.</p><p data-catalog-idref="chair">The cat sat on the chair.</p></qti-stimulus-body>${cards("mat", "chair")}</qti-assessment-stimulus>`;

/**
 * The item's recordings' paths.
 */
const itemTakes = (["look", "sat", "picture", "prompt", "dog", "cat"] as const).map(takePath);

/**
 * The passage's recordings' paths.
 */
const passageTakes = (["mat", "chair"] as const).map(takePath);

/**
 * The manifest: the item's resource, listing the item, its picture and its recordings, on which
 * the passage's, listing its own, depends.
 *
 * @returns Its XML.
 */
const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${label}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/><file href="${PICTURE}"/>${itemTakes.map((at) => `<file href="${at}"/>`).join("")}<dependency identifierref="passage"/></resource><resource identifier="passage" type="imsqti_stimulus_xmlv3p0" href="${STIMULUS}"><file href="${STIMULUS}"/>${passageTakes.map((at) => `<file href="${at}"/>`).join("")}</resource></resources></manifest>`;

/**
 * The package's files, by path: its item carded or not.
 *
 * @param uncarded Whether its item's first line has no card.
 * @returns Each file's text.
 */
const filesOf = (uncarded: boolean): Readonly<Record<string, string>> =>
  Object.fromEntries([
    ["imsmanifest.xml", manifestXml],
    [ITEM, itemXml(uncarded)],
    [PICTURE, pictureText],
    [STIMULUS, stimulusXml],
    ...Object.values(takes).map((take) => [takeFile(take), take] as const),
  ]);

/**
 * The package's name, its content's digest, as its publish names it.
 */
const name = await nameOfFiles(filesOf(false));

/**
 * The address the host serves a file at, by the SHA-256 of its bytes: one form for every file a
 * page loads, a recording's and a picture's alike.
 *
 * @param hex The hex of the file's SHA-256.
 * @returns Its address.
 */
const addressOf = (hex: string) => `media/${hex}`;

/**
 * The frame page this build writes, as the application serves it.
 */
const framed = await Effect.runPromise(
  framePage.pipe(Effect.provide(DigestService.layerWebCrypto)),
);

/**
 * The application's addresses as a host gives them, counting every address it writes, so the
 * opening's budget is held: one an address the page loads, nothing looked up when it is fetched.
 */
const counted = () => {
  const written: string[] = [];

  return {
    host: {
      mediaUrlOf: (digest: g.Sha256) => {
        const address = addressOf(digest.toHex());
        written.push(address);

        return address;
      },
      pciFrame: { digest: framed.digest, loader: "/pci/frame.html" },
    },
    written,
  };
};

/**
 * A text of one character or more, as processing's `Text`.
 *
 * @param text The text.
 * @returns It.
 */
const textOf = (text: string): Text =>
  isText(text) ? text : assert.fail("the suite's text is empty");

/**
 * The record the first attempt starts from: no response yet, the item not yet attempted.
 */
const begun: ItemRecord = {
  attempt: "none",
  correct: {},
  defaults: {},
  outcomes: {
    SCORE: single("float", 0),
    completionStatus: single("identifier", textOf("not_attempted")),
  },
  responses: {},
  templates: {},
};

/**
 * Write the package into a scoped folder and read it.
 *
 * @param uncarded Whether its item's first line has no card.
 * @returns The package, read.
 */
const packaged = Effect.fn("speech-served.package")(function* packaged(uncarded: boolean) {
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${label}-` });
  yield* fs.makeDirectory(`${dir}/items/media`, { recursive: true });
  for (const [path, text] of Object.entries(filesOf(uncarded))) {
    yield* fs.writeFileString(`${dir}/${path}`, text);
  }

  return yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
});

/**
 * Publish the package through the publisher's login (`publishedOf`), the one door.
 *
 * @returns The read-aloud refusals beside the publish's input, `readAloudRefusedOf`'s, which
 *   `publishInputOf` hands its host (`#ledger/publication.ts`).
 */
const published = Effect.fn("speech-served.publish")(function* published() {
  const pkg = yield* packaged(false);
  const readAloudRefused = yield* readAloudRefusedOf(nameHexOf(name), pkg.documents);
  const outcome = yield* publishedOf(pkg, []);
  assert.strictEqual(outcome._tag, "accepted", `${label}: published`);

  return readAloudRefused;
});

/**
 * Open the item for answering as the delivery opens it: its one read, opened under read-aloud or
 * without it, then its answering page, the host's addresses counted from the read on.
 *
 * @param readAloud Whether the session reads aloud.
 * @returns The read, the page's props and the addresses the opening wrote.
 */
const opened = Effect.fn("speech-served.open")(function* opened(readAloud: boolean) {
  const { suite } = yield* SuiteLogin;
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const found = yield* db.workload.servedItemOf.once({
    facts: {},
    params: { package: name, path: ITEM },
  });
  const rows: ItemRows = Option.getOrThrowWith(
    Option.fromUndefinedOr(Arr.fromIterable(found)[0]?.item[0]),
    () => new Error(`${label}: no item read`),
  );
  const { host, written } = counted();
  const served = yield* openServedItem(rows, previewSeed("seed"), { readAloud }, host);
  const files = written.length;
  const session: SessionItem = {
    ...served,
    control: { allowReview: true, maxAttempts: 1n, showFeedback: false, showSolution: false },
    session: { attempts: 0n, closed: false, during: false, left: { kind: "limited", left: 1n } },
  };
  const page = yield* answeringOf(session, rows, begun, host).pipe(
    Effect.provide(memoryMediaStore),
  );

  return { files, page, served, written: written.length - files };
});

describe("Speech served, on the run's result database", () => {
  layer(suiteLayerOf("speech_served"), { excludeTestServices: true })(
    "a said part's recording is its card's file, addressed by its digest as every file is",
    (it) => {
      it.effect(
        "publishes an item and a passage every part of which a card reads, and serves each card's file at the digest of its bytes, under read-aloud and without it",
        () =>
          Effect.gen(function* holdSpeech() {
            const refused = yield* Effect.scoped(published());
            assert.deepStrictEqual(refused, [], "every part of the item and the passage is carded");

            const address = (path: string, text: string) =>
              [path, { address: addressOf(sha256Hex(text)), kind: "served" }] as const;
            const assets = Object.fromEntries([
              address(PICTURE, pictureText),
              ...Object.values(takes).map((take) => address(takeFile(take), take)),
            ]);
            const reading = yield* opened(true);
            const files = (served: Pick<SessionItem, "configuration">) =>
              Object.fromEntries(
                Arr.filter([...served.configuration.assets], ([path]) =>
                  Object.hasOwn(assets, path),
                ),
              );
            assert.deepStrictEqual<unknown>(
              files(reading.served),
              assets,
              "the picture and every card's recording, each at the address of its bytes' digest",
            );
            const said = [reading.served.item.said, ...reading.served.stimuli.map((s) => s.said)];
            assert.deepStrictEqual(
              said.map((each) =>
                each.ok ? each.sentences.map((sentence) => sentence.recording.catalog) : [],
              ),
              [
                ["look", "sat", "picture", "prompt", "dog", "cat"],
                ["mat", "chair"],
              ],
              "each said part plays its own card's file, in document order",
            );
            assert.notInclude(
              Object.keys(reading.page.host),
              "speech",
              "no host fact stands beside the cards: no speech map",
            );
            assert.strictEqual(
              reading.written,
              0,
              "the answering page writes no address of its own",
            );

            const silent = yield* opened(false);
            assert.deepStrictEqual<unknown>(
              files(silent.served),
              assets,
              "a session that does not read aloud addresses the same files",
            );
            assert.strictEqual(silent.files, reading.files, "its files' addresses are the read's");

            const uncarded = yield* Effect.scoped(
              Effect.flatMap(packaged(true), (pkg) =>
                readAloudRefusedOf(nameHexOf(packageNameOf(pkg)), pkg.documents),
              ),
            );
            assert.deepStrictEqual(
              uncarded.map(({ path, refusals }) => [
                path,
                refusals.map(({ law, path: at }) => `${law} ${at}`),
              ]),
              [[ITEM, ["carded qti-assessment-item/qti-item-body/p[1]"]]],
              "an item that says a part no card reads is refused read-aloud's verdict at that part",
            );
          }).pipe(Effect.orDie, bounded),
      );
    },
  );
});
