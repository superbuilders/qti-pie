/**
 * CAT 1.0's registrations (docs/cat/resources.md, "ledger: registrations"): one `createSection` of
 * one adaptive section of a delivered test, and what follows from it, keyed `(path, section,
 * testPackage, n)`, `n` counting the section's registrations from 1 (reading
 * `cat-registration`): the test document's path, the section's place in it and the test's package
 * lead, in that order.
 *
 * - **CatSectionMoment** `(path, section, testPackage, at) → n, w, ends`: the registration's clock,
 *   its section's own: every write of a section's registrations stamps one moment above every
 *   moment the section holds, the write `w` of registration `n`, numbered from 1 with no gap, and
 *   whether it ended the registration; every `at` below is one of its registration's moments
 *   ("Every moment the registration's"), a reference to it.
 * - **CatSectionRequest** `(…, n) → at, engine, configuration, created`: the claim, the engine called
 *   (its roster name, the one its section's engine ref names, "Engine of its ref"), the SHA-256 of
 *   the `sectionConfiguration` sent, its Base64 text (reading `cat-config-files`), and whether
 *   `createSection` answered a section ("Section answers its request"); with
 *   **CatSectionRequestUsagedata** and **CatSectionRequestMetadata** `(…, n) → digest`, the digests
 *   of the `qtiUsagedata` and `qtiMetadata` sent, each where the section references one.
 * - **CatSection** `(…, n) → engine, identifier`: `createSection` succeeded, the engine's
 *   `sectionIdentifier` as text (reading `cat-luid`).
 * - **CatSectionRead** `(…, n, r) → at`: the registration's `r`-th `getSection` that succeeded and
 *   was valid, with **CatSectionReadItem** `(…, r, item)`, each item identifier it returned, and
 *   **CatSectionReadSection**, **CatSectionReadUsagedata** and **CatSectionReadMetadata**, the
 *   digests of the `Section` it returned, recorded and never compared (reading
 *   `cat-get-section-section`).
 * - **CatSectionEnd** `(…, n) → at, by`: the registration ended, by `CatSectionEndBy`.
 * - **CatSectionIncident** `(…, n, i) → at, operation, kind, status`: the registration's `i`-th
 *   incident, whether it carries a status, and with its status, code minor fields, description and
 *   broken rule where it has them (reading `cat-status`).
 *
 * The engine is called in process, a pure synchronous function, inside the write that records its
 * answer (docs/cat/engine-seam.md, "The writes of a call"): a call's claim, the call and its answer
 * are one write, committed together or not at all, so no claim stands unanswered, and a section
 * answered by `createSection` is read by `getSection` in the same write, at the same instant.
 *
 * A registration is a bulk unit, `CatRegistration` `(testPackage, path, section, n)`, every
 * relation keyed by it a member (docs/cat/open-questions.md, the first, decided (a), amended for
 * grizzle's F-BORROW): a session's engine-calling write (`catOpen`, `catStart`, `catAnswerGraded`,
 * `catEndPartGraded`) reads the end of each registration it calls under a negation, at keys its
 * step's rows name, and one write may call several, since a session that ends enters the next
 * adaptive section, and one whose entry fails moves past it to the one after (`#ledger/cat-step.ts`
 * `enter`, `movePast`), so their number is the test's, not a constant. A bulk unit keeps a borrow
 * at each of those keys, shared, and escalates to the whole unit only past grizzle's budget; the
 * registration's own write (`catRecord`) borrows its keys exclusively, so a section's reads by
 * `verifySection` and its end by `retireSection` wait for, and hold off, the claims on that
 * registration alone. `CatSectionMoment`, keyed by the section and its instant, is no member. The
 * laws of their turns and their times are keys and containments, none a trigger's. Their writes are
 * serialized by their section's clock's head: `CatSectionMoment` sits in no unit, so its scope is
 * its child, the section, whose one head row every write of the section's registrations takes when
 * it stamps its moment and holds until it commits, so its moments rise in commit order, one to a
 * write (grizzle's docs/reads-and-writes.md, "Instants"), and no write of another section or of a
 * learner waits on them. The order the laws of time ask is then held by keys: a moment names its
 * registration and its write, `(n, w)` a key of it, and a write after the first references its
 * registration's write before it, which did not end it; a request is at its registration's first
 * write, a read at a write that did not end it, an end at the write that did, and an incident at a
 * write of its own registration. A write that references another write's row commits after it, and
 * so, the head held from stamp to commit, is stamped above it: a registration's moments rise with
 * `w`, its reads are after its request and before its end, its incidents by its end, and the next
 * registration's request, which references its end ("Registrations in turn"), after its end
 * (docs/cat/laws.md, "Registrations").
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { Sha256 } from "@bjornpagen/grizzle/run";
import { QtiIdentifier, identifierBytes } from "@qti-pie/qti/qti/limits.ts";
import { Effect, Schema } from "effect";
import { Base64 } from "effect/encoding";
import {
  CatIncidentKind,
  CatInvalidRule,
  CatOperation,
  CatSectionEndBy,
  CodeMajor,
  CodeMinor,
  Severity,
} from "#ledger/cat/rosters.ts";
import type { CatIncidentKindTerm, CatSectionEndByTerm } from "#ledger/cat/rosters.ts";
import { CatEngines, catSectionOperationTerms } from "#ledger/cat/seam.ts"
import type {
  CatEngine,
  CatSectionOperationTerm,
  GetSectionOut,
  Section,
  SectionMetadata,
} from "#ledger/cat/seam.ts";
import { qtiMetadataJson } from "#ledger/cat/json.ts";
import type { CatJson } from "#ledger/cat/json.ts";
import { checkEndSection, checkGetSection, draftCreateSection } from "#ledger/cat/validate.ts";
import type { CheckedIncident } from "#ledger/cat/validate.ts";
import { anyText } from "#ledger/keys.ts";
import { AdaptiveRefRole } from "@qti-pie/qti/qti/rosters.ts";
import { named } from "#ledger/laws.ts";
import type { LedgerLevel } from "#ledger/ledger.schema.ts";
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";

export * from "./registrations.schema.ts"

/**
 * An engine's LUID (IM §7.2.2), a section's or a session's identifier as text: non-empty and at
 * most {@link identifierBytes} UTF-8 bytes, the bound of every key text the ledger holds, which the
 * answer's check holds before any row is written (`#ledger/cat/validate.ts` `luidForm`).
 */
export const catLuid = named("LUID bound", g.str.matchingWithin(g.regexDotAll("^.+$"), identifierBytes));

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
  const { AdaptiveRef, CatEngine, CatSectionEngine, Document, Package } = qti.relations;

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
   * and atomically; its first insert at a key not its only one, a registration's later reads, ends
   * and incidents inserted there after it; and its rows kept, none erased. Each is v1's unsealed
   * `g.unit("CatRegistration", registered, "bulk")`, which had no erasure.
   */
  const CatRegistration = g.lockGroup("CatRegistration", registered, g.anyFirstInsert, g.bulk, g.kept);

  const CatSectionMoment = named(
    "Every moment the registration's",
    g.relation(
      "CatSectionMoment",
      { ...section, at: g.transactionTime, ends: g.bool, n: g.natural, w: g.natural },
      (r) => [r.path, r.section, r.testPackage, r.at],
    ),
  );
  const CatSectionRequest = named(
    "Registrations in turn",
    g.relationUnder(CatRegistration, 
      "CatSectionRequest",
      { ...registered, at: g.transactionTime, configuration: g.sha256, created: g.bool, engine },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionRequestUsagedata = named(
    "Usage data and metadata as referenced",
    g.relationUnder(CatRegistration, "CatSectionRequestUsagedata", { ...registered, digest: g.sha256 }, (r) => [r.path, r.section, r.testPackage, r.n]),
  );
  const CatSectionRequestMetadata = named(
    "Usage data and metadata as referenced",
    g.relationUnder(CatRegistration, "CatSectionRequestMetadata", { ...registered, digest: g.sha256 }, (r) => [r.path, r.section, r.testPackage, r.n]),
  );
  const CatSection = named(
    "Section answers its request",
    g.relationUnder(CatRegistration, "CatSection", { ...registered, engine, identifier: catLuid }, (r) => [r.path, r.section, r.testPackage, r.n]),
  );
  const CatSectionRead = named(
    "Read after registration",
    g.relationUnder(CatRegistration, "CatSectionRead", { ...registered, at: g.transactionTime, r: g.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionReadItem = named(
    "Read after registration",
    g.relationUnder(CatRegistration, "CatSectionReadItem", { ...registered, item: QtiIdentifier, r: g.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r, r.item]),
  );
  const CatSectionReadSection = named(
    "Read after registration",
    g.relationUnder(CatRegistration, "CatSectionReadSection", { ...registered, configuration: g.sha256, r: g.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionReadUsagedata = named(
    "Read after registration",
    g.relationUnder(CatRegistration, "CatSectionReadUsagedata", { ...registered, digest: g.sha256, r: g.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionReadMetadata = named(
    "Read after registration",
    g.relationUnder(CatRegistration, "CatSectionReadMetadata", { ...registered, digest: g.sha256, r: g.natural }, (r) => [r.path, r.section, r.testPackage, r.n, r.r]),
  );
  const CatSectionEnd = named(
    "Registration ended once",
    g.relationUnder(CatRegistration, 
      "CatSectionEnd",
      { ...registered, at: g.transactionTime, by: CatSectionEndBy.one },
      (r) => [r.path, r.section, r.testPackage, r.n],
    ),
  );
  const CatSectionIncident = named(
    "Incident of a registration",
    g.relationUnder(CatRegistration, 
      "CatSectionIncident",
      {
        ...registered,
        at: g.transactionTime,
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
    g.relationUnder(CatRegistration, 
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
    g.relationUnder(CatRegistration, 
      "CatSectionIncidentMinor",
      { ...registered, field: anyText, i: g.natural, m: g.natural, value: CodeMinor.one },
      (r) => [r.path, r.section, r.testPackage, r.n, r.i, r.m],
    ),
  );
  const CatSectionIncidentDescription = named(
    "Incident of a registration",
    g.relationUnder(CatRegistration, "CatSectionIncidentDescription", { ...registered, i: g.natural, text: anyText }, (r) => [r.path, r.section, r.testPackage, r.n, r.i]),
  );
  const CatSectionIncidentInvalid = named(
    "Incident of a registration",
    g.relationUnder(CatRegistration, 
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
      g.select(AdaptiveRef, (a) => g.eq(a.role, AdaptiveRefRole.value[role])), (x) => [x.package, x.path, x.section]);

  /**
   * An incident of one kind, by its key.
   *
   * @param kind - The kind.
   * @returns The side.
   */
  const incidentOf = (kind: CatIncidentKindTerm) =>
    g.on(
      g.select(CatSectionIncident, (c) => g.eq(c.kind, CatIncidentKind.value[kind])), (x) => [x.testPackage, x.path, x.section, x.n, x.i]);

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
      g.key("CatSectionMoment_testPackage_path_section_n_w_key", g.hidden, g.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n, x.w])),
    ),
    named(
      "Every moment the registration's",
      g.tupleConstraint("Write_from_one", g.hidden, CatSectionMoment, (m) => g.ge(m.w, 1n)),
    ),
    named(
      "Every moment the registration's",
      g.inclusion(
        "CatSectionMoment_testPackage_path_section_n_in_CatSectionRequest_testPackage_path_section_n", g.hidden, g.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Every moment the registration's",
      g.inclusion(
        "CatSectionRequest_testPackage_path_section_n_at_in_CatSectionMoment_where_testPackage_path_section_n_at", g.hidden, g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(
          g.select(CatSectionMoment, (m) => g.eq(m.w, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Every moment the registration's",
      g.inclusion(
        "CatSectionIncident_testPackage_path_section_n_at_in_CatSectionMoment_testPackage_path_section_n_at", g.hidden, g.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(CatSectionMoment, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSectionMoment_where_testPackage_path_section_n_pred_w_in_livingWrites_testPackage_path_section_n_w", g.hidden, g.on(
          g.select(CatSectionMoment, (m) => g.gt(m.w, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, g.pred(x.w)]),
        g.on(livingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.w]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSectionRead_testPackage_path_section_n_at_in_livingWrites_testPackage_path_section_n_at", g.hidden, g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(livingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSectionEnd_testPackage_path_section_n_at_in_endingWrites_testPackage_path_section_n_at", g.hidden, g.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
        g.on(endingWrites, (x) => [x.testPackage, x.path, x.section, x.n, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "endingWrites_testPackage_path_section_n_in_CatSectionEnd_testPackage_path_section_n", g.hidden, g.on(endingWrites, (x) => [x.testPackage, x.path, x.section, x.n]),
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
        "CatSectionRequest_where_testPackage_path_section_pred_n_in_CatSectionEnd_testPackage_path_section_n", g.hidden, g.on(
          g.select(CatSectionRequest, (q) => g.gt(q.n, 1n)), (x) => [x.testPackage, x.path, x.section, g.pred(x.n)]),
        g.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Engine of its ref",
      g.inclusion(
        "CatSectionRequest_testPackage_path_section_engine_in_CatSectionEngine_package_path_section_engine", g.hidden, g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.engine]),
        g.on(CatSectionEngine, (x) => [x.package, x.path, x.section, x.engine]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestUsagedata_testPackage_path_section_n_in_CatSectionRequest_testPackage_path_section_n", g.hidden, g.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestMetadata_testPackage_path_section_n_in_CatSectionRequest_testPackage_path_section_n", g.hidden, g.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestUsagedata_testPackage_path_section_in_usagedata", g.hidden, g.on(CatSectionRequestUsagedata, (x) => [x.testPackage, x.path, x.section]),
        refOf("usagedata"),
      ),
    ),
    named(
      "Usage data and metadata as referenced",
      g.inclusion(
        "CatSectionRequestMetadata_testPackage_path_section_in_metadata", g.hidden, g.on(CatSectionRequestMetadata, (x) => [x.testPackage, x.path, x.section]),
        refOf("metadata"),
      ),
    ),
    named(
      "Section answers its request",
      g.inclusion(
        "CatSection_testPackage_path_section_n_engine_in_createdRequests_testPackage_path_section_n_engine", g.hidden, g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n, x.engine]),
        g.on(createdRequests, (x) => [x.testPackage, x.path, x.section, x.n, x.engine]),
      ),
    ),
    named(
      "Section answers its request",
      g.inclusion(
        "createdRequests_testPackage_path_section_n_in_CatSection_testPackage_path_section_n", g.hidden, g.on(createdRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Section answers its request",
      g.inclusion(
        "uncreatedRequests_testPackage_path_section_n_in_failedEnds_testPackage_path_section_n", g.hidden, g.on(uncreatedRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(failedEnds, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named("Section LUID unique", g.key("CatSection_engine_identifier_key", g.hidden, g.on(CatSection, (x) => [x.engine, x.identifier]))),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionRead_testPackage_path_section_n_in_CatSection_testPackage_path_section_n", g.hidden, g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n]),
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
        "CatSectionRead_where_testPackage_path_section_n_pred_r_in_CatSectionRead_testPackage_path_section_n_r", g.hidden, g.on(
          g.select(CatSectionRead, (r) => g.gt(r.r, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, g.pred(x.r)]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadItem_testPackage_path_section_n_r_in_CatSectionRead_testPackage_path_section_n_r", g.hidden, g.on(CatSectionReadItem, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadSection_testPackage_path_section_n_r_in_CatSectionRead_testPackage_path_section_n_r", g.hidden, g.on(CatSectionReadSection, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadUsagedata_testPackage_path_section_n_r_in_CatSectionRead_testPackage_path_section_n_r", g.hidden, g.on(CatSectionReadUsagedata, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionReadMetadata_testPackage_path_section_n_r_in_CatSectionRead_testPackage_path_section_n_r", g.hidden, g.on(CatSectionReadMetadata, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Read after registration",
      g.inclusion(
        "CatSectionRead_testPackage_path_section_n_r_in_CatSectionReadSection_testPackage_path_section_n_r", g.hidden, g.on(CatSectionRead, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
        g.on(CatSectionReadSection, (x) => [x.testPackage, x.path, x.section, x.n, x.r]),
      ),
    ),
    named(
      "Registration ended once",
      g.inclusion(
        "CatSectionEnd_testPackage_path_section_n_in_CatSectionRequest_testPackage_path_section_n", g.hidden, g.on(CatSectionEnd, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSectionRequest, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registration ended once",
      g.inclusion(
        "CatSectionEnd_where_testPackage_path_section_n_in_CatSection_testPackage_path_section_n", g.hidden, g.on(
          g.select(CatSectionEnd, (e) => g.isIn(e.by, CatSectionEndBy.value.retired, CatSectionEndBy.value.unknown)), (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Registration ended once",
      g.inclusion(
        "failedEnds_testPackage_path_section_n_in_uncreatedRequests_testPackage_path_section_n", g.hidden, g.on(failedEnds, (x) => [x.testPackage, x.path, x.section, x.n]),
        g.on(uncreatedRequests, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Incident of a registration",
      g.inclusion(
        "CatSectionIncident_testPackage_path_section_n_in_CatSectionRequest_testPackage_path_section_n", g.hidden, g.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n]),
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
        "CatSectionIncident_where_testPackage_path_section_n_pred_i_in_CatSectionIncident_testPackage_path_section_n_i", g.hidden, g.on(
          g.select(CatSectionIncident, (c) => g.gt(c.i, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, g.pred(x.i)]),
        g.on(CatSectionIncident, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Incident of a registration",
      g.tupleConstraint("Incident_of_a_section_operation", g.hidden, CatSectionIncident, (c) =>
        g.isIn(
          c.operation,
          CatOperation.value[firstSectionOperation],
          ...otherSectionOperations.map((t) => CatOperation.value[t]),
        ),
      ),
    ),
    named(
      "Incident of a registration",
      g.inclusion(
        "CatSectionIncidentInvalid_testPackage_path_section_n_i_in_CatSectionIncident_testPackage_path_section_n_i", g.hidden, g.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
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
        "CatSectionIncidentMinor_where_testPackage_path_section_n_i_pred_m_in_CatSectionIncidentMinor_testPackage_path_section_n_i_m", g.hidden, g.on(
          g.select(CatSectionIncidentMinor, (c) => g.gt(c.m, 1n)), (x) => [x.testPackage, x.path, x.section, x.n, x.i, g.pred(x.m)]),
        g.on(CatSectionIncidentMinor, (x) => [x.testPackage, x.path, x.section, x.n, x.i, x.m]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentStatus_testPackage_path_section_n_i_in_statusIncidents_testPackage_path_section_n_i", g.hidden, g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(statusIncidents, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "statusIncidents_testPackage_path_section_n_i_in_CatSectionIncidentStatus_testPackage_path_section_n_i", g.hidden, g.on(statusIncidents, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentInvalid_where_testPackage_path_section_n_i_in_CatSectionIncident_where_testPackage_path_section_n_i", g.hidden, g.on(
          g.select(CatSectionIncidentInvalid, (v) => g.eq(v.rule, CatInvalidRule.value.statusTerm)), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(
          g.select(CatSectionIncident, (c) => g.not(c.status)), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentMinor_testPackage_path_section_n_i_in_CatSectionIncidentStatus_testPackage_path_section_n_i", g.hidden, g.on(CatSectionIncidentMinor, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentDescription_testPackage_path_section_n_i_in_CatSectionIncidentStatus_testPackage_path_section_n_i", g.hidden, g.on(CatSectionIncidentDescription, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentInvalid_where_testPackage_path_section_n_i_in_CatSectionIncidentStatus_testPackage_path_section_n_i", g.hidden, g.on(
          g.select(CatSectionIncidentInvalid, (v) => g.ne(v.rule, CatInvalidRule.value.statusTerm)), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        g.on(CatSectionIncidentStatus, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "warning_in_CatSectionIncidentStatus_where_testPackage_path_section_n_i", g.hidden, incidentOf("warning"),
        g.on(
          g.select(CatSectionIncidentStatus, (s) =>
            g.and(g.eq(s.codeMajor, CodeMajor.value.success), g.eq(s.severity, Severity.value.warning)),
          ), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "failure_in_CatSectionIncidentStatus_where_testPackage_path_section_n_i", g.hidden, incidentOf("failure"),
        g.on(
          g.select(CatSectionIncidentStatus, (s) =>
            g.and(
              g.isIn(s.codeMajor, CodeMajor.value.failure, CodeMajor.value.unsupported),
              g.isIn(s.severity, Severity.value.status, Severity.value.error),
            ),
          ), (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "invalid_in_CatSectionIncidentInvalid_testPackage_path_section_n_i", g.hidden, incidentOf("invalid"),
        g.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSectionIncidentInvalid_testPackage_path_section_n_i_in_invalid", g.hidden, g.on(CatSectionIncidentInvalid, (x) => [x.testPackage, x.path, x.section, x.n, x.i]),
        incidentOf("invalid"),
      ),
    ),
  ] as const;

  return { laws, tables } as const;
};




/**
 * The relations of a section's registrations, by name and by the mode a role writes each by: every
 * one closed, inserted by {@link catRegistrationRecordOf}'s one write, so a role's insert list names
 * them.
 */
export const catRegistrationWrites = {
  CatSection: "insert",
  CatSectionEnd: "insert",
  CatSectionIncident: "insert",
  CatSectionIncidentDescription: "insert",
  CatSectionIncidentInvalid: "insert",
  CatSectionIncidentMinor: "insert",
  CatSectionIncidentStatus: "insert",
  CatSectionMoment: "insert",
  CatSectionRead: "insert",
  CatSectionReadItem: "insert",
  CatSectionReadMetadata: "insert",
  CatSectionReadSection: "insert",
  CatSectionReadUsagedata: "insert",
  CatSectionRequest: "insert",
  CatSectionRequestMetadata: "insert",
  CatSectionRequestUsagedata: "insert",
} as const;

/**
 * The name of a relation a registration's write inserts.
 */
export type CatRegistrationName = keyof typeof catRegistrationWrites;

/**
 * A registration's write's rows, under each relation's name, as a host holds them: every instant
 * left out, which the write stamps with its one moment of the section's clock.
 */
export type CatRegistrationRows = {
  // PENDING(N-SURFACE CallerRows): becomes g.CallerRows<typeof level.layer>[K] (one host row of the attributes the
  // caller writes, as g.tuples takes it) when N-SURFACE lands it on next (by Tue 15 Dec 12:00Z).
  readonly [K in CatRegistrationName]: g.InsertAllRowsOf<LedgerLevel<string>>[K];
};

/**
 * The one write of a section's registration call (docs/cat/engine-seam.md, "The writes of a
 * call"): its rows as array members, computed on the host from the engine's checked answer
 * ({@link registerSection}, {@link verifySection}, {@link retireSection}), each relation's rows its
 * facts at the call, its parameters the plan's facts (`plan.facts`) by relation. An application may
 * compose it into a write of its own (metis's publish), so a registration commits with what made it.
 * Each relation's rows are a relation parameter of its name, of the attributes its caller writes
 * (`g.tuplesOf`), every instant left out.
 *
 * @param delivery - The delivery level.
 * @returns The transition, one stratum of the sixteen inserts.
 */
export const catRegistrationRecordOf = (delivery: DeliveryLevel) => {
  const {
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
  } = delivery.relations;

  return g
    .transition(delivery.layer)
    .params({
      CatSection: g.tuplesOf(CatSection),
      CatSectionEnd: g.tuplesOf(CatSectionEnd),
      CatSectionIncident: g.tuplesOf(CatSectionIncident),
      CatSectionIncidentDescription: g.tuplesOf(CatSectionIncidentDescription),
      CatSectionIncidentInvalid: g.tuplesOf(CatSectionIncidentInvalid),
      CatSectionIncidentMinor: g.tuplesOf(CatSectionIncidentMinor),
      CatSectionIncidentStatus: g.tuplesOf(CatSectionIncidentStatus),
      CatSectionMoment: g.tuplesOf(CatSectionMoment),
      CatSectionRead: g.tuplesOf(CatSectionRead),
      CatSectionReadItem: g.tuplesOf(CatSectionReadItem),
      CatSectionReadMetadata: g.tuplesOf(CatSectionReadMetadata),
      CatSectionReadSection: g.tuplesOf(CatSectionReadSection),
      CatSectionReadUsagedata: g.tuplesOf(CatSectionReadUsagedata),
      CatSectionRequest: g.tuplesOf(CatSectionRequest),
      CatSectionRequestMetadata: g.tuplesOf(CatSectionRequestMetadata),
      CatSectionRequestUsagedata: g.tuplesOf(CatSectionRequestUsagedata),
    })
    .changes((u, p) => [
      u.insert(CatSection, p.CatSection),
      u.insert(CatSectionEnd, p.CatSectionEnd),
      u.insert(CatSectionIncident, p.CatSectionIncident),
      u.insert(CatSectionIncidentDescription, p.CatSectionIncidentDescription),
      u.insert(CatSectionIncidentInvalid, p.CatSectionIncidentInvalid),
      u.insert(CatSectionIncidentMinor, p.CatSectionIncidentMinor),
      u.insert(CatSectionIncidentStatus, p.CatSectionIncidentStatus),
      u.insert(CatSectionMoment, p.CatSectionMoment),
      u.insert(CatSectionRead, p.CatSectionRead),
      u.insert(CatSectionReadItem, p.CatSectionReadItem),
      u.insert(CatSectionReadMetadata, p.CatSectionReadMetadata),
      u.insert(CatSectionReadSection, p.CatSectionReadSection),
      u.insert(CatSectionReadUsagedata, p.CatSectionReadUsagedata),
      u.insert(CatSectionRequest, p.CatSectionRequest),
      u.insert(CatSectionRequestMetadata, p.CatSectionRequestMetadata),
      u.insert(CatSectionRequestUsagedata, p.CatSectionRequestUsagedata),
    ]);
};

/**
 * A test document's adaptive sections' files, by section and role (`settings`, `usagedata`,
 * `metadata`), each by its path in the package (pantry's `AdaptiveRefTarget`): what the section's
 * `Section` is made of ({@link catSectionOf}). A media file's bytes are the content-addressed
 * store's, under the digest {@link catSectionMediaOf} reads; a document's text is its canonical XML,
 * pantry's export (reading `cat-config-files`).
 *
 * @param level - The level the read is served over.
 * @returns The read.
 */
export const catSectionFilesOf = (level: DeliveryLevel) => {
  const { AdaptiveRefTarget, Package, Document } = level.relations;

  return g.query("catSectionFiles", level.layer).params({ testPackage: Package.heading.package, path: Document.heading.path }).rule((r, p) => {
    const { role, section, target } = r.vars({ file: AdaptiveRefTarget }).file;

    return r
      .atom(AdaptiveRefTarget, {
        package: p.testPackage,
        path: p.path,
        role,
        section,
        target,
      })
      .project({ role, section, target });
  });
};

/**
 * A test document's adaptive sections' media files, by section and role, each with the SHA-256 its
 * bytes are stored under (pantry's `Media`).
 *
 * @param level - The level the read is served over.
 * @returns The read.
 */
export const catSectionMediaOf = (level: DeliveryLevel) => {
  const { AdaptiveRefTarget, Document, Media, Package } = level.relations;

  return g.query("catSectionMedia", level.layer).params({ testPackage: Package.heading.package, path: Document.heading.path }).rule((r, p) => {
    const { role, section, target } = r.vars({ mediaFile: AdaptiveRefTarget }).mediaFile;
    const { mediaDigest } = r.vars({ media: Media }).media;

    return r
      .atom(AdaptiveRefTarget, {
        package: p.testPackage,
        path: p.path,
        role,
        section,
        target,
      })
      .atom(Media, { mediaDigest, package: p.testPackage, path: target })
      .project({ digest: mediaDigest, role, section, target });
  });
};

/**
 * A test document's adaptive sections with the engine each one's engine ref names (the registry's
 * `CatSectionEngine`), by its roster name: the engine its registrations call. A section whose href
 * the roster holds no ref of has no row (`UnrosteredEngine`).
 *
 * @param level - The level the read is served over.
 * @returns The read.
 */
export const catSectionEnginesOf = (level: DeliveryLevel) => {
  const { CatSectionEngine, Document, Package } = level.relations;

  return g.query("catSectionEngines", level.layer).params({ testPackage: Package.heading.package, path: Document.heading.path }).rule((r, p) => {
    const { engine, section } = r.vars({ sectionEngine: CatSectionEngine }).sectionEngine;

    return r
      .atom(CatSectionEngine, {
        engine,
        package: p.testPackage,
        path: p.path,
        section,
      })
      .project({ engine, section });
  });
};

/**
 * A test document's adaptive sections that a candidate session may open on, each with its usable
 * registration (`CatSectionUsable`).
 *
 * @param level - The level the read is served over.
 * @returns The read.
 */
export const catSectionsUsableOf = (level: DeliveryLevel) => {
  const { CatSectionUsable, Document, Package } = level.relations;

  return g.query("catSectionsUsable", level.layer).params({ path: Document.heading.path, testPackage: Package.heading.package }).rule((r, p) => {
    const { n, section } = r.vars({ usableSection: CatSectionUsable }).usableSection;

    return r
      .atom(CatSectionUsable, {
        n,
        path: p.path,
        section,
        testPackage: p.testPackage,
      })
      .project({ n, section });
  });
};

/**
 * The reads a registration's write is planned from, each over one section (`testPackage`, `path`,
 * `section`): its requests with their engines and configuration digests, and the digests of the
 * usage data and metadata they sent, its sections' identifiers, its ends, each registration's
 * latest read, latest incident and latest write; and the registration, if any, that holds an
 * engine's identifier (`catSectionLuidOf`), what a section's `createSection` answer is checked
 * against (`luidReused`).
 *
 * @param level - The level the reads are served over.
 * @returns The reads, by name.
 */
export const catRegistrationReadsOf = (level: DeliveryLevel) => {
  const {
    CatEngine,
    CatSection,
    CatSectionEnd,
    CatSectionIncident,
    CatSectionMoment,
    CatSectionRead,
    CatSectionRequest,
    CatSectionRequestMetadata,
    CatSectionRequestUsagedata,
  } = level.relations;

  /**
   * One section's key, the parameters of each read of a section.
   */
  const sectionParams = {
    path: CatSectionRequest.heading.path,
    section: CatSectionRequest.heading.section,
    testPackage: CatSectionRequest.heading.testPackage,
  } as const;

  /**
   * A read's section key, as its parameters bind it.
   *
   * @param p - The read's parameters.
   * @returns The key's attributes.
   */
  const keyOf = <P extends Readonly<Record<keyof typeof sectionParams, unknown>>>(p: P) => ({
    path: p.path,
    section: p.section,
    testPackage: p.testPackage,
  });

  const catSectionRequestsOf = g.query("catSectionRequestsOf", level.layer).params(sectionParams).rule((r, p) => {
    const { configuration, engine, n } = r.vars({ request: CatSectionRequest }).request;

    return r
      .atom(CatSectionRequest, { configuration, engine, n, ...keyOf(p) })
      .project({ configuration, engine, n });
  });
  const catSectionRequestUsagedataOf = g.query("catSectionRequestUsagedataOf", level.layer).params(sectionParams).rule((r, p) => {
    const { digest, n } = r.vars({ requestUsagedata: CatSectionRequestUsagedata }).requestUsagedata;

    return r.atom(CatSectionRequestUsagedata, { digest, n, ...keyOf(p) }).project({ digest, n });
  });
  const catSectionRequestMetadataOf = g.query("catSectionRequestMetadataOf", level.layer).params(sectionParams).rule((r, p) => {
    const { digest, n } = r.vars({ requestMetadata: CatSectionRequestMetadata }).requestMetadata;

    return r.atom(CatSectionRequestMetadata, { digest, n, ...keyOf(p) }).project({ digest, n });
  });
  const catSectionIdentifiersOf = g.query("catSectionIdentifiersOf", level.layer).params(sectionParams).rule((r, p) => {
    const { identifier, n } = r.vars({ answered: CatSection }).answered;

    return r.atom(CatSection, { identifier, n, ...keyOf(p) }).project({ identifier, n });
  });
  const catSectionEndsOf = g.query("catSectionEndsOf", level.layer).params(sectionParams).rule((r, p) => {
    const { by, n } = r.vars({ ended: CatSectionEnd }).ended;

    return r.atom(CatSectionEnd, { by, n, ...keyOf(p) }).project({ by, n });
  });
  const catSectionReadsOf = g.query("catSectionReadsOf", level.layer).params(sectionParams).rule((r, p) => {
    const { n, r: read } = r.vars({ read: CatSectionRead }).read;

    return r.atom(CatSectionRead, { n, r: read, ...keyOf(p) }).project({ n, r: r.max(read) });
  });
  const catSectionIncidentsOf = g.query("catSectionIncidentsOf", level.layer).params(sectionParams).rule((r, p) => {
    const { i, n } = r.vars({ incident: CatSectionIncident }).incident;

    return r.atom(CatSectionIncident, { i, n, ...keyOf(p) }).project({ i: r.max(i), n });
  });
  const catSectionWritesOf = g.query("catSectionWritesOf", level.layer).params(sectionParams).rule((r, p) => {
    const { n, w } = r.vars({ write: CatSectionMoment }).write;

    return r.atom(CatSectionMoment, { n, w, ...keyOf(p) }).project({ n, w: r.max(w) });
  });
  const catSectionLuidOf = g.query("catSectionLuidOf", level.layer).params({ engine: CatEngine.one, identifier: catLuid }).rule((r, p) => {
    const { n, path, section, testPackage } = r.vars({ holder: CatSection }).holder;

    return r
      .atom(CatSection, {
        engine: p.engine,
        identifier: p.identifier,
        n,
        path,
        section,
        testPackage,
      })
      .project({ n, path, section, testPackage });
  });

  return {
    catSectionEndsOf,
    catSectionIdentifiersOf,
    catSectionIncidentsOf,
    catSectionLuidOf,
    catSectionReadsOf,
    catSectionRequestMetadataOf,
    catSectionRequestUsagedataOf,
    catSectionRequestsOf,
    catSectionWritesOf,
  } as const;
};

/**
 * The SHA-256 of a text as UTF-8, the digest the ledger keeps of a document qti-pie sends or
 * receives (docs/cat/resources.md, "Digests").
 *
 * @param text - The text.
 * @returns Its digest.
 */
const digestOf = (text: string): Sha256 => Sha256.ofBytes(new TextEncoder().encode(text));

/**
 * A JSON value with its object members in code-point order of their names, at every depth: the one
 * text of a `QTIMetadata` record whose digest the ledger keeps, since the record has no text of its
 * own (reading `cat-metadata-file`), the record as CAT 1.0's JSON writes it (`qtiMetadataJson`).
 *
 * @param value - The value.
 * @returns Its canonical JSON.
 */
const canonicalJson = (value: CatJson): string => {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }

  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

    return `{${entries.map(([name, member]) => `${JSON.stringify(name)}:${canonicalJson(member)}`).join(",")}}`;
  }

  return JSON.stringify(value);
};

/**
 * An adaptive section's usage data file as its `Section` is made of it: `referenced`, its content,
 * or `unreferenced`, where the section references none.
 */
export type CatUsagedataFile =
  | { readonly kind: "referenced"; readonly bytes: Uint8Array }
  | { readonly kind: "unreferenced" };

/**
 * The files an adaptive section's `Section` is made of: its settings file's content, its usage
 * data file ({@link CatUsagedataFile}) and its metadata file's record (`SectionMetadata`), each
 * referenced or not.
 */
export interface CatSectionFiles {
  readonly settings: Uint8Array;
  readonly usagedata: CatUsagedataFile;
  readonly metadata: SectionMetadata;
}

/**
 * The `Section` a section's `createSection` carries, and every later call names it by (reading
 * `cat-config-files`, "Section sent as written"): `sectionConfiguration` the Base64 of the settings
 * file's content, `qtiUsagedata` that of the usage data file's, each RFC 4648's alphabet with
 * padding and no line breaks, and `qtiMetadata` the metadata file's record.
 *
 * @param files - The section's files.
 * @returns The `Section`.
 */
export const catSectionOf = (files: CatSectionFiles): Section => ({
  qtiMetadata: files.metadata,
  qtiUsagedata:
    files.usagedata.kind === "unreferenced"
      ? { kind: "unreferenced" }
      : { kind: "referenced", usagedata: Base64.encode(files.usagedata.bytes) },
  sectionConfiguration: Base64.encode(files.settings),
});

/**
 * The digest of a file a `Section` may reference: `referenced`, its digest, or `unreferenced`.
 */
export type CatFileDigest =
  | { readonly kind: "referenced"; readonly digest: Sha256 }
  | { readonly kind: "unreferenced" };

/**
 * The digests of a `Section` as the ledger keeps them: its configuration's, of the Base64 text
 * sent, its usage data's likewise, and its metadata's, of its record's canonical JSON.
 */
export interface CatSectionDigests {
  readonly configuration: Sha256;
  readonly usagedata: CatFileDigest;
  readonly metadata: CatFileDigest;
}

/**
 * The digests of a `Section`, sent or returned.
 *
 * @param section - The `Section`.
 * @returns Its digests.
 */
export const catSectionDigestsOf = (section: Section): CatSectionDigests => ({
  configuration: digestOf(section.sectionConfiguration),
  metadata:
    section.qtiMetadata.kind === "unreferenced"
      ? { kind: "unreferenced" }
      : {
          digest: digestOf(canonicalJson(qtiMetadataJson(section.qtiMetadata.metadata))),
          kind: "referenced",
        },
  usagedata:
    section.qtiUsagedata.kind === "unreferenced"
      ? { kind: "unreferenced" }
      : { digest: digestOf(section.qtiUsagedata.usagedata), kind: "referenced" },
});

/**
 * A section of a test, as its registrations are keyed: the test's package and document, and the
 * section's place in it.
 */
export interface CatSectionKey {
  readonly testPackage: Sha256;
  readonly path: string;
  readonly section: bigint;
}

/**
 * A section's registrations as {@link catRegistrationReadsOf} reads them, what a registration's
 * write is planned from.
 */
export interface CatRegistrationState {
  readonly requests: ReadonlyArray<{
    readonly n: bigint;
    readonly engine: string;
    readonly configuration: Sha256;
  }>;
  readonly usagedata: ReadonlyArray<{ readonly n: bigint; readonly digest: Sha256 }>;
  readonly metadata: ReadonlyArray<{ readonly n: bigint; readonly digest: Sha256 }>;
  readonly identifiers: ReadonlyArray<{ readonly n: bigint; readonly identifier: string }>;
  readonly ends: ReadonlyArray<{ readonly n: bigint }>;
  readonly reads: ReadonlyArray<{ readonly n: bigint; readonly r: bigint }>;
  readonly incidents: ReadonlyArray<{ readonly n: bigint; readonly i: bigint }>;
  readonly writes: ReadonlyArray<{ readonly n: bigint; readonly w: bigint }>;
}

/**
 * An engine the roster names that the runtime binds no code for (`CatEngines`): the deployment's
 * defect, never the engine's answer.
 */
export class CatEngineUnbound extends Schema.TaggedError<CatEngineUnbound>()("CatEngineUnbound", {
  engine: Schema.String,
}) {}

/**
 * A call a registration's state refuses before any engine is called: `live`, a registration of the
 * section has not ended, so no other may be made ("Registrations in turn"); `none`, no registration
 * of it lives to read or retire; `changed`, the `Section` given is not the one the registration
 * sent (its configuration's, usage data's or metadata's digest differs, or it carries usage data or
 * metadata the one sent did not, or none where that did), which an immutable package never makes.
 */
export class CatRegistrationRefused extends Schema.TaggedError<CatRegistrationRefused>()(
  "CatRegistrationRefused",
  {
    reason: Schema.Literals(["live", "none", "changed"]),
  },
) {}

/**
 * A registration's call that ended it: `ended`, the engine answered `unknownobject` and the
 * registration ended `unknown`.
 */
interface CatEnded {
  readonly _tag: "ended";
  readonly n: bigint;
  readonly incidents: number;
}

/**
 * A call recorded as an incident, the registration living on.
 */
interface CatIncidentOnly {
  readonly _tag: "incident";
  readonly n: bigint;
  readonly incidents: number;
}

/**
 * What {@link registerSection} came to: `registered`, `createSection` answered a section and its
 * first `getSection` recorded read `read`; `unread`, `createSection` answered a section and its
 * first `getSection` was an incident, the registration living with no read; `ended`, that
 * `getSection` answered `unknownobject`; `failed`, `createSection` left no section, the
 * registration ended `failed`. Each names the registration and the incidents it recorded.
 */
export type CatRegisterOutcome =
  | {
      readonly _tag: "registered";
      readonly n: bigint;
      readonly identifier: string;
      readonly read: bigint;
      readonly incidents: number;
    }
  | {
      readonly _tag: "unread";
      readonly n: bigint;
      readonly identifier: string;
      readonly incidents: number;
    }
  | CatEnded
  | { readonly _tag: "failed"; readonly n: bigint; readonly incidents: number };

/**
 * What {@link verifySection} came to: `read`, its `getSection` recorded read `r`; `ended`; or
 * `incident`.
 */
export type CatVerifyOutcome =
  | { readonly _tag: "read"; readonly n: bigint; readonly r: bigint; readonly incidents: number }
  | CatEnded
  | CatIncidentOnly;

/**
 * What {@link retireSection} came to: `retired`, `endSection` ended the registration; `ended`; or
 * `incident`.
 */
export type CatRetireOutcome =
  | { readonly _tag: "retired"; readonly n: bigint; readonly incidents: number }
  | CatEnded
  | CatIncidentOnly;

/**
 * What any registration's call came to.
 */
export type CatRegistrationOutcome = CatRegisterOutcome | CatRetireOutcome | CatVerifyOutcome;

/**
 * A registration's write as planned: every relation's rows, and what the call came to.
 */
export interface CatRegistrationPlan<Outcome extends CatRegistrationOutcome> {
  readonly facts: CatRegistrationRows;
  readonly outcome: Outcome;
}

/**
 * The rows a write of one registration accumulates, by relation, each a mutable list the plan fills
 * and hands to the write as {@link CatRegistrationRows}.
 */
class RegistrationRows {
  readonly rows: { [K in CatRegistrationName]: Array<CatRegistrationRows[K][number]> } = {
    CatSection: [],
    CatSectionEnd: [],
    CatSectionIncident: [],
    CatSectionIncidentDescription: [],
    CatSectionIncidentInvalid: [],
    CatSectionIncidentMinor: [],
    CatSectionIncidentStatus: [],
    CatSectionMoment: [],
    CatSectionRead: [],
    CatSectionReadItem: [],
    CatSectionReadMetadata: [],
    CatSectionReadSection: [],
    CatSectionReadUsagedata: [],
    CatSectionRequest: [],
    CatSectionRequestMetadata: [],
    CatSectionRequestUsagedata: [],
  };

  incidents = 0;

  readonly key: CatSectionKey;

  readonly n: bigint;

  readonly w: bigint;

  private nextIncident: bigint;

  /**
   * A write of one registration, its section's moment stamped when it is planned.
   *
   * @param key - The registration's section.
   * @param n - The registration's number.
   * @param w - The write's number among the registration's.
   * @param nextIncident - The number its next incident takes.
   */
  constructor(key: CatSectionKey, n: bigint, w: bigint, nextIncident: bigint) {
    this.key = key;
    this.n = n;
    this.w = w;
    this.nextIncident = nextIncident;
  }

  /**
   * The registration's key.
   *
   * @returns The key with its number.
   */
  registration() {
    return { ...this.key, n: this.n };
  }

  /**
   * Record the registration's request: the engine called, the digests of the `Section` sent, and
   * whether `createSection` answered a section.
   *
   * @param engine - The engine's roster name.
   * @param digests - The digests of the `Section` sent.
   * @param created - Whether `createSection` answered a section.
   */
  request(engine: string, digests: CatSectionDigests, created: boolean): void {
    const at = this.registration();
    this.rows.CatSectionRequest.push({
      ...at,
      configuration: digests.configuration,
      created,
      engine,
    });
    if (digests.usagedata.kind === "referenced") {
      this.rows.CatSectionRequestUsagedata.push({ ...at, digest: digests.usagedata.digest });
    }

    if (digests.metadata.kind === "referenced") {
      this.rows.CatSectionRequestMetadata.push({ ...at, digest: digests.metadata.digest });
    }
  }

  /**
   * Record an answer that is no plain success as the registration's next incident: its kind,
   * whether it carried a status and that status, its code minor fields in order, its description,
   * and the rule it broke where it was invalid (reading `cat-status`).
   *
   * @param operation - The call answered.
   * @param checked - The checked answer, a warning, a failure or invalid.
   */
  incident(operation: CatSectionOperationTerm, checked: CheckedIncident): void {
    const i = this.nextIncident;
    this.nextIncident += 1n;
    this.incidents += 1;
    const at = { ...this.registration(), i };
    const kind: CatIncidentKindTerm =
      checked.outcome === "invalid" || checked.outcome === "warning" ? checked.outcome : "failure";
    this.rows.CatSectionIncident.push({ ...at, kind, operation, status: "status" in checked });
    if (checked.outcome === "invalid") {
      this.rows.CatSectionIncidentInvalid.push({ ...at, rule: checked.rule });
    }

    if ("status" in checked) {
      const { status } = checked;
      this.rows.CatSectionIncidentStatus.push({
        ...at,
        codeMajor: status.codeMajor,
        severity: status.severity,
      });
      for (const [place, field] of status.codeMinor.entries()) {
        this.rows.CatSectionIncidentMinor.push({
          ...at,
          field: field.name,
          m: BigInt(place + 1),
          value: field.value,
        });
      }

      if (status.description.kind === "stated") {
        this.rows.CatSectionIncidentDescription.push({ ...at, text: status.description.value });
      }
    }
  }

  /**
   * Record a valid `getSection` answer as read `r`: its items, and the digests of the `Section` it
   * returned.
   *
   * @param r - The read's number.
   * @param out - The answer's out parameters.
   */
  read(r: bigint, out: GetSectionOut): void {
    const at = { ...this.registration(), r };
    const digests = catSectionDigestsOf(out.section);
    this.rows.CatSectionRead.push(at);
    for (const item of out.items.itemIdentifiers) {
      this.rows.CatSectionReadItem.push({ ...at, item });
    }

    this.rows.CatSectionReadSection.push({ ...at, configuration: digests.configuration });
    if (digests.usagedata.kind === "referenced") {
      this.rows.CatSectionReadUsagedata.push({ ...at, digest: digests.usagedata.digest });
    }

    if (digests.metadata.kind === "referenced") {
      this.rows.CatSectionReadMetadata.push({ ...at, digest: digests.metadata.digest });
    }
  }

  /**
   * End the registration.
   *
   * @param by - How it ended.
   */
  end(by: CatSectionEndByTerm): void {
    this.rows.CatSectionEnd.push({ ...this.registration(), by });
  }

  /**
   * The plan: the rows, the write's moment among them, whether it ended its registration, and the
   * outcome.
   *
   * @param outcome - What the call came to.
   * @returns The plan.
   */
  plan<Outcome extends CatRegistrationOutcome>(outcome: Outcome): CatRegistrationPlan<Outcome> {
    this.rows.CatSectionMoment.push({
      ...this.registration(),
      ends: this.rows.CatSectionEnd.length > 0,
      w: this.w,
    });

    return { facts: this.rows, outcome };
  }
}

/**
 * The code that answers for an engine, by its roster name.
 *
 * @param engine - The engine's roster name.
 * @returns The engine, or `CatEngineUnbound`.
 */
const engineOf = (engine: string) =>
  Effect.gen(function* boundEngine() {
    const engines = yield* CatEngines;
    const bound = engines.get(engine);
    if (bound === undefined) {
      return yield* new CatEngineUnbound({ engine });
    }

    return bound;
  });

/**
 * The registration of a section that lives: answered and not ended, at most one ("Registrations in
 * turn").
 *
 * @param state - The section's registrations.
 * @returns The live registration's number, engine and identifier, and the digests of the `Section`
 *   it sent, if any.
 */
const liveOf = (state: CatRegistrationState) => {
  const ended = new Set(state.ends.map(({ n }) => n));
  const answered = state.identifiers.find(({ n }) => !ended.has(n));
  const request =
    answered === undefined ? undefined : state.requests.find(({ n }) => n === answered.n);
  if (answered === undefined || request === undefined) {
    return;
  }

  const digestAt = (rows: CatRegistrationState["usagedata"]): CatFileDigest => {
    const row = rows.find(({ n }) => n === request.n);

    return row === undefined
      ? { kind: "unreferenced" }
      : { digest: row.digest, kind: "referenced" };
  };
  const sent: CatSectionDigests = {
    configuration: request.configuration,
    metadata: digestAt(state.metadata),
    usagedata: digestAt(state.usagedata),
  };

  return { engine: request.engine, identifier: answered.identifier, n: request.n, sent };
};

/**
 * Whether two file digests agree: both referenced with one digest, or both unreferenced.
 *
 * @param a - The first.
 * @param b - The second.
 * @returns Whether they agree.
 */
const sameDigest = (a: CatFileDigest, b: CatFileDigest): boolean =>
  a.kind === "referenced" && b.kind === "referenced"
    ? Sha256.equals(a.digest, b.digest)
    : a.kind === b.kind;

/**
 * Whether two `Section`s' digests agree: configuration, usage data and metadata, each present in
 * both or in neither.
 *
 * @param a - The first.
 * @param b - The second.
 * @returns Whether they agree.
 */
const sameSection = (a: CatSectionDigests, b: CatSectionDigests): boolean =>
  Sha256.equals(a.configuration, b.configuration) &&
  sameDigest(a.usagedata, b.usagedata) &&
  sameDigest(a.metadata, b.metadata);

/**
 * The number after the greatest of a registration's reads, incidents or writes, 1 where it has
 * none.
 *
 * @param rows - The section's latest reads, incidents or writes, by registration.
 * @param n - The registration.
 * @param pick - The number of a row.
 * @returns The next number.
 */
const nextOf = <Row extends { readonly n: bigint }>(
  rows: ReadonlyArray<Row>,
  n: bigint,
  pick: (row: Row) => bigint,
): bigint => {
  const row = rows.find((each) => each.n === n);

  return row === undefined ? 1n : pick(row) + 1n;
};

/**
 * What a `getSection` came to: `read`, recorded as read `r`; `ended`, the registration ended
 * `unknown`; `incident`, recorded as an incident.
 */
type ReadInto =
  | { readonly _tag: "read"; readonly r: bigint }
  | { readonly _tag: "ended" }
  | { readonly _tag: "incident" };

/**
 * Read a section's registration with `getSection` into a plan's rows: a valid success (a warning
 * with its incident) is read `r`; an `unknownobject` ends the registration `unknown`; any other
 * answer is an incident.
 *
 * @param rows - The plan's rows.
 * @param engine - The engine.
 * @param call - The section's identifier and `Section`.
 * @param r - The read's number.
 * @returns What the call came to.
 */
const readInto = (
  rows: RegistrationRows,
  engine: CatEngine,
  call: { readonly sectionIdentifier: string; readonly section: Section },
  r: bigint,
): ReadInto => {
  const checked = checkGetSection(engine.getSection(call));
  switch (checked.outcome) {
    case "success":
    case "warning": {
      if (checked.outcome === "warning") {
        rows.incident("getSection", checked);
      }

      rows.read(r, checked.out);
      return { _tag: "read", r };
    }
    case "unknownobject": {
      rows.incident("getSection", checked);
      rows.end("unknown");
      return { _tag: "ended" };
    }
    case "failure":
    case "invalid": {
      rows.incident("getSection", checked);
      return { _tag: "incident" };
    }
  }
};

/**
 * Plan a section's next registration, its one write (docs/cat/engine-seam.md, "The writes of a
 * call"; readings `cat-registration`, `cat-not-idempotent`), the registration's first: the request,
 * numbered after the section's last, with the digests of the `Section` sent and whether
 * `createSection` answered a section; the engine's `createSection`, called in process, its answer
 * checked whole, the identifier it returns looked up (`luidTaken`, reading `cat-luid`) only where
 * the verdict waits on it ({@link draftCreateSection}); on success the `CatSection` and at once a
 * `getSection`, the registration's first read; on any other answer the incident and the
 * registration's end, `failed`. A success with severity `warning` is recorded with its incident
 * beside it. Refused before any call where a registration of the section lives.
 *
 * @param input - The section, its registrations, the engine its ref names, the `Section` and how to
 *   look up an identifier the engine returned before.
 * @returns The plan.
 */
export const registerSection = <E, R>(input: {
  readonly key: CatSectionKey;
  readonly state: CatRegistrationState;
  readonly engine: string;
  readonly section: Section;
  readonly luidTaken: (engine: string, luid: string) => Effect.Effect<boolean, E, R>;
}) =>
  Effect.gen(function* register() {
    const { key, state, section } = input;
    if (liveOf(state) !== undefined) {
      return yield* new CatRegistrationRefused({ reason: "live" });
    }

    const engine = yield* engineOf(input.engine);
    const n =
      state.requests.reduce((last, request) => (request.n > last ? request.n : last), 0n) + 1n;
    const rows = new RegistrationRows(key, n, 1n, 1n);
    const digests = catSectionDigestsOf(section);
    const draft = draftCreateSection(engine.createSection({ section }));
    const checked =
      draft._tag === "checked"
        ? draft.checked
        : draft.finish(yield* input.luidTaken(input.engine, draft.luid));
    if (checked.outcome !== "success" && checked.outcome !== "warning") {
      rows.request(input.engine, digests, false);
      rows.incident("createSection", checked);
      rows.end("failed");
      return rows.plan<CatRegisterOutcome>({ _tag: "failed", incidents: rows.incidents, n });
    }

    rows.request(input.engine, digests, true);
    if (checked.outcome === "warning") {
      rows.incident("createSection", checked);
    }

    const identifier = checked.out.sectionIdentifier;
    rows.rows.CatSection.push({ ...rows.registration(), engine: input.engine, identifier });
    const read = readInto(rows, engine, { section, sectionIdentifier: identifier }, 1n);
    switch (read._tag) {
      case "read": {
        return rows.plan<CatRegisterOutcome>({
          _tag: "registered",
          identifier,
          incidents: rows.incidents,
          n,
          read: read.r,
        });
      }
      case "ended": {
        return rows.plan<CatRegisterOutcome>({ _tag: "ended", incidents: rows.incidents, n });
      }
      case "incident": {
        return rows.plan<CatRegisterOutcome>({
          _tag: "unread",
          identifier,
          incidents: rows.incidents,
          n,
        });
      }
    }
  });

/**
 * The registration that lives, refused where none does or where the `Section` given is not the one
 * it sent.
 *
 * @param state - The section's registrations.
 * @param section - The `Section` the caller made again.
 * @returns The live registration.
 */
const livingOf = (state: CatRegistrationState, section: Section) =>
  Effect.gen(function* living() {
    const live = liveOf(state);
    if (live === undefined) {
      return yield* new CatRegistrationRefused({ reason: "none" });
    }

    if (!sameSection(catSectionDigestsOf(section), live.sent)) {
      return yield* new CatRegistrationRefused({ reason: "changed" });
    }

    return live;
  });

/**
 * Plan a read of a section's live registration, its one write (reading `cat-pool-agreement`):
 * `getSection`, its valid success read `r + 1`, its `unknownobject` the registration's end,
 * `unknown`, and any other answer an incident.
 *
 * @param input - The section, its registrations and its `Section`.
 * @returns The plan.
 */
export const verifySection = (input: {
  readonly key: CatSectionKey;
  readonly state: CatRegistrationState;
  readonly section: Section;
}) =>
  Effect.gen(function* verify() {
    const { key, state, section } = input;
    const live = yield* livingOf(state, section);
    const engine = yield* engineOf(live.engine);
    const rows = new RegistrationRows(
      key,
      live.n,
      nextOf(state.writes, live.n, ({ w }) => w),
      nextOf(state.incidents, live.n, ({ i }) => i),
    );
    const r = nextOf(state.reads, live.n, (row) => row.r);
    const read = readInto(rows, engine, { section, sectionIdentifier: live.identifier }, r);
    switch (read._tag) {
      case "read": {
        return rows.plan<CatVerifyOutcome>({
          _tag: "read",
          incidents: rows.incidents,
          n: live.n,
          r: read.r,
        });
      }
      case "ended":
      case "incident": {
        return rows.plan<CatVerifyOutcome>({
          _tag: read._tag,
          incidents: rows.incidents,
          n: live.n,
        });
      }
    }
  });

/**
 * Plan the retirement of a section's live registration, its one write (IM §5.2.3; reading
 * `cat-unknownobject`): `endSection`, its success (a warning with its incident) the registration's
 * end, `retired`, its `unknownobject` its end, `unknown`, and any other answer an incident, the
 * registration living on.
 *
 * @param input - The section, its registrations and its `Section`.
 * @returns The plan.
 */
export const retireSection = (input: {
  readonly key: CatSectionKey;
  readonly state: CatRegistrationState;
  readonly section: Section;
}) =>
  Effect.gen(function* retire() {
    const { key, state, section } = input;
    const live = yield* livingOf(state, section);
    const engine = yield* engineOf(live.engine);
    const rows = new RegistrationRows(
      key,
      live.n,
      nextOf(state.writes, live.n, ({ w }) => w),
      nextOf(state.incidents, live.n, ({ i }) => i),
    );
    const checked = checkEndSection(
      engine.endSection({ section, sectionIdentifier: live.identifier }),
    );
    switch (checked.outcome) {
      case "success":
      case "warning": {
        if (checked.outcome === "warning") {
          rows.incident("endSection", checked);
        }

        rows.end("retired");
        return rows.plan<CatRetireOutcome>({
          _tag: "retired",
          incidents: rows.incidents,
          n: live.n,
        });
      }
      case "unknownobject": {
        rows.incident("endSection", checked);
        rows.end("unknown");
        return rows.plan<CatRetireOutcome>({ _tag: "ended", incidents: rows.incidents, n: live.n });
      }
      case "failure":
      case "invalid": {
        rows.incident("endSection", checked);
        return rows.plan<CatRetireOutcome>({
          _tag: "incident",
          incidents: rows.incidents,
          n: live.n,
        });
      }
    }
  });
