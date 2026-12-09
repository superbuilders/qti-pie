/**
 * Read-aloud's recordings served as files, on the run's result database (the result composition,
 * `#ledger/test/result-level.ts`): a package of an item with a picture and a passage it refs, one
 * sentence said by both, is published through the publisher's login, the one door, its said
 * sentences written beside it (`SaidSentence`, `#ledger/speech.ts`), and its item opened for
 * answering as the delivery opens it, in one read of the item (`itemRowsOf`,
 * `#ledger/served-reads.ts`) and the opening (`openServedItem`, `answeringOf`,
 * `#ledger/served-item.ts`), before any sentence is voiced, after one of the item's, the passage's
 * sentence both say and a sentence of no document of the package are, under read-aloud and without
 * it, and after the item's is voiced again.
 *
 * The oracle is the design's own rule, apart from the code (asset-addressing plan, 2026-12-08,
 * section 3): a page loads every file at one address form, `mediaUrlOf` of the SHA-256 of the
 * file's bytes, a recording as a picture; the address of a said sentence's recording is resolved in
 * the read that serves the item, by the key's one `SpeechRecording`, so the page's speech map holds
 * exactly the recorded keys, each at its recording's digest, and no unrecorded key; a re-voice
 * moves the key's row to the new file, which the next opening plays; the read of a document
 * delivers the recordings of its own sentences alone, by the document's package and path, and none
 * of a sentence it does not say; and the opening writes one address a recorded key, however many
 * documents of the page say it, none for an unrecorded one and none at all where the session does
 * not read aloud, nothing looked up when a file is fetched. The sentences the publication wrote
 * are the ones plate accepted of the documents at the opening, each key once a document, as plate
 * keys them (`saidSentences`,
 * `@qti-pie/plate/speech/voiced`). Plate's own suite holds that a sentence the map does not hold
 * draws no control (`@qti-pie/specimen`'s read-aloud suite, RA9).
 *
 * @module
 */
import { createHash, randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { assert, describe, layer } from "@effect/vitest";
import { previewSeed } from "@qti-pie/plate";
import type { ItemRecord } from "@qti-pie/plate";
import { framePage } from "@qti-pie/plate/ui/pci-frame";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { memoryMediaStore } from "@qti-pie/pantry/package/media.ts";
import { isText, single } from "@qti-pie/processing/value.ts";
import type { Text } from "@qti-pie/processing/value.ts";
import { Array as Arr, Effect, FileSystem, Option } from "effect";
import { Digest as DigestService } from "effect/crypto";
import { speechKey } from "@qti-pie/plate/speech/key";
import type { SpeechKey } from "@qti-pie/plate/speech/key";
import { saidOfPackage } from "#ledger/publication.ts";
import { answeringOf, openServedItem } from "#ledger/served-item.ts";
import type { ItemRows, SessionItem } from "#ledger/served-item.ts";
import { keyDigestOf } from "#ledger/speech.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * This run's package, so a replay of the file meets no package of an earlier run.
 */
const name = StoredName.make(`speech-served-${randomBytes(6).toString("hex")}`);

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
 * The item: a picture, the passage's first sentence, a prompt and two choices, all in English, so
 * plate's read-aloud QC level passes it and every part it says is a said sentence, one of them said
 * by the passage too.
 */
const itemXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="speech" title="Speech" adaptive="false" time-dependent="false" xml:lang="en"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>dog</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-assessment-stimulus-ref identifier="passage" href="passage.xml"/><qti-item-body><p>Look at the picture.</p><p>The dog sat on the mat.</p><p><img src="picture.png" alt="A dog on a mat"/></p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>Which animal is on the mat?</qti-prompt><qti-simple-choice identifier="dog">The dog</qti-simple-choice><qti-simple-choice identifier="cat">The cat</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * The passage: two sentences, in English.
 */
const stimulusXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="passage" title="Passage" xml:lang="en"><qti-stimulus-body><p>The dog sat on the mat.</p><p>The cat sat on the chair.</p></qti-stimulus-body></qti-assessment-stimulus>`;

/**
 * The manifest: the item's resource, listing the item and its picture, on which the passage's
 * depends.
 */
const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${name}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/><file href="${PICTURE}"/><dependency identifierref="passage"/></resource><resource identifier="passage" type="imsqti_stimulus_xmlv3p0" href="${STIMULUS}"><file href="${STIMULUS}"/></resource></resources></manifest>`;

/**
 * The passage's first sentence, which the item says too.
 */
const SHARED = "The dog sat on the mat.";

/**
 * A sentence no document of the package says, whose recording a host may hold for another's.
 */
const FOREIGN = "The bird sang in the tree.";

/**
 * The hex of a text's SHA-256.
 *
 * @param text The text.
 * @returns The hex.
 */
const sha256Hex = (text: string) => createHash("sha256").update(text, "utf-8").digest("hex");

/**
 * The digest of a text's bytes, as the database stores one.
 *
 * @param text The text.
 * @returns Its SHA-256.
 */
const digestOf = (text: string): g.Sha256 => {
  const read = g.Sha256.fromHex(sha256Hex(text));

  return read.ok ? read.value : assert.fail(`no digest of ${text}`);
};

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
 * Publish the package through the publisher's login (`publishedOf`), the one door, under the run's
 * name.
 *
 * @returns The read-aloud refusals beside the publish's input, `saidOfPackage`'s, which
 *   `publishInputOf` hands its host (`#ledger/publication.ts`).
 */
const published = Effect.fn("speech-served.publish")(function* published() {
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${name}-` });
  yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
  yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXml);
  yield* fs.writeFileString(`${dir}/${ITEM}`, itemXml);
  yield* fs.writeFileString(`${dir}/${STIMULUS}`, stimulusXml);
  yield* fs.writeFileString(`${dir}/${PICTURE}`, pictureText);

  const pkg = yield* readPackage(PackageLocation.Directory({ path: dir }), name);
  const { refused: readAloudRefused } = yield* saidOfPackage(pkg.name, pkg.documents);
  const outcome = yield* publishedOf(pkg, []);
  assert.strictEqual(outcome._tag, "accepted", `${name}: published`);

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
    () => new Error(`${name}: no item read`),
  );
  const { host, written } = counted();
  const served = yield* openServedItem(rows, previewSeed("seed"), { readAloud }, host);
  const files = written.length;
  const session: SessionItem = {
    ...served,
    control: { allowReview: true, maxAttempts: 1n, showFeedback: false, showSolution: false },
    session: { attempts: 0n, closed: false, during: false, left: Option.some(1n) },
  };
  const page = yield* answeringOf(session, rows, begun, host).pipe(
    Effect.provide(memoryMediaStore),
  );

  return { files, page, rows, served, spoken: written.length - files };
});

/**
 * Put a said sentence's recording as a host's voicing does: the key's one row, at the file the
 * recording's bytes are.
 *
 * @param key The sentence's key.
 * @param take The recording's bytes, as text.
 * @returns Nothing, once the put committed.
 */
const voiced = Effect.fn("speech-served.voice")(function* voiced(key: SpeechKey, take: string) {
  const { suite } = yield* SuiteLogin;
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const outcome = yield* db.workload.voiceFacts.once({
    facts: {
      put: { SpeechRecording: [{ key: yield* keyDigestOf(key), recording: digestOf(take) }] },
    },
    params: {},
  });
  assert.strictEqual(outcome._tag, "accepted", `${key}: voiced`);
});

/**
 * A recorded sentence a read delivers, as text: its key's hex and its recording's.
 *
 * @param said The sentence, as the read delivers it.
 * @param said.key Its key.
 * @param said.recording Its recording's digest.
 * @returns It, as `key recording`.
 */
const recordedText = ({ key, recording }: ItemRows["said"][number]): string =>
  `${key.toHex()} ${recording.toHex()}`;

/**
 * Each key a document's accepted voiced sentences say, once, in the order it first says it.
 *
 * @param said The document's sentences, as plate accepted them.
 * @returns The keys, none for a document read-aloud refused.
 */
const keysOf = (said: SessionItem["item"]["said"]): readonly SpeechKey[] =>
  said.ok
    ? Arr.dedupe(
        said.sentences.flatMap((sentence) => (sentence.reading === "voiced" ? [sentence.key] : [])),
      )
    : [];

describe("Speech served, on the run's result database", () => {
  layer(suiteLayerOf("speech_served"), { excludeTestServices: true })(
    "a said sentence's recording is a file the item's read addresses by its digest",
    (it) => {
      it.effect(
        "publishes the said sentences plate accepts, and plays exactly the recorded ones at their recordings' digests, a re-voice at its new file",
        () =>
          Effect.gen(function* holdSpeech() {
            const refused = yield* Effect.scoped(published());
            assert.deepStrictEqual(
              refused,
              [],
              "the item and the passage pass plate's read-aloud QC level",
            );

            const before = yield* opened(true);
            const itemKeys = keysOf(before.served.item.said);
            const passageKeys = keysOf(
              Option.getOrThrow(Arr.head(before.served.stimuli.map(({ said }) => said))),
            );
            assert.isAtLeast(itemKeys.length, 2, "the item says two sentences or more");
            assert.isAtLeast(passageKeys.length, 2, "the passage says two sentences or more");
            assert.strictEqual(passageKeys[0], speechKey(SHARED), "the passage says the dog first");
            assert.include(
              itemKeys,
              speechKey(SHARED),
              "the item says the passage's first sentence too",
            );
            assert.notInclude(
              [...itemKeys, ...passageKeys],
              speechKey(FOREIGN),
              "no document of the package says the foreign sentence",
            );

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            assert.sameMembers(
              Arr.fromIterable(
                yield* db.workload.saidDocumentsOf.once({ facts: {}, params: { package: name } }),
              ).map(({ path }) => path),
              [ITEM, STIMULUS],
              "the publication wrote each document plate's read-aloud accepts as accepted",
            );
            const stored = Arr.fromIterable(
              yield* db.workload.saidSentencesOf.once({ facts: {}, params: { package: name } }),
            );
            assert.sameMembers(
              stored.map(({ key, path }) => `${path} ${key.toHex()}`),
              [
                ...itemKeys.map((key) => `${ITEM} ${key}`),
                ...passageKeys.map((key) => `${STIMULUS} ${key}`),
              ],
              "the publication wrote each said sentence plate accepts of each document, once a document",
            );

            const picture = { address: addressOf(sha256Hex(pictureText)), kind: "served" };
            assert.deepStrictEqual<unknown>(
              Object.fromEntries(before.served.configuration.assets),
              { [PICTURE]: picture },
              "the picture, the one file the item names, at the address of its bytes' digest",
            );
            assert.deepStrictEqual(
              [before.rows.said, before.rows.stimuli.map(({ said }) => said)],
              [[], [[]]],
              "no sentence voiced: the read delivers no recording",
            );
            assert.deepStrictEqual<unknown>(
              Object.fromEntries(before.page.host.speech),
              {},
              "no sentence voiced: the page holds no recording, so it draws no control",
            );
            assert.strictEqual(before.spoken, 0, "no address written for an unrecorded sentence");

            const [spokenItem] = itemKeys;
            const [spokenPassage] = passageKeys;
            if (spokenItem === undefined || spokenPassage === undefined) {
              return assert.fail("no sentence to voice");
            }

            yield* voiced(spokenItem, `the first take of ${spokenItem}`);
            yield* voiced(spokenPassage, `the first take of ${spokenPassage}`);
            yield* voiced(speechKey(FOREIGN), `the first take of ${FOREIGN}`);

            const after = yield* opened(true);
            const itemTake = sha256Hex(`the first take of ${spokenItem}`);
            const passageTake = sha256Hex(`the first take of ${spokenPassage}`);
            assertThat(
              after.rows.said.map(recordedText),
              setOf([`${spokenItem} ${itemTake}`, `${spokenPassage} ${passageTake}`]),
              "the item's read delivers the recordings of its own recorded sentences alone, the one the passage says too among them, and none of the foreign sentence",
            );
            assert.deepStrictEqual(
              after.rows.stimuli.map(({ said }) => said.map(recordedText)),
              [[`${spokenPassage} ${passageTake}`]],
              "the passage's read delivers the recording of its one recorded sentence alone",
            );
            assert.deepStrictEqual<unknown>(
              Object.fromEntries(after.page.host.speech),
              {
                [spokenItem]: addressOf(sha256Hex(`the first take of ${spokenItem}`)),
                [spokenPassage]: addressOf(sha256Hex(`the first take of ${spokenPassage}`)),
              },
              "the page holds exactly the recorded keys, the item's and the one the item and the passage both say, each at the digest of its recording's bytes, and no unrecorded or foreign key",
            );
            assert.strictEqual(
              after.spoken,
              2,
              "the opening wrote one address a recorded key, the one said twice addressed once, and none for the unrecorded ones",
            );
            assert.strictEqual(
              after.files,
              before.files,
              "the files' addresses are the read's, voiced or not",
            );
            assert.deepStrictEqual<unknown>(
              Object.fromEntries(after.served.configuration.assets),
              { [PICTURE]: picture },
              "the picture still at the address of its bytes' digest",
            );

            const silent = yield* opened(false);
            assert.deepStrictEqual<unknown>(
              Object.fromEntries(silent.page.host.speech),
              {},
              "a session that does not read aloud holds no recording's address",
            );
            assert.strictEqual(silent.spoken, 0, "nor does its opening write one");
            assert.strictEqual(silent.files, after.files, "its files' addresses are the read's");

            yield* voiced(spokenItem, `the second take of ${spokenItem}`);

            const revoiced = yield* opened(true);
            assert.deepStrictEqual<unknown>(
              Object.fromEntries(revoiced.page.host.speech),
              {
                [spokenItem]: addressOf(sha256Hex(`the second take of ${spokenItem}`)),
                [spokenPassage]: addressOf(sha256Hex(`the first take of ${spokenPassage}`)),
              },
              "a re-voice moves the key's row: the next opening plays the new file, the passage's unchanged",
            );
          }).pipe(Effect.orDie),
      );
    },
  );
});
