/**
 * The files an item names that the delivery serves, on the lease's result database: pantry's
 * `ServedFile` and `WithheldFile` (`#pantry/qti/media.ts` listedMedia) serve a named file exactly
 * where its extension, as Node's `path.posix.extname` reads it, without its dot and in ASCII lower
 * case, is one the player's policy lists (`mediaPolicy`), and withhold every other; and the
 * upkeep that keeps `ServedFile` reads the policy's verdict once a named file, by its key, never a
 * comparison of every file with every extension.
 *
 * The oracle is Node's `path.posix.extname` over each path, apart from the SQL: no extension where
 * the last segment holds no `.`, begins with its only `.` or ends with a `.`, and the text after
 * the last `.` of the last segment otherwise, two dots in a row among them (`..png` is `.png`).
 * Every path is a case of the exhaustive space {@link paths}, each one situation of the oracle's.
 *
 * The work is PostgreSQL's own count, which no load moves: the statement that keeps `ServedFile`
 * as a write changes what it reads, its upkeep function as the copy installed it, run as grizzle
 * runs it (generically, under the plan advice the function is set to) under EXPLAIN ANALYZE, for a
 * write that publishes the case's package, in a transaction rolled back; and of it every scan of a
 * relation of the policy's level: each an index scan of the relation's primary key, as the copy's
 * catalog names it, at a condition that binds each of the key's columns but its last by an
 * equality, the alias the scan reads the relation under and the column as EXPLAIN writes them, so
 * each descent lands at one entry's package and path; at most one descent into the key a loop
 * (`Index Searches`, PostgreSQL's own count over all the scan's loops), so no skip scan, which
 * descends once a value of an unbound leading column, and no walk of the key, whose entries its
 * condition drops inside the index and no row count shows, reads past them; their loops, each one
 * probe of the policy's verdict on one media entry, one a named file; and the rows they read over
 * all their loops, those they returned and those a filter or an index's recheck dropped, at most
 * one a named file. The
 * policy's verdict on an entry is one equality of its extension with an extension's name, kept at
 * the policy's level once an entry under a key that leads with the entry's package and path, and
 * at most one type an entry, the policy serving each extension as one type; the theta join this
 * replaced (a path's ending compared with every extension's) read every extension once a named
 * file, and a scan of the verdict whole, or by its package alone, reads every entry of the package
 * at each probe. EXPLAIN gives a scan's rows a loop, those it returned rounded to two places and
 * those it dropped to none, so a probe that returns its one row or none and drops none reads at
 * most one a loop by that count however it rounds. The bound is a probe and a row a named file of
 * the case's package, each named once by its item, so no number here is a tuned allowance.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import path from "node:path";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { drawn as drawnBy, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import type { Gen } from "@bjornpagen/testing/gen";
import { array, boolean, characterOf, int, map, string } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { mediaPolicy } from "@qti-pie/pantry/qti/media-policy.ts";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { regex } from "arkregex";
import {
  Array as Arr,
  ConfigProvider,
  Duration,
  Effect,
  FileSystem,
  Option,
  Record as Rec,
  Ref,
  Schema,
} from "effect";
import type { QueryResultRow } from "pg";
import { resultDatabaseOf, resultSettingsOf } from "#ledger/test/result-database.ts";
import { lease, publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const copy = "media_served";

/**
 * This run's package, so a replay of the file meets no package of an earlier run.
 */
const name = `media-served-${randomBytes(6).toString("hex")}`;

/**
 * The item's document, at the package's root, so each file's path is its href.
 */
const ITEM = "item.xml";

/**
 * What the oracle reads of a named file's path, each a situation the drawn packages must reach.
 */
const situations = [
  "served",
  "served, its extension in upper case",
  "withheld, an extension the policy does not list",
  "withheld, no dot in its last segment",
  "withheld, a last segment that begins with its only dot",
  "withheld, a last segment that ends with a dot",
  "a dot in a directory",
  "two dots in a row in its last segment",
] as const;

type Situation = (typeof situations)[number];

/**
 * The extensions the policy lists.
 */
const policyExtensions: readonly string[] = Rec.keys(mediaPolicy);

/**
 * The policy's rows, one an extension.
 */
const policySize = policyExtensions.length;

/**
 * A text in ASCII lower case: each of `A` to `Z` its lower case, every other code unit itself.
 *
 * @param text - The text.
 * @returns It in ASCII lower case.
 */
const asciiLower = (text: string): string =>
  Array.from(text, (character) => {
    const point = character.codePointAt(0) ?? 0;

    return point >= 65 && point <= 90 ? String.fromCodePoint(point + 32) : character;
  }).join("");

/**
 * Whether the policy lists a path's extension, as the oracle reads it: Node's
 * `path.posix.extname` without its dot, in ASCII lower case, served where the policy lists it.
 *
 * @param entry - The path.
 * @returns Whether it is served.
 */
const servedByOracle = (entry: string): boolean =>
  policyExtensions.includes(asciiLower(path.posix.extname(entry).slice(1)));

/**
 * What the oracle says of a path: served or withheld, and why.
 *
 * @param entry - The path.
 * @returns Its verdict's situation.
 */
const verdictOf = (entry: string): Situation => {
  const segment = path.posix.basename(entry);
  const extension = path.posix.extname(entry).slice(1);

  if (servedByOracle(entry)) {
    return extension === asciiLower(extension) ? "served" : "served, its extension in upper case";
  }

  if (extension.length > 0) {
    return "withheld, an extension the policy does not list";
  }

  if (!segment.includes(".")) {
    return "withheld, no dot in its last segment";
  }

  return segment.endsWith(".")
    ? "withheld, a last segment that ends with a dot"
    : "withheld, a last segment that begins with its only dot";
};

/**
 * The situations a path is a case of, read from the path and the oracle alone.
 *
 * @param entry - The path.
 * @returns Its situations.
 */
const situationsOf = (entry: string): readonly Situation[] => [
  verdictOf(entry),
  ...(path.posix.dirname(entry).includes(".") ? (["a dot in a directory"] as const) : []),
  ...(path.posix.basename(entry).includes("..")
    ? (["two dots in a row in its last segment"] as const)
    : []),
];

/**
 * A segment of a path drawn over letters of both cases and the dot, of one to three characters,
 * never `.` or `..`, which name no file.
 */
const segmentOf: Gen<string> = map(
  string(characterOf(["a", "B", "."]), { max: 3, min: 1 }),
  (text) => (text === "." || text === ".." ? `f${text}` : text),
);

/**
 * An extension the policy lists, each of its letters in either case.
 */
const listedOf: Gen<string> = (source) =>
  Array.from(Arr.getUnsafe(policyExtensions, int(0, policySize - 1)(source)), (letter) =>
    boolean(source) ? letter.toUpperCase() : letter,
  ).join("");

/**
 * A named file's path: up to two directories, then a last segment that is a drawn segment, or one
 * that ends with a `.` and an extension the policy lists.
 */
const pathOf: Gen<string> = (source) => {
  const directories = array(segmentOf, { max: 2, min: 0 })(source);
  const last = boolean(source)
    ? `${string(characterOf(["a", "B", "."]), { max: 2, min: 0 })(source)}.${listedOf(source)}`
    : segmentOf(source);

  return [...directories, last === "." || last === ".." ? `f${last}` : last].join("/");
};

/**
 * A package's named files: up to 32 drawn paths, each once, none a directory of another, as a
 * file system holds them.
 */
const packageOf: Gen<readonly string[]> = map(array(pathOf, { max: 32, min: 1 }), (drawn) => {
  const once = Arr.dedupe(drawn);

  return once.filter((entry) => !once.some((other) => other.startsWith(`${entry}/`)));
});

/**
 * How long a case may run before it is a hang: one package published and its item read.
 */
const caseHang = Duration.minutes(2);

/**
 * A node of PostgreSQL's EXPLAIN (ANALYZE, VERBOSE, FORMAT JSON), as far as the count reads it: its
 * kind, the relation a scan names, its schema and the alias the statement reads it under, the
 * index it scans, the condition it scans it at and the descents it made into it over all its loops
 * (`Index Searches`, PostgreSQL 18 and later), the rows it returned a loop (`Actual Rows`, rounded
 * to two places) and the rows its filter and its index's recheck dropped a loop (rounded to none;
 * PostgreSQL 19 `src/backend/commands/explain.c`, `show_instrumentation_count`), how many loops it
 * ran, and its children.
 */
interface PlanNode {
  readonly "Node Type": string;
  readonly Schema?: string;
  readonly "Relation Name"?: string;
  readonly Alias?: string;
  readonly "Index Name"?: string;
  readonly "Index Cond"?: string;
  readonly "Index Searches"?: number;
  readonly "Actual Rows": number;
  readonly "Actual Loops": number;
  readonly "Rows Removed by Filter"?: number;
  readonly "Rows Removed by Index Recheck"?: number;
  readonly Plans?: readonly PlanNode[];
}

/**
 * The schema of a {@link PlanNode}.
 */
const PlanNodeSchema: Schema.Codec<PlanNode> = Schema.Struct({
  "Actual Loops": Schema.Number,
  "Actual Rows": Schema.Number,
  Alias: Schema.optionalKey(Schema.String),
  "Index Cond": Schema.optionalKey(Schema.String),
  "Index Name": Schema.optionalKey(Schema.String),
  "Index Searches": Schema.optionalKey(Schema.Number),
  "Node Type": Schema.String,
  Plans: Schema.optionalKey(
    Schema.Array(Schema.suspend((): Schema.Codec<PlanNode> => PlanNodeSchema)),
  ),
  "Relation Name": Schema.optionalKey(Schema.String),
  "Rows Removed by Filter": Schema.optionalKey(Schema.Number),
  "Rows Removed by Index Recheck": Schema.optionalKey(Schema.Number),
  Schema: Schema.optionalKey(Schema.String),
});

/**
 * EXPLAIN (ANALYZE, VERBOSE, FORMAT JSON)'s one row, outside data decoded once here.
 */
const ExplainRow = Schema.Struct({
  "QUERY PLAN": Schema.Tuple([Schema.Struct({ Plan: PlanNodeSchema })]),
});

/**
 * The schema the policy's level (`QtiMediaPolicy`) stores its relations in, among them its verdict
 * on each media entry (`listedMedia`: the media type the policy serves it as, where its extension
 * is one the policy lists).
 */
const policySchema = "qti_media_policy";

/**
 * The scans of a relation of {@link policySchema} a plan makes, each as its node holds it.
 *
 * @param node - A plan's node.
 * @returns The scans under it, its own among them.
 */
const policyScansOf = (node: PlanNode): readonly PlanNode[] => [
  ...(node.Schema === policySchema ? [node] : []),
  ...(node.Plans ?? []).flatMap(policyScansOf),
];

/**
 * The rows a scan read over all its loops, by its node's averages a loop: those it returned and
 * those its filter or its index's recheck dropped.
 *
 * @param scan - The scan's node.
 * @returns The rows it read.
 */
const rowsReadOf = (scan: PlanNode) =>
  (scan["Actual Rows"] +
    (scan["Rows Removed by Filter"] ?? 0) +
    (scan["Rows Removed by Index Recheck"] ?? 0)) *
  scan["Actual Loops"];

/**
 * The primary key of every relation of {@link policySchema}, as the copy's catalog holds it: the
 * relation's table and its key's index, each by its name, and the key's columns in its order, each
 * as EXPLAIN writes a column, quoted where an identifier needs it (`quote_ident`).
 */
const policyKeysQuery = `SELECT t.relname AS relation, i.relname AS index,
  array(SELECT quote_ident(a.attname)
          FROM unnest(x.indkey::int2[]) WITH ORDINALITY AS k(attnum, at)
          JOIN pg_attribute AS a ON a.attrelid = t.oid AND a.attnum = k.attnum
         WHERE k.at <= x.indnkeyatts
         ORDER BY k.at) AS columns
FROM pg_index AS x
JOIN pg_class AS i ON i.oid = x.indexrelid
JOIN pg_class AS t ON t.oid = x.indrelid
JOIN pg_namespace AS n ON n.oid = t.relnamespace
WHERE n.nspname = '${policySchema}' AND x.indisprimary`;

/**
 * {@link policyKeysQuery}'s rows, outside data decoded once here.
 */
const PolicyKeyRows = Schema.Array(
  Schema.Struct({
    columns: Schema.Array(Schema.String),
    index: Schema.String,
    relation: Schema.String,
  }),
);

/**
 * An installed upkeep that is not as this reading reads it: the database and the reading
 * disagree, a defect.
 */
class UnreadUpkeep extends Schema.TaggedError<UnreadUpkeep>()("UnreadUpkeep", {
  reason: Schema.String,
}) {}

/**
 * `ServedFile`'s upkeep as the copy installed it: the function of `qti` grizzle writes as the rule
 * judge's upkeep of stored relation ServedFile (`__upkeep_served_file_<digest>`), with its body
 * (`pg_proc.prosrc`, however the migration quoted it, as `@qti-pie/plan-budget/served.ts` reads a
 * judge's), the plan advice it is set to run under (its `pg_plan_advice.advice` setting) and its
 * parameters in order, each the delta of a relation it reads, by its name and its element's type.
 */
const upkeepQuery = `SELECT p.prosrc AS body,
  (SELECT substr(setting, length('pg_plan_advice.advice=') + 1) FROM unnest(p.proconfig) AS setting WHERE setting LIKE 'pg\\_plan\\_advice.advice=%') AS advice,
  (SELECT jsonb_agg(jsonb_build_object('element', format_type(t.typelem, NULL), 'name', p.proargnames[a.at]) ORDER BY a.at)
     FROM unnest(p.proargtypes::oid[]) WITH ORDINALITY AS a(type, at) JOIN pg_type AS t ON t.oid = a.type) AS params
FROM pg_proc AS p JOIN pg_namespace AS n ON n.oid = p.pronamespace
WHERE n.nspname = 'qti' AND p.proname LIKE '\\_\\_upkeep\\_served\\_file\\_%'`;

/**
 * {@link upkeepQuery}'s rows, outside data decoded once here: exactly one function, set to an
 * advice of its own.
 */
const UpkeepRows = Schema.Tuple([
  Schema.Struct({
    advice: Schema.String,
    body: Schema.String,
    params: Schema.Array(Schema.Struct({ element: Schema.String, name: Schema.String })),
  }),
]);

/**
 * The one statement an upkeep's body runs, each of its parameters its place (`$1`, `$2`, …): the
 * body is a block of one statement, and a parameter is its quoted name where no schema qualifies
 * it (a type of the same name is `"qti"."<name>"`).
 *
 * @param body - The upkeep's body.
 * @param names - Its parameters' names, in order.
 * @returns The statement, or the defect.
 */
const statementOf = (body: string, names: readonly string[]) => {
  const statement = regex("^\\s*BEGIN\\s+(?<statement>[^;]+?)\\s*;\\s*END\\s*$", "u").exec(body)
    ?.groups.statement;

  return statement === undefined
    ? Effect.die(new UnreadUpkeep({ reason: "no block of one statement" }))
    : Effect.succeed(
        names.reduce(
          (text, param, at) =>
            text
              .split(`"${param}"`)
              .reduce(
                (done, part) =>
                  `${done}${done.endsWith(".") ? `"${param}"` : `$${String(at + 1)}`}${part}`,
              ),
          statement,
        ),
      );
};

/**
 * The scans of the policy's level `ServedFile`'s upkeep makes for a write that publishes `pkg`, on
 * the file's copy of the result database, as a grizzle session runs it, and the primary keys of
 * the policy's relations ({@link policyKeysQuery}): its statement, prepared with its parameters'
 * types and planned generically (`plan_cache_mode` at `force_generic_plan`, each login role's fixed
 * default) under its own advice, set local to the transaction as the function's setting sets it,
 * in a session that loaded pg_plan_advice; run under EXPLAIN ANALYZE with each delta of news
 * holding the package (the one column the upkeep reads of a delta) and each delta of olds empty,
 * in a transaction rolled back.
 *
 * @param pkg - The published package.
 * @returns The scans and the keys.
 */
const policyReadsOf = (pkg: string) =>
  Effect.acquireUseRelease(
    migrationClientOf(`${resultDatabaseOf(Option.getOrThrow(lease))}_${copy}`).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown(resultSettingsOf(process.env, Option.getOrThrow(lease))),
        ),
      ),
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) =>
      Effect.gen(function* probes() {
        const [upkeep] = yield* Effect.flatMap(
          Effect.promise(() => client.query<QueryResultRow>(upkeepQuery)),
          ({ rows }) => Schema.decodeUnknownEffect(UpkeepRows)(rows),
        );
        const statement = yield* statementOf(
          upkeep.body,
          upkeep.params.map((param) => param.name),
        );
        const types = upkeep.params.map(({ element }) => `${element}[]`).join(", ");
        const deltas = upkeep.params
          .map((param) =>
            param.name.startsWith("__delta_news_")
              ? `ARRAY[jsonb_populate_record(NULL::${param.element}, jsonb_build_object('package', ${client.escapeLiteral(pkg)}::text))]`
              : `'{}'::${param.element}[]`,
          )
          .join(", ");
        const explained = yield* Effect.promise(async () => {
          await client.query("BEGIN");
          await client.query("SET LOCAL plan_cache_mode = force_generic_plan");
          const advised = await client.query<QueryResultRow>(
            "SELECT EXISTS (SELECT FROM pg_get_loaded_modules() WHERE module_name = 'pg_plan_advice') AS loaded, set_config('pg_plan_advice.advice', $1, true) AS advice",
            [upkeep.advice],
          );
          assert.deepStrictEqual(
            advised.rows,
            [{ advice: upkeep.advice, loaded: true }],
            "ServedFile's upkeep is planned under its advice",
          );
          await client.query(`PREPARE upkeep(${types}) AS ${statement}`);
          const { rows } = await client.query<QueryResultRow>(
            `EXPLAIN (ANALYZE, VERBOSE, FORMAT JSON) EXECUTE upkeep(${deltas})`,
          );
          await client.query("ROLLBACK");

          return rows;
        });
        const [row] = yield* Schema.decodeUnknownEffect(Schema.Tuple([ExplainRow]))(explained);
        const keys = yield* Effect.flatMap(
          Effect.promise(() => client.query<QueryResultRow>(policyKeysQuery)),
          ({ rows }) => Schema.decodeUnknownEffect(PolicyKeyRows)(rows),
        );

        return { keys, scans: policyScansOf(row["QUERY PLAN"][0].Plan) } as const;
      }),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * The item of a package naming `entries`: one image of each.
 *
 * @param entries - The paths of the files it names.
 * @returns Its XML.
 */
const itemXmlOf = (entries: readonly string[]) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="media" title="Media" adaptive="false" time-dependent="false"><qti-item-body><p>${entries.map((entry) => `<img src="${entry}" alt="${entry}"/>`).join("")}</p></qti-item-body></qti-assessment-item>`;

/**
 * The manifest of a package naming `entries`: the item's resource listing the item and each file.
 *
 * @param pkg - The package's name, its manifest's identifier.
 * @param entries - The paths of the files it holds.
 * @returns Its XML.
 */
const manifestXmlOf = (pkg: string, entries: readonly string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${pkg}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/>${entries.map((entry) => `<file href="${entry}"/>`).join("")}</resource></resources></manifest>`;

/**
 * A package naming `entries`, published through the suite's own `publish`, and its item read as
 * opening reads it (`servedItemOf`): the paths of the files it serves and of those it withholds.
 *
 * @param pkg - The package's name.
 * @param entries - The paths of the files it names.
 * @returns The served and the withheld paths.
 */
const publishedItemOf = (pkg: StoredName, entries: readonly string[]) =>
  Effect.scoped(
    Effect.gen(function* publishPackage() {
      const { suite } = yield* SuiteLogin;
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${pkg}-` });
      yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXmlOf(pkg, entries));
      yield* fs.writeFileString(`${dir}/${ITEM}`, itemXmlOf(entries));
      for (const entry of entries) {
        yield* fs.makeDirectory(path.posix.dirname(`${dir}/${entry}`), { recursive: true });
        yield* fs.writeFileString(`${dir}/${entry}`, entry);
      }

      const published = yield* publishedOf(
        yield* readPackage(PackageLocation.Directory({ path: dir }), pkg),
      );
      const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});

      assert.include(["accepted", "unchanged"], published._tag, `${pkg}: published`);

      const found = yield* db.workload.servedItemOf.once({
        facts: {},
        params: { package: pkg, path: ITEM },
      });
      const item = Option.getOrThrowWith(
        Option.fromUndefinedOr(Arr.fromIterable(found)[0]?.item[0]),
        () => new Error(`${pkg}: no item read`),
      );

      return {
        served: new Set(item.files.map((each) => each.path)),
        withheld: new Set(item.withheld.map((each) => each.path)),
      } as const;
    }),
  );

describe.skipIf(Option.isNone(lease))("the files an item names that the delivery serves", () => {
  layer(suiteLayerOf(copy), { excludeTestServices: true })(
    "a named file is served by its extension, as Node reads it, in one equality with the policy",
    (it) => {
      it.effect(
        "serves each file whose extension the policy lists, withholds every other, and probes the policy by its key once a named file, reading a row of it at most",
        (ctx) =>
          Effect.gen(function* everyPackage() {
            const runs = yield* Ref.make(0);

            yield* searched(
              ctx,
              explore(
                {
                  caseHang,
                  coverage: required<Situation>(situations, { cases: 6, sense: notesOnly }),
                  draw: drawnBy(packageOf),
                  floor: 2,
                  kept: [],
                  literal: (entries) => JSON.stringify(entries),
                  oracle: {
                    kind: "second-implementation",
                    name: "servedByOracle: Node's path.posix.extname without its dot, in ASCII lower case, a name of pantry's mediaPolicy",
                  },
                  shrink: completeShrink,
                  steerEvery: 2,
                  suite: "ledger/media-served",
                },
                (entries, c) =>
                  Effect.gen(function* oneCase() {
                    const pkg = StoredName.make(
                      `${name}-${String(yield* Ref.getAndUpdate(runs, (k) => k + 1))}`,
                    );
                    const item = yield* publishedItemOf(pkg, entries);

                    for (const entry of entries) {
                      for (const situation of situationsOf(entry)) {
                        c.note(situation);
                      }
                      assert.deepStrictEqual(
                        { served: item.served.has(entry), withheld: item.withheld.has(entry) },
                        { served: servedByOracle(entry), withheld: !servedByOracle(entry) },
                        `${entry}: served where Node's extname, without its dot, in ASCII lower case, is the policy's`,
                      );
                    }
                    const policy = yield* policyReadsOf(pkg);
                    for (const scan of policy.scans) {
                      const key = policy.keys.find(
                        ({ index, relation }) =>
                          relation === scan["Relation Name"] && index === scan["Index Name"],
                      );
                      const cond = scan["Index Cond"];
                      const alias = scan.Alias;
                      const searches = scan["Index Searches"];

                      assert.isTrue(
                        (scan["Node Type"] === "Index Scan" ||
                          scan["Node Type"] === "Index Only Scan") &&
                          key !== undefined &&
                          key.columns.length > 1 &&
                          cond !== undefined &&
                          alias !== undefined &&
                          key.columns
                            .slice(0, -1)
                            .every((column) => cond.includes(`(${alias}.${column} = `)),
                        `${pkg}: ServedFile's upkeep reads the policy's level by a relation's primary key, at an equality of each of its columns but its last (${key?.columns.join(", ") ?? "no key"}): ${scan["Node Type"]} of ${scan["Relation Name"] ?? "no relation"} as ${alias ?? "no alias"} by ${scan["Index Name"] ?? "no index"} at ${cond ?? "no condition"}`,
                      );
                      assert.isDefined(
                        searches,
                        `${pkg}: EXPLAIN counts the descents of the policy's scan by ${scan["Index Name"] ?? "no index"}`,
                      );
                      assert.isAtMost(
                        searches,
                        scan["Actual Loops"],
                        `${pkg}: ServedFile's upkeep descends into the policy's key at most once a probe, ${String(searches)} times over ${String(scan["Actual Loops"])} loops`,
                      );
                    }
                    assert.strictEqual(
                      policy.scans.reduce((sum, scan) => sum + scan["Actual Loops"], 0),
                      entries.length,
                      `${pkg}: ServedFile's upkeep probes the policy once a named file`,
                    );
                    assert.isAtMost(
                      policy.scans.reduce((sum, scan) => sum + rowsReadOf(scan), 0),
                      entries.length,
                      `${pkg}: ServedFile's upkeep reads at most one row of the policy's level a named file`,
                    );
                  }).pipe(Effect.orDie),
              ),
            );
          }).pipe(Effect.orDie),
      );
    },
  );
});
