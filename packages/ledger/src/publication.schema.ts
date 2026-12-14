import * as g from "@bjornpagen/grizzle/schema"
import { PackageName, QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts"
import type { insertPackageWrite, itemTraitsOf, qtiWrites, LoginLimit } from "@qti-pie/qti/qti/logins.ts"
import type { Qti } from "@qti-pie/qti/qti/schema.ts"
import type { DeliveryLevel } from "#ledger/sitting-programs.ts"
import type { RubricAllAny, RubricApplied, RubricCap, RubricCriterion, RubricKOfN, RubricRole, RubricUse, RubricWeight } from "./rubrics.ts"
import type { CompileVerdict, RecordedItemRef } from "../../../../../packages/schema/src/levels.ts"
import type { publishInputOf, publisherSla, ForeignReads } from "./publication.ts"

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
  const Publisher = delivery;
  const { RecordedApplication, RubricVersion, TestMember } = delivery.relations;
  const written = __v1_g_param__awaits_query_params_in_scope(/* v1: g.param("package", PackageName) */);

  /**
   * The items of one package that hold an application of a recorded class (the registry's
   * `RecordedApplication`), by the package's name: each item's path. A publish reads it, before
   * its write, for each other package its item refs name ({@link publishInputOf}).
   */
  const recordedItemsOf = g.query("recordedItemsOf", Publisher).params({ package: PackageName }).rule((r, p) => {
      const { path } = r.vars({ recorded: RecordedApplication }).recorded;

      return r
        .atom(RecordedApplication, { package: p.package, path })
        .project({ path });
    });
  /**
   * A rubric family's versions, by the family: each version's number and its content's digest
   * (`#ledger/rubrics.ts` rubricDigestOf), none for a family with no version. A publisher reads it
   * before it publishes a rubric: a version whose digest is its content's is the version to name;
   * else the next is one above the highest, 1 for a family with none (the laws `Rubric versions
   * from 1 without a gap` and `One version a rubric's content`, `#ledger/rubrics.ts`).
   */
  const rubricFamilyOf = g.query("rubricFamilyOf", Publisher).params({ family: QtiIdentifier }).rule((r, p) => {
      const { digest, version } = r.vars({ versions: RubricVersion }).versions;

      return r
        .atom(RubricVersion, { digest, family: p.family, version })
        .project({ digest, version });
    });
  const publish = __v1_g_ChangeSet_union__awaits_updateProgram_composition(/* v1: g.ChangeSet.union(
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
          RecordedItemRef,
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
  ) */);
  const PublisherApp = __v1_g_login_principals__awaits_workload_entry_kinds(/* v1: g.login(delivery, "publisher_app", [Publisher], {
    connections: limit.connections,
    sla: publisherSla,
    workload: [g.workload(Publisher, { itemTraitsOf, publish, recordedItemsOf, rubricFamilyOf })],
  }) */);

  return { Publisher, PublisherApp, recordedItemsOf };
};
