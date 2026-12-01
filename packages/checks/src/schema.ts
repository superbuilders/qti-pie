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
 * - **Subject** `(digest) → test, registry`: what was checked, keyed by the SHA-256 of a framed
 *   encoding of everything the checks read (`#checks/pull.ts` subjectDigestOf).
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
import {
  answered,
  ChangeSet,
  check as rowCheck,
  closed,
  closedId,
  contained,
  Crypto,
  derived,
  generated,
  login,
  Logic,
  natural,
  on,
  query,
  relation,
  role,
  schema,
  sha256,
  str,
  Text,
  unit,
  v,
  workload,
} from "@bjornpagen/grizzle";
import { checkCodes, checkIds } from "@qti-pie/plate/alpha/checks";
import { gateGrades } from "@qti-pie/plate/alpha/mastery-gate";
import { identifierMaxBytes, identifierPattern, storePattern } from "#checks/identifier.ts";

/**
 * A test identifier, as the column admits it.
 */
const TestIdentifier = str.bytes(identifierMaxBytes, str.regex(identifierPattern));

/**
 * Any text, an identifier the test column refused among them.
 */
const AnyText = str.regex("^.*$", "su");

/**
 * An admitted identifier's characters, as a pattern a generated field matches.
 */
const admittedIdentifier = Text.pattern(identifierPattern);

/**
 * A store.
 */
const Store = str.regex(storePattern);

/**
 * What a pull is: a reading of the whole store, a reading of a declared subset of it, or a plan.
 */
const PullKind = closed.unordered("PullKind", ["whole-reading", "subset-reading", "plan"]);

/**
 * Why a record is kept apart: its identifier is empty, longer than the column, or of other
 * characters.
 */
const RecordRefusal = closed.unordered("RecordRefusal", [
  "identifier-empty",
  "identifier-too-long",
  "identifier-characters",
]);

/**
 * Every grade a gate is written for, metis's names in grade order ({@link gateGrades}).
 */
const GateGrade = closed.ordered("GateGrade", gateGrades);

/**
 * Every check of plate's registry ({@link checkIds}), whose order means nothing.
 */
const Check = closed.unordered("Check", checkIds);

/**
 * Every pair of a check and one of its codes, as plate's registry states them ({@link checkCodes}).
 */
const checkCodePairs = checkIds.flatMap((check) =>
  checkCodes[check].map((code) => ({ check, code })),
);

/**
 * Every code of every check, each once, whose order means nothing.
 */
const Code = closed.unordered("Code", [...new Set(checkCodePairs.map(({ code }) => code))]);

/**
 * Each check's codes, the registry's closed table: a refusal's code is one of its check's.
 */
const CheckCode = closed.relation(
  "CheckCode",
  { check: closedId(Check), code: closedId(Code) },
  ["check", "code"],
  checkCodePairs,
);

/**
 * Where in a subject a refusal points: empty for the whole document, else a path the registry
 * writes (`qti-test-part[0]/section[0]/item-ref[3]`, `metadata.notepad`).
 */
const PathField = str.bytes(256, str.regex("^[A-Za-z0-9.\\[\\]/-]*$"));

/**
 * Why, in words, as the registry writes it.
 */
const WhyField = str.regex("^.+$", "su");

/**
 * One pull: its store and source read instant, what it is, and its registry.
 */
const Pull = relation(
  "Pull",
  { kind: closedId(PullKind), registry: sha256, source: natural, store: Store },
  ["store", "source"],
);

/**
 * A pull whose last page landed, and what it holds: its tests and its records kept apart, each
 * count held to the pull's own rows by the level's laws (`CheckPulls`), so a page loaded after the
 * close, or a close that miscounts, is refused.
 */
const PullDone = relation(
  "PullDone",
  { refused: natural, source: natural, store: Store, tests: natural },
  ["store", "source"],
);

/**
 * What was checked: its digest, its test and the registry it was checked under.
 */
const Subject = relation("Subject", { digest: sha256, registry: sha256, test: TestIdentifier }, [
  "digest",
]);

/**
 * The gate a subject was declared, and its grade.
 */
const SubjectGate = relation("SubjectGate", { digest: sha256, grade: closedId(GateGrade) }, [
  "digest",
]);

/**
 * Each test a pull saw, its subject, and the registry both share: its test and registry copies held
 * to its subject's and its pull's by the containments below.
 */
const PullTest = relation(
  "PullTest",
  { digest: sha256, registry: sha256, source: natural, store: Store, test: TestIdentifier },
  ["store", "source", "test"],
);

/**
 * A record of a pull kept apart: its place in the pull, its identifier as written, and, computed by
 * PostgreSQL from it, never written by a host, its identifier's SHA-256 and why the column refused
 * it (empty; of the column's characters, so too long; else of other characters).
 */
const RefusedRecord = relation.generated(
  "RefusedRecord",
  { identifier: AnyText, line: natural, source: natural, store: Store },
  ["store", "source", "line"],
  (r) => ({
    digest: generated(sha256, Crypto.sha256(r.identifier)),
    reason: generated(
      closedId(RecordRefusal),
      Logic.cond(
        Logic.eq(r.identifier, ""),
        RecordRefusal.handle("identifier-empty"),
        Logic.cond(
          Text.matches(r.identifier, admittedIdentifier),
          RecordRefusal.handle("identifier-too-long"),
          RecordRefusal.handle("identifier-characters"),
        ),
      ),
    ),
  }),
);

/**
 * Each check run on a subject.
 */
const Ran = relation("Ran", { check: closedId(Check), digest: sha256 }, ["digest", "check"]);

/**
 * One refusal of one check of a subject.
 */
const Refusal = relation(
  "Refusal",
  { check: closedId(Check), code: closedId(Code), digest: sha256, path: PathField, why: WhyField },
  ["digest", "check", "code", "path"],
);

/**
 * The stored facts: pulls, their pages' subjects and kept-apart records, the checks run on each
 * subject and their refusals. A pull's done fact, subjects and kept-apart records are of a pull; a
 * gate, a run and a refusal are of a subject, a refusal of a run, its code one of its check's.
 */
const Stored = schema(
  "Checks",
  [
    Check,
    Code,
    CheckCode,
    GateGrade,
    PullKind,
    RecordRefusal,
    Pull,
    PullDone,
    Subject,
    SubjectGate,
    PullTest,
    RefusedRecord,
    Ran,
    Refusal,
  ],
  [
    contained(on(PullDone, "store", "source"), on(Pull, "store", "source")),
    contained(on(PullTest, "store", "source", "registry"), on(Pull, "store", "source", "registry")),
    contained(
      on(PullTest, "digest", "test", "registry"),
      on(Subject, "digest", "test", "registry"),
    ),
    contained(on(RefusedRecord, "store", "source"), on(Pull, "store", "source")),
    rowCheck("RefusedRecordIsRefused", RefusedRecord, (r) =>
      r.or([
        r.eq(r.identifier, ""),
        Logic.not(Text.matches(r.identifier, admittedIdentifier)),
        r.gt(Text.octetLength(r.identifier), identifierMaxBytes),
      ]),
    ),
    contained(on(SubjectGate, "digest"), on(Subject, "digest")),
    contained(on(Ran, "digest"), on(Subject, "digest")),
    contained(on(Refusal, "digest", "check"), on(Ran, "digest", "check")),
    contained(on(Refusal, "check", "code"), on(CheckCode, "check", "code")),
    unit("PullUnit", { source: natural, store: Store }),
  ],
);

/**
 * How many tests each pull holds: a count of its tests, and 0 for a pull that holds none, an arm
 * the law needs, since a count over no rows derives no row.
 */
const TestTally = derived(
  "TestTally",
  query(Stored)
    .rule((r) => {
      const { source, store, test } = v(PullTest, "pulled");

      return r.match(PullTest, { source, store, test }).find({ n: r.count(), source, store });
    })
    .rule((r) => {
      const { source, store } = v(Pull, "pull");

      return r
        .match(Pull, { source, store })
        .where(r.not(PullTest, { source, store }))
        .find({ n: 0n, source, store });
    }),
);

/**
 * How many records each pull kept apart: a count of them, and 0 for a pull that kept none.
 */
const RefusalTally = derived(
  "RefusalTally",
  query(Stored)
    .rule((r) => {
      const { line, source, store } = v(RefusedRecord, "kept");

      return r.match(RefusedRecord, { line, source, store }).find({ n: r.count(), source, store });
    })
    .rule((r) => {
      const { source, store } = v(Pull, "pull");

      return r
        .match(Pull, { source, store })
        .where(r.not(RefusedRecord, { source, store }))
        .find({ n: 0n, source, store });
    }),
);

/**
 * The level as served: the stored facts, and the closed-pull laws: a pull's done fact states its
 * tests and its records kept apart as its rows count them, so its close is held to the pages that
 * landed before it, and a page after the close breaks the count its done fact states (grizzle main,
 * 2026-12-01, item 3). Each pull is a unit (`PullUnit`), so a close reads its own counts alone.
 */
export const Checks = schema.extend(
  [Stored],
  "CheckPulls",
  [TestTally, RefusalTally],
  [
    contained(on(PullDone, "store", "source", "tests"), on(TestTally, "store", "source", "n")),
    contained(on(PullDone, "store", "source", "refused"), on(RefusalTally, "store", "source", "n")),
  ],
);

/**
 * The loader: pulls opened, paged and closed, every relation inserted only.
 */
const Loader = role(
  Checks,
  "loader",
  { Pull, PullDone, PullTest, Ran, Refusal, RefusedRecord, Subject, SubjectGate },
  {
    insert: [
      "Pull",
      "PullDone",
      "Subject",
      "SubjectGate",
      "PullTest",
      "RefusedRecord",
      "Ran",
      "Refusal",
    ],
  },
);

/**
 * The reader: every stored fact, read only.
 */
const Reader = role(Checks, "reader", {
  Pull,
  PullDone,
  PullTest,
  Ran,
  Refusal,
  RefusedRecord,
  Subject,
  SubjectGate,
});

/**
 * A pull opened: its one row, given as the call's facts. The same pull opened again as given
 * changes nothing; another kind or registry at its store and source is refused on its key.
 */
const openPull = ChangeSet.empty(Loader).insert(Pull, []);

/**
 * One page of a pull loaded, all given as the call's facts, one ChangeSet: its subjects, their
 * gates and runs, its pull's subjects, kept-apart records and refusals. A subject an earlier page
 * loaded as given changes nothing; a test a pull already holds under another subject is refused by
 * the key over its named subjects. At the pin, a page of thousands is refused by an open grizzle
 * defect (docs/grizzle-findings.md, "Containment within one stratum at scale"); nothing here works
 * around it, and the package's 5,000-record test pins the refusal until the pin carries the fix.
 */
const loadPullPage = ChangeSet.empty(Loader)
  .insert(Subject, [])
  .insert(SubjectGate, [])
  .insert(Ran, [])
  .insert(PullTest, [])
  .insert(RefusedRecord, [])
  .insert(Refusal, []);

/**
 * A pull closed: its done fact. A host writes no page of a pull after closing it: no law refuses a
 * late page yet (a grizzle hand-off), and one would change what the done pull holds.
 */
const closePull = ChangeSet.empty(Loader).insert(PullDone, []);

/**
 * The reader's relations, as it sees them.
 */
const {
  Pull: ReadPull,
  PullDone: ReadDone,
  PullTest: ReadTest,
  Ran: ReadRan,
  RefusedRecord: ReadRefused,
  Refusal: ReadRefusal,
} = Reader.relations;

/**
 * Each test of a store and each source read before a done subset reading of the store that holds
 * the test.
 */
const subsetNewer = query(Reader).rule((r) => {
  const { source: subset, store, test } = v(ReadTest, "held");
  const { source } = v(ReadPull, "older");

  return r
    .match(ReadTest, { source: subset, store, test })
    .match(ReadPull, { kind: "subset-reading", source: subset, store })
    .match(ReadDone, { source: subset, store })
    .match(ReadPull, { source, store })
    .where(r.gt(subset, source))
    .find({ source, store, test });
});

/**
 * Each identifier kept apart in a store and each source read before a done subset reading of the
 * store that kept it apart.
 */
const subsetNewerApart = query(Reader).rule((r) => {
  const { digest, line, source: subset, store } = v(ReadRefused, "kept");
  const { source } = v(ReadPull, "older");

  return r
    .match(ReadRefused, { digest, line, source: subset, store })
    .match(ReadPull, { kind: "subset-reading", source: subset, store })
    .match(ReadDone, { source: subset, store })
    .match(ReadPull, { source, store })
    .where(r.gt(subset, source))
    .find({ digest, source, store });
});

/**
 * Each store and each source read before a done whole-store reading of the store.
 */
const wholeNewer = query(Reader).rule((r) => {
  const { source: whole, store } = v(ReadPull, "whole");
  const { source } = v(ReadPull, "older");

  return r
    .match(ReadPull, { kind: "whole-reading", source: whole, store })
    .match(ReadDone, { source: whole, store })
    .match(ReadPull, { source, store })
    .where(r.gt(whole, source))
    .find({ source, store });
});

/**
 * Each done reading, whole or subset, of a store: the pulls current is drawn from.
 */
const doneReadings = query(Reader)
  .rule((r) => {
    const { source, store } = v(ReadPull, "reading");

    return r
      .match(ReadPull, { kind: "whole-reading", source, store })
      .match(ReadDone, { source, store })
      .find({ source, store });
  })
  .rule((r) => {
    const { source, store } = v(ReadPull, "reading");

    return r
      .match(ReadPull, { kind: "subset-reading", source, store })
      .match(ReadDone, { source, store })
      .find({ source, store });
  });

/**
 * Each pull that is no done reading: a plan, or a pull not yet done.
 */
const notReading = query(Reader).rule((r) => {
  const { source, store } = v(ReadPull, "pull");

  return r
    .match(ReadPull, { source, store })
    .where(r.not(doneReadings, { source, store }))
    .find({ source, store });
});

/**
 * Each current refusal: its store, test, source, check, code, path and why.
 */
const currentRefusals = query(Reader).rule((r) => {
  const { digest, source, store, test } = v(ReadTest, "current");
  const { check, code, path, why } = v(ReadRefusal, "refusal");

  return r
    .match(ReadTest, { digest, source, store, test })
    .where(
      r.not(notReading, { source, store }),
      r.not(subsetNewer, { source, store, test }),
      r.not(wholeNewer, { source, store }),
    )
    .match(ReadRefusal, { check, code, digest, path, why })
    .find({ check, code, path, source, store, test, why });
});

/**
 * Each current pass: a check run on a test's current subject that wrote no refusal.
 */
const currentPasses = query(Reader).rule((r) => {
  const { digest, source, store, test } = v(ReadTest, "current");
  const { check } = v(ReadRan, "ran");

  return r
    .match(ReadTest, { digest, source, store, test })
    .where(
      r.not(notReading, { source, store }),
      r.not(subsetNewer, { source, store, test }),
      r.not(wholeNewer, { source, store }),
    )
    .match(ReadRan, { check, digest })
    .where(r.not(ReadRefusal, { check, digest }))
    .find({ check, source, store, test });
});

/**
 * Each current record kept apart: its store, source, line, identifier and why.
 */
const currentRefusedRecords = query(Reader).rule((r) => {
  const { digest, identifier, line, reason, source, store } = v(ReadRefused, "kept");

  return r
    .match(ReadRefused, { digest, identifier, line, reason, source, store })
    .where(
      r.not(notReading, { source, store }),
      r.not(subsetNewerApart, { digest, source, store }),
      r.not(wholeNewer, { source, store }),
    )
    .find({ identifier, line, reason, source, store });
});

/**
 * Each check run on a subject that wrote no refusal of it.
 */
const passedRuns = query(Reader).rule((r) => {
  const { check, digest } = v(ReadRan, "ran");

  return r
    .match(ReadRan, { check, digest })
    .where(r.not(ReadRefusal, { check, digest }))
    .find({ check, digest });
});

/**
 * Of each store, how many tests are current.
 */
const currentTestCounts = query(Reader).rule((r) => {
  const { digest, source, store, test } = v(ReadTest, "current");

  return r
    .match(ReadTest, { digest, source, store, test })
    .where(
      r.not(notReading, { source, store }),
      r.not(subsetNewer, { source, store, test }),
      r.not(wholeNewer, { source, store }),
    )
    .find({ store, tests: r.count() });
});

/**
 * Of each store, how many records kept apart are current.
 */
const currentRefusedRecordCounts = query(Reader).rule((r) => {
  const { digest, line, source, store } = v(ReadRefused, "kept");

  return r
    .match(ReadRefused, { digest, line, source, store })
    .where(
      r.not(notReading, { source, store }),
      r.not(subsetNewerApart, { digest, source, store }),
      r.not(wholeNewer, { source, store }),
    )
    .find({ records: r.count(), store });
});

/**
 * Of each store, for each check, how many current tests passed it.
 */
const currentPassCounts = query(Reader).rule((r) => {
  const { digest, source, store, test } = v(ReadTest, "current");
  const { check } = v(ReadRan, "ran");

  return r
    .match(ReadTest, { digest, source, store, test })
    .where(
      r.not(notReading, { source, store }),
      r.not(subsetNewer, { source, store, test }),
      r.not(wholeNewer, { source, store }),
    )
    .match(ReadRan, { check, digest })
    .where(r.not(ReadRefusal, { check, digest }))
    .find({ check, store, tests: r.count() });
});

/**
 * Of each store, for each check, how many current tests it refused.
 */
const currentRefusedCounts = query(Reader).rule((r) => {
  const { digest, source, store, test } = v(ReadTest, "current");
  const { check } = v(ReadRan, "ran");

  return r
    .match(ReadTest, { digest, source, store, test })
    .where(
      r.not(notReading, { source, store }),
      r.not(subsetNewer, { source, store, test }),
      r.not(wholeNewer, { source, store }),
    )
    .match(ReadRan, { check, digest })
    .where(r.not(passedRuns, { check, digest }))
    .find({ check, store, tests: r.count() });
});

/**
 * Of each done pull, plan or reading, for each check, how many of its tests it refused: a plan
 * read as itself, never as current.
 */
const pullRefusedCounts = query(Reader).rule((r) => {
  const { kind, source, store } = v(ReadPull, "pull");
  const { digest, test } = v(ReadTest, "test");
  const { check } = v(ReadRan, "ran");

  return r
    .match(ReadPull, { kind, source, store })
    .match(ReadDone, { source, store })
    .match(ReadTest, { digest, source, store, test })
    .match(ReadRan, { check, digest })
    .where(r.not(passedRuns, { check, digest }))
    .find({ check, kind, source, store, tests: r.count() });
});

/**
 * Of each done pull, for each check, how many of its tests passed it.
 */
const pullPassCounts = query(Reader).rule((r) => {
  const { kind, source, store } = v(ReadPull, "pull");
  const { digest, test } = v(ReadTest, "test");
  const { check } = v(ReadRan, "ran");

  return r
    .match(ReadPull, { kind, source, store })
    .match(ReadDone, { source, store })
    .match(ReadTest, { digest, source, store, test })
    .match(ReadRan, { check, digest })
    .where(r.not(ReadRefusal, { check, digest }))
    .find({ check, kind, source, store, tests: r.count() });
});

/**
 * Every pull, what it states, the registry that checked it among them.
 */
const pulls = query(Reader).rule((r) => {
  const { kind, registry, source, store } = v(ReadPull, "pull");

  return r
    .match(ReadPull, { kind, registry, source, store })
    .find({ kind, registry, source, store });
});

/**
 * Every done pull.
 */
const donePulls = query(Reader).rule((r) => {
  const { source, store } = v(ReadDone, "done");

  return r.match(ReadDone, { source, store }).find({ source, store });
});

/**
 * Every record a pull kept apart.
 */
const refusedRecords = query(Reader).rule((r) => {
  const { digest, identifier, line, reason, source, store } = v(ReadRefused, "refused");

  return r
    .match(ReadRefused, { digest, identifier, line, reason, source, store })
    .find({ digest, identifier, line, reason, source, store });
});

/**
 * The ETL's login: a pull opened, its pages loaded, and closed.
 */
export const CheckLoaderLogin = login(Checks, "check_loader", [Loader], {
  workload: [workload(Loader, { closePull, loadPullPage, openPull })],
});

/**
 * The readers' login: the current state, each pull as itself, and every pull, each read answered
 * at its call's instant and never live, so the login needs no live source.
 */
export const CheckReaderLogin = login(Checks, "check_reader", [Reader], {
  workload: [
    workload(Reader, {
      currentPassCounts: answered(currentPassCounts),
      currentPasses: answered(currentPasses),
      currentRefusals: answered(currentRefusals),
      currentRefusedCounts: answered(currentRefusedCounts),
      currentRefusedRecordCounts: answered(currentRefusedRecordCounts),
      currentRefusedRecords: answered(currentRefusedRecords),
      currentTestCounts: answered(currentTestCounts),
      donePulls: answered(donePulls),
      pullPassCounts: answered(pullPassCounts),
      pullRefusedCounts: answered(pullRefusedCounts),
      pulls: answered(pulls),
      refusedRecords: answered(refusedRecords),
    }),
  ],
});
