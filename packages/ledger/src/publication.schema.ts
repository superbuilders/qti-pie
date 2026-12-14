import * as g from "@bjornpagen/grizzle/schema";
import { PackageName, QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";
import type { LoginLimit } from "@qti-pie/qti/qti/logins.schema.ts";
import { insertPackageOf, insertPoliciesOf, qtiWrittenRelations } from "@qti-pie/qti/qti/logins.schema.ts";
import { itemTraitsOf } from "@qti-pie/qti/qti/traits.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.schema.ts";
import type { publishInputOf, ForeignReads } from "#ledger/publication.ts";

/**
 * Every attribute of a relation's row: what a principal that reads the relation whole is granted.
 *
 * @param row - The relation's row.
 * @returns Its fields.
 */
const everyAttributeOf = <H extends g.Heading>(
  row: g.Row<H>,
): readonly [g.Row<H>[keyof H & string], ...Array<g.Row<H>[keyof H & string]>] =>
  // A row holds a field of each attribute of its heading, and grizzle refuses a heading of none (query.ts headingOf),
  // so the row's fields are a non-empty list of its own fields.
  Object.values(row) as unknown as readonly [
    g.Row<H>[keyof H & string],
    ...Array<g.Row<H>[keyof H & string]>,
  ];

/**
 * The relation parameter of the rows a caller sends of a relation every row of which is one
 * package's: the attributes its caller writes but `package`, which the program fixes by its own
 * parameter `package` (v1's `insertAllComputed(..., { package })`).
 *
 * @param r - The relation.
 * @returns The relation parameter.
 */
const packageRowsOf = <H extends g.Heading>(r: g.Relation<string, H, "insertOnly" | "mutable">) => {
  const caller = g.tuplesOf(r).relationParam;
  // The caller's heading without its attribute `package`, which every relation this takes has (its rows are one
  // package's): Object.fromEntries types its record by index, so the heading is named as what it is.
  const rest = Object.fromEntries(
    Object.entries(caller).filter(([attribute]) => attribute !== "package"),
  ) as Omit<typeof caller, "package">;

  return g.relationParam(rest);
};

/**
 * The publisher over a delivery level: the principal `publisher`, which reads `Qti`'s stored
 * relations, the compile's verdicts, the item refs whose item holds an application of a recorded
 * class (`RecordedItemRef`) and the rubric families, and only inserts, pantry's package write and
 * those; and its login role, `PublisherApp` (`publisher_app`), whose principal reads
 * `itemTraitsOf`, `recordedItemsOf` and `rubricFamilyOf` and updates by `publish` alone. The two
 * reads its input needs of the other packages a package's item refs name are pantry's
 * `itemTraitsOf` and `recordedItemsOf` ({@link ForeignReads}); `rubricFamilyOf` is a rubric
 * family's versions and their digests, by which its caller finds the version of a content or
 * numbers a family's next. `publish` is pantry's package write (`insertPackageOf`) and, beside it
 * stratum by stratum (`g.parallel`), the insert of the verdicts and the rubrics in its first
 * stratum and of the `RecordedItemRef` rows in its second (`g.sequential`): an own item's by a rule
 * over the rows the first wrote, another package's as its caller read them. So a package is founded
 * with its verdicts or not at all ("Compiled at publication"). Whoever holds the login's password
 * publishes packages and runs no read, update or delete through it: every relation it writes is
 * closed, so its principal holds an insert policy of each and no update or delete, and a package's
 * name is one revision forever.
 *
 * The rows of `CompileVerdict`, `RubricApplied`, `RubricUse` and the caller's `RecordedItemRef`
 * are each one package's: the caller sends them without `package`, which the program's own
 * parameter `package` fixes. The principal's policies ({@link publisherOf}'s `policies`) are one
 * per relation and operation: an insert of every relation `publish` writes, and a read of every
 * relation its reads and its rules read, `Qti`'s stored relations among them, each of every tuple.
 *
 * Its installation states its connection limit (pantry's `LoginLimit`): the sessions of the login
 * its own processes open at once, each process's pool times the processes. No host's number is the
 * ledger's.
 *
 * @param delivery - The delivery level.
 * @param limit - The installation's connection limit for the login.
 * @returns The principal, its login role, its policies, its program and its reads.
 */
export const publisherOf = (delivery: DeliveryLevel, limit: LoginLimit) => {
  const {
    CompileVerdict,
    RecordedApplication,
    RecordedItemRef,
    RubricAllAny,
    RubricApplied,
    RubricCap,
    RubricCriterion,
    RubricKOfN,
    RubricRole,
    RubricUse,
    RubricVersion,
    RubricWeight,
    ItemTrait,
    TestMember,
  } = delivery.relations;

  /**
   * The items of one package that hold an application of a recorded class (the registry's
   * `RecordedApplication`), by the package's name: each item's path. A publish reads it, before
   * its write, for each other package its item refs name ({@link publishInputOf}).
   */
  const recordedItemsOf = g
    .query("recordedItemsOf", delivery.layer)
    .params({ package: PackageName })
    .rule((r, p) => {
      const { path } = r.vars({ recorded: RecordedApplication }).recorded;

      return r.atom(RecordedApplication, { package: p.package, path }).project({ path });
    });

  /**
   * A rubric family's versions, by the family: each version's number and its content's digest
   * (`#ledger/rubrics.ts` rubricDigestOf), none for a family with no version. A publisher reads it
   * before it publishes a rubric: a version whose digest is its content's is the version to name;
   * else the next is one above the highest, 1 for a family with none (the laws `Rubric versions
   * from 1 without a gap` and `One version a rubric's content`, `#ledger/rubrics.ts`).
   */
  const rubricFamilyOf = g
    .query("rubricFamilyOf", delivery.layer)
    .params({ family: QtiIdentifier })
    .rule((r, p) => {
      const { digest, version } = r.vars({ versions: RubricVersion }).versions;

      return r
        .atom(RubricVersion, { digest, family: p.family, version })
        .project({ digest, version });
    });

  /**
   * The first stratum beside the package's: its verdicts and the rubrics it applies and uses, each
   * of the package `package`, and the rubric families' rows, as the caller sends them.
   */
  const verdicts = g
    .transition(delivery.layer)
    .params({
      CompileVerdict: packageRowsOf(CompileVerdict),
      RubricAllAny: g.tuplesOf(RubricAllAny),
      RubricApplied: packageRowsOf(RubricApplied),
      RubricCap: g.tuplesOf(RubricCap),
      RubricCriterion: g.tuplesOf(RubricCriterion),
      RubricKOfN: g.tuplesOf(RubricKOfN),
      RubricRole: g.tuplesOf(RubricRole),
      RubricUse: packageRowsOf(RubricUse),
      RubricVersion: g.tuplesOf(RubricVersion),
      RubricWeight: g.tuplesOf(RubricWeight),
      package: PackageName,
    })
    .changes((u, p) => [
      u.insert(CompileVerdict, (r, q) => {
        const row = r.vars({ verdict: q.CompileVerdict }).verdict;

        return r.atom(q.CompileVerdict, row).project({ ...row, package: q.package });
      }),
      u.insert(RubricApplied, (r, q) => {
        const row = r.vars({ applied: q.RubricApplied }).applied;

        return r.atom(q.RubricApplied, row).project({ ...row, package: q.package });
      }),
      u.insert(RubricUse, (r, q) => {
        const row = r.vars({ use: q.RubricUse }).use;

        return r.atom(q.RubricUse, row).project({ ...row, package: q.package });
      }),
      u.insert(RubricAllAny, p.RubricAllAny),
      u.insert(RubricCap, p.RubricCap),
      u.insert(RubricCriterion, p.RubricCriterion),
      u.insert(RubricKOfN, p.RubricKOfN),
      u.insert(RubricRole, p.RubricRole),
      u.insert(RubricVersion, p.RubricVersion),
      u.insert(RubricWeight, p.RubricWeight),
    ]);

  /**
   * The second stratum: the package's item refs whose item holds an application of a recorded
   * class, an own item's read over the rows the first stratum wrote, another package's as the
   * caller sends it, each of the package `package`.
   */
  const recorded = g
    .transition(delivery.layer)
    .params({ RecordedItemRef: packageRowsOf(RecordedItemRef), package: PackageName })
    .changes((u) => [
      u.insert(RecordedItemRef, (r, p) => {
        const { document, path, start } = r.vars({ ownRecorded: TestMember }).ownRecorded;

        return r
          .atom(TestMember, { document, itemPackage: p.package, package: p.package, path, start })
          .atom(RecordedApplication, { package: p.package, path: document })
          .project({ package: p.package, path, start });
      }),
      u.insert(RecordedItemRef, (r, p) => {
        const row = r.vars({ foreignRecorded: p.RecordedItemRef }).foreignRecorded;

        return r.atom(p.RecordedItemRef, row).project({ ...row, package: p.package });
      }),
    ]);

  const publish = g.updateProgram(
    "publish",
    delivery.layer,
    g.call,
    g.parallel(insertPackageOf(delivery), g.sequential(verdicts, recorded)),
    [],
    [],
    () => [],
  );

  const itemTraits = itemTraitsOf(delivery);

  const Publisher = g.principal(
    "publisher",
    delivery.layer,
    [],
    [itemTraits, recordedItemsOf, rubricFamilyOf],
    [publish],
    [],
    [],
  );

  const PublisherApp = g.loginRole(
    "publisher_app",
    delivery.layer,
    [Publisher],
    limit.connections,
    publisherSla.millis,
  );

  const written = [
    CompileVerdict,
    RecordedItemRef,
    RubricAllAny,
    RubricApplied,
    RubricCap,
    RubricCriterion,
    RubricKOfN,
    RubricRole,
    RubricUse,
    RubricVersion,
    RubricWeight,
  ] as const;
  const read: ReadonlyArray<g.Relation<string, g.Heading, "insertOnly" | "mutable" | "derived">> = [
    ...qtiWrittenRelations(delivery.relations),
    ItemTrait,
    RecordedApplication,
    RubricVersion,
  ];

  /**
   * The principal's policies, one per relation and operation, each of every tuple: an insert of
   * each relation `publish` writes (`Qti`'s stored relations, which its package write inserts,
   * pantry's `insertPoliciesOf`, and the ledger's and the rubrics' it writes beside them), and a
   * read of `Qti`'s stored relations, which its rules and the laws over a package read, and of each
   * relation its reads read (`ItemTrait`, `RecordedApplication`, `RubricVersion`). No update or
   * delete: every relation it writes is closed.
   */
  const policies: ReadonlyArray<g.Policy> = [
    ...insertPoliciesOf(Publisher, delivery.relations),
    ...written.map((r: (typeof written)[number]) => g.insertPolicy(Publisher, r, g.allTuples)),
    ...read.map((r) => g.readPolicy(Publisher, r, everyAttributeOf, g.allTuples)),
  ];

  return { Publisher, PublisherApp, policies, publish, recordedItemsOf, rubricFamilyOf };
};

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
