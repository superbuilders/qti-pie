/**
 * A package published to a delivery: pantry's rows of it and, beside them, the compile's verdict on
 * each of its items and tests (`CompileVerdict`, `#ledger/ledger.ts`), written by the one ChangeSet
 * that founds the package, so each is a fact of the content, sealed with it, which the delivery
 * reads to serve an item for credit (`#ledger/servable.ts`), and never computes again.
 *
 * The verdict is `@qti-pie/processing`'s, the one compiler every grade runs (`compileItem` and
 * `compileTest`, as `#ledger/grading/programs.ts` compiles a stored document): each document is
 * read from the canonical text pantry's admission stores of it, each element at the `start` its
 * facts are keyed by (`textInputOf`), and compiled; an item that compiles is a program the grade
 * runs, and one the compiler refuses is stored as written and never served, its refusal's code its
 * verdict. A test is compiled against the items its refs name in its own package, each by the item
 * document pantry resolved its href to (its `TestMember`) and keyed by that item's identifier,
 * which is the ref's (information model §4.1.1), so a test whose item did not compile is refused at
 * that ref.
 *
 * Read-aloud's verdict is plate's (`saidSentences`, `@qti-pie/plate/speech/voiced`), read from each
 * document's canonical text, the bytes the delivery opens it from: every part it
 * reads is its author's recording, a file of the package, so the publication writes no fact of
 * speech. A document plate's read-aloud refuses has its refusals handed to the host beside the
 * publish's input (`readAloudRefused`), which the host reports, or refuses the package on where its
 * own publish law holds read-aloud's QC level; plate refuses to render it for a candidate who reads
 * aloud. The ledger refuses nothing for them: QC is a profile of read-aloud, and content that never
 * reads aloud is valid QTI 3.0.1 all the same.
 *
 * Wherever the ledger is installed above `Qti`, the one door for publishing a package is the
 * ledger's login, {@link publisherOf}'s `PublisherApp` (`publisher_app`), whose one program,
 * `publish`, writes the package's rows and its verdicts in one transaction: an
 * application lists it in its grizzle config's `logins`, and publishes each package with
 * `db.workload.publish.once(input)`, `input` {@link publishInputOf}'s, after putting its media in
 * its store, and reports the read-aloud refusals beside it (`readAloudRefused`). pantry's
 * `uploaderAppOf`'s login is the door only for an installation with no ledger: where the ledger is
 * installed, its `insertPackageWrite` alone founds a package with no verdict, which "Compiled at
 * publication" refuses as `refused` of kind `above` (`#ledger/publisher.db.test.ts`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { admitPackage, foreignTraitsOf } from "@qti-pie/pantry/import/program.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/admit.ts";
import { PackageName, QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";
import { insertPackageWrite, itemTraitsOf, qtiWrites } from "@qti-pie/pantry/qti/logins.ts";
import type { LoginLimit } from "@qti-pie/pantry/qti/logins.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import {
  acceptedItem,
  acceptedTest,
  openAdmitted,
  printedTextRefusal,
  rubricPrintedTextRefusal,
} from "@qti-pie/plate";
import {
  compileItem,
  compileTest,
  joinSizes,
  rubricsOf,
  templateDefaultSizesOf,
  testValueSizesOf,
  valueSizesOf,
} from "@qti-pie/processing";
import type { CompiledItem, CompiledTest, Rubrics, ValueSize } from "@qti-pie/processing";
import { Effect, Option, Result } from "effect";
import { textInputOf } from "#ledger/grading/programs.ts";
import { compiledOutcomeOf } from "#ledger/ledger.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { publishedRubricRowsOf, rubricWrites } from "#ledger/rubrics.ts";
import type { PublishedRubric } from "#ledger/rubrics.ts";
import { readAloudOf } from "#ledger/speech.ts";
import type { SpeechRefused } from "#ledger/speech.ts";

/**
 * The relations a publication writes beside pantry's, by name and by the mode a role writes each
 * by: the compile's verdicts and the item refs whose item holds an application of a recorded class,
 * closed, so the publisher's insert list names them.
 */
const publicationWrites = {
  CompileVerdict: "insert",
  RecordedItemRef: "insert",
  ...rubricWrites,
} as const;

/**
 * One document of a package as pantry admitted it: its path, its root and its canonical text, the
 * text it is stored as.
 */
interface AdmittedDocument {
  readonly path: string;
  readonly root: "item" | "stimulus" | "test";
  readonly text: string;
}

/**
 * One item ref of a test whose item is a document of the test's own package, as pantry resolved it
 * (its `TestMember`, `itemPackage` the test's): the test's path and the item's path.
 */
interface OwnItemRef {
  readonly path: string;
  readonly target: string;
}

/**
 * The compile's verdict on every item and test of a package, by its path: each item compiled
 * against the rubric versions its publication carries, then each test against the items its refs
 * name.
 *
 * @param documents - The package's documents, as pantry admitted them.
 * @param itemRefs - Every item ref's item document of the package, as pantry resolved it.
 * @param rubrics - The rubric versions the publication carries.
 * @returns Each item's and test's path with its verdict, and the programs of the items and tests
 *   that compiled, each item's by its path.
 */
export const verdictsOf = Effect.fn("publication.verdicts")(function* verdictsOf(
  documents: readonly AdmittedDocument[],
  itemRefs: Iterable<OwnItemRef>,
  rubrics: Rubrics,
) {
  const compiled = new Map<string, CompiledItem>();
  const verdicts: {
    readonly path: string;
    readonly verdict: ReturnType<typeof compiledOutcomeOf>;
  }[] = [];

  for (const listed of documents.filter(({ root }) => root === "item")) {
    const { digest, root } = yield* textInputOf(listed.text);
    const checked = compileItem(root, digest, rubrics);

    if (checked.ok) {
      compiled.set(listed.path, checked.value);
    }

    verdicts.push({ path: listed.path, verdict: compiledOutcomeOf(checked) });
  }

  const refs = [...itemRefs];
  const tests: { readonly path: string; readonly test: CompiledTest }[] = [];

  for (const listed of documents.filter(({ root }) => root === "test")) {
    const { digest, root } = yield* textInputOf(listed.text);
    const members = new Map(
      refs
        .filter(({ path }) => path === listed.path)
        .flatMap(({ target }) => {
          const item = compiled.get(target);

          return item === undefined ? [] : [[item.identifier, item] as const];
        }),
    );

    const checked = compileTest(root, digest, members);

    if (checked.ok) {
      tests.push({ path: listed.path, test: checked.value });
    }

    verdicts.push({ path: listed.path, verdict: compiledOutcomeOf(checked) });
  }

  return { items: compiled, tests, verdicts };
});

/**
 * What each template variable of an item may hold as the default a test's ref gives it
 * (`templateDefaultSizesOf`), by item program, joined over every ref of every test.
 *
 * @param tests - The package's compiled tests.
 * @returns Each item program's template defaults' sizes, by template identifier.
 */
const templateDefaultsOf = (
  tests: readonly CompiledTest[],
): ReadonlyMap<CompiledItem, ReadonlyMap<string, ValueSize>> => {
  const sizes = new Map<CompiledItem, Map<string, ValueSize>>();
  for (const ref of tests.flatMap((test) => test.itemRefs)) {
    const item = sizes.get(ref.item) ?? new Map<string, ValueSize>();
    for (const [template, size] of templateDefaultSizesOf(ref)) {
      const was = item.get(template);
      item.set(template, was === undefined ? size : joinSizes(was, size));
    }

    sizes.set(ref.item, item);
  }

  return sizes;
};

/**
 * Whether an item declares a variable of base type `file`, which plate's open refuses as a defect
 * (`DeliveredBaseType`, `@qti-pie/plate`'s `#plate/model/values.ts`): its printed text is not
 * judged until plate opens a file declaration.
 *
 * @param item - The compiled item.
 * @returns Whether one of its declarations is of base type `file`.
 */
const declaresFile = (item: CompiledItem): boolean =>
  [...item.declarations.values()].some(
    ({ type }) => type.cardinality !== "record" && type.base === "file",
  );

/**
 * Judge every item and test of a package that compiled, the documents a delivery serves, by
 * plate's "Printed text bound": each opened from its canonical text's bytes, as the delivery opens
 * it; an item by `printedTextRefusal`, bounded by what its variables may hold
 * (`valueSizesOf`), its tests' template defaults among them; a test's rubrics by
 * `rubricPrintedTextRefusal`, bounded by what its outcomes may hold (`testValueSizesOf`). A
 * document plate leaves unchecked renders nothing and is not judged, nor is an item that declares a
 * variable of base type `file` ({@link declaresFile}), which plate does not open yet.
 *
 * @param documents - The package's documents, as pantry admitted them.
 * @param items - The compiled items, by path.
 * @param tests - The compiled tests, each with its path.
 * @returns Nothing, or the first document's refusal.
 */
const printedTextOf = Effect.fn("publication.printedText")(function* printedTextOf(
  documents: readonly AdmittedDocument[],
  items: ReadonlyMap<string, CompiledItem>,
  tests: readonly { readonly path: string; readonly test: CompiledTest }[],
) {
  const defaults = templateDefaultsOf(tests.map(({ test }) => test));
  const compiledTests = new Map(tests.map(({ path, test }) => [path, test]));
  for (const listed of documents) {
    const compiled = items.get(listed.path);
    const item = compiled === undefined || declaresFile(compiled) ? undefined : compiled;
    const test = compiledTests.get(listed.path);
    if (item === undefined && test === undefined) {
      continue;
    }

    const verdict = yield* openAdmitted(listed.path, new TextEncoder().encode(listed.text));
    if (item !== undefined) {
      const refusal = Option.flatMap(acceptedItem(verdict), (accepted) =>
        printedTextRefusal(accepted, valueSizesOf(item, defaults.get(item) ?? new Map())),
      );
      if (Option.isSome(refusal)) {
        return yield* Effect.fail(refusal.value);
      }
    }

    if (test !== undefined) {
      const refusal = Option.flatMap(acceptedTest(verdict), (accepted) =>
        rubricPrintedTextRefusal(accepted, testValueSizesOf(test)),
      );
      if (Option.isSome(refusal)) {
        return yield* Effect.fail(refusal.value);
      }
    }
  }
});

/**
 * The documents of a package plate's read-aloud refuses, each item, stimulus and test judged by
 * `readAloudOf` (`#ledger/speech.ts`) from its canonical text's bytes: plate reads aloud an item,
 * the stimuli its passages are, and a test, whose rubric blocks the candidate reads, every root
 * pantry admits.
 *
 * @param pkg - The package's name, which a refusal names.
 * @param documents - The package's documents, as pantry admitted them.
 * @returns Every refused document's refusals.
 */
export const readAloudRefusedOf = Effect.fn("publication.readAloud")(function* readAloudRefusedOf(
  pkg: string,
  documents: readonly AdmittedDocument[],
) {
  const read = yield* Effect.forEach(documents, (listed) =>
    Effect.result(readAloudOf(pkg, listed.path, new TextEncoder().encode(listed.text))),
  );
  const refused: readonly SpeechRefused[] = read.flatMap((each) =>
    Result.isFailure(each) ? [each.failure] : [],
  );

  return refused;
});

/**
 * The reads a publish makes before its write, of the packages its item refs name other than its
 * own (spec reading `package-item-ref`), each a member of the publisher's own workload
 * ({@link publisherOf}): the traits of their items (pantry's `itemTraitsOf`) and their items that
 * hold an application of a recorded class ({@link recordedItemsOf}). A write that founds a package
 * reads no other package's rows, so its caller reads them; the laws over what it states ("Every
 * trait stated", "Trait of its item", "Recorded at its item", "Every recorded item stated") hold
 * it to them at its COMMIT.
 */
export interface ForeignReads {
  readonly itemTraitsOf: Pick<gRuntime.MemberHandle<typeof itemTraitsOf>, "once">;
  readonly recordedItemsOf: Pick<
    gRuntime.MemberHandle<ReturnType<typeof publisherOf>["recordedItemsOf"]>,
    "once"
  >;
}

/**
 * The item refs of a package whose item, in another package, holds an application of a recorded
 * class (`RecordedItemRef`, `#ledger/ledger.ts`), as its publish states them: for each item ref
 * that names another package's item (a `qti-package:` ref, pantry's admission's `foreign`), its
 * element where `recordedOf` reads the item among its package's recorded items. Each package is
 * read once, one after another.
 *
 * @param refs - The package's item refs that name another package's item.
 * @param recordedOf - Read one package's items that hold an application of a recorded class, by
 *   the package's name: each item's path.
 * @returns Each such item ref's element.
 */
export const foreignRecordedOf = <
  Ref extends {
    readonly itemPackage: string;
    readonly itemPath: string;
    readonly path: string;
    readonly start: bigint;
  },
  E,
  R,
>(
  refs: Iterable<Ref>,
  recordedOf: (
    itemPackage: Ref["itemPackage"],
  ) => Effect.Effect<Iterable<{ readonly path: string }>, E, R>,
): Effect.Effect<readonly { readonly path: Ref["path"]; readonly start: Ref["start"] }[], E, R> =>
  Effect.map(
    Effect.forEach(
      Map.groupBy(refs, ({ itemPackage }) => itemPackage),
      ([itemPackage, named]) =>
        Effect.map(recordedOf(itemPackage), (items) => {
          const recorded = new Set(Array.from(items, ({ path }) => path));

          return named.flatMap(({ itemPath, path, start }) =>
            recorded.has(itemPath) ? [{ path, start }] : [],
          );
        }),
    ),
    (each) => each.flat(),
  );

/**
 * The input of `publish` ({@link publisherOf}) for one package, its media files and its read-aloud
 * refusals: pantry's admission of the package (`admitPackage`) with the compile's verdict on each
 * of its items and tests ({@link verdictsOf}), each keyed by the package's name, which the
 * `package` parameter states; and, beside the input, each document plate's read-aloud refuses
 * (`readAloudRefused`, {@link readAloudRefusedOf}), for the host to report or to refuse the package
 * on. It judges no law of the database's, and reads the database only through `reads`, the
 * publisher's own reads of the other packages its item refs name ({@link ForeignReads}): their
 * items' traits and their items that hold an application of a recorded class, which the publish
 * states at its own package (`ItemRefTrait`, `RecordedItemRef`). It refuses a package one of whose
 * compiled items some rendering would print more text than plate's `<Item>` writes, plate's
 * "Printed text bound" (`PrintedTextTooLarge`), or one of whose compiled tests' rubrics would print
 * more than `<Rubric>` writes (`RubricPrintedTextTooLarge`), since such content could never be
 * shown: the upload is where that content defect is refused, before any student is served it. The
 * media files, each with its digest, go in the application's store before the call, as pantry's
 * `importPackage` puts them.
 *
 * @param pkg - The package, as `readPackage` or `admitEntries` read it under its name.
 * @param reads - The publisher's reads of other packages, `db.workload` of its `PublisherApp`.
 * @param rubrics - The rubric versions its items apply, each whole, as the host's rubric source
 *   publishes them (C6's form-kit export): every version an item's `rubric-score` names, whether or
 *   not an earlier package published it, so its items compile against them and its use of each is
 *   held to the version stored.
 * @returns `input`, what `db.workload.publish.once` takes, the media files to store first, and the
 *   read-aloud refusals, which hold only plate's (`SpeechRefused`); pantry's `ImportRefused` where
 *   its admission refuses the package, and `RubricMisfit` (`#ledger/rubrics.ts`) where a version's
 *   parts do not fit, each of which publishes nothing; or `PrintedTextTooLarge` or
 *   `RubricPrintedTextTooLarge` naming the first document refused.
 */
export const publishInputOf = Effect.fn("publication.input")(function* publishInputOf(
  pkg: QtiPackage,
  reads: ForeignReads,
  rubrics: readonly PublishedRubric[],
) {
  const rows = yield* admitPackage(pkg);
  const rubricRows = yield* publishedRubricRowsOf(rows.package, rubrics);
  const ownRefs = rows.insert.TestMember.flatMap(({ document, itemPackage, path }) =>
    itemPackage === rows.package ? [{ path, target: document }] : [],
  );
  const { items, tests, verdicts } = yield* verdictsOf(rows.documents, ownRefs, rubricsOf(rubrics));
  yield* printedTextOf(rows.documents, items, tests);
  const readAloudRefused = yield* readAloudRefusedOf(rows.package, rows.documents);
  const traits = yield* foreignTraitsOf(rows.package, rows.foreign, (itemPackages) =>
    reads.itemTraitsOf.once({
      facts: {},
      params: { packages: itemPackages.map((itemPackage) => ({ package: itemPackage })) },
    }),
  );
  const recorded = yield* foreignRecordedOf(rows.foreign, (itemPackage) =>
    reads.recordedItemsOf.once({ facts: {}, params: { package: itemPackage } }),
  );
  const { RubricUse, ...versions } = rubricRows;

  return {
    input: {
      facts: {
        insert: {
          ...rows.insert,
          ...versions,
          CompileVerdict: verdicts,
          ItemRefTrait: [...rows.insert.ItemRefTrait, ...traits],
          RecordedItemRef: recorded,
          RubricApplied: [...items].flatMap(([path, item]) =>
            Array.from(item.rubrics.values(), ({ family, version }) => ({ family, path, version })),
          ),
          RubricUse: RubricUse.map(({ digest, family, version }) => ({ digest, family, version })),
        },
      },
      params: { package: rows.package },
    },
    media: rows.media,
    readAloudRefused,
  };
});

/**
 * The most one call of `publisher_app` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: an interactive login: twice the measured local worst server time, the fresh session's first
 * call (planning and compile) among the calls measured. Arithmetic: publish of a 5,209-document
 * package (a 5,208-member test, the most item refs a real test holds, and its items), each on a
 * fresh session, 4,399.4 ms; 2 x 4,399.4 = 8,798.8, rounded up.
 *
 * @limitKind provisional
 * @owner the ledger's publisher_app (`#ledger/publication.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm
 * @evidence ~/.cache/qti-pie/sla-measure/ledger/spans.jsonl (prefix qtitest_3575fdad87c2, field ms) and sla-ledger-5208.json (packages/ledger/src/sla.db.test.ts under QTI_PIE_SLA=1)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 250-400 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const publisherSla = { millis: 8799 } as const;

/**
 * The publisher over a delivery level: the role `publisher`, which holds `Qti` whole, the compile's
 * verdicts, the item refs whose item holds an application of a recorded class (`RecordedItemRef`),
 * and only inserts, pantry's `qtiWrites` and those two; and its login, `PublisherApp`
 * (`publisher_app`), whose workload is `publish`, the two reads its input needs of the other
 * packages a package's item refs name, pantry's `itemTraitsOf` and `recordedItemsOf`
 * ({@link ForeignReads}), and `rubricFamilyOf`, a rubric family's versions and their digests, by
 * which its caller finds the version of a content or numbers a family's next. `publish` is pantry's
 * `insertPackageWrite` and, stratum by stratum (`ChangeSet.union`), the insert of the verdicts in
 * its first, and of the `RecordedItemRef` rows in its second: an own item's by a query over the
 * rows the first wrote, another package's as its caller read them. So a package is founded with
 * its verdicts or not at all ("Compiled at publication"). Whoever holds the login's password
 * publishes packages and runs no read, update or delete through it: every relation it writes is
 * closed, so its role holds no UPDATE or DELETE and a package's name is one revision forever.
 *
 * The insert of the verdicts is written over the role, which holds `CompileVerdict` and
 * `RecordedItemRef` and no other relation of the levels above `Qti`, so the role needs none of them
 * whole; `insertPackageWrite` is over `Qti`, which it holds whole. The login is over the delivery
 * level, a level of every installation that installs the ledger, so an application lists it in its
 * config's `logins` as it is: grizzle installs a login over any level of a listed schema, and a law
 * of a level above it refuses its write as `refused` of kind `above`.
 *
 * Its installation states its connection limit (pantry's `LoginLimit`): the sessions of the login
 * its own processes open at once, each process's pool times the processes. No host's number is the
 * ledger's.
 *
 * @param delivery - The delivery level.
 * @param limit - The installation's connection limit for the login.
 * @returns The role and the login.
 */
export const publisherOf = (delivery: DeliveryLevel, limit: LoginLimit) => {
  const Publisher = g.role(
    delivery,
    "publisher",
    {
      ...g.wholeEntriesOf(Qti),
      CompileVerdict: delivery.relations.CompileVerdict,
      RecordedItemRef: delivery.relations.RecordedItemRef,
      RubricAllAny: delivery.relations.RubricAllAny,
      RubricApplied: delivery.relations.RubricApplied,
      RubricCap: delivery.relations.RubricCap,
      RubricCriterion: delivery.relations.RubricCriterion,
      RubricKOfN: delivery.relations.RubricKOfN,
      RubricRole: delivery.relations.RubricRole,
      RubricUse: delivery.relations.RubricUse,
      RubricVersion: delivery.relations.RubricVersion,
      RubricWeight: delivery.relations.RubricWeight,
    },
    { contexts: [], scope: {}, writes: { ...qtiWrites, ...publicationWrites } },
  );
  const { RecordedApplication, RubricVersion, TestMember } = delivery.relations;
  const written = g.param("package", PackageName);

  /**
   * The items of one package that hold an application of a recorded class (the registry's
   * `RecordedApplication`), by the package's name: each item's path. A publish reads it, before
   * its write, for each other package its item refs name ({@link publishInputOf}).
   */
  const recordedItemsOf = g.answered(
    g.query(Publisher).rule((r) => {
      const { path } = g.v(RecordedApplication, "recorded");

      return r
        .match(RecordedApplication, { package: g.param("package", PackageName), path })
        .find({ path });
    }),
  );
  /**
   * A rubric family's versions, by the family: each version's number and its content's digest
   * (`#ledger/rubrics.ts` rubricDigestOf), none for a family with no version. A publisher reads it
   * before it publishes a rubric: a version whose digest is its content's is the version to name;
   * else the next is one above the highest, 1 for a family with none (the laws `Rubric versions
   * from 1 without a gap` and `One version a rubric's content`, `#ledger/rubrics.ts`).
   */
  const rubricFamilyOf = g.answered(
    g.query(Publisher).rule((r) => {
      const { digest, version } = g.v(RubricVersion, "versions");

      return r
        .match(RubricVersion, { digest, family: g.param("family", QtiIdentifier), version })
        .find({ digest, version });
    }),
  );
  const publish = g.ChangeSet.union(
    insertPackageWrite,
    g.ChangeSet.sequence(
      g.ChangeSet.union(
        g.ChangeSet.empty(Publisher).insertAllComputed(
          { CompileVerdict: [], RubricApplied: [], RubricUse: [] },
          { package: written },
        ),
        g.ChangeSet.empty(Publisher).insertAll({
          RubricAllAny: [],
          RubricCap: [],
          RubricCriterion: [],
          RubricKOfN: [],
          RubricRole: [],
          RubricVersion: [],
          RubricWeight: [],
        }),
      ),
      g.ChangeSet.empty(Publisher)
        .insert(
          delivery.relations.RecordedItemRef,
          g.query(Publisher).rule((r) => {
            const pkg = g.param("package", PackageName);
            const { document, path, start } = g.v(TestMember, "ownRecorded");

            return r
              .match(TestMember, { document, itemPackage: pkg, package: pkg, path, start })
              .match(RecordedApplication, { package: pkg, path: document })
              .find({ package: pkg, path, start });
          }),
        )
        .insertAllComputed({ RecordedItemRef: [] }, { package: written }),
    ),
  );
  const PublisherApp = g.login(delivery, "publisher_app", [Publisher], {
    connections: limit.connections,
    sla: publisherSla,
    workload: [g.workload(Publisher, { itemTraitsOf, publish, recordedItemsOf, rubricFamilyOf })],
  });

  return { Publisher, PublisherApp, recordedItemsOf };
};
