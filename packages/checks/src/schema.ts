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
import * as g from "@bjornpagen/grizzle";
import type { LoginLimit } from "@qti-pie/qti/qti/logins.schema.ts";
import { checkCodes, checkIds } from "@qti-pie/plate/alpha/checks";
import { gateGrades } from "@qti-pie/plate/alpha/mastery-gate";
import { identifierMaxBytes, identifierPattern, storePattern } from "#checks/identifier.ts";

/**
 * A test identifier, as the column admits it.
 */
const TestIdentifier = g.str.and(g.str.bytes(identifierMaxBytes), g.str.regex(identifierPattern));

/**
 * Any text, an identifier the test column refused among them.
 */
const AnyText = g.str.regex("^.*$", "su");

/**
 * An admitted identifier's characters, as a pattern a generated field matches.
 */
const admittedIdentifier = g.Text.pattern(identifierPattern);

/**
 * A store.
 */
const Store = g.str.regex(storePattern);

/**
 * What a pull is: a reading of the whole store, a reading of a declared subset of it, or a plan.
 */
const PullKind = g.closed.unordered("PullKind", ["whole-reading", "subset-reading", "plan"]);

/**
 * Why a record is kept apart: its identifier is empty, longer than the column, or of other
 * characters.
 */
const RecordRefusal = g.closed.unordered("RecordRefusal", [
  "identifier-empty",
  "identifier-too-long",
  "identifier-characters",
]);

/**
 * Every grade a gate is written for, metis's names in grade order ({@link gateGrades}).
 */
const GateGrade = g.closed.ordered("GateGrade", gateGrades);

/**
 * Every check of plate's registry ({@link checkIds}), whose order means nothing.
 */
const Check = g.closed.unordered("Check", checkIds);

/**
 * Every pair of a check and one of its codes, as plate's registry states them ({@link checkCodes}).
 */
const checkCodePairs = checkIds.flatMap((check) =>
  checkCodes[check].map((code) => ({ check, code })),
);

/**
 * Every code of every check, each once, whose order means nothing.
 */
const Code = g.closed.unordered("Code", [...new Set(checkCodePairs.map(({ code }) => code))]);

/**
 * Each check's codes, the registry's closed table: a refusal's code is one of its check's.
 */
const CheckCode = g.closed.relation(
  "CheckCode",
  { check: g.closedId(Check), code: g.closedId(Code) },
  ["check", "code"],
  checkCodePairs,
);

/**
 * Where in a subject a refusal points: empty for the whole document, else a path the registry
 * writes (`qti-test-part[0]/section[0]/item-ref[3]`, `metadata.notepad`).
 */
const PathField = g.str.and(g.str.bytes(256), g.str.regex("^[A-Za-z0-9.\\[\\]/-]*$"));

/**
 * Why, in words, as the registry writes it.
 */
const WhyField = g.str.regex("^.+$", "su");

/**
 * One pull: its store and source read instant, what it is, and its registry.
 */
const Pull = g.relation(
  "Pull",
  { kind: g.closedId(PullKind), registry: g.sha256, source: g.natural, store: Store },
  ["store", "source"],
);

/**
 * A pull whose last page landed, and what it holds: its tests and its records kept apart, each
 * count held to the pull's own rows by the level's laws (`CheckPulls`), so a page loaded after the
 * close, or a close that miscounts, is refused.
 */
const PullDone = g.relation(
  "PullDone",
  { refused: g.natural, source: g.natural, store: Store, tests: g.natural },
  ["store", "source"],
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
  ["digest"],
);

/**
 * The gate a subject was declared, and its grade.
 */
const SubjectGate = g.relation("SubjectGate", { digest: g.sha256, grade: g.closedId(GateGrade) }, [
  "digest",
]);

/**
 * Each test a pull saw, its subject, and the registry both share: its test and registry copies held
 * to its subject's and its pull's by the containments below.
 */
const PullTest = g.relation(
  "PullTest",
  { digest: g.sha256, registry: g.sha256, source: g.natural, store: Store, test: TestIdentifier },
  ["store", "source", "test"],
);

/**
 * A record of a pull kept apart: its place in the pull, its identifier as written, and, computed by
 * PostgreSQL from it, never written by a host, its identifier's SHA-256 and why the column refused
 * it (empty; of the column's characters, so too long; else of other characters).
 */
const RefusedRecord = g.relation.generated(
  "RefusedRecord",
  { identifier: AnyText, line: g.natural, source: g.natural, store: Store },
  ["store", "source", "line"],
  (r) => ({
    digest: g.generated(g.sha256, g.Crypto.sha256(r.identifier)),
    reason: g.generated(
      g.closedId(RecordRefusal),
      g.Logic.cond(
        g.Logic.eq(r.identifier, ""),
        RecordRefusal.handle("identifier-empty"),
        g.Logic.cond(
          g.Text.matches(r.identifier, admittedIdentifier),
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
const Ran = g.relation("Ran", { check: g.closedId(Check), digest: g.sha256 }, ["digest", "check"]);

/**
 * One refusal of one check of a subject.
 */
const Refusal = g.relation(
  "Refusal",
  {
    check: g.closedId(Check),
    code: g.closedId(Code),
    digest: g.sha256,
    path: PathField,
    why: WhyField,
  },
  ["digest", "check", "code", "path"],
);

/**
 * The stored facts: pulls, their pages' subjects and kept-apart records, the checks run on each
 * subject and their refusals. A pull's done fact, subjects and kept-apart records are of a pull; a
 * gate, a run and a refusal are of a subject, a refusal of a run, its code one of its check's.
 */
const Stored = g.schema(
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
    g.contained(g.on(PullDone, "store", "source"), g.on(Pull, "store", "source")),
    g.contained(
      g.on(PullTest, "store", "source", "registry"),
      g.on(Pull, "store", "source", "registry"),
    ),
    g.contained(
      g.on(PullTest, "digest", "test", "registry"),
      g.on(Subject, "digest", "test", "registry"),
    ),
    g.contained(g.on(RefusedRecord, "store", "source"), g.on(Pull, "store", "source")),
    g.check("RefusedRecordIsRefused", RefusedRecord, (r) =>
      g.Logic.or([
        g.Logic.eq(r.identifier, ""),
        g.Logic.not(g.Text.matches(r.identifier, admittedIdentifier)),
        g.Logic.gt(g.Text.octetLength(r.identifier), identifierMaxBytes),
      ]),
    ),
    g.contained(g.on(SubjectGate, "digest"), g.on(Subject, "digest")),
    g.contained(g.on(Ran, "digest"), g.on(Subject, "digest")),
    g.contained(g.on(Refusal, "digest", "check"), g.on(Ran, "digest", "check")),
    g.contained(g.on(Refusal, "check", "code"), g.on(CheckCode, "check", "code")),
    g.unit("PullUnit", { source: g.natural, store: Store }, "keyed"),
    g.unit("SubjectUnit", { digest: g.sha256 }, "keyed"),
  ],
);

/**
 * How many tests each pull holds: a count of its tests, and 0 for a pull that holds none, an arm
 * the law needs, since a count over no rows derives no row.
 */
const TestTally = g.derived(
  "TestTally",
  g
    .query(Stored)
    .rule((r) => {
      const { source, store, test } = g.v(PullTest, "pulled");

      return r.match(PullTest, { source, store, test }).find({ n: r.count(), source, store });
    })
    .rule((r) => {
      const { source, store } = g.v(Pull, "pull");

      return r
        .match(Pull, { source, store })
        .where(r.not(PullTest, { source, store }))
        .find({ n: 0n, source, store });
    }),
);

/**
 * How many records each pull kept apart: a count of them, and 0 for a pull that kept none.
 */
const RefusalTally = g.derived(
  "RefusalTally",
  g
    .query(Stored)
    .rule((r) => {
      const { line, source, store } = g.v(RefusedRecord, "kept");

      return r.match(RefusedRecord, { line, source, store }).find({ n: r.count(), source, store });
    })
    .rule((r) => {
      const { source, store } = g.v(Pull, "pull");

      return r
        .match(Pull, { source, store })
        .where(r.not(RefusedRecord, { source, store }))
        .find({ n: 0n, source, store });
    }),
);

/**
 * How many checks ran on each subject: a count of its runs, with no arm for a subject that ran
 * none, so a subject that states no run is held to no row and refused: every record runs at least
 * `record-readable`.
 */
const SubjectRanTally = g.derived(
  "SubjectRanTally",
  g.query(Stored).rule((r) => {
    const { check, digest } = g.v(Ran, "run");

    return r.match(Ran, { check, digest }).find({ digest, n: r.count() });
  }),
);

/**
 * How many refusals each subject's checks wrote: a count of them, and 0 for a subject they passed.
 */
const SubjectRefusalTally = g.derived(
  "SubjectRefusalTally",
  g
    .query(Stored)
    .rule((r) => {
      const { check, code, digest, path } = g.v(Refusal, "refused");

      return r.match(Refusal, { check, code, digest, path }).find({ digest, n: r.count() });
    })
    .rule((r) => {
      const { digest } = g.v(Subject, "subject");

      return r.match(Subject, { digest }).where(r.not(Refusal, { digest })).find({ digest, n: 0n });
    }),
);

/**
 * How many gates each subject was declared: 1 for a subject declared one, its digest keying its
 * gate, and 0 for one declared none.
 */
const SubjectGateTally = g.derived(
  "SubjectGateTally",
  g
    .query(Stored)
    .rule((r) => {
      const { digest, grade } = g.v(SubjectGate, "gate");

      return r.match(SubjectGate, { digest, grade }).find({ digest, n: r.count() });
    })
    .rule((r) => {
      const { digest } = g.v(Subject, "subject");

      return r
        .match(Subject, { digest })
        .where(r.not(SubjectGate, { digest }))
        .find({ digest, n: 0n });
    }),
);

/**
 * The level as served: the stored facts, the closed-pull laws and the sealed-subject laws. A pull's
 * done fact states its tests and its records kept apart as its rows count them, so its close is
 * held to the pages that landed before it, and a page after the close breaks the count its done
 * fact states (grizzle main, 2026-12-01, item 3). Each pull is a unit (`PullUnit`), so a close
 * reads its own counts alone. A subject states its runs, its refusals and its gates as its rows
 * count them, so a run, a refusal or a gate written after its subject breaks the count the subject
 * states: what a subject's checks found is fixed by the write that first stored it. Each subject is
 * a unit (`SubjectUnit`), its runs, refusals and gate under it, so a write of a subject's rows
 * holds its digest and reads its own counts alone.
 */
export const Checks = g.schema.extend(
  [Stored],
  "CheckPulls",
  [TestTally, RefusalTally, SubjectRanTally, SubjectRefusalTally, SubjectGateTally],
  [
    g.contained(
      g.on(PullDone, "store", "source", "tests"),
      g.on(TestTally, "store", "source", "n"),
    ),
    g.contained(
      g.on(PullDone, "store", "source", "refused"),
      g.on(RefusalTally, "store", "source", "n"),
    ),
    g.contained(g.on(Subject, "digest", "ran"), g.on(SubjectRanTally, "digest", "n")),
    g.contained(g.on(Subject, "digest", "refusals"), g.on(SubjectRefusalTally, "digest", "n")),
    g.contained(g.on(Subject, "digest", "gated"), g.on(SubjectGateTally, "digest", "n")),
  ],
);

/**
 * The loader: pulls opened, paged and closed, every relation inserted only.
 */
const Loader = g.role(
  Checks,
  "loader",
  { Pull, PullDone, PullTest, Ran, Refusal, RefusedRecord, Subject, SubjectGate },
  {
    contexts: [],
    scope: {},
    writes: g.writesUnder("insert", [
      "Pull",
      "PullDone",
      "PullTest",
      "Ran",
      "Refusal",
      "RefusedRecord",
      "Subject",
      "SubjectGate",
    ]),
  },
);

/**
 * The reader: every stored fact, read only.
 */
const Reader = g.role(
  Checks,
  "reader",
  {
    Pull,
    PullDone,
    PullTest,
    Ran,
    Refusal,
    RefusedRecord,
    Subject,
    SubjectGate,
  },
  { contexts: [], scope: {}, writes: {} },
);

/**
 * A pull opened: its one row, given as the call's facts. The same pull opened again as given
 * changes nothing; another kind or registry at its store and source is refused on its key.
 */
const openPull = g.ChangeSet.empty(Loader).insert(Pull, []);

/**
 * One page of a pull loaded, all given as the call's facts, one ChangeSet: its subjects, their
 * gates and runs, its pull's subjects, kept-apart records and refusals. A subject an earlier page
 * loaded as given changes nothing; a test a pull already holds under another subject is refused by
 * the key over its named subjects; a run, a refusal or a gate of a subject stored before is
 * refused by the subject's seal. A page of 5,000 records loads as one ChangeSet
 * (`load.db.test.ts`, "the 5k page loads").
 */
const loadPullPage = g.ChangeSet.empty(Loader)
  .insert(Subject, [])
  .insert(SubjectGate, [])
  .insert(Ran, [])
  .insert(PullTest, [])
  .insert(RefusedRecord, [])
  .insert(Refusal, []);

/**
 * A pull closed: its done fact. A page loaded after it is refused by the done pull's tallies
 * (`PullDone(store, source, tests) in TestTally(store, source, n)` and its refused twin), since it
 * would change what the done pull holds.
 */
const closePull = g.ChangeSet.empty(Loader).insert(PullDone, []);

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
const subsetNewer = g.query(Reader).rule((r) => {
  const { source: subset, store, test } = g.v(ReadTest, "held");
  const { source } = g.v(ReadPull, "older");

  return r
    .match(ReadTest, { source: subset, store, test })
    .match(ReadPull, { kind: "subset-reading", source: subset, store })
    .match(ReadDone, { source: subset, store })
    .match(ReadPull, { source, store })
    .where(g.Logic.gt(subset, source))
    .find({ source, store, test });
});

/**
 * Each identifier kept apart in a store and each source read before a done subset reading of the
 * store that kept it apart.
 */
const subsetNewerApart = g.query(Reader).rule((r) => {
  const { digest, line, source: subset, store } = g.v(ReadRefused, "kept");
  const { source } = g.v(ReadPull, "older");

  return r
    .match(ReadRefused, { digest, line, source: subset, store })
    .match(ReadPull, { kind: "subset-reading", source: subset, store })
    .match(ReadDone, { source: subset, store })
    .match(ReadPull, { source, store })
    .where(g.Logic.gt(subset, source))
    .find({ digest, source, store });
});

/**
 * Each store and each source read before a done whole-store reading of the store.
 */
const wholeNewer = g.query(Reader).rule((r) => {
  const { source: whole, store } = g.v(ReadPull, "whole");
  const { source } = g.v(ReadPull, "older");

  return r
    .match(ReadPull, { kind: "whole-reading", source: whole, store })
    .match(ReadDone, { source: whole, store })
    .match(ReadPull, { source, store })
    .where(g.Logic.gt(whole, source))
    .find({ source, store });
});

/**
 * Each done reading, whole or subset, of a store: the pulls current is drawn from.
 */
const doneReadings = g
  .query(Reader)
  .rule((r) => {
    const { source, store } = g.v(ReadPull, "reading");

    return r
      .match(ReadPull, { kind: "whole-reading", source, store })
      .match(ReadDone, { source, store })
      .find({ source, store });
  })
  .rule((r) => {
    const { source, store } = g.v(ReadPull, "reading");

    return r
      .match(ReadPull, { kind: "subset-reading", source, store })
      .match(ReadDone, { source, store })
      .find({ source, store });
  });

/**
 * Each pull that is no done reading: a plan, or a pull not yet done.
 */
const notReading = g.query(Reader).rule((r) => {
  const { source, store } = g.v(ReadPull, "pull");

  return r
    .match(ReadPull, { source, store })
    .where(r.not(doneReadings, { source, store }))
    .find({ source, store });
});

/**
 * Each current refusal: its store, test, source, check, code, path and why.
 */
const currentRefusals = g.query(Reader).rule((r) => {
  const { digest, source, store, test } = g.v(ReadTest, "current");
  const { check, code, path, why } = g.v(ReadRefusal, "refusal");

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
const currentPasses = g.query(Reader).rule((r) => {
  const { digest, source, store, test } = g.v(ReadTest, "current");
  const { check } = g.v(ReadRan, "ran");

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
const currentRefusedRecords = g.query(Reader).rule((r) => {
  const { digest, identifier, line, reason, source, store } = g.v(ReadRefused, "kept");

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
const passedRuns = g.query(Reader).rule((r) => {
  const { check, digest } = g.v(ReadRan, "ran");

  return r
    .match(ReadRan, { check, digest })
    .where(r.not(ReadRefusal, { check, digest }))
    .find({ check, digest });
});

/**
 * Of each store, how many tests are current.
 */
const currentTestCounts = g.query(Reader).rule((r) => {
  const { digest, source, store, test } = g.v(ReadTest, "current");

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
const currentRefusedRecordCounts = g.query(Reader).rule((r) => {
  const { digest, line, source, store } = g.v(ReadRefused, "kept");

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
const currentPassCounts = g.query(Reader).rule((r) => {
  const { digest, source, store, test } = g.v(ReadTest, "current");
  const { check } = g.v(ReadRan, "ran");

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
const currentRefusedCounts = g.query(Reader).rule((r) => {
  const { digest, source, store, test } = g.v(ReadTest, "current");
  const { check } = g.v(ReadRan, "ran");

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
const pullRefusedCounts = g.query(Reader).rule((r) => {
  const { kind, source, store } = g.v(ReadPull, "pull");
  const { digest, test } = g.v(ReadTest, "test");
  const { check } = g.v(ReadRan, "ran");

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
const pullPassCounts = g.query(Reader).rule((r) => {
  const { kind, source, store } = g.v(ReadPull, "pull");
  const { digest, test } = g.v(ReadTest, "test");
  const { check } = g.v(ReadRan, "ran");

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
const pulls = g.query(Reader).rule((r) => {
  const { kind, registry, source, store } = g.v(ReadPull, "pull");

  return r
    .match(ReadPull, { kind, registry, source, store })
    .find({ kind, registry, source, store });
});

/**
 * Every done pull.
 */
const donePulls = g.query(Reader).rule((r) => {
  const { source, store } = g.v(ReadDone, "done");

  return r.match(ReadDone, { source, store }).find({ source, store });
});

/**
 * Every record a pull kept apart.
 */
const refusedRecords = g.query(Reader).rule((r) => {
  const { digest, identifier, line, reason, source, store } = g.v(ReadRefused, "refused");

  return r
    .match(ReadRefused, { digest, identifier, line, reason, source, store })
    .find({ digest, identifier, line, reason, source, store });
});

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
export const checkLoaderSla = { millis: 41233 } as const;

/**
 * The ETL's login: a pull opened, its pages loaded, and closed, at the connection limit its
 * installation states (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const checkLoaderOf = (limit: LoginLimit) =>
  g.login(Checks, "check_loader", [Loader], {
    connections: limit.connections,
    sla: checkLoaderSla,
    workload: [g.workload(Loader, { closePull, loadPullPage, openPull })],
  });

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
export const checkReaderSla = { millis: 7464 } as const;

/**
 * The readers' login: the current state, each pull as itself, and every pull, each read answered
 * at its call's instant and never live, so the login needs no live source, at the connection limit
 * its installation states (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const checkReaderOf = (limit: LoginLimit) =>
  g.login(Checks, "check_reader", [Reader], {
    connections: limit.connections,
    sla: checkReaderSla,
    workload: [
      g.workload(Reader, {
        currentPassCounts: g.answered(currentPassCounts),
        currentPasses: g.answered(currentPasses),
        currentRefusals: g.answered(currentRefusals),
        currentRefusedCounts: g.answered(currentRefusedCounts),
        currentRefusedRecordCounts: g.answered(currentRefusedRecordCounts),
        currentRefusedRecords: g.answered(currentRefusedRecords),
        currentTestCounts: g.answered(currentTestCounts),
        donePulls: g.answered(donePulls),
        pullPassCounts: g.answered(pullPassCounts),
        pullRefusedCounts: g.answered(pullRefusedCounts),
        pulls: g.answered(pulls),
        refusedRecords: g.answered(refusedRecords),
      }),
    ],
  });
