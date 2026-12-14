import * as g from "@bjornpagen/grizzle/schema"
import { named } from "#ledger/laws.schema.ts"
import { AdaptiveRefRole } from "@qti-pie/qti/qti/rosters.schema.ts"
import type { LedgerLevel } from "#ledger/ledger.schema.ts"
import type { CatFileRole } from "./registrations.ts"

/**
 * CAT 1.0's registrations' derived relations and the laws over their joins, for the Sessions level
 * (`#ledger/item-sessions.ts`), the first above the stored relations:
 *
 * - **CatPoolAgreement** `(path, section, testPackage, n, r)`: read `r`'s items are, as a set,
 *   exactly the section's `AdaptivePoolItem` identifiers (reading `cat-pool-agreement`).
 * - **CatSectionUsable** `(path, section, testPackage, n)`: the registration has a `CatSection`, no
 *   `CatSectionEnd`, and a read whose latest is a `CatPoolAgreement`; a section has at most one
 *   ("Registrations in turn"), which a take of its test opens a candidate session on.
 *
 * @param ledger - The Ledger level.
 * @returns The derived relations and the laws.
 */
export const catRegistrationViewsOf = <const Root extends string>(ledger: LedgerLevel<Root>) => {
  const {
    AdaptivePoolItem,
    AdaptiveRef,
    CatSection,
    CatSectionEnd,
    CatSectionRead,
    CatSectionReadItem,
    CatSectionRequest,
    CatSectionRequestMetadata,
    CatSectionRequestUsagedata,
  } = ledger.relations;

  /**
   * Each read with no item: none, every read holding at least one ("Read after registration", IM
   * §7.1.6.1 [1..unbounded]).
   */
  const CatReadItemless = g.derivedRelation(
    "CatReadItemless",
    (r) => {
      const { n, path, r: read, section, testPackage } = r.vars({ itemless: CatSectionRead }).itemless;

      return r
        .atom(CatSectionRead, { n, path, r: read, section, testPackage })
        .select(r.antijoin(CatSectionReadItem, { n, path, r: read, section, testPackage }))
        .project({ n, path, r: read, section, testPackage });
    },
  );

  /**
   * Each request of a section that references a file of a role: the request owes its digest
   * ("Usage data and metadata as referenced").
   *
   * @param name - The derived relation's name.
   * @param role - The role.
   * @returns The requests, a derived relation of `name`.
   */
  const owedOf = <const N extends string>(name: N, role: CatFileRole) =>
    g.derivedRelation(name, (r) => {
      const { n, path, section, testPackage } = r.vars({ owingRequest: CatSectionRequest }).owingRequest;

      return r
        .atom(CatSectionRequest, { n, path, section, testPackage })
        .atom(AdaptiveRef, { package: testPackage, path, role: AdaptiveRefRole.value[role], section })
        .project({ n, path, section, testPackage });
    });
  const CatUsagedataOwed = owedOf("CatUsagedataOwed", "usagedata");
  const CatMetadataOwed = owedOf("CatMetadataOwed", "metadata");

  /**
   * Each read that returned an item outside its section's pool.
   */
  const strayReads = g.query("strayReads", ledger.layer).rule((r) => {
    const { item, n, path, r: read, section, testPackage } = r.vars({ stray: CatSectionReadItem }).stray;

    return r
      .atom(CatSectionReadItem, { item, n, path, r: read, section, testPackage })
      .select(r.antijoin(AdaptivePoolItem, { item, package: testPackage, path, section }))
      .project({ n, path, r: read, section, testPackage });
  });

  /**
   * Each read that left out an item of its section's pool.
   */
  const missingReads = g.query("missingReads", ledger.layer).rule((r) => {
    const { n, path, r: read, section, testPackage } = r.vars({ missing: CatSectionRead }).missing;
    const { item } = r.vars({ unread: AdaptivePoolItem }).unread;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .atom(AdaptivePoolItem, { item, package: testPackage, path, section })
      .select(r.antijoin(CatSectionReadItem, { item, n, path, r: read, section, testPackage }))
      .project({ n, path, r: read, section, testPackage });
  });

  /**
   * Each read whose items are, as a set, exactly its section's pool.
   */
  const agreeingReads = g.query("agreeingReads", ledger.layer).rule((r) => {
    const { n, path, r: read, section, testPackage } = r.vars({ agreeing: CatSectionRead }).agreeing;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .select(
        g.and(r.antijoin(strayReads.bind({}), { n, path, r: read, section, testPackage }),
        r.antijoin(missingReads.bind({}), { n, path, r: read, section, testPackage })),
      )
      .project({ n, path, r: read, section, testPackage });
  });
  const CatPoolAgreement = g.derivedRelation("CatPoolAgreement", (r) => { const source = agreeingReads.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { n: row.n, path: row.path, r: row.r, section: row.section, testPackage: row.testPackage }).project({ n: row.n, path: row.path, r: row.r, section: row.section, testPackage: row.testPackage }) });

  /**
   * Each registration's latest read, by its number.
   */
  const latestReads = g.query("latestReads", ledger.layer).rule((r) => {
    const { n, path, r: read, section, testPackage } = r.vars({ latest: CatSectionRead }).latest;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .project({ n, path, r: r.max(read), section, testPackage });
  });

  const CatSectionUsable = g.derivedRelation(
    "CatSectionUsable",
    (r) => {
      const { n, path, section, testPackage } = r.vars({ usable: CatSection }).usable;
      const { r: read } = r.vars({ usableRead: latestReads.bind({}) }).usableRead;

      return r
        .atom(CatSection, { n, path, section, testPackage })
        .atom(latestReads.bind({}), { n, path, r: read, section, testPackage })
        .atom(agreeingReads.bind({}), { n, path, r: read, section, testPackage })
        .select(r.antijoin(CatSectionEnd, { n, path, section, testPackage }))
        .project({ n, path, section, testPackage });
    },
  );

  const relations = [
    CatReadItemless,
    CatUsagedataOwed,
    CatMetadataOwed,
    CatPoolAgreement,
    CatSectionUsable,
  ] as const;

  const laws = [
    named(
      "Read after registration",
      g.tupleConstraint("Read_holds_an_item", g.hidden, CatReadItemless, (a) => g.lt(a.n, a.n)),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatUsagedataOwed_testPackage_path_section_n_in_CatSectionRequestUsagedata_testPackage_path_section_n", g.hidden, g.on(CatUsagedataOwed, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatMetadataOwed_testPackage_path_section_n_in_CatSectionRequestMetadata_testPackage_path_section_n", g.hidden, g.on(CatMetadataOwed, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
  ] as const;

  return { laws, relations } as const;
};
