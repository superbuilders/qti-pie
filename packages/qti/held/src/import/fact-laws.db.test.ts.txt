/**
 * Admission's fact laws (`#pantry/import/fact-laws.ts`) held to the database's own: over every
 * package the repository's fixtures make, the examples corpus, pantry's fixtures and its processing
 * fixtures, admission refuses a package's facts exactly where the database refuses their write, by
 * a law the database names. The oracle is the database: each package that admission's host judge
 * admits is built into its rows (`factsOf` of `#pantry/import/extract.ts`) and written by the
 * uploader's write with admission's fact laws left out, so its verdict is grizzle's alone, and
 * compared with `lawBreachesOf`'s over the same rows.
 *
 * The packages break few laws of their facts, so each law admission judges is broken on purpose
 * too: a package the database stores has its rows restated under a name of their own, then one row
 * repeated with a field off its key changed (a key's breach) or one row's field on a containment's
 * side moved to a value nothing holds (a containment's), and that write is judged the same way. A
 * gap-match item whose two gaps take one identifier, the shape a converter's gap renames leave (QTI
 * 3.0.1 §5.21: a choice's identifier "must not be used by any other choice"), is refused by both
 * under `Choice`'s primary key.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Exit, Layer } from "effect";
import { describe } from "vitest";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { UploaderLogin } from "#pantry/db/served.ts";
import { admitHeldEntries } from "#pantry/import/admit.ts";
import { qtiDomainBreachesOf } from "#pantry/import/qti-domains.ts";
import {
  emptyInsert,
  factsOf,
  insertNamed,
  packageNameOf,
  textDigestOf,
  writtenRelations,
} from "#pantry/import/extract.ts";
import type { Insert } from "#pantry/import/extract.ts";
import type { FactLaw, FactSide } from "#pantry/import/fact-laws.derive.ts";
import { factLaws } from "#pantry/import/fact-laws.generated.ts";
import { lawBreachesOf } from "#pantry/import/fact-laws.ts";
import { importCallsOf } from "#pantry/import/package.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import type { HeldFile } from "#pantry/package/read.ts";
import { bounded } from "#pantry/test/deadline.ts";
import { fixtureNames, materializeCorpus, materializeSpec, specOf } from "#pantry/test/fixtures.ts";
import { materializeProcessing, processingFixtureNames } from "#pantry/test/processing-fixtures.ts";
import { asi, itemResource, manifestOf, packageOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * A package to judge: its label and its files.
 */
interface Case {
  readonly held: readonly HeldFile[];
  readonly label: string;
}

/**
 * One verdict on a write's rows: none for rows the judge admits; the identities of the laws it
 * names; or, the database's alone, a value the write's host binding refuses before any SQL as no
 * value of its field's type (grizzle's `input` failure of reason `encoding`), which judges no law.
 */
type Verdict =
  | { readonly kind: "admitted" }
  | { readonly kind: "refused"; readonly ids: ReadonlySet<string> }
  | { readonly kind: "unencodable"; readonly place: string };

/**
 * A package of one gap-match item whose gaps are `first` and `second`, beside two gap texts.
 *
 * @param first - The first gap's identifier.
 * @param second - The second gap's identifier.
 * @returns The package's files.
 */
const gapsNamed = (first: string, second: string): readonly HeldFile[] =>
  packageOf({
    "imsmanifest.xml": manifestOf(itemResource),
    "item.xml": `<qti-assessment-item xmlns="${asi}" identifier="item" title="Item" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"/>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <qti-gap-match-interaction response-identifier="RESPONSE">
      <qti-gap-text identifier="W1" match-max="1">cat</qti-gap-text>
      <qti-gap-text identifier="W2" match-max="1">dog</qti-gap-text>
      <p>The <qti-gap identifier="${first}"/> chased the <qti-gap identifier="${second}"/>.</p>
    </qti-gap-match-interaction>
  </qti-item-body>
</qti-assessment-item>`,
  });

/**
 * Every package the repository's fixtures make, each read as its files: the examples corpus,
 * pantry's fixtures, its processing fixtures, and the two gap-match items.
 */
const cases = Effect.gen(function* everyCase() {
  const read = (label: string, dir: string) =>
    Effect.map(readEntries(PackageLocation.Directory({ path: dir })), (held): Case => ({
      held,
      label,
    }));
  const corpus = yield* Effect.forEach(yield* materializeCorpus(), ({ dir, member }) =>
    read(`corpus ${member}`, dir),
  );
  const fixtures = yield* Effect.forEach(fixtureNames, (name) =>
    Effect.flatMap(materializeSpec(specOf(name)), (dir) => read(`fixture ${name}`, dir)),
  );
  const processing = yield* Effect.forEach(processingFixtureNames, (name) =>
    Effect.flatMap(materializeProcessing(name), (dir) => read(`processing ${name}`, dir)),
  );

  return [
    ...corpus,
    ...fixtures,
    ...processing,
    { held: gapsNamed("pos1", "pos2"), label: "gaps of two identifiers" },
    { held: gapsNamed("pos1", "pos1"), label: "gaps of one identifier" },
  ];
});

/**
 * The run's uploader workload.
 */
const uploader = Effect.gen(function* open() {
  const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});

  return db.workload;
});

/**
 * Admission's verdict on a write's rows: the laws `lawBreachesOf` finds broken.
 *
 * @param insert - The rows.
 * @returns The verdict.
 */
const admissionOf = (insert: Insert): Verdict => {
  const breaches = lawBreachesOf(insert);

  return breaches.length === 0
    ? { kind: "admitted" }
    : { ids: new Set(breaches.map(({ id }) => id)), kind: "refused" };
};

/**
 * The database's verdict on a write's rows: the uploader's write of them, its texts the database
 * stores left out as the importer leaves them out, stored or refused by the laws its outcome names.
 *
 * @param label - The rows' package, for a failure's message.
 * @param insert - The rows.
 * @returns The verdict. Dies on any failure but a refusal or an unencodable value. Its calls are
 *   bounded by one case's deadline, each write its own, so the suite's many writes are never
 *   bounded together.
 */
const databaseOf = (label: string, insert: Insert) =>
  Effect.gen(function* database() {
    const calls = importCallsOf<string>(yield* uploader);
    const stored = yield* Effect.orDie(
      calls.storedContent(insert.Content.map(({ text }) => textDigestOf(text))),
    );
    const exit = yield* Effect.exit(
      calls.write(
        {
          ...insert,
          Content: insert.Content.filter(({ text }) => !stored.has(textDigestOf(text).toHex())),
        },
        ["fact-laws"],
      ),
    );
    if (Exit.isSuccess(exit)) {
      return { kind: "admitted" } satisfies Verdict;
    }

    const error = Exit.findErrorOption(exit);
    if (
      error._tag === "Some" &&
      error.value._tag === "input" &&
      error.value.reason._tag === "encoding"
    ) {
      return { kind: "unencodable", place: error.value.message } satisfies Verdict;
    }

    if (error._tag === "None" || error.value._tag !== "refused") {
      return yield* Effect.die(
        new Error(`${label}: the write failed otherwise than by a refusal: ${String(exit)}`),
      );
    }

    const { refused } = error.value;
    const named = [
      ...("laws" in refused ? refused.laws : []),
      ...("above" in refused ? refused.above : []),
    ];

    return { ids: new Set<string>(named.map(({ id }) => id)), kind: "refused" } satisfies Verdict;
  }).pipe(bounded);

/**
 * A verdict as a failure's message shows it.
 *
 * @param verdict - The verdict.
 * @returns Its text.
 */
const shown = (verdict: Verdict): string =>
  verdict.kind === "refused"
    ? `refused by ${[...verdict.ids].join(", ")}`
    : verdict.kind === "unencodable"
      ? `unencodable: ${verdict.place}`
      : verdict.kind;

/**
 * Where two verdicts disagree: one refuses and the other admits, or the database refuses by a law
 * admission judges that admission does not find broken.
 *
 * @param admission - Admission's verdict.
 * @param database - The database's.
 * @param judged - The identities of the laws admission judges.
 * @returns The disagreement, or none.
 */
const disagreementOf = (
  admission: Verdict,
  database: Verdict,
  judged: ReadonlySet<string>,
): string | undefined => {
  if (admission.kind !== database.kind) {
    return `admission ${admission.kind}, the database ${shown(database)}`;
  }

  if (admission.kind === "refused" && database.kind === "refused") {
    const missed = [...database.ids].filter((id) => judged.has(id) && !admission.ids.has(id));

    return missed.length === 0
      ? undefined
      : `the database refused by ${missed.join(", ")}, which admission judges and found holding`;
  }

  return undefined;
};

/**
 * A field's value moved to one no row of the fixtures holds, of the same carrier: a natural past
 * every position, a text with a suffix, a double by a half, a truth value negated, a digest with
 * its last bit flipped.
 *
 * @param value - The value.
 * @returns The moved value, or none for another carrier.
 */
const movedOf = (value: unknown): readonly unknown[] => {
  if (typeof value === "bigint") {
    return [value + 1_000_000_007n];
  }

  if (typeof value === "string") {
    return [`${value}Zq9`];
  }

  if (typeof value === "number") {
    return [value + 0.5];
  }

  if (typeof value === "boolean") {
    return [!value];
  }

  if (value instanceof Uint8Array) {
    const flipped = Uint8Array.from(value);
    flipped[flipped.length - 1] = (flipped.at(-1) ?? 0) ^ 1;

    return [flipped];
  }

  return [];
};

/**
 * Each value of each field of the stored packages' rows, by relation and field: a closed field's
 * other handles, which a moved text never is.
 */
type HeldValues = ReadonlyMap<string, readonly unknown[]>;

/**
 * Collect {@link HeldValues} of some packages' rows, each value once.
 *
 * @param inserts - The rows.
 * @returns Each field's values.
 */
const heldValuesOf = (inserts: readonly Insert[]): HeldValues => {
  const held = new Map<string, Map<string, unknown>>();
  for (const insert of inserts) {
    for (const relation of writtenRelations) {
      const rows: readonly object[] = insert[relation];
      for (const row of rows) {
        for (const [field, value] of Object.entries(row)) {
          if (typeof value !== "string" && typeof value !== "boolean") {
            continue;
          }

          const values = held.get(`${relation}.${field}`) ?? new Map<string, unknown>();
          values.set(String(value), value);
          held.set(`${relation}.${field}`, values);
        }
      }
    }
  }

  return new Map([...held].map(([field, values]) => [field, [...values.values()]]));
};

/**
 * A row with one field changed, once for each value each of `fields` can take: its value moved
 * ({@link movedOf}), naturals first, and then each other value the stored packages hold of the
 * field, which a closed field's moved text is none of.
 *
 * @param relation - The row's relation.
 * @param row - The row.
 * @param fields - The fields it may change.
 * @param held - The values the stored packages hold.
 * @returns The rows changed.
 */
const rowsMoved = (
  relation: string,
  row: object,
  fields: readonly string[],
  held: HeldValues,
): readonly object[] => {
  const valueAt = (field: string): unknown => Reflect.get(row, field);
  const ordered = fields.toSorted(
    (left, right) =>
      Number(typeof valueAt(right) === "bigint") - Number(typeof valueAt(left) === "bigint"),
  );

  return [
    ...ordered.flatMap((field) =>
      movedOf(valueAt(field)).map((moved) => ({ ...row, [field]: moved })),
    ),
    ...ordered.flatMap((field) =>
      (held.get(`${relation}.${field}`) ?? [])
        .filter((other) => other !== valueAt(field))
        .map((other) => ({ ...row, [field]: other })),
    ),
  ];
};

/**
 * The side a law's breach is found on: a key's own, a containment's source.
 *
 * @param law - The law.
 * @returns The side.
 */
const sideOf = (law: FactLaw): FactSide => (law.kind === "key" ? law.side : law.left);

/**
 * A stored package's rows under a name of their own with one law broken on purpose, once for each
 * change of a field: a key's by its first row repeated with a field off the key changed, a
 * containment's by its first source row's field on the law's side, `package` aside, changed. Each
 * is built when it is read.
 *
 * @param insert - The stored package's rows.
 * @param law - The law to break.
 * @param name - The rows' new name.
 * @param held - The values the stored packages hold.
 * @returns The rows' builds, none where the package has no row of the law's relation or the row no
 *   field to change.
 */
const brokenOf = (
  insert: Insert,
  law: FactLaw,
  name: g.Sha256,
  held: HeldValues,
): readonly (() => Insert)[] => {
  const { relation: target, terms } = sideOf(law);
  const [row] = insert[target];
  if (row === undefined) {
    return [];
  }

  const fields =
    law.kind === "key"
      ? Object.keys(row).filter((field) => !terms.includes(field))
      : terms.filter((term) => term !== "package");

  return rowsMoved(target, row, fields, held).map((changed) => () => {
    const renamed = insertNamed(insert, [], name);
    const into = emptyInsert();
    for (const relation of writtenRelations) {
      const rows: object[] = into[relation];
      const kept: readonly object[] = renamed[relation];
      for (const [at, each] of kept.entries()) {
        if (!(relation === target && law.kind === "contained" && at === 0)) {
          rows.push(each);
        }
      }
    }

    const rows: object[] = into[target];
    rows.push({ ...changed, package: name });

    return into;
  });
};

/**
 * A law as a failure's message shows it.
 *
 * @param law - The law.
 * @returns Its name, kind, relation and fields.
 */
const lawText = (law: FactLaw): string => {
  const { relation, terms } = sideOf(law);

  return `${law.law} ${law.kind} ${relation}(${terms.join(", ")})`;
};

describe("import/fact-laws.ts against the database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("fact_laws")),
    ),
    { excludeTestServices: true },
  )("admission and publish", (suite) => {
    suite.effect(
      "refuse every fixture's facts alike, by the laws the database names, and each law admission judges when it is broken",
      () =>
        Effect.gen(function* agree() {
          const laws = factLaws;
          const judged = new Set<string>(laws.map(({ id }) => id));
          const disagreements: string[] = [];
          const exercised = new Set<string>();
          const stored: Insert[] = [];
          const gaps: { readonly admission: Verdict; readonly database: Verdict }[] = [];
          const choiceKey = laws.find(
            (law) =>
              law.kind === "key" &&
              law.side.relation === "Choice" &&
              law.side.terms.join(",") === "package,path,responseIdentifier,identifier",
          );
          const tally = { cases: 0, foreign: 0, host: 0, judged: 0, refused: 0 };
          const judge = (label: string, insert: Insert, moved: boolean) =>
            Effect.gen(function* judgeOne() {
              const admission = admissionOf(insert);
              const database = yield* databaseOf(label, insert);
              tally.judged += 1;
              if (database.kind === "refused") {
                tally.refused += 1;
                for (const id of database.ids) {
                  if (judged.has(id)) {
                    exercised.add(id);
                  }
                }
              }

              const disagreement =
                database.kind === "unencodable" && moved
                  ? undefined
                  : disagreementOf(admission, database, judged);
              if (disagreement !== undefined) {
                disagreements.push(`${label}: ${disagreement}`);
              }

              return { admission, database };
            });

          for (const { held, label } of yield* cases) {
            tally.cases += 1;
            const admitted = yield* Effect.exit(admitHeldEntries(held));
            if (Exit.isFailure(admitted)) {
              tally.host += 1;
              continue;
            }

            const pkg = admitted.value;
            const { foreign, insert } = factsOf(pkg, packageNameOf(pkg));
            if (foreign.length > 0 || qtiDomainBreachesOf(insert).length > 0) {
              tally.foreign += 1;
              continue;
            }

            const verdicts = yield* judge(label, insert, false);
            if (verdicts.database.kind === "admitted") {
              stored.push(insert);
            }

            if (label === "gaps of one identifier") {
              gaps.push(verdicts);
            }
          }

          const unbroken: string[] = [];
          const held = heldValuesOf(stored);
          for (const law of laws) {
            const candidates = stored.flatMap((insert) =>
              brokenOf(insert, law, textDigestOf(`fact-laws ${law.id}`), held),
            );
            const label = `${law.law} broken (${law.id})`;
            let database: Verdict = { kind: "admitted" };
            for (const broken of candidates) {
              database = (yield* judge(label, broken(), true)).database;
              if (database.kind !== "unencodable") {
                break;
              }
            }

            if (database.kind === "admitted" && candidates.length > 0) {
              disagreements.push(`${label}: the database stored the rows`);
            }

            if (database.kind !== "refused") {
              unbroken.push(lawText(law));
            }
          }

          yield* Effect.logInfo("fact laws against the database", {
            ...tally,
            exercised: exercised.size,
            judgedLaws: laws.length,
            unbroken,
            unexercised: laws.filter(({ id }) => !exercised.has(id)).map(lawText),
          });
          assert.deepStrictEqual(disagreements, []);
          assert.isDefined(choiceKey, "admission judges Choice's primary key");
          const [gap] = gaps;
          assert.isDefined(
            gap,
            "the host admits the gap-match item whose gaps share an identifier",
          );
          assert.isTrue(
            gap.admission.kind === "refused" && gap.admission.ids.has(choiceKey.id),
            `admission refuses by Choice's primary key: ${shown(gap.admission)}`,
          );
          assert.isTrue(
            gap.database.kind === "refused" && gap.database.ids.has(choiceKey.id),
            `the database refuses by Choice's primary key: ${shown(gap.database)}`,
          );
        }),
    );
  });
});
