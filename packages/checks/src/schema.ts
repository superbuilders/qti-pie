/**
 * The Checks level: what the check ETL's pulls of a content store saw and what plate's check
 * registry (`@qti-pie/plate/alpha/checks`) found. Every relation is closed, so a fact once stored
 * is never changed or removed by any login, and what is current is derived.
 *
 * - **Pull** `(store, source) → kind, registry`: one pull, named by the host's own fact of when its
 *   source was read (`source`, the read instant, microseconds since the Unix epoch, a value from
 *   outside), stating what it is (`kind`): a reading of the whole store, a reading of a declared
 *   subset of it, or a plan of it; and the version of the rules that check it (`registry`,
 *   `#checks/pull.ts` registryVersion). Opened by one write; its pages follow.
 * - **PullDone** `(store, source)`: the pull's last page landed, written by its own last write. Only
 *   a done pull is ever current.
 * - **Subject** `(digest) → test, registry, ran, refusals, gated`: what was checked, keyed by the
 *   SHA-256 of a framed encoding of everything the checks read (`#checks/pull.ts` subjectDigestOf),
 *   and sealed: it states how many checks ran on it, how many refusals they wrote and whether it
 *   was declared a gate (0 or 1), each held by the level's laws to its own rows ({@link Checks}),
 *   so no later write adds a run, a refusal or a gate to a stored subject, and a subject runs at
 *   least one check.
 * - **PullTest** `(store, source, test) → digest, registry`: each test a pull's pages saw, once, and
 *   its subject; its test and registry copies are held by containments to its subject's `(digest,
 *   test, registry)` and its pull's `(store, source, registry)`, so a page's subjects are checked
 *   under its pull's registry by construction.
 * - **SubjectGate** `(digest) → grade`, **Ran** `(digest, check)`, **Refusal** `(digest, check, code,
 *   path) → why`: a subject's declared gate, the checks run on it and their refusals, each code one
 *   of its check's ({@link CheckCode}).
 * - **RefusedRecord** `(store, source, line) → identifier, digest, reason`: a record of a pull whose
 *   identifier the test column cannot hold, kept by its place in the pull and its identifier as
 *   written; its SHA-256 and why are PostgreSQL's generated columns, never a host's, and a check
 *   refuses an identifier the test column would admit, so no admitted test is ever kept apart;
 *   never a subject.
 *
 * **Current**, derived in every reader query: a done reading holding a test is current where no
 * done whole-store reading is newer, by source, and no done subset reading newer than it holds the
 * test; so the newest whole reading's tests are current but where a newer subset holds one, a
 * subset's tests only where newer than every whole reading, a test the newest whole reading lacks
 * and no newer subset holds is not current, and a plan is never current. A record kept apart is
 * current state too, by its reading, the same way (`currentRefusedRecords`). Each pull, plan or
 * reading, is read as itself by the `pull*` queries.
 *
 * A pull loaded twice is two facts only where its name differs: the same open, page or close again
 * is `unchanged`.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { LoginLimit } from "@qti-pie/qti/qti/logins.schema.ts";
import { checkCodes, checkIds } from "@qti-pie/plate/alpha/checks";
import { gateGrades } from "@qti-pie/plate/alpha/mastery-gate";
import {
  identifierCharacters,
  identifierMaxBytes,
  identifierPattern,
  storePattern,
} from "#checks/identifier.ts";

/**
 * A test identifier, as the column admits it.
 */
const TestIdentifier = g.str.matchingWithin(g.regex(identifierPattern), identifierMaxBytes);

/**
 * Any text, an identifier the test column refused among them.
 */
const AnyText = g.str.matching(g.regexDotAll("^.*$"));

/**
 * Whether a text is of an admitted identifier's characters alone, the empty text among them: what
 * is left once every character {@link identifierPattern} admits is deleted is empty. grizzle Next
 * matches no constant pattern in a stored relation, so the characters are deleted by
 * `g.translate` ({@link identifierCharacters}, held to the pattern by `identifier.test.ts`).
 *
 * @param text - The text.
 * @returns Whether it holds no other character.
 */
const ofAdmittedCharacters = <V extends string>(text: g.Expr<g.Text, V>) =>
  g.eq(g.translate(text, identifierCharacters, ""), "");

/**
 * A store.
 */
const Store = g.str.matching(g.regex(storePattern));

/**
 * What a pull is: a reading of the whole store, a reading of a declared subset of it, or a plan.
 */
const PullKind = g.unorderedEnumeration("PullKind", ["whole-reading", "subset-reading", "plan"]);

/**
 * Why a record is kept apart: its identifier is empty, longer than the column, or of other
 * characters.
 */
const RecordRefusal = g.unorderedEnumeration("RecordRefusal", [
  "identifier-empty",
  "identifier-too-long",
  "identifier-characters",
]);

/**
 * A reason a record is kept apart, as a value of its type wherever it stands: an enumerated type's
 * member (`RecordRefusal.value`) lowers as an untyped literal, which a generated column's
 * conditional reads as text (GZ0205), so each is written at its type.
 *
 * @param reason - The reason.
 * @returns The reason, a value of `RecordRefusal`.
 */
const refusedFor = (reason: keyof typeof RecordRefusal.value) => g.typed(RecordRefusal.one, reason);

/**
 * Every grade a gate is written for, metis's names in grade order ({@link gateGrades}).
 */
const GateGrade = g.enumeration("GateGrade", gateGrades);

/**
 * Every check of plate's registry ({@link checkIds}), whose order means nothing.
 */
const Check = g.unorderedEnumeration("Check", checkIds);

/**
 * Every pair of a check and one of its codes, as plate's registry states them ({@link checkCodes}).
 */
const checkCodePairs = checkIds.flatMap((check) =>
  checkCodes[check].map((code) => ({ check, code })),
);

/**
 * The first code of `record-readable`, the check every record runs: the code the enumeration's
 * values start from, so they are a non-empty list by type.
 */
const [readableCode, ...readableCodes] = checkCodes["record-readable"];

/**
 * Every code of every check, each once, whose order means nothing.
 */
const Code = g.unorderedEnumeration("Code", [
  readableCode,
  ...new Set(
    [...readableCodes, ...checkCodePairs.map(({ code }) => code)].filter(
      (code) => code !== readableCode,
    ),
  ),
]);

/**
 * Each check's codes, the registry's closed table: a refusal's code is one of its check's.
 */
const CheckCode = g.constant(
  "CheckCode",
  { check: Check.one, code: Code.one },
  (r) => [r.check, r.code],
  checkCodePairs.map(({ check, code }) => ({ check: Check.value[check], code: Code.value[code] })),
);

/**
 * Where in a subject a refusal points: empty for the whole document, else a path the registry
 * writes (`qti-test-part[0]/section[0]/item-ref[3]`, `metadata.notepad`).
 */
const PathField = g.str.matchingWithin(g.regex("^[A-Za-z0-9.\\[\\]/-]*$"), 256);

/**
 * Why, in words, as the registry writes it.
 */
const WhyField = g.str.matching(g.regexDotAll("^.+$"));

/**
 * One pull: its store and source read instant, what it is, and its registry.
 *
 * Its rows, P: one for each pull a host opens (`openPull`), none ever removed (every relation is
 * insert-only), so P is every pull the installation has taken, each run of the ETL taking one.
 */
const Pull = g.relation(
  "Pull",
  { kind: PullKind.one, registry: g.sha256, source: g.natural, store: Store },
  (r) => [r.store, r.source],
);

/**
 * A pull whose last page landed, and what it holds: its tests and its records kept apart, each
 * count held to the pull's own rows by the level's laws (`CheckPulls`), so a page loaded after the
 * close, or a close that miscounts, is refused.
 *
 * Its rows: at most P ({@link Pull}'s), one for each pull closed, keyed by its pull's key.
 */
const PullDone = g.relation(
  "PullDone",
  { refused: g.natural, source: g.natural, store: Store, tests: g.natural },
  (r) => [r.store, r.source],
);

/**
 * What was checked: its digest, its test and the registry it was checked under, and its seal: the
 * checks run on it, the refusals they wrote and its declared gates (0 or 1), each count held to its
 * rows by the level's laws ({@link Checks}).
 */
const Subject = g.relation(
  "Subject",
  {
    digest: g.sha256,
    gated: g.natural,
    ran: g.natural,
    refusals: g.natural,
    registry: g.sha256,
    test: TestIdentifier,
  },
  (r) => [r.digest],
);

/**
 * The gate a subject was declared, and its grade.
 */
const SubjectGate = g.relation("SubjectGate", { digest: g.sha256, grade: GateGrade.one }, (r) => [
  r.digest,
]);

/**
 * Each test a pull saw, its subject, and the registry both share: its test and registry copies held
 * to its subject's and its pull's by the containments below.
 *
 * Its rows: T_p of a pull p, one for each test its pages saw, once by its key, so at most the tests
 * of what its reading reads (a whole reading every test of the store, a subset reading its subset,
 * a plan its entries); none is removed, so it holds the sum of T_p over every pull ever taken, at
 * most P times the largest store's tests.
 */
const PullTest = g.relation(
  "PullTest",
  { digest: g.sha256, registry: g.sha256, source: g.natural, store: Store, test: TestIdentifier },
  (r) => [r.store, r.source, r.test],
);

/**
 * A record of a pull kept apart: its place in the pull, its identifier as written, and, computed by
 * PostgreSQL from it, never written by a host, its identifier's SHA-256 and why the column refused
 * it (empty; of the column's characters, so too long; else of other characters).
 *
 * Its rows: R_p of a pull p, one for each record it read whose identifier the test column refuses,
 * by its line, so at most the records the pull read; none is removed, so it holds the sum of R_p
 * over every pull ever taken.
 */
const RefusedRecord = g.relation(
  "RefusedRecord",
  g.withComputed(
    { identifier: AnyText, line: g.natural, source: g.natural, store: Store },
    (r) => ({
      digest: g.computed(g.sha256, g.sha256Of(r.identifier)),
      reason: g.computed(
        RecordRefusal.one,
        g.cond(
          g.eq(r.identifier, ""),
          refusedFor("identifier-empty"),
          g.cond(
            ofAdmittedCharacters(r.identifier),
            refusedFor("identifier-too-long"),
            refusedFor("identifier-characters"),
          ),
        ),
      ),
    }),
  ),
  (r) => [r.store, r.source, r.line],
);

/**
 * Each check run on a subject.
 */
const Ran = g.relation("Ran", { check: Check.one, digest: g.sha256 }, (r) => [r.digest, r.check]);

/**
 * One refusal of one check of a subject.
 */
const Refusal = g.relation(
  "Refusal",
  {
    check: Check.one,
    code: Code.one,
    digest: g.sha256,
    path: PathField,
    why: WhyField,
  },
  (r) => [r.digest, r.check, r.code, r.path],
);

/**
 * The stored facts, the layer `checks_core` (v1's `Checks`; the top layer is v1's `CheckPulls`):
 * pulls, their pages' subjects and kept-apart records, the checks run on each
 * subject and their refusals. A pull's done fact, subjects and kept-apart records are of a pull; a
 * gate, a run and a refusal are of a subject, a refusal of a run, its code one of its check's.
 */
export const ChecksCore = g.schema(
  "checks_core",
  [CheckCode, Pull, PullDone, Subject, SubjectGate, PullTest, RefusedRecord, Ran, Refusal],
  [
    g.inclusion(
      "PullDone_store_source_in_Pull_store_source",
      g.hidden,
      g.on(PullDone, (x) => [x.store, x.source]),
      g.on(Pull, (x) => [x.store, x.source]),
    ),
    g.inclusion(
      "PullTest_store_source_registry_in_Pull_store_source_registry",
      g.hidden,
      g.on(PullTest, (x) => [x.store, x.source, x.registry]),
      g.on(Pull, (x) => [x.store, x.source, x.registry]),
    ),
    g.inclusion(
      "PullTest_digest_test_registry_in_Subject_digest_test_registry",
      g.hidden,
      g.on(PullTest, (x) => [x.digest, x.test, x.registry]),
      g.on(Subject, (x) => [x.digest, x.test, x.registry]),
    ),
    g.inclusion(
      "RefusedRecord_store_source_in_Pull_store_source",
      g.hidden,
      g.on(RefusedRecord, (x) => [x.store, x.source]),
      g.on(Pull, (x) => [x.store, x.source]),
    ),
    g.tupleConstraint("RefusedRecordIsRefused", g.hidden, RefusedRecord, (r) =>
      g.or(
        g.eq(r.identifier, ""),
        g.not(ofAdmittedCharacters(r.identifier)),
        g.gt(g.octetLength(r.identifier), BigInt(identifierMaxBytes)),
      ),
    ),
    g.inclusion(
      "SubjectGate_digest_in_Subject_digest",
      g.hidden,
      g.on(SubjectGate, (x) => [x.digest]),
      g.on(Subject, (x) => [x.digest]),
    ),
    g.inclusion(
      "Ran_digest_in_Subject_digest",
      g.hidden,
      g.on(Ran, (x) => [x.digest]),
      g.on(Subject, (x) => [x.digest]),
    ),
    g.inclusion(
      "Refusal_digest_check_in_Ran_digest_check",
      g.hidden,
      g.on(Refusal, (x) => [x.digest, x.check]),
      g.on(Ran, (x) => [x.digest, x.check]),
    ),
    g.inclusion(
      "Refusal_check_code_in_CheckCode_check_code",
      g.hidden,
      g.on(Refusal, (x) => [x.check, x.code]),
      g.on(CheckCode, (x) => [x.check, x.code]),
    ),
    g.lockGroup("PullUnit", { source: g.natural, store: Store }, g.anyFirstInsert, g.keyed, g.kept),
    g.lockGroup("SubjectUnit", { digest: g.sha256 }, g.anyFirstInsert, g.keyed, g.kept),
  ],
);

/**
 * How many tests each pull that holds one holds, as `r.count()` states it (an `int8`); its pull's
 * {@link TestTally} reads it as the `natural` the done fact states.
 */
const TestCount = g.derivedRelation("TestCount", (r) => {
  const { source, store, test } = r.vars({ pulled: PullTest }).pulled;

  return r.atom(PullTest, { source, store, test }).project({ n: r.count(), source, store });
});

/**
 * How many tests each pull holds: a count of its tests, and 0 for a pull that holds none, an arm
 * the law needs, since a count over no rows derives no row.
 */
const TestTally = g
  .derivedRelation("TestTally", (r) => {
    const { n, source, store } = r.vars({ counted: TestCount }).counted;

    return r
      .atom(TestCount, { n, source, store })
      .project({ n: g.cast(g.natural, n), source, store });
  })
  .rule((r) => {
    const { source, store } = r.vars({ pull: Pull }).pull;

    return r
      .atom(Pull, { source, store })
      .select(r.antijoin(PullTest, { source, store }))
      .project({ n: g.natural.of(0n), source, store });
  });

/**
 * How many records each pull that kept one apart kept apart, as `r.count()` states it (an `int8`).
 */
const RefusalCount = g.derivedRelation("RefusalCount", (r) => {
  const { line, source, store } = r.vars({ kept: RefusedRecord }).kept;

  return r.atom(RefusedRecord, { line, source, store }).project({ n: r.count(), source, store });
});

/**
 * How many records each pull kept apart: a count of them, and 0 for a pull that kept none.
 */
const RefusalTally = g
  .derivedRelation("RefusalTally", (r) => {
    const { n, source, store } = r.vars({ counted: RefusalCount }).counted;

    return r
      .atom(RefusalCount, { n, source, store })
      .project({ n: g.cast(g.natural, n), source, store });
  })
  .rule((r) => {
    const { source, store } = r.vars({ pull: Pull }).pull;

    return r
      .atom(Pull, { source, store })
      .select(r.antijoin(RefusedRecord, { source, store }))
      .project({ n: g.natural.of(0n), source, store });
  });

/**
 * How many checks ran on each subject that ran one, as `r.count()` states it (an `int8`).
 */
const SubjectRanCount = g.derivedRelation("SubjectRanCount", (r) => {
  const { check, digest } = r.vars({ run: Ran }).run;

  return r.atom(Ran, { check, digest }).project({ digest, n: r.count() });
});

/**
 * How many checks ran on each subject: a count of its runs, with no arm for a subject that ran
 * none, so a subject that states no run is held to no row and refused: every record runs at least
 * `record-readable`.
 */
const SubjectRanTally = g.derivedRelation("SubjectRanTally", (r) => {
  const { digest, n } = r.vars({ counted: SubjectRanCount }).counted;

  return r.atom(SubjectRanCount, { digest, n }).project({ digest, n: g.cast(g.natural, n) });
});

/**
 * How many refusals each subject whose checks wrote one has, as `r.count()` states it (an `int8`).
 */
const SubjectRefusalCount = g.derivedRelation("SubjectRefusalCount", (r) => {
  const { check, code, digest, path } = r.vars({ refused: Refusal }).refused;

  return r.atom(Refusal, { check, code, digest, path }).project({ digest, n: r.count() });
});

/**
 * How many refusals each subject's checks wrote: a count of them, and 0 for a subject they passed.
 */
const SubjectRefusalTally = g
  .derivedRelation("SubjectRefusalTally", (r) => {
    const { digest, n } = r.vars({ counted: SubjectRefusalCount }).counted;

    return r.atom(SubjectRefusalCount, { digest, n }).project({ digest, n: g.cast(g.natural, n) });
  })
  .rule((r) => {
    const { digest } = r.vars({ subject: Subject }).subject;

    return r
      .atom(Subject, { digest })
      .select(r.antijoin(Refusal, { digest }))
      .project({ digest, n: g.natural.of(0n) });
  });

/**
 * How many gates each subject declared one was declared, as `r.count()` states it (an `int8`): 1,
 * its digest keying its gate.
 */
const SubjectGateCount = g.derivedRelation("SubjectGateCount", (r) => {
  const { digest, grade } = r.vars({ gate: SubjectGate }).gate;

  return r.atom(SubjectGate, { digest, grade }).project({ digest, n: r.count() });
});

/**
 * How many gates each subject was declared: 1 for a subject declared one, its digest keying its
 * gate, and 0 for one declared none.
 */
const SubjectGateTally = g
  .derivedRelation("SubjectGateTally", (r) => {
    const { digest, n } = r.vars({ counted: SubjectGateCount }).counted;

    return r.atom(SubjectGateCount, { digest, n }).project({ digest, n: g.cast(g.natural, n) });
  })
  .rule((r) => {
    const { digest } = r.vars({ subject: Subject }).subject;

    return r
      .atom(Subject, { digest })
      .select(r.antijoin(SubjectGate, { digest }))
      .project({ digest, n: g.natural.of(0n) });
  });

/**
 * The level as served, the installation's top layer `checks`: the stored facts, the closed-pull
 * laws and the sealed-subject laws. A pull's done fact states its tests and its records kept apart
 * as its rows count them, so its close is held to the pages that landed before it, and a page after
 * the close breaks the count its done fact states (grizzle main, 2026-12-01, item 3). Each pull is
 * a lock group (`PullUnit`), so a close reads its own counts alone. A subject states its runs, its
 * refusals and its gates as its rows count them, so a run, a refusal or a gate written after its
 * subject breaks the count the subject states: what a subject's checks found is fixed by the write
 * that first stored it. Each subject is a lock group (`SubjectUnit`), its runs, refusals and gate
 * under it, so a write of a subject's rows holds its digest and reads its own counts alone.
 */
export const Checks = g.layer(
  "checks",
  [ChecksCore],
  [
    TestCount,
    TestTally,
    RefusalCount,
    RefusalTally,
    SubjectRanCount,
    SubjectRanTally,
    SubjectRefusalCount,
    SubjectRefusalTally,
    SubjectGateCount,
    SubjectGateTally,
  ],
  [
    g.inclusion(
      "PullDone_store_source_tests_in_TestTally_store_source_n",
      g.hidden,
      g.on(PullDone, (x) => [x.store, x.source, x.tests]),
      g.on(TestTally, (x) => [x.store, x.source, x.n]),
    ),
    g.inclusion(
      "PullDone_store_source_refused_in_RefusalTally_store_source_n",
      g.hidden,
      g.on(PullDone, (x) => [x.store, x.source, x.refused]),
      g.on(RefusalTally, (x) => [x.store, x.source, x.n]),
    ),
    g.inclusion(
      "Subject_digest_ran_in_SubjectRanTally_digest_n",
      g.hidden,
      g.on(Subject, (x) => [x.digest, x.ran]),
      g.on(SubjectRanTally, (x) => [x.digest, x.n]),
    ),
    g.inclusion(
      "Subject_digest_refusals_in_SubjectRefusalTally_digest_n",
      g.hidden,
      g.on(Subject, (x) => [x.digest, x.refusals]),
      g.on(SubjectRefusalTally, (x) => [x.digest, x.n]),
    ),
    g.inclusion(
      "Subject_digest_gated_in_SubjectGateTally_digest_n",
      g.hidden,
      g.on(Subject, (x) => [x.digest, x.gated]),
      g.on(SubjectGateTally, (x) => [x.digest, x.n]),
    ),
  ],
);

/**
 * A pull opened: its one row, given as the call's facts. The same pull opened again as given
 * changes nothing; another kind or registry at its store and source is refused on its key.
 */
const openPull = g.updateProgram(
  "openPull",
  Checks,
  g.call,
  g
    .transition(Checks)
    .params({ pull: g.tuplesOf(Pull) })
    .changes((u, p) => [u.insert(Pull, p.pull)]),
  [],
  [],
  () => [],
);

/**
 * One page of a pull loaded, all given as the call's facts, one ChangeSet: its subjects, their
 * gates and runs, its pull's subjects, kept-apart records and refusals. A subject an earlier page
 * loaded as given changes nothing; a test a pull already holds under another subject is refused by
 * the key over its named subjects; a run, a refusal or a gate of a subject stored before is
 * refused by the subject's seal. A page of 5,000 records loads as one ChangeSet
 * (`load.db.test.ts`, "the 5k page loads").
 */
const loadPullPage = g.updateProgram(
  "loadPullPage",
  Checks,
  g.call,
  g
    .transition(Checks)
    .params({
      subject: g.tuplesOf(Subject),
      subjectGate: g.tuplesOf(SubjectGate),
      ran: g.tuplesOf(Ran),
      pullTest: g.tuplesOf(PullTest),
      refusedRecord: g.tuplesOf(RefusedRecord),
      refusal: g.tuplesOf(Refusal),
    })
    .changes((u, p) => [
      u.insert(Subject, p.subject),
      u.insert(SubjectGate, p.subjectGate),
      u.insert(Ran, p.ran),
      u.insert(PullTest, p.pullTest),
      u.insert(RefusedRecord, p.refusedRecord),
      u.insert(Refusal, p.refusal),
    ]),
  [],
  [],
  () => [],
);

/**
 * A pull closed: its done fact. A page loaded after it is refused by the done pull's tallies
 * (`PullDone(store, source, tests) in TestTally(store, source, n)` and its refused twin), since it
 * would change what the done pull holds.
 */
const closePull = g.updateProgram(
  "closePull",
  Checks,
  g.call,
  g
    .transition(Checks)
    .params({ pullDone: g.tuplesOf(PullDone) })
    .changes((u, p) => [u.insert(PullDone, p.pullDone)]),
  [],
  [],
  () => [],
);

/**
 * Each test of a store and each source read before a done subset reading of the store that holds
 * the test.
 */
const subsetNewer = g.query("subsetNewer", Checks).rule((r) => {
  const { source: subset, store, test } = r.vars({ held: PullTest }).held;
  const { source } = r.vars({ older: Pull }).older;

  return r
    .atom(PullTest, { source: subset, store, test })
    .atom(Pull, { kind: "subset-reading", source: subset, store })
    .atom(PullDone, { source: subset, store })
    .atom(Pull, { source, store })
    .select(g.gt(subset, source))
    .project({ source, store, test });
});

/**
 * Each identifier kept apart in a store and each source read before a done subset reading of the
 * store that kept it apart.
 */
const subsetNewerApart = g.query("subsetNewerApart", Checks).rule((r) => {
  const { digest, line, source: subset, store } = r.vars({ kept: RefusedRecord }).kept;
  const { source } = r.vars({ older: Pull }).older;

  return r
    .atom(RefusedRecord, { digest, line, source: subset, store })
    .atom(Pull, { kind: "subset-reading", source: subset, store })
    .atom(PullDone, { source: subset, store })
    .atom(Pull, { source, store })
    .select(g.gt(subset, source))
    .project({ digest, source, store });
});

/**
 * Each store and each source read before a done whole-store reading of the store.
 */
const wholeNewer = g.query("wholeNewer", Checks).rule((r) => {
  const { source: whole, store } = r.vars({ whole: Pull }).whole;
  const { source } = r.vars({ older: Pull }).older;

  return r
    .atom(Pull, { kind: "whole-reading", source: whole, store })
    .atom(PullDone, { source: whole, store })
    .atom(Pull, { source, store })
    .select(g.gt(whole, source))
    .project({ source, store });
});

/**
 * Each done reading, whole or subset, of a store: the pulls current is drawn from.
 */
const doneReadings = g
  .query("doneReadings", Checks)
  .rule((r) => {
    const { source, store } = r.vars({ reading: Pull }).reading;

    return r
      .atom(Pull, { kind: "whole-reading", source, store })
      .atom(PullDone, { source, store })
      .project({ source, store });
  })
  .rule((r) => {
    const { source, store } = r.vars({ reading: Pull }).reading;

    return r
      .atom(Pull, { kind: "subset-reading", source, store })
      .atom(PullDone, { source, store })
      .project({ source, store });
  });

/**
 * Each pull that is no done reading: a plan, or a pull not yet done.
 */
const notReading = g.query("notReading", Checks).rule((r) => {
  const { source, store } = r.vars({ pull: Pull }).pull;

  return r
    .atom(Pull, { source, store })
    .select(r.antijoin(doneReadings.bind({}), { source, store }))
    .project({ source, store });
});

/**
 * Each current refusal: its store, test, source, check, code, path and why.
 *
 * Scans `PullTest` (`.scans`), reading its rows ({@link PullTest}), the sum of T_p over every pull:
 * it asks whether each test of each pull is current, which no key of the call names: the newest
 * done reading of its store decides, so every pull's tests are read. Each row read probes the rest
 * by a key it binds: each test's refusals by its subject's digest.
 */
const currentRefusals = g
  .query("currentRefusals", Checks)
  .scans(PullTest)
  .rule((r) => {
    const { digest, source, store, test } = r.vars({ current: PullTest }).current;
    const { check, code, path, why } = r.vars({ refusal: Refusal }).refusal;

    return r
      .atom(PullTest, { digest, source, store, test })
      .select(
        g.and(
          r.antijoin(notReading.bind({}), { source, store }),
          r.antijoin(subsetNewer.bind({}), { source, store, test }),
          r.antijoin(wholeNewer.bind({}), { source, store }),
        ),
      )
      .atom(Refusal, { check, code, digest, path, why })
      .project({ check, code, path, source, store, test, why });
  });

/**
 * Each current pass: a check run on a test's current subject that wrote no refusal.
 *
 * Scans `PullTest` (`.scans`), reading its rows ({@link PullTest}), the sum of T_p over every pull:
 * it asks whether each test of each pull is current, which no key of the call names: the newest
 * done reading of its store decides, so every pull's tests are read. Each row read probes the rest
 * by a key it binds: each test's runs by its subject's digest, each run's refusals by key.
 */
const currentPasses = g
  .query("currentPasses", Checks)
  .scans(PullTest)
  .rule((r) => {
    const { digest, source, store, test } = r.vars({ current: PullTest }).current;
    const { check } = r.vars({ ran: Ran }).ran;

    return r
      .atom(PullTest, { digest, source, store, test })
      .select(
        g.and(
          r.antijoin(notReading.bind({}), { source, store }),
          r.antijoin(subsetNewer.bind({}), { source, store, test }),
          r.antijoin(wholeNewer.bind({}), { source, store }),
        ),
      )
      .atom(Ran, { check, digest })
      .select(r.antijoin(Refusal, { check, digest }))
      .project({ check, source, store, test });
  });

/**
 * Each current record kept apart: its store, source, line, identifier and why.
 *
 * Scans `RefusedRecord` (`.scans`), reading its rows ({@link RefusedRecord}), the sum of R_p over
 * every pull: it asks whether each record each pull kept apart is current, which no key of the call
 * names: the newest done reading of its store decides, so every pull's records are read. The
 * current-state antijoins each row meets are probed by the keys it binds.
 */
const currentRefusedRecords = g
  .query("currentRefusedRecords", Checks)
  .scans(RefusedRecord)
  .rule((r) => {
    const { digest, identifier, line, reason, source, store } = r.vars({
      kept: RefusedRecord,
    }).kept;

    return r
      .atom(RefusedRecord, { digest, identifier, line, reason, source, store })
      .select(
        g.and(
          r.antijoin(notReading.bind({}), { source, store }),
          r.antijoin(subsetNewerApart.bind({}), { digest, source, store }),
          r.antijoin(wholeNewer.bind({}), { source, store }),
        ),
      )
      .project({ identifier, line, reason, source, store });
  });

/**
 * Each check run on a subject that wrote no refusal of it.
 */
const passedRuns = g.query("passedRuns", Checks).rule((r) => {
  const { check, digest } = r.vars({ ran: Ran }).ran;

  return r
    .atom(Ran, { check, digest })
    .select(r.antijoin(Refusal, { check, digest }))
    .project({ check, digest });
});

/**
 * Of each store, how many tests are current.
 *
 * Scans `PullTest` (`.scans`), reading its rows ({@link PullTest}), the sum of T_p over every pull:
 * it asks whether each test of each pull is current, which no key of the call names: the newest
 * done reading of its store decides, so every pull's tests are read. The current-state antijoins
 * each row meets are probed by the keys it binds.
 */
const currentTestCounts = g
  .query("currentTestCounts", Checks)
  .scans(PullTest)
  .rule((r) => {
    const { digest, source, store, test } = r.vars({ current: PullTest }).current;

    return r
      .atom(PullTest, { digest, source, store, test })
      .select(
        g.and(
          r.antijoin(notReading.bind({}), { source, store }),
          r.antijoin(subsetNewer.bind({}), { source, store, test }),
          r.antijoin(wholeNewer.bind({}), { source, store }),
        ),
      )
      .project({ store, tests: r.count() });
  });

/**
 * Of each store, how many records kept apart are current.
 *
 * Scans `RefusedRecord` (`.scans`), reading its rows ({@link RefusedRecord}), the sum of R_p over
 * every pull: it asks whether each record each pull kept apart is current, which no key of the call
 * names: the newest done reading of its store decides, so every pull's records are read. The
 * current-state antijoins each row meets are probed by the keys it binds.
 */
const currentRefusedRecordCounts = g
  .query("currentRefusedRecordCounts", Checks)
  .scans(RefusedRecord)
  .rule((r) => {
    const { digest, line, source, store } = r.vars({ kept: RefusedRecord }).kept;

    return r
      .atom(RefusedRecord, { digest, line, source, store })
      .select(
        g.and(
          r.antijoin(notReading.bind({}), { source, store }),
          r.antijoin(subsetNewerApart.bind({}), { digest, source, store }),
          r.antijoin(wholeNewer.bind({}), { source, store }),
        ),
      )
      .project({ records: r.count(), store });
  });

/**
 * Of each store, for each check, how many current tests passed it.
 *
 * Scans `PullTest` (`.scans`), reading its rows ({@link PullTest}), the sum of T_p over every pull:
 * it asks whether each test of each pull is current, which no key of the call names: the newest
 * done reading of its store decides, so every pull's tests are read. Each row read probes the rest
 * by a key it binds: each test's runs by its subject's digest, each run's refusals by key.
 */
const currentPassCounts = g
  .query("currentPassCounts", Checks)
  .scans(PullTest)
  .rule((r) => {
    const { digest, source, store, test } = r.vars({ current: PullTest }).current;
    const { check } = r.vars({ ran: Ran }).ran;

    return r
      .atom(PullTest, { digest, source, store, test })
      .select(
        g.and(
          r.antijoin(notReading.bind({}), { source, store }),
          r.antijoin(subsetNewer.bind({}), { source, store, test }),
          r.antijoin(wholeNewer.bind({}), { source, store }),
        ),
      )
      .atom(Ran, { check, digest })
      .select(r.antijoin(Refusal, { check, digest }))
      .project({ check, store, tests: r.count() });
  });

/**
 * Of each store, for each check, how many current tests it refused.
 *
 * Scans `PullTest` (`.scans`), reading its rows ({@link PullTest}), the sum of T_p over every pull:
 * it asks whether each test of each pull is current, which no key of the call names: the newest
 * done reading of its store decides, so every pull's tests are read. Each row read probes the rest
 * by a key it binds: each test's runs by its subject's digest, each run's refusals by key.
 */
const currentRefusedCounts = g
  .query("currentRefusedCounts", Checks)
  .scans(PullTest)
  .rule((r) => {
    const { digest, source, store, test } = r.vars({ current: PullTest }).current;
    const { check } = r.vars({ ran: Ran }).ran;

    return r
      .atom(PullTest, { digest, source, store, test })
      .select(
        g.and(
          r.antijoin(notReading.bind({}), { source, store }),
          r.antijoin(subsetNewer.bind({}), { source, store, test }),
          r.antijoin(wholeNewer.bind({}), { source, store }),
        ),
      )
      .atom(Ran, { check, digest })
      .select(r.antijoin(passedRuns.bind({}), { check, digest }))
      .project({ check, store, tests: r.count() });
  });

/**
 * Of each done pull, plan or reading, for each check, how many of its tests it refused: a plan
 * read as itself, never as current.
 *
 * Scans `Pull` (`.scans`), reading its rows ({@link Pull}), P: it answers each pull as itself,
 * which no key of the call names. Each row read probes the rest by a key it binds: each pull's done
 * fact by key, its tests by its key's prefix (T_p), their runs by digest, each run's refusals by
 * key.
 */
const pullRefusedCounts = g
  .query("pullRefusedCounts", Checks)
  .scans(Pull)
  .rule((r) => {
    const { kind, source, store } = r.vars({ pull: Pull }).pull;
    const { digest, test } = r.vars({ test: PullTest }).test;
    const { check } = r.vars({ ran: Ran }).ran;

    return r
      .atom(Pull, { kind, source, store })
      .atom(PullDone, { source, store })
      .atom(PullTest, { digest, source, store, test })
      .atom(Ran, { check, digest })
      .select(r.antijoin(passedRuns.bind({}), { check, digest }))
      .project({ check, kind, source, store, tests: r.count() });
  });

/**
 * Of each done pull, for each check, how many of its tests passed it.
 *
 * Scans `Pull` (`.scans`), reading its rows ({@link Pull}), P: it answers each pull as itself,
 * which no key of the call names. Each row read probes the rest by a key it binds: each pull's done
 * fact by key, its tests by its key's prefix (T_p), their runs by digest, each run's refusals by
 * key.
 */
const pullPassCounts = g
  .query("pullPassCounts", Checks)
  .scans(Pull)
  .rule((r) => {
    const { kind, source, store } = r.vars({ pull: Pull }).pull;
    const { digest, test } = r.vars({ test: PullTest }).test;
    const { check } = r.vars({ ran: Ran }).ran;

    return r
      .atom(Pull, { kind, source, store })
      .atom(PullDone, { source, store })
      .atom(PullTest, { digest, source, store, test })
      .atom(Ran, { check, digest })
      .select(r.antijoin(Refusal, { check, digest }))
      .project({ check, kind, source, store, tests: r.count() });
  });

/**
 * Every pull, what it states, the registry that checked it among them.
 *
 * Scans `Pull` (`.scans`), reading its rows ({@link Pull}), P: it answers every pull, which no key
 * of the call names.
 */
const pulls = g
  .query("pulls", Checks)
  .scans(Pull)
  .rule((r) => {
    const { kind, registry, source, store } = r.vars({ pull: Pull }).pull;

    return r
      .atom(Pull, { kind, registry, source, store })
      .project({ kind, registry, source, store });
  });

/**
 * Every done pull.
 *
 * Scans `PullDone` (`.scans`), reading its rows ({@link PullDone}), at most P: it answers every
 * done pull, which no key of the call names.
 */
const donePulls = g
  .query("donePulls", Checks)
  .scans(PullDone)
  .rule((r) => {
    const { source, store } = r.vars({ done: PullDone }).done;

    return r.atom(PullDone, { source, store }).project({ source, store });
  });

/**
 * Every record a pull kept apart.
 *
 * Scans `RefusedRecord` (`.scans`), reading its rows ({@link RefusedRecord}), the sum of R_p over
 * every pull: it answers every record every pull kept apart, which no key of the call names.
 */
const refusedRecords = g
  .query("refusedRecords", Checks)
  .scans(RefusedRecord)
  .rule((r) => {
    const { digest, identifier, line, reason, source, store } = r.vars({
      refused: RefusedRecord,
    }).refused;

    return r
      .atom(RefusedRecord, { digest, identifier, line, reason, source, store })
      .project({ digest, identifier, line, reason, source, store });
  });

/**
 * The reads a query of the reader serves is built over, each a query of its own the served reads
 * bind as a source: exported, since grizzle's descOf reaches a declaration only through a module's
 * exports.
 */
export const checkReadParts = [
  doneReadings,
  notReading,
  passedRuns,
  subsetNewer,
  subsetNewerApart,
  wholeNewer,
] as const;

/**
 * The reader's reads: the current state, each pull as itself, and every pull.
 */
export const readerReads = [
  currentPassCounts,
  currentPasses,
  currentRefusals,
  currentRefusedCounts,
  currentRefusedRecordCounts,
  currentRefusedRecords,
  currentTestCounts,
  donePulls,
  pullPassCounts,
  pullRefusedCounts,
  pulls,
  refusedRecords,
] as const;

/**
 * The loader's writes: a pull opened, a page of it loaded, and the pull closed.
 */
export const loaderWrites = [closePull, loadPullPage, openPull] as const;

/**
 * A read of every stored relation whole, every attribute of every row: what v1's roles granted
 * both principals (`g.wholeEntriesOf`-style entries naming each relation whole).
 *
 * @param principal - The principal granted the reads.
 * @returns One read policy for each stored relation.
 */
const readsWhole = (principal: g.Principal): ReadonlyArray<g.Policy> => [
  g.readPolicy(principal, Pull, (r) => [r.kind, r.registry, r.source, r.store], g.allTuples),
  g.readPolicy(principal, PullDone, (r) => [r.refused, r.source, r.store, r.tests], g.allTuples),
  g.readPolicy(
    principal,
    PullTest,
    (r) => [r.digest, r.registry, r.source, r.store, r.test],
    g.allTuples,
  ),
  g.readPolicy(principal, Ran, (r) => [r.check, r.digest], g.allTuples),
  g.readPolicy(principal, Refusal, (r) => [r.check, r.code, r.digest, r.path, r.why], g.allTuples),
  g.readPolicy(
    principal,
    RefusedRecord,
    (r) => [r.digest, r.identifier, r.line, r.reason, r.source, r.store],
    g.allTuples,
  ),
  g.readPolicy(
    principal,
    Subject,
    (r) => [r.digest, r.gated, r.ran, r.refusals, r.registry, r.test],
    g.allTuples,
  ),
  g.readPolicy(principal, SubjectGate, (r) => [r.digest, r.grade], g.allTuples),
];

/**
 * An insert into every stored relation, any tuple: v1's loader role's `g.writesUnder("insert",
 * ...)` over each.
 *
 * @param principal - The principal granted the inserts.
 * @returns One insert policy for each stored relation.
 */
const insertsWhole = (principal: g.Principal): ReadonlyArray<g.Policy> => [
  g.insertPolicy(principal, Pull, g.allTuples),
  g.insertPolicy(principal, PullDone, g.allTuples),
  g.insertPolicy(principal, PullTest, g.allTuples),
  g.insertPolicy(principal, Ran, g.allTuples),
  g.insertPolicy(principal, Refusal, g.allTuples),
  g.insertPolicy(principal, RefusedRecord, g.allTuples),
  g.insertPolicy(principal, Subject, g.allTuples),
  g.insertPolicy(principal, SubjectGate, g.allTuples),
];

/**
 * The most one call of `check_loader` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: a login a load from another network (the ETL) uses: twice the measured local worst server
 * time, plus the time to send the largest batch's bytes at a network floor of 100 Mbit/s, since the
 * server's clock includes receiving the parameters and the load runs from another network.
 * Arithmetic: loadPullPage of a page of 20,000 real TimeBack test records, every subject new, first
 * load 16,052.057 ms (repeats 2,147.794 and 2,275.546); 2 x 16,052.057 = 32,104.114; the page's
 * 114,102,036 bytes of input at 12,500 bytes/ms = 9,128.163 ms; 41,232.277, rounded up. A page is
 * the host's choice: a larger page takes proportionally longer, so the host sizes its pages within
 * this.
 *
 * @limitKind provisional
 * @owner checks' check_loader (`#checks/schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm, and its page's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/pantry/checks-worst.json matched to pantry/cspans.jsonl (packages/checks/src/sla-worst.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const checkLoaderSla = 41233;

/**
 * The ETL's login: a pull opened, its pages loaded, and closed, at the connection limit its
 * installation states (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const checkLoaderOf = (limit: LoginLimit) => {
  const loader = g.principal("loader", Checks, [], [], [...loaderWrites], [], []);
  const policies = [...readsWhole(loader), ...insertsWhole(loader)];

  return {
    loader,
    loaderPolicies: policies,
    checkLoader: g.loginRole("check_loader", Checks, [loader], limit.connections, checkLoaderSla),
  };
};

/**
 * The most one call of `check_reader` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: an interactive login: twice the measured local worst server time, the fresh session's first
 * call (planning and compile) among the calls measured. Arithmetic: currentPassCounts over the
 * loaded store (about 21,000 tests over 6 pulls), cold 3,731.739 ms; currentRefusedCounts warm
 * 3,569.276; worst 3,731.739; 2 x 3,731.739 = 7,463.478, rounded up. It grows with the store.
 *
 * @limitKind provisional
 * @owner checks' check_reader (`#checks/schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm
 * @evidence ~/.cache/qti-pie/sla-measure/pantry/checks-worst.json matched to pantry/cspans.jsonl (packages/checks/src/sla-worst.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const checkReaderSla = 7464;

/**
 * The readers' login: the current state, each pull as itself, and every pull, each read answered
 * at its call's instant and never live, so the login needs no live source, at the connection limit
 * its installation states (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const checkReaderOf = (limit: LoginLimit) => {
  const reader = g.principal("reader", Checks, [], [...readerReads], [], [], []);
  const policies = readsWhole(reader);

  return {
    reader,
    readerPolicies: policies,
    checkReader: g.loginRole("check_reader", Checks, [reader], limit.connections, checkReaderSla),
  };
};
