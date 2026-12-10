/**
 * The adaptive section views of `Qti` (`#pantry/qti/overlay-queries/tests.ts`;
 * docs/cat/resources.md, "pantry: adaptive sections"), against the tests' own text, on the run's
 * database: each adaptive section with its part and its engine's href (`AdaptiveSection`), its
 * settings, usage data and metadata refs (`AdaptiveRef`) and the entries they name
 * (`AdaptiveRefTarget`), its pool, its own item refs (`AdaptivePoolItem`), why its test is not
 * delivered (`AdaptiveRefusal`), and which tests a delivery serves (`DeliverableTest`).
 *
 * One package is imported: three items, two that declare `SCORE` a single float and one that
 * declares it a single integer, a settings file (JSON, a media entry), a usage data document, and
 * one test for each refusal cause, each breaking its one rule and no other, beside a test whose
 * adaptive section CAT 1.0 admits. Each view is read back through the author role and held to what
 * the tests' text states: the content oracle of docs/cat/properties.md for laws.md's "Pool of its
 * section", "Pool item a member" and "Refused not delivered", which the views hold by
 * construction.
 */
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import * as g from "@bjornpagen/grizzle";
import { pantryConnections } from "#pantry/db/pool.ts";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as gCompile from "@bjornpagen/grizzle/compile";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Context, Effect, FileSystem, Layer, Schema } from "effect";
import { describe } from "vitest";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { primedConnection } from "#pantry/db/connection.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageName, StoredName } from "#pantry/qti/limits.ts";
import {
  AdaptivePoolItem,
  AdaptiveRef,
  AdaptiveRefTarget,
  AdaptiveRefusal,
  AdaptiveSection,
  DeliverableTest,
} from "#pantry/qti/overlay-queries/tests.ts";
import { Author } from "#pantry/qti/roles.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { asi, manifestOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The package's name, which every view's row holds.
 */
const packageName = "adaptive";

/**
 * The engine every adaptive section names: an href outside the package, which pantry stores as
 * written.
 */
const engine = "https://engine.example/cat/v1";

/**
 * An item of identifier `identifier` whose `SCORE` has base type `baseType`, single.
 *
 * @param identifier - The item's identifier, which its refs name it by.
 * @param baseType - Its `SCORE`'s base type.
 * @returns Its text.
 */
const itemOf = (identifier: string, baseType: "float" | "integer"): string =>
  [
    `<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" time-dependent="false">`,
    '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">',
    "<qti-correct-response><qti-value>A</qti-value></qti-correct-response>",
    "</qti-response-declaration>",
    `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="${baseType}"/>`,
    "<qti-item-body>",
    '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">',
    '<qti-simple-choice identifier="A">A</qti-simple-choice>',
    '<qti-simple-choice identifier="B">B</qti-simple-choice>',
    "</qti-choice-interaction>",
    "</qti-item-body>",
    "</qti-assessment-item>",
  ].join("");

/**
 * The item documents, by path, with their identifiers: `a` and `b` declare `SCORE` a single float,
 * `u` a single integer.
 */
const items = {
  "a.xml": itemOf("a", "float"),
  "b.xml": itemOf("b", "float"),
  "u.xml": itemOf("u", "integer"),
} as const;

/**
 * An item ref naming the item of identifier `identifier` at `identifier.xml`.
 *
 * @param identifier - The item's identifier.
 * @returns The ref's text.
 */
const itemRef = (identifier: string): string =>
  `<qti-assessment-item-ref identifier="${identifier}" href="${identifier}.xml"/>`;

/**
 * The refs an adaptive selection may hold beside its engine's, by role, each naming `href`, each
 * with the identifier the XSD requires of it (`AdaptiveHrefDType`).
 */
const refOf = {
  metadata: (href: string) => `<qti-metadata-ref identifier="MD" href="${href}"/>`,
  settings: (href: string) => `<qti-adaptive-settings-ref identifier="CFG" href="${href}"/>`,
  usagedata: (href: string) => `<qti-usagedata-ref identifier="UD" href="${href}"/>`,
} as const;

/**
 * A section, adaptive where it is given refs: its selection's engine ref, then `refs`, then
 * `body`.
 *
 * @param identifier - The section's identifier.
 * @param refs - The refs beside its engine's, in the XSD's order, or none for a section that is not
 *   adaptive.
 * @param body - Its item refs and sections.
 * @returns The section's text.
 */
const sectionOf = (identifier: string, refs: string | undefined, body: string): string =>
  [
    `<qti-assessment-section identifier="${identifier}" title="${identifier}" visible="true">`,
    refs === undefined
      ? ""
      : `<qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="${engine}"/>${refs}</qti-adaptive-selection>`,
    body,
    "</qti-assessment-section>",
  ].join("");

/**
 * A test of one linear, individual part holding `sections`.
 *
 * @param identifier - The test's identifier.
 * @param sections - Its part's sections.
 * @returns The test's text.
 */
const testOf = (identifier: string, sections: string): string =>
  `<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">${sections}</qti-test-part></qti-assessment-test>`;

/**
 * The settings and usage data refs a section CAT admits holds.
 */
const admittedRefs = refOf.settings("settings.json") + refOf.usagedata("usage.xml");

/**
 * One test of the package: its text's sections, and what the views hold of it. `adaptive` is each
 * adaptive section's identifier with its refs (role and href, and the entry it names where it
 * names one) and its pool (item ref identifiers); `refused` each refusal, a section's identifier
 * and its cause.
 */
interface Case {
  readonly adaptive: readonly {
    readonly pool: readonly string[];
    readonly refs: readonly {
      readonly href: string;
      readonly role: "metadata" | "settings" | "usagedata";
      readonly target?: string;
    }[];
    readonly section: string;
  }[];
  readonly refused: readonly (readonly [section: string, cause: string])[];
  readonly sections: string;
}

/**
 * The settings ref and usage data ref every admitted section holds, as the views state them.
 */
const admittedRefRows = [
  { href: "settings.json", role: "settings", target: "settings.json" },
  { href: "usage.xml", role: "usagedata", target: "usage.xml" },
] as const;

/**
 * The tests, by path: `admitted.xml`, whose adaptive section CAT admits, and one test per refusal
 * cause, each breaking that rule alone.
 */
const cases: Readonly<Record<string, Case>> = {
  "admitted.xml": {
    adaptive: [{ pool: ["a", "b"], refs: admittedRefRows, section: "S" }],
    refused: [],
    sections: sectionOf("S", admittedRefs, itemRef("a") + itemRef("b")),
  },
  "empty.xml": {
    adaptive: [{ pool: [], refs: admittedRefRows, section: "S" }],
    refused: [["S", "emptyPool"]],
    sections: sectionOf("S", admittedRefs, "") + sectionOf("T", undefined, itemRef("a")),
  },
  "low.xml": {
    adaptive: [{ pool: ["a"], refs: admittedRefRows, section: "S" }],
    refused: [["S", "notTopLevel"]],
    sections: sectionOf("O", undefined, sectionOf("S", admittedRefs, itemRef("a"))),
  },
  "metadata.xml": {
    adaptive: [
      {
        pool: ["a"],
        refs: [...admittedRefRows, { href: "usage.xml", role: "metadata", target: "usage.xml" }],
        section: "S",
      },
    ],
    refused: [["S", "metadataNotQtiMetadata"]],
    sections: sectionOf("S", admittedRefs + refOf.metadata("usage.xml"), itemRef("a")),
  },
  "nested.xml": {
    adaptive: [{ pool: ["a"], refs: admittedRefRows, section: "S" }],
    refused: [["S", "nestedSection"]],
    sections: sectionOf("S", admittedRefs, itemRef("a") + sectionOf("N", undefined, itemRef("b"))),
  },
  "outside.xml": {
    adaptive: [
      {
        pool: ["a"],
        refs: [{ href: "https://config.example/settings.json", role: "settings" }],
        section: "S",
      },
    ],
    refused: [["S", "configOutside"]],
    sections: sectionOf("S", refOf.settings("https://config.example/settings.json"), itemRef("a")),
  },
  "unscored.xml": {
    adaptive: [{ pool: ["a", "u"], refs: admittedRefRows, section: "S" }],
    refused: [["S", "scoreUndeclared"]],
    sections: sectionOf("S", admittedRefs, itemRef("a") + itemRef("u")),
  },
  "unset.xml": {
    adaptive: [{ pool: ["a"], refs: [], section: "S" }],
    refused: [["S", "noSettings"]],
    sections: sectionOf("S", "", itemRef("a")),
  },
  "wrong-usage.xml": {
    adaptive: [
      {
        pool: ["a"],
        refs: [
          { href: "settings.json", role: "settings", target: "settings.json" },
          { href: "settings.json", role: "usagedata", target: "settings.json" },
        ],
        section: "S",
      },
    ],
    refused: [["S", "usagedataNotUsageData"]],
    sections: sectionOf(
      "S",
      refOf.settings("settings.json") + refOf.usagedata("settings.json"),
      itemRef("a"),
    ),
  },
};

/**
 * A usage data document: one statistic of item `a`.
 */
const usageText = [
  '<usageData xmlns="http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0">',
  '<ordinaryStatistic name="difficulty" context="http://engine.example/irt"><targetObject identifier="a"/>',
  '<value baseType="float">0.4</value>',
  "</ordinaryStatistic>",
  "</usageData>",
].join("");

/**
 * The package's manifest: one resource per test, each depending on the items, the settings file
 * and the usage data; one per item; the settings file, a web content file; and the usage data.
 */
const manifest = manifestOf(
  [
    ...Object.keys(cases).map(
      (file, at) =>
        `<resource identifier="T${String(at)}" type="imsqti_test_xmlv3p0" href="${file}"><file href="${file}"/><dependency identifierref="Ia"/><dependency identifierref="Ib"/><dependency identifierref="Iu"/><dependency identifierref="C"/><dependency identifierref="U"/></resource>`,
    ),
    ...Object.keys(items).map(
      (file) =>
        `<resource identifier="I${file.slice(0, 1)}" type="imsqti_item_xmlv3p0" href="${file}"><file href="${file}"/></resource>`,
    ),
    '<resource identifier="C" type="webcontent" href="settings.json"><file href="settings.json"/></resource>',
    '<resource identifier="U" type="qtiusagedata/xml" href="usage.xml"><file href="usage.xml"/></resource>',
  ].join(""),
);

/**
 * The package's entries.
 */
const entries: ReadonlyMap<string, Uint8Array> = new Map(
  Object.entries({
    ...items,
    ...Object.fromEntries(
      Object.entries(cases).map(([file, { sections }], at) => [
        file,
        testOf(`test${String(at)}`, sections),
      ]),
    ),
    "imsmanifest.xml": manifest,
    "settings.json": '{"model":"rasch","stageLength":1}',
    "usage.xml": usageText,
  }).map(([file, text]) => [file, new TextEncoder().encode(text)] as const),
);

/**
 * Every row of each view of the package, by its name: a query over `Qti` with the package as its
 * one parameter.
 */
const packageRows = {
  adaptiveRefs: g.answered(
    g.query(Qti).rule((r) => {
      const { href, path: at, role, section } = g.v(AdaptiveRef, "ref");

      return r
        .match(AdaptiveRef, {
          href,
          package: r.param("package", PackageName),
          path: at,
          role,
          section,
        })
        .find({ href, path: at, role, section });
    }),
  ),
  adaptiveSections: g.answered(
    g.query(Qti).rule((r) => {
      const { engine: href, identifier, part, path: at, section } = g.v(AdaptiveSection, "s");

      return r
        .match(AdaptiveSection, {
          engine: href,
          identifier,
          package: r.param("package", PackageName),
          part,
          path: at,
          section,
        })
        .find({ engine: href, identifier, part, path: at, section });
    }),
  ),
  deliverableTests: g.answered(
    g.query(Qti).rule((r) => {
      const { path: at } = g.v(DeliverableTest, "test");

      return r
        .match(DeliverableTest, { package: r.param("package", PackageName), path: at })
        .find({ path: at });
    }),
  ),
  poolItems: g.answered(
    g.query(Qti).rule((r) => {
      const { document, item, path: at, section } = g.v(AdaptivePoolItem, "pool");

      return r
        .match(AdaptivePoolItem, {
          document,
          item,
          package: r.param("package", PackageName),
          path: at,
          section,
        })
        .find({ document, item, path: at, section });
    }),
  ),
  refTargets: g.answered(
    g.query(Qti).rule((r) => {
      const { path: at, role, section, target } = g.v(AdaptiveRefTarget, "target");

      return r
        .match(AdaptiveRefTarget, {
          package: r.param("package", PackageName),
          path: at,
          role,
          section,
          target,
        })
        .find({ path: at, role, section, target });
    }),
  ),
  refusals: g.answered(
    g.query(Qti).rule((r) => {
      const { cause, path: at, section } = g.v(AdaptiveRefusal, "refusal");

      return r
        .match(AdaptiveRefusal, {
          cause,
          package: r.param("package", PackageName),
          path: at,
          section,
        })
        .find({ cause, path: at, section });
    }),
  ),
} as const;

/**
 * The author login with the views' reads in place of its own workload, compiled here (grizzle's
 * `compileServed`), never committed.
 */
const ViewReader = g.login(Qti, "author_app", [Author], {
  connections: pantryConnections,
  workload: [g.workload(Author, packageRows)],
});

/**
 * The views' reader, served from its compile.
 */
class ViewLogin extends Context.Service<
  ViewLogin,
  gRuntime.ServedLogin<typeof ViewReader, "transaction">
>()("@qti-pie/pantry/adaptive-sections.db.test/ViewLogin") {}

/**
 * The package's `migrations` folder, whose snapshot the lane's installation was migrated to.
 */
const migrationsDirectory = path.resolve(import.meta.dirname, "..", "..", "migrations");

/**
 * The reader's `DbLayer` and its served login, over one session.
 */
const ViewReaderLayer = Layer.unwrap(
  Effect.gen(function* viewReaderLayer() {
    const fs = yield* FileSystem.FileSystem;
    const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
      yield* fs.readFileString(path.join(migrationsDirectory, "qti", "snapshot.json")),
    );
    const reader = yield* gCompile.compileServed(ViewReader, snapshot, ViewReader.workload);
    const connection = yield* primedConnection(reader);

    return Layer.merge(
      gRuntime.DbLayer.make({ ...connection, login: reader, pool: { kind: "kept", max: 1 } }),
      Layer.succeed(ViewLogin, reader),
    );
  }),
);

/**
 * A section's place as a key: its document and its position.
 *
 * @param at - Its document's path.
 * @param section - Its position.
 * @returns The key.
 */
const placeOf = (at: string, section: bigint): string => `${at}@${String(section)}`;

/**
 * Read every view of the package and hold each to what the tests' text states, as a set: each
 * adaptive section by its identifier (a position names it in the views, and `AdaptiveSection`
 * gives the identifier at it).
 *
 * Oracle: the tests' text, written above. Bound: one package, one test per refusal cause, each
 * breaking its rule alone, and one CAT admits.
 */
const viewsRead = Effect.gen(function* viewsRead() {
  const db = yield* gRuntime.Db.open((yield* ViewLogin).roles.author, {});
  const read = { facts: {}, params: { package: packageName } } as const;
  const sections = [...(yield* db.workload.adaptiveSections.once(read))];
  const identifierOf = new Map(
    sections.map(({ identifier, path: at, section }) => [placeOf(at, section), identifier]),
  );
  const named = (at: string, section: bigint): string =>
    identifierOf.get(placeOf(at, section)) ??
    assert.fail(`no adaptive section of ${at} at ${String(section)}`);
  const expected = Object.entries(cases).flatMap(([at, { adaptive }]) =>
    adaptive.map((section) => ({ at, ...section })),
  );

  assertThat(
    sections.map(({ engine: href, identifier, path: at }) => ({ at, href, identifier })),
    setOf(expected.map(({ at, section }) => ({ at, href: engine, identifier: section }))),
    "AdaptiveSection: each section holding an adaptive selection, nested or empty alike, with its engine ref's href as written",
  );
  assert.isTrue(
    sections.every(({ part, section }) => part < section),
    "AdaptiveSection: each section's part precedes it",
  );
  assertThat(
    [...(yield* db.workload.adaptiveRefs.once(read))].map(({ href, path: at, role, section }) => ({
      at,
      href,
      role,
      section: named(at, section),
    })),
    setOf(
      expected.flatMap(({ at, refs, section }) =>
        refs.map(({ href, role }) => ({ at, href, role, section })),
      ),
    ),
    "AdaptiveRef: each settings, usage data and metadata ref, by role, its href as written",
  );
  assertThat(
    [...(yield* db.workload.refTargets.once(read))].map(({ path: at, role, section, target }) => ({
      at,
      role,
      section: named(at, section),
      target,
    })),
    setOf(
      expected.flatMap(({ at, refs, section }) =>
        refs.flatMap(({ role, target }) =>
          target === undefined ? [] : [{ at, role, section, target }],
        ),
      ),
    ),
    "AdaptiveRefTarget: each ref that names an entry of the package, and none for one outside it",
  );
  assertThat(
    [...(yield* db.workload.poolItems.once(read))].map(({ document, item, path: at, section }) => ({
      at,
      document,
      item,
      section: named(at, section),
    })),
    setOf(
      expected.flatMap(({ at, pool, section }) =>
        pool.map((item) => ({ at, document: `${item}.xml`, item, section })),
      ),
    ),
    "AdaptivePoolItem: each adaptive section's own item refs, a nested section's not among them (laws.md, Pool of its section)",
  );
  assertThat(
    [...(yield* db.workload.refusals.once(read))].map(({ cause, path: at, section }) => ({
      at,
      cause,
      section: named(at, section),
    })),
    setOf(
      Object.entries(cases).flatMap(([at, { refused }]) =>
        refused.map(([section, cause]) => ({ at, cause, section })),
      ),
    ),
    "AdaptiveRefusal: each test's one broken rule, and none for the section CAT admits",
  );
  assertThat(
    [...(yield* db.workload.deliverableTests.once(read))].map(({ path: at }) => at),
    setOf(["admitted.xml"]),
    "DeliverableTest: the test whose adaptive section CAT admits, and no test with a refusal (laws.md, Refused not delivered)",
  );
});

describe("qti/adaptive-sections.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("adaptive")),
    ),
    { excludeTestServices: true },
  )("the adaptive section views", (it) => {
    it.effect(
      "hold each adaptive section, its refs and their targets, its pool, its refusals, and the one test delivered",
      () =>
        Effect.gen(function* adaptiveSectionsOfOnePackage() {
          const imported = yield* importDir(
            yield* scopedPackage(entries),
            StoredName.make(packageName),
          );
          assert.include(["accepted", "unchanged"], imported.outcome, "the package");

          yield* Effect.provide(viewsRead, ViewReaderLayer);
        }).pipe(Effect.scoped),
    );
  });
});
