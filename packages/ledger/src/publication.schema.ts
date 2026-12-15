import * as gSchema from "@bjornpagen/grizzle/schema";
import { PackageName, QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";
import type { LoginLimit } from "@qti-pie/qti/qti/logins.schema.ts";
import { insertPackageOf, publishPoliciesOf } from "@qti-pie/qti/qti/logins.schema.ts";
import type { ItemTraitsQuery } from "@qti-pie/qti/qti/schema.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.schema.ts";
import type { publishInputOf, ForeignReads } from "#ledger/publication.ts";

/**
 * The relation parameter of the rows a caller sends of a relation every row of which is one
 * package's: the attributes its caller writes but `package`, which the program fixes by its own
 * parameter `package` (v1's `insertAllComputed(..., { package })`).
 *
 * @param r - The relation.
 * @returns The relation parameter.
 */
const packageRowsOf = <H extends gSchema.Heading>(r: gSchema.Relation<string, H, "insertOnly" | "mutable">) => {
  const caller = gSchema.tuplesOf(r).relationParam;
  // The caller's heading without its attribute `package`, which every relation this takes has (its rows are one
  // package's): Object.fromEntries types its record by index, so the heading is named as what it is.
  const rest = Object.fromEntries(
    Object.entries(caller).filter(([attribute]) => attribute !== "package"),
  ) as Omit<typeof caller, "package">;

  return gSchema.relationParam(rest);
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
 * closed, so its principal's derived privileges hold an insert of each and no update or delete,
 * and a package's name is one revision forever.
 *
 * The rows of `CompileVerdict`, `RubricApplied`, `RubricUse` and the caller's `RecordedItemRef`
 * are each one package's: the caller sends them without `package`, which the program's own
 * parameter `package` fixes. The principal's policies are one per relation its programs touch, each
 * of every row: every relation `publish` writes, and every stored relation its reads, its rules
 * and its laws read, `Qti`'s stored relations among them. Its privileges on each are what its
 * programs touch (grizzle's derived least privilege); it takes no scope and opens no level.
 *
 * Its installation states its connection limit (pantry's `LoginLimit`): the sessions of the login
 * its own processes open at once, each process's pool times the processes. No host's number is the
 * ledger's.
 *
 * @param delivery - The delivery level.
 * @param qti - The `Qti` level the installation builds (`qtiOf`), whose one `itemTraitsOf` the
 *   publisher reads: an installation holds one query of a name (GZ0104), so none is built here.
 * @param qti.itemTraitsOf - Its query of the traits of a set of packages' items.
 * @param limit - The installation's connection limit for the login.
 * @returns The principal, its login role, its program and its reads (`itemTraitsOf` among them,
 * the `Qti` level's, which its `declarations` carry).
 */
export const publisherOf = (
  delivery: DeliveryLevel,
  qti: { readonly itemTraitsOf: ItemTraitsQuery },
  limit: LoginLimit,
) => {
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
    TestMember,
  } = delivery.relations;

  /**
   * The items of one package that hold an application of a recorded class (the registry's
   * `RecordedApplication`), by the package's name: each item's path. A publish reads it, before
   * its write, for each other package its item refs name ({@link publishInputOf}).
   */
  const recordedItemsOf = gSchema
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
  const rubricFamilyOf = gSchema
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
  const verdicts = gSchema
    .transition(delivery.layer)
    .params({
      CompileVerdict: packageRowsOf(CompileVerdict),
      RubricAllAny: gSchema.tuplesOf(RubricAllAny),
      RubricApplied: packageRowsOf(RubricApplied),
      RubricCap: gSchema.tuplesOf(RubricCap),
      RubricCriterion: gSchema.tuplesOf(RubricCriterion),
      RubricKOfN: gSchema.tuplesOf(RubricKOfN),
      RubricRole: gSchema.tuplesOf(RubricRole),
      RubricUse: packageRowsOf(RubricUse),
      RubricVersion: gSchema.tuplesOf(RubricVersion),
      RubricWeight: gSchema.tuplesOf(RubricWeight),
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
  const recorded = gSchema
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

  const publish = gSchema.updateProgram(
    "publish",
    delivery.layer,
    gSchema.call,
    gSchema.parallel(insertPackageOf(delivery), gSchema.sequential(verdicts, recorded)),
    [],
    [],
    () => [],
  );

  const itemTraits = qti.itemTraitsOf;

  /**
   * The principal's rows, every row of each stored relation its programs touch: `Qti`'s, which
   * `publish`'s package write inserts and its laws read, and which `itemTraitsOf` and
   * `recordedItemsOf` read through the derived `ItemTrait` and `RecordedApplication` (pantry's
   * `publishPoliciesOf`); and the verdicts, the recorded item refs and the rubrics' relations, which
   * `publish` inserts beside them (`RubricVersion` read by `rubricFamilyOf` too). A derived
   * relation takes no policy of its own: it is read through its body's. No relation of a learner:
   * it reaches none.
   */
  const policies: ReadonlyArray<gSchema.Policy> = [
    ...publishPoliciesOf(delivery.relations),
    gSchema.policy(CompileVerdict, gSchema.allTuples),
    gSchema.policy(RecordedItemRef, gSchema.allTuples),
    gSchema.policy(RubricAllAny, gSchema.allTuples),
    gSchema.policy(RubricApplied, gSchema.allTuples),
    gSchema.policy(RubricCap, gSchema.allTuples),
    gSchema.policy(RubricCriterion, gSchema.allTuples),
    gSchema.policy(RubricKOfN, gSchema.allTuples),
    gSchema.policy(RubricRole, gSchema.allTuples),
    gSchema.policy(RubricUse, gSchema.allTuples),
    gSchema.policy(RubricVersion, gSchema.allTuples),
    gSchema.policy(RubricWeight, gSchema.allTuples),
  ];

  const Publisher = gSchema.principal(
    "publisher",
    delivery.layer,
    [],
    [itemTraits, recordedItemsOf, rubricFamilyOf],
    [publish],
    [],
    [],
    policies,
    [],
    [],
  );

  const PublisherApp = gSchema.loginRole(
    "publisher_app",
    delivery.layer,
    [Publisher],
    limit.connections,
    publisherSla.millis,
  );

  return {
    Publisher,
    PublisherApp,
    itemTraitsOf: itemTraits,
    publish,
    recordedItemsOf,
    rubricFamilyOf,
  };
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
