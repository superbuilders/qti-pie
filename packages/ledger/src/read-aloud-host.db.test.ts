/**
 * A host that holds read-aloud's QC level refuses to publish a package with a document read-aloud
 * refuses, by one containment of its own level (`#ledger/test/qc-level.ts`, the law metis copies
 * from `#ledger/publication.ts`), on the run's read-aloud host database: a package of an item
 * and a stimulus that says no sentence publishes through the ledger's one door, the publisher's
 * login, since the publication writes the stimulus's acceptance (`SaidDocument`) though it has no
 * said sentence; and a package of the same item and a stimulus read-aloud refuses is refused at the
 * publish's commit, `refused` of kind `above`, naming the host's law.
 *
 * The oracle is plate's QC level as its own suite states it
 * (`@qti-pie/plate/speech/speech.test.ts`, "a said paragraph in Spanish" breaks the English law, "a
 * paragraph silenced for all" breaks none), apart from the ledger: the refused stimulus's one
 * paragraph is in Spanish, and the silent stimulus's one paragraph is silenced for all, so it says
 * nothing and is accepted.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, layer } from "@effect/vitest";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import {
  Array as Arr,
  ConfigProvider,
  Context,
  Effect,
  FileSystem,
  Layer,
  Result,
  Schema,
} from "effect";
import { publishInputOf } from "#ledger/publication.ts";
import { qcMigrations, qcSettingsOf } from "#ledger/test/result-database.ts";
import { ResultPublisher } from "#ledger/test/result-level.ts";
import { onePool, runDatabase } from "#ledger/test/result-suite.ts";

/**
 * The file's copy of the host database.
 */
const copy = "read_aloud_host";

/**
 * This run's package names' stem, so a replay of the file meets no package of an earlier run.
 */
const name = `read-aloud-host-${randomBytes(6).toString("hex")}`;

/**
 * The item's path in a package.
 */
const ITEM = "items/item.xml";

/**
 * The stimulus's path, the passage the item refs.
 */
const STIMULUS = "items/passage.xml";

/**
 * The item: the passage's ref, a paragraph, a prompt and two choices, all in English, so plate's
 * read-aloud QC level passes it and it says sentences.
 */
const itemXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="speech" title="Speech" adaptive="false" time-dependent="false" xml:lang="en"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>dog</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-assessment-stimulus-ref identifier="passage" href="passage.xml"/><qti-item-body><p>Read the passage.</p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>Which animal is on the mat?</qti-prompt><qti-simple-choice identifier="dog">The dog</qti-simple-choice><qti-simple-choice identifier="cat">The cat</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * A stimulus of one paragraph.
 *
 * @param paragraph The paragraph's markup.
 * @returns The stimulus, in English.
 */
const stimulusXmlOf = (paragraph: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="passage" title="Passage" xml:lang="en"><qti-stimulus-body>${paragraph}</qti-stimulus-body></qti-assessment-stimulus>`;

/**
 * The stimulus read-aloud accepts though it says no sentence: its one paragraph silenced for all.
 */
const silentStimulus = stimulusXmlOf('<p data-qti-suppress-tts="all">12 + 7</p>');

/**
 * The stimulus read-aloud refuses: its one paragraph, a said part, in Spanish.
 */
const spanishStimulus = stimulusXmlOf('<p xml:lang="es">Lee la pregunta.</p>');

/**
 * The manifest of a package of the item and the stimulus it depends on, under its name.
 *
 * @param pkg The package's name, its manifest's identifier too.
 * @returns The manifest.
 */
const manifestXmlOf = (pkg: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${pkg}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/><dependency identifierref="passage"/></resource><resource identifier="passage" type="imsqti_stimulus_xmlv3p0" href="${STIMULUS}"><file href="${STIMULUS}"/></resource></resources></manifest>`;

/**
 * The host's publisher login, compiled from the run's host snapshot.
 */
class HostLogin extends Context.Service<
  HostLogin,
  Readonly<{ publisher: gRuntime.ServedLogin<typeof ResultPublisher> }>
>()("@qti-pie/ledger/read-aloud-host.db.test/HostLogin") {}

/**
 * The file's services: the host's publisher, compiled from the run's host snapshot, its database
 * layer of one session on the file's own copy of the run's host database, and Node's platform.
 */
const hostLayer = Layer.unwrap(
  Effect.gen(function* hostServices() {
    const fs = yield* FileSystem.FileSystem;
    const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
      yield* fs.readFileString(`${qcMigrations}/qti/snapshot.json`),
    );
    const publisher = yield* gCompile.compileServed(
      ResultPublisher,
      snapshot,
      ResultPublisher.workload,
    );
    const { connection } = yield* fileConnections(copy).pipe(
      Effect.provide(
        ConfigProvider.layer(ConfigProvider.fromUnknown(qcSettingsOf(process.env, runDatabase))),
      ),
    );

    return Layer.mergeAll(
      Layer.succeed(HostLogin, { publisher }),
      gRuntime.DbLayer.make({ ...connection, login: publisher, pool: onePool }),
    );
  }),
).pipe(Layer.provideMerge(NodeServices.layer));

/**
 * Publish a package of the item and a stimulus through the host's publisher, under a name.
 *
 * @param pkg The package's name.
 * @param stimulusXml The stimulus.
 * @returns The read-aloud refusals beside the publish's input, and the publish's outcome or its
 *   failure.
 */
const publishedOf = Effect.fn("read-aloud-host.publish")(function* publishedOf(
  pkg: string,
  stimulusXml: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${pkg}-` });
  yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
  yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXmlOf(pkg));
  yield* fs.writeFileString(`${dir}/${ITEM}`, itemXml);
  yield* fs.writeFileString(`${dir}/${STIMULUS}`, stimulusXml);

  const { publisher } = yield* HostLogin;
  const db = yield* gRuntime.Db.open(publisher.roles.publisher, {});
  const { input, readAloudRefused } = yield* publishInputOf(
    yield* readPackage(PackageLocation.Directory({ path: dir }), StoredName.make(pkg)),
    db.workload,
    [],
  );
  const outcome = yield* Effect.result(db.workload.publish.once(input));

  return { outcome, readAloudRefused };
});

describe("a host that holds read-aloud's QC level", () => {
  layer(hostLayer, { excludeTestServices: true })((it) => {
    it.effect(
      "publishes a package read-aloud accepts whole, a document that says no sentence among it",
      () =>
        Effect.scoped(
          Effect.gen(function* publishAccepted() {
            const pkg = `${name}-silent`;
            const { outcome, readAloudRefused } = yield* publishedOf(pkg, silentStimulus);

            assert.deepStrictEqual(readAloudRefused, [], `${pkg}: read-aloud refuses nothing`);
            if (Result.isFailure(outcome)) {
              return assert.fail(`${pkg}: published, not ${outcome.failure.message}`);
            }
            assert.strictEqual(outcome.success._tag, "accepted", `${pkg}: published`);
          }),
        ),
    );

    it.effect(
      "refuses a package with a document read-aloud refuses at commit, under the host's law, of kind above",
      () =>
        Effect.scoped(
          Effect.gen(function* publishRefused() {
            const pkg = `${name}-spanish`;
            const { outcome, readAloudRefused } = yield* publishedOf(pkg, spanishStimulus);

            assert.deepStrictEqual(
              readAloudRefused.map((refusal) => [
                refusal.path,
                Arr.dedupe(refusal.refusals.map(({ law }) => law)),
              ]),
              [[STIMULUS, ["english"]]],
              `${pkg}: read-aloud refuses the stimulus alone, under its English law`,
            );
            if (Result.isSuccess(outcome) || outcome.failure._tag !== "refused") {
              return assert.fail(
                `${pkg}: the publish is refused, not ${Result.isSuccess(outcome) ? outcome.success._tag : outcome.failure._tag}`,
              );
            }
            const { refused } = outcome.failure;
            if (refused.kind !== "above") {
              return assert.fail(
                `${pkg}: refused by a level above the delivery's, not ${refused.kind}`,
              );
            }
            assert.deepStrictEqual(
              Arr.dedupe(refused.above.map(({ law }) => `${law.level}: ${law.law.entry.name}`)),
              ["ReadAloudHost: Read aloud at publication"],
              `${pkg}: refused under the host's law alone`,
            );
          }),
        ),
    );
  });
});
