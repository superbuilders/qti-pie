import * as gSchema from "@bjornpagen/grizzle/schema";
import { named } from "#ledger/laws.schema.ts"
import { AdaptiveRefRole } from "@qti-pie/qti/qti/rosters.schema.ts"
import type { LedgerLevel, AnyLearnerBinding } from "#ledger/ledger.schema.ts"
import type { Declaration } from "@qti-pie/qti/level.schema.ts"
import { QtiIdentifier, identifierBytes } from "@qti-pie/qti/qti/limits.schema.ts"
import { CatIncidentKind, CatInvalidRule, CatOperation, CatSectionEndBy, CodeMajor, CodeMinor, Severity } from "#ledger/cat/rosters.schema.ts"
import type { CatIncidentKindTerm } from "#ledger/cat/rosters.schema.ts";
import { catSectionOperationTerms } from "#ledger/cat/seam.schema.ts"
import { anyText } from "#ledger/keys.schema.ts"
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts"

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
export const catRegistrationViewsOf = <const Root extends string, const Learner extends AnyLearnerBinding>(ledger: LedgerLevel<Root, Learner>) => {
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
  const CatReadItemless = gSchema.derivedRelation(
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
    gSchema.derivedRelation(name, (r) => {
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
  const strayReads = gSchema.query("strayReads", ledger.layer).rule((r) => {
    const { item, n, path, r: read, section, testPackage } = r.vars({ stray: CatSectionReadItem }).stray;

    return r
      .atom(CatSectionReadItem, { item, n, path, r: read, section, testPackage })
      .select(r.antijoin(AdaptivePoolItem, { item, package: testPackage, path, section }))
      .project({ n, path, r: read, section, testPackage });
  });

  /**
   * Each read that left out an item of its section's pool.
   */
  const missingReads = gSchema.query("missingReads", ledger.layer).rule((r) => {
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
  const agreeingReads = gSchema.query("agreeingReads", ledger.layer).rule((r) => {
    const { n, path, r: read, section, testPackage } = r.vars({ agreeing: CatSectionRead }).agreeing;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .select(
        gSchema.and(r.antijoin(strayReads.bind({}), { n, path, r: read, section, testPackage }),
        r.antijoin(missingReads.bind({}), { n, path, r: read, section, testPackage })),
      )
      .project({ n, path, r: read, section, testPackage });
  });
  const CatPoolAgreement = gSchema.derivedRelation("CatPoolAgreement", (r) => { const source = agreeingReads.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { n: row.n, path: row.path, r: row.r, section: row.section, testPackage: row.testPackage }).project({ n: row.n, path: row.path, r: row.r, section: row.section, testPackage: row.testPackage }) });

  /**
   * Each registration's latest read, by its number.
   */
  const latestReads = gSchema.query("latestReads", ledger.layer).rule((r) => {
    const { n, path, r: read, section, testPackage } = r.vars({ latest: CatSectionRead }).latest;

    return r
      .atom(CatSectionRead, { n, path, r: read, section, testPackage })
      .project({ n, path, r: r.max(read), section, testPackage });
  });

  const CatSectionUsable = gSchema.derivedRelation(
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
      gSchema.tupleConstraint("Read_holds_an_item", gSchema.hidden, CatReadItemless, (a) => gSchema.lt(a.n, a.n)),
    ),
    named(
      "Usage data and metadata as referenced",
      gSchema.inclusion(
        "CatUsagedataOwed_in_CatSectionRequestUsagedata", gSchema.hidden, gSchema.on(CatUsagedataOwed, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      gSchema.inclusion(
        "CatMetadataOwed_in_CatSectionRequestMetadata", gSchema.hidden, gSchema.on(CatMetadataOwed, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
  ] as const;

  /** Every query built here, for the level to carry up to the module that exports it (descOf reaches none other). */
  const declarations: ReadonlyArray<Declaration> = [strayReads, missingReads, agreeingReads, latestReads];

  return { declarations, laws, relations } as const;
};

/**
 * An engine's LUID (IM §7.2.2), a section's or a session's identifier as text: non-empty and at
 * most {@link identifierBytes} UTF-8 bytes, the bound of every key text the ledger holds, which the
 * answer's check holds before any row is written (`#ledger/cat/validate.ts` `luidForm`).
 */
export const catLuid = named("LUID bound", gSchema.str.matchingWithin(gSchema.regexDotAll("^.+$"), identifierBytes));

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
    section: gSchema.natural,
    testPackage: Package.heading.package,
  } as const;
  const registered = { ...section, n: gSchema.natural } as const;
  const engine = CatEngine.one;

  /**
   * The registration, the key every relation keyed by a registration sits under (all but
   * `CatSectionMoment`, keyed by its section): bulk, as a call may write many registrations at once
   * and atomically; its first insert at a key not its only one, a registration's later reads, ends
   * and incidents inserted there after it; and its rows kept, none erased. Each is v1's unsealed
   * `g.unit("CatRegistration", registered, "bulk")`, which had no erasure.
   */
  const CatRegistration = gSchema.lockGroup("CatRegistration", registered, gSchema.anyFirstInsert, gSchema.bulk, gSchema.kept);

  const CatSectionMoment = named(
    "Every moment the registration's",
    gSchema.relation(
      "CatSectionMoment",
      { ...section, at: gSchema.transactionTime, ends: gSchema.bool, n: gSchema.natural, w: gSchema.natural },
      (r) => [r.path, r.section, r.testPackage, r.at],
    ),
  );
  const CatSectionRequest = named(
    "Registrations in turn",
    gSchema.relationUnder(CatRegistration, 
      "CatSectionRequest",
      { ...registered, at: gSchema.transactionTime, configuration: gSchema.sha256, created: gSchema.bool, engine },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionRequestUsagedata = named(
    "Usage data and metadata as referenced",
    gSchema.relationUnder(CatRegistration, "CatSectionRequestUsagedata", { ...registered, digest: gSchema.sha256 }, (r) => [r.path, r.section, r.testPackage, r.n]),
  );
  const CatSectionRequestMetadata = named(
    "Usage data and metadata as referenced",
    gSchema.relationUnder(CatRegistration, "CatSectionRequestMetadata", { ...registered, digest: gSchema.sha256 }, (r) => [r.path, r.section, r.testPackage, r.n]),
  );
  const CatSection = named(
    "Section answers its request",
    gSchema.relationUnder(CatRegistration, "CatSection", { ...registered, engine, identifier: catLuid }, (r) => [r.path, r.section, r.testPackage, r.n]),
  );
  const CatSectionRead = named(
    "Read after registration",
    gSchema.relationUnder(CatRegistration, "CatSectionRead", { ...registered, at: gSchema.transactionTime, r: gSchema.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionReadItem = named(
    "Read after registration",
    gSchema.relationUnder(CatRegistration, "CatSectionReadItem", { ...registered, item: QtiIdentifier, r: gSchema.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r, r.item]),
  );
  const CatSectionReadSection = named(
    "Read after registration",
    gSchema.relationUnder(CatRegistration, "CatSectionReadSection", { ...registered, configuration: gSchema.sha256, r: gSchema.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionReadUsagedata = named(
    "Read after registration",
    gSchema.relationUnder(CatRegistration, "CatSectionReadUsagedata", { ...registered, digest: gSchema.sha256, r: gSchema.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionReadMetadata = named(
    "Read after registration",
    gSchema.relationUnder(CatRegistration, "CatSectionReadMetadata", { ...registered, digest: gSchema.sha256, r: gSchema.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionEnd = named(
    "Registration ended once",
    gSchema.relationUnder(CatRegistration, 
      "CatSectionEnd",
      { ...registered, at: gSchema.transactionTime, by: CatSectionEndBy.one },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionIncident = named(
    "Incident of a registration",
    gSchema.relationUnder(CatRegistration, 
      "CatSectionIncident",
      {
        ...registered,
        at: gSchema.transactionTime,
        i: gSchema.natural,
        kind: CatIncidentKind.one,
        operation: CatOperation.one,
        status: gSchema.bool,
      },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i],
    ),
  );
  const CatSectionIncidentStatus = named(
    "Incident of a registration",
    gSchema.relationUnder(CatRegistration, 
      "CatSectionIncidentStatus",
      {
        ...registered,
        codeMajor: CodeMajor.one,
        i: gSchema.natural,
        severity: Severity.one,
      },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i],
    ),
  );
  const CatSectionIncidentMinor = named(
    "Incident of a registration",
    gSchema.relationUnder(CatRegistration, 
      "CatSectionIncidentMinor",
      { ...registered, field: anyText, i: gSchema.natural, m: gSchema.natural, value: CodeMinor.one },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i, r.m],
    ),
  );
  const CatSectionIncidentDescription = named(
    "Incident of a registration",
    gSchema.relationUnder(CatRegistration, "CatSectionIncidentDescription", { ...registered, i: gSchema.natural, text: anyText }, (r) => [r.path, r.section, r.testPackage, r.n, r.i]),
  );
  const CatSectionIncidentInvalid = named(
    "Incident of a registration",
    gSchema.relationUnder(CatRegistration, 
      "CatSectionIncidentInvalid",
      { ...registered, i: gSchema.natural, rule: CatInvalidRule.one },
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
    gSchema.on(
      gSchema.select(AdaptiveRef, (a) => gSchema.eq(a.role, AdaptiveRefRole.value[role])), (x) => [x.package, x.path, x.section]);

  /**
   * An incident of one kind, by its key.
   *
   * @param kind - The kind.
   * @returns The side.
   */
  const incidentOf = (kind: CatIncidentKindTerm) =>
    gSchema.on(
      gSchema.select(CatSectionIncident, (c) => gSchema.eq(c.kind, CatIncidentKind.value[kind])), (x) => [x.testPackage, x.path, x.section, x.n, x.i]);

  /**
   * A section's writes that ended their registration, by registration and moment.
   */
  const endingWrites = gSchema.select(CatSectionMoment, (m) => m.ends);

  /**
   * A section's writes that did not end their registration, by registration and moment.
   */
  const livingWrites = gSchema.select(CatSectionMoment, (m) => gSchema.not(m.ends));

  /**
   * A section's requests that `createSection` answered with a section, by registration.
   */
  const createdRequests = gSchema.select(CatSectionRequest, (q) => q.created);

  /**
   * A section's requests that `createSection` answered with none, by registration.
   */
  const uncreatedRequests = gSchema.select(CatSectionRequest, (q) => gSchema.not(q.created));

  /**
   * A section's registrations that ended `failed`, by registration.
   */
  const failedEnds = gSchema.select(CatSectionEnd, (e) => gSchema.eq(e.by, CatSectionEndBy.value.failed));

  /**
   * A section's incidents that carry a status, by incident.
   */
  const statusIncidents = gSchema.select(CatSectionIncident, (c) => c.status);

  /**
   * The section operations, a registration's incidents' (`catSectionOperationTerms`), first and
   * the rest, as `g.isIn` lists them.
   */
  const [firstSectionOperation, ...otherSectionOperations] = catSectionOperationTerms;

  const laws = [
    CatRegistration,
    named(
      "Every moment the registration's",
      gSchema.key("CatSectionMoment_key", gSchema.hidden, gSchema.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n, x.w])),
    ),
    named(
      "Every moment the registration's",
      gSchema.tupleConstraint("Write_from_one", gSchema.hidden, CatSectionMoment, (m) => gSchema.ge(m.w, 1n)),
    ),
    named(
      "Every moment the registration's",
      gSchema.inclusion(
        "CatSectionMoment_in_CatSectionRequest", gSchema.hidden, gSchema.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Every moment the registration's",
      gSchema.inclusion(
        "CatSectionRequest_in_CatSectionMoment_where", gSchema.hidden, gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        gSchema.on(
          gSchema.select(CatSectionMoment, (m) => gSchema.eq(m.w, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Every moment the registration's",
      gSchema.inclusion(
        "CatSectionIncident_in_CatSectionMoment", gSchema.hidden, gSchema.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        gSchema.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      gSchema.inclusion(
        "CatSectionMoment_where_in_livingWrites", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionMoment, (m) => gSchema.gt(m.w, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, gSchema.pred(x.w)]),
        gSchema.on(livingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.w]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      gSchema.inclusion(
        "CatSectionRead_testPackage_path_section_n_at_in_livingWrites", gSchema.hidden, gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        gSchema.on(livingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      gSchema.inclusion(
        "CatSectionEnd_testPackage_path_section_n_at_in_endingWrites", gSchema.hidden, gSchema.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        gSchema.on(endingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      gSchema.inclusion(
        "endingWrites_testPackage_path_section_n_in_CatSectionEnd", gSchema.hidden, gSchema.on(endingWrites, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registrations in turn",
      gSchema.tupleConstraint("Registration_from_one", gSchema.hidden, CatSectionRequest, (q) => gSchema.ge(q.n, 1n)),
    ),
    named(
      "Registrations in turn",
      gSchema.inclusion(
        "CatSectionRequest_where_in_CatSectionEnd", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionRequest, (q) => gSchema.gt(q.n, 1n)), (x) => [x.testPackage, x.path, x.section, gSchema.pred(x.n)]),
        gSchema.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Engine of its ref",
      gSchema.inclusion(
        "CatSectionRequest_in_CatSectionEngine", gSchema.hidden, gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.engine]),
        gSchema.on(CatSectionEngine, (x) => [x.package, x.path, x.section, x.engine]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      gSchema.inclusion(
        "CatSectionRequestUsagedata_in_CatSectionRequest", gSchema.hidden, gSchema.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      gSchema.inclusion(
        "CatSectionRequestMetadata_in_CatSectionRequest", gSchema.hidden, gSchema.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      gSchema.inclusion(
        "CatSectionRequestUsagedata_in_usagedata", gSchema.hidden, gSchema.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section]),
        refOf("usagedata"),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      gSchema.inclusion(
        "CatSectionRequestMetadata_testPackage_path_section_in_metadata", gSchema.hidden, gSchema.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section]),
        refOf("metadata"),
      ),
    ),
    named(
      "Section answers its request",
      gSchema.inclusion(
        "CatSection_testPackage_path_section_n_engine_in_createdRequests", gSchema.hidden, gSchema.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n, x.engine]),
        gSchema.on(createdRequests, (x) => [x.testPackage, x.path, x.section, x.n, x.engine]),
      ),
    ),
    named(
      "Section answers its request",
      gSchema.inclusion(
        "createdRequests_testPackage_path_section_n_in_CatSection", gSchema.hidden, gSchema.on(createdRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Section answers its request",
      gSchema.inclusion(
        "uncreatedRequests_testPackage_path_section_n_in_failedEnds", gSchema.hidden, gSchema.on(uncreatedRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(failedEnds, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named("Section LUID unique", gSchema.key("CatSection_engine_identifier_key", gSchema.hidden, gSchema.on(CatSection, (x) => [x.engine, x.identifier]))),
    named(
      "Read after registration",
      gSchema.inclusion(
        "CatSectionRead_testPackage_path_section_n_in_CatSection", gSchema.hidden, gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Read after registration",
      gSchema.tupleConstraint("Read_from_one", gSchema.hidden, CatSectionRead, (r) => gSchema.ge(r.r, 1n)),
    ),
    named(
      "Read after registration",
      gSchema.inclusion(
        "CatSectionRead_where_in_CatSectionRead", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionRead, (r) => gSchema.gt(r.r, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, gSchema.pred(x.r)]),
        gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      gSchema.inclusion(
        "CatSectionReadItem_in_CatSectionRead", gSchema.hidden, gSchema.on(CatSectionReadItem, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      gSchema.inclusion(
        "CatSectionReadSection_in_CatSectionRead", gSchema.hidden, gSchema.on(CatSectionReadSection, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      gSchema.inclusion(
        "CatSectionReadUsagedata_in_CatSectionRead", gSchema.hidden, gSchema.on(CatSectionReadUsagedata, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      gSchema.inclusion(
        "CatSectionReadMetadata_in_CatSectionRead", gSchema.hidden, gSchema.on(CatSectionReadMetadata, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      gSchema.inclusion(
        "CatSectionRead_in_CatSectionReadSection", gSchema.hidden, gSchema.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        gSchema.on(CatSectionReadSection, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Registration ended once",
      gSchema.inclusion(
        "CatSectionEnd_testPackage_path_section_n_in_CatSectionRequest", gSchema.hidden, gSchema.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registration ended once",
      gSchema.inclusion(
        "CatSectionEnd_where_testPackage_path_section_n_in_CatSection", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionEnd, (e) => gSchema.isIn(e.by, CatSectionEndBy.value.retired, CatSectionEndBy.value.unknown)), (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registration ended once",
      gSchema.inclusion(
        "failedEnds_testPackage_path_section_n_in_uncreatedRequests", gSchema.hidden, gSchema.on(failedEnds, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(uncreatedRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Incident of a registration",
      gSchema.inclusion(
        "CatSectionIncident_in_CatSectionRequest", gSchema.hidden, gSchema.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n]),
        gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Incident of a registration",
      gSchema.tupleConstraint("Incident_from_one", gSchema.hidden, CatSectionIncident, (c) => gSchema.ge(c.i, 1n)),
    ),
    named(
      "Incident of a registration",
      gSchema.inclusion(
        "CatSectionIncident_where_in_CatSectionIncident", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionIncident, (c) => gSchema.gt(c.i, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, gSchema.pred(x.i)]),
        gSchema.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Incident of a registration",
      gSchema.tupleConstraint("Incident_of_a_section_operation", gSchema.hidden, CatSectionIncident, (c) =>
        gSchema.isIn(
          c.operation,
          CatOperation.value[firstSectionOperation],
          ...otherSectionOperations.map((t) => CatOperation.value[t]),
        ),
      ),
    ),
    named(
      "Incident of a registration",
      gSchema.inclusion(
        "CatSectionIncidentInvalid_in_CatSectionIncident", gSchema.hidden, gSchema.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        gSchema.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Incident of a registration",
      gSchema.tupleConstraint("Minor_from_one", gSchema.hidden, CatSectionIncidentMinor, (c) => gSchema.ge(c.m, 1n)),
    ),
    named(
      "Incident of a registration",
      gSchema.inclusion(
        "CatSectionIncidentMinor_where_in_CatSectionIncidentMinor", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionIncidentMinor, (c) => gSchema.gt(c.m, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, x.i, gSchema.pred(x.m)]),
        gSchema.on(CatSectionIncidentMinor, (x) => [x.testPackage, x.path, x.section, x.n, x.i, x.m]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSectionIncidentStatus_in_statusIncidents", gSchema.hidden, gSchema.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        gSchema.on(statusIncidents, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "statusIncidents_in_CatSectionIncidentStatus", gSchema.hidden, gSchema.on(statusIncidents, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        gSchema.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSectionIncidentInvalid_where_in_CatSectionIncident_where", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionIncidentInvalid, (v) => gSchema.eq(v.rule, CatInvalidRule.value.statusTerm)), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        gSchema.on(
          gSchema.select(CatSectionIncident, (c) => gSchema.not(c.status)), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSectionIncidentMinor_in_CatSectionIncidentStatus", gSchema.hidden, gSchema.on(CatSectionIncidentMinor, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        gSchema.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSectionIncidentDescription_in_CatSectionIncidentStatus", gSchema.hidden, gSchema.on(CatSectionIncidentDescription, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        gSchema.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSectionIncidentInvalid_where_in_CatSectionIncidentStatus", gSchema.hidden, gSchema.on(
          gSchema.select(CatSectionIncidentInvalid, (v) => gSchema.ne(v.rule, CatInvalidRule.value.statusTerm)), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        gSchema.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "warning_in_CatSectionIncidentStatus_where", gSchema.hidden, incidentOf("warning"),
        gSchema.on(
          gSchema.select(CatSectionIncidentStatus, (s) =>
            gSchema.and(gSchema.eq(s.codeMajor, CodeMajor.value.success), gSchema.eq(s.severity, Severity.value.warning)),
          ), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "failure_in_CatSectionIncidentStatus_where", gSchema.hidden, incidentOf("failure"),
        gSchema.on(
          gSchema.select(CatSectionIncidentStatus, (s) =>
            gSchema.and(
              gSchema.isIn(s.codeMajor, CodeMajor.value.failure, CodeMajor.value.unsupported),
              gSchema.isIn(s.severity, Severity.value.status, Severity.value.error),
            ),
          ), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "invalid_in_CatSectionIncidentInvalid", gSchema.hidden, incidentOf("invalid"),
        gSchema.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSectionIncidentInvalid_in_invalid", gSchema.hidden, gSchema.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        incidentOf("invalid"),
      ),
    ),
  ] as const;

  return { laws, tables } as const;
};
