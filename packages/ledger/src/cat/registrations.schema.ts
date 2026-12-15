import * as g from "@bjornpagen/grizzle/schema";
import { named } from "#ledger/laws.schema.ts";
import { AdaptiveRefRole } from "@qti-pie/qti/qti/rosters.schema.ts";
import type { LedgerLevel, AnyLearnerBinding } from "#ledger/ledger.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";
import { QtiIdentifier, identifierBytes } from "@qti-pie/qti/qti/limits.schema.ts";
import {
  CatIncidentKind,
  CatInvalidRule,
  CatOperation,
  CatSectionEndBy,
  CodeMajor,
  CodeMinor,
  Severity,
} from "#ledger/cat/rosters.schema.ts";
import type { CatIncidentKindTerm } from "#ledger/cat/rosters.schema.ts";
import { catSectionOperationTerms } from "#ledger/cat/seam.schema.ts";
import { anyText } from "#ledger/keys.schema.ts";
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts";

/**
 * CAT 1.0's registrations' derived relations and the laws over their joins, for the Sessions level
 * (`#ledger/item-sessions.schema.ts`), the first above the stored relations:
 *
 * - **CatPoolAgreement** `(path, section, testPackage, n, r)`: read `r`'s items are, as a set,
 *   exactly the section's `AdaptivePoolItem` identifiers (reading `cat-pool-agreement`).
 * - **CatSectionUsable** `(path, section, testPackage, n)`: the registration has a `CatSection`, no
 *   `CatSectionEnd`, and a read whose latest is a `CatPoolAgreement`; a section has at most one
 *   ("Registrations in turn"), which a take of its test opens a candidate session on.
 *
 * @param ledger - The Ledger level.
 * @returns The derived relations, the laws, and every query built here (`declarations`).
 */
export const catRegistrationViewsOf = <
  const Root extends string,
  const Learner extends AnyLearnerBinding,
>(
  ledger: LedgerLevel<Root, Learner>,
) => {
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
  const CatReadItemless = g.derivedRelation("CatReadItemless", (r) => {
    const {
      n,
      path,
      r: read,
      section,
      testPackage,
    } = r.vars({ itemless: CatSectionRead }).itemless;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .select(r.antijoin(CatSectionReadItem, { n, path, r: read, section, testPackage }))
      .project({ n, path, r: read, section, testPackage });
  });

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
      const { n, path, section, testPackage } = r.vars({
        owingRequest: CatSectionRequest,
      }).owingRequest;

      return r
        .atom(CatSectionRequest, { n, path, section, testPackage })
        .atom(AdaptiveRef, {
          package: testPackage,
          path,
          role: AdaptiveRefRole.value[role],
          section,
        })
        .project({ n, path, section, testPackage });
    });
  const CatUsagedataOwed = owedOf("CatUsagedataOwed", "usagedata");
  const CatMetadataOwed = owedOf("CatMetadataOwed", "metadata");

  /**
   * Each read that returned an item outside its section's pool.
   */
  const strayReads = g.query("strayReads", ledger.layer).rule((r) => {
    const {
      item,
      n,
      path,
      r: read,
      section,
      testPackage,
    } = r.vars({ stray: CatSectionReadItem }).stray;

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
    const {
      n,
      path,
      r: read,
      section,
      testPackage,
    } = r.vars({ agreeing: CatSectionRead }).agreeing;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .select(
        g.and(
          r.antijoin(strayReads.bind({}), { n, path, r: read, section, testPackage }),
          r.antijoin(missingReads.bind({}), { n, path, r: read, section, testPackage }),
        ),
      )
      .project({ n, path, r: read, section, testPackage });
  });
  const CatPoolAgreement = g.derivedRelation("CatPoolAgreement", (r) => {
    const source = agreeingReads.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        n: row.n,
        path: row.path,
        r: row.r,
        section: row.section,
        testPackage: row.testPackage,
      })
      .project({
        n: row.n,
        path: row.path,
        r: row.r,
        section: row.section,
        testPackage: row.testPackage,
      });
  });

  /**
   * Each registration's latest read, by its number.
   */
  const latestReads = g.query("latestReads", ledger.layer).rule((r) => {
    const { n, path, r: read, section, testPackage } = r.vars({ latest: CatSectionRead }).latest;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .project({ n, path, r: r.max(read), section, testPackage });
  });

  const CatSectionUsable = g.derivedRelation("CatSectionUsable", (r) => {
    const { n, path, section, testPackage } = r.vars({ usable: CatSection }).usable;
    const { r: read } = r.vars({ usableRead: latestReads.bind({}) }).usableRead;

    return r
      .atom(CatSection, { n, path, section, testPackage })
      .atom(latestReads.bind({}), { n, path, r: read, section, testPackage })
      .atom(agreeingReads.bind({}), { n, path, r: read, section, testPackage })
      .select(r.antijoin(CatSectionEnd, { n, path, section, testPackage }))
      .project({ n, path, section, testPackage });
  });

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
        "CatUsagedataOwed_in_CatSectionRequestUsagedata",
        g.hidden,
        g.on(CatUsagedataOwed, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatMetadataOwed_in_CatSectionRequestMetadata",
        g.hidden,
        g.on(CatMetadataOwed, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
  ] as const;

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    strayReads,
    missingReads,
    agreeingReads,
    latestReads,
  ];

  return { declarations, laws, relations } as const;
};

/**
 * An engine's LUID (IM §7.2.2), a section's or a session's identifier as text: non-empty and at
 * most {@link identifierBytes} UTF-8 bytes, the bound of every key text the ledger holds, which the
 * answer's check holds before any row is written (`#ledger/cat/validate.ts` `luidForm`).
 */
export const catLuid = named(
  "LUID bound",
  g.str.matchingWithin(g.regexDotAll("^.+$"), identifierBytes),
);

/**
 * The key fields of a registration's section, the child of its clock: the test document's path,
 * the section's place in it (`AdaptiveSection.section`) and the test's package, which lead every
 * key below in that order.
 */
export const sectionKey = ["path", "section", "testPackage"] as const;

/**
 * The key fields of a registration: its section's and its number.
 */
export const registrationKey = [...sectionKey, "n"] as const;

/**
 * The role of an adaptive section's file a `Section` carries beside its settings, as pantry's
 * `AdaptiveRef` spells it (reading `cat-usagedata`, reading `cat-metadata-file`).
 */
export type CatFileRole = "metadata" | "usagedata";

/**
 * CAT 1.0's registrations in the ledger: the stored relations, in the bulk unit `CatRegistration`,
 * and the laws over them
 * and the levels below (docs/cat/laws.md, "Registrations").
 *
 * @param qti - The registry level the ledger is built over.
 * @returns The tables by name and the laws.
 */
export const catRegistrationsOf = <const Root extends string>(qti: RegistryLevel<Root>) => {
  const { AdaptiveRef, CatSectionEngine, Document, Package } = qti.relations;
  const { CatEngine } = qti.enumerations;

  const section = {
    path: Document.heading.path,
    section: g.natural,
    testPackage: Package.heading.package,
  } as const;
  const registered = { ...section, n: g.natural } as const;
  const engine = CatEngine.one;

  /**
   * The registration, the key every relation keyed by a registration sits under (all but
   * `CatSectionMoment`, keyed by its section): bulk, as a call may write many registrations at once
   * and atomically, at the grain of one test document (`testPackage`, `path`), so a call
   * registering a test's sections takes one lock and calls over other tests run beside it; its
   * first insert at a key not its only one, a registration's later reads, ends and incidents
   * inserted there after it; and its rows kept, none erased. Each is v1's unsealed
   * `g.unit("CatRegistration", registered, "bulk")`, which had no erasure.
   */
  const CatRegistration = g.lockGroup(
    "CatRegistration",
    registered,
    g.anyFirstInsert,
    g.bulk({ by: ["testPackage", "path"] }),
    g.kept,
  );

  const CatSectionMoment = named(
    "Every moment the registration's",
    g.relation(
      "CatSectionMoment",
      { ...section, at: g.transactionTime(g.timestamp), ends: g.bool, n: g.natural, w: g.natural },
      (r) => [r.path, r.section, r.testPackage, r.at],
    ),
  );
  const CatSectionRequest = named(
    "Registrations in turn",
    g.relationUnder(
      CatRegistration,
      "CatSectionRequest",
      {
        ...registered,
        at: g.transactionTime(g.timestamp),
        configuration: g.sha256,
        created: g.bool,
        engine,
      },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionRequestUsagedata = named(
    "Usage data and metadata as referenced",
    g.relationUnder(
      CatRegistration,
      "CatSectionRequestUsagedata",
      { ...registered, digest: g.sha256 },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionRequestMetadata = named(
    "Usage data and metadata as referenced",
    g.relationUnder(
      CatRegistration,
      "CatSectionRequestMetadata",
      { ...registered, digest: g.sha256 },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSection = named(
    "Section answers its request",
    g.relationUnder(
      CatRegistration,
      "CatSection",
      { ...registered, engine, identifier: catLuid },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionRead = named(
    "Read after registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionRead",
      { ...registered, at: g.transactionTime(g.timestamp), r: g.natural },
      (r) => [r.path, r.section, r.testPackage, r.n, r.r],
    ),
  );
  const CatSectionReadItem = named(
    "Read after registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionReadItem",
      { ...registered, item: QtiIdentifier, r: g.natural },
      (r) => [r.path, r.section, r.testPackage, r.n, r.r, r.item],
    ),
  );
  const CatSectionReadSection = named(
    "Read after registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionReadSection",
      { ...registered, configuration: g.sha256, r: g.natural },
      (r) => [r.path, r.section, r.testPackage, r.n, r.r],
    ),
  );
  const CatSectionReadUsagedata = named(
    "Read after registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionReadUsagedata",
      { ...registered, digest: g.sha256, r: g.natural },
      (r) => [r.path, r.section, r.testPackage, r.n, r.r],
    ),
  );
  const CatSectionReadMetadata = named(
    "Read after registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionReadMetadata",
      { ...registered, digest: g.sha256, r: g.natural },
      (r) => [r.path, r.section, r.testPackage, r.n, r.r],
    ),
  );
  const CatSectionEnd = named(
    "Registration ended once",
    g.relationUnder(
      CatRegistration,
      "CatSectionEnd",
      { ...registered, at: g.transactionTime(g.timestamp), by: CatSectionEndBy.one },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionIncident = named(
    "Incident of a registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionIncident",
      {
        ...registered,
        at: g.transactionTime(g.timestamp),
        i: g.natural,
        kind: CatIncidentKind.one,
        operation: CatOperation.one,
        status: g.bool,
      },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i],
    ),
  );
  const CatSectionIncidentStatus = named(
    "Incident of a registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionIncidentStatus",
      {
        ...registered,
        codeMajor: CodeMajor.one,
        i: g.natural,
        severity: Severity.one,
      },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i],
    ),
  );
  const CatSectionIncidentMinor = named(
    "Incident of a registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionIncidentMinor",
      { ...registered, field: anyText, i: g.natural, m: g.natural, value: CodeMinor.one },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i, r.m],
    ),
  );
  const CatSectionIncidentDescription = named(
    "Incident of a registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionIncidentDescription",
      { ...registered, i: g.natural, text: anyText },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i],
    ),
  );
  const CatSectionIncidentInvalid = named(
    "Incident of a registration",
    g.relationUnder(
      CatRegistration,
      "CatSectionIncidentInvalid",
      { ...registered, i: g.natural, rule: CatInvalidRule.one },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i],
    ),
  );

  const tables = {
    CatSection,
    CatSectionEnd,
    CatSectionIncident,
    CatSectionIncidentDescription,
    CatSectionIncidentInvalid,
    CatSectionIncidentMinor,
    CatSectionIncidentStatus,
    CatSectionMoment,
    CatSectionRead,
    CatSectionReadItem,
    CatSectionReadMetadata,
    CatSectionReadSection,
    CatSectionReadUsagedata,
    CatSectionRequest,
    CatSectionRequestMetadata,
    CatSectionRequestUsagedata,
  } as const;

  /**
   * An adaptive section's ref of one role, by its section.
   *
   * @param role - The ref's role.
   * @returns The side.
   */
  const refOf = (role: CatFileRole) =>
    g.on(
      g.select(AdaptiveRef, (a) => g.eq(a.role, AdaptiveRefRole.value[role])),
      (x) => [x.package, x.path, x.section],
    );

  /**
   * An incident of one kind, by its key.
   *
   * @param kind - The kind.
   * @returns The side.
   */
  const incidentOf = (kind: CatIncidentKindTerm) =>
    g.on(
      g.select(CatSectionIncident, (c) => g.eq(c.kind, CatIncidentKind.value[kind])),
      (x) => [x.testPackage, x.path, x.section, x.n, x.i],
    );

  /**
   * A section's writes that ended their registration, by registration and moment.
   */
  const endingWrites = g.select(CatSectionMoment, (m) => m.ends);

  /**
   * A section's writes that did not end their registration, by registration and moment.
   */
  const livingWrites = g.select(CatSectionMoment, (m) => g.not(m.ends));

  /**
   * A section's requests that `createSection` answered with a section, by registration.
   */
  const createdRequests = g.select(CatSectionRequest, (q) => q.created);

  /**
   * A section's requests that `createSection` answered with none, by registration.
   */
  const uncreatedRequests = g.select(CatSectionRequest, (q) => g.not(q.created));

  /**
   * A section's registrations that ended `failed`, by registration.
   */
  const failedEnds = g.select(CatSectionEnd, (e) => g.eq(e.by, CatSectionEndBy.value.failed));

  /**
   * A section's incidents that carry a status, by incident.
   */
  const statusIncidents = g.select(CatSectionIncident, (c) => c.status);

  /**
   * The section operations, a registration's incidents' (`catSectionOperationTerms`), first and
   * the rest, as `g.isIn` lists them.
   */
  const [firstSectionOperation, ...otherSectionOperations] = catSectionOperationTerms;

  const laws = [
    CatRegistration,
    named(
      "Every moment the registration's",
      g.key(
        "CatSectionMoment_key",
        g.hidden,
        g.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n, x.w]),
      ),
    ),
    named(
      "Every moment the registration's",
      g.tupleConstraint("Write_from_one", g.hidden, CatSectionMoment, (m) => g.ge(m.w, 1n)),
    ),
    named(
      "Every moment the registration's",
      g.inclusion(
        "CatSectionMoment_in_CatSectionRequest",
        g.hidden,
        g.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Every moment the registration's",
      g.inclusion(
        "CatSectionRequest_in_CatSectionMoment_where",
        g.hidden,
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(
          g.select(CatSectionMoment, (m) => g.eq(m.w, 1n)),
          (x) => [x.testPackage, x.path, x.section, x.n, x.at],
        ),
      ),
    ),
    named(
      "Every moment the registration's",
      g.inclusion(
        "CatSectionIncident_in_CatSectionMoment",
        g.hidden,
        g.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSectionMoment_where_in_livingWrites",
        g.hidden,
        g.on(
          g.select(CatSectionMoment, (m) => g.gt(m.w, 1n)),
          (x) => [x.testPackage, x.path, x.section, x.n, g.pred(x.w)],
        ),
        g.on(livingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.w]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSectionRead_testPackage_path_section_n_at_in_livingWrites",
        g.hidden,
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(livingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSectionEnd_testPackage_path_section_n_at_in_endingWrites",
        g.hidden,
        g.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(endingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "endingWrites_testPackage_path_section_n_in_CatSectionEnd",
        g.hidden,
        g.on(endingWrites, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registrations in turn",
      g.tupleConstraint("Registration_from_one", g.hidden, CatSectionRequest, (q) => g.ge(q.n, 1n)),
    ),
    named(
      "Registrations in turn",
      g.inclusion(
        "CatSectionRequest_where_in_CatSectionEnd",
        g.hidden,
        g.on(
          g.select(CatSectionRequest, (q) => g.gt(q.n, 1n)),
          (x) => [x.testPackage, x.path, x.section, g.pred(x.n)],
        ),
        g.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Engine of its ref",
      g.inclusion(
        "CatSectionRequest_in_CatSectionEngine",
        g.hidden,
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.engine]),
        g.on(CatSectionEngine, (x) => [x.package, x.path, x.section, x.engine]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestUsagedata_in_CatSectionRequest",
        g.hidden,
        g.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestMetadata_in_CatSectionRequest",
        g.hidden,
        g.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestUsagedata_in_usagedata",
        g.hidden,
        g.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section]),
        refOf("usagedata"),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestMetadata_testPackage_path_section_in_metadata",
        g.hidden,
        g.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section]),
        refOf("metadata"),
      ),
    ),
    named(
      "Section answers its request",
      g.inclusion(
        "CatSection_testPackage_path_section_n_engine_in_createdRequests",
        g.hidden,
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n, x.engine]),
        g.on(createdRequests, (x) => [x.testPackage, x.path, x.section, x.n, x.engine]),
      ),
    ),
    named(
      "Section answers its request",
      g.inclusion(
        "createdRequests_testPackage_path_section_n_in_CatSection",
        g.hidden,
        g.on(createdRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Section answers its request",
      g.inclusion(
        "uncreatedRequests_testPackage_path_section_n_in_failedEnds",
        g.hidden,
        g.on(uncreatedRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(failedEnds, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Section LUID unique",
      g.key(
        "CatSection_engine_identifier_key",
        g.hidden,
        g.on(CatSection, (x) => [x.engine, x.identifier]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionRead_testPackage_path_section_n_in_CatSection",
        g.hidden,
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Read after registration",
      g.tupleConstraint("Read_from_one", g.hidden, CatSectionRead, (r) => g.ge(r.r, 1n)),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionRead_where_in_CatSectionRead",
        g.hidden,
        g.on(
          g.select(CatSectionRead, (r) => g.gt(r.r, 1n)),
          (x) => [x.testPackage, x.path, x.section, x.n, g.pred(x.r)],
        ),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadItem_in_CatSectionRead",
        g.hidden,
        g.on(CatSectionReadItem, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadSection_in_CatSectionRead",
        g.hidden,
        g.on(CatSectionReadSection, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadUsagedata_in_CatSectionRead",
        g.hidden,
        g.on(CatSectionReadUsagedata, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadMetadata_in_CatSectionRead",
        g.hidden,
        g.on(CatSectionReadMetadata, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionRead_in_CatSectionReadSection",
        g.hidden,
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionReadSection, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Registration ended once",
      g.inclusion(
        "CatSectionEnd_testPackage_path_section_n_in_CatSectionRequest",
        g.hidden,
        g.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registration ended once",
      g.inclusion(
        "CatSectionEnd_where_testPackage_path_section_n_in_CatSection",
        g.hidden,
        g.on(
          g.select(CatSectionEnd, (e) =>
            g.isIn(e.by, [CatSectionEndBy.value.retired, CatSectionEndBy.value.unknown]),
          ),
          (x) => [x.testPackage, x.path, x.section, x.n],
        ),
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registration ended once",
      g.inclusion(
        "failedEnds_testPackage_path_section_n_in_uncreatedRequests",
        g.hidden,
        g.on(failedEnds, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(uncreatedRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Incident of a registration",
      g.inclusion(
        "CatSectionIncident_in_CatSectionRequest",
        g.hidden,
        g.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Incident of a registration",
      g.tupleConstraint("Incident_from_one", g.hidden, CatSectionIncident, (c) => g.ge(c.i, 1n)),
    ),
    named(
      "Incident of a registration",
      g.inclusion(
        "CatSectionIncident_where_in_CatSectionIncident",
        g.hidden,
        g.on(
          g.select(CatSectionIncident, (c) => g.gt(c.i, 1n)),
          (x) => [x.testPackage, x.path, x.section, x.n, g.pred(x.i)],
        ),
        g.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Incident of a registration",
      g.tupleConstraint("Incident_of_a_section_operation", g.hidden, CatSectionIncident, (c) =>
        g.isIn(c.operation, [
          CatOperation.value[firstSectionOperation],
          ...otherSectionOperations.map((t) => CatOperation.value[t]),
        ]),
      ),
    ),
    named(
      "Incident of a registration",
      g.inclusion(
        "CatSectionIncidentInvalid_in_CatSectionIncident",
        g.hidden,
        g.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Incident of a registration",
      g.tupleConstraint("Minor_from_one", g.hidden, CatSectionIncidentMinor, (c) => g.ge(c.m, 1n)),
    ),
    named(
      "Incident of a registration",
      g.inclusion(
        "CatSectionIncidentMinor_where_in_CatSectionIncidentMinor",
        g.hidden,
        g.on(
          g.select(CatSectionIncidentMinor, (c) => g.gt(c.m, 1n)),
          (x) => [x.testPackage, x.path, x.section, x.n, x.i, g.pred(x.m)],
        ),
        g.on(CatSectionIncidentMinor, (x) => [x.testPackage, x.path, x.section, x.n, x.i, x.m]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentStatus_in_statusIncidents",
        g.hidden,
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(statusIncidents, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "statusIncidents_in_CatSectionIncidentStatus",
        g.hidden,
        g.on(statusIncidents, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentInvalid_where_in_CatSectionIncident_where",
        g.hidden,
        g.on(
          g.select(CatSectionIncidentInvalid, (v) => g.eq(v.rule, CatInvalidRule.value.statusTerm)),
          (x) => [x.testPackage, x.path, x.section, x.n, x.i],
        ),
        g.on(
          g.select(CatSectionIncident, (c) => g.not(c.status)),
          (x) => [x.testPackage, x.path, x.section, x.n, x.i],
        ),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentMinor_in_CatSectionIncidentStatus",
        g.hidden,
        g.on(CatSectionIncidentMinor, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentDescription_in_CatSectionIncidentStatus",
        g.hidden,
        g.on(CatSectionIncidentDescription, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentInvalid_where_in_CatSectionIncidentStatus",
        g.hidden,
        g.on(
          g.select(CatSectionIncidentInvalid, (v) => g.ne(v.rule, CatInvalidRule.value.statusTerm)),
          (x) => [x.testPackage, x.path, x.section, x.n, x.i],
        ),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "warning_in_CatSectionIncidentStatus_where",
        g.hidden,
        incidentOf("warning"),
        g.on(
          g.select(CatSectionIncidentStatus, (s) =>
            g.and(
              g.eq(s.codeMajor, CodeMajor.value.success),
              g.eq(s.severity, Severity.value.warning),
            ),
          ),
          (x) => [x.testPackage, x.path, x.section, x.n, x.i],
        ),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "failure_in_CatSectionIncidentStatus_where",
        g.hidden,
        incidentOf("failure"),
        g.on(
          g.select(CatSectionIncidentStatus, (s) =>
            g.and(
              g.isIn(s.codeMajor, [CodeMajor.value.failure, CodeMajor.value.unsupported]),
              g.isIn(s.severity, [Severity.value.status, Severity.value.error]),
            ),
          ),
          (x) => [x.testPackage, x.path, x.section, x.n, x.i],
        ),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "invalid_in_CatSectionIncidentInvalid",
        g.hidden,
        incidentOf("invalid"),
        g.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentInvalid_in_invalid",
        g.hidden,
        g.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        incidentOf("invalid"),
      ),
    ),
  ] as const;

  return { laws, tables } as const;
};
